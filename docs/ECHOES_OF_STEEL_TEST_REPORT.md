# Echoes of Steel — Test Report

Module 0.1.2 (Block 1), 30 November 2026.

## Harness (core 3.721.2, `main` 971e617)

| Test | Result |
|---|---|
| `node tools/build-packs.mjs` | 65 documents across 7 packs, compiled |
| `node tools/verify-block1.mjs` | **1240 passed, 0 failed** |
| `node tools/mutate-block1.mjs` | **75 of 75 mutations caught** |
| `node --check` on every `.mjs` | Clean |
| `node tools/build-zip.mjs` | Archive read back: root `trg-echoes-of-steel/`, every pack present |

The harness reads the compiled packs back, checks every printed number against the book text, resolves every grant against the core's packs, and passes each conditional, the Combat Hardened row and the registrations through the core's own code.

## Live, in the Test world (Foundry 14.367, TRG Prime 3.721.3)

Installed to `C:\FoundryData\Data\modules\trg-echoes-of-steel` and enabled in **Test** only. Run as Gamemaster in the Claude desktop app's browser, by creating characters in a `ZZ EoS` folder and adding items from the module's packs, as a drop on the sheet does. Inner Tempest 1.1.3, Eldritch Arts 0.18.3, Pillars of Faith 0.13.3 and the Codex 0.3.8 were active throughout. No console error or warning came from the module.

0.1.1 was tested first and found three defects. 0.1.2 fixes them and was re-tested.

| Check | Result |
|---|---|
| The seven packs load | 5, 22, 14, 9, 13, 1, 1 documents |
| Registration | No problem reported; Astoriath +1 PP per level; Kyraxic, Akiriesh, Arisian registered; Subtle Influence's substitution registered |
| **Astoriath** | Str, Con, Cha +1; Speed 25; Death State 6; PP 1; Leadership; all four heritages apply and remove cleanly |
| **Drazhkarin** | Str, Wis +1; Speed 25; Drazhkarin Lore and Warfare; Iron Discipline, Combat Hardened and the core Darkvision granted, with the Darkvision sense on the sheet; Vokh-tar applies (Mental Focus +1, Battle Calls); the other four apply and remove cleanly |
| **Kyraxi** | Str, Con +1, Cha -1; Speed 30; immune to sleep, disease, poison; Construct trait; Base DR 1; Artifice Lore; all five heritages |
| **Minoth** | Str +2, Con +1, Dex -1, Wis +1, Cha -1; conviction 2; Minoth Lore; **Horns (Minoth)** granted (1d8 bludgeoning, Agile, Finesse, natural); all four heritages |
| **Mithgarim** | Large, token 2 x 2; Death State 6; Giant Lore; the core Nightvision; all four heritages with their resistances and Montarim's poison immunity |
| **Mithgarim Hit Points per level** | +1 at 1st, +2 at 2nd, +10 at 10th, back to +1 at 1st, as XP was changed; brought into step at world load |
| **Combat Hardened** | DB 10 unarmoured; 11 with Chain equipped, shown as "Combat Hardened +1 (race)" in the DB breakdown; 10 when unequipped; 10 in Padded; 11 in Padded and Chain; 10 when the Chain is deleted |
| Innate heritage spells | Battle Calls, Sanctuary, Cloak Of Greying and Shocking Grasp each arrive innate with the Focus trait, and leave with the heritage |
| **Numari** chooser | Use asks for the specialist skill; "Theology" entered and added |
| **Taurin** chooser | Use offers the 24 Verdant cantrips in the world; Guidance chosen, arrives innate with Focus, leaves with the heritage |
| A second heritage | Refused by the core, as for core heritages |
| The 14 backgrounds | Each grants its feat, its three +1 class skills, its specialist skill and its wealth score (Corsair +1 to Wasteland Survivor -2), and removes cleanly. Scavenger's Luck arrives with 1 of 1 daily use. |
| Conditionals, read by the live core from the live character | Iron Discipline: automatic on a fear save, a tick box on a mental save, absent from a skill check. Vokh-tar on Spellcraft. Giant's Resilience +2 racial on a poison save and absent from a fear save. Tactical Advantage and Mounted Archer on attacks. Sand Walker on Survival and not Nature. Rock Climber on Climb. Siege Savant on Crafting. Pathfinder's Instinct automatic on Track and Sense Direction and absent from Subsist. |

### Defects found live and fixed in 0.1.2

| Defect | Cause | Fix | Re-test |
|---|---|---|---|
| The Minoth's horn attack was not granted: "Minoth Horns already granted by Minoth — skipped" | The attack and the ability shared a name; the core grants one item of a name from one source | The attack is **Horns (Minoth)** | Granted |
| Aelori's +5 feet left the Speed unreadable | It added to `movement.land.base` while the race sets `movement.land` | It adds to `movement.land` | Speed 35, back to 30 on removal |
| Mithgarim Hit Points did not follow the level | Level is derived from XP, not from the class item; 0.1.1 listened to the class item | The module listens for a change of XP | See the table |

Each has a harness check and a mutation, so it cannot return unnoticed.

### As a player (PC Tester), 30 November, 0.1.2

Run in a second tab as **PC Tester** (a player, not a GM), with the Gamemaster connected in the first, on four characters the GM created and gave to the player. Nothing in the module changed for this run.

| Check | Result |
|---|---|
| Player adds a race, heritage and background from the packs | Drazhkarin, Greathorned and Royal Guard: modifiers, Speed 25, the three abilities, the Darkvision sense, Guarding, three specialist skills, wealth +1 and the +1 class skills all arrive |
| **Combat Hardened**, player equips and unequips Chain | DB 10, then 11 with "Combat Hardened 1 race" in the breakdown, 10 unequipped, 11 again. The sheet's Defence Bonus read 11. The GM's client saw 11 too. |
| **Mithgarim Hit Points**, player changes XP | +1 at 1st, +10 at 10th, +2 at 2nd; the GM's client saw the same |
| Mithgarim Montarim | Large, 2 x 2 token, Death State 6, Nightvision, immune to poison |
| Minoth | **Horns (Minoth)** 1d8 granted; conviction 2; Crafting +1 |
| **Taurin** chooser, by the player | 24 cantrips offered; Tanglefoot chosen, arrives innate with Focus |
| **Undgar** chooser, by the player | Asks for the specialist skill; "Warfare" added beside Leadership; PP 1, Death State 6, Crafting +2 |
| **A rolled Will save** (Drazhkarin) | The roll dialog lists "Advantage — Iron Discipline — Saving throws against a charm effect", unticked. Ticked and rolled: two d20s (17 and 4), the card marked Advantage, total 18. |
| **A rolled Handle Animal check** (Greathorned) | The dialog lists "Advantage — Greathorned — Handle Animal checks" already ticked. Rolled: two d20s (18 and 6), Advantage, total 19. A Stealth check offers neither. |
| **A rolled attack** with Horns (Minoth), the character holding Tactical Advantage | The dialog before the roll offers "+1 circumstance — Tactical Advantage — The target is already engaged by one of your allies". Ticked and rolled: the attack card lists "Tactical Advantage Circumstance +1". The roll was a natural 20, so the core went on to a critical injury and 3d8 + 2 bludgeoning. |
| Player removes heritage, background, race | The cantrip leaves with Taurin, Tactical Advantage with Mercenary, and the four abilities and the horn attack with the race; modifiers, conviction and specialist skills return to nothing |
| Console | No error or warning from the module on the player's client |

The attack was aimed at **ZZ SW Foe Near** in the ZZ SW Sweep scene, which took 15 damage from the critical. Its Hit Points were put back to 30 of 30; it has no effect or injury left from the test.

### Still not tested live

- Sanctuary, Cloak Of Greying, Shocking Grasp and Battle Calls were seen arriving innate with Focus, but none was cast.
- Giant's Resilience, Iron Discipline's automatic line and Ironvow on a real effect with the Poison, Fear or Emotion trait. They were read through the core's collector on the live character, not rolled against a real poison or fear effect.
- The language manager's handling of the three new languages.
- Regression of the other modules' own features. They were active and nothing failed, but none was exercised.
- **TRG V14** (the campaign world) was not touched. The module is not enabled there.

### Cleanup

The eight `ZZ EoS` characters of the Gamemaster run and the four of the player run, their folder and their chat cards (48 and 16) were deleted; the chat log is back to 2914 messages. PC Tester is logged out and has no character assigned. The module is left installed and enabled in Test. The world was returned to setup and relaunched twice to pick up the module.

## Block 2 (0.2.0), 30 November 2026

### Harness (core 3.721.4, `fix/release-change-grip`)

- `verify-block2`: 381 checks. `mutate-block2`: 116 mutations, all caught.
- `verify-block1`: 1240 passed. `mutate-block1`: 75 of 75 caught.
- Every bonus the block makes is passed through the core's own normaliser and matcher, on the roll it is for and on one it is not for.

### Live, Test world, as Gamemaster (Foundry 14.367, TRG Prime 3.721.4)

Three throwaway characters with tokens on the "ZZ SW Sweep" scene.

