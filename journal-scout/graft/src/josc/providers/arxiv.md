# src/josc/providers/arxiv.py

- _arxiv_id · function · L22-L25 — def _arxiv_id(raw_id: str) -> str
- _valid_arxiv_id · function · L28-L45 — def _valid_arxiv_id(identifier: str) -> str
- ArxivProvider · class · L48-L139 — class ArxivProvider(ProviderBase)
- _to_paper · method · L56-L78 — def _to_paper(entry)
- _query · method · L80-L103 — async def _query(self, search_query: str, limit: int, offset: int, year_from, year_to) -> List[Paper]
- search · method · L105-L112 — async def search(self, query: str, limit: int, year_from=None, year_to=None, tech_only=False, author=None, venue=None, offset: int = 0) -> List[Paper]
- search_author · method · L114-L115 — async def search_author(self, author: str, limit: int, year_from=None, year_to=None, venue=None, offset: int = 0) -> List[Paper]
- get · method · L117-L124 — async def get(self, identifier: str) -> Optional[Paper]
- get_many · method · L126-L139 — async def get_many(self, identifiers: List[str]) -> List[Paper]
