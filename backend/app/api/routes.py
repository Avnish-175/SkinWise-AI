"""API route definitions for SkinWise AI."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from backend.app.db.database import get_db
from backend.app.schemas.image import ImageAnalyzeResponse, ImageQualityResponse
from backend.app.schemas.product import (
    ProductAdminCreate,
    ProductAdminUpdate,
    ProductRecommendationRequest,
    ProductRecommendationResponse,
)
from backend.app.schemas.questionnaire import SkinProfileRequest, SkinProfileResponse
from backend.app.schemas.routine import RoutineRequest, RoutineResponse
from backend.app.services.image_service import (
    analyze_uploaded_image,
    evaluate_uploaded_image,
)
from backend.app.services.product_matching_service import (
    create_product,
    deactivate_product,
    recommend_products,
    update_product,
)
from backend.app.services.questionnaire_service import classify_skin_profile
from backend.app.services.routine_service import generate_routine

router = APIRouter()


@router.get("/health", tags=["system"])
async def health_check() -> dict[str, str]:
    """Basic service health check."""
    return {"status": "ok", "service": "SkinWise AI"}


@router.post(
    "/api/v1/image/quality",
    response_model=ImageQualityResponse,
    tags=["image"],
)
async def check_image_quality(
    file: UploadFile = File(..., description="Facial photo (JPEG, PNG, or WEBP, max 10 MB)."),
) -> ImageQualityResponse:
    """Assess uploaded photo quality in memory without storing the image."""
    return await evaluate_uploaded_image(file)


@router.post(
    "/api/v1/image/analyze",
    response_model=ImageAnalyzeResponse,
    tags=["image"],
)
async def analyze_image(
    file: UploadFile = File(..., description="Facial photo (JPEG, PNG, or WEBP, max 10 MB)."),
) -> ImageAnalyzeResponse:
    """Assess photo quality and run experimental CNN inference when a checkpoint is configured."""
    return await analyze_uploaded_image(file)


@router.post(
    "/api/v1/questionnaire/skin-profile",
    response_model=SkinProfileResponse,
    tags=["questionnaire"],
)
async def estimate_skin_profile(
    payload: SkinProfileRequest,
) -> SkinProfileResponse:
    """Estimate skin type and sensitivity from questionnaire responses."""
    return classify_skin_profile(payload)


@router.post(
    "/api/v1/recommendations/routine",
    response_model=RoutineResponse,
    tags=["recommendations"],
)
def recommend_routine(
    payload: RoutineRequest,
    db: Session = Depends(get_db),
) -> RoutineResponse:
    """Generate a dynamic AM/PM skincare routine and ingredient guidance from DB knowledge."""
    try:
        return generate_routine(payload, db)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.post(
    "/api/v1/recommendations/products",
    response_model=ProductRecommendationResponse,
    tags=["recommendations"],
)
def discover_products(
    payload: ProductRecommendationRequest,
    db: Session = Depends(get_db),
) -> ProductRecommendationResponse:
    """Match and rank curated Indian skincare products from the database."""
    return recommend_products(payload, db)


@router.post("/api/v1/products", status_code=status.HTTP_201_CREATED, tags=["catalogue"])
def add_catalogue_product(
    payload: ProductAdminCreate,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    """Add a new verified Indian product record to the catalogue."""
    product = create_product(payload, db)
    return {"id": product.id, "name": product.name, "is_active": product.is_active}


@router.patch("/api/v1/products/{product_id}", tags=["catalogue"])
def edit_catalogue_product(
    product_id: int,
    payload: ProductAdminUpdate,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    """Update price, verification date, or ingredients for a catalogue product."""
    product = update_product(product_id, payload, db)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return {"id": product.id, "name": product.name, "is_active": product.is_active}


@router.delete("/api/v1/products/{product_id}", tags=["catalogue"])
def remove_catalogue_product(
    product_id: int,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    """Deactivate a product record without deleting historical references."""
    product = deactivate_product(product_id, db)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return {"id": product.id, "is_active": product.is_active}
