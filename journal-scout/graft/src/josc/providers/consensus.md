# src/josc/providers/consensus.py

- ConsensusProvider · class · L15-L121 — class ConsensusProvider(ProviderBase)
- _headers · method · L28-L38 — def _headers(self, key: Optional[str] = None) -> dict
- _fetch_with_rotation · method · L40-L61 — async def _fetch_with_rotation(self, params: dict) -> dict
- _to_paper · method · L64-L89 — def _to_paper(item: dict) -> Paper
- search · method · L91-L121 — async def search( self, query: str, limit: int, year_from: Optional[int] = None, year_to: Optional[int] = None, tech_only: bool = False, offset: int = 0, **_: object, ) -> List[Paper]
