# src/josc/api/state.py

- OfflineMiss · class · L20-L21 — class OfflineMiss(Exception)
- setup_state · function · L27-L47 — async def setup_state() -> None
- teardown_state · function · L50-L57 — async def teardown_state() -> None
- _providers · function · L60-L61 — def _providers()
- _store · function · L64-L65 — def _store()
- _cached · function · L68-L83 — async def _cached(key: Any, factory: Any, offline: bool = False) -> Any
- _flag · function · L89-L90 — def _flag(request: Request, name: str) -> bool
- _int · function · L93-L100 — def _int(request: Request, name: str, default: Optional[int] = None) -> Optional[int]
- _sources · function · L103-L110 — def _sources(request: Request) -> Optional[List[str]]
- _text · function · L113-L115 — def _text(request: Request, name: str) -> Optional[str]
- _identifier · function · L118-L122 — def _identifier(request: Request) -> str
