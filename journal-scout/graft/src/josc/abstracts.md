# src/josc/abstracts.py

- _clean · function · L11-L13 — def _clean(value: Any) -> Optional[str]
- _identifiers · function · L16-L21 — def _identifiers(record: Dict[str, Any]) -> List[str]
- _candidate_identifiers · function · L24-L29 — def _candidate_identifiers(record: Dict[str, Any]) -> List[str]
- _has_lookup · function · L32-L37 — def _has_lookup(provider: ProviderBase) -> bool
- _try_provider · function · L40-L52 — async def _try_provider(provider: ProviderBase, record: Dict[str, Any]) -> Optional[Paper]
- _matches_record · function · L55-L67 — def _matches_record(candidate: Paper, record: Dict[str, Any], by_title: bool) -> bool
- _try_search · function · L70-L78 — async def _try_search(provider: ProviderBase, title: str) -> Optional[Paper]
- resolve_abstract · function · L81-L137 — async def resolve_abstract( providers: List[ProviderBase], paper: Optional[Dict[str, Any]] = None, doi: Optional[str] = None, title: Optional[str] = None, timeout: float = DEFAULT_TIMEOUT, ) -> Dict[str, Any]
- enrich_abstracts · function · L140-L164 — async def enrich_abstracts( providers: List[ProviderBase], papers: List[Dict[str, Any]], timeout: float = DEFAULT_TIMEOUT, ) -> Dict[str, Any]
