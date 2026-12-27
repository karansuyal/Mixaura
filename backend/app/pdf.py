"""Organize PDFs. Files are processed for this request only and never stored by the app."""
import base64, io, json, re, threading, zipfile
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from typing import Literal
from .convert import convert
from .tools import process

MAX_BYTES, MAX_PAGES, MAX_FILES = 50 * 1024 * 1024, 200, 20

SLOTS = threading.BoundedSemaphore(3)

def slot():
    if not SLOTS.acquire(blocking=False): raise HTTPException(503, "The server is busy. Try again in a minute.")
    try: yield
    finally: SLOTS.release()

pdfmetrics.registerFont(TTFont("Devanagari", str(Path(__file__).parent / "fonts" / "Lohit-Devanagari.ttf"), shapable=True))
HINDI = re.compile("[\u0900-\u097f]")

def check_text(text):
    re.sub("[\u0900-\u097f\u200c\u200d]", "", text).encode("cp1252")

def write(c, x, y, text, font, size, centred=False):
    hindi = bool(HINDI.search(text))
    c.setFont("Devanagari" if hindi else font, size)
    (c.drawCentredString if centred else c.drawString)(x, y, text, shaping=hindi)

def read(upload: UploadFile):
    data = upload.file.read()
    if not data.startswith(b"%PDF-"): raise HTTPException(415, f"{upload.filename} is not a PDF")
    try:
        r = PdfReader(io.BytesIO(data))
        if r.is_encrypted: raise HTTPException(422, f"{upload.filename} is password protected")
        len(r.pages)
    except HTTPException: raise
    except Exception: raise HTTPException(422, f"{upload.filename} is damaged and can't be read")
    return data

def picture(url):
    image = ImageReader(io.BytesIO(base64.b64decode(url.split(",", 1)[1], validate=True)))
    image.getSize()
    return image

def mark(m):
    kind, color = m["type"], m["color"]
    points = [(float(x), float(y)) for x, y in m["points"]]
    if kind not in ("highlight", "rect", "ellipse", "line", "draw", "text", "image") or not re.fullmatch("#[0-9a-fA-F]{6}", color) \
            or not 0 < len(points) <= 1000 or any(not 0 <= v <= 1 for p in points for v in p):
        raise ValueError
    text = str(m.get("text", ""))[:200]
    check_text(text)
    return kind, color, points, min(72, max(6, int(m["size"]))), text, picture(m["image"]) if kind == "image" else None

def draw(c, w, h, kind, color, points, size, text, image):
    p = [(x * w, h - y * h) for x, y in points]
    (ax, ay), (bx, by) = p[0], p[-1]
    x, y, bw, bh = min(ax, bx), min(ay, by), abs(ax - bx), abs(ay - by)
    c.saveState()
    c.setStrokeColor(HexColor(color)); c.setFillColor(HexColor(color)); c.setLineWidth(2); c.setLineCap(1)
    if kind == "highlight": c.setFillAlpha(0.35); c.rect(x, y, bw, bh, stroke=0, fill=1)
    elif kind == "rect": c.rect(x, y, bw, bh)
    elif kind == "ellipse": c.ellipse(x, y, x + bw, y + bh)
    elif kind == "text": write(c, ax, ay, text, "Helvetica", size)
    elif kind == "image": c.drawImage(image, x, y, bw, bh, preserveAspectRatio=True, mask="auto")
    else:
        for a, b in zip(p, p[1:]): c.line(*a, *b)
    c.restoreState()

def options(raw):
    try:
        o = json.loads(raw)
        text = {k: str(o.get(k, "")).strip()[:100] for k in ("watermark", "header", "footer")}
        check_text("".join(text.values()))
        marks = {int(k): [mark(m) for m in v[:200]] for k, v in o.get("marks", {}).items()}
        sign = o.get("sign")
        if sign:
            image = picture(sign["image"])
            sign = (int(sign["page"]), {"bl": 0, "bc": 0.5, "br": 1}[sign["pos"]], image)
        return {**text, "numbers": bool(o.get("numbers")), "sign": sign, "marks": marks}
    except UnicodeEncodeError: raise HTTPException(422, "Only English, Hindi and Western European text is supported for now")
    except Exception: raise HTTPException(422, "Those edit settings aren't valid")

