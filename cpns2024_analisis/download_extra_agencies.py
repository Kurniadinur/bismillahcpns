"""Use curl.exe to resolve & download CPNS 2024 result PDFs from renamed ministries and Aceh districts."""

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
LOG_PATH = BASE_DIR / "extra_download_log.json"

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

SEEDS = [
    ("kemendag_pdf", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEkVFagKKu4JMFM6_EcZPM5HN7Dpuy6GhK9CX0wFcBPMDhRguxE5evB7nuib8dpc0T_rKud06A5tYgg38Rcfd5CBaNydI5QqA-652niQaxKOL3SVrutcvyaBDGx3SHhw_NNXdpVAWJabbthyk-y90F--B8GH0EuhCgLUF7_ySJ9SYmxm0Y7xMA="),
    ("kemdiktisaintek_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFSm6KiVBJnAMPW8Af3qvnBY5GqpiHWcl1FXxoO4w0JwukAAGpPRyzJo4-3AFqlJvSQz-1GRAtd9d78LG5_WWybbbrWjrKNSw3qwU6MkCz3Qo6P9-n1RS9ezjFerJvtynAY7rKLoNFsULDSBOVJeIL8mnL5Gxhge7gewyk_IvRk3uzqagL_mqC8TfvQO2M3ZNHmmZHVPyp4jWh43i6qdQdSt23NjHWj"),
    ("kemendikdasmen_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHzgQw6ow9fVlpGv5fcw_r2FhevBrT7rTKaJz9F5tYd_2iv0IBScL1N8Hkvhaj7Um_2TZCVj1D17wgMU2NdIt6cc4J5Tq8GIxHQjnrxcVA1QYHKL24JW4ESXLv3HVTONHNUBDK0MHa7cvfajIhNWpV2om65YkSd661VePnS2CUkGWEhDD2ko_HlnP7HBjnVeIDwuaqolJ43cYLCC_1NW3yyGOYhXBgLJwdmz9eVITilhkDTaRCEiTILIxK7aj_u7nMzlKQ="),
    ("kemenkum_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF3OQlGIAe1jKN-yOp5KaWhQPFE2_PuAUwAnvJLBCMJLZnhXFthy3LnnmBkQnyDvl5vqfph5D4LmIZu3dtFZV77NZZPaXn5LUgsg48qECbnKHjCmQ5_69vyPR-kxQ=="),
    ("kemenkum_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHsBUaprGcglYI4NWN8gh0BCk0kwF68KEnUtIxVyAPWeENEZ4D7XTQdvp5mqHB7TwMAO906El97bBxSQDeI-2z4cwYQJ0Mf3uqCi2rCmyQl03Pww_OxHF8xQl4UWiIQSS18iW3fCLlNzgrbHwpmUAdmBs4pznR8w3zx0bO3OhfMtITbtg_ZAgH9jFrfS7EHM4LGCakzDw=="),
    ("kemenkum_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGd7gYHEIn8UAL_eUS8BotZ0MBAZnlkNK4ZaCOqWdVZP2xgFzzM8xml_W4xPTnoQbIm7Uk8KUTiB0n8QQn5HjyMdigutMWTlW3U1Wq2hkZXPXw0YOzlQU4uX42HrHEfdng1meozqv77dIiz5ZhKJsgBbXi24ej4m9b4DEMKnLibwKkwMabE8173Ql2uQ5YYBvvrTQVA83yGSoS2XHw-ebKsz_ZP5t5RrBQmGDIS"),
    ("kemendukbangga_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQESQ_e7FAJmD3AlhdVdO-f1kzdTZdS6nv2Jmcpa_aTBBB7XauTYbOsZ5EGMcV5ceN-h87Wt3GtKyd9uHXhcYQoGEVCPjJCx3Gil3KtSmW6Ag9MzLP8z1vdSo3plEO9LVEeTo1XJ4HnRajXFQRacIDrH7Alr7XGdOkvsDzXo2vsUhGjaKhzF47JjKu0pg9pg5rOpSfRRXyl_DyCW-c7xiObhr7D7kS410nLR4DyaS5Flra_HrJZJb3zMHJoxZ_2t_Pdgs3vw-XhGpIz3usuWs_toEBLXMXgPiDjAXEE="),
    ("kemkes_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE6GdlDqv8ydNgh4EfwGjrCua5_eRnEcJJbq8olKxUlimAxRjnQ_PBdzeWbn3swYwKUQD_vi4rVWpGniVzWB_mdDD_zv-pTpKFfjTB95WhZbZMQKHODAr9auiRLxTvAlFM_AiEQfXFPWeKEMXnVtSqwfn47qrg_AuPr-mlGel0UxvXD7J3AVopq5mH_4whWB_g0VjcG"),
    ("kemkes_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGk08LhpnGOME-cUXY_7gE376PdpHdUzsao6_LIYou7Ao7YG3sabd8hD0KwvK4JI5L7DSFjzvvDfyb7jghMPbnNJnKPHEjeg8ChKdbSgjUzlTf3ly9iyC9E4o6F3qpCevZIN8P4RNqjeybxP2Fp1KEvq3Xq-Dewyf1IklYVKm4iFAwqC1ue1zoG0fdiqy_QzTKIZ6B4"),
    ("kemkes_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFAt2C2YsF9ke8xXtGPpaYz6WxV2hev7-CfcLQM4ej3rKJiaVI1sCIAg5so2iSzDiHtACEzLPtbkX-F7myW0jXHU7oVWExGG1yriTjEJJItYh2YCz_jj6gsVZ4ayMTEUfUQXkOOGnpxfer5POZbmBB1daDyZbBkvz3Y6-3PKscsBIXEbZro8d3_7yd_4LAomN9QedVtSQ=="),
    ("kejaksaan_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEBDDWB50zUlHCnVUFabU06rvg9LgFYTX3D3IQK1bmDj8ZRq7SWcyMDWMjQxuRg7WgdGxutuG27Z8UyCvHGpQgp12YLV34KoSV-v6Di3qM_pkoz0nGuG4JbAB7s0BQBrwvMJSIFtl2rxFEIIHnCnyiDJW_EskqDeP5-tGsWanPcm1AW8bnB94L1wueyvXFm2vRjGjOrkDWQR7VW1Dg1_OnmZCRfn_RBRT4="),
    ("bkn_pdf_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG0PR2bHrZL1F6UDpnhmaq7WHGgKuWlRGWRSvGF9RGM9Qe5uk8EzE__30oINF5ldOT-caDsh_tnf0ojKqK3XMl9ChR5VYrf6C2MslMeHk19W08wo7XMchWTEN5qOJG-eL3xJ3i5KELuDE-_YkQtGMNtzCWX-E0AqfW1DDn0RvCkQXZaZsojd_5c8Gecwgahe7t6S6qgvxRoRZ2u0hZrP051-g=="),
    ("bkn_pdf_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGMKyLQNFMmPlsy8lIZ6fC3Akalt8Ojd7_8xuC6OnwjpCiN9fx0JtWtMQhJgWVgdVrK8Ft2Ma2wnawA_zNsFdOQc6UO703St4L8hFPcJG8Rr0jpNRRq2KRFiCryo-Z2qlnfPVilS0MaE6jkNraQpwtCdSXDHfNW9_o6jTPYEmdG4KtlN6WQVrMaAw=="),
    ("bkn_pdf_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFi8q5TM--HZmwVXpC6ImuQTGFwfTmDsFSg2fkQluiyJIqSlSXTglTBWzG2XOHCvO7QnsO__z6WNIKOXF9jb4-ef7K5xW02cqK5SF-42VWvMlVzCqfOtzfG-ENY3Sd73zsAgrn6LN2RHoEaNWHpowkFJrW8Bk5rb22aOdhRpNIZljKC4edygFY3ZYEZaq7-mc5MSeklYrLTLjqXK2pJgjLb3Vg="),
    ("bkn_pdf_4", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFALdycCfj03oS-psluGHTl3sWu5A9zazbViIN-0R5jmuWTgvcWT6x9LMsqFfogEWyAES3y2AjMP2R7GEnMCyNH0VgujxkquyqaxSGV_l25c1y6epgKkO4RTRvEqjCpKZz8x3un9J3IhKzyQqYszaSBep5vytqBmwyZQKdbCO6Qry6vHcDm5dLveN6iUHW8u9i86VDGi47HcqXvMYsA58rhW0o="),
    ("acehtimur_pdf_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF6cab-Qau4ov2JhL4gPqi_HvqNLsm4s_FUykb0Dlv9SbLAYfUSxOxUP820WFTQQTAv74O1o7aXKfe_ZudW5YEUzfySEHBmvM3Vuh_abOb_bovvhy-MGJbRhIm9aiYputaCEDj72HJG2grVvuFVn6PaP22jjtiNA_g7QTVRK4Xw"),
    ("acehtimur_pdf_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGvcD0UNZSkRuplCO_QegFMA3h4vXx14I-os7JgBcPluygKEQNQxe2t-2S9VHt4FxZv00VeVVxCx7Ctc7iUZFTUPHDBmK9K2BrG3tGB6vEohNkCn05D3bQsuUqv8mKTq--g7jubdOecwPkOhaWl5HVUXyo06Mzk2kW1YBoGa0Y="),
    ("pidie_integ_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFLTzfWZ563V-JR0wn-9vIivJVR3BkPZINrP_c60clnvy-rxrOC2GX7aIACn-P4TmtSiSJ4bb1qeKZ9bPF_v-w8417p1HAWyxtZBcCJZ1CEs7HZ3ixDIH8FgJJJsXjVhx44u-u3VOpsq4ur580C8s094iK9q8AyTQE-Jctv83VMyl6PvdtqGeM="),
    ("pidie_integ_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFvbH0XxcxKAr7GcroLgYy85UbGY6XbowTUSITRzFBBEzqC_WQx3psJzPUB3AJYg8NwqJ1xMtaQSvgAwFJBKR7lN2CYQUz4MJ3ohulXKwIn_0uQzfJxe_6vYi22xnFT4LGVg8abhhhlwowVqcOqKFFLTIWmscp--lJuxcurSmHPyNniMIcb6SKRGUeuci2d"),
    ("pidie_integ_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGjPB4xkf5kA7ug4QrNbogqdsoiXqCK_Q94vi51ZlV8GN1Q5pr4hQAPwmRJmiPUwTkdYynzH4pLG9sNdJ2Vc092pBFaCIkTp-AgVNxxIhPrh1rIHp0_Eug4MaxovRm97aDv5UuschxAaOOMZsYJuMPf2Q19STYVQAMa7vFpXGVtmVvEkzqyaA8="),
    ("acehutara_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEN3LIvHk8bcjuX2pwFz43DlN7B3NmmsbuUW-XJ5TVihZg-29Bt0NtGEIk_OCsOu9DJ-ZMkrw8GZAD6blWoYgwnegdom2Z_3Av8RvYuP-Hlnd22C2glBOtPceylpULXDqlqsrR-DJ4td5fQu8koXzNYiDMrVN-m2V0jE9bvJ7i2o6QZDxJe2zUh54Ig98kulVH52ts1VgYeVizmYJalIA1RnjkHmrKAXWcLl7E="),
    ("acehutara_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGJQfJIu6Gb8lRlBxattAsWsN4gasw0GgdEBoq6tbX_csKUnMEYRhDe1j7Wtanh0wyKs5B3S5cPejBZqXhG4ADxb_VVfcPpD60b2GHA22hpQFmm215XSyGWq9xWyKeF7DeBytMvfk81PIpJndNEM6_Ngx6_7ZoqIcXIc0WewIIuaJ-PDj68YFkHdIQJO8z_YDFTom3XuUqfvyR6xTk_WnKEFwoTTa6ACetRcWk0_evp7qKDJ6rk7xDVnnnjArt7ZE1Zt6FcLlPtnVyoyU-Iii6G79j-7ECbAYLUicRC"),
    ("acehbaratdaya_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEvT1KIYc4qfEqIh0RE1qemUIln9EMRj4Gxnb3jaVajJKPStOBsdUSDuthgMHmdVR2aIIupuMzox9ogJXtqNaZeoD2oPG4D68UPAezF7epnCFMk6afTzKArcjuyGs0c1FAkUR3AguBztQHE8gJT7f64NW5mHi9boM8j8Bwgd-k6DSMyUS3Q2MUK2X2lR8o3YLzhPzlGt0ug4za6jCa8iIshQQFc83kk2SJKmq410htXRZKh_pGGYyxV2lBavbJu8pRQqPb7_R0="),
    ("lhokseumawe_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQED3_FZi2a7-V9grxJm-CFC3HelpkLoAYIgXd7KKWpIOSHLiwk7feX0ZWoLZZAi2kGbV-z8rW1Hogjt60cUfhh9JssJIRETO55MLJSQXgkOV-PdLgCX9AGOIW1loucTDo6pupkdkA=="),
    ("kemenag_v2", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_v2.pdf"),
    ("kemenag_detail", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_detail.pdf"),
]

SKIP_DOMAINS = ("scribd.com", "youtube.com", "youtu.be", "wps.com", "slideshare.net", "detik.com", "kompas.com", "tribunnews.com", "tirto.id")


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
            if any(k in low for k in (".pdf", "drive.google.com/file", "drive.google.com/open", "/download", "unduh", "/files/", "/media/")):
                gm = re.search(r"drive\.google\.com/(?:file/d/|open\?id=)([A-Za-z0-9_-]+)", u)
                found.add(f"https://drive.google.com/uc?export=download&id={gm.group(1)}" if gm else u)
    return sorted(found)[:12]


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
