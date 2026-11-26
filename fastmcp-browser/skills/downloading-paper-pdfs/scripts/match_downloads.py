"""Match browser-downloaded paper PDFs to ledger records, copy them in, update the ledger, clean up.

Ledger: CSV with at least `id`, `doi`, `status` (status "pdf" = already have the PDF).
Usage:
  python -I match_downloads.py --ledger status.csv --pdf-dir pdf [--downloads ~/Downloads]
                               [--map extra.json] [--cleanup] [--dry-run]
--map is a JSON object {"<downloaded filename>": "<record id>"} for files whose name
does not follow a publisher rule (PMC, Springer, ...).
"""
import argparse, csv, datetime, hashlib, json, os, re, shutil


def doi_names(doi):
    """Filenames a browser download of this DOI is saved under (see SKILL.md table)."""
    doi = doi.strip().lower()
    if "/" not in doi:
        return []
    prefix, suffix = doi.split("/", 1)
    names = [suffix + ".pdf"]                       # ACM, Springer: <suffix>.pdf
    if prefix == "10.3233":                         # IOS Press via Sage: SHTI260257.pdf
        names.append(suffix.upper() + ".pdf")
    if prefix == "10.5220" and re.fullmatch(r"\d{16}", suffix):   # SciTePress: <int(first 8)>.pdf
        names.append(str(int(suffix[:8])) + ".pdf")
    return names


def jmir_number(doi):
    m = re.fullmatch(r"10\.2196/(\d+)", doi.strip().lower())
    return m.group(1) if m else None


def is_pdf(path):
    try:
        with open(path, "rb") as fh:
            head = fh.read(1024).lstrip()
        return head.startswith(b"%PDF-") and os.path.getsize(path) > 10_000
    except OSError:
        return False


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ledger", required=True)
    ap.add_argument("--pdf-dir", required=True)
    ap.add_argument("--downloads", default=os.path.expanduser("~/Downloads"))
    ap.add_argument("--map", help="JSON {filename: id}")
    ap.add_argument("--cleanup", action="store_true", help="delete Downloads files identical to a project PDF")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    with open(a.ledger, encoding="utf-8-sig") as fh:
        rows = list(csv.DictReader(fh))
    fields = list(rows[0].keys())
    lower = {f.lower(): f for f in os.listdir(a.downloads) if os.path.isfile(os.path.join(a.downloads, f))}

    want = {}                                       # filename -> id
    if a.map:
        with open(a.map, encoding="utf-8") as fh:
            want.update(json.load(fh))
    for r in rows:
        if r.get("status") == "pdf" or not r.get("doi"):
            continue
        for n in doi_names(r["doi"]):
            if n.lower() in lower:
                want.setdefault(lower[n.lower()], r["id"])
        j = jmir_number(r["doi"])
        if j:
            for low, real in lower.items():
                if low.endswith("-e" + j + ".pdf"):
                    want.setdefault(real, r["id"])

    by_id = {r["id"]: r for r in rows}
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    added, skipped = [], []
    for fname, rid in want.items():
        src = os.path.join(a.downloads, fname)
        dst = os.path.join(a.pdf_dir, rid + ".pdf")
        if rid not in by_id:
            skipped.append((fname, rid, "id not in ledger")); continue
        if not is_pdf(src):
            skipped.append((fname, rid, "not a valid PDF")); continue
        if os.path.exists(dst) and sha(dst) != sha(src):
            skipped.append((fname, rid, "different file already at " + dst)); continue
        if not a.dry_run:
            shutil.copy2(src, dst)
            row = by_id[rid]
            row["status"] = "pdf"
            for k, v in (("url", "browser-download:" + fname), ("http", "200"),
                         ("byte", str(os.path.getsize(dst))), ("waktu", now)):
                if k in row:
                    row[k] = v
        added.append((rid, fname))

    if added and not a.dry_run:
        with open(a.ledger, "w", encoding="utf-8", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=fields)
            w.writeheader(); w.writerows(rows)

    deleted = []
    if a.cleanup:
        sizes = {}
        for f in os.listdir(a.pdf_dir):
            p = os.path.join(a.pdf_dir, f)
            if f.lower().endswith(".pdf") and os.path.isfile(p):
                sizes.setdefault(os.path.getsize(p), []).append(p)
        for real in lower.values():
            p = os.path.join(a.downloads, real)
            cands = sizes.get(os.path.getsize(p))
            if cands and any(sha(c) == sha(p) for c in cands):
                deleted.append(real)
                if not a.dry_run:
                    os.remove(p)

    print(f"added {len(added)}:", ", ".join(f"{i}<-{f}" for i, f in added))
    for s in skipped:
        print("skipped:", *s)
    if a.cleanup:
        print(f"deleted from downloads {len(deleted)}")
    if a.dry_run:
        print("(dry run: nothing written)")


if __name__ == "__main__":
    main()
