# Phase 19: Conversational Skin Onboarding & Animated Questionnaire Redesign

> **Conversational UX Upgrade** — Replaced the multi-field questionnaire form with a guided, one-question-at-a-time onboarding flow (`Welcome` → `Questions 1–8` → `Confirmation` → `Analysis` → `Results`), preserving all existing FastAPI contracts and PyTorch inference.

---

## 1. Conversational Flow (`frontend/src/pages/QuestionnaireStep.jsx`)

- **Welcome Screen (0):** Warm introduction ("Let's understand your skin a little better.") with **Let's Begin**.
- **Questions 1–8:**
  1. **Skin Type:** Oily / Dry / Combination / Normal / Not sure (`self_reported_skin_type`, `null` when Not sure).
  2. **Main Concerns (multi-select):** Acne & pimples, Excess oil, Dryness, Redness & irritation, Uneven skin tone, General skincare (`primary_concerns`).
  3. **Skin Sensitivity:** Yes, easily / Sometimes / Rarely / Not sure (`irritation_or_sensitivity`).
  4. **Skin Behaviour:** Shiny all over / Oily T-zone / Tight, dry, or flaky / Comfortable & balanced (`oiliness`, `dryness_or_tightness`, `oily_areas`).
  5. **Current Routine:** No routine / Basic / Detailed, with conditional optional input for `current_products`.
  6. **Ingredient Sensitivities:** Optional comma-separated triggers (`product_sensitivities`), skippable.
  7. **Budget (INR):** Under ₹500 / ₹500–₹1,000 / ₹1,000–₹2,000 / No fixed budget (`budget_inr`).
  8. **Fragrance Preference:** Yes / No / No preference (`fragrance_free_preferred`).
- **Confirmation Screen (9):** "Perfect! We have everything we need." + **Analyze My Skin**.

---

## 2. Reusable Components & Animations

- `frontend/src/components/OptionCard.jsx`: Animated, keyboard-accessible option card with staggered entrance and clear `aria-pressed` selected state.
- `frontend/src/components/QuestionScreen.jsx`: Question wrapper with `Question X of 8` animated progress bar, Back/Next navigation, and `fadeSlideUp` transitions.
- `frontend/src/styles/animations.css`: Lightweight CSS `@keyframes` respecting `@media (prefers-reduced-motion: reduce)`.
- `frontend/src/pages/AnalysisStep.jsx`: Rotating status messages ("Understanding your skin profile...", "Personalizing your skincare routine...", "Finding suitable products...") while executing the real API pipeline.
