"""Transparent, questionnaire-only skin profile estimation rules."""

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
    """Estimate a broad cosmetic skin profile; sensitivity remains independent."""
    notes: list[str] = []
    oil = payload.oiliness
    dryness = payload.dryness_or_tightness
    areas = payload.oily_areas
    irritation = payload.irritation_or_sensitivity
    has_triggers = bool(payload.product_sensitivities)

    if irritation == FrequencyLevel.HIGH or (
        irritation == FrequencyLevel.MODERATE and has_triggers
    ):
        sensitivity_level = SensitivityLevel.HIGH
    elif irritation == FrequencyLevel.MODERATE or has_triggers:
        sensitivity_level = SensitivityLevel.MODERATE
    else:
        sensitivity_level = SensitivityLevel.LOW

    sensitivity = SensitivityIndicators(
        is_sensitive=sensitivity_level != SensitivityLevel.LOW,
        level=sensitivity_level,
        reported_irritation=irritation,
        reported_product_sensitivities=payload.product_sensitivities,
    )

    if oil == FrequencyLevel.HIGH and dryness == FrequencyLevel.HIGH:
        notes.append(
            "You reported both frequent oiliness and frequent dryness/tightness. "
            "This can reflect different facial zones or temporary changes; the estimate is less certain."
        )
    if oil == FrequencyLevel.LOW and areas != OilinessArea.NONE:
        notes.append("You selected low overall oiliness but also reported an oily facial area.")
    if oil == FrequencyLevel.HIGH and areas == OilinessArea.NONE:
        notes.append("You selected high oiliness but did not identify an oily area.")
    if dryness == FrequencyLevel.HIGH and oil == FrequencyLevel.MODERATE:
        notes.append("Moderate oiliness with frequent tightness can be difficult to classify from a short questionnaire.")

    if areas == OilinessArea.T_ZONE and (
        oil != FrequencyLevel.LOW or dryness != FrequencyLevel.LOW
    ):
        skin_type = SkinType.COMBINATION
        explanation = "Combination estimate: oiliness is concentrated in the T-zone while other areas may behave differently."
    elif areas == OilinessArea.CHEEKS_OR_PATCHES and oil != FrequencyLevel.LOW:
        skin_type = SkinType.COMBINATION
        explanation = "Combination estimate: oiliness is reported in specific areas or patches rather than uniformly."
    elif oil == FrequencyLevel.HIGH and dryness == FrequencyLevel.LOW:
        skin_type = SkinType.OILY
        explanation = "Oily estimate: frequent oiliness is reported without frequent dryness or tightness."
    elif dryness == FrequencyLevel.HIGH and oil == FrequencyLevel.LOW:
        skin_type = SkinType.DRY
        explanation = "Dry estimate: frequent dryness or tightness is reported with little overall oiliness."
    elif oil == FrequencyLevel.HIGH and dryness in (FrequencyLevel.MODERATE, FrequencyLevel.HIGH):
        skin_type = SkinType.COMBINATION
        explanation = "Combination estimate: frequent oiliness and dryness/tightness are both reported."
    elif oil == FrequencyLevel.MODERATE and dryness == FrequencyLevel.LOW and areas == OilinessArea.ALL_OVER:
        skin_type = SkinType.OILY
        explanation = "Oily-leaning estimate: moderate oiliness is reported across the face without frequent dryness."
    elif oil == FrequencyLevel.MODERATE and dryness == FrequencyLevel.MODERATE:
        skin_type = SkinType.COMBINATION
        explanation = "Combination estimate: both moderate oiliness and moderate dryness/tightness are reported."
    else:
        skin_type = SkinType.NORMAL
        explanation = "Normal/balanced estimate: the answers do not show a strong pattern of persistent oiliness or dryness."

    return SkinProfileResponse(
        estimated_skin_type=skin_type,
        sensitivity=sensitivity,
        explanation=explanation,
        uncertainty_notes=notes,
    )
