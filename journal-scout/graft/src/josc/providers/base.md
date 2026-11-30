# src/josc/providers/base.py

- ProviderBase · class · L6-L88 — class ProviderBase
- __init__ · method · L32-L38 — def __init__(self, fetcher: Any, config: Optional[Dict[str, Any]] = None)
- _fetch_json · method · L40-L45 — async def _fetch_json(self, url, params=None, headers=None, provider=None) -> Dict[str, Any]
- _fetch_text · method · L47-L52 — async def _fetch_text(self, url, params=None, headers=None, provider=None) -> str
- search · method · L54-L65 — async def search( self, query: str, limit: int, year_from: Optional[int] = None, year_to: Optional[int] = None, tech_only: bool = False, author: Optional[str] = None, venue: Optional[str] = None, offset: int = 0, ) -> List[Paper]
- search_author · method · L67-L76 — async def search_author( self, author: str, limit: int, year_from: Optional[int] = None, year_to: Optional[int] = None, venue: Optional[str] = None, offset: int = 0, ) -> List[Paper]
- get · method · L78-L79 — async def get(self, identifier: str) -> Optional[Paper]
- citations · method · L81-L82 — async def citations(self, identifier: str, limit: int) -> List[Paper]
- references · method · L84-L85 — async def references(self, identifier: str, limit: int) -> List[Paper]
- related · method · L87-L88 — async def related(self, identifier: str, limit: int) -> List[Paper]
