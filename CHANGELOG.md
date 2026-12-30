# Changelog

## 0.22.12 — 30 December 2026: Pain Resistance and Unhindered Motion in light armour

- **Both now go by the armour's penalty as worn** (Graham, 30 December 2026: Pain Resistance's natural DR did not add to Lightweight Full Leather). They read the penalty printed on the item, -1, and switched themselves off, although Lightweight brings it to 0. Quality, material, runes and feats that change the penalty count too, and so does an increase.
- Needs TRG Prime 3.721.134; on an older version the printed figure is still read. A character already in a world is put right when the world is next opened.

## 0.22.11 — 30 December 2026: containers

- **The Never Ending Sawbones Satchel holds things**: anything Small or Tiny. It prints no limit, so there is none until a GM sets one. Its Healer's Bounty uses are as before.
- **The Aquasteel Canteen counts its water**, up to the gallon it holds, in quarts.
- These need TRG Prime 3.721.132. On an older version they are plain gear, as before. No entry in any compendium changed.

## 0.22.10 — 29 December 2026: heritage portraits

- **The 22 heritages have their own portraits** (Graham, 29 December 2026): Aelori, Akindri, Ashmarcher, Blackiron, Bodachi, Greathorned, Gunwright, Ironvow, Jungaliath, Montarim, Numari, Phantomline, Quaerelin, Sileth, Skuldiran, Sundrathar, Taurin, Tundaroth, Undgar, Vokh-tar, Voltcore and Warborn. They were the grey figure.
- **So do the Heritage feats** Lightwoven and Seraphel. Every other feat keeps this book's hue.
- A character who already has one takes the portrait when the GM opens the world on TRG Prime 3.721.129, or through Refresh Items on any version. Nothing else in any entry changed.

## 0.22.9 — 29 December 2026: archetype portraits

- **The 24 archetypes have their own portraits** (Graham, 29 December 2026), on the feat that begins each: Adagio, Arcane Juggernaut, Bashkar, Bravura, Bruiser, Carnivaleur, Constable, Demagogue, Dervish, Feral Reprisal, Furious Rager, Ghostwood Stalker, Gunslinger, Hurling Master, Iron Veil Disciple, Knight of the Sacred Order, Longarm Disciple, Marshal, Mindless Rager, Primal Rager, Tactical Commander, Warstorm, Wildheart and Wildling.
- Every other feat keeps this book's hue, as before.
- A character who already has one takes the portrait when the GM opens the world on TRG Prime 3.721.128, or through Refresh Items on any version. Nothing else in any entry changed.

## 0.22.8 — 29 December 2026: background portraits

- **14 backgrounds have their own portraits** (Graham, 29 December 2026): Corsair, Court Whisperer, Forester, Highland Raider, Mercenary, Mountain Warrior, Nomad, Norsca, Royal Guard, Sandstrider, Siegeborn, Steppes Horseman, Wasteland Survivor and Wayfarer Scout. They were a plain book.
- A character who already has one takes the portrait when the GM opens the world on TRG Prime 3.721.127, or through Refresh Items on any version. Nothing else in any entry changed.

## 0.22.7 — 29 December 2026: class portraits

- **Beastwalker, Berserker, Bravo, Warlord and Warmage have their own portraits** (Graham, 29 December 2026), in the compendium and wherever the class is picked. They were a plain book.
- Class abilities keep this book's own hue, as before.
- A character already of one of these classes takes the portrait when the GM opens the world on TRG Prime 3.721.126, or through Refresh Items on any version. Nothing else in any entry changed.

## 0.22.6 — 29 December 2026: race portraits

- **Astoriath, Drazhkarin, Kyraxi, Minoth and Mithgarim have their own portraits** (Graham, 29 December 2026), in the compendium and wherever the race is picked. They were the grey figure.
- A character already of one of these races takes the portrait when the GM opens the world on TRG Prime 3.721.125, or through Refresh Items on any version. A picture you chose yourself is left alone when the world opens. Nothing else in any entry changed.

## 0.22.5 — 29 December 2026: Magic Conduit on the Casting DC line

- Magic Conduit tells the Casting Conditions box what it takes off the Casting DC, for the DC TRG Prime 3.721.113 shows there. The rule is unchanged, and it runs on earlier cores as before.

## 0.22.4 — 29 December 2026: icons in steel blue, grip, and three spell copies

Needs TRG Prime 3.721.33 or later. TRG Prime 3.721.112 also gives them to the items characters already have.

- **Feats, spells and abilities show the core's own artwork in steel blue**, this book's hue, as Pillars of Faith's do in gold (Graham, 29 December 2026). Its 287 feats, 19 spells and 52 class and racial abilities had Foundry's plain symbols.
- A class of this book borrows the core class picture nearest to it (`tools/content/art.mjs`).
- **Change Grip and the core's new grip button share the one free change a round** (Graham: "change grip should be free once per round"). Needs TRG Prime 3.721.112.
- **Cure (Celestial Resonance), Entangle (Rockbinder) and Concealing Terrain (Sand Veil)** are no longer offered when a caster chooses spells; only their feats grant them. Needs TRG Prime 3.721.112.

## 0.22.3 — 28 December 2026: Numari and Undgar pick from a list

Needs TRG Prime 3.721.33 or later; the Use button and the list need 3.721.108.

- A Numari picks Legal Lore, Theology or Warfare, and an Undgar Theology or Warfare, from a list (Graham, 28 Dec 2026: "Should be a pick list"). It was a text box that took anything, behind a Use button the sheet did not draw until TRG Prime 3.721.108.
- A character who already has either heritage is given the list when the Gamesmaster loads the world. A skill already chosen is kept.

## 0.22.2 — 18 December 2026: Menacing Swordplay and Shatter the Guard are used, not listed

Needs TRG Prime 3.721.33 or later. Code only; no migration.

- The "After the Strike" card named Menacing Swordplay and Shatter the Guard but did nothing (Graham, 18 Dec 2026: "These are not triggering in anyway"). Each is now asked of the attacker's player when it applies: yes spends the reaction and runs the core's own action at 0 AP against the creature struck. Menacing Swordplay (melee damage dealt) is a Demoralise; Shatter the Guard (a melee critical hit) is a Feint using Intimidate instead of Deception.
- Menacing Swordplay is a Flourish, so once a turn, through the core's own record. One reaction: when both apply, the second is not asked once the first is taken.
- The card still lists the other reminders (Clawed Grapple, Shifting Riposte, Blade Waltz, Flourish of Steel, Bloodlust). New checks `verify-block7` 7.13b–e and nine mutations.

## 0.22.1 — 18 December 2026: Fighter class feats offered to a Fighter

Needs TRG Prime 3.721.33 or later. Feat data only; no migration.

- Menacing Swordplay (traits Bravo, Fighter, Flourish) was not offered to a Fighter who met its prerequisite (Graham, 18 Dec 2026). The build tagged it for the Bravo only, and the core's class-feat picker refuses a feat whose class tag names none of the character's classes before it reads the traits. Six Warlord feats that also carry the Fighter trait were hidden the same way: Anchor the Advance, Cage of Iron, Hampering Strike, Hold the Line, Steel Advance and Vigilant Stance.
- A feat whose trait line names an Echoes class and a core class is now tagged for both ("Bravo, Fighter", "Warlord, Fighter"). Chapter 5: "you must satisfy at least one of these traits". A line that names no Echoes class stays untagged, as before.
- New check `verify-block7` 1.5b and two mutations.

## 0.22.0 — 17 December 2026: rulebook V1.8

