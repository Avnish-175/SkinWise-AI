# SkinWise AI — Your Personal Skin Insights Assistant

A mobile-first skincare companion built with **Python**, **FastAPI**, **PyTorch**, and **vanilla HTML/CSS/JavaScript**.

> SkinWise AI offers general skincare guidance. It is not a medical diagnostic system.

## Current status

- **Phase 1 — Complete:** project foundation and dataset feasibility research.
- **Phase 2 — Complete and hardened:** in-memory image-quality pipeline and questionnaire-based profile API.
- **Phase 3 — Implemented:** responsive frontend, API integration, PWA shell, and regression tests.
- **Phase 4 — Implemented:** custom PyTorch CNN training and evaluation pipeline.
- **Phase 5 — Implemented:** MobileNetV3-Small transfer learning and held-out benchmark tooling. Runtime training/benchmark results depend on a permitted dataset and have not been asserted here.
- **Next:** integrate the selected image model into the existing FastAPI image-analysis flow after dataset licensing and model evaluation are confirmed.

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
- `POST /api/v1/questionnaire/skin-profile` — broad questionnaire-derived skin type and sensitivity estimate.

## Responsible use

Photos are not intentionally persisted by application code. Multipart frameworks may temporarily spool upload bodies to system temporary storage; see [Privacy & Responsible AI](docs/PRIVACY_AND_RESPONSIBLE_AI.md). No CNN predictions or medical diagnoses are currently provided.

## Documentation

- [Dataset research](docs/DATASET_RESEARCH.md)
- [ML scope](docs/ML_SCOPE.md)
- [Model plan](docs/MODEL_PLAN.md)
- [Privacy and responsible AI](docs/PRIVACY_AND_RESPONSIBLE_AI.md)
- [Phase 2 API and pipeline](docs/PHASE2_API_AND_PIPELINE.md)
- [Phase 3 frontend and tests](docs/PHASE3_FRONTEND_AND_TESTS.md)
