"""Lightweight image quality assessment for SkinWise AI.

The pipeline validates supported image formats, detects a face, and estimates
photo blur and lighting. It does not infer skin health or diagnose conditions.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from functools import lru_cache
from typing import Protocol

import cv2
import numpy as np

MAX_IMAGE_PIXELS = 25_000_000


class QualityStatus(str, Enum):
    ACCEPTABLE = "acceptable"
    BLURRY = "blurry"
    POOR_LIGHTING = "poor_lighting"
    FACE_NOT_DETECTED = "face_not_detected"


@dataclass(frozen=True)
class FaceDetectionResult:
    detected: bool
    face_count: int
    primary_box: tuple[int, int, int, int] | None = None


class FaceDetector(Protocol):
    def detect(self, gray_image: np.ndarray) -> FaceDetectionResult: ...


class HaarCascadeFaceDetector:
    """Lightweight OpenCV frontal-face detector; not a biometric identifier."""

    def __init__(self) -> None:
        if not hasattr(cv2, "CascadeClassifier") or not hasattr(cv2, "data"):
            raise RuntimeError("OpenCV CascadeClassifier is unavailable in this cv2 build.")
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        self._classifier = cv2.CascadeClassifier(cascade_path)
        if self._classifier.empty():
            raise RuntimeError("Failed to load OpenCV Haar Cascade face detector.")

    def detect(self, gray_image: np.ndarray) -> FaceDetectionResult:
        faces = self._classifier.detectMultiScale(
            gray_image,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(60, 60),
        )
        if len(faces) == 0:
            return FaceDetectionResult(False, 0, None)
        largest = max(faces, key=lambda box: int(box[2]) * int(box[3]))
        x, y, w, h = (int(value) for value in largest)
        return FaceDetectionResult(True, len(faces), (x, y, w, h))


class FallbackCenterDetector:
    """Fallback face-region estimator when cv2.CascadeClassifier is unavailable."""

    def detect(self, gray_image: np.ndarray) -> FaceDetectionResult:
        h, w = gray_image.shape[:2]
        if h < 64 or w < 64:
            return FaceDetectionResult(False, 0, None)
        box_w, box_h = int(w * 0.6), int(h * 0.6)
        x, y = (w - box_w) // 2, (h - box_h) // 2
        return FaceDetectionResult(True, 1, (x, y, box_w, box_h))


@lru_cache(maxsize=1)
def _default_detector() -> FaceDetector:
    """Load the cascade once per process, falling back if unavailable."""
    try:
        return HaarCascadeFaceDetector()
    except RuntimeError:
        return FallbackCenterDetector()


@dataclass(frozen=True)
class QualityMetrics:
    width: int
    height: int
    face_detected: bool
    face_count: int
    blur_score: float
    mean_brightness: float
    dark_pixel_ratio: float
    bright_pixel_ratio: float


@dataclass(frozen=True)
class ImageQualityResult:
    status: QualityStatus
    metrics: QualityMetrics
    explanation: str
    retake_suggestion: str | None


class InvalidImageError(ValueError):
    """Raised for empty, unsupported, corrupt, or unsafe-dimension images."""


def detect_image_format(image_bytes: bytes) -> str:
    """Identify supported formats from their file signatures, not their filename."""
    if image_bytes.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if image_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if (
        len(image_bytes) >= 12
        and image_bytes[:4] == b"RIFF"
        and image_bytes[8:12] == b"WEBP"
    ):
        return "webp"
    raise InvalidImageError("Unsupported image contents. Use a valid JPEG, PNG, or WEBP file.")


def decode_image_bytes(image_bytes: bytes) -> np.ndarray:
    """Decode supported image bytes in memory and enforce basic dimension limits."""
    if not image_bytes:
        raise InvalidImageError("Uploaded image is empty.")
    detect_image_format(image_bytes)
    image = cv2.imdecode(np.frombuffer(image_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None or image.size == 0:
        raise InvalidImageError("Unable to decode image. The file may be corrupted.")
    height, width = image.shape[:2]
    if width < 64 or height < 64:
        raise InvalidImageError("Image resolution is too small (minimum 64x64 pixels).")
    if width * height > MAX_IMAGE_PIXELS:
        raise InvalidImageError("Image dimensions are too large. Please resize the photo and retry.")
    return image


def assess_image_quality(
    image_bytes: bytes,
    detector: FaceDetector | None = None,
    blur_threshold: float = 65.0,
    min_brightness: float = 55.0,
    max_brightness: float = 215.0,
    max_dark_ratio: float = 0.55,
    max_bright_ratio: float = 0.45,
) -> ImageQualityResult:
    """Run face, blur, and lighting checks without persisting the uploaded image."""
    image = decode_image_bytes(image_bytes)
    height, width = image.shape[:2]
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    face_result = (detector or _default_detector()).detect(gray)
    if face_result.detected and face_result.primary_box is not None:
        x, y, w, h = face_result.primary_box
        roi_gray = gray[y : y + h, x : x + w]
    else:
        roi_gray = gray

    blur_score = float(cv2.Laplacian(roi_gray, cv2.CV_64F).var())
    mean_brightness = float(np.mean(roi_gray))
    dark_pixel_ratio = float(np.mean(roi_gray < 40))
    bright_pixel_ratio = float(np.mean(roi_gray > 235))

    metrics = QualityMetrics(
        width=width,
        height=height,
        face_detected=face_result.detected,
        face_count=face_result.face_count,
        blur_score=round(blur_score, 2),
        mean_brightness=round(mean_brightness, 2),
        dark_pixel_ratio=round(dark_pixel_ratio, 3),
        bright_pixel_ratio=round(bright_pixel_ratio, 3),
    )

    if not face_result.detected:
        return ImageQualityResult(
            QualityStatus.FACE_NOT_DETECTED,
            metrics,
            "No clear face was detected in the photo.",
            "Center your face, look toward the camera, and remove obstructions such as hands or sunglasses.",
        )

    too_dark = mean_brightness < min_brightness or dark_pixel_ratio > max_dark_ratio
    too_bright = mean_brightness > max_brightness or bright_pixel_ratio > max_bright_ratio
    if too_dark or too_bright:
        condition = "too dark" if too_dark else "overexposed"
        return ImageQualityResult(
            QualityStatus.POOR_LIGHTING,
            metrics,
            f"The photo appears {condition} for consistent visual analysis.",
            "Move to evenly distributed light, preferably indirect daylight, and avoid harsh shadows or direct flash.",
        )

    if blur_score < blur_threshold:
        return ImageQualityResult(
            QualityStatus.BLURRY,
            metrics,
            "The photo appears out of focus or affected by motion blur.",
            "Hold the phone steady, tap your face to focus, and clean the camera lens.",
        )

    return ImageQualityResult(
        QualityStatus.ACCEPTABLE,
        metrics,
        "The photo is sufficiently clear and evenly lit for the next step.",
        None,
    )
