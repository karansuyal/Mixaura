"""PDF to other formats. Nothing is stored."""
import io, re, threading, zipfile
import pdfplumber, pypdfium2
from docx import Document
from fastapi import HTTPException
from openpyxl import Workbook
from pptx import Presentation

LOCK = threading.Lock()  # PDFium is not thread-safe
clean = lambda s: re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]", "", s or "")

def images(data, fmt, dpi=150):
    with LOCK:
        doc = pypdfium2.PdfDocument(data)
        if len(doc) > 50: raise HTTPException(422, "Image and PowerPoint export work up to 50 pages")
        for page in doc:
            w, h = page.get_size()
            scale = min(dpi / 72, 3000 / max(w, h))  # caps memory for very large pages
            b = io.BytesIO(); page.render(scale=scale).to_pil().convert("RGB").save(b, fmt, quality=90)
            yield b.getvalue(), w, h

def convert(data, target):
    out = io.BytesIO()
    if target in ("png", "jpg"):
        with zipfile.ZipFile(out, "w") as z:
            for n, (img, _, _) in enumerate(images(data, "PNG" if target == "png" else "JPEG"), 1):
                z.writestr(f"page-{n}.{target}", img)
    elif target == "pptx":
        deck = Presentation()
        for n, (img, w, h) in enumerate(images(data, "PNG", 110)):
            if not n: deck.slide_width, deck.slide_height = int(w * 12700), int(h * 12700)
            k = min(deck.slide_width / w, deck.slide_height / h)
            deck.slides.add_slide(deck.slide_layouts[6]).shapes.add_picture(
                io.BytesIO(img), int((deck.slide_width - w * k) / 2), int((deck.slide_height - h * k) / 2), int(w * k), int(h * k))
        deck.save(out)
    else:
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            if target == "docx":
                doc, found = Document(), False
                for n, page in enumerate(pdf.pages):
                    if n: doc.add_page_break()
                    for line in clean(page.extract_text()).splitlines():
                        doc.add_paragraph(line); found = True
                if not found: raise HTTPException(422, "No selectable text found. Scanned pages need OCR, which isn't available yet.")
                doc.save(out)
            else:
                book = Workbook(); book.remove(book.active)
                for n, page in enumerate(pdf.pages, 1):
                    for t, table in enumerate(page.extract_tables(), 1):
                        sheet = book.create_sheet(f"Page {n} table {t}")
                        for r, row in enumerate(table, 1):
                            for c, value in enumerate(row, 1):
                                sheet.cell(r, c, clean(value)).data_type = "s"  # never run PDF text as a formula
                if not book.sheetnames: raise HTTPException(422, "No tables with visible borders were found")
                book.save(out)
    return out.getvalue()
