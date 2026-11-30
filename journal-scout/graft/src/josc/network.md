# src/josc/network.py

- node_id · function · L20-L33 — def node_id(paper: Paper) -> str
- _node · function · L35-L51 — def _node(paper: Paper, kind: str, explicit_id: Optional[str] = None) -> Dict[str, Any]
- _add_node · function · L53-L62 — def _add_node( nodes: Dict[str, Dict[str, Any]], paper: Paper, kind: str, explicit_id: Optional[str] = None, ) -> str
- _add_edge · function · L65-L71 — def _add_edge( edges: Dict[Tuple[str, str, str], int], source: str, target: str, kind: str, weight: int = 1 ) -> None
- _record_keys · function · L74-L87 — def _record_keys(paper: Paper) -> List[str]
- _is_mergeable_key · function · L90-L98 — def _is_mergeable_key(key: str) -> bool
- _key_rank · function · L101-L110 — def _key_rank(key: str) -> Tuple[int, str]
- _canonical_ids · function · L113-L158 — def _canonical_ids(papers: Sequence[Paper]) -> Dict[int, str]
- find · function · L124-L131 — def find(key: str) -> str
- union · function · L133-L136 — def union(left: str, right: str) -> None
- _record_quality · function · L161-L166 — def _record_quality(paper: Paper) -> Tuple[int, int, int]
- _representatives · function · L169-L179 — def _representatives( papers: Sequence[Paper], canonical: Dict[int, str] ) -> Dict[str, Paper]
- _assign_communities · function · L182-L229 — def _assign_communities( nodes: Dict[str, Dict[str, Any]], edges: Sequence[Dict[str, Any]], max_iterations: int = 20, ) -> int
- build_network · function · L232-L396 — def build_network( seed: Paper, references: Sequence[Paper], citations: Sequence[Paper], citing_references: Optional[Dict[str, Sequence[Paper]]] = None, max_nodes: int = 200, cocitation_min_weight: int = 2, cocitation_max_edges: int = 300, reference_references: Optional[Dict[str, Sequence[Paper]]] = None, ) -> Dict[str, Any]
- to_graphml · function · L399-L439 — def to_graphml( network: Dict[str, Any], directed: bool = True, graph_id: str = "citation-network" ) -> str
