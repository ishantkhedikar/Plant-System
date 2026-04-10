from fastapi import APIRouter, Depends
from datetime import datetime, timezone
from app.schemas.schemas import PlantGuideRequest, PlantGuideResponse, ChatRequest, ChatResponse
from app.core.security import get_current_user
from app.core.database import get_db
from app.services.ai_service import query_ollama, build_plant_guide_prompt, build_chat_prompt, parse_plant_guide

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/plant-guide", response_model=PlantGuideResponse)
async def plant_guide(body: PlantGuideRequest, current_user=Depends(get_current_user)):
    location = current_user.get("location", {})
    prompt = build_plant_guide_prompt(body.plantName, location)
    raw = await query_ollama(prompt)
    parsed = parse_plant_guide(raw)
    return PlantGuideResponse(
        plantName=body.plantName,
        rawResponse=raw,
        **parsed,
    )


@router.post("/chat", response_model=ChatResponse)
async def chat(body: ChatRequest, current_user=Depends(get_current_user)):
    db = get_db()
    uid = current_user["_id"]
    history = await db.chat_history.find({"userId": uid}).sort("timestamp", -1).limit(5).to_list(length=5)
    history.reverse()
    location = current_user.get("location", {})
    prompt = build_chat_prompt(body.message, history, location)
    response_text = await query_ollama(prompt)
    record = {
        "userId": uid,
        "message": body.message,
        "response": response_text,
        "timestamp": datetime.now(timezone.utc),
    }
    await db.chat_history.insert_one(record)
    return ChatResponse(message=body.message, response=response_text, timestamp=record["timestamp"])


@router.get("/chat/history")
async def chat_history(current_user=Depends(get_current_user)):
    db = get_db()
    history = await db.chat_history.find({"userId": current_user["_id"]}).sort("timestamp", 1).to_list(length=100)
    return [
        {
            "message": h["message"],
            "response": h["response"],
            "timestamp": h["timestamp"],
        }
        for h in history
    ]
