"""Pydantic schemas for image quality assessment."""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class QualityStatusSchema(str, Enum):
    ACCEPTABLE = "acceptable"
    BLURRY = "blurry"
    POOR_LIGHTING = "poor_lighting"
    FACE_NOT_DETECTED = "face_not_detected"


class QualityChecksSchema(BaseModel):
    face_detected: bool
    face_count: int = Field(..., ge=0)
    blur_score: float = Field(..., description="Laplacian variance; higher means sharper.")
    mean_brightness: float = Field(..., ge=0.0, le=255.0)
    dark_pixel_ratio: float = Field(..., ge=0.0, le=1.0)
    bright_pixel_ratio: float = Field(..., ge=0.0, le=1.0)
    width: int = Field(..., ge=1)
    height: int = Field(..., ge=1)


class ImageQualityResponse(BaseModel):
    status: QualityStatusSchema
    checks: QualityChecksSchema
    explanation: str
    retake_suggestion: str | None = None
    disclaimer: str = (
        "Image quality reflects photo clarity and lighting only, not skin health."
    )
