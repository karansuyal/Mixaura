"""Security and optimise tools. Nothing is stored."""
import difflib, io, zipfile
import pypdfium2
from fastapi import HTTPException
from PIL import ImageDraw
from pypdf import PdfReader, PdfWriter
from pypdfium2.raw import FPDFPage_Flatten
from .convert import LOCK

def save(w):
    b = io.BytesIO(); w.write(b); return b.getvalue()

def open_pdf(data, name, password=""):
    try:
        r = PdfReader(io.BytesIO(data))
        if r.is_encrypted and not (password and r.decrypt(password)):
            raise HTTPException(422, f"{name}: a correct password is needed")
        if len(r.pages) > 200: raise HTTPException(422, "Use PDFs of up to 200 pages")
        return r
    except HTTPException: raise
    except Exception: raise HTTPException(422, f"{name} can't be read")

def text_of(r): return "\n\n".join(p.extract_text() or "" for p in r.pages)

def redact(data, term):
    with LOCK:
        doc, pages, hits = pypdfium2.PdfDocument(data), [], 0
        if len(doc) > 50: raise HTTPException(422, "Redaction works up to 50 pages")
        for page in doc:
            text = page.get_textpage()
            if not text.count_chars(): raise HTTPException(422, "A page has no searchable text, so it can't be checked. Nothing was redacted.")
            image = page.render(scale=min(2, 3000 / max(page.get_size()))).to_pil().convert("RGB")
            pen, search = ImageDraw.Draw(image), text.search(term)
            while found := search.get_next():
                hits += 1
                for i in range(found[0], found[0] + found[1]):
                    l, b, r, t = text.get_charbox(i, loose=True)
                    xs, ys = zip(*[page_to_pixel(page, image, x, y) for x, y in ((l, b), (r, t))])
                    pen.rectangle([min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1], fill="black")
            pages.append(image)
    if not hits: raise HTTPException(422, "That text wasn't found. Nothing was redacted.")
    out = io.BytesIO(); pages[0].save(out, "PDF", save_all=True, append_images=pages[1:], resolution=144)
    return out.getvalue()

def page_to_pixel(page, image, x, y):
    left, bottom, right, top = page.get_bbox()
    u, v = (x - left) / (right - left), (y - bottom) / (top - bottom)
    u, v = {0: (u, 1 - v), 90: (v, u), 180: (1 - u, v), 270: (1 - v, 1 - u)}[page.get_rotation()]
    return u * image.width, v * image.height

def run(name, data, filename, secret):
    """Returns (extension, bytes) for one file."""
    r = open_pdf(data, filename, secret if name == "unlock" else "")
    if name == "text":
        text = text_of(r).strip()
        if not text: raise HTTPException(422, "No selectable text. Use OCR for scans.")
        return "txt", text.encode()
    if name == "redact":
        if not secret.strip(): raise HTTPException(422, "Type the text to redact")
        return "pdf", redact(data, secret.strip())
    if name in ("flatten", "repair"):
        with LOCK:
            doc = pypdfium2.PdfDocument(data)
            if name == "flatten":
                doc.init_forms()
                # The raw call also works for annotated PDFs that have no form fields.
                for i in range(len(doc)):
                    if FPDFPage_Flatten(doc[i], 0) == 0: raise HTTPException(422, f"{filename} couldn't be flattened")
            b = io.BytesIO(); doc.save(b); return "pdf", b.getvalue()
    if name in ("clean", "unlock"):
        w = PdfWriter()
        for p in r.pages: w.add_page(p)
        if name == "clean": w.metadata = None
        return "pdf", save(w)
    w = PdfWriter(clone_from=r)
    if name == "protect":
        if len(secret) < 6: raise HTTPException(422, "Use a password of at least 6 characters")
        w.encrypt(secret, algorithm="AES-256")
        return "pdf", save(w)
    for page in w.pages:
        page.compress_content_streams()
        for img in page.images:
            try: img.replace(img.image, quality=60)
            except Exception: pass  # unsupported image types stay as they are
    w.compress_identical_objects()
    out = save(w)
    if len(out) >= len(data): raise HTTPException(422, f"{filename} is already as small as this tool can make it")
    return "pdf", out

def process(name, files, secret):
    if name == "compare":
        if len(files) != 2: raise HTTPException(422, "Choose exactly two PDFs")
        a, b = (text_of(open_pdf(d, n)).splitlines() for n, d in files)
        diff = "\n".join(difflib.unified_diff(a, b, files[0][0], files[1][0], lineterm=""))
        return "txt", (diff or "No differences in the text. Images and layout are not compared.").encode()
    if len(files) == 1: return run(name, files[0][1], files[0][0], secret)
    z = io.BytesIO()
    with zipfile.ZipFile(z, "w") as archive:
        for n, (filename, data) in enumerate(files, 1):
            ext, out = run(name, data, filename, secret)
            archive.writestr(f"{n}-{name}.{ext}", out)
    return "zip", z.getvalue()
