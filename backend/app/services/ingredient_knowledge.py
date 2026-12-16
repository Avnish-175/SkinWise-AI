"""Structured cosmetic ingredient knowledge base for SkinWise AI.

Provides general cosmetic purpose, suitability, and caution notes.
Does not prescribe medical treatment or guarantee results.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class IngredientInfo:
    key: str
    name: str
    purpose: str
    concerns: list[str]
    suitability: str
    irritation_notes: str
    patch_test_recommended: bool
    is_strong_active: bool = False
    extra_caution: str | None = None


INGREDIENTS: dict[str, IngredientInfo] = {
    "niacinamide": IngredientInfo(
        key="niacinamide",
        name="Niacinamide",
        purpose="Supports skin barrier function and helps balance visible oiliness.",
        concerns=["excess oil", "uneven tone", "barrier support"],
        suitability="Generally well-tolerated across oily, combination, normal, and sensitive skin at 2–5%.",
        irritation_notes="High concentrations (10%+) may cause mild flushing or stinging in sensitive skin.",
        patch_test_recommended=True,
    ),
    "hyaluronic_acid": IngredientInfo(
        key="hyaluronic_acid",
        name="Hyaluronic Acid",
        purpose="Humectant that draws surface moisture to keep skin feeling supple.",
        concerns=["surface dryness", "tightness"],
        suitability="Suitable for all skin types, including dry, oily, and sensitive skin.",
        irritation_notes="Low irritation potential; apply on slightly damp skin and seal with moisturizer.",
        patch_test_recommended=False,
    ),
    "ceramides": IngredientInfo(
        key="ceramides",
        name="Ceramides",
        purpose="Lipids that help reinforce the skin's protective moisture barrier.",
        concerns=["dryness", "barrier sensitivity", "tightness"],
        suitability="Especially helpful for dry, combination, and sensitive skin.",
        irritation_notes="Very low irritation potential; well-suited for daily use.",
        patch_test_recommended=False,
    ),
    "glycerin": IngredientInfo(
        key="glycerin",
        name="Glycerin",
        purpose="Classic humectant that helps maintain everyday skin hydration.",
        concerns=["dryness", "dehydrated-feeling skin"],
        suitability="Suitable for all skin types, including reactive or sensitive skin.",
        irritation_notes="Minimal irritation risk in standard cosmetic formulations.",
        patch_test_recommended=False,
    ),
    "salicylic_acid": IngredientInfo(
        key="salicylic_acid",
        name="Salicylic Acid (BHA)",
        purpose="Oil-soluble exfoliant that helps keep pores clear of excess sebum.",
        concerns=["clogged pores", "acne-like spots", "oiliness"],
        suitability="Often used for oily or combination skin; use infrequently (e.g., 2–3x/week) if sensitive.",
        irritation_notes="Can cause dryness, peeling, or stinging if overused or layered with other strong actives.",
        patch_test_recommended=True,
        is_strong_active=True,
    ),
    "azelaic_acid": IngredientInfo(
        key="azelaic_acid",
        name="Azelaic Acid",
        purpose="Gentle multi-purpose cosmetic active for uneven tone and visible redness.",
        concerns=["visible redness", "uneven tone", "acne-like spots"],
        suitability="Often tolerated by sensitive or blemish-prone skin when introduced gradually.",
        irritation_notes="Mild tingling or itching can occur initially; start a few evenings per week.",
        patch_test_recommended=True,
        is_strong_active=True,
    ),
    "retinoids": IngredientInfo(
        key="retinoids",
        name="Retinoids (e.g., Retinol)",
        purpose="Vitamin A derivatives used in evening routines for skin texture and renewal.",
        concerns=["uneven texture", "acne-like spots"],
        suitability="Introduce conservatively (low strength, 1–2 nights/week) only if skin is not actively irritated.",
        irritation_notes="Frequently causes dryness, peeling, and sun sensitivity. Avoid combining with other strong actives.",
        patch_test_recommended=True,
        is_strong_active=True,
        extra_caution=(
            "Retinoids are generally avoided during pregnancy or breastfeeding; "
            "consult a qualified healthcare professional if applicable."
        ),
    ),
    "benzoyl_peroxide": IngredientInfo(
        key="benzoyl_peroxide",
        name="Benzoyl Peroxide",
        purpose="Targeted cosmetic/OTC ingredient used for blemish-prone areas.",
        concerns=["acne-like spots"],
        suitability="Best used cautiously as a short-contact wash or low-strength spot step for resilient oily skin.",
        irritation_notes="Can cause dryness, redness, bleaching of fabrics, and irritation—especially on sensitive skin.",
        patch_test_recommended=True,
        is_strong_active=True,
    ),
}
