"""Fetch hasil/integrasi PDFs from casn.kemendikdasmen.go.id/cpns/cpns2024 and check casn.kemenkum.go.id."""

from __future__ import annotations

import hashlib
import os
import re
import subprocess
import tempfile
import urllib.parse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0"


def curl_get(url: str, out: Path, max_time: int = 90) -> tuple[int, str]:
    res = subprocess.run(
        ["curl.exe", "-sS", "-k", "-L", "--max-time", str(max_time), "-A", UA, "-w", "%{http_code}|%{url_effective}", "-o", str(out), url],
        capture_output=True, text=True
    )
    if res.returncode != 0:
        return 0, url
    p = res.stdout.strip().split("|")
    return (int(p[0]) if p[0].isdigit() else 0), (p[1] if len(p) > 1 else url)


def main():
    existing = {hashlib.sha256(p.read_bytes()).hexdigest() for p in PDF_DIR.glob("*.pdf")}
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / "tmp.bin"
        for label, page_url in [
            ("kemendikdasmen_cpns2024", "https://casn.kemendikdasmen.go.id/cpns/cpns2024"),
            ("kemenkum_home", "https://casn.kemenkum.go.id/"),
            ("acehutara_pasca", "https://kepegawaian.acehutara.go.id/halaman/pengumuman-hasil-seleksi-cpns-formasi-2024-pasca-sanggah-dilingkungan-pemerintah-kabupaten-aceh-utara-tahun-anggaran-2024"),
        ]:
            code, eff = curl_get(page_url, tmp, max_time=30)
            if code >= 400 or not tmp.exists():
                print(label, "failed", code, flush=True)
                continue
            html = tmp.read_text(encoding="utf-8", errors="ignore")
            urls = set()
            for pat in (r'(?:href|src|data)\s*=\s*["\']([^"\']+)["\']', r'(https?://[^\s"\'<>]+)'):
                for m in re.findall(pat, html, flags=re.IGNORECASE):
                    u = urllib.parse.urljoin(eff, m)
                    low = u.lower()
                    if any(b in low for b in (".css", ".js", ".png", ".jpg", ".svg", "jadwal", "buku", "template", "pernyataan", "sanggah_format")):
                        continue
                    if any(k in low for k in ("hasil", "integrasi", "akhir", "lampiran", "rekap", "rincian", "download", "unduh")) and (
                        ".pdf" in low or "/s3/" in low or "drive.google" in low or "/download/" in low
                    ):
                        urls.add(u)
            print(f"[{label}] found {len(urls)} matching links", flush=True)
            for u in sorted(urls):
                print("  LINK:", u, flush=True)
                gm = re.search(r"drive\.google\.com/(?:file/d/|open\?id=)([A-Za-z0-9_-]+)", u)
                dl = f"https://drive.google.com/uc?export=download&id={gm.group(1)}" if gm else u
                c2, eff2 = curl_get(dl, tmp, max_time=90)
                if c2 < 400 and tmp.exists() and tmp.stat().st_size > 1000:
                    with open(tmp, "rb") as f:
                        if f.read(5) == b"%PDF-":
                            data = tmp.read_bytes()
                            h = hashlib.sha256(data).hexdigest()
                            if h not in existing:
                                existing.add(h)
                                base = re.sub(r"[^A-Za-z0-9._-]+", "_", os.path.basename(urllib.parse.urlparse(eff2).path) or "doc.pdf")
                                if not base.lower().endswith(".pdf"):
                                    base += ".pdf"
                                out_p = PDF_DIR / f"{label}__{hashlib.md5(u.encode()).hexdigest()[:8]}__{base}"[:150]
                                out_p.write_bytes(data)
                                print(f"    SAVED {out_p.name} ({len(data)/1024/1024:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
