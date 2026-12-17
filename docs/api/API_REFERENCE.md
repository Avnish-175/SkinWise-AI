# API Reference

Base URL (local): `http://localhost:8000`

## System
- `GET /health` — Health check (`{"status": "ok", "service": "SkinWise AI"}`).

## Image Processing & ML Inference
- `POST /api/v1/image/quality` — Validates uploaded selfie for blur, brightness, and face presence using OpenCV.
- `POST /api/v1/image/analyze` — Runs `MobileNetV3-Small` inference (returns `analysis_available: false` if checkpoint is missing).

## Questionnaire & Recommendations
- `POST /api/v1/questionnaire/skin-profile` — Computes skin type, sensitivity level, and uncertainty notes from questionnaire answers.
- `POST /api/v1/recommendations/routine` — Generates morning/evening routine steps and ingredient guidance (`suggested_ingredients`, `cautious_ingredients`) from the database.
- `POST /api/v1/recommendations/products` — Returns budget- and allergy-filtered Indian skincare products grouped by category.

## Catalogue Management
- `POST /api/v1/products` — Create product entry.
- `PATCH /api/v1/products/{product_id}` — Update product entry.
- `DELETE /api/v1/products/{product_id}` — Delete product entry.

> **Security Note:** Catalogue CRUD endpoints (`POST/PATCH/DELETE /api/v1/products`) currently lack authentication and must be secured before public deployment.
