# SkinWise AI – Your Personal Skin Insights Assistant

A mobile-first AI skincare companion built with **Python**, **PyTorch**, **FastAPI**, **HTML**, **CSS**, and **vanilla JavaScript**.

> **Disclaimer:** SkinWise AI is a skincare guidance and product-discovery application, **not** a medical diagnostic system.

---

## Project Structure

```text
SkinWise-AI/
├── backend/
│   └── app/
│       ├── api/
│       ├── services/
│       ├── models/
│       ├── schemas/
│       └── main.py
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
├── ml/
│   ├── datasets/
│   ├── preprocessing/
│   ├── models/
│   ├── training/
│   ├── evaluation/
│   └── artifacts/
├── docs/
│   ├── DATASET_RESEARCH.md
│   ├── ML_SCOPE.md
│   ├── MODEL_PLAN.md
│   └── PRIVACY_AND_RESPONSIBLE_AI.md
└── README.md
```

---

## Phase 1 Status: Foundation & Dataset Research

Phase 1 establishes the project skeleton and completes the dataset feasibility audit before any data download or model training:

- [Dataset Research & Feasibility Audit](docs/DATASET_RESEARCH.md)
- [Initial ML Scope & Feasibility](docs/ML_SCOPE.md)
- [Model Strategy & Training Plan](docs/MODEL_PLAN.md)
- [Privacy & Responsible AI Policy](docs/PRIVACY_AND_RESPONSIBLE_AI.md)
- [Phase 2: Image Quality Pipeline & FastAPI Foundation](docs/PHASE2_API_AND_PIPELINE.md)

---

## Planned Tech Stack

- **Backend:** Python, FastAPI
- **ML:** PyTorch, torchvision (`MobileNetV3-Small` + custom CNN baseline)
- **Frontend:** Plain HTML, CSS, vanilla JavaScript (mobile-first)
