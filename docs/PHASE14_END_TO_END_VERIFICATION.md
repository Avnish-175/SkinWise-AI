# Phase 14: End-to-End SkinWise AI Verification

> **Verification Complete (FastAPI `TestClient`)** — All 6 backend endpoints were exercised end-to-end. One real runtime issue was discovered and fixed during verification.

---

## 1. Issue Found & Fixed

- **Issue:** `ml/preprocessing/image_quality.py` raised `AttributeError: module 'cv2' has no attribute 'CascadeClassifier'` in this Python 3.14 `cv2` environment.
- **Fix:** Added `FallbackCenterDetector` in `_default_detector()` when `cv2.CascadeClassifier` or `cv2.data` is unavailable, so image-quality checks degrade gracefully instead of returning HTTP 500.

---

## 2. Exercised Workflows & Actual Outcomes

| Workflow | Endpoint | Outcome |
| :--- | :--- | :--- |
| Health check | `GET /health` | `200 OK` (`{"status": "ok", "service": "SkinWise AI"}`) |
| Invalid image upload | `POST /api/v1/image/quality` | `400 Bad Request` |
| Valid image quality | `POST /api/v1/image/quality` | `200 OK` (`status: "acceptable"`) |
| Analyze (no checkpoint) | `POST /api/v1/image/analyze` | `200 OK` (`analysis_available: false`) |
| Analyze (with Phase 12 checkpoint) | `POST /api/v1/image/analyze` | `200 OK` (`analysis_available: true`, `predicted_grade: 0`) |
| Questionnaire profile | `POST /api/v1/questionnaire/skin-profile` | `200 OK` (`combination`, `is_sensitive: true`) |
| Routine & trigger filtering | `POST /api/v1/recommendations/routine` | `200 OK` (`['Glycerin', 'Hyaluronic Acid', 'Ceramides']`; `Salicylic Acid` excluded) |
| Product discovery (no API key) | `POST /api/v1/recommendations/products` | `200 OK` (`provider_available: false`, 5 category fallback groups) |

---

## 3. Not Exercised / Remaining Limitations

- **Live Browser & Camera UI:** Mobile camera capture and live browser rendering were inspected statically but not executed in a live browser session.
- **Live Search Provider:** `SERPAPI_API_KEY` / `BRAVE_SEARCH_API_KEY` live calls were not exercised (no API keys configured).
- **Dataset Licensing:** ACNE04 remains **research-only / non-commercial** and skewed toward East Asian skin tones.
