# Phase 7: Personalized Skincare Routine & Ingredient Guidance

> **Cosmetic Guidance Only** — Transparent, rule-based AM/PM skincare routine and ingredient guidance. Not medical diagnosis, prescription, or treatment.

---

## 1. Recommendation Rules (`backend/app/services/routine_service.py`)

- **Simple 3-Step Foundation:**
  1. Gentle, fragrance-free cleanser (AM & PM)
  2. Moisturizer tailored to skin type (`oily` → lightweight gel, `dry` → rich ceramide/glycerin cream, `combination` → balanced lotion, `normal` → everyday lotion)
  3. Broad-spectrum sunscreen SPF 30+ (AM)
- **Sensitivity Handling:** Sensitive skin (`is_sensitive=True` or `sensitivity_level != low`) keeps the routine minimal and places stronger actives (`Salicylic Acid`, `Benzoyl Peroxide`, `Retinoids`) in `cautious_ingredients`.
- **Single-Active Principle:** Never stacks multiple strong actives by default.
- **User-Reported Sensitivities:** Any ingredient matching `product_sensitivities` is excluded from `suggested_ingredients` and moved to `cautious_ingredients`.
- **Secondary Visual Cue:** Optional `acne_grade` (`0–3`) is used only as a cautious secondary cue, never as a medical diagnosis.

---

## 2. Ingredient Knowledge (`backend/app/services/ingredient_knowledge.py`)

Covers 8 common cosmetic ingredients (`Niacinamide`, `Hyaluronic Acid`, `Ceramides`, `Glycerin`, `Salicylic Acid`, `Azelaic Acid`, `Retinoids`, `Benzoyl Peroxide`) with purpose, concerns, suitability, irritation notes, and patch-test flags. Retinoids include a conservative pregnancy-related caution without collecting pregnancy data.

---

## 3. API Endpoint

### `POST /api/v1/recommendations/routine`
- **Request:** `skin_type`, `is_sensitive`, `sensitivity_level`, `product_sensitivities`, and optional `acne_grade` (`0–3`).
- **Response:** `morning_routine`, `evening_routine`, `suggested_ingredients`, `cautious_ingredients`, `explanations`, and `disclaimer`.

---

## 4. Frontend & Safety

- After questionnaire submission, `frontend/js/app.js` fetches `/api/v1/recommendations/routine` and renders the AM/PM routines, ingredient explanations, and caution notes in `#routine-result`, kept separate from `#analysis-result`.
- Encourages patch testing and consulting a dermatologist for persistent, painful, severe, or worsening skin concerns.
