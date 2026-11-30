# tests/test_consensus_key.py

- _mock_client · function · L12-L18 — def _mock_client(status: int = 200, exc: Exception | None = None) -> httpx.AsyncClient
- handler · function · L13-L16 — def handler(request)
- test_mask_key_keeps_prefix_and_masks_rest · function · L21-L26 — def test_mask_key_keeps_prefix_and_masks_rest()
- test_mask_key_empty_returns_empty · function · L29-L30 — def test_mask_key_empty_returns_empty()
- test_verify_reports_valid_on_200 · function · L33-L38 — async def test_verify_reports_valid_on_200()
- test_verify_reports_invalid_on_401 · function · L41-L45 — async def test_verify_reports_invalid_on_401()
- test_verify_handles_network_error · function · L48-L53 — async def test_verify_handles_network_error()
- test_rotate_persists_key_when_valid · function · L56-L68 — async def test_rotate_persists_key_when_valid(tmp_path)
- test_rotate_rejects_key_when_invalid · function · L71-L82 — async def test_rotate_rejects_key_when_invalid(tmp_path)
