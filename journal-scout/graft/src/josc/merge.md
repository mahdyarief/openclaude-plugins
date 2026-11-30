# src/josc/merge.py

- dedup_key · function · L20-L24 — def dedup_key(paper: Paper) -> str
- _priority · function · L27-L32 — def _priority(sources: Sequence[str]) -> int
- _ranked · function · L35-L36 — def _ranked(a: Paper, b: Paper) -> "tuple[Paper, Paper]"
- _pick_text · function · L39-L40 — def _pick_text(preferred: Optional[str], fallback: Optional[str]) -> Optional[str]
- _merge_authors · function · L43-L52 — def _merge_authors(a: Paper, b: Paper) -> List[str]
- _longest · function · L55-L57 — def _longest(*values: Optional[str]) -> Optional[str]
- _union · function · L60-L67 — def _union(*lists: Sequence[str]) -> List[str]
- _union_paths · function · L70-L77 — def _union_paths(*lists: Sequence[Sequence[str]]) -> List[List[str]]
- _merge_citation_counts · function · L80-L85 — def _merge_citation_counts(*maps: Dict[int, int]) -> Dict[int, int]
- _merge_retracted · function · L88-L95 — def _merge_retracted(a: Optional[bool], b: Optional[bool]) -> Optional[bool]: # A retraction notice from any source is authoritative; absence of a flag # elsewhere must not clear it.
- _richest_retraction · function · L98-L104 — def _richest_retraction(left, right)
- merge_two · function · L107-L172 — def merge_two(a: Paper, b: Paper) -> Paper
- merge_papers · function · L175-L227 — def merge_papers(papers: List[Paper]) -> List[Paper]
- find · function · L184-L188 — def find(index: int) -> int
- union · function · L190-L193 — def union(left: int, right: int) -> None
