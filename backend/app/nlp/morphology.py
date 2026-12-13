from nltk.stem import PorterStemmer

from ..schemas import Decomposition, Segment

STEMMER = PorterStemmer()

OPEN = Segment(text="open", role="root", process="base", explanation="Base verb.")
PAST = Segment(
    text="ed",
    role="suffix",
    process="inflection",
    explanation="Marks past or participial form.",
)
AGAIN = Segment(
    text="re",
    role="prefix",
    process="derivation",
    explanation="Adds the meaning 'again'.",
)

TEACHING_LEXICON = {
    ("researchers", "NOUN"): (
        Segment(text="research", role="root", process="base", explanation="Base word."),
        Segment(
            text="er",
            role="suffix",
            process="derivation",
            explanation="Forms an agent noun.",
        ),
        Segment(
            text="s",
            role="suffix",
            process="inflection",
            explanation="Marks plural number.",
        ),
    ),
    ("opened", "VERB"): (OPEN, PAST),
    ("reopened", "VERB"): (AGAIN, OPEN, PAST),
    ("reopening", "VERB"): (
        AGAIN,
        OPEN,
        Segment(
            text="ing",
            role="suffix",
            process="inflection",
            explanation="Marks the -ing verb form.",
        ),
    ),
    ("unfair", "ADJ"): (
        Segment(
            text="un",
            role="prefix",
            process="derivation",
            explanation="Negates the base.",
        ),
        Segment(
            text="fair", role="root", process="base", explanation="Base adjective."
        ),
    ),
}


def porter_stem(text: str) -> str | None:
    return STEMMER.stem(text.lower()) if text.isalpha() else None


def teaching_decomposition(text: str, pos: str) -> Decomposition | None:
    segments = TEACHING_LEXICON.get((text.casefold(), pos))
    if segments is None:
        return None
    return Decomposition(source="teaching_lexicon", segments=list(segments))
