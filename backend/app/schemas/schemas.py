from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ── Auth ──────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


# ── User ──────────────────────────────────────────────
class LocationSchema(BaseModel):
    country: str
    state: Optional[str] = None


class UserUpdateRequest(BaseModel):
    name: Optional[str] = None
    location: Optional[LocationSchema] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    profilePic: Optional[str] = None
    location: Optional[LocationSchema] = None
    createdAt: datetime


# ── AI ────────────────────────────────────────────────
class PlantGuideRequest(BaseModel):
    plantName: str


class PlantGuideResponse(BaseModel):
    plantName: str
    lifecycle: str
    watering: str
    soil: str
    precautions: str
    rawResponse: str


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    message: str
    response: str
    timestamp: datetime


# ── Plants ────────────────────────────────────────────
class AddPlantRequest(BaseModel):
    plantName: str
    startDate: datetime
    wateringSchedule: Optional[str] = None
    precautions: Optional[str] = None


class PlantResponse(BaseModel):
    id: str
    plantName: str
    startDate: datetime
    growthDays: int
    wateringSchedule: Optional[str] = None
    precautions: Optional[str] = None
    createdAt: datetime


# ── Notifications ─────────────────────────────────────
class NotificationResponse(BaseModel):
    id: str
    plantId: str
    message: str
    isRead: bool
    createdAt: datetime


# ── Estimator ─────────────────────────────────────────
class EstimatorRequest(BaseModel):
    crop: str
    landSize: float = Field(..., gt=0)


class EstimatorResponse(BaseModel):
    crop: str
    landSize: float
    estimatedYield: float
    totalCost: float
    estimatedProfit: float
    marketPrice: float
    breakdown: dict


# ── Image Analysis ────────────────────────────────────
class ImageAnalysisResponse(BaseModel):
    filename: str
    diagnosis: str
    confidence: float
    recommendations: List[str]


# ── Admin ─────────────────────────────────────────────
class AdminUserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    createdAt: datetime
    plantCount: int = 0


class AnalyticsResponse(BaseModel):
    totalUsers: int
    totalPlants: int
    totalChats: int
    totalNotifications: int
