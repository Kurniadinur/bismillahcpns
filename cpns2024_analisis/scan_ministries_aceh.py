"""Fast multiprocess pypdf pre-scanner to locate all Aceh placement blocks across large central ministry PDFs."""

from __future__ import annotations

import os
import re
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

from pypdf import PdfReader

from parse_all_extra_aceh import EXTRA_ACEH_KEYWORDS
from parse_new_ministries import norm_text

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

TARGETS = [
    "bps_1__ringkasan_integrasi.pdf",
    "bawaslu_1__ringkasan_integrasi.pdf",
    "bpom_1__hasil_akhir_integrasi.pdf",
    "kejaksaan_1__hasil_integrasi_ringkas.pdf",
    "kemenkeu_1__ringkasan_integrasi.pdf",
    "kemenag_1__rekap_integrasi.pdf",
    "kemenkumham_1__rincian_integrasi.pdf",
    "mahkamahagung_1__rincian_integrasi.pdf",
]


def scan_chunk(args: tuple[str, int, int]) -> list[tuple[int, str]]:
    pdf_path, s, e = args
    reader = PdfReader(pdf_path)
    out = []
    for idx in range(s, e):
        txt = reader.pages[idx].extract_text() or ""
        up = norm_text(txt).upper()
        for kw in EXTRA_ACEH_KEYWORDS:
            if kw in up and re.search(rf"(?<![A-Z]){re.escape(kw)}(?![A-Z])", up):
                if kw == "KANWIL I" and not re.search(r"KANWIL\s+I(?:\b|$)", up):
                    continue
                if kw in ("SUMATRA I", "SUMATERA I", "SUMATRA 1", "SUMATERA 1") and not re.search(
                    r"SUMAT[E]?RA\s+(?:I|1)(?:\b|$)", up
                ):
                    continue
                # Grab snippet showing Lokasi Formasi or first 220 chars
                m = re.search(r"((?:Instansi|Jabatan|Lokasi).*)", txt, flags=re.IGNORECASE)
                snip = norm_text(m.group(1) if m else txt)[:220]
                out.append((idx + 1, snip))
                break
    return out


def main() -> None:
    workers = min(8, max(2, os.cpu_count() or 4))
    for fn in TARGETS:
        p = PDF_DIR / fn
        if not p.exists():
            print(f"MISSING: {fn}")
            continue
        r = PdfReader(str(p))
        n = len(r.pages)
        chunk = max(250, n // workers + 1)
        tasks = [(str(p), i, min(n, i + chunk)) for i in range(0, n, chunk)]
        hits: list[tuple[int, str]] = []
        with ProcessPoolExecutor(max_workers=workers) as ex:
            for fut in as_completed([ex.submit(scan_chunk, t) for t in tasks]):
                hits.extend(fut.result())
        hits.sort()
        print(f"\n=== {fn} ({n}p): {len(hits)} Aceh-keyword pages ===", flush=True)
        for pno, snip in hits[:15]:
            print(f"  p.{pno}: {snip[:180]}")
        if len(hits) > 15:
            print(f"  ... (+{len(hits) - 15} more hit pages, last p.{hits[-1][0]})")


if __name__ == "__main__":
    main()
