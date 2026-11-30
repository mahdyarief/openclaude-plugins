# web/src/routes/pdf.tsx

- ScinetMode · type · L21-L21 — type ScinetMode = "default" | "on" | "off";
- Row · type · L23-L29 — type Row = { identifier: string; state: "queued" | "loading" | "ready" | "error"; result?: PdfDownload; objectUrl?: string; error?: string; };
- parseIdentifiers · function · L32-L48 — function parseIdentifiers(text: string): string[]
- formatSize · function · L50-L54 — function formatSize(bytes: number): string
- saveBlob · function · L56-L64 — function saveBlob(url: string, filename: string)
- PdfPage · function · L77-L318 — function PdfPage()
- update · function · L99-L101 — function update(index: number, patch: Partial<Row>)
- submit · function · L103-L156 — async function submit(event: React.FormEvent)
- worker · function · L122-L146 — async function worker()
