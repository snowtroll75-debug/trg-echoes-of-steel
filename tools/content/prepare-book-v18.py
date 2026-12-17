#!/usr/bin/env python3
"""Echoes of Steel V1.8 -> the markdown and text boxes every extractor reads.

usage: python3 -I prepare-book-v18.py <TRG_Prime_Echoes_of_Steel_V1_8.docx> <out_dir>

Writes <out_dir>/eos_clean.md, textboxes_v18.txt (boxes separated by "=====",
one paragraph per line) and textboxes_v18.md (blank line between boxes).

The method is the one the earlier versions were cut with — pandoc to markdown,
unwrapped, images removed — plus three steps V1.8's own formatting needs:
  - pandoc 3 escapes quotes ("\\'", '\\"'); they are unescaped;
  - three racial-feat trait lines are not bold in V1.8 (Engineer's Instinct and
    Master's Measure: DWARF; Guardian's Arrow: ELF ATTACK) and are bolded, as
    every other trait line is;
  - pandoc drops text boxes; they are read from the docx's own w:txbxContent,
    once each (a box is stored twice, as the drawing and its VML fallback).
Nothing is retyped.
"""
import os, re, subprocess, sys, zipfile
from xml.etree import ElementTree as ET

docx, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
md = subprocess.run(["pandoc", "-f", "docx", "-t", "markdown", "--wrap=none", docx], check=True, capture_output=True, text=True).stdout
md = re.sub(r"!\[[^\]]*\]\([^)]*\)(\{[^}]*\})?", "", md)
md = md.replace("\\'", "'").replace('\\"', '"')
for heading in ["ENGINEER'S INSTINCT", "MASTER'S MEASURE", "GUARDIAN'S ARROW"]:
    m = re.search(r"\n" + re.escape(heading) + r"\n\n([A-Z][A-Z ]+)\n", md)
    if not m:
        sys.exit(f"trait line not found under {heading}")
    md = md[:m.start(1)] + "**" + m.group(1) + "**" + md[m.end(1):]
open(os.path.join(out, "eos_clean.md"), "w", encoding="utf-8").write(md)

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
root = ET.fromstring(zipfile.ZipFile(docx).read("word/document.xml"))
boxes, seen = [], set()
for tx in root.iter(W + "txbxContent"):
    paras = ["".join(t.text or "" for t in p.iter(W + "t")).strip() for p in tx.iter(W + "p")]
    paras = [p for p in paras if p]
    key = "\n".join(paras)
    if paras and key not in seen:
        seen.add(key)
        boxes.append(paras)
open(os.path.join(out, "textboxes_v18.txt"), "w", encoding="utf-8").write("\n=====\n".join("\n".join(b) for b in boxes) + "\n")
open(os.path.join(out, "textboxes_v18.md"), "w", encoding="utf-8").write("\n\n".join("\n".join(b) for b in boxes) + "\n")
print(f"{len(md.splitlines())} lines, {len(boxes)} text boxes")