Needs TRG Prime 3.721.33 or later. Item text only; no migration. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.22.0.md`. Audit: `docs/ECHOES_OF_STEEL_V18_AUDIT.md`.

- Built from rulebook V1.8, which is authoritative for the whole book (Graham, 17 Dec 2026). V1.8 prints the rulings already made, so 29 items now carry the printed text, with their notes updated. No rules data changes.
- The Ashrake's Range 80 is now printed, so the module no longer adds it.
- Every suite runs against V1.8; two Block 1 mutations that broke in 0.21.1 now run.

## 0.21.4 — 17 December 2026: a test brought up to date

Needs TRG Prime 3.721.33 or later. No content or behaviour changes.

- `tools/verify-block12a.mjs` check 4.5 read the core's `criticalSeverity` signature as it stood before TRG Prime 3.721.57 added a `deadlyShift` parameter (default 0), and failed against current cores. It now accepts either signature. Found in Dreams & Shadows' Block 12 regression (Graham, 17 Dec 2026).

## 0.21.3 — 14 December 2026: the compendiums in one folder

Needs TRG Prime 3.721.33 or later. No content changes.

- The eighteen Echoes of Steel compendiums now sit in an **Echoes of Steel** folder in the Compendium sidebar, like Eldritch Arts, Inner Tempest and Pillars of Faith (Graham, 14 Dec 2026). Order: races, heritages, backgrounds, classes, abilities, feats, spells, companions, then the weapons, armour, gear and magic items.
- `tools/verify-pack-folder.mjs` checks every compendium is in the folder exactly once.

## 0.21.2 — 12 December 2026: firearm actions hidden until chosen

Needs TRG Prime 3.721.33 or later; hiding them needs 3.721.45 (an older core shows them, as before). Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.21.2.md`.

- Clear Jam, Cycle the Action, Scatter Shot and Firearm Repaired are registered `hiddenByDefault`: off a character's Actions tab until that character shows them with Choose actions.

## 0.21.1 — 11 December 2026: Speed on the pooled key

Needs TRG Prime 3.721.33 or later. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.21.1.md`.

- The five races and the Aelori heritage write Speed to `movement.land.base`, not the bare node that discarded status and item bonuses to Speed. Characters who already have them are corrected when the world loads.

## 0.21.0 — 11 December 2026: Shifting & Druids, as a setting

Needs TRG Prime 3.721.33 or later. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.21.0.md`.

- A world setting, **Shifting & Druids**, off by default. With it on, a Druid casting a Wild Shape form (Shape Of The Animal, or a form a Wild Shape feat unlocks) makes the Shifting (Meditation) check instead of spending a daily use. The check decides the AP (1 or 2), whether the form is taken, and how long after it ends Wild Shape may be used again (10 minutes, 1 hour, or after the next daily preparation on a Fumble).

## 0.20.1 — 10 December 2026: Brace Against's card; install links

Needs TRG Prime 3.721.33. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.20.1.md`. Run in the Test world as GM on 10 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.20.1.md`.

- Brace Against's Weightlifting check is rolled against the attacker's total + 1, so its card reads Success or Failure instead of "Awaiting Difficulty".
- `module.json` gains `url`, `manifest` and `download`; `.github/workflows/release.yml` publishes release `v<version>` with `trg-echoes-of-steel.zip` on each push to `main` whose version has no release yet.

## 0.20.0 — 9 December 2026: Block 13, the remaining general feats

Needs TRG Prime 3.721.33. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.20.0.md`. Run in the Test world as GM on 9 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.20.0.md`.

- The 28 general feats of Chapter 5 not built before, so all 42 are now built, to Graham's rulings of 9 December 2026.
- The ten Hero feats refund conviction's Advantage on a result short of Success. Graceful and Powerful offer their reroll; Battlefield Intuition, Combat Acrobat, Cunning Observer, Educated Ear and Rope Mastery add their bonuses; Coalition Master remembers the NPC.
- Brace Against negates a push through TRG Prime 3.721.33's new forced-move reaction. Quick Sheath reads the attempt's held change.
- Be Still and Still As Stone at a turn's end; False Centre at initiative; Stage Presence's Fixated; Roll With It's move or free Jump or Tumble; Tactical Retreat with Culture or Warfare Lore.
- verify-block13 72, mutate-block13 143; Blocks 1 to 12b re-run.

## 0.19.1 — 9 December 2026: Graham's Block 12b rulings

Needs TRG Prime 3.721.32. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.19.1.md`. Run in the Test world as GM on 9 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.19.1.md`.

- Ballista Bolts (5): 5 gp, 10 lb, level 0, in the Siege Weapons compendium; the Ballista fires them and nothing else.
- Command Aid is "instead of issuing a special order": refused after a special order this Command Phase, and special orders refused after it.
- R19 to R32 confirmed as built.
- verify-block12a 85, mutate-block12a 195; verify-block12b 76, mutate-block12b 172; Blocks 1 to 11b re-run.

## 0.19.0 — 9 December 2026: Block 12b, fortifications, siege weapons, magic units, attached heroes

Needs TRG Prime 3.721.32. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.19.0.md`. Run in the Test world as GM and as a player on 9 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.19.0.md`.

- Fortifications: actors on their own sheet, the chapter's four types, Hardness from the core rulebook's materials; units defend them and attack them.
- New compendium **Echoes of Steel: Siege Weapons**, the nine engines; a crew unit fires its engine (crew leader's bonus, under-crewed, Exotic training, Volley, reloads); the Golem's Fist breaches (Q4); the Siege Tower is +4 DB (Q5); the Ballista is also a core ranged weapon (R17).
- Magic units cast as a unit: attack and area damage, healing, protection, fear; PP noted per caster.
- Attached heroes: Champion's Strike and Inspire.
- Siege Engineer; Siege Savant now also adds to siege rolls.
- Fourteen readings of this build await Graham (R19 to R32), and one question on 12a's Command Aid.
- Five faults found live and fixed before release: an engine weighs nothing on its crew unit; a re-sized fortification stays whole; the cast form refills per spell; Bless is Protection; the Golem's Fist rolls the d20 alone for an unskilled operator (and Champion's Strike counts against walls).
- verify-block12b 73, mutate-block12b 161; Blocks 1 to 12a re-run.

## 0.18.0 — 9 December 2026: Block 12a, mass combat units

Needs TRG Prime 3.721.32. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.18.0.md`. Run in the Test world as GM and as a player on 9 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.18.0.md`.

- Mass combat units: an NPC made from any stat block (Actors directory, right-click, GM), on its own sheet. Soldiers, Unit HP, casualties, Morale, the nine orders, Command Aid, Rally, attacks between units, saves, Regroup, the end of battle.
- In the combat tracker: Morale order, the start-of-combat Flat-Footed taken off, orders and modifiers cleared turn by turn, Morale tested below 25% when engaged.
- Six feats: Leadership, Advanced Manoeuvres, Shield Wall Doctrine, Morale Booster, Indomitable Leader, Guerrilla Warfare.
- As ruled on 9 December 2026: below 50% −4 Morale, below 25% −8; the readings R1 to R18.
- No Attack of Opportunity between units; a unit's changes are made one at a time.
- Five faults found live and fixed before release: the saves' path, the start-of-combat Flat-Footed, "until the end of its next turn", the core's Attack of Opportunity between units, concurrent Morale checks.
- verify-block12a 83, mutate-block12a 182; Blocks 1 to 11b re-run.

## 0.17.0 — 8 December 2026: Block 11b, Chapter 8's specific items

Needs TRG Prime 3.721.32. Full notes: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.17.0.md`. Run in the Test world as GM and as a player on 9 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.17.0.md`.

- New compendium **Echoes of Steel: Specific Armour & Weapons**: the chapter's twelve specific items, joining the core's own in the sheet's picker.
- Whisperwind is AB +2 and keeps a longbow's Volley; Wolf's Claw is AB +3; Silent Shadow casts Invisibility; the Cyclone Shield's elemental form is Shape of the Elemental (air); the Grounded Greaves have HP 27.
- The Grounded Greaves lend a Command (1 AP, 3/day) that gives a Trip against you disadvantage for 10 minutes. The Luminous Aegis keeps a Spell Turning ward (PP 14) that rests for a minute once used. Echo Edge is a +1 Spell Adder while held.
## 0.16.1 — 8 December 2026

