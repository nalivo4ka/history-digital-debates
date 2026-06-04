import logging
import os
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

import src.models  # noqa: F401 — registers all models with Base before create_all
from src.api.router import api_router
from src.core.database import Base, engine
from src.core.seeder import seed_initial_data
from src.exceptions import AppException

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None, None]:
    os.makedirs("data", exist_ok=True)
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE sessions ADD COLUMN title TEXT"))
            conn.commit()
            logger.info("Migration: added sessions.title column")
        except Exception:
            pass  # column already exists
    logger.info("Seeding initial data...")
    seed_initial_data()
    logger.info("Application ready.")
    yield


app = FastAPI(
    title="Russian History Digital Debates API",
    description="API for historical debates between AI-powered characters of 1917 Russia",
    version="0.1.0",
    lifespan=lifespan,
)


@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    if "NOT_FOUND" in exc.error_code:
        status_code = 404
    elif "ALREADY_EXISTS" in exc.error_code:
        status_code = 409
    elif "INVALID_CREDENTIALS" in exc.error_code:
        status_code = 401
    else:
        status_code = 400
    return JSONResponse(
        status_code=status_code,
        content={"error": exc.error_code, "detail": exc.detail},
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["System"])
def health() -> dict:
    return {"status": "ok"}


# Serve the HTML/JS/CSS SPA — must come AFTER all API routes
_frontend_dir = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.isdir(_frontend_dir):
    app.mount("/", StaticFiles(directory=_frontend_dir, html=True), name="frontend")
