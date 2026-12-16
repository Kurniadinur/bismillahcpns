"""Extract Aceh & Sumatera I CPNS 2024 candidates for 24 Statistisi Ahli Pertama majors from local PDFs."""

from __future__ import annotations

import json
import os
import re
from collections import Counter
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import pdfplumber
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
PDF_INTEG_DIR = BASE_DIR / "pdfs"
PDF_SKD_DIR = BASE_DIR / "pdfs_skd"
OUT_JS = ROOT_DIR / "js" / "data" / "statistisi2024-aceh.js"

STATISTISI_24 = [
    "D-IV MANAJEMEN",
    "D-IV TEKNIK INDUSTRI",
    "D-IV TEKNIK LINGKUNGAN",
    "D-IV ILMU KOMUNIKASI",
    "D-IV EKONOMI",
    "D-IV STATISTIKA",
    "D-IV TEKNIK PERTAMBANGAN",
    "D-IV MATEMATIKA",
    "D-IV PERTANIAN",
    "D-IV PENDIDIKAN MATEMATIKA",
    "D-IV ILMU SOSIAL",
    "D-IV SAINS DATA TERAPAN",
    "S-1 MATEMATIKA",
    "S-1 EKONOMI",
    "S-1 MANAJEMEN",
    "S-1 PERTANIAN",
    "S-1 ILMU SOSIAL",
    "S-1 TEKNIK LINGKUNGAN",
    "S-1 TEKNIK PERTAMBANGAN",
    "S-1 TEKNIK INDUSTRI",
    "S-1 PENDIDIKAN MATEMATIKA",
    "S-1 STATISTIKA",
    "S-1 ILMU KOMUNIKASI",
    "S-1 SAINS DATA",
]

ACEH_PDF_PREFIXES = ("aceh", "bandaaceh", "pidie", "simeulue", "abdya", "bireuen", "gayolues", "naganraya", "sabang")
ACEH_KEYWORDS = (
    "ACEH",
    "PIDIE",
    "SIMEULUE",
    "SUMATRA I",
    "SUMATERA I",
    "KANWIL I",
    "SABANG",
    "LHOKSEUMAWE",
    "LANGSA",
    "MEULABOH",
    "TAKENGON",
    "BIREUEN",
    "NAGAN RAYA",
    "BENER MERIAH",
    "GAYO LUES",
    "SUBULUSSALAM",
    "TAPAKTUAN",
    "BLANGPIDIE",
    "CALANG",
    "JANTHO",
    "SIGLI",
    "LHOKSUKON",
    "SYIAH KUALA",
    "USK",
    "AR-RANIRY",
    "TEUKU UMAR",
    "MALIKUSSALEH",
    "SAMUDRA",
    "ISBI ACEH",
    "SINGKIL",
    "KUTACANE",
    "PANWASLIH",
)

MAJORS_SORTED = sorted(STATISTISI_24, key=len, reverse=True)
MAJOR_PATTERNS = []
PRESCAN_PATTERNS = []
for maj in MAJORS_SORTED:
    if maj.startswith("D-IV "):
        core = maj[5:]
        deg = r"(?:D\s*[-.]?\s*IV|D\s*[-.]?\s*4)"
    else:
        core = maj[4:]
        deg = r"S\s*[-.]?\s*1"
    MAJOR_PATTERNS.append((maj, re.compile(rf"(?:^|[\s|/,;:(]){deg}\s+{re.escape(core)}(?=$|[\s|/,;:)])")))
    PRESCAN_PATTERNS.append(re.compile(rf"(?:^|[\s|/,;:(]){deg}\s+{re.escape(core)}"))

PARTICIPANT_NO_RE = re.compile(r"24\d{13,}")


def norm_text(s: str | None) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def prescan_matches(txt_upper: str) -> bool:
    return any(pat.search(txt_upper) for pat in PRESCAN_PATTERNS)


def match_major(text: str) -> str | None:
    up = norm_text(text).upper()
    if not up:
        return None
    for maj, pat in MAJOR_PATTERNS:
        if pat.search(up):
            return maj
    return None


