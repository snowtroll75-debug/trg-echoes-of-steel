#!/usr/bin/env python3
"""
Echoes of Steel — Block 10a: Chapter 6's gear, cut from the book.

Reads the book's markdown (argument 1) and writes book-text-block10a.json
(argument 2): the special materials, the armour, shield, weapon and goods
tables as printed (every cell a string, nothing interpreted), the
descriptions under them, and the weapon traits the chapter defines.

Nothing here corrects the book. Graham's rulings of 7 December 2026 (the
Skyrun Hauberk and Scytharis descriptions, Waterproof removed, "Reload" read
as Load) are applied in tools/content/block10a.mjs, where they can be seen.

    python3 -I tools/content/extract-book-block10a.py <book.md> tools/content/book-text-block10a.json
"""
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding="utf-8").read().split("\n")


def find(pattern, start=0, end=None):
    rx = re.compile(pattern)
    for i in range(start, end if end is not None else len(lines)):
        if rx.search(lines[i]):
            return i
    raise SystemExit(f"not found: {pattern}")


ch6 = find(r"^\*\*SPECIAL MATERIALS\*\*$")
armour_at = find(r"^## ARMOUR & SHIELDS", ch6)
armour_desc_at = find(r"^### ARMOUR DESCRIPTIONS", armour_at)
shields_at = find(r"^## SHIELDS", armour_desc_at)
weapons_at = find(r"^## WEAPONS", shields_at)
traits_at = find(r"^\*\*TRAITS\*\*$", weapons_at)
weapon_desc_at = find(r"^\*\*WEAPON DESCRIPTIONS\*\*$", weapons_at)
equipment_at = find(r"^## EQUIPMENT", weapon_desc_at)
firearms_at = find(r"^## FIREARMS", equipment_at)

clean = lambda s: re.sub(r"\s+", " ", s.replace("\\*", "*").replace("\\-", "-")).strip()
is_heading = lambda s: bool(re.fullmatch(r"[A-Z][A-Z ,&'\-]+", s.strip())) and len(s.strip()) > 2


def table_rows(start, end):
    """Every row of the simple tables between two lines: (section, [cells])."""
    rows, section = [], ""
    for i in range(start, end):
        line = lines[i]
        if not line.startswith("  ") or line.strip().startswith("-"):
            continue
        cells = [clean(c) for c in re.split(r"\s{2,}", line.strip()) if c.strip()]
        if not cells:
            continue
        if len(cells) == 1:
            m = re.fullmatch(r"\*\*(.+)\*\*", cells[0])
            if m:
                section = m.group(1)
            continue
        if cells[0].startswith("**"):
            # The header row. The ranged table keeps its category there.
            sub = re.fullmatch(r"\*\*(Simple|Martial|Exotic) Weapons\*\*", cells[0])
            if sub and section.startswith("RANGED"):
                section = f"RANGED {sub.group(1).upper()} WEAPONS"
            elif sub:
                section = f"MELEE {sub.group(1).upper()} WEAPONS"
            continue
        rows.append({"section": section, "cells": cells})
    return rows


def descriptions(start, end):
    """NAME on its own line, then its paragraphs, until the next NAME."""
    found, name = {}, None
    for i in range(start, end):
        s = lines[i].strip()
        if not s or s.startswith("![") or s.startswith("#") or s.startswith("--") or lines[i].startswith("  "):
            continue
        if is_heading(s):
            name = s
            found[name] = []
        elif name:
            found[name].append(clean(s))
    return found


# ---- special materials ----
materials, name = {}, None
for i in range(ch6 + 1, armour_at):
    s = lines[i].strip()
    if not s or s.startswith("!["):
        continue
    m = re.fullmatch(r"\*\*([A-Z][A-Z ]+)\*\*", s)
    if m and name and not materials[name]["rarity"] and not materials[name]["paragraphs"]:
        materials[name]["rarity"] = m.group(1)
    elif m:
        name = m.group(1)
        materials[name] = {"rarity": "", "paragraphs": [], "bullets": []}
    elif name and s.startswith("- "):
        materials[name]["bullets"].append(clean(s[2:]))
    elif name:
        materials[name]["paragraphs"].append(clean(s))

# ---- weapon traits ----
traits = {}
last = None
for i in range(traits_at + 1, weapon_desc_at):
    s = lines[i].strip()
    m = re.match(r"\*\*([A-Za-z ]+):\*\*\s*(.+)", s)
    if m:
        last = m.group(1)
        traits[last] = [clean(m.group(2))]
    elif last and s and not lines[i].startswith("  ") and not s.startswith("!["):
        traits[last].append(clean(s))

book = {
    "source": "Echoes of Steel, Chapter 6 (Gear)",
    "materials": materials,
    "armour": table_rows(armour_at, armour_desc_at),
    "armourDescriptions": descriptions(armour_desc_at + 1, shields_at),
    "shields": table_rows(shields_at, weapons_at),
    "shieldDescriptions": descriptions(find(r"^\*\*SHIELD DESCRIPTIONS\*\*$", shields_at) + 1, weapons_at),
    "traits": traits,
    "weapons": table_rows(traits_at, weapon_desc_at),
    "weaponDescriptions": descriptions(weapon_desc_at + 1, equipment_at),
    "goods": table_rows(equipment_at, firearms_at),
    "goodsDescriptions": descriptions(equipment_at + 1, firearms_at),
}
json.dump(book, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print({k: len(v) for k, v in book.items() if k != "source"})
