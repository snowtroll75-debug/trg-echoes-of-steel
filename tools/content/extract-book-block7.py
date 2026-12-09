#!/usr/bin/env python3
"""Cut Chapter 5's class feats and the class "Existing Feats" list word for word, from rulebook V1.5.

usage: extract-book-block7.py <eos_v15_clean.md> <out.json>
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

CAPS = re.compile(r"^[A-Z][A-Z' \-’,&()/]+[A-Z)]$")
start = next(i for i, l in enumerate(lines) if l.strip() == "## CLASS FEATS")
existing = next(i for i, l in enumerate(lines) if i > start and l.strip().startswith("### EXISTING FEATS"))
end = next(i for i, l in enumerate(lines) if i > existing and l.strip() == "## GENERAL FEATS")

feats, order, cur = {}, [], None
for raw in lines[start + 1:existing]:
    l = raw.strip()
    if not l or l == "-":
        continue
    if CAPS.match(l) and not l.startswith("**"):
        cur = {"printedName": l, "traitsLine": "", "prerequisites": "", "flavour": "", "text": []}
        feats[l] = cur
        order.append(l)
        continue
    if cur is None:
        continue
    m = re.fullmatch(r"\*\*(.+?)\*\*(?:\s*\*\*(.+?)\*\*)?", l)
    if m and not cur["text"] and not cur["prerequisites"] and CAPS.match(m.group(1).strip()):
        cur["traitsLine"] = (cur["traitsLine"] + " " + " ".join(x.strip() for x in m.groups() if x)).strip()
    elif l.startswith("**Prerequisites**"):
        cur["prerequisites"] = plain(l[len("**Prerequisites**"):])
    elif l.startswith("*") and not l.startswith("**") and not cur["flavour"] and not cur["text"]:
        cur["flavour"] = plain(l)
    else:
        cur["text"].append(keep(l))

access, who = {}, None
for raw in lines[existing + 1:end]:
    l = raw.strip()
    if not l or l.startswith("The classes"):
        continue
    if CAPS.match(l):
        who = l.title()
        continue
    if who:
        access[who] = [x.strip() for x in l.split(",") if x.strip()]

json.dump({"source": "TRG_Prime_Echoes_of_Steel_V1_5.docx", "order": order, "feats": feats, "existing": access},
          open(out_json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(order)} class feats, {sum(len(v) for v in access.values())} openings")
