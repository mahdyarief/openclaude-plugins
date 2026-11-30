# src/josc/fulltext.py

- tokenize · function · L17-L20 — def tokenize(text: str) -> List[str]
- _paper_tokens · function · L23-L31 — def _paper_tokens(paper: Dict[str, Any]) -> List[str]
- build_index · function · L34-L39 — def build_index(papers: Sequence[Dict[str, Any]]) -> Dict[str, List[int]]
- search_index · function · L42-L63 — def search_index( index: Dict[str, List[int]], papers: Sequence[Dict[str, Any]], query: str, ) -> List[Dict[str, Any]]
