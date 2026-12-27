import os, subprocess, sys
from pathlib import Path
from test_auth import C, H, setup_function  # sets the test environment first
from fastapi.testclient import TestClient
from app.main import app

ROOT = Path(__file__).resolve().parent.parent

def test_cors():
    c = TestClient(app)
    ask = {**H, "access-control-request-method": "POST", "access-control-request-headers": "content-type"}
    r = c.options("/api/v1/auth/login", headers=ask)
    assert r.status_code == 200
    assert r.headers["access-control-allow-origin"] == H["origin"]
    assert r.headers["access-control-allow-credentials"] == "true"
    r = c.options("/api/v1/auth/login", headers={**ask, "origin": "https://evil.test"})
    assert "access-control-allow-origin" not in r.headers

def test_password_not_echoed():
    r = TestClient(app).post("/api/v1/auth/register", json={**C, "password": "s3cret"}, headers=H)
    assert r.status_code == 422 and "s3cret" not in r.text

def test_login_revokes_previous_session():
    c = TestClient(app)
    c.post("/api/v1/auth/register", json=C, headers=H)
    old = c.cookies["session"]
    c.post("/api/v1/auth/login", json=C, headers=H)
    stale = TestClient(app, cookies={"session": old})
    assert stale.get("/api/v1/users/me").status_code == 401
    assert c.get("/api/v1/users/me").status_code == 200

def test_unsafe_production_config_refused():
    env = {**os.environ, "APP_ENV": "production"}
    r = subprocess.run([sys.executable, "-c", "import app.config"], cwd=ROOT, env=env, capture_output=True)
    assert r.returncode != 0

def test_migrations_round_trip(tmp_path):
    env = {**os.environ, "DATABASE_URL": f"sqlite:///{(tmp_path / 'm.db').as_posix()}"}
    for args in (["upgrade", "head"], ["check"], ["downgrade", "base"], ["upgrade", "head"]):
        r = subprocess.run([sys.executable, "-m", "alembic", *args], cwd=ROOT, env=env, capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
