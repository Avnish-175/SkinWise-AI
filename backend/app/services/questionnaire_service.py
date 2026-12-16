"""Rule-based questionnaire skin profile classification service."""

from __future__ import annotations

from backend.app.schemas.questionnaire import (
    FrequencyLevel,
    OilinessArea,
    SensitivityIndicators,
    SensitivityLevel,
    SkinProfileRequest,
    SkinProfileResponse,
    SkinType,
)


def classify_skin_profile(payload: SkinProfileRequest) -> SkinProfileResponse:
    """Classify skin type and separate sensitivity indicators from questionnaire answers."""
    uncertainty_notes: list[str] = []

    has_product_triggers = len(payload.product_sensitivities) > 0
    if payload.irritation_or_sensitivity == FrequencyLevel.HIGH or (
        payload.irritation_or_sensitivity == FrequencyLevel.MODERATE and has_product_triggers
    ):
        sensitivity_level = SensitivityLevel.HIGH
        is_sensitive = True
    elif payload.irritation_or_sensitivity == FrequencyLevel.MODERATE or has_product_triggers:
        sensitivity_level = SensitivityLevel.MODERATE
        is_sensitive = True
    else:
        sensitivity_level = SensitivityLevel.LOW
        is_sensitive = False

    sensitivity = SensitivityIndicators(
        is_sensitive=is_sensitive,
        level=sensitivity_level,
        reported_irritation=payload.irritation_or_sensitivity,
        reported_product_sensitivities=payload.product_sensitivities,
    )

    if (
        payload.oiliness == FrequencyLevel.HIGH
        and payload.dryness_or_tightness == FrequencyLevel.HIGH
    ):
        uncertainty_notes.append(
            "You reported both high oiliness and high dryness/tightness. "
            "This can happen with combination skin or temporary barrier dehydration."
        )

    if payload.oiliness == FrequencyLevel.LOW and payload.oily_areas == OilinessArea.ALL_OVER:
        uncertainty_notes.append(
            "Low overall oiliness was selected alongside 'all over' oily areas."
        )

    if payload.self_reported_skin_type is not None:
        skin_type = payload.self_reported_skin_type
        explanation = f"Using your self-reported skin type: {skin_type.value}."
    elif payload.oily_areas == OilinessArea.T_ZONE and (
        payload.oiliness != FrequencyLevel.LOW
        or payload.dryness_or_tightness != FrequencyLevel.LOW
    ):
        skin_type = SkinType.COMBINATION
        explanation = (
            "Derived as Combination because oiliness is concentrated in the T-zone "
            "while other areas behave differently."
        )
    elif (
        payload.oiliness == FrequencyLevel.HIGH
        and payload.dryness_or_tightness == FrequencyLevel.LOW
    ):
        skin_type = SkinType.OILY
        explanation = "Derived as Oily based on high reported oiliness and low dryness/tightness."
    elif (
        payload.dryness_or_tightness == FrequencyLevel.HIGH
        and payload.oiliness == FrequencyLevel.LOW
    ):
        skin_type = SkinType.DRY
        explanation = "Derived as Dry based on high reported dryness/tightness and low oiliness."
    elif (
        payload.oiliness in (FrequencyLevel.MODERATE, FrequencyLevel.HIGH)
        and payload.dryness_or_tightness in (FrequencyLevel.MODERATE, FrequencyLevel.HIGH)
    ):
        skin_type = SkinType.COMBINATION
        explanation = (
            "Derived as Combination because both oiliness and dryness/tightness were reported."
        )
    else:
        skin_type = SkinType.NORMAL
        explanation = "Derived as Normal based on balanced, low-to-moderate oiliness and dryness."

    return SkinProfileResponse(
        estimated_skin_type=skin_type,
        sensitivity=sensitivity,
        primary_concerns=payload.primary_concerns,
        current_routine=payload.current_routine,
        current_products=payload.current_products,
        budget_inr=payload.budget_inr,
        fragrance_free_preferred=payload.fragrance_free_preferred,
        explanation=explanation,
        uncertainty_notes=uncertainty_notes,
    )
