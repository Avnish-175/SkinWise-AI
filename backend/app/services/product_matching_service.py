"""Product matching and compatibility filtering service for SkinWise AI."""

from __future__ import annotations

from datetime import datetime, timezone

from backend.app.schemas.product import (
    ProductCategoryGroupSchema,
    ProductRecommendationRequest,
    ProductRecommendationResponse,
    ProductResultSchema,
)
from backend.app.services.product_search_service import (
    RawSearchResult,
    build_india_retailer_search_links,
    get_configured_provider,
)


def _select_categories(payload: ProductRecommendationRequest) -> list[tuple[str, str]]:
    """Select relevant product categories and search queries from Phase 7 profile."""
    skin_label = payload.skin_type.value
    sensitive_prefix = "fragrance free gentle " if (payload.is_sensitive or payload.sensitivity_level.value != "low") else ""

    categories: list[tuple[str, str]] = [
        ("Gentle cleansers", f"{sensitive_prefix}gentle face cleanser {skin_label} skin"),
        ("Moisturizers", f"{sensitive_prefix}face moisturizer {skin_label} skin"),
        ("Sunscreens (SPF 30+)", f"{sensitive_prefix}sunscreen SPF 50 {skin_label} skin"),
    ]

    suggested_lower = [s.lower() for s in payload.suggested_ingredients]
    triggers_lower = [t.strip().lower() for t in payload.product_sensitivities if t.strip()]

    optional_map = [
        ("niacinamide", "Niacinamide products", f"{sensitive_prefix}niacinamide serum"),
        ("hyaluronic", "Hyaluronic acid products", f"{sensitive_prefix}hyaluronic acid serum"),
        ("ceramide", "Ceramide products", f"{sensitive_prefix}ceramide moisturizer"),
        ("salicylic", "Salicylic acid products", "salicylic acid cleanser or serum"),
    ]
    for keyword, cat_name, query in optional_map:
        if any(keyword in s for s in suggested_lower) and not any(keyword in t for t in triggers_lower):
            categories.append((cat_name, query))

    return categories


def _conflicts_with_triggers(result: RawSearchResult, triggers: list[str]) -> bool:
    haystack = f"{result.title} {result.snippet}".lower()
    return any(t.strip().lower() in haystack for t in triggers if t.strip())


def recommend_products(payload: ProductRecommendationRequest) -> ProductRecommendationResponse:
    """Discover India-available skincare products matching the user's routine."""
    provider = get_configured_provider()
    categories_spec = _select_categories(payload)
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    if provider is None:
        groups = [
            ProductCategoryGroupSchema(
                category=cat_name,
                query_used=query,
                products=[],
                fallback_search_links=build_india_retailer_search_links(query),
            )
            for cat_name, query in categories_spec
        ]
        return ProductRecommendationResponse(
            provider_available=False,
            provider_name=None,
            provider_message=(
                "No live search provider is configured (set SERPAPI_API_KEY or BRAVE_SEARCH_API_KEY). "
                "Direct Indian retailer search links are provided instead."
            ),
            categories=groups,
        )

    groups: list[ProductCategoryGroupSchema] = []
    failed_queries = 0
    for cat_name, query in categories_spec:
        try:
            raw_results = provider.search(query, max_results=4)
        except Exception:
            failed_queries += 1
            raw_results = []

        matched_products: list[ProductResultSchema] = []
        for item in raw_results:
            if _conflicts_with_triggers(item, payload.product_sensitivities):
                continue
            matched_products.append(
                ProductResultSchema(
                    product_name=item.title,
                    brand=None,
                    category=cat_name,
                    image_url=item.image_url,
                    price_inr=item.price_inr,
                    price_verified=item.price_verified,
                    retailer=item.retailer,
                    product_url=item.product_url,
                    source_url=item.source_url,
                    ingredient_highlights=[],
                    why_it_matches=(
                        f"Matches your {payload.skin_type.value} skin routine category ({cat_name})."
                    ),
                    compatibility_notes=(
                        "Full ingredient list unavailable from search snippet; "
                        "ingredient compatibility is unverified. Check the retailer page before buying."
                    ),
                    ingredient_compatibility_verified=False,
                    availability_status=item.availability_status,
                    last_checked=timestamp,
                )
            )

        groups.append(
            ProductCategoryGroupSchema(
                category=cat_name,
                query_used=query,
                products=matched_products,
                fallback_search_links=build_india_retailer_search_links(query) if not matched_products else [],
            )
        )

    return ProductRecommendationResponse(
        provider_available=True,
        provider_name=provider.name,
        provider_message=(
            f"Search provider: {provider.name}. "
            + (
                f"{failed_queries} category search(es) failed; retailer search links are shown where no results were returned."
                if failed_queries
                else "Search results are discovery listings, not confirmation of current stock or checkout price."
            )
        ),
        categories=groups,
    )
