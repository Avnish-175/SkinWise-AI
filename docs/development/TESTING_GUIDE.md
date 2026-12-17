# Testing Guide

## Automated Backend Tests
The `tests/` directory contains unit and integration tests using `pytest` and FastAPI `TestClient`:
- `tests/test_api.py`
- `tests/test_image_quality.py`
- `tests/test_questionnaire_service.py`

Run tests from the repository root:
```powershell
pytest
```

## Frontend Build Verification
```powershell
cd frontend
npm run build
```
