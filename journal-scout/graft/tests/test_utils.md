# tests/test_utils.py

- test_normalize_doi_strips_prefixes · function · L11-L14 — def test_normalize_doi_strips_prefixes()
- test_normalize_doi_empty_is_none · function · L17-L19 — def test_normalize_doi_empty_is_none()
- test_normalize_title_drops_punctuation · function · L22-L24 — def test_normalize_title_drops_punctuation()
- test_strip_jats · function · L27-L29 — def test_strip_jats()
- test_first_of_unwraps_sequences · function · L32-L35 — def test_first_of_unwraps_sequences()
- test_first_of_passes_through_scalars · function · L38-L41 — def test_first_of_passes_through_scalars()
- test_parse_year_accepts_dates_and_ints · function · L44-L47 — def test_parse_year_accepts_dates_and_ints()
- test_parse_year_rejects_noise · function · L50-L53 — def test_parse_year_rejects_noise()
- test_parse_int_does_not_truncate_short_counters · function · L56-L60 — def test_parse_int_does_not_truncate_short_counters(): # A citation count like "42" must survive intact (unlike parse_year).
- test_parse_int_rejects_non_numeric · function · L63-L66 — def test_parse_int_rejects_non_numeric()