| Tested | Result |
|---|---|
| The actions appear under their skills | Diagnose, Social Leverage and Tactics seen under Medicine; the others reached through their own skills |
| Diagnose, 15 ft away, rapid diagnosis | GM card: "Base DC 20; 15 ft away: +2. Suggested DC so far: 22" and the other rows. Roll blind, -4 on the check for the rapid diagnosis, 3 AP. Failure: GM card "Nothing beyond what is readily apparent" |
| Diagnose, Critical | GM card "HP 14 of 30"; effect on the examiner; the +2 is offered pre-ticked on Treat Injury against that patient |
| Diagnose, Fumble | GM card "Misdiagnosis"; nothing on the examiner's sheet; record kept |
| Treat Wounds after the Fumble | GM card: "this check is at -2. Rolled total 2; it counts as 0"; record spent |
| Diagnose with nobody targeted | Refused: "target the creature first" |
| Tactics, 2 allies | -2 on the check; dialog allows 2; +4 DB against the target laid on the chosen ally |
| Momentum Charge, 60 feet | Distance asked; effect carries +4 to the Strike and 3d6 bludgeoning |
| Clarifying Insight | +4 on the next Recall Knowledge, 60 seconds |
| Fatigue Trance | Critical with no fatigue: "nothing to reduce". A second attempt refused for an hour |
| Weightlifting, Fumble | Fatigued 2 laid |
| Quick Feet, Critical | A 30 ft move armed |
| Guided Instruction with the rule off | Refused |
| Rage Channeling while not raging | Refused (by the core) |
| An action needing 3 ranks, with 1 | Refused by the core |

### Defects found live and fixed before the build

- **Tactics read the wrong card** for the number of allies, so the limit was not applied. It now reads the actor's last two cards.
- **Momentum Charge's distance was a ladder**, and the system prints a rung only when it changes the check, so the dice were always 1d6. The distance is now asked after the roll.
- **A test mistake of mine:** my test script chose "ZZ SW Ally" by name and a Tactics effect was laid on it. I removed it at once; no ZZ SW creature holds an Echoes of Steel effect.

### Not tested live

- **As a player.** The GM-only cards reach the GM through the module's socket when a player rolls; that path has not been run.
- **In an encounter:** Tactics ending as the commander's turn begins; AP spent.
- **The Strike after Momentum Charge** (the bonus and the 3d6 on a real damage roll).
- Social Leverage, Tactical Awareness, Rolling Out, Diving, Swinging, Anchor Toss, Coalition Builder, Strategic Concession, Lip Reading, Signalling, Immersive Adaptation, and Guided Instruction with the rule on.
- Battle Medic's two extra time options.

### Cleanup

The three characters, their tokens and their chat cards were deleted (chat log 2914). The hidden Diagnose record was cleared. The world clock reads 96 seconds; I did not note what it read before the tests.

## Block 2, basic actions (0.3.0), 30 November 2026

### Harness (core 3.721.5, `fix/module-basic-actions`)

- `verify-block2`: 413 checks. `mutate-block2`: 174 mutations, all caught.
- `verify-block1`: 1240 passed. `mutate-block1`: 75 of 75 caught.

### Live, Test world (Foundry 14.367, TRG Prime 3.721.5, Echoes of Steel 0.3.0)

Two throwaway characters with tokens on "ZZ SW Sweep", and an encounter of those two only.

**As Gamemaster**

| Tested | Result |
|---|---|
| Basic Actions grid | 36 actions; the four new ones present |
| Release | "To change a weapon's grip, use Change Grip."; no grip rows |
| Change Grip outside an encounter | Grip changed; free |
| Change Grip in an encounter | First of the round free (3 AP stays 3); second 1 AP (3 to 2), card headed "1 AP"; free again next round |
| A Strike after changing to two hands | Damage "1d10 + 6" at Strength 4 (one-handed is 1d8 + 4) |
| Defensive Stance | 1 AP (3 to 2); DB 10 to 11 |
| A second stance the same round | Refused before any cost: "you must wait at least one round" |
| Offensive Stance | Replaces the other; "+1 circumstance — Offensive Stance" pre-ticked on an Attack check |
| Stunned | The stance ends, with a card |
| Dirty Trick, two sizes larger | Attack check against the target's Reflex DC; -4 for size; 1 AP; counted for the multiple attack penalty |
| Dirty Trick, Critical | GM dialog with the four conditions; Off-Target chosen; -2 on attack rolls laid; removed at the end of the target's next turn |

**As a player (PC Tester), with the GM connected**

| Tested | Result |
|---|---|
| Diagnose attempt | The DC card reached the GM, written by the GM's client; the player does not see it |
| Diagnose roll | The player sees "privately rolled some dice ???" and the action's description, no result |
| GM sets the DC, Fumble | The result and the "Misdiagnosis" card are the GM's only; nothing on the player's sheet; the record is kept |
| Dirty Trick by the player, Success | The GM is asked for the condition; Sickened 1 laid and removed at the beginning of the target's next turn |

### Defect found live and fixed in 0.3.0

- **A stance was refused by its own action.** The core already gates an action with the Stance trait on the one-round wait, charges it and stamps the round; the module then asked the core's stance entry to wait and charge again. Entering the stance now adds neither.

### Observations

- **The hidden Diagnose record can be read from a player's browser console.** A world setting is sent to every client. It is not shown anywhere in the interface.
- **Dirty Trick's "at least one hand free"** is printed on the card and not enforced.
- **The player's own outcome card** for a Secret action shows the action's description before the GM sets the DC. This is the core's behaviour for every Secret action.

### Still not tested live

- Tactics inside an encounter (its ending as the commander's turn begins).
- The Strike after Momentum Charge.
- Battle Medic's time options; the eleven card-only skill actions; the language methods with the rule on.

### Cleanup

Characters, tokens, the encounter and chat cards deleted (chat log 2914). The Diagnose record cleared. The encounter moved the world clock from 96 to 108 seconds; I set it back to 96.

## 0.3.1, the tests still owed (30 November 2026)

Harness: `verify-block2` 420 checks; `mutate-block2` 186 mutations, all caught. Live as Gamemaster on TRG Prime 3.721.5, three throwaway characters, one encounter of those three.

| Tested | Result |
|---|---|
| Dirty Trick with a Hand & a Half weapon in two hands | Refused: "you need at least one hand free". Allowed once held in one hand |
| Diagnose with Battle Medic | Options: 1 minute, "Battle Medic: 3 AP (+0)", "Battle Medic: 1 AP (-4)". The 3 AP option charged 3 AP in the encounter |
| Diagnose Fumble, then Treat Wounds | Record held in the GM browser's local storage; nothing in the world's settings; the GM told "it counts as 6"; record spent |
| Tactics in an encounter, 1 ally | 3 AP; +4 Attack against the target on the ally; still there on the ally's and the target's turns; removed as the commander's next turn began |
| Momentum Charge then a Strike | 1 AP in all; no multiple attack penalty on the first Strike; "+4 Momentum Charge" on the attack; on a hit "+2d6 secondary damage, bludgeoning, rolled as its own packet"; the effect spent |
| Diving, Fumble | The book's row and "the GM rolls the damage" |
| Rolling Out, Critical | "Ignore the first 20 points of falling damage" |
| Swinging, Fumble | Prone laid |
| Anchor Toss | Card with the three uses |
| Coalition Builder, Strategic Concession | The book's rows ("No effect." where it prints none) |
| Lip Reading, Signalling | Rolled against 20; the book's rows |
| Tactical Awareness at 1 AP | -5 on the check, 1 AP on the card |
| Social Leverage, 1 hour | +2 on the check; effect with a pre-ticked row for the target and a row to tick for others |
| Guided Instruction, rule on: Partial | Nothing happens |
| Guided Instruction: Failure, then a Critical | +2 effect; "+2 Guided Instruction" on the next roll; "24 weeks of daily lessons"; the effect cleared |
| Immersive Adaptation: Fumble | Four weeks' lockout; a second attempt refused "28 days to go" |

### Found live and fixed in 0.3.1

- Momentum Charge cost 2 AP and counted as two attacks.
- A Partial on a language method was treated as a Failure.

### Not tested

- Momentum Charge's 3d6 on a hit (2d6 was seen); Battle Medic's 1 AP option rolled; Diagnose from a second GM's browser.

### Cleanup

Characters, tokens, the encounter and chat cards deleted (chat log 2914). Realistic Language Learning turned back off. The stale world copy of the Diagnose record setting deleted. World clock set back to 96 seconds.

## 0.3.1, the three items not yet seen live (30 November 2026, 16:45)

Asked for by Graham. Test world, TRG Prime 3.721.5, Echoes of Steel 0.3.1; two throwaway characters.

| Tested | Result |
|---|---|
| Momentum Charge at 60 feet, then a Strike that hit | 1 AP in all (3 to 2). "+4 Momentum Charge" on the attack. "Momentum Charge — +3d6 secondary damage — bludgeoning, rolled as its own packet": 16 bludgeoning (3d6). The effect spent |
| Diagnose with Battle Medic's 1 AP option, in an encounter | "Time spent (Battle Medic: 1 AP) Circumstance -4"; 1 AP charged (2 to 1); result card to the GM |
| Diagnose with two GMs connected (Gamemaster and Testing Dude) | Testing Dude was the acting GM. A Fumble rolled there was recorded in Testing Dude's browser only (Gamemaster's held `{}`). A Treat Injury rolled in Gamemaster's browser brought the "Misdiagnosis" card, written by Testing Dude's client: "Rolled total 18; it counts as 16"; record spent |
| The GM holding the record leaves | A second Fumble recorded in Testing Dude's browser; Testing Dude disconnected; Gamemaster became the acting GM; Treat Injury brought **no** Misdiagnosis card. The -2 is lost, as the 0.3.1 notes say it would be |

