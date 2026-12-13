from ..schemas import AnalysisOptions, StopwordResult, Token


def filter_stopwords(tokens: list[Token], options: AnalysisOptions) -> StopwordResult:
    added = set(options.add_stopwords)
    kept = set(options.keep_stopwords)
    retained: list[int] = []
    removed: list[int] = []
    excluded: list[int] = []
    word_count = 0

    for token in tokens:
        if token.kind == "word":
            word_count += 1
            word = token.text.casefold()
            token.is_stop_effective = word not in kept and (
                token.is_stop_default or word in added
            )
        if token.is_stop_effective:
            removed.append(token.id)
        elif options.exclude_nonwords and token.kind != "word":
            excluded.append(token.id)
        else:
            retained.append(token.id)

    return StopwordResult(
        retained_token_ids=retained,
        removed_stopword_token_ids=removed,
        excluded_nonword_token_ids=excluded,
        filtered_text=" ".join(tokens[token_id].text for token_id in retained),
        removed_percentage=len(removed) / word_count * 100 if word_count else 0.0,
    )
