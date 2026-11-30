# tests/test_spa_fallback.py

- _scope · function · L11-L23 — def _scope(path: str, method: str = "GET") -> dict
- spa · function · L27-L31 — def spa(tmp_path)
- _served_text · function · L34-L36 — def _served_text(response) -> str
- test_client_route_serves_index · function · L39-L42 — async def test_client_route_serves_index(spa)
- test_nested_client_route_serves_index · function · L45-L48 — async def test_nested_client_route_serves_index(spa)
- test_real_asset_still_served · function · L51-L54 — async def test_real_asset_still_served(spa)
- test_missing_asset_still_404 · function · L57-L60 — async def test_missing_asset_still_404(spa)
- test_non_get_does_not_fall_back · function · L63-L66 — async def test_non_get_does_not_fall_back(spa)
