# src/josc/pdf_tool.py

- root_paths · function · L66-L77 — def root_paths(root_uris: List[str]) -> List[Path]
- local_pdf_dir · function · L80-L95 — def local_pdf_dir(save_dir: Optional[str], root_uris: List[str]) -> Path
- _quote · function · L98-L99 — def _quote(text: str) -> str
- get_pdf · function · L102-L149 — async def get_pdf( arguments: Dict[str, Any], providers: List[Any], transport: str, root_uris: Optional[List[str]] = None, base_url: Optional[str] = None, ) -> Dict[str, Any]
- public_base_url · function · L152-L162 — def public_base_url(headers: Dict[str, str]) -> Optional[str]
