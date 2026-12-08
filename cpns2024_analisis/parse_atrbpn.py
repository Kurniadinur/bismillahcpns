"""Parse Kementerian ATR/BPN 2024 official PDF sequentially for Aceh blocks and merge into Panel 6 dataset."""

from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import pdfplumber

from parse_new_ministries import (
    clean_trailing_count,
    extract_block_header,
    is_passing_code,
    match_aceh_location,
    match_target_major,
    norm_text,
    stats,
    to_float,
)

BASE_DIR = Path(__file__).resolve().parent
PDF_PATH = BASE_DIR / "pdfs" / "atrbpn_1__Pengumuman_Hasil_SKD_SKB_Kementerian_ATRBPN.pdf"


def parse_atrbpn_aceh() -> tuple[list[dict], list[dict]]:
    """Extract all candidate rows belonging to Aceh formations from the 463-page ATR/BPN PDF."""
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"ATR/BPN PDF not found: {PDF_PATH}")

    all_aceh_rows: list[dict] = []
    near_variant_rows: list[dict] = []
    ctx = {"instansi": "", "jabatan": "", "lokasi": "", "jenis_formasi": "", "pendidikan_formasi": ""}

    with pdfplumber.open(str(PDF_PATH)) as pdf:
        total_pages = len(pdf.pages)
        print(f"Scanning {PDF_PATH.name} ({total_pages} pages) sequentially...", flush=True)
        for pno, page in enumerate(pdf.pages, start=1):
            txt = page.extract_text() or ""
            tables = page.extract_tables() or []

            hdr = extract_block_header(txt, tables)
            # Only reset block fields explicitly present on header pages; continuation pages omit headers
            if hdr.get("instansi"):
                ctx["instansi"] = hdr["instansi"]
            if hdr.get("jabatan"):
                ctx["jabatan"] = hdr["jabatan"]
                ctx["lokasi"] = hdr.get("lokasi", "")
                ctx["jenis_formasi"] = hdr.get("jenis_formasi", "")
                ctx["pendidikan_formasi"] = hdr.get("pendidikan_formasi", "")
            else:
                if hdr.get("lokasi"):
                    ctx["lokasi"] = hdr["lokasi"]
                if hdr.get("jenis_formasi"):
                    ctx["jenis_formasi"] = hdr["jenis_formasi"]

            aceh_hit = match_aceh_location(ctx.get("instansi", ""), ctx.get("lokasi", ""))
            if not aceh_hit:
                continue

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
                    # Check near-variant Administrasi degrees (Ilmu Adm. Negara / Ilmu Adm. Publik)
                    pend_up = pend.upper()
                    near_var = ""
                    if not matched_major:
                        if re.search(r"S\s*[-.]?\s*1\s+ILMU\s+ADMINISTRASI\s+NEGARA", pend_up):
                            near_var = "S-1 ILMU ADMINISTRASI NEGARA"
                        elif re.search(r"S\s*[-.]?\s*1\s+ILMU\s+ADMINISTRASI\s+PUBLIK", pend_up):
                            near_var = "S-1 ILMU ADMINISTRASI PUBLIK"

                    rec = {
                        "source_pdf": PDF_PATH.name,
                        "page": pno,
                        "instansi": ctx.get("instansi", ""),
                        "jabatan": ctx.get("jabatan", ""),
                        "lokasi": clean_trailing_count(ctx.get("lokasi", "")),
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
                    }
                    all_aceh_rows.append(rec)
                    if near_var:
                        nv = dict(rec)
                        nv["near_variant"] = near_var
                        near_variant_rows.append(nv)

    return all_aceh_rows, near_variant_rows


def main() -> None:
    new_rows_raw, near_variants = parse_atrbpn_aceh()
    print(f"Found {len(new_rows_raw)} total Aceh rows in ATR/BPN PDF "
          f"({sum(1 for r in new_rows_raw if r['matched_major'])} exact 16-major matches, "
          f"{len(near_variants)} Ilmu Adm. Negara/Publik near-variants).")

    existing_rows = []
    with open(BASE_DIR / "semua_peserta_aceh.csv", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r.get("source_pdf") == PDF_PATH.name:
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
        if key not in dedup or (not dedup[key]["lulus"] and r["lulus"]):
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

    # Save structured ATR/BPN Aceh report for easy verification
    atrbpn_exact = [r for r in new_rows_raw if r.get("matched_major")]
    atrbpn_report = {
        "total_aceh_rows": len(new_rows_raw),
        "exact_16_major_total": len(atrbpn_exact),
        "exact_16_major_passed": [r for r in atrbpn_exact if r["lulus"]],
        "exact_16_major_failed": sorted([r for r in atrbpn_exact if not r["lulus"]], key=lambda x: -(x["nilai_akhir"] or 0)),
        "near_variant_total": len(near_variants),
        "near_variant_passed": [r for r in near_variants if r["lulus"]],
        "near_variant_failed": sorted([r for r in near_variants if not r["lulus"]], key=lambda x: -(x["nilai_akhir"] or 0)),
    }
    (BASE_DIR / "atrbpn_aceh_sdma_report.json").write_text(json.dumps(atrbpn_report, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"MERGED PANEL 6 TOTAL: {len(matched)} candidates ({len(passed)} passed, {len(failed)} failed), SDMA={len(sdma_rows)}")


if __name__ == "__main__":
    main()
