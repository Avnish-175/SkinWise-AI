"""Service layer for temporary, in-memory image quality validation and CNN analysis."""

from __future__ import annotations

from fastapi import HTTPException, UploadFile, status

from backend.app.schemas.image import (
    ImageAnalyzeResponse,
    ImageQualityResponse,
    QualityChecksSchema,
    QualityStatusSchema,
)
from backend.app.services.inference_service import predict_acne_severity
from ml.preprocessing.image_quality import InvalidImageError, assess_image_quality

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


async def _read_and_validate_upload(file: UploadFile) -> bytes:
    """Validate content type and size, returning raw bytes in memory."""
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file type. Please upload a JPEG, PNG, or WEBP image.",
        )

    # Read in bounded chunks so an oversized upload is rejected without
    # buffering the entire request body in application memory.
    chunks: list[bytes] = []
    total_bytes = 0
    while True:
        chunk = await file.read(min(1024 * 1024, MAX_FILE_SIZE_BYTES + 1 - total_bytes))
        if not chunk:
            break
        total_bytes += len(chunk)
        if total_bytes > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Image exceeds the 10 MB size limit.",
            )
        chunks.append(chunk)
    return b"".join(chunks)


def _run_quality_check(image_bytes: bytes) -> ImageQualityResponse:
    try:
        result = assess_image_quality(image_bytes)
    except InvalidImageError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    return ImageQualityResponse(
        status=QualityStatusSchema(result.status.value),
        checks=QualityChecksSchema(
            face_detected=result.metrics.face_detected,
            face_count=result.metrics.face_count,
            blur_score=result.metrics.blur_score,
            mean_brightness=result.metrics.mean_brightness,
            dark_pixel_ratio=result.metrics.dark_pixel_ratio,
            bright_pixel_ratio=result.metrics.bright_pixel_ratio,
            width=result.metrics.width,
            height=result.metrics.height,
        ),
        explanation=result.explanation,
        retake_suggestion=result.retake_suggestion,
    )


async def evaluate_uploaded_image(file: UploadFile) -> ImageQualityResponse:
    """Validate and assess an uploaded image in memory without persisting it."""
    image_bytes = await _read_and_validate_upload(file)
    return _run_quality_check(image_bytes)


async def analyze_uploaded_image(file: UploadFile) -> ImageAnalyzeResponse:
    """Run quality check and, if acceptable and checkpoint is available, CNN inference."""
    image_bytes = await _read_and_validate_upload(file)
    quality = _run_quality_check(image_bytes)

    if quality.status != QualityStatusSchema.ACCEPTABLE:
        return ImageAnalyzeResponse(
            quality=quality,
            analysis_available=False,
            predicted_grade=None,
            class_probabilities=None,
            analysis_explanation=(
                "Visual analysis was skipped because the photo did not pass image quality checks. "
                "Please retake the photo using the suggestion above."
            ),
        )

    outcome = predict_acne_severity(image_bytes)
    return ImageAnalyzeResponse(
        quality=quality,
        analysis_available=outcome.available,
        predicted_grade=outcome.predicted_grade,
        class_probabilities=outcome.class_probabilities,
        analysis_explanation=outcome.explanation,
    )
