# tests/test_providers/test_pubmed.py

- _router · function · L69-L84 — def _router(esearch_payload, efetch_xml=ESEARCH_XML, captured=None)
- handler · function · L70-L82 — def handler(request)
- test_search_maps_articles_to_papers · function · L87-L109 — async def test_search_maps_articles_to_papers(make_fetcher)
- test_search_author_sends_author_term · function · L112-L123 — async def test_search_author_sends_author_term(make_fetcher)
- test_get_with_pmid_uses_efetch_directly · function · L126-L139 — async def test_get_with_pmid_uses_efetch_directly(make_fetcher)
- test_empty_idlist_returns_empty · function · L142-L148 — async def test_empty_idlist_returns_empty(make_fetcher)
- test_search_parses_mesh_keywords_and_publication_types · function · L210-L223 — async def test_search_parses_mesh_keywords_and_publication_types(make_fetcher): # PubMed ships MeSH headings, author keywords and publication types in the # same XML response; they were being thrown away.
- test_search_falls_back_to_vernacular_title · function · L226-L235 — async def test_search_falls_back_to_vernacular_title(make_fetcher)
