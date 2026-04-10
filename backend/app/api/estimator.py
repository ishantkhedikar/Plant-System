from fastapi import APIRouter, Depends, HTTPException
from app.schemas.schemas import EstimatorRequest, EstimatorResponse
from app.core.security import get_current_user
from app.services.estimator_service import calculate_yield_and_profit, get_available_crops

router = APIRouter(prefix="/estimator", tags=["Estimator"])


@router.post("/calculate", response_model=EstimatorResponse)
async def calculate(body: EstimatorRequest, current_user=Depends(get_current_user)):
    try:
        result = calculate_yield_and_profit(body.crop, body.landSize)
        return EstimatorResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/crops")
async def list_crops(current_user=Depends(get_current_user)):
    return {"crops": get_available_crops()}
