"""Quickly inspect downloaded CPNS 2024 PDFs (page count, title/header, layout sample)."""

from __future__ import annotations

import json
from pathlib import Path
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "pdfs"
OUT_PATH = BASE_DIR / "pdf_inventory.json"


def main():
    inventory = []
    for pdf_path in sorted(PDF_DIR.glob("*.pdf")):
        info = {
            "file": pdf_path.name,
            "size_mb": round(pdf_path.stat().st_size / (1024 * 1024), 2),
            "pages": 0,
            "sample_text": "",
            "error": None,
        }
        try:
            reader = PdfReader(str(pdf_path))
            info["pages"] = len(reader.pages)
            samples = []
            for idx in range(min(3, len(reader.pages))):
                txt = (reader.pages[idx].extract_text() or "").strip()
                if txt:
                    samples.append(f"--- PAGE {idx + 1} ---\n{txt[:1200]}")
            info["sample_text"] = "\n".join(samples)
        except Exception as exc:
            info["error"] = str(exc)
        inventory.append(info)
        print(f"{info['file']}: {info['pages']} pages ({info['size_mb']} MB) err={info['error']}")

    OUT_PATH.write_text(json.dumps(inventory, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved inventory for {len(inventory)} PDFs -> {OUT_PATH}")


if __name__ == "__main__":
    main()