Three corrections from Block 11a's live test (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.16.0.md`, `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.16.1.md`). Run in the Test world as GM and as a player.

- Feral Fury's extra Strike is made at the triggering Strike's own multiple attack penalty.
- Guardian lends the potency bonus the weapon's quality lets it give, not the tier written.
- Defender's Charm gives a proper message if its question is cancelled.
- Open: Spellshot's extra base dice are not added (the PP are spent). It needs a core repair, not yet approved.

## 0.16.0 — 8 December 2026

Block 11a: Chapter 8's runes and wondrous items (`docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.16.0.md`). **Needs TRG Prime 3.721.30.** Harness only: not yet run in Foundry.

- Two new packs: Echoes of Steel: Runes (19 runes, 34 entries) and Echoes of Steel: Wondrous Items (13 items, 31 entries). The runes are registered with the core and appear in Customise.
- Armour and shield runes: Absorption, Aethiric Vision, Blocking, Celerity, Iron Ward, Mirage, Mistveil, Rebounding Force, Ricochet, Shadowmeld, Stoneguard, Striding, Warding Light.
- Weapon runes: Binding, Echoing Strikes, Feral Fury, Guardian, Spellshot, Toxic.
- Wondrous items: Battle Tabard, Conviction Cloak, Defender's Charm, Diadem of Presence, Feathered Cap (text as rewritten by Graham), Goblet of Health, Ironheart Torc, Never Ending Sawbones Satchel, Panache Pendant, Rage Amulet, Revealing Lamp, Steed Ring, Titan Gauntlets.
- As ruled on 8 December 2026: Toxic's secondary critical at −40 and −20; Celerity at every initiative roll; Rebounding Force leaves the wearer the full damage; Blocking gives DR to a shield with none.
- Block 4's Commanding Presence reads its range from the Battle Tabard (50 feet) in its one message.
- verify-block11a 87, mutate-block11a 289; Blocks 1 to 10b re-run.

## 0.15.3 — 8 December 2026

Graham's decisions after the player test ("go with your recommendation on each"). **Needs TRG Prime 3.721.29.** Run in Foundry as GM and as PC Tester (`docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.15.3.md`).

- With the core's R-0083, the saves forced by Drill Sergeant's Roar, Echoing Howl, Wild Lunge, Steel Advance, Weight Behind the Blow, Boastful Declaration, Perfect Hunter and Staggering are rolled where the creature is owned. Their code is unchanged.
- Trick Shot's save goes back to the core's helper, which now relays it.
- Packs unchanged from 0.15.0. verify-block10b 113, mutate-block10b 373; Blocks 1 to 10a re-run.

## 0.15.2 — 8 December 2026

After the live test from a player's screen (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.15.1_PLAYER.md`). **Needs TRG Prime 3.721.28.**

- A Trick Shot's save (Pin Shot, Disarming Crack, Forceback Shot) is rolled where the target is owned, through the core's relay: the GM's dice, and the creature's reactions and conviction asked of the GM. Run in Foundry as PC Tester with the GM connected.
- Eight older automations roll another creature's save the same way and are not changed in this release (corrected through the core in 0.15.3).
- Packs unchanged from 0.15.0. verify-block10b 113, mutate-block10b 371; Blocks 1 to 10a re-run.

## 0.15.1 — 8 December 2026

After the live test of 0.15.0 (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`). **Needs TRG Prime 3.721.28**, the build of 8 December.

- Scatter Shot, Ricochet, Fan the Hammer and One Last Shot name the creature on their cards, not its token.
- With the core's follow-up: a shot already paid for reads "— the same shot." (it read "— null left."), and provokes nothing a second time.
- Packs unchanged from 0.15.0. verify-block10b 112, mutate-block10b 368; Blocks 1 to 10a re-run.

## 0.15.0 — 7 December 2026

Block 10b: Chapter 6's firearms, as ruled by Graham on 7 December 2026. **Needs TRG Prime 3.721.28.** Run in Foundry as GM on 8 December 2026 (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`).

- **Two new packs:** 10 firearms; 12 stacks of ammunition and propellant.
- **Firearms** fire from a magazine refilled for their Load, or are loaded shot by shot; half a reload is offered; rounds and propellant are chosen as the reload completes and spent with each shot.
- **Misfires** roll on the Firearm Fumble/Misfire table, and its rows are applied: jams, an interrupted cycle, a weapon needing repair or destroyed, rounds lost. **Clear Jam**, **Cycle the Action**, **Firearm Repaired** and **Scatter Shot** (Spread) are basic actions.
- **Ballistic**, the three specialist rounds and the three propellants apply. A firearm fired while engaged is at disadvantage.
- **Firearm Training**, **Full Metal Crafting**, the **Gunslinger** with **Trick Shot**, and its four feats. **Gunwright** and **Gunforge Resonance** now do what they print.
- Fourteen readings, confirmed by Graham on 8 December 2026 ("Yes to all readings to confirm"), and what is not built: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.15.0.md`.
- verify-block10b 111, mutate-block10b 360; Blocks 1 to 10a re-run.

## 0.14.2 — 7 December 2026

**Needs TRG Prime 3.721.27.** Run in Foundry as GM.

- **Iron Fang** is a Polearm and a Spear (Graham: "Both"), through the core's reading of a group that names two.
- **Hornstone and Arcanium weapons** take their material's weight, through the core.
- Packs unchanged from 0.14.1. verify-block10a 89, mutate-block10a 313; Blocks 1 to 9 re-run.

## 0.14.1 — 7 December 2026

Graham's rulings on 0.14.0's readings, the same day. **Needs TRG Prime 3.721.26.** Run in Foundry as GM (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.14.1.md`).

- **Insulated and Flame Resistant** apply: +1 DR against electricity and against fire. **Forgeplate's Bludgeoning DR +2** and **Hornstone armour's +1** apply.
- **Giantbone:** +1 to a weapon's Armour Rending whatever it had; shields double their HP.
- **The Targe's Shield Bash** may deal slashing. **The Ashrake** has Range 80.
- **A Partial is a Failure where none is printed** (the core rule): Staggering's save, and Steel Advance, which until now pushed nobody on a Partial.
- Not built: Iron Fang in both groups (a wide core change, awaiting approval).
- verify-block10a 87, mutate-block10a 309; Blocks 1 to 9 re-run.

## 0.14.0 — 7 December 2026

Block 10a: Chapter 6's gear, as ruled by Graham on 7 December 2026 (`docs/ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`). Needs TRG Prime 3.721.25, unchanged. Harness only: not yet run in Foundry.

