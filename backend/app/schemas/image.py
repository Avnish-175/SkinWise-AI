"""Pydantic schemas for image quality assessment and experimental CNN analysis."""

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


class ImageAnalyzeResponse(BaseModel):
    quality: ImageQualityResponse
    analysis_available: bool
    predicted_grade: int | None = Field(
        default=None, ge=0, le=3, description="Experimental dataset class (0-3), if available."
    )
    class_probabilities: dict[str, float] | None = Field(
        default=None, description="Uncalibrated per-class model probabilities, if available."
    )
    analysis_explanation: str
    disclaimer: str = (
        "Experimental research-prototype visual estimate only. Not a medical diagnosis, "
        "clinical severity assessment, or validated for Indian skin tones."
    )
