"""FastAPI application entrypoint for SkinWise AI."""

from __future__ import annotations

from fastapi import FastAPI

from backend.app.api.routes import router

app = FastAPI(
    title="SkinWise AI",
    description=(
        "Personal Skin Insights Assistant — Phase 2 Foundation. "
        "Provides in-memory image quality checks and questionnaire-based skin profiling. "
        "Not a medical diagnostic system."
    ),
    version="0.2.0",
)

app.include_router(router)
