# tests/test_aggregator_bibliometrics.py

- _corpus · function · L10-L22 — def _corpus()
- FakeOpenAlex · class · L25-L35 — class FakeOpenAlex
- __init__ · method · L28-L29 — def __init__(self)
- get_many · method · L31-L35 — async def get_many(self, ids)
- fake_search · function · L39-L49 — def fake_search(monkeypatch)
- search_all · function · L42-L46 — async def search_all(providers, query, **kwargs)
- test_full_report_from_query · function · L52-L70 — async def test_full_report_from_query(fake_search)
- test_report_from_supplied_paper_dicts_without_search · function · L73-L84 — async def test_report_from_supplied_paper_dicts_without_search(monkeypatch)
- boom · function · L74-L75 — async def boom(*a, **k)
- test_reference_analyses_explain_missing_data · function · L87-L93 — async def test_reference_analyses_explain_missing_data()
- test_graph_export_returns_single_network · function · L96-L103 — async def test_graph_export_returns_single_network()
- test_budget_trims_networks · function · L106-L113 — async def test_budget_trims_networks()
- test_requires_query_or_papers · function · L116-L118 — async def test_requires_query_or_papers()
