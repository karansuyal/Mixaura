import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # backend/

# Reads backend/.env; variables already set in the shell take priority.
if (ROOT / ".env").exists():
    for line in (ROOT / ".env").read_text(encoding="utf-8-sig").splitlines():
        key, sep, value = line.partition("=")
        if sep and not key.strip().startswith("#"):
            os.environ.setdefault(key.strip(), value.strip())

PRODUCTION = os.getenv("APP_ENV", "development") == "production"
DATABASE_URL = os.getenv("DATABASE_URL") or f"sqlite:///{(ROOT / 'mixaura.db').as_posix()}"
# Hosts such as Render give postgres:// or postgresql://; the installed driver is psycopg 3.
for prefix in ("postgres://", "postgresql://"):
    if DATABASE_URL.startswith(prefix):
        DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL[len(prefix):]
ORIGIN = os.getenv("APP_ORIGIN", "http://localhost:5173").rstrip("/")
SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"
TRIAL = int(os.getenv("TRIAL_CREDITS", "20"))

if ORIGIN == "*" or TRIAL < 0:
    raise RuntimeError("APP_ORIGIN must be one exact origin and TRIAL_CREDITS cannot be negative")
if PRODUCTION and not (SECURE and ORIGIN.startswith("https://") and DATABASE_URL.startswith("postgresql")):
    raise RuntimeError("Production needs COOKIE_SECURE=true, an https APP_ORIGIN and PostgreSQL")
