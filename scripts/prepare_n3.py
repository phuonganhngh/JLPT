"""Prepare N3 grammar records and a separate, review-only scan transcript.

Requires PyMuPDF. For scan transcription, provide Tesseract with jpn, vie,
and eng traineddata. Keep the output directory outside the published tree.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

import fitz


JAPANESE = re.compile(r"[\u3040-\u30ff\u3400-\u9fff]")
NUMBERED = re.compile(r"^\s*[^\w\s]{0,4}\s*(\d{1,3})\s+([ぁ-ゖァ-ヺー][^\n]*)$")
SCAN_HEADING = re.compile(r"(?P<kana>[ぁ-ゖァ-ヺー]+)\s+(?P<jp>[ぁ-ゖァ-ヺ一-龯々ー]+)\s+\((?P<han>[^()]*)\)\s*(?P<vi>.+)")
RIKI = "Riki Online · N3 新完全マスタ 文法リスト"
MIMIKARA = "Mimikara Oboeru từ vựng N3"

# Table rows broken across printed pages. These still belong to the preceding STT.
CONTINUATIONS = {10: 44, 14: 66, 17: 81, 18: 86, 19: 91}
# The first cell line is truncated by a typesetting wrap in these rows.
WRAPPED_HEADS = {41: 2}
# Use forms visible elsewhere in the same row for the short card title.
HEADINGS = {
    4: "Vる／Vている／Vた＋ところ", 13: "くらいなら",
    21: "～によって／～による", 31: "～ということだ／～とのことだ",
    37: "～はずがない／～わけがない", 39: "～わけではない／～というわけではない",
    69: "～よう（に）言う／注意する／頼む", 92: "～を通して",
}
# Examples with missing characters, truncated text or a suspect translation.
# Indices are zero-based within each source row. The raw cells remain in sources.
SOURCE_EXAMPLE_ISSUES = {
    2: {0}, 4: {0, 1}, 8: {0}, 10: {1}, 12: {1}, 13: {0}, 19: {0}, 21: {1},
    22: {0}, 23: {0}, 26: {0}, 29: {0}, 31: {0}, 32: {0}, 33: {0}, 35: {0},
    36: {0}, 37: {0}, 42: {0}, 44: {0}, 45: {1}, 47: {0}, 48: {0}, 50: {0},
    51: {0}, 55: {0}, 58: {0}, 59: {0}, 60: {0}, 63: {0}, 64: {0}, 66: {1},
    76: {0}, 80: {1}, 81: {0}, 83: {0}, 84: {0}, 85: {0}, 88: {0}, 93: {1},
    94: {0}, 95: {0}, 98: {0}, 102: {0}, 103: {0}, 106: {0}, 108: {0}, 109: {0}, 111: {0},
}
SOURCE_PATTERN_ISSUES = {109}


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def split_examples(cell):
    """Pair consecutive Japanese and Vietnamese blocks when the boundary is clear."""
    pairs = []
    japanese = []
    translation = []
    for line in cell.splitlines():
        line = line.strip()
        if not line:
            continue
        # Translations can start with a quote or cite Japanese terms in parentheses.
        has_japanese = bool(JAPANESE.search(line))
        starts_japanese = bool(JAPANESE.match(line.lstrip("「『（(\"“「0123456789０１２３４５６７８９、. ")))
        if starts_japanese:
            if translation:
                pairs.append({"jp": "".join(japanese), "vi": " ".join(translation)})
                japanese, translation = [], []
            japanese.append(line)
        elif japanese and not has_japanese:
            translation.append(line)
        else:
            return []
    if japanese:
        pairs.append({"jp": "".join(japanese), "vi": " ".join(translation)})
    return pairs


def grammar_rows(pdf):
    result = []
    with fitz.open(pdf) as document:
        for page in document:
            tables = page.find_tables().tables
            if len(tables) != 1 or tables[0].col_count != 5:
                raise ValueError(f"Unexpected Riki table at PDF page {page.number + 1}")
            grid = tables[0].extract()
            if grid[0][0] != "STT":
                raise ValueError(f"Missing Riki header at PDF page {page.number + 1}")
            page_number = page.number + 1
            for position, row in enumerate(grid[1:], 2):
                ordinal, construction, gloss, bilingual, note = (cell or "" for cell in row)
                fields = dict(construction=construction, vi=gloss, bilingual=bilingual, note=note)
                loc = f"{RIKI} · PDF tr. {page_number} · dòng bảng {position}"
                if ordinal.isdecimal():
                    result.append(dict(number=int(ordinal), location=loc, page=page_number, **fields))
                elif not ordinal and result and CONTINUATIONS.get(page_number) == result[-1]["number"]:
                    result[-1].setdefault("continuations", []).append(dict(location=loc, page=page_number, **fields))
                else:
                    raise ValueError(f"Unmatched Riki row at {loc}")
    if [row["number"] for row in result] != list(range(1, 112)):
        raise ValueError("Riki inventory must cover STT 1–111 exactly once")
    return result


def grammar_items(rows):
    for row in rows:
        cells = [row, *row.get("continuations", [])]
        construction = "\n".join(c["construction"] for c in cells if c["construction"])
        bilingual = "\n".join(c["bilingual"] for c in cells if c["bilingual"])
        gloss = "\n".join(c["vi"] for c in cells if c["vi"])
        notes = "\n".join(c["note"] for c in cells if c["note"])
        lines = construction.splitlines()
        number = row["number"]
        head = HEADINGS.get(number, "".join(lines[:WRAPPED_HEADS.get(number, 1)]))
        examples = split_examples(bilingual)
        if number == 4:
            examples = [{"jp": line, "vi": ""} for line in bilingual.splitlines() if line.strip()]
        sources = [
            {key: cell[key] for key in ("location", "page", "construction", "vi", "bilingual", "note")}
            | {"sourceOrdinal": number}
            for cell in cells
        ]
        withheld = SOURCE_EXAMPLE_ISSUES.get(number, set())
        note = [construction, notes]
        if withheld or (bilingual and not examples):
            note.append("Một số ví dụ trong PDF có chỗ thiếu, sai chữ hoặc thiếu lời dịch. Xem nguyên văn tại trang nguồn.")
        yield {
            "id": f"g-n3-riki-{number:03}", "kind": "grammar",
            "jp": head, "vi": gloss, "chapter": f"Riki · PDF tr. {row['page']}",
            "note": "\n".join(filter(None, note)),
            "examples": [{**ex, "location": row["location"]} for idx, ex in enumerate(examples) if idx not in withheld],
            "sources": sources,
        }


def ocr_page(args):
    pdf, page, cache, tessdata = args
    path = cache / f"{page + 1:03}.txt"
    if path.exists() and path.stat().st_size:
        return path.read_text(encoding="utf-8")
    with fitz.open(pdf) as document:
        pixmap = document[page].get_pixmap(dpi=250, colorspace=fitz.csGRAY)
    cmd = ["tesseract", "stdin", "stdout", "-l", "jpn+vie+eng", "--psm", "3"]
    if tessdata:
        cmd += ["--tessdata-dir", str(tessdata)]
    output = subprocess.run(cmd, input=pixmap.tobytes("png"), check=True, capture_output=True,
                            env={**os.environ, "OMP_THREAD_LIMIT": "1"}).stdout.decode()
    path.write_text(output, encoding="utf-8")
    return output


def scan_inventory(parts, root, tessdata, workers):
    jobs = []
    labels = []
    for part, pdf in enumerate(parts, 1):
        with fitz.open(pdf) as document:
            pages = len(document)
        if pages != (100 if part == 1 else 170):
            raise ValueError(f"Unexpected page count for scan part {part}")
        with pdf.open("rb") as stream:
            fingerprint = hashlib.file_digest(stream, "sha256").hexdigest()[:16]
        cache = root / f"mimikara-{part}-{fingerprint}"
        cache.mkdir(exist_ok=True)
        for page in range(pages):
            labels.append((part, page + 1))
            jobs.append((pdf, page, cache, tessdata))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for (part, page), text in zip(labels, pool.map(ocr_page, jobs), strict=True):
            candidates = []
            lines = text.splitlines()
            for index, line in enumerate(lines, 1):
                match = NUMBERED.match(line)
                if not match:
                    continue
                fields = SCAN_HEADING.fullmatch(match.group(2).strip())
                candidates.append({
                    "ordinalOcr": int(match.group(1)), "line": line, "lineNumber": index,
                    **({"fieldsOcr": fields.groupdict()} if fields else {}),
                })
            for index, candidate in enumerate(candidates):
                stop = candidates[index + 1]["lineNumber"] - 1 if index + 1 < len(candidates) else len(lines)
                candidate["contextOcr"] = "\n".join(lines[candidate["lineNumber"]:stop]).strip()
            yield {
                "location": f"{MIMIKARA} · phần {part} · PDF tr. {page}",
                "part": part, "page": page,
                "combinedPage": page + (100 if part == 2 else 0),
                "status": "needs-source-review",
                "candidates": candidates, "ocr": text,
            }


def build_scan_ledger(pages, vocabulary):
    reviewed = {item["sources"][0]["sourceOrdinal"]: item["sources"] for item in vocabulary}
    candidate_locations = {}
    for page in pages:
        for candidate in page["candidates"]:
            candidate_locations.setdefault(candidate["ordinalOcr"], []).append({
                "part": page["part"], "page": page["page"], "lineNumber": candidate["lineNumber"],
            })
    ledger = []
    for ordinal in range(1, 881):
        sources = reviewed.get(ordinal)
        ledger.append({
            "id": f"v-n3-mimi-{ordinal:03}", "sourceOrdinal": ordinal,
            "status": "verified" if sources else "needs-source-review",
            "candidates": candidate_locations.get(ordinal, []),
            **({"verifiedSources": sources} if sources else {}),
        })
    return ledger


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("riki", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--mimikara", nargs=2, type=Path, metavar=("PART_1", "PART_2"))
    parser.add_argument("--tessdata", type=Path)
    parser.add_argument("--verified-vocabulary", type=Path)
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    rows = grammar_rows(args.riki)
    extracted = list(grammar_items(rows))
    review = [item for item in extracted if item["sources"][0]["sourceOrdinal"] in SOURCE_PATTERN_ISSUES]
    items = [item for item in extracted if item["sources"][0]["sourceOrdinal"] not in SOURCE_PATTERN_ISSUES]
    if args.verified_vocabulary:
        vocabulary = json.loads(args.verified_vocabulary.read_text(encoding="utf-8"))
        if any(item.get("kind") != "vocabulary" or not item.get("id", "").startswith("v-n3-mimi-")
               or not item.get("sources") for item in vocabulary):
            raise ValueError("Invalid reviewed Mimikara records")
        items = vocabulary + items
    else:
        vocabulary = []
    pack = {
        "format": "kotoba-curriculum", "version": 1, "level": "N3",
        "datasetId": "kitsune-n3", "contentRevision": 1,
        "items": items,
        "sourceReview": {"withheldGrammar": review},
        "stats": {"grammarRows": len(rows), "grammarCards": len(items) - len(vocabulary),
                  "vocabularyCards": len(vocabulary)},
    }
    write_json(args.output / "n3.json", pack)
    if args.mimikara:
        pages = list(scan_inventory(args.mimikara, args.output, args.tessdata, args.workers))
        write_json(args.output / "mimikara-ocr-review.json", {
            "format": "kitsune-n3-source-review", "version": 1,
            "pages": pages, "ledger": build_scan_ledger(pages, vocabulary),
        })


if __name__ == "__main__":
    main()
