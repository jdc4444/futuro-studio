# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]==4.69.1"]
# ///
"""Check the released font files and shape every single-face specimen with hb-shape."""
import json
import subprocess
import tempfile
import unicodedata
from collections import defaultdict
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "public/dao/glyphs"
data = json.loads((GUIDE / "repertoire.json").read_text())
fonts = {}
for path in [*sorted((GUIDE / "fonts").glob("*.woff2")), ROOT / "public/fonts/book-raleway.woff2"]:
    with TTFont(path) as font:
        name = font["name"].getDebugName(16) or font["name"].getDebugName(1)
        if path.name == "book-raleway.woff2":
            name = "Raleway"
        fonts[name] = path, set(font.getBestCmap())

groups = defaultdict(list)
mixed, labels = 0, 0
for form, _, _, face in data["forms"]:
    name = data["faces"][face]
    if name in ("Private use", "Text control"):
        labels += 1
        continue
    families = name.split(" + ")
    mapped = set.union(*(fonts[k][1] for k in families))
    for char in form:
        if unicodedata.category(char) not in ("Cc", "Cf") and char not in ("\ufe0e", "\ufe0f"):
            assert ord(char) in mapped, (form, name, hex(ord(char)))
    if len(families) == 1:
        groups[name].append(form)
    else:
        mixed += 1

with tempfile.TemporaryDirectory() as directory:
    raw_font = Path(directory) / "shape.ttf"
    for name, forms in groups.items():
        with TTFont(fonts[name][0]) as font:
            font.flavor = None
            font.save(raw_font)
        shaped = subprocess.run(
            ["hb-shape", str(raw_font), "--output-format=json", "--no-glyph-names"],
            input="\n".join(forms) + "\n", text=True, capture_output=True, check=True,
        )
        for form, line in zip(forms, shaped.stdout.splitlines(), strict=True):
            glyphs = json.loads(line)
            assert glyphs and all(item["g"] != 0 for item in glyphs), (name, form, glyphs)

print(f"{sum(map(len, groups.values()))} forms shaped, {mixed} mixed-face forms mapped, {labels} private-use/control labels.")
