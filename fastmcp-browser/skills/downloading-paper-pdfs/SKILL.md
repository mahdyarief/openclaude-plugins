---
name: downloading-paper-pdfs
description: Use when a list of papers (DOIs or landing URLs) needs full-text PDFs fetched through the user's real browser with the mcp__fastmcp-browser__* tools — e.g. full-text retrieval for a systematic review, or when direct HTTP/curl gets 403, Cloudflare, or bot challenges. Covers publisher URL patterns (ACM, JMIR, PMC, IOS Press/Sage, SciTePress, Springer), the browser_download → Downloads → ledger loop, validation, and cleanup.
---

# Downloading paper PDFs through the browser

Publishers block scripted HTTP (403, Cloudflare "Just a moment...", PMC
proof-of-work). The user's real browser passes those checks, and
`browser_download` saves into the browser's download folder (usually
`~/Downloads`). The job is: build the PDF URL, download, validate, match the
file to a record, copy it into the project, clean up.

Only use routes the user is entitled to: open access, the publisher's own free
PDF, or the user's institutional session. Do not use shadow libraries.

## Before the first download

1. Ask the user to turn off **"Ask where to save each file before
   downloading"** (`chrome://settings/downloads`). With it on, every
   `browser_download` stops at a Save dialog and the batch stalls.
2. Open one landing page of each publisher in a tab first
   (`browser_open` → `browser_wait_for dom_stable`). That passes the bot check
   and sets cookies; later downloads from the same site then work.
3. Test **one** download per publisher, then check the file before sending a
   batch. A failed download lands as `*.htm`, an empty file, or a
   `Unconfirmed *.crdownload`.

## Publisher patterns (verified)

| Publisher (DOI prefix) | PDF URL | Saved as | Notes |
|---|---|---|---|
| ACM DL (`10.1145`) | `https://dl.acm.org/doi/pdf/<doi>?download=true` | `<suffix>.pdf`, e.g. `3832783.3834459.pdf` | Open a `dl.acm.org/doi/<doi>` page once to pass Cloudflare. |
| JMIR (`10.2196`) | `https://<journal>.jmir.org/<year>/<issue>/e<n>/PDF` | `<journal>-<year>-<issue>-e<n>.pdf` | Uppercase `/PDF`. Lowercase `/pdf` returns an empty `pdf.htm`. |
| PMC | value of `meta[name=citation_pdf_url]` on the article page | last path segment | Open the PDF URL in a tab once (proof-of-work page), then `browser_download` works. Title `This article will be available in PMC on <date>` = embargo, not open access. |
| IOS Press (`10.3233`) | `https://journals.sagepub.com/doi/pdf/<doi>?download=true` | `<SUFFIX>.pdf`, e.g. `SHTI260257.pdf` | `ebooks.iospress.nl` has no PDF link any more; Sage hosts it. Open one Sage URL in a tab first (Cloudflare). |
| SciTePress (`10.5220`) | `https://www.scitepress.org/Papers/<year>/<id>/<id>.pdf`, `id = int(first 8 digits of the DOI suffix)` | `<id>.pdf` | `10.5220/0015024800004018` → id `150248`. The landing-page button is behind a captcha; the direct URL is not. |
| Springer (`10.1007`) | `https://link.springer.com/content/pdf/<doi>.pdf` | `<suffix>.pdf` | Paywalled items come back as an HTML page (`*.htm` containing "Access this article"). |

Many PDF URLs share a page for several records: read the needed hrefs in one
`browser_evaluate` with same-origin `fetch` + `DOMParser` from a tab on that
site, instead of navigating to each page.

Known dead ends: Zenodo may answer `403 unusual traffic`; Thieme direct PDF
URLs return HTML; SciTePress landing pages need a captcha. Hand those to the
user. An OpenAlex/Unpaywall "OA URL" can point to the wrong publisher —
check that the landing page is actually the record's article.

## Batch loop

1. `browser_download { url, tabId }` once per PDF (one call per file; there is
   no bulk call). Send a publisher's batch in parallel only after its test
   file validated.
2. Validate each new file: starts with `%PDF-` (a few publishers prepend a
   newline — strip leading whitespace before checking) and is larger than
   ~10 KB.
3. Match file → record by the filename rule in the table. When the name says
   nothing (PMC, Springer), keep an explicit `{filename: id}` map. For a
   derived URL (SciTePress id, guessed pattern), confirm a title keyword in the
   PDF text before accepting it.
4. Copy into the project as `<id>.pdf`, update the ledger row
   (status, source URL, bytes, timestamp). Never overwrite an existing `<id>.pdf`
   silently.
5. Clean up: delete a Downloads file only when it is byte-identical (SHA-256) to
   a file already in the project. Leave everything else in Downloads alone —
   it is the user's folder.

`scripts/match_downloads.py` does steps 2–5:

```sh
python -I scripts/match_downloads.py --ledger status.csv --pdf-dir pdf \
    [--downloads ~/Downloads] [--map extra-map.json] [--cleanup] [--dry-run]
```

It reads ledger columns `id`, `doi`, `status` (status `pdf` = already have it),
matches by the rules above plus `--map`, validates, copies, updates the ledger,
and with `--cleanup` removes Downloads copies that are now identical to a
project file. It prints what it matched, skipped, and deleted.

## Reporting

- Report counts per publisher and what stays missing, with the reason
  (embargo, paywall, captcha, blocked).
- Record the retrieval route per file in the ledger; a review's methods may
  summarise it, but the log must stay accurate.
- Mark preprints (`preprints.jmir.org/.../accepted/pdf`, arXiv) as preprints.
