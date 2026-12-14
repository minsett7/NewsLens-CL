from pathlib import Path
from unittest.mock import Mock
from uuid import uuid4

from fastapi.testclient import TestClient
from pytest import MonkeyPatch

from app import main


def test_upload_search_and_open_saved_analysis(tmp_path: Path, monkeypatch: MonkeyPatch) -> None:
    monkeypatch.setattr(main, "LIBRARY_PATH", tmp_path / "articles")
    analyze = Mock(wraps=main.analyze_document)
    monkeypatch.setattr(main, "analyze_document", analyze)
    news = {
        "title": "Microsoft research news",
        "kind": "news",
        "text": "Microsoft opened a new research center in Singapore on Monday. 🙂",
    }
    blog = {
        "title": "Visiting the London research center",
        "kind": "blog",
        "text": "Apple researchers opened a research center in London.",
    }
    with TestClient(main.app) as client:
        assert client.get("/api/articles").json() == []
        response = client.post("/api/articles", json=news)
        assert response.status_code == 201
        article_id = response.json()["id"]
        assert client.post("/api/articles", json=news).json()["id"] == article_id
        assert client.post("/api/articles", json=blog).status_code == 201
        assert analyze.call_count == 2

    with TestClient(main.app) as client:
        articles = client.get("/api/articles").json()
        assert [article["kind"] for article in articles] == ["blog", "news"]
        analysis = client.get(f"/api/articles/{article_id}").json()["analysis"]
        assert analysis["text"] == news["text"]
        assert analysis["tokens"]
        assert analysis["stopwords"]["filtered_text"]
        assert analysis["tokens"][1]["lemma"] == "open"
        assert analysis["tokens"][1]["pos"] == "VERB"
        assert analysis["chunks"]
        assert analysis["entities"]
        assert analyze.call_count == 2

        response = client.post("/api/articles/search", json={
            "query": "Microsoft opened a new research center in Singapore",
        })
        assert response.status_code == 200
        first, second = response.json()
        assert first["id"] == article_id
        assert second["kind"] == "blog"
        assert "open" in first["matched_terms"]
        assert "in singapore" in first["matched_phrases"]
        assert "singapore" in first["matched_entities"]
        assert analyze.call_count == 3

        assert client.post("/api/articles/search", json={"query": "volcanoes"}).json() == []
        assert client.post("/api/articles/search", json={"query": "opened"}).json()


def test_invalid_upload_search_and_id(tmp_path: Path, monkeypatch: MonkeyPatch) -> None:
    monkeypatch.setattr(main, "LIBRARY_PATH", tmp_path)
    with TestClient(main.app) as client:
        for payload in (
            {"title": " ", "kind": "news", "text": "An article"},
            {"title": "Title", "kind": "blog", "text": " "},
        ):
            assert client.post("/api/articles", json=payload).status_code == 422
        for query in (" ", "a" * 301):
            response = client.post("/api/articles/search", json={"query": query})
            assert response.status_code == 422
            assert response.json()["error"]["code"] == "VALIDATION_ERROR"
        assert client.get("/api/articles/invalid").status_code == 422
        assert client.get(f"/api/articles/{uuid4()}").status_code == 404
        assert client.get("/api/articles").json() == []