def to_num(val: str | None) -> int | float | None:
    if not val:
        return None
    cleaned = re.sub(r"[^0-9.,-]", "", val).replace(",", ".")
    try:
        f = float(cleaned)
        return int(f) if f.is_integer() else round(f, 3)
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


def is_aceh_blob(blob: str) -> bool:
    up = blob.upper()
    return any(k in up for k in ACEH_KEYWORDS)


def scan_pdf_pages(args: tuple[str, int, int, bool]) -> list[int]:
    pdf_path_str, start_idx, end_idx, is_aceh_pdf = args
    reader = PdfReader(pdf_path_str)
    matched = []
    in_aceh = is_aceh_pdf
    if not is_aceh_pdf and start_idx > 0:
        for b in range(1, min(16, start_idx + 1)):
            pt = reader.pages[start_idx - b].extract_text() or ""
            if "Lokasi Formasi" in pt or "Jabatan Formasi" in pt:
                in_aceh = is_aceh_blob(pt)
                break

    for idx in range(start_idx, end_idx):
        raw_txt = reader.pages[idx].extract_text() or ""
        if "REKAP HASIL" in raw_txt or "(RINCIAN)" in raw_txt:
            continue
        if not is_aceh_pdf and ("Lokasi Formasi" in raw_txt or "Jabatan Formasi" in raw_txt):
            in_aceh = is_aceh_blob(raw_txt)
        if not in_aceh:
            continue
        if not PARTICIPANT_NO_RE.search(raw_txt):
            continue
        up = norm_text(raw_txt).upper()
        if prescan_matches(up):
            matched.append(idx)
    return matched


def extract_batch(args: tuple[str, list[int], bool, bool, str, bool]) -> list[dict]:
    pdf_path_str, pnos, is_integ, is_skd, pdf_name, is_aceh_pdf = args
    tahap = "S" if is_skd else "I"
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

                inst = ctx.get("instansi", "")
                if not inst and pdf_name.startswith("kemkes_skd_1"):
                    inst = "3011 Kementerian Kesehatan"
                elif not inst and pdf_name.startswith("kejaksaan_1"):
                    inst = "Kejaksaan Agung"
                lok = ctx.get("lokasi", "")
                if not is_aceh_pdf and not is_aceh_blob(f"{inst} {lok} {pdf_name}"):
                    continue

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
                        maj = match_major(pend)
                        if not maj:
                            continue
                        twk = to_num(row[6])
                        tiu = to_num(row[7])
                        tkp = to_num(row[8])
                        skd = to_num(row[9])
                        skb = to_num(row[11])
                        akhir = to_num(row[13])
                        ket = norm_text(row[14])
                        pg = 1 if (skd and skd > 0 and (twk or 0) >= 65 and (tiu or 0) >= 80 and (tkp or 0) >= 166) else 0
                        out.append({
                            "t": tahap,
                            "a": 1,
                            "i": inst,
                            "j": ctx.get("jabatan", ""),
                            "l": lok,
                            "np": c1,
                            "n": norm_text(row[2]),
                            "m": maj,
                            "twk": twk,
                            "tiu": tiu,
                            "tkp": tkp,
                            "skd": skd,
                            "skb": skb,
                            "akhir": akhir,
                            "lulus": ket.upper().startswith("P/L"),
                            "ket": ket,
                            "pg": pg,
                        })
                    elif is_skd and len(row) >= 10:
                        pend = norm_text(row[3])
                        maj = match_major(pend)
                        if not maj:
                            continue
                        twk = to_num(row[5])
                        tiu = to_num(row[6])
                        tkp = to_num(row[7])
                        skd = to_num(row[8])
                        ket = norm_text(row[9])
                        pg = 1 if (skd and skd > 0 and (twk or 0) >= 65 and (tiu or 0) >= 80 and (tkp or 0) >= 166) else 0
                        out.append({
                            "t": tahap,
                            "a": 1,
                            "i": inst,
                            "j": ctx.get("jabatan", ""),
                            "l": lok,
                            "np": c1,
                            "n": norm_text(row[2]),
                            "m": maj,
                            "twk": twk,
                            "tiu": tiu,
                            "tkp": tkp,
                            "skd": skd,
                            "ket": ket,
                            "pg": pg,
                        })
    return out


