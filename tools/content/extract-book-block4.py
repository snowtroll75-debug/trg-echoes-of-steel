#!/usr/bin/env python3
"""Cut the Bravo (with its Signature Acts) and the Warlord out of the book's markdown, word for word.

usage: extract-book-block4.py <eos_clean.md> <textboxes.md> <out.json> [<out.mjs>]
"""
import json, re, sys

book, boxes, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
out_mjs = sys.argv[4] if len(sys.argv) > 4 else None
lines = open(book, encoding="utf-8").read().split("\n")

def plain(text):
    text = re.sub(r"\*\*|\\", "", text)
    text = re.sub(r"\^(st|nd|rd|th)\^", r"\1", text)
    text = re.sub(r"^-\s+", "", text)
    return text.replace("---", "—").replace("--", "−").strip()

LABELS = ["CLASS TYPE", "DESCRIPTION", "KEY ABILITY SCORES", "PROFICIENCIES", "CLASS SKILLS", "SKILL POINTS", "HIT POINTS", "CLASS ABILITIES", "BONUS FEATS", "MAGICAL TRADITION"]
CAPS = re.compile(r"^[A-Z][A-Z' ]+$")
OUTCOME = re.compile(r"^\*\*(Heroic|Critical|Success|Partial|Failure|Fumble|Blunder)\*\* (.*)$")

def cut_class(name, next_name, stop_at=None):
    start = next(i for i, l in enumerate(lines) if l.strip() == f"## {name}")
    end = next(i for i, l in enumerate(lines) if i > start and l.startswith(f"## {next_name}"))
    body = [l.strip() for l in lines[start + 1:end] if l.strip()]
    data = {"sections": {}, "abilities": {}, "abilityOrder": [], "table": []}
    section, ability, in_abilities, stopped = None, None, False, False
    for raw in body:
        s = plain(raw)
        if re.match(r"^-{5,}", raw) or re.match(r"^-+( -+)+$", raw):
            continue
        row = re.match(r"^\*\*(\d+)(\^?(st|nd|rd|th)\^?)\*\*\s+(.*)$", raw)
        if row:
            data["table"].append([int(n) for n in row.group(4).split()])
            continue
        if ("TABLE" in s and s.upper() == s) or (s.startswith("Level ") and "BAB" in s):
            continue
        if stop_at and s == stop_at:
            stopped = True
        if stopped:
            continue
        if s in LABELS:
            section, ability = s, None
            in_abilities = in_abilities or s == "CLASS ABILITIES"
            data["sections"].setdefault(section, [])
            continue
        if in_abilities and CAPS.match(s):
            # an ability's name (bold or, once in the book, not), or the trait line under one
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
    return data

def cut_acts():
    start = next(i for i, l in enumerate(lines) if l.strip() == "**SIGNATURE ACTS**")
    end = next(i for i, l in enumerate(lines) if i > start and "BRAVO TABLE" in l)
    body = [l.strip() for l in lines[start + 1:end] if l.strip() and not re.match(r"^-{5,}", l.strip())]
    out = {"intro": [], "tiers": {}, "acts": {}, "order": []}
    tier, act = None, None
    for raw in body:
        s = plain(raw)
        t = re.match(r"^\*\*(BASIC|GREATER|HEROIC) SIGNATURE ACTS\*\*$", raw)
        if t:
            tier, act = t.group(1).title(), None
            out["tiers"][tier] = {"line": "", "acts": []}
            continue
        if tier is None:
            out["intro"].append(s)
            continue
        if CAPS.match(raw):  # an act's name: capitals, not bold
            act = raw.title()
            out["acts"][act] = {"tier": tier, "traitsLine": "", "flavour": "", "meta": "", "text": [], "outcomes": {}}
            out["tiers"][tier]["acts"].append(act)
            out["order"].append(act)
            continue
        if act is None:
            out["tiers"][tier]["line"] = s
            continue
        a = out["acts"][act]
        m = OUTCOME.match(raw)
        if raw.startswith("**") and CAPS.match(s) and not a["meta"] and not a["text"]:
            a["traitsLine"] = s
        elif raw.startswith("*") and raw.endswith("*") and not raw.startswith("**") and not a["flavour"]:
            a["flavour"] = raw.strip("*").strip()
        elif raw.startswith("**Action**"):
            a["meta"] = s
        elif m:
            a["outcomes"][m.group(1).lower()] = plain(m.group(2))
        else:
            a["text"].append(s)
    return out

out = {"Bravo": cut_class("BRAVO", "WARLORD", stop_at="SIGNATURE ACTS"), "Warlord": cut_class("WARLORD", "WARMAGE")}
out["acts"] = cut_acts()

# the Bravo's table sits after its acts
if not out["Bravo"]["table"]:
    s0 = next(i for i, l in enumerate(lines) if "BRAVO TABLE" in l)
    for l in lines[s0:s0 + 60]:
        row = re.match(r"^\s*\*\*(\d+)(\^?(st|nd|rd|th)\^?)\*\*\s+(.*)$", l)
        if row:
            out["Bravo"]["table"].append([int(n) for n in row.group(4).split()])

# Class wealth (Chapter 6)
w = next(k for k, l in enumerate(lines) if "**CLASS WEALTH**" in l)
wealth = {}
for l in lines[w:w + 12]:
    for name, value in re.findall(r"([A-Z][a-z]+)\s+(-?\d+)", l):
        wealth[name] = int(value)
out["wealth"] = wealth

# Distracted (a text box, which the markdown conversion drops)
tb = open(boxes, encoding="utf-8").read().split("\n")
d = next(i for i, l in enumerate(tb) if l.strip() == "DISTRACTED")
out["distracted"] = tb[d + 1].strip()

json.dump(out, open(out_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if out_mjs:
    acts = {name: {k: a[k] for k in ("tier", "traitsLine", "flavour", "meta", "text", "outcomes")} for name, a in out["acts"]["acts"].items()}
    with open(out_mjs, "w", encoding="utf-8") as f:
        f.write("/**\n * GENERATED by tools/content/extract-book-block4.py from the book's own\n * text (Echoes of Steel V1.3, Chapter 3 and the page 54 text box). Do not edit: run the extractor.\n */\nexport const BOOK_B4 = Object.freeze(")
        f.write(json.dumps({"acts": acts, "distracted": out["distracted"]}, ensure_ascii=False, indent=1))
        f.write(");\n")
print("ok")
