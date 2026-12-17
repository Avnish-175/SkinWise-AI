# Limitations & Future Work

## Current Limitations
- **Dataset Licensing & Bias:** ACNE04 is academic/non-commercial only and skewed toward East Asian skin tones; not validated across Indian skin tones.
- **Admin Endpoint Auth:** `POST/PATCH/DELETE /api/v1/products` currently lack authentication.
- **Model Scope:** Experimental 4-grade acne severity estimation only; does not diagnose dermatological conditions or measure hydration.

## Realistic Future Improvements
- Add authentication/RBAC for catalogue management endpoints (`POST/PATCH/DELETE /api/v1/products`).
- Evaluate and fine-tune on a commercially licensed, skin-tone-diverse dermatology dataset.
- Add automated end-to-end browser tests (Playwright/Cypress) for the 4-step React workflow.
- Expand the Indian skincare product catalogue with automated price/availability freshness checks.
