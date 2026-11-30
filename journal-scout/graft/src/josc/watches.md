# src/josc/watches.py

- WatchStore · class · L30-L115 — class WatchStore
- __init__ · method · L33-L34 — def __init__(self, store: Any)
- setup · method · L36-L37 — async def setup(self) -> None
- create · method · L39-L64 — async def create( self, query: str, author: Optional[str] = None, sources: Optional[List[str]] = None, filters: Optional[Dict[str, Any]] = None, ) -> str
- _row_to_dict · method · L67-L77 — def _row_to_dict(row) -> Dict[str, Any]
- list · method · L79-L85 — async def list(self) -> List[Dict[str, Any]]
- get · method · L87-L91 — async def get(self, watch_id: str) -> Optional[Dict[str, Any]]
- delete · method · L93-L100 — async def delete(self, watch_id: str) -> bool
- mark_seen · method · L102-L115 — async def mark_seen( self, watch_id: str, keys: Set[str], results: List[Dict[str, Any]], ) -> None
- check_watch · function · L118-L128 — async def check_watch( watch: Dict[str, Any], runner: Callable[[Dict[str, Any]], Awaitable[List[Dict[str, Any]]]], store: WatchStore, ) -> Dict[str, Any]
