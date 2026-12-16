"""Pydantic schemas for database-first Indian skincare product discovery."""

from __future__ import annotations

from pydantic import BaseModel, Field

from backend.app.schemas.questionnaire import SensitivityLevel, SkinType


class ProductResultSchema(BaseModel):
    id: int
    product_name: str
    brand: str
    category: str
    description: str
    product_size: str | None = None
    price_inr: float | None = None
    price_note: str
    retailer: str
    product_url: str
    image_url: str | None = None
    source_url: str
    last_verified_date: str
    is_stale: bool = False
    ingredient_highlights: list[str] = Field(default_factory=list)
    ingredient_verification_status: str
    completeness_status: str
    match_score: int
    why_it_matches: str
    compatibility_notes: str


class ProductCategoryGroupSchema(BaseModel):
    category: str
    products: list[ProductResultSchema] = Field(default_factory=list)
    empty_message: str | None = None


class ProductRecommendationRequest(BaseModel):
    skin_type: SkinType
    is_sensitive: bool = False
    sensitivity_level: SensitivityLevel = SensitivityLevel.LOW
    primary_concerns: list[str] = Field(default_factory=list)
    product_sensitivities: list[str] = Field(default_factory=list)
    suggested_ingredients: list[str] = Field(default_factory=list)
    suitable_categories: list[str] = Field(default_factory=list)
    budget_inr: int | None = Field(default=None, ge=100, le=20000)
    fragrance_free_preferred: bool = False
    acne_grade: int | None = Field(default=None, ge=0, le=3)


class ProductRecommendationResponse(BaseModel):
    catalogue_count: int
    budget_inr: int | None = None
    categories: list[ProductCategoryGroupSchema] = Field(default_factory=list)
    empty_reason: str | None = None
    source: str = "indian_product_database"
    disclaimer: str = (
        "Recommendations come from SkinWise AI's curated Indian product database. "
        "Stored prices reflect the last verification date and are not real-time checkout prices. "
        "Always verify the full ingredient list on the retailer's page before purchasing."
    )


class ProductAdminCreate(BaseModel):
    name: str
    brand: str
    category: str
    description: str
    ingredient_list: list[str] = Field(default_factory=list)
    key_ingredients: list[str] = Field(default_factory=list)
    suitable_concerns: list[str] = Field(default_factory=list)
    suitable_skin_types: list[str] = Field(default_factory=list)
    fragrance_free: bool | None = None
    product_size: str | None = None
    price_inr: float | None = Field(default=None, ge=0)
    retailer: str
    product_url: str
    image_url: str | None = None
    source_url: str
    last_verified_date: str
    ingredient_verification_status: str = "partial"
    completeness_status: str = "partial"


class ProductAdminUpdate(BaseModel):
    price_inr: float | None = Field(default=None, ge=0)
    last_verified_date: str | None = None
    ingredient_list: list[str] | None = None
    ingredient_verification_status: str | None = None
    completeness_status: str | None = None
    is_active: bool | None = None
