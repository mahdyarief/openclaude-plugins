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
            order = ranking(results, shifted(w, c, sign * p["D_BOBOT"]))
            sens.append({"criterion": c, "delta": sign * p["D_BOBOT"], "order": order, "changed": order != base})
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
    L += ["## Uji Sensitivitas", "", "| Perubahan bobot | Urutan peringkat | Peringkat berubah |", "|---|---|---|"]
    for s in out["sensitivity"]:
        L.append(f"| {name[s['criterion']]} {s['delta']:+g} | {' > '.join(map(str, s['order'])) or '-'} | {'Ya' if s['changed'] else 'Tidak'} |")
    changed = any(s["changed"] for s in out["sensitivity"])
    L += ["", "Peringkat bergantung pada bobot." if changed else "Peringkat tidak berubah pada semua pergeseran bobot."]
    for a, b in out["ties"]:
        L.append(f"Kandidat {a} dan {b} setara: selisih skor total kurang dari {p['M_SETARA']}.")
    return "\n".join(L) + "\n"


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
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        f.write(report)
    print(report)
    print(f"Tersimpan: {dest}")


if __name__ == "__main__":
    main()
