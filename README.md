# TRG Prime: Echoes of Steel

A companion module for the TRG Prime system on Foundry VTT V14. It adds the Echoes of Steel sourcebook's content to TRG Prime's own choosers, grants and rolls. It has no attack, damage, casting or advancement code of its own.

**Version 0.20.0 holds Blocks 1 to 13:** Chapter 2 (races, heritages, racial abilities, backgrounds), Chapter 4's skill actions, five of Chapter 3's classes (Beastwalker, Berserker, Bravo, Warlord, Warmage) with the Warmage's specialist spells, and Chapter 5's racial feats, the Echoes and general class feats, the feats of the core's archetypes (with Strongbow), the 23 archetypes with the abilities they grant, their 20 feats, all 16 spells of Chapter 9's Grimoire, Chapter 6's gear and firearms with the Gunslinger, Chapter 8's 19 runes, 13 wondrous items and 12 specific items, and Chapter 7's mass combat (units, fortifications, siege weapons, magic units, attached heroes) with its eight feats, and all 42 of Chapter 5's general feats. The other classes are not in it yet.

## Requirements

- Foundry VTT 14
- TRG Prime 3.721.33 or later

## Install

In Foundry's **Add-on Modules → Install Module**, paste this manifest URL and install:

```
https://raw.githubusercontent.com/snowtroll75-debug/trg-echoes-of-steel/main/module.json
```

Foundry then offers each new version as an update. Or download `trg-echoes-of-steel.zip` from the repository's Releases and unzip it into `Data/modules/`, so that the folder is `Data/modules/trg-echoes-of-steel/`. Enable **TRG Prime: Echoes of Steel** in the world's module settings.

### Publishing a version

Each push to `main` runs `.github/workflows/release.yml`. When `module.json`'s version has no release yet, it builds `trg-echoes-of-steel.zip` (module.json at the root, with `module`, `scripts`, `packs`, the README and the changelog) and publishes it as release `v<version>`. A version bump must also change the tag in `module.json`'s `download` link; the workflow refuses to publish if the link does not name the new tag.

No other sourcebook module is needed.

## What 0.20.1 changes

**Brace Against's card** reads Success or Failure: the Weightlifting check is rolled against the attacker's total + 1. And the module now installs and updates from its manifest URL (above). See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.20.1.md`.

## What 0.20.0 adds

**Block 13, the remaining 28 general feats of Chapter 5. Needs TRG Prime 3.721.33.** The Hero feats, Graceful and Powerful, Brace Against, Be Still and Still As Stone, False Centre, Coalition Master, Tactical Retreat and the rest, built to Graham's rulings of 9 December 2026. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.20.0.md`.

## What 0.19.1 adds

Graham's rulings on Block 12b: **Ballista Bolts (5)** in the Siege Weapons compendium (the Ballista fires nothing else), and Command Aid given instead of a special order, not beside one. R19 to R32 are confirmed. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.19.1.md`.

## What 0.19.0 adds

