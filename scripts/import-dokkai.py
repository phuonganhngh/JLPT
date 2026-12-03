"""Extract the published Dokkai lessons for the native Kitsune reading view."""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess

from lxml import html



def fragment(node):
    text = html.tostring(node, encoding="unicode", with_tail=False)
    return text.replace("viewbox=", "viewBox=").replace("preserveaspectratio=", "preserveAspectRatio=")


def prepare(node, *, tips=False):
    for unwanted in node.xpath(".//script|.//style|.//iframe|.//a[@class='lesson-home no-print']"):
        unwanted.drop_tree()
    for element in node.iter():
        for attr in tuple(element.attrib):
            if attr.startswith("on"):
                del element.attrib[attr]
        if element.tag == "a" and element.get("href"):
            href = element.get("href")
            lesson = re.fullmatch(r"exams/Dokkai-N2-(\d{4}-\d{2})\.html#bai-(\d+)", href)
            if tips and lesson:
                element.set("href", f"#reading/n2/{lesson[1]}/{lesson[2]}")
            elif href.startswith("#"):
                element.set("data-dokkai-anchor", href[1:])
        if element.tag == "img" and element.get("src"):
            element.set("loading", "lazy")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dokkai", type=Path)
    source = parser.parse_args().dokkai.resolve()
    root = Path(__file__).resolve().parents[1]
    output = root / "public/dokkai"
    output.mkdir(parents=True, exist_ok=True)
    revision = subprocess.check_output(["git", "-C", source, "rev-parse", "HEAD"], text=True).strip()
    if subprocess.check_output(["git", "-C", source, "status", "--porcelain", "--untracked-files=no"]):
        raise ValueError("Use a clean Dokkai checkout so the exported revision can be reproduced.")

    exams = []
    for path in sorted((source / "exams").glob("Dokkai-N2-*.html"), reverse=True):
        date = path.stem.removeprefix("Dokkai-N2-")
        doc = html.parse(str(path))
        lessons = []
        for lesson in doc.xpath('//section[@class="lesson"]'):
            number = int(lesson.get("id").removeprefix("bai-"))
            questions = {}
            for question in lesson.xpath('./article[@data-answer]'):
                q = int(question.get("id").removeprefix("q-"))
                choices = question.xpath('.//button[contains(concat(" ", normalize-space(@class), " "), " pick ")]')
                notes = question.xpath('.//p[@data-choice]')
                if len(choices) != 4 or {n.get("data-choice") for n in notes} != set("1234"):
                    raise ValueError(f"Incomplete question {date}/{q}")
                for i, choice in enumerate(choices, 1):
                    if choice.get("onclick") != f"pick({q},{i})":
                        raise ValueError(f"Unexpected original option order for {date}/{q}")
                    choice.set("data-dokkai-choice", str(i))
                questions[q] = int(question.get("data-answer"))
            if not questions or any(answer not in range(1, 5) for answer in questions.values()):
                raise ValueError(f"No questions or invalid answer for {date}/{number}")
            title = lesson.xpath("./h2")[0].text_content().strip()
            prepare(lesson)
            folder = output / date
            folder.mkdir(exist_ok=True)
            (folder / f"{number}.html").write_text(fragment(lesson), encoding="utf-8")
            lessons.append(dict(number=number, title=title, questions=questions))
        if not lessons:
            raise ValueError(f"No lessons in {path}")
        exams.append(dict(date=date, lessons=lessons))
    if len(exams) != 31 or sum(len(l["questions"]) for e in exams for l in e["lessons"]) != 641:
        raise ValueError("The published set should contain 31 exams and 641 questions.")

    tips = html.parse(str(source / "bi-kip.html")).xpath("//main")[0]
    for nav in tips.xpath("./nav[@class='site-tabs']"):
        nav.drop_tree()
    prepare(tips, tips=True)
    (output / "tips.html").write_text("\n".join(fragment(child) for child in tips), encoding="utf-8")
    (output / "index.json").write_text(
        json.dumps(dict(revision=revision, exams=exams), ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )

    # Preserve the drawing coordinates and storage format used by standalone Dokkai.
    example = html.parse(str(source / "exams/Dokkai-N2-2025-07.html"))
    pencil, = [el.text.strip() for el in example.xpath("//script") if "function displayedPoints" in (el.text or "")]
    body = pencil.removeprefix("(() => {\n").removesuffix("\n})();")
    if body == pencil or body.count("document.querySelectorAll") != 2:
        raise ValueError("The Dokkai pencil module shape has changed.")
    body = "\n".join(line for line in body.splitlines() if "surface.addEventListener('touchstart'" not in line)
    (root / "src/dokkai-pencil.js").write_text(
        "// Imported by scripts/import-dokkai.py from the published Dokkai pencil tool.\n"
        + "export function mountPencil(root) {\n"
        + body.replace("document.querySelectorAll", "root.querySelectorAll") + "\n}\n",
        encoding="utf-8",
    )
    shutil.copyfile(source / "assets/flashcard-store.js", root / "src/dokkai-flashcard-store.js")
    print(f"Imported {len(exams)} exams, 641 questions from {revision[:7]}")


if __name__ == "__main__":
    main()
