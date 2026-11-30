# src/josc/metrics.py

- h_index · function · L14-L23 — def h_index(counts: Sequence[int]) -> int
- i10_index · function · L26-L28 — def i10_index(counts: Sequence[int]) -> int
- g_index · function · L31-L40 — def g_index(counts: Sequence[int]) -> int
- citation_velocity · function · L43-L58 — def citation_velocity( papers: Iterable[Paper], current_year: Optional[int] = None ) -> Optional[float]
- e_index · function · L61-L74 — def e_index(counts: Sequence[int]) -> float
- awcr · function · L77-L86 — def awcr(papers: Iterable[Paper], current_year: Optional[int] = None) -> float
- aw_index · function · L89-L91 — def aw_index(papers: Iterable[Paper], current_year: Optional[int] = None) -> float
- _unique_authors · function · L94-L95 — def _unique_authors(papers: Sequence[Paper]) -> Set[str]
- hc_index · function · L98-L111 — def hc_index( counts: Sequence[int], papers: Sequence[Paper], current_year: Optional[int] = None, recent_years: int = 5, ) -> int
- hI_index · function · L114-L125 — def hI_index(papers: Iterable[Paper]) -> float
- hI_norm · function · L128-L138 — def hI_norm(papers: Iterable[Paper]) -> int
- hm_index · function · L141-L159 — def hm_index(papers: Iterable[Paper]) -> float
- citations_by_year · function · L162-L191 — def citations_by_year(papers: Iterable[Paper]) -> List[Dict[str, Any]]
- compute_metrics · function · L194-L254 — def compute_metrics( papers: Iterable[Paper], current_year: Optional[int] = None, mode: str = "basic", recent_years: int = 5, ) -> Dict[str, Any]
