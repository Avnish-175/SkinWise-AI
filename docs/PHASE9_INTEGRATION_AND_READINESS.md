# Phase 9: Final Integration, Quality Assurance & Production Readiness

> **Static Integration Audit** — Summarizes the end-to-end architecture, API inventory, privacy/safety controls, known limitations, and manual verification checklist. Runtime behavior has **not** been executed in this audit.

---

## 1. Overall Architecture & User Journey

1. **Photo Upload / Camera Capture (`frontend/index.html`, `frontend/js/app.js`):** Mobile-first vanilla JS UI captures/uploads JPEG, PNG, or WEBP (≤10 MB) and calls `POST /api/v1/image/analyze`.
2. **Image Quality & Optional CNN (`backend/app/services/image_service.py`, `inference_service.py`):** Validates format/size in memory, runs OpenCV quality checks (`acceptable`, `blurry`, `poor_lighting`, `face_not_detected`), and—only if `acceptable` and `SKINWISE_ACNE_MODEL_PATH` is valid—runs cached `MobileNetV3-Small` inference.
3. **Questionnaire Profile (`POST /api/v1/questionnaire/skin-profile`):** Estimates `oily`, `dry`, `normal`, or `combination` skin type and separate `sensitivity` indicators.
4. **Routine & Ingredient Guidance (`POST /api/v1/recommendations/routine`):** Generates a simple 3-step AM/PM routine, filters out user-reported triggers, and includes conservative ingredient notes.
5. **India-First Product Discovery (`POST /api/v1/recommendations/products`):** Queries `SerpApiShoppingProvider` or `BraveSearchProvider` when configured, or returns direct search links for Nykaa, Purplle, Tira, Myntra, and Tata 1mg.

---

## 2. API Endpoint Inventory

| Method | Path | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health check | Implemented (Static review completed) |
| `POST` | `/api/v1/image/quality` | In-memory photo quality check | Implemented (Static review completed) |
| `POST` | `/api/v1/image/analyze` | Quality check + optional experimental CNN | Implemented (Static review completed) |
| `POST` | `/api/v1/questionnaire/skin-profile` | Rule-based skin type & sensitivity | Implemented (Static review completed) |
| `POST` | `/api/v1/recommendations/routine` | AM/PM routine & ingredient guidance | Implemented (Static review completed) |
| `POST` | `/api/v1/recommendations/products` | Multi-source India product discovery | Implemented (Static review completed) |

---

## 3. Environment Variables

- `SKINWISE_ACNE_MODEL_PATH`: Optional path to a locally trained `MobileNetV3-Small` `.pt` checkpoint.
- `SERPAPI_API_KEY`: Optional SerpAPI key for Google Shopping India (`gl=in`).
- `BRAVE_SEARCH_API_KEY`: Optional Brave Search API key (`country=IN`).

---

## 4. Privacy, Dataset & PWA Limitations

- **Privacy:** No user accounts, no database, and no persistent photo storage. Note that FastAPI/Starlette multipart parsing or reverse-proxy/ASGI infrastructure may temporarily spool uploaded files to OS temp storage during a request.
- **Dataset & Model:** ACNE04 is **research-only / non-commercial** and skewed toward East Asian skin tones; no validated accuracy is claimed for Indian users.
- **PWA (`frontend/sw.js`):** Caches static app shell assets only; explicitly bypasses `POST` requests and `/api/` paths. Offline AI inference and offline product discovery are **not** supported.

---

## 5. Manual Verification Checklist

1. Start FastAPI: `uvicorn backend.app.main:app --reload`
2. Verify `GET /health` returns `200 OK`.
3. Upload a blurry, dark, and clear selfie to `POST /api/v1/image/analyze` without `SKINWISE_ACNE_MODEL_PATH` set; confirm `analysis_available: false` and routine/product steps still work.
4. Submit questionnaire with conflicting answers and a known trigger (e.g., `fragrance`); confirm trigger is excluded from suggested ingredients.
5. Test with `SERPAPI_API_KEY` or `BRAVE_SEARCH_API_KEY` set and unset.
