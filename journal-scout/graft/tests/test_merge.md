# tests/test_merge.py

- test_dedup_key_prefers_doi · function · L10-L12 — def test_dedup_key_prefers_doi()
- test_dedup_key_falls_back_to_title · function · L15-L17 — def test_dedup_key_falls_back_to_title()
- test_merge_two_takes_max_citations_and_unions_sources · function · L20-L27 — def test_merge_two_takes_max_citations_and_unions_sources()
- test_merge_papers_dedups_and_sorts · function · L30-L39 — def test_merge_papers_dedups_and_sorts()
- test_merge_prefers_higher_ranked_source_not_argument_order · function · L42-L48 — def test_merge_prefers_higher_ranked_source_not_argument_order(): # Even when the weaker source is passed first, scopus (rank 0) must win.
- test_merge_unions_authors_without_duplicates · function · L51-L55 — def test_merge_unions_authors_without_duplicates()
- test_merge_authors_dedups_case_and_punctuation · function · L58-L63 — def test_merge_authors_dedups_case_and_punctuation()
- test_merge_prefers_longest_abstract · function · L66-L69 — def test_merge_prefers_longest_abstract()
- test_merge_keeps_enrichment_fields_from_whichever_source_has_them · function · L72-L95 — def test_merge_keeps_enrichment_fields_from_whichever_source_has_them(): # Enrichment fields arrive from different providers: a retraction flag and a # percentile only from OpenAlex, topics and keywords only from PubMed. The # merge must not drop the one that the preferred record lacks.
- test_merge_unions_topics_and_keeps_true_retraction_flag · function · L98-L103 — def test_merge_unions_topics_and_keeps_true_retraction_flag()
- test_merge_folds_doiless_record_into_its_doi_twin_by_title_author · function · L106-L114 — def test_merge_folds_doiless_record_into_its_doi_twin_by_title_author(): # The arxiv copy lacks a DOI but shares title+first author with the # DOI-bearing record, so it must fold in instead of appearing twice.
- test_merge_folds_doiless_records_by_title_author_without_year · function · L117-L123 — def test_merge_folds_doiless_records_by_title_author_without_year(): # No year on either side: the (title, first-author) fallback still merges.
- test_merge_keeps_consensus_annotations · function · L126-L143 — def test_merge_keeps_consensus_annotations()
