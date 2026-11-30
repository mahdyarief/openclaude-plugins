# web/src/components/PaperTable.tsx

- SortKey · type · L6-L6 — type SortKey = "year" | "title" | "authors" | "venue" | "type" | "citations";
- PaperRow · type · L8-L8 — type PaperRow = { paper: Paper; key: string };
- authorSummary · function · L10-L14 — function authorSummary(authors: string[]): string
- compare · function · L16-L31 — function compare(a: Paper, b: Paper, key: SortKey): number
- SortHeader · function · L33-L77 — function SortHeader({ label, sortKey, activeKey, direction, onSort, className, }: { label: string; sortKey: SortKey; activeKey: SortKey | null; direction: "asc" | "desc"; onSort: (key: SortKey) => void; className?: string; })
- PaperTable · function · L79-L340 — function PaperTable({ rows, selectedIds, onToggle, onOpen, activeKey, }: { rows: PaperRow[]; selectedIds: Set<string>; onToggle: (key: string) => void; onOpen: (paper: Paper) => void; activeKey?: string | null; })
- handleSort · function · L104-L115 — function handleSort(key: SortKey)
