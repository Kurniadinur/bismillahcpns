"""Fast multiprocessing parser for BKN, Kemenkes, and Kemdikbudristek/Kemendikdasmen PDFs, merging into Aceh dataset."""

from __future__ import annotations

import csv
import json
import os
import re
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import pdfplumber
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

TARGET_PDFS = [
    "bkn_ringkasan_direct__dafcb840__01.-Lampiran-I-Ringkasan-Hasil-Integrasi-SKD-SKB-CPNS-BKN-T.A.-2024.pdf",
    "kemkes_3__e66af74e__Lampiran_I_Ringkasan_hasil_Integrasi_SKD_dan_SKB.pdf",
    "kemdikbud__fb3d2c51__Pengumuman_Hasil_Akhir_Seleksi_Kelulusan_Pasca_UD2_CPNS_2024_Lampiran_I.pdf",
]

TARGET_MAJORS = [
    "S-1 KEBIJAKAN PEMERINTAHAN",
    "S-1 SISTEM DAN TEKNOLOGI INFORMASI",
    "S-1 SISTEM INFORMASI",
    "S-1 ILMU INFORMATIKA",
    "S-1 ADMINISTRASI NEGARA",
    "S-1 TEKNIK INFORMATIKA",
    "S-1 MANAJEMEN",
    "S-1 TEKNOLOGI INFORMASI",
    "S-1 INFORMATIKA",
    "S-1 STUDI PEMERINTAHAN",
    "S-1 ADMINISTRASI PEMERINTAHAN DAERAH",
    "S-1 ADMINISTRASI PUBLIK",
    "S-1 ILMU PEMERINTAHAN",
    "S-1 MANAJEMEN DAN KEBIJAKAN PUBLIK",
    "S-1 MANAJEMEN PEMERINTAHAN",
    "S-1 STUDI KEBIJAKAN PUBLIK",
]

MAJOR_PATTERNS = []
for maj in TARGET_MAJORS:
    core = maj.replace("S-1 ", "")
    pat = re.compile(rf"(?:^|[\s|/,;:(])S\s*[-.]?\s*1\s+{re.escape(core)}(?=$|[\s|/,;:)])")
    MAJOR_PATTERNS.append((maj, pat))

QUICK_KEYWORDS = [
    "KEBIJAKAN PEMERINTAHAN",
    "SISTEM DAN TEKNOLOGI INFORMASI",
    "SISTEM INFORMASI",
    "ILMU INFORMATIKA",
    "ADMINISTRASI NEGARA",
    "TEKNIK INFORMATIKA",
    "MANAJEMEN",
    "TEKNOLOGI INFORMASI",
    "INFORMATIKA",
    "STUDI PEMERINTAHAN",
    "ADMINISTRASI PEMERINTAHAN DAERAH",
    "ADMINISTRASI PUBLIK",
    "ILMU PEMERINTAHAN",
    "MANAJEMEN DAN KEBIJAKAN PUBLIK",
    "MANAJEMEN PEMERINTAHAN",
    "STUDI KEBIJAKAN PUBLIK",
]

ACEH_KEYWORDS = [
    "ACEH",
    "BANDA ACEH",
    "SABANG",
    "LHOKSEUMAWE",
    "LANGSA",
    "SUBULUSSALAM",
    "PIDIE",
    "BIREUEN",
    "SIMEULUE",
    "NAGAN RAYA",
    "BENER MERIAH",
    "GAYO LUES",
    "MEULABOH",
    "TAKENGON",
    "TAPAKTUAN",
    "BLANGPIDIE",
    "CALANG",
    "JANTHO",
    "SIGLI",
    "LHOKSUKON",
    "IDI RAYEUK",
    "KARANG BARU",
    "KUALA SIMPANG",
    "BLANGKEJEREN",
    "KUTACANE",
    "REDELONG",
    "SINABANG",
    "SINGKIL",
    "SUKA MAKMUE",
    "MEUREUDU",
    "SUMATRA I",
    "SUMATERA I",
    "SUMATRA 1",
    "SUMATERA 1",
    "KANREG XIII",
    "KANREG 13",
    "KANWIL I",
    "BWS SUMATERA I",
    "BWS SUMATRA I",
    "SYIAH KUALA",
    "MALIKUSSALEH",
    "TEUKU UMAR",
    "UNIVERSITAS SAMUDRA",
    "LLDIKTI WILAYAH XIII",
    "BALAI PELESTARIAN KEBUDAYAAN WILAYAH I",
]


def norm_text(s: str | None) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def match_target_major(text: str) -> str | None:
    up = norm_text(text).upper()
    if not up:
        return None
    for maj, pat in MAJOR_PATTERNS:
        if pat.search(up):
            return maj
    return None


