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


class RoutineExperience(str, Enum):
    NONE = "none"
    BASIC = "basic"
    ACTIVE_HEAVY = "active_heavy"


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
    primary_concerns: list[str] = Field(
        default_factory=list,
        description="Self-reported concerns (e.g., acne_spots, oil_control, dryness, redness, uneven_tone, barrier_repair).",
    )
    self_reported_skin_type: SkinType | None = Field(
        default=None,
        description="Optional explicit self-reported skin type.",
    )
    current_routine: RoutineExperience = Field(
        default=RoutineExperience.BASIC,
        description="Current skincare routine complexity.",
    )
    current_products: list[str] = Field(
        default_factory=list,
        description="Products currently used by the user.",
    )
    product_sensitivities: list[str] = Field(
        default_factory=list,
        description="Known ingredients or product types that trigger reactions.",
    )
    budget_inr: int | None = Field(
        default=None,
        ge=100,
        le=20000,
        description="Optional maximum budget per product in INR.",
    )
    fragrance_free_preferred: bool = Field(
        default=False,
        description="Whether fragrance-free products are preferred.",
    )


class SensitivityIndicators(BaseModel):
    is_sensitive: bool
    level: SensitivityLevel
    reported_irritation: FrequencyLevel
    reported_product_sensitivities: list[str]


class SkinProfileResponse(BaseModel):
    estimated_skin_type: SkinType
    sensitivity: SensitivityIndicators
    primary_concerns: list[str] = Field(default_factory=list)
    current_routine: RoutineExperience = RoutineExperience.BASIC
    current_products: list[str] = Field(default_factory=list)
    budget_inr: int | None = None
    fragrance_free_preferred: bool = False
    explanation: str
    uncertainty_notes: list[str] = Field(default_factory=list)
    source: str = "questionnaire"
    disclaimer: str = (
        "This profile is derived solely from your questionnaire responses "
        "and is not a medical diagnosis."
    )
