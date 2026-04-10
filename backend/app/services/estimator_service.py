# Deterministic crop estimator — NO AI used
# All values are hardcoded agricultural averages (per acre)

CROP_DATA = {
    "wheat":     {"avg_yield": 40,  "seed_cost": 30,   "fertilizer_cost": 60,  "labor_cost": 50,  "market_price": 8},
    "rice":      {"avg_yield": 50,  "seed_cost": 25,   "fertilizer_cost": 70,  "labor_cost": 80,  "market_price": 10},
    "corn":      {"avg_yield": 120, "seed_cost": 40,   "fertilizer_cost": 80,  "labor_cost": 60,  "market_price": 5},
    "soybean":   {"avg_yield": 45,  "seed_cost": 35,   "fertilizer_cost": 55,  "labor_cost": 55,  "market_price": 14},
    "cotton":    {"avg_yield": 3,   "seed_cost": 50,   "fertilizer_cost": 90,  "labor_cost": 100, "market_price": 75},
    "sugarcane": {"avg_yield": 700, "seed_cost": 60,   "fertilizer_cost": 100, "labor_cost": 120, "market_price": 1.5},
    "potato":    {"avg_yield": 200, "seed_cost": 80,   "fertilizer_cost": 90,  "labor_cost": 70,  "market_price": 3},
    "tomato":    {"avg_yield": 300, "seed_cost": 45,   "fertilizer_cost": 85,  "labor_cost": 90,  "market_price": 4},
    "onion":     {"avg_yield": 150, "seed_cost": 30,   "fertilizer_cost": 60,  "labor_cost": 65,  "market_price": 5},
    "garlic":    {"avg_yield": 80,  "seed_cost": 100,  "fertilizer_cost": 70,  "labor_cost": 80,  "market_price": 20},
    "sunflower": {"avg_yield": 15,  "seed_cost": 20,   "fertilizer_cost": 50,  "labor_cost": 40,  "market_price": 18},
    "barley":    {"avg_yield": 35,  "seed_cost": 25,   "fertilizer_cost": 55,  "labor_cost": 45,  "market_price": 7},
    "millet":    {"avg_yield": 20,  "seed_cost": 15,   "fertilizer_cost": 40,  "labor_cost": 35,  "market_price": 9},
    "sorghum":   {"avg_yield": 30,  "seed_cost": 18,   "fertilizer_cost": 45,  "labor_cost": 40,  "market_price": 6},
    "groundnut": {"avg_yield": 25,  "seed_cost": 55,   "fertilizer_cost": 65,  "labor_cost": 60,  "market_price": 22},
}


def calculate_yield_and_profit(crop: str, land_size: float) -> dict:
    crop_key = crop.lower().strip()
    if crop_key not in CROP_DATA:
        available = ", ".join(CROP_DATA.keys())
        raise ValueError(f"Crop '{crop}' not in dataset. Available: {available}")

    data = CROP_DATA[crop_key]

    # Core formula
    total_yield = land_size * data["avg_yield"]
    seed_cost = land_size * data["seed_cost"]
    fertilizer_cost = land_size * data["fertilizer_cost"]
    labor_cost = land_size * data["labor_cost"]
    total_cost = seed_cost + fertilizer_cost + labor_cost
    revenue = total_yield * data["market_price"]
    profit = revenue - total_cost

    return {
        "crop": crop,
        "landSize": land_size,
        "estimatedYield": round(total_yield, 2),
        "totalCost": round(total_cost, 2),
        "estimatedProfit": round(profit, 2),
        "marketPrice": data["market_price"],
        "breakdown": {
            "seedCost": round(seed_cost, 2),
            "fertilizerCost": round(fertilizer_cost, 2),
            "laborCost": round(labor_cost, 2),
            "revenue": round(revenue, 2),
        },
    }


def get_available_crops() -> list:
    return list(CROP_DATA.keys())