def match_aceh_location(instansi: str, lokasi: str) -> str | None:
    combined = f"{instansi} | {lokasi}".upper()
    hits = []
    for kw in ACEH_KEYWORDS:
        if kw in combined:
            if kw == "KANWIL I" and not re.search(r"KANWIL\s+I(?:\b|$)", combined):
                continue
            if kw in ("SUMATRA I", "SUMATERA I", "SUMATRA 1", "SUMATERA 1") and not re.search(r"SUMAT[E]?RA\s+(?:I|1)(?:\b|$)", combined):
                continue
            hits.append(kw)
    return ", ".join(hits[:4]) if hits else None


def is_passing_code(ket: str) -> bool:
    k = norm_text(ket).upper()
    return bool(re.search(r"(?:^|/)L(?:$|[-/\s])", k)) if k else False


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


def scan_chunk(args: tuple[str, int, int]) -> list[int]:
    pdf_path_str, start_idx, end_idx = args
    reader = PdfReader(pdf_path_str)
    matched = []
    for idx in range(start_idx, end_idx):
        txt = norm_text(reader.pages[idx].extract_text() or "").upper()
        if any(ak in txt for ak in ACEH_KEYWORDS) and any(kw in txt for kw in QUICK_KEYWORDS):
            matched.append(idx)
    return matched


def extract_block_header(page_text: str, tables: list) -> dict[str, str]:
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
    m_jen = re.search(r"Jenis Formasi\s*:\s*(?:\d+\s*-\s*)?(.*?)(?=\n|$)", page_text)
    if m_jen:
        info["jenis_formasi"] = clean_trailing_count(m_jen.group(1))
    for tbl in tables:
        for row in tbl:
            if row and len(row) >= 2 and norm_text(row[0]).upper() == "PENDIDIKAN":
                info["pendidikan_formasi"] = norm_text(row[1])
                break
    return info


def parse_one_pdf(pdf_path: Path) -> list[dict]:
    reader = PdfReader(str(pdf_path))
    n_pages = len(reader.pages)
    chunk_size = 400
    tasks = [(str(pdf_path), i, min(n_pages, i + chunk_size)) for i in range(0, n_pages, chunk_size)]
    workers = min(6, max(1, (os.cpu_count() or 2)))
    print(f"Pre-scanning {pdf_path.name} ({n_pages} pages, {workers} workers)...", flush=True)

    raw_hits = set()
    with ProcessPoolExecutor(max_workers=workers) as ex:
        futs = [ex.submit(scan_chunk, t) for t in tasks]
        for fut in as_completed(futs):
            raw_hits.update(fut.result())

    cand_pages = set()
    for idx in raw_hits:
        for d in (-2, -1, 0, 1, 2):
            if 0 <= idx + d < n_pages:
                cand_pages.add(idx + d)

    print(f"  Found {len(raw_hits)} hit pages -> scanning {len(cand_pages)} pages with pdfplumber...", flush=True)
    if not cand_pages:
        return []

    rows_out = []
    ctx = {"instansi": "", "jabatan": "", "lokasi": "", "jenis_formasi": "", "pendidikan_formasi": ""}
    with pdfplumber.open(str(pdf_path)) as pdf:
        for pno in sorted(cand_pages):
            page = pdf.pages[pno]
            txt = page.extract_text() or ""
            tables = page.extract_tables() or []
            hdr = extract_block_header(txt, tables)
            if hdr.get("jabatan"):
                ctx.update(hdr)
            if "HASIL INTEGRASI SKD DAN SKB" not in txt:
                continue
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
                    matched_major = match_target_major(pend) if pend else match_target_major(ctx.get("pendidikan_formasi", ""))
                    rows_out.append({
                        "source_pdf": pdf_path.name,
                        "page": pno + 1,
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
    print(f"  Extracted {sum(1 for r in rows_out if r['matched_major'])} target-major rows from {pdf_path.name}", flush=True)
    return rows_out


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
    new_rows_raw = []
    for fn in TARGET_PDFS:
        p = PDF_DIR / fn
        if p.exists():
            new_rows_raw.extend(parse_one_pdf(p))

    # Load existing rows from semua_peserta_aceh.csv
    existing_rows = []
    with open(BASE_DIR / "semua_peserta_aceh.csv", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            for col in ("ipk", "twk", "tiu", "tkp", "total_skd", "skor_skd_40", "nilai_skb", "skor_skb_60", "nilai_akhir", "passing_min_nilai_akhir_blok", "passing_min_skd_blok", "passing_min_skb_blok", "selisih_dari_ambang_lulus"):
                r[col] = to_float(r.get(col))
            r["lulus"] = str(r.get("lulus", "")).strip().lower() == "true"
            r["page"] = int(r["page"])
            existing_rows.append(r)

    # Combine & benchmark within blocks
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
    failed = sorted([r for r in matched if not r["lulus"]], key=lambda x: (x["nilai_akhir"] if x["nilai_akhir"] is not None else -1), reverse=True)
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
    print(f"\nMERGED TOTAL: {len(matched)} candidates ({len(passed)} passed, {len(failed)} failed), SDMA={len(sdma_rows)}")


if __name__ == "__main__":
    main()
