# Phase 13: MobileNetV3-Small Integration & Inference Verification

> **Verified Integration** — `backend/app/services/inference_service.py` loads `ml/artifacts/mobilenet_v3_small/best_model.pt` via `SKINWISE_ACNE_MODEL_PATH` and serves `POST /api/v1/image/analyze`.

---

## 1. Checkpoint & Architecture Compatibility

- **Architecture:** `build_mobilenet_v3_small(num_classes=4, pretrained=False, freeze_backbone=False)` matches Phase 12 training (`1,521,956` parameters, 4 output classes `0–3`).
- **Preprocessing:** `get_eval_transforms(image_size=224)` (`Resize(224, 224)` → `ToTensor()` → ImageNet normalization) matches training/evaluation.
- **State-Dict Loading:** `strict=True` on `checkpoint["model_state_dict"]` succeeded with zero mismatches.

---

## 2. Verified Inference Flow

1. **Without `SKINWISE_ACNE_MODEL_PATH`:** Returns `available=False` with `"CNN analysis is unavailable because SKINWISE_ACNE_MODEL_PATH is not configured."`
2. **With `SKINWISE_ACNE_MODEL_PATH=ml/artifacts/mobilenet_v3_small/best_model.pt`:** Loads and caches the checkpoint on CUDA/CPU and returns `available=True`, `predicted_grade` (`0–3`), uncalibrated `class_probabilities`, and an experimental visual estimate disclaimer.

---

## 3. Limitations & Licensing

- ACNE04 is **academic / non-commercial research only** and skewed toward East Asian skin tones.
- Model outputs are experimental visual estimates, not medical diagnoses, and remain separate from questionnaire-derived skin type and sensitivity.
