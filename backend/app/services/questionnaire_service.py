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

    # 1. Separate sensitivity assessment (not mutually exclusive with skin type)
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

    # 2. Detect conflicting answers for transparency
    if (
        payload.oiliness == FrequencyLevel.HIGH
        and payload.dryness_or_tightness == FrequencyLevel.HIGH
    ):
        uncertainty_notes.append(
            "You reported both high oiliness and high dryness/tightness. "
            "This can happen with combination skin or temporary barrier dehydration; "
            "consider observing how different areas of your face behave."
        )

    if payload.oiliness == FrequencyLevel.LOW and payload.oily_areas == OilinessArea.ALL_OVER:
        uncertainty_notes.append(
            "Low overall oiliness was selected alongside 'all over' oily areas."
        )

    # 3. Transparent rule-based skin type classification
    if payload.oily_areas == OilinessArea.T_ZONE and (
        payload.oiliness != FrequencyLevel.LOW
        or payload.dryness_or_tightness != FrequencyLevel.LOW
    ):
        skin_type = SkinType.COMBINATION
        explanation = (
            "Classified as Combination because oiliness is concentrated in the T-zone "
            "while other areas behave differently."
        )
    elif (
        payload.oiliness == FrequencyLevel.HIGH
        and payload.dryness_or_tightness == FrequencyLevel.LOW
    ):
        skin_type = SkinType.OILY
        explanation = (
            "Classified as Oily based on high reported oiliness and low dryness/tightness."
        )
    elif (
        payload.dryness_or_tightness == FrequencyLevel.HIGH
        and payload.oiliness == FrequencyLevel.LOW
    ):
        skin_type = SkinType.DRY
        explanation = (
            "Classified as Dry based on high reported dryness/tightness and low oiliness."
        )
    elif (
        payload.oiliness == FrequencyLevel.MODERATE
        and payload.dryness_or_tightness == FrequencyLevel.MODERATE
    ):
        skin_type = SkinType.COMBINATION
        explanation = (
            "Classified as Combination because both moderate oiliness and moderate "
            "dryness/tightness were reported."
        )
    elif (
        payload.oiliness == FrequencyLevel.HIGH
        and payload.dryness_or_tightness == FrequencyLevel.HIGH
    ):
        skin_type = SkinType.COMBINATION
        explanation = (
            "Classified as Combination due to simultaneously high oiliness and dryness/tightness."
        )
    else:
        skin_type = SkinType.NORMAL
        explanation = (
            "Classified as Normal based on balanced, low-to-moderate oiliness and dryness."
        )

    return SkinProfileResponse(
        estimated_skin_type=skin_type,
        sensitivity=sensitivity,
        explanation=explanation,
        uncertainty_notes=uncertainty_notes,
    )
