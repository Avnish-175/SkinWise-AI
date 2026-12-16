"""Pydantic schemas for database-backed dynamic skincare routine & ingredient guidance."""

from __future__ import annotations

from pydantic import BaseModel, Field

from backend.app.schemas.questionnaire import RoutineExperience, SensitivityLevel, SkinType


class RoutineRequest(BaseModel):
    skin_type: SkinType
    is_sensitive: bool = False
    sensitivity_level: SensitivityLevel = SensitivityLevel.LOW
    primary_concerns: list[str] = Field(default_factory=list)
    current_routine: RoutineExperience = RoutineExperience.BASIC
    current_products: list[str] = Field(default_factory=list)
    product_sensitivities: list[str] = Field(default_factory=list)
    acne_grade: int | None = Field(
        default=None,
        ge=0,
        le=3,
        description="Optional experimental CNN visual estimate (0-3), used only as a cautious secondary cue.",
    )


class RoutineStepSchema(BaseModel):
    step: str
    guidance: str
    reason: str


class IngredientGuidanceSchema(BaseModel):
    key: str
    name: str
    purpose: str
    concerns: list[str]
    suitability: str
    irritation_notes: str
    patch_test_recommended: bool
    recommendation_reason: str
    source_reference: str
    extra_caution: str | None = None


class RoutineResponse(BaseModel):
    estimated_skin_type: SkinType
    is_sensitive: bool
    sensitivity_level: SensitivityLevel
    morning_routine: list[RoutineStepSchema]
    evening_routine: list[RoutineStepSchema]
    suggested_ingredients: list[IngredientGuidanceSchema]
    cautious_ingredients: list[IngredientGuidanceSchema]
    suitable_categories: list[str]
    explanations: list[str]
    source: str = "database_personalization_engine"
    disclaimer: str = (
        "General cosmetic skincare guidance only—not medical diagnosis or treatment. "
        "Patch test new products, and consult a dermatologist for persistent, painful, "
        "severe, or worsening skin concerns."
    )
