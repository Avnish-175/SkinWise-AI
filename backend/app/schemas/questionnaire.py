"""Pydantic schemas for questionnaire-based skin profile estimation."""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field, field_validator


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
    oiliness: FrequencyLevel = Field(..., description="How oily your skin feels a few hours after cleansing.")
    dryness_or_tightness: FrequencyLevel = Field(..., description="How often your skin feels dry, tight, or flaky.")
    irritation_or_sensitivity: FrequencyLevel = Field(..., description="How often products or environmental factors irritate your skin.")
    oily_areas: OilinessArea = Field(..., description="Where oiliness is most noticeable.")
    product_sensitivities: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("product_sensitivities")
    @classmethod
    def clean_product_sensitivities(cls, values: list[str]) -> list[str]:
        cleaned = []
        for value in values:
            item = value.strip()
            if item and item not in cleaned:
                if len(item) > 80:
                    raise ValueError("Each sensitivity entry must be 80 characters or fewer.")
                cleaned.append(item)
        return cleaned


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
        "This is a broad estimate based only on your answers, not a medical assessment or diagnosis."
    )
