"""FastAPI application entrypoint for SkinWise AI."""

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes import router

app = FastAPI(
    title="SkinWise AI",
    description=(
        "Personal Skin Insights Assistant. Provides temporary image-quality checks "
        "and questionnaire-based skin profiling. Not a medical diagnostic system."
    ),
    version="0.3.0",
)

_default_origins = "http://localhost:5500,http://127.0.0.1:5500,http://localhost:8000,http://127.0.0.1:8000"
_allowed_origins = [
    origin.strip()
    for origin in os.getenv("SKINWISE_CORS_ORIGINS", _default_origins).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(router)
