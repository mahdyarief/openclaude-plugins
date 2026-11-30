# tests/test_config.py

- _write_config · function · L6-L9 — def _write_config(tmp_path, data)
- test_api_key_prefers_env · function · L12-L16 — def test_api_key_prefers_env(monkeypatch, tmp_path)
- test_api_key_falls_back_to_file · function · L19-L23 — def test_api_key_falls_back_to_file(monkeypatch, tmp_path)
- test_api_key_missing_raises · function · L26-L35 — def test_api_key_missing_raises(monkeypatch, tmp_path)
- test_openalex_api_key_prefers_env · function · L38-L42 — def test_openalex_api_key_prefers_env(monkeypatch, tmp_path)
- test_openalex_api_key_falls_back_to_file · function · L45-L49 — def test_openalex_api_key_falls_back_to_file(monkeypatch, tmp_path)
- test_polite_email_default · function · L52-L56 — def test_polite_email_default(monkeypatch, tmp_path)
- test_cache_ttl_prefers_env · function · L59-L63 — def test_cache_ttl_prefers_env(monkeypatch, tmp_path)
- test_cache_ttl_falls_back_to_file · function · L66-L70 — def test_cache_ttl_falls_back_to_file(monkeypatch, tmp_path)
- test_cache_ttl_default_when_unset · function · L73-L77 — def test_cache_ttl_default_when_unset(monkeypatch, tmp_path)
- test_cache_ttl_invalid_falls_back_to_default · function · L80-L84 — def test_cache_ttl_invalid_falls_back_to_default(monkeypatch, tmp_path)
