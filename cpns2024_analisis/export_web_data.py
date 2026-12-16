"""Export extracted CPNS 2024 Aceh datasets into a lightweight browser JS module."""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = Path(__file__).resolve().parent
OUT_JS = ROOT / "js" / "data" / "cpns2024-aceh.js"


def to_num(val: str | None) -> float | None:
    if val is None or val == "" or val == "None":
        return None
    try:
        v = float(val)
        return int(v) if v.is_integer() else round(v, 3)
    except ValueError:
        return None


def load_rows(csv_path: Path, is_skd_only: bool = False) -> list[dict]:
    out = []
    with open(csv_path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            item = {
                "n": r["nama"],
                "np": r["no_peserta"],
                "i": r["instansi"],
                "j": r["jabatan"],
                "l": r["lokasi"],
                "m": r["matched_major"],
                "twk": to_num(r["twk"]),
                "tiu": to_num(r["tiu"]),
                "tkp": to_num(r["tkp"]),
                "skd": to_num(r["total_skd"]),
                "ket": r["keterangan"],
                "lulus": r.get("lulus", "").strip().lower() == "true",
            }
            if not is_skd_only:
                item["skb"] = to_num(r["nilai_skb"])
                item["akhir"] = to_num(r["nilai_akhir"])
                item["blokMin"] = to_num(r.get("passing_min_nilai_akhir_blok"))
            out.append(item)
    return out


def main():
    integ = load_rows(DATA_DIR / "semua_peserta_aceh.csv", is_skd_only=False)
    skd_pidie = load_rows(DATA_DIR / "peserta_gagal_skd_pidie.csv", is_skd_only=True)
    summary = json.loads((DATA_DIR / "analysis_summary.json").read_text(encoding="utf-8"))

    payload = {
        "meta": {
            "sumber": "PDF Resmi Hasil Integrasi SKD-SKB (20 Instansi) & SKD Kab. Pidie CPNS 2024",
            "instansiIntegrasi": [
                "Kementerian Agama (Kanwil & PTKIN Aceh)",
                "Pemerintah Aceh",
                "Kementerian Agraria dan Tata Ruang/Badan Pertanahan Nasional (Aceh)",
                "Pemerintah Kab. Aceh Barat",
                "Pemerintah Kab. Nagan Raya",
                "Pemerintah Kab. Aceh Tenggara",
                "Pemerintah Kab. Gayo Lues",
                "Pemerintah Kab. Bireuen",
                "Kementerian Pekerjaan Umum dan Perumahan Rakyat (Aceh & Sumatera I)",
                "Pemerintah Kab. Pidie",
                "Pemerintah Kab. Simeulue",
                "Pemerintah Kab. Aceh Barat Daya",
                "Pemerintah Kab. Aceh Singkil",
                "Badan Pengawas Pemilihan Umum / Panwaslih (Aceh)",
                "Kemdikbudristek / Kemendikdasmen / Kemdiktisaintek (PTN & UPT Aceh)",
                "Kementerian Kesehatan (UPT Aceh)",
                "Pemerintah Kab. Aceh Besar",
                "Pemerintah Kab. Aceh Utara",
                "Pemerintah Kota Sabang",
                "Pemerintah Kota Banda Aceh",
            ],
            "totalIntegrasi": len(integ),
            "totalSkdPidieGagal": len(skd_pidie),
        },
        "summary": {
            "integrasi": {
                "total": summary["integrasi_skd_skb"]["total_matched_candidates"],
                "passed": summary["integrasi_skd_skb"]["total_passed"],
                "failed": summary["integrasi_skd_skb"]["total_failed"],
                "failedByStatus": summary["integrasi_skd_skb"]["failed_by_status"],
                "scoresFailed": summary["integrasi_skd_skb"]["scores_failed_all"],
                "scoresPassed": summary["integrasi_skd_skb"]["scores_passed"],
                "sdma": {
                    "total": summary["integrasi_skd_skb"]["analis_sdma_khusus"]["total"],
                    "passed": summary["integrasi_skd_skb"]["analis_sdma_khusus"]["passed"],
                    "failed": summary["integrasi_skd_skb"]["analis_sdma_khusus"]["failed"],
                },
            },
            "skdPidie": summary["skd_only_pidie"],
        },
        "integrasi": integ,
        "skdPidie": skd_pidie,
    }

    js_text = (
        "// Data hasil seleksi CPNS 2024 wilayah Aceh & Sumatera I (16 jurusan target)\n"
        "// Dihasilkan otomatis dari lampiran PDF resmi instansi di cpns2024_analisis/\n"
        f"window.CPNS2024_ACEH_DATA = {json.dumps(payload, ensure_ascii=False)};\n"
    )
    OUT_JS.write_text(js_text, encoding="utf-8")
    print(f"Wrote {OUT_JS} ({OUT_JS.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
