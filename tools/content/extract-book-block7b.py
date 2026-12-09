#!/usr/bin/env python3
"""Cut Block 7b's two extra pieces word for word from rulebook V1.5: the general feat Strongbow (Chapter 5,
"General Feats") and the Legendary Defender text box that Aegis of Legend refers to ("see below").

usage: extract-book-block7b.py <eos_v15_clean.md> <textboxes_v15.txt> <out.json>
"""
import json, re, sys

book, boxes, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(book, encoding="utf-8").read().split("\n")

def plain(text):
    text = re.sub(r"\\", "", text)
    return text.replace("---", "—").replace("--", "−").replace("’", "'").strip()

CAPS = re.compile(r"^[A-Z][A-Z' \-’,&()/]+[A-Z)]$")
start = next(i for i, l in enumerate(lines) if l.strip() == "STRONGBOW")
cur = {"printedName": "STRONGBOW", "traitsLine": "", "prerequisites": "", "flavour": "", "text": []}
for raw in lines[start + 1:]:
    l = raw.strip()
    if not l:
        continue
    if CAPS.match(l) and not l.startswith("**"):
        break
    m = re.fullmatch(r"\*(.+)\*", l)
    if m and not l.startswith("**") and not cur["flavour"] and not cur["text"]:
        cur["flavour"] = plain(m.group(1))
        continue
    m = re.match(r"\*\*Prerequisites\*\*\s*(.+)", l)
    if m:
        cur["prerequisites"] = plain(m.group(1))
        continue
    cur["text"].append(plain(l))

box = None
for chunk in open(boxes, encoding="utf-8").read().split("====="):
    rows = [r.strip() for r in chunk.strip().split("\n") if r.strip()]
    if rows and rows[0].upper().startswith("LEGENDARY DEFENDER"):
        box = {"printedName": rows[0].strip(), "traitsLine": re.sub(r"\s+", " ", rows[1]).strip(), "text": [plain(r) for r in rows[2:]]}
        break
if box is None:
    sys.exit("No Legendary Defender text box.")

json.dump({"source": "TRG_Prime_Echoes_of_Steel_V1_5.docx", "feats": {"STRONGBOW": cur}, "boxes": {"LEGENDARY DEFENDER": box}},
          open(out_json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("Strongbow:", cur["prerequisites"], "|", len(cur["text"]), "line(s); Legendary Defender:", box["traitsLine"])
