from backend.app.schemas.questionnaire import (
    FrequencyLevel,
    OilinessArea,
    SkinProfileRequest,
    SkinType,
    SensitivityLevel,
)
from backend.app.services.questionnaire_service import classify_skin_profile


def payload(**overrides):
    values = {
        "oiliness": "moderate",
        "dryness_or_tightness": "low",
        "irritation_or_sensitivity": "low",
        "oily_areas": "none",
        "product_sensitivities": [],
    }
    values.update(overrides)
    return SkinProfileRequest(**values)


def test_oily_profile():
    result = classify_skin_profile(payload(oiliness="high", oily_areas="all_over"))
    assert result.estimated_skin_type == SkinType.OILY


def test_dry_profile():
    result = classify_skin_profile(payload(oiliness="low", dryness_or_tightness="high"))
    assert result.estimated_skin_type == SkinType.DRY


def test_combination_profile_from_t_zone():
    result = classify_skin_profile(payload(oily_areas="t_zone"))
    assert result.estimated_skin_type == SkinType.COMBINATION


def test_sensitivity_is_independent_from_skin_type():
    result = classify_skin_profile(
        payload(irritation_or_sensitivity="moderate", product_sensitivities=["fragrance"])
    )
    assert result.estimated_skin_type == SkinType.NORMAL
    assert result.sensitivity.level == SensitivityLevel.HIGH


def test_conflicting_answers_include_uncertainty():
    result = classify_skin_profile(
        payload(oiliness="high", dryness_or_tightness="high", oily_areas="all_over")
    )
    assert result.uncertainty_notes
