from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_questionnaire_endpoint():
    response = client.post(
        "/api/v1/questionnaire/skin-profile",
        json={
            "oiliness": "high",
            "dryness_or_tightness": "low",
            "irritation_or_sensitivity": "low",
            "oily_areas": "all_over",
            "product_sensitivities": [],
        },
    )
    assert response.status_code == 200
    assert response.json()["estimated_skin_type"] == "oily"


def test_image_endpoint_rejects_unsupported_content_type():
    response = client.post(
        "/api/v1/image/quality",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert response.status_code == 415
