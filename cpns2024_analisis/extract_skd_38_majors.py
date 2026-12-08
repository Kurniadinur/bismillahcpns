"""Extract all 2024 SKD scores for the 38 specified D-IV/S-1 IT/Math/Geo/DKV majors across SKD and Integrasi PDFs."""

from __future__ import annotations

import csv
import json
import os
import re
from collections import Counter
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import pdfplumber
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
PDF_INTEG_DIR = BASE_DIR / "pdfs"
PDF_SKD_DIR = BASE_DIR / "pdfs_skd"

MAJORS_38 = [
    "D-IV ILMU KOMPUTER",
    "D-IV TEKNIK KOMPUTER",
    "D-IV STATISTIKA",
    "D-IV TEKNIK GEODESI",
    "D-IV MATEMATIKA",
    "D-IV DESAIN KOMUNIKASI VISUAL",
    "D-IV TEKNIK ELEKTRO",
    "D-IV MANAJEMEN INFORMATIKA",
    "D-IV TEKNOLOGI INFORMASI",
    "D-IV PENDIDIKAN KOMPUTER",
    "D-IV PENDIDIKAN TEKNOLOGI INFORMASI",
    "D-IV PENDIDIKAN TEKNIK INFORMATIKA",
    "D-IV SISTEM INFORMASI",
    "D-IV MANAJEMEN INFORMASI",
    "D-IV TEKNIK GEOMATIKA",
    "D-IV INFORMATIKA",
    "D-IV SAINS DATA TERAPAN",
    "D-IV TEKNIK INFORMATIKA",
    "S-1 MATEMATIKA KOMPUTER",
    "S-1 SISTEM INFORMASI",
    "S-1 TEKNIK GEODESI",
    "S-1 MATEMATIKA",
    "S-1 TEKNIK INFORMATIKA",
    "S-1 TEKNIK KOMPUTER",
    "S-1 TEKNIK GEOMATIKA",
    "S-1 PENDIDIKAN TEKNIK INFORMATIKA",
    "S-1 PENDIDIKAN KOMPUTER",
    "S-1 PENDIDIKAN TEKNOLOGI INFORMASI",
    "S-1 DESAIN KOMUNIKASI VISUAL",
    "S-1 ILMU KOMPUTER",
    "S-1 MANAJEMEN INFORMATIKA",
    "S-1 STATISTIKA",
    "S-1 TEKNOLOGI INFORMASI",
    "S-1 TEKNIK ELEKTRO",
    "S-1 INFORMATIKA",
    "S-1 MANAJEMEN INFORMASI",
    "S-1 TEKNOLOGI INFORMASI DAN KOMUNIKASI",
    "S-1 SAINS DATA",
]

# Sort longest-first so more specific majors match before substrings
MAJORS_SORTED = sorted(MAJORS_38, key=len, reverse=True)
MAJOR_PATTERNS = []
for maj in MAJORS_SORTED:
    if maj.startswith("D-IV "):
        core = maj[5:]
        deg = r"(?:D\s*[-.]?\s*IV|D\s*[-.]?\s*4)"
    else:
        core = maj[4:]
        deg = r"S\s*[-.]?\s*1"
    pat = re.compile(rf"(?:^|[\s|/,;:(]){deg}\s+{re.escape(core)}(?=$|[\s|/,;:)])")
    MAJOR_PATTERNS.append((maj, pat))

# Pre-scan pattern: require degree prefix (S-1/D-IV) to drop D-III/S-2, but allow missing
# trailing delimiter because pypdf sometimes glues Pendidikan+Nama (e.g. S-1 INFORMATIKABUDI)
PRESCAN_PATTERNS = []
for maj in MAJORS_SORTED:
    if maj.startswith("D-IV "):
        core = maj[5:]
        deg = r"(?:D\s*[-.]?\s*IV|D\s*[-.]?\s*4)"
    else:
        core = maj[4:]
        deg = r"S\s*[-.]?\s*1"
    PRESCAN_PATTERNS.append(re.compile(rf"(?:^|[\s|/,;:(]){deg}\s+{re.escape(core)}"))

PARTICIPANT_NO_RE = re.compile(r"24\d{13,}")


