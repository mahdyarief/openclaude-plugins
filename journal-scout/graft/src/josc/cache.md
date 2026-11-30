# src/josc/cache.py

- TTLCache · class · L16-L127 — class TTLCache
- __init__ · method · L19-L33 — def __init__( self, ttl: float = DEFAULT_TTL_SECONDS, max_entries: int = DEFAULT_MAX_ENTRIES, clock: Callable[[], float] = time.monotonic, )
- ttl · method · L36-L37 — def ttl(self) -> float
- get · method · L39-L51 — def get(self, key: Any) -> Optional[Any]
- set · method · L53-L57 — def set(self, key: Any, value: Any) -> None
- _evict · method · L59-L71 — def _evict(self) -> None: # Prefer dropping already-expired entries; otherwise drop the one # closest to expiring so fresh entries survive.
- clear · method · L73-L83 — def clear(self, prefix: Optional[str] = None) -> int: # Counters are deliberately left intact so stats() keeps describing the # whole process lifetime rather than the current store contents.
- __len__ · method · L85-L86 — def __len__(self) -> int
- stats · method · L88-L100 — def stats(self) -> Dict[str, Any]
- info · method · L102-L127 — def info(self, prefix: Optional[str] = None, limit: int = 200) -> List[Dict[str, Any]]
- build_cache · function · L130-L134 — def build_cache(ttl: Optional[float]) -> Optional[TTLCache]
