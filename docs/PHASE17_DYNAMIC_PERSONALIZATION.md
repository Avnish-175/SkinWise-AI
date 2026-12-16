# Phase 17: Dynamic Personalization & Database-First Product Discovery

> **Local-First Architecture** — Operates completely locally with PyTorch (`MobileNetV3-Small`), OpenCV, FastAPI, SQLAlchemy (PostgreSQL via `DATABASE_URL` or local SQLite fallback), and a 4-stage mobile-first vanilla JS frontend. Zero external generative AI or paid shopping search APIs.

---

## 1. Previous Problems & Removed Hardcoded Data

- Removed `SerpAPI` and `Brave Search API` (`backend/app/services/product_search_service.py`), eliminating external search API dependencies.
- Replaced static in-memory ingredient/routine rules with database-backed scoring (`IngredientKnowledge`) and curated Indian product ranking (`IndianProduct`).
- Replaced the single-page form with a gated 4-stage workflow where **Continue** stays disabled until backend image validation passes.

---

## 2. Updated Architecture & User Journey

1. **Stage 1 — Upload & Validation (`POST /api/v1/image/quality`):** Camera/file upload (JPEG/PNG/WEBP, ≤10 MB), preview, in-memory OpenCV validation. `Continue` unlocks only on `status == "acceptable"`.
2. **Stage 2 — Dynamic Questionnaire:** Self-reported skin type, oiliness, dryness, sensitivity, primary concerns, conditional current products, known allergies, INR budget, and fragrance-free preference.
3. **Stage 3 — Local PyTorch & DB Analysis:** Runs `POST /api/v1/image/analyze`, `POST /api/v1/questionnaire/skin-profile`, `POST /api/v1/recommendations/routine`, and `POST /api/v1/recommendations/products`.
4. **Stage 4 — Transparent Results:** Separately displays (A) PyTorch visual estimate, (B) Questionnaire profile, (C) Dynamic AM/PM routine & DB-sourced ingredient reasons, (D) Ranked Indian products with verified INR prices & `last_verified_date`, and (E) Source attribution & non-medical disclaimer.

---

## 3. Database Schema & Catalogue Management

- **PostgreSQL / SQLite (`backend/app/db/database.py`):** Uses `DATABASE_URL` (PostgreSQL via `psycopg`) when set, defaulting to `sqlite:///./skinwise.db` for zero-config local runs.
- **Tables (`backend/app/models/skincare.py`):** `ingredient_knowledge` and `indian_products`, seeded idempotently by `backend/app/db/seed.py`.
- **Admin Catalogue Endpoints:** `POST /api/v1/products`, `PATCH /api/v1/products/{id}`, `DELETE /api/v1/products/{id}` allow adding, updating, or deactivating products without modifying frontend code.

---

## 4. Verified End-to-End Checks (`TestClient`)

- `POST /api/v1/image/quality`: `400` on invalid bytes, `200 acceptable` on valid test image.
- `POST /api/v1/image/analyze`: `200` with `analysis_available: true`, `predicted_grade: 0` using `ml/artifacts/mobilenet_v3_small/best_model.pt`.
- Dynamic personalization & budget/allergy filtering verified across contrasting profiles (`oily` + `salicylic acid` allergy + `₹500` budget vs. `dry` + `sensitive` + `₹1000` budget).

---

## 5. Remaining Limitations

- Stored INR prices reflect `last_verified_date` and are not real-time checkout prices; records older than 90 days are flagged `is_stale: true`.
- ACNE04 remains **research-only / non-commercial** and skewed toward East Asian skin tones.
- Live mobile browser camera UI was inspected statically and not executed on a physical phone.
