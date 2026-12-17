#!/usr/bin/env python3
"""Cut the Warmage (Chapter 3) and the six Warmage specialist spells (the supplied Chapter 9, Grimoire) word for word.

usage: extract-book-block5.py <eos_clean.md> <grimoire.md> <out.json>
"""
import json, re, sys

book, grimoire, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(book, encoding="utf-8").read().split("\n")

def plain(text):
    text = re.sub(r"\*\*|\\", "", text)
    text = re.sub(r"\^(st|nd|rd|th)\^", r"\1", text)
    text = re.sub(r"^-\s+", "", text)
    return text.replace("---", "—").replace("--", "−").strip()

LABELS = ["CLASS TYPE", "DESCRIPTION", "KEY ABILITY SCORES", "PROFICIENCIES", "CLASS SKILLS", "SKILL POINTS", "HIT POINTS", "CLASS ABILITIES", "BONUS FEATS", "SPECIALIST SPELLS", "MAGICAL TRADITION", "MAGICAL ABILITY SCORE"]
CAPS = re.compile(r"^[A-Z][A-Z' ]+$")
ROW = re.compile(r"^\s*(\d+)(\^?(st|nd|rd|th)\^?)\s+((?:-?\d+\s+){8}-?\d+)\s*$")

start = next(i for i, l in enumerate(lines) if l.strip() == "## WARMAGE")
end = next(i for i, l in enumerate(lines) if i > start and l.startswith("# CHAPTER 4"))
body = [l.strip() for l in lines[start + 1:end] if l.strip()]
data = {"sections": {}, "abilities": {}, "abilityOrder": [], "table": []}
section, ability, in_abilities = None, None, False
for raw in body:
    row = ROW.match(raw)
    if row:
        data["table"].append([int(n) for n in row.group(4).split()])
        continue
    s = plain(raw)
    if re.match(r"^-{5,}", raw) or re.match(r"^-+( -+)+$", raw) or "WARMAGE TABLE" in s or s.startswith("Level "):
        continue
    if s in LABELS:
        section, ability = s, None
        # MAGICAL TRADITION and MAGICAL ABILITY SCORE follow the abilities in this class: they are the class's, not an ability's.
        in_abilities = s == "CLASS ABILITIES" or (in_abilities and s not in ("BONUS FEATS", "SPECIALIST SPELLS", "MAGICAL TRADITION", "MAGICAL ABILITY SCORE"))
        data["sections"].setdefault(section, [])
        continue
    if in_abilities and CAPS.match(s):
        if ability and not data["abilities"][ability]["text"] and not data["abilities"][ability]["traitsLine"]:
            data["abilities"][ability]["traitsLine"] = s
        else:
            ability = s.title().replace("'S", "'s")
            data["abilities"][ability] = {"traitsLine": "", "text": []}
            data["abilityOrder"].append(ability)
            section = "ABILITY"
        continue
    if section == "ABILITY" and ability:
        data["abilities"][ability]["text"].append(s)
    elif section:
        data["sections"][section].append(s)
out = {"Warmage": data}

# Class wealth (Chapter 6)
w = next(k for k, l in enumerate(lines) if "**CLASS WEALTH**" in l)
wealth = {}
for l in lines[w:w + 12]:
    for name, value in re.findall(r"([A-Z][a-z]+)\s+(-?\d+)", l):
        wealth[name] = int(value)
out["wealth"] = wealth

# The supplied Specialist Spells paragraph (30 November 2026), and the Grimoire's six.
g = open(grimoire, encoding="utf-8").read().split("\n")
gs = next(i for i, l in enumerate(g) if l.strip() == "## SPECIALIST SPELLS")
spells, order, intro, current, warping = {}, [], [], None, False
HEAD = re.compile(r"^([A-Z][A-Z' ]+?) PP (\d+)$")
OUT = re.compile(r"^\*\*(Heroic|Critical|Success|Partial|Failure|Fumble|Blunder)\*\* (.*)$")
for raw in [l.strip() for l in g[gs + 1:] if l.strip()]:
    h = HEAD.match(raw)
    if h:
        current, warping = h.group(1).title(), False
        spells[current] = {"pp": int(h.group(2)), "traitsLine": "", "meta": [], "text": [], "outcomes": {}, "warps": []}
        order.append(current)
        continue
    if current is None:
        intro.append(plain(raw))
        continue
    sp = spells[current]
    if raw == "**WARPING OPTIONS**":
        warping = True
        continue
    if warping:
        m = re.match(r"^\*\*\+(\d+) PP:\*\* (.*)$", raw)
        if m:
            sp["warps"].append({"pp": int(m.group(1)), "text": m.group(2).strip()})
        continue
    m = OUT.match(raw)
    if raw.startswith("**") and CAPS.match(plain(raw)) and not sp["traitsLine"] and not sp["meta"]:
        sp["traitsLine"] = plain(raw)
    elif m:
        sp["outcomes"][m.group(1).lower()] = plain(m.group(2))
    elif raw.startswith("**Cast**") or raw.startswith("**Range**") or raw.startswith("**Area**") or raw.startswith("**Duration**") or raw.startswith("**Saving Throw**") or raw.startswith("**Base Damage**") or raw.startswith("**Targets**"):
        sp["meta"].append(plain(raw))
    else:
        sp["text"].append(plain(raw))
out["specialist"] = {"intro": intro, "order": order, "spells": spells}

json.dump(out, open(out_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
