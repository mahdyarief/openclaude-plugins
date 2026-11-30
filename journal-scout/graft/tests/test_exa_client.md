# tests/test_exa_client.py

- _sse · function · L9-L10 — def _sse(payload: dict) -> str
- _result · function · L13-L18 — def _result(text: str) -> dict
- test_parse_mcp_body_accepts_sse · function · L21-L25 — def test_parse_mcp_body_accepts_sse()
- test_parse_payload_decodes_json_text · function · L28-L29 — def test_parse_payload_decodes_json_text()
- test_load_keys_splits_comma_list · function · L32-L35 — def test_load_keys_splits_comma_list(monkeypatch)
- test_load_keys_accepts_semicolons_and_json · function · L38-L42 — def test_load_keys_accepts_semicolons_and_json(monkeypatch)
- test_load_keys_dedupes_and_falls_back_to_single · function · L45-L50 — def test_load_keys_dedupes_and_falls_back_to_single(monkeypatch)
- test_load_keys_empty_when_unset · function · L53-L56 — def test_load_keys_empty_when_unset(monkeypatch)
- test_call_rotates_on_401 · function · L59-L82 — async def test_call_rotates_on_401(monkeypatch)
- handler · function · L67-L76 — def handler(request: httpx.Request) -> httpx.Response
- test_call_exhausts_keys_and_raises · function · L85-L97 — async def test_call_exhausts_keys_and_raises(monkeypatch)
