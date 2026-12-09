#!/usr/bin/env python3
"""Cut Chapter 5's archetype feats word for word from rulebook V1.5, with the "Existing Feats" list of core
archetypes, the text boxes of the abilities they grant, and Chapter 4's Invoke Mindless Rage.

usage: extract-book-block8.py <eos_v15_clean.md> <textboxes_v15.txt> <out.json>
"""
import json, re, sys

book, boxes, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(book, encoding="utf-8").read().split("\n")

def keep(text):
    """The line as markdown: bold kept, escapes dropped, dashes as printed."""
    text = text.replace("\\", "")
    return text.replace("---", "—").replace("--", "−").replace("’", "'").strip()

def plain(text):
    text = re.sub(r"\*\*|\\", "", text)
    text = re.sub(r"^\*(.*)\*$", r"\1", text)
    return text.replace("---", "—").replace("--", "−").replace("’", "'").strip()

CAPS = re.compile(r"^[A-Z][A-Z' \-’,&()/]+[A-Z)]$")
start = next(i for i, l in enumerate(lines) if l.strip() == "## ARCHETYPE FEATS")
existing = next(i for i, l in enumerate(lines) if i > start and l.strip().startswith("### EXISTING FEATS"))
end = next(i for i, l in enumerate(lines) if i > existing and l.strip() == "## CLASS FEATS")

intro = ""
feats, order, cur = {}, [], None
for raw in lines[start + 1:existing]:
    l = raw.strip()
    if not l or l == "-":
        continue
    if CAPS.match(l) and not l.startswith("**"):
        cur = {"printedName": l, "traitsLine": "", "prerequisites": "", "flavour": "", "text": [], "progression": ""}
        feats[l] = cur
        order.append(l)
        continue
    if cur is None:
        intro = (intro + " " + plain(l)).strip()
        continue
    m = re.fullmatch(r"\*\*(.+?)\*\*(?:\s*\*\*(.+?)\*\*)?", l)
    if m and not cur["text"] and not cur["prerequisites"] and CAPS.match(m.group(1).strip()):
        cur["traitsLine"] = (cur["traitsLine"] + " " + " ".join(x.strip() for x in m.groups() if x)).strip()
    elif l.startswith("**Prerequisites**"):
        cur["prerequisites"] = plain(l[len("**Prerequisites**"):])
    elif l.startswith("**Progression Requirements**"):
        cur["progression"] = plain(l[len("**Progression Requirements**"):])
        cur["text"].append(keep(l))
    elif l.startswith("*") and not l.startswith("**") and not cur["flavour"] and not cur["text"]:
        cur["flavour"] = plain(l)
    else:
        cur["text"].append(keep(l))

access, who = {}, None
for raw in lines[existing + 1:end]:
    l = raw.strip()
    if not l or l.startswith("Beastwalkers,"):
        continue
    if CAPS.match(l):
        who = l.title()
        continue
    if who:
        names = [x.strip().rstrip(".") for x in l.split(",") if x.strip()]
        access[who] = [] if [n.lower() for n in names] == ["none"] else names

WANT = ["MOBILE STRIKE", "BOASTFUL DECLARATION", "INSPIRING TALE", "FERAL REPRISAL", "REACTIVE RAGE", "IRON VEIL", "SILENT FLOW"]
RESULTS = ("Heroic", "Critical", "Success", "Partial", "Failure", "Fumble", "Blunder")
found = {}
for chunk in open(boxes, encoding="utf-8").read().split("====="):
    rows = [r.strip() for r in chunk.strip().split("\n") if r.strip()]
    if not rows:
        continue
    name = rows[0].strip().upper()
    if name not in WANT:
        continue
    traits = ""
    body = rows[1:]
    if body and CAPS.match(body[0]):
        traits = re.sub(r"\s+", " ", body[0]).strip()
        body = body[1:]
    found[name] = {"printedName": rows[0].strip(), "traitsLine": traits, "text": [plain(r) for r in body]}
missing = [w for w in WANT if w not in found]
if missing:
    sys.exit(f"Missing text boxes: {missing}")

a = next(i for i, l in enumerate(lines) if l.strip() == "**INVOKE MINDLESS RAGE**")
b = next(i for i, l in enumerate(lines) if i > a and re.match(r"\*\*RAGE CHANNELING\*\*", l.strip()))
rage = {"printedName": "INVOKE MINDLESS RAGE", "traitsLine": "", "text": []}
for raw in lines[a + 1:b]:
    l = raw.strip()
    if not l:
        continue
    m = re.fullmatch(r"\*\*([A-Z ]+)\*\*", l)
    if m and not rage["traitsLine"] and not rage["text"]:
        rage["traitsLine"] = m.group(1).strip()
        continue
    rage["text"].append(keep(l))

json.dump({"source": "TRG_Prime_Echoes_of_Steel_V1_5.docx", "intro": intro, "order": order, "feats": feats, "existing": access,
           "boxes": found, "actions": {"INVOKE MINDLESS RAGE": rage}},
          open(out_json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(order)} archetype feats; openings {access}; {len(found)} text boxes; Invoke Mindless Rage {len(rage['text'])} lines")
