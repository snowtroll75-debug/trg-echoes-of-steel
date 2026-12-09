# Echoes of Steel 0.19.0 — live test (Block 12b)

9 December 2026. Test world, Foundry 14.367, TRG Prime 3.721.32. GM: Testing Dude, at localhost:30000. Player: PC Tester, in a second tab at 127.0.0.1:30000.

**Set-up, all throwaway:** a folder "ZZ EoS Mass Combat 12b" held the actors below. Tokens went on Caves, and a combat ran for two rounds.

| Actor | Role |
|---|---|
| Skeleton Warrior (unit) | Crew. Carried the Catapult, Golem's Fist, Siege Tower and Ram |
| Goblin Warrior (unit) | Enemy, defending the wall |
| Fire Primal - Intheno (unit) | Magic unit: 10 casters with Fireball, Fire Bolt and Burning Hands, plus the core's Bless, Fear and Cure |
| ZZ EoS Siege Commander | Copy of Valmorius 4, with Leadership, Siege Engineer and Siege Savant |
| ZZ EoS Hero | Copy of Valmorius 3 |
| ZZ Wall | Fortification, made from the sheet's button |

**Result:** everything passed after five fixes, each built, run through the harness, installed and re-run in the world. No console error came from the module on either screen.

## What was seen working

| # | Test | Result |
|---|---|---|
| 1 | Install | 0.19.0 loads. The Siege Weapons pack holds nine engines; Siege Engineer is in the feats (259); the fortification sheet is registered and `api.createFortification` is offered |
| 2 | Engines on a unit | **The Skeletons' Defence read −1,233: fix 1.** After it, each engine on the unit weighs 0 and the Defence is 14 again. The pack keeps the printed 2,000 lbs |
| 3 | Create a fortification (button) | "Strong field fortification" made and opened: +4 DB, 100 HP a section, Wooden structure, Hardness 10. Struck at DB 14 |
| 4 | Re-sizing it | **Changing the type to Permanent left 100 of 600 HP and wood: fix 2.** After it: 600 of 600 HP, three of three sections, Stone structure, Hardness 14; struck at DB 16 |
| 5 | Defend the targeted fortification | The Goblins name ZZ Wall. Their DB goes from 15 to 21, with a row "Fortification: ZZ Wall +6" |
| 6 | Fireball (save) | The form filled itself from the spell: moderate area, Basic Reflex, DC 16, 6d6 fire. The Goblins' one Reflex save was a Partial, so the full 21 fire reached each soldier. 10 casters × 10 soldiers, capped at the Goblins' 50: 1,050 damage. That crossed 50% and set off a Morale check |
| 7 | Catapult at the Goblins | A devastating-strike tick box was offered. The crew leader (the commander) was offered Ranged attack and Crafting; he has neither Warfare nor Siegecraft Lore. Range −4 at four hexes, Siege Savant +2, against DB 19. A Fumble: no damage. The engine was left unloaded, to reload after one Recovery Phase |
| 8 | Second shot | Refused: "the unit has already made its attack this turn" |
| 9 | Siege Engineer | A conviction point spent (1 → 0); "Catapult may make an additional attack this turn" |
| 10 | Extra shot at the wall | DB 10 + 6. 5d10 = 50, less Hardness 14 once = 36. The wall went to 564 of 600 |
| 11 | The Recovery Phase | At the end of the Skeletons' turn the Catapult is loaded again |
| 12 | A unit strikes the wall | The Goblins at DB 16: a hit, 1d3 = 3 less Hardness 14 = 0 |
| 13 | Fire Bolt (attack) | **The form kept Fireball's numbers when another spell was chosen: fix 3.** After it, choosing Fire Bolt filled one target, an attack spell, DC 14. A minor critical: 7d6 = 42 × 10 casters = 420, which took the Goblins below 25% and set off a Morale check |
| 14 | Cure (healing) | 1d8 = 5 × 10 casters = 50 Unit HP to the Goblins |
| 15 | Bless | **Read as a fear spell: fix 4** (Bless carries the Mental trait). After it: Protection, +1 AB to the unit until its next Command Phase (AB 19 → 20) |
| 16 | Fear | The Goblins' Will save, DC 12: a Success, so no Morale check |
| 17 | Champion's Strike | +2 to each soldier's damage this turn |
| 18 | Inspire (remove Shaken) | The hero's skills offered: the ordinary ones and his Lores. Diplomacy 20 against DC 15 removed Shaken |
| 19 | Golem's Fist | **Refused to roll: the commander has neither Siegecraft Lore nor Warfare. Fix 5.** After it: "the d20 alone" against Hardness 14, −4 for an untrained Exotic crew, +2 Siege Savant. A Success pulled a section away: 2 of 3 standing, 400 HP. The card noted the 30 PP |
| 20 | Ram | Adjacent to the wall: 3d10 = 30, less 14 = 16. The wall went to 384 |
| 21 | Champion's Strike against a wall | 1d6 + 3 + 2 = 11, less Hardness 14 = 0. (The +2 was missing from attacks on fortifications until fixed with 5) |
| 22 | Tower and fortification together | The Siege Tower alone gives +4. In the wall as well, the better (+6) only |
| 23 | The player's shot (PC Tester owns the Skeletons) | Catapult at the GM's wall: 5d10 = 50, less 14 = 36, applied by the GM's client. Wall 348 of 600 |

## The fixes

1. **An engine is crewed, not carried.** On a unit, an engine's copy weighs nothing. The core counts every item as the member's load, so a 2,000 lb catapult crushed the unit's Dexterity and Defence.
2. **A re-sized fortification stays as whole as it was.** A full fortification stays full when its type, sections or section HP change. It also takes the new type's first material, unless a material was chosen by hand.
3. **Choosing a spell refills the cast form from that spell.**
4. **A spell that gives a bonus and asks no save is Protection**, whatever its traits.
5. **An operator without Siegecraft Lore or Warfare rolls the Golem's Fist on the d20 alone.** Also, Champion's Strike's damage now counts against fortifications.

## Noted, not changed

- **One siege state per unit:** a crew with several engines has one "loaded" state, and firing any engine unloads it. Crews of more than one engine are unusual; a separate unit per engine keeps them apart.
- **One cast per turn:** a magic unit casts once a turn (the Attack Phase), so between casts in this test the "attacked" mark was cleared by hand.
- **Not run live:** the under-crewed two-phase reload, and Command Aid with the new modifiers. Both are covered by the harness.

## Clean-up

- **Deleted:** the combat; four tokens on Caves; nine actors and their folder; 47 chat messages.
- **PC Tester** is logged out, and the player's tab (where a die was forced) is closed.
- **Restored:** 19 actors; Caves 7; ZZ SW Sweep active and showing, with 11; time 122; 3,240 messages; paused; no combat.
