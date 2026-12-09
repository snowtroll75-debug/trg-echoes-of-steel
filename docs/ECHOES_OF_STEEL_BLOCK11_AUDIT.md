# Echoes of Steel — Block 11 audit: Chapter 8, Magic Items

8 December 2026. Module 0.15.3 on core 3.721.29. **Nothing has been built for this block.** This audit lists what the book prints, what the core already does, what would be built, what it would need of the core, the readings I would build on, and the questions that need Graham's ruling first.

Source: `eos_v15_clean.md`, Chapter 8 (lines 6901 to 7872). Read against the core rulebook's Chapter 11 and the core's rune, specific-item and wondrous-item code.

> **Answered 8 December 2026:** see `ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md`. Corrections to this audit since it was written: of the six core needs in section 8, only O2 and O4 are needed; the core already does O1, O3, O5 and O6.

Classes, as in earlier blocks: **A** the system does it; **B** the system does it after asking or on a button; **C** a note or tick box; **D** text only.

## 1. What the chapter holds

| Section | Entries | Items in the pack (tiers counted) |
|---|---|---|
| Armour and shield runes | 13 | 23 |
| Specific armour and shields | 6 | 6 |
| Weapon runes | 6 | 11 |
| Specific weapons | 6 | 6 |
| Wondrous items | 13 | 31 |
| **Total** | **44** | **77** |

## 2. Proposed split

| Block | Contents | Why |
|---|---|---|
| **11a** | The 19 runes and the 13 wondrous items | The runes must exist before an item can carry them. The wondrous items mostly reuse what the core has |
| **11b** | The 12 specific armours, shields and weapons | Each is a base item with a quality, a material and runes, four of them 11a's own. Most of the printed oddities are here (section 7) |

## 3. What the core already has

