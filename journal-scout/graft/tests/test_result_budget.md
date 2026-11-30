# tests/test_result_budget.py

- _paper · function · L6-L19 — def _paper(i: int, abstract_chars: int = 20) -> dict
- _payload · function · L22-L27 — def _payload(n: int, abstract_chars: int = 20) -> dict
- test_finalize_projects_requested_fields · function · L30-L39 — def test_finalize_projects_requested_fields()
- test_finalize_keeps_unknown_field_as_none · function · L42-L44 — def test_finalize_keeps_unknown_field_as_none()
- test_finalize_leaves_small_payload_untouched · function · L47-L51 — def test_finalize_leaves_small_payload_untouched()
- test_finalize_shrinks_oversized_payload_under_budget · function · L54-L64 — def test_finalize_shrinks_oversized_payload_under_budget()
- test_finalize_cuts_results_when_minimal_fields_still_too_large · function · L67-L81 — def test_finalize_cuts_results_when_minimal_fields_still_too_large()
- test_finalize_prefers_keeping_all_titles_over_abstracts · function · L84-L91 — def test_finalize_prefers_keeping_all_titles_over_abstracts()
- test_finalize_does_not_mutate_input · function · L94-L98 — def test_finalize_does_not_mutate_input()
- test_search_schemas_advertise_fields · function · L101-L104 — def test_search_schemas_advertise_fields()
