# tests/test_history.py

- FakeStore · class · L10-L16 — class FakeStore
- __init__ · method · L11-L12 — def __init__(self)
- record_search · method · L14-L16 — async def record_search(self, query, **kwargs)
- _fingerprint · function · L19-L36 — def _fingerprint(**overrides)
- test_fingerprint_is_stable_for_identical_parameters · function · L39-L40 — def test_fingerprint_is_stable_for_identical_parameters()
- test_fingerprint_ignores_source_order · function · L43-L46 — def test_fingerprint_ignores_source_order()
- test_fingerprint_changes_when_a_filter_changes · function · L49-L51 — def test_fingerprint_changes_when_a_filter_changes()
- test_fingerprint_changes_when_topic_filter_changes · function · L54-L55 — def test_fingerprint_changes_when_topic_filter_changes()
- test_remember_forwards_the_fingerprint_to_the_store · function · L58-L73 — async def test_remember_forwards_the_fingerprint_to_the_store(monkeypatch)
