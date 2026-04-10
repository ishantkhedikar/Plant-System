import httpx
from app.core.config import settings

OLLAMA_URL = f"{settings.OLLAMA_BASE_URL}/api/generate"


async def query_ollama(prompt: str) -> str:
    payload = {
        "model": settings.OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            resp = await client.post(OLLAMA_URL, json=payload)
            resp.raise_for_status()
            return resp.json().get("response", "No response from model.")
        except httpx.ConnectError:
            return "AI service unavailable. Please ensure Ollama is running with TinyLlama model."
        except Exception as e:
            return f"AI error: {str(e)}"


def build_plant_guide_prompt(plant: str, location: dict) -> str:
    loc = f"{location.get('state', '')}, {location.get('country', 'Unknown')}".strip(", ")
    return f"""You are an expert agricultural assistant.

User Location: {loc}
Plant: {plant}

Provide a structured guide with these exact sections:

1. GROWTH STAGES: Describe each growth stage from seed to harvest.
2. WATERING SCHEDULE: How often and how much to water.
3. SOIL REQUIREMENTS: Ideal soil type, pH, and nutrients.
4. PRECAUTIONS: Common diseases, pests, and care warnings.

Be concise and practical."""


def build_chat_prompt(message: str, history: list, location: dict) -> str:
    loc = f"{location.get('state', '')}, {location.get('country', 'Unknown')}".strip(", ")
    context = "\n".join([f"User: {h['message']}\nAssistant: {h['response']}" for h in history[-5:]])
    return f"""You are a helpful agricultural assistant for a user in {loc}.

Previous conversation:
{context}

User: {message}
Assistant:"""


def parse_plant_guide(raw: str) -> dict:
    sections = {"lifecycle": "", "watering": "", "soil": "", "precautions": ""}
    current = None
    lines = raw.split("\n")
    for line in lines:
        l = line.strip()
        if "GROWTH STAGES" in l.upper() or "1." in l:
            current = "lifecycle"
        elif "WATERING" in l.upper() or "2." in l:
            current = "watering"
        elif "SOIL" in l.upper() or "3." in l:
            current = "soil"
        elif "PRECAUTION" in l.upper() or "4." in l:
            current = "precautions"
        elif current and l:
            sections[current] += l + " "
    # fallback: if parsing fails, put everything in lifecycle
    if not any(sections.values()):
        sections["lifecycle"] = raw
    return {k: v.strip() for k, v in sections.items()}
