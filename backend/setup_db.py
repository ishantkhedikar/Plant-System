"""
Run once to create MongoDB indexes:
  python setup_db.py
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings


async def create_indexes():
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client.plantguide

    # Users
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")

    # UserPlants
    await db.user_plants.create_index("userId")
    await db.user_plants.create_index([("userId", 1), ("plantName", 1)])

    # Notifications
    await db.notifications.create_index("userId")
    await db.notifications.create_index([("userId", 1), ("isRead", 1)])
    await db.notifications.create_index("createdAt")

    # ChatHistory
    await db.chat_history.create_index("userId")
    await db.chat_history.create_index([("userId", 1), ("timestamp", -1)])

    print("✅ All indexes created successfully")
    client.close()


if __name__ == "__main__":
    asyncio.run(create_indexes())
