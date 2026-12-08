"""Download Kemdikbudristek/Kemendikdasmen CPNS 2024 Hasil Akhir Lampiran PDFs cleanly."""

from __future__ import annotations

import hashlib
import html as html_lib
import os
import re
import subprocess
import tempfile
import urllib.parse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0"


def curl_get(url: str, out: Path, max_time: int = 120) -> tuple[int, str]:
    res = subprocess.run(
        ["curl.exe", "-sS", "-k", "-L", "--max-time", str(max_time), "-A", UA, "-w", "%{http_code}|%{url_effective}", "-o", str(out), url],
        capture_output=True, text=True
    )
    if res.returncode != 0:
        return 0, url
    p = res.stdout.strip().split("|")
    return (int(p[0]) if p[0].isdigit() else 0), (p[1] if len(p) > 1 else url)


def encode_url(raw: str) -> str:
    u = html_lib.unescape(raw).strip()
    parsed = urllib.parse.urlsplit(u)
    path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe="/:@")
    qs = urllib.parse.parse_qsl(parsed.query, keep_blank_values=True)
    query = urllib.parse.urlencode(qs)
    return urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, path, query, parsed.fragment))


def main():
    existing = {hashlib.sha256(p.read_bytes()).hexdigest() for p in PDF_DIR.glob("*.pdf")}
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / "tmp.bin"
        code, eff = curl_get("https://casn.kemendikdasmen.go.id/cpns/cpns2024", tmp, max_time=30)
        if code >= 400 or not tmp.exists():
            print("Failed to fetch kemendikdasmen index:", code)
            return
        body = tmp.read_text(encoding="utf-8", errors="ignore")
        raw_links = re.findall(r'href\s*=\s*["\']([^"\']+)["\']', body, flags=re.IGNORECASE)
        targets = []
        seen = set()
        for rl in raw_links:
            u = encode_url(urllib.parse.urljoin(eff, html_lib.unescape(rl)))
            low = u.lower()
            if u in seen:
                continue
            seen.add(u)
            # Only download Hasil Akhir / Kelulusan / Lampiran I-VI PDFs (not administrasi, jadwal, buku, pembatalan, preview)
            if ("hasil" in low and "akhir" in low) and ("lampiran" in low or "pasca" in low or "pra" in low) and ("/s3/unduh" in low or ".pdf" in low):
                if "penundaan" in low or "preview" in low:
                    continue
                targets.append(u)

        print(f"Found {len(targets)} Kemdikbud/Kemendikdasmen Hasil Akhir links", flush=True)
        for u in sorted(targets):
            print("  FETCH:", u, flush=True)
            c2, eff2 = curl_get(u, tmp, max_time=120)
            if c2 < 400 and tmp.exists() and tmp.stat().st_size > 1000:
                with open(tmp, "rb") as f:
                    if f.read(5) == b"%PDF-":
                        data = tmp.read_bytes()
                        h = hashlib.sha256(data).hexdigest()
                        if h not in existing:
                            existing.add(h)
                            qs = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(u).query))
                            fn = qs.get("fn") or os.path.basename(urllib.parse.urlparse(eff2).path) or "doc.pdf"
                            fn = re.sub(r"[^A-Za-z0-9._-]+", "_", fn)
                            if not fn.lower().endswith(".pdf"):
                                fn += ".pdf"
                            out_p = PDF_DIR / f"kemdikbud__{hashlib.md5(u.encode()).hexdigest()[:8]}__{fn}"[:150]
                            out_p.write_bytes(data)
                            print(f"    SAVED {out_p.name} ({len(data)/1024/1024:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
