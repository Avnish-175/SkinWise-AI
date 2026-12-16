# SkinWise AI — Your Personal Skin Insights Assistant

A mobile-first skincare companion built with **Python**, **FastAPI**, **PyTorch**, and **vanilla HTML/CSS/JavaScript**.

> SkinWise AI offers general skincare guidance. It is not a medical diagnostic system.

## Current status

- **Phase 1 — Complete:** project foundation and dataset feasibility research.
- **Phase 2 — Complete and hardened:** in-memory image-quality pipeline and questionnaire-based profile API.
- **Phase 3 — Implemented:** responsive frontend, API integration, PWA shell, and regression tests.
- **Phase 4 — Implemented:** custom PyTorch CNN training and evaluation pipeline.
- **Phase 5 — Implemented:** MobileNetV3-Small transfer learning and held-out benchmark tooling. Runtime training/benchmark results depend on a permitted dataset and have not been asserted here.
- **Phase 6 — Implemented:** FastAPI MobileNetV3-Small inference endpoint with optional local checkpoint, cached model loading, and frontend display. No trained checkpoint or validated prediction performance is bundled.
- **Phase 7 — Implemented:** questionnaire-based AM/PM routine guidance and cosmetic ingredient cautions. This is deterministic general guidance, not medical advice.
- **Phase 8 — Implemented:** India-first multi-source product discovery through optional SerpAPI Google Shopping or Brave Search API providers, with retailer search-link fallbacks. Search results do not guarantee current stock, final checkout prices, or ingredient compatibility.
- **Phase 9 — Implemented; static review completed:** integration and privacy review, safer inference failure handling, and frontend stale-result/error handling. End-to-end runtime verification remains outstanding.

## Project structure

```text
SkinWise-AI/
├── backend/app/
│   ├── api/
│   ├── schemas/
│   ├── services/
│   └── main.py
├── frontend/
│   ├── css/styles.css
│   ├── js/app.js
│   ├── js/config.js
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js
├── ml/models/
├── ml/datasets/
├── ml/training/
├── ml/evaluation/
├── ml/preprocessing/
├── tests/
├── docs/
└── requirements.txt
```

## Run locally

Install runtime dependencies from `requirements.txt`. Start the API with Uvicorn using `backend.app.main:app`. Serve the `frontend/` directory through a local HTTP static server. The default frontend API origin is `http://127.0.0.1:8000`; change `frontend/js/config.js` when needed.

For regression tests, install `requirements-dev.txt` and run pytest.

## API

- `GET /health`
- `POST /api/v1/image/quality` — JPEG, PNG, or WEBP photo quality check (10 MiB maximum).
- `POST /api/v1/image/analyze` — quality check plus optional experimental MobileNetV3-Small estimate when `SKINWISE_ACNE_MODEL_PATH` points to a compatible local checkpoint.
- `POST /api/v1/questionnaire/skin-profile` — broad questionnaire-derived skin type and sensitivity estimate.
- `POST /api/v1/recommendations/routine` — deterministic AM/PM routine and ingredient guidance based on questionnaire answers.
- `POST /api/v1/recommendations/products` — multi-source product discovery; configure `SERPAPI_API_KEY` or `BRAVE_SEARCH_API_KEY` for live search.

## Responsible use

Photos are not intentionally persisted by application code. Multipart frameworks may temporarily spool upload bodies to system temporary storage; see [Privacy & Responsible AI](docs/PRIVACY_AND_RESPONSIBLE_AI.md). CNN estimates are experimental, available only with a locally configured checkpoint, and are not medical diagnoses or validated clinical assessments.

## Documentation

- [Dataset research](docs/DATASET_RESEARCH.md)
- [ML scope](docs/ML_SCOPE.md)
- [Model plan](docs/MODEL_PLAN.md)
- [Privacy and responsible AI](docs/PRIVACY_AND_RESPONSIBLE_AI.md)
- [Phase 2 API and pipeline](docs/PHASE2_API_AND_PIPELINE.md)
- [Phase 3 frontend and tests](docs/PHASE3_FRONTEND_AND_TESTS.md)
- [Phase 5 MobileNet transfer learning](docs/PHASE5_MOBILENET_TRANSFER_LEARNING.md)
- [Phase 6 FastAPI inference integration](docs/PHASE6_FASTAPI_MODEL_INTEGRATION.md)
- [Phase 7 routine recommendation engine](docs/PHASE7_ROUTINE_RECOMMENDATION_ENGINE.md)
- [Phase 8 product discovery](docs/PHASE8_PRODUCT_DISCOVERY.md)
- [Phase 9 integration and readiness](docs/PHASE9_INTEGRATION_AND_READINESS.md)