**Chapter 7, fortifications and siege weapons (Block 12b). Needs TRG Prime 3.721.32. Run in the Test world as GM and as a player.** A GM makes a fortification from any unit sheet (**Create a fortification…**); a unit defends it, or attacks it, by targeting its token. A new compendium, **Echoes of Steel: Siege Weapons**, holds the nine engines: give one to its crew unit, and the unit sheet fires it (the Golem's Fist breaches walls; the Siege Tower shelters its unit). A unit whose stat block knows spells can **Cast as a unit**, and any unit can take an **attached hero** for Champion's Strike and Inspire. Siege Engineer joins the feats. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.19.0.md`, which lists the readings that wait for Graham.

## What 0.18.0 adds

**Chapter 7, mass combat units (Block 12a). Needs TRG Prime 3.721.32. Run in the Test world as GM and as a player.** Right-click an NPC or character in the Actors directory (GM) and choose **Echoes of Steel: make a mass combat unit**: a copy becomes a unit of 50 soldiers on the **Mass Combat Unit** sheet. The sheet tracks soldiers, Unit HP, casualties, Morale and its state, and has buttons for the nine orders, Command Aid, Rally, attacking another unit, saves, Morale, Regroup, damage and the end of battle. In the combat tracker units act in Morale order. A battle map wants its grid set to 50 feet. Six feats join the feats pack: Leadership, Advanced Manoeuvres, Shield Wall Doctrine, Morale Booster, Indomitable Leader and Guerrilla Warfare. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.18.0.md`. Fortifications and siege weapons follow in Block 12b.

## What 0.17.0 adds

**Chapter 8, specific armour and weapons (Block 11b). Needs TRG Prime 3.721.32. Run in the Test world as GM and as a player.** One new compendium, **Echoes of Steel: Specific Armour & Weapons**, with the chapter's twelve items: the Cyclone Shield, Grounded Greaves, Luminous Aegis, Silent Shadow, Storm Scale, Verdant Vestments, Dark Reaver, Earthgrasp, Echo Edge, The Protector, Whisperwind and Wolf's Claw. They appear beside the core's own in the sheet's "Add Specific Armour or Weapon" picker. Their innate spells appear among your innate spells while they are worn or held. Spellshot now adds its dice (TRG Prime 3.721.31).

## What 0.15.0 adds

**Chapter 8, runes and wondrous items (Block 11a). Needs TRG Prime 3.721.30. Run in the Test world as GM and as a player. Spellshot adds its dice from TRG Prime 3.721.31.** Two new compendia, **Echoes of Steel: Runes** (19 runes, 34 entries) and **Wondrous Items** (13 items, 31 entries). The runes are in an item's **Customise** dialog beside the core's. Most apply themselves while the item is worn (Blocking, Stoneguard, Striding, Aethiric Vision, Mistveil, Iron Ward, Celerity, Rebounding Force, Echoing Strikes, Binding). Shadowmeld, Warding Light, Guardian and Toxic have a button on the item; Absorption, Mirage, Feral Fury and Spellshot are offered on screen when they apply; a Ricochet shield is thrown from Shield Bash. A wondrous item works once it is worn and invested; the Goblet of Health, Panache Pendant and Revealing Lamp have a Use button, and the Defender's Charm asks for its damage type as it is first invested. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.16.0.md` for what is left to the table, and `docs/ECHOES_OF_STEEL_LIVE_TEST_0.16.0.md` for what was seen working. The 12 specific items of the chapter follow in Block 11b.

**Chapter 6, firearms (Block 10b). Needs TRG Prime 3.721.28.** Two new compendia, **Echoes of Steel: Firearms** (10) and **Ammunition & Propellant** (12). A firearm is reloaded with the core's Reload: as it completes you pick the rounds and the propellant, and each shot spends one of each. A firearm of more than one round fires until its magazine is empty, and half a reload is offered. A fumble rolls on the **Firearm Fumble/Misfire** table and its result is applied. Four basic actions: **Clear Jam** (2 AP; 3 for a Severe Jam), **Cycle the Action** (1 AP), **Scatter Shot** (the Blunderbuss's cone; target a creature first) and the GM's **Firearm Repaired**. **Firearm Training**, **Full Metal Crafting**, the **Gunslinger** and its four feats are in the feats pack; **Trick Shot** is offered after your firearm Strikes while its Focus use is unspent (Refocus restores it), **Fan the Hammer** and **One Last Shot** are used from their entries. To arm a character: give it a firearm, the rounds that fit it (Bullets for handguns, Rifle Slugs for rifles and support weapons, Scatter Loads for the Blunderbuss) and a propellant; outside an encounter set the rounds on the weapon's sheet, since the core reloads a magazine only in one. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.15.0.md` for the readings Graham confirmed on 8 December 2026 and what is by hand.

## What 0.14.0 and 0.14.1 add

**Chapter 6, gear (Block 10a):** four new compendia, **Echoes of Steel: Weapons** (31), **Armour** (15), **Shields** (5) and **Goods & Tools** (12), and eight special materials in the core's customise dialog. Brutal, Frostforged and Stormlash weapons add their damage on a hit. A Staggering weapon asks for the target's Fortitude save after a Serious or Deadly critical. An Adaptive weapon changes its damage type with the basic action **Change Damage Type (Adaptive)**. Armour, shield and goods bonuses appear in the roll dialog on their own checks, ticked where the roll settles them and as a tick box where a person must judge. Insulated and Flame Resistant armour, Forgeplate and Hornstone armour add their DR against one damage type; the Targe's Shield Bash may deal slashing. Firearms follow in Block 10b. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.14.0.md` and `…_0.14.1.md`.

