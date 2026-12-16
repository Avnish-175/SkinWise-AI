"""Pydantic schemas for personalized skincare routine & ingredient guidance."""

from __future__ import annotations

from pydantic import BaseModel, Field

from backend.app.schemas.questionnaire import SensitivityLevel, SkinType


class RoutineRequest(BaseModel):
    skin_type: SkinType
    is_sensitive: bool = False
    sensitivity_level: SensitivityLevel = SensitivityLevel.LOW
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


class IngredientGuidanceSchema(BaseModel):
    name: str
    purpose: str
    concerns: list[str]
    suitability: str
    irritation_notes: str
    patch_test_recommended: bool
    extra_caution: str | None = None


class RoutineResponse(BaseModel):
    estimated_skin_type: SkinType
    is_sensitive: bool
    sensitivity_level: SensitivityLevel
    morning_routine: list[RoutineStepSchema]
    evening_routine: list[RoutineStepSchema]
    suggested_ingredients: list[IngredientGuidanceSchema]
    cautious_ingredients: list[IngredientGuidanceSchema]
    explanations: list[str]
    disclaimer: str = (
        "General cosmetic skincare guidance only—not medical diagnosis or treatment. "
        "Patch test new products, and consult a dermatologist or qualified healthcare "
        "professional for persistent, painful, severe, or worsening skin concerns."
    )
