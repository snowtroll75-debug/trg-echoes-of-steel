# Echoes of Steel — Development Log

Module id `trg-echoes-of-steel`. Source: TRG Prime: Echoes of Steel V1.3.

## Session 1 — 28 November 2026: discovery, inventory, preliminary audit

### State found

| Check | Result |
|---|---|
| Core repository | `snowtroll75-debug/trpg-prime`, branch `main`, commit 971e617, version **3.721.2**, clean clone, in step with `origin/main` after a fetch |
| Newer core work not on `main` | Release notes and a live report for **3.721.3** are in the project; `main` is 3.721.2. The read-only sheet fix sits on `fix/readonly-sheet-tabs`. |
| `AGENTS.md` | None in the core repository |
| Existing Echoes of Steel module | **None.** No `trg-echoes-of-steel` repository among the five this session can see; no Echoes of Steel code in the core; no Echoes of Steel document in the project. The core's 3.704.0 notes list "Echoes of Steel" among modules "not run", so an install may exist on your machine. Not checked: no folder is connected. |
| Sister modules read | Inner Tempest 1.1.3 (39763fe), Eldritch Arts 0.18.3 (zip in `incoming/`), Pillars of Faith 0.12.6 (repository; the project's notes go to 0.13.3) |
| Not reachable | Dreams & Shadows, Fiends & Fables Prime, the Codex, the Inner Tempest rulebook |

Nothing was written to any repository. All work is in a new local folder, `trg-echoes-of-steel/`.

### The book

Eight chapters, about 100 pages: Basics; Races & Backgrounds; Classes; Skills & Actions; Feats; Gear; Mass Combat; Magic Items. **There is no spells chapter and no new spell.**

| Content | Count |
|---|---|
| Races / heritages / racial abilities | 5 / 22 / 13 |
| Backgrounds | 14 |
| Classes (Beastwalker, Berserker, Bravo, Warlord, Warmage) | 5, with 36 class abilities and Signature Acts |
| Basic and skill actions, stances, optional rules | 27 |
| Feats | 287: 99 racial, 24 archetype, 118 class, 46 general |
| Special materials | 8 |
| Armour / shields / weapons | 15 / 5 / 31 |
| Goods & tools | 12 |
| Firearms / ammunition and propellant | 10 / 9 |
| Mass Combat rule sections / siege weapons | 10 / 9 |
| Runes / specific items / wondrous items | 19 / 12 / 13 |

582 rows in `ECHOES_OF_STEEL_IMPLEMENTATION_MATRIX.md`. Parsed feat data: `tools/inventory/feats.json`.

### Architecture (decided from the sister modules, to be confirmed in Block 1)

Same shape as Inner Tempest, which the core's regression suite already understands:

- `module.json` with packs that declare `flags["trg-prime"].extends` (races, heritages, backgrounds, abilities, feats, classes, weapons, armour, shields, gear, ammunition, runes, specific-items, wondrous), so every core chooser and grant reads them. No spells pack.
- `packs-source/` JSON, built to LevelDB by `tools/build-packs.mjs`, with fixed ids.
- `scripts/echoes-of-steel.mjs` registering through `game.trgPrime.modules` inside `trgPrime.registerContent`: `registerSourcebook`, `registerClass`, `registerArchetype`, `registerFeatAutomation`, `registerPassiveAutomation`, `registerSkillActions`, `registerRunes`, `registerMaterial`, `registerTraits`, `registerLanguage`, `registerFeatAccess`, and the reaction and offer registers.
- One `verify-blockN.mjs` and `mutate-blockN.mjs` pair per block, checking each item's text against the book extract both ways and driving each rule.
- No attack, damage, casting or advancement code of its own.

### Core dependencies expected (not yet confirmed against the core's code)

These are the places where I expect the core to need a small seam. Each is confirmed or dropped when its block's code is read, and prepared as a separate branch for approval. None is made.

| # | For | Why |
|---|---|---|
| D1 | Beastwalker, Warmage | Two class types on one class (EoS-M2) |
| D2 | Warmage | A repertoire limited to three schools of one tradition; armour not prohibited for one class's spells; a weapon as casting focus |
| D3 | Bravo | Refocus by events and by Perform, for one ability only |
| D4 | Warlord | Conviction regained on entering combat; two new conviction spends |
| D5 | Firearms | Load in AP against a Capacity, propellant consumed with the round, Ballistic doubling AR on non-rigid armour, a misfire table |
| D6 | Mithgarim, Warborn | A Large PC; Large weapons without penalty |
| D7 | Mass Combat | Units, morale and phases: a subsystem with nothing in the core to extend. Most likely a unit sheet or a GM tool; scope to be agreed. |

### Block plan

| Block | Content | Rulings it waits on |
|---|---|---|
| 1 | Module skeleton; races, heritages, racial abilities, backgrounds, their wealth; the 46 general feats | EoS-C3 (Battle Calls) |
| 2 | Chapter 4: actions, stances, Similar Skills, language learning | — |
| 3 | Beastwalker, Berserker | EoS-M2, M3, M10 |
| 4 | Bravo, Warlord | — |
| 5 | Warmage | EoS-C2, M2, M4 |
| 6 | Racial feats (99) | EoS-C3, M8 |
| 7 | Class feats (118) | EoS-M6, M11 |
| 8 | Archetypes (24) | EoS-M5 |
| 9 | Materials, armour, shields, weapons, traits, goods | EoS-C4, M13, M14 |
| 10 | Firearms and ammunition | EoS-C1, M12, M15 |
| 11 | Magic items | — |
| 12 | Mass Combat and siege weapons | scope |

Each block: full audit, your rulings, build, verify and mutate, version bump, zip, live test in the Test world.

### Tests executed

None. Nothing is built, so there is nothing to test. The parsing was checked: feat counts by section, one duplicate name found and confirmed in the text, table counts against description counts.

### Remaining work

Everything from Block 1 on. Version: none yet; the first build will be 0.1.0.

### Open questions for Graham

1. The Inner Tempest rulebook was not attached. Please send it.
2. Where are Battle Calls, Searing Light and Shield Other defined?
3. Is there an Echoes of Steel module already on your machine?
4. The six "Ruling needed" items in the rules audit.

## Session 2 — 30 November 2026: rulings, supplied text, Block 1 built (0.1.0)

### Rulings and supplied documents

Recorded in `ECHOES_OF_STEEL_RULINGS_2026-11-30.md`: Brawler becomes Bruiser (text supplied twice; the second, "As a Bruiser", is the one kept); both class types count; Mindless Rager overrides the rage rules; no module is installed. Three documents supplied and kept in `docs/supplied/`: Weapon Traits (Staggering, Stormlash), the Firearm Fumble and Misfire Table v2, and Chapter 9, Grimoire (16 spells). The book therefore has nine chapters and does have spells.

The Inner Tempest audit is parked: Graham asked why it was needed.

### Repositories re-checked before building

Core `main` still 971e617 (3.721.2) after a fetch; Inner Tempest unchanged. Nothing written to either. `npm install` in the core clone changed `package-lock.json`; restored with `git checkout`.

### Built

| File | Purpose |
|---|---|
| `module.json`, `package.json` | Manifest 0.1.0, seven packs, requires TRG Prime 3.721.0 |
| `scripts/echoes-of-steel.mjs` | Entry point: registration and three item hooks |
| `module/registration.mjs` | Racial PP, three languages, one skill substitution |
| `module/block1-automations.mjs` | Combat Hardened's armour test and switch |
| `tools/content/extract-book-block1.py`, `book-text.json`, `book-text-grimoire.json` | Book text cut from the docx |
| `tools/content/foundation.mjs` | The 65 documents |
| `tools/content/builders.mjs`, `markdown.mjs`, `tools/build-packs.mjs`, `tools/build-zip.mjs` | Taken from Inner Tempest 1.1.3; the spell builder gained `specialist` and `specialistClass` |
| `tools/verify-block1.mjs`, `tools/mutate-block1.mjs` | Harness |

### Design decisions

- **Combat Hardened** is a core `statBonuses` row on an effect that the module enables while Medium or Heavy armour is equipped. No core change.
- **Minoth Horns** is a natural attack in a pack beside the core's companions pack, granted by the race through `grantedWeapons`.
- **Innate heritage spells** set `grantInnate` only. A first draft named a casting ability for each; the book names none, so they were removed and the harness now refuses one.
- **Skuldiran** and **Unshaken Resolve** are by hand: each needs a core seam (D8, D9).
- **Frenzied Attack, Guarding and Battle Calls** are in this build only because a background or heritage grants them. Their rules are automated in their own blocks.

### Defects found and fixed during the build

| Defect | Cause | Fix | Check added |
|---|---|---|---|
| Minoth heritages granted "Slam", which would not resolve | The core resolves `grantedWeapons` in the companions pack; Slam is in the weapons pack | Minoth Horns natural attack in `eos-companions`, granted by the race | Every granted name must resolve to exactly one document |
| Taurin's cantrip would have arrived as an ordinary spell | `spellChoice` is innate only when the entry says so | `innate: true` on the entry | Check and mutation "Taurin cantrip not innate" |
| Invented casting abilities on four heritages | My assumption | Removed | Check and mutation "an invented casting ability" |

### Tests

`verify-block1`: 1175 passed, 0 failed. `mutate-block1`: 70 of 70 caught. Not run in Foundry. See `ECHOES_OF_STEEL_TEST_REPORT.md`.

### Automation of Block 1's 69 matrix rows

A 44, B 10, C 13, D 2. The C and D rows each say why in the matrix.

### Remaining

Blocks 2 to 12, plus the Grimoire as a block of its own (16 spells). Live test of 0.1.0.

## Session 3 — 30 November 2026: second rulings, live test, 0.1.1 and 0.1.2

- **Rulings:** Mithgarim Hit Points per level; language rarities, class feats from backgrounds, Skuldiran's 5-foot step and odd specialist PP costs all confirmed; live testing in Test approved.
- **0.1.1:** Mithgarim's Hit Point line made per level (an effect the module keeps at 1 x level).
- **Install:** Graham's Foundry data is at `C:\FoundryData\Data`. The module folder was written to `modules\trg-echoes-of-steel` (runtime files only: manifest, scripts, module, packs, README, CHANGELOG). The Test world was running TRG Prime **3.721.3**, one version ahead of `main`. Chrome's extension was not connected, so the desktop app's own browser was used.
- **Live test of 0.1.1:** three defects (horn attack skipped for sharing its ability's name; Aelori's Speed on the wrong key; Hit Points following the class item when level comes from XP).
- **0.1.2:** all three fixed, each with a harness check and a mutation; reinstalled with the world shut down; re-tested.
- **Harness:** 1240 checks, 75 mutations, all caught.
- **Lessons for later blocks:** the core grants one item of a name per source, across item types; a heritage's Speed change must use the key its race sets; a character's level is derived from XP, so anything per level listens to `updateActor`; a second background or heritage on one character is refused, so test one at a time.
- **Cleanup:** test characters, folder and 48 chat cards removed. Module left enabled in Test only.

## Session 4 — 30 November 2026: player-side live test of 0.1.2

Graham asked for the player-facing tests before Block 2. Run as PC Tester on 127.0.0.1 beside the Gamemaster on localhost. Everything passed and no code changed: grants, Combat Hardened and the per-level Hit Points all work when the player makes the change; the Taurin and Undgar choosers work for a player; a rolled Will save, Handle Animal check and attack each showed the right conditional in the dialog and on the card. One side effect: the test attack was a natural 20 and damaged ZZ SW Foe Near, which was restored to full. Details in the test report.

**Note for later blocks:** a sheet attack applies its damage to the chosen target. Test attacks should be aimed at a throwaway token, not the ZZ SW creatures.

## Session 5 — 30 November 2026: Block 2 audit

Chapter 4 read line by line against core 3.721.2 (unchanged). `ECHOES_OF_STEEL_BLOCK2_AUDIT.md` written: 25 entries in scope, Shifting and Invoke Mindless Rage moved to Block 3 with their classes, ten rulings asked for (B2-1, 2, 3, 8, 9, 10, 12, 16, 22, 25). Nothing built. The core takes module skill actions through `registerSkillActions` only; whether an Attack-check action and a no-check basic action fit that register is to be confirmed at build.

## Session 6 — 30 November 2026: Block 2 rulings; the core's change of grip

"Yes to all" on the Block 2 audit (recorded in `ECHOES_OF_STEEL_RULINGS_2026-11-30_BLOCK2.md`). Graham also asked whether the core's change of grip works. It does not: Release's "Change Grip Only" posts a card and leaves `system.twoHandedGrip` as it was; the grip can only be set at equip. Confirmed in code and live (Bastard Sword, 1d8 + 4 one-handed, unchanged after Release, 1d10 + 6 after re-equipping two-handed). Test character and four chat cards removed. Core repair proposed, not made. Block 2 build not started.

## Session 7 — 30 November 2026: core 3.721.4, Diagnose, Block 2 skill actions (0.2.0)

- **Core 3.721.4 (R-0057)** built on `fix/release-change-grip`: Release changes a held Hand & a Half weapon's grip; `registerGripChangeRule`; helpers. Installed in the Test world on Graham's word and passed as GM.
- **Diagnose** supplied by Graham and audited (end of the Block 2 audit). His answers: the Fumble's -2 stays on the GM's card; "treat" is the core's six Medicine actions.
- **Block 2 built as 0.2.0:** twenty skill actions through `registerSkillActions`, text cut from the book by `extract-book-block2.py` into `module/block2-text.mjs`. `module/skill-actions.mjs`, `module/block2-automations.mjs`.
- **Found in the core's code:** no register for a basic action, so Change Grip, the two stances and Dirty Trick are not built (D15). The action hook does not carry the chosen ladder rung (D14).
- **Live as GM:** see the test report. Two defects fixed before the build (Tactics' ally limit, Momentum Charge's distance).
- **Lesson:** a file copied into the outputs folder and committed to the PC at once can be the old copy. Wait a few seconds, then check the served file.

## Session 8 — 30 November 2026: core 3.721.5 and the basic actions (0.3.0)

- **Core 3.721.5 (R-0058)** on `fix/module-basic-actions`, on Graham's "Yes on the decision": `registerBasicActions`; attempt listeners may set the cost; the result hook carries the ladder option and is fired, with `noCheck`, for a module's own no-check action. 37 checks, 44 mutations caught, 421 verify files green. Not installed.
- **0.3.0 built against it:** Change Grip, Defensive Stance, Offensive Stance, Dirty Trick (`module/basic-actions.mjs`); Tactics reads the hook. `verify-block2` 410 checks, `mutate-block2` 166 mutations caught.
- **Finding:** Off-Target is undefined (EoS-B2-27).
- **Not live-tested:** 0.3.0 needs 3.721.5 in the Test world, which waits on Graham.
- **Later the same day:** Graham gave Off-Target (text box, page 54) and leave to install. **The pandoc conversion had dropped all sixteen text boxes**; they are now in `supplied/book-text-boxes-v1.3.md` and audit item EoS-X1. Off-Target built as an effect. 3.721.5 and 0.3.0 installed in the Test world; GM and player passes run; one defect fixed (a stance refused by its own action).
- **Lesson:** check a docx for text boxes (`w:txbxContent`) before trusting a conversion of it.
- **0.3.1:** Graham's decisions on the open points; fumble record moved to the GM's browser; Dirty Trick's free hand; every owed live test run; Momentum Charge and the language methods' Partial fixed from what the tests showed.

## Session 9 — 30 November 2026: the three unseen items; Block 3 audit

- Momentum Charge's 3d6, Battle Medic's 1 AP Diagnose and Diagnose with two GMs tested live (test report). With two GMs connected the acting GM was Testing Dude, and the record is lost if that GM leaves.
- **Block 3 audited** (`ECHOES_OF_STEEL_BLOCK3_AUDIT.md`): ten questions. Feral Reprisal and Reactive Rage found to belong to archetypes (Block 8).

## Session 10 — 30 November 2026: Block 3 built (0.4.0)

- Graham's rulings on the Block 3 audit (`ECHOES_OF_STEEL_RULINGS_2026-11-30_BLOCK3.md`): Animal Shift is warped by character level; yes to the rest.
- **Built:** `tools/content/extract-book-block3.py` and `block3.mjs` (two classes, nine abilities), the new `eos-classes` pack, `module/block3-automations.mjs`, registration of the classes, Shifting and three Use buttons.
- **Harness:** `verify-block3` 93 checks, `mutate-block3` 166 mutations. `verify-block1` now counts the new pack and leaves class abilities' conditionals to `verify-block3`.
- **Live:** six defects found and fixed before release (test report). The two that matter for later blocks: an innate copy must not carry the Focus trait, and `trgPrimeTurnEnded` is heard on one client only.
- **Core:** nothing changed. Three findings recorded (D16 to D18).
- **Not done:** no push, no publish. Core branches 3.721.4 and 3.721.5 are still local.

## Session 11 — 1 December 2026: the innate ruling (core 3.721.8, module 0.4.1)

- Graham's rulings on the two open points from Block 3: an innate spell is cast, warping included, at a PP equal to the character's level (the warping comes out of the level); the form prompt's wording is changed.
- **Core 3.721.8** (R-0061) on `fix/innate-cast-at-level`, on top of 3.721.6 and 3.721.7 (the Effective Level work for conjuring, done between). Not installed at the time of writing.
- **0.4.1:** Animal Shift's Foundry note and card say what the cast now is; the module asks for 3.721.8. `verify-block3` 94 checks, `mutate-block3` 168.
- Block 4 audited (`ECHOES_OF_STEEL_BLOCK4_AUDIT.md`).


## Session 12 — 3 December 2026: Block 4 built (0.5.0)

- Graham's nine answers recorded in `ECHOES_OF_STEEL_RULINGS_2026-12-03_BLOCK4.md`. The audit's claim that class bonuses do not stack was wrong and is corrected there.
- `tools/content/extract-book-block4.py` cuts both classes, the eleven acts and Distracted from the book; `tools/content/block4.mjs` builds two classes and twenty abilities (98 documents in 8 packs).
- `module/block4-automations.mjs`: the decisions as pure functions, three skill actions (Showstopper, Bravura Surge, Battle Performer), fifteen Use buttons, the Strike offers, the passives kept in step. `tools/content/extract-core-block4.mjs` copies the core's Refocus for Battle Performer.
- Design points: the Signature Act item has no Focus trait, so the core's Refocus never offers it; Keen goes through the core's weapon-trait declaration; a Strike seen on one client is passed to the others over the module socket so the right player is asked.
- **WRONG, withdrawn 4 December (see Session 13):** ~~Block 2 defect found and fixed:~~ `onTurnEndedB2` ran only on the acting GM's client, and the core fires `trgPrimeTurnEnded` only where the turn was advanced, so a player ending their turn ended nothing. The turn is now relayed to the acting GM.
- Harness: `verify-block4` 155 checks, `mutate-block4` 261 mutations, all caught. Blocks 1 to 3 re-run: 1406, 420 and 94 checks; 75, 186 and 168 mutations.
- Seven core seams proposed (D19 to D25). No core change made.
- **Not installed and not run in Foundry.** Core 3.721.8, which this needs, is not installed either.

## Session 13 — 4 December 2026: Block 4 live, 0.5.1

- Graham: "Yes to all" (install and live-test; Rallying Cry lapses at the encounter's end; build seams D19 to D25 in the core). He had already installed core 3.721.8 and 0.5.0; both matched the builds.
- Live as GM and as a player. Six defects, all fixed in 0.5.1: Weapon Training missing from the attack roll (now a weapon enhancement); Nimble never switched off (item type `armour`); Warlord's points not following the pool; thrown weapons offered for a reaction Strike; a double-delete error; Bravura Surge not ending on allies.
- **Withdrawn:** Session 12 said Block 2's turn-bounded effects were not ended when a player advanced the turn. Wrong. The core fires `trgPrimeTurnEnded` on the acting GM's client whoever advances. The relay added for it is removed. I had not checked the core's own comment.
- Why the harness missed three of them: its fixtures were my assumptions (an item type, a conditional's context), not the core's data. 0.5.1's checks read the core's armour pack and the core's weapon-enhancement function.
- Seams D19 to D25: approved, not started.

## Session 14 — 4 December 2026: core 3.721.9 and 0.6.0

- Core seams built on `fix/echoes-block4-seams` as 3.721.9 (R-0062): five of the seven. D21 turned out to need none (the check reaction's `miss` answer already existed; I had not read `registerCheckReaction`'s contract before proposing it). D24 needs a ruling.
- 0.6.0: Mocking Feint, Deadly Reversal, Dramatic Flare, Showstopper, En Garde, Perfect Parry and Blade Diversion moved onto the core's seams. Perfect Parry and Blade Diversion are check reactions asked of the defender's player through `askReactor`, their costs paid in reaction steps on that player's client. `stepUp` and `flatFootedWorth` removed from the module: the core does both.
- Harness: verify-block4 171 checks, mutate-block4 315 mutations. Blocks 1 to 3 unchanged in count.
- **Neither 3.721.9 nor 0.6.0 is installed or run in Foundry.** The PC has 3.721.8 and 0.5.1.

## Session 15 — 4 December 2026: 3.721.9 and 0.6.1 live

- Graham: install and live-test, yes; Strategic Mind's Aid "is made against the same DC that the character being assisted is facing. So the GM would assign." Built as a module action against no fixed DC, read on the Bonus Check Table: no core change (D24 closed).
- Installed core 3.721.9 (runtime and document files) and the module with its Abilities pack, with the world shut down; the stale LevelDB log was overwritten empty so Foundry could not replay the old pack over the new one.
- Live as GM and as a player: every 0.6.0 change and Strategic Mind passed. No defect found. Gaps listed in the test report.
- Version 0.6.1: the installed and delivered 0.6.0 differed (Strategic Mind was added after the 0.6.0 zip), so the build was bumped.

## Session 16 — 4 December 2026: Graham's install of 3.721.9 and 0.6.1 tested; 0.6.2

- Graham installed core 3.721.9 and module 0.6.1 from the zips ("All installed, please test"). Spot-checked against the zips byte for byte (system.json, module.json, the 3.721.9 combat and reaction files, the module's code): identical. Foundry reported 3.721.9 and 0.6.1; the page loaded with no errors.
- Live, as GM and as a player, on the four gaps Session 15 left and a re-run of the rest. Passed: Blade Diversion deflecting; Deadly Reversal on a Serious (raised to Deadly) and on a Deadly (+10 on the injury roll); En Garde drawing nothing from a Step and an offer from a move; Dramatic Flare's riding Use.
- **Four defects, fixed in 0.6.2:**
  - Strategic Mind rolled by a player: a player cannot set the DC, so the card waits for the GM's, and the core applies the outcome when the GM sets it, calling `trgPrimeActionResolved` again on the GM's client. The module answered the first call (no degree) with "press Use again" and, with the roll's in-memory note gone, ignored the second. The aid now follows the action's key, on whichever client the degree arrives.
  - Riposte Flourish and Deadly Reversal were offered with no melee weapon in hand; accepting spent the reaction and the use, then asked for a Strike from the sheet, where Deadly Reversal's raise does not apply.
  - Blade Diversion was offered with no weapon in hand, and its "opposed weapon attack roll" was the bare attack bonus (+17), not the weapon's (Weapon Training's +4 missing). Now rolled with the core's `weaponManeuverModifiers` for the best melee weapon in hand, stacked by the core's `applyStacking`: the rows Shove and Trip use for "your attack bonus with the weapon".
  - Block 2's turn sweep did not tolerate an effect already deleted; two turn changes in quick succession showed the GM an error (the effect was removed either way).
- Why the harness missed them: no check followed a late DC from the card (the core's resume path was not read); the reaction Strikes were only checked once a weapon was found; Blade Diversion's roll was checked for its −5, not for what "weapon attack roll" means.
- Harness: verify-block2 421, verify-block4 181; mutate-block2 190, mutate-block4 350, all caught. Blocks 1 and 3 unchanged (1406 and 94; 75 and 168).
- Installed on the PC: 0.6.2's code files and manifest. The Abilities pack there is still 0.6.1's (four descriptions differ); Foundry shows 0.6.1 until the world is restarted. Installing the 0.6.2 zip brings both in line.
- No core change.

## Session 17 — 4 December 2026: Block 5 audit (the Warmage)

- Graham: "Okay please continue". Block 5 begun with the audit, as planned; nothing built.
- Read the Warmage (Chapter 3, pages 26 and 27), the supplied Specialist Spells paragraph and the Grimoire's six Warmage specialist spells, then the core's repertoire, specialist access, casting focus, armour-in-casting, Defensive Casting, conditionals, strike and cast hooks, Flourish and secondary-damage code, before proposing any seam (the lesson of D21).
- Three seams proposed (D26 school-limited repertoire, D27 class-spell casting rules, D28 after-damage secondary packets, the last only if Graham prefers it); EoS-M4 closed by the core's own classes.
- Five questions in `ECHOES_OF_STEEL_BLOCK5_AUDIT.md`. Echoes of Steel 0.6.2 (the four fixes from the install test) is delivered; its zip is not yet installed in full.

## Session 18 — 4 December 2026: Block 5 built (0.7.0) on core 3.721.10

- Graham's rulings: W5-9 (a) the Armament invested automatically, using a slot; W5-12 (a) Arcane Impact through a core seam; W5-17 the six specialist spells built now; W5-18 a specialist spell learnt through the feat is cast through the Warmage class; D26 to D28 built as core 3.721.10 for approval before any install (`ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK5.md`).
- Core 3.721.10 on `fix/echoes-block5-seams` (R-0063): the school-limited repertoire (D26), class casting rules (D27), the strike secondary offer (D28). Local commits only.
- Module 0.7.0: the Warmage, its six abilities, Off-Target as a grantable ability, the six specialist spells (Battle Calls moved from Block 1's list to Block 5, keeping its id). Text cut fresh from the book and the supplied Grimoire by `extract-book-block5.py`.
- Found while writing the harness: the builder gave every area spell `areaTargeting: "all"`, so Bastion Pulse would have reached foes. The builder now takes the field; Bastion Pulse is "allies". Rending Shockwave stays "all" and the core spares its caster (ruling of 2 October 2026).
- Found and proposed, not built: D29 (Arcane Brace's reduction), D30 (Bastion Pulse's membership), D31 (a warp's purchase count). Found in the core and reported: bonus warps sold one purchase too many on 22 core spells. Noted: Off-Target from two sources stacks to −4 (also true of two Dirty Tricks since 0.3.0).
- Harness: verify-block5 112, mutate-block5 156; Blocks 1 to 4 rerun (one mutate-block4 anchor moved to 3.721.10).
- Nothing installed, pushed or published.

## Session 19 — 4 December 2026: D29 to D31 (core 3.721.11), 0.7.1, live, 0.7.2

- Graham: D29, D30, D31 "Yes please"; the core's bonus-warp count "Leave it"; Off-Target counts once "Yes"; install and live-test "Yes".
- Core 3.721.11 on `fix/echoes-block5-seams-2` (R-0064): a declared one-blow damage reduction after the defences and before temporary HP; a live emanation row that freezes its members; a warp's own `maxTimes`. A harness run's LevelDB churn in the core's spells pack had been committed and was put back as 3.721.9 shipped it.
- Module 0.7.1: Arcane Brace cast through the core from a check reaction's question to the defender, its row laying the reduction; Bastion Pulse's row frozen; warp counts; Off-Target a declared effect keyed as Dirty Trick's, counted once; the Off-Target ability removed.
- Installed both and ran them live as GM and player. Three defects, fixed in 0.7.2 and re-run: the Armament on a "-" trait line; an unspent Arcane Brace waiting for the next blow; Sundering Pulse's silent Off-Target line.
- Installing 0.7.2's Spells pack, `game.shutDown()` waited on a confirmation (another user was connected) and the first copy went in with the world still running. It was shut down properly and the pack written again; all eight packs then loaded with their counts.
- Nothing pushed or published.

## Session 20 — 4 December 2026: Block 6 audit, rulings, build (0.8.0) on core 3.721.12

- Audit of Chapter 5's 99 racial feats and the "Existing Feats" lists against the core's prerequisite parser, feat access, conditionals, auras, weapon rules, trade-offs, reactions and innate grants (`ECHOES_OF_STEEL_BLOCK6_AUDIT.md`). Eight seams proposed (D32 to D39).
- Graham's rulings (`ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK6.md`) with the rulebook **V1.5**: "X and Y heritage" is either one; the missing spells now printed (Searing Light, Shield Other); Radiant Intercession grants Shield Other; Godly Bloodline's edge when you inflict a critical; Titan's Grip's sizes; the standard degrees where none is listed; Formation Fighter's corrected sentence; Armoured Grace once. D32, D33, D34, D35, D37 and D39 approved; D36 and D38 not.
- V1.5 diffed against V1.3: the Grimoire is printed and agrees with the supplied text bar two commas; the other changes are built already or belong to later blocks; the text boxes changed only in page numbers.
- Core 3.721.12 on `fix/echoes-block6-seams` (R-0065). A harness run's LevelDB churn had been committed again; put back as 3.721.11 shipped it, and the packs are now cleaned before every commit. Seventeen pinned anchors moved; `mutate-block8-core`'s had been stale since 3.721.11; `verify-fixes-3721-11` D2 read any mention of R-0064 and now reads its heading.
- Module 0.8.0: the 99 feats, 5 spells, 33 openings, 18 gated prerequisites, 22 Use buttons, the check reactions and reaction steps. Text cut fresh from V1.5 by `extract-book-block6.py`; the core's three spells by `extract-core-block6.mjs`.
- Found while writing the harness: Shield of Faith is "Shield Of Faith" in the core; the Exhaustion check opens no dialog (Giant's Endurance's half by hand); Angelic Retribution and Wisdom of the Ancients used helpers the core does not have, and now use `basicSaveHit`, `innateSaveDCFor` and `assembledCastingDC`.
- Harness: verify-block6 116, mutate-block6 106; Blocks 1 to 5 rerun. Core: verify-fixes-3721-12 32, mutate-fixes-3721-12 48, the battery and 35 mutation files.
- Nothing installed, pushed or published.

## Session 21 — 4 December 2026: D36 and D38 (core 3.721.13), 0.8.1, installed and live

- Graham: install and live-test "Yes please"; D36 and D38 "Core changes"; asked for a reminder of R6-Q5 and why three core spells are copied (answered; R6-Q5 still to confirm).
- Titan's Grip read relative to the wielder (a Large Mithgarim gains nothing from Large one-handed and Huge two-handed); Graham told so, and that it is a one-line change if he meant otherwise.
- Core 3.721.13 on `fix/echoes-block6-seams-2` (R-0066): the oversized grip, and reactions while Flat-Footed after the first turn. Battery 429; eleven mutation files on the changed code.
- Module 0.8.1: Titan's Grip declares the grip and has a Use button; Regal Defence declares the waiver. verify-block6 119, mutate-block6 115.
- Installed both and ran them live as GM and player (see the test report). No defect found.
- Nothing pushed or published.

## Session 22 — 4 December 2026: Block 7 audit, rulings, D40 to D49 (core 3.721.14), build (0.9.0)

- Block 7 audited (118 class feats in V1.5, 36 "Existing Feats"); Graham's twelve answers recorded in `ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md`. Block 7a is the 65 Echoes and general class feats; the 26 core-archetype feats are 7b; Echoes archetype feats go to Block 8.
- Core 3.721.14 on `fix/echoes-block7-seams` (R-0067): D40 to D45 and D47 to D49. Battery 430 pass; verify-fixes-3721-14 27, mutate-fixes-3721-14 45.
- Module 0.9.0: the 65 feats, the 36 openings, `module/block7-automations.mjs`, and Beast Shift, Battle Rhythm, Elemental Impact, Duellist's Swagger, Tactical Withdrawal and Mocking Counter written into Blocks 3, 4 and 5. verify-block7 72, mutate-block7 108; Blocks 1 to 6 re-run.
- Readings taken where the book is silent are listed in the release notes for Graham. Flying Blade needs a new seam (D50, proposed). Found: Commanding Presence's Conviction spend skips the core's per-round rule (not changed).
- Not installed; not run in Foundry. Nothing pushed or published.

## Session 23 — 4 December 2026: D50 (core 3.721.15), 0.9.1 and 0.9.2, installed and live

- Graham: install and live-test "Yes"; D50 "Please do it"; the 0.9.0 readings confirmed; Commanding Presence's Conviction "Yes please".
- Core 3.721.15 on `fix/echoes-block7-d50` (R-0068): `thrownAsMelee`. Battery 431; verify-fixes-3721-15 16, mutate 19.
- Module 0.9.1: Flying Blade declares it; the attacker's feats read `meleeBenefits`; Commanding Presence spends through the core.
- Installed both (core over 3.721.13; the feats pack swapped with the world shut down) and ran them live as GM and player (`ECHOES_OF_STEEL_LIVE_TEST_0.9.1.md`). One defect: Shielding Cape opened the core's Customise dialog. Fixed as 0.9.2, installed, seen live.
- Two questions for Graham: Order of Celerity's feet; Hold the Line beside an ordinary attack of opportunity.
- Nothing pushed or published.

## Session 24 — 4 December 2026: Graham's two answers (0.9.3)

- Order of Celerity: "Should be Charisma x5 in feet". Built: `celeritySpeedBonus(charisma)` is Charisma × 5 (never negative), and Commanders Orders' text carries the corrected sentence (`TEXT_FIXES_7`). verify-block7 76 (new 4.8b), mutate-block7 120 (five new); Blocks 1 to 7 verified and Blocks 1 to 6 mutated again.
- Hold the Line beside an ordinary attack of opportunity: "Should have the choice of which to use." Already the core's behaviour (two offers, one reaction); recorded, not changed.
- Not installed; not run in Foundry. Nothing pushed or published.
- Graham: test 0.9.3 "Yes lets test it". Installed in the Test world and run as GM: Order of Celerity gave +20 feet at Charisma 4 (30 → 50), 1 Conviction spent; the feat's text shows the ruling. World restored.

## Session 25 — 4 December 2026: Block 7b audit, rulings, D51 to D61 (core 3.721.16), build (0.10.0)

- Block 7b audited (`ECHOES_OF_STEEL_BLOCK7B_AUDIT.md`): the 26 feats of the core's archetypes. Graham's answers recorded in the Block 7 rulings ("Block 7b"); Strongbow built too (Str 3); Legendary Defender taken from its text box; D60 and D61 approved ("Yes to both").
- Core 3.721.16 on `fix/echoes-block7b-seams` (R-0069): D51 to D61. verify-fixes-3721-16 36, mutate 50; battery 432 pass (in a worktree). D61 runs at the end of the Strike, before its target is recorded, so the pinned lines stay as they were; seven pins and seven mutation anchors re-anchored, with notes.
- Module 0.10.0: `tools/content/block7b.mjs`, `extract-book-block7b.py` (Strongbow, Legendary Defender), `module/block7b-automations.mjs`. verify-block7b 53, mutate-block7b 97; Blocks 1 to 7 re-run.
- Not installed; not run in Foundry. Nothing pushed or published.

## Session 26 — 5 December 2026: 0.10.0 and 3.721.16 run live; 0.10.1 and 3.721.17

- Graham: "Yes please test". Installed 3.721.16 and 0.10.0 in the Test world (the installed core checked to be exactly 3.721.15 first; the feats pack swapped with the world shut down, after Foundry's leftover log was compacted on shutdown).
- Found: Strongbow's gate never satisfied; the stance marker filed by the core under `flags.trg-prime`; the steed read as a uuid; and in the core, D51's pool clamped to each creature's AP maximum. After those, a former mount kept its effects.
- Core 3.721.17 on `fix/echoes-3721-17-mounted-pool` (R-0070): `mountedApAllowance`, recorded by `syncSharedAP` with the value and honoured by the actor's clamp. verify-fixes-3721-17 9, mutate 13; battery 433 pass (the worktree's packs reset after each tool); the mutate tools that touch the mount code re-run.
- Module 0.10.1: `weaponFocusGroupsOf`, `stanceMarkerOf`, `steedHandleOf` with the core's resolver, `staleMountEffect`. verify-block7b 58, mutate-block7b 110; Blocks 1 to 7 verified and mutated again.
- Installed both and ran them live as GM and (the sheet's Use, a move) as the player: `ECHOES_OF_STEEL_LIVE_TEST_0.10.0.md`. World restored. Nothing pushed or published.

## Session 27 — 5 December 2026: Block 8a, 0.11.0 and core 3.721.20

- New chat. The handoff archive unpacked and checked against the handoff note: core `fix/gm-moves-asked` at d146b41 (3.721.19), module 0.10.1, book V1.5. The core dump the harness reads was not in the archive: rebuilt, and `tools/dump-core.mjs` added so it can be again.
- Graham answered the Block 8 audit's eleven questions (`ECHOES_OF_STEEL_RULINGS_2026-12-05_BLOCK8.md`).
- Core 3.721.20 on `fix/echoes-block8-seams` (R-0073): S1 to S5, the thrown fact, the two rage helpers. S6 found already built. verify-fixes-3721-20 34, mutate 46. The version anchors of 94 tools moved, as each release does; verify-chapter6-gear-181-190 and mutate-opportunity-doors re-anchored; the reaction's refund shared by both answers to a provoke (verify-opportunity-doors B6 requires one).
- Module 0.11.0: `extract-book-block8.py`, `tools/content/block8.mjs`, `module/block8-automations.mjs`; Blocks 3, 4 and 5 take what Block 8 lends them through `B3_EXT`, `B4_EXT` and `momentumSpellRows`. verify-block8 102, mutate-block8 190; Blocks 1 to 7b re-run.
- Not installed; not run in Foundry. Nothing pushed or published.


## Session 27, continued — 5 December 2026: 0.11.0 live, 0.11.1

- Graham: "Yes, please install and test." The PC's core files were compared with 3.721.19 (the same); the world was shut down; core 3.721.20 and module 0.11.0 were written (runtime and document files; the Feats and Abilities packs); the world relaunched at 3.721.20 and 0.11.0 with 225 feats and 51 abilities.
- Live as GM and as the player PC Tester (a second client): `ECHOES_OF_STEEL_LIVE_TEST_0.11.0.md`. S1 to S5 passed; no defect in the core. Five defects in the module.
- 0.11.1: `tokensSettled` (Block 6, shared; used by Blocks 6, 7b and 8), `coreRageSettled`, `b8StanceOf`, the token from the range helper's entry, `.feet` of the core's movement answer. verify-block8 106, mutate-block8 205; the runner made asynchronous; Blocks 1 to 7b re-run.
- The repairs were loaded into the Test world and run again. World restored: 19 actors, 2 scenes, 3,240 messages, 122 s, paused, ZZ SW Sweep active. Nothing pushed or published.

## Session 27, continued — 5 December 2026: Graham's rulings on the live test, 0.11.2 and core 3.721.21

- Graham answered the four questions: a core change for Silent Flow's late DC ("Yes"); the two rages need a rank in Mental Focus ("Yes"); a Fumble still begins the rage ("Yes", no change); Inspiring Tale exempt from Spell Concentration on damage ("Exempt it").
- Core 3.721.21 on `fix/check-reactions-late-dc` (R-0074): `lateDC` on a check reaction, `checkReactionsLate` from `onSetDC`; an active spell's `uninterrupted`, `castInnateOnce`'s option. verify-fixes-3721-21 16, mutate 41.
- Module 0.11.2: `mentalFocusTrained`, `untrainedRageRefusal`; Silent Flow `lateDC: true`; Inspiring Tale `uninterrupted: true`; four ability descriptions. verify-block8 111, mutate-block8 220; Blocks 1 to 7b re-run.
- Not installed; not run in Foundry. Nothing pushed or published.

## Session 27, continued — 5 December 2026: confirmations; 0.11.2 and core 3.721.21 live

- Graham confirmed Primal Rager's damage as printed ("Yes that is correct"), Marshal's progression gate ("Yes that is fine"), and the fourteen readings and five observations ("as your suggestion": each stands as built). Recorded in the Block 8 rulings. Nothing from Block 8a is open.
- Graham: "Yes" to installing. Core 3.721.21 and module 0.11.2 written with the world shut down (the Abilities pack with them); relaunched at 3.721.21 and 0.11.2.
- Live as GM and as the player: `ECHOES_OF_STEEL_LIVE_TEST_0.11.2.md`. All three changes passed; no defect. World restored: 19 actors, 2 scenes, 3,240 messages, 122 s, paused, ZZ SW Sweep active. Nothing pushed or published.

## Session 28 — 6 December 2026: Block 8b, 0.12.0 and core 3.721.22

- Graham: "Okay lets move on please". Block 8b audited (`ECHOES_OF_STEEL_BLOCK8B_AUDIT.md`): 20 feats, seven core openings, thirteen readings, six questions.
- Graham's answers recorded in `ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK8B.md`: Mobile Thrower a stance; "undetected" and the GM's confirmation as proposed; Perfect Hunter's results rewritten; "Approve all" for the openings and the readings.
- Core 3.721.22 (R-0075) on `fix/echoes-block8b-seams`: T1, T2, T6, T7. T3, T4 and T5 needed no change.
- Module 0.12.0: `tools/content/block8b.mjs` (text from `book-text-block7.json`), `module/block8b-automations.mjs`; Block 8a lends its Iron Veil and its "undetected" button through `B8_EXT`; Longarm Disciple's box moved to `when.reaction`.
- "Undetected" built as the button's mark for the turn and not as a box on the Strike: a module cannot read the core's tick boxes. Said to Graham in the rulings record.
- verify-block8b 62, mutate-block8b 93; Blocks 1 to 8 re-run. Not installed, not run live.

## Session 28, continued — 6 December 2026: 0.12.0 live, 0.12.1

- Graham: "Yes" to installing; "Leave it as is" for the undetected button; "Yes to all" for the readings.
- Foundry was closed on the PC: the files were written, Foundry started, the Test world joined at 3.721.22 and 0.12.0.
- Live as GM, and as PC Tester for Warding Tip: `ECHOES_OF_STEEL_LIVE_TEST_0.12.0.md`. T1, T2, T6 and T7 passed; no defect in the core. Three defects in the module.
- 0.12.1: "dead" for a kill; `strikeAimedAt` puts the user's targets back; no Leverage the Blade or Smash & Grab offer on a reaction's Strike. Installed and run again: passed.
- One question put to Graham: Flourish on another creature's turn.
- World restored: 19 actors, 2 scenes, 3,240 messages, time 122, paused; the party sheet's collected weapons put back.
- Graham ruled on Flourish: free again each following turn. Core 3.721.23 (R-0076) on `fix/flourish-each-turn`; the module is unchanged.
- Graham: "Yes please test". Core 3.721.23 installed and run live with 0.12.1: passed. Piercing Step and Drunken Footwork's Step were run in it. World restored.

## Session 28, continued — 6 December 2026: Block 9, 0.13.0 and core 3.721.24

- Graham: "okay block 9 please". Audited (`ECHOES_OF_STEEL_BLOCK9_AUDIT.md`): eight spells, five core openings, twelve readings, six questions.
- Graham's answers recorded in `ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK9.md`: Bulwark Line's cover a tick box; Interposing Veil offered before the attack is resolved, as Nimble Dodge and Stone Shield; Siegehammer on unattended objects with the damage left to the GM; Steadfast Heart once a minute for the creature; "Approve all"; "Confirm all as stated."
- Core 3.721.24 (R-0077) on `fix/echoes-block9-seams`: G2, G3 (as Q2 rules), G4. G1 and G5 needed no change.
- Module 0.13.0: `tools/content/block9.mjs` (text from `book-text-grimoire.json`), `module/block9-automations.mjs`.
- An error of mine in the audit found and corrected: Riven Ground was listed with two of Shield Other's warps.
- A defect of mine in the core found by verify-block9 before release: the warp aggregation dropped `terrainMultiplier`. Repaired, with a check and two mutations.
- verify-block9 68, mutate-block9 174; Blocks 1 to 8b re-run. Not installed, not run live.

## Session 28, continued — 6 December 2026: 0.13.0 live, 0.13.1

- Graham confirmed the six readings, and that a surprised creature's skipped turn counts for clearing Flourish. He reworded Riven Ground's warp in the book: "the affected ground becomes formidable terrain instead (select once)". Carried by `TEXT_CHANGES_B9`.
- Graham: "Yes please install and test". Core 3.721.24 and module 0.13.0 written to the PC with the world closed; the Test world relaunched and joined.
- Live as GM, and as PC Tester for Interposing Veil: `ECHOES_OF_STEEL_LIVE_TEST_0.13.0.md`. G2, G3 and G4 passed. Two defects in the module: Bulwark Line's question never asked (the check's mode is "ranged", not the weapon's "missile" or "thrown"); nothing named the range warp that reaches.
- 0.13.1: both repaired; verify-block9 70, mutate-block9 177.
- A fault of the test: every die fixed at one value sent the core's Resonance table round without end; about 2,200 cards, deleted. Later tests fixed a set number of dice only.
- World restored: 19 actors, 2 scenes, 3,240 messages, time 122, paused; the three test creatures, their tokens, the encounter and the spell regions removed.

## Session 28, continued — 6 December 2026: rulings after the live test, 0.13.2 and core 3.721.25

- Graham: a Partial on a basic save stays as it is ("leave them as they are"); Armour Lock's check after the picker, "Yes please".
- Core 3.721.25 (R-0078) on `fix/cast-target-refusal`: `registerCastTargetRefusal`, asked once the targets are final.
- Module 0.13.2: `armourLockTargetRefusal` registered there; the earlier refusal kept.
- verify-block9 72, mutate-block9 180; Blocks 1 to 8b re-run. Not installed, not run live.
- Graham: "Yes please install and test". Core 3.721.25 and module 0.13.2 installed; Armour Lock's three cases run live as GM and passed. World restored: 19 actors, 3,240 messages, time 122, paused.

## Session 29 — 7 December 2026: Block 10 audit, rulings, and Block 10a (0.14.0)

- Audit of Chapter 6 and the Gunslinger written (`ECHOES_OF_STEEL_BLOCK10_AUDIT.md`), seventeen questions. A note of mine from the first read was wrong and is corrected there: the Ashen Glaive's description is its own, not the War Spear's.
- Graham's rulings the same day (`ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`), with the ammunition and propellant rules and two descriptions supplied. Split agreed: 10a gear, then 10b firearms and Gunslinger.
- Block 10a built with no core change. The core already had what it needed: `registerMaterial` with the rune vocabulary by item type, `registerWeaponEnhancement`, item conditionals gated on worn-and-standing, the people's-name step, hit-location coverage.
- Kept out for want of a core field, and said on the items instead: an armour's DR against one damage type, a shield-only HP multiplier, a shield's second bash type.
- verify-block10a 82, mutate-block10a 282; Blocks 1 to 9 re-run. Not installed, not run live.

## Session 29, continued — 7 December 2026: rulings on the readings, 0.14.1 and core 3.721.26

- Graham's nine answers (12:20), recorded in the rulings document with the core rule for a result that is not present. That rule is standing: apply it, do not ask.
- Core 3.721.26 (R-0079) on `fix/echoes-block10a-gear`: typed armour DR on an item and from a material, a shield-only HP multiplier, a material's Armour Rending, a shield's Versatile bash. The fourth property (`weaponArmourRending`) was not among the three openings put to Graham; it was built to give effect to his ruling on Giantbone and is reported to him as such.
- A local commit of mine was amended once (unpushed, made minutes earlier) after `verify-block4-core` caught my AR line breaking its pin. Nothing shared was rewritten. Not to be repeated: a follow-up commit is the way.
- Module 0.14.1: the notes that became rules; the Ashrake's Range 80; Staggering and Steel Advance follow the core rule on a Partial.
- Left for Graham: language learning's Partial (ruling B2-1 against the core rule); Iron Fang in two groups (a wide core change).
- Graham: install and test, "Yes". Core 3.721.26 and module 0.14.1 installed in the Test world and run live as GM (`ECHOES_OF_STEEL_LIVE_TEST_0.14.1.md`); every case passed. World restored: 19 actors, 3,240 messages, time 122, paused. Seen: the core applies a material's weight change to armour and shields only, not weapons.

## Session 29, continued — 7 December 2026: 0.14.2 and core 3.721.27

- Graham (14:34): "Yes to the fourth core property"; Iron Fang in both groups "needs to be built"; language learning on a Partial, "Leave that one"; the weapon weight, "Yes please"; Block 10b, "Yes".
- Core 3.721.27 on `fix/weapon-groups-and-weight`: `module/weapon-groups.mjs` and every group comparison through it (R-0080); a material's `weightPercent` on a weapon's modifiers (R-0081). One verify pin and seven mutation anchors re-seated in a follow-up commit.
- Module 0.14.2: no item changed; the Iron Fang's printed group now means both. Installed and run live.
- A lesson for Block 10b: the core rulebook's text is on disk (`tools/source/rulebook-core-3.7.txt`, `node tools/rulebook.mjs`). Spread, Insulated, Flame Resistant, Exotic and Clumsy are all defined there. Read it before asking.
- The install was first written under a stale page whose session had lapsed, so `game.shutDown()` did nothing and the world was still running; only code and manifests were written, no pack. Rejoined, shut down properly, relaunched. Check `/api/status` after a shutdown before writing.

## Session 29, continued — 7 December 2026: Block 10b, 0.15.0 and core 3.721.28

- Read the core first (the lesson of 0.14.2). The core already had: ammunition that adds Armour Rending and extra damage; magazines; a per-weapon enhancement register; `weaponCategoryAs` on an effect, which makes the audit's H3 unnecessary; the missile fumble table's rows for the foot, the ally and the dropped weapon, which the misfire table shares.
- What it could not do, opened in 3.721.28 on `feat/firearm-openings` (R-0082): a magazine with a Load; a weapon refused; what a reload put in; a loaded stack; rounds not recovered; a fumble table of a weapon's own with `reads` and an ally range; a Fumble DC change, disadvantage when fired engaged and Armour Rending against non-rigid armour from a weapon enhancement; a Strike with its round already spent; a Strike for half damage; a hook for every round spent. verify-fixes-3721-28 64 checks, mutate 98.
- Four existing core pins were kept by shaping the change round them (the fumble table call, the Strike's enhancement line, the ammunition call, the API import); two were re-seated with notes (the enhancement summary's keys; the ally's range).
- Module: `tools/content/extract-book-block10b.py`, `tools/content/block10b.mjs`, `module/block10b-text.mjs` (generated), `module/block10b-automations.mjs`. Block 8's and 8b's makers now take a specification from a later block, so the Gunslinger and its four feats are built from the same book text as the others.
- Propellant is spent per shot by the module on the core's new hook, from the stack chosen at loading; this keeps rounds and charges on the same footing and needs no bookkeeping when a half-full weapon is reloaded with another kind.
- verify-block10b 111 checks, mutate-block10b 360. Older harnesses: version pins moved; Block 1's pack list and counts, Block 7b's and 8's and 8b's scopes (the Gunslinger's items are Block 10b's), Block 10a's foundation anchor.
- A mistake caught by its own mutation run: a commit was chained after a mutation run piped through `tail`, so the chain went on when one mutation had survived. The survivor was fixed in the next commit. A mutation run's exit status must be tested, not its last line.
- Not run in Foundry: awaiting Graham's approval to install.
- Caught on a second reading of the core, before any live run: Trick Shot is "Flourish, Focus", and the core gives a Focus ability with no printed count one use, restored by Refocus (3.665.0). The first build offered Trick Shot every turn. It now needs the ability's Focus use and spends it; One Last Shot's is spent by the core's own Use.
- Scatter Shot's own Strikes are let through the refusal as one shared shot, so it now asks first what would stop an ordinary shot (an interrupted cycle, no propellant).

## Session 30 — 8 December 2026: the firearms run in Foundry, 0.15.1

- Graham confirmed the fourteen readings ("Yes to all readings to confirm") and approved the install and test ("Yes, please install and test").
- Installed core 3.721.28 and 0.15.0 on the PC (runtime files, docs and five packs; the tools folders there are stale and were left alone). Test world only.
- Driven as GM with three cloned level-20 characters on Caves, dice fixed where a result was needed: `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`. Loading, firing, nine misfire rows, Scatter Shot, the five Trick Shots, Deadeye's Discipline, Fan the Hammer and One Last Shot behaved as built.
- Three defects, none a rule: "— null left" on a shot already paid for and a second Attack of Opportunity card for one discharge (both the core's, corrected in a follow-up commit on `feat/firearm-openings`, R-0082), and token names on four of the module's cards (0.15.1, `nameOf`).
- A setup trap, not a defect: a test target left friendly is not an enemy, so "engaged" did not apply until its disposition was hostile.
- 0.15.1 and the rebuilt core were installed and the three corrections seen on one Scatter Shot. World restored to its baseline both times.
- Not run: a player's screen; Incendiary, Crystalline, Synergised; rigid armour; Gunwright; Gunforge Resonance; the misfire rows not listed.
- **As a player (Graham: "Run as PC Tester before moving onto block 11").** PC Tester in a second tab, the GM kept connected in the first. Two tabs share one session cookie: join as the GM first and never reload that tab afterwards. The join form's field has to be set and its own button clicked; a POST of the user's id is refused.
- Record: `ECHOES_OF_STEEL_LIVE_TEST_0.15.1_PLAYER.md`. Also run there, having been "not run" as GM: Incendiary, Crystalline, Synergised, Ballistic against rigid armour, a Ricochet that hits.
- One defect: a Trick Shot's save rolled on the shooter's client. 0.15.2 sends it through the core's `rollSaveFor` with `withCheckModifiers`. Seen corrected live.
- A setup trap that nearly hid it: clones of the ZZ SW characters are owned by PC Tester, so the "GM's creature" was the player's own until its ownership was taken away.
- Eight older automations share the fault and are left for Graham's decision.
- `game.combat` is null for one microtask after an actor update (Foundry's tracker redraw). Test scripts must wait a moment after setting AP.
- **Graham's decisions on the three open points ("fix the decisions please, go with your recommendation on each").** (1) The forced saves are corrected in the core's helper, 3.721.29 on `fix/module-saves-relayed` (R-0083), not in each automation; 0.15.3 needs it and takes Trick Shot's save back to the helper. (2) `game.combat` empty for an instant: traced live with one cloned creature. Foundry's `game.combat` falls back to the *active* combat while the tracker redraws, and the test's encounters were made by `Combat.create` without `active: true`. Activated, the gap is gone. Nothing changed; test scripts must activate the encounter they make. (3) "Saving save": `saveWording` in the core (R-0084).
- A first attempt at that trace reached for a token on ZZ SW Sweep and was stopped before it ran. Those creatures are not to be touched: the trace used a clone on Caves.
- Installed and run with Graham's approval ("Yes, please install and test"): 3.721.29 and 0.15.3, as GM and as PC Tester. Drill Sergeant's Roar (unchanged code) and Pin Shot from the player's screen: the GM's dice, the GM asked, the result back on the player's card. The test encounter was made active this time.
- Caught at install: commit 926afed had taken in a harness run's churn in the core's creature-types pack (journal files only, no data). Put back in two follow-up commits before the zip was rebuilt; the PC's packs were never written.


## Session 31 — 8 December 2026: Block 11 audit

- Graham: "Okay lets move on". Block 11 is Chapter 8, Magic Items: 19 runes, 12 specific items, 13 wondrous items (77 pack items with tiers).
- Read the core first: the rune register and its declarations, the energy runes, specific items as base + quality + material + runes, wondrous abilities as data. The core's own arithmetic was run over each specific item to find what does not add up.
- Audit written: `ECHOES_OF_STEEL_BLOCK11_AUDIT.md`. Ten questions, fifteen readings, six core needs. Nothing built.
- Already ruled and not asked again: a shield's "CR" is its DR (4 December 2026).
- Graham answered all ten the same morning: `ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md`. Checked the six core needs against the core as promised before building: four are already there (the damage-reduction effect of D29, a registered energy rune, Mirror Image left to the table, a wondrous resistance of any type). Two remain, O2 and O4, with their shapes put to him.

## Session 32 — 8 December 2026: core 3.721.30 and Block 11a, 0.16.0

- Graham: "Happy with your rulings". The two core openings (O2, O4) and readings R16 and R17 stand.
- Core 3.721.30 on `feat/rune-item-dr-and-thrown-bash`: a rune's `itemDR` (R-0085) and `thrownBash` (R-0086). Its battery found two older pins held by the first cut (the reach gate's line; an export with no caller); corrected in a follow-up commit, not by loosening the pins.
- Read the core before building: See Invisible is a flag on an effect; the conviction maximum is raised by an effect's change; a wondrous item may carry its abilities itself; the core keeps a timed clock on a creature and writes it through the GM; a rune's button is the core's own and tells a module nothing, but its timer effect can be seen starting and ending.
- Built Block 11a: `tools/content/extract-book-block11.py`, `tools/content/block11.mjs`, `module/block11-text.mjs` (generated), `module/block11-automations.mjs`; two packs; registration and script.
- Three things came out differently from the audit and are said in the release notes: Warding Light is a button, Spellshot needed no core change, Guardian measures its allies at set moments.
- A fault caught before any test: the clocks' keys were written with full stops, which a flag path would have split. The core's own keys use colons; so do these now.
- Harness: verify-block11a 87, mutate-block11a 289. Blocks 1 to 10b re-run with their pins re-seated.
- **Not run in Foundry.** Eight readings and a live test wait for Graham.

## Session 33 — 8 December 2026: Block 11a live, 0.16.1

- Graham: "Okay install and test please. Happy with your readings to confirm."
- Installed core 3.721.30 and module 0.16.0 in the Test world. The first shutdown had not finished when the files were written; nothing was harmed (the new packs were not yet declared to the running world), and the world was shut down properly and relaunched.
- Ran Block 11a as GM and then as PC Tester. Three module faults, corrected as 0.16.1 and re-tested: Feral Fury's Strike was one step down the penalty; Guardian lent the tier written, not the bonus given; the Defender's Charm's refusal read "true".
- Spellshot's dice are not added: the core reads a weapon rule's base dice before the attack's question. Put to Graham as a core repair; not built.
- The harness had passed all three faults. Each was a wrong belief about the core (what `mapFrozen` freezes, what a potency rune gives, what `refused` is), checked as source and not against the core's behaviour.
- World restored: 19 actors, Caves 7, ZZ SW Sweep active with 11, time 122, 3,240 messages, paused, no combat.

## Session 34 — 8 and 9 December 2026: Spellshot repaired, Block 11b built, 0.17.0

- Graham: "Please fix spellshot / Please build Whisperwind with Volley / Please finish testing".
- Core 3.721.31 (R-0087): the weapon rules' base dice are asked again when the Strike hits. The first placement broke three older source pins (`verify-item-fixes-3626-1`, `verify-chapter6-gear-151-160`, `verify-damage-riders`); the code was moved each time and the pins were left as they were. Installed in the Test world; Spellshot II's dice were seen added.
- The items 0.16.0's live test had not seen were run. No new faults.
- Block 11b built as 0.17.0: twelve specific items in one pack that joins the core's `specific-items`. Whisperwind keeps Volley, as asked.
- The Luminous Aegis prints two innate spells and the Cyclone Shield, a shield, four; the core read only the first Spell Effect of an item, and none on a shield. Built as core 3.721.32 (R-0088) on its own branch. It is a new core opening, so it waits for Graham's approval; 0.17.0 needs it and is not installed.
- Two places where the page and the core differ, said and not changed: the Dark Reaver and The Protector get +4 damage from the core's per-die Master bonus where the page prints +2; and the sheet reports the Shield's runes without potency and the Vestments' third rune.

## Session 34, continued — 9 December 2026: 0.17.0 live

- Graham: "1. Yes 2. Leave it as is, the bonus should be to each die rolled 3. Go with your recommendation on each smaller point."
- Installed core 3.721.32 and module 0.17.0 in the Test world. Ran Block 11b as GM and as PC Tester. No module fault.
- Found in the core: Spell Turning asks its question on the caster's screen. The Aegis uses the core's ward, so a player's hero in the Aegis is answered by whoever casts at it. Put to Graham as a core repair; not built.
- World restored: 19 actors, Caves 7, ZZ SW Sweep active with 11, time 122, 3,240 messages, paused, no combat.

## Session 35 — 9 December 2026: Block 12 audit

- Graham: "Okay leave those decisions as GM for now. Lets push on with Block 12". The Spell Turning question stays on the caster's screen.
- Audited Chapter 7 (Mass Combat) and the nine siege weapons: `ECHOES_OF_STEEL_BLOCK12_AUDIT.md`. The core has nothing for units, orders, morale or siege engines. Its vehicles (NPC actors with a flag and their own sheet behaviour) are the pattern proposed.
- Found: 32 of the book's 46 general feats and 4 class feats were never built. Block 1 built only the general feats its backgrounds needed, and nothing reported the rest missing. Eight of these are mass combat feats; the other 28 are proposed as a Block 13.
- Six questions put to Graham. Nothing built.

## Session 35, continued — 9 December 2026: Block 12a built

- Graham: "1. A as recommended 2. As recommended 3. -4, they stack 4. Plus skill 5. Yes 6. Your recommendation on all. Also you will need to build the missing feats." Recorded in `ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md`.
- Cut the 32 missing general feats, Chapter 7 and the siege section from the book into `tools/content/book-text-block12.json`.
- Built 0.18.0: `module/block12-rules.mjs` (the rules, pure), `module/block12-units.mjs` (the unit sheet, the buttons, the combat tracker hooks, the socket), the six mass combat feats. The order texts are the book's exact words; only Reposition cannot attack.
- verify-block12a 79, mutate-block12a 165. The first verify run had one wrong check of its own (24 of 50 soldiers is below 50%, not 25%); the check was corrected, not the rule.
- Not installed. Awaiting Graham's approval for the live test.

## Session 35, continued — 9 December 2026: 0.18.0 live

- Graham: "Yes please test". 0.18.0 installed in the Test world (module only; core 3.721.32 unchanged).
- Two units (Skeleton Warrior, Goblin Warrior) and a commander with four of the feats, on Caves, through three rounds of combat. As GM and as PC Tester (127.0.0.1, a second tab; Chrome was not connected).
- Found and fixed, each installed and re-run:
  - the saves were read at `system.saves`; the core keeps them at `system.combat.saves`;
  - the core stamps its start-of-combat Flat-Footed after creating it, so the module now also listens for the update;
  - "until the end of its next turn" arising on another unit's turn lasted a turn too long;
  - the core offered the Skeleton unit an individual's Attack of Opportunity when the Goblin token moved; such cards are no longer posted between units (no core change);
  - a player's hit sent damage and a rear Morale check together, and the GM's client ran them at once, so a stale check wrote Steady over Shaken; a unit's changes now queue, and each writes only its own fields.
- Indomitable Leader now says its raise on the card and is offered on Regroup (a Morale check).
- verify-block12a 83, mutate-block12a 182; all module harnesses pass on 3.721.32.
- World restored: 19 actors, Caves 7, ZZ SW Sweep active with 11, time 122, 3,240 messages, paused, no combat; PC Tester logged out.

## Session 35, continued — 9 December 2026: Block 12b built

- Graham: "Okay lets move on". Built Block 12b as 0.19.0, to the rulings of the morning (Q4, Q5, R11 to R17).
- `module/block12b-rules.mjs` (pure): the fortification table, the core rulebook's Materials HP & DR table (all nineteen rows, read against the rulebook's own text by the harness), fortification damage and breaches, siege attack rows, refusals and reloads, magic unit categories and area limits, the hero actions.
- `module/block12b-units.mjs`: fortification actors and sheet; the unit sheet's Fortification, Siege engine, Magic unit and Attached hero sections; firing, the Golem's Fist, Siege Engineer's extra attack; Cast as a unit; Champion's Strike and Inspire. It joins the 12a unit through a small way in (`B12_EXT`: sections, actions, Defence rows, turn-end work, attack targets), so 12a's code changed only where a unit reads them.
- Content: the siege table cut from the book into the new pack **Echoes of Steel: Siege Weapons** (it extends the core's gear); the Ballista also a core ranged weapon; Siege Engineer; a line on Siege Savant.
- Found: the core's prerequisite parser does not read specialist-skill clauses ("Siegecraft Lore", "Warfare Lore"), so they never block; Siege Savant has behaved so since Block 1.
- Older pins moved for the new pack and version: verify-block1 (declared packs, counts), verify/mutate-block11b (the foundation line), verify/mutate-block10b and 12a (the feats line), the version lists.
- verify-block12b 70, mutate-block12b 149 (five survivors on the first run were checks too loose; each was tightened); all module harnesses pass.
- Twelve readings (R19 to R30) and a question on 12a's Command Aid, for Graham. Not installed.

## Session 35, continued — 9 December 2026: 0.19.0 live

- Graham: "Please test". 0.19.0 installed in the Test world (module only).
- A crew of Skeletons with four engines and a Siege Engineer commander, Goblins behind a three-section stone wall, a magic unit of ten Fire Primals, and a hero; two rounds; PC Tester fired the Catapult at the GM's wall.
- Found and fixed, each installed and re-run:
  - an engine on a unit counted as the member's load (the core weighs every item): a 2,000 lb catapult made the Skeletons' Defence −1,233; an engine now weighs nothing once a unit crews it;
  - a full fortification re-sized kept its old HP (100 of 600) and the old type's material; it now stays full and takes the new type's material unless one was chosen;
  - the cast form kept the first spell's numbers; it now refills when the spell changes;
  - Bless (Mental) was read as a fear spell; a bonus with no save is Protection;
  - the Golem's Fist refused an operator with neither Siegecraft Lore nor Warfare; it now rolls the d20 alone; Champion's Strike's damage now counts against fortifications too.
- verify-block12b 73, mutate-block12b 161; all 34 module harnesses pass.
- World restored: 19 actors, Caves 7, ZZ SW Sweep active with 11, time 122, 3,240 messages, paused, no combat; PC Tester logged out.


## Session 35, continued — 9 December 2026: 0.19.1, Graham's Block 12b rulings

Graham: "Ballista should have its own bolts"; "Yes Command Aid should be refused in those circumstances"; on R19–R32, "keep all"; the bolts "Bundle of 5: 5 gp, 10 lb".

- `tools/content/block12b.mjs`: BALLISTA_BOLTS (ammunition, the core Bolts (10) shape, `compatibleWeaponGroup` "Ballista", module flag `ballistaBolts`); the Ballista's `ammunitionFamily` "Ballista"; header and description updated.
- `module/block12-rules.mjs`: `aidTurn` on the unit; PLAIN_ORDERS, AID_INSTEAD, `aidRefusal`, `aidGivenNow`; `ordersOpen({ aidGiven })`.
- `module/block12-units.mjs`: `nowStamp()`; the sheet passes `aidGiven`; `commandAid` refuses after a special order this turn and stamps `aidTurn`.
- `module/block12b-rules.mjs`: R19–R32 marked confirmed.
- Harnesses: verify-block12a 2.16b, 4.24c; mutate-block12a +13; verify-block12b 3.2, 3.7, 3.8 changed, 3.14–3.16 new; mutate-block12b +11; verify-block1 leaves the bolts to 12b; version lists take 0.19.1.
- Battery: 34 of 34 pass. Not yet live.

## Session 35, continued — 9 December 2026: 0.19.1 live

Installed in the Test world and run as GM: ten tests, all passing, no fixes needed (`ECHOES_OF_STEEL_LIVE_TEST_0.19.1.md`). Baseline restored.

## Session 35, continued — 9 December 2026: Block 13 audited

Graham: "Ok, please move onto block 13". `docs/ECHOES_OF_STEEL_BLOCK13_AUDIT.md`: Chapter 5 prints 42 general feats; 14 are built; the 28 left are Block 13 (the Block 12 audit's "26" miscounted its own list). The Warlord's Tactical Retreat is not in this block: V1.5 renamed it Tactical Withdrawal and it was built in 0.9.0. Two core seams proposed (C1 a module's AP cost for a core action; C2 a reaction to being Shoved), fifteen readings, seven questions. Nothing built.

## Session 35, continued — 9 December 2026: Block 13 built

Graham's answers to the audit (`ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK13.md`): refund short of a Success; Educated Ear's ranks not implemented yet; Tactical Retreat with Culture or Warfare Lore; Still As Stone (a) and (c); Fixated; seams approved; readings confirmed.

- Core 3.721.33 (R-0089) on `fix/echoes-block13-seams`: `registerForcedMoveReaction` (C2) and `heldChange` on the attempt (C1). verify-fixes-3721-33 18, mutate 21; older pins moved (version arrays, the attempt line's two pins, two declared keeps).
- Module 0.20.0: `tools/content/block13.mjs` (28 feats), `module/block13-rules.mjs`, `module/block13-automations.mjs`; Tactical Awareness's `timeLadderByFeat`; registration and hooks. verify-block13 72, mutate-block13 143; the module battery 36 of 36.

## Session 35, continued — 9 December 2026: 0.20.0 and core 3.721.33 live

Installed in the Test world (after Graham moved the server off TRG V14) and run as GM: 15 tests, all passing (`ECHOES_OF_STEEL_LIVE_TEST_0.20.0.md`). Noted: Brace Against's Weightlifting card reads "Awaiting Difficulty". Baseline restored; Test left running.
