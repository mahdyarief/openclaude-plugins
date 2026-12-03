#!/usr/bin/env python3
"""Deterministic scoring for thesis-check (dsrm). Stdlib only.

usage: score.py <check.json> [--out report.md]
       score.py --selftest
"""
import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
VAL = {"terpenuhi": 1.0, "sebagian": 0.5, "tidak_ada": 0.0}
NA = "tidak_berlaku"
LABEL = {"terpenuhi": "Terpenuhi", "sebagian": "Sebagian", "tidak_ada": "Tidak ada", NA: "Tidak berlaku"}
CLAIM_LABEL = {"ok": "Didukung", "lunakkan": "Perlu dilunakkan", "melebihi": "Melebihi bukti"}


def load_criteria():
    with open(os.path.join(HERE, "..", "criteria", "dsrm.json"), encoding="utf-8") as f:
        return json.load(f)


def norm(s):
    # Quotes are matched after folding whitespace, case and typographic quotes/dashes, which copy-paste often changes.
    s = s.translate(str.maketrans("‘’“”–—", "''\"\"--"))
    s = re.sub(r"(?m)^\s*>\s?", "", s)  # Markdown blockquote markers split a quoted title across lines
    return re.sub(r"\s+", " ", s).strip().lower()


MIN_QUOTE_WORDS = 4  # a one- or two-word quote matches almost any manuscript, so it proves nothing


def quote_short(quote):
    return len(re.sub(r"\.\.\.|…", " ", str(quote)).split()) < MIN_QUOTE_WORDS


def quote_found(quote, text):
    parts = [p for p in re.split(r"\.\.\.|…", str(quote)) if p.strip()]
    return bool(parts) and all(norm(p) in text for p in parts)


def rnd(x):
    return int(x + 0.5)


def claim_verdict(crit, c, demo_status):
    rule = crit["claims"][c["type"]]
    if "min_level" in rule:
        lv = c.get("level")
        if lv >= rule["min_level"]:
            return "ok"
        return "lunakkan" if lv >= rule.get("soften_level", 99) else "melebihi"
    if c["type"] == "keberadaan":
        # An existence claim rests on the demonstration, so it cannot outrank that row.
        return "ok" if c.get("supported") and demo_status != "tidak_ada" else "melebihi"
    return "ok" if c.get("supported") else "melebihi"


