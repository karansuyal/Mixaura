import os
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from .db import Project, Transaction, User, Wallet, now

# Create the admin account first, then list its email here: an existing email cannot be registered again.
def is_admin(user):
    return user.email in {e.strip().lower() for e in os.getenv("ADMIN_EMAILS", "").split(",") if e.strip()}

def make_router(current, db):
    router = APIRouter(prefix="/api/v1")
    iso = lambda d: d.isoformat() + "Z"

    @router.get("/credits/history")
    def history(user=Depends(current), s=Depends(db)):
        q = select(Transaction).where(Transaction.user_id == user.id).order_by(Transaction.id.desc()).limit(50)
        return [{"id": t.id, "amount": t.amount, "reason": t.reason, "created_at": iso(t.created_at)} for t in s.scalars(q)]

    @router.get("/admin/stats")
    def stats(user=Depends(current), s=Depends(db)):
        if not is_admin(user): raise HTTPException(403, "Admins only")
        count = lambda model, *where: s.scalar(select(func.count()).select_from(model).where(*where))
        recent = s.scalars(select(User).order_by(User.id.desc()).limit(10))
        return {"users": count(User), "new_users_7d": count(User, User.created_at >= now() - timedelta(days=7)),
                "projects": count(Project), "credits_outstanding": s.scalar(select(func.coalesce(func.sum(Wallet.balance), 0))),
                "recent": [{"email": u.email, "created_at": iso(u.created_at)} for u in recent]}

    return router
