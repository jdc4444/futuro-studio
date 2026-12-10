# /// script
# requires-python = ">=3.11"
# dependencies = ["regex==2026.12.8", "unicodedataplus==16.0.0.post1", "fonttools[woff]==4.69.1", "lxml==6.0.2"]
# ///
"""Build the public specimen and font subsets from glyph-repertoire.py's output."""
import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from urllib.parse import quote

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import regex
import unicodedataplus as u

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/dao/glyphs"
REV = "1179807583d55291a13604e30b6affd988d08bb4"
UPSTREAM = json.loads((ROOT / "scripts/glyph-font-sources.json").read_text())
HOUSE = "raleway"
EXTENSION = "han-extension"
EXT_REPO = "https://github.com/Fitzgerald-Porthmouth-Koenigsegg/Plangothic_Project"
EXT_RELEASE = EXT_REPO + "/releases/download/V2.9.5795/PlangothicP1-Regular.ttf"
MATH, SYMBOLS, EMOJI = "notosansmath", "notosanssymbols2", "notocoloremoji"
SIX = "∆↻○∑∂⊥"
HAN = {"ja": "notosansjp", "zh-Hans": "notosanssc", "zh-Hant": "notosanstc", "zh-HK": "notosanshk", "ko": "notosanskr"}
SPECIAL = dict(Latin="notosans", Greek="notosans", Cyrillic="notosans", Hiragana=HAN["ja"], Katakana=HAN["ja"],
               Bopomofo=HAN["zh-Hant"], Hangul=HAN["ko"], Han=HAN["zh-Hans"], Oriya="notosansoriya",
               Tibetan="notoseriftibetan", Braille=SYMBOLS)


def download(cache, key):
    if key == EXTENSION:
        files = [(EXT_RELEASE, key+".ttf"), (EXT_REPO.replace("github.com", "raw.githubusercontent.com")+"/51485203670f18b6f5fa40913ffcde55027ddcb1/LICENSE-OFL.txt", key+".txt")]
    else:
        path = UPSTREAM[key]
        base = f"https://raw.githubusercontent.com/google/fonts/{REV}/"
        files = [(base+quote(path), key+".ttf"), (base+path.rsplit("/", 1)[0]+"/OFL.txt", key+".txt")]
    for source, local in files:
        destination = cache / local
        if not destination.exists():
            temp = destination.with_suffix(".download")
            subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", str(temp),
                            source], check=True)
            temp.replace(destination)


def ranges(values):
    spans = []
    for n in sorted(values):
        if spans and spans[-1][1] + 1 == n:
            spans[-1][1] = n
        else:
            spans.append([n, n])
    return ",".join("U+%X" % a + ("-%X" % b if a != b else "") for a, b in spans)


def font_rule(alias, url, values):
    return f'@font-face{{font-family:"{alias}";src:url("{url}") format("woff2");font-display:swap;font-weight:400;unicode-range:{ranges(values)}}}'


def make_subset(src, dst, chars):
    font = TTFont(src, recalcTimestamp=False)
    options = subset.Options()
    options.layout_features = ["*"]
    sub = subset.Subsetter(options=options)
    # HarfBuzz decomposes, for example, Thai SARA AM into NIKHAHIT + SARA AA.
    # Keep those outlines even when the source only contains the composed sign.
    constituents = {ord(part) for n in chars for part in u.normalize("NFKD", chr(n))}
    sub.populate(unicodes=chars | constituents)
    sub.subset(font)
    if "fvar" in font:
        axes = {a.axisTag: (400 if a.axisTag == "wght" else a.defaultValue) for a in font["fvar"].axes}
        font = instantiateVariableFont(font, axes, inplace=True)
    if src.stem == EXTENSION:
        names = font["name"]
        rename = {1:"Dao Han Extension", 2:"Regular", 3:"DaoHanExtension-Regular-1", 4:"Dao Han Extension", 6:"DaoHanExtension-Regular", 16:"Dao Han Extension", 17:"Regular"}
        for record in list(names.names):
            if record.nameID in rename:
                names.removeNames(record.nameID)
        for name_id, text in rename.items():
            names.setName(text, name_id, 3, 1, 0x409)
    font.flavor = "woff2"
    font.save(dst)


