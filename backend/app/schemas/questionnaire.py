"""Pydantic schemas for questionnaire-based skin profile estimation."""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class FrequencyLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"


class OilinessArea(str, Enum):
    NONE = "none"
    T_ZONE = "t_zone"
    ALL_OVER = "all_over"
    CHEEKS_OR_PATCHES = "cheeks_or_patches"


class SkinType(str, Enum):
    OILY = "oily"
    DRY = "dry"
    NORMAL = "normal"
    COMBINATION = "combination"


class SensitivityLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"


class SkinProfileRequest(BaseModel):
    oiliness: FrequencyLevel = Field(
        ..., description="How oily your skin feels a few hours after cleansing."
    )
    dryness_or_tightness: FrequencyLevel = Field(
        ..., description="How often your skin feels dry, tight, or flaky."
    )
    irritation_or_sensitivity: FrequencyLevel = Field(
        ..., description="How easily your skin gets irritated, stings, or reddens."
    )
    oily_areas: OilinessArea = Field(
        ..., description="Where oiliness is most noticeable on your face."
    )
    product_sensitivities: list[str] = Field(
        default_factory=list,
        description="Known ingredients or product types that trigger reactions (e.g., fragrance, alcohol).",
    )


class SensitivityIndicators(BaseModel):
    is_sensitive: bool
    level: SensitivityLevel
    reported_irritation: FrequencyLevel
    reported_product_sensitivities: list[str]


class SkinProfileResponse(BaseModel):
    estimated_skin_type: SkinType
    sensitivity: SensitivityIndicators
    explanation: str
    uncertainty_notes: list[str] = Field(default_factory=list)
    source: str = "questionnaire"
    disclaimer: str = (
        "This profile is estimated solely from your questionnaire responses "
        "and is not a medical diagnosis."
    )
