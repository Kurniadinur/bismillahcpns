"""Parse downloaded CPNS 2024 integration & SKD PDFs and analyze failed Aceh candidates for target majors."""

from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import pdfplumber
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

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
]

ACEH_LOCAL_PREFIXES = ("aceh", "bandaaceh", "pidie", "simeulue", "bireuen", "naganraya", "lhokseumawe")


def norm_text(s: str | None) -> str:
    if not s:
        return ""
    return re.sub(r"\s+", " ", s).strip()


def match_target_major(text: str) -> str | None:
    up = norm_text(text).upper()
    if not up:
        return None
    for maj, pat in MAJOR_PATTERNS:
        if pat.search(up):
            return maj
    return None


def match_aceh_location(instansi: str, lokasi: str, filename: str) -> str | None:
    combined = f"{instansi} | {lokasi} | {filename}".upper()
    hits = []
    for kw in ACEH_KEYWORDS:
        if kw in combined:
            # Avoid false positive "KANWIL I" matching "KANWIL II" / "KANWIL III" / "KANWIL IV"
            if kw == "KANWIL I" and not re.search(r"KANWIL\s+I(?:\b|$)", combined):
                continue
            if kw in ("SUMATRA I", "SUMATERA I", "SUMATRA 1", "SUMATERA 1") and not re.search(r"SUMAT[E]?RA\s+(?:I|1)(?:\b|$)", combined):
                continue
            hits.append(kw)
    return ", ".join(hits[:4]) if hits else None


def is_passing_code(ket: str) -> bool:
    k = norm_text(ket).upper()
    if not k:
        return False
    return bool(re.search(r"(?:^|/)L(?:$|[-/\s])", k))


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


def extract_block_header(page_text: str, tables: list) -> dict[str, str]:
    info: dict[str, str] = {}
    joined = page_text

    m_inst = re.search(r"Instansi\s*:\s*(?:\d+\s*-\s*)?(.*?)(?=\n|$)", joined)
    if m_inst:
        info["instansi"] = clean_trailing_count(m_inst.group(1))
    else:
        m_inst2 = re.search(r"Instansi\s*:\s*(?:\d+\s+)?(.*?)(?=\n|$)", joined)
        if m_inst2:
            info["instansi"] = clean_trailing_count(m_inst2.group(1))

    m_jab = re.search(r"Jabatan Formasi\s*:\s*(?:[A-Z0-9-]+\s*-\s*)?(.*?)(?=\n|$)", joined)
    if m_jab:
        info["jabatan"] = clean_trailing_count(m_jab.group(1))

    m_lok = re.search(r"Jabatan Formasi\s*:[^\n]*\n(.*?)(?=\nJenis Formasi\s*:)", joined, flags=re.DOTALL)
    if m_lok:
        lok_lines = []
        for ln in m_lok.group(1).splitlines():
            ln_clean = re.sub(r"Lokasi Formasi\s*:\s*(?:\d+\s*-\s*)?", "", ln).strip()
            ln_clean = re.sub(r"\s+\d+\s*$", "", ln_clean).strip()
            if ln_clean:
                lok_lines.append(ln_clean)
        info["lokasi"] = norm_text(" ".join(lok_lines))

    m_jen = re.search(r"Jenis Formasi\s*:\s*(?:\d+\s*-\s*)?(.*?)(?=\n|$)", joined)
    if m_jen:
        info["jenis_formasi"] = clean_trailing_count(m_jen.group(1))

    for tbl in tables:
        for row in tbl:
            if row and len(row) >= 2 and norm_text(row[0]).upper() == "PENDIDIKAN":
                info["pendidikan_formasi"] = norm_text(row[1])
                break

    return info


