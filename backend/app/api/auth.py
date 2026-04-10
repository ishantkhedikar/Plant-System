from fastapi import APIRouter, HTTPException, status
from datetime import datetime, timezone
from app.schemas.schemas import RegisterRequest, LoginRequest, TokenResponse, RefreshRequest
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.database import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(body: RegisterRequest):
    db = get_db()
    if await db.users.find_one({"email": body.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "name": body.name,
        "email": body.email,
        "password": hash_password(body.password),
        "role": "user",
        "profilePic": None,
        "location": {"country": "", "state": ""},
        "createdAt": datetime.now(timezone.utc),
    }
    result = await db.users.insert_one(user)
    uid = str(result.inserted_id)
    return TokenResponse(
        access_token=create_access_token({"sub": uid}),
        refresh_token=create_refresh_token({"sub": uid}),
    )


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    uid = str(user["_id"])
    return TokenResponse(
        access_token=create_access_token({"sub": uid}),
        refresh_token=create_refresh_token({"sub": uid}),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(body: RefreshRequest):
    payload = decode_token(body.refresh_token)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    uid = payload["sub"]
    return TokenResponse(
        access_token=create_access_token({"sub": uid}),
        refresh_token=create_refresh_token({"sub": uid}),
    )
