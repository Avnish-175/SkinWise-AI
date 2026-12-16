# SkinWise AI – Your Personal Skin Insights Assistant

A mobile-first AI skincare companion built with **React + Vite (JSX)**, **FastAPI**, **PyTorch (`MobileNetV3-Small`)**, **OpenCV**, and **SQLAlchemy (PostgreSQL / SQLite)**—operating locally without external generative AI or paid shopping search APIs.

> **Disclaimer:** SkinWise AI is a skincare guidance and product-discovery application, **not** a medical diagnostic system.

---

## Architecture

- **Frontend (`frontend/`):** React 18 + Vite (JSX) 4-step mobile-first workflow (Upload & Validate → Questionnaire → Local Analysis → Results Dashboard) + PWA shell.
- **Backend (`backend/app/`):** FastAPI REST API with in-memory OpenCV image validation, cached PyTorch inference (`SKINWISE_ACNE_MODEL_PATH`), dynamic DB-backed routine scoring, and Indian skincare product ranking.
- **Database (`backend/app/db/`, `backend/app/models/`):** PostgreSQL via `DATABASE_URL` (or local `sqlite:///./skinwise.db` fallback) storing `ingredient_knowledge` and `indian_products`.
- **ML (`ml/`):** `CustomAcneCNN` and `MobileNetV3-Small` training/evaluation pipelines (ACNE04 is **research-only / non-commercial**).

---

## Local Setup

### 1. Backend
```powershell
$env:SKINWISE_ACNE_MODEL_PATH = "ml\artifacts\mobilenet_v3_small\best_model.pt"
# Optional PostgreSQL: $env:DATABASE_URL = "postgresql+psycopg://user:pass@localhost:5432/skinwise"
uvicorn backend.app.main:app --reload
```

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev
```

---

## Known Deployment Limitations

- **ACNE04 License:** Academic / non-commercial research only; skewed toward East Asian skin tones.
- **Catalogue Admin Endpoints:** `POST/PATCH/DELETE /api/v1/products` currently lack authentication and must be secured before public deployment.
- **Documentation:** See [docs/PHASE18_REACT_MIGRATION.md](docs/PHASE18_REACT_MIGRATION.md) and [docs/PHASE17_DYNAMIC_PERSONALIZATION.md](docs/PHASE17_DYNAMIC_PERSONALIZATION.md).