def parse_pdf(pdf_path: Path) -> tuple[list[dict], list[dict]]:
    """Return (integration_rows, skd_only_rows)."""
    reader = PdfReader(str(pdf_path))
    n_pages = len(reader.pages)
    sample_idxs = [i for i in (0, 1, 2, 3, 5, 10, 11, 15, 20, 25) if i < n_pages]
    first_samples = " ".join((reader.pages[i].extract_text() or "") for i in sample_idxs)

    is_rincian = "HASIL INTEGRASI SKD DAN SKB (RINCIAN)" in first_samples
    is_integration = ("HASIL INTEGRASI SKD DAN SKB" in first_samples or "REKAP HASIL INTEGRASI SKD DAN SKB" in first_samples) and not is_rincian
    is_skd_only = "HASIL SELEKSI KOMPETENSI DASAR" in first_samples and not is_integration

    if not is_integration and not is_skd_only:
        print(f"  Skipping ({'RINCIAN' if is_rincian else 'non-table'}): {pdf_path.name}", flush=True)
        return [], []

    is_local_aceh_pdf = pdf_path.name.lower().startswith(ACEH_LOCAL_PREFIXES)
    candidate_pages = set()
    for idx, page in enumerate(reader.pages):
        if n_pages > 1000 and (idx + 1) % 2000 == 0:
            print(f"    ...pre-scanned {idx + 1}/{n_pages} pages of {pdf_path.name}", flush=True)
        txt = norm_text(page.extract_text() or "").upper()
        if not any(kw in txt for kw in QUICK_KEYWORDS):
            continue
        if not is_local_aceh_pdf:
            if not any(ak in txt for ak in ACEH_KEYWORDS):
                continue
        for back in (2, 1, 0):
            if idx - back >= 0:
                candidate_pages.add(idx - back)
        for fwd in (1, 2):
            if idx + fwd < n_pages:
                candidate_pages.add(idx + fwd)

    if not candidate_pages:
        print(f"  No matching Aceh+Major pages in {pdf_path.name}", flush=True)
        return [], []

    print(f"  Scanning {len(candidate_pages)}/{n_pages} candidate pages in {pdf_path.name} ({'SKD' if is_skd_only else 'INTEGRASI'})...", flush=True)

    integ_rows = []
    skd_rows = []
    ctx = {"instansi": "", "jabatan": "", "lokasi": "", "jenis_formasi": "", "pendidikan_formasi": ""}

    with pdfplumber.open(str(pdf_path)) as pdf:
        for pno in sorted(candidate_pages):
            page = pdf.pages[pno]
            txt = page.extract_text() or ""
            tables = page.extract_tables() or []
            hdr = extract_block_header(txt, tables)
            if hdr.get("jabatan"):
                ctx.update(hdr)

            if is_integration and "HASIL INTEGRASI SKD DAN SKB" not in txt:
                continue
            if is_skd_only and "HASIL SELEKSI KOMPETENSI DASAR" not in txt:
                continue

            aceh_hit = match_aceh_location(ctx.get("instansi", ""), ctx.get("lokasi", ""), pdf_path.name)
            if not aceh_hit:
                continue

            # Collect all valid participant rows on this page to compute block winner benchmark across ALL majors
            page_parsed_rows = []
            for tbl in tables:
                for row in tbl:
                    if not row:
                        continue
                    c0 = norm_text(row[0])
                    c1 = norm_text(row[1]) if len(row) > 1 else ""
                    if not (c0.isdigit() and re.match(r"^\d{14,}$", c1)):
                        continue

                    if is_integration and len(row) >= 15:
                        rec = {
                            "nama": norm_text(row[2]),
                            "tgl_lahir": norm_text(row[3]),
                            "pend": norm_text(row[4]),
                            "ipk": to_float(row[5]),
                            "twk": to_float(row[6]),
                            "tiu": to_float(row[7]),
                            "tkp": to_float(row[8]),
                            "total_skd": to_float(row[9]),
                            "skor_skd_40": to_float(row[10]),
                            "nilai_skb": to_float(row[11]),
                            "skor_skb_60": to_float(row[12]),
                            "nilai_akhir": to_float(row[13]),
                            "ket": norm_text(row[14]),
                        }
                        page_parsed_rows.append((c1, rec))
                    elif is_skd_only and len(row) >= 10:
                        rec = {
                            "nama": norm_text(row[2]),
                            "tgl_lahir": "",
                            "pend": norm_text(row[3]),
                            "ipk": None,
                            "twk": to_float(row[5]),
                            "tiu": to_float(row[6]),
                            "tkp": to_float(row[7]),
                            "total_skd": to_float(row[8]),
                            "skor_skd_40": None,
                            "nilai_skb": None,
                            "skor_skb_60": None,
                            "nilai_akhir": to_float(row[8]),
                            "ket": norm_text(row[9]),
                        }
                        page_parsed_rows.append((c1, rec))

            for c1, rec in page_parsed_rows:
                pend = rec["pend"]
                matched_major = match_target_major(pend) if pend else match_target_major(ctx.get("pendidikan_formasi", ""))
                item = {
                    "source_pdf": pdf_path.name,
                    "page": pno + 1,
                    "instansi": ctx.get("instansi", ""),
                    "jabatan": ctx.get("jabatan", ""),
                    "lokasi": ctx.get("lokasi", ""),
                    "jenis_formasi": ctx.get("jenis_formasi", ""),
                    "pendidikan_formasi": ctx.get("pendidikan_formasi", ""),
                    "aceh_match": aceh_hit,
                    "no_peserta": c1,
                    "nama": rec["nama"],
                    "tgl_lahir": rec["tgl_lahir"],
                    "pendidikan_peserta": pend,
                    "matched_major": matched_major or "",
                    "ipk": rec["ipk"],
                    "twk": rec["twk"],
                    "tiu": rec["tiu"],
                    "tkp": rec["tkp"],
                    "total_skd": rec["total_skd"],
                    "skor_skd_40": rec["skor_skd_40"],
                    "nilai_skb": rec["nilai_skb"],
                    "skor_skb_60": rec["skor_skb_60"],
                    "nilai_akhir": rec["nilai_akhir"],
                    "keterangan": rec["ket"],
                    "lulus": is_passing_code(rec["ket"]),
                }
                if is_integration:
                    integ_rows.append(item)
                else:
                    skd_rows.append(item)

    return integ_rows, skd_rows


