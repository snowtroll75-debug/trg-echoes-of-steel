# Echoes of Steel — Block 10 audit: Chapter 6 (Gear and Firearms) and the Gunslinger

7 December 2026. Module 0.13.2 on core 3.721.25. Nothing has been built for this block. This audit lists what the book prints, what the core already does, what would be built, which core openings that needs, and the questions that need Graham's ruling first.

Source: `eos_v15_clean.md` Chapter 6 (lines 5380–6310), the Gunslinger entries in Chapters 4 and 5, and the supplied documents (`docs/supplied`: Weapon Traits, Firearm Fumble and Misfire Table v2, text boxes v1.3).

Classes, as in earlier blocks: **A** the system does it; **B** the system does it after asking; **C** a note or tick box on the sheet; **D** text only.

> **Answered 7 December 2026:** see `ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`. Block 10a was built as 0.14.0 with no core change (H1 was not needed). Corrections to this audit since it was written: Spread is the core rulebook's (p161); people names carry the core's proficiency step; the core has Insulated and Flame Resistant only as crafting modifications that raise an item's level, so the printed armours carry them as traits for now.

## 1. Proposed split

| Block | Contents | Entries |
|---|---|---|
| **10a Gear** | 8 special materials, 15 armours, 5 shields, 31 weapons, 8 weapon traits, 12 goods and tools | 79 |
| **10b Firearms** | 10 firearms, 9 ammunition and propellant entries, the firearm rules, the misfire table, Clear Jam, Firearm Training, Full Metal Crafting, Gunslinger and its four feats, Trick Shot, Gunwright's martial firearms, Gunforge Resonance | 31 |

10a is mostly data and reuses what the core has. 10b needs most of the new core work, so it is better tested on its own.

Starting wealth (backgrounds and classes) is already built: Blocks 1 to 3 registered it.

## 2. What the core already has

- **Item types and packs** for weapons, armour, shields and ammunition. The module has no gear pack yet; this block adds them (`eos-weapons`, `eos-armour`, `eos-shields`, `eos-gear`).
- **Weapon traits the core already applies**: Agile, AR, Brace, Clumsy, Concealable, Deadly, Disarm, Finesse, Hand & a Half, Keen, Load, Mighty, Parry, Penetrating, Powerful, Propulsive, Reach, Serrated, Shove, Sweep, Thrown, Trip, Unsteady, Versatile, Volley. A "Magazine N" trait exists for the Repeater (reload is a flat 3 AP).
- **Materials**: `registerMaterial` reads a module's material everywhere the core's own are read (level, price, weight, HP, DR, traits a weapon gains, saving throw bonus against magic, and the rune vocabulary for conditional bonuses).
- **Armour modifications named Insulated (+1 DR against electricity) and Flame Resistant (+1 DR against fire)** exist in the core as crafting modifications, not as traits.
- **Ammunition**: families, rounds remaining, AR from ammunition, ammunition effects, recovery after a fight.
- **Weapon fumbles**: four fixed tables (melee, missile, thrown, unarmed), chosen by `fumbleTableFor`. There is no opening for a module's table.
- **Nothing for firearms**: the word does not appear in the core.

## 3. Block 10a — gear

### 3.1 Special materials (8)

Arcanium, Blackiron, Bloodiron, Giantbone, Graveloom, Hornstone, Starforged Bronze, Stormheart Steel. Each registers through `registerMaterial` with its level, weight and HP changes (A). Weapon halves grant a trait (Adaptive, Brutal, Serrated, Cleaving, Staggering, Radiant, Stormlash). Armour and shield halves are flat bonuses (A where unconditional, C where conditional: "against fear", "against spells").

- Cleaving (Giantbone weapons) is not defined in this book, the supplied traits document or the core. See Q6.
- Blackiron the material shares its name with the Drazhkarin heritage (audit m5). Built under the key `eosBlackiron`; the label stays as printed.

### 3.2 Armour (15)

Table stats as printed (A). The traits column mixes three things:

| Kind | Examples | Proposed |
|---|---|---|
| People names | Numari, Astoriath, Akindri | Descriptive trait only (Q7) |
| Core traits | Metal, Rigid, Wooden, Full | A |
| Bonuses | +1 Reflex, +2 Swim, +1 Stealth in dim light, +1 hide in desert, +1 against poison, +1 Will against fear, Bludgeoning DR +2 | Unconditional ones A; conditional ones a tick box on the check (C) |
| Undefined here | Insulated, Flame Resistant, Waterproof, Legs | Q5 |

Only the first twelve armours' rows are quoted above; Glacierguard, Valis and Xerathim follow the same pattern.

### 3.3 Shields (5)

Table stats as printed (A). Three carry rules in their descriptions:

