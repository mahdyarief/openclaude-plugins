# tests/test_filters.py

- RecordingProvider · class · L25-L38 — class RecordingProvider(ProviderBase)
- __init__ · method · L30-L34 — def __init__(self, name="recorder", declared=())
- search · method · L36-L38 — async def search(self, query, limit, **kwargs)
- test_all_four_filters_routed_to_supporting_provider · function · L42-L50 — async def test_all_four_filters_routed_to_supporting_provider()
- test_unsupported_filters_reported_ignored · function · L54-L63 — async def test_unsupported_filters_reported_ignored()
- test_partial_support_splits_correctly · function · L67-L82 — async def test_partial_support_splits_correctly()
- test_openalex_filter_strings · function · L85-L105 — def test_openalex_filter_strings(): # ``_filters`` is an instance method, hence the real provider instance.
- test_crossref_merges_filter_params · function · L109-L127 — async def test_crossref_merges_filter_params(monkeypatch)
- fake_fetch_json · function · L113-L118 — async def fake_fetch_json(url, params=None, headers=None, provider_name=None): # A DOI search may follow the empty search result with a direct # /works/<doi> lookup, which carries no filter. Only the first call # is the search request this test is about.
- test_scopus_query_clauses · function · L131-L154 — async def test_scopus_query_clauses(monkeypatch)
- fake_search_query · function · L135-L137 — async def fake_search_query(query, limit, offset)
- test_pubmed_term_clauses · function · L157-L171 — def test_pubmed_term_clauses()
