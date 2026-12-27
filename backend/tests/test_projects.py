from test_auth import C, H, setup_function  # sets the test environment first
from fastapi.testclient import TestClient
from app.main import app

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 20

def user(email):
    c = TestClient(app, headers=H)
    c.post("/api/v1/auth/register", json={**C, "email": email})
    return c

def test_projects_are_private_and_validated():
    a, b = user("a@example.com"), user("b@example.com")
    assert a.post("/api/v1/projects?name=x", content=b"<svg/>").status_code == 415
    assert a.post("/api/v1/projects?name=x", content=PNG + b"0" * 11_000_000).status_code == 413
    pid = a.post("/api/v1/projects?name=x", content=PNG).json()["id"]
    url = f"/api/v1/projects/{pid}"
    assert a.get(url + "/image").content == PNG
    assert b.get("/api/v1/projects").json() == []
    assert [b.get(url + "/image").status_code, b.put(url, content=PNG).status_code, b.delete(url).status_code] == [404] * 3
    assert a.put(url, content=PNG + b"1").status_code == 200
    assert a.delete(url).status_code == 204
    assert TestClient(app).get("/api/v1/projects").status_code == 401
