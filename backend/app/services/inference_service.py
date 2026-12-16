"""In-memory MobileNetV3-Small inference service for SkinWise AI.

Loads a local checkpoint, preferring SKINWISE_ACNE_MODEL_PATH when supplied
and otherwise using the repository's standard model-artifact location. The
model is cached in memory and no weights or datasets are downloaded at runtime.
"""

from __future__ import annotations

import io
import os
from dataclasses import dataclass
from pathlib import Path

import torch
from PIL import Image

from ml.datasets.dataset import get_eval_transforms
from ml.models.mobilenet import build_mobilenet_v3_small

MODEL_ENV_VAR = "SKINWISE_ACNE_MODEL_PATH"
PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_CHECKPOINT_PATH = (
    PROJECT_ROOT / "ml" / "artifacts" / "mobilenet_v3_small" / "best_model.pt"
)

_CACHED_MODEL: torch.nn.Module | None = None
_CACHED_PATH: str | None = None
_CACHED_DEVICE: torch.device | None = None


@dataclass(frozen=True)
class InferenceOutcome:
    available: bool
    predicted_grade: int | None
    class_probabilities: dict[str, float] | None
    explanation: str


def _get_device() -> torch.device:
    return torch.device("cuda" if torch.cuda.is_available() else "cpu")


def _resolve_checkpoint_path() -> tuple[Path, bool]:
    """Return the configured checkpoint path, or the repository default.

    Relative environment-variable paths are resolved from the repository root,
    not from the shell's current working directory.
    """
    configured_path = os.environ.get(MODEL_ENV_VAR, "").strip()
    if configured_path:
        path = Path(configured_path).expanduser()
        if not path.is_absolute():
            path = PROJECT_ROOT / path
        return path.resolve(), True

    return DEFAULT_CHECKPOINT_PATH.resolve(), False


def _load_cached_model() -> tuple[torch.nn.Module | None, torch.device, str | None]:
    """Load and cache the MobileNetV3-Small checkpoint if it exists and is valid."""
    global _CACHED_MODEL, _CACHED_PATH, _CACHED_DEVICE

    ckpt_path, explicitly_configured = _resolve_checkpoint_path()
    device = _get_device()

    if not ckpt_path.is_file():
        if explicitly_configured:
            message = (
                f"CNN analysis is unavailable because the checkpoint configured in "
                f"{MODEL_ENV_VAR} was not found."
            )
        else:
            message = (
                "CNN analysis is unavailable because the default checkpoint was not found at "
                "ml/artifacts/mobilenet_v3_small/best_model.pt. Place the trained checkpoint "
                "at that location or set SKINWISE_ACNE_MODEL_PATH to its location."
            )
        return None, device, message

    resolved = str(ckpt_path)
    if _CACHED_MODEL is not None and _CACHED_PATH == resolved and _CACHED_DEVICE == device:
        return _CACHED_MODEL, device, None

    try:
        model = build_mobilenet_v3_small(
            num_classes=4,
            pretrained=False,
            freeze_backbone=False,
        ).to(device)
        checkpoint = torch.load(ckpt_path, map_location=device, weights_only=True)
        state_dict = checkpoint.get("model_state_dict", checkpoint)
        model.load_state_dict(state_dict, strict=True)
        model.eval()
    except Exception:
        return None, device, (
            "CNN analysis is unavailable because the local model checkpoint could not be loaded. "
            "Confirm that it is the trained SkinWise AI MobileNetV3-Small checkpoint."
        )

    _CACHED_MODEL = model
    _CACHED_PATH = resolved
    _CACHED_DEVICE = device
    return model, device, None


def predict_acne_severity(image_bytes: bytes) -> InferenceOutcome:
    """Run in-memory MobileNetV3-Small inference on validated image bytes."""
    model, device, error_msg = _load_cached_model()
    if model is None:
        return InferenceOutcome(
            available=False,
            predicted_grade=None,
            class_probabilities=None,
            explanation=error_msg or "CNN analysis is currently unavailable.",
        )

    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            rgb_img = img.convert("RGB")

        transform = get_eval_transforms(image_size=224)
        tensor = transform(rgb_img).unsqueeze(0).to(device)

        with torch.inference_mode():
            logits = model(tensor)
            probs = torch.softmax(logits, dim=1).squeeze(0).cpu().tolist()

        if len(probs) != 4 or not all(torch.isfinite(torch.tensor(probs))):
            raise ValueError("Unexpected model output.")

        predicted_grade = int(max(range(len(probs)), key=lambda idx: probs[idx]))
        prob_map = {f"grade_{i}": round(float(p), 4) for i, p in enumerate(probs)}

        return InferenceOutcome(
            available=True,
            predicted_grade=predicted_grade,
            class_probabilities=prob_map,
            explanation=(
                f"Experimental research-prototype visual estimate: dataset grade {predicted_grade} (0–3). "
                "Model probabilities are uncalibrated outputs and may be unreliable outside the training data."
            ),
        )
    except Exception:
        # Keep an inference/runtime failure from breaking the questionnaire,
        # routine, or product-discovery journey. Do not expose internal details.
        return InferenceOutcome(
            available=False,
            predicted_grade=None,
            class_probabilities=None,
            explanation="CNN analysis is unavailable because inference could not be completed.",
        )
