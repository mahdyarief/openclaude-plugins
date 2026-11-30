# src/josc/store.py

- _cell · function · L30-L40 — def _cell(value: Any) -> Dict[str, Any]
- _decode · function · L43-L54 — def _decode(cell: Dict[str, Any]) -> Any
- TursoStore · class · L57-L121 — class TursoStore
- __init__ · method · L60-L72 — def __init__( self, url: str, token: str, client: Optional[httpx.AsyncClient] = None, timeout: float = DEFAULT_TIMEOUT, )
- _post · method · L74-L98 — async def _post(self, requests: Sequence[Dict[str, Any]]) -> List[Any]
- _statement · method · L101-L105 — def _statement(sql: str, args: Optional[Sequence[Any]]) -> Dict[str, Any]
- execute · method · L107-L112 — async def execute( self, sql: str, args: Optional[Sequence[Any]] = None ) -> Tuple[List[str], List[List[Any]]]
- execute_many · method · L114-L117 — async def execute_many( self, statements: Sequence[Tuple[str, Optional[Sequence[Any]]]] ) -> List[Any]
- close · method · L119-L121 — async def close(self) -> None
- TursoCache · class · L124-L136 — class TursoCache(QueryCache, SearchArchive)
- __init__ · method · L131-L132 — def __init__(self, store: TursoStore, ttl: float)
- setup · method · L134-L136 — async def setup(self) -> None
- build_store · function · L139-L145 — def build_store(ttl: float) -> Optional[TursoCache]
- cached_call · function · L148-L168 — async def cached_call(cache: Optional[TursoCache], key: Any, factory: Any) -> Any
