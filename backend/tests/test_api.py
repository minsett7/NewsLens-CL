from unittest.mock import Mock

import spacy
from fastapi.testclient import TestClient
from pytest import MonkeyPatch

from app.main import app


def test_ready_health_uses_the_installed_model_once(monkeypatch: MonkeyPatch) -> None:
    load = Mock(wraps=spacy.load)
    monkeypatch.setattr(spacy, "load", load)

    with TestClient(app) as client:
        for _ in range(2):
            response = client.get("/api/health")
            assert response.status_code == 200
            assert response.json() == {
                "status": "ready",
                "model": "en_core_web_sm",
                "model_version": "3.8.0",
            }

    load.assert_called_once_with("en_core_web_sm")


def test_missing_model_reports_setup_and_preserves_samples(
    monkeypatch: MonkeyPatch,
) -> None:
    load = Mock(side_effect=OSError("private model path"))
    monkeypatch.setattr(spacy, "load", load)

    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 503
        error = response.json()["error"]
        assert error["code"] == "MODEL_UNAVAILABLE"
        assert "requirements-model.txt" in error["message"]
        assert "private model path" not in response.text
        analysis = client.post("/api/analyze", json={"text": "The lab opened."})
        assert analysis.status_code == 503
        assert analysis.json() == response.json()
        assert client.get("/api/samples").status_code == 200
        assert client.get("/docs").status_code == 200

    load.assert_called_once_with("en_core_web_sm")


def test_samples_match_the_fictional_demo_collection(monkeypatch: MonkeyPatch) -> None:
    monkeypatch.setattr(spacy, "load", Mock(side_effect=OSError))

    with TestClient(app) as client:
        response = client.get("/api/samples")
        assert response.status_code == 200
        samples = response.json()["samples"]
        assert [sample["id"] for sample in samples] == [
            "technology",
            "education",
            "business",
            "sports",
            "health",
        ]
        assert all(sample["fictional"] is True for sample in samples)
        assert samples[0] == {
            "id": "technology",
            "title": "Research center opening",
            "category": "Technology",
            "text": "Microsoft researchers opened a new research center in Singapore on Monday.",
            "fictional": True,
        }


def test_swagger_assets_are_served_locally(monkeypatch: MonkeyPatch) -> None:
    monkeypatch.setattr(spacy, "load", Mock(side_effect=OSError))

    with TestClient(app) as client:
        docs = client.get("/docs")
        assert docs.status_code == 200
        assert '"validatorUrl": null' in docs.text
        for asset in ("swagger-ui-bundle.js", "swagger-ui.css", "favicon.png"):
            path = f"/static-offline-docs/{asset}"
            assert path in docs.text
            assert client.get(path).status_code == 200
        schema = client.get("/openapi.json").json()
        assert {"/api/health", "/api/samples", "/api/analyze"} <= set(schema["paths"])
        assert schema["paths"]["/api/articles"]["post"]["responses"].keys() >= {"201", "422", "503", "500"}
        assert "/api/articles/search" in schema["paths"]
        assert "/api/articles/{article_id}" in schema["paths"]
        analysis = schema["paths"]["/api/analyze"]["post"]
        assert set(analysis["responses"]) == {"200", "422", "503", "500"}
