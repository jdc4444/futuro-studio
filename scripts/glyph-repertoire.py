# /// script
# requires-python = ">=3.11"
# dependencies = ["regex==2026.12.8", "unicodedataplus==16.0.0.post1", "fonttools[woff]==4.69.1"]
# ///
"""Inventory UTF-8 text at pinned Git revisions."""
import argparse
import html
import json
import subprocess
from collections import Counter
from pathlib import Path

import regex
import unicodedataplus as unicode

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    ("Geometry", "569d6fb6154a572cf92f4c7b9a91afaef41848a1"),
    ("Futuro", "ce227a6241d2083f406d1567d6251100a5d04de7"),
    ("Alignment", "e0b98a54a8aa2c9944ed810114445047d4e0d718"),
]
MEDIA = set("png jpg jpeg webp gif ico avif bmp mp4 mov m4v mp3 m4a wav pdf ttf otf woff woff2 eot zip gz tgz bin docx pptx xlsx tiff heic webm".split())
CLUSTER = regex.compile(r"\X")


def collect_text(text, forms):
    if text.isascii():
        if "\r\n" in text:
            forms.add("\r\n")
            text = text.replace("\r\n", "")
        forms.update(text)
        return
    # Bound peak memory even for a generated single-line JavaScript archive.
    for line in text.splitlines(keepends=True):
        forms.update(CLUSTER.findall(line))


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for key, child in value.items():
            yield key
            yield from strings(child)
    elif isinstance(value, list):
        for child in value:
            yield from strings(child)


def inventory(path, revision):
    git = ["git", "-C", str(path)]
    tree = subprocess.check_output([*git, "ls-tree", "-rz", revision]).split(b"\0")
    result, counts = set(), Counter()
    reader = subprocess.Popen([*git, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    for record in filter(None, tree):
        meta, name = record.split(b"\t", 1)
        mode, kind, oid = meta.split()
        suffix = Path(name.decode()).suffix.lower().lstrip(".")
        if kind != b"blob" or mode == b"120000" or suffix in MEDIA:
            continue
        reader.stdin.write(oid + b"\n")
        reader.stdin.flush()
        size = int(reader.stdout.readline().split()[-1])
        blob = reader.stdout.read(size)
        assert reader.stdout.read(1) == b"\n"
        if b"\0" in blob or blob.startswith(b"version https://git-lfs.github.com/spec/"):
            continue
        try:
            text = blob.decode("utf-8")
        except UnicodeDecodeError:
            continue
        counts["files"] += 1
        collect_text(text, result)
        if suffix in ("html", "htm", "svg", "xml") and "&" in text:
            collect_text(html.unescape(text), result)
        if suffix in ("json", "jsonl") and "\\u" in text:
            values = (json.loads(line) for line in text.splitlines() if line.strip()) if suffix == "jsonl" else [json.loads(text)]
            for value in values:
                for string in strings(value):
                    if not string.isascii():
                        collect_text(string, result)
    reader.stdin.close()
    if reader.wait():
        raise RuntimeError("git cat-file failed")
    # Exclude isolated surrogate escape values (they are not Unicode scalars).
    return {s for s in result if all(unicode.category(c) != "Cs" for c in s)}, counts["files"]


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("geometry", type=Path)
    parser.add_argument("alignment", type=Path)
    parser.add_argument("--output", type=Path, required=True, help="Intermediate repertoire for glyph-type.py")
    args = parser.parse_args()
    forms, sources = {}, []
    for bit, ((name, revision), path) in enumerate(zip(SOURCES, (args.geometry, ROOT, args.alignment))):
        found, files = inventory(path, revision)
        sources.append(dict(name=name, revision=revision, files=files, graphemes=len(found)))
        for form in found:
            forms[form] = forms.get(form, 0) | (1 << bit)
        print(name, files, len(found), flush=True)
    save(args.output, dict(sources=sources, forms=sorted(forms.items())))


if __name__ == "__main__":
    main()
