# src/josc/http.py

- Fetcher · class · L24-L232 — class Fetcher
- __init__ · method · L25-L36 — def __init__( self, client: Optional[httpx.AsyncClient] = None, cache: Optional[TTLCache] = _CACHE_UNSET, )
- _lock · method · L38-L41 — def _lock(self, provider: str) -> asyncio.Lock
- _throttle · method · L43-L54 — async def _throttle(self, provider: Optional[str]) -> None
- _cache_key · method · L56-L60 — def _cache_key(self, url, params, provider) -> Optional[Tuple]
- _request · method · L62-L150 — async def _request(self, url, params, headers, provider, follow_redirects=False)
- _parse_json · method · L153-L166 — def _parse_json(response, provider) -> Dict[str, Any]
- get_json · method · L168-L180 — async def get_json( self, url, params=None, headers=None, provider=None ) -> Dict[str, Any]
- get_text · method · L182-L192 — async def get_text(self, url, params=None, headers=None, provider=None) -> str
- get_bytes · method · L194-L208 — async def get_bytes( self, url, params=None, headers=None, provider=None, follow_redirects=False ) -> bytes
- get_page · method · L210-L229 — async def get_page( self, url, params=None, headers=None, provider=None ) -> Tuple[str, str]
- close · method · L231-L232 — async def close(self) -> None
