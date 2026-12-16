"""Dynamic database-backed skincare routine and ingredient personalization engine."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.skincare import IngredientKnowledge
from backend.app.schemas.questionnaire import RoutineExperience, SensitivityLevel, SkinType
from backend.app.schemas.routine import (
    IngredientGuidanceSchema,
    RoutineRequest,
    RoutineResponse,
    RoutineStepSchema,
)


def _matches_trigger(info: IngredientKnowledge, triggers: list[str]) -> bool:
    lowered = [t.strip().lower() for t in triggers if t.strip()]
    name_l = info.name.lower()
    key_l = info.key.replace("_", " ").lower()
    return any(term in name_l or term in key_l or name_l in term for term in lowered)


def _score_ingredient(
    info: IngredientKnowledge,
    payload: RoutineRequest,
    effective_concerns: set[str],
    is_sensitive: bool,
) -> tuple[int, str]:
    score = 0
    reasons: list[str] = []

    if payload.skin_type.value in info.skin_types:
        score += 2
        reasons.append(f"suitable for {payload.skin_type.value} skin")

    matched_concerns = sorted(effective_concerns & set(info.supported_concerns))
    if matched_concerns:
        score += 3 * len(matched_concerns)
        reasons.append(f"addresses {', '.join(c.replace('_', ' ') for c in matched_concerns)}")

    if is_sensitive and info.is_strong_active:
        score -= 4
    elif is_sensitive and not info.is_strong_active:
        score += 2
        reasons.append("low irritation risk for sensitive skin")

    if payload.current_routine == RoutineExperience.NONE and info.is_strong_active:
        score -= 2

    if payload.acne_grade is not None and payload.acne_grade >= 1 and "acne_spots" in info.supported_concerns:
        score += 1
        reasons.append(f"relevant to experimental visual cue (grade {payload.acne_grade})")

    reason_text = (
        "Selected because it is " + "; ".join(reasons) + "."
        if reasons
        else "Supportive foundational cosmetic ingredient."
    )
    return score, reason_text


def _to_schema(info: IngredientKnowledge, reason: str) -> IngredientGuidanceSchema:
    return IngredientGuidanceSchema(
        key=info.key,
        name=info.name,
        purpose=info.purpose,
        concerns=list(info.supported_concerns),
        suitability=info.evidence_summary,
        irritation_notes=info.irritation_notes,
        patch_test_recommended=info.patch_test_recommended,
        recommendation_reason=reason,
        source_reference=info.source_reference,
        extra_caution=info.contraindications,
    )


def generate_routine(payload: RoutineRequest, db: Session) -> RoutineResponse:
    """Dynamically compute AM/PM routines and ingredient guidance from DB knowledge."""
    all_ingredients = list(db.scalars(select(IngredientKnowledge)).all())
    if not all_ingredients:
        raise RuntimeError("Skincare knowledge database is empty.")

    skin_type = payload.skin_type
    sensitivity = payload.sensitivity_level
    is_sensitive = payload.is_sensitive or sensitivity != SensitivityLevel.LOW

    effective_concerns = {c.strip().lower() for c in payload.primary_concerns if c.strip()}
    if skin_type == SkinType.OILY:
        effective_concerns.add("oil_control")
    if skin_type == SkinType.DRY:
        effective_concerns.add("dryness")
    if is_sensitive:
        effective_concerns.add("barrier_repair")
    if payload.acne_grade is not None and payload.acne_grade >= 1:
        effective_concerns.add("acne_spots")

    scored: list[tuple[int, IngredientKnowledge, str]] = []
    cautious: list[IngredientGuidanceSchema] = []
    explanations: list[str] = [
        f"Dynamically tailored for {skin_type.value} skin (sensitivity: {sensitivity.value}).",
        "Patch test new products on a small area before full-face application.",
    ]

    for info in all_ingredients:
        if _matches_trigger(info, payload.product_sensitivities):
            cautious.append(
                _to_schema(info, "Excluded from suggestions because it matches your reported sensitivities.")
            )
            explanations.append(f"Excluded {info.name} due to your reported sensitivity.")
            continue

        score, reason = _score_ingredient(info, payload, effective_concerns, is_sensitive)
        if is_sensitive and info.is_strong_active:
            cautious.append(
                _to_schema(info, "Placed in cautious list because strong actives can irritate sensitive skin.")
            )
        elif score > 0:
            scored.append((score, info, reason))
        elif info.is_strong_active:
            cautious.append(
                _to_schema(info, "Not prioritized for your current profile; introduce cautiously if needed.")
            )

    scored.sort(key=lambda item: item[0], reverse=True)

    suggested: list[IngredientGuidanceSchema] = []
    chosen_keys: set[str] = set()
    chosen_strong_active = False

    for _, info, reason in scored:
        if len(suggested) >= 4:
            break
        if info.is_strong_active and chosen_strong_active:
            cautious.append(
                _to_schema(info, "Avoided stacking multiple strong actives alongside another selected active.")
            )
            continue
        if any(incompat in chosen_keys for incompat in info.incompatible_with):
            cautious.append(
                _to_schema(info, "Kept separate to avoid ingredient incompatibility.")
            )
            continue
        suggested.append(_to_schema(info, reason))
        chosen_keys.add(info.key)
        if info.is_strong_active:
            chosen_strong_active = True

    moisturizer_by_type = {
        SkinType.OILY: "Lightweight, non-comedogenic gel or water-based moisturizer.",
        SkinType.DRY: "Rich, barrier-supporting cream moisturizer with ceramides or glycerin.",
        SkinType.COMBINATION: "Balanced lotion or gel-cream; apply slightly more on drier zones.",
        SkinType.NORMAL: "Simple everyday lotion or light cream moisturizer.",
    }

    morning_steps = [
        RoutineStepSchema(
            step="1. Gentle Cleanser",
            guidance="Use a mild, non-stripping cleanser with lukewarm water.",
            reason="Cleanses surface oil and debris without disrupting the skin barrier.",
        ),
        RoutineStepSchema(
            step="2. Moisturizer",
            guidance=moisturizer_by_type[skin_type],
            reason=f"Selected texture for {skin_type.value} skin.",
        ),
        RoutineStepSchema(
            step="3. Broad-Spectrum Sunscreen (SPF 30+)",
            guidance="Apply generously every morning as the final step.",
            reason="Protects against UV-induced darkening and active-related sun sensitivity.",
        ),
    ]

    evening_steps = [
        RoutineStepSchema(
            step="1. Gentle Cleanser",
            guidance="Remove sunscreen and daily buildup without harsh physical scrubs.",
            reason="Prepares clean skin for evening barrier recovery.",
        ),
        RoutineStepSchema(
            step="2. Moisturizer",
            guidance=moisturizer_by_type[skin_type],
            reason="Supports overnight moisture retention.",
        ),
    ]

    if chosen_strong_active:
        active_names = [s.name for s in suggested if s.key in chosen_keys and any(
            i.key == s.key and i.is_strong_active for i in all_ingredients
        )]
        if active_names:
            evening_steps.insert(
                1,
                RoutineStepSchema(
                    step="2. Targeted Active (2–3 evenings/week)",
                    guidance=f"Apply {active_names[0]} on dry skin before moisturizer; avoid layering other strong actives.",
                    reason="Single-active introduction minimizes barrier irritation.",
                ),
            )
            evening_steps[2] = RoutineStepSchema(
                step="3. Moisturizer",
                guidance=moisturizer_by_type[skin_type],
                reason="Buffers potential dryness after the targeted step.",
            )

    suitable_categories = ["Gentle cleansers", "Moisturizers", "Sunscreens (SPF 30+)"]
    category_map = {
        "niacinamide": "Niacinamide products",
        "hyaluronic_acid": "Hyaluronic acid products",
        "ceramides": "Ceramide products",
        "salicylic_acid": "Salicylic acid products",
    }
    for s in suggested:
        if s.key in category_map and category_map[s.key] not in suitable_categories:
            suitable_categories.append(category_map[s.key])

    if payload.acne_grade is not None:
        explanations.append(
            f"Experimental PyTorch estimate (grade {payload.acne_grade}) was used only as a cautious secondary cue."
        )

    return RoutineResponse(
        estimated_skin_type=skin_type,
        is_sensitive=is_sensitive,
        sensitivity_level=sensitivity,
        morning_routine=morning_steps,
        evening_routine=evening_steps,
        suggested_ingredients=suggested,
        cautious_ingredients=cautious,
        suitable_categories=suitable_categories,
        explanations=explanations,
    )
