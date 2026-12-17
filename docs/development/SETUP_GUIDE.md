# Setup Guide (Windows)

## Prerequisites
- Python 3.10+
- Node.js 18+

## 1. Environment Variables
Copy `.env.example` to `.env` if you want to customize paths or database settings:
- `SKINWISE_ACNE_MODEL_PATH` (optional; defaults to `ml/artifacts/mobilenet_v3_small/best_model.pt`)
- `DATABASE_URL` (optional; defaults to `sqlite:///./skinwise.db`)

## 2. Backend
From the repository root in PowerShell:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.app.main:app --reload
```

## 3. Frontend
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
