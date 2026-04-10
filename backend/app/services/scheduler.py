from apscheduler.schedulers.asyncio import AsyncIOScheduler
from datetime import datetime, timezone
from app.core.database import get_db

scheduler = AsyncIOScheduler()


async def generate_watering_notifications():
    db = get_db()
    if db is None:
        return
    plants = await db.user_plants.find({}).to_list(length=None)
    now = datetime.now(timezone.utc)
    inserted = 0
    for plant in plants:
        notification = {
            "userId": plant["userId"],
            "plantId": plant["_id"],
            "message": f"💧 Water your {plant['plantName']} today! Keep it healthy.",
            "isRead": False,
            "createdAt": now,
        }
        await db.notifications.insert_one(notification)
        inserted += 1
    print(f"[Scheduler] Generated {inserted} watering notifications at {now.isoformat()}")


def start_scheduler():
    scheduler.add_job(
        generate_watering_notifications,
        trigger="interval",
        hours=24,
        id="watering_notifications",
        replace_existing=True,
        next_run_time=None,  # don't run immediately on startup
    )
    scheduler.start()
    print("✅ APScheduler started — notifications every 24h")


def stop_scheduler():
    scheduler.shutdown(wait=False)
