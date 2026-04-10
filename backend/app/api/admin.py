from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from app.core.security import require_admin
from app.core.database import get_db
from app.utils.helpers import serialize_list, serialize_doc

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users")
async def list_users(admin=Depends(require_admin)):
    db = get_db()
    users = await db.users.find({}).to_list(length=None)
    result = []
    for u in users:
        s = serialize_doc(u)
        s.pop("password", None)
        s["plantCount"] = await db.user_plants.count_documents({"userId": u["_id"]})
        result.append(s)
    return result


@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin=Depends(require_admin)):
    db = get_db()
    oid = ObjectId(user_id)
    res = await db.users.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await db.user_plants.delete_many({"userId": oid})
    await db.notifications.delete_many({"userId": oid})
    await db.chat_history.delete_many({"userId": oid})
    return {"message": "User and all data deleted"}


@router.put("/users/{user_id}/role")
async def update_role(user_id: str, role: str, admin=Depends(require_admin)):
    if role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="Role must be 'user' or 'admin'")
    db = get_db()
    await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"role": role}})
    return {"message": f"Role updated to {role}"}


@router.get("/analytics")
async def analytics(admin=Depends(require_admin)):
    db = get_db()
    return {
        "totalUsers": await db.users.count_documents({}),
        "totalPlants": await db.user_plants.count_documents({}),
        "totalChats": await db.chat_history.count_documents({}),
        "totalNotifications": await db.notifications.count_documents({}),
    }
