# web/src/hooks/useSearchController.ts

- SearchSort · type · L7-L7 — type SearchSort = "relevance" | "citations" | "year" | "title";
- SearchOrder · type · L8-L8 — type SearchOrder = "asc" | "desc";
- splitSources · function · L10-L17 — function splitSources(value: string | undefined): string[]
- useSearchController · function · L19-L329 — function useSearchController()
- toggleSelected · function · L48-L55 — function toggleSelected(key: string)
- selectAll · function · L57-L60 — function selectAll()
- selectCited · function · L62-L72 — function selectCited()
- clearSelection · function · L74-L76 — function clearSelection()
- resetFilters · function · L78-L92 — function resetFilters()
- run · function · L110-L128 — async function run(term: string, options: SearchOptions)
- loadCached · function · L132-L152 — async function loadCached(searchId: string)
- addCondition · function · L154-L159 — function addCondition()
- updateCondition · function · L161-L167 — function updateCondition(index: number, patch: Partial<SearchCondition>)
- removeCondition · function · L169-L173 — function removeCondition(index: number)
- submit · function · L175-L196 — async function submit(event: React.FormEvent)
- SearchController · type · L331-L331 — type SearchController = ReturnType<typeof useSearchController>;
