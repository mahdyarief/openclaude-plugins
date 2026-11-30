# tests/test_providers/test_garuda.py

- _fixture · function · L10-L11 — def _fixture() -> str
- _provider · function · L14-L23 — def _provider(captured: dict | None = None) -> tuple[GarudaProvider, httpx.AsyncClient]
- handler · function · L17-L20 — def handler(request)
- test_search_parses_article_items · function · L26-L40 — async def test_search_parses_article_items()
- test_search_strips_dangling_hyphen_from_authors · function · L43-L51 — async def test_search_strips_dangling_hyphen_from_authors()
- test_search_leaves_no_separator_residue_in_venue · function · L54-L63 — async def test_search_leaves_no_separator_residue_in_venue()
- test_search_sends_query_and_page_params · function · L66-L74 — async def test_search_sends_query_and_page_params()
- test_search_honors_limit · function · L77-L83 — async def test_search_honors_limit()
- test_search_honors_offset · function · L86-L92 — async def test_search_honors_offset()
- test_search_filters_by_year_from · function · L95-L103 — async def test_search_filters_by_year_from()
- test_search_filters_by_year_to · function · L106-L113 — async def test_search_filters_by_year_to()
- test_search_tech_only_is_not_claimed · function · L116-L119 — async def test_search_tech_only_is_not_claimed(): # Garuda indexes every discipline, so the provider must not advertise a # tech/CS restriction it cannot actually apply.
- test_get_returns_none_without_request · function · L122-L133 — async def test_get_returns_none_without_request()
- _detail_provider · function · L136-L145 — def _detail_provider(captured: dict | None = None)
- handler · function · L139-L142 — def handler(request)
- test_get_parses_detail_page · function · L148-L175 — async def test_get_parses_detail_page()