- **Four new packs:** 31 weapons, 15 armours, 5 shields, 12 goods and tools, built from the book's own table cells.
- **Eight special materials** registered with the core: Arcanium, Blackiron, Bloodiron, Giantbone, Graveloom, Hornstone, Starforged Bronze, Stormheart Steel.
- **Weapon traits:** Brutal (+2 damage, never doubled with Bruiser's), Frostforged and Stormlash (1 secondary damage), Staggering (a save after a Serious or Deadly critical), Adaptive (a 1 AP basic action).
- **Item bonuses** on armour, shields and goods as ticked rows or tick boxes on their own checks.
- Twelve readings await confirmation; see the release notes.
- verify-block10a 82, mutate-block10a 282; Blocks 1 to 9 re-run.

## 0.13.2 — 6 December 2026

As ruled by Graham on 6 December 2026. **Needs TRG Prime 3.721.25.** Run in Foundry as GM.

- **Armour Lock** is checked again once its targets are final, after the cast's own target picker (core 3.721.25, `registerCastTargetRefusal`).
- A Partial on a basic save stays as it is ("leave them as they are").
- verify-block9 72, mutate-block9 180; Blocks 1 to 8b re-run.

## 0.13.1 — 6 December 2026

Repairs from the live test of 0.13.0 (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.13.0.md`). Needs TRG Prime 3.721.24, unchanged. Run in Foundry as GM and, for Interposing Veil, as the player.

- **Bulwark Line's question** is now asked: 0.13.0 looked for a weapon mode a Strike's check never carries.
- **Interposing Veil** says which range warp reaches the ally.
- **Riven Ground's +4 PP warp** carries Graham's wording: formidable terrain.
- verify-block9 70, mutate-block9 177; Blocks 1 to 8b re-run.

## 0.13.0 — 6 December 2026

Block 9: the eight Grimoire spells of no class, as ruled by Graham on 6 December 2026 (`docs/ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK9.md`). **Needs TRG Prime 3.721.24.** Harness only: not yet run in Foundry.

- **Armour Lock, Concussive Wave, Grasp of Steel, Riven Ground, Steadfast Heart:** the core's own spell rows, with their warps.
- **Armour Lock** is refused for a target without equipped Medium or Heavy armour.
- **Bulwark Line:** the wall is placed; a missile or thrown weapon Strike is asked whether it crosses (−2).
- **Interposing Veil:** offered to an ally-caster in range before the attack is rolled; +2 status to DB against that attack.
- **Siegehammer:** cast at an object; the card gives the attack total, the damage and the DR ignored for the GM.
- **Corrected:** Riven Ground has two warps (the audit listed two of Shield Other's as well).
- verify-block9 68, mutate-block9 174; Blocks 1 to 8b re-run. See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.13.0.md`.

## 0.12.1 — 6 December 2026

Repairs from the live test of 0.12.0 (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.12.0.md`). Needs TRG Prime 3.721.22, unchanged. Run in Foundry as GM and, for Warding Tip, as the player.

- **Perfect Hunter's kill** sets the system's "dead", not its defeated mark ("dying").
- **Warding Tip and Veil Counter** put the user's targets back after their Strike.
- **Leverage the Blade and Smash & Grab** are not offered on a reaction's own Strike.
- "Undetected" stays as the button; the readings are confirmed (Graham, 6 December 2026).
- verify-block8b 65, mutate-block8b 98; Blocks 1 to 8 re-run.

## 0.12.0 — 6 December 2026

Block 8b: the 20 archetype feats (Chapter 5), as ruled by Graham on 6 December 2026. **Needs TRG Prime 3.721.22.** Run in Foundry on 6 December: see 0.12.1.

- **20 class feats** of Bruiser, Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm Disciple, each needing its archetype: `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.12.0.md`.
- **Graham's text:** Mobile Thrower is a stance; Perfect Hunter's Failure is 1 HP, its Fumble 0 HP and dying, its Blunder a kill, each confirmed by the GM.
- **Through TRG Prime 3.721.22:** a thrown weapon that returns (Returning Strike, Returning Stance); thrown Strikes that provoke nothing (Mobile Thrower); a critical raised and its damage voided once known (Pressure Point Mastery, Ambush Predator, Pitfighter's Precision); Longarm Disciple's +1 offered on a reaction's attack only.
- **"Undetected"** is declared with Ghostwood Stalker's button, which now marks the turn.
- verify-block8b 62, mutate-block8b 93; Blocks 1 to 8 re-run.

## 0.11.2 — 5 December 2026

Graham's rulings on the live test's questions (5 December 2026). **Needs TRG Prime 3.721.21.** Run in Foundry as GM and as the player: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.11.2.md`.

- **Reactive Rage and Invoke Mindless Rage are Trained**, as Invoke Rage is: refused without a rank in Mental Focus.
- **Silent Flow** is asked when the GM sets a check's DC after the roll too (TRG Prime 3.721.21's `lateDC`).
- **Inspiring Tale** is exempt from the Spell Concentration check on damage (TRG Prime 3.721.21's `uninterrupted`).
- A Fumble on either rage still begins it, Confused: no change.
- verify-block8 111, mutate-block8 220; Blocks 1 to 7b re-run.

## 0.11.1 — 5 December 2026

Repairs from the live test of 0.11.0 (`docs/ECHOES_OF_STEEL_LIVE_TEST_0.11.0.md`). Needs TRG Prime 3.721.20, unchanged.

- **Mindless Rager:** "Who do I attack?" names and targets the creature picked; a Mindless Rage's end takes all of its temporary HP (60 of 75 were left).
- **Silent Flow** is offered: Iron Veil's marker is read where the core files a stance's flags.
- **Auras wait for the tokens to stop moving:** Knight of the Sacred Order's, Block 7b's stances', and Block 6's formation pass. Foundry V14 animates a token's position, and the passes measured part-way through the move.
- **Carnivaleur's +1 DB** is laid after a turn of 10 feet: the core's answer is `{ feet, apOnMovement }`.
- verify-block8 106, mutate-block8 205; Blocks 1 to 7b re-run. The harness's runner is now asynchronous.

## 0.11.0 — 5 December 2026

Block 8a: the archetypes (Chapter 5), as ruled by Graham on 5 December 2026. **Needs TRG Prime 3.721.20.** Harness only: not yet run in Foundry.

- **23 archetypes** in the Feats pack (every printed one but Gunslinger, which goes with Block 10's firearms) and the **7 abilities they grant** in the Abilities pack: Mobile Strike, Boastful Declaration, Inspiring Tale, Reactive Rage, Iron Veil, Silent Flow, Invoke Mindless Rage.
- **Openings:** Vanguard to Berserkers, Assassin to Bravos, Mastermind to Warlords. Adagio, Bashkar, Marshal and Wildheart open the Bravo's, Berserker's, Warlord's and Beastwalker's feats and offer their class skill.
- **Graham's text:** Marshal's Cha +3; Marshal and Wildheart open to every class but the one they copy; Feral Reprisal's progression +10 ranks in each of Perform and Religion; Dervish at 1st level only; Boastful Declaration a reaction; Primal Rager needs Verdant as your tradition.
- **Through TRG Prime 3.721.20's openings (S1 to S5):** Constable's AP in a surprise round; Hurling Master's thrown Strikes and their cover; Bruiser's improvised weapons; Longarm Disciple's reactions on entering reach and its Shove or Trip; Furious Rager's double fatigue; Reactive Rage and Invoke Mindless Rage begin the core's rage. Dervish's tradition uses the core's class magic.
- **Earlier blocks' code:** Natural Aspect's chooser takes Wildling's manifestations (Block 3); the Bravo's acts, their refocus and Commanding Presence ask Bravura and Tactical Commander (Block 4); Arcane Momentum reads Warstorm (Block 5). Nothing changes for a character without those archetypes.
- **New tool:** `tools/dump-core.mjs` rebuilds the dump of the core's packs the harness reads.
- verify-block8 102 checks; mutate-block8 190 mutations. Blocks 1 to 7b verified and mutated again.
- See `docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.11.0.md` for how each archetype works and the readings taken.

## 0.10.1 — 5 December 2026

Found running 0.10.0 live in the Test world on TRG Prime 3.721.16 (5 December 2026), then run live itself. **Needs TRG Prime 3.721.17**, which repairs D51 (R-0070).

- **Strongbow could never be taken.** Its Weapon Focus (Bow) check looked for the focus on an effect whose parent is named "Weapon Focus"; the core's Weapon Focus lays "Weapon Focus: Bow +1" on the character. It now reads the core's `weaponFocusGroup` flag wherever it is, as the core's own attack does.
- **The stances' follow-ups never saw a stance.** The core files a stance's flags under `flags.trg-prime`, so the module's marker was not where it looked: Bulwark Stance's +2 dodge (and Resolute Ward's) for allies, Valor Stance's +1 luck DB, Ironwall Stance's guard laid again each round, and what goes when a stance ends. The marker is now read where the core puts it (`stanceMarkerOf`).
- **The mount was never found.** Ride Like the Wind's +10 feet for the mount and Defender's Bond's dodge for it read the steed as a uuid; the core's Mount / Dismount records an actor handle. The core's own resolver now finds it.
- **Ride Like the Wind's fourth AP** needs core 3.721.17 (the pool of 4 was clamped to 3 by each actor's maximum).
- **A former mount kept Ride Like the Wind's +10 feet** (and Defender's Bond's dodge) once the mount could be found: nothing took them back on a dismount. The reconcile now clears what a rider laid on a creature it no longer rides, or once the feat is gone (`staleMountEffect`).
- verify-block7b gains five checks that build these from the core's own shapes (58); mutate-block7b thirteen mutations (110).
- **Run live** with 3.721.17, as GM and (the sheet's Use, a move) as the player: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.10.0.md`.

## 0.10.0 — 4 December 2026

Block 7b: the feats of the core's archetypes (Chapter 5) and Strongbow, as ruled by Graham on 4 December 2026. **Needs TRG Prime 3.721.16.** Harness only: not yet run in Foundry.

- **27 feats** in the Feats pack: Aegis (Shielded Interpose, Bulwark Stance, Reactive Bash, Resolute Ward, Aegis of Legend with Legendary Defender), Armour Master (Plate Rebound, Evasive Layering, Ironwall Stance, Hardened by Experience, Integrated Armourist, Fortress Advance, Steelshroud Vitality), Cavalier (Knight's Challenge, Defender's Bond, Hammering Charge, Valor Stance, Ride Like the Wind, Knight's Rally), Vanguard (Adaptive Great Weapon, Encircled Guard, Iron Crossguard, Crushing Leverage, Sweeping Reprisal, Weight Behind the Blow, Eye of the Storm), Archer (Forceful Shot), and the general feat Strongbow.
- **Graham's text:** Strongbow's prerequisite is Str 3; Bulwark Stance raises the shield's DR (printed "CR"); Aegis of Legend carries the Legendary Defender text box; "Armour Master" is one trait and "CONCCENTRATE" is Concentrate.
- **Through TRG Prime 3.721.16's openings (D51 to D61):** Ride Like the Wind's shared 4 AP, neither above 3; Hardened by Experience's lighter armour amendment; Bulwark Stance's shield DB and DR; Ironwall and Valor Stance refusing their forbidden actions; Iron Crossguard's CR against melee; Evasive Layering's DB against ranged and spell attacks; Ironwall's +2 base DR against the first melee attack each round; Knight's Challenge's attack of opportunity on the marked foe moving away; Shielded Interpose's Shield Block for the ally; Strongbow's Strength; Legendary Defender moving a critical onto the Aegis.
- **Automatic:** Resolute Ward, Aegis of Legend, Hardened by Experience, Steelshroud Vitality (Fast Healing, armour DR, CR, its once-a-rest guard), Encircled Guard (recounted as tokens move), Iron Crossguard, Crushing Leverage, Weight Behind the Blow's +2, Forceful Shot, Ride Like the Wind, Hammering Charge's Trip at the Strike's roll, and the stances' allies (Bulwark +2 dodge, Valor +1 luck DB).
- **Use buttons:** Bulwark, Ironwall and Valor Stance, Fortress Advance, Knight's Challenge, Knight's Rally, Adaptive Great Weapon, Eye of the Storm.
- **Offered on screen:** Shielded Interpose, Reactive Bash (the core's Shield Bash, its total the Shove's check), Plate Rebound, Sweeping Reprisal, Defender's Bond, Legendary Defender, Knight's Rally's reroll, Weight Behind the Blow's push (its Fortitude save).
- **By hand:** Integrated Armourist's embedded item; Fortress Advance's following allies; the push itself; Legendary Defender's provoking move; Valor Stance ending on a second Movement action; the Vanguard traits (as the core's Vanguard); Defender's Bond's +2 to Aid Defensive.

## 0.9.3 — 4 December 2026

Graham's answers to the 0.9.1 live test (4 December 2026). Needs TRG Prime 3.721.15, as before.

- **Order of Celerity** grants five times your Charisma in feet of Speed (Charisma 4: +20 feet), in place of the printed Charisma in feet, which the 5-foot grid rounded away. The feat's text carries the corrected sentence and says it is Graham's.
- **Hold the Line** on a move that already provokes: confirmed as it is. The Warlord is offered both the ordinary attack of opportunity and Hold the Line and chooses which to take with the one reaction.

## 0.9.2 — 4 December 2026

Found running 0.9.1 live in the Test world on TRG Prime 3.721.15.

- **Shielding Cape** no longer opens the core's Customise dialog for the cape it lays down (a player saw "Customise Cape (as a buckler)").

## 0.9.1 — 4 December 2026

Graham's answers to 0.9.0 (4 December 2026). **Needs TRG Prime 3.721.15.**

- **Flying Blade** is automatic (core seam D50): while you have a Conviction point, the bonuses your feats and the Bravo's abilities give melee attacks also reach a thrown Strike, and the offers after a melee hit follow a thrown one.
- **Commanding Presence** now spends its Conviction point through the core, so it counts against the round's limit (one point, two with Tactical Fortune).
- The readings listed in 0.9.0's release notes are confirmed.

## 0.9.0 — 4 December 2026

Block 7a: the class feats (Chapter 5), as ruled by Graham on 4 December 2026, from the rulebook **V1.5**. **Needs TRG Prime 3.721.14. Harness only: not yet run in Foundry.**

- **65 class feats** in the Feats pack: the 56 of the five Echoes classes and the 9 general class feats (Q1). Frenzied Attack and Guarding keep Block 1's documents, so the Norsca and Royal Guard backgrounds still grant them. Each carries the book's words and a line saying what the module does.
- **Graham's text:** Pack Instinct is **Pack Mentality** (Q2); Steel Advance's last row is the Blunder (Q3); Fortunate One (Q4) and Furious Resilience (Q7) carry his new sentences; Commanders Orders may be taken again, one order each time (Q11).
- **The "Existing Feats":** 36 core class feats opened to the five classes (Q12).
- **Gated where the printed line cannot be read by the system:** Very Tough Mudder (BDB +5) and Finesse Thrower (Dexterity at least 1 higher than Strength).
- **Through TRG Prime 3.721.14's openings:** Tactical Fortune's second Conviction point a round; Hold the Line's attack of opportunity on any move in reach (no damage; a critical's with Hampering Strike, every hit's with Anchor the Advance) and its halved movement; Critical Rager's +5 (+10) to the injury roll; Arterial Wound's bleed and Furious Resilience's injury reroll, for a Conviction point; Raging Will's cheaper Revoke Rage and Raging Recovery's 10 minutes (1 for a Berserker); Primal Endurance's halved environmental damage and Exhaustion DC −2; Distance Thrower's −2 a range increment and Finesse Thrower's Dexterity to damage.
- **Automatic:** Determined Rager (rage checks a degree better); Negotiator and Tactical Skill (Commanding Skill reaches further); Very Tough Mudder (mundane; physical at BDB +10); Cloak & Blade; Arcane Bulwark; Cage of Iron; Momentum Dancer's +1; Battle Rhythm; Inspired Bravery and Inspiring Stance (ally auras).
- **Offered on screen:** Fortunate One, Defender, Dodging Panache, Guarding, Mocking Counter, Furious Counter, Steel Advance, Frenzied Endurance, Tactical Presence, Elemental Impact (in Arcane Impact), Beast Shift (in Animal Shift), and the reminders after a Strike or a cast (Clawed Grapple, Menacing Swordplay, Shatter the Guard, Shifting Riposte, Blade Waltz, Flourish of Steel, Bloodlust, Warded Advance, Cataclysmic Follow-Through, Point Blank Devastation).
- **Use buttons:** Echoing Howl, Wild Lunge, Frenzied Attack, Mindless Strike, Raging Will, Rampaging Assault, Shielding Cape, Commanders Insight, Commanders Orders, the three stances, Targeted Strike, Ride By Attack, Sacred Smite, Wound the Advance.
- **By hand:** Flying Blade (core seam D50 proposed), Guarding's damage, Momentum Charge, the mount's move in Ride By Attack, Momentum Dancer's 1d4, Sacred Smite's essence critical, Inspired Bravery's "studied", Dread Stance's frightening, Steel Advance's push.

## 0.8.1 — 4 December 2026

Titan's Grip and Regal Defence automated, on TRG Prime **3.721.13** (D36 and D38, Graham: "Core changes").

- **Titan's Grip:** relative to your size. A weapon two sizes larger than you (Gargantuan, for a Large Mithgarim) can be held in two hands at −2. Press **Use** to hold a weapon one size larger (Huge) in one hand at −2, or back in two with no penalty.
- **Regal Defence:** once your first turn of a combat has started, being Flat-Footed no longer stops your reactions.

## 0.8.0 — 4 December 2026

Block 6: the racial feats (Chapter 5), as ruled by Graham on 4 December 2026, from the rulebook **V1.5**. **Needs TRG Prime 3.721.12. Harness only: not yet run in Foundry.**

- **99 racial feats** in the Feats pack: the five Echoes races', thirteen for the core's Dwarves, Elves, Gnomes and Orcs, and the Lightwoven and Seraphel Heritage feats with the nine feats built on them. Each carries the book's words and a line saying what the module does.
- **Gated where the printed line cannot be read by the system:** "X and Y heritage" is either one (ruled); "Str 2+", "Con 2+", "Wis 2+"; "Lightwoven or Seraphel"; proficiency with shields or bows. Lightwoven and Seraphel are 1st level only and one or the other (ruled).
- **The "Existing Feats":** 33 core feats opened to the Echoes races, with the heritage limits the book prints (Beastman and Half-Ogre for the Akindri, Component Savant for the Numari and Undgar).
- **Automatic:** the plain bonuses and advantages; the Scholar feats' +1 or +2 to every racial specialist skill (ruled); the innate spells, by Focus or so many a day; Harmonious Aura (while allies can see you) and Beacon of Hope (while you are conscious); Armoured Grace's ACP; Imperial Grace's and Noble Grace's targets; Minoth Resilience's HP per level; Mountain Resilience (mundane damage, ruled); Minoth Horns' extra die on a Charge, doubled by Minoth Charge (ruled); Giant's Reach; Mighty Throw; Formation Fighter (Graham's corrected sentence); Oathlocked Protocol; Pulse Conduction; Stone's Embrace; Luminous Recovery.
- **Offered on screen:** Will of Steel and Subroutine Override (a Conviction reroll); Radiant Intercession; Experimental Recovery; Regal Defence's Strike; Clan Shield Discipline; Guardian's Arrow; Blood Debt; Warhorn Instinct; Warded Flesh and Shield Other's shared damage; Angelic Retribution.
- **Use buttons:** Ancient Bloodline (widened by Celestial Bloodline, and by Godly Bloodline to the injury roll of a critical you score), Echoes of the Giants, Wisdom of the Ancients, Beastbond Discipline, Drill Sergeant's Roar, Honourable Legacy, Overcrank, Martial Architect, Makeshift Genius, Break Their Line, Divine Spark, Call of the Wild, Ephemeral Echo.
- **Spells:** Searing Light and Shield Other (Chapter 9, V1.5); Cure (Celestial Resonance), Entangle (Rockbinder) and Concealing Terrain (Sand Veil), the core's spells with the feat's change (ruled).
- **By hand:** Titan's Grip (its core seam is not yet approved), Regal Defence's flat-footed sentence, Iron March, Smoke Walker, Siegebreaker, the terrain halves of Dune Strider and Frost Walker, Gunforge Resonance (Block 10).

## 0.7.2 — 4 December 2026

Found running 0.7.1 live in the Test world on TRG Prime 3.721.11.

- **Arcane Armament** on a weapon whose traits read "-" (none) made "-, Invested". The dash is now read as no traits, and the weapon's own line is given back exactly when the Armament moves.
- **Arcane Brace** cast against a blow its armour then stopped (no HP damage) kept the reduction for the next blow. It now ends with the turn in progress (in an encounter) or six seconds on: the triggering attack only.
- Sundering Pulse's card now says what Off-Target does ("−2 to all attack rolls").

## 0.7.1 — 4 December 2026

Graham's second set of Block 5 rulings, the same day. **Needs TRG Prime 3.721.11.**

- **Arcane Brace** is offered when a physical weapon attack hits you, before its damage. Yes casts it through the system with your reaction (and its warps and Cast a Spell check); the attack's HP damage is then reduced by 4, +2 per +1 PP, after its defences and before your temporary HP. A critical injury and the attack's other effects stand.
- **Bastion Pulse:** those in the area when it is cast keep the DB bonus if they leave it. Its DB warp can be bought twice (+1 to +3), no more.
- **Arcane Footwork's** distance warp can be bought as often as you like, and **Battle Calls'** +4 PP warp twice; no need for the raw PP box.
- **Off-Target counts once.** Sundering Pulse no longer grants an Off-Target ability: it lays Off-Target as an effect under the same name Dirty Trick uses, and neither lays it on a creature already Off-Target.

## 0.7.0 — 4 December 2026

Block 5: the Warmage (Chapter 3) and the six Warmage specialist spells (the supplied Chapter 9, Grimoire), as ruled by Graham on 4 December 2026. **Needs TRG Prime 3.721.10. Harness only: not yet run in Foundry.**

- **The Warmage** in the Classes pack: the book's table, skills, proficiencies, Hit Points and wealth; an arcane, instinctive caster on Charisma. Its repertoire picks and swaps offer only Alteration, Invocation and Warding spells (the system's own repertoire, 3.721.10).
- **Arcane Resolve:** +1 conviction pool and points.
- **Arcane Armament:** press Use, or answer the prompt at each daily preparation, to choose a weapon you are proficient with. It gains the Invested trait and uses an investment slot (ruled), and while it is equipped it is your casting focus: +1 to Cast a Spell checks and a somatic component. Putting it away takes the focus away; choosing another gives back only what the module added.
- **Battle Casting**, applied by the system to spells cast through the Warmage class (the repertoire, and the Warmage specialist spells however learnt; ruled): light and medium armour do not count as prohibited, and Defensive Casting adds +2 instead of +5 while the Armament is in hand.
- **Arcane Impact:** offered after your weapon Strike inflicts HP damage, once a turn: spend up to your class bonus − 1 PP for 1d6 force each. The dice are the Strike's own secondary damage, met by the target's defences as a rune's are (ruled).
- **Arcane Momentum:** a weapon Strike that inflicts HP damage gives +1 circumstance to your next Cast a Spell check; a Warmage spell of PP 1 or more cast with a Success or better gives +1 circumstance to your next weapon attack roll. Each is held once, until the end of your next turn.
- **Specialist Spells:** press Use to choose your 1st-level PP 1 spell (press again to change it). The Specialist Spell feat offers a Warmage the six.
- **The six specialist spells**, in the Spells pack: Arcane Footwork arms your move (10 feet, +5 per warp, no reactions); Bastion Pulse gives you and your allies in the emanation temporary HP and a DB bonus, with its three warps; Battle Calls asks the call for each ally; Rending Shockwave rolls each other creature's basic Reflex save, pushes and knocks prone; Sundering Pulse is refused unless you struck that creature this turn, and rolls its Fortitude save for Off-Target and Stunned. Battle Calls keeps its id.
- **Off-Target** (page 54) is an ability Sundering Pulse grants for its duration: −2 on attack rolls.

**Still by hand in 0.7.0 (all three closed in 0.7.1):** Arcane Brace's damage reduction; Bastion Pulse's DB bonus for an ally who leaves; repeat warps through the raw PP box.

## 0.6.2 — 4 December 2026

Found in Graham's install of core 3.721.9 and module 0.6.1, run live in the Test world.

- **Strategic Mind as a player.** A player cannot set the DC, so the Aid's card waits for the GM's, and the GM sets it on the card. The aid was then never given: the module had already answered "No DC was set … press Use again", which would have rolled and paid a second time. The aid is now given when the GM sets the DC, on the GM's screen; until then the card says the GM sets it.
- **Riposte Flourish and Deadly Reversal** are offered only when you have a melee weapon in hand. With none, accepting spent your reaction and your Signature Act, and the Strike could then only be made from the sheet, without Deadly Reversal's raise.
- **Blade Diversion** ("you spin your weapon … make an opposed weapon attack roll") is rolled with the weapon in hand: your attack with that weapon as a Strike counts it (Finesse, Bravo Weapon Training, the weapon's own bonus and runes, −4 untrained), the best if you hold more than one, −5 against a missile. 0.6.1 rolled your bare attack bonus, without Weapon Training's +4. It is offered only with a melee weapon in hand.
- Two turn changes in quick succession could end the same "until your next turn" effect twice, and the second showed the GM an error. The effect was removed either way; the error is gone.

## 0.6.1 — 4 December 2026

Run live in the Test world on TRG Prime 3.721.9, as GM and as a player (see the test report).

- **Strategic Mind's Aid.** Target a studied ally and press Use on Strategic Mind: Diplomacy (Encourage) is rolled against the DC the ally faces, which the GM sets in the roll dialog (Graham, 4 December 2026), and the Bonus Check Table result (+4 to −2) is given, once, to the ally's next check. An ally not on your Study Target list is refused. Lapses with the encounter, or after a minute outside one.
- Commanding Skill's +2 is not added to this Aid: the book names Aid Defensive and Aid Offensive, and this is neither.


## 0.6.0 — 4 December 2026

The Bravo's reactions and three of its acts, finished through TRG Prime 3.721.9's new openings. **Needs TRG Prime 3.721.9. Harness only: not yet run in Foundry.**

- **Perfect Parry** is offered when a melee attack hits you, before its damage. On Yes the attack misses: no damage, no critical. (0.5.x gave the Hit Points back afterwards and left any injury to the GM.)
- **Blade Diversion** is offered when a melee or missile attack is made against you, before it is rolled. Your opposed roll is made (−5 against a missile), and if the attack would hit and your total equals or exceeds it, the attack misses.
- **Dramatic Flare:** the open-ended d6 is added to your Climb, Escape, Tumble or Swim check and the result is read again. Its Use button is now only for a riding check.
- **Mocking Feint:** the Feint's result is one step higher, and the card applies that row.
- **Deadly Reversal:** the Strike's result is raised a step: a hit is a Minor critical, a Minor a Serious, a Serious a Deadly, and a Deadly adds +10 to its injury roll.
- **Showstopper:** the target is flat-footed to each of your Strikes, so precision dice see it. (0.5.x gave a bonus of the same size instead.)
- **En Garde:** a creature whose move brings it into a square adjacent to you is offered to you as an attack of opportunity. A Step draws none.

**Still by hand:** Strategic Mind's Aid with Diplomacy (waits on a ruling); the weapon drawn after Daring Dash; Tactical Manoeuvre's move; the Showstopper Blunder's attack fumble.

## 0.5.1 — 4 December 2026

Found in the first live run of Block 4 (Test world, as GM).

- **Bravo Weapon Training** did not add to the attack roll, only to damage: the system's attack roll does not carry the weapon's traits, so the rule never matched. The bonus is now given through the system's weapon enhancements, on attack and damage alike.
- **Nimble** was never switched off by medium or heavy armour (the module looked for an item type the system does not have). A helmet, greaves or bracers now count by the tier the system gives them.
- **Warlord's Resolve** raised the conviction pool by Charisma but not the points. The points now rise with it.
- **Riposte Flourish and Deadly Reversal** offered thrown-only weapons for the Strike. Melee weapons only.
- An error in the log when two handlers removed the same spent effect.
- **Bravura Surge** on allies did not end at the end of the Bravo's next turn. It does now.
- **Withdrawn:** 0.5.0's notes said Block 2's turn-bounded effects were not ended when a player advanced the turn. That was wrong. The system ends a turn on the GM's client whoever advanced it, and Block 2 has always handled it; the live run confirmed it. The relay 0.5.0 added for it is removed.

## 0.5.0 — 3 December 2026

Block 4: the Bravo and the Warlord. Needs TRG Prime 3.721.8. **Harness only: not yet run in Foundry.**

- **Two classes** in Echoes of Steel: Classes, each with its 20-level table, proficiencies, class skills, wealth, granted feat and abilities.
- **Signature Act:** one use shared by all eleven acts, reactions included. Each act has its own Use button, refused when the use is spent or you lack the AP. The core's Refocus (Mental Focus) does not offer it.
- **Refocusing it:** Battle Performer rolls Refocus with Perform. Critical Hit (a Serious or Deadly critical) and Killing Blow (the target at 0 Hit Points, unconscious or dead), with an Agile or Finesse weapon, are offered at 0 AP when they happen: not against a creature 3 or more Effective Levels below you, and you may decline (the unaware target). Bravado: press Use on Signature Act and the GM is asked.
- **Daring Dash, Acrobatic Blitz:** a move that does not provoke. Acrobatic Blitz charges 1 AP and its Strike charges the other.
- **En Garde:** +2 circumstance to DB and Reflex saves until your next turn begins.
- **Showstopper:** Perform against the target's Will DC. The target is flat-footed against your attacks (given as a bonus of the same size on your attacks against it) and Distracted (−2 Will saves, to the end of its next turn), or on a Fumble gains +1 on attacks against you until the combat ends.
- **Riposte Flourish, Deadly Reversal, Perfect Parry:** offered on your screen when a melee attack misses you, is resolved, or hits you. Riposte Flourish and Deadly Reversal roll your Strike as the reaction. Perfect Parry gives back the Hit Points the attack took, once a minute.
- **Bravura Surge:** level-based Perform; the allies you targeted gain +1, +2 or +3 luck on all checks until the end of your next turn.
- **Dramatic Flare, Blade Diversion, Mocking Feint:** the dice are rolled and the card says what the GM applies (see below).
- **Bravo's Luck, Nimble, Bravo Weapon Training:** applied for you. Weapon Training is +1 at 5th, +2 at 9th, +3 at 13th and +4 at 17th, and from 5th level makes every Agile or Finesse weapon you own Keen.
- **Warlord's Resolve:** your conviction pool is raised by your Charisma. You regain 1 conviction when an encounter begins; the GM presses Use for any other strategic situation.
- **Commanding Skill:** +2 class bonus on Aid Defensive, Aid Offensive, Command, Demoralise, Encourage, Rally and Tactics.
- **Commanding Presence:** 1 conviction for Rallying Cry (class bonus −1 as a status bonus on each targeted ally's next attack roll or saving throw) or Tactical Manoeuvre.
- **Strategic Mind:** Warfare Lore is added to your specialist skills.

**Still by hand:** the result of a check after Dramatic Flare's die; comparing Blade Diversion's roll with the attack; Mocking Feint's step up; Deadly Reversal's hit-as-Minor and Deadly +10; removing an injury Perfect Parry negated; En Garde's attack of opportunity; Strategic Mind's Aid with Diplomacy; the weapon drawn after Daring Dash.

## 0.4.1 — 1 December 2026

Needs TRG Prime 3.721.8. Animal Shift follows Graham's ruling of 1 December 2026 that an innate spell is cast, warping included, at a PP equal to the character's level. The form's temporary HP now equal your level (they were 0), and warping is what your level leaves above Shape Of The Animal's own 4 PP: none before 5th level, 1 PP at 5th, 2 at 6th. The rule itself is the core's (3.721.8); this release changes the ability's wording and the version it asks for.

## 0.4.0 — 30 November 2026

Block 3: the Beastwalker and the Berserker. Needs TRG Prime 3.721.5. Tested live as GM and as a player.

- **Two classes**, in a new pack, Echoes of Steel: Classes. Each has its 20-level table, proficiencies, class skills, wealth, and grants its feats and abilities when added to a character.
- **Shifting** (Meditation, against your own Level DC). Rolled by pressing Use on Animal Shift or Natural Aspect, never by itself. Critical: 1 AP, and again 10 minutes after it ends. Success: 1 AP, 1 hour. Partial: 2 AP, 1 hour. Failure: 2 AP and nothing else (the Focus use is kept). Fumble: 2 AP, and no further attempt until your next daily preparation.
- **Animal Shift:** choose Agile or Brawn once. On a Shifting result that transforms you, the core's Shape Of The Animal is cast as an innate spell in that shape for 1 hour, at the AP the check gave, with free warping up to your level. Ending any part of the form ends all of it and starts the wait.
- **Natural Aspect:** a bite, claws, Scent, Nightvision, or a climb, burrow or swim speed for 10 minutes, added to the sheet and removed when it ends. Refused while you are in an animal form.
- **Natural Fighter:** your class bonus as a status bonus to attacks and DB, on only while you are in an Animal form.
- **Natural Resolve, Furious Resolve:** +1 conviction.
- **Pain Resistance:** natural DR equal to your Wisdom (minimum 1), following Wisdom as it changes.
- **Unhindered Motion:** +5 ft. status bonus to Speed, rising at 6th, 12th and 18th level.
- Pain Resistance and Unhindered Motion switch off while you wear armour with an Armour Check Penalty, and back on when you take it off.
- **Focused Anger:** your Constitution on Invoke Rage and Revoke Rage checks, ticked for you.
- **Careless Strike:** asked as your turn begins, on the player's screen if they are connected and the GM's otherwise. Your class bonus on all attacks and the same off your DB until your next turn begins. The Use button does the same mid-turn.

## 0.3.1 — 30 November 2026

Graham's decisions of 30 November on Block 2's open points, and what the remaining live tests found. Needs TRG Prime 3.721.5.

- **Diagnose's fumble record is kept in the GM's own browser.** It was a world setting, which every player's browser also holds. A record made in one GM's browser is not seen from another GM's.
- **Dirty Trick needs a free hand.** Refused with both hands full, counted as the core counts hands (a Hand & a Half weapon held in two hands fills both).
- **Momentum Charge is one attack and 1 AP.** Live testing found it charged 1 AP for the check and another for the Strike, and put the Strike at −5 as a second attack. The check now costs nothing by itself and does not count as an attack; the Strike is the action's 1 AP and its attack.
- **Guided Instruction and Immersive Adaptation: a Partial does nothing.** It was treated as a Failure and earned the +2. The book prints no Partial row, and a row it does not print means nothing happens.
- **Anchor Toss** prints your Climbing DC.
- **Unchanged by decision:** Change Grip does not provoke. Similar Skills and the core's languages-from-ranks switch are left for now.

## 0.3.0 — 30 November 2026

The rest of Block 2: Chapter 4's basic actions. Needs TRG Prime 3.721.5. Tested live as GM and as a player.

- **Change Grip**, on every character's Basic Actions: changes a held Hand & a Half weapon's grip. Free the first time each round, 1 AP after; always free outside an encounter. It does not provoke. With this module active the core's Release no longer offers the change and names Change Grip.
- **Defensive Stance** (+1 circumstance to DB) and **Offensive Stance** (+1 circumstance to Attack checks): 1 AP, one stance at a time with the core's one-round wait, ended as any stance is or when you are Stunned.
- **Dirty Trick:** an Attack check against the target's Reflex DC, with the size penalty chosen before the roll. On a Critical or Success the GM chooses the condition and it is removed at the end, or the beginning, of the target's next turn.
- **Tactics** takes the number of allies from the core's hook instead of the chat card.
- **Off-Target** (the book's text box, page 54): an effect giving −2 on all attack rolls, applied for you.

## 0.2.0 — 30 November 2026

Block 2: Chapter 4's skill actions. Needs TRG Prime 3.721.4.

- **Twenty skill actions**, under their skills in the "Choose an Action" list: Social Leverage, Tactics, Diving, Quick Feet, Rolling Out, Momentum Charge, Weightlifting, Anchor Toss, Swinging, Coalition Builder, Strategic Concession, Lip Reading, Signalling, Guided Instruction, Immersive Adaptation, Diagnose, Fatigue Trance, Clarifying Insight, Rage Channeling, Tactical Awareness.
- **Diagnose** (supplied 30 November): rolled blind; the GM is whispered the DC to set (distance worked out) and then the findings. A Critical's +2 shows on the examiner; a Fumble's -2 is kept on the GM's side and reported when the next treatment is rolled.
- **Applied for you:** Tactics' bonus on the allies you choose, Momentum Charge's bonus and dice on the Strike, Clarifying Insight's bonus on the next Recall Knowledge, Social Leverage's +2, Fatigue Trance's change of Fatigued and its hour's wait, Quick Feet's move, Fatigued 2 or Prone on the fumbles that give them.
- **Realistic Language Learning** is a world setting, off by default. The core still gives languages from Linguistics ranks.
- **Not in this build:** Change Grip, Defensive Stance, Offensive Stance and Dirty Trick (the core has no register for a basic action yet), and the Similar Skills reference entry.

## 0.1.2 — 30 November 2026

Three defects found by live testing 0.1.1 in the Test world.

- **Minoth Horns attack was not granted.** The natural attack had the same name as the Minoth Horns ability, and the core grants one item of a name from one source. The attack is now **Horns (Minoth)**.
- **Aelori's +5 feet left the Speed unreadable.** The heritage added to a different key from the one the race sets. It now adds to the same key.
- **Mithgarim Hit Points did not follow the level.** Level is derived from XP, not from the class item; the module now listens for a change of XP.

## 0.1.1 — 30 November 2026

Graham's rulings of 30 November (second set).

- **Mithgarim: +1 Hit Point per level**, not once. The race's effect now follows the character's level; the module updates it when a class level is gained or lost.
- Confirmed and unchanged: the three language rarities; Norsca and Royal Guard grant their class feats regardless of prerequisites; the odd PP costs of the specialist spells.
- Skuldiran: the Speed part is one 5-foot step. Still by hand until core seam D8.
- Harness: `verify-block1` 1183 checks, `mutate-block1` 73 mutations (1240 and 75 by 0.1.2).

## 0.1.0 — 30 November 2026

First build. Block 1: Chapter 2 of Echoes of Steel V1.3. Built against TRG Prime 3.721.2.

- The five races, with ability modifiers, size, Speed, Death State, languages and specialist skills. The Astoriath's Power Point per level is registered with the core.
- The 22 heritages.
- Nine racial abilities. Darkvision and Nightvision are the core's.
- Combat Hardened: +1 racial DB, switched on by the module while Medium or Heavy armour is equipped.
- Minoth Horns as a natural attack granted by the race.
- The 14 backgrounds with their feat, skills, specialist skill and Chapter 6 wealth.
- The 13 feats those backgrounds grant. Frenzied Attack and Guarding are items only until their own blocks.
- Battle Calls (supplied Grimoire) as the Vokh-tar's innate spell. Its effects are by hand until the Grimoire block.
- Three languages registered: Kyraxic, Akiriesh, Arisian.
- Harness: `verify-block1` (1175 checks) and `mutate-block1` (70 mutations, all caught).

Not run in Foundry yet.
