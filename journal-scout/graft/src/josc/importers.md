# src/josc/importers.py

- _make_record · function · L27-L56 — def _make_record( title: str = "", authors: list[str] | None = None, year: object = None, venue: str | None = None, doi: str | None = None, abstract: str | None = None, url: str | None = None, citation_count: object = None, ) -> dict
- _extension_format · function · L59-L65 — def _extension_format(filename: str | None) -> str | None
- detect_format · function · L75-L93 — def detect_format(filename: str | None, content: str) -> str
- _parse_ris · function · L101-L132 — def _parse_ris(content: str) -> list[dict]
- _bib_fields · function · L140-L177 — def _bib_fields(entry: str) -> dict[str, str]
- _parse_bibtex · function · L180-L200 — def _parse_bibtex(content: str) -> list[dict]
- _parse_enw · function · L206-L243 — def _parse_enw(content: str) -> list[dict]
- _split_authors · function · L265-L266 — def _split_authors(value: str | None) -> list[str]
- _csv_record · function · L269-L276 — def _csv_record(row: dict) -> dict
- _parse_csv · function · L279-L292 — def _parse_csv(content: str) -> list[dict]
- _parse_ciw · function · L301-L339 — def _parse_ciw(content: str) -> list[dict]
- _parse_txt · function · L342-L348 — def _parse_txt(content: str) -> list[dict]
- parse_import · function · L361-L370 — def parse_import(content: str, fmt: str | None = None) -> list[dict]
