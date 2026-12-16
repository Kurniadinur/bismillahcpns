"""Build js/data/skd2024-38jurusan.js from cpns2024_analisis/skd_2024_38_jurusan.csv."""

from __future__ import annotations

import csv
import json
import statistics
from collections import defaultdict
from pathlib import Path

from extract_skd_38_majors import MAJORS_38

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
CSV_PATH = ROOT_DIR / "cpns2024_analisis" / "skd_2024_38_jurusan.csv"
SUMMARY_PATH = ROOT_DIR / "cpns2024_analisis" / "skd_2024_38_summary.json"
OUT_JS = ROOT_DIR / "js" / "data" / "skd2024-38jurusan.js"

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
    "SYIAH KUALA",
    "USK",
    "AR-RANIRY",
    "TEUKU UMAR",
    "MALIKUSSALEH",
    "SAMUDRA",
    "ISBI ACEH",
    "BIREUEN",
    "NAGAN RAYA",
    "GAYO LUES",
    "SINGKIL",
    "KUTACANE",
    "BLANGPIDIE",
    "TAPAKTUAN",
    "BENER MERIAH",
    "REDELONG",
    "PIDIE JAYA",
    "PANWASLIH",
)


def num_or_none(val: str | None) -> int | float | None:
    if not val:
        return None
    f = float(val)
    return int(f) if f.is_integer() else round(f, 2)


def main() -> None:
    summary_raw = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    rows_out = []
    by_major: dict[str, list[dict]] = defaultdict(list)

    with open(CSV_PATH, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            inst = (r["instansi"] or "").strip()
            if not inst:
                src_fn = r["source_pdf"] or ""
                if src_fn.startswith("kemkes_skd_1"):
                    inst = "3011 Kementerian Kesehatan"
                elif src_fn.startswith("kejaksaan_1"):
                    inst = "Kejaksaan Agung"
            lok = (r["lokasi"] or "").strip()
            blob = f"{inst} {lok} {r['source_pdf']}".upper()
            is_aceh = 1 if any(k in blob for k in ACEH_KEYWORDS) else 0

            twk = num_or_none(r["twk"])
            tiu = num_or_none(r["tiu"])
            tkp = num_or_none(r["tkp"])
            skd = num_or_none(r["total_skd"])
            pg = 1 if (skd and skd > 0 and (twk or 0) >= 65 and (tiu or 0) >= 80 and (tkp or 0) >= 166) else 0

            rec = {
                "t": "S" if r["tahap_sumber"] == "SKD" else "I",
                "a": is_aceh,
                "i": inst,
                "j": (r["jabatan"] or "").strip(),
                "l": lok,
                "np": r["no_peserta"],
                "n": r["nama"],
                "m": r["matched_major"],
                "twk": twk,
                "tiu": tiu,
                "tkp": tkp,
                "skd": skd,
                "ket": (r["keterangan"] or "").strip(),
                "pg": pg,
            }
            rows_out.append(rec)
            by_major[rec["m"]].append(rec)

    major_stats = []
    for maj in MAJORS_38:
        items = by_major.get(maj, [])
        valid = sorted(x["skd"] for x in items if (x["skd"] or 0) > 0)
        skd_only_n = sum(1 for x in items if x["t"] == "S" and (x["skd"] or 0) > 0)
        skb_only_n = sum(1 for x in items if x["t"] == "I" and (x["skd"] or 0) > 0)
        th_n = sum(1 for x in items if not x["skd"] or x["skd"] <= 0)
        if valid:
            n = len(valid)
            med = round(statistics.median(valid), 1)
            p75 = round(valid[int(0.75 * (n - 1))], 1)
            mx = valid[-1]
            gt401 = sum(1 for v in valid if v > 401)
        else:
            med = p75 = mx = None
            gt401 = 0
        major_stats.append({
            "m": maj,
            "total": len(items),
            "hadir": len(valid),
            "th": th_n,
            "skdN": skd_only_n,
            "skbN": skb_only_n,
            "med": med,
            "p75": p75,
            "max": mx,
            "gt401": gt401,
        })

    major_stats.sort(key=lambda x: (-x["total"], x["m"]))

    aceh_valid_skd = [x["skd"] for x in rows_out if x["a"] == 1 and x["t"] == "S" and (x["skd"] or 0) > 0]
    aceh_valid_skb = [x["skd"] for x in rows_out if x["a"] == 1 and x["t"] == "I" and (x["skd"] or 0) > 0]

    payload = {
        "meta": {
            "totalCandidates": len(rows_out),
            "totalValidHadir": summary_raw.get("total_valid_hadir", 0),
            "skdStageTotal": summary_raw.get("skd_stage_all_takers", {}).get("count_total", 0),
            "skdStageHadir": summary_raw.get("skd_stage_all_takers", {}).get("count_hadir", 0),
            "skdStagePgPct": summary_raw.get("skd_stage_all_takers", {}).get("pct_pg_umum", 0),
            "skdStageMedian": summary_raw.get("skd_stage_all_takers", {}).get("total_skd", {}).get("median", 347),
            "integUniqueCount": summary_raw.get("by_tahap_sumber", {}).get("INTEGRASI_SKB", 0),
            "integAllMedian": summary_raw.get("integrasi_skb_takers_only", {}).get("total_skd", {}).get("median", 396),
            "acehTotal": sum(1 for x in rows_out if x["a"] == 1),
            "acehSkdMed": round(statistics.median(aceh_valid_skd), 1) if aceh_valid_skd else None,
            "acehSkbMed": round(statistics.median(aceh_valid_skb), 1) if aceh_valid_skb else None,
        },
        "majors": major_stats,
        "rows": rows_out,
    }

    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    header = (
        "// Data SKD CPNS 2024 untuk 38 jurusan target (tahap SKD murni & lolos SKB/Integrasi)\n"
        "// Dihasilkan otomatis dari cpns2024_analisis/skd_2024_38_jurusan.csv\n"
    )
    OUT_JS.write_text(
        header + "window.SKD2024_38JURUSAN_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {OUT_JS} ({OUT_JS.stat().st_size / 1024:.1f} KB, {len(rows_out)} rows)")


if __name__ == "__main__":
    main()
