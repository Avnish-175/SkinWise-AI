# Phase 16: SkinWise AI Deployment Readiness Audit

> **Assessment:** **NO-GO for public commercial deployment** (blocked by ACNE04 non-commercial license and lack of live mobile/load verification). **CONDITIONAL GO for private/academic R&D demo.**

---

## 1. Security & Privacy Audit

- **Upload Validation (`backend/app/services/image_service.py`):** Enforces `ALLOWED_CONTENT_TYPES` (`image/jpeg`, `image/jpg`, `image/png`, `image/webp`), `MAX_FILE_SIZE_BYTES` (10 MB), and in-memory `cv2.imdecode` validation.
- **Error Leakage (`backend/app/services/inference_service.py`):** Sanitized in Phase 9 so missing/invalid checkpoint paths and raw exceptions are not exposed in API responses.
- **API Keys (`backend/app/services/product_search_service.py`):** `SERPAPI_API_KEY` and `BRAVE_SEARCH_API_KEY` are read from environment variables only and never hardcoded or returned in responses.
- **Image Privacy:** Photos are processed in memory and discarded; `frontend/sw.js` bypasses `POST` and `/api/` routes. *(Limitation: ASGI/Starlette multipart parsing may temporarily spool uploads to OS temp storage.)*

---

## 2. Deployment Configuration Requirements

- `SKINWISE_ACNE_MODEL_PATH`: Path to local `MobileNetV3-Small` checkpoint (e.g., `ml/artifacts/mobilenet_v3_small/best_model.pt`). If unset, CNN analysis returns `analysis_available: false` gracefully.
- `SERPAPI_API_KEY` or `BRAVE_SEARCH_API_KEY`: Optional; if unset, product discovery returns direct Indian retailer search links.
- `frontend/js/config.js`: Set `window.SKINWISE_API_BASE` if frontend and backend are hosted on different origins.

---

## 3. Remaining Risks & Manual Checklist

1. **Licensing:** ACNE04 weights are **academic / non-commercial only**—do not deploy publicly or commercially without replacing the training data.
2. **Population Generalization:** ACNE04 is skewed toward East Asian skin tones; not validated for Indian users.
3. **Manual Checks Before Demo:** Verify `uvicorn backend.app.main:app` with HTTPS/CORS, test camera capture on iOS/Android, and test with a live search API key.
