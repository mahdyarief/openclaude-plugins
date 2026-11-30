# src/josc/query_cache.py

- QueryCache · class · L16-L137 — class QueryCache
- __init__ · method · L19-L24 — def __init__(self, store: TursoStore, ttl: float)
- setup · method · L26-L32 — async def setup(self) -> None
- _key · method · L35-L36 — def _key(key: Any) -> str
- get · method · L38-L56 — async def get(self, key: Any) -> Optional[Any]
- set · method · L58-L65 — async def set(self, key: Any, value: Any) -> None
- stats · method · L67-L87 — async def stats(self) -> Dict[str, Any]
- purge_expired · method · L89-L92 — async def purge_expired(self) -> None
- clear · method · L94-L107 — async def clear(self, prefix: Optional[str] = None) -> int
- info · method · L109-L137 — async def info( self, prefix: Optional[str] = None, limit: int = 200 ) -> List[Dict[str, Any]]
