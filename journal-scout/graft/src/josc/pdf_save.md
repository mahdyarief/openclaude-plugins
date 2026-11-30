# src/josc/pdf_save.py

- pdf_filename · function · L26-L36 — def pdf_filename(identifier: str, requested: Optional[str] = None) -> str
- save_pdf · function · L39-L44 — def save_pdf(data: bytes, directory: Path, filename: str) -> Path
- _cache_key · function · L47-L48 — def _cache_key(identifier: str) -> str
- remember · function · L51-L58 — def remember(identifier: str, result: Dict[str, Any]) -> None
- recall · function · L61-L69 — def recall(identifier: str) -> Optional[Dict[str, Any]]
- clear_cache · function · L72-L73 — def clear_cache() -> None
- download_url · function · L76-L78 — def download_url(base_url: str, identifier: str, filename: str) -> str
- public_metadata · function · L81-L87 — def public_metadata(result: Dict[str, Any]) -> Dict[str, Any]
