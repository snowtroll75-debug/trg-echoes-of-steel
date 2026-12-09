#!/usr/bin/env python3
"""Cut Chapter 5's racial feats, the Existing Feats list, and Searing Light and Shield Other (Chapter 9) word for word, from rulebook V1.5.

usage: extract-book-block6.py <eos_v15_clean.md> <out.json>
"""
import json, re, sys

book, out_json = sys.argv[1], sys.argv[2]
lines = open(book, encoding="utf-8").read().split("\n")

def keep(text):
    """The line as markdown: bold kept (Action, Trigger, Success …), escapes and dashes as printed."""
    text = text.replace("\\", "")
    return text.replace("---", "—").replace("--", "−").replace("’", "'").strip()

def plain(text):
    text = re.sub(r"\*\*|\\", "", text)
    text = re.sub(r"^\*(.*)\*$", r"\1", text)
    return text.replace("---", "—").replace("--", "−").replace("’", "'").strip()

CAPS = re.compile(r"^[A-Z][A-Z' \-’,]+[A-Z]$")
start = next(i for i, l in enumerate(lines) if l.strip() == "## RACIAL FEATS")
existing = next(i for i, l in enumerate(lines) if i > start and l.strip() == "**EXISTING FEATS**")
end = next(i for i, l in enumerate(lines) if i > existing and l.strip() == "## ARCHETYPE FEATS")

feats, order, cur = {}, [], None
for raw in lines[start + 1:existing]:
    l = raw.strip()
    if not l:
        continue
    if CAPS.match(l) and not l.startswith("**"):
        if cur and not cur["traitsLine"] and not cur["prerequisites"] and not cur["flavour"] and not cur["text"]:
            cur["traitsLine"] = l
            continue
        cur = {"printedName": l, "traitsLine": "", "prerequisites": "", "flavour": "", "text": []}
        feats[l] = cur
        order.append(l)
        continue
    if cur is None:
        continue
    m = re.fullmatch(r"\*\*(.+?)\*\*", l)
    if m and not cur["traitsLine"] and not cur["text"] and not cur["prerequisites"] and CAPS.match(m.group(1)):
        cur["traitsLine"] = m.group(1)
    elif l.startswith("**Prerequisites**"):
        cur["prerequisites"] = plain(l[len("**Prerequisites**"):])
    elif l.startswith("*") and not l.startswith("**") and not cur["flavour"] and not cur["text"]:
        cur["flavour"] = plain(l)
    else:
        cur["text"].append(keep(l))

access = {}
race = None
for raw in lines[existing + 1:end]:
    l = raw.strip()
    if not l or l.startswith("Astoriath and Mithgarim"):
        continue
    if CAPS.match(l):
        race = l.title()
        continue
    if race:
        access[race] = [plain(x) for x in re.split(r",\s*", l.rstrip(".")) if x.strip()]

intro = plain(lines[start + 2]) if lines[start + 2].strip() else plain(lines[start + 1])

# Chapter 9 (V1.5): Searing Light and Shield Other
g = next(i for i, l in enumerate(lines) if l.strip() == "CHAPTER 9 -- GRIMOIRE")
spells = {}
for name in ["SEARING LIGHT", "SHIELD OTHER"]:
    s = next(i for i, l in enumerate(lines) if i > g and l.strip().startswith(f"**{name} PP"))
    e = next(i for i, l in enumerate(lines) if i > s and re.match(r"^\*\*[A-Z' ]+ PP \d+\*\*$", l.strip()))
    body = [keep(l) for l in lines[s:e] if l.strip()]
    spells[name.title()] = body

json.dump({"source": "TRG Prime: Echoes of Steel V1.5", "intro": intro, "order": order, "feats": feats, "existing": access, "spells": spells}, open(out_json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(order), "feats;", {k: len(v) for k, v in access.items()}, list(spells))
