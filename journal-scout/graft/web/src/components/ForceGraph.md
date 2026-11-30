# web/src/components/ForceGraph.tsx

- SimNode · type · L20-L20 — type SimNode = GraphNode & SimulationNodeDatum;
- SimLink · type · L21-L24 — type SimLink = SimulationLinkDatum<SimNode> & { type: GraphEdge["type"]; weight: number; };
- Viewport · type · L26-L26 — type Viewport = { x: number; y: number; k: number };
- cssVar · function · L48-L51 — function cssVar(canvas: HTMLCanvasElement, name: string): string
- radius · function · L53-L57 — function radius(node: GraphNode): number
- truncate · function · L59-L61 — function truncate(text: string, max: number): string
- ForceGraph · function · L63-L533 — function ForceGraph({ nodes, edges, selectedId, onSelect, timeline = false, }: { nodes: GraphNode[]; edges: GraphEdge[]; selectedId: string | null; onSelect: (id: string) => void; timeline?: boolean; })
- resize · function · L141-L147 — resize = ()
- draw · function · L194-L279 — draw = ()
- isVisible · function · L217-L221 — isVisible = (node: SimNode)
- toGraphSpace · function · L320-L333 — toGraphSpace = (event: { clientX: number; clientY: number })
- hitTest · function · L335-L348 — hitTest = (event: { clientX: number; clientY: number }): SimNode | null
- handlePointerDown · function · L350-L372 — handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>)
- handlePointerMove · function · L374-L399 — handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>)
- handlePointerUp · function · L401-L411 — handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>)
- handleWheel · function · L413-L422 — handleWheel = (event: ReactWheelEvent<HTMLCanvasElement>)
- resetView · function · L424-L431 — resetView = ()
- zoomBy · function · L433-L440 — zoomBy = (factor: number)
