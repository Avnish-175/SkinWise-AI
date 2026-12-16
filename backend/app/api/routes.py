"""API route definitions for SkinWise AI Phase 2."""

from __future__ import annotations

from fastapi import APIRouter, File, UploadFile

from backend.app.schemas.image import ImageAnalyzeResponse, ImageQualityResponse
from backend.app.schemas.product import (
    ProductRecommendationRequest,
    ProductRecommendationResponse,
)
from backend.app.schemas.questionnaire import SkinProfileRequest, SkinProfileResponse
from backend.app.schemas.routine import RoutineRequest, RoutineResponse
from backend.app.services.image_service import (
    analyze_uploaded_image,
    evaluate_uploaded_image,
)
from backend.app.services.product_matching_service import recommend_products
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
async def recommend_routine(
    payload: RoutineRequest,
) -> RoutineResponse:
    """Generate a personalized AM/PM skincare routine and ingredient guidance."""
    return generate_routine(payload)


@router.post(
    "/api/v1/recommendations/products",
    response_model=ProductRecommendationResponse,
    tags=["recommendations"],
)
async def discover_products(
    payload: ProductRecommendationRequest,
) -> ProductRecommendationResponse:
    """Discover India-available skincare products matching the user's routine."""
    return recommend_products(payload)
