import hashlib, secrets, time
from collections import defaultdict, deque
from datetime import timedelta
from argon2 import PasswordHasher
from argon2.exceptions import Argon2Error, InvalidHashError
from fastapi import Cookie, Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from .config import ORIGIN, SECURE, TRIAL
from .db import LoginSession, Session, Transaction, User, Wallet, now
from .account import make_router as account_router
from .projects import make_router
from .pdf import make_router as pdf_router
from .insights import make_router as insights_router, is_admin

app = FastAPI(title="Mixaura API")
ph = PasswordHasher()
DUMMY = ph.hash("timing-equaliser")
hits = defaultdict(deque)  # per process; move to Redis before scaling out

class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)

def db():
    with Session() as s: yield s

def digest(t): return hashlib.sha256(t.encode()).hexdigest()

@app.middleware("http")
async def guard(request: Request, call_next):
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        if request.headers.get("origin") != ORIGIN:
            return JSONResponse({"detail": "Origin not allowed"}, 403)
    if request.url.path.startswith("/api/v1/pdf") and int(request.headers.get("content-length") or 0) > 55 * 1024 * 1024:
        return JSONResponse({"detail": "Upload is over 50 MB"}, 413)
    res = await call_next(request)
    res.headers["X-Content-Type-Options"] = "nosniff"
    res.headers["X-Frame-Options"] = "DENY"
    res.headers["Cache-Control"] = "no-store"
    return res

# Added after guard so it wraps it: preflights and refused requests get CORS headers too.
app.add_middleware(CORSMiddleware, allow_origins=[ORIGIN], allow_credentials=True,
                   allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Content-Type"])

@app.exception_handler(RequestValidationError)
async def invalid(request: Request, exc: RequestValidationError):
    # FastAPI's default response echoes the submitted value, including passwords.
    return JSONResponse({"detail": [{"loc": e["loc"], "msg": e["msg"]} for e in exc.errors()]}, 422)

def hit(key: str, maximum: int):
    t = time.monotonic()
    if len(hits) > 10_000:
        for stale in [k for k, v in hits.items() if not v or t - v[-1] > 60]: del hits[stale]
    q = hits[key]
    while q and t - q[0] > 60: q.popleft()
    if len(q) >= maximum: raise HTTPException(429, "Too many attempts. Wait a minute.")
    q.append(t)

def limit(request: Request):
    hit(f"ip:{request.client.host}", 60)

def revoke(s, token: str | None):
    if token: s.execute(delete(LoginSession).where(LoginSession.token_hash == digest(token)))

def start(s, res: Response, user: User, old: str | None = None):
    revoke(s, old)
    s.execute(delete(LoginSession).where(LoginSession.user_id == user.id, LoginSession.expires_at < now()))
    token = secrets.token_urlsafe(32)
    s.add(LoginSession(token_hash=digest(token), user_id=user.id, expires_at=now() + timedelta(days=7)))
    s.commit()
    res.set_cookie("session", token, httponly=True, secure=SECURE, samesite="lax", max_age=604800)

def current(session: str | None = Cookie(None), s=Depends(db)):
    row = s.get(LoginSession, digest(session)) if session else None
    if not row or row.expires_at < now(): raise HTTPException(401, "Sign in required")
    return s.get(User, row.user_id)

@app.get("/health")
def health(s=Depends(db)):
    s.execute(select(1)); return {"status": "ok"}

@app.post("/api/v1/auth/register", status_code=201, dependencies=[Depends(limit)])
def register(c: Credentials, res: Response, session: str | None = Cookie(None), s=Depends(db)):
    user = User(email=c.email.lower(), password_hash=ph.hash(c.password))
    try:
        s.add(user); s.flush()
    except IntegrityError:
        s.rollback()
        raise HTTPException(409, "An account with this email already exists")
    s.add_all([Wallet(user_id=user.id, balance=TRIAL),
               Transaction(user_id=user.id, amount=TRIAL, reason="trial", key=f"trial:{user.id}")])
    start(s, res, user, session)
    return {"email": user.email}

@app.post("/api/v1/auth/login", dependencies=[Depends(limit)])
def login(c: Credentials, res: Response, session: str | None = Cookie(None), s=Depends(db)):
    hit(f"login:{c.email.lower()}", 10)
    user = s.scalar(select(User).where(User.email == c.email.lower()))
    try:
        ph.verify(user.password_hash if user else DUMMY, c.password)
    except (Argon2Error, InvalidHashError):
        user = None
    if not user: raise HTTPException(401, "Email or password is incorrect")
    if ph.check_needs_rehash(user.password_hash):
        user.password_hash = ph.hash(c.password)
    start(s, res, user, session)
    return {"email": user.email}

@app.post("/api/v1/auth/logout", status_code=204)
def logout(res: Response, session: str | None = Cookie(None), s=Depends(db)):
    revoke(s, session); s.commit()
    res.delete_cookie("session", httponly=True, secure=SECURE, samesite="lax")

@app.get("/api/v1/users/me")
def me(user=Depends(current), s=Depends(db)):
    return {"email": user.email, "credits": s.get(Wallet, user.id).balance,
            "is_admin": is_admin(user)}

app.include_router(make_router(current, db))
app.include_router(account_router(current, db, limit, ph, start))
app.include_router(insights_router(current, db))
app.include_router(pdf_router(current))
