import io
from PIL import Image
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy import func, select
from .db import Project, now

MAX_BYTES, MAX_PROJECTS = 10 * 1024 * 1024, 20

def sniff(b: bytes):
    """Type from the file's own bytes; the Content-Type header is not trusted."""
    if b.startswith(b"\x89PNG\r\n\x1a\n"): return "image/png"
    if b.startswith(b"\xff\xd8\xff"): return "image/jpeg"
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP": return "image/webp"

async def read_image(request: Request):
    body = bytearray()
    async for chunk in request.stream():
        body += chunk
        if len(body) > MAX_BYTES: raise HTTPException(413, "The image is over 10 MB. Resize it and save again.")
    mime = sniff(bytes(body))
    if not mime: raise HTTPException(415, "Only PNG, JPG and WebP can be saved")
    return bytes(body), mime

def make_router(current, db):
    router = APIRouter(prefix="/api/v1/projects")
    out = lambda p: {"id": p.id, "name": p.name, "updated_at": p.updated_at.isoformat() + "Z"}

    def owned(project_id: int, user=Depends(current), s=Depends(db)):
        p = s.get(Project, project_id)
        if not p or p.user_id != user.id: raise HTTPException(404, "Project not found")
        return p

    @router.get("")
    def index(user=Depends(current), s=Depends(db)):
        q = select(Project).where(Project.user_id == user.id).order_by(Project.updated_at.desc())
        return [out(p) for p in s.scalars(q)]

    @router.post("", status_code=201)
    def create(name: str = Query(min_length=1, max_length=100), user=Depends(current), image=Depends(read_image), s=Depends(db)):
        if s.scalar(select(func.count()).select_from(Project).where(Project.user_id == user.id)) >= MAX_PROJECTS:
            raise HTTPException(409, "You have 20 projects. Delete one to save another.")
        p = Project(user_id=user.id, name=name, data=image[0], mime=image[1])
        s.add(p); s.commit()
        return out(p)

    @router.put("/{project_id}")
    def update(p=Depends(owned), image=Depends(read_image), s=Depends(db)):
        p.data, p.mime, p.updated_at = image[0], image[1], now()
        s.commit()
        return out(p)

    @router.get("/{project_id}/image")
    def picture(p=Depends(owned)):
        return Response(p.data, media_type=p.mime)

    @router.get("/{project_id}/thumb")
    def thumb(p=Depends(owned)):
        try:
            image = Image.open(io.BytesIO(p.data))
            if image.width * image.height > 40_000_000: raise ValueError
            image.thumbnail((360, 360))
            out = io.BytesIO(); image.save(out, "WEBP", quality=75)
        except Exception: raise HTTPException(422, "No preview for this image")
        return Response(out.getvalue(), media_type="image/webp")

    @router.delete("/{project_id}", status_code=204)
    def remove(p=Depends(owned), s=Depends(db)):
        s.delete(p); s.commit()

    return router
