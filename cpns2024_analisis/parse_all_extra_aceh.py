"""Sequential-context multiprocessing parser for all Aceh & Central Ministry CPNS 2024 PDFs into Panel 6."""

from __future__ import annotations

import csv
import json
import os
import re
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import pdfplumber

from parse_new_ministries import (
    ACEH_KEYWORDS,
    clean_trailing_count,
    extract_block_header,
    is_passing_code,
    match_target_major,
    norm_text,
    stats,
    to_float,
)

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

# Expanded Aceh/Kanwil keywords to catch all KPPN, KPP, KPKNL, KPPBC, IAIN, Panwaslih, BPS, Kemenag Aceh units
EXTRA_ACEH_KEYWORDS = ACEH_KEYWORDS + [
    "PIDIE JAYA",
    "ACEH JAYA",
    "ACEH SELATAN",
    "ACEH TIMUR",
    "ACEH UTARA",
    "ACEH TENGAH",
    "ACEH TENGGARA",
    "ACEH BARAT DAYA",
    "ACEH TAMIANG",
    "ACEH SINGKIL",
    "ACEH BESAR",
    "ACEH BARAT",
    "AR-RANIRY",
    "PANWASLIH",
    "SULTAN ISKANDAR MUDA",
    "MALAHAYATI",
    "TEUNGKU DIRUNDENG",
]


def match_aceh_expanded(instansi: str, lokasi: str) -> str | None:
    combined = f"{instansi} | {lokasi}".upper()
    hits = []
    for kw in EXTRA_ACEH_KEYWORDS:
        if kw in combined:
            if kw == "KANWIL I" and not re.search(r"KANWIL\s+I(?:\b|$)", combined):
                continue
            if kw in ("SUMATRA I", "SUMATERA I", "SUMATRA 1", "SUMATERA 1") and not re.search(
                r"SUMAT[E]?RA\s+(?:I|1)(?:\b|$)", combined
            ):
                continue
            # Ensure short city/town words match whole words cleanly
            if not re.search(rf"(?<![A-Z]){re.escape(kw)}(?![A-Z])", combined):
                continue
            if kw not in hits:
                hits.append(kw)
    return ", ".join(hits[:4]) if hits else None


def clean_instansi_name(name: str) -> str:
    n = norm_text(name)
    # Strip trailing location/total digits if any leaked
    return re.sub(r"\s+\d+\s*$", "", n).strip()


def parse_pdf_sequential(pdf_path: Path) -> list[dict]:
    """Scan a single PDF page-by-page keeping header context across continuation pages."""
    rows_out: list[dict] = []
    ctx = {"instansi": "", "jabatan": "", "lokasi": "", "jenis_formasi": "", "pendidikan_formasi": ""}

    with pdfplumber.open(str(pdf_path)) as pdf:
        n_pages = len(pdf.pages)
        for pno, page in enumerate(pdf.pages, start=1):
            txt = page.extract_text() or ""
            if not txt.strip():
                continue

            # Update context headers from page text first (fast, zero table cost on non-Aceh pages)
            hdr = extract_block_header(txt, [])
            if hdr.get("instansi"):
                ctx["instansi"] = clean_instansi_name(hdr["instansi"])
            if hdr.get("jabatan"):
                ctx["jabatan"] = clean_trailing_count(hdr["jabatan"])
                ctx["lokasi"] = clean_trailing_count(hdr.get("lokasi", ""))
                ctx["jenis_formasi"] = clean_trailing_count(hdr.get("jenis_formasi", ""))
                ctx["pendidikan_formasi"] = ""
            else:
                if hdr.get("lokasi"):
                    ctx["lokasi"] = clean_trailing_count(hdr["lokasi"])
                if hdr.get("jenis_formasi"):
                    ctx["jenis_formasi"] = clean_trailing_count(hdr["jenis_formasi"])

            aceh_hit = match_aceh_expanded(ctx.get("instansi", ""), ctx.get("lokasi", ""))
            if not aceh_hit:
                continue

            # Only parse tables if candidate numbers (14+ digits) appear on this page
            if not re.search(r"\b\d{14,}\b", txt):
                continue

            tables = page.extract_tables() or []
            for tbl in tables:
                for row in tbl:
                    if not row or len(row) < 15:
                        continue
                    c0 = norm_text(row[0])
                    c1 = norm_text(row[1])
                    if not (c0.isdigit() and re.match(r"^\d{14,}$", c1)):
                        continue
                    pend = norm_text(row[4])
                    matched_major = match_target_major(pend)
                    rows_out.append({
                        "source_pdf": pdf_path.name,
                        "page": pno,
                        "instansi": ctx.get("instansi", ""),
                        "jabatan": ctx.get("jabatan", ""),
                        "lokasi": ctx.get("lokasi", ""),
                        "jenis_formasi": ctx.get("jenis_formasi", ""),
                        "pendidikan_formasi": ctx.get("pendidikan_formasi", ""),
                        "aceh_match": aceh_hit,
                        "no_peserta": c1,
                        "nama": norm_text(row[2]),
                        "pendidikan_peserta": pend,
                        "matched_major": matched_major or "",
                        "ipk": to_float(row[5]),
                        "twk": to_float(row[6]),
                        "tiu": to_float(row[7]),
                        "tkp": to_float(row[8]),
                        "total_skd": to_float(row[9]),
                        "skor_skd_40": to_float(row[10]),
                        "nilai_skb": to_float(row[11]),
                        "skor_skb_60": to_float(row[12]),
                        "nilai_akhir": to_float(row[13]),
                        "keterangan": norm_text(row[14]),
                        "lulus": is_passing_code(row[14]),
                    })

    print(
        f"  {pdf_path.name}: {n_pages}p -> {len(rows_out)} Aceh rows "
        f"({sum(1 for r in rows_out if r['matched_major'])} 16-major matches)",
        flush=True,
    )
    return rows_out


