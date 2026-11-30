# src/josc/api/history.py

- search_fingerprint · function · L12-L56 — def search_fingerprint( query: str, sources: Optional[List[str]] = None, limit_per_source: int = 10, year_from: Optional[int] = None, year_to: Optional[int] = None, tech_only: bool = False, offset: int = 0, author: Optional[str] = None, venue: Optional[str] = None, affiliation: Optional[str] = None, issn: Optional[str] = None, orcid: Optional[str] = None, doi: Optional[str] = None, sort: Optional[str] = None, order: str = "desc", topic: Optional[str] = None, conditions: Optional[List[Dict[str, Any]]] = None, ) -> str
- _remember · function · L59-L88 — async def _remember( query: Optional[str], sources: Optional[List[str]], filters: Dict[str, Any], payload: Any, fingerprint: Optional[str] = None, ) -> None
