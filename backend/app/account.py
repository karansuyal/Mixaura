import hashlib, logging, os, secrets, smtplib, ssl
from datetime import timedelta
from email.message import EmailMessage
import httpx
from fastapi import APIRouter, BackgroundTasks, Cookie, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import delete, select
from .config import ORIGIN, PRODUCTION
from .db import LoginSession, PasswordReset, User, now

class Forgot(BaseModel): email: EmailStr
class Reset(BaseModel):
    token: str = Field(max_length=100)
    password: str = Field(min_length=10, max_length=128)
class Change(BaseModel):
    current_password: str = Field(max_length=128)
    new_password: str = Field(min_length=10, max_length=128)
class Confirm(BaseModel): password: str = Field(max_length=128)

def digest(t): return hashlib.sha256(t.encode()).hexdigest()

def send(to: str, link: str):
    key = os.getenv("BREVO_API_KEY")
    if key:  # HTTPS, for hosts that block SMTP ports
        try:
            httpx.post("https://api.brevo.com/v3/smtp/email", headers={"api-key": key}, timeout=15, json={
                "sender": {"email": os.environ["MAIL_FROM"]}, "to": [{"email": to}], "subject": "Reset your Mixaura password",
                "textContent": f"Open this link within 30 minutes to set a new password:\n\n{link}"}).raise_for_status()
        except (httpx.HTTPError, KeyError):
            logging.exception("Password reset email failed")
        return
    host = os.getenv("SMTP_HOST")
    if not host:  # development only; production is refused before reaching here
        print(f"PASSWORD RESET LINK for {to}: {link}", flush=True); return
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = "Reset your Mixaura password", os.environ["MAIL_FROM"], to
    msg.set_content(f"Open this link within 30 minutes to set a new password:\n\n{link}\n\nIf you didn't ask for this, ignore this email.")
    try:
        with smtplib.SMTP(host, int(os.getenv("SMTP_PORT", "587")), timeout=15) as smtp:
            smtp.starttls(context=ssl.create_default_context())
            smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
            smtp.send_message(msg)
    except (OSError, smtplib.SMTPException, KeyError):
        logging.exception("Password reset email failed")

def make_router(current, db, limit, ph, start):
    router = APIRouter(prefix="/api/v1")

    def check(user, password):
        try: ph.verify(user.password_hash, password)
        except Exception: raise HTTPException(403, "Current password is incorrect")

    def set_password(s, user, password):
        user.password_hash = ph.hash(password)
        s.execute(delete(LoginSession).where(LoginSession.user_id == user.id))
        s.execute(delete(PasswordReset).where(PasswordReset.user_id == user.id))

    @router.post("/auth/forgot-password", status_code=202, dependencies=[Depends(limit)])
    def forgot(body: Forgot, tasks: BackgroundTasks, s=Depends(db)):
        if PRODUCTION and not (os.getenv("SMTP_HOST") or os.getenv("BREVO_API_KEY")):
            raise HTTPException(503, "Password reset email isn't configured")
        user = s.scalar(select(User).where(User.email == body.email.lower()))
        if user:
            token = secrets.token_urlsafe(32)
            s.execute(delete(PasswordReset).where(PasswordReset.user_id == user.id))
            s.add(PasswordReset(token_hash=digest(token), user_id=user.id, expires_at=now() + timedelta(minutes=30)))
            s.commit()
            # The token sits after "#", so it isn't sent to the web server or in referrers.
            tasks.add_task(send, user.email, f"{ORIGIN}/reset-password#{token}")
        return {"detail": "If that account exists, a reset link has been sent."}

    @router.post("/auth/reset-password", status_code=204, dependencies=[Depends(limit)])
    def reset(body: Reset, s=Depends(db)):
        row = s.get(PasswordReset, digest(body.token))
        if not row or row.expires_at < now():
            raise HTTPException(400, "This link is invalid or has expired. Ask for a new one.")
        set_password(s, s.get(User, row.user_id), body.password)
        s.commit()

    @router.post("/users/me/password", status_code=204, dependencies=[Depends(limit)])
    def change(body: Change, res: Response, user=Depends(current), s=Depends(db)):
        check(user, body.current_password)
        set_password(s, user, body.new_password)
        start(s, res, user)

    @router.post("/users/me/delete", status_code=204, dependencies=[Depends(limit)])
    def remove(body: Confirm, res: Response, user=Depends(current), s=Depends(db)):
        check(user, body.password)
        s.delete(user); s.commit()
        res.delete_cookie("session")

    return router
