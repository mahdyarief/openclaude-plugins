# src/josc/providers/garuda.py

- _query_variants · function · L41-L56 — def _query_variants(query: str) -> List[str]
- _text · function · L59-L60 — def _text(node) -> str
- _parse_venue · function · L63-L88 — def _parse_venue(raw: str) -> tuple[Optional[str], Optional[int], Optional[str], Optional[str]]
- _to_paper · function · L91-L125 — def _to_paper(item) -> Optional[Paper]
- _document_id · function · L128-L142 — def _document_id(identifier: str) -> Optional[str]
- _to_detail_paper · function · L145-L192 — def _to_detail_paper(html: str, document_id: str) -> Optional[Paper]
- GarudaProvider · class · L195-L265 — class GarudaProvider(ProviderBase)
- search · method · L213-L258 — async def search( self, query: str, limit: int, year_from: Optional[int] = None, year_to: Optional[int] = None, tech_only: bool = False, author: Optional[str] = None, venue: Optional[str] = None, offset: int = 0, ) -> List[Paper]
- get · method · L260-L265 — async def get(self, identifier: str) -> Optional[Paper]
