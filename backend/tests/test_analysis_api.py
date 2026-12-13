from collections import Counter
from collections.abc import Iterator
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from spacy.language import Language
from spacy.tokens import Doc

from app import main
from app.schemas import AnalyzeRequest, AnalyzeResponse


@pytest.fixture(scope="module")
def client() -> Iterator[TestClient]:
    with TestClient(main.app) as test_client:
        yield test_client


def analyze(client: TestClient, text: str, **options: object) -> AnalyzeResponse:
    response = client.post("/api/analyze", json={"text": text, "options": options})
    assert response.status_code == 200
    return AnalyzeResponse.model_validate(response.json())


def test_runs_the_cached_model_once_on_the_exact_text(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    original_call = Language.__call__
    calls: list[tuple[Language, str]] = []

    def record_call(model: Language, text: str) -> Doc:
        calls.append((model, text))
        return original_call(model, text)

    monkeypatch.setattr(Language, "__call__", record_call)
    article = " \nMicrosoft researchers opened a new research center in Singapore on Monday.  "
    response = client.post("/api/analyze", json={"text": article})
    assert response.status_code == 200
    result = AnalyzeResponse.model_validate(response.json())
    model = client.app.state.nlp
    assert calls == [(model, article)]
    assert result.text == article
    assert result.options.model_dump() == {
        "exclude_nonwords": True,
        "add_stopwords": [],
        "keep_stopwords": [],
    }
    assert result.metadata.model == "en_core_web_sm"
    assert result.metadata.model_version == model.meta["version"]
    assert result.metadata.pipeline == model.pipe_names
    assert result.metadata.offset_unit == "unicode_code_point"


def test_span_alignment_partitions_and_counts(client: TestClient) -> None:
    text = "\n🙂 Apple opened an office in London.\n\n Apple hired 50 employees on Monday. "
    result = analyze(client, text)
    tokens = result.tokens
    stats = result.stats
    assert result.text == text
    assert [token.id for token in tokens] == list(range(len(tokens)))
    assert [token.start for token in tokens if token.text == "Apple"] == [
        text.index("Apple"),
        text.rindex("Apple"),
    ]
    assert all(not token.text.isspace() for token in tokens)
    for span in [*tokens, *result.sentences, *result.chunks, *result.entities]:
        assert text[span.start : span.end] == span.text
    assert [sentence.id for sentence in result.sentences] == list(
        range(len(result.sentences))
    )
    assert [
        token_id for sentence in result.sentences for token_id in sentence.token_ids
    ] == list(range(len(tokens)))
    for sentence in result.sentences:
        assert sentence.token_ids
        for token_id in sentence.token_ids:
            token = tokens[token_id]
            assert token.sentence_id == sentence.id
            assert sentence.start <= token.start < token.end <= sentence.end

    for spans in [result.chunks, result.entities]:
        assert [span.id for span in spans] == list(range(len(spans)))
        assert all(left.end <= right.start for left, right in zip(spans, spans[1:]))
        for span in spans:
            assert span.token_ids == [
                token.id
                for token in tokens
                if span.start <= token.start < token.end <= span.end
            ]
    for chunk in result.chunks:
        assert len({tokens[token_id].sentence_id for token_id in chunk.token_ids}) == 1
        assert [tokens[token_id].chunk_iob for token_id in chunk.token_ids] == [
            f"B-{chunk.label}",
            *[f"I-{chunk.label}"] * (len(chunk.token_ids) - 1),
        ]
    chunk_ids = {
        token_id: chunk.id for chunk in result.chunks for token_id in chunk.token_ids
    }
    entity_ids = {
        token_id: entity.id
        for entity in result.entities
        for token_id in entity.token_ids
    }
    for token in tokens:
        assert token.chunk_id == chunk_ids.get(token.id)
        assert token.entity_id == entity_ids.get(token.id)
        if token.chunk_id is None:
            assert token.chunk_iob == "O"

    model_entities = client.app.state.nlp(text).ents
    assert [(e.text, e.label, e.start, e.end) for e in result.entities] == [
        (e.text, e.label_, e.start_char, e.end_char) for e in model_entities
    ]
    assert (
        stats.total_tokens
        == len(tokens)
        == (stats.word_tokens + stats.punctuation_tokens + stats.other_tokens)
    )
    stopwords = result.stopwords
    partition = (
        stopwords.retained_token_ids
        + stopwords.removed_stopword_token_ids
        + stopwords.excluded_nonword_token_ids
    )
    assert sorted(partition) == list(range(len(tokens)))
    assert stopwords.filtered_text == " ".join(
        tokens[i].text for i in stopwords.retained_token_ids
    )
    assert stats.stopword_count == len(stopwords.removed_stopword_token_ids)
    assert stats.retained_token_count == len(stopwords.retained_token_ids)
    assert stats.excluded_nonword_count == len(stopwords.excluded_nonword_token_ids)
    assert stopwords.removed_percentage == pytest.approx(
        stats.stopword_count / stats.word_tokens * 100
    )
    assert stats.sentence_count == len(result.sentences)
    assert stats.chunk_count == len(result.chunks)
    assert stats.entity_count == len(result.entities)
    assert stats.unique_entity_count == len(
        {(e.label, e.text.casefold()) for e in result.entities}
    )
    assert result.pos_distribution == Counter(token.pos for token in tokens)
    assert result.chunk_distribution == Counter(chunk.label for chunk in result.chunks)
    assert result.entity_distribution == Counter(
        entity.label for entity in result.entities
    )


def test_repeated_entity_mentions_have_distinct_spans(client: TestClient) -> None:
    text = "Apple opened an office in London. Apple hired 50 employees on Monday."
    result = analyze(client, text)
    mentions = [entity for entity in result.entities if entity.text == "Apple"]
    assert [entity.start for entity in mentions] == [
        text.index("Apple"),
        text.rindex("Apple"),
    ]
    assert mentions[0].id != mentions[1].id
    assert result.stats.entity_count > result.stats.unique_entity_count


def test_stopword_overrides_only_change_the_derived_view(client: TestClient) -> None:
    text = "The researchers cannot open the lab. Café CAFÉ. 🙂"
    base = analyze(client, text)
    custom = analyze(
        client,
        text,
        exclude_nonwords=False,
        add_stopwords=[" researchers ", " CAFÉ ", "Café", ".", "THE"],
        keep_stopwords=["  The  ", "THE", "Researchers"],
    )
    assert custom.options.add_stopwords == ["researchers", "café", ".", "the"]
    assert custom.options.keep_stopwords == ["the", "researchers"]
    assert custom.stopwords.excluded_nonword_token_ids == []
    assert custom.stopwords != base.stopwords
    for actual, original in zip(custom.tokens, base.tokens, strict=True):
        assert actual.model_dump(exclude={"is_stop_effective"}) == original.model_dump(
            exclude={"is_stop_effective"}
        )
        if actual.text.casefold() in {"the", "researchers", "."}:
            assert not actual.is_stop_effective
        if actual.text.casefold() == "café":
            assert actual.is_stop_effective
    base_fields = base.model_dump(exclude={"tokens", "options", "stats", "stopwords"})
    assert (
        custom.model_dump(exclude={"tokens", "options", "stats", "stopwords"})
        == base_fields
    )


def test_lemma_stem_and_teaching_decomposition_are_separate(client: TestClient) -> None:
    text = "The children went home. The researchers reopened the center. The plan was unfair."
    tokens = {token.text: token for token in analyze(client, text).tokens}
    assert tokens["children"].lemma == "child"
    assert tokens["went"].lemma == "go"
    assert tokens["went"].stem == "went"
    assert tokens["went"].decomposition is None
    assert tokens["children"].decomposition is None
    researchers = tokens["researchers"]
    assert researchers.lemma == "researcher"
    assert researchers.stem == "research"
    assert researchers.morphology["Number"] == "Plur"
    assert researchers.decomposition is not None
    assert [s.process for s in researchers.decomposition.segments] == [
        "base",
        "derivation",
        "inflection",
    ]
    assert tokens["."].stem is None


def test_punctuation_only_and_html_like_text_are_preserved(client: TestClient) -> None:
    punctuation = analyze(client, "...?!")
    assert punctuation.stats.word_tokens == 0
    assert punctuation.stats.punctuation_tokens == punctuation.stats.total_tokens > 0
    assert punctuation.stopwords.removed_percentage == 0
    assert punctuation.stopwords.filtered_text == ""
    text = '<script>alert("article text")</script>'
    assert analyze(client, text).text == text


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"text": ""},
        {"text": " \n\t\u2003"},
        {"text": 3},
        {"text": "🙂" * 10_001},
        {"text": "Sample", "options": None},
        {"text": "Sample", "options": {"exclude_nonwords": "false"}},
        {"text": "Sample", "options": {"add_stopwords": ["a"] * 51}},
        {"text": "Sample", "options": {"keep_stopwords": ["a" * 51]}},
        {"text": "Sample", "options": {"keep_stopwords": ["   "]}},
        {"text": "Sample", "options": {"add_stopwords": ["private article text"]}},
        {"text": "Sample", "options": {"add_stopwords": [42]}},
    ],
)
def test_invalid_request_returns_a_safe_422(
    client: TestClient, payload: dict[str, object]
) -> None:
    response = client.post("/api/analyze", json=payload)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert "private article text" not in response.text


def test_accepts_the_exact_code_point_limit() -> None:
    text = "🙂" * 10_000
    assert AnalyzeRequest(text=text).text == text


@pytest.mark.parametrize(
    "body",
    [b'{"text":"private article text",', b'{"text":"\xff"}', b'{"text":"\\ud800"}'],
)
def test_malformed_json_returns_a_safe_422(client: TestClient, body: bytes) -> None:
    response = client.post(
        "/api/analyze", content=body, headers={"content-type": "application/json"}
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert "private article text" not in response.text


def test_unexpected_failure_hides_exception_and_article(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    failure = Mock(side_effect=RuntimeError("private article text"))
    monkeypatch.setattr(main, "analyze_document", failure)
    response = client.post("/api/analyze", json={"text": "private article text"})
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "INTERNAL_ERROR"
    assert "private article text" not in response.text
    assert "private article text" not in caplog.text
    assert all(record.exc_info is None for record in caplog.records)
