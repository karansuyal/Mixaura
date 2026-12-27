import io, json, zipfile
from fastapi.testclient import TestClient
from pypdf import PdfReader, PdfWriter
from test_auth import C, H, app, setup_function  # noqa: F401

def pdf(*widths):
    w = PdfWriter()
    for x in widths: w.add_blank_page(x, 300)
    b = io.BytesIO(); w.write(b); return b.getvalue()

def test_organize():
    c = TestClient(app)
    files = [("files", ("a.pdf", pdf(100, 200))), ("files", ("b.pdf", pdf(300)))]
    post = lambda plan, f=files, **d: c.post("/api/v1/pdf/organize", files=f, data={"plan": json.dumps(plan), **d}, headers=H)
    assert post([[0, 0, 0]]).status_code == 401
    c.post("/api/v1/auth/register", json=C, headers=H)
    r = post([[1, 0, 0], [0, 1, 90], [0, 1, 0], [-1, 0, 0]])
    pages = PdfReader(io.BytesIO(r.content)).pages
    assert [int(p.mediabox.width) for p in pages] == [300, 200, 200, 595]
    assert [p.rotation for p in pages] == [0, 90, 0, 0]
    z = zipfile.ZipFile(io.BytesIO(post([[0, 0, 0], [0, 1, 0]], split=1).content))
    assert z.namelist() == ["part-1.pdf", "part-2.pdf"]
    assert post([[0, 9, 0]]).status_code == 422
    assert post([[0, 0, 0]], [("files", ("x.pdf", b"nope"))]).status_code == 415

def test_edits():
    c = TestClient(app)
    c.post("/api/v1/auth/register", json=C, headers=H)
    post = lambda edits: c.post("/api/v1/pdf/organize", files=[("files", ("a.pdf", pdf(300, 300)))],
                                data={"plan": "[[0,0,90],[0,1,0]]", "edits": json.dumps(edits)}, headers=H)
    r = post({"watermark": "DRAFT", "header": "Top", "numbers": True})
    text = PdfReader(io.BytesIO(r.content)).pages[1].extract_text()
    assert all(s in text for s in ("DRAFT", "Top", "2 / 2"))
    assert post({"watermark": "नमस्ते"}).status_code == 422
    assert post({"sign": {"page": 0, "pos": "br", "image": "data:image/png;base64,AAAA"}}).status_code == 422

def test_marks():
    c = TestClient(app)
    c.post("/api/v1/auth/register", json=C, headers=H)
    post = lambda m: c.post("/api/v1/pdf/organize", files=[("files", ("a.pdf", pdf(300)))],
                            data={"plan": "[[0,0,0]]", "edits": json.dumps({"marks": {"0": m}})}, headers=H)
    base = {"color": "#ff0000", "size": 14, "points": [[0.1, 0.2], [0.6, 0.7]]}
    r = post([{**base, "type": t, "text": "Hello"} for t in ("highlight", "rect", "ellipse", "line", "draw", "text")])
    assert "Hello" in PdfReader(io.BytesIO(r.content)).pages[0].extract_text()
    assert post([{**base, "type": "rect", "color": "red"}]).status_code == 422

def test_convert():
    from docx import Document
    from openpyxl import load_workbook
    from reportlab.pdfgen.canvas import Canvas
    b = io.BytesIO(); k = Canvas(b)
    k.drawString(60, 700, "Invoice"); k.grid([50, 150, 250], [500, 530, 560])
    k.drawString(60, 540, "=1+1"); k.drawString(160, 540, "Price"); k.save()
    c = TestClient(app)
    post = lambda t, data=b.getvalue(): c.post(f"/api/v1/pdf/convert?target={t}", files={"file": ("a.pdf", data)}, headers=H)
    assert post("docx").status_code == 401
    c.post("/api/v1/auth/register", json=C, headers=H)
    assert "Invoice" in "".join(p.text for p in Document(io.BytesIO(post("docx").content)).paragraphs)
    cell = load_workbook(io.BytesIO(post("xlsx").content)).active["A1"]
    assert (cell.value, cell.data_type) == ("=1+1", "s")
    assert zipfile.ZipFile(io.BytesIO(post("png").content)).namelist() == ["page-1.png"]
    assert post("jpg").status_code == post("pptx").status_code == 200
    assert post("docx", pdf(100)).status_code == 422

def test_tools():
    from reportlab.pdfgen.canvas import Canvas
    b = io.BytesIO(); k = Canvas(b); k.setFont("Helvetica", 24); k.drawString(60, 700, "Secret 1234"); k.save()
    doc = b.getvalue()
    c = TestClient(app)
    c.post("/api/v1/auth/register", json=C, headers=H)
    post = lambda name, data=doc, secret="", n=1: c.post(f"/api/v1/pdf/tool/{name}", data={"secret": secret}, headers=H,
                                                         files=[("files", ("a.pdf", data))] * n)
    locked = post("protect", secret="letmein1").content
    assert PdfReader(io.BytesIO(locked)).is_encrypted
    assert post("unlock", locked, "wrong-pass").status_code == 422
    assert "Secret" in PdfReader(io.BytesIO(post("unlock", locked, "letmein1").content)).pages[0].extract_text()
    gone = PdfReader(io.BytesIO(post("redact", secret="1234").content))
    assert gone.pages[0].extract_text() == ""
    im = gone.pages[0].images[0].image.convert("L")
    assert min(im.getdata()) < 20
    assert post("redact", secret="absent").status_code == 422
    for name in ("text", "clean", "flatten", "repair"): assert post(name).status_code == 200, name
    assert "No differences" in post("compare", n=2).text
    assert zipfile.ZipFile(io.BytesIO(post("clean", n=2).content)).namelist() == ["1-clean.pdf", "2-clean.pdf"]
