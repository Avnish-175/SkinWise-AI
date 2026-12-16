# Phase 3 — Mobile Frontend, API Integration & Regression Tests

## Delivered scope
- Responsive, mobile-first vanilla HTML/CSS/JavaScript interface.
- Optional selfie selection/camera capture and preview.
- Image-quality API integration with clear retake feedback.
- Questionnaire form integrated with the skin-profile endpoint.
- Result view showing estimated skin type, independent sensitivity indicators, and uncertainty notes.
- Minimal PWA manifest and service worker. Only static same-origin shell assets are cached; API calls and uploaded photos are never cached.
- Regression tests for preprocessing, questionnaire rules, and core API behavior.

## Local development
- Configure `window.SKINWISE_API_BASE` in `frontend/js/config.js` if the API is not at `http://127.0.0.1:8000`.
- The development CORS allowlist defaults to common local frontend origins. Set `SKINWISE_CORS_ORIGINS` to a comma-separated allowlist for another environment.
- Install test dependencies from `requirements-dev.txt` and run the test suite with pytest when ready.
- Serve the frontend over HTTP (for example, a local static development server); camera capture and service-worker behavior are not available from every `file://` context.

## Important limitations
- The photo check is heuristic quality control, not skin analysis.
- Haar Cascade face detection can miss faces under pose, occlusion, low contrast, or varied capture conditions.
- Questionnaire skin-type labels are broad estimates, not a clinical assessment.
- Product recommendations, CNN inference, and long-term profiles are not part of this phase.
