# web/src/routes/metrics.tsx

- MetricCard · type · L17-L17 — type MetricCard = { key: string; label: string; hint: string };
- MetricsQuery · type · L19-L26 — type MetricsQuery = { author?: string; query?: string; limitPerSource?: number; yearFrom?: number; yearTo?: number; mode?: "basic" | "extended"; };
- MetricGroup · function · L67-L101 — function MetricGroup({ title, cards, data, }: { title: string; cards: MetricCard[]; data: MetricsResponse; })
- CitationsByYearTable · function · L103-L139 — function CitationsByYearTable({ data }: { data: MetricsResponse })
- MetricsPage · function · L141-L326 — function MetricsPage()
- submit · function · L153-L175 — async function submit(event: React.FormEvent)
