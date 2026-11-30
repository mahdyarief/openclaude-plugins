# src/josc/csl.py

- CSLStyleError · class · L15-L16 — class CSLStyleError(ValueError)
- _split_name · function · L19-L25 — def _split_name(name: str) -> Dict[str, str]
- paper_to_csl · function · L28-L48 — def paper_to_csl(paper: Dict[str, Any]) -> Dict[str, Any]
- _resolve_style · function · L103-L118 — def _resolve_style(style: Any) -> Dict[str, Any]
- _format_author · function · L121-L135 — def _format_author(author: Dict[str, str], style: Dict[str, Any]) -> str
- _format_authors · function · L138-L152 — def _format_authors(item: Dict[str, Any], style: Dict[str, Any]) -> str
- _wrap · function · L155-L160 — def _wrap(value: str, template: str, default: str) -> str
- render_csl · function · L163-L191 — def render_csl(papers: Sequence[Dict[str, Any]], style: Any) -> str
