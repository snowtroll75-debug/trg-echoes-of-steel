# Echoes of Steel — Block 12 audit: Chapter 7, Mass Combat and siege weapons

9 December 2026. Module 0.17.0 on core 3.721.32. **Nothing has been built for this block.** This audit covers what the chapter prints, what the core already has, the shape I propose, what it would need of the core, the readings I would build on, and the questions for Graham.

Source: `eos_v15_clean.md`, Chapter 7 (lines 6310 to 6880), and the feats elsewhere that refer to it. Read against the core rulebook (`rulebook-core-3.7.txt`) and the core's code.

Classes, as in earlier blocks: **A** the system does it; **B** the system does it after asking or on a button; **C** a note or tick box; **D** text only.

## 1. What the chapter holds

| Section | What it sets out |
|---|---|
| Using these rules | Battle turn of about 1 minute; 1 hex = 50 feet; every check is a d20 with the core's outcomes; zooming in to ordinary encounters |
| Unit composition | The unit profile (12 entries); Unit HP = soldier HP × soldiers; Active Soldiers = remaining HP ÷ soldier HP, rounded up; casualty thresholds (−1 below 75%, −2 below 50%, −4 below 25%, with Morale checks); damage rolled once and multiplied by active soldiers, DR and resistance applied before multiplying; frontage capped by the GM |
| Attack and defence | d20 + unit AB against unit DB; criticals by the core's attack value, with the weapon's critical damage but no injury table; multiple attacks at the core's penalty; ranged units cannot fire while adjacent; one save for the unit |
| Morale | Morale Bonus (Will plus a table of modifiers); eight triggers; Morale DC 10 with all seven outcomes; Shaken, Broken and Routing; Rally (Leadership only, DC 15, +2 if Broken, +4 if Routing) with six outcomes |
| Movement and terrain | MP = slowest Speed ÷ 5; stop when adjacent; terrain costs (1, 2, 3 MP, road −1, cavalry uphill +1, fortifications 3, impassable); flank +1 AB, rear +2 AB and a Morale check |
| Fortifications | Four types (+2, +4, +6, +8 to +10 DB; 50 to 500 HP per 10-foot section); damage less Hardness, multiplied by attackers; Hardness by material "(see Core Rulebook)" |
| Flow of battle | Units act in Morale order; each completes Command, Movement, Attack, Morale and Recovery before the next; nine orders (Advance, Charge, Hold Ground, Flanking Manoeuvre, Disengage, Reposition, Brace, Volley / Focus Fire, Rally) |
| Commanders | Command capacity 50 soldiers (100 with Leadership), sub-commanders or −2 Morale and four orders only; Command Aid (Offensive, Defensive, Morale, Saves) with six outcomes, advantage with Leadership |
| Magic units | Casting as a unit; six spell categories; area limits (5, 10, 20, whole unit); Concentration when disturbed |
| Recovery phase | Ongoing effects, reloading, Regroup and Reform (DC 10), after-battle casualties (half dead or missing, half recoverable) |
| Attached heroes | Five hero actions (Command, Champion's Strike, Inspire, Sabotage, Spell Support) |
| Siege weapons | Nine engines (price, level, damage, size, weight, crew, setup, range, traits); siege attacks against units and fortifications; under-crewed −2; untrained Exotic crew −4; the Ballista usable outside mass combat with AR 4, Load 10, Mechanical, Powerful +8; the Golem's Fist's d20 against Hardness for 30 PP |

### The feats that belong to it

Eight feats in Chapter 5 work only in mass combat. Seven have not been built; Siege Savant was built in Block 1 as a tick box.

| Feat | Type | Prerequisites | What it does |
|---|---|---|---|
| Leadership | Class [Martial] | Diplomacy or Intimidate 5 ranks, Charisma 3+ | Rally; Aid Saves; advantage on Command Aid; +2 Morale instead of +1; commands 100 |
| Advanced Manoeuvres | Class [Martial] | Leadership | A conviction point changes the unit's order mid-turn |
| Shield Wall Doctrine | Class [Martial] | Warfare, Diplomacy 3 ranks | Hold Ground also gives +2 DB |
| Morale Booster | General | Leadership | +2 circumstance on Rally checks |
| Indomitable Leader | General [Conviction] | Diplomacy 10 ranks, Leadership | After the unit's Morale check, a conviction point raises the result one step |
| Guerrilla Warfare | General | Warfare Lore, Stealth 5 ranks | +2 DB against attacks from beyond 30 feet; Flanking Manoeuvre adds 1d6 precision per soldier |
| Siege Engineer | General | Siegecraft Lore | Halves setup time; a conviction point gives one siege engine an extra attack |
| Siege Savant | General (built, tick box) | Siegecraft Lore | +2 circumstance on siege checks |

### A gap found while auditing: 29 more feats never built

Block 1's plan held "the 46 general feats". Only 14 were built: the ones the backgrounds and later blocks needed. **32 general feats are in no pack.** Six are the mass combat feats above. The other 26 are ordinary feats:

Acrobatic Hero, Artistic Hero, Athletic Hero, Battlefield Intuition, Be Still, Brace Against, Climbing Hero, Coalition Master, Combat Acrobat, Cunning Observer, Cultural Adaptation, Cultural Hero, Deceptive Hero, Diplomatic Hero, Educated Ear, False Centre, Focused Hero, Graceful, Intimidating Hero, Performing Hero, Powerful, Quick Sheath, Roll With It, Rope Mastery, Stage Presence, Still As Stone, Subtle Body Language, Tactical Retreat (general).

Three class feats are also missing: the mass combat feats Leadership, Advanced Manoeuvres and Shield Wall Doctrine (above), and the Warlord's **Tactical Retreat**, which shares its name with the general feat (the rules audit's EoS-M6).

