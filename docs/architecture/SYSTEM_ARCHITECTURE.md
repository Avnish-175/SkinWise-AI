# System Architecture

SkinWise AI is a local-first skincare companion combining a **React 18 + Vite** frontend, a **FastAPI** REST backend, **PyTorch** (`MobileNetV3-Small`) image inference, **OpenCV** image-quality validation, and a **SQLAlchemy** database (SQLite default, PostgreSQL supported).

## High-Level Architecture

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
    DB -->|ingredient_knowledge| API
    DB -->|indian_products| API
```

## Component Responsibilities

- **Frontend (`frontend/src/`):**
  - 4-step workflow: Photo Upload & Validation → Conversational Questionnaire → Local Analysis → Results Dashboard.
  - Responsive Results Dashboard with sticky section navigation, routine timeline, 3-tier ingredient guide, and filterable Indian product grid.
- **Backend (`backend/app/`):**
  - `api/routes.py`: REST endpoints for health, image quality, image analysis, skin profile, routine, products, and catalogue CRUD.
  - `services/`: In-memory image validation, cached PyTorch model inference, questionnaire-based skin-type/sensitivity scoring, and DB-backed routine/product ranking.
  - `models/skincare.py`: SQLAlchemy models for `ingredient_knowledge` and `indian_products`.
- **Machine Learning (`ml/`):**
  - `models/`: `CustomAcneCNN` and `MobileNetV3-Small` architectures.
  - `preprocessing/`: OpenCV blur, brightness, and face-presence checks.
  - `training/` & `evaluation/`: Reproducible training and held-out test evaluation scripts.