### Cleanup

Characters, tokens, the encounter and chat cards deleted (chat log 2914); the record cleared from both test browsers; world clock back at 96 seconds.

## 0.4.0, Block 3: Beastwalker and Berserker (30 November 2026, evening)

### Harness

| Tool | Result |
|---|---|
| `verify-block3` | 93 checks pass |
| `mutate-block3` | 166 mutations, all caught |
| `verify-block1` / `mutate-block1` | 1298 pass / 75 of 75 caught |
| `verify-block2` / `mutate-block2` | 420 pass / 186 caught |

### Live, as GM (Test world, TRG Prime 3.721.5, Echoes of Steel 0.4.0; two throwaway characters, dice forced)

| Tested | Result |
|---|---|
| Adding each class to a new character | Feats and abilities granted (Wild Stride + 4; Combat Awareness, Frenzy + 5). Wealth −1 and 0. Conviction 2 against a plain character's 1 |
| Proficiency, read through the core's profile | Beastwalker: simple and bow yes; martial, exotic, medium armour, shields no. Berserker: simple, martial, heavy shield yes; exotic, medium armour, tower shield no |
| Pain Resistance | Natural DR 2 at Wisdom 2, 4 at Wisdom 4, 1 at Wisdom 0 |
| Unhindered Motion | Speed 35 at 1st; 40 at 6th, 45 at 12th, 50 at 18th (and unchanged at 5th, 11th, 17th) |
| Reinforced Leather (ACP −1) worn, then taken off | Worn: Speed 30, natural DR 0. Off: 35 and 2 |
| Focused Anger | Invoke Rage's dialog: "+3 untyped — Focused Anger — Invoke Rage and Revoke Rage checks", ticked |
| Animal Shift, Success (outside an encounter) | Shape asked once; Shifting DC 15 at 1st level; form dialog offers the one shape; "free warping up to 1 PP (your level)"; no longer-duration warp; form to world time +3600; Bite granted; DB "Natural Fighter +2 (status)"; card says 1 AP; Focus use spent |
| Animal Shift, Critical (in an encounter, as are the rows below) | 1 AP (3 to 2); wait recorded as 600 seconds |
| One part of the form deleted | All seven effects and the Bite removed; Natural Fighter off; lock to +600 s; "you may use it again in 10 minutes" |
| Animal Shift again in the same turn | Refused by the core: "you may only use one Flourish action per turn" |
| Animal Shift, Failure | 2 AP (3 to 1); "The Focus use is not spent"; use still 1; no lock |
| Animal Shift, Fumble | 2 AP; locked "until after your next daily preparation"; refused when tried; the sheet's Daily Preparation cleared it |
| Animal Shift with no Focus use | "expended — Refocus restores it" |
| Animal Shift while in a form; Natural Aspect while in a form | Both refused |
| Warp dialog closed | "The form was not taken… Nothing is spent"; use still 1; no wait |
| Animal Shift at 6th level | Shifting DC 20; "free warping up to 6 PP (your level)" |
| Natural Aspect: Bite | "Bite (Medium)" 1d8, equipped; effect to +600 s; 1 AP; ended: weapon removed, lock to +3600 s |
| Natural Aspect: Climb | Climb 20; ended: 0 |
| Careless Strike, offered at turn start, Yes | DB 12 to 10 ("Careless Strike -2 (untyped)"); attack card "Careless Strike Untyped +2", total 16 on a 10 |
| Careless Strike at the next turn start | Ended and offered again; No leaves nothing |
| Careless Strike from the Use button, then the encounter deleted | Applied; removed with the encounter |

### Live, as a player (PC Tester, owner of both)

| Tested | Result |
|---|---|
| Animal Shift, Success | Whole flow on the player's screen; form taken; Natural Fighter on; 1 AP |
| Bite attack in the form | Card: "Natural Fighter Status +2" |
| Player deletes one part of the form | Whole form removed; lock set |
| GM advances to the Berserker's turn | The offer appears on the player's screen and not the GM's |
| Player advances the turn | Last turn's Careless Strike is ended (by the GM's client) and the offer returns to the player |
| Natural Aspect: Scent | Scent lent; removed when the effect was deleted; lock set |

### Found live and fixed before release

1. **The form was refused** ("no innate uses remain today"). The copy of the spell carried the Focus trait, and the core counts a Focus innate spell's own single use. The copy no longer carries Focus; the ability holds the use.
2. **A refused or cancelled form still spent the Focus use.** Now nothing is spent.
3. **The form was never seen as taken.** The core keeps a form's traits as a comma list; they were read as a list of letters.
4. **A cleared wait stayed on the character,** because Foundry merges a flag object. The flag is now written whole.
5. **Deleting one part of a form left the rest.** The form now ends whole.
6. **The Careless Strike offer never reached a player,** and a player ending a turn left the old strike in place: the core fires its turn hook on one client only. The turn is now passed over the module's socket.

### Not tested