def prescan_matches_38(txt_upper: str) -> bool:
    return any(pat.search(txt_upper) for pat in PRESCAN_PATTERNS)


def norm_text(s: str | None) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def match_major_38(text: str) -> str | None:
    up = norm_text(text).upper()
    if not up:
        return None
    for maj, pat in MAJOR_PATTERNS:
        if pat.search(up):
            return maj
    return None


def to_float(val: str | None) -> float | None:
    if not val:
        return None
    cleaned = re.sub(r"[^0-9.,-]", "", val).replace(",", ".")
    try:
        return float(cleaned)
    except ValueError:
        return None


def clean_trailing_count(val: str) -> str:
    return re.sub(r"\s+\d+\s*$", "", norm_text(val)).strip()


def extract_block_header(page_text: str) -> dict[str, str]:
    info: dict[str, str] = {}
    m_inst = re.search(r"Instansi\s*:\s*(?:\d+\s*-\s*)?(.*?)(?=\n|$)", page_text)
    if m_inst:
        info["instansi"] = clean_trailing_count(m_inst.group(1))
    m_jab = re.search(r"Jabatan Formasi\s*:\s*(?:[A-Z0-9-]+\s*-\s*)?(.*?)(?=\n|$)", page_text)
    if m_jab:
        info["jabatan"] = clean_trailing_count(m_jab.group(1))
    m_lok = re.search(r"Jabatan Formasi\s*:[^\n]*\n(.*?)(?=\nJenis Formasi\s*:)", page_text, flags=re.DOTALL)
    if m_lok:
        parts = []
        for ln in m_lok.group(1).splitlines():
            ln_c = re.sub(r"Lokasi Formasi\s*:\s*(?:\d+\s*-\s*)?", "", ln).strip()
            ln_c = re.sub(r"\s+\d+\s*$", "", ln_c).strip()
            if ln_c:
                parts.append(ln_c)
        info["lokasi"] = norm_text(" ".join(parts))
    return info


def scan_chunk(args: tuple[str, int, int, bool, bool]) -> list[int]:
    pdf_path_str, start_idx, end_idx, is_integ, is_skd = args
    reader = PdfReader(pdf_path_str)
    matched = []
    for idx in range(start_idx, end_idx):
        raw_txt = reader.pages[idx].extract_text() or ""
        if "REKAP HASIL" in raw_txt or "(RINCIAN)" in raw_txt:
            continue
        if not PARTICIPANT_NO_RE.search(raw_txt):
            continue
        up = norm_text(raw_txt).upper()
        if prescan_matches_38(up):
            matched.append(idx)
    return matched


