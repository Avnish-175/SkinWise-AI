"""Pydantic schemas for India-first multi-source skincare product discovery."""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field

from backend.app.schemas.questionnaire import SensitivityLevel, SkinType


class AvailabilityStatus(str, Enum):
    VERIFIED_AVAILABLE = "verified_available"
    UNVERIFIED_AVAILABILITY = "unverified_availability"
    INDIA_SHIPPING_NOT_CONFIRMED = "india_shipping_not_confirmed"


class ProductResultSchema(BaseModel):
    product_name: str
    brand: str | None = None
    category: str
    image_url: str | None = None
    price_inr: float | None = None
    price_verified: bool = False
    retailer: str
    product_url: str
    source_url: str
    ingredient_highlights: list[str] = Field(default_factory=list)
    why_it_matches: str
    compatibility_notes: str
    ingredient_compatibility_verified: bool = False
    availability_status: AvailabilityStatus
    last_checked: str


class FallbackSearchLinkSchema(BaseModel):
    retailer: str
    search_url: str


class ProductCategoryGroupSchema(BaseModel):
    category: str
    query_used: str
    products: list[ProductResultSchema] = Field(default_factory=list)
    fallback_search_links: list[FallbackSearchLinkSchema] = Field(default_factory=list)


class ProductRecommendationRequest(BaseModel):
    skin_type: SkinType
    is_sensitive: bool = False
    sensitivity_level: SensitivityLevel = SensitivityLevel.LOW
    product_sensitivities: list[str] = Field(default_factory=list)
    suggested_ingredients: list[str] = Field(default_factory=list)
    acne_grade: int | None = Field(default=None, ge=0, le=3)


class ProductRecommendationResponse(BaseModel):
    provider_available: bool
    provider_name: str | None = None
    provider_message: str
    categories: list[ProductCategoryGroupSchema] = Field(default_factory=list)
    disclaimer: str = (
        "Product suggestions are cosmetic discovery aids, not medical treatments. "
        "Always check the full ingredient list on the retailer's page before purchasing."
    )