- Natural Fighter's attack bonus as GM (seen as a player). Revoke Rage with Focused Anger (same declaration as Invoke Rage, which was seen).
- Claws, Nightvision, Burrow and Swim (same paths as Bite, Scent and Climb).
- The form and Natural Aspect running out on the world clock, and a wait running out on the clock. The clock was not advanced; the wait was tested by setting its end in the past.
- Brawn shape live (the harness checks it against the core's spell).
- A Careless Strike offer with the owner disconnected mid-encounter.

### Cleanup

Both characters, the encounter and 52 chat cards deleted (chat log 2914); world clock back at 96 seconds (the encounter had moved it to 144); ZZ SW creatures not touched.

**Not mine, left alone:** a "Marilith" token is now on the ZZ SW Sweep scene (11 tokens, was 10), and "Aura of Command (Marilith)" is on ZZ SW Foe Far and ZZ SW Undead, stamped 17:10 UTC today.

## 0.5.0, Block 4: Bravo and Warlord (3 December 2026)

### Harness

| Tool | Result |
|---|---|
| verify-block1 | 1406 passed, 0 failed |
| verify-block2 | 420 checks |
| verify-block3 | 94 checks |
| verify-block4 | 155 checks |
| mutate-block1 to 4 | 75, 186, 168 and 261 mutations, all caught |

Run against the core clone at 3.721.8 (`fix/innate-cast-at-level`).

### Live

**Nothing in 0.5.0 has been run in Foundry.** The PC has TRG Prime 3.721.7 and Echoes of Steel 0.4.0. Neither core 3.721.8 nor this build is installed, pending Graham's leave.

The harness cannot show, and a live pass must: every dialog and card; that the core calls each hook with the fields read here; the reaction offers reaching the right player; effects created on creatures the player does not own; the turn relay; Keen appearing on a Strike; the conviction pool following Charisma; Warfare Lore appearing on the sheet.

## 0.5.1, Block 4 live (4 December 2026)

Test world, core 3.721.8 (installed by Graham, files compared with the build byte for byte), Echoes of Steel 0.5.0 then 0.5.1. Own scene, own actors (a Bravo at 17th level owned by PC Tester, a Warlord at 5th, three foes), all deleted afterwards; ZZ SW Sweep reactivated, world clock set back to 96 s, nothing laid on a ZZ SW creature. Dice forced.

### Harness (0.5.1)

verify-block1 to 4: 1406, 420, 94, 161. mutate-block1 to 4: 75, 186, 168, 278, all caught.

### Live, as GM

| What | Result |
|---|---|
| Classes added; abilities granted by level (Greater at 9th, Heroic at 17th) | Pass |
| Bravo's Luck; Nimble's dodge bonus | Pass |
| Nimble switched off in medium armour | **Failed on 0.5.0** (item type); pass on 0.5.1 |
| Weapon Training on damage | Pass |
| Weapon Training on the attack roll | **Failed on 0.5.0**; pass on 0.5.1 (Class +4 on the card) |
| Keen | The core's own reader answers true for the Short Sword and the Dart, false for the Greatpick. Not visible on a card |
| Showstopper: Critical (flat-footed row, Distracted, clocks) | Pass |
| Battle Performer: Fumble bars it to daily preparation; the bar refuses Battle Performer, Bravado and the acts; daily preparation clears it; a Success restores | Pass |
| En Garde: +2 DB, 1 AP, ends at the next turn's start | Pass |
| Critical Hit refocus: silent against an EL 0 creature; offered against EL 15; Yes restores; No leaves it | Pass |
| Riposte Flourish: offered on a miss; reaction taken; Strike rolled; +1d6 precision packet; dice gone after | Pass. 0.5.0 listed a thrown weapon and logged a double-delete error; both fixed |
| Deadly Reversal: offered when Riposte is declined | Offer seen; its Strike not run |
| Perfect Parry: offered on a hit; 43 Hit Points given back; timed | Pass as built. The hit's critical injury had itself dropped the Bravo to 0 and Dying, which the parry does not undo (seam D21) |
| Daring Dash: armed move, no AP for the move, "No reactions provoked", +1 DB | Pass |
| Acrobatic Blitz: armed move, card | Pass; Strike during it not run |
| Mocking Feint: refused untrained without spending the use; then rolled, card states the step | Pass |
| Bravura Surge: luck bonus on the targeted ally | Pass |
| Blade Diversion: opposed roll with the missile −5 | Pass |
| Dramatic Flare: offered after Tumble; open-ended d6 (6 + 6 + 3) | Pass |
| Bravado, confirmed by the GM | Pass |
| Warlord: Warfare Lore on the sheet; pool follows Charisma | Pass |
| Warlord: points follow the pool | **Failed on 0.5.0**; pass on 0.5.1 |
| +1 conviction as an encounter begins (twice); GM button | Pass |
| Commanding Skill: Class +3 and Class +2 both on Demoralise | Pass |
| Rallying Cry: +2 at class bonus 3, one-shot, gone when the combat is deleted | Pass |
| Tactical Manoeuvre | Pass |

### Live, as a player (PC Tester)

| What | Result |
|---|---|
| Showstopper Fumble: the backfire effect laid on a creature the player does not own; +1 then seen on that creature's attack | Pass |
| Bravado: the GM is asked on the GM's screen | Pass |
| Riposte Flourish: offered on the player's screen only, not the GM's; Strike rolled by the player | Pass |
| Critical Hit refocus offered on the player's screen only | Pass |
| Bravura Surge on an ally ends when the player ends the Bravo's turn | **Failed on 0.5.1 first build**; fixed and re-run: pass |

### Not exercised live

Killing Blow without a critical; Deadly Reversal's Strike; Acrobatic Blitz's Strike; Distracted ending at a turn; class proficiencies; a second player (the Warlord's owner).

### Left on the PC

`module.json`, `module/block4-automations.mjs`, `module/registration.mjs` and `CHANGELOG.md` are 0.5.1. The Abilities pack is still 0.5.0's (the pack was not swapped, to avoid touching a database Foundry had rewritten): the only difference is the Weapon Training row, which the module corrects on each character. Installing the 0.5.1 zip brings the pack in line.

## 0.6.0 (4 December 2026)

### Harness

verify-block1 to 4: 1406, 420, 94, 171. mutate-block1 to 4: 75, 186, 168, 315, all caught. Run against the core clone at 3.721.9 (`fix/echoes-block4-seams`), whose own `verify-fixes-3721-9` (54 checks) and `mutate-fixes-3721-9` (65) pass.

### Live

**Nothing in 0.6.0 has been run in Foundry, and core 3.721.9 is not installed.** The 0.5.1 results above stand for everything 0.6.0 did not change. What 0.6.0 changed and a live pass must show: Perfect Parry's and Blade Diversion's questions reaching the defender's player while the attacker's roll waits; a parried or deflected attack dealing no damage and no critical; Dramatic Flare's die changing the action's applied result; Mocking Feint's higher row being applied; Deadly Reversal's raised result on the card, the injury and the damage; Showstopper's flat-footed on the Strike card; En Garde's offer when a creature moves adjacent.

### Animal Shift under the innate ruling (Block 3; core 3.721.8, module 0.5.1), 4 December 2026, as GM

Owed since 1 December. A 6th-level Beastwalker: the chooser reads "cast at 6 PP (your level) … leaving 2 PP of free warping"; 3 PP of warps is refused and the use kept; with 1 PP the form is cast "at 6 PP (level 6)" and gives 6 temporary Hit Points. Pass. Not run as a player.

## 0.6.0 and 0.6.1 live (4 December 2026), core 3.721.9

Installed in the Test world on Graham's "Yes": the core's 16 changed runtime and document files over 3.721.8 (its 91 changed harness files under `tools/` were not copied; they do not run in Foundry), and the module's files with its Abilities pack, swapped with the world shut down. Foundry then reported core 3.721.9 and module 0.6.0 (0.6.1 differs by its version line and changelog). Own scene and actors (a 17th-level Bravo owned by PC Tester, a 5th-level Warlord, two foes), deleted afterwards; ZZ SW Sweep reactivated, clock back to 96 s, nothing laid on a ZZ SW creature. Dice forced.

### Harness (0.6.1)

verify-block1 to 4: 1406, 420, 94, 177. mutate-block1 to 4: 75, 186, 168, 333, all caught.

### As GM

| What | Result |
|---|---|
| Showstopper Heroic: the core's flat-footed declaration on the Bravo; Distracted on the target, ended at the end of its next turn | Pass |
| A Strike at that creature: "treated as flat-footed (Showstopper) Circumstance +3" on the card | Pass. Against a target with Dexterity 0 and no dodge nothing is lost, so no row, as the core rules it |
| Blade Diversion: asked before the attack is rolled; the opposed roll made; a miss left alone | Pass. A deflection (opposed roll ≥ a hitting total) was not seen live: the forced attacks missed or out-rolled it |
| Perfect Parry: asked after the hit and before damage; "the hit is a miss"; no damage, no injury; timed; not offered again within the minute | Pass |
| Deadly Reversal: a normal hit read as "a Minor critical", with its bonus die and its injury roll | Pass |
| Mocking Feint: "the Failure becomes a Partial" on the card | Pass. Feint has no Partial row, so the card's banner still names the Failure row, which is the system's rule for an empty row |
| Dramatic Flare on Tumble: +15 (6 + 6 + 3) added after the roll, "Fumble becomes Success", and the Success row applied | Pass |
| En Garde: a foe moving from 20 feet into an adjacent square offered as an attack of opportunity "moving into a square adjacent to you"; the attack made | Pass |
| Strategic Mind: an unstudied ally refused; studied, the roll dialog opens on "Set by the GM"; DC 20 set; Success gives "+2 circumstance"; spent on the ally's next check (Tumble) | Pass |

### As a player (PC Tester), the attacks rolled by the GM

| What | Result |
|---|---|
| Blade Diversion asked on the player's screen while the GM's attack waited ("Waiting for PC Tester"); the opposed roll made there (27); "27 is below 39. Not deflected" | Pass |
| Perfect Parry asked on the player's screen; on Yes the attack is a miss, no damage; the player's reaction and Signature Act spent | Pass |
| Riposte Flourish and Deadly Reversal offered on the player's screen after a miss | Pass |
| Dramatic Flare on the player's own Tumble: +3, "Success becomes Critical", the Critical row applied | Pass |

### Not exercised live

A Blade Diversion deflection; Deadly Reversal on a Serious or Deadly critical (+10); En Garde when the move is a Step; Strategic Mind as a player; Dramatic Flare's riding Use.

## Graham's install of 3.721.9 and 0.6.1, and 0.6.2 (4 December 2026)

Graham installed both zips. Checked against them byte for byte (system.json, module.json, the 3.721.9 combat and reaction files, the module's code): identical; Foundry reported 3.721.9 and 0.6.1. Own scene and actors (a 17th-level Bravo and a 5th-level Warlord owned by PC Tester, two foes copied from ZZ SW Foe Near), all deleted afterwards with their 56 chat messages; ZZ SW Sweep reactivated, clock back to 96 s, nothing laid on a ZZ SW creature. Dice forced.

### Harness (0.6.2)

verify-block1 to 4: 1406, 421, 94, 181. mutate-block1 to 4: 75, 190, 168, 350, all caught.

### On 0.6.1, as GM

| What | Result |
|---|---|
| Blade Diversion deflecting: opposed 37 against an attack of 33 | Pass: "the hit is a miss" |
| Deadly Reversal on a Serious critical | Pass: "a Serious critical is treated as a Deadly critical"; injury at advantage on the Deadly row; +3 dice |
| Deadly Reversal on a Deadly critical | Pass: "+10 on the injury roll"; injury "55 +10 = 65" |
| Deadly Reversal with no melee weapon in hand | **Defect:** offered; Yes spent the reaction and the use, then "no melee weapon ready. Make the attack from your sheet" (where the raise does not apply). Riposte Flourish the same |
| En Garde: a foe taking a Step into an adjacent square | Pass: no offer |
| En Garde: the same foe moving (not a Step) into an adjacent square | Pass: "moving into a square adjacent to you" offered |
| Dramatic Flare's Use for a riding check | Pass: "Open-ended 1d6: 6 + 2 = +8, added to the riding check by hand"; reaction and use spent |
| Two turn changes at once into the Bravo's turn, En Garde ending | **Defect:** "ActiveEffect … does not exist" shown to the GM (Block 2's turn sweep). En Garde was removed |

### On 0.6.1, as a player (PC Tester)

| What | Result |
|---|---|
| Strategic Mind: the roll dialog on "Set by the GM" | Pass; the card "Awaiting Difficulty" |
| The GM sets DC 15 on the card | **Defect:** the card reads Success, "+2 circumstance", but no aid reaches the ally; the module had already said "No DC was set … press Use again" |

### On 0.6.2 (code installed, pages reloaded)

| What | Result |
|---|---|
| Strategic Mind as a player, the GM setting DC 15 on the card | Pass: "No DC yet: the GM sets it on the card", then "+2 circumstance" on the Bravo; spent on the Bravo's next check (a Reflex save, "Aid (ZZ EoS Warlord, Strategic Mind) Circumstance +2"), the effect gone |
| Blade Diversion as a player, the attack 33 | Pass: asked on the player's screen; "opposed weapon attack roll with Short Sword (BAB and ability +17, Bravo Weapon Training +4)" 33; "33 equals or exceeds 33. The attack is deflected". 0.6.1's roll would have been 29 |
| Blade Diversion as a player with the reaction already spent | Pass: the core refuses; nothing spent |
| A miss with no weapon in hand | Pass: no Blade Diversion, no Riposte Flourish, no Deadly Reversal; the Signature Act kept |
| Two turn changes at once into the Bravo's turn, En Garde ending | Pass: removed, no error (whether the two sweeps raced again cannot be seen) |

### Not exercised live

Riposte Flourish's and Deadly Reversal's Strikes on 0.6.2 (their offers were seen with a weapon in hand; the Strike code is 0.6.1's, passed above); Blade Diversion with two weapons in hand; Perfect Parry, Showstopper and Mocking Feint were not re-run (their code is unchanged and passed in Session 15).

### Left on the PC

0.6.2's code, manifest, changelog, README, harness and release notes. The Abilities pack is 0.6.1's: four descriptions (Riposte Flourish, Deadly Reversal, Blade Diversion, Strategic Mind) differ. Foundry shows 0.6.1 until the world is restarted. Installing the 0.6.2 zip brings both in line.

## 0.7.0, Block 5: the Warmage (4 December 2026)

### Harness

verify-block5: 112 checks; mutate-block5: 156 mutations, all caught. verify-block1 to 4: 1465, 421, 94, 181; mutate-block1 to 4: 75, 190, 168, 350, all caught. Run against the core clone at 3.721.10 (`fix/echoes-block5-seams`), whose `verify-fixes-3721-10` (45 checks) and `mutate-fixes-3721-10` (59) pass.

verify-block5 drives the core's own rules, not copies of them: the repertoire rule and schedule, the class-casting declarations and rules, `isClassSpell`, the strike offer's packets, the warp aggregator and chooser counts, `rowAppliesToCast`, the emanation membership and the caster-in-area ruling, the conditionals and stat rows, and the proficiency profile from the class registration.

### Live

**Nothing in 0.7.0 has been run in Foundry, and core 3.721.10 is not installed.** A live pass must show, as GM and as a player:

- the repertoire pick and swap offering only Alteration, Invocation and Warding spells, with the schools in the title;
- Arcane Armament chosen at Use and at daily preparation; the weapon invested and counted in the slots; the focus bonus on a Cast a Spell check only while it is equipped; a second choice giving back only what the first added;
- Battle Casting: no armour penalty in light or medium armour for a Warmage spell (and the penalty kept for heavy, and for a spell from another source); Defensive Casting at +2 with the Armament in hand, +5 without;
- Arcane Impact's offer after a weapon Strike's HP damage, not after an unarmed one; the dice on the Strike card as secondary damage, met by resistance; once a turn; the PP spent;
- both halves of Arcane Momentum, held once each, and the weapon half not given by a cantrip or a Partial;
- the Specialist Spells pick, and the Specialist Spell feat offering the six to a Warmage;
- each of the six spells as the release notes describe, including Sundering Pulse refused without a Strike this turn and Off-Target ending with the spell; Rending Shockwave sparing its caster; Bastion Pulse not reaching a foe in the area.

## 0.7.1 and 0.7.2 live (4 December 2026), core 3.721.11

Installed core 3.721.11 (runtime and documents) and Echoes of Steel 0.7.1 (code and all eight packs) with the world shut down; each pack's stale log overwritten empty so the old pack could not be replayed. 0.7.2 (one code file, the Spells pack and the manifest) the same way. Foundry reported 3.721.11 and 0.7.2; the eight packs held 5, 22, 14, 44, 5, 13, 6 and 1 documents.

Run as GM (localhost) and as the player PC Tester (127.0.0.1), dice forced. Test actors "ZZ EoS Warmage" (owned by PC Tester), "ZZ EoS Ally" and "ZZ EoS Foe" on a scene of their own, all deleted afterwards. The ZZ SW creatures and scene were not touched; ZZ SW Sweep is the active scene again.

| Test | Result |
|---|---|
| The class: six abilities granted at 1st; conviction 2 against an ally's 1 (Arcane Resolve) | Pass |
| Repertoire pick: titled for the three schools; all 27 core spells listed carry one | Pass |
| Arcane Armament Use: offers only the proficient weapon (not an exotic one); Invested, "1 / 7 invested"; focus in hand only while equipped | Pass after the 0.7.2 fix ("-, Invested" found; then "Invested", and "-" restored on moving it to a Handaxe) |
| Specialist Spells Use: the four PP 1 spells; the Specialist Spell feat offers the Warmage's (PP 5 or less at 5th level) | Pass |
| Battle Casting: no armour penalty in Chain, +12 in Full Platemail; Defensive Casting +2 offered and charged with the Armament in hand | Pass |
| Arcane Impact: asked after the Strike's HP damage, up to class bonus − 1; force dice on the Strike's card; PP spent; not asked again that turn in an encounter | Pass |
| Arcane Momentum: both halves laid and used once (+1 circumstance on the next attack, the next cast) | Pass |
| Arcane Footwork: number box with no maximum; 2 purchases armed 20 feet | Pass |
| Sundering Pulse: refused without a Strike this turn (nothing spent); after one, Off-Target (−2) and Stunned 1 on a fumble; cast again, "already carries Off-Target — it does not stack" | Pass |
| Bastion Pulse: DB warp max 2; you and the ally only (foe in the area untouched), 15 temporary HP and +2 DB; the ally kept both 40 feet away | Pass |
| Battle Calls: +4 PP warp max 2; Guard +3 at two purchases, not stacking with Bastion's status bonus | Pass |
| Rending Shockwave: caster spared; ally and foe saved, pushed 10 feet and prone on a fumble | Pass (once a dying foe was reported pushed and did not move; see the core's report) |
| Arcane Brace, as the player: asked on the player's screen when the foe's attack hit; cast with the reaction and warps; reductions of 6 → 0 and 8 → 4 (temporary HP 15 → 11, HP unchanged) | Pass |
| Arcane Brace against a blow DR stopped: the reduction was left waiting | Defect, fixed in 0.7.2; re-run: ended six seconds on outside an encounter, and at the end of the foe's turn in one |

## 0.8.1 live (4 December 2026), core 3.721.13

Installed with Graham's "Yes please". Core 3.721.13: the 24 runtime and document files changed since 3.721.11 (checked first: the 16 changed code files on the PC were 3.721.11's byte for byte); the 105 changed harness files under `tools/` were not copied. Module 0.8.1: its changed code, manifest and documents, and the Feats and Spells packs, swapped with the world shut down (the other six packs were byte for byte the same and were left alone). Foundry asked to migrate the Test world from 3.721.11; it was backed up first (Foundry's own backup) and migrated. Foundry then reported 3.721.13 and 0.8.1; the Feats pack held 112 documents and the Spells pack 11. No error from the system or the module in the console.

Run as GM (localhost) and as the player PC Tester (127.0.0.1). Own scene "ZZ EoS B6" and own actors (a 10th-level Mithgarim, a 15th-level Numari Astoriath, a Kyraxi, a Minoth, a foe), all deleted afterwards with their 25 chat messages. ZZ SW Sweep is the active scene again, the clock is back at 122 s, nothing was laid on a ZZ SW creature. Dice were left to chance; the random generator was restored afterwards.

| Test | Result |
|---|---|
| **Titan's Grip (D36)**, Large Mithgarim: equip a Gargantuan Greatclub from the sheet | Pass: equipped, two hands. With the feat's effect switched off: refused, "too large … to wield at all" |
| Strike with the Gargantuan Greatclub | Pass: "Titan's Grip (two sizes larger) −2" on the card |
| Huge Warhammer: two hands with no penalty; **Use** → one hand | Pass: card "held in one hand: −2"; a Large Javelin then fits the other hand |
| **Use** back to two hands with the other hand full | Pass: refused, "free your other hand" |
| Strike with the Huge Warhammer one-handed | Pass: "Titan's Grip (one size larger, one hand) −2" |
| **Use** as the player PC Tester, both ways | Pass |
| **Giant's Reach**, **Mighty Throw** (D35), read from the live items | Pass: Reach on the Huge weapon only; thrown range ×2. A javelin thrown 45 feet carried no range penalty |
| **Regal Defence (D38)**: combat started (no surprise), before its first turn | Pass: Flat-Footed blocks the reaction, as for anyone |
| After its first turn, Flat-Footed again | Pass: no block; a reaction spent. The Mithgarim beside it (no feat): blocked. Confused still blocks |
| **Armoured Grace (D32)**: Chain, Leather, Plate | Pass: ACP 4 → 3 in Chain; Leather untouched; Plate 10 → 9; back to 10 with the feat removed |
| **Harmonious Aura**, **Beacon of Hope (D33)** | Pass: Beacon at 10 feet, not 15; Harmonious at 15, not 20. Beacon gone while the source is Unconscious, back after; Harmonious gone while the ally is Blinded or the source Invisible, back after |
| **Imperial Grace**, **Noble Grace (D37)** | Pass: Command's double targets +1 DC with the feat (+2 without); Request offers "An additional target (Noble Grace)" at +1 DC |
| **Godly Bloodline (D39)**: Ancient Bloodline's **Use**, "the injury roll of the next critical you score" | Pass: the four choices offered; the edge laid; the next critical reaction for the character answered "advantage" and the edge was spent; the one after answered normally. A real critical's injury roll was not run |
| **Minoth Horns / Minoth Charge (D34)**, read from the live items | Pass: no extra die off a Charge; +1 die on a Charge; +2 with Minoth Charge. A real Charge was not run |
| Prerequisite gates | Pass: Lightwoven refused at 15th level ("taken at 1st level only"); Godly Bloodline refused without Lightwoven or Seraphel; Minoth Charge refused at Str −2, taken at +2 |
| **Numari Scholar** | Pass: +1 Culture and Religion; +1 racial to Leadership (the heritage's specialist skill), with its card |

**Seen, not a defect of this release:**
- Ancient Bloodline shows 3 uses a day once Celestial and Godly Bloodline are taken, but the two extra uses arrive at the next daily preparation (1 left until then). This is how the core's declared extra uses work.
- The core's reaction spender itself does not refuse a Flat-Footed creature; the offers do (`reactionRefusal`), and they honour the waiver.

**Not run live:** Regal Defence's Strike on a flanking attack; a real Charge with the horns; a real critical's injury roll; Shield Other's share; the innate spells. Each is covered by the harness.

## 0.15.0, Block 10b: Chapter 6's firearms (7 December 2026), core 3.721.28

**Run in Foundry as GM on 8 December 2026:** `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`. The figures below are the harness's, as built.

| Tool | Result |
|---|---|
| verify-block10b | 111 checks, all pass |
| mutate-block10b | 360 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10a | 3313, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89, all pass |
| mutate-block1 to 10a | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313, all caught |
| Core verify-fixes-3721-28 | 64 checks, all pass |
| Core mutate-fixes-3721-28 | 100 mutations, all caught |
| Core battery | see the core's repair log, R-0082 |

Changed in the older harnesses: the version pins; Block 1's pack list, counts and the firearms pack's core pack; Block 7b's, 8's and 8b's scopes (the Gunslinger's items are Block 10b's, not theirs); Block 10a's foundation anchor.

What the harness cannot show, and a live test must:
- a firearm's reload from start to end: the half-reload question, the choice of rounds and propellant, the magazine count, the AP;
- a shot spending one round and one charge, and the firearm refusing to fire when its propellant stack is empty;
- the −4 and disadvantage when fired engaged; Ballistic against leather and against plate; each specialist round's and propellant's line on the cards;
- a misfire: the table named on the card, a jam, Clear Jam (and a Severe Jam's third AP), Cycle the Action, a ruptured weapon's lost rounds, Friendly Fire's ally within one increment;
- Scatter Shot's cone and its single round; the refusal of an ordinary Strike with the Blunderbuss;
- Firearm Training and Gunwright removing the untrained −4;
- Trick Shot's offer and each of its five results; Fan the Hammer's two Strikes and single round; One Last Shot;
- everything as a player, not only as GM.

## 0.14.2: the Iron Fang in both groups (7 December 2026), core 3.721.27

**Run in Foundry as GM (7 December 2026, Test world, core 3.721.27, module 0.14.2):**

| Tested live | Result |
|---|---|
| Install | Core 3.721.27 and module 0.14.2 load |
| Iron Fang, group "Polearm/Spear" | A Weapon Focus recorded for Spear put "Class +1" on its attack card; so did one for Polearm; one for Sword did not |
| A Hornstone Talion | Weight 3 → 3.75 in the customise dialog |
| A Mithril Sabre | Weight 2 → 1 |

World restored: 19 actors, 3,240 chat messages, time 122, paused, ZZ SW Sweep active.

**Not run live:** group proficiency from a class that grants only one of the two groups (the test character was proficient with martial weapons); Weapon Specialisation, Exemplar and Improved Critical on the Iron Fang (read through the core's functions).

| | |
|---|---|
| verify-block10a | 89 checks, all pass |
| mutate-block10a | 313 mutations, all caught |
| verify-block1 to 9 | all pass |
| mutate-block1 to 9 | all caught |

## 0.14.1: Block 10a after the rulings (7 December 2026), core 3.721.26

**Run in Foundry as GM (7 December 2026, Test world, core 3.721.26, module 0.14.1).** Two level-20 test characters cloned for the test, placed on Caves, removed afterwards.

| Tested live | Result |
|---|---|
| Install | Core 3.721.26 and module 0.14.1 load; the four packs show 31, 15, 5 and 12 items; no registration problem reported |
| The customise dialog | Lists all eight materials for a weapon and a shield |
| Giantbone Targe | HP 10 → 20; level 1 → 3 |
| Giantbone Kragblade (AR 2) | Level 1 → 3; its Strike's card: "Armour Rending: target's DR … reduced by 3" |
| Hornstone Talion | Level 0 → 2 |
| Starbound Aegis | Initiative card carries "Starbound Aegis Untyped −10" |
| Brutal (Stonefang) | Damage "6d6 + 2" |
| Frostforged (Frostcleaver) | "Frostforged — 1 cold damage (1d1)" on the damage card |
| Forgeplate against bludgeoning | The armour's own DR read 7 against bludgeoning (5 + 2) on two critical hits; against slashing the target's DR was lower by exactly that typed amount |
| Insulated, Flame Resistant | Glacierguard DR 6: 7 against electricity, 6 against fire. Wyrmscale DR 4: 5 against fire, 4 against electricity (read from the worn items through the core) |
| Staggering (Hornstone Talion) | A Serious critical that dealt 37 HP: the target's Fortitude save "Staggering (Talion) — your Attack DC 30", a Fumble, "Stunned 1" applied, with its card |
| Adaptive (Xeraph) | "Change Damage Type (Adaptive)" cost 1 AP, asked "slashing → bludgeoning / piercing", the weapon became piercing, with its card |
| The Targe's Shield Bash | "Damage: 13 bludgeoning or slashing (5d4). Targe: choose bludgeoning or slashing damage (Versatile)." |
| Astrilion Veil | A Reflex save's card carries "Astrilion Veil Item +1" |
| Iron Wind Compass | Offered unticked at +15 on Sense Direction, and not on Subsist |
| Bloodiron armour | Intimidate 6 → 7, "(Bloodiron) item +1" in the breakdown |
| Stormheart Steel armour | The wearer's resistances read "electricity" |
| Starforged Bronze shield | DB 28 → 29 |

The world was restored afterwards: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11 tokens and 1 region, time 122, 3,240 chat messages (34 test cards removed), paused, no combat.

**Seen, not a defect of this release:** a material's weight change does not reach weapons in the core (the Hornstone Talion still weighed 3 lbs). The core applies a material's weight percentage to armour and shields only, its own Mithril included.

**Not run live:** anything from a player's screen; Steel Advance on a Partial; Stormlash; the Pavise; a Partial on Staggering's save (the save run was a Fumble); Staggering against a creature already Stunned; the armour tick boxes in a dialog (read through the core's rows instead); Graveloom, Arcanium and Blackiron in play; the goods other than the compass.

| | |
|---|---|
| verify-block10a | 87 checks, all pass |
| mutate-block10a | 309 mutations, all caught |
| verify-block1 to 9 | 3191, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72: all pass |
| mutate-block1 to 9 | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180: all caught |

**Found while building:** my first form of the core's Armour Rending line broke an earlier pin (`verify-block4-core` D4, which reads the declared-rending line as it stood). The material's AR now sits on the weapon's own figure and that line is untouched.

## 0.14.0, Block 10a: Chapter 6's gear (7 December 2026), core 3.721.25 unchanged

**Harness only. Not installed; nothing run in Foundry.**

| | |
|---|---|
| verify-block10a | 82 checks, all pass |
| mutate-block10a | 282 mutations, all caught |
| verify-block1 to 9 | 3191, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72: all pass |
| mutate-block1 to 9 | 75, 194, 169, 351, 187, 115, 120, 110, 220, 98, 180: all caught |

The core was not changed, so its battery was not re-run.

**What the harness reads through the core's own functions:** Armour Rending, Load, range, ammunition families, Versatile types, the people's-name proficiency step, hit-location coverage, the conditional rows offered on each check, the material modifiers (level, ACP, DR, weight, granted traits), declared bonuses and resistances, and the weapon enhancements.

**Read as source only, not run:** Staggering's save and card; the Adaptive dialog and the weapon update.

**Found while building, before release:** the extractor filed the melee exotic table under the ranged table (its header row reads "Exotic Weapons"), so eleven melee weapons were built as missile weapons; seen in the first print of the pack and repaired. The first mutation run left two survivors (a material's label; the Adaptive action's AP cost, read from a registry that outlives a run); both checks now read what the run itself handed over.

## 0.13.2: Armour Lock checked at its final targets (6 December 2026), core 3.721.25

**Run in Foundry as GM (6 December 2026, core 3.721.25):** Armour Lock begun at an armoured creature and changed to an unarmoured one in the picker was refused after the picker, with no warp dialog and no PP spent; begun at the unarmoured creature it was refused before the picker; begun and kept at the armoured one it was cast. The world was restored afterwards.

| | |
|---|---|
| verify-block9 | 72 checks, all pass |
| mutate-block9 | 180 mutations, all caught |
| verify-block1 to 8b | 2986, 422, 94, 181, 123, 119, 76, 58 (7b), 111, 65 (8b), all pass |
| Core verify-fixes-3721-25 | 18 checks, all pass |
| Core mutate-fixes-3721-25 | 24 mutations, all caught |
| Core battery | see the core's repair log, R-0078 |

Not run: the same from a player's screen.

## 0.13.1: repairs from the live test (6 December 2026), core 3.721.24

**Run in Foundry, as GM and (Interposing Veil) as the player:** `ECHOES_OF_STEEL_LIVE_TEST_0.13.0.md` lists what passed, the two defects found in 0.13.0 and repaired here, and what was not run.

| | |
|---|---|
| verify-block9 | 70 checks, all pass |
| mutate-block9 | 177 mutations, all caught |
| verify-block1 to 8b | 2986, 422, 94, 181, 123, 119, 76, 58 (7b), 111, 65 (8b), all pass |

The repaired Bulwark Line question was run live in the 0.13.0 install with the repaired file in place. 0.13.1 itself (the same file under the new version) was installed and loaded; its tests were not repeated.

## 0.13.0, Block 9: the Grimoire's eight spells of no class (6 December 2026), core 3.721.24

**As built, this was harness only. It was then run in Foundry: see 0.13.1 above.**

| | |
|---|---|
| verify-block9 | 68 checks, all pass |
| mutate-block9 | 174 mutations, all caught |
| verify-block1 to 8b | 2986, 422, 94, 181, 123, 119, 76, 58 (7b), 111, 65 (8b), all pass |
| mutate-block1 to 8b | 75, 194, 169, 351, 187, 115, 120, 110 (7b), 220, 98 (8b), all caught |
| Core verify-fixes-3721-24 | 21 checks, all pass |
| Core mutate-fixes-3721-24 | 33 mutations, all caught |
| Core battery | see the core's repair log, R-0077 |

Not tested, because nothing here drives Foundry: the casts themselves (the save cards, the forced moves, the wall and terrain placed on the scene), Interposing Veil's offer reaching an ally's player and its bonus being spent by the attack, Bulwark Line's question, Siegehammer's card, Armour Lock's refusal on screen.

verify-block1's count rose from 2954 to 2986 because the spells pack is larger; its own Block 1 checks are unchanged.

## 0.12.1: repairs from the live test (6 December 2026), core 3.721.22

**Run in Foundry, as GM and (Warding Tip) as the player:** `ECHOES_OF_STEEL_LIVE_TEST_0.12.0.md` lists what passed, the three defects found in 0.12.0 and repaired here, one question for Graham, and what was not run.

| | |
|---|---|
| verify-block8b | 65 checks, all pass |
| mutate-block8b | 98 mutations, all caught |
| verify-block1 to 8 | 2954, 422, 94, 181, 123, 119, 76, 58 (7b), 111, all pass |
| mutate-block8 | 220, all caught |

## 0.12.0, Block 8b: the archetype feats (6 December 2026), core 3.721.22

**As built, this was harness only. It was then run in Foundry: see 0.12.1 above.**

| | |
|---|---|
| verify-block8b | 62 checks, all pass |
| mutate-block8b | 93 mutations, all caught |
| verify-block1 to 8 | 2954, 422, 94, 181, 123, 119, 76, 58 (7b), 111, all pass |
| mutate-block1 to 8 | 75, 194, 169, 351, 187, 115, 120, 110 (7b), 220, all caught |
| Core verify-fixes-3721-22 | 23 checks, all pass |
| Core mutate-fixes-3721-22 | 38 mutations, all caught |
| Core battery | see the core's repair log, R-0075 |

Pins re-anchored, each with a note: verify-block7b's own-feats filter (Block 8b's feats carry `eosArchetypeFeat` too); verify-block8 2.13, 2.14 and 5.29 (Longarm Disciple's box is now the reaction's; `reaction` is an axis; Block 8b's lines follow Block 8's in the registration); the version pins.

What the harness cannot show, and a live test must:
- every Use button and every offer on screen (they are read as source, not run);
- a thrown weapon that returns: its quantity and place in the hand after Returning Strike, in Returning Stance, and beyond the first increment;
- a thrown Strike in a threatened square in Mobile Thrower, and an attack of opportunity with a held dart;
- a real critical with Pressure Point Mastery (no damage, the injury one step higher), with Ambush Predator, and with both;
- Pitfighter's Precision's two effects and when each ends; Brawl King's no-reactions state on a creature that then tries to react;
- Veil Counter's hold: the Speed on the sheet and the Step refused;
- Warding Tip's −2 arriving on the attacker's roll, with the Longarm on another client;
- Perfect Hunter's question reaching the GM, and each of its three results;
- Twin Throw's two cards, its AP, and the attack counter afterwards;
- the two offers at initiative, with and without surprise;
- Longarm Disciple's box appearing on an attack of opportunity and not on an ordinary Strike.

## 0.11.2: Graham's rulings on the live test (5 December 2026), core 3.721.21

**Run in Foundry, as GM and as the player, on 5 December 2026: all three changes passed.** `ECHOES_OF_STEEL_LIVE_TEST_0.11.2.md` has the table and what was not run.

| Tool | Result |
|---|---|
| verify-block8 | 111 checks, all pass |
| mutate-block8 | 220 mutations, all caught |
| verify-block1 to 7b | 2834, 422, 94, 181, 123, 119, 76, 58, all pass |
| mutate-block1 to 7b | 75, 194, 169, 351, 187, 115, 120, 110, all caught |

## 0.11.1: repairs from the live test (5 December 2026), core 3.721.20

**Run in Foundry, as GM and as the player:** `ECHOES_OF_STEEL_LIVE_TEST_0.11.0.md` lists what passed, the five defects found in 0.11.0 and repaired here, what was not run live, and what was observed for Graham.

| Tool | Result |
|---|---|
| verify-block8 | 106 checks, all pass |
| mutate-block8 | 205 mutations, all caught |
| verify-block1 to 7b | 2834, 422, 94, 181, 123, 119, 76, 58, all pass |
| mutate-block1 to 7b | 75, 194, 169, 351, 187, 115, 120, 110, all caught |

## 0.11.0, Block 8a: the archetypes (5 December 2026), core 3.721.20

**As built, this was harness only. It was then run in Foundry: see 0.11.1 above.**

| Tool | Result |
|---|---|
| verify-block8 | 102 checks, all pass |
| mutate-block8 | 190 mutations, all caught |
| verify-block1 to 7b | 2834, 422, 94, 181, 123, 119, 76, 58, all pass |
| mutate-block1 to 7b | 75, 194, 169, 351, 187, 115, 120, 110, all caught |
| Core verify-fixes-3721-20 | 34 checks, all pass |
| Core mutate-fixes-3721-20 | 46 mutations, all caught |
| Core battery | see the core's repair log, R-0073 |

What the harness cannot show, and a live test must:
- every Use button and every offer on screen (they are read as source, not run);
- the surprise round with a surprised Constable; a thrown Strike into melee; an Improvised Attack by a Bruiser;
- the entering-reach offer and the "Shove instead" and "Trip instead" buttons;
- a rage begun by Reactive Rage and by Invoke Mindless Rage, and what is left on the sheet when each ends (temporary HP, the +3 rows, Fatigued 2);
- Stunned immunity through `system.combat.immunities`;
- Strategic Command's bonus AP through Quickened; Tactical Commander's bonus point across an encounter's end;
- the Knight's aura as tokens move; Dervish's tradition on a real Bard; the archetype slot's picker for all 23.

## 0.15.1, after the live test of the firearms (8 December 2026), core 3.721.28 as rebuilt

**Run in Foundry as GM (8 December 2026):** 0.15.0 in full (`ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`), then 0.15.1's three corrections on one Scatter Shot (`ECHOES_OF_STEEL_RELEASE_NOTES_0.15.1.md`).

| Tool | Result |
|---|---|
| verify-block10b | 112 checks, all pass (6.21 new: a card names the creature) |
| mutate-block10b | 368 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10a | 3313, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89, all pass |
| mutate-block1 to 10a | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313, all caught |
| Core verify-fixes-3721-28 | 65 checks, all pass (W3b new) |
| Core mutate-fixes-3721-28 | 102 mutations, all caught |
| Core battery | see the core's repair log, R-0082 |

Changed in the older harnesses: the version pins only (0.15.1 beside 0.15.0).

Not run live: see the two documents above.

## 0.15.2, after the live test from a player's screen (8 December 2026), core 3.721.28

**Run in Foundry as PC Tester with the GM connected (8 December 2026):** `ECHOES_OF_STEEL_LIVE_TEST_0.15.1_PLAYER.md`, and 0.15.2's correction on Forceback Shot and Pin Shot.

| Tool | Result |
|---|---|
| verify-block10b | 113 checks, all pass (6.22 new: a Trick Shot's save is rolled where the creature is owned) |
| mutate-block10b | 371 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10a | 3313, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89, all pass |
| mutate-block1 to 10a | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313, all caught |

Changed in the older harnesses: the version pins only.

Known and not corrected: eight older automations roll another creature's save on the user's own client (listed in the release notes).

## 0.15.3, forced saves through the core (8 December 2026), core 3.721.29

**Run in Foundry as GM and as PC Tester with the GM connected (8 December 2026):** Drill Sergeant's Roar from both screens and Pin Shot from the player's (`ECHOES_OF_STEEL_RELEASE_NOTES_0.15.3.md`). Not run live: the other seven older automations from a player's screen.

| Tool | Result |
|---|---|
| verify-block10b | 113 checks, all pass (6.22 re-seated: the save is asked of the core's helper, and the core relays it) |
| mutate-block10b | 373 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10a | 3313, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89, all pass |
| mutate-block1 to 10a | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313, all caught |
| Core verify-fixes-3721-29 | 15 checks, all pass |
| Core mutate-fixes-3721-29 | 27 mutations, all caught |

Changed in the older harnesses: the version and required-core pins only.

What the harness cannot show, and a live test must: from a player's screen, one of the eight older automations rolling the GM's creature's save on the GM's client; Trick Shot's save still doing so through the helper.

## 0.16.0, Block 11a: Chapter 8's runes and wondrous items (8 December 2026), core 3.721.30

**Not run in Foundry.** Harness only. Nothing below shows that a button, a prompt, a reaction or a worn effect works at the table.

| Tool | Result |
|---|---|
| verify-block11a | 87 checks, all pass |
| mutate-block11a | 289 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10b | 3516, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89, 113, all pass |
| mutate-block1 to 10b | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313, 373, all caught |
| Core verify-fixes-3721-30 | 21 checks, all pass |
| Core mutate-fixes-3721-30 | 33 mutations, all caught |

Changed in the older harnesses: the version and required-core pins; verify-block1's pack list and counts (two new packs); verify-block10b 6.1 and its mutation, re-seated because Block 10b's packs are no longer the last in the list.

What the harness does check: every level, price, trait and printed line against the book; each rune through the core's own readers (its DR, its thrown bash, its energy tiers, its bonuses, its button, its Usage); each wondrous item through the core's wondrous readers; the module's rules as figures; the registrations against the core's API; and the wiring as source.

What only a live test can show: that the damage reaction's question reaches the right player and the DR lands on the right blow; that the clocks kept on a creature cool as intended; that the rune timer's start and end are seen; that the worn effects appear and go as items are put on and taken off; that Feral Fury's and Spellshot's prompts come at the right moment; that Binding's two hooks pair.

## 0.16.1, Block 11a live (8 December 2026), core 3.721.30

Run in the Test world as GM and as PC Tester: `ECHOES_OF_STEEL_LIVE_TEST_0.16.0.md`. Every rune and item of Block 11a was exercised in at least one tier, except as that document lists under "Not seen".

Three module faults found and corrected (Feral Fury's penalty, Guardian's potency, the Defender's Charm's refusal message). One fault open: Spellshot's dice, which needs a core repair.

| Tool | Result |
|---|---|
| verify-block11a | 87 checks, all pass |
| mutate-block11a | 295 mutations, all caught |
| verify and mutate, Blocks 1 to 10b | all pass |

## Second live round and Spellshot (8 December 2026), core 3.721.30 and 3.721.31, module 0.16.1

The items 0.16.0's live test had not seen were run: `ECHOES_OF_STEEL_LIVE_TEST_0.16.0.md`, "Second round". No new module faults.

Spellshot's dice were added once TRG Prime 3.721.31 (R-0087) was installed: 9d8 with Spellshot II's PP spent, 7d8 without, on the same bow and target.

## 0.17.0, Block 11b: Chapter 8's specific items (8 December 2026), core 3.721.32: harness only

| Tool | Result |
|---|---|
| verify-block11b | 68 checks, all pass |
| mutate-block11b | 216 mutations, all caught |
| verify and mutate, Blocks 1 to 11a | all pass on core 3.721.32 |

Installed with core 3.721.32 on 9 December 2026 and run in the Test world: see below.

## 0.17.0 live (9 December 2026), core 3.721.32

Run in the Test world as GM and as PC Tester: `ECHOES_OF_STEEL_LIVE_TEST_0.17.0.md`. Every item's innate spells, figures and automations were read; four spells were cast; each weapon struck once. No module fault found.

One core matter: the Spell Turning question (the Luminous Aegis's, and the core's own spell's) is asked on the caster's screen, not on the warded creature's player's. Put to Graham.

## 0.18.0, Block 12a: mass combat units (9 December 2026), core 3.721.32: harness only

| Tool | Result |
|---|---|
| verify-block12a | 79 checks, all pass |
| mutate-block12a | 165 mutations, all caught |
| verify and mutate, Blocks 1 to 11b | all pass on core 3.721.32 |
| `node --check` on the new files | clean |

## 0.18.0 live (9 December 2026), core 3.721.32

Run in the Test world as GM and as PC Tester: `ECHOES_OF_STEEL_LIVE_TEST_0.18.0.md`. Two units, a commander, three rounds of combat, every button, and a player's attacks.

Five faults found and fixed in 0.18.0 before it was closed: the saves' path; the core's start-of-combat Flat-Footed (its mark arrives as an update); "until the end of its next turn" arising on another's turn; the core's individual Attack of Opportunity offered between units; two Morale checks run at once on the GM's client. Indomitable Leader now says its raise and is offered on Regroup.

| Tool | Result |
|---|---|
| verify-block12a | 83 checks, all pass |
| mutate-block12a | 182 mutations, all caught |
| verify and mutate, Blocks 1 to 11b | all pass on core 3.721.32 |

## 0.19.0, Block 12b: fortifications, siege weapons, magic units, attached heroes (9 December 2026), core 3.721.32: harness only

| Tool | Result |
|---|---|
| verify-block12b | 70 checks, all pass |
| mutate-block12b | 149 mutations, all caught |
| verify and mutate, Blocks 1 to 12a | all pass on core 3.721.32 |
| `node --check` on the new files | clean |

Not installed, not run in Foundry.

## 0.19.0 live (9 December 2026), core 3.721.32

Run in the Test world as GM and as PC Tester: `ECHOES_OF_STEEL_LIVE_TEST_0.19.0.md`. A fortification, four engines, a magic unit's six spells, an attached hero, two rounds, and a player's siege shot.

Five faults found and fixed in 0.19.0 before it was closed: an engine's weight crushed its crew unit's Defence (−1,233); a re-sized fortification kept its old HP and material; the cast form kept the first spell's numbers; Bless was read as a fear spell; the Golem's Fist would not roll for an operator with neither skill (and Champion's Strike's damage was missing against fortifications).

| Tool | Result |
|---|---|
| verify-block12b | 73 checks, all pass |
| mutate-block12b | 161 mutations, all caught |
| verify and mutate, Blocks 1 to 12a | all pass on core 3.721.32 |


## 0.19.1 (9 December 2026), core 3.721.32: Graham's Block 12b rulings

Ballista Bolts (5) and Command Aid instead of a special order. Run live in the Test world as GM, ten tests, all passing: `ECHOES_OF_STEEL_LIVE_TEST_0.19.1.md`.

| Tool | Result |
|---|---|
| verify-block12a | 85 checks, all pass |
| mutate-block12a | 195 mutations, all caught |
| verify-block12b | 76 checks, all pass |
| mutate-block12b | 172 mutations, all caught |
| verify and mutate, Blocks 1 to 11b | all pass on core 3.721.32 |

## 0.20.0 (9 December 2026), core 3.721.33: Block 13

The 28 remaining general feats. Run live in the Test world as GM, 15 tests, all passing: `ECHOES_OF_STEEL_LIVE_TEST_0.20.0.md`.

| Tool | Result |
|---|---|
| verify-block13 | 72 checks, all pass |
| mutate-block13 | 143 mutations, all caught |
| verify and mutate, Blocks 1 to 12b | all pass on core 3.721.33 |
