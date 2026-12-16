import cv2
import numpy as np
import pytest

from ml.preprocessing.image_quality import (
    FaceDetectionResult,
    InvalidImageError,
    QualityStatus,
    assess_image_quality,
    decode_image_bytes,
)


class FixedFaceDetector:
    def __init__(self, detected=True):
        self.detected = detected

    def detect(self, gray_image):
        if not self.detected:
            return FaceDetectionResult(False, 0, None)
        height, width = gray_image.shape
        return FaceDetectionResult(True, 1, (0, 0, width, height))


def encode_image(image, extension=".png"):
    ok, encoded = cv2.imencode(extension, image)
    assert ok
    return encoded.tobytes()


def test_rejects_empty_and_unsupported_bytes():
    with pytest.raises(InvalidImageError):
        decode_image_bytes(b"")
    with pytest.raises(InvalidImageError):
        decode_image_bytes(b"not an image")


def test_rejects_too_small_image():
    image = np.zeros((32, 32, 3), dtype=np.uint8)
    with pytest.raises(InvalidImageError, match="64x64"):
        decode_image_bytes(encode_image(image))


def test_reports_face_not_detected():
    image = np.full((160, 160, 3), 128, dtype=np.uint8)
    result = assess_image_quality(encode_image(image), detector=FixedFaceDetector(False))
    assert result.status == QualityStatus.FACE_NOT_DETECTED
    assert result.metrics.face_detected is False


def test_reports_poor_lighting():
    image = np.zeros((160, 160, 3), dtype=np.uint8)
    result = assess_image_quality(encode_image(image), detector=FixedFaceDetector())
    assert result.status == QualityStatus.POOR_LIGHTING


def test_reports_blurry_image():
    image = np.full((160, 160, 3), 128, dtype=np.uint8)
    result = assess_image_quality(
        encode_image(image),
        detector=FixedFaceDetector(),
        blur_threshold=65,
    )
    assert result.status == QualityStatus.BLURRY


def test_reports_clear_high_detail_image_as_acceptable():
    checker = (np.indices((160, 160)).sum(axis=0) % 2 * 255).astype(np.uint8)
    image = cv2.cvtColor(checker, cv2.COLOR_GRAY2BGR)
    result = assess_image_quality(encode_image(image), detector=FixedFaceDetector())
    assert result.status == QualityStatus.ACCEPTABLE
