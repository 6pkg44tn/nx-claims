#!/usr/bin/env python3
"""Builds the language packs (lang-fr.js and lang-zh-hk.js) from the tables in tools/lang_a.py to lang_g.py.

Run from the repository root after changing any wording in those tables:
    python3 tools/build-lang.py
Slip itself is written in English. A pack lists each piece of English the app can show with its wording in
another language; the script at the top of index.html swaps the wording in on the phone.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
from lang_a import A                       # noqa: E402
from lang_b import B                       # noqa: E402
from lang_c import C_EXACT, RULES, MONTHS_FR, MON_FR, DAYS_FR, MONTHS_ZH, MON_ZH, DAYS_ZH  # noqa: E402
from lang_d import D, RULES_D            # noqa: E402
from lang_e import E, RULES_E            # noqa: E402
from lang_f import F, RULES_F            # noqa: E402
from lang_g import G, RULES_G            # noqa: E402

TYPES = {"money", "n", "pct", "date", "month", "MONTH", "mon", "day", "cur", "x", "y", "z", "t", "u", "w"}
TOKEN = re.compile(r"\{([A-Za-z]+?)(\d?)\}")
BREAK = re.compile(r"[.!?…] (?=[A-Z0-9≈£€$×“\"(*{])")   # where one sentence ends and the next begins

def french_spacing(s):
    """French puts a thin space before ? ! ; : and inside « »; a no-break one keeps the mark off a line of its own."""
    s = re.sub(r" ([?!;:»])", "\u202f\\1", s)
    return s.replace("« ", "«\u202f")

def tokens(s): return [m.group(1) + m.group(2) for m in TOKEN.finditer(s) if m.group(1) in TYPES]

def check_rule(en, out, lang):
    names = tokens(en)
    if len(set(names)) != len(names): sys.exit(f"build-lang: {en!r} uses a placeholder twice; number the repeats")
    extra = [t for t in tokens(out) if t not in names]
    if extra: sys.exit(f"build-lang: the {lang} wording of {en!r} uses {extra}, which the English does not have")

def literal(en):
    """The fixed text of a pattern: its total length (for ordering) and its longest run (for a quick first test)."""
    runs = TOKEN.split(en)[0::3]
    return sum(len(r) for r in runs), max(runs, key=len)

def build(lang, col, tag, months, mons, days, letters, partner, tight, comma, stop):
    exact = {}
    for en, *words in A + B + C_EXACT + D + E + F + G:
        text = words[col]
        if lang == "fr": text = french_spacing(text)
        if en in exact and exact[en] != text: sys.exit(f"build-lang: {en!r} is listed twice with different {lang} wording")
        exact[en] = text
    rules = []
    for en, *words in RULES + RULES_D + RULES_E + RULES_F + RULES_G:
        out = words[col]
        if lang == "fr": out = french_spacing(out)
        check_rule(en, out, lang)
        size, run = literal(en)
        rules.append((size, en, out, run, 1 if BREAK.search(en) else 0))
    seen = set()
    for _, en, *_ in rules:
        if en in seen: sys.exit(f"build-lang: the pattern {en!r} is listed twice")
        seen.add(en)
    rules.sort(key=lambda r: -r[0])        # the pattern with the most fixed text is tried first
    pack = {
        "lang": lang, "tag": tag, "tight": tight, "plainDay": tight, "comma": comma, "stop": stop, "partner": partner, "months": months, "mons": mons, "days": days, "letters": letters,
        "exact": exact, "rules": [[en, out, run, multi] for _, en, out, run, multi in rules],
    }
    name = f"lang-{lang.lower()}.js"
    body = json.dumps(pack, ensure_ascii=False, separators=(",", ":"))
    (ROOT / name).write_text(
        f"/* Slip's wording in another language ({tag}). Built by tools/build-lang.py from the tables in tools/lang_*.py: change those, not this file. */\n"
        f"window.SLIP_PACK = {body};\n", encoding="utf-8")
    print(f"built {name}: {len(exact)} fixed pieces, {len(rules)} patterns, {len(body) // 1024} KB")

if __name__ == "__main__":
    build("fr", 0, "fr", MONTHS_FR, MON_FR, DAYS_FR, None, "votre partenaire", False, ", ", ".")
    build("zh-HK", 1, "zh-Hant-HK", MONTHS_ZH, MON_ZH, DAYS_ZH, [str(i) for i in range(1, 13)], "伴侶", True, "，", "。")
