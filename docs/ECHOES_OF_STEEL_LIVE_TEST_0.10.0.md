# Echoes of Steel 0.10.0 and 0.10.1 (with TRG Prime 3.721.16 and 3.721.17): live testing report

5 December 2026. Test world. 0.10.0 and 3.721.16 installed over 0.9.3 and 3.721.15 (runtime and document files; the feats pack swapped with the world shut down, Foundry's leftover log checked first). Run as Gamemaster and, for the sheet and the move, as the player PC Tester. Own scene ("ZZ B7b Test"), four test characters (a level-13 Fighter Knight owned by PC Tester, an Ally, a Foe and a Large Horse), all deleted afterwards; ZZ SW Sweep active again, clock back to 122 s, chat back to 3,240 messages, the game paused as it loads; nothing laid on a ZZ SW creature. Criticals were produced by queuing one high d20 and restoring Foundry's random source straight after.

## 0.10.0 on 3.721.16: four defects found

| # | Where | Found | Fixed in |
|---|---|---|---|
| 1 | Strongbow's gate | Refused with Weapon Focus (Bow) taken: the module looked for the focus on an effect whose parent is named "Weapon Focus"; the core lays "Weapon Focus: Bow +1" on the character | 0.10.1 |
| 2 | Every stance follow-up | The core files a stance's flags under `flags.trg-prime`, so the module's marker was never found: no Bulwark or Valor aura for allies, Ironwall's guard not laid again, nothing cleared when a stance ends | 0.10.1 |
| 3 | The mount | Read as a uuid; the core's Mount / Dismount records an actor handle. Ride Like the Wind's +10 feet and Defender's Bond's dodge never reached the mount | 0.10.1 |
| 4 | D51, the core | The turn start announced the pool of 4, but each actor's preparation clamped its AP to its maximum of 3; the rider's three points emptied the pool | 3.721.17 (R-0070) |
| 5 | The mount, after 3 | Once the mount was found, nothing took the effects back when the rider dismounted (or lost the feat) | 0.10.1 |

## 0.10.1 on 3.721.17 (and what was already right on 0.10.0)

| Feat or seam | How | Result |
|---|---|---|
| Install | System 3.721.17, module 0.10.1; 202 feats in the pack (26 archetype feats and Strongbow) | Pass; no error from the system or module in the console |
| Strongbow, the gate | Taken without Weapon Focus; then with Weapon Focus (Bow) chosen through its Use | Pass: refused, "it needs Weapon Focus (Bow)"; taken once the focus is recorded |
| D60 Strongbow | A longbow Strike (Str 4, Dex 1); a light crossbow Strike (the core files crossbows in the Bow group) | Pass: longbow "Ranged (Dexterity) — replaces Strength −3" then "Strongbow (Strength) +3"; crossbow Dexterity, no Strongbow row |
| D53 Bulwark Stance | Use, 1 AP | Pass: shield DB 2 → 3, the Knight's DB 26 → 27; Shield Block DR 3 → 6 (the shield's base DR 1 → 2, then the core's BDB scaling, as D53 was built) |
| Bulwark's allies (Resolute Ward) | The Ally beside; then moved 25 feet away and back | Pass: "Bulwark Stance (ZZ B7b Knight) and Resolute Ward", the Ally's DB 25 → 27 and CR 1; gone at 25 feet, back beside; the mount beside had it too; the Foe never |
| D58 Knight's Challenge | Use on the Foe; the Foe moved away, then back toward | Pass: marked, 1 AP; +1 luck on the Knight's attack and damage; −2 luck on the Foe attacking the Ally (none attacking the Knight); moving away offered "Knight's Challenge (Attack of Opportunity)" beside the ordinary one; moving toward offered nothing |
| Shielded Interpose, D59 | The Foe attacked the Ally beside the Knight | Pass: asked, the reaction spent; −3 (the shield's DB) on the attack, which missed DC 23; "Shield Block for ZZ B7b Ally" laid, gone at the start of the Knight's turn |
| D61 Legendary Defender | A queued natural 20: a serious critical on the Ally | Pass: asked, the reaction spent; the same roll resolved against the Knight (DC 27): a Minor critical; the Ally untouched; the marked −2 dropped against the challenger |
| D52 Hardened by Experience | That critical, absorbed by the Knight's plate | Pass: "the armour's damage for reducing the critical is 25% lower (8 → 6)" |
| D55 (Aegis of Legend, Steelshroud Vitality, Resolute Ward) | The Knight's CR against that Strike, read through the core | Pass: CR 3 (1 each); the same margin (14) was a Serious critical on the Ally and a Minor on the Knight |
| D54 Ironwall Stance | Stride from the action; a GM move on the Knight's turn; the player's move (Foundry's move API from the player's client, as a drag) | Pass: "Stride: Ironwall Stance forbids it"; refused each time, no AP spent |
| D57 Ironwall's guard | Spent by hand at round's end; the Foe's melee Strike the next round | Pass: laid again at the new round (0.10.1); the first melee attack used it up, a miss included |
| Plate Rebound | The Foe's melee attack missed the Knight | Pass: asked, the reaction spent; the Foe took 4 bludgeoning, no DR |
| D51 Ride Like the Wind | Mounted through the core's Mount / Dismount; the next turn's pool; spends through the core's gate | Pass: the Horse's Speed 30 → 40 while ridden; pool 4 on both sheets (allowance recorded for the round); the Knight spent 3 and was refused a fourth ("no more than 3 of the pair's 4 AP"); the Horse spent the fourth; then refused. Dismounted: the +10 feet gone |
| D56 Evasive Layering | The Ally in Leather; the Foe's shortbow Strike | Pass: "Evasive Layering: +1 DB" against the ranged Strike |
| Ironwall Stance, as the player | The sheet's own Use button, PC Tester | Pass: 1 AP, Bulwark replaced, the guard laid |

Not run live (harness only): Reactive Bash, Sweeping Reprisal, Defender's Bond, Hammering Charge, Knight's Rally, Valor Stance, Fortress Advance, Adaptive Great Weapon, Eye of the Storm, Encircled Guard, Iron Crossguard, Crushing Leverage, Weight Behind the Blow, Forceful Shot; Evasive Layering against spells and a melee Strike; the player answering a reaction (Chrome was not connected, so the player could only be tested with the GM logged out).

Observed, for Graham (answered 5 December 2026: 1 and 2 "Yes"; 3 "The GM should always be able to freely move an icon", asked each time, built in TRG Prime 3.721.18):

1. **CR from three sources stacks**: Aegis of Legend, Steelshroud Vitality and Resolute Ward gave the Knight CR 3 against a Strike, as the core sums CR. Intended?
2. **A mount must be in the combat tracker** for its own AP spends to count against the shared pool (the core's rule since 3.579.0). Outside the tracker the Horse's spends cost nothing.
3. **A GM placing an Ironwall Knight on its own turn is refused** too (the core counts any move of the creature on its turn as its move). A GM can end the stance, or move it on another turn.