def extract_pages_batch(args: tuple[str, list[int], bool, bool, str, str | None, int]) -> tuple[int, list[dict]]:
    pdf_path_str, pnos, is_integ, is_skd, pdf_name, batch_cache_file, batch_idx = args
    if batch_cache_file and Path(batch_cache_file).exists():
        return batch_idx, json.loads(Path(batch_cache_file).read_text(encoding="utf-8"))
    tahap = "SKD" if is_skd else "INTEGRASI_SKB"
    out = []
    hdr_cache: dict[int, dict[str, str]] = {}
    with pdfplumber.open(pdf_path_str) as pdf:
        for pno in pnos:
            try:
                page = pdf.pages[pno]
                txt = page.extract_text() or ""
                if "REKAP HASIL" in txt or "(RINCIAN)" in txt:
                    continue
                hdr = extract_block_header(txt)
                if hdr.get("jabatan"):
                    ctx = dict(hdr)
                    hdr_cache[pno] = ctx
                else:
                    ctx = {}
                    for back in range(1, min(30, pno + 1)):
                        prev_p = pno - back
                        if prev_p in hdr_cache:
                            ctx = dict(hdr_cache[prev_p])
                            break
                        try:
                            prev_txt = pdf.pages[prev_p].extract_text() or ""
                            if "REKAP HASIL" in prev_txt:
                                continue
                            bh = extract_block_header(prev_txt)
                            if bh.get("jabatan"):
                                ctx = dict(bh)
                                hdr_cache[prev_p] = ctx
                                break
                        except Exception:
                            pass

                tables = page.extract_tables() or []
            except Exception:
                continue

            for tbl in tables:
                for row in tbl:
                    if not row:
                        continue
                    c0 = norm_text(row[0])
                    c1 = norm_text(row[1]) if len(row) > 1 else ""
                    if not (c0.isdigit() and re.match(r"^\d{14,}$", c1)):
                        continue
                    if is_integ and len(row) >= 15:
                        pend = norm_text(row[4])
                        maj = match_major_38(pend)
                        if not maj:
                            continue
                        out.append({
                            "tahap_sumber": tahap,
                            "instansi": ctx.get("instansi", ""),
                            "jabatan": ctx.get("jabatan", ""),
                            "lokasi": ctx.get("lokasi", ""),
                            "no_peserta": c1,
                            "nama": norm_text(row[2]),
                            "pendidikan": pend,
                            "matched_major": maj,
                            "twk": to_float(row[6]),
                            "tiu": to_float(row[7]),
                            "tkp": to_float(row[8]),
                            "total_skd": to_float(row[9]),
                            "keterangan": norm_text(row[14]),
                            "source_pdf": pdf_name,
                            "page": pno + 1,
                        })
                    elif is_skd and len(row) >= 10:
                        pend = norm_text(row[3])
                        maj = match_major_38(pend)
                        if not maj:
                            continue
                        out.append({
                            "tahap_sumber": tahap,
                            "instansi": ctx.get("instansi", ""),
                            "jabatan": ctx.get("jabatan", ""),
                            "lokasi": ctx.get("lokasi", ""),
                            "no_peserta": c1,
                            "nama": norm_text(row[2]),
                            "pendidikan": pend,
                            "matched_major": maj,
                            "twk": to_float(row[5]),
                            "tiu": to_float(row[6]),
                            "tkp": to_float(row[7]),
                            "total_skd": to_float(row[8]),
                            "keterangan": norm_text(row[9]),
                            "source_pdf": pdf_name,
                            "page": pno + 1,
                        })
    if batch_cache_file:
        Path(batch_cache_file).parent.mkdir(parents=True, exist_ok=True)
        Path(batch_cache_file).write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    return batch_idx, out


def parse_pdf_worker(pdf_path: Path, cache_dir: Path | None = None) -> list[dict]:
    reader = PdfReader(str(pdf_path))
    n_pages = len(reader.pages)
    sample_idxs = [i for i in (0, 1, 2, 3, 5, 10, 15, 20, 25) if i < n_pages]
    samples = " ".join((reader.pages[i].extract_text() or "") for i in sample_idxs)

    is_rincian = "HASIL INTEGRASI SKD DAN SKB (RINCIAN)" in samples
    is_integ = ("HASIL INTEGRASI SKD DAN SKB" in samples or "REKAP HASIL INTEGRASI SKD DAN SKB" in samples) and not is_rincian
    is_skd = "HASIL SELEKSI KOMPETENSI DASAR" in samples and not is_integ

    if not is_integ and not is_skd:
        print(f"  Skip ({'RINCIAN' if is_rincian else 'other'}): {pdf_path.name}", flush=True)
        return []

    tahap = "SKD" if is_skd else "INTEGRASI_SKB"
    chunk_size = 500
    tasks = [(str(pdf_path), i, min(n_pages, i + chunk_size), is_integ, is_skd) for i in range(0, n_pages, chunk_size)]
    workers = min(6, max(1, (os.cpu_count() or 2)))
    print(f"Pre-scanning {pdf_path.name} ({n_pages}p, {tahap})...", flush=True)

    hits = set()
    with ProcessPoolExecutor(max_workers=workers) as ex:
        for fut in as_completed([ex.submit(scan_chunk, t) for t in tasks]):
            hits.update(fut.result())

    if not hits:
        print(f"  No 38-major hits in {pdf_path.name}", flush=True)
        return []

    # Only inspect pages with actual hits; use 30-page cached batches for checkpointing
    sorted_hits = sorted(hits)
    batch_size = 30
    batches = [sorted_hits[i:i + batch_size] for i in range(0, len(sorted_hits), batch_size)]
    batch_dir = (cache_dir / f"{pdf_path.name}__batches") if cache_dir else None
    if batch_dir:
        batch_dir.mkdir(parents=True, exist_ok=True)
    print(f"  Extracting {len(sorted_hits)}/{n_pages} hit pages across {len(batches)} batches in {pdf_path.name}...", flush=True)

    out_by_idx: dict[int, list[dict]] = {}
    with ProcessPoolExecutor(max_workers=workers) as ex:
        futs = [
            ex.submit(
                extract_pages_batch,
                (
                    str(pdf_path),
                    b,
                    is_integ,
                    is_skd,
                    pdf_path.name,
                    str(batch_dir / f"b_{idx:04d}.json") if batch_dir else None,
                    idx,
                ),
            )
            for idx, b in enumerate(batches)
        ]
        done_cnt = 0
        for fut in as_completed(futs):
            b_idx, b_rows = fut.result()
            out_by_idx[b_idx] = b_rows
            done_cnt += 1
            if done_cnt % 5 == 0 or done_cnt == len(batches):
                print(f"    ...{done_cnt}/{len(batches)} batches done (last b={b_idx}, {pdf_path.name[:25]})", flush=True)

    out = [r for idx in sorted(out_by_idx) for r in out_by_idx[idx]]
    print(f"  -> Extracted {len(out)} rows from {pdf_path.name}", flush=True)
    return out