The implementation matrix listed all of these as "Not started". No report or release note said they were missing.

## 2. What the core already has

| Need | In the core |
|---|---|
| A unit, as an actor | **No unit.** The precedent is the core's **vehicles** (3.577.0): an NPC actor carrying `flags.trg-prime.vehicle`, with its own sheet behaviour and the creature numbers hidden |
| The outcome ladder | `resolveDegree(margin)` and `TRGCheck` (Heroic to Blunder) |
| Critical severity | `criticalSeverity(av, …)` in `combat/attack.mjs` (the attack value method the chapter names) |
| Checks with advantage, skills, saves | `rollCheck`; Warfare and Siegecraft Lore as specialist skills (the core's table has Warfare; Siegecraft Lore is this book's, from the Siegeborn background) |
| Conviction | `spendConviction` |
| Fortification Hardness | The core's object Hardness table by material (Chapter 6: thin wood 3, wood 5, thin stone 5, iron and steel and stone higher) |
| Ranged reach | A Range is the first increment; −4 per increment beyond; six increments at most |
| The Ballista's out-of-battle traits | Mechanical and Powerful are the core's crossbow traits; Load is an AP reload |
| Hex maps, turn order | Foundry's hex grids and combat tracker |

**Nothing in the core knows a unit, an order, a morale state or a siege engine.**

## 3. The shape I propose (Q1)

| | Shape | What the table gets |
|---|---|---|
| **A (recommended)** | **Unit actors** on the core's vehicle pattern | A unit is an NPC actor marked as a unit, with its own Echoes of Steel sheet. Tokens go on a hex scene. Units take turns in Foundry's combat tracker in Morale order. The sheet's buttons roll the unit's attack, save, Morale, Command Aid and Rally, and apply the results |
| B | A GM battle board | One window listing the units in a table, with the same rolls. No tokens and no sheets |
| C | Reference only | The rules in a journal, the siege weapons as items, the feats as text |

### What A would hold