- **Pavise**: +2 item bonus to saving throws and DB against fire effects. Tick box (C), or A if the core can read the incoming effect's fire trait.
- **Starbound Aegis**: −10 to initiative; +2 item bonus to Diplomacy, Intimidate and Leadership "on the battlefield". Initiative A while the shield is held; the social bonus a tick box (C). See Q8.
- **Targe**: its shield bash gains Versatile S (A; the core's shield bash already reads traits).

### 3.4 Weapons (31) and traits (8)

Table stats as printed (A). Traits the core lacks:

| Trait | Rule | Proposed | Needs |
|---|---|---|---|
| Adaptive | B, P or S; 1 AP Manipulate to change | A: a "Change damage type" action on the weapon | Module action; core reads the weapon's current type |
| Ballistic | Combined AR doubled against non-rigid armour; firearms only | A | Core opening H1 |
| Brace | Reaction Strike when a foe moves into reach | Already in the core; the module adds nothing, so it cannot double with Eldritch Arts (audit m19) | — |
| Brutal | +2 base damage on a hit | A; does not stack with Bruiser's +2 (standing ruling) | Core opening H1 |
| Frostforged | 1 base secondary cold damage | A | H1 |
| Radiant | Sheds dim light, 10 ft, while drawn | C (note); a token light toggle is possible | — |
| Staggering | Serious or worse critical injury that deals HP damage: Fortitude save against Attack DC or Stunned 1; only the higher Stunned applies | B (the save is rolled from the injury card) | `registerCriticalReaction` should serve |
| Stormlash | 1 base secondary electricity damage on a hit | A | H1 |

### 3.5 Goods and tools (12)

Items with their printed effects. The bonuses are large and situational (+10 Medicine to stabilise, +15 Sense Direction, +5 Stealth on natural ground), so each is a tick box on the matching check (C) and text otherwise (D).

### 3.6 Book errors found (flagged, nothing changed)

| Ref | Finding |
|---|---|
| B10-1 | Skyrun Hauberk's description is Ignarok's text, word for word. |
| B10-2 | Scytharis has table stats and no description (audit M13). |
| B10-3 | "Frostforged\*" on the Frostcleaver has no footnote (audit m15). |
| B10-4 | Ashrake and Dartcaster print "Reload 2" and "Reload 1"; every other weapon prints "Load". Ashrake has no Range. Ashrake's "Piercing" is not a trait. |
| B10-5 | Serexis prints "Versatile P-"; Iron Fang's group is "Polearm/Spear". |
| B10-6 | Forgeplate: heavy armour with speed penalty 0, and "Legs" as a trait. |
| B10-7 | Hornbow is a bow with Load 1. Built as printed unless ruled otherwise. |

A correction to my own earlier note: I recorded that the Ashen Glaive's description was the War Spear's. On re-reading it is not; the two are distinct.

## 4. Block 10b — firearms and the Gunslinger

### 4.1 Firearms (10)

Table stats as printed. Each has Load and Capacity, an FDC, a group (Handgun, Rifle, Support), and core traits plus Ballistic and (Blunderbuss only) Spread.

Rules, and what each needs:

| Rule | Proposed | Needs |
|---|---|---|
| Firearms are exotic | A (weapon category) | — |
| Untrained: −4 AB and the weapon counts as Clumsy | A | H3 (Q11 on stacking) |
| Firearm Training / Gunwright: firearms are martial for you | A | H3: the core's category rule keys on class type only |
| Load N AP reloads the whole weapon; fire freely until empty | A | H2: Capacity with a Load cost |
| Partial reload (GM's option) | B: "Reload fully (N AP)" or "half (N/2 AP)" (Q10) | H2 |
| Each shot uses one round and one propellant | A | H2: a second thing spent per shot |
| Fired in melee at disadvantage | A | Check at build whether the core's missile-in-melee rule already covers it |
| Wrong or improvised ammunition: −2 AB, misfire rolled twice, higher kept | B (tick box on the shot) | H4 |
| No recovery of spent rounds; 50% scrap | D | Core recovery must skip firearm rounds (H2) |
| Fumble goes to the Firearm Fumble/Misfire table | A | H4 |
| Repair needs Gunsmithing | C | Q12 |

### 4.2 The misfire table (d100, 26 rows) and Clear Jam

Supplied as v2. Proposed handling per row: conditions and damage applied (A); Jam, Severe Jam, Interrupted Cycle, Seized, Ruptured and Destroyed set a state on the weapon that blocks firing and reloading (A); Friendly Fire and Errant Shot pick a random ally in range and reroll the attack, shown to the GM first (B). Clear Jam is a 2 AP Manipulate action offered on a jammed firearm (3 AP after a Severe Jam). "Shot in the Foot" keeps its bludgeoning line as printed (ruling N3).

### 4.3 Ammunition and propellant (9)

Bullet, Rifle Slug and Scatter Loads have a weapon group. **Piercing Core, Incendiary and Crystalline Rounds, and Refined and Synergised Propellant, have a price and a weight and no rule anywhere in the book.** See Q2.

### 4.4 Gunslinger, Trick Shot and the four feats

| Entry | Text in brief | Proposed |
|---|---|---|
| Gunslinger (archetype, level 2) | Firearms count as Agile and Finesse "for the purpose of class features, feats and effects"; Quick Draw with firearms only; Trick Shot | A, subject to Q13 |
| Trick Shot (Flourish, Focus) | On a firearm attack, before damage: Pin Shot (Reflex or Slowed 1), Ricochet (second attack at −4 on a creature within 10 ft, half damage), Disarming Crack (Fortitude or Flat-Footed). Saves against Attack DC | B: asked on a firearm hit. Q14 on cost and frequency |
| Deadeye's Discipline (BAB +4) | +1 circumstance to firearm attacks against Flat-Footed, Distracted or partly covered targets; Mental Focus may set Trick Shot DCs | A |
| Trick Shot Expansion (BAB +6) | Adds Smoke Veil (target and adjacent creatures gain Concealment) and Forceback Shot (Fortitude or pushed 5 ft; on a critical hit 10 ft and Prone) | B |
| Fan the Hammer (Flourish, BAB +8) | One-handed firearm: two Strikes in one 2 AP action at the same target, each at −3, one round spent; both hit: +1d6 base precision on the second | A |
| One Last Shot (Focus, BAB +12) | 0 AP when damage or an attack would leave you dying: one firearm attack on the attacker; if it hits and drops them, you stay at 1 HP and are Fatigued 1 | B |
| Firearm Training (general, rare) | Firearms are martial | A |
| Full Metal Crafting (general, rare) | Gunsmithing as a Create specialty | C |
| Gunwright (heritage, built 0.1.0) | Firearms martial; +2 circumstance to make, repair or identify them | Martial half becomes A |
| Gunforge Resonance (built 0.8.0, harness only) | Revisit now that firearms exist | Live-testable in this block |

## 5. Core openings this block would need

None is built. Each needs Graham's approval, goes on a `fix/` branch and into the repair log.

| Ref | Opening | For |
|---|---|---|
| **H1** | A module weapon trait may add base damage, add a secondary damage packet, or change how AR is read against non-rigid armour | Brutal, Frostforged, Stormlash, Ballistic. An existing register (`registerWeaponEnhancement`, a material's `declares`) may already carry some of this; checked at build, and nothing new is asked for where it does |
| **H2** | A weapon with Capacity N reloaded for Load N AP (whole or half); a second consumable spent per shot; rounds that are never recovered | Firearm loading, propellant |
| **H3** | A weapon's category may change for a wielder who has a named feat or heritage; a module may set the untrained penalty and add a trait for an untrained wielder | Firearm Training, Gunwright, untrained −4 and Clumsy |
| **H4** | A module may supply the fumble table for a weapon and bias its roll; a weapon may carry a state that blocks firing and reloading | Misfire table, wrong ammunition, jams |

10a needs H1 only (and perhaps none of it). 10b needs H2 to H4.

## 6. Questions

1. **Split.** Build 10a (gear) first, then 10b (firearms and Gunslinger)?
2. **Special ammunition and propellant.** Piercing Core, Incendiary and Crystalline Rounds, and Refined and Synergised Propellant have no rules. Supply them, or build them as priced items with no effect for now?
3. **Scatterlock Blunderbuss** (audit M15, still open). It fires Scatter Loads only?
4. **Spread** (Blunderbuss) is not defined in the book, the supplied document or the core. Supply it, or carry it as a label?
5. **Insulated, Flame Resistant, Waterproof, Legs** on armour. Are Insulated and Flame Resistant the core's modifications of the same names (+1 DR against electricity and fire)? What do Waterproof and Legs do?
6. **Cleaving** (Giantbone weapons) is not defined. Supply it, or a label?
7. **People names in the traits column** (Numari, Akindri and so on). Descriptive only, or do they carry a rule (for example, exotic to others)?
8. **Starbound Aegis.** Does the −10 to initiative apply whenever the shield is held, or also when it is slung? Is "on the battlefield" simply "during an encounter"?
9. **Bonus types.** The armour bonuses (+1 Reflex, +2 Swim) print no type. Item bonuses?
10. **Partial reload.** Offer "half the Load for half the ammunition" as a standing option, or leave it out as the GM's call at the table?
11. **Untrained with a firearm.** Does the −4 replace the core's own penalty for an exotic weapon you are not proficient with, or add to it?
12. **Gunsmithing** (audit M12). "Requires the Gunsmithing general feat" means the Gunsmithing specialty from Full Metal Crafting?
13. **Gunslinger's Agile and Finesse.** Only for qualifying for features and feats, or for the attack itself as well (Agile's lower multiple attack penalty, Finesse's choice of stat)?
14. **Trick Shot.** It has the Flourish and Focus traits and no cost. My reading: free, once on your turn (Flourish), and it needs or spends Focus as other Focus abilities do. Is that right, and does it apply on a hit only? Ricochet's second attack: does it use the multiple attack penalty as well as the −4, and does it spend a second round?
15. **Ashrake.** What is its Range, is "Reload 2" Load 2, and is "Piercing" meant to be Penetrating?
16. **Friendly Fire and Errant Shot.** A random ally "within range": the weapon's first range increment, or its full range?
17. **Book errors B10-1 to B10-7.** Corrections for any of them, or build as printed?
