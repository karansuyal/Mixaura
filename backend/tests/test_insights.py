from fastapi.testclient import TestClient
from test_auth import C, H, app, setup_function  # noqa: F401

def test_history_and_admin_permission(monkeypatch):
    c = TestClient(app)
    assert c.get("/api/v1/admin/stats").status_code == 401
    c.post("/api/v1/auth/register", json=C, headers=H)
    assert c.get("/api/v1/credits/history").json()[0]["amount"] == 20
    assert c.get("/api/v1/admin/stats").status_code == 403
    monkeypatch.setenv("ADMIN_EMAILS", C["email"])
    assert c.get("/api/v1/users/me").json()["is_admin"] is True
    assert c.get("/api/v1/admin/stats").json()["users"] == 1
