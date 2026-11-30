# src/josc/landscape.py

- _tokens · function · L29-L32 — def _tokens(text: Optional[str]) -> List[str]
- _document_terms · function · L35-L41 — def _document_terms(paper: Paper) -> List[str]
- _tfidf · function · L44-L62 — def _tfidf(docs: Sequence[List[str]]) -> List[Dict[str, float]]
- _dot · function · L65-L68 — def _dot(a: Dict[str, float], b: Dict[str, float]) -> float
- _mean_vector · function · L71-L80 — def _mean_vector(vectors: List[Dict[str, float]]) -> Dict[str, float]
- _assign · function · L83-L92 — def _assign(vectors: List[Dict[str, float]], centroids: List[Dict[str, float]]) -> List[int]
- _kmeans · function · L95-L124 — def _kmeans(vectors: List[Dict[str, float]], k: int) -> List[int]
- _ctfidf_label · function · L127-L141 — def _ctfidf_label(member_terms: List[List[str]], all_cluster_terms: List[Counter[str]], top_n: int = 3) -> str
- _gram · function · L144-L145 — def _gram(vectors: List[Dict[str, float]]) -> List[List[float]]
- _power_iteration · function · L148-L160 — def _power_iteration(matrix: List[List[float]], iterations: int = 100) -> tuple[List[float], float]
- _coordinates · function · L163-L186 — def _coordinates(vectors: List[Dict[str, float]]) -> List[tuple[float, float]]
- _top · function · L189-L190 — def _top(counter: Counter[str], limit: int = 5) -> List[str]
- _node_id · function · L193-L200 — def _node_id(paper: Paper, index: int) -> str
- _default_clusters · function · L203-L206 — def _default_clusters(n: int) -> int
- _edges · function · L209-L225 — def _edges(vectors: List[Dict[str, float]], labels: List[int], threshold: float = 0.05) -> List[Dict[str, Any]]
- build_landscape · function · L228-L295 — def build_landscape(papers: Iterable[Paper], n_clusters: Optional[int] = None) -> Dict[str, Any]
