from collections.abc import Iterator

from nltk import RegexpParser, Tree

from ..schemas import LabeledSpan, TextSpan, Token

CHUNK_GRAMMAR = r"""PP: {<IN|TO><DT|PRP\$>?<JJ.*>*<NN.*>+}
NP: {<DT|PRP\$>?<JJ.*>*<NN.*>+}
VP: {<MD>?<RB.*>*<VB.*>+<RB.*>*}"""

PARSER = RegexpParser(CHUNK_GRAMMAR)


def find_chunks(tagged_tokens: list[tuple[str, str]]) -> Iterator[tuple[str, int, int]]:
    """Yield each flat chunk's label and half-open interval within one sentence."""
    start = 0
    for node in PARSER.parse(tagged_tokens):
        if isinstance(node, Tree):
            end = start + len(node)
            yield node.label(), start, end
            start = end
        else:
            start += 1


def chunk_sentences(
    text: str, tokens: list[Token], sentences: list[TextSpan]
) -> list[LabeledSpan]:
    chunks: list[LabeledSpan] = []
    for sentence in sentences:
        sentence_tokens = [tokens[token_id] for token_id in sentence.token_ids]
        tagged_tokens = [(token.text, token.tag) for token in sentence_tokens]
        for label, start, end in find_chunks(tagged_tokens):
            members = sentence_tokens[start:end]
            span_start, span_end = members[0].start, members[-1].end
            chunk = LabeledSpan(
                id=len(chunks),
                label=label,
                start=span_start,
                end=span_end,
                text=text[span_start:span_end],
                token_ids=[token.id for token in members],
            )
            chunks.append(chunk)
            for index, token in enumerate(members):
                token.chunk_id = chunk.id
                prefix = "I" if index else "B"
                token.chunk_iob = f"{prefix}-{label}"
    return chunks
