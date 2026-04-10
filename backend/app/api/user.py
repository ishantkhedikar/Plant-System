from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from bson import ObjectId
from pathlib import Path
import aiofiles, uuid, os
from app.schemas.schemas import UserResponse, UserUpdateRequest, ChangePasswordRequest
from app.core.security import get_current_user, hash_password, verify_password
from app.core.database import get_db
from app.core.config import settings
from app.utils.helpers import serialize_doc

router = APIRouter(prefix="/user", tags=["User"])


def _format_user(user: dict) -> dict:
    s = serialize_doc(user)
    s.pop("password", None)
    return s


@router.get("/profile")
async def get_profile(current_user=Depends(get_current_user)):
    return _format_user(current_user)


@router.put("/update")
async def update_profile(body: UserUpdateRequest, current_user=Depends(get_current_user)):
    db = get_db()
    update = {}
    if body.name:
        update["name"] = body.name
    if body.location:
        update["location"] = body.location.model_dump()
    if not update:
        raise HTTPException(status_code=400, detail="Nothing to update")
    await db.users.update_one({"_id": current_user["_id"]}, {"$set": update})
    updated = await db.users.find_one({"_id": current_user["_id"]})
    return _format_user(updated)


@router.put("/change-password")
async def change_password(body: ChangePasswordRequest, current_user=Depends(get_current_user)):
    if not verify_password(body.current_password, current_user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    db = get_db()
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"password": hash_password(body.new_password)}}
    )
    return {"message": "Password updated successfully"}


@router.post("/upload-picture")
async def upload_picture(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    upload_dir = Path(settings.UPLOAD_DIR) / "profiles"
    upload_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename).suffix
    filename = f"{uuid.uuid4()}{ext}"
    file_path = upload_dir / filename
    async with aiofiles.open(file_path, "wb") as f:
        content = await file.read()
        await f.write(content)
    pic_url = f"/uploads/profiles/{filename}"
    db = get_db()
    await db.users.update_one({"_id": current_user["_id"]}, {"$set": {"profilePic": pic_url}})
    return {"profilePic": pic_url}
