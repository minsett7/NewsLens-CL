from collections import Counter

import nltk
import spacy
from spacy.language import Language
from spacy.tokens import Doc

from ..schemas import (
    AnalysisMetadata,
    AnalysisStats,
    AnalyzeRequest,
    AnalyzeResponse,
    LabeledSpan,
    TextSpan,
    Token,
)
from .chunking import CHUNK_GRAMMAR, chunk_sentences
from .morphology import porter_stem, teaching_decomposition
from .stopwords import filter_stopwords

MODEL_NAME = "en_core_web_sm"
WARNINGS = (
    "The English spaCy pipeline can make mistakes in grammatical and entity annotations.",
    "Porter stems can differ from both lemmas and dictionary words.",
    "Morpheme segments come from a limited teaching lexicon.",
    "The chunk grammar produces flat phrase groups and can miss or mislabel phrases.",
    "Removing stopwords can change meaning. Filtered text is a normalized display.",
)


def export_tokens(doc: Doc) -> tuple[list[Token], list[TextSpan], dict[int, int]]:
    tokens: list[Token] = []
    sentences: list[TextSpan] = []
    exported_ids: dict[int, int] = {}
    for span in doc.sents:
        sentence_ids: list[int] = []
        for item in span:
            if item.is_space:
                continue
            if any(char.isalnum() for char in item.text):
                kind = "word"
            elif item.is_punct:
                kind = "punctuation"
            else:
                kind = "other"
            token_id = len(tokens)
            tokens.append(
                Token(
                    id=token_id,
                    text=item.text,
                    start=item.idx,
                    end=item.idx + len(item.text),
                    sentence_id=len(sentences),
                    kind=kind,
                    is_stop_default=item.is_stop,
                    is_stop_effective=False,
                    lemma=item.lemma_ or None,
                    stem=porter_stem(item.text),
                    pos=item.pos_,
                    tag=item.tag_,
                    morphology=item.morph.to_dict(),
                    decomposition=teaching_decomposition(item.text, item.pos_),
                    chunk_id=None,
                    chunk_iob="O",
                    entity_id=None,
                )
            )
            sentence_ids.append(token_id)
            exported_ids[item.i] = token_id
        if sentence_ids:
            sentences.append(
                TextSpan(
                    id=len(sentences),
                    start=span.start_char,
                    end=span.end_char,
                    text=span.text,
                    token_ids=sentence_ids,
                )
            )
    return tokens, sentences, exported_ids


def export_entities(
    doc: Doc, tokens: list[Token], exported_ids: dict[int, int]
) -> list[LabeledSpan]:
    entities: list[LabeledSpan] = []
    for span in doc.ents:
        token_ids = [exported_ids[item.i] for item in span if item.i in exported_ids]
        entity = LabeledSpan(
            id=len(entities),
            label=span.label_,
            text=span.text,
            start=span.start_char,
            end=span.end_char,
            token_ids=token_ids,
        )
        entities.append(entity)
        for token_id in token_ids:
            tokens[token_id].entity_id = entity.id
    return entities


def analyze_document(nlp: Language, request: AnalyzeRequest) -> AnalyzeResponse:
    doc = nlp(request.text)
    tokens, sentences, exported_ids = export_tokens(doc)
    chunks = chunk_sentences(doc.text, tokens, sentences)
    entities = export_entities(doc, tokens, exported_ids)
    stopwords = filter_stopwords(tokens, request.options)
    kinds = Counter(token.kind for token in tokens)

    return AnalyzeResponse(
        text=doc.text,
        options=request.options,
        metadata=AnalysisMetadata(
            model=MODEL_NAME,
            model_version=nlp.meta["version"],
            spacy_version=spacy.__version__,
            nltk_version=nltk.__version__,
            pipeline=nlp.pipe_names,
            offset_unit="unicode_code_point",
        ),
        stats=AnalysisStats(
            total_tokens=len(tokens),
            word_tokens=kinds["word"],
            punctuation_tokens=kinds["punctuation"],
            other_tokens=kinds["other"],
            sentence_count=len(sentences),
            stopword_count=len(stopwords.removed_stopword_token_ids),
            retained_token_count=len(stopwords.retained_token_ids),
            excluded_nonword_count=len(stopwords.excluded_nonword_token_ids),
            chunk_count=len(chunks),
            entity_count=len(entities),
            unique_entity_count=len(
                {(entity.label, entity.text.casefold()) for entity in entities}
            ),
        ),
        tokens=tokens,
        sentences=sentences,
        stopwords=stopwords,
        chunks=chunks,
        entities=entities,
        pos_distribution=dict(Counter(token.pos for token in tokens)),
        entity_distribution=dict(Counter(entity.label for entity in entities)),
        chunk_distribution=dict(Counter(chunk.label for chunk in chunks)),
        chunk_grammar=CHUNK_GRAMMAR,
        warnings=list(WARNINGS),
    )
