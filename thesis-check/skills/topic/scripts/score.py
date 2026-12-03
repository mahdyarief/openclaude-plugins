#!/usr/bin/env python3
"""Deterministic FINER scoring for thesis-check (topic). Stdlib only.

usage: score.py <assessment.json> [--out report.md]
       score.py --selftest
"""
import argparse
import json
import os
import re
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
    if not isinstance(cands, list) or not all(isinstance(c, dict) and str(c.get("id") or "").strip() for c in cands):
        return None, errs + ["candidates harus daftar objek yang masing-masing punya id"]
    if len({c.get("id") for c in cands}) != len(cands):
        errs.append("id kandidat harus unik")
    results = []
    for c in cands:
        cs, gates, ask, e = score_candidate(field, c)
        errs += e + check_narrative(data, c)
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
    return "\n".join(L + footer()) + "\n"


def cell(x):
    return str(x if x is not None else "").replace("|", "\\|").replace("\r", " ").replace("\n", " ").strip()


URL = "https://github.com/mahdyarief/openclaude-plugins/tree/main/thesis-check"
NARR = ["ringkasan", "latar_belakang", "masalah_cakupan", "data", "rancangan", "evaluasi", "jadwal", "kebaruan", "etika", "langkah", "referensi"]
PICOC = ["population", "intervention", "comparison", "outcome", "context"]
LABEL = {"duration": "Durasi", "team": "Tim", "budget": "Anggaran", "target_publication": "Target publikasi"}


def version():
    try:
        with open(os.path.join(HERE, "..", "..", "..", ".claude-plugin", "plugin.json"), encoding="utf-8") as f:
            return " v" + json.load(f)["version"]
    except (OSError, ValueError, KeyError):
        return ""


def footer():
    return ["", "---", "", f"Dibuat dengan [thesis-check]({URL}){version()}: penilaian topik penelitian dengan kerangka FINER + PICOC."]


def check_narrative(data, c):
    """A candidate with a narrative gets a feasibility study; its parts must be complete so every study has the same outline."""
    n, errs, cid = c.get("narrative"), [], c.get("id")
    if n is None:
        return errs
    if not isinstance(n, dict):
        return [f"{cid}: narrative harus objek"]
    for k in NARR:
        v = n.get(k)
        if not isinstance(v, str) or not v.strip():
            errs.append(f"{cid}: narrative.{k} belum diisi")
            continue
        fence = False
        for line in v.splitlines():
            if line.lstrip().startswith("```"):
                fence = not fence
            elif not fence and line.startswith("#"):
                errs.append(f"{cid}: narrative.{k} tidak boleh memuat judul; kerangka ditetapkan skrip")
                break
    v = n.get("verdict") if isinstance(n.get("verdict"), dict) else {}
    for k in CRIT:
        if not str(v.get(k, "")).strip():
            errs.append(f"{cid}: narrative.verdict.{k} belum diisi")
    pic = c.get("picoc") or data.get("picoc") or {}
    for k in PICOC:
        if not str(pic.get(k, "")).strip():
            errs.append(f"{cid}: picoc.{k} belum diisi")
    if not str(c.get("research_question") or data.get("research_question") or "").strip():
        errs.append(f"{cid}: research_question belum diisi")
    return errs


def sheet(field, c, r, h):
    """Worksheet tables for one candidate: every sub-criterion with its score, evidence and source."""
    name = {k: field["criteria"][k]["name"] for k in CRIT}
    L = ["Skala: 0 tidak terpenuhi atau tanpa bukti; 1 sebagian atau asumsi; 2 bukti sekunder atau pernyataan peneliti; 3 bukti primer.",
         "G = syarat mutlak. P = hanya dapat dipastikan peneliti.", ""]
    for k in CRIT:
        L += [f"{h} {name[k]} (skor {rnd(r['cs'][k])})", "", "| ID | Sub-kriteria | Tanda | Skor | Bukti | Sumber |", "|---|---|---|---|---|---|"]
        for s in field["subcriteria"]:
            if s["criterion"] != k:
                continue
            e = c["scores"][s["id"]]
            tag = " ".join(t for t, on in (("G", s.get("gate")), ("P", s.get("ask_user"))) if on)
            L.append(f"| {s['id']} | {s['text']} | {tag} | {e['score']} | {cell(e.get('evidence'))} | {cell(e.get('source'))} |")
        L.append("")
    return L


