from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from pathlib import Path
import aiofiles, uuid
from app.core.security import get_current_user
from app.core.config import settings
from app.services.image_service import analyze_plant_image

router = APIRouter(prefix="/image", tags=["Image Analysis"])


@router.post("/analyze")
async def analyze(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    upload_dir = Path(settings.UPLOAD_DIR) / "plants"
    upload_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename).suffix
    filename = f"{uuid.uuid4()}{ext}"
    file_path = upload_dir / filename
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(await file.read())
    result = await analyze_plant_image(filename, file_path)
    return result