def merge_and_export(new_rows_raw: list[dict], replace_sources: set[str]) -> None:
    """Merge extracted rows into semua_peserta_aceh.csv, peserta_gagal_aceh.csv, analysis_summary.json."""
    existing_rows = []
    with open(BASE_DIR / "semua_peserta_aceh.csv", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r.get("source_pdf") in replace_sources:
                continue
            for col in (
                "ipk", "twk", "tiu", "tkp", "total_skd", "skor_skd_40",
                "nilai_skb", "skor_skb_60", "nilai_akhir",
                "passing_min_nilai_akhir_blok", "passing_min_skd_blok",
                "passing_min_skb_blok", "selisih_dari_ambang_lulus",
            ):
                r[col] = to_float(r.get(col))
            r["lulus"] = str(r.get("lulus", "")).strip().lower() == "true"
            r["page"] = int(r["page"])
            existing_rows.append(r)

    combined_all = existing_rows + new_rows_raw
    dedup = {}
    for r in combined_all:
        key = (r["no_peserta"], r["jabatan"], r["lokasi"])
        if key not in dedup:
            dedup[key] = r
        else:
            prev = dedup[key]
            # Prefer passing/Pasca Sanggah status or record with non-empty nilai_akhir
            if (not prev["lulus"] and r["lulus"]) or ("pasca" in r["source_pdf"].lower() and "pasca" not in prev["source_pdf"].lower()):
                dedup[key] = r
    all_block_rows = list(dedup.values())

    form_groups = defaultdict(list)
    for r in all_block_rows:
        form_groups[(r["instansi"], r["jabatan"], r["lokasi"], r["jenis_formasi"])].append(r)
    for grp in form_groups.values():
        winners = [g for g in grp if g["lulus"] and g["nilai_akhir"] is not None]
        min_a = min((w["nilai_akhir"] for w in winners), default=None)
        min_skd = min((w["total_skd"] for w in winners if w["total_skd"] is not None), default=None)
        min_skb = min((w["nilai_skb"] for w in winners if w["nilai_skb"] is not None), default=None)
        for g in grp:
            if g.get("passing_min_nilai_akhir_blok") is None:
                g["passing_min_nilai_akhir_blok"] = min_a
            if g.get("passing_min_skd_blok") is None:
                g["passing_min_skd_blok"] = min_skd
            if g.get("passing_min_skb_blok") is None:
                g["passing_min_skb_blok"] = min_skb
            if g["nilai_akhir"] is not None and g.get("passing_min_nilai_akhir_blok") is not None:
                g["selisih_dari_ambang_lulus"] = round(g["nilai_akhir"] - g["passing_min_nilai_akhir_blok"], 3)

    matched = [r for r in all_block_rows if r.get("matched_major")]
    failed = sorted(
        [r for r in matched if not r["lulus"]],
        key=lambda x: (x["nilai_akhir"] if x["nilai_akhir"] is not None else -1),
        reverse=True,
    )
    passed = [r for r in matched if r["lulus"]]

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
        w.writerows(sorted(matched, key=lambda x: (x["instansi"], x["jabatan"], x["lokasi"], -(x["nilai_akhir"] or 0))))

    existing_summary = json.loads((BASE_DIR / "analysis_summary.json").read_text(encoding="utf-8"))
    failed_present = [r for r in failed if r["keterangan"].upper() != "TH"]
    sdma_rows = [r for r in matched if "SUMBER DAYA MANUSIA APARATUR" in r["jabatan"].upper()]

    existing_summary["integrasi_skd_skb"].update({
        "total_matched_candidates": len(matched),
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
            "passed": sum(1 for r in sdma_rows if r["lulus"]),
            "failed": sum(1 for r in sdma_rows if not r["lulus"]),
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
    print(f"\nMERGED PANEL 6 TOTAL: {len(matched)} candidates ({len(passed)} passed, {len(failed)} failed), SDMA={len(sdma_rows)}")


def main() -> None:
    target_names = [
        "acehutara_1__pasca_sanggah.pdf",
        "bireuen_1__akhir_pra.pdf",
        "pidie_4__ringkasan_skd_skb.pdf",
        "abdya_1__lampiran_integrasi.pdf",
        "naganraya_1__nilai_integrasi.pdf",
        "acehsingkil_1__akhir_pasca.pdf",
        "acehtenggara_1__integrasi.pdf",
        "gayolues_1__lampiran_integrasi.pdf",
        "sabang_1__integrasi.pdf",
    ]
    paths = [PDF_DIR / fn for fn in target_names if (PDF_DIR / fn).exists()]
    print(f"Parsing {len(paths)} Aceh PDFs with multiprocessing...", flush=True)
    new_rows = []
    with ProcessPoolExecutor(max_workers=min(6, len(paths))) as ex:
        futs = [ex.submit(parse_pdf_sequential, p) for p in paths]
        for fut in as_completed(futs):
            new_rows.extend(fut.result())
    merge_and_export(new_rows, set(target_names))


if __name__ == "__main__":
    main()