def kajian(field, data, out, c):
    """The topic feasibility assessment for one candidate (not a feasibility or pilot study). The outline is fixed here; prose comes from the assessment."""
    name = {k: field["criteria"][k]["name"] for k in CRIT}
    p, n = out["params"], c["narrative"]
    r = next(x for x in out["results"] if x["id"] == c["id"])
    pic = c.get("picoc") or data.get("picoc")
    rq = c.get("research_question") or data.get("research_question")

    def kat(k):
        v = rnd(r["cs"][k])
        return "kuat" if v >= p["T_KUAT"] else "lemah" if v < p["T_LEMAH"] else "sedang"

    def nilai(*ks):
        return ["", "| Penilaian | Skor | Kategori | Catatan |", "|---|---|---|---|"] + \
               [f"| {name[k]} | {rnd(r['cs'][k])} | {kat(k)} | {cell(n['verdict'][k])} |" for k in ks] + [""]

    L = [f"# Penilaian Kelayakan Topik Penelitian: {cell(c.get('title', c['id']))}", "", "| Hal | Isi |", "|---|---|", f"| Bidang | {field['label']} |"]
    L += [f"| {LABEL.get(k, cell(k))} | {cell(v)} |" for k, v in (data.get("context") or {}).items()]
    L += [f"| {lab} | {cell(data[k])} |" for k, lab in (("rater", "Penilai"), ("locked_at", "Parameter dikunci")) if data.get(k)]
    L += ["", "## 1. Ringkasan", "", "| Hal | Hasil |", "|---|---|", f"| Keputusan | **{r['decision']}** |", f"| Skor total | {rnd(r['total'])} dari 100 |",
          f"| Syarat mutlak | {'Tidak lolos: ' + ', '.join(r['gates']) if r['gates'] else 'Lolos'} |",
          f"| Kekuatan | {', '.join(name[k] for k in r['strong']) or '-'} |", f"| Kelemahan | {', '.join(name[k] for k in r['weak']) or '-'} |", "", n["ringkasan"].strip(), ""]
    L += ["## 2. Latar Belakang", "", n["latar_belakang"].strip()] + nilai("I", "R")
    L += ["## 3. Rumusan Masalah dan Cakupan", "", n["masalah_cakupan"].strip(), "", "| Unsur PICOC | Isi |", "|---|---|"]
    L += [f"| {k.capitalize()} | {cell(pic[k])} |" for k in PICOC] + ["", f"**Pertanyaan penelitian.** {cell(rq)}", ""]
    L += ["## 4. Kelayakan Pelaksanaan", ""]
    for i, (k, t) in enumerate((("data", "Data"), ("rancangan", "Rancangan Sistem"), ("evaluasi", "Rancangan Evaluasi"), ("jadwal", "Jadwal dan Peran")), 1):
        L += [f"### 4.{i} {t}", "", n[k].strip(), ""]
    L = L[:-1] + nilai("F")
    L += ["## 5. Kebaruan dan Target Publikasi", "", n["kebaruan"].strip()] + nilai("N")
    L += ["## 6. Etika, Kepatuhan, dan Risiko", "", n["etika"].strip()] + nilai("E")
    L += ["## 7. Penilaian Kelayakan", "", "| Kriteria | Bobot | Skor | Kategori |", "|---|---|---|---|"]
    L += [f"| {name[k]} | {p['W_' + k]} | {rnd(r['cs'][k])} | {kat(k)} |" for k in CRIT]
    L += [f"| **Skor total** | 100 | **{rnd(r['total'])}** | **{r['decision']}** |", "", "| Syarat mutlak | Skor | Hasil |", "|---|---|---|"]
    L += [f"| {s['text']} | {c['scores'][s['id']]['score']} | {'Tidak lolos' if s['id'] in r['gates'] else 'Lolos'} |" for s in field["subcriteria"] if s.get("gate")]
    flips = [f"{name[s['criterion']]} {s['delta']:+g} menjadi {s['decisions'][c['id']]}" for s in out["sensitivity"] if c["id"] in s["flips"]]
    L += ["", f"Aturan keputusan: lanjut bila lolos syarat mutlak, skor total minimal {p['T_LANJUT']}, dan tidak ada kriteria di bawah {p['T_LEMAH']}; "
              f"tidak lanjut bila gagal syarat mutlak atau skor total di bawah {p['T_TOLAK']}; selain itu lanjut dengan syarat.", "",
          "Uji sensitivitas: " + (f"keputusan berubah saat bobot digeser ({'; '.join(flips)})." if flips
                                  else f"keputusan tidak berubah saat bobot tiap kriteria digeser {p['D_BOBOT']} poin ke atas dan ke bawah."), ""]
    if len(out["results"]) > 1:
        L += [f"Peringkat: {r['rank']} dari {len(out['ranking'])} kandidat yang lolos syarat mutlak." if r["rank"] else "Kandidat gugur dan tidak diberi peringkat.", ""]
    L += ["## 8. Syarat dan Langkah Berikutnya", ""]
    for k in r["weak"]:
        L.append(f"- Kelemahan {name[k]}: {field['criteria'][k]['strategy']}")
    if r["weak"]:
        L.append("")
    low = [s for s in field["subcriteria"] if c["scores"][s["id"]]["score"] <= 1]
    if low:
        L += ["| Yang belum terpenuhi atau belum terbukti | Kriteria | Kondisi saat ini |", "|---|---|---|"]
        L += [f"| {s['text']}{' (syarat mutlak)' if s.get('gate') else ''} | {name[s['criterion']]} | {cell(c['scores'][s['id']].get('evidence')) or '-'} |" for s in low] + [""]
    L += [n["langkah"].strip(), "", "## 9. Referensi", "", n["referensi"].strip(), "", "## Lampiran A. Kertas Kerja Penilaian", ""] + sheet(field, c, r, "###")
    L += ["## Lampiran B. Parameter dan Revisi", "", "| Parameter | Arti | Nilai | Bawaan | Dasar |", "|---|---|---|---|---|"]
    L += [f"| `{k}` | {d['meaning']} | {p[k]} | {d['default']} | {cell(out['basis'][k])} |" for k, d in field["parameters"].items()]
    revs = [v for v in (data.get("revisions") or []) if isinstance(v, dict)]
    if revs:
        L += ["", "| Tanggal | Jenis | Perubahan | Alasan |", "|---|---|---|---|"]
        L += [f"| {cell(v.get('date'))} | {cell(v.get('kind'))} | {cell(v.get('what'))} | {cell(v.get('why'))} |" for v in revs]
    L += ["", "Skala, ambang, dan aturan parameter adalah rancangan kerangka ini dan belum divalidasi secara empiris. Skor rendah dapat berarti bukti belum dikumpulkan."]
    return "\n".join(L + footer()) + "\n"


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
    assert "p\\|q" in render(field, d, o3) and "rq?" in render(field, d, o3) and URL in render(field, d, o3)
    d["candidates"][0]["narrative"] = {"ringkasan": "x"}
    _, errs = evaluate(field, d)
    assert any("narrative.etika" in e for e in errs) and any("verdict.N" in e for e in errs) and any("picoc.outcome" in e for e in errs)
    d["picoc"] = {k: k for k in PICOC}
    d["candidates"][0]["narrative"] = dict({k: "isi " + k for k in NARR}, verdict={k: "v" + k for k in CRIT})
    d["candidates"][0]["narrative"]["rancangan"] = "```\n# komentar dalam blok kode\n```"
    o3, errs = evaluate(field, d)
    assert not errs, errs
    doc = kajian(field, d, o3, d["candidates"][0])
    heads = [l for l in doc.splitlines() if l.startswith("## ")]
    assert [h[3:5] for h in heads[:9]] == ["1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9."] and len(heads) == 11, heads
    assert "| F1 |" in doc and "| G P |" in doc and "a\\|b c" in doc and "| d | skor | w | y |" in doc and URL in doc
    d["candidates"][0]["narrative"]["etika"] = "teks\n## judul liar"
    _, errs = evaluate(field, d)
    assert any("tidak boleh memuat judul" in e for e in errs)
    assert "Matriks Keputusan" in render(field, {}, out)
    assert any("punya id" in e for e in evaluate(field, {"candidates": [{"title": "tanpa id"}]})[1])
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
    dest = a.out or os.path.join(os.path.dirname(os.path.abspath(a.assessment)), "report.md")
    folder = os.path.dirname(os.path.abspath(dest))
    files = [(dest, render(field, data, out))]
    docs = [c for c in data["candidates"] if c.get("narrative")]
    used = set()
    for c in docs:
        suffix = "" if len(docs) == 1 else "-" + re.sub(r"[^A-Za-z0-9_-]+", "-", str(c["id"]))
        while suffix in used:  # ids like "A B" and "A-B" clean to the same name
            suffix += "_"
        used.add(suffix)
        files.append((os.path.join(folder, f"kelayakan-topik{suffix}.md"), kajian(field, data, out, c)))
    for path, text in files:
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    print(files[0][1])
    print("\n".join(f"Tersimpan: {path}" for path, _ in files))

if __name__ == "__main__":
    main()
