# src/josc/pdf_links.py

- _attrs · function · L42-L46 — def _attrs(tag: str) -> dict
- _dedupe · function · L49-L55 — def _dedupe(urls: List[str]) -> List[str]
- crossref_pdf_links · function · L58-L71 — def crossref_pdf_links(message: dict) -> List[str]
- landing_pdf_links · function · L74-L85 — def landing_pdf_links(page_html: str, base_url: str) -> List[str]
- _doi_path · function · L88-L89 — def _doi_path(doi: str) -> str
- find_crossref_pdf_links · function · L92-L103 — async def find_crossref_pdf_links(fetcher: Any, doi: str) -> List[str]
- find_landing_pdf_links · function · L106-L125 — async def find_landing_pdf_links(fetcher: Any, doi: str, use_curl: bool = False) -> List[str]
