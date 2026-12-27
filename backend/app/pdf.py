"""Organize PDFs. Files are processed for this request only and never stored by the app."""
import io, json, zipfile
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pypdf import PdfReader, PdfWriter

MAX_BYTES, MAX_PAGES, MAX_FILES = 50 * 1024 * 1024, 200, 20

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

def build(sources, pages):
    w, seen, readers = PdfWriter(), {}, {}
    for f, i, turn in pages:
        if f == -1:
            w.add_blank_page(595, 842).rotate(turn); continue
        # A separate reader for each repeat keeps duplicated pages independent.
        n = seen[f, i] = seen.get((f, i), -1) + 1
        if (f, n) not in readers: readers[f, n] = PdfReader(io.BytesIO(sources[f]))
        w.add_page(readers[f, n].pages[i]).rotate(turn)
    out = io.BytesIO(); w.write(out); return out.getvalue()

def make_router(current):
    router = APIRouter(prefix="/api/v1/pdf", dependencies=[Depends(current)])

    @router.post("/organize")
    def organize(files: list[UploadFile] = File(), plan: str = Form(), split: int = Form(0, ge=0, le=MAX_PAGES)):
        if len(files) > MAX_FILES or sum(f.size or 0 for f in files) > MAX_BYTES:
            raise HTTPException(413, "Use up to 20 files and 50 MB in total")
        sources = [read(f) for f in files]
        counts = [len(PdfReader(io.BytesIO(d)).pages) for d in sources]
        try:
            pages = [(int(f), int(i), int(t)) for f, i, t in json.loads(plan)]
            ok = 0 < len(pages) <= MAX_PAGES and all(
                t % 90 == 0 and (f == -1 or (0 <= f < len(counts) and 0 <= i < counts[f])) for f, i, t in pages)
        except (ValueError, TypeError): ok = False
        if not ok: raise HTTPException(422, "Choose 1 to 200 valid pages")
        if not split:
            return Response(build(sources, pages), media_type="application/pdf")
        z = io.BytesIO()
        with zipfile.ZipFile(z, "w") as archive:
            for n, start in enumerate(range(0, len(pages), split), 1):
                archive.writestr(f"part-{n}.pdf", build(sources, pages[start:start + split]))
        return Response(z.getvalue(), media_type="application/zip")

    return router
