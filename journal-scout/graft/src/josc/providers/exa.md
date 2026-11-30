# src/josc/providers/exa.py

- _split_blocks · function · L19-L31 — def _split_blocks(text: str) -> List[str]
- _parse_block · function · L34-L57 — def _parse_block(block: str) -> Optional[dict]
- parse_text_results · function · L60-L76 — def parse_text_results(text: str) -> List[dict]
- ExaProvider · class · L79-L168 — class ExaProvider(ProviderBase)
- _results · method · L86-L96 — def _results(payload: Any) -> List[dict]
- _to_paper · method · L99-L142 — def _to_paper(item: dict) -> Optional[Paper]
- search · method · L144-L168 — async def search( self, query: str, limit: int, year_from: Optional[int] = None, year_to: Optional[int] = None, tech_only: bool = False, offset: int = 0, **_: object, ) -> List[Paper]
