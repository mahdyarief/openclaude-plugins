# src/josc/providers/pubmed.py

- _text · function · L19-L23 — def _text(element) -> Optional[str]
- _usable_title · function · L26-L33 — def _usable_title(value: Optional[str]) -> Optional[str]
- PubMedProvider · class · L36-L232 — class PubMedProvider(ProviderBase)
- _common_params · method · L46-L51 — def _common_params(self) -> dict
- _year_filter · method · L54-L59 — def _year_filter(year_from, year_to) -> str
- _build_term · method · L62-L74 — def _build_term(cls, term: str, year_from, year_to, affiliation=None, issn=None, orcid=None, doi=None) -> str
- _esearch_ids · method · L76-L87 — async def _esearch_ids(self, term: str, limit: int, offset: int) -> List[str]
- _efetch · method · L89-L99 — async def _efetch(self, ids: List[str]) -> List[Paper]
- _parse_article · method · L102-L187 — def _parse_article(article) -> Optional[Paper]
- _parse_xml · method · L190-L202 — def _parse_xml(cls, xml_text: Optional[str]) -> List[Paper]
- search · method · L204-L210 — async def search(self, query: str, limit: int, year_from=None, year_to=None, tech_only=False, offset: int = 0, affiliation=None, issn=None, orcid=None, doi=None) -> List[Paper]
- search_author · method · L212-L218 — async def search_author(self, author: str, limit: int, year_from=None, year_to=None, offset: int = 0, affiliation=None, issn=None, orcid=None, doi=None) -> List[Paper]
- get · method · L220-L232 — async def get(self, identifier: str) -> Optional[Paper]
