import pytest

from app.nlp.morphology import porter_stem, teaching_decomposition


def test_teaching_lexicon_requires_an_exact_casefolded_form_and_compatible_pos() -> (
    None
):
    decomposition = teaching_decomposition("REOPENING", "VERB")
    assert decomposition is not None
    assert decomposition.source == "teaching_lexicon"
    assert [segment.text for segment in decomposition.segments] == ["re", "open", "ing"]
    assert teaching_decomposition("reopening", "NOUN") is None
    assert teaching_decomposition("reopenings", "NOUN") is None
    assert teaching_decomposition("unfair", "ADJ") is not None


@pytest.mark.parametrize("text", ["123", "G20", "%", "can't", "🙂"])
def test_stem_is_null_for_nonalphabetic_tokens(text: str) -> None:
    assert porter_stem(text) is None
