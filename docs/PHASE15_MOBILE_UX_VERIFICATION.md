# Phase 15: Mobile UX, Camera & Real-World Verification

> **Static UX & Privacy Audit** — Automated backend/API checks were completed in Phase 14; live physical mobile-device camera and browser rendering were **not** executed in this environment.

---

## 1. Mobile Camera & Upload Workflow

- **Camera & File Input (`frontend/index.html`):** `#photo-input` uses `accept="image/jpeg,image/png,image/webp"` and `capture="user"` for mobile front-camera capture, with client-side type and 10 MB size validation in `frontend/js/app.js`.
- **Preview & Retake:** `URL.createObjectURL(file)` renders an in-memory preview (`#photo-preview`) with a `#remove-photo` button that revokes the object URL and clears stale state.

---

## 2. Result Presentation & Privacy

- **Separation:** `#quality-result` and `#analysis-result` (image-derived) are kept visually and structurally separate from `#profile-result`, `#routine-result`, and `#products-result` (questionnaire-derived).
- **Non-Diagnostic Copy:** Acne grades `0–3` are labeled in plain, non-diagnostic language (`Group 0 (minimal visible spots)` through `Group 3 (more pronounced visible spots)`) with explicit experimental disclaimers.
- **Privacy:** No photos are persisted in `localStorage`, `sessionStorage`, `sw.js` cache, or backend disk storage.

---

## 3. Manual Mobile Device Checklist (Not Yet Executed)

1. Open the hosted frontend on iOS Safari and Android Chrome.
2. Test camera permission grant, permission denial, and gallery file selection.
3. Verify no horizontal overflow at `360px`–`430px` viewport widths.
