# src/josc/scinet.py

- normalize_doi · function · L35-L40 — def normalize_doi(value: Optional[str]) -> Optional[str]
- page_url · function · L43-L45 — def page_url(doi: str) -> str: # Keep the slash and the usual DOI punctuation literal, as the site does.
- extract_pdf_url · function · L48-L54 — def extract_pdf_url(html: str, base_url: str = SCINET_BASE_URL) -> Optional[str]
- find_pdf_url · function · L57-L67 — async def find_pdf_url(fetcher: Any, doi: str) -> Optional[str]