def process_pdf(pdf_path: Path) -> list[dict]:
    reader = PdfReader(str(pdf_path))
    n_pages = len(reader.pages)
    sample_idxs = [i for i in (0, 1, 2, 3, 5, 10, 15, 20, 25) if i < n_pages]
    samples = " ".join((reader.pages[i].extract_text() or "") for i in sample_idxs)

    is_rincian = "HASIL INTEGRASI SKD DAN SKB (RINCIAN)" in samples
    is_integ = ("HASIL INTEGRASI SKD DAN SKB" in samples or "REKAP HASIL INTEGRASI SKD DAN SKB" in samples) and not is_rincian
    is_skd = "HASIL SELEKSI KOMPETENSI DASAR" in samples and not is_integ
    if not is_integ and not is_skd:
        return []

    is_aceh_pdf = pdf_path.name.lower().startswith(ACEH_PDF_PREFIXES)
    workers = min(6, max(1, (os.cpu_count() or 2)))
    chunk_size = 800
    tasks = [(str(pdf_path), i, min(n_pages, i + chunk_size), is_aceh_pdf) for i in range(0, n_pages, chunk_size)]

    hits = set()
    with ProcessPoolExecutor(max_workers=workers) as ex:
        for fut in as_completed([ex.submit(scan_pdf_pages, t) for t in tasks]):
            hits.update(fut.result())

    if not hits:
        return []

    sorted_hits = sorted(hits)
    batches = [sorted_hits[i:i + 25] for i in range(0, len(sorted_hits), 25)]
    out = []
    with ProcessPoolExecutor(max_workers=workers) as ex:
        futs = [ex.submit(extract_batch, (str(pdf_path), b, is_integ, is_skd, pdf_path.name, is_aceh_pdf)) for b in batches]
        for fut in as_completed(futs):
            out.extend(fut.result())
    print(f"  {pdf_path.name}: {len(sorted_hits)} hit pages -> {len(out)} Aceh rows", flush=True)
    return out


def main() -> None:
    all_pdfs = []
    if PDF_SKD_DIR.exists():
        all_pdfs.extend(sorted(PDF_SKD_DIR.glob("*.pdf")))
    if PDF_INTEG_DIR.exists():
        all_pdfs.extend(sorted(PDF_INTEG_DIR.glob("*.pdf")))

    raw = []
    for p in all_pdfs:
        raw.extend(process_pdf(p))

    # Build deduplicated SKD pool (prefer Integrasi record so skb/akhir are preserved if present)
    by_np: dict[str, dict] = {}
    integ_by_np: dict[str, dict] = {}
    for r in raw:
        np = r["np"]
        if r["t"] == "I":
            if np not in integ_by_np:
                integ_by_np[np] = r
            by_np[np] = r
        else:
            if np not in by_np:
                by_np[np] = r

    rows = sorted(by_np.values(), key=lambda x: ((x.get("skd") or -1), (x.get("tkp") or -1), (x.get("tiu") or -1), (x.get("twk") or -1)), reverse=True)
    integrasi = sorted(integ_by_np.values(), key=lambda x: ((x.get("akhir") or -1), (x.get("skd") or -1)), reverse=True)

    payload = {
        "meta": {
            "totalAceh": len(rows),
            "totalIntegrasi": len(integrasi),
        },
        "rows": rows,
        "integrasi": integrasi,
    }

    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    header = "// Data CPNS 2024 penempatan Aceh & Sumatera I untuk 24 jurusan Statistisi Ahli Pertama\n"
    OUT_JS.write_text(
        header + "window.STATISTISI2024_ACEH_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"\nDONE! Total unique Aceh Statistisi-24: {len(rows)} (Integrasi: {len(integrasi)}) -> {OUT_JS} ({OUT_JS.stat().st_size / 1024:.1f} KB)", flush=True)
    print("Top majors:", Counter(r["m"] for r in rows).most_common(15), flush=True)


if __name__ == "__main__":
    main()
