"""Rule-based skincare routine and ingredient guidance service."""

from __future__ import annotations

from backend.app.schemas.questionnaire import SensitivityLevel, SkinType
from backend.app.schemas.routine import (
    IngredientGuidanceSchema,
    RoutineRequest,
    RoutineResponse,
    RoutineStepSchema,
)
from backend.app.services.ingredient_knowledge import INGREDIENTS, IngredientInfo


def _is_user_sensitive_to(ingredient: IngredientInfo, reported: list[str]) -> bool:
    """Check if user-reported sensitivities match the ingredient name or key."""
    lowered = [item.strip().lower() for item in reported if item.strip()]
    name_l = ingredient.name.lower()
    key_l = ingredient.key.replace("_", " ").lower()
    return any(term in name_l or term in key_l or name_l in term for term in lowered)


def _to_schema(info: IngredientInfo) -> IngredientGuidanceSchema:
    return IngredientGuidanceSchema(
        name=info.name,
        purpose=info.purpose,
        concerns=info.concerns,
        suitability=info.suitability,
        irritation_notes=info.irritation_notes,
        patch_test_recommended=info.patch_test_recommended,
        extra_caution=info.extra_caution,
    )


def generate_routine(payload: RoutineRequest) -> RoutineResponse:
    """Generate a simple, deterministic AM/PM routine and ingredient guidance."""
    skin_type = payload.skin_type
    sensitivity = payload.sensitivity_level
    is_sensitive = payload.is_sensitive or sensitivity != SensitivityLevel.LOW
    reported_sensitivities = payload.product_sensitivities

    # Moisturizer texture by skin type
    moisturizer_by_type = {
        SkinType.OILY: "Lightweight, non-comedogenic gel or water-based moisturizer.",
        SkinType.DRY: "Rich, barrier-supporting cream moisturizer with ceramides or glycerin.",
        SkinType.COMBINATION: "Balanced lotion or gel-cream; apply slightly more on drier areas.",
        SkinType.NORMAL: "Simple, everyday lotion or light cream moisturizer.",
    }

    morning_steps = [
        RoutineStepSchema(
            step="1. Gentle Cleanser",
            guidance="Use a mild, fragrance-free cleanser with lukewarm water.",
        ),
        RoutineStepSchema(
            step="2. Moisturizer",
            guidance=moisturizer_by_type[skin_type],
        ),
        RoutineStepSchema(
            step="3. Broad-Spectrum Sunscreen (SPF 30+)",
            guidance="Apply generously every morning as the final step.",
        ),
    ]

    evening_steps = [
        RoutineStepSchema(
            step="1. Gentle Cleanser",
            guidance="Remove sunscreen and daily buildup without harsh scrubbing.",
        ),
        RoutineStepSchema(
            step="2. Moisturizer",
            guidance=moisturizer_by_type[skin_type],
        ),
    ]

    # Select supportive, non-irritating ingredients first
    suggested_keys: list[str] = ["glycerin", "hyaluronic_acid"]
    if skin_type in (SkinType.DRY, SkinType.NORMAL) or is_sensitive:
        suggested_keys.append("ceramides")
    if skin_type in (SkinType.OILY, SkinType.COMBINATION) and not is_sensitive:
        suggested_keys.append("niacinamide")

    # Optional single active based on skin type & cautious secondary acne_grade
    cautious_keys: list[str] = []
    acne_grade = payload.acne_grade

    if is_sensitive:
        # Sensitive skin: keep routine minimal; place stronger actives in cautious list
        cautious_keys.extend(["salicylic_acid", "azelaic_acid", "benzoyl_peroxide", "retinoids"])
    else:
        if skin_type in (SkinType.OILY, SkinType.COMBINATION) or (
            acne_grade is not None and acne_grade >= 1
        ):
            suggested_keys.append("salicylic_acid")
            evening_steps.insert(
                1,
                RoutineStepSchema(
                    step="Optional Salicylic Acid Step (start 1–2 evenings/week)",
                    guidance=(
                        "If appropriate for your skin and tolerated, consider one low-strength "
                        "salicylic-acid product for clogged pores. Stop if irritation occurs; "
                        "do not combine it with another strong active in the same routine."
                    ),
                ),
            )
        cautious_keys.extend(["retinoids", "benzoyl_peroxide"])

    # Filter out any ingredient the user explicitly reported sensitivity to
    suggested: list[IngredientGuidanceSchema] = []
    cautious: list[IngredientGuidanceSchema] = []
    explanations: list[str] = [
        f"Routine tailored for {skin_type.value} skin using a simple 3-step foundation.",
        "Patch test any new product on a small area before full-face use.",
    ]

    if is_sensitive:
        explanations.append(
            f"Because your sensitivity level is {sensitivity.value}, stronger exfoliants and "
            "retinoids are placed in the 'approach cautiously' list."
        )

    if acne_grade is not None:
        explanations.append(
            f"Experimental visual estimate (grade {acne_grade}) was used only as a cautious "
            "secondary cue; it is not a medical diagnosis."
        )

    for key in dict.fromkeys(suggested_keys):
        info = INGREDIENTS[key]
        if _is_user_sensitive_to(info, reported_sensitivities):
            cautious.append(_to_schema(info))
            explanations.append(
                f"Excluded {info.name} from primary suggestions based on your reported sensitivities."
            )
        else:
            suggested.append(_to_schema(info))

    for key in dict.fromkeys(cautious_keys):
        info = INGREDIENTS[key]
        if key not in suggested_keys:
            cautious.append(_to_schema(info))

    return RoutineResponse(
        estimated_skin_type=skin_type,
        is_sensitive=is_sensitive,
        sensitivity_level=sensitivity,
        morning_routine=morning_steps,
        evening_routine=evening_steps,
        suggested_ingredients=suggested,
        cautious_ingredients=cautious,
        explanations=explanations,
    )