def stamp(page, o, n, total):
    signed = o["sign"] and o["sign"][0] == n
    if not (o["watermark"] or o["header"] or o["footer"] or o["numbers"] or signed or o["marks"].get(n)): return
    page.transfer_rotation_to_content()
    box = page.cropbox
    x, y, w, h = float(box.left), float(box.bottom), float(box.width), float(box.height)
    b = io.BytesIO()
    c = Canvas(b, pagesize=(x + w, y + h))
    c.translate(x, y)
    for m in o["marks"].get(n, []): draw(c, w, h, *m)
    c.setFont("Helvetica", 10)
    write(c, w / 2, h - 24, o["header"], "Helvetica", 10, True)
    write(c, w / 2, 26, o["footer"], "Helvetica", 10, True)
    c.setFont("Helvetica", 10)
    if o["numbers"]: c.drawCentredString(w / 2, 12, f"{n + 1} / {total}")
    if signed: c.drawImage(o["sign"][2], 36 + o["sign"][1] * (w - 72 - 150), 44, 150, 60, preserveAspectRatio=True, mask="auto")
    if o["watermark"]:
        c.translate(w / 2, h / 2); c.rotate(45); c.setFillAlpha(0.18)
        write(c, 0, 0, o["watermark"], "Helvetica-Bold", min(64, 1.7 * w / max(len(o["watermark"]), 1)), True)
    c.showPage(); c.save()
    page.merge_page(PdfReader(b).pages[0])

def build(sources, pages, o, offset=0, total=0):
    w, seen, readers = PdfWriter(), {}, {}
    for f, i, turn in pages:
        if f == -1:
            w.add_blank_page(595, 842).rotate(turn); continue
        # A separate reader for each repeat keeps duplicated pages independent.
        n = seen[f, i] = seen.get((f, i), -1) + 1
        if (f, n) not in readers: readers[f, n] = PdfReader(io.BytesIO(sources[f]))
        w.add_page(readers[f, n].pages[i]).rotate(turn)
    for n, page in enumerate(w.pages):
        stamp(page, o, offset + n, total or len(pages))
    out = io.BytesIO(); w.write(out); return out.getvalue()

def make_router(current):
    router = APIRouter(prefix="/api/v1/pdf", dependencies=[Depends(current), Depends(slot)])

    @router.post("/organize")
    def organize(files: list[UploadFile] = File(), plan: str = Form(), split: int = Form(0, ge=0, le=MAX_PAGES),
                 edits: str = Form("{}", max_length=900_000)):
        if len(files) > MAX_FILES or sum(f.size or 0 for f in files) > MAX_BYTES:
            raise HTTPException(413, "Use up to 20 files and 50 MB in total")
        o = options(edits)
        sources = [read(f) for f in files]
        counts = [len(PdfReader(io.BytesIO(d)).pages) for d in sources]
        try:
            pages = [(int(f), int(i), int(t)) for f, i, t in json.loads(plan)]
            ok = 0 < len(pages) <= MAX_PAGES and all(
                t % 90 == 0 and (f == -1 or (0 <= f < len(counts) and 0 <= i < counts[f])) for f, i, t in pages)
        except (ValueError, TypeError): ok = False
        if not ok: raise HTTPException(422, "Choose 1 to 200 valid pages")
        if not split:
            return Response(build(sources, pages, o), media_type="application/pdf")
        z = io.BytesIO()
        with zipfile.ZipFile(z, "w") as archive:
            for n, start in enumerate(range(0, len(pages), split), 1):
                archive.writestr(f"part-{n}.pdf", build(sources, pages[start:start + split], o, start, len(pages)))
        return Response(z.getvalue(), media_type="application/zip")

    @router.post("/convert")
    def to_format(target: Literal["docx", "xlsx", "pptx", "png", "jpg"], file: UploadFile = File()):
        if (file.size or 0) > MAX_BYTES: raise HTTPException(413, "The PDF is over 50 MB")
        data = read(file)
        if len(PdfReader(io.BytesIO(data)).pages) > MAX_PAGES: raise HTTPException(422, "Use a PDF of up to 200 pages")
        return Response(convert(data, target), media_type="application/octet-stream")

    @router.post("/tool/{name}")
    def tool(name: Literal["protect", "unlock", "redact", "clean", "text", "compress", "flatten", "repair", "compare"],
             files: list[UploadFile] = File(), secret: str = Form("", max_length=100)):
        if len(files) > MAX_FILES or sum(f.size or 0 for f in files) > MAX_BYTES:
            raise HTTPException(413, "Use up to 20 files and 50 MB in total")
        loaded = [(f.filename or "file.pdf", f.file.read()) for f in files]
        if any(not d.startswith(b"%PDF-") for _, d in loaded): raise HTTPException(415, "Choose PDF files only")
        try: ext, out = process(name, loaded, secret)
        except HTTPException: raise
        except Exception: raise HTTPException(422, "This PDF couldn't be processed")
        return Response(out, media_type={"pdf": "application/pdf", "txt": "text/plain", "zip": "application/zip"}[ext])

    return router
