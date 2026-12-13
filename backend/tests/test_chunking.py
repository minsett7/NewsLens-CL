from app.nlp.chunking import find_chunks


def test_pp_rule_takes_priority_over_np_and_preserves_unmatched_tokens() -> None:
    tagged = [
        ("In", "IN"),
        ("their", "PRP$"),
        ("new", "JJ"),
        ("office", "NN"),
        ("they", "PRP"),
        ("may", "MD"),
        ("soon", "RB"),
        ("arrive", "VB"),
        ("early", "RB"),
        (".", "."),
    ]
    assert list(find_chunks(tagged)) == [("PP", 0, 4), ("VP", 5, 9)]


def test_repeated_word_occurrences_have_independent_positions() -> None:
    tagged = [("record", "VB"), ("the", "DT"), ("record", "NN"), (".", ".")]
    assert list(find_chunks(tagged)) == [("VP", 0, 1), ("NP", 1, 3)]
