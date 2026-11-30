# tests/test_watches.py

- test_fingerprint_is_stable_across_dict_key_order · function · L5-L9 — def test_fingerprint_is_stable_across_dict_key_order()
- test_fingerprint_changes_when_query_changes · function · L12-L13 — def test_fingerprint_changes_when_query_changes()
- test_result_keys_prefers_doi_and_falls_back_to_title · function · L16-L23 — def test_result_keys_prefers_doi_and_falls_back_to_title()
- test_diff_results_returns_only_unseen_papers · function · L26-L33 — def test_diff_results_returns_only_unseen_papers()
- test_render_rss_escapes_markup · function · L36-L45 — def test_render_rss_escapes_markup()
- FakeStore · class · L48-L93 — class FakeStore
- __init__ · method · L50-L51 — def __init__(self)
- execute · method · L53-L93 — async def execute(self, sql, params)
- test_watch_schema_declares_the_table · function · L96-L98 — def test_watch_schema_declares_the_table()
- test_create_list_and_delete_round_trip · function · L101-L112 — async def test_create_list_and_delete_round_trip()
- test_check_watch_reports_only_new_papers_and_marks_them_seen · function · L115-L134 — async def test_check_watch_reports_only_new_papers_and_marks_them_seen()
- runner · function · L122-L126 — async def runner(_watch)