def stats(vals: list[float]) -> dict:
    if not vals:
        return {"count": 0}
    s = sorted(vals)
    n = len(s)
    med = s[n // 2] if n % 2 == 1 else (s[n // 2 - 1] + s[n // 2]) / 2
    return {
        "count": n,
        "min": round(s[0], 1),
        "p10": round(s[int(0.10 * (n - 1))], 1),
        "p25": round(s[int(0.25 * (n - 1))], 1),
        "median": round(med, 1),
        "mean": round(sum(s) / n, 2),
        "p75": round(s[int(0.75 * (n - 1))], 1),
        "p90": round(s[int(0.90 * (n - 1))], 1),
        "max": round(s[-1], 1),
    }


def main():
    cache_dir = BASE_DIR / "cache_38_v2"
    cache_dir.mkdir(parents=True, exist_ok=True)
    all_pdfs = []
    if PDF_SKD_DIR.exists():
        all_pdfs.extend(sorted(PDF_SKD_DIR.glob("*.pdf")))
    if PDF_INTEG_DIR.exists():
        all_pdfs.extend(sorted(PDF_INTEG_DIR.glob("*.pdf")))

    raw = []
    for p in all_pdfs:
        cfile = cache_dir / f"{p.name}.json"
        if cfile.exists():
            cached = json.loads(cfile.read_text(encoding="utf-8"))
            print(f"Loaded {len(cached)} cached rows for {p.name}", flush=True)
            raw.extend(cached)
        else:
            rows_p = parse_pdf_worker(p, cache_dir)
            cfile.write_text(json.dumps(rows_p, ensure_ascii=False), encoding="utf-8")
            raw.extend(rows_p)

    # Deduplicate by (tahap_sumber, no_peserta, jabatan, lokasi), and also prefer SKD-only vs SKB separately
    dedup = {}
    for r in raw:
        key = (r["tahap_sumber"], r["no_peserta"], r["jabatan"], r["lokasi"])
        if key not in dedup:
            dedup[key] = r
    rows = list(dedup.values())

    # Also build unique-person SKD view (deduplicated across SKD & Integrasi by no_peserta, preferring SKD_only if present or Integrasi)
    uniq_person = {}
    for r in rows:
        np = r["no_peserta"]
        if np not in uniq_person or (uniq_person[np]["tahap_sumber"] != "SKD" and r["tahap_sumber"] == "SKD"):
            uniq_person[np] = r
    persons = list(uniq_person.values())

    rows_sorted = sorted(persons, key=lambda x: (x["total_skd"] if x["total_skd"] is not None else -1), reverse=True)
    fieldnames = [
        "tahap_sumber", "instansi", "jabatan", "lokasi", "no_peserta", "nama",
        "pendidikan", "matched_major", "twk", "tiu", "tkp", "total_skd", "keterangan", "source_pdf", "page",
    ]
    out_csv = BASE_DIR / "skd_2024_38_jurusan.csv"
    with open(out_csv, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows_sorted)

    skd_stage = [r for r in rows if r["tahap_sumber"] == "SKD" and (r["total_skd"] or 0) > 0]
    integ_stage = [r for r in rows if r["tahap_sumber"] == "INTEGRASI_SKB" and (r["total_skd"] or 0) > 0]
    all_valid = [r for r in persons if (r["total_skd"] or 0) > 0]

    # Passing grade check (Umum: TWK>=65, TIU>=80, TKP>=166)
    pg_all = [r for r in all_valid if (r["twk"] or 0) >= 65 and (r["tiu"] or 0) >= 80 and (r["tkp"] or 0) >= 166]
    pg_skd_stage = [r for r in skd_stage if (r["twk"] or 0) >= 65 and (r["tiu"] or 0) >= 80 and (r["tkp"] or 0) >= 166]

    summary = {
        "total_unique_candidates": len(persons),
        "total_valid_hadir": len(all_valid),
        "by_tahap_sumber": dict(Counter(r["tahap_sumber"] for r in persons)),
        "by_instansi": dict(Counter(r["instansi"] for r in persons).most_common()),
        "by_major_top25": dict(Counter(r["matched_major"] for r in persons).most_common(25)),
        "skd_stage_all_takers": {
            "count_total": len([r for r in rows if r["tahap_sumber"] == "SKD"]),
            "count_hadir": len(skd_stage),
            "count_pg_umum": len(pg_skd_stage),
            "pct_pg_umum": round(len(pg_skd_stage) / len(skd_stage) * 100, 1) if skd_stage else 0,
            "by_status": dict(Counter(r["keterangan"] for r in rows if r["tahap_sumber"] == "SKD")),
            "total_skd": stats([r["total_skd"] for r in skd_stage]),
            "twk": stats([r["twk"] for r in skd_stage if r["twk"] is not None]),
            "tiu": stats([r["tiu"] for r in skd_stage if r["tiu"] is not None]),
            "tkp": stats([r["tkp"] for r in skd_stage if r["tkp"] is not None]),
            "gt_401_count": sum(1 for r in skd_stage if (r["total_skd"] or 0) > 401),
            "gte_401_count": sum(1 for r in skd_stage if (r["total_skd"] or 0) >= 401),
        },
        "integrasi_skb_takers_only": {
            "count": len(integ_stage),
            "total_skd": stats([r["total_skd"] for r in integ_stage]),
            "twk": stats([r["twk"] for r in integ_stage if r["twk"] is not None]),
            "tiu": stats([r["tiu"] for r in integ_stage if r["tiu"] is not None]),
            "tkp": stats([r["tkp"] for r in integ_stage if r["tkp"] is not None]),
            "gt_401_count": sum(1 for r in integ_stage if (r["total_skd"] or 0) > 401),
            "gte_401_count": sum(1 for r in integ_stage if (r["total_skd"] or 0) >= 401),
        },
        "combined_unique_hadir": {
            "count": len(all_valid),
            "count_pg_umum": len(pg_all),
            "total_skd": stats([r["total_skd"] for r in all_valid]),
            "gt_401_count": sum(1 for r in all_valid if (r["total_skd"] or 0) > 401),
            "gte_401_count": sum(1 for r in all_valid if (r["total_skd"] or 0) >= 401),
        },
        "top_15_skd": [
            {
                "nama": r["nama"],
                "instansi": r["instansi"],
                "jabatan": r["jabatan"],
                "major": r["matched_major"],
                "twk": r["twk"],
                "tiu": r["tiu"],
                "tkp": r["tkp"],
                "skd": r["total_skd"],
                "ket": r["keterangan"],
                "tahap": r["tahap_sumber"],
            }
            for r in rows_sorted[:15]
        ],
    }
    (BASE_DIR / "skd_2024_38_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDONE 38-MAJORS: {len(persons)} unique candidates -> {out_csv}", flush=True)


if __name__ == "__main__":
    main()
