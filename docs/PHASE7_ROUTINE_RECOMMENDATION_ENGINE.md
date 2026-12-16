# Phase 7: Personalized Skincare Routine & Ingredient Guidance

> **Cosmetic Guidance Only** — Transparent, rule-based AM/PM skincare routine and ingredient guidance. Not medical diagnosis, prescription, or treatment.

---

## 1. Recommendation Rules (`backend/app/services/routine_service.py`)

- **Simple 3-Step Foundation:**
  1. Gentle, fragrance-free cleanser (AM & PM)
  2. Moisturizer tailored to skin type (`oily` → lightweight gel, `dry` → rich ceramide/glycerin cream, `combination` → balanced lotion, `normal` → everyday lotion)
  3. Broad-spectrum sunscreen SPF 30+ (AM)
- **Sensitivity Handling:** Sensitive skin (`is_sensitive=True` or `sensitivity_level != low`) keeps the routine minimal and places stronger actives (`Salicylic Acid`, `Azelaic Acid`, `Benzoyl Peroxide`, `Retinoids`) in `cautious_ingredients`.
- **Single-Active Principle:** Non-sensitive routines offer at most one optional salicylic-acid step, starting 1–2 evenings per week. Sensitive routines do not add an active step; stronger actives remain in the caution list.
- **Frontend Reliability:** A failed routine request is surfaced instead of silently leaving the routine hidden. The page clears the previous routine while a new profile is being generated and resets an old photo estimate when a different image is selected.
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
- The questionnaire asks users to enter known ingredient triggers rather than product brand names. The existing API field remains named `product_sensitivities` for compatibility.
- Encourages patch testing and consulting a dermatologist for persistent, painful, severe, or worsening skin concerns.
