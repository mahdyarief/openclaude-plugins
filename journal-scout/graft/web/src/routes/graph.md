# web/src/routes/graph.tsx

- nodeIdForPaper · function · L18-L23 — function nodeIdForPaper(paper: Paper): string
- identifierForNode · function · L25-L29 — function identifierForNode(node: GraphNode): string | null
- paperToNode · function · L31-L48 — function paperToNode(paper: Paper, kind: GraphNode["kind"]): GraphNode
- mergeExpanded · function · L50-L81 — function mergeExpanded( current: NetworkResponse, parentId: string, papers: Paper[], kind: GraphNode["kind"], ): NetworkResponse
- GraphPage · function · L83-L402 — function GraphPage()
- expand · function · L135-L165 — expand = async (kind: "references" | "citations")
