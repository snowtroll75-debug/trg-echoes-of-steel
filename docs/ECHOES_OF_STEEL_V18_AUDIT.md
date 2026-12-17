# Echoes of Steel: the V1.8 rulebook audit

17 December 2026. Branch `v18-book`, from `test/core-pins-3721-65` (which is `main` 0ad4391, 0.21.4, plus two test-only commits).

Graham, 17 December 2026: "V1.8 is authoritative" and "Yes, the whole book". The module was built from rulebook V1.5. This audit re-reads the whole of V1.8 against it.

## How the book was read

- `tools/content/prepare-book-v18.py` (new) turns the V1.8 .docx into the text the extractors read: pandoc, images stripped, pandoc's `\"` unescaped, the three trait lines pandoc left unbolded put back in bold, and the text boxes extracted. It reproduces the files the suites use (`eos_clean.md`, `textboxes_v18.md`, `textboxes_v18.txt`) byte for byte.
- `extract-book-block5.py` gains one label, **SPECIALIST SPELLS**, a heading V1.8 adds. It is not read as an ability.
- Every stored cut was re-extracted from V1.8: `book-text-block3`, `5`, `6`, `7`, `7b`, `8`, `10a`, `10b`, `11` and `12`. The Block 3 and Block 4 text modules were regenerated and did not change.
- Chapter 2, the general feats and Block 1's general feats are the same in V1.8 as in V1.5.

Formatting-only differences (`^th^` superscripts, `--` dashes, curly apostrophes) are left as the book prints them.

## What V1.8 changes, and how it lands

Nearly every V1.8 change prints a ruling Graham had already made, which the module already did. Those items keep the same rules; only their notes change, from "the book prints X; ruled Y" to "as V1.8 prints it", with the date of Graham's ruling kept.

| Item | V1.8 now prints | Graham's ruling | Module change |
|---|---|---|---|
| Pain Resistance | Armour Check Penalty (ACP) | 30 Nov | note |
| Fortunate One, Furious Resilience | Graham's sentences | 4 Dec | note; the text replacement dropped |
| Steel Advance | the last row as Blunder | 4 Dec | note; the replacement dropped |
| Commander's Orders | Order of Celerity: Charisma ×5 | 4 Dec | note; the replacement dropped (see below) |
| Bulwark Stance | Shield DR | 4 Dec | note; the replacement dropped |
| Strongbow | Strength 3 | 4 Dec | note |
| Formation Fighter | the complete sentence | 4 Dec | book text used; the correction note dropped |
| Marshal | Charisma 3 | 5 Dec | note |
| Boastful Declaration | Action R (a reaction) | 5 Dec | note |
| Perfect Hunter | Failure 1 HP; Fumble 0 HP and dying | 6 Dec | note; the replacements dropped |
| Mobile Thrower | the Stance trait | 6 Dec | note; the added trait is no longer needed |
| Giantbone | AR 1 (was "Cleaving") | 7 Dec | none |
| Ashrake | Range 80 | 7 Dec | the table change that added it is dropped (it would now be listed twice) |
| Skyrun Hauberk, Scytharis | Graham's descriptions | 7 Dec | book text used; the supplied copies dropped |
| Marea | no Waterproof | 7 Dec | none |
| Toxic II, III | secondary critical at −40, −20 | 8 Dec | note; the rune text is now the printed text |
| Feathered Cap | Graham's text, "a Bravo" | 8 Dec | comment only |
| Grounded Greaves | HP 27 | 8 Dec | note |
| Silent Shadow | "Frequency 3/day, Invisibility" | 8 Dec | note |
| Whisperwind | AB +2 | 8 Dec | note |
| Wolf's Claw | AB +3 | 8 Dec | note |
| Cyclone Shield | Shape of the Elemental | 8 Dec | note ("CR 3" is still printed and is still read as DR) |
| Tactical Retreat | Culture or Warfare Lore | 9 Dec | note |

V1.8 also changes these, each already as built:

- **Natural Aspect**: Action "varies". The module already uses the Shifting cost (1 or 2 AP).
- **Critical Rager**: "injury rolls" for "critical rolls", as built.
- **Reactive Bash**: "usual shield bash damage". The module already uses the core's Shield Bash.
- **Stage Presence**: Fixated, as ruled on 9 December.
- **Godly Bloodline**, **Knight's Rally**, **Veil Counter**: wording fixes (a missing "a", "CONCCENTRATE", a stray comma).

**Commander's Orders.** V1.8 says the feat may be taken again "selecting a different armour". This is read as a different order, which is what is built (Graham, 4 December 2026), and the note says so.

No V1.8 change needs a new ruling. Nothing was invented.

## Packs

The rebuild has 577 documents, as before. These 29 items change, in text only:

- Abilities: Boastful Declaration, Natural Aspect, Pain Resistance.
- Armour: Skyrun Hauberk.
- Feats: Bulwark Stance, Commanders Orders, Critical Rager, Formation Fighter, Fortunate One, Furious Resilience, Godly Bloodline, Knight's Rally, Marshal, Mobile Thrower, Perfect Hunter, Reactive Bash, Stage Presence, Steel Advance, Strongbow, Tactical Retreat, Veil Counter.
- Runes: Toxic I, II, III.
- Specific items: Cyclone Shield, Grounded Greaves, Silent Shadow, Whisperwind, Wolf's Claw.

No item's rules data changes: traits, numbers, flags and effects are the same.

## Tests

Every suite runs against V1.8 (`EOS_BOOK`, `EOS_BOOK_V15`, `EOS_BOXES`, `EOS_BOXES_V15`) and TRG Prime 3.721.70. All verify suites pass and every mutation is caught.

Changed checks:

- Checks that asserted the V1.5 text (for example "the book prints +10", the Ashrake without a Range, the Skyrun Hauberk repeating the Ignarok text) now assert that V1.8 prints the ruled text and that the module says so.
- Mutations anchored on the old notes were re-anchored. Two new mutations: "the Ashrake's Range 80 is added twice", and "the book's Skyrun Hauberk text is Ignarok's again".
- `mutate-block1`: two Aelori Speed mutations had looked up the bare movement key since 0.21.1 moved Speed to `movement.land.base`, and threw. They now use the new key, and all 75 are caught.