def evaluate(crit, data, text):
    """Return (result, errors). text is the normalised manuscript."""
    errs = []
    kind = data.get("kind", "artikel")
    if kind not in ("artikel", "proposal"):
        errs.append("kind harus 'artikel' atau 'proposal'")

    groups = [g["id"] for g in crit["groups"]]
    weights, wbasis = {}, {}
    over = data.get("weights") or {}
    for k in over:
        if k not in groups:
            errs.append(f"weights.{k}: kriteria tidak dikenal")
    for g in groups:
        o = over.get(g)
        v, b = (o.get("value"), str(o.get("basis", "")).strip()) if isinstance(o, dict) else (1 if o is None else o, "")
        if isinstance(v, bool) or not isinstance(v, (int, float)) or v <= 0:
            errs.append(f"weights.{g}: bobot harus angka lebih dari 0")
            v = 1
        if v != 1 and not b:
            errs.append(f"weights.{g}: bobot {v} berbeda dari bawaan (setara) tetapi tidak punya dasar")
        weights[g], wbasis[g] = v, b or "bawaan (setara)"

    ctype = data.get("contribution_type")
    if ctype not in crit["contribution_types"]:
        errs.append("contribution_type harus salah satu dari: " + ", ".join(crit["contribution_types"]))

    given = data.get("rows") or {}
    known = {r["id"] for r in crit["rows"]}
    for rid in given:
        if rid not in known:
            errs.append(f"{rid}: baris tidak dikenal")

    rows = {}
    for r in crit["rows"]:
        rid = r["id"]
        if kind == "proposal" and r.get("proposal_na"):
            rows[rid] = {"status": NA, "reason": "proposal: belum ada hasil"}
            continue
        if kind == "artikel" and r.get("proposal_only"):
            rows[rid] = {"status": NA, "reason": "artikel: hanya diperiksa pada proposal"}
            continue
        if r.get("derived"):
            rows[rid] = {"status": None}
            continue
        e = given.get(rid)
        if not isinstance(e, dict):
            errs.append(f"{rid}: belum dinilai")
            continue
        st = e.get("status")
        if st not in LABEL:
            errs.append(f"{rid}: status harus salah satu dari {', '.join(LABEL)}")
            continue
        if st == NA:
            if r.get("scored") is not False:
                errs.append(f"{rid}: baris ini tidak boleh 'tidak_berlaku'")
            elif not str(e.get("reason", "")).strip():
                errs.append(f"{rid}: 'tidak_berlaku' butuh alasan (reason)")
        if st in ("terpenuhi", "sebagian"):
            if not str(e.get("quote", "")).strip() or not str(e.get("location", "")).strip():
                errs.append(f"{rid}: status '{st}' butuh kutipan (quote) dan lokasi (location)")
            elif quote_short(e["quote"]):
                errs.append(f"{rid}: kutipan minimal {MIN_QUOTE_WORDS} kata")
            elif not quote_found(e["quote"], text):
                errs.append(f"{rid}: kutipan tidak ditemukan di naskah")
        if st in ("sebagian", "tidak_ada") and not (str(e.get("weakness", "")).strip() and str(e.get("fix", "")).strip()):
            errs.append(f"{rid}: status '{st}' butuh kelemahan (weakness) dan perbaikan (fix)")
        rows[rid] = dict(e)

    claims = []
    raw = data.get("claims") or []
    if kind == "artikel" and not raw:
        errs.append("claims: artikel harus punya setidaknya satu klaim yang diperiksa")
    for i, c in enumerate(raw if kind == "artikel" else [], 1):
        tag = f"claims[{i}]"
        if not isinstance(c, dict) or c.get("type") not in crit["claims"]:
            errs.append(f"{tag}: type harus salah satu dari {', '.join(crit['claims'])}")
            continue
        if not str(c.get("quote", "")).strip() or not str(c.get("location", "")).strip():
            errs.append(f"{tag}: butuh kutipan (quote) dan lokasi (location)")
            continue
        if quote_short(c["quote"]):
            errs.append(f"{tag}: kutipan minimal {MIN_QUOTE_WORDS} kata")
        elif not quote_found(c["quote"], text):
            errs.append(f"{tag}: kutipan tidak ditemukan di naskah")
        if "min_level" in crit["claims"][c["type"]]:
            lv = c.get("level")
            if isinstance(lv, bool) or lv not in (0, 1, 2, 3):
                errs.append(f"{tag}: level harus 0, 1, 2, atau 3")
                continue
        elif not isinstance(c.get("supported"), bool):
            errs.append(f"{tag}: supported harus true atau false")
            continue
        if not str(c.get("basis", "")).strip():
            errs.append(f"{tag}: butuh dasar penilaian (basis)")
        claims.append(dict(c))
    if errs:
        return None, errs

    demo = rows["N9"]["status"]
    for c in claims:
        c["verdict"] = claim_verdict(crit, c, demo)
    if rows["E10"]["status"] is None:
        ok = sum(c["verdict"] == "ok" for c in claims)
        # A claim that only needs softer wording is a partial miss, not a failed one.
        st = "terpenuhi" if ok == len(claims) else "tidak_ada" if all(c["verdict"] == "melebihi" for c in claims) else "sebagian"
        rows["E10"] = {"status": st, "weakness": "" if st == "terpenuhi" else f"{len(claims) - ok} dari {len(claims)} klaim tidak didukung bukti yang cukup", "fix": "" if st == "terpenuhi" else "Lihat tabel klaim"}

    notes = []
    if ctype in ("rutin", "tidak_dinyatakan"):
        notes.append("Naskah tidak menyatakan apa yang baru dari solusi atau konteksnya (desain rutin), sehingga kontribusi tidak dapat berstatus 'Terpenuhi'.")
        if rows["N11"]["status"] == "terpenuhi":
            rows["N11"]["status"] = "sebagian"
            rows["N11"]["weakness"] = "Kebaruan solusi atau konteks tidak dinyatakan"
            rows["N11"]["fix"] = "Nyatakan apa yang baru: solusinya, konteksnya, atau keduanya"

    by_id = {r["id"]: r for r in crit["rows"]}
    counted = lambda rid: by_id[rid].get("scored") is not False and rows[rid]["status"] != NA
    gscore = {}
    for g in groups:
        vals = [VAL[rows[r["id"]]["status"]] for r in crit["rows"] if r["group"] == g and counted(r["id"])]
        gscore[g] = sum(vals) / len(vals) * 100 if vals else None
    live = [g for g in groups if gscore[g] is not None]
    rubric = {}
    for item in crit.get("rubric", {}).get("items", []):
        vals = [VAL[rows[i]["status"]] for i in item["rows"] if counted(i)]
        rubric[item["id"]] = sum(vals) / len(vals) * 100 if vals else None
    total = sum(weights[g] * gscore[g] for g in live) / sum(weights[g] for g in live)

    gates = [r["id"] for r in crit["rows"] if r.get("gate") and rows[r["id"]]["status"] == "tidak_ada"]
    missing = [rid for rid in rows if counted(rid) and rows[rid]["status"] == "tidak_ada"]
    excess = [c for c in claims if c["verdict"] == "melebihi"]
    # Verdict follows the lecture material: aligned only when every element is connected. No numeric threshold.
    verdict = "Tidak selaras" if gates else "Selaras" if not missing and not excess else "Selaras sebagian"
    return {"kind": kind, "rows": rows, "claims": claims, "gscore": gscore, "weights": weights,
            "wbasis": wbasis, "total": rnd(total), "gates": gates, "missing": missing, "verdict": verdict,
            "notes": notes, "ctype": ctype, "counted": counted, "rubric": rubric}, []


