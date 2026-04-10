import random
from pathlib import Path

DIAGNOSES = [
    {
        "diagnosis": "Healthy Plant",
        "confidence": 0.92,
        "recommendations": ["Continue regular watering", "Maintain current fertilization schedule", "Ensure adequate sunlight"],
    },
    {
        "diagnosis": "Early signs of Leaf Blight",
        "confidence": 0.78,
        "recommendations": ["Apply copper-based fungicide", "Reduce overhead watering", "Remove affected leaves immediately", "Improve air circulation"],
    },
    {
        "diagnosis": "Nitrogen Deficiency",
        "confidence": 0.85,
        "recommendations": ["Apply nitrogen-rich fertilizer", "Check soil pH (ideal 6.0-7.0)", "Consider compost addition", "Monitor new leaf growth"],
    },
    {
        "diagnosis": "Overwatering / Root Rot Risk",
        "confidence": 0.81,
        "recommendations": ["Reduce watering frequency", "Ensure proper drainage", "Check soil moisture before watering", "Consider repotting with fresh soil"],
    },
    {
        "diagnosis": "Aphid Infestation",
        "confidence": 0.74,
        "recommendations": ["Apply neem oil spray", "Introduce beneficial insects (ladybugs)", "Use insecticidal soap", "Inspect undersides of leaves regularly"],
    },
]


async def analyze_plant_image(filename: str, file_path: Path) -> dict:
    # Simulated analysis — replace with real CV model when available
    result = random.choice(DIAGNOSES)
    return {
        "filename": filename,
        "diagnosis": result["diagnosis"],
        "confidence": result["confidence"],
        "recommendations": result["recommendations"],
    }
