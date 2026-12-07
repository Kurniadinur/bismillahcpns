"""List and download PDF files from a public Google Drive folder (Pemko Banda Aceh CPNS 2024)."""

from __future__ import annotations

import hashlib
import re
import ssl
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

FOLDER_URL = "https://drive.google.com/drive/folders/1baaSYJeEeDJQuwYbDXDWsE6SMcHkJVrG"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0"}
SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE


def main():
    req = urllib.request.Request(FOLDER_URL, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20, context=SSL_CTX) as resp:
        html = resp.read().decode("utf-8", errors="ignore")

    # Find Drive file IDs in folder HTML
    ids = list(dict.fromkeys(re.findall(r'data-id="([A-Za-z0-9_-]{20,})"', html)))
    if not ids:
        ids = list(dict.fromkeys(re.findall(r'"([A-Za-z0-9_-]{28,35})"', html)))
    print(f"Found {len(ids)} candidate IDs in Banda Aceh Drive folder", flush=True)

    existing = {hashlib.sha256(p.read_bytes()).hexdigest() for p in PDF_DIR.glob("*.pdf")}
    saved = 0
    for fid in ids[:12]:
        dl_url = f"https://drive.google.com/uc?export=download&id={fid}"
        try:
            r2 = urllib.request.Request(dl_url, headers=HEADERS)
            with urllib.request.urlopen(r2, timeout=30, context=SSL_CTX) as resp2:
                data = resp2.read(80 * 1024 * 1024)
                if data.startswith(b"%PDF"):
                    d = hashlib.sha256(data).hexdigest()
                    if d not in existing:
                        existing.add(d)
                        out = PDF_DIR / f"bandaaceh_1__{fid[:8]}__hasil_cpns_2024.pdf"
                        out.write_bytes(data)
                        saved += 1
                        print(f"Saved {out.name} ({len(data)/1024/1024:.2f} MB)", flush=True)
        except Exception as exc:
            print(f"Skip {fid}: {exc}", flush=True)
    print(f"Done Banda Aceh Drive: saved {saved} PDFs", flush=True)


if __name__ == "__main__":
    main()
