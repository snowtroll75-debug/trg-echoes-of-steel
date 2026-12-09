#!/usr/bin/env python3
"""
Echoes of Steel — Block 12 (and 13): feats cut from Chapter 5 by name.

Reads the book's markdown (argument 1) and writes book-text-block12.json
(argument 2): for each feat named below, its printed name, trait line,
flavour (italic), prerequisites and paragraphs, exactly as printed; and
Chapter 7's lines (Mass Combat, then the siege weapons) as printed, for
the harness to read the rules against.
Nothing here corrects the book.

    python3 -I tools/content/extract-book-block12.py <book.md> tools/content/book-text-block12.json
"""
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding="utf-8").read().split("\n")
start = next(i for i, l in enumerate(lines) if l.startswith("# CHAPTER 5"))
end = next(i for i, l in enumerate(lines) if l.startswith("# CHAPTER 6"))
chapter = lines[start:end]

# Every feat Block 12 and Block 13 build that is not already cut (Block 7's extract holds the class feats).
NAMES = [
    "MORALE BOOSTER", "INDOMITABLE LEADER", "GUERRILLA WARFARE", "SIEGE ENGINEER",
    "ACROBATIC HERO", "ARTISTIC HERO", "ATHLETIC HERO", "BATTLEFIELD INTUITION", "BE STILL", "BRACE AGAINST",
    "CLIMBING HERO", "COALITION MASTER", "COMBAT ACROBAT", "CUNNING OBSERVER", "CULTURAL ADAPTATION", "CULTURAL HERO",
    "DECEPTIVE HERO", "DIPLOMATIC HERO", "EDUCATED EAR", "FALSE CENTRE", "FOCUSED HERO", "GRACEFUL",
    "INTIMIDATING HERO", "PERFORMING HERO", "POWERFUL", "QUICK SHEATH", "ROLL WITH IT", "ROPE MASTERY",
    "STAGE PRESENCE", "STILL AS STONE", "SUBTLE BODY LANGUAGE", "TACTICAL RETREAT"
]
heading = re.compile(r"^[A-Z][A-Z' \-&]+[A-Z]$")


def strip(s):
    return s.strip()


def cut(index):
    body = []
    i = index + 1
    while i < len(chapter):
        s = strip(chapter[i])
        if heading.fullmatch(s) and len(s) < 40 and i > index + 1:
            look = " ".join(strip(x) for x in chapter[i + 1:i + 8]).strip()
            if "Prerequisites" in look or look.startswith("**") or look.startswith("*"):
                break
        if s.startswith("## ") or s.startswith("### "):
            break
        body.append(s)
        i += 1
    entry = {"traitsLine": "", "flavour": "", "prerequisites": "", "text": []}
    for s in body:
        if not s:
            continue
        m = re.fullmatch(r"\*\*([A-Z][A-Z \-]+)\*\*", s)
        if m and not entry["traitsLine"] and not entry["text"] and not entry["prerequisites"]:
            entry["traitsLine"] = m.group(1)
            continue
        m = re.fullmatch(r"\*([^*].*[^*])\*", s)
        if m and not entry["flavour"] and not entry["text"] and not entry["prerequisites"]:
            entry["flavour"] = m.group(1)
            continue
        m = re.match(r"\*\*Prerequisites\*\*\s*(.*)$", s)
        if m and not entry["prerequisites"]:
            entry["prerequisites"] = m.group(1).strip()
            continue
        entry["text"].append(s)
    return entry


found = {}
for i, l in enumerate(chapter):
    s = strip(l)
    if s in NAMES and s not in found:
        look = " ".join(strip(x) for x in chapter[i + 1:i + 8]).strip()
        if "Prerequisites" in look or look.startswith("**") or look.startswith("*"):
            found[s] = {"printedName": s, **cut(i)}

missing = [n for n in NAMES if n not in found]
if missing:
    raise SystemExit(f"not found: {missing}")
c7 = next(i for i, l in enumerate(lines) if l.startswith("# CHAPTER 7"))
c7end = next(i for i, l in enumerate(lines) if l.strip() == "## SIEGE WEAPONS")
siege_end = next(i for i in range(c7end, len(lines)) if lines[i].strip().startswith("CHAPTER 8"))
chapter7 = [l.rstrip() for l in lines[c7:c7end] if l.strip()]
siege = [l.rstrip() for l in lines[c7end:siege_end] if l.strip()]
json.dump({"source": "eos_v15_clean.md, Chapters 5 and 7", "feats": found, "chapter7": chapter7, "siege": siege}, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(found)} feats")
