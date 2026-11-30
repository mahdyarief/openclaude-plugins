# src/josc/watch_diff.py

- watch_fingerprint · function · L16-L30 — def watch_fingerprint( query: str, author: Optional[str], sources: Optional[List[str]], filters: Optional[Dict[str, Any]], ) -> str
- _paper_key · function · L33-L37 — def _paper_key(paper: Dict[str, Any]) -> str
- result_keys · function · L40-L42 — def result_keys(results: Sequence[Dict[str, Any]]) -> Set[str]
- diff_results · function · L45-L49 — def diff_results( previous: Set[str], current: Sequence[Dict[str, Any]] ) -> List[Dict[str, Any]]
- render_rss · function · L52-L73 — def render_rss(title: str, link: str, items: Sequence[Dict[str, Any]]) -> str
