"""Fast two-stage (pypdf chunk pre-scan + pdfplumber block-walking) extractor for large central ministries."""

from __future__ import annotations

import os
import re
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import pdfplumber
from pypdf import PdfReader

from parse_all_extra_aceh import EXTRA_ACEH_KEYWORDS, clean_instansi_name, match_aceh_expanded, merge_and_export
from parse_new_ministries import clean_trailing_count, extract_block_header, is_passing_code, match_target_major, norm_text, to_float

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

RINGKASAN_MINISTRIES = [
    "bps_1__ringkasan_integrasi.pdf",
    "bawaslu_1__ringkasan_integrasi.pdf",
    "kejaksaan_1__hasil_integrasi_ringkas.pdf",
    "kemenag_1__rekap_integrasi.pdf",
]


def scan_hit_pages(args: tuple[str, int, int]) -> list[int]:
    pdf_path, s, e = args
    reader = PdfReader(pdf_path)
    hits = []
    for idx in range(s, e):
        txt = norm_text(reader.pages[idx].extract_text() or "").upper()
        for kw in EXTRA_ACEH_KEYWORDS:
            if kw in txt and re.search(rf"(?<![A-Z]){re.escape(kw)}(?![A-Z])", txt):
                if kw == "KANWIL I" and not re.search(r"KANWIL\s+I(?:\b|$)", txt):
                    continue
                if kw in ("SUMATRA I", "SUMATERA I", "SUMATRA 1", "SUMATERA 1") and not re.search(
                    r"SUMAT[E]?RA\s+(?:I|1)(?:\b|$)", txt
                ):
                    continue
                hits.append(idx)
                break
    return hits


def parse_one_ministry_ringkasan(pdf_path: Path) -> list[dict]:
    reader = PdfReader(str(pdf_path))
    n_pages = len(reader.pages)
    workers = min(8, max(2, os.cpu_count() or 4))
    chunk = max(250, n_pages // workers + 1)
    tasks = [(str(pdf_path), i, min(n_pages, i + chunk)) for i in range(0, n_pages, chunk)]

    hit_set: set[int] = set()
    with ProcessPoolExecutor(max_workers=workers) as ex:
        for fut in as_completed([ex.submit(scan_hit_pages, t) for t in tasks]):
            hit_set.update(fut.result())

    print(f"{pdf_path.name} ({n_pages}p): {len(hit_set)} raw Aceh hit pages", flush=True)
    if not hit_set:
        return []

    rows_out: list[dict] = []
    visited: set[int] = set()

    with pdfplumber.open(str(pdf_path)) as pdf:
        for h in sorted(hit_set):
            if h in visited:
                continue
            # Step back 1 page if header started right before hit page
            start = max(0, h - 1)
            ctx = {"instansi": "", "jabatan": "", "lokasi": "", "jenis_formasi": "", "pendidikan_formasi": ""}
            in_aceh_block = False

            for idx in range(start, n_pages):
                if idx in visited and idx != start:
                    break
                page = pdf.pages[idx]
                txt = page.extract_text() or ""
                hdr = extract_block_header(txt, [])

                new_block = False
                if hdr.get("instansi"):
                    ctx["instansi"] = clean_instansi_name(hdr["instansi"])
                if hdr.get("jabatan"):
                    ctx["jabatan"] = clean_trailing_count(hdr["jabatan"])
                    ctx["lokasi"] = clean_trailing_count(hdr.get("lokasi", ""))
                    ctx["jenis_formasi"] = clean_trailing_count(hdr.get("jenis_formasi", ""))
                    new_block = True
                elif hdr.get("lokasi"):
                    ctx["lokasi"] = clean_trailing_count(hdr["lokasi"])
                    new_block = True
                if hdr.get("jenis_formasi"):
                    ctx["jenis_formasi"] = clean_trailing_count(hdr["jenis_formasi"])

                aceh_hit = match_aceh_expanded(ctx.get("instansi", ""), ctx.get("lokasi", ""))

                # If we entered from h-1, keep stepping until h; once at/past h stop when a new non-Aceh block starts
                if idx < h:
                    visited.add(idx)
                    if aceh_hit:
                        in_aceh_block = True
                    continue

                if new_block and not aceh_hit:
                    break
                if idx == h and not aceh_hit:
                    # Keyword appeared in a candidate's name or unrelated note, not Instansi/Lokasi
                    visited.add(idx)
                    break

                visited.add(idx)
                in_aceh_block = True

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
                            "page": idx + 1,
                            "instansi": ctx.get("instansi", ""),
                            "jabatan": ctx.get("jabatan", ""),
                            "lokasi": ctx.get("lokasi", ""),
                            "jenis_formasi": ctx.get("jenis_formasi", ""),
                            "pendidikan_formasi": "",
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
        f"  -> {pdf_path.name}: {len(rows_out)} total Aceh rows, "
        f"{sum(1 for r in rows_out if r['matched_major'])} 16-major matches",
        flush=True,
    )
    return rows_out


def main() -> None:
    all_rows = []
    processed = set()
    for fn in RINGKASAN_MINISTRIES:
        p = PDF_DIR / fn
        if p.exists():
            processed.add(fn)
            all_rows.extend(parse_one_ministry_ringkasan(p))
    merge_and_export(all_rows, processed)


if __name__ == "__main__":
    main()
