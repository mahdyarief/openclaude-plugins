#!/usr/bin/env python3
"""Deterministic FINER scoring for research-starter. Stdlib only.

usage: score.py <assessment.json> [--out report.md]
       score.py --selftest
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CRIT = ["F", "I", "N", "E", "R"]
# An unsupported statement is not primary evidence: it caps at 2 until a document or data backs it.
USER_SOURCES = ("user statement", "pernyataan pengguna")


def load_field(name):
    path = os.path.join(HERE, "..", "criteria", os.path.basename(name) + ".json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def rnd(x):
    # Scores are compared to thresholds as whole numbers: an average of 2 on the 0-3 scale is 66.67 and must meet 67.
    return int(x + 0.5)


def resolve_params(field, overrides):
    """Return (params, basis, errors). Non-default values need a basis."""
    errs, p, basis = [], {}, {}
    defs = field["parameters"]
    for k in overrides:
        if k not in defs:
            errs.append(f"{k}: parameter tidak dikenal")
    for k, d in defs.items():
        o = overrides.get(k)
        if o is None:
            p[k], basis[k] = d["default"], "bawaan"
            continue
        v, b = (o.get("value"), o.get("basis", "")) if isinstance(o, dict) else (o, "")
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            errs.append(f"{k}: nilai harus angka")
            continue
        if v != d["default"] and not str(b).strip():
            errs.append(f"{k}: nilai {v} berbeda dari bawaan {d['default']} tetapi tidak punya dasar")
        p[k], basis[k] = v, (str(b).strip() or "bawaan")
    if errs:
        return p, basis, errs
    w = [p["W_" + c] for c in CRIT]
    if abs(sum(w) - 100) > 1e-9:
        errs.append(f"jumlah bobot harus 100, sekarang {sum(w)}")
    for c in CRIT:
        if not 10 <= p["W_" + c] <= 40:
            errs.append(f"W_{c}: bobot harus 10-40")
    if not 33 <= p["T_LEMAH"] < p["T_KUAT"] <= 100:
        errs.append("ambang kriteria harus memenuhi 33 <= T_LEMAH < T_KUAT <= 100")
    if not 33 <= p["T_TOLAK"] < p["T_LANJUT"] <= 100:
        errs.append("ambang total harus memenuhi 33 <= T_TOLAK < T_LANJUT <= 100")
    if not 5 <= p["D_BOBOT"] <= 20:
        errs.append("D_BOBOT harus 5-20")
    if p["M_SETARA"] < 0:
        errs.append("M_SETARA tidak boleh negatif")
    return p, basis, errs


def score_candidate(field, cand):
    """Return (criterion scores 0-100, failed gate ids, low ask_user ids, errors)."""
    errs, per, gates, ask = [], {c: [] for c in CRIT}, [], []
    scores = cand.get("scores", {})
    known = {s["id"] for s in field["subcriteria"]}
    for k in scores:
        if k not in known:
            errs.append(f"{cand.get('id')}: sub-kriteria {k} tidak dikenal")
    for s in field["subcriteria"]:
        e = scores.get(s["id"])
        if not isinstance(e, dict):
            errs.append(f"{cand.get('id')}: {s['id']} belum dinilai")
            continue
        v = e.get("score")
        if isinstance(v, bool) or v not in (0, 1, 2, 3):
            errs.append(f"{cand.get('id')}: {s['id']} skor harus 0, 1, 2, atau 3")
            continue
        if v >= 2 and not (str(e.get("evidence", "")).strip() and str(e.get("source", "")).strip()):
            errs.append(f"{cand.get('id')}: {s['id']} skor {v} wajib punya evidence dan source")
        if v == 3 and str(e.get("source", "")).strip().lower().startswith(USER_SOURCES):
            errs.append(f"{cand.get('id')}: {s['id']} skor 3 tidak boleh hanya bersumber pernyataan pengguna; paling tinggi 2")
        per[s["criterion"]].append(v)
        if s.get("gate") and v == 0:
            gates.append(s["id"])
        if s.get("ask_user") and v <= 1:
            ask.append(s["id"])
    cs = {c: (100.0 * sum(v) / (3 * len(v)) if v else 0.0) for c, v in per.items()}
    return cs, gates, ask, errs


def total(cs, w):
    return sum(w[c] * cs[c] for c in CRIT) / 100.0


def decide(tot, cs, gates, p):
    weak = [c for c in CRIT if rnd(cs[c]) < p["T_LEMAH"]]
    strong = [c for c in CRIT if rnd(cs[c]) >= p["T_KUAT"]]
    if gates:
        d = "Tidak lanjut"
    elif rnd(tot) < p["T_TOLAK"]:
        d = "Tidak lanjut"
    elif rnd(tot) >= p["T_LANJUT"] and not weak:
        d = "Lanjut"
    else:
        d = "Lanjut dengan syarat"
    return d, strong, weak


def ranking(results, w):
    ok = [r for r in results if not r["gates"]]
    return [r["id"] for r in sorted(ok, key=lambda r: (-total(r["cs"], w), str(r["id"])))]


def shifted(w, c, delta):
    nk = min(100.0, max(0.0, w[c] + delta))
    rest = 100.0 - w[c]
    return {o: (nk if o == c else w[o] * (100.0 - nk) / rest) for o in CRIT}


def evaluate(field, data):
    p, basis, errs = resolve_params(field, data.get("parameters", {}))
    cands = data.get("candidates", [])
    if not cands:
        errs.append("tidak ada kandidat")
    if len({c.get("id") for c in cands}) != len(cands):
        errs.append("id kandidat harus unik")
    results = []
    for c in cands:
        cs, gates, ask, e = score_candidate(field, c)
        errs += e
        results.append({"id": c.get("id"), "title": c.get("title", ""), "cs": cs, "gates": gates, "ask": ask})
    if errs:
        return None, errs
    w = {c: p["W_" + c] for c in CRIT}
    for r in results:
        r["total"] = total(r["cs"], w)
        r["decision"], r["strong"], r["weak"] = decide(r["total"], r["cs"], r["gates"], p)
    base = ranking(results, w)
    for r in results:
        r["rank"] = base.index(r["id"]) + 1 if r["id"] in base else None
    by = {r["id"]: r for r in results}
    ties = [(a, b) for a, b in zip(base, base[1:]) if by[a]["total"] - by[b]["total"] < p["M_SETARA"]]
    sens = []
    for c in CRIT:
        for sign in (1, -1):
            sw = shifted(w, c, sign * p["D_BOBOT"])
            order = ranking(results, sw)
            dec = {r["id"]: decide(total(r["cs"], sw), r["cs"], r["gates"], p)[0] for r in results}
            flips = [i for i in dec if dec[i] != by[i]["decision"]]
            sens.append({"criterion": c, "delta": sign * p["D_BOBOT"], "order": order, "decisions": dec,
                         "rank_changed": order != base, "flips": flips})
    return {"params": p, "basis": basis, "results": results, "ranking": base, "ties": ties, "sensitivity": sens}, []


def render(field, data, out):
    name = {c: field["criteria"][c]["name"] for c in CRIT}
    p, res = out["params"], out["results"]
    L = ["# Hasil Penilaian Topik Penelitian", ""]
    if data.get("theme"):
        L += [f"Tema: {data['theme']}", ""]
    L += [f"Bidang: {field['label']}", "", "## Parameter", "", "| Parameter | Nilai | Bawaan | Dasar |", "|---|---|---|---|"]
    for k, d in field["parameters"].items():
        L.append(f"| `{k}` | {p[k]} | {d['default']} | {out['basis'][k]} |")
    L += ["", "## Matriks Keputusan", "", "| Kriteria | Bobot | " + " | ".join(str(r["id"]) for r in res) + " |",
          "|---|---|" + "---|" * len(res)]
    for c in CRIT:
        L.append(f"| {name[c]} | {p['W_' + c]} | " + " | ".join(str(rnd(r["cs"][c])) for r in res) + " |")
    L.append("| **Skor total** | 100 | " + " | ".join(f"**{rnd(r['total'])}**" for r in res) + " |")
    L.append("| Lolos syarat mutlak | | " + " | ".join("Tidak: " + ", ".join(r["gates"]) if r["gates"] else "Ya" for r in res) + " |")
    L.append("| Kekuatan | | " + " | ".join(", ".join(name[c] for c in r["strong"]) or "-" for r in res) + " |")
    L.append("| Kelemahan | | " + " | ".join(", ".join(name[c] for c in r["weak"]) or "-" for r in res) + " |")
    L.append("| Peringkat | | " + " | ".join(str(r["rank"]) if r["rank"] else "gugur" for r in res) + " |")
    L.append("| **Keputusan** | | " + " | ".join(r["decision"] for r in res) + " |")
    L += ["", "## Kandidat", ""]
    for r in res:
        L += [f"### {r['id']}. {r['title']}", "", f"- Keputusan: **{r['decision']}** (skor total {rnd(r['total'])})"]
        if r["gates"]:
            L.append("- Gagal syarat mutlak: " + ", ".join(r["gates"]))
        for c in r["weak"]:
            L.append(f"- Kelemahan {name[c]} ({rnd(r['cs'][c])}). Strategi: {field['criteria'][c]['strategy']}")
        if r["ask"]:
            L.append("- Perlu dipastikan peneliti (skor 0 atau 1): " + ", ".join(r["ask"]))
        L.append("")
    L += ["## Uji Sensitivitas", "", "| Perubahan bobot | Urutan peringkat | Peringkat berubah | Keputusan berubah |", "|---|---|---|---|"]
    for s in out["sensitivity"]:
        flips = "; ".join(f"{i}: {s['decisions'][i]}" for i in s["flips"]) or "Tidak"
        L.append(f"| {name[s['criterion']]} {s['delta']:+g} | {' > '.join(map(str, s['order'])) or '-'} | {'Ya' if s['rank_changed'] else 'Tidak'} | {flips} |")
    L.append("")
    L.append("Peringkat bergantung pada bobot." if any(s["rank_changed"] for s in out["sensitivity"]) else "Peringkat tidak berubah pada semua pergeseran bobot.")
    L.append("Keputusan bergantung pada bobot." if any(s["flips"] for s in out["sensitivity"]) else "Keputusan tidak berubah pada semua pergeseran bobot.")
    for a, b in out["ties"]:
        L.append(f"Kandidat {a} dan {b} setara: selisih skor total kurang dari {p['M_SETARA']}.")
    pic = data.get("picoc") or {}
    if pic or data.get("research_question"):
        L += ["", "## Pertanyaan Penelitian", ""]
        if pic:
            L += ["| Unsur | Isi |", "|---|---|"]
            L += [f"| {k.capitalize()} | {cell(pic[k])} |" for k in ("population", "intervention", "comparison", "outcome", "context") if pic.get(k)]
            L.append("")
        if data.get("research_question"):
            L.append(cell(data["research_question"]))
    return "\n".join(L) + "\n"


def cell(x):
    return str(x if x is not None else "").replace("|", "\\|").replace("\r", " ").replace("\n", " ").strip()


def worksheet(field, data, out):
    """The scoring worksheet: every sub-criterion with its score, evidence and source."""
    name = {c: field["criteria"][c]["name"] for c in CRIT}
    by = {r["id"]: r for r in out["results"]}
    L = ["# Kertas Kerja Penilaian Topik Penelitian", ""]
    if data.get("theme"):
        L += [f"Tema: {cell(data['theme'])}", ""]
    L += [f"Bidang: {field['label']}", ""]
    meta = dict(data.get("context") or {})
    for k in ("rater", "locked_at"):
        if data.get(k):
            meta[k] = data[k]
    if meta:
        L += ["| Hal | Isi |", "|---|---|"] + [f"| {cell(k)} | {cell(v)} |" for k, v in meta.items()] + [""]
    L += ["Skala: 0 tidak terpenuhi atau tanpa bukti; 1 sebagian atau asumsi; 2 bukti sekunder atau pernyataan peneliti; 3 bukti primer.",
          "G = syarat mutlak. P = hanya dapat dipastikan peneliti.", ""]
    for c in data.get("candidates", []):
        r = by[c["id"]]
        L += [f"## Kandidat {c['id']}. {cell(c.get('title', ''))}", ""]
        if c.get("question"):
            L += [f"Pertanyaan: {cell(c['question'])}", ""]
        for k in CRIT:
            L += [f"### {name[k]} (skor {rnd(r['cs'][k])})", "", "| ID | Sub-kriteria | Tanda | Skor | Bukti | Sumber |", "|---|---|---|---|---|---|"]
            for s in field["subcriteria"]:
                if s["criterion"] != k:
                    continue
                e = c["scores"][s["id"]]
                tag = " ".join(t for t, on in (("G", s.get("gate")), ("P", s.get("ask_user"))) if on)
                L.append(f"| {s['id']} | {s['text']} | {tag} | {e['score']} | {cell(e.get('evidence'))} | {cell(e.get('source'))} |")
            L.append("")
        L += [f"Skor total {rnd(r['total'])}. Keputusan: **{r['decision']}**.", ""]
    revs = data.get("revisions") or []
    if revs:
        L += ["## Revisi", "", "| Tanggal | Jenis | Perubahan | Alasan |", "|---|---|---|---|"]
        L += [f"| {cell(v.get('date'))} | {cell(v.get('kind'))} | {cell(v.get('what'))} | {cell(v.get('why'))} |" for v in revs if isinstance(v, dict)]
        L.append("")
    return "\n".join(L).rstrip() + "\n"


def selftest():
    field = load_field("digital")
    ids = [s["id"] for s in field["subcriteria"]]

    def cand(cid, v, **over):
        sc = {i: {"score": v, "evidence": "e", "source": "s"} for i in ids}
        for k, x in over.items():
            sc[k] = {"score": x, "evidence": "e", "source": "s"}
        return {"id": cid, "title": cid, "scores": sc}

    out, errs = evaluate(field, {"candidates": [cand("A", 2), cand("B", 3, E1=0), cand("C", 1)]})
    assert not errs, errs
    by = {r["id"]: r for r in out["results"]}
    assert by["A"]["decision"] == "Lanjut" and rnd(by["A"]["total"]) == 67
    assert by["B"]["decision"] == "Tidak lanjut" and by["B"]["gates"] == ["E1"] and by["B"]["rank"] is None
    assert by["C"]["decision"] == "Tidak lanjut" and rnd(by["C"]["total"]) == 33
    assert out["ranking"] == ["A", "C"]
    w = shifted({c: 20 for c in CRIT}, "F", 10)
    assert abs(sum(w.values()) - 100) < 1e-9 and w["F"] == 30
    _, errs = evaluate(field, {"parameters": {"W_F": 30, "W_I": 10}, "candidates": [cand("A", 2)]})
    assert any("dasar" in e for e in errs)
    _, errs = evaluate(field, {"parameters": {"W_F": {"value": 60, "basis": "B2"}, "W_I": {"value": 10, "basis": "B2"},
                                              "W_N": {"value": 10, "basis": "B2"}, "W_E": {"value": 10, "basis": "B2"},
                                              "W_R": {"value": 10, "basis": "B2"}}, "candidates": [cand("A", 2)]})
    assert any("10-40" in e for e in errs)
    bad = cand("A", 2)
    bad["scores"]["F2"] = {"score": 3}
    _, errs = evaluate(field, {"candidates": [bad]})
    assert any("evidence" in e for e in errs)
    usr = cand("A", 2)
    usr["scores"]["F7"] = {"score": 3, "evidence": "e", "source": "User statement, 2026-01-01"}
    _, errs = evaluate(field, {"candidates": [usr]})
    assert any("pernyataan pengguna" in e for e in errs)
    # Feasible 100, everything else 56: total 64 (conditional) reaches 69 (go) when Feasible gains weight.
    flip = cand("A", 2, I1=1, I2=1, N1=1, E1=1, E3=1, R1=1, R2=1, **{f"F{i}": 3 for i in range(1, 13)})
    o2, errs = evaluate(field, {"candidates": [flip]})
    assert not errs, errs
    assert o2["results"][0]["decision"] == "Lanjut dengan syarat"
    up = next(s for s in o2["sensitivity"] if s["criterion"] == "F" and s["delta"] > 0)
    assert up["flips"] == ["A"] and up["decisions"]["A"] == "Lanjut" and not up["rank_changed"]
    assert "Keputusan bergantung pada bobot." in render(field, {}, o2)
    d = {"candidates": [cand("A", 2)], "picoc": {"population": "p|q"}, "research_question": "rq?",
         "revisions": [{"date": "d", "kind": "skor", "what": "w", "why": "y"}]}
    d["candidates"][0]["scores"]["F2"] = {"score": 1, "evidence": "a|b\nc"}
    o3, errs = evaluate(field, d)
    assert not errs, errs
    ws = worksheet(field, d, o3)
    assert "| F1 |" in ws and "| G P |" in ws and "a\\|b c" in ws and "## Revisi" in ws
    assert ws.count("| F") == 12 and "p\\|q" in render(field, d, o3) and "rq?" in render(field, d, o3)
    assert "Matriks Keputusan" in render(field, {}, out)
    print("selftest ok")


def main():
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("assessment", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.assessment:
        ap.error("assessment.json diperlukan")
    with open(a.assessment, encoding="utf-8") as f:
        data = json.load(f)
    field = load_field(data.get("field", "digital"))
    out, errs = evaluate(field, data)
    if errs:
        print("Penilaian tidak sah:\n- " + "\n- ".join(errs), file=sys.stderr)
        sys.exit(1)
    report = render(field, data, out)
    dest = a.out or os.path.join(os.path.dirname(os.path.abspath(a.assessment)), "report.md")
    sheet = os.path.join(os.path.dirname(os.path.abspath(dest)), "kertas-kerja.md")
    for path, text in ((dest, report), (sheet, worksheet(field, data, out))):
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    print(report)
    print(f"Tersimpan: {dest}\nTersimpan: {sheet}")


if __name__ == "__main__":
    main()