## What 0.13.0 to 0.13.2 add

**Chapter 9, the Grimoire (Block 9):** eight spells of no class in **Echoes of Steel: Spells**: Armour Lock, Bulwark Line, Concussive Wave, Grasp of Steel, Interposing Veil, Riven Ground, Siegehammer and Steadfast Heart. Cast them as any spell. Interposing Veil is offered on screen when a ranged weapon Strike is made against an ally in range; a Strike that might cross a Bulwark Line asks its attacker; Siegehammer is cast with no creature targeted and the GM applies its damage. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.13.0.md`. 0.13.1 repairs what the live test of 0.13.0 found (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.13.0.md`). 0.13.2 checks Armour Lock's targets again after the cast's own target picker. **Needs TRG Prime 3.721.25.**

## What 0.12.0 and 0.12.1 add

**Chapter 5, the archetype feats (Block 8b):** 20 class feats of Bruiser, Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm Disciple. Each needs its archetype. Press **Use** for the stances, Returning Strike, Twin Throw and Piercing Step; the rest are offered on screen when they apply. A Ghostwood Stalker declares "undetected by your prey" with the archetype's own button as the turn starts. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.12.0.md`. 0.12.1 repairs what the live test of 0.12.0 found (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.12.0.md`). **Needs TRG Prime 3.721.22.**

## What 0.11.0 adds

**Chapter 5, the archetypes (Block 8a):** 23 archetypes in the Feats pack and the 7 abilities they grant in the Abilities pack; Vanguard, Assassin and Mastermind opened to Berserkers, Bravos and Warlords. Take an archetype with a class feat pick, as a core one; press **Use** where its text says so. Gunslinger waits for the firearms, and the feats of these archetypes for Block 8b. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.11.0.md`. **Needs TRG Prime 3.721.20. Not yet run in Foundry.**

## What 0.10.0 and 0.10.1 add

**Chapter 5, the feats of the core's archetypes (Block 7b):** 26 feats of the Aegis, Armour Master, Cavalier, Vanguard and Archer archetypes, and the general feat Strongbow; see `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.10.0.md`. 0.10.1 repairs what the live test of 0.10.0 found (`docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.10.1.md`, `docs/ECHOES_OF_STEEL_LIVE_TEST_0.10.0.md`). **Needs TRG Prime 3.721.17.**

## What 0.9.0 to 0.9.3 add

**Chapter 5, the class feats (Block 7a):** 65 feats in the Feats pack: the Beastwalker's, Berserker's, Bravo's, Warlord's and Warmage's, and the nine general class feats (Distance Thrower, Finesse Thrower, Guarding and the rest). The core's feat picker offers each to the classes its traits name; 36 core class feats are opened to the five classes. Most apply themselves; reactions are offered on screen when they apply; the stances, orders and special Strikes have a **Use** button. 0.9.1 automates Flying Blade; 0.9.2 fixes Shielding Cape's dialog; 0.9.3 makes Order of Celerity Charisma × 5 feet (Graham). Needs TRG Prime 3.721.15; see `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.9.0.md` for what is still by hand. 0.9.1 and 0.9.2 were run live as GM and player, and 0.9.3's Order of Celerity as GM (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.9.1.md`).

## What 0.8.0 and 0.8.1 add

**Chapter 5, the racial feats (Block 6):** 99 feats in the Feats pack, for the five Echoes races, the core's Dwarves, Elves, Gnomes and Orcs, and the Lightwoven and Seraphel Heritage feats. Add a feat as you would a core one; the module checks the prerequisites the core cannot read. Most apply themselves; those with a choice have a **Use** button or are offered on screen when they apply. Searing Light and Shield Other are in the Spells pack. 33 core feats are opened to the Echoes races. 0.8.1 automates Titan's Grip (press **Use** to hold a weapon one size larger in one hand) and Regal Defence. Needs TRG Prime 3.721.13; see `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.8.0.md` for what is still by hand.

