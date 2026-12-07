"""Inspect resolved announcement pages to find hidden PDF/download/Drive links and retry slow official PDFs."""

from __future__ import annotations

import hashlib
import json
import os
import re
import socket
import ssl
import time
import urllib.parse
import urllib.request
from pathlib import Path

socket.setdefaulttimeout(25)

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"

PAGES = [
    ("menpan_1", "https://www.menpan.go.id/files/1-lampiran-rekap-hasil-integrasi-skd-dan-skb-pengadaan-cpns-kementerian-panrb-tahun-anggaran-2024-2-form-surat-lamaran-cpns-kementerian-panrb-tahun-anggaran-2024"),
    ("menpan_2", "https://menpan.go.id/files/pengumuman-tentang-hasil-akhir-cpns-di-lingkungan-kementerian-panrb-tahun-anggaran-2024-jakarta-9-januari-2025"),
    ("acehbesar_1", "https://bkpsdm.acehbesarkab.go.id/?p=1200"),
    ("acehbaratdaya_1", "https://bkpsdm.acehbaratdayakab.go.id/berita/kategori/casn/pengumuman-tentang-hasil-integrasi-nilai-skd-dan-skb-seleksi-cpns-tahun-anggaran-2024"),
    ("acehutara_1", "https://kepegawaian.acehutara.go.id/halaman/pengumuman-hasil-seleksi-cpns-formasi-2024-pasca-sanggah-dilingkungan-pemerintah-kabupaten-aceh-utara-tahun-anggaran-2024"),
    ("bandaaceh_1", "https://bkpsdm.bandaacehkota.go.id/pengumuman-hasil-akhir-seleksi-cpns-pemko-banda-aceh-ta-2024-pra-sanggah/"),
    ("bireuen_1", "https://bkpsdm.bireuenkab.go.id/berita/kategori/berita-bkpsdm-bireuen/pengumuman-hasil-akhir-seleksi-calon-pegawai-negeri-sipil-cpns-di-lingkungan-pemerintah-kabupaten-tahun-anggaran-2024"),
    ("naganraya_1", "https://bkpsdm.naganrayakab.go.id/berita/kategori/pengumuman/pengumuman-hasil-akhir-seleksi-penerimaan-cpns-kabupaten-nagan-raya-tahun-anggaran-2024"),
    ("acehsingkil_1", "https://bkpsdm.acehsingkilkab.go.id/halaman/info-cpns-2024"),
    ("kemenkeu_1", "https://rekrutmen.kemenkeu.go.id/pengumuman/0343128c-7a60-450a-8a73-35ea35a75ebd"),
    ("atrbpn_2", "https://www.atrbpn.go.id/pengumuman/pengumuman-pasca-sanggah-hasil-akhir-cpns-ta-2024"),
    ("pu_pdf_direct", "https://bpsdm.pu.go.id/webbalaipensi/uploads/pdf/Pengumuman_Hasil_Seleksi_Pengadaan_CPNS_PUPR_2024.pdf"),
    ("kemenag_v2", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_v2.pdf"),
    ("kemenag_detail", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_detail.pdf"),
    ("pu_1", "https://bpsdm.pu.go.id/webbalaipensi/detailpost/pengumuman-hasil-seleksi-cpns-kementerian-pupr-tahun-2024"),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "*/*",
}

SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE


def fetch(url: str, max_bytes: int = 150 * 1024 * 1024, max_seconds: float = 150.0):
    t0 = time.monotonic()
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25, context=SSL_CTX) as resp:
        final_url = resp.geturl()
        ctype = (resp.headers.get("Content-Type") or "").lower()
        chunks = []
        total = 0
        while True:
            if time.monotonic() - t0 > max_seconds:
                raise TimeoutError("exceeded max_seconds")
            c = resp.read(65536)
            if not c:
                break
            chunks.append(c)
            total += len(c)
            if total > max_bytes:
                raise ValueError("exceeded max_bytes")
        return final_url, ctype, b"".join(chunks)


def existing_hashes() -> set[str]:
    return {hashlib.sha256(p.read_bytes()).hexdigest() for p in PDF_DIR.glob("*.pdf")}


def save_pdf(label: str, url: str, data: bytes, hashes: set[str]) -> str | None:
    if not data.startswith(b"%PDF"):
        return None
    d = hashlib.sha256(data).hexdigest()
    if d in hashes:
        return "DUPLICATE"
    hashes.add(d)
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", os.path.basename(urllib.parse.urlparse(url).path) or "doc.pdf")
    if not base.lower().endswith(".pdf"):
        base += ".pdf"
    p = PDF_DIR / f"{label}__{hashlib.md5(url.encode()).hexdigest()[:8]}__{base}"[:150]
    p.write_bytes(data)
    return str(p)


def main():
    hashes = existing_hashes()
    report = []
    for label, url in PAGES:
        entry = {"label": label, "url": url, "candidates": [], "downloaded": []}
        try:
            final_url, ctype, data = fetch(url)
            if data.startswith(b"%PDF"):
                s = save_pdf(label, final_url, data, hashes)
                if s and s != "DUPLICATE":
                    entry["downloaded"].append(s)
            else:
                html = data.decode("utf-8", errors="ignore")
                # Match href/src/data-url/raw URLs mentioning pdf, download, media, files, drive.google, bit.ly, s.id
                raw_urls = set()
                for pat in (
                    r'(?:href|src|data)\s*=\s*["\']([^"\']+)["\']',
                    r'(https?://[^\s"\'<>]+)',
                ):
                    for m in re.findall(pat, html, flags=re.IGNORECASE):
                        abs_u = urllib.parse.urljoin(final_url, m)
                        low = abs_u.lower()
                        if any(k in low for k in (".pdf", "download", "/media/", "/files/", "drive.google", "bit.ly", "s.id", "unduh", "lampiran")):
                            if not any(b in low for b in (".css", ".js", ".png", ".jpg", ".jpeg", ".svg", ".ico", "wp-json", "xmlrpc", "fonts.googleapis", "template", "pernyataan", "pengunduran", "pppk", "2026")):
                                raw_urls.add(abs_u)
                entry["candidates"] = sorted(raw_urls)[:20]
                for cand in entry["candidates"][:10]:
                    # Transform drive file links
                    m = re.search(r"drive\.google\.com/(?:file/d/|open\?id=)([A-Za-z0-9_-]+)", cand)
                    if m:
                        cand_dl = f"https://drive.google.com/uc?export=download&id={m.group(1)}"
                    else:
                        cand_dl = cand
                    try:
                        fu, ct, pd = fetch(cand_dl, max_seconds=35.0)
                        if pd.startswith(b"%PDF"):
                            s = save_pdf(label, fu, pd, hashes)
                            if s and s != "DUPLICATE":
                                entry["downloaded"].append(s)
                    except Exception:
                        pass
        except Exception as exc:
            entry["error"] = str(exc)
        report.append(entry)
        print(f"[{label}] candidates={len(entry['candidates'])} downloaded={len(entry['downloaded'])}", flush=True)
        (BASE_DIR / "discover_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
