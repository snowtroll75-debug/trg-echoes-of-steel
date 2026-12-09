# Echoes of Steel — Graham's rulings on the Block 9 audit (6 December 2026)

Answers to the six questions of `ECHOES_OF_STEEL_BLOCK9_AUDIT.md`.

| Question | Graham | Built as |
|---|---|---|
| Q1 Bulwark Line's cover: (a) a core opening, or (b) a tick box | "b" | The wall is placed and shown. While a Bulwark Line stands on the scene, whoever makes a missile or thrown weapon Strike is asked whether the attack crosses it. See "Where the build differs" 1 |
| Q2 Interposing Veil against a critical | "yes recalculate. I think the easiest way to do this is to follow the same process that is used for nimble dodge and stone shield. I the caster has the spell and is in range, the option to cast the spell is offered before the attack is completely resolved." | Offered to an ally-caster in range before the attack is rolled, as Nimble Dodge and Stone Shield are. The bonus is on the ally's DB when the attack is rolled, so a hit, a miss and a critical's severity all come out against the higher DB with nothing to read again |
| Q3 Siegehammer | "Only affects unattended objects. This should be left for the GM to apply any damage." | Cast with no creature targeted. The card gives the spell attack total, the damage rolled and the DR ignored; the GM applies it |
| Q4 Steadfast Heart's "once per minute" | "Your take" | Once a minute for the creature, whoever casts |
| Q5 Core openings G1 to G5 | "Approve all" | TRG Prime 3.721.24 (R-0077): G2, G3 and G4. G1 and G5 needed no change in the core |
| Q6 The twelve readings | "Confirm all as stated." | As listed in the audit |

## A correction to the audit

The audit's table gave Riven Ground four warps. The last two ("+2 PP range +30 ft (max 90); +4 PP 10 minutes (once)") are **Shield Other's**, which is printed after Searing Light, two spells further on: my error in reading the page. Riven Ground prints two warps, and the module ships those two: the radius, and greater difficult terrain. The audit is corrected.

## Where the build differs from what I proposed

1. **Bulwark Line's question is one Yes or No, worth −2 on the attack roll.** Lesser cover is +2 DB. "Standard cover (+4 DB) if the target already has lesser cover" is +2 more than that target already has. Either way the attack is 2 worse, so one answer covers both, and a target that already has standard cover or better is answered No. It is put to the attacker as a question before the roll and not as a box in the Strike's dialog: a box there belongs to an effect the attacker carries, and the wall is on the scene, not on the attacker. It is asked whenever a Bulwark Line stands on the scene, wherever the attacker and target are.
2. **Interposing Veil is offered before the roll and not after a hit.** That is Graham's ruling. The printed trigger is "an ally within range is hit by a ranged weapon attack": as built, the caster decides before knowing whether the attack hits, as with Nimble Dodge and Stone Shield.
3. **Interposing Veil's range warp is offered as three lines** (30 feet for +2 PP, 45 feet for +4 PP, 60 feet for +6 PP) and not one line bought up to three times. The core sets a spell's range from a warp and cannot grow it; the costs are the printed ones. The offer says which step reaches the ally.
4. **Siegehammer is refused nothing.** With no creature targeted there is nothing for the system to check: "not a creature, an item worn or carried, or a magical barrier without HP" is the caster's and the GM's.
5. **Armour Lock's refusal reads the sheet.** A target is "wearing medium or heavy armour" when it has an equipped armour item of the Medium or Heavy category. A creature whose armour is only in its description is refused.

## Readings taken while building, for Graham to confirm or correct

1. **"Greater difficult terrain"** (Riven Ground's +4 PP warp) is the core's formidable terrain: each foot of movement costs three.
2. **Armour Lock's "until the end of the target's next turn"** ends as the core's own "until the end of its next turn" effects do (Cloud Mind, Word of Distraction).
3. **Grasp of Steel's "checks and saving throws made to resist"** are a tick box on the target's saves and on its Escape checks. The DC raised is the Attack DC against Disarm and the Fortitude DC against Grapple and Shove, which is what the core rolls those manoeuvres against.
4. **Interposing Veil's bonus** is spent by the attack it was cast against. If that attack is never rolled, it ends as the caster's next turn starts.
5. **Siegehammer's spell attack** is the casting check's total, as the core's spell attacks are; the card gives it for the GM to set against the object.
6. **Bulwark Line must rise along an unoccupied line**: the cast fails, as the core's other such walls do, if a creature stands in it.

## Core openings

| # | Asked for | Result |
|---|---|---|
| G1 | A wall that gives cover | Not needed: Q1 was answered (b) |
| G2 | Greater difficult terrain by a warp | Built: a warp's `terrainMultiplier` (3.721.24) |
| G3 | A critical read again against a raised DB | Built differently, as Q2 rules: an ally's defence offer that protects without stepping in, for ranged attacks only, held to its own reach (3.721.24) |
| G4 | A condition relief once a minute | Built: `oncePerMinute` on the relief row (3.721.24) |
| G5 | A cast refused for a target's armour | Not needed: the module's cast refusal reads the caster's own targets |

## Graham's answers after the build (6 December 2026, 16:43)

| Asked | Graham | Result |
|---|---|---|
| Reading 1: "greater difficult terrain" is the core's formidable terrain (×3) | "Yes but I cannot find reference to greater difficult terrain in the rulebook" | Confirmed. The phrase is Echoes of Steel's own, in Riven Ground's +4 PP warp; the core rulebook has no such term. Its ×3 ground (page 196) is what the system calls formidable terrain. The spell keeps its printed words unless Graham rewords the book |
| Readings 2 to 6 | "Yes" to each | Confirmed |
| Does a surprised creature's skipped turn count as a turn for clearing Flourish | "Yes" | Already so in core 3.721.23: a skipped turn still starts, and every turn's start clears Flourish. No change. Not yet seen live |

Installing 3.721.24 and 0.13.0 was not answered: nothing is installed.

## Riven Ground reworded (6 December 2026, 16:50)

Graham: "Yes please install and test, I have updated the text in Riven Ground to cover formidable terrain as follows: +4 PP: the affected ground becomes formidable terrain instead (select once)."

The spell carries that line in place of the supplied "greater difficult terrain" (`TEXT_CHANGES_B9` in `tools/content/block9.mjs`; the supplied cut is left as it was). Install and live test approved.

## Graham's answers after the live test (6 December 2026, 18:06)

| Asked | Graham | Result |
|---|---|---|
| On a basic save, should a rider printed "on a failed save" land on a Partial (Concussive Wave's push; Rending Shockwave; the core's Shout and Divine Decree) | "leave them as they are" | Unchanged: a Partial takes the damage and no rider |
| Should Armour Lock's armour check be asked again after the cast's own target picker (a core opening) | "Yes please" | TRG Prime 3.721.25 (R-0078), `registerCastTargetRefusal`; Echoes of Steel 0.13.2 registers Armour Lock's check there as well |
