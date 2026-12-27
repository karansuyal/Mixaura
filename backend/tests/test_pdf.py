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
