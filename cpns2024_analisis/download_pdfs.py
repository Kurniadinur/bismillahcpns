"""Discover and download CPNS 2024 integration/final result PDFs with strict timeouts and incremental logging."""

from __future__ import annotations

import hashlib
import json
import os
import re
import socket
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

socket.setdefaulttimeout(12)

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"
LOG_PATH = BASE_DIR / "download_log.json"

DIRECT_SEEDS = [
    ("kemenag_v2", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_v2.pdf"),
    ("kemenag_detail", "http://cdnpdn.kemenag.go.id/3012_a5f4037b2e7a4687ae995b01aca7c4e6_detail.pdf"),
    ("acehbesar_bkpsdm", "https://bkpsdm.acehbesarkab.go.id/"),
    ("acehbaratdaya_bkpsdm", "https://bkpsdm.acehbaratdayakab.go.id/"),
    ("bireuen_bkpsdm", "https://bkpsdm.bireuenkab.go.id/"),
    ("pidie_bkpsdm", "https://bkpsdm.pidiekab.go.id/"),
    ("acehsingkil_bkpsdm", "https://bkpsdm.acehsingkilkab.go.id/"),
    ("naganraya_bkpsdm", "https://bkpsdm.naganrayakab.go.id/"),
    ("kemenkeu_pengumuman", "https://rekrutmen.kemenkeu.go.id/pengumuman"),
    ("bps_casn", "https://casn.bps.go.id/"),
    ("bpk_rekrutmen", "https://rekrutmen-asn.bpk.go.id/"),
    ("komdigi_casn", "https://casn.komdigi.go.id/"),
    ("kejaksaan_biropeg", "https://biropeg.kejaksaan.go.id/"),
]

REDIRECT_SEEDS = [
    ("bkn_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE7nP_aabB94SQvE5cX2BjVOuqEFu6OCp7dDLFdqg4k5dJ1bLWw0uN8Mq2dqz_pZYkn6FphY8C21r9rtG-c09k5R9PaeaGVHilxgFZt240mqbrc5LNnaEfyahrMZ7zuTxCWZsW0tAykF3VqybLzgwCVsJlHhrPxoo-0sRSAvW_slmFytugy4VRJlpIsQLGajoONr94e1xAhy1mcbLcVgQOfpoc="),
    ("bkn_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEFraSJw8aakbm7tlX8Yp0CrQwebJv0SQyL91UF0qGBcu5yMT1_WxNMnJmHxzEQfEXrPP18vP0LkO_mNI9BesL6nolMZVpodnYsdjPBW7H-xUpBy6-otnDtjA5eT0g8vb07gdjKWUoyXp6gNktKEMLZYw=="),
    ("bkn_3", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEgXoOMavZUrSSmK8vJR-PQJU69z6XIHU0-rPM2CSU2RqKPN9DpwyGqi5g_kwXHWO__suERlA9IgFIORTtzy3I24HBLem4cXfruysZt22AL0KyR8e1c9Vb10P5L7zHacpT4wJ5xLU5mxfmu5qbJmzF_ZKgV00oxq2y9i2ZRSQX8wFvJfkiu01grhf8="),
    ("bkn_4", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFLMgEIYXyvbojla0D8Qz1cBLwGpBBbmz9pveysrvtv7HceIYnFnFRY96sT7ZGWC9-xNArJ-z7WkYV8XjsHK0koVVJ8MFXvLHm4LYqlPMYcdPqNSGfgsYfXFxd3dJZT9M_tdp7wfvylK1W7kjgk2oQ2"),
    ("bkn_5", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGcH0cfFg5Skt4sYOh1GImNdnWlunT9fpIFUZFUjB40XEItgA7p55Qb6WcjiAIibapjyu_HRbQl1jRY2iAhB3SHyR66Z5W4BsHFV6JauJuhO-VwQddUnpQwHVwa6bJTjXoud-jiWq8whJVmmF6he0gSqTJWhk1MwUwHLVz-9PWpIZbvT3Vy1UHSrw=="),
    ("bkn_6", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGyxiQy1IfU-wX6BoNW5nzgYj2wrkOfojeIao1dxGHXTyJMZWX14TSpul2qDrE7apww5jTVIDVHRmadyJ7c5xfvfeIsMWDhtU9sKYGzQXXPwbYGS-vv7OkvGYlY2CAz_4bdNMRmgvEyNLgsuaHEIzMm5pHkgTUKR-qyV4l-uqhy0nxxQwPl_cY5SkLEG3Nha52bueX2GOB3_ocO-_O5ta9H-g=="),
    ("bkn_7", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGRaPLANge7VbvXH8z_j1gvkvhuMuItq1aoLvL4-lrUA9Ae7tg_XgZLvdeBqhfctWI8HnrRhj7vAy80c--Rz9xBneb_eRUGiQE6aZYhQrIidcEksppBN47cbCGuhZnGqOLmw4EBpu6A3MBcUG9OFtMRLa_E1Mf2VHiTBR6unfeVqkKXvQ_uK8ICNg=="),
    ("bkn_8", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEf7_ov-ZDCXBH2uHFIqTYBcl58EzxjAeJPBktAQtKbXavBXVGfYRlhwwOaRwxEgT-hoDEw8z78d-1B2JUh7bDxAHITGUcYACZBQXNO_WYbM88hsRq8AMzp3INvjtrvpJdpXUFn6A3_hSJkHfb-R_VLFRFGkQOJVR9QWdVQlJ27QnFsA5ZKCNFYpcLnft-xFyYZvBca-sNh1WtgGtBgF_XsKtI="),
    ("menpan_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEyhCmq3u7Nh6zRA0hydEhz_NnvyScJoWJXPnX4EVmsDS2s0SU5odGDF9gOkodi0FushioOl3Zd1J43iHR5q7S8N_1DUVVbO-L0_BCQ0NLGFNSQhAowbh_Q5KuXtSEKe2sK826HIUyLFHVkJ2hIa7-fj-xYeotuqcr1cUXvYQ1EcV46muk0v_eoS3U6-hA9_wRboMbe3KGTUB1590DF3fMyH6r21jxdS_wjDM1yTA_7QkmSEbFhSYIRxy4x1JJi0ed5G8gHGHnXN31tS_Xe4S36oMWyapWEkgfipkwgSaJ2rJl2XPy5J2mGhPU4uv9_V8MY2QSMtBk="),
    ("menpan_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFoeFYhNpL9UiCukGTR6_JMS_qVTq8EiOX6GQf3jBeW7TE0vWtLGB7Uuva-jVNoD_w74qwiG3yrRPK0fBW7dWdcnEbnywvdMOaJWHB0K71WA_uLg19YzBSj1t7vtD1LlV05LW6C8ZhHHemfBbWA2Q4lqehb23MGQ-Mlp8eD7NE2C2TV_zvO43wyxSbJ-U-OJl-qjrMYh4whcfMm1SfvK_BPyFUzIunod2naPSH5y3LrWvK8RqCldy1S8LoiuS78UQ=="),
    ("acehbesar_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFrSltuPMUd0rFS3JF8B0UYnOqamkg7b0mYdbB1tu575lG29KJFq-Jb9lduLCt_8K6rFUEwUBU7nm9n2ryRcyfmaVFNC3mSUF57n1hW0_vI0cR0pG06LTu0DbszVFIz"),
    ("acehbesar_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGhSLn6--DpuYBg_lSRUVIs71Uv0mcDI_wrivTBN1xqy7Q46xKryeWGuHNiT3K4NddM3Eb6QudbaG_dnHrX9VbsA_rP-h4XYu6SsK_Ajv3VwOK3-y82kIKaKc25Vku6mqwFAxvqd55FWfyvzxYFsnSQNIt3n-aR2g11rMS34qhuGOYuKzcot2_DV4VwTtL5qD8UNq8Ac9jaYY8nMGDONA=="),
    ("acehbaratdaya_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG5s6qjWDEaoy-Ei_e_glPzBQQmz4Y6z3tbtKI29iAyL2BoHWEPrVXmJbsWYEbuKpZt3Q__y3nZmYqoiF3IiCgKxdNv_wfUrXOWEi2t1b5ieU7qz7a62hczUr6vMR4vZh_l1L_doABhMiFAUg0BOR4R3kWDRuwA_aVhnzOKXBh9U1V8k_GKPWsdLg2VhsMaffQZbOFRbaKaMH9voVuDUIPrQLfcnb2zEU5UeugiRShXrMcPW-M3DqTk_3NpROj-f_zNbBKveKeb"),
    ("acehutara_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGvH6lTqTO3qC3bYOAehWRLOizxguEKE1FuVkDX_jsU1gOszXIO8BqCBzpvbNpF4_etf4GOrG2FQcpzoH8NxcJVydddAaCruZD_d-8IDxPxU1NzXiTfktFtOxtRxw0dp8cvQ2u5pKvFlhjt7KUk64CH7XbZrBl3XqiCDprJptMzcZ9joS6AWujqESbh2OFYz48TkPMu2QhduhCYHRIvApijsR1qO5d2DHBqWaN8hu_wgfSqH3cOEORNXO75wAywVziQ-qX1NzzbRh_GHsy06D9a1fx9I6l4DHSyjagG"),
    ("acehtimur_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQExDZJQjTikNweodLXzj6wwp0-OeTHvOMOuz2w2xDlZUcwCND9MfrY9HyLnIxmc7XsGOSkD4jW-t2SyweX0aefBin3356dBlUg1A9VYlewMxt_SyrkC90xcJqvMMlpJI6bU--6LOMT-B-KP12VEKAfxDunjmpkcXvx1D1ifRIKd"),
    ("acehtengah_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGKgY_ncM31jf8u8bnGpb8LeSy0GiCtnle9HPRFF3GfrPh8BI96oby9fhfctWhUSgx56mw_HiJA02znwBlseq4Pw0tza374vPWJhLyl1S6R3uJ5S8hgFeICFizVT4t1_fKxngwF5C_pyY0PUR17mzGTtU78odabeA-jgViutXw9LLNhU-YmuvkHX3ZMCnL-aTBRtYk4jKjZdqqN_MuwUg=="),
    ("simeulue_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEyk2bg0K9TKfvpZrfmX9f_BBbTZ3CLpViF46TLeNDYvA5KPH6cqbj8jcydXwTE54k0mU51fFzUHg9OqJr5Z1MZ1xp6iLLpk064m0f-Xqe_JLuPis9xMz75mV-xo6l88yEAaaexWcpLYTb0wEJoxfcff1Vssw=="),
    ("bandaaceh_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGOmriM-2qHpz6KMp5HAHZO_oDXHUzGPKpSk-maULFGdktBCPEzh64LCXpMjmJWCUVXr5YlXAEqCVxjwUwQLjCJAgJ6QL0z0lcd386Y4j5OT_3HdCdFbZ18jHF3etNpqNaLASgO577v_jBYkzpg6PEJYlkaxRa_F_41JdeGq9tdGPl8R2C5opjr8g9wpUleov8npSM7iJPIOFsdomVbBmGT6FA="),
    ("bireuen_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHwH1LM3TkUa6rbyKzkTJTfVC7wmnmmd7c7pBMApbY3BA4SoEeM3dq1KWK0cdeS5p-ZrsH0gHAa-2xSLNoCxaF0bn96FS6_RQ54mPejdXNASp6FT2bDilY76Q3l63Vnmr1hN7a3__PiXO3FLbvH_ULn6Ub9wduBE1043CqlMi0fJJW-uXm7Rrl2pSOFJ8vJocltN3NFt0hzE-afqRPxg1hHOh9zeXLOr9BCw761ukXliSFVQ6IZQeIrVYiO1kpicTw24foDHMq47ymPvJ0cMiFaUw1ENd6squPHIXon0aq8OKN4npZXW1cVnXODXT2oVG9a"),
    ("pidie_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGvp_-KGvIL0pcRbfY8JvuqRdSAiTxPkjcJ6WK0k-mgNjyK-sUfPApxw3m1343T02YSjAiwYaTdHCS2hk0VC9pcvE7l6c35N-gbvz5PxJu6oX2VbVBl7mvpD5JOFoO_lKHIQYSZospb21AGNTQgqEnTbz1jC_gXLRYyWRMgrkiaPKDDle_RxXJenPKM9cUr"),
    ("lhokseumawe_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFhWZ1jP4vxBRkKWqfcTSVPqWVnFUs2oKDKq72B4yvaS-hh5hSJYIng5Br-8Ys4-divZBKHX_-iddSPp5VoRRF9k4mEYWZyHa700Mv4h3wjl2LvJC68AiXQ729lFNPRedTo96RjrwTSW3ZG89d9mI6yUP8uem3kEG01HN6xeqtofXmM_Z0DVKUjPebXXaTmEHTWgMuKyXs="),
    ("naganraya_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFRvHluacfqJvSWVhL_InxJHzN6dhIGB-nNSIokY4DR22-WvqcB3S5s4auofk-skLhQH7qR2Jy4EDsy9-Mrzt12ac2egoQjILzafrpqEk2m5p8Dv-gW8LRwYY6V2q54493yYDrHqLP6vttylJXWfq_KXd0CKkKd8xeMDOtjTdRQEfGCxWoIWYhXU7u8EbbZeN_NZXLOG-0lVnI7Jtj_IFQLYUgaCHfyHZzrV2e-2O3aXQ7TNgM6YTqG7ErAyp1m2fh6o2OURuJq2oke"),
    ("acehsingkil_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG2FmDfcxmxRqs9NpvU47uDIPu9m2-flLkOzEajwf2bYkpRq4gOUfia2YaGT8N72bwOj7QjiHY9F-wDS2pbt1paDCfi6esBkeLhX3hwpUCWUpclp9_ER8q1U8NEfff5tbXrdztkhPYq6U2oZZ9ZaR0="),
    ("kemenkeu_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFrYVYM__qIkBk1uaZvxnN-DPZMSg77VZ6dRZlEUMxwQUHSNiYrk2xzZTIKpocIvV0uACvHOejpKI3P_0BUIsRxJwhQY_LGI7CthabZgOTPjEL_3aSxyHlgLdBP2Nila_4wF86zXKt7j-ms3E7Y2-91fOJ0sOmWJLeaJvEBshyH63cfM6FM7w=="),
    ("bpk_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGwTIE_lAkslfIjHSEhT553NdDHnLzivrVl9rFsaKXuKiIdykmCX7kekexlbruvv_grvPIzckYax8ithmhGkTK6T3GHmohPrHoiBGze3_w12c2FeX_sVyzIHFg7WdavJzxB9PSoA05_zxxtFb9QQ6qsUA8iW_D6o8LO9w0CFsWFiKnn7J9GmrXFmFt5CaUK-_xM9fAcC8da7wLn76SGfj6AV-pMfMEXo70sqSO_1w=="),
    ("komdigi_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEfeJvP9Xf90Zuot0Lu_ItO2nvf-GPLChNpwVUS68GG2YNSA16msGfXLVCKu27__Rv6QnO_KIPAjt_VjXQCNnFq_e_NQxd95UCHwyjydUDxYjyOchUvJdh-2Ikg4f8jydOiMHhLiw0lDpHAkFUCboxZu4iFo3mQpMiXtHcjvyk5c51LSVi4s495Biq9iQVfAPLz1-AuHGe9XG5-28MAtoL4gQ-EaCTDHibxVII-SwPYeI9SC5M7s2q6Y7xEBkX1Wz6oun6zntxG7xhjN08l3h8CAPpsSkp37whi8RjakzVWEYEwMwDOEQ=="),
    ("atrbpn_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEC_Gkw7iPF0SPeX1ZL356PVAqhza7eaNI57S1-UBPyLHFPMQPVYw-t4XVaW7_RDZce8An7MF6MzGa0zaYM_V5hpwW1eDGVmnXEaHbY2aMhIoRV-ASmFHacfB5qP6NmvKIHQhu0sL2hKpqKLwTQnauvo8-shyN-1A21MoAFItk2NXqQ8csT5lrLsTiH8iRAy2adePs4hzWYBbvwhmYufmewGfr7-tBT3RX5kxLbTvzbcjljoR3U_7cigMyw"),
    ("atrbpn_2", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF55XRLVwDZtyI4qepny2_131pV4LPJ0SX7ay7CifsQd_5Ch_8--Zvt8O6j0tcmSvEblS5_Ig07M3L0QU76OZ_uNoba1Ar0DeQ3HsUn_0PyhwFG4VE8-j6hU9ZW0RGtYFQ7YAzRu91pbRX1qlDaKezs5De8hV1vTqM_2lA6p8JdAAh24NCSMGdm4GNi"),
    ("bps_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFo1-PEZ4X4FGKNNDJiXktmQz2MiMuPNNVCj4qLqgFXEn9x3gyXfR58MKvYUZCdLQmxbvALy7rTTLjQ1AFRRrcVTLqokFBVv2Pa6yksOYdGYTlM8mfkCRR0a2vRrm1vZ1LN26HtwlGfp4VK8tv_Qk7ncVsAEkJuX97lRCEDJB4hju8OHCX9j4d2qNqSFRPm9Iyh_6D2xLE="),
    ("pu_1", "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFCOltfgAbMgPJ6gZLIU8XzZOmkEkZOStkD8ATXb7bjMKFrs8zh0rtL-0bKs9h6hIC01JBQJdVsrAaIxvCzsVZV_EGfLjtqLZPM7xy0OwBM0Soaoo7K3wROC8yfiUyLRR5_wk4BYYfm4aIKcL0E3xxnHG3Rhs2VVPGom-hKUeDuhpwlQN6aV_au9jL2CFYQUWrQFaz5ousd6ZGFqK1pjTE="),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/pdf,application/xhtml+xml,*/*;q=0.8",
}

SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE

SKIP_DOMAINS = (
    "scribd.com",
    "youtube.com",
    "youtu.be",
    "wps.com",
    "slideshare.net",
    "detik.com",
    "kompas.com",
    "tribunnews.com",
    "tirto.id",
    "liputan6.com",
)

RESULT_KEYWORDS = ("hasil", "integrasi", "akhir", "skd", "skb", "lampiran", "rincian", "rekap", "pasca", "sanggah", "cpns")
EXCLUDE_KEYWORDS = ("surat-pernyataan", "surat_pernyataan", "pengunduran", "template", "format-", "drh", "daftar_riwayat", "skck", "napza", "2023", "2021", "2026", "pppk", "sop_")


def fetch(url: str, timeout: int = 12, max_bytes: int = 80 * 1024 * 1024, max_seconds: float = 35.0):
    t0 = time.monotonic()
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout, context=SSL_CTX) as resp:
        final_url = resp.geturl()
        host = urllib.parse.urlparse(final_url).netloc.lower()
        if any(bad in host for bad in SKIP_DOMAINS):
            return final_url, "skipped_domain", b""
        ctype = (resp.headers.get("Content-Type") or "").lower()
        chunks = []
        total = 0
        while True:
            if time.monotonic() - t0 > max_seconds:
                raise TimeoutError(f"Download exceeded {max_seconds}s for {final_url}")
            chunk = resp.read(65536)
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
            if total > max_bytes:
                raise ValueError(f"Exceeded max_bytes ({max_bytes}) for {final_url}")
        return final_url, ctype, b"".join(chunks)


def safe_name(label: str, url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    base = os.path.basename(parsed.path) or "document.pdf"
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", base)
    if not base.lower().endswith(".pdf"):
        base += ".pdf"
    short_hash = hashlib.md5(url.encode("utf-8")).hexdigest()[:8]
    return f"{label}__{short_hash}__{base}"[:150]


def normalize_drive_url(url: str) -> str:
    m = re.search(r"drive\.google\.com/file/d/([A-Za-z0-9_-]+)", url)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    m2 = re.search(r"drive\.google\.com/open\?id=([A-Za-z0-9_-]+)", url)
    if m2:
        return f"https://drive.google.com/uc?export=download&id={m2.group(1)}"
    return url


def extract_candidate_links(html: str, base_url: str) -> tuple[list[str], list[str]]:
    hrefs = re.findall(r'href\s*=\s*["\']([^"\']+)["\']', html, flags=re.IGNORECASE)
    pdfs: list[str] = []
    subpages: list[str] = []
    seen = set()
    for href in hrefs:
        if href.startswith(("#", "javascript:", "mailto:", "tel:")):
            continue
        abs_url = urllib.parse.urljoin(base_url, href)
        if abs_url in seen:
            continue
        seen.add(abs_url)
        low = abs_url.lower()
        if any(bad in low for bad in EXCLUDE_KEYWORDS):
            continue
        if ".pdf" in low or "drive.google.com/file/" in low or "drive.google.com/open?id=" in low:
            pdfs.append(normalize_drive_url(abs_url))
        elif any(k in low for k in ("hasil", "integrasi", "akhir", "rekap", "rincian")) and ("cpns" in low or "2024" in low or "2025" in low):
            if urllib.parse.urlparse(abs_url).netloc == urllib.parse.urlparse(base_url).netloc:
                subpages.append(abs_url)
    return pdfs, subpages[:6]


def load_existing_hashes() -> set[str]:
    hashes = set()
    for p in PDF_DIR.glob("*.pdf"):
        try:
            hashes.add(hashlib.sha256(p.read_bytes()).hexdigest())
        except Exception:
            pass
    return hashes


def save_pdf(label: str, url: str, data: bytes, seen_hashes: set[str]) -> str | None:
    if not data.startswith(b"%PDF"):
        return None
    digest = hashlib.sha256(data).hexdigest()
    if digest in seen_hashes:
        return "DUPLICATE"
    seen_hashes.add(digest)
    fname = safe_name(label, url)
    out_path = PDF_DIR / fname
    out_path.write_bytes(data)
    return str(out_path)


def main():
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    results = []
    seen_urls = set()
    seen_hashes = load_existing_hashes()

    seeds = DIRECT_SEEDS + REDIRECT_SEEDS
    for label, seed_url in seeds:
        entry = {"label": label, "seed": seed_url, "resolved_url": None, "status": None, "pdfs": []}
        try:
            final_url, ctype, data = fetch(seed_url)
            entry["resolved_url"] = final_url
            if ctype == "skipped_domain":
                entry["status"] = "skipped_domain"
            elif data.startswith(b"%PDF") or "application/pdf" in ctype:
                saved = save_pdf(label, final_url, data, seen_hashes)
                entry["status"] = "pdf_direct" if saved else "not_pdf"
                if saved and saved != "DUPLICATE":
                    entry["pdfs"].append({"url": final_url, "file": saved, "bytes": len(data)})
            else:
                html = data.decode("utf-8", errors="ignore")
                pdfs, subpages = extract_candidate_links(html, final_url)
                for sp in subpages[:4]:
                    if sp in seen_urls:
                        continue
                    seen_urls.add(sp)
                    try:
                        sp_url, sp_ctype, sp_data = fetch(sp, timeout=10, max_seconds=20.0)
                        if sp_data.startswith(b"%PDF"):
                            pdfs.append(sp_url)
                        else:
                            sp_pdfs, _ = extract_candidate_links(sp_data.decode("utf-8", errors="ignore"), sp_url)
                            pdfs.extend(sp_pdfs)
                    except Exception:
                        pass

                uniq_pdfs = list(dict.fromkeys(pdfs))
                uniq_pdfs.sort(
                    key=lambda u: (
                        sum(1 for k in RESULT_KEYWORDS if k in u.lower()),
                        "detail" in u.lower() or "lampiran" in u.lower() or "rincian" in u.lower(),
                    ),
                    reverse=True,
                )

                for p_url in uniq_pdfs[:6]:
                    if p_url in seen_urls:
                        continue
                    seen_urls.add(p_url)
                    try:
                        pf_url, _, p_data = fetch(p_url, timeout=12, max_seconds=35.0)
                        saved = save_pdf(label, pf_url, p_data, seen_hashes)
                        if saved and saved != "DUPLICATE":
                            entry["pdfs"].append({"url": pf_url, "file": saved, "bytes": len(p_data)})
                    except Exception as exc:
                        entry["pdfs"].append({"url": p_url, "error": str(exc)})
                entry["status"] = f"html_crawled ({len(entry['pdfs'])} items)"
        except Exception as exc:
            entry["status"] = f"error: {exc}"
        results.append(entry)
        print(f"[{label}] -> {entry['status']} | {entry['resolved_url']}", flush=True)
        LOG_PATH.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")

    total_files = list(PDF_DIR.glob("*.pdf"))
    print(f"\nDone. Total unique PDFs in folder: {len(total_files)}", flush=True)


if __name__ == "__main__":
    main()