## What 0.7.0 to 0.7.2 add

**Chapter 3, the Warmage (Block 5):** in the Classes pack, with its six class abilities, and its six specialist spells in the Spells pack. Its repertoire offers only Alteration, Invocation and Warding spells. Press **Use** on Arcane Armament to choose your weapon (you are asked again at each daily preparation) and on Specialist Spells to choose your 1st-level spell. Arcane Impact is offered on screen after your weapon Strike deals HP damage. Battle Casting and Arcane Momentum apply themselves. Arcane Brace is offered on screen when a weapon attack hits you. Target the creature you struck before casting Sundering Pulse, and your allies before casting Battle Calls. Needs TRG Prime 3.721.11. See the test report for the live run.

## What 0.6.0 to 0.6.2 add

**The Bravo's reactions, finished.** Perfect Parry and Blade Diversion stop an attack before its damage; Dramatic Flare, Mocking Feint, Deadly Reversal, Showstopper and En Garde are applied by the system. **Strategic Mind** aids a studied ally with Diplomacy against the DC the GM sets. Needs TRG Prime 3.721.9. Run live as GM and player; 0.6.2 fixes what Graham's install run found (Strategic Mind rolled by a player; Blade Diversion rolled with the weapon; the reactions offered only with a weapon in hand). See the test report.

## What 0.5.0 and 0.5.1 add

**Chapter 3, the Bravo and the Warlord (Block 4):** both classes in the Echoes of Steel: Classes pack. A Bravo has one Signature Act use and eleven acts, each with a **Use** button; the three that answer an attack (Riposte Flourish, Deadly Reversal, Perfect Parry) are offered on screen when it happens. Target the creature or the allies before pressing Use on Showstopper, Mocking Feint, Bravura Surge or Commanding Presence. Needs TRG Prime 3.721.8. 0.5.1 fixes what the first live run found; see the test report.

## What 0.4.0 and 0.4.1 added

**Chapter 3, the Beastwalker and the Berserker (Block 3):** both classes in the Echoes of Steel: Classes pack, with their nine class abilities and the Shifting action. Add the class to a character as you would a core one. Press **Use** on Animal Shift, Natural Aspect or Careless Strike. The other abilities apply themselves.

## Earlier blocks

**Chapter 4, skill actions (Block 2):** twenty actions under their skills, Diagnose among them, and Realistic Language Learning as a world setting. Change Grip, the two default stances and Dirty Trick are on every character's Basic Actions. See `CHANGELOG.md`.

**Chapter 2 (Block 1), as in 0.1.2:**

| Pack | Content |
|---|---|
| Echoes of Steel: Races | Astoriath, Drazhkarin, Kyraxi, Minoth, Mithgarim |
| Echoes of Steel: Heritages | The 22 heritages |
| Echoes of Steel: Abilities | The 9 racial abilities the core does not already have |
| Echoes of Steel: Backgrounds | The 14 backgrounds |
| Echoes of Steel: Feats | The 13 feats those backgrounds grant |
| Echoes of Steel: Spells | Battle Calls (for the Vokh-tar) |
| Echoes of Steel: Natural Attacks | Minoth Horns |

Add a race, then a heritage, then a background to a character as you would a core one. Each item's description ends with what is applied for you and what is still by hand.

Three heritages ask for a choice: press **Use** on Numari or Undgar (specialist skill) and on Taurin (a Verdant cantrip).

## Status

`docs/ECHOES_OF_STEEL_IMPLEMENTATION_MATRIX.md` lists every rule in the book with its status. `docs/ECHOES_OF_STEEL_TEST_REPORT.md` says what has and has not been tested. See the test report for what has been run in Foundry.

## Development

```
npm install
node tools/build-packs.mjs        # packs-source/ and packs/ from tools/content/
TRG_PRIME_ROOT=/path/to/trpg-prime node tools/verify-block1.mjs
TRG_PRIME_ROOT=/path/to/trpg-prime node tools/mutate-block1.mjs
# and verify-block2 to verify-block7, mutate-block2 to mutate-block7
node tools/build-zip.mjs
```

`packs-source/` and `packs/` are built; edit `tools/content/` instead.