- **Unit profile** (the chapter's 12 entries). "Fill from a stat block" copies a chosen NPC's or character's HP, level, AB, DB, saves, DR, resistances and Speed as the average member. The commander is a linked actor; sub-commanders are a count.
- **Derived on the sheet:**
  - Unit HP and Active Soldiers.
  - The casualty tier and its penalties.
  - The Morale Bonus with its sources shown.
  - MP.
  - Command capacity, with the −2 and the reduced order list when there are too few sub-commanders.
- **The battle turn.** The units are combatants, in Morale order. On each unit's turn the sheet shows its phase: Command, Movement, Attack, Morale, Recovery.
- **Command phase.**
  - Pick one of the nine orders. Each lays its modifiers until the unit's next Command Phase, or for the turn where the order says so.
  - Command Aid: the commander rolls the chosen skill against DC 15, with advantage if they have Leadership.
  - Rally: Leadership only, DC 15, +2 if Broken, +4 if Routing.
- **Attack.**
  - Pick the target unit. Roll d20 + AB, with order, casualty, morale, flank or rear and fortification modifiers, against its DB.
  - Read the outcome. Roll one soldier's damage, apply the target soldier's DR and resistance, and multiply by the active attackers.
  - Apply it to the target's Unit HP. That starts any Morale checks the new casualty tier calls for.
- **Saves and spells against a unit.** One save for the unit. Damage is multiplied, with an affected-soldier limit the GM picks.
- **Morale.** The check asks which trigger set it off, and moves the unit through Shaken, Broken and Routing as printed.
- **Recovery.**
  - Clears the turn's modifiers.
  - Offers Regroup and Reform when the unit is not adjacent to an enemy and did not attack.
  - Reloads siege engines.
- **Fortifications** are actors too, on the same pattern. Each has a type, a material (for Hardness), HP per section, and the DB it gives the unit inside it.
- **Siege weapons:**
  - The nine engines go in a compendium as items.
  - A crew unit carries one and fires it. Its AB is the crew leader's: ranged attack bonus, Warfare or Siegecraft Lore, the GM picking.
  - Crew, setup, Exotic training and reloading are tracked.
  - The Ballista is also a core ranged weapon for ordinary encounters.
- **Magic units.** A unit linked to a caster casts one of that caster's spells as the unit. It is rolled once, and its damage or healing is multiplied by the participating casters.
- **Attached heroes.** Champion's Strike (+1 to +3 AB or damage for the turn) and Inspire are buttons for the commander. Sabotage and Spell Support are the GM's, through ordinary play.
- **The eight feats.** Each one is read off the commander, where the chapter's buttons use it.

### Proposed split (Q2)

| Block | Contents |
|---|---|
| **12a** | Units: profile, casualties, attack and damage, saves, Morale, the battle turn and its phases, orders, commanders (Aid, Rally, capacity), Recovery; Leadership, Advanced Manoeuvres, Shield Wall Doctrine, Morale Booster, Indomitable Leader, Guerrilla Warfare |
| **12b** | Fortifications, the nine siege weapons, magic units, attached heroes; Siege Engineer, and Siege Savant made to work on siege rolls |
| **13** (new) | The 26 ordinary general feats and the Warlord's Tactical Retreat, with their own audit. They are not mass combat, and they deserve a proper reading rather than being tacked on |

## 4. What this would need of the core

**Nothing, as far as I can see.** A module can give NPC actors its own sheet, carry the unit block in its own flags, and roll through `rollCheck`, `TRGCheck`, `resolveDegree` and `criticalSeverity`.

Two things will be checked when building and brought to you if they need anything:

1. Whether the core's start-of-turn work in the combat tracker (AP, conditions) does anything unwanted to a unit actor.
2. Whether the core's NPC preparation fights the unit's own numbers.

## 5. Readings I would build on unless you say otherwise

- **R1 Casualty penalties replace each other** (−1, then −2, then −4); they are not summed.
- **R2 Outcomes a table does not name** follow the standing core rule (Heroic→Critical, Critical→Success, Partial→Failure, Fumble→Failure, Blunder→Fumble):
  - a Rally on a Partial is "No improvement";
  - Regroup and Reform does nothing on anything below Success.
- **R3 Battlefield range.** A weapon's Range ÷ 50 feet is one increment in hexes (at least 1). A unit may fire out to six increments, at −4 per increment beyond the first, as the core does. A longbow (Range 100) reaches 2 hexes without penalty and 12 at most.
- **R4 Criticals at mass scale.**
  - Severity comes from the core's attack value against the unit's DB.
  - The weapon's own critical damage rules (Deadly dice and the like) apply to the one soldier's damage before it is multiplied.
  - No injury is rolled, except against a named commander, when the GM asks.
- **R5 The Morale Bonus** is the average member's Will plus the table's modifiers. A commander with Leadership gives +2 in place of +1.
- **R6 AB, DB, saves, DR and resistances** come from the stat block the unit was filled from, and can be changed by hand. Battlefield modifiers go on top.
- **R7 How long an order lasts.**
  - Most orders last until the unit's next Command Phase, which is the start of its next turn.
  - Volley / Focus Fire and Flanking Manoeuvre last for this turn.
  - A Morale Heroic's +1 AB and +1 Morale last to the end of the unit's next turn, as printed.
- **R8 Hold Ground's +2 Morale** applies to checks set off by a terrifying charge, an adjacent ally routing or being destroyed, a flank or rear attack, a devastating spell or siege strike, and forced movement. It does not apply to checks from losses or from the commander falling.
- **R9 Movement, terrain and facing stay on the map and with the GM.**
  - The sheet shows MP; the attack dialog offers flank (+1) or rear (+2, with its Morale check).
  - No hex pathfinding.
  - "Stop when adjacent" and "no ranged attacks while adjacent" are checked from the tokens.
- **R10 Rally and Aid Saves are refused** without Leadership, as printed. Inspire (an attached hero's action) is open to anyone.
- **R11 Siege attacks.**
  - The crew leader's bonus is picked on the roll: ranged attack bonus, Warfare, or Siegecraft Lore.
  - Under-crewed −2; an untrained Exotic crew −4 and no Volley / Focus Fire.
  - Against a fortification: DB 10 + its bonus, and Hardness subtracted once.
- **R12 A unit against a fortification** subtracts Hardness from the one soldier's damage, then multiplies, as printed. Hardness is the core's, by material.
- **R13 Magic units' PP.** The sheet does not track each member's PP. It shows the spell's cost × participants as a note for the GM to account for.
- **R14 After-battle casualties.** An "End battle" button reports half the lost soldiers as dead or missing and half as recoverable, as the default says.
- **R15 Feat prerequisites.** "Warfare" and "Warfare Lore" are the Warfare specialist skill; "Siegecraft Lore" is the specialist skill of that name.
- **R16 Guerrilla Warfare's "beyond 30 feet"** is any attack from a unit that is not adjacent. Its 1d6 precision per soldier is added to the one soldier's damage before multiplying.
- **R17 The Ballista out of battle** is a core ranged weapon: 3d10 piercing, Range 100, AR 4, Load 10, Mechanical, Powerful +8, Large, 800 lbs.
- **R18 Small fixes to the printed text,** kept as printed with a note:
  - "the table above" (the siege table is below);
  - the Quick Reference opens by repeating the "Other Considerations" paragraph word for word.

## 6. Questions

1. **Q1 The shape.** A (unit actors on the core's vehicle pattern, recommended), B (a GM battle board) or C (reference only)?
2. **Q2 The split.**
   - 12a: units, orders, morale, commanders and six feats.
   - 12b: fortifications, siege weapons, magic units, attached heroes and the two siege feats.
   - The 26 missing ordinary general feats and the Warlord's Tactical Retreat as a new Block 13, with their own audit.

   Agreed?
3. **Q3 Losses and Morale, counted once or twice?** The casualty table gives −2 Morale below 50% and −4 below 25%. The Morale table then lists "Unit is below 50% active soldiers: Additional −2" and "below 25%: Additional −4". Is a unit below 50% at −2 Morale, or −4?
4. **Q4 The Golem's Fist** "rolls a d20 with a DC equal to the fortification's Hardness". Is that a flat d20 as printed, or d20 + the operator's Siegecraft Lore or Warfare?
5. **Q5 The Siege Tower** has no damage and no rule beyond its description. Should it work like this?
   - It acts as a mobile Strong field fortification (+4 DB) for the unit inside.
   - It lets that unit cross onto a wall without the 3 MP fortification cost once it is adjacent.
6. **Q6 The eighteen readings** R1 to R18: confirm, or name the ones to change.