def cell(x):
    return str(x or "").replace("|", "\\|").replace("\n", " ").strip()


def version():
    try:
        with open(os.path.join(HERE, "..", "..", "..", ".claude-plugin", "plugin.json"), encoding="utf-8") as f:
            return json.load(f)["version"]
    except (OSError, KeyError, ValueError):
        return "?"


def render(crit, data, res):
    rows, by_id = res["rows"], {r["id"]: r for r in crit["rows"]}
    n = lambda pre, st=None: sum(1 for i in rows if i.startswith(pre) and res["counted"](i) and (st is None or rows[i]["status"] == st))
    o = [f"# Pemeriksaan Keselarasan DSRM: {cell(data.get('title', 'tanpa judul'))}", ""]
    o += ["| | |", "|---|---|", f"| Putusan | **{res['verdict']}** |", f"| Skor | {res['total']} dari 100 |",
          f"| Jenis naskah | {res['kind']} |",
          f"| Simpul terpenuhi | {n('N', 'terpenuhi')} dari {n('N')} |",
          f"| Sambungan utuh | {n('E', 'terpenuhi')} dari {n('E')} |"]
    if res["kind"] == "artikel":
        o.append(f"| Klaim didukung bukti | {sum(c['verdict'] == 'ok' for c in res['claims'])} dari {len(res['claims'])} |")
    o.append(f"| Jenis kontribusi | {res['ctype']}: {crit['contribution_types'][res['ctype']]} |")
    if data.get("entry_point"):
        o.append(f"| Titik masuk riset | {cell(data['entry_point'])} |")
    o.append("")
    if res["gates"]:
        o += [f"Sambungan inti putus ({', '.join(res['gates'])}), sehingga putusannya \"Tidak selaras\" berapa pun skornya.", ""]
    o += [x for note in res["notes"] for x in (note, "")]

    # Repairs are ordered by DSRM stage: each stage rests on the one before it, so the earliest broken stage comes first.
    gstage = {g["id"]: g["stage"] for g in crit["groups"]}
    grank = {g["id"]: (g["stage"], g.get("rank", 1)) for g in crit["groups"]}  # rank orders criteria inside one stage
    todo = sorted((i for i in rows if res["counted"](i) and rows[i]["status"] != "terpenuhi"), key=lambda i: grank[by_id[i]["group"]])
    first = gstage[by_id[todo[0]]["group"]] if todo else None
    start = f"tahap {first} ({crit['stages'][first - 1]})" if todo else ""
    o += ["## Langkah berikutnya", ""]
    if res["verdict"] == "Tidak selaras":
        o.append(f"Jangan lanjut ke penulisan hasil atau pengiriman. Kembali ke {start}, tahap paling awal yang bermasalah, lalu kerjakan tahap berikutnya secara berurutan karena tiap tahap bergantung pada tahap sebelumnya. Periksa ulang setelah perbaikan.")
    elif res["verdict"] == "Selaras sebagian":
        o.append(f"Rantainya belum utuh. Perbaiki mulai dari {start} mengikuti rencana perbaikan di bawah, lalu periksa ulang sebelum melanjutkan.")
    else:
        o.append("Naskah selaras. " + ("Lanjut ke pelaksanaan: bangun artefak, lalu demonstrasi dan evaluasi sesuai rencana di Bab 3." if res["kind"] == "proposal" else "Lanjut ke penyuntingan akhir dan pengiriman.")
                 + (" Butir berstatus \"Sebagian\" di rencana perbaikan layak diperkuat lebih dulu." if todo else ""))
    o.append("")

    order = res["gates"] + [i for i in res["missing"] if i not in res["gates"]] + [i for i in rows if res["counted"](i) and rows[i]["status"] == "sebagian"]
    if order:
        o += ["## Perbaikan yang paling berpengaruh", ""]
        o += [f"{k}. **{by_id[i]['name']}** ({i}): {cell(rows[i].get('fix'))}" for k, i in enumerate(order[:3], 1)]
        o.append("")

    o += ["## Skor per kriteria", "", "| Kriteria | Skor | Bobot | Dasar bobot |", "|---|---|---|---|"]
    for g in crit["groups"]:
        s = res["gscore"][g["id"]]
        o.append(f"| {g['id']}. {g['name']} | {'tidak dihitung' if s is None else rnd(s)} | {res['weights'][g['id']]} | {cell(res['wbasis'][g['id']])} |")
    o.append("")

    rb = crit.get("rubric")
    if rb:
        o += [f"## Perkiraan menurut {rb['name']}", "",
              "Skor rubrik dihitung dari baris yang sama dengan skala alat ini (Terpenuhi 100, Sebagian 50, Tidak ada 0). Skala ini belum dikalibrasi ke skala penilai manusia, jadi jangan dibandingkan dengan batas lulus. Pakai untuk melihat rubrik mana yang paling lemah.", "",
              "| Rubrik | Skor | Baris |", "|---|---|---|"]
        for item in rb["items"]:
            s = res["rubric"][item["id"]]
            o.append(f"| {item['id']}. {item['name']} | {'tidak dihitung' if s is None else rnd(s)} | {', '.join(i for i in item['rows'] if res['counted'](i))} |")
        o += ["", f"Dasar pemetaan: {rb['basis']}. Aspek formal (tata tulis, referensi, identitas pengusul) tidak dinilai di sini.", ""]

    if todo:
        o += ["## Rencana perbaikan per tahap DSRM", "", "Kerjakan dari atas ke bawah.", ""]
        for n, name in enumerate(crit["stages"], 1):
            ids = [i for i in todo if gstage[by_id[i]["group"]] == n]
            if not ids:
                continue
            o += [f"### Tahap {n}. {name}", ""]
            o += [f"- {g['name']}: {g['next']}" for g in sorted(crit["groups"], key=lambda g: grank[g["id"]]) if g["stage"] == n and any(by_id[i]["group"] == g["id"] for i in ids)]
            o += ["", "| ID | Yang diperbaiki | Status | Perbaikan |", "|---|---|---|---|"]
            o += [f"| {i} | {by_id[i]['name']} | {LABEL[rows[i]['status']]} | {cell(rows[i].get('fix'))} |" for i in ids]
            o.append("")

    for g in crit["groups"]:
        o += [f"## {g['id']}. {g['name']}", "", "| ID | Yang diperiksa | Status | Kutipan dan lokasi | Kelemahan | Perbaikan |", "|---|---|---|---|---|---|"]
        for r in crit["rows"]:
            if r["group"] != g["id"]:
                continue
            e = rows[r["id"]]
            q = f"\"{cell(e['quote'])}\" ({cell(e.get('location'))})" if e.get("quote") else cell(e.get("reason"))
            o.append(f"| {r['id']} | {r['name']} | {LABEL[e['status']]} | {q} | {cell(e.get('weakness'))} | {cell(e.get('fix'))} |")
        o.append("")

    if res["claims"]:
        o += ["## Klaim dan buktinya", "", "| Klaim | Lokasi | Jenis | Bukti | Hasil | Dasar penilaian |", "|---|---|---|---|---|---|"]
        for c in res["claims"]:
            ev = f"B{c['level']}" if "level" in c else ("ada" if c.get("supported") else "tidak ada")
            o.append(f"| \"{cell(c['quote'])}\" | {cell(c['location'])} | {c['type']} | {ev} | {CLAIM_LABEL[c['verdict']]} | {cell(c['basis'])} |")
        o += ["", "Tingkat bukti: " + "; ".join(crit["levels"]) + ".", ""]

    o += ["## Ringkasan menurut tujuh pedoman Hevner dkk. (2004)", "", "| Pedoman | Baris | Status |", "|---|---|---|"]
    for h in crit["hevner"]:
        st = ", ".join(f"{i} {LABEL[rows[i]['status']].lower()}" for i in h["rows"])
        o.append(f"| {h['id']}. {h['name']}{' (' + h['note'] + ')' if h.get('note') else ''} | {', '.join(h['rows'])} | {st} |")
    o += ["", "## Batasan", "",
          "- Ini bantuan telaah dari satu kali pemeriksaan, bukan penilaian yang tervalidasi terhadap penelaah manusia.",
          "- Pemeriksa hanya membaca naskah. Kebaruan terhadap literatur di luar naskah dan kebenaran angka tidak diperiksa.",
          "- Bobot bawaan setara. Ambang tingkat bukti per jenis klaim adalah keputusan desain alat ini.",
          "", f"Dibuat dengan thesis-check {version()}.", ""]
    return "\n".join(o)


