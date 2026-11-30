# tests/test_providers/test_openalex_key.py

- _provider · function · L8-L10 — def _provider(handler)
- test_search_sends_api_key_from_config · function · L13-L26 — async def test_search_sends_api_key_from_config(monkeypatch)
- handler · function · L16-L18 — def handler(request)
- test_requests_omit_api_key_when_unset · function · L29-L42 — async def test_requests_omit_api_key_when_unset(monkeypatch)
- handler · function · L32-L34 — def handler(request)
- test_get_and_taxonomy_requests_carry_api_key · function · L45-L63 — async def test_get_and_taxonomy_requests_carry_api_key(monkeypatch)
- handler · function · L48-L54 — def handler(request)
- test_works_fallback_carries_api_key · function · L66-L81 — async def test_works_fallback_carries_api_key(monkeypatch)
- handler · function · L69-L73 — def handler(request)
- test_search_raises_when_openalex_pauses_search · function · L84-L101 — async def test_search_raises_when_openalex_pauses_search(monkeypatch)
- handler · function · L85-L92 — def handler(request)
