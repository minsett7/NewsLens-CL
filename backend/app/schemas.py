from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

ErrorCode = Literal["VALIDATION_ERROR", "MODEL_UNAVAILABLE", "INTERNAL_ERROR", "ARTICLE_NOT_FOUND"]


class HealthResponse(BaseModel):
    status: Literal["ready"] = "ready"
    model: str
    model_version: str


class ErrorDetail(BaseModel):
    code: ErrorCode
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail


class Sample(BaseModel):
    id: str
    title: str
    category: str
    text: str
    fictional: Literal[True]


class SamplesResponse(BaseModel):
    samples: list[Sample]


class AnalysisOptions(BaseModel):
    model_config = ConfigDict(strict=True)

    exclude_nonwords: bool = True
    add_stopwords: Annotated[list[str], Field(max_length=50)] = Field(
        default_factory=list
    )
    keep_stopwords: Annotated[list[str], Field(max_length=50)] = Field(
        default_factory=list
    )

    @field_validator("add_stopwords", "keep_stopwords")
    @classmethod
    def normalize_stopwords(cls, entries: list[str]) -> list[str]:
        normalized = [entry.strip().casefold() for entry in entries]
        if any(
            not entry or len(entry) > 50 or any(char.isspace() for char in entry)
            for entry in normalized
        ):
            raise ValueError(
                "Stopword entries must be single words of 1 to 50 code points."
            )
        return list(dict.fromkeys(normalized))


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(strict=True)

    text: Annotated[str, Field(min_length=1, max_length=10_000)]
    options: AnalysisOptions = Field(default_factory=AnalysisOptions)

    @field_validator("text")
    @classmethod
    def validate_text(cls, text: str) -> str:
        if not text.strip():
            raise ValueError("Text must not be empty.")
        return text


class AnalysisMetadata(BaseModel):
    model: str
    model_version: str
    spacy_version: str
    nltk_version: str
    pipeline: list[str]
    offset_unit: Literal["unicode_code_point"]


class Segment(BaseModel):
    model_config = ConfigDict(frozen=True)

    text: str
    role: Literal["root", "prefix", "suffix"]
    process: Literal["base", "inflection", "derivation"]
    explanation: str


class Decomposition(BaseModel):
    source: Literal["teaching_lexicon"]
    segments: list[Segment]


class Token(BaseModel):
    id: int
    text: str
    start: int
    end: int
    sentence_id: int
    kind: Literal["word", "punctuation", "other"]
    is_stop_default: bool
    is_stop_effective: bool
    lemma: str | None
    stem: str | None
    pos: str
    tag: str
    morphology: dict[str, str]
    decomposition: Decomposition | None
    chunk_id: int | None
    chunk_iob: str
    entity_id: int | None


class TextSpan(BaseModel):
    id: int
    start: int
    end: int
    text: str
    token_ids: list[int]


class LabeledSpan(TextSpan):
    label: str


class StopwordResult(BaseModel):
    retained_token_ids: list[int]
    removed_stopword_token_ids: list[int]
    excluded_nonword_token_ids: list[int]
    filtered_text: str
    removed_percentage: float


class AnalysisStats(BaseModel):
    total_tokens: int
    word_tokens: int
    punctuation_tokens: int
    other_tokens: int
    sentence_count: int
    stopword_count: int
    retained_token_count: int
    excluded_nonword_count: int
    chunk_count: int
    entity_count: int
    unique_entity_count: int


class AnalyzeResponse(BaseModel):
    text: str
    options: AnalysisOptions
    metadata: AnalysisMetadata
    stats: AnalysisStats
    tokens: list[Token]
    sentences: list[TextSpan]
    stopwords: StopwordResult
    chunks: list[LabeledSpan]
    entities: list[LabeledSpan]
    pos_distribution: dict[str, int]
    entity_distribution: dict[str, int]
    chunk_distribution: dict[str, int]
    chunk_grammar: str
    warnings: list[str]


class ArticleUpload(AnalyzeRequest):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    kind: Literal["news", "blog"]


class ArticleQuery(BaseModel):
    model_config = ConfigDict(strict=True)
    query: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]


class ArticleSummary(BaseModel):
    id: UUID
    title: str
    kind: Literal["news", "blog"]
    preview: str


class ArticleMatch(ArticleSummary):
    matched_terms: list[str]
    matched_phrases: list[str]
    matched_entities: list[str]


class StoredArticle(BaseModel):
    id: UUID
    title: str
    kind: Literal["news", "blog"]
    saved_at: datetime
    analysis: AnalyzeResponse
