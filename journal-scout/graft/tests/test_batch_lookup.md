# tests/test_batch_lookup.py

- BatchProvider · class · L6-L27 — class BatchProvider(ProviderBase)
- __init__ · method · L9-L15 — def __init__(self, papers, batches=None)
- _get_many_impl · method · L17-L23 — async def _get_many_impl(self, identifiers)
- get · method · L25-L27 — async def get(self, identifier)
- BrokenProvider · class · L30-L34 — class BrokenProvider(ProviderBase)
- get · method · L33-L34 — async def get(self, identifier)
- test_batch_lookup_uses_single_batch_call · function · L37-L49 — async def test_batch_lookup_uses_single_batch_call()
- test_batch_lookup_falls_back_to_per_identifier_get · function · L52-L58 — async def test_batch_lookup_falls_back_to_per_identifier_get()
- test_batch_lookup_reports_missing_and_errors · function · L61-L69 — async def test_batch_lookup_reports_missing_and_errors()
- test_batch_lookup_preserves_request_order_and_dedups · function · L72-L80 — async def test_batch_lookup_preserves_request_order_and_dedups()
- test_batch_lookup_skips_enrichers_and_honours_sources · function · L83-L96 — async def test_batch_lookup_skips_enrichers_and_honours_sources()
- test_batch_lookup_matches_identifiers_case_insensitively · function · L99-L104 — async def test_batch_lookup_matches_identifiers_case_insensitively()
