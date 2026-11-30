# src/josc/consensus_key.py

- next_key · function · L27-L36 — async def next_key(keys: Optional[List[str]] = None) -> Optional[str]
- reset_key_index · function · L39-L41 — def reset_key_index() -> None
- mask_key · function · L44-L50 — def mask_key(key: str) -> str
- verify_consensus_key · function · L53-L80 — async def verify_consensus_key( key: str, client: Optional[httpx.AsyncClient] = None ) -> Dict[str, Any]
- write_consensus_key · function · L83-L99 — def write_consensus_key( key: str, config_path: Optional[Path] = None ) -> Path
- rotate_consensus_key · function · L102-L128 — async def rotate_consensus_key( new_key: str, client: Optional[httpx.AsyncClient] = None, config_path: Optional[Path] = None, ) -> Dict[str, Any]