- **A rune register** (`registerRunes`): a module's rune joins the catalogue, is inscribable from the Customise panel, is priced, and counts towards an item's level. It carries `declares`: flat bonuses, tick-box bonuses, a sense, secondary damage on a Strike, a save after a Strike (on a critical if asked), an Activate button with a timed effect and auras, resistances, extra base dice, a Spell Adder, and more. Pillars of Faith and Inner Tempest already ship runes this way.
- **The core's own energy runes** (Acidic, Flaming, Frost, Shock, Thundering): Command, 1 AP, then secondary damage on each hit, and at II and III a secondary critical on that energy's table at −40 and −20. Toxic prints the same shape for poison. The core has a poison critical table.
- **Specific items** are a base item with `quality`, `material`, superior traits and a rune line; the core derives damage, ACP, Max Dex, HP, weight and Fumble DC from them. It ships seven of its own exactly as printed, with a record of what was printed.
- **Wondrous items** carry their abilities as data: an ability-score bonus with the 24-hour removal penalty (the core's Agile Sash is the Diadem, Torc and Gauntlets in another colour), skill bonuses, resistances, an innate spell with a frequency, a container, a Spell Adder, a Use button a module supplies.
- **Hooks and offers** a module can use: initiative rolled, a critical injury dealt, a Strike resolved, damage applied; a reaction before damage meets a creature's defences (resist, immune); check reactions before and after a save; a second Strike with a frozen multiple attack penalty (as Fan the Hammer and Ricochet use).
- **Spells the chapter names**, all in the core: See Invisible (with its +4 PP warp), Mirror Image, Blur, Invisibility, Cancel Magic, Spell Turning, Sunburst, Line of Lightning, Speak with Plants, Air Walk, Gust, Misty Step, Breeze Strike, Light, Phantom Steed (with +4, +6 and +8 PP warps). **Not in the core: "Elemental Form"** (Q3).
- **Already ruled:** a shield's "CR" is its DR (Graham, 4 December 2026, on Bulwark Stance). Blocking and the Cyclone Shield's "CR 3" are read that way without asking again.

## 4. Block 11a: armour and shield runes (13)

| Rune | Printed | Build | Class |
|---|---|---|---|
| **Absorption I–IV** | Shield. Reaction, when the wielder takes damage from a spell, 1/minute: DR 5 / 10 / 15 / 20 against that spell | Offered to the wielder when a spell's damage arrives; the DR comes off that spell's damage | B |
| **Aethiric Vision** | Armour. Constant See Invisible, warped +4 PP | Invisible creatures are seen clearly while the armour is worn and invested | A |
| **Blocking I–IV** | Shield. "CR" +1 to +4 | The shield's DR +1 to +4 (the ruling above) | A |
| **Celerity** | Armour. Free, when the wearer rolls initiative: Quickened for 1 minute | Applied as initiative is rolled (Q6: how often) | A |
| **Iron Ward I–III** | Metal armour or shield. Physical resistance against the first, the first two, or all physical attacks that inflict damage each round | Bludgeoning, piercing and slashing damage halved for that many attacks a round, counted on the wearer | A |
| **Mirage** | Armour. Reaction, when struck in melee: Mirror Image with one image for 1 minute; 1 minute before it can trigger again | Offered when a melee attack hits; one image | B |
| **Mistveil** | Armour. Constant Blur | Concealed while worn and invested, and it cannot be used to hide (the spell's own words) | A |
| **Rebounding Force** | Armour or shield. Free, when struck in melee, 1/minute: 50% of the physical damage reflected as force | Applied on the first melee hit each minute (Q7: what the wearer takes) | A |
| **Ricochet** | Shield. Thrown, range 20 feet; returns to hand at the end of the turn | A thrown Strike with the shield's bash damage, and the return (section 8, need O4) | B |
| **Shadowmeld** | Armour. +2 status to Stealth; Command, 1 AP, 3/day: Invisibility for 1 minute | The bonus while worn; an Activate button for the spell | A / B |
| **Stoneguard I–III** | Armour (any; medium or heavy; heavy). Base DR +1 / +2 / +3 | The armour's own DR raised; II and III refused on armour too light for them | A |
| **Striding** | Armour "(leg only)". Base speed +10 | Speed +10 while worn (reading R9 on "leg only") | A |
| **Warding Light** | Shield. Free, when targeted by a spell, 3/day: Cancel Magic keyed to that spell's tradition | Offered before the save: advantage against that tradition, as Cancel Magic gives | B |

## 5. Block 11a: weapon runes (6)

| Rune | Printed | Build | Class |
|---|---|---|---|
| **Binding** | Bludgeoning weapon. Free, on a critical injury: Fortitude save. Critical: unaffected and immune for a minute. Success: unaffected. Partial: speed halved to the end of its next turn. Failure: speed 0 to the end of its next turn. Fumble: speed 0 for a minute | The save is rolled by the target's owner. Heroic reads as Critical and Blunder as Fumble (the standing rule). Speed is changed by an effect, not by Immobilised, which would also fail Reflex saves | A |
| **Echoing Strikes** | Melee weapon. +1 base damage, +1 more for each successive hit to +5; resets on a miss | A counter on the weapon; the damage card names it | A |
| **Feral Fury** | Slashing melee weapon. Free, on striking a bleeding target, 1/round: another Strike at the same MAP against the same target | Offered after the hit; the second Strike does not raise the penalty first | B |
| **Guardian** | Melee weapon. Command, 1 AP: the weapon's potency bonus becomes a circumstance bonus to DB for all allies within its reach, and is not added to its attacks | An Activate button; switched off for free, as the core's runes are (R6) | B |
| **Spellshot I–IV** | Ranged weapon. Free, on an attack: spend 2 / 4 / 8 / 16 PP for +1 / +2 / +3 / +4 base dice | Asked before the roll when the wielder has the PP | B |
| **Toxic I–III** | Any weapon. Command, 1 AP: secondary poison damage 1d6 / 2d6 / 3d6; at II and III a secondary critical "with a severity of −2 / −1" | As the core's Acidic and Flaming, on the poison table (Q5: what −2 and −1 mean) | B |

## 6. Block 11a: wondrous items (13)

| Item | Printed | Build | Class |
|---|---|---|---|
| **Battle Tabard** | Commanding Presence: one more use a day at no conviction cost; radius 30 → 50 feet | The first Commanding Presence each day costs no conviction; its range reads 50 feet | A |
| **Conviction Cloak I–IV** | Conviction maximum +1 to +4 | Added to the maximum while invested | A |
| **Defender's Charm** | Physical Resistance against one physical damage type, chosen when the item is made | Asked once (bludgeoning, piercing or slashing) when the item is first invested, then fixed | B then A |
| **Diadem of Presence I–IV** | Status bonus to Charisma +1 to +4; the 24-hour removal penalty | The core's own mechanism, as its Agile Sash | A |
| **Feathered Cap** | +2 item bonus to Acrobatics and Perform | Applied while invested (Q8 on its text) | A |
| **Goblet of Health** | Engage, 1 AP, at will: a level 9 Anti-Plague or Antitoxin; gone if not drunk within a minute | A Use button that asks which and puts the item on the sheet; the minute is by hand | B / D |
| **Ironheart Torc I–IV** | Status bonus to Constitution +1 to +4; removal penalty | As the Diadem | A |
| **Never Ending Sawbones Satchel** | +3 circumstance to Medicine; 10 uses a day of supplies; holds 30 potions; constant weight; a random level 1 or 2 potion if empty for a day | The Medicine bonus as a tick box (it is the supplies that give it); a container of constant weight; the 10 uses counted; the random potion is the GM's | C / A / D |
| **Panache Pendant** | Free, 1/day: refocus your Signature Act | A Use button that restores the Signature Act's use | B |
| **Rage Amulet I–IV** | When raging, the bonus to Strength- and Constitution-based checks is +1 to +4 higher (item bonus) | Added while a rage runs | A |
| **Revealing Lamp** | Engage, 1 AP: for an hour (a pint of oil), invisible and ethereal creatures within 20 feet are revealed | A Use button and a one-hour effect with a 20-foot light; revealing creatures on the map is the GM's | B / D |
| **Steed Ring I–IV** | Engage, 1 AP, 1/day: Phantom Steed, with no warp / the +4 PP / the +6 PP / the +8 PP warp | Cast as an innate spell with that one warp | B |
| **Titan Gauntlets I–IV** | Status bonus to Strength +1 to +4; removal penalty | As the Diadem | A |

## 7. Block 11b: specific items (12), and what their stat lines do not add up to

Each would be built as its base item with the quality, material, traits and runes printed, and shipped with the printed figures, as the core ships its own. Where the core's own arithmetic gives another figure, the printed one is kept and the difference recorded, except where a question is asked.

| Item | Base, as I read it | What it does | Does not add up |
|---|---|---|---|
| **Cyclone Shield** | A round metal shield, Balanced | Air Walk 3/day, "Elemental Form (air)" 1/day, Gust at will, Misty Step 3/day | DB +4, HP 35 and "CR" (DR) 3 match no core shield of 15 lbs; no quality or potency is printed. "Elemental Form" is not a spell (Q3) |
| **Grounded Greaves** | Metal greaves, Expert, Lightweight, Potency I, Striding | 3/day, Command: for 10 minutes attempts to knock you Prone are at disadvantage while you stand on a solid surface | **HP 274**: metal greaves have 15, and the other four armours here have 21 to 175. No DR or Max Dex is printed (Q4) |
| **Luminous Aegis** | Plate (breastplate), Master, Lightweight, Potency II | Constant Light; Spell Turning as a reaction 1/minute; Sunburst 1/day | HP 92 against a derived 82. Kept as printed |
| **Silent Shadow** | Full chainmail, Mithril, Master, Lightweight, Potency II, Shadow III | **"Activate Cast a Spell (2 AP); Frequency 3/day." and then nothing** | The spell is missing (Q2) |
| **Storm Scale** | Scale, Dragonhide, Expert, Lightweight, Potency I | Electricity resistance; Line of Lightning 3/day | "Full Dragonhide": read as dragonhide scale covering arms and legs |
| **Verdant Vestments** | Robes (the core's Padded, DR 0), Expert, Potency I, Shadow III, Stoneguard I | Speak with Plants 1/day | DR 1 is the Stoneguard. Adds up |
| **Dark Reaver** | Reaver (this book's), Mithril, Master, Keen, Potency III, Ghost Touch, Life Stealing, Toxic I | | The Reaver's own Mighty +2 is not in the trait line (Wolf's Claw keeps the Sabre's). Read as an omission: kept |
| **Earthgrasp** | Warhammer, Expert, Mighty +1, Potency II, Binding | | AR 2 where a warhammer has AR 1. Kept as printed |
| **Echo Edge** | Broadsword, Mithril, Master, Keen, Deadly, Potency IV, "Echoing", Spell Adder +1 | | "Echoing" read as Echoing Strikes |
| **The Protector** | Glaive, Eaog, Keen, Balanced, Potency IV, Guardian | | No quality printed; "+2" damage is a Master weapon's. "(+1 die)" is Eaog's. Clumsy is not in the trait line: read as dropped on purpose |
| **Whisperwind** | Longbow, Densewood, Expert, Balanced, Keen, Potency II, Spellshot II | Breeze Strike, Command 1 AP, 3/day | **AB +10** with Potency II. Volley is not in the trait line (Q1) |
| **Wolf's Claw** | Sabre (this book's), Cold Iron, Master, Serrated, Potency III, Feral Fury | | **AB +15** with Potency III (Q1) |

The other four weapons print an AB equal to their potency (+3, +2, +4, +4), as the core's own specific weapons do.

Printed prices and levels are kept. The core's price arithmetic does not reproduce them, as it does not quite reproduce the core's own (Flametooth derives to 2,915 gp against a printed 3,000; Quick Plate to 5,700 against 7,000), and these items carry spells whose cost the book does not show.

## 8. What this would need of the core

I have read enough of the core to name the needs, not yet enough to promise each shape. I would confirm each against the code before building it and come back if any is larger than it looks.

| | Need | For |
|---|---|---|
| **O1** | A damage reaction may answer a flat reduction for that instance, beside resist and immune | Absorption |
| **O2** | A rune may raise its own item's DR: a shield's (Blocking) and an armour's (Stoneguard) | Blocking, Stoneguard |
| **O3** | A registered rune may be an activated secondary-damage rune with a secondary critical, as the core's five energy runes are by table | Toxic |
| **O4** | A shield may be thrown as a ranged Strike with its bash damage, and return | Ricochet |
| **O5** | Mirror Image cast with a stated number of images | Mirage |
| **O6** | A wondrous ability of kind "resistance" may be to a physical type | Defender's Charm, if the core's kind does not already take it |

Everything else in 11a looks buildable with what the core has: its rune declarations, hooks, check and damage reactions, the innate-cast helper, and the module's own Commanding Presence, rage and Signature Act code.

## 9. Readings I would build on unless you say otherwise

- **R1** A rune's or item's save with no DC printed uses the wielder's Attack DC, the core's Injury DC, since Binding's trigger is a critical injury.
- **R2** "Physical resistance" (Iron Ward, Defender's Charm) is the core's Resistance: half damage, after DR. Iron Ward covers bludgeoning, piercing and slashing; the Charm covers the one chosen.
- **R3** Iron Ward counts attacks that got damage through, not attacks made; the count resets at the start of the wearer's turn.
- **R4** Absorption's DR applies to the one spell that triggered it, every damage type it deals.
- **R5** Echoing Strikes' "base damage" is a flat +1 to +5 on the weapon's damage, not extra dice, and any miss with that weapon resets it. It also resets when the encounter ends.
- **R6** Guardian and Toxic stay on until switched off, which is free, as the core's activated runes do. Guardian's "allies within the weapon's reach" does not include the wielder.
- **R7** Spellshot's PP are the wielder's own. A wielder with no PP is not asked.
- **R8** Warding Light gives what Cancel Magic gives: advantage on saves against that tradition, for the spell's own duration, starting with the spell that triggered it. "Usage 3/day" is its Frequency.
- **R9** Striding's "armour (leg only)" means armour that covers the legs: greaves, or a suit whose traits include the legs.
- **R10** An item's innate spell is cast as the core's Spell Effect rune casts one. Where a warp is named (Aethiric Vision, the Steed Ring) only that warp is applied.
- **R11** Battle Tabard: one Commanding Presence a day costs no conviction, the first used; it is not an extra use on top of a limit, since Commanding Presence has none but its cost.
- **R12** Rage Amulet adds to any rage the wearer enters, the Berserker's or the core's.
- **R13** Wondrous slots, where the book says only "worn": head (Diadem, Feathered Cap), neck (Torc, Panache Pendant, Rage Amulet, Defender's Charm), hands (Gauntlets), ring (Steed Ring), shoulders (Conviction Cloak), chest (Battle Tabard), belt (Satchel).
- **R14** Goblet of Health makes the core's Anti-Plague or Antitoxin at item level 9.
- **R15** Small fixes to the printed text, shown in each item's description as printed with a note: Absorption "base upon" (based upon); Warding Light "Usage 3/day" (Frequency); Shadowmeld's two Activate lines read in order.

## 10. Questions

1. **Q1 Whisperwind's AB +10 and Wolf's Claw's AB +15.** The other four weapons, and the core's, print AB equal to the potency. Should these be **+2 and +3**? And should Whisperwind keep the longbow's Volley?
2. **Q2 Silent Shadow** prints "Activate Cast a Spell (2 AP); Frequency 3/day" and no effect. Which spell does it cast?
3. **Q3 Cyclone Shield's "Elemental Form (air/special)"** is not a core spell. Is it **Shape of the Elemental**, air form only? And is its stat line right as printed (DB +4, HP 35, DR 3 at 15 lbs)?
4. **Q4 Grounded Greaves: HP 274.** A typo for 24 or 27, or meant? And should it print a DR and Max Dex, or are greaves without them, as the core's are?
5. **Q5 Toxic II and III: "a secondary critical with a severity of −2 / −1".** The core's energy runes print "at −40 / −20" (the same severity as the Strike, with that modifier on the roll). Is Toxic the same thing in other words, or two and one severity steps lower?
6. **Q6 Celerity** prints no frequency. Every time the wearer rolls initiative?
7. **Q7 Rebounding Force: "50% of this damage is reflected back".** Does the wearer take the full damage and the attacker half of it again as force, or does the wearer take only the other half?
8. **Q8 Feathered Cap's** italic line is the Rage Amulet's ("…this amulet stokes the fires of fury…"), and its text says "perfect for a Swashbuckler". Leave as printed, or do you have a line for the cap, and should Swashbuckler read Bravo?
9. **Q9 The split** (11a runes and wondrous items; 11b the twelve specific items) and the six core needs O1 to O6: approve, with the shapes to be confirmed to you before each is built?
10. **Q10 The fifteen readings** R1 to R15: confirm, or name the ones to change.