def dedup_and_benchmark(raw_rows: list[dict]) -> tuple[list[dict], list[dict]]:
    # Deduplicate all rows (both target-major and non-target-major winners in same block)
    dedup: dict[tuple[str, str, str], dict] = {}
    for r in raw_rows:
        key = (r["no_peserta"], r["jabatan"], r["lokasi"])
        prev = dedup.get(key)
        if prev is None:
            dedup[key] = r
        else:
            if (not prev["lulus"] and r["lulus"]) or (
                "pra-sanggah" in prev["source_pdf"].lower() and "pra-sanggah" not in r["source_pdf"].lower()
            ):
                dedup[key] = r

    all_block_rows = list(dedup.values())
    form_groups = defaultdict(list)
    for r in all_block_rows:
        fkey = (r["instansi"], r["jabatan"], r["lokasi"], r["jenis_formasi"])
        form_groups[fkey].append(r)

    for grp in form_groups.values():
        winners = [g for g in grp if g["lulus"] and g["nilai_akhir"] is not None]
        min_win_akhir = min((w["nilai_akhir"] for w in winners), default=None)
        min_win_skd = min((w["total_skd"] for w in winners if w["total_skd"] is not None), default=None)
        min_win_skb = min((w["nilai_skb"] for w in winners if w["nilai_skb"] is not None), default=None)
        for g in grp:
            g["passing_min_nilai_akhir_blok"] = min_win_akhir
            g["passing_min_skd_blok"] = min_win_skd
            g["passing_min_skb_blok"] = min_win_skb
            g["selisih_dari_ambang_lulus"] = (
                round(g["nilai_akhir"] - min_win_akhir, 3)
                if (g["nilai_akhir"] is not None and min_win_akhir is not None)
                else None
            )

    matched_rows = [r for r in all_block_rows if r["matched_major"]]
    return matched_rows, all_block_rows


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
    all_integ_raw = []
    all_skd_raw = []
    for pdf_path in sorted(PDF_DIR.glob("*.pdf")):
        print(f"Processing {pdf_path.name}...", flush=True)
        ir, sr = parse_pdf(pdf_path)
        all_integ_raw.extend(ir)
        all_skd_raw.extend(sr)

    integ_matched, _ = dedup_and_benchmark(all_integ_raw)
    skd_matched, _ = dedup_and_benchmark(all_skd_raw)

    fieldnames = [
        "instansi", "jabatan", "lokasi", "jenis_formasi", "aceh_match",
        "no_peserta", "nama", "pendidikan_peserta", "matched_major", "ipk",
        "twk", "tiu", "tkp", "total_skd", "skor_skd_40",
        "nilai_skb", "skor_skb_60", "nilai_akhir", "keterangan",
        "passing_min_nilai_akhir_blok", "passing_min_skd_blok", "passing_min_skb_blok",
        "selisih_dari_ambang_lulus", "source_pdf", "page",
    ]

    failed_integ = sorted(
        [r for r in integ_matched if not r["lulus"]],
        key=lambda x: (x["nilai_akhir"] if x["nilai_akhir"] is not None else -1),
        reverse=True,
    )
    passed_integ = [r for r in integ_matched if r["lulus"]]

    with open(BASE_DIR / "peserta_gagal_aceh.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        w.writerows(failed_integ)

    with open(BASE_DIR / "semua_peserta_aceh.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames + ["lulus"], extrasaction="ignore")
        w.writeheader()
        w.writerows(sorted(integ_matched, key=lambda x: (x["instansi"], x["jabatan"], x["lokasi"], -(x["nilai_akhir"] or 0))))

    failed_skd = sorted(
        [r for r in skd_matched if not r["lulus"]],
        key=lambda x: (x["total_skd"] if x["total_skd"] is not None else -1),
        reverse=True,
    )
    passed_skd = [r for r in skd_matched if r["lulus"]]

    with open(BASE_DIR / "peserta_gagal_skd_pidie.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        w.writerows(failed_skd)

    failed_present = [r for r in failed_integ if r["keterangan"].upper() not in ("TH",)]
    summary = {
        "integrasi_skd_skb": {
            "total_matched_candidates": len(integ_matched),
            "total_passed": len(passed_integ),
            "total_failed": len(failed_integ),
            "failed_by_status": dict(Counter(r["keterangan"] for r in failed_integ)),
            "failed_by_instansi": dict(Counter(r["instansi"] for r in failed_integ).most_common()),
            "passed_by_instansi": dict(Counter(r["instansi"] for r in passed_integ).most_common()),
            "failed_by_major": dict(Counter(r["matched_major"] for r in failed_integ).most_common()),
            "passed_by_major": dict(Counter(r["matched_major"] for r in passed_integ).most_common()),
            "failed_by_jabatan": dict(Counter(r["jabatan"] for r in failed_integ).most_common(25)),
            "scores_failed_all": {
                "total_skd": stats([r["total_skd"] for r in failed_integ if r["total_skd"] is not None]),
                "twk": stats([r["twk"] for r in failed_integ if r["twk"] is not None]),
                "tiu": stats([r["tiu"] for r in failed_integ if r["tiu"] is not None]),
                "tkp": stats([r["tkp"] for r in failed_integ if r["tkp"] is not None]),
                "nilai_skb_hadir": stats([r["nilai_skb"] for r in failed_present if r["nilai_skb"] is not None]),
                "nilai_akhir_hadir": stats([r["nilai_akhir"] for r in failed_present if r["nilai_akhir"] is not None]),
            },
            "scores_passed": {
                "total_skd": stats([r["total_skd"] for r in passed_integ if r["total_skd"] is not None]),
                "twk": stats([r["twk"] for r in passed_integ if r["twk"] is not None]),
                "tiu": stats([r["tiu"] for r in passed_integ if r["tiu"] is not None]),
                "tkp": stats([r["tkp"] for r in passed_integ if r["tkp"] is not None]),
                "nilai_skb": stats([r["nilai_skb"] for r in passed_integ if r["nilai_skb"] is not None]),
                "nilai_akhir": stats([r["nilai_akhir"] for r in passed_integ if r["nilai_akhir"] is not None]),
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
                for r in failed_integ[:30]
            ],
        },
        "skd_only_pidie": {
            "total_matched_candidates": len(skd_matched),
            "total_passed_to_skb": len(passed_skd),
            "total_failed_skd": len(failed_skd),
            "failed_by_status": dict(Counter(r["keterangan"] for r in failed_skd)),
            "failed_by_major": dict(Counter(r["matched_major"] for r in failed_skd).most_common()),
            "scores_failed_skd": {
                "total_skd": stats([r["total_skd"] for r in failed_skd if r["total_skd"] is not None and r["total_skd"] > 0]),
                "twk": stats([r["twk"] for r in failed_skd if r["twk"] is not None and r["total_skd"] > 0]),
                "tiu": stats([r["tiu"] for r in failed_skd if r["tiu"] is not None and r["total_skd"] > 0]),
                "tkp": stats([r["tkp"] for r in failed_skd if r["tkp"] is not None and r["total_skd"] > 0]),
            },
            "scores_passed_to_skb": {
                "total_skd": stats([r["total_skd"] for r in passed_skd if r["total_skd"] is not None]),
            },
        },
    }

    (BASE_DIR / "analysis_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDONE INTEGRASI: {len(integ_matched)} total | {len(passed_integ)} passed | {len(failed_integ)} failed", flush=True)
    print(f"DONE SKD PIDIE: {len(skd_matched)} total | {len(passed_skd)} passed_to_skb | {len(failed_skd)} failed", flush=True)


if __name__ == "__main__":
    main()