def build(raw, cache):
    forms = raw["forms"]
    scalars = {ord(c) for form, _ in forms for c in form}
    keys = [*UPSTREAM, EXTENSION]
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda key: download(cache, key), keys))
    paths = {k: cache/(k+".ttf") for k in keys}
    if sha256(paths[EXTENSION].read_bytes()).hexdigest() != "550b5d0775b15405946b18f4843df439a51e69508d7e6778d94c1f7a53dc5ad6":
        raise ValueError("Han extension source checksum mismatch")
    paths[HOUSE] = ROOT/"public/fonts/book-raleway.woff2"
    labels, cmaps = {}, {}
    for key, path in paths.items():
        with TTFont(path, lazy=True) as font:
            labels[key] = font["name"].getDebugName(16) or font["name"].getDebugName(1)
            cmaps[key] = set(font.getBestCmap())
    labels[HOUSE] = "Raleway"
    labels[EXTENSION] = "Dao Han Extension"
    def pick(n):
        c = chr(n)
        category, script, block = u.category(c), u.script(c), u.block(c)
        if category == "Co":
            return "Private use"
        if category in ("Cc", "Cf", "Zl", "Zp") or regex.fullmatch(r"\p{Variation_Selector}", c):
            return "Text control"
        if c in SIX or category == "Sm" or block in ("Arrows", "Geometric Shapes", "Mathematical Alphanumeric Symbols"):
            preferred = [MATH]
        elif regex.fullmatch(r"\p{Emoji_Presentation}", c):
            preferred = [EMOJI]
        else:
            preferred = []
        key = SPECIAL.get(script, "notosans"+script.lower().replace("_", ""))
        if script in ("Latin", "Common", "Inherited"):
            preferred += [HOUSE]
        # Unicode assigns several script-specific marks to Common/Inherited.
        if block == "Arabic":
            preferred.append("notosansarabic")
        elif block == "Thai":
            preferred.append("notosansthai")
        preferred += [key, "notosans", SYMBOLS, "notosanssymbols", MATH, "notomusic",
                      HAN["ja"], HAN["zh-Hans"], HAN["ko"], EMOJI, EXTENSION]
        return next((f for f in preferred if n in cmaps.get(f, ())), "Device font")
    mapping = {n: pick(n) for n in scalars}
    assigned, extras = defaultdict(set), defaultdict(set)
    for n, key in mapping.items():
        if key in paths:
            assigned[key].add(n)
    overrides, mixed = {}, {}
    for form, _ in forms:
        initial = mapping[ord(form[0])]
        printable = {ord(c) for c in form if u.category(c) not in ("Cc","Cf") and c not in ("\ufe0e","\ufe0f")}
        if initial in paths and not printable <= cmaps[initial]:
            candidates = [mapping[ord(c)] for c in form] + ["notosans", *sorted(paths)]
            match = next((key for key in candidates if printable <= cmaps.get(key,set())), None)
            if match:
                overrides[form] = match
                extras[match].update(printable)
            else:
                mixed[form] = list(dict.fromkeys(mapping[ord(c)] for c in form if ord(c) in printable))
                assert all(f in paths for f in mixed[form]), "Unmapped mixed cluster"
        key = overrides.get(form, initial)
        if key in paths:
            extras[key].update(ord(c) for c in form if ord(c) in cmaps[key])
            if u.category(form[0]).startswith("M") and 0x25cc in cmaps[key]:
                extras[key].add(0x25cc)
                overrides[form] = key
        if u.is_emoji_presentation(form[0]) or "\ufe0f" in form:
            extras[EMOJI].update(ord(c) for c in form if ord(c) in cmaps[EMOJI])
    han = {n for n in scalars if u.script(chr(n)) == "Han"}
    for key in HAN.values():
        extras[key].update(cmaps[key] & han)
    output = OUT/"fonts"
    output.mkdir(parents=True, exist_ok=True)
    keys = list(dict.fromkeys([MATH, HOUSE, *sorted((assigned.keys() | extras.keys()) - {MATH, HOUSE, EMOJI}), EMOJI]))
    def export(key):
        if key != HOUSE:
            make_subset(paths[key], output/(key+".woff2"), assigned[key] | extras[key])
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(export, keys))
    def url(key):
        return "/fonts/book-raleway.woff2" if key == HOUSE else f"/dao/glyphs/fonts/{key}.woff2"
    css, stack = [], []
    for key in keys:
        if not assigned[key] and key not in overrides.values():
            continue
        alias = "Dao "+labels[key]
        # Keep regional Han overrides out of the base cascade. Shared combining
        # marks inside an observed cluster remain available to its shaping font.
        available = assigned[key] | (extras[key] - han)
        # The browser checks unicode-range during shaping as well as the cmap.
        decomposed = {ord(part) for n in available for part in u.normalize("NFKD", chr(n))}
        available.update(decomposed & cmaps[key] - scalars)
        css.append(font_rule(alias, url(key), available))
        stack.append(f'"{alias}"')
    css.append(':root{--dao-base:'+','.join(stack)+',"Apple Color Emoji","Segoe UI Symbol",sans-serif;--dao-ink:var(--dao-base)}')
    for lang, key in HAN.items():
        alias = "Dao Han "+lang
        css.append(font_rule(alias, url(key), cmaps[key] & han))
        css.append(f'[data-han="{lang}"]{{--dao-ink:"{alias}",var(--dao-base)}}')
    # For an explicitly assigned cluster the physical subset is authoritative.
    # Chrome can reject dotted-circle + mark runs with a unicode-range face.
    for key in sorted(set(overrides.values()) | {k for keys in mixed.values() for k in keys}):
        css.append(f'@font-face{{font-family:"Dao cluster {labels[key]}";src:url("{url(key)}") format("woff2");font-weight:400;font-display:swap}}')
    css.append(font_rule("Dao Emoji", url(EMOJI), assigned[EMOJI] | extras[EMOJI]))
    css.append('.emoji-ink{font-family:"Dao Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif!important}')
    (OUT/"faces.css").write_text("/* Generated by scripts/glyph-type.py */\n"+"\n".join(css)+"\n")
    def source_url(k):
        return EXT_RELEASE if k == EXTENSION else f"https://github.com/google/fonts/blob/{REV}/{UPSTREAM[k]}"
    notices = [f"{labels[k]}\n{source_url(k)}\n\n"+(cache/(k+".txt")).read_text() for k in keys if k != HOUSE]
    (output/"licenses.txt").write_text("\n".join(line.rstrip() for line in "\n\n".join(notices).splitlines()).rstrip() + "\n")
    def name(c):
        return u.name(c, {"Co":"PRIVATE USE", "Cc":"CONTROL"}.get(u.category(c),"UNNAMED"))
    points = {format(n,"X"): name(chr(n)) for n in sorted(scalars)}
    scripts, faces = [], []
    def index(values, value):
        if value not in values:
            values.append(value)
        return values.index(value)
    rows = []
    for form, mask in forms:
        script = next((u.script(c) for c in form if u.script(c) not in ("Common","Inherited")), u.script(form[0])).replace("_", " ")
        key = overrides.get(form, mapping[ord(form[0])])
        if "\ufe0f" in form or u.is_emoji_presentation(form[0]):
            if all(ord(c) in cmaps[EMOJI] or ord(c) in (0xfe0f,0x200d) for c in form):
                key = EMOJI
        face = labels.get(key, key)
        if form in mixed:
            face = " + ".join(labels[k] for k in mixed[form])
        rows.append([form, mask, index(scripts, script), index(faces, face)])
    choices = {form: [labels[key]] for form, key in overrides.items()}
    choices.update({form: [labels[k] for k in keys] for form, keys in mixed.items()})
    (OUT/"cluster-faces.js").write_text("export const clusterFaces = new Map("+json.dumps(sorted(choices.items()), ensure_ascii=False,separators=(",",":"))+");\n")
    regional = {lang: "".join(chr(n) for n in sorted(han - cmaps[key])) for lang, key in HAN.items()}
    data = dict(sources=raw["sources"], scripts=scripts, faces=faces, points=points, forms=rows, missingHan=regional)
    (OUT/"repertoire.json").write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n")
    print(len(rows), "forms;", len(points), "scalars;", len(keys)-1, "subsets;", {k: [hex(n) for n,v in mapping.items() if k==v] for k in ("Device font","Private use")})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory", type=Path)
    parser.add_argument("cache", type=Path)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    build(json.loads(args.inventory.read_text()), args.cache)
