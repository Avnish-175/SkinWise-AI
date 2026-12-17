# SkinWise AI

A local-first, full-stack AI skincare companion built with **React 18 + Vite**, **FastAPI**, **PyTorch (`MobileNetV3-Small`)**, **OpenCV**, and **SQLAlchemy (SQLite / PostgreSQL)**—operating without external generative AI or paid shopping APIs.

> **Medical & Responsible AI Disclaimer:** SkinWise AI is an educational skincare guidance and product-discovery tool, **not** a medical diagnostic system. It does not diagnose dermatological conditions or measure skin hydration.

---

## Overview & Problem Statement

Many skincare apps rely on opaque cloud APIs or generic product lists. SkinWise AI combines:
1. **Local image-quality validation** (blur, brightness, face presence via OpenCV).
2. **Experimental visual acne-severity estimation** (4 grades via `MobileNetV3-Small` in PyTorch).
3. **Questionnaire-derived skin profiling** (skin type, sensitivity, concerns, budget, and allergies).
4. **Curated Indian skincare product matching** backed by a local SQLAlchemy database.

## Key Features Implemented

- **4-Step React Workflow:** Photo Upload & Validation → Conversational Questionnaire → Local Analysis → Results Dashboard.
- **Refined Results Dashboard:** Sticky section navigation, overview stat cards, circular grade-probability ring, morning/evening routine timeline, 3-tier ingredient guide (`Recommended`, `Use With Caution`, `Avoid`), and a responsive, category-filterable Indian product grid.
- **Graceful Degradation:** If the PyTorch checkpoint is absent, the backend still starts and serves questionnaire, routine, and product recommendations.
- **Privacy-First Image Handling:** Images are processed in memory and never persisted to a gallery or database.

## Technology Stack

- **Frontend:** React 18, Vite 5, custom CSS (responsive grid, reduced-motion support)
- **Backend:** FastAPI, Pydantic, Uvicorn
- **Machine Learning / Deep Learning:** PyTorch (`CustomAcneCNN` baseline, `MobileNetV3-Small` transfer learning)
- **Image Processing:** OpenCV (`cv2`)
- **Database:** SQLAlchemy (SQLite `skinwise.db` default; PostgreSQL via `DATABASE_URL`)

## System Architecture

```mermaid
flowchart LR
    U[User Browser / Mobile] --> FE[React 18 + Vite Frontend]
    FE -->|POST /api/v1/image/quality| API[FastAPI Backend]
    FE -->|POST /api/v1/image/analyze| API
    FE -->|POST /api/v1/questionnaire/skin-profile| API
    FE -->|POST /api/v1/recommendations/routine| API
    FE -->|POST /api/v1/recommendations/products| API

    API --> CV[OpenCV Image Quality Gate]
    API --> ML[PyTorch MobileNetV3-Small]
    API --> DB[(SQLite / PostgreSQL)]
```

See [docs/architecture/SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md) for details.

## ML Architecture & Evaluation Results

- **Architectures:** `CustomAcneCNN` (baseline) and `MobileNetV3-Small` (`1,521,956` parameters, `5.934 MB` checkpoint) trained on deduplicated **ACNE04** (`1,411` images; `987` train / `212` val / `212` test).
- **Held-Out Test Results (`MobileNetV3-Small`, 212 images):**
  - **Accuracy:** `74.53%` (`0.7453`)
  - **Macro F1:** `0.7351` (Macro Precision: `0.7392`, Macro Recall: `0.7342`)
  - **Avg Inference Latency (CUDA, warmed-up):** `8.511 ms/image` *(hardware-dependent)*

See [docs/machine-learning/TRAINING_AND_EVALUATION.md](docs/machine-learning/TRAINING_AND_EVALUATION.md) and [docs/machine-learning/DATASET_AND_LICENSES.md](docs/machine-learning/DATASET_AND_LICENSES.md).

## API & Database Overview

- **Key Endpoints:** `GET /health`, `POST /api/v1/image/quality`, `POST /api/v1/image/analyze`, `POST /api/v1/questionnaire/skin-profile`, `POST /api/v1/recommendations/routine`, `POST /api/v1/recommendations/products`, and `/api/v1/products` CRUD. See [docs/api/API_REFERENCE.md](docs/api/API_REFERENCE.md).
- **Database:** `ingredient_knowledge` and `indian_products` tables managed via SQLAlchemy.

## Project Directory Structure

```text
SkinWise AI/
├── backend/app/          # FastAPI routes, schemas, services, SQLAlchemy models
├── frontend/src/         # React 18 + Vite 4-step UI & Results Dashboard
├── ml/                   # PyTorch models, OpenCV preprocessing, training & evaluation
├── tests/                # Pytest unit & FastAPI TestClient integration tests
├── docs/                 # Consolidated architecture, ML, API, and setup docs
├── .env.example          # Sanitized environment variable template
└── requirements.txt      # Python dependencies
```

## Setup & Running (Windows PowerShell)

1. **Environment:** Copy `.env.example` to `.env` if customizing `SKINWISE_ACNE_MODEL_PATH` or `DATABASE_URL`.
2. **Backend:**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn backend.app.main:app --reload
   ```
3. **Frontend (second terminal):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
4. **Tests:** Run `pytest` from the repository root. See [docs/development/SETUP_GUIDE.md](docs/development/SETUP_GUIDE.md) and [docs/development/TESTING_GUIDE.md](docs/development/TESTING_GUIDE.md).

## Dataset Licensing, Limitations & Future Work

- **ACNE04 License:** Academic / non-commercial research only; skewed toward East Asian skin tones and not validated across Indian skin tones.
- **Security Note:** Catalogue CRUD endpoints (`POST/PATCH/DELETE /api/v1/products`) currently lack authentication and must be secured before public deployment.
- See [docs/project/RESPONSIBLE_AI_AND_PRIVACY.md](docs/project/RESPONSIBLE_AI_AND_PRIVACY.md) and [docs/project/LIMITATIONS_AND_FUTURE_WORK.md](docs/project/LIMITATIONS_AND_FUTURE_WORK.md).
