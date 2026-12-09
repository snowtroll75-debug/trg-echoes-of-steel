# Echoes of Steel 0.14.0 — Block 10a: Chapter 6's gear

7 December 2026. As ruled by Graham on 7 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`). **Needs TRG Prime 3.721.25, unchanged: this block asks nothing new of the core.**

**Harness only. Not installed, and not yet run in Foundry.**

## What it adds

Four new compendia, each extending the core's pack of its kind:

| Pack | Contents |
|---|---|
| Echoes of Steel: Weapons | 31 weapons (5 simple, 12 martial, 14 exotic) |
| Echoes of Steel: Armour | 15 armours (5 light, 5 medium, 5 heavy) |
| Echoes of Steel: Shields | 5 shields |
| Echoes of Steel: Goods & Tools | 12 items |

And, registered with the core: 8 special materials and 7 weapon traits.

Every figure is the book's own table cell, read by `tools/content/extract-book-block10a.py`; no number is typed by hand.

## What the system does

| Entry | What happens | Class |
|---|---|---|
| Weapons | Table stats; Armour Rending, Load, Range, Thrown, Versatile and the rest are the core's own traits | A |
| A people's name on a weapon | One proficiency step easier for that people or heritage (the core's rule; 14 weapons) | A |
| Brutal | +2 damage on a hit: Stonefang, Thurnock, Vorath, and any Blackiron weapon. Never doubled with Bruiser's | A |
| Frostforged, Stormlash | 1 secondary cold or electricity damage: the Frostcleaver, and any Stormheart Steel weapon | A |
| Staggering | After a Serious or Deadly critical that dealt HP damage: the target's Fortitude save against your Attack DC; on a failure or worse, Stunned 1 unless it is already Stunned (Hornstone weapons) | B |
| Adaptive | A basic action, "Change Damage Type (Adaptive)", 1 AP, Manipulate: pick bludgeoning, piercing or slashing (Xeraph, Dartcaster, Arcanium weapons) | B |
| Radiant | Carried as a trait; the light is not drawn | C |
| Armour | Table stats; Full covers arms and legs, Legs covers legs, as the core's hit locations read them | A |
| Armour bonuses | Item bonuses. +1 Reflex (Astrilion Veil), +1 Fortitude (Valis) and +2 Swim (Marea) arrive ticked. Against fear, poison or essence: ticked when the roll names the trait, offered when it does not. Stealth "in dim light", "in desert", "in jungle": a tick box | A / B |
| Shields | Table stats | A |
| Pavise | +2 item on saves against fire (ticked when the roll names fire). Its +2 DB against fire attacks is a note | A / C |
| Starbound Aegis | −10 initiative while equipped; +2 item on Diplomacy, Intimidate and Leadership as a tick box | A / B |
| Targe | Versatile S on a Shield Bash is a note | C |
| Goods and tools | Seven carry a tick box with the printed figure on their own check; five are text | B / D |
| Materials | Level, weight, weapon trait, and the bonuses in the table below | A / B / C |

### The materials

| Material | Applied | By hand (said on the item) |
|---|---|---|
| Arcanium (+3) | Adaptive; 25% lighter; armour +1 item on saves against spells | Armour: −1 essence damage |
| Blackiron (+2) | Brutal; armour ACP eased by 1; shield DR +1 | ACP: only for a proficient wearer |
| Bloodiron (+2) | Serrated; armour +1 item Intimidate; shield +2 item against fear | — |
| Giantbone (+2) | AR 1 (Q6) | Armour: +1 natural DR, environmental damage. Shields: double HP |
| Graveloom (+4) | Armour: +2 on saves against exhaustion (tick box) | Fatigue reduced by 1; shields not splintered; advantage against disarming |
| Hornstone (+2) | Staggering; 25% heavier | Armour: +1 item DR against bludgeoning |
| Starforged Bronze (+2) | Radiant; armour +1 item against fear and emotion; shield +1 item DB | — |
| Stormheart Steel (+4) | Stormlash; armour resists electricity; weapon's advantage after an electricity strike (tick box) | — |

## Rulings applied

Q5 Waterproof removed, coverage from Arms, Legs, Head. Q6 Cleaving is AR 1. Q7 people names (the core's rule). Q8 Starbound Aegis. Q9 item bonuses. Q15 "Reload" is Load, the Ashrake's "Piercing" is Penetrating. Q17 the Skyrun Hauberk and Scytharis descriptions as supplied, Serexis "Versatile P", Frostforged with no footnote, Forgeplate and the Hornbow as printed.

## Readings, not yet confirmed

| # | Reading |
|---|---|
| R1 | Insulated and Flame Resistant on armour are carried as printed traits and apply nothing (Q5's first half was not answered). |
| R2 | Forgeplate's "Bludgeoning DR +2" is a note: the core has no field for an armour's DR against one damage type. |
| R3 | Shield categories, which the book does not print, follow Defence Bonus as the core's do: Targe light; Pavise, Sentinnus, Stonewark heavy; Starbound Aegis tower. The bash is the core's for that category. |
| R4 | The Dartcaster fires the core's blowgun darts. The Slingblade and Thurnock fire sling bullets. |
| R5 | The Ashrake prints no Range, so it has no range increment yet. |
| R6 | Iron Fang's group is kept as printed, "Polearm/Spear", which matches neither group's feats. |
| R7 | The Ashen Glaive's "Rigid" is kept as printed. |
| R8 | The Targe's Versatile S on a Shield Bash is a note. |
| R9 | A Giantbone weapon gains the AR 1 trait; one that already prints AR keeps its own. |
| R10 | "1 base secondary damage" is rolled as 1d1, the only form the core takes a secondary packet in. |
| R11 | Staggering's save fails on a Failure, Fumble or Blunder; a Partial is not "a failure or worse". |
| R12 | Stacked goods (Boneweave Bandages, Firestones, Ironspike Pitons) are one item with a quantity; the printed price and weight are the stack's. |

## Not built, and why

- **The Starbound Aegis while slung.** Ruled to apply; an item's conditional counts only while equipped.
- **Firestone Lantern's light.** The book prints "+2 illumination levels (75-ft. cone)" and no cap, which the core's light table needs.
- **Three small core openings would turn notes into rules**, if wanted: an armour's DR against one damage type (Forgeplate, Hornstone); a shield-only HP multiplier (Giantbone); a second bash damage type on a shield (Targe). None is built.

## Tests

| Harness | Result |
|---|---|
| verify-block10a | 82 checks, all pass |
| mutate-block10a | 282 mutations, all caught |
| verify-block1 to 9 | 3191, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72: all pass |
| mutate-block1 to 9 | 75, 194, 169, 351, 187, 115, 120, 110, 220, 98, 180: all caught |

The core is unchanged, so its battery was not re-run.

**Not tested live:** everything. In particular the save and card for Staggering, the Adaptive dialog, a material chosen through the core's customise dialog, and how the item bonuses stack on a sheet have only been read through the core's functions, not run.
