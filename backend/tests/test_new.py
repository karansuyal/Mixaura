import io
from PIL import Image
from test_auth import C, H, setup_function  # sets the test environment first
from fastapi.testclient import TestClient
from app.main import app
from app.pdf import build, options

def test_hindi_text():
    o = options('{"watermark": "गोपनीय", "header": "नमस्ते"}')
    assert build([], [(-1, 0, 0)], o).startswith(b"%PDF-")

def test_thumbnail():
    c, buffer = TestClient(app), io.BytesIO()
    c.post("/api/v1/auth/register", json=C, headers=H)
    Image.new("RGB", (900, 600), "red").save(buffer, "PNG")
    saved = c.post("/api/v1/projects?name=a", content=buffer.getvalue(), headers=H).json()
    r = c.get(f"/api/v1/projects/{saved['id']}/thumb")
    assert r.status_code == 200 and Image.open(io.BytesIO(r.content)).width == 360
