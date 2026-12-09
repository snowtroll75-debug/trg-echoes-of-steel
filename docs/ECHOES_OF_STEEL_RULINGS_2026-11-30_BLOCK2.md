# Echoes of Steel — Block 2 rulings, 30 November 2026

Graham: "Yes to all." Every proposal in `ECHOES_OF_STEEL_BLOCK2_AUDIT.md` is adopted.

| ID | Adopted |
|---|---|
| B2-1 | A missing result row means nothing happens. Heroic reads as Critical and Blunder as Fumble where not printed. |
| B2-2 | Bonus Check results below zero count as 0. |
| B2-3 | Fatigue Trance, Clarifying Insight and Momentum Charge roll against your own Level DC. |
| B2-4 | "Rank n" / "Ranks n" both mean that many ranks in the skill; refused below it. |
| B2-5 | "MOVE" is the core's Movement trait. |
| B2-6 | "(Trained)" means at least 1 rank. |
| B2-7 | Similar Skills: a rules-reference entry; the Situational modifier by hand. No roll-dialog selector asked for. |
| B2-8 | Change Grip: an action that flips a held Hand & a Half weapon's grip; free the first time each round, 1 AP after; Manipulate. |
| B2-9 | Defensive and Offensive Stance are Stance actions with no prerequisites: +1 circumstance to DB, or to all Attack checks; ended the normal ways or when Stunned. |
| B2-10 | Dirty Trick: Attack trait, against Reflex DC, −4 per size category from two larger; the GM picks the condition; a Fumble offers the target a reaction Strike. |
| B2-11 | Social Leverage: against the target's Level DC with the time ladder; a +2 tick box on a Partial or better. |
| B2-12 | Tactics: against the target's Level DC, +2 per extra ally; the bonus lasts until the start of your next turn. |
| B2-13 to B2-15, B2-17 to B2-21, B2-26 | As proposed (GM-set DC, result card, the listed conditions laid). |
| B2-16 | Momentum Charge: the 1 AP is a melee Strike; not combinable with Charge. |
| B2-22 | Realistic Language Learning: a world setting, off by default; Regional is DC 14; the core seam (D12) to stop languages from Linguistics ranks is to be prepared for approval. |
| B2-23, B2-24 | Fatigue Trance and Clarifying Insight as proposed. |
| B2-25 | Rage Channeling: only while raging; the free Strike is at the current multiple attack penalty and counts towards it. |

## Core finding raised by B2-8: changing grip does not work in the core

Graham asked whether the core's change of grip, one-handed to two-handed for a Hand & a Half weapon, actually works. Checked in the code (3.721.2) and live in the Test world (3.721.3) with a Bastard Sword at Strength 4.

| Step | Result |
|---|---|
| Equip, grip prompt left unticked | One-handed. Damage 1d8 + 4. |
| **Release → "Release Hold / Change Grip Only"** | A Release card is posted. **The grip does not change**: still one-handed. |
| Interact | Posts its card; offers nothing about grip. |
| Unequip, equip again, tick "Wield two-handed" | Two-handed. Damage 1d10 + 6 (die one size larger, Strength x 1.5). |

So the grip itself works (hands, die, Strength), but it can only be set **when the weapon is equipped**. The grip prompt says as much: "You can change grip by re-equipping."

**Cause.** `promptReleaseItem` in `module/combat/action-workflow.mjs` treats "change grip" as narrative. Its comment says "grip is already chosen per-attack for Hand & a Half weapons", which was true once; since the grip moved onto the weapon (`system.twoHandedGrip`, chosen at equip), nothing but the equip toggle writes it.

**Cost at the table.** In combat, re-equipping is a Sheathe (Interact, 1 AP, provokes) and a draw (Interact, 1 AP, provokes): 2 AP and two provocations for what the core's Release says is free and does not provoke.

**Two rules now describe the same thing:**

| Source | Change of grip |
|---|---|
| Core, Release | Free, Manipulate, does not provoke, no limit |
| Core, Interact (the Strike workflow's note) | Lists "changing grip" among what an Interact covers |
| Echoes of Steel, Change Grip | Free the first time each round, 1 AP after; Manipulate |

**Proposed.**
1. A core repair (`fix/release-change-grip`): Release's "change grip" option lists the held Hand & a Half weapons and flips the chosen one's grip, checking the hands the new grip needs. Prepared on a branch for approval, as any core repair is.
2. Echoes of Steel's Change Grip does the same flip with its own cost (free once a round, then 1 AP).
3. A ruling on which governs when Echoes of Steel is installed.

## Supplied text: Warmage, Specialist Spells (30 November 2026, for Block 5)

An addition to the Warmage class (Chapter 3):

> **SPECIALIST SPELLS**
> At 1st level you may select any one PP 1 Warmage Specialist Spell. You may learn additional Warmage Specialist Spells by purchasing the Specialist Spell feat.
> Warmage Specialist Spells are detailed in Chapter 9 – Grimoire.

The Grimoire's PP 1 Warmage specialist spells are Arcane Brace, Arcane Footwork, Battle Calls and Sundering Pulse. Bastion Pulse and Rending Shockwave are PP 7. To be built with the Warmage: a 1st-level choice of one of the four, and the core Specialist Spell feat opened to the Warmage's list.

## Decisions on the change of grip (30 November 2026)

1. **Core repair:** "Yes". Prepared as core 3.721.4 on `fix/release-change-grip` (R-0057).
2. **Which rule governs:** "Echoes of Steel should replace core when installed". The core gains `registerGripChangeRule`; with Echoes of Steel active, Release no longer offers the change and names Change Grip.
3. **Provoking:** Graham asked for a view. Mine: Change Grip does not provoke, as Release does not. Built that way unless he says otherwise.

## Supplied text: Diagnose (30 November 2026, for Block 2)

"Please add this new action to echoes of steel". The text is in `supplied/diagnose-medicine-2026-11-30.md`; the audit of it is at the end of `ECHOES_OF_STEEL_BLOCK2_AUDIT.md`.

### Diagnose: answers (30 November 2026)

1. **Is the examiner told about the fumble's -2?** "Keep in on the GM card". The GM's card records it and offers a button that applies it to that character's next treatment of the patient; the player's sheet shows nothing.
2. **"Treat the target"** means the core's six Medicine actions (First Aid, Resuscitation, Treat Disease, Treat Injury, Treat Toxin, Treat Wounds) and Battle Medic's Treat Wounds: "Yes".

### Core 3.721.4 installed in the Test world (30 November 2026)

"Yes please install it there". Passed as GM (`live-testing-report-3.721.4.md` in the core).

## Decisions of 30 November 2026, 16:29, on Block 2's open points

- "fumble record should be kept somewhere only the GM client holds": a client setting on the acting GM's browser (0.3.1).
- "Dirty Trick needs at least one free hand enforcing": done (0.3.1).
- "Still untested need testing": run (test report, 0.3.1).
- "Change Grip not provoking should stay as it is."
- "Similar skills can be left for now."
- "Realistic Language Learning is an optional rule and I am happy to leave it for now": D12 is not pursued.
- Earlier the same day: Off-Target's text (text box, page 54) and "Yes you may install".

### Read by Claude, for Graham to overrule

- **Momentum Charge:** the book's Attack trait is carried by the Strike, not by the Athletics check, so the action is one attack. The Athletics check therefore takes no multiple attack penalty.
- **Language methods, Partial:** nothing happens (ruling B2-1 applied as written).

