# src/josc/providers/crossref.py

- build_retraction · function · L12-L38 — def build_retraction(item: dict) -> Optional[RetractionInfo]
- CrossrefProvider · class · L41-L297 — class CrossrefProvider(ProviderBase)
- _title · method · L49-L62 — def _title(item) -> str
- _to_paper · method · L65-L124 — def _to_paper(item)
- _items_to_papers · method · L126-L131 — def _items_to_papers(self, data) -> List[Paper]
- _year_filter · method · L134-L145 — def _year_filter(year_from, year_to) -> str
- _works · method · L147-L161 — async def _works(self, params, year_from, year_to, extra_filters=None) -> List[Paper]
- search · method · L163-L184 — async def search(self, query: str, limit: int, year_from=None, year_to=None, tech_only=False, author=None, venue=None, offset: int = 0, affiliation=None, issn=None, doi=None) -> List[Paper]
- search_author · method · L186-L202 — async def search_author(self, author: str, limit: int, year_from=None, year_to=None, venue=None, offset: int = 0, affiliation=None, issn=None, doi=None) -> List[Paper]
- _doi_fallback · method · L204-L230 — async def _doi_fallback(self, doi, limit, year_from, year_to) -> List[Paper]
- get · method · L232-L238 — async def get(self, identifier: str) -> Optional[Paper]
- _to_reference_paper · method · L241-L259 — def _to_reference_paper(ref) -> Paper
- references · method · L261-L297 — async def references(self, identifier: str, limit: int) -> List[Paper]
