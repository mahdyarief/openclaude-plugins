# src/josc/search_archive.py

- SearchArchive · class · L18-L338 — class SearchArchive
- __init__ · method · L21-L22 — def __init__(self, store: TursoStore)
- setup · method · L24-L49 — async def setup(self) -> None
- _maybe_json · method · L52-L59 — def _maybe_json(value: Any) -> Any
- record_search · method · L61-L114 — async def record_search( self, query: str, author: Optional[str] = None, sources: Optional[List[str]] = None, filters: Optional[Dict[str, Any]] = None, result_count: int = 0, results: Optional[List[Dict[str, Any]]] = None, fingerprint: Optional[str] = None, ) -> Optional[str]
- list_searches · method · L116-L143 — async def list_searches(self, limit: int = 20) -> List[Dict[str, Any]]
- get_search · method · L145-L167 — async def get_search(self, search_id: str) -> Optional[Dict[str, Any]]
- delete_search · method · L169-L182 — async def delete_search(self, search_id: str) -> bool
- import_search · method · L184-L218 — async def import_search( self, archive: Dict[str, Any], query: str, author: Optional[str] = None, sources: Optional[List[str]] = None, filters: Optional[Dict[str, Any]] = None, results: Optional[List[Dict[str, Any]]] = None, result_count: int = 0, ) -> Optional[str]
- duplicate_search · method · L220-L248 — async def duplicate_search(self, search_id: str) -> Optional[str]
- export_workspace · method · L250-L272 — async def export_workspace(self, limit: int = 200) -> List[Dict[str, Any]]
- import_workspace · method · L274-L292 — async def import_workspace(self, archive: Dict[str, Any]) -> List[str]
- replay_search · method · L294-L312 — async def replay_search(self, search_id: str) -> Optional[Dict[str, Any]]
- split_search · method · L314-L338 — async def split_search(self, search_id: str, size: int) -> List[str]
