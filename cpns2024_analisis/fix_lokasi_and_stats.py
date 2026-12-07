"""Patch full multi-line Lokasi Formasi on matched pages and regenerate CSVs + analysis_summary.json."""

from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import pdfplumber

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"


def norm_text(s: str | None) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def extract_full_lokasi(page_text: str) -> str:
    m = re.search(r"Jabatan Formasi\s*:[^\n]*\n(.*?)(?=\nJenis Formasi\s*:)", page_text, flags=re.DOTALL)
    if not m:
        return ""
    parts = []
    for ln in m.group(1).splitlines():
        ln_clean = re.sub(r"Lokasi Formasi\s*:\s*(?:\d+\s*-\s*)?", "", ln).strip()
        ln_clean = re.sub(r"\s+\d+\s*$", "", ln_clean).strip()
        if ln_clean:
            parts.append(ln_clean)
    return norm_text(" ".join(parts))


def to_float(v: str | None) -> float | None:
    if not v or v == "None":
        return None
    try:
        return float(v)
    except ValueError:
        return None


def stats(vals: list[float]) -> dict:
    if not vals:
        return {"count": 0}
    s = sorted(vals)
    n = len(s)
    med = s[n // 2] if n % 2 == 1 else (s[n // 2 - 1] + s[n // 2]) / 2
    return {
        "count": n,
        "min": round(s[0], 3),
        "p25": round(s[int(0.25 * (n - 1))], 3),
        "median": round(med, 3),
        "mean": round(sum(s) / n, 3),
        "p75": round(s[int(0.75 * (n - 1))], 3),
        "max": round(s[-1], 3),
    }


def main():
    rows = []
    with open(BASE_DIR / "semua_peserta_aceh.csv", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            rows.append(r)

    by_pdf_pages = defaultdict(set)
    for r in rows:
        p = int(r["page"])
        by_pdf_pages[r["source_pdf"]].add(p)
        if p > 1:
            by_pdf_pages[r["source_pdf"]].add(p - 1)

    lok_cache: dict[tuple[str, int], str] = {}
    for pdf_name, pages in by_pdf_pages.items():
        with pdfplumber.open(str(PDF_DIR / pdf_name)) as pdf:
            for pno in sorted(pages):
                txt = pdf.pages[pno - 1].extract_text() or ""
                fl = extract_full_lokasi(txt)
                if fl:
                    lok_cache[(pdf_name, pno)] = fl

    for r in rows:
        p = int(r["page"])
        full_l = lok_cache.get((r["source_pdf"], p)) or lok_cache.get((r["source_pdf"], p - 1))
        if full_l:
            r["lokasi"] = full_l

    # Recompute numeric fields and benchmarks
    for r in rows:
        for col in ("ipk", "twk", "tiu", "tkp", "total_skd", "skor_skd_40", "nilai_skb", "skor_skb_60", "nilai_akhir"):
            r[col] = to_float(r[col])
        r["lulus"] = r["lulus"].strip().lower() == "true"

    # Re-deduplicate if needed after lokasi fix
    dedup = {}
    for r in rows:
        key = (r["no_peserta"], r["jabatan"], r["lokasi"])
        if key not in dedup or (not dedup[key]["lulus"] and r["lulus"]):
            dedup[key] = r
    rows = list(dedup.values())

    form_groups = defaultdict(list)
    for r in rows:
        form_groups[(r["instansi"], r["jabatan"], r["lokasi"], r["jenis_formasi"])].append(r)
    for grp in form_groups.values():
        winners = [g for g in grp if g["lulus"] and g["nilai_akhir"] is not None]
        min_w = min((w["nilai_akhir"] for w in winners), default=None)
        for g in grp:
            g["passing_min_nilai_akhir_blok"] = min_w
            g["selisih_dari_ambang_lulus"] = round(g["nilai_akhir"] - min_w, 3) if (g["nilai_akhir"] is not None and min_w is not None) else None

    failed = sorted([r for r in rows if not r["lulus"]], key=lambda x: (x["nilai_akhir"] if x["nilai_akhir"] is not None else -1), reverse=True)
    passed = [r for r in rows if r["lulus"]]

    fieldnames = [
        "instansi", "jabatan", "lokasi", "jenis_formasi", "aceh_match",
        "no_peserta", "nama", "pendidikan_peserta", "matched_major", "ipk",
        "twk", "tiu", "tkp", "total_skd", "skor_skd_40",
        "nilai_skb", "skor_skb_60", "nilai_akhir", "keterangan",
        "passing_min_nilai_akhir_blok", "passing_min_skd_blok", "passing_min_skb_blok",
        "selisih_dari_ambang_lulus", "source_pdf", "page",
    ]
    with open(BASE_DIR / "peserta_gagal_aceh.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        w.writerows(failed)
    with open(BASE_DIR / "semua_peserta_aceh.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames + ["lulus"], extrasaction="ignore")
        w.writeheader()
        w.writerows(sorted(rows, key=lambda x: (x["instansi"], x["jabatan"], x["lokasi"], -(x["nilai_akhir"] or 0))))

    existing_summary = json.loads((BASE_DIR / "analysis_summary.json").read_text(encoding="utf-8"))
    failed_present = [r for r in failed if r["keterangan"].upper() != "TH"]

    sdma_rows = [r for r in rows if "SUMBER DAYA MANUSIA APARATUR" in r["jabatan"].upper()]
    sdma_failed = [r for r in sdma_rows if not r["lulus"]]
    sdma_passed = [r for r in sdma_rows if r["lulus"]]

    existing_summary["integrasi_skd_skb"].update({
        "total_matched_candidates": len(rows),
        "total_passed": len(passed),
        "total_failed": len(failed),
        "failed_by_status": dict(Counter(r["keterangan"] for r in failed)),
        "failed_by_instansi": dict(Counter(r["instansi"] for r in failed).most_common()),
        "passed_by_instansi": dict(Counter(r["instansi"] for r in passed).most_common()),
        "failed_by_major": dict(Counter(r["matched_major"] for r in failed).most_common()),
        "passed_by_major": dict(Counter(r["matched_major"] for r in passed).most_common()),
        "failed_by_jabatan": dict(Counter(r["jabatan"] for r in failed).most_common(25)),
        "scores_failed_all": {
            "total_skd": stats([r["total_skd"] for r in failed if r["total_skd"] is not None]),
            "twk": stats([r["twk"] for r in failed if r["twk"] is not None]),
            "tiu": stats([r["tiu"] for r in failed if r["tiu"] is not None]),
            "tkp": stats([r["tkp"] for r in failed if r["tkp"] is not None]),
            "nilai_skb_hadir": stats([r["nilai_skb"] for r in failed_present if r["nilai_skb"] is not None]),
            "nilai_akhir_hadir": stats([r["nilai_akhir"] for r in failed_present if r["nilai_akhir"] is not None]),
        },
        "scores_passed": {
            "total_skd": stats([r["total_skd"] for r in passed if r["total_skd"] is not None]),
            "twk": stats([r["twk"] for r in passed if r["twk"] is not None]),
            "tiu": stats([r["tiu"] for r in passed if r["tiu"] is not None]),
            "tkp": stats([r["tkp"] for r in passed if r["tkp"] is not None]),
            "nilai_skb": stats([r["nilai_skb"] for r in passed if r["nilai_skb"] is not None]),
            "nilai_akhir": stats([r["nilai_akhir"] for r in passed if r["nilai_akhir"] is not None]),
        },
        "top_30_failed_near_miss": [
            {
                "nama": r["nama"],
                "no_peserta": r["no_peserta"],
                "instansi": r["instansi"],
                "jabatan": r["jabatan"],
                "lokasi": r["lokasi"],
                "major": r["matched_major"],
                "twk": r["twk"],
                "tiu": r["tiu"],
                "tkp": r["tkp"],
                "skd": r["total_skd"],
                "skb": r["nilai_skb"],
                "nilai_akhir": r["nilai_akhir"],
                "passing_min_akhir_blok": r["passing_min_nilai_akhir_blok"],
                "selisih": r["selisih_dari_ambang_lulus"],
                "ket": r["keterangan"],
            }
            for r in failed[:30]
        ],
        "analis_sdma_khusus": {
            "total": len(sdma_rows),
            "passed": len(sdma_passed),
            "failed": len(sdma_failed),
            "candidates": [
                {
                    "lulus": r["lulus"],
                    "ket": r["keterangan"],
                    "instansi": r["instansi"],
                    "lokasi": r["lokasi"],
                    "nama": r["nama"],
                    "major": r["matched_major"],
                    "twk": r["twk"],
                    "tiu": r["tiu"],
                    "tkp": r["tkp"],
                    "skd": r["total_skd"],
                    "skb": r["nilai_skb"],
                    "nilai_akhir": r["nilai_akhir"],
                }
                for r in sorted(sdma_rows, key=lambda x: (x["instansi"], x["lokasi"], -(x["nilai_akhir"] or 0)))
            ],
        },
    })

    (BASE_DIR / "analysis_summary.json").write_text(json.dumps(existing_summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Updated CSVs and summary: {len(rows)} total ({len(passed)} passed, {len(failed)} failed), SDMA={len(sdma_rows)}")


if __name__ == "__main__":
    main()
