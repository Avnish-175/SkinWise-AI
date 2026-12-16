# Phase 6: FastAPI CNN Inference Integration

> **Experimental Research-Prototype Integration** — Integrates `MobileNetV3-Small` into FastAPI via `POST /api/v1/image/analyze` when a local checkpoint is configured. Not a medical diagnostic system.

---

## 1. Endpoint & Response Format

### `POST /api/v1/image/analyze`
Accepts `multipart/form-data` with `file` (JPEG, PNG, or WEBP, max 10 MB).

1. Runs the exact same in-memory file validation and image-quality checks as `/api/v1/image/quality` (which remains unchanged).
2. If `quality.status != "acceptable"`, returns `analysis_available: false` with the quality retake suggestion.
3. If `quality.status == "acceptable"` and `SKINWISE_ACNE_MODEL_PATH` points to a valid checkpoint, runs `MobileNetV3-Small` inference and returns:
   - `predicted_grade` (`0–3`)
   - `class_probabilities` (uncalibrated softmax outputs for `grade_0` through `grade_3`)
   - `analysis_explanation` and `disclaimer`

If no checkpoint is configured or the checkpoint is invalid, the endpoint still returns `200 OK` with `analysis_available: false` and a clear explanation.

---

## 2. Model Loading, Caching & Preprocessing

- **Environment Variable:** `SKINWISE_ACNE_MODEL_PATH` (path to a local `.pt` checkpoint).
- **Caching:** `_load_cached_model()` in `backend/app/services/inference_service.py` caches the loaded `MobileNetV3-Small` model in memory so it is not reloaded per request.
- **Offline Safety:** Constructed with `pretrained=False` so the API never downloads weights or datasets at request time.
- **Preprocessing:** Uses `get_eval_transforms(224)` (`Resize(224, 224)` → `ToTensor()` → ImageNet normalization), matching training/evaluation.

---

## 3. Privacy & Responsible AI

- Application services process image bytes in memory and do not intentionally persist or log selfies. FastAPI multipart parsing may temporarily spool upload data to system temporary storage before the route handler receives it; therefore, end-to-end RAM-only handling is not guaranteed. Review temporary-storage protections and request-size limits before deployment. See `docs/PRIVACY_AND_RESPONSIBLE_AI.md`.
- Outputs are framed strictly as **experimental visual estimates**, not medical diagnoses or clinical severity assessments.
- Probabilities are explicitly described as uncalibrated model outputs that may be unreliable outside the training data.
- ACNE04 remains **research-only / non-commercial** and is not validated for Indian skin tones.

---

## 4. Manual Setup Instructions

```powershell
# Optional: point to a locally trained MobileNetV3-Small checkpoint
$env:SKINWISE_ACNE_MODEL_PATH = "ml\artifacts\mobilenet_v3_small\best_model.pt"

# Start the FastAPI server
uvicorn backend.app.main:app --reload
```
