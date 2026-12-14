import re
from collections.abc import Iterator
from datetime import datetime, timezone
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import UUID

from .schemas import AnalyzeResponse, ArticleMatch, ArticleSummary, ArticleUpload, StoredArticle

WORD_PATTERN = re.compile(r"[^\W_]+", re.UNICODE)


class ArticleLibrary:
    def __init__(self, directory: Path) -> None:
        self.directory = directory

    def get(self, article_id: UUID) -> StoredArticle | None:
        path = self.directory / f"{article_id}.json"
        try:
            raw = path.read_bytes()
        except FileNotFoundError:
            return None
        return StoredArticle.model_validate_json(raw)

    def save(
        self, article_id: UUID, payload: ArticleUpload, analysis: AnalyzeResponse
    ) -> StoredArticle:
        article = StoredArticle(
            id=article_id, title=payload.title, kind=payload.kind,
            saved_at=datetime.now(timezone.utc), analysis=analysis,
        )
        self.directory.mkdir(parents=True, exist_ok=True)
        path = self.directory / f"{article.id}.json"

        # Publish only complete records. Readers can open the old or new file during a retry.
        with NamedTemporaryFile(dir=self.directory, delete=False) as file:
            temporary_path = Path(file.name)
        try:
            temporary_path.write_text(article.model_dump_json(), encoding="utf-8")
            temporary_path.replace(path)
        finally:
            temporary_path.unlink(missing_ok=True)
        return article

    def _articles(self) -> Iterator[StoredArticle]:
        for path in self.directory.glob("*.json"):
            yield StoredArticle.model_validate_json(path.read_bytes())

    def list_articles(self) -> list[ArticleSummary]:
        articles = sorted(self._articles(), key=lambda article: article.saved_at, reverse=True)
        return [summarize(article) for article in articles]

    def search(self, query: AnalyzeResponse) -> list[ArticleMatch]:
        query_terms = keyword_forms(query)
        query_title_terms = query_terms | {
            token.text.casefold()
            for token in query.tokens
            if token.kind == "word" and not token.is_stop_default
        }
        query_phrases = phrases(query)
        query_entities = entity_names(query)
        ranked: list[tuple[int, datetime, ArticleMatch]] = []
        for article in self._articles():
            analysis = article.analysis
            title_terms = set(WORD_PATTERN.findall(article.title.casefold()))
            title_matches = query_title_terms & title_terms
            matched_terms = (query_terms & keyword_forms(analysis)) | title_matches
            matched_phrases = query_phrases & phrases(analysis)
            matched_entities = query_entities & entity_names(analysis)
            score = (
                2 * len(matched_terms) + 2 * len(title_matches)
                + 3 * len(matched_phrases) + 4 * len(matched_entities)
            )
            if score:
                match = ArticleMatch(
                    **summarize(article).model_dump(),
                    matched_terms=sorted(matched_terms),
                    matched_phrases=sorted(matched_phrases),
                    matched_entities=sorted(matched_entities),
                )
                ranked.append((score, article.saved_at, match))
        ranked.sort(key=lambda entry: (entry[0], entry[1]), reverse=True)
        return [match for _, _, match in ranked]


def summarize(article: StoredArticle) -> ArticleSummary:
    text = " ".join(article.analysis.text.split())
    preview = text if len(text) <= 180 else text[:177].rstrip() + "…"
    return ArticleSummary(
        id=article.id, title=article.title, kind=article.kind, preview=preview
    )


def keyword_forms(analysis: AnalyzeResponse) -> set[str]:
    return {
        (token.lemma or token.text).casefold()
        for token in analysis.tokens
        if token.kind == "word" and not token.is_stop_default
    }


def normalized(text: str) -> str:
    return " ".join(text.casefold().split())


def phrases(analysis: AnalyzeResponse) -> set[str]:
    return {
        normalized(chunk.text)
        for chunk in analysis.chunks
        if chunk.label != "VP" and len(chunk.token_ids) > 1
    }


def entity_names(analysis: AnalyzeResponse) -> set[str]:
    return {normalized(entity.text) for entity in analysis.entities}
