import os
os.environ.update(DATABASE_URL="sqlite:///./test.db", COOKIE_SECURE="false",
                  APP_ENV="development", APP_ORIGIN="http://localhost:5173", TRIAL_CREDITS="20")
from fastapi.testclient import TestClient
from app.db import Base, engine
from app.main import app, hits

H = {"origin": "http://localhost:5173"}
C = {"email": "a@example.com", "password": "correct-horse-battery"}

def setup_function():
    Base.metadata.drop_all(engine); Base.metadata.create_all(engine); hits.clear()

def test_account_lifecycle():
    c = TestClient(app)
    assert c.post("/api/v1/auth/register", json=C, headers=H).status_code == 201
    assert c.get("/api/v1/users/me").json()["credits"] == 20
    assert c.post("/api/v1/auth/register", json=C, headers=H).status_code == 409
    assert c.post("/api/v1/auth/logout", headers=H).status_code == 204
    assert c.get("/api/v1/users/me").status_code == 401
    bad = {**C, "password": "wrong-password-here"}
    assert c.post("/api/v1/auth/login", json=bad, headers=H).status_code == 401
    assert c.post("/api/v1/auth/login", json=C, headers=H).status_code == 200

def test_foreign_origin_and_rate_limit():
    c = TestClient(app)
    assert c.post("/api/v1/auth/login", json=C, headers={"origin": "https://evil.test"}).status_code == 403
    codes = [c.post("/api/v1/auth/login", json=C, headers=H).status_code for _ in range(11)]
    assert codes[-1] == 429
