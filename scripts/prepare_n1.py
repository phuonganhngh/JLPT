"""Build a private N1 package from the supplied workbook tabs."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from unicodedata import normalize

from openpyxl import load_workbook


def clean(cell):
    return normalize("NFC", str(cell)).strip() if cell is not None else ""


def item_id(kind, *parts):
    digest = hashlib.sha256("\0".join(parts).encode()).hexdigest()[:20]
    return f"{kind}-{digest}"


def rows(file, tab):
    workbook = load_workbook(file, read_only=True, data_only=True)
    try:
        for number, row in enumerate(workbook[tab].values, 1):
            yield number, row
    finally:
        workbook.close()


def vocab(file):
    items = {}
    chapter = ""
    for number, row in rows(file, "Vocabulary"):
        stt, word, kana, han, vi, stars, group, pos = row[:8]
        if clean(stt).startswith("第"):
            chapter = clean(stt)
        if type(stt) is not int:
            continue
        key = clean(word), clean(kana)
        item = items.setdefault(key, dict(
            id=item_id("v", *key), kind="vocabulary", jp=key[0], kana=key[1],
            han=clean(han), vi=clean(vi), pos=clean(pos), chapter=chapter, sources=[],
        ))
        item["sources"].append(dict(
            location=f"Tettei.xlsx · Vocabulary!A{number}:H{number}", chapter=chapter,
            stt=stt, jp=word, kana=kana, han=han, vi=vi, stars=stars, group=group, pos=pos,
        ))
    return list(items.values())


def grammar(file):
    items = {}
    group = ""
    # Rows 5 and 13 describe the same Vたところで construction.
    canonical_rows = {13: 5}
    # These examples need bilingual editorial review, including the missing second JP line at row 36.
    mismatched_examples = {35, 36, 37, 38, 62}
    for number, row in rows(file, "NEW"):
        stt, pattern, vi, explanation, jp_example, vi_example = row
        if type(stt) is not int:
            if re.fullmatch(r"[IVX]+", clean(stt)):
                group = clean(pattern)
            continue
        key = canonical_rows.get(number, number)
        display_pattern = clean(pattern)
        if number in {44, 63, 64, 86, 118}:
            display_pattern = display_pattern.replace("をを", "を").replace("ににも", "にも").replace("ににもまして", "にもまして")
        item = items.setdefault(key, dict(
            id=item_id("g", "Grammar N1.xlsx", "NEW", str(key)), kind="grammar",
            jp=display_pattern, vi=clean(vi), note=clean(explanation) if clean(explanation) != "---" else "",
            chapter=group, examples=[], sources=[],
        ))
        item["sources"].append(dict(
            location=f"Grammar N1.xlsx · NEW!A{number}:F{number}",
            stt=stt, jp=pattern, vi=vi, note=explanation, exampleJP=jp_example, exampleVI=vi_example,
            review=number in mismatched_examples,
        ))
        if number not in mismatched_examples:
            jp_lines, vi_lines = clean(jp_example).splitlines(), clean(vi_example).splitlines()
            if len(jp_lines) == len(vi_lines):
                item["examples"].extend(dict(jp=jp, vi=translation) for jp, translation in zip(jp_lines, vi_lines))
    return list(items.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vocabulary", type=Path)
    parser.add_argument("grammar", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    words, patterns = vocab(args.vocabulary), grammar(args.grammar)
    if not words or not patterns:
        parser.error("The supplied sheets must contain numbered vocabulary and grammar entries.")
    pack = dict(
        format="kotoba-curriculum", version=1, datasetId="tettei-new-n1", level="N1",
        items=words + patterns,
        stats=dict(vocabularyRows=sum(len(x["sources"]) for x in words),
                   grammarRows=sum(len(x["sources"]) for x in patterns)),
    )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(words)} vocabulary entries and {len(patterns)} grammar entries from {pack['stats']}.")


if __name__ == "__main__":
    main()
