from fastapi import APIRouter, Depends
from bson import ObjectId
from app.core.security import get_current_user
from app.core.database import get_db
from app.utils.helpers import serialize_list

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
async def get_notifications(current_user=Depends(get_current_user)):
    db = get_db()
    notifs = await db.notifications.find({"userId": current_user["_id"]}).sort("createdAt", -1).limit(50).to_list(length=50)
    return serialize_list(notifs)


@router.put("/{notif_id}/read")
async def mark_read(notif_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    await db.notifications.update_one(
        {"_id": ObjectId(notif_id), "userId": current_user["_id"]},
        {"$set": {"isRead": True}}
    )
    return {"message": "Marked as read"}


@router.put("/read-all")
async def mark_all_read(current_user=Depends(get_current_user)):
    db = get_db()
    await db.notifications.update_many(
        {"userId": current_user["_id"], "isRead": False},
        {"$set": {"isRead": True}}
    )
    return {"message": "All notifications marked as read"}


@router.get("/unread-count")
async def unread_count(current_user=Depends(get_current_user)):
    db = get_db()
    count = await db.notifications.count_documents({"userId": current_user["_id"], "isRead": False})
    return {"count": count}
