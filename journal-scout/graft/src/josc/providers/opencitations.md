# src/josc/providers/opencitations.py

- OpenCitationsProvider · class · L24-L269 — class OpenCitationsProvider(ProviderBase)
- _pid · method · L38-L46 — def _pid(identifier: str) -> Optional[str]
- _meta_pid · method · L49-L59 — def _meta_pid(identifier: str) -> Optional[str]
- _split_pids · method · L62-L73 — def _split_pids(value: str) -> Dict[str, str]
- _keys · method · L76-L82 — def _keys(cls, pids: Dict[str, str]) -> List[str]
- _strip_pids · method · L85-L86 — def _strip_pids(value: str) -> str
- _meta_to_paper · method · L89-L117 — def _meta_to_paper(cls, record: Dict[str, Any]) -> Optional[Paper]
- _meta_papers · method · L119-L135 — async def _meta_papers(self, pids: List[str]) -> List[Tuple[Paper, List[str]]]
- _crossref_to_paper · method · L138-L170 — def _crossref_to_paper(item: Dict[str, Any]) -> Optional[Paper]
- _crossref_papers · method · L172-L192 — async def _crossref_papers(self, dois: List[str]) -> List[Paper]
- _resolve · method · L194-L236 — async def _resolve(self, entries: List[Dict[str, str]]) -> List[Paper]
- _related · method · L238-L256 — async def _related(self, relation: str, identifier: str, limit: int) -> List[Paper]
- get · method · L258-L263 — async def get(self, identifier: str) -> Optional[Paper]
- citations · method · L265-L266 — async def citations(self, identifier: str, limit: int = 20) -> List[Paper]
- references · method · L268-L269 — async def references(self, identifier: str, limit: int = 20) -> List[Paper]
