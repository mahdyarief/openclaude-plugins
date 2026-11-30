# web/src/components/PaperDrawer.tsx

- RelationKind · type · L9-L9 — type RelationKind = "related" | "citations";
- identifierFor · function · L25-L32 — function identifierFor(paper: Paper): { identifier: string; source?: string } | null
- Field · function · L34-L43 — function Field({ label, children }: { label: string; children: React.ReactNode })
- PaperDrawer · function · L45-L477 — function PaperDrawer({ paper, onClose, }: { paper: Paper | null; onClose: () => void; })
- loadDetail · function · L81-L95 — async function loadDetail()
- toggleRelations · function · L97-L118 — async function toggleRelations(kind: RelationKind)
- copyDoi · function · L120-L129 — async function copyDoi()
