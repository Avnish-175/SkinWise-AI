# SkinWise AI – Your Personal Skin Insights Assistant

A mobile-first AI skincare companion built with **React + Vite (JSX)**, **FastAPI**, **PyTorch (`MobileNetV3-Small`)**, **OpenCV**, and **SQLAlchemy (PostgreSQL / SQLite)**—operating locally without external generative AI or paid shopping search APIs.

> **Disclaimer:** SkinWise AI is a skincare guidance and product-discovery application, **not** a medical diagnostic system.

---

## Architecture

- **Frontend (`frontend/`):** React 18 + Vite (JSX) 4-step mobile-first workflow (Upload & Validate → Questionnaire → Local Analysis → Results Dashboard) + PWA shell.
- **Backend (`backend/app/`):** FastAPI REST API with in-memory OpenCV image validation, cached PyTorch inference (`MobileNetV3-Small`), dynamic DB-backed routine scoring, and Indian skincare product ranking.
- **Database (`backend/app/db/`, `backend/app/models/`):** PostgreSQL via `DATABASE_URL` (or local `sqlite:///./skinwise.db` fallback) storing `ingredient_knowledge` and `indian_products`.
- **ML (`ml/`):** `CustomAcneCNN` and `MobileNetV3-Small` training/evaluation pipelines (ACNE04 is **research-only / non-commercial**).

---

## Local Setup

### 1. Backend

The backend automatically looks for the trained checkpoint at:

`ml/artifacts/mobilenet_v3_small/best_model.pt`

Run these commands from the repository root in PowerShell:

```powershell
uvicorn backend.app.main:app --reload
```

The `SKINWISE_ACNE_MODEL_PATH` environment variable is optional. Set it only if your checkpoint is stored somewhere else:

```powershell
$env:SKINWISE_ACNE_MODEL_PATH = "D:\path\to\best_model.pt"
```

Optional PostgreSQL configuration:

```powershell
$env:DATABASE_URL = "postgresql+psycopg://user:pass@localhost:5432/skinwise"
```

If the checkpoint is absent, the API still starts and the questionnaire/routine/product features remain usable; only CNN image inference is reported as unavailable. The model file is a local training artifact and is intentionally not committed to Git.

### 2. Frontend

Open a second terminal:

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
