"""Database-first Indian skincare product matching and ranking service."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.skincare import IndianProduct
from backend.app.schemas.product import (
    ProductAdminCreate,
    ProductAdminUpdate,
    ProductCategoryGroupSchema,
    ProductRecommendationRequest,
    ProductRecommendationResponse,
    ProductResultSchema,
)

STALE_DAYS_THRESHOLD = 90


def _is_stale(last_verified_date: str) -> bool:
    try:
        verified_dt = datetime.strptime(last_verified_date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - verified_dt).days > STALE_DAYS_THRESHOLD
    except ValueError:
        return True


def _has_allergy_conflict(product: IndianProduct, triggers: list[str]) -> bool:
    if not triggers:
        return False
    all_ing = " ".join(product.ingredient_list + product.key_ingredients).lower()
    if not all_ing:
        return False
    return any(t.strip().lower() in all_ing for t in triggers if t.strip())


def _score_product(
    product: IndianProduct,
    payload: ProductRecommendationRequest,
) -> tuple[int, str, str]:
    score = 0
    reasons: list[str] = []

    if payload.skin_type.value in product.suitable_skin_types:
        score += 3
        reasons.append(f"suited for {payload.skin_type.value} skin")

    concerns_set = {c.strip().lower() for c in payload.primary_concerns if c.strip()}
    matched_concerns = sorted(concerns_set & set(product.suitable_concerns))
    if matched_concerns:
        score += 3 * len(matched_concerns)
        reasons.append(f"targets {', '.join(c.replace('_', ' ') for c in matched_concerns)}")

    suggested_lower = [s.lower() for s in payload.suggested_ingredients]
    key_lower = [k.lower() for k in product.key_ingredients]
    matched_ing = [
        k for k in product.key_ingredients if any(k.lower() in s or s in k.lower() for s in suggested_lower)
    ]
    if matched_ing:
        score += 4 * len(matched_ing)
        reasons.append(f"contains suggested {', '.join(matched_ing)}")

    if payload.fragrance_free_preferred or payload.is_sensitive:
        if product.fragrance_free is True:
            score += 2
            reasons.append("fragrance-free formulation")
        elif product.fragrance_free is False:
            score -= 3

    if payload.budget_inr is not None and product.price_inr is not None:
        if product.price_inr <= payload.budget_inr:
            score += 2
            reasons.append(f"within ₹{payload.budget_inr} budget")
        else:
            score -= 4

    if product.ingredient_verification_status == "verified":
        score += 2
        compat = "Verified full ingredient list checked against your reported sensitivities."
    elif product.ingredient_verification_status == "partial":
        score += 1
        compat = (
            "Partial ingredient list available; no conflict found in listed key ingredients, "
            "but check the full label on the retailer page."
        )
    else:
        compat = (
            "Full ingredient list is unverified in our database; "
            "verify all ingredients on the retailer page before use."
        )

    why_text = (
        "Matched because it is " + "; ".join(reasons) + "."
        if reasons
        else f"Matches category {product.category} in our Indian catalogue."
    )
    return score, why_text, compat


def recommend_products(
    payload: ProductRecommendationRequest,
    db: Session,
) -> ProductRecommendationResponse:
    """Match and rank curated Indian products from the database."""
    active_products = list(
        db.scalars(select(IndianProduct).where(IndianProduct.is_active.is_(True))).all()
    )
    if not active_products:
        return ProductRecommendationResponse(
            catalogue_count=0,
            budget_inr=payload.budget_inr,
            categories=[],
            empty_reason="The Indian skincare product catalogue is currently empty.",
        )

    target_categories = payload.suitable_categories or [
        "Gentle cleansers",
        "Moisturizers",
        "Sunscreens (SPF 30+)",
    ]

    groups: list[ProductCategoryGroupSchema] = []
    total_matched = 0

    for cat in target_categories:
        candidates = [p for p in active_products if p.category == cat]
        ranked: list[tuple[int, ProductResultSchema]] = []

        for prod in candidates:
            if _has_allergy_conflict(prod, payload.product_sensitivities):
                continue
            if (
                payload.budget_inr is not None
                and prod.price_inr is not None
                and prod.price_inr > payload.budget_inr
            ):
                continue

            score, why_text, compat = _score_product(prod, payload)
            price_note = (
                f"Stored price as of {prod.last_verified_date} (not real-time)"
                if prod.price_inr is not None
                else "Price unknown"
            )
            ranked.append(
                (
                    score,
                    ProductResultSchema(
                        id=prod.id,
                        product_name=prod.name,
                        brand=prod.brand,
                        category=prod.category,
                        description=prod.description,
                        product_size=prod.product_size,
                        price_inr=prod.price_inr,
                        price_note=price_note,
                        retailer=prod.retailer,
                        product_url=prod.product_url,
                        image_url=prod.image_url,
                        source_url=prod.source_url,
                        last_verified_date=prod.last_verified_date,
                        is_stale=_is_stale(prod.last_verified_date),
                        ingredient_highlights=list(prod.key_ingredients),
                        ingredient_verification_status=prod.ingredient_verification_status,
                        completeness_status=prod.completeness_status,
                        match_score=score,
                        why_it_matches=why_text,
                        compatibility_notes=compat,
                    ),
                )
            )

        ranked.sort(key=lambda pair: pair[0], reverse=True)
        top_products = [item for _, item in ranked[:3]]
        total_matched += len(top_products)

        empty_msg = None
        if not top_products:
            if payload.budget_inr is not None:
                empty_msg = (
                    f"No verified {cat.lower()} matched within ₹{payload.budget_inr} "
                    "after sensitivity filtering."
                )
            else:
                empty_msg = f"No compatible {cat.lower()} found in the current catalogue."

        groups.append(
            ProductCategoryGroupSchema(
                category=cat,
                products=top_products,
                empty_message=empty_msg,
            )
        )

    empty_reason = (
        "No catalogue products matched your current budget and sensitivity filters."
        if total_matched == 0
        else None
    )

    return ProductRecommendationResponse(
        catalogue_count=len(active_products),
        budget_inr=payload.budget_inr,
        categories=groups,
        empty_reason=empty_reason,
    )


def create_product(payload: ProductAdminCreate, db: Session) -> IndianProduct:
    product = IndianProduct(**payload.model_dump(), is_active=True)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(product_id: int, payload: ProductAdminUpdate, db: Session) -> IndianProduct | None:
    product = db.get(IndianProduct, product_id)
    if product is None:
        return None
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


def deactivate_product(product_id: int, db: Session) -> IndianProduct | None:
    product = db.get(IndianProduct, product_id)
    if product is None:
        return None
    product.is_active = False
    db.commit()
    db.refresh(product)
    return product