def selftest():
    crit = load_criteria()
    text = norm("Kalimat bukti ada di sini. Akurasi model 0,93 tercapai pada uji.")

    def base():
        rows = {r["id"]: {"status": "terpenuhi", "quote": "Kalimat bukti ada di", "location": "Bab 1"} for r in crit["rows"] if not r.get("derived")}
        return {"kind": "artikel", "contribution_type": "perbaikan", "rows": rows,
                "claims": [{"type": "kinerja", "quote": "Akurasi model 0,93 tercapai", "location": "Hasil", "level": 2, "basis": "ada baseline"}]}

    r, e = evaluate(crit, base(), text)
    assert not e and r["total"] == 100 and r["verdict"] == "Selaras", (e, r)
    out = render(crit, base(), r)
    assert "Lanjut ke penyuntingan akhir" in out and "Rencana perbaikan" not in out

    d = base(); d["rows"]["E8"] = {"status": "tidak_ada", "weakness": "w", "fix": "f"}
    r, e = evaluate(crit, d, text)
    assert not e and r["verdict"] == "Tidak selaras" and r["gates"] == ["E8"]
    out = render(crit, d, r)
    assert "Kembali ke tahap 5 (Evaluasi)" in out and "### Tahap 5. Evaluasi" in out

    d = base(); d["rows"]["N3"] = {"status": "sebagian", "quote": "Kalimat bukti ada di", "location": "x", "weakness": "w", "fix": "f"}
    r, e = evaluate(crit, d, text)
    assert not e and r["verdict"] == "Selaras" and rnd(r["gscore"]["K3"]) == 75 and r["total"] == 97

    d = base(); d["rows"]["N1"]["quote"] = "kalimat yang tidak ada"
    assert any("tidak ditemukan" in x for x in evaluate(crit, d, text)[1])

    assert quote_found("Judul yang panjang", norm("> Judul yang\n> panjang"))

    d = base(); d["rows"]["N1"]["quote"] = "Kalimat bukti ... di sini"
    assert not evaluate(crit, d, text)[1]

    d = base(); d["rows"]["N1"]["quote"] = "Kalimat bukti"
    assert any("minimal 4 kata" in x for x in evaluate(crit, d, text)[1])

    d = base(); d["rows"]["N2"] = {"status": NA, "reason": "x"}
    assert any("tidak boleh" in x for x in evaluate(crit, d, text)[1])

    d = base(); d["claims"][0].update(type="dampak", level=2)
    r, e = evaluate(crit, d, text)
    assert not e and r["claims"][0]["verdict"] == "lunakkan" and r["rows"]["E10"]["status"] == "sebagian" and r["verdict"] == "Selaras"

    d = base(); d["claims"][0]["level"] = 1
    r, e = evaluate(crit, d, text)
    assert r["claims"][0]["verdict"] == "melebihi" and r["rows"]["E10"]["status"] == "tidak_ada" and r["verdict"] == "Selaras sebagian"

    d = base(); d["contribution_type"] = "rutin"
    r, e = evaluate(crit, d, text)
    assert r["rows"]["N11"]["status"] == "sebagian" and r["notes"]

    d = base(); d["kind"] = "proposal"; d["claims"] = []
    r, e = evaluate(crit, d, text)
    assert not e and r["rows"]["E9"]["status"] == "terpenuhi" and r["rows"]["E10"]["status"] == NA and r["total"] == 100
    d["rows"]["P1"] = {"status": "tidak_ada", "weakness": "w", "fix": "f"}
    r, e = evaluate(crit, d, text)
    assert not e and "P1" in r["missing"] and rnd(r["gscore"]["K5"]) == 67 and rnd(r["rubric"]["R2"]) == 88
    assert evaluate(crit, base(), text)[0]["rows"]["P1"]["status"] == NA  # artikel: proposal-only row is not judged
    out = render(crit, d, r)
    assert "| R2. Memberikan solusi | 88 |" in out and "| R3. Memberikan rekomendasi | 100 | N11, E9 |" in out

    d = base(); d["weights"] = {"K6": 2}
    assert any("dasar" in x for x in evaluate(crit, d, text)[1])
    d["weights"] = {"K6": {"value": 2, "basis": "rubrik dosen"}}; d["rows"]["N10"] = {"status": "tidak_ada", "weakness": "w", "fix": "f"}
    r, e = evaluate(crit, d, text)
    assert not e and r["total"] == rnd((7 * 100 + 2 * 200 / 3) / 9)
    print("selftest ok")


def main():
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("check", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.check:
        ap.error("butuh path check.json")
    with open(a.check, encoding="utf-8") as f:
        data = json.load(f)
    base = os.path.dirname(os.path.abspath(a.check))
    src = data.get("manuscript_text")
    if not src:
        sys.exit("manuscript_text: path teks naskah wajib diisi, supaya kutipan dapat dicocokkan")
    with open(os.path.join(base, src), encoding="utf-8") as f:
        text = norm(f.read())
    crit = load_criteria()
    res, errs = evaluate(crit, data, text)
    if errs:
        print("Pemeriksaan belum dapat dihitung:", file=sys.stderr)
        for x in errs:
            print(" - " + x, file=sys.stderr)
        sys.exit(1)
    out = a.out or os.path.join(base, "report.md")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(render(crit, data, res))
    print(f"{res['verdict']} | skor {res['total']} | {out}")


if __name__ == "__main__":
    main()
