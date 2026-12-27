from test_auth import C, H, setup_function  # sets the test environment first
from fastapi.testclient import TestClient
from app import account
from app.main import app

def test_reset_change_delete(monkeypatch):
    links = []
    monkeypatch.delenv("SMTP_HOST", raising=False)
    monkeypatch.setattr(account, "send", lambda to, link: links.append(link))
    c = TestClient(app, headers=H)
    c.post("/api/v1/auth/register", json=C)
    assert c.post("/api/v1/auth/forgot-password", json={"email": "no@example.com"}).status_code == 202 and not links
    c.post("/api/v1/auth/forgot-password", json={"email": C["email"]})
    body = {"token": links[0].split("#")[1], "password": "a-brand-new-password"}
    assert c.post("/api/v1/auth/reset-password", json=body).status_code == 204
    assert c.post("/api/v1/auth/reset-password", json=body).status_code == 400  # single use
    assert c.get("/api/v1/users/me").status_code == 401
    c.post("/api/v1/auth/login", json={**C, "password": body["password"]})
    change = {"current_password": "wrong", "new_password": "another-password-1"}
    assert c.post("/api/v1/users/me/password", json=change).status_code == 403
    change["current_password"] = body["password"]
    assert c.post("/api/v1/users/me/password", json=change).status_code == 204
    assert c.get("/api/v1/users/me").status_code == 200
    assert c.post("/api/v1/users/me/delete", json={"password": "another-password-1"}).status_code == 204
    assert c.post("/api/v1/auth/register", json=C).status_code == 201
