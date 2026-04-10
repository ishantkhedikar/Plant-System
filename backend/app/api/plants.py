from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime, timezone
from app.schemas.schemas import AddPlantRequest
from app.core.security import get_current_user
from app.core.database import get_db
from app.utils.helpers import serialize_doc, serialize_list

router = APIRouter(prefix="/plants", tags=["Plants"])


def _calc_growth_days(start_date: datetime) -> int:
    now = datetime.now(timezone.utc)
    start = start_date.replace(tzinfo=timezone.utc) if start_date.tzinfo is None else start_date
    return max(0, (now - start).days)


@router.post("/add", status_code=201)
async def add_plant(body: AddPlantRequest, current_user=Depends(get_current_user)):
    db = get_db()
    plant = {
        "userId": current_user["_id"],
        "plantName": body.plantName,
        "startDate": body.startDate,
        "growthDays": _calc_growth_days(body.startDate),
        "wateringSchedule": body.wateringSchedule,
        "precautions": body.precautions,
        "createdAt": datetime.now(timezone.utc),
    }
    result = await db.user_plants.insert_one(plant)
    plant["_id"] = result.inserted_id
    return serialize_doc(plant)


@router.get("/my")
async def my_plants(current_user=Depends(get_current_user)):
    db = get_db()
    plants = await db.user_plants.find({"userId": current_user["_id"]}).to_list(length=None)
    result = []
    for p in plants:
        s = serialize_doc(p)
        s["growthDays"] = _calc_growth_days(p["startDate"])
        result.append(s)
    return result


@router.delete("/{plant_id}")
async def delete_plant(plant_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    res = await db.user_plants.delete_one({"_id": ObjectId(plant_id), "userId": current_user["_id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plant not found")
    await db.notifications.delete_many({"plantId": ObjectId(plant_id)})
    return {"message": "Plant deleted"}
