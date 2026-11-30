# src/josc/query_ast.py

- Condition · class · L24-L29 — class Condition
- CompiledQuery · class · L33-L38 — class CompiledQuery
- _clean · function · L41-L43 — def _clean(value: str) -> str
- _scoper_scopus · function · L46-L53 — def _scoper_scopus(field: str)
- _scoper_pubmed · function · L56-L63 — def _scoper_pubmed(field: str)
- _scoper_arxiv · function · L66-L72 — def _scoper_arxiv(field: str)
- _scoper_free_text · function · L75-L76 — def _scoper_free_text(field: str)
- parse_conditions · function · L98-L120 — def parse_conditions(raw: Optional[Iterable]) -> List[Condition]
- _join_operator · function · L123-L127 — def _join_operator(provider: str, operator: str) -> str: # Scopus spells negation as a two-token phrase.
- compile_conditions · function · L130-L159 — def compile_conditions( conditions: Sequence[Condition], provider: str ) -> CompiledQuery
