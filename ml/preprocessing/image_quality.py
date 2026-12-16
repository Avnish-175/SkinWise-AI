"""Lightweight image quality assessment pipeline for SkinWise AI.

Provides in-memory image validation, modular face detection, blur detection
(Laplacian variance), and lighting assessment (luminance statistics).
Does not interpret image quality as skin health or perform medical diagnosis.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from typing import Protocol

import cv2
import numpy as np


class QualityStatus(str, Enum):
    ACCEPTABLE = "acceptable"
    BLURRY = "blurry"
    POOR_LIGHTING = "poor_lighting"
    FACE_NOT_DETECTED = "face_not_detected"


@dataclass(frozen=True)
class FaceDetectionResult:
    detected: bool
    face_count: int
    primary_box: tuple[int, int, int, int] | None = None  # (x, y, w, h)


class FaceDetector(Protocol):
    """Modular interface so the face detector can be swapped later."""

    def detect(self, gray_image: np.ndarray) -> FaceDetectionResult:
        ...


class HaarCascadeFaceDetector:
    """Lightweight OpenCV Haar Cascade frontal face detector."""

    def __init__(self) -> None:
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
            return FaceDetectionResult(detected=False, face_count=0, primary_box=None)

        # Select the largest detected face by area
        largest = max(faces, key=lambda box: int(box[2]) * int(box[3]))
        x, y, w, h = (int(largest[0]), int(largest[1]), int(largest[2]), int(largest[3]))
        return FaceDetectionResult(
            detected=True,
            face_count=len(faces),
            primary_box=(x, y, w, h),
        )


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
    """Raised when uploaded bytes cannot be decoded into a valid image."""


def decode_image_bytes(image_bytes: bytes) -> np.ndarray:
    """Decode raw image bytes in memory without writing to disk."""
    if not image_bytes:
        raise InvalidImageError("Uploaded image is empty.")

    np_buffer = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
    if image is None or image.size == 0:
        raise InvalidImageError("Unable to decode image. File may be corrupted or unsupported.")

    height, width = image.shape[:2]
    if width < 64 or height < 64:
        raise InvalidImageError("Image resolution is too small (minimum 64x64 pixels).")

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
    """Run validation, face detection, lighting, and blur checks on image bytes."""
    image = decode_image_bytes(image_bytes)
    height, width = image.shape[:2]
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    face_detector = detector or HaarCascadeFaceDetector()
    face_result = face_detector.detect(gray)

    # Evaluate blur and lighting on the face ROI if detected, otherwise full image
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
            status=QualityStatus.FACE_NOT_DETECTED,
            metrics=metrics,
            explanation="No clear front-facing face was detected in the photo.",
            retake_suggestion=(
                "Center your face in the frame, look directly at the camera, "
                "and avoid heavy obstructions like sunglasses or hands."
            ),
        )

    is_too_dark = mean_brightness < min_brightness or dark_pixel_ratio > max_dark_ratio
    is_too_bright = mean_brightness > max_brightness or bright_pixel_ratio > max_bright_ratio
    if is_too_dark or is_too_bright:
        condition = "too dark" if is_too_dark else "overexposed"
        return ImageQualityResult(
            status=QualityStatus.POOR_LIGHTING,
            metrics=metrics,
            explanation=f"The lighting in the photo appears {condition} for reliable visual analysis.",
            retake_suggestion=(
                "Move to an evenly lit area (such as near a window with indirect daylight) "
                "and avoid harsh backlighting or strong shadows."
            ),
        )

    if blur_score < blur_threshold:
        return ImageQualityResult(
            status=QualityStatus.BLURRY,
            metrics=metrics,
            explanation="The photo appears out of focus or has motion blur.",
            retake_suggestion=(
                "Hold your phone steady, tap the screen to focus on your face, "
                "and wipe the camera lens if needed."
            ),
        )

    return ImageQualityResult(
        status=QualityStatus.ACCEPTABLE,
        metrics=metrics,
        explanation="The photo is clear, evenly lit, and shows a front-facing face.",
        retake_suggestion=None,
    )
