"""Service layer for bounded, temporary image quality validation."""

from __future__ import annotations

from fastapi import HTTPException, UploadFile, status

from backend.app.schemas.image import (
    ImageQualityResponse,
    QualityChecksSchema,
    QualityStatusSchema,
)
from ml.preprocessing.image_quality import (
    InvalidImageError,
    assess_image_quality,
    detect_image_format,
)

ALLOWED_CONTENT_TYPES = {
    "image/jpeg": "jpeg",
    "image/jpg": "jpeg",
    "image/png": "png",
    "image/webp": "webp",
}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MiB


async def evaluate_uploaded_image(file: UploadFile) -> ImageQualityResponse:
    """Read at most 10 MiB + 1 byte, assess in memory, and always close the upload."""
    try:
        declared_format = ALLOWED_CONTENT_TYPES.get(file.content_type or "")
        if declared_format is None:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Unsupported file type. Upload a JPEG, PNG, or WEBP image.",
            )

        image_bytes = await file.read(MAX_FILE_SIZE_BYTES + 1)
        if len(image_bytes) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Image exceeds the 10 MiB file-size limit.",
            )

        try:
            actual_format = detect_image_format(image_bytes)
            if actual_format != declared_format:
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail="The file contents do not match the declared image type.",
                )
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
    finally:
        await file.close()
