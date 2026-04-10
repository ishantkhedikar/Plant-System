from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from pathlib import Path

from app.core.database import connect_db, close_db
from app.core.config import settings
from app.services.scheduler import start_scheduler, stop_scheduler
from app.api import auth, user, ai, plants, notifications, estimator, image, admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    start_scheduler()
    Path(settings.UPLOAD_DIR).mkdir(exist_ok=True)
    yield
    stop_scheduler()
    await close_db()


app = FastAPI(
    title="AI Plant Growth Guide API",
    version="1.0.0",
    description="SaaS Agricultural Assistant powered by TinyLlama",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
uploads_path = Path(settings.UPLOAD_DIR)
uploads_path.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_path)), name="uploads")

# Register all routers
app.include_router(auth.router)
app.include_router(user.router)
app.include_router(ai.router)
app.include_router(plants.router)
app.include_router(notifications.router)
app.include_router(estimator.router)
app.include_router(image.router)
app.include_router(admin.router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": f"Internal server error: {str(exc)}"})


@app.get("/health")
async def health():
    return {"status": "ok", "service": "AI Plant Growth Guide API"}
