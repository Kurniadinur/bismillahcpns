"""Download 2024 SKD result PDFs into cpns2024_analisis/pdfs_skd/."""

from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import tempfile
import urllib.parse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
SKD_DIR = BASE_DIR / "pdfs_skd"
LOG_PATH = BASE_DIR / "skd_download_log.json"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0"

SEEDS = [
    ("bps_skd", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGivm6dZN1GhCfF6dLV5Qs1swRXgDy-Hc7_86wlPcK0C41EUMt2rrSbap1qyPaB0coZ13Oyu_C_2bZwfSnMLBkSzd08GmKaqMdckxxFGHYVARLLvOa7Hz0EtDMd3Toxo7qtLDYLEfdRnjvmAcEt7abn6dmxFqVQj8iNyeEJbDS2VQW4-p60ehokv8sNe9UpGSnY-m7uuA=="),
    ("acehprov_skd", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEAnCi3JliqVud9pBIa079TJUq2YQokP2MHhXvyD-X0-K4c_sjNlG6V5_6vYV_ouczMbpeu49jFVDS9JRSfNSzgUIf5qAmxQc5dCpmUupXoZQu_mO5AXZCtrdomnfytg5lUVhertqDrMg9T5xaf6rhdklNQAK133PWBmusQ9wItv-n-Zw_pdZwMwWpw_23HkDICNR1L6HpE4GKmVxf3jWVCEw4qp4fLKxc-ySFS4U1c6GOrDVe4ADk="),
    ("acehbesar_skd", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHsVNzMKHobYz14aAIYYJgvppljoGMgJVXrxmrzU8AZayD3EYMFcqomJWjaTFqcdsCE8-Qg-8ZnHgL_bHZHzsyO01c5hayY84mg_0_BX2jN5iOVkVZ4rs3T7NWzs5hMFg=="),
    ("bandaaceh_skd", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGZ42OVBfKkbBuBLrsiMcFuGd-3Af4jygNLwo23v2VEyVhNYGbYNUEBCvThofQZ2K1zR01aHN1on8GvsMZ5m07nnRnTO11LGCiWWHvSsBu0IsS-V9irrNzFngRSZ113_BH0OZ0ZhnEURgdl1Wm_iu1kwKqosxt10JpBeIucceKqU80mmRyjn1UwKbK7VlBvj7vFLXkAz-cYDgY0"),
    ("bkn_skd_1", "https://www.bkn.go.id/unggahan/2024/11/Pengumuman-Hasil-SKD-dan-Jadwal-SKB-CPNS-BKN-TA-2024.pdf"),
    ("bkn_skd_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF75d92SDGuV1kYBTxNBz7RVPJNP3cuadjcQR2u4Pz0LyIt0X-_9Sr5iy3GnhFgK40F6o_iN6I3u_KrMY2ODIcPr5o5stAZ5JdFjYs_ArGrJNdzv7TKeSEUtVHQBLBfQ9E7FWVomWTjKA-DMzZaExEAoH-Huo8K7z-Ue5UEGQFFBhf5imcnfw=="),
    ("kemkes_skd_1", "https://casn.kemkes.go.id/documents24/cpns/Pengumuman_Hasil_SKD_2024_ok.pdf"),
    ("kemkes_skd_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGUJIoH_pHChlU8uDGAS1pc_mebBowhRxE4Y81cOC_FhC850Q4FlkF4upJV9inP2TwGhrWh4pISJr9SedevvUeqNnYL1GL87T37EMSexgV34agcdh62YPZZ4zxgpjTb27VYKq41KedvHqZqa0Y3bqAMEXsmhUdYlaJf8SuOwY21b84="),
    ("kemdikbud_skd", "https://casn.kemendikdasmen.go.id/download/pdf/renada2024/Hasil%20Seleksi%20Kompetensi%20Dasar%20(SKD)%20Seleksi%20Penerimaan%20CPNS%20Kemdikbudristek%20TA%202024.pdf"),
]


def curl_get(url: str, out: Path, max_time: int = 120) -> tuple[int, str]:
    res = subprocess.run(
        ["curl.exe", "-sS", "-k", "-L", "--max-time", str(max_time), "--connect-timeout", "15", "-A", UA, "-w", "%{http_code}|%{url_effective}", "-o", str(out), url],
        capture_output=True, text=True
    )
    if res.returncode != 0:
        raise RuntimeError(res.stderr.strip() or f"curl rc={res.returncode}")
    p = res.stdout.strip().split("|")
    return (int(p[0]) if p[0].isdigit() else 0), (p[1] if len(p) > 1 else url)


def save_if_pdf(label: str, url: str, tmp: Path, existing: set[str]) -> str | None:
    if not tmp.exists() or tmp.stat().st_size < 1000:
        return None
    with open(tmp, "rb") as f:
        if f.read(5) != b"%PDF-":
            return None
    data = tmp.read_bytes()
    h = hashlib.sha256(data).hexdigest()
    if h in existing:
        return "DUPLICATE"
    existing.add(h)
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", os.path.basename(urllib.parse.urlparse(url).path) or "doc.pdf")
    if not base.lower().endswith(".pdf"):
        base += ".pdf"
    out = SKD_DIR / f"{label}__{hashlib.md5(url.encode()).hexdigest()[:8]}__{base}"[:150]
    out.write_bytes(data)
    return str(out)


def extract_links(html: str, base_url: str) -> list[str]:
    found = set()
    for pat in (r'(?:href|src|data)\s*=\s*["\']([^"\']+)["\']', r'(https?://[^\s"\'<>]+)'):
        for m in re.findall(pat, html, flags=re.IGNORECASE):
            u = urllib.parse.urljoin(base_url, m)
            low = u.lower()
            if any(b in low for b in (".css", ".js", ".png", ".jpg", ".svg", "jadwal", "tatib", "tata_tertib", "2026", "pppk", "integrasi", "akhir")):
                continue
            if any(k in low for k in (".pdf", "drive.google.com/file", "drive.google.com/open", "drive.google.com/drive/folders", "/download", "unduh")):
                found.add(u)
    return sorted(found)[:15]


def main():
    SKD_DIR.mkdir(parents=True, exist_ok=True)
    existing = {hashlib.sha256(p.read_bytes()).hexdigest() for p in SKD_DIR.glob("*.pdf")}
    logs = []
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td) / "resp.bin"
        for label, seed in SEEDS:
            entry = {"label": label, "seed": seed, "resolved": None, "status": None, "saved": []}
            try:
                code, eff = curl_get(seed, tmp, max_time=120)
                entry["resolved"] = eff
                if code >= 400:
                    entry["status"] = f"http_{code}"
                else:
                    s = save_if_pdf(label, eff, tmp, existing)
                    if s and s != "DUPLICATE":
                        entry["saved"].append(s)
                        entry["status"] = "pdf_direct"
                    elif s == "DUPLICATE":
                        entry["status"] = "pdf_duplicate"
                    else:
                        html = tmp.read_text(encoding="utf-8", errors="ignore")
                        links = extract_links(html, eff)
                        for lk in links:
                            gm = re.search(r"drive\.google\.com/(?:file/d/|open\?id=)([A-Za-z0-9_-]+)", lk)
                            dl = f"https://drive.google.com/uc?export=download&id={gm.group(1)}" if gm else lk
                            # If google drive folder, extract file ids inside it
                            if "drive.google.com/drive/folders/" in lk:
                                try:
                                    c_f, _ = curl_get(lk, tmp, max_time=30)
                                    if c_f < 400:
                                        f_html = tmp.read_text(encoding="utf-8", errors="ignore")
                                        for fid in list(dict.fromkeys(re.findall(r'data-id="([A-Za-z0-9_-]{20,})"', f_html)))[:8]:
                                            try:
                                                c3, eff3 = curl_get(f"https://drive.google.com/uc?export=download&id={fid}", tmp, max_time=90)
                                                if c3 < 400:
                                                    s3 = save_if_pdf(label, eff3, tmp, existing)
                                                    if s3 and s3 != "DUPLICATE":
                                                        entry["saved"].append(s3)
                                            except Exception:
                                                pass
                                except Exception:
                                    pass
                                continue
                            try:
                                c2, eff2 = curl_get(dl, tmp, max_time=90)
                                if c2 < 400:
                                    s2 = save_if_pdf(label, eff2, tmp, existing)
                                    if s2 and s2 != "DUPLICATE":
                                        entry["saved"].append(s2)
                            except Exception:
                                pass
                        entry["status"] = f"html ({len(links)} links, {len(entry['saved'])} saved)"
            except Exception as exc:
                entry["status"] = f"error: {exc}"
            logs.append(entry)
            print(f"[{label}] -> {entry['status']} | {entry['resolved']}", flush=True)
            LOG_PATH.write_text(json.dumps(logs, indent=2, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
