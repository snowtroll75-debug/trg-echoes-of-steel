#!/usr/bin/env python3
"""Echoes of Steel V1.3, Chapter 2 -> tools/content/book-text.json.

Usage: python3 -I extract-book-block1.py <eos_clean.md> <feats.json> <out.json>
The book text is the docx run through pandoc (markdown, unwrapped), with
images stripped. Nothing is retyped: every description the packs carry is
cut from that text by this script.
"""
import json, re, sys
src, featsPath, out = sys.argv[1:4]
L = open(src, encoding="utf8").read().split("\n")
def block(a, b):  # 1-based inclusive line numbers -> paragraphs
    return "\n\n".join(l.strip() for l in L[a-1:b] if l.strip())
def find(pattern, a, b):
    for i in range(a-1, b):
        if re.fullmatch(pattern, L[i].strip()): return i+1
    raise SystemExit(f"not found: {pattern} in {a}-{b}")
RACES = {"Astoriath": (91, 173), "Drazhkarin": (173, 239), "Kyraxi": (239, 305), "Minoth": (305, 367), "Mithgarim": (367, 443)}
HER = {"Astoriath": ["AKINDRI", "BODACHI", "NUMARI", "UNDGAR"], "Drazhkarin": ["ASHMARCHER", "BLACKIRON", "GREATHORNED", "SKULDIRAN", "VOKH-TAR"],
       "Kyraxi": ["GUNWRIGHT", "IRONVOW", "PHANTOMLINE", "VOLTCORE", "WARBORN"], "Minoth": ["AELORI", "QUAERELIN", "SILETH", "TAURIN"],
       "Mithgarim": ["JUNGALIATH", "MONTARIM", "SUNDRATHAR", "TUNDAROTH"]}
text = {"races": {}, "mechanics": {}, "abilities": {}, "heritages": {}, "backgrounds": {}, "feats": {}}
for race, (a, b) in RACES.items():
    mech = find(r"\*\*RACIAL MECHANICS\*\*", a, b)
    other = find(r"\*\*OTHER ABILITIES\*\*", a, b)
    hstart = find(r"### .* HERITAGES", a, b)
    text["races"][race] = block(a+1, mech-1)
    text["mechanics"][race] = block(mech, hstart-1)
    for l in L[other:hstart-1]:
        m = re.match(r"\*\*([^*:]+):\*\*\s*(.+)", l.strip())
        if m: text["abilities"][f"{m.group(1).strip()} ({race})"] = l.strip()
    names = HER[race]
    starts = [find(r"\*\*" + re.escape(n) + r"\*\*", hstart, b) for n in names]
    for n, s, e in zip(names, starts, starts[1:] + [b]):
        text["heritages"][n.title().replace("Vokh-Tar", "Vokh-tar")] = block(s+1, e-1)
BG = ["CORSAIR", "COURT WHISPERER", "FORESTER", "HIGHLAND RAIDER", "MERCENARY", "MOUNTAIN WARRIOR", "NOMAD", "NORSCA", "ROYAL GUARD", "SANDSTRIDER", "SIEGEBORN", "STEPPES HORSEMAN", "WASTELAND SURVIVOR", "WAYFARER SCOUT"]
starts = [find(r"\*\*" + n + r"\*\*", 443, 693) for n in BG]
for n, s, e in zip(BG, starts, starts[1:] + [693]):
    text["backgrounds"][n.title()] = block(s+1, e-1)
feats = {f["name"]: f for f in json.load(open(featsPath, encoding="utf8"))}
for n in ["NAVAL COMBATANT", "SUBTLE INFLUENCE", "SILENT STEP", "AMBUSH MASTERY", "TACTICAL ADVANTAGE", "ROCK CLIMBER", "FRENZIED ATTACK", "GUARDING", "SCAVENGER'S LUCK", "SAND WALKER", "SIEGE SAVANT", "MOUNTED ARCHER", "PATHFINDER'S INSTINCT"]:
    f = feats[n]
    text["feats"][n.title().replace("'S", "'s")] = {"traits": f["traits"], "prerequisites": f["prereq"].rstrip("."), "body": "\n\n".join(f["body"].split("\n")), "section": f["sec"]}
# Chapter 6, Background Wealth table (two name/value pairs per row).
text["backgroundWealth"] = {}
w = find(r"\*\*BACKGROUND WEALTH\*\*.*", 5340, 5380)
for l in L[w:w+22]:
    cells = [c.strip() for c in re.split(r" {2,}", l.strip()) if c.strip()]
    for n, v in zip(cells[0::2], cells[1::2]):
        if re.fullmatch(r"-?\d+", v): text["backgroundWealth"][n] = int(v)
json.dump(text, open(out, "w", encoding="utf8"), indent=1, ensure_ascii=False)
print({k: len(v) for k, v in text.items()})
