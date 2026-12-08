"""Second pass curl downloader for BKN Ringkasan, Kemendikdasmen, Kemenimipas, Kemenkum, MenPANRB."""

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
PDF_DIR = BASE_DIR / "pdfs"
LOG_PATH = BASE_DIR / "extra_download_log_2.json"

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

SEEDS = [
    ("bkn_ringkasan_direct", "https://www.bkn.go.id/storage/2025/01/01.-Lampiran-I-Ringkasan-Hasil-Integrasi-SKD-SKB-CPNS-BKN-T.A.-2024.pdf"),
    ("bkn_s1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGR8E-fh0iRm4wdJxa1KwShGasy_5UAINj5lHI1VaPxXzo_-BkHcKd29_oFfty7BJk4qIGUidnP6X8BC6KW06oK8jreZfuqWLSmjSyLd1YJnNx_EhkDlXz2XBFWr2I8rM6aHNltwtUkzoZsd-s_d-5_CqMYiKljlulB2i3soCEbAW6mGh6D-eRDk-g="),
    ("bkn_s2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEHcP98AtKiGUenvbZr2yfRxOYaFHZ9giJt6tkUPgehhvrWuycX9q6z7QLHLIifsq-tvQWZplB6a-pRdAiJhq3xHNrAqusMVLLEeKH3j2tYzjfFveHxNUSUeoqjf4i9xbGdVHH81ae-v7RU7T-NlJtzsbADsz_mvUT4r1g3q-v-eqV7pkfLGn72EGf4kxVoJ4fWrLWNBeaXZD9ycpDFOUg3RwH3"),
    ("bkn_s3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFpmCzf0i17YCXEJrVmr5PwOTp_FCkdOWTOuemGchhiTGSiYsL9mY2mZn2eBXbcTEIcWB8XqJJTsRMyPlY7WDniJq3m3iepXwcuraz3xtYdVaYB3mw3Lkvhz0DVLWJsvMKsSodRFBBQ9o91xlTD9XqH9OEX2NA6tpTlb0MXbiqwIreT81dtzR2EvzEWIbw250FFsnKWGPblvDGrPFM3-InGZIc="),
    ("bkn_s4", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFdOBaJFi1kjpFJKA2-AXM8lXp4DYR4Tx_q_AnuNIVx3CYUGx4XFPO-tM-nroAIGsnJVe5X7DY3IOpeAFWIyaZcsePJ8eQXOJk9f_5UmxTp62nvMjOiP3qLu83i64fCHZX4jrk2_UNGOaLPW7iNof44fA=="),
    ("menpan_s1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGn9_pWTk3q4uY2deJSm2XSTDtBJ7R_ZHOR3C1hjytfhYjrQM57OH-QrKwi1SmZPSG-TtQ55GaC497JSYSsGkv5Mzqw8gEVmZQOrhK_5ODrO5uJ4da80sFFadP6UtpsRQTP_kMd5S2vsawcq-WwyWgXfo8Mk7XFdaVdear241A-neKzZjCI_e0MAXYwDUgxHclxt56fGSJWk8b-QegFZFwbg34iB3itog4RMXODgn_8aJu5n5se2Lc3Q_V9V9oIWMXkIhyQFM4MnCVJhYJGBdrmuisySgtXkBV2wvZhVXfdgbs5rVdwTc80I44pUBPOQjXTofM="),
    ("kemendikdasmen_s1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHeCVDHKsKJ2ilxCHsb5_ZZBoFo1ndOujVRISUufMXDZ9p5WpTPph0qOQgiKftFCN9uvpEElKOpzVPchEXxcAkkPOkdHb8Ejil8FCjyA_wnX3ahXICrqqbUxurg2ug048VBdKF3sjJoE06qkwlnAXfxHzTY-51clVAVDmuY6U7NAnhb5FzmTA3C-mbn6qpxy42FpGq8bWOFheHou4UvxsB_S0Yx86LpUFCFHuR9fhlQ-wUwlSn31A3cYPDwKLujh3aOKGCjOr7j8RjcikXtReyj96O4vxM_ns4WPo-81smQEFnHBsvc6_ubmgFNLFrDg79ajO22Udg="),
    ("kemendikdasmen_s2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGjLKbz0T9mrldNqWU1P49QD77Wdmff9QEiqDjOjnDdjGQcLwIyjbOaXuK40oQWF7LQtxZAVt1AUTiW8H8gHUQmVeNUH2vUs_kWqv9KGg_mo8o2DMUI6KwDS1J8hAtBehe-C_d1eg=="),
    ("kemenimipas_s1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFdR5ikb11kzJk7GVtOTmDiRVh34IdYkrdJSehXAPDpru99QN1Mz2N6l5r3BanMTwEN9_vgr-DD7hUiaVBSPlRSyR7QVHaMml88ovWNJ0WH3mAJFqRXgP47lR9GnjYh0YNALFBTZvjHSpZkj4hXRrtkswdstPYGgJ4WX1rQFml0McVigMVgfG9LMSSu9QWQG-tl91gKsgyK-cpBr13QSXV1A3aU0j46c-jDlOM7nMJ_u7oSjTWIeyaofJgehcL0D4koxEX7SSXIemUEc2ucSaTBW8WqokXrnnM7KJ006g=="),
    ("kemenkum_s4", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGkPbN1v7qFcmKglgVHMssS0qakAiyOwpvQ0pTa46GoAiSr2wC6ffsLdSnICztdo-Eo9SL-pC0hxgMVjsj533umiREoEaaTB9uPR-ZZG7XPKFkZHbG-vqSjEkVh8g_w6IulTHWNOps53OjRSo4Vwf42emp3CsxU8rXqU3zOgKvrRWBKv8RRi2ZbEO7xlD4gFxMAxDj17g=="),
    ("casn_kemendikdasmen", "https://casn.kemendikdasmen.go.id/"),
    ("casn_kemenkum", "https://casn.kemenkum.go.id/"),
]

SKIP_DOMAINS = ("scribd.com", "youtube.com", "youtu.be", "wps.com", "slideshare.net")


def curl_fetch(url: str, out_file: Path, max_time: int = 45) -> tuple[int, str, str]:
    cmd = [
        "curl.exe", "-sS", "-k", "-L",
        "--max-time", str(max_time),
        "--connect-timeout", "15",
        "-A", UA,
        "-w", "\n__META__%{http_code}|%{url_effective}|%{content_type}",
        "-o", str(out_file),
        url,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.strip() or f"curl rc={res.returncode}")
    m = re.search(r"__META__(\d+)\|([^|]*)\|([^\r\n]*)", res.stdout)
    if not m:
        return 0, url, ""
    return int(m.group(1)), m.group(2).strip(), m.group(3).strip().lower()


def existing_hashes() -> set[str]:
    return {hashlib.sha256(p.read_bytes()).hexdigest() for p in PDF_DIR.glob("*.pdf")}


def save_if_pdf(label: str, url: str, tmp_path: Path, hashes: set[str]) -> str | None:
    if not tmp_path.exists() or tmp_path.stat().st_size < 1000:
        return None
    with open(tmp_path, "rb") as f:
        head = f.read(8)
    if not head.startswith(b"%PDF"):
        return None
    data = tmp_path.read_bytes()
    d = hashlib.sha256(data).hexdigest()
    if d in hashes:
        return "DUPLICATE"
    hashes.add(d)
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", os.path.basename(urllib.parse.urlparse(url).path) or "doc.pdf")
    if not base.lower().endswith(".pdf"):
        base += ".pdf"
    out = PDF_DIR / f"{label}__{hashlib.md5(url.encode()).hexdigest()[:8]}__{base}"[:150]
    out.write_bytes(data)
    return str(out)


def extract_links(html: str, base_url: str) -> list[str]:
    found = set()
    for pat in (r'(?:href|src|data)\s*=\s*["\']([^"\']+)["\']', r'(https?://[^\s"\'<>]+)'):
        for m in re.findall(pat, html, flags=re.IGNORECASE):
            u = urllib.parse.urljoin(base_url, m)
            low = u.lower()
            if any(b in low for b in (".css", ".js", ".png", ".jpg", ".svg", ".ico", "wp-json", "template", "pernyataan", "pengunduran", "pppk", "2026")):
                continue
            if any(k in low for k in (".pdf", "drive.google.com/file", "drive.google.com/open", "/download", "unduh", "/s3/", "/storage/")):
                gm = re.search(r"drive\.google\.com/(?:file/d/|open\?id=)([A-Za-z0-9_-]+)", u)
                found.add(f"https://drive.google.com/uc?export=download&id={gm.group(1)}" if gm else u)
    return sorted(found)[:15]


def main():
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    hashes = existing_hashes()
    logs = []
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir) / "resp.bin"
        for label, seed in SEEDS:
            entry = {"label": label, "seed": seed, "resolved_url": None, "status": None, "saved": []}
            try:
                code, eff, ctype = curl_fetch(seed, tmp, max_time=45)
                entry["resolved_url"] = eff
                host = urllib.parse.urlparse(eff).netloc.lower()
                if any(sd in host for sd in SKIP_DOMAINS):
                    entry["status"] = f"skipped_domain ({host})"
                elif code >= 400:
                    entry["status"] = f"http_{code}"
                else:
                    s = save_if_pdf(label, eff, tmp, hashes)
                    if s and s != "DUPLICATE":
                        entry["saved"].append(s)
                        entry["status"] = "pdf_direct"
                    elif s == "DUPLICATE":
                        entry["status"] = "pdf_duplicate"
                    else:
                        html = tmp.read_text(encoding="utf-8", errors="ignore")
                        links = extract_links(html, eff)
                        for lk in links:
                            try:
                                c2, eff2, _ = curl_fetch(lk, tmp, max_time=50)
                                if c2 < 400:
                                    s2 = save_if_pdf(label, eff2, tmp, hashes)
                                    if s2 and s2 != "DUPLICATE":
                                        entry["saved"].append(s2)
                            except Exception:
                                pass
                        entry["status"] = f"html ({len(links)} links, {len(entry['saved'])} saved)"
            except Exception as exc:
                entry["status"] = f"error: {exc}"
            logs.append(entry)
            print(f"[{label}] -> {entry['status']} | {entry['resolved_url']}", flush=True)
            LOG_PATH.write_text(json.dumps(logs, indent=2, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
