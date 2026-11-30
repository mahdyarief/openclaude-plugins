# tests/test_fulltext.py

- test_tokenize_lowercases_and_drops_short_tokens · function · L5-L6 — def test_tokenize_lowercases_and_drops_short_tokens()
- test_tokenize_handles_punctuation_and_numbers · function · L9-L10 — def test_tokenize_handles_punctuation_and_numbers()
- test_tokenize_returns_empty_list_for_blank_input · function · L13-L14 — def test_tokenize_returns_empty_list_for_blank_input()
- test_build_index_maps_tokens_to_paper_positions · function · L17-L24 — def test_build_index_maps_tokens_to_paper_positions()
- test_search_index_requires_every_token · function · L27-L35 — def test_search_index_requires_every_token()
- test_search_index_returns_empty_for_unknown_token · function · L38-L40 — def test_search_index_returns_empty_for_unknown_token()
- test_search_index_ranks_more_matches_higher · function · L43-L50 — def test_search_index_ranks_more_matches_higher()
- FakeArchive · class · L53-L66 — class FakeArchive
- __init__ · method · L54-L55 — def __init__(self, searches)
- list_searches · method · L57-L61 — async def list_searches(self, limit=20)
- get_search · method · L63-L66 — async def get_search(self, search_id)
- test_load_corpus_flattens_and_dedupes_results · function · L69-L84 — async def test_load_corpus_flattens_and_dedupes_results()
- test_load_corpus_returns_empty_when_archive_is_empty · function · L87-L88 — async def test_load_corpus_returns_empty_when_archive_is_empty()
