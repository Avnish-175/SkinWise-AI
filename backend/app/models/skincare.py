"""SQLAlchemy ORM models for skincare ingredient knowledge and Indian products."""

from __future__ import annotations

from sqlalchemy import JSON, Boolean, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db.database import Base


class IngredientKnowledge(Base):
    """Structured cosmetic/dermatological ingredient reference record."""

    __tablename__ = "ingredient_knowledge"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    key: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    purpose: Mapped[str] = mapped_column(Text, nullable=False)
    supported_concerns: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    skin_types: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    evidence_summary: Mapped[str] = mapped_column(Text, nullable=False)
    irritation_notes: Mapped[str] = mapped_column(Text, nullable=False)
    contraindications: Mapped[str | None] = mapped_column(Text, nullable=True)
    incompatible_with: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    patch_test_recommended: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_strong_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    source_reference: Mapped[str] = mapped_column(String(255), nullable=False)
    verification_status: Mapped[str] = mapped_column(String(32), default="verified", nullable=False)
    last_verified_at: Mapped[str] = mapped_column(String(32), nullable=False)


class IndianProduct(Base):
    """Curated Indian skincare product catalogue record."""

    __tablename__ = "indian_products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    brand: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    ingredient_list: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    key_ingredients: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    suitable_concerns: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    suitable_skin_types: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    fragrance_free: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    product_size: Mapped[str | None] = mapped_column(String(64), nullable=True)
    price_inr: Mapped[float | None] = mapped_column(Float, nullable=True)
    retailer: Mapped[str] = mapped_column(String(100), nullable=False)
    product_url: Mapped[str] = mapped_column(String(500), nullable=False)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    source_url: Mapped[str] = mapped_column(String(500), nullable=False)
    last_verified_date: Mapped[str] = mapped_column(String(32), nullable=False)
    ingredient_verification_status: Mapped[str] = mapped_column(
        String(32), default="partial", nullable=False
    )
    completeness_status: Mapped[str] = mapped_column(
        String(32), default="partial", nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
