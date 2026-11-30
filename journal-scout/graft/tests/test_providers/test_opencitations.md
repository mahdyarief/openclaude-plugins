# tests/test_providers/test_opencitations.py

- _payload · function · L11-L12 — def _payload(name)
- _router · function · L15-L34 — def _router(index=None, meta=None, crossref=None)
- handler · function · L19-L32 — def handler(request)
- test_references_falls_back_to_crossref_for_unmatched_metadata · function · L37-L66 — async def test_references_falls_back_to_crossref_for_unmatched_metadata()
- test_citations_maps_meta_record_to_paper · function · L69-L94 — async def test_citations_maps_meta_record_to_paper()
- test_empty_index_result_returns_no_papers · function · L97-L108 — async def test_empty_index_result_returns_no_papers()
- test_unsupported_identifier_scheme_makes_no_request · function · L111-L122 — async def test_unsupported_identifier_scheme_makes_no_request()
- test_limit_truncates_records_before_resolution · function · L125-L137 — async def test_limit_truncates_records_before_resolution()
- test_split_pids_parses_space_separated_string · function · L140-L149 — def test_split_pids_parses_space_separated_string()
- test_pid_normalizes_bare_doi_and_omid · function · L152-L158 — def test_pid_normalizes_bare_doi_and_omid()
