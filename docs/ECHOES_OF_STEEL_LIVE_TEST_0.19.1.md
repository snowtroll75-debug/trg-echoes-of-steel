# Echoes of Steel 0.19.1 — live test (Graham's Block 12b rulings)

9 December 2026. Test world, Foundry 14.367, TRG Prime 3.721.32. GM: Testing Dude, at localhost:30000 in the built-in browser. Installed over 0.19.0 by shutting the world down, copying the four changed files and the Siege Weapons pack, and relaunching.

**Set-up, all throwaway, in a folder "ZZ EoS 0.19.1":**
- "ZZ 0.19.1 Ballista crew", a new character holding the Ballista, Ballista Bolts (5), the core's Bolts (10) and a Heavy Crossbow;
- a copy of the Fiends & Fables Skeleton Warrior;
- two units made from it, with the crew character as commander.

Tokens went on Caves, and a combat was run there for two rounds. The ZZ SW scene and creatures were not touched.

**Result:** everything passed and nothing needed fixing. No console error came from the module.

| # | Test | Result |
|---|---|---|
| 1 | Install | 0.19.1 loads on 3.721.32. The Siege Weapons compendium lists 10 entries, Ballista Bolts (5) among them |
| 2 | The bolts' data | Ammunition: 5 gp, 10 lb, quantity 5, batch 5, level 0, for "Ballista". The Ballista's ammunition family is "Ballista" |
| 3 | The core's matching | For the Ballista, only Ballista Bolts (5). For the Heavy Crossbow, only Bolts (10) |
| 4 | Firing the Ballista (in combat, at unit B) | The card says "Fired Ballista Bolts (5) — 4 left". The core's Bolts stayed at 10 |
| 5 | Ballista Bolts at 0, core Bolts at 10 | Refused: "Ballista has no compatible ammunition". Nothing fired, and no AP spent on a shot |
| 6 | Unit B's turn (stamp 101): Charge, then Aid Offensive | Charge given. Aid refused: "Aid Offensive: Charge was given this Command Phase: a commander may Aid instead of issuing a special order." No roll was made |
| 7 | Unit A's turn (102): Advance, then Aid Offensive | Advance given. Aid rolled Diplomacy against DC 15 (forced 19, Success): +1 AB until the next Command Phase; `aidTurn` 102 |
| 8 | The sheet after Aid | Advance and Hold Ground open. Charge, Flanking, Disengage, Reposition, Brace, Volley and Rally refused, each titled "Command Aid was given this Command Phase, instead of a special order" |
| 9 | Charge after Aid (called directly, since its button is disabled) | Refused with the same reason; nothing written |
| 10 | Unit A's turn in round 2 | Order and Aid modifier cleared. Every order open again, except Volley (not ranged) and Rally (no Leadership), as in 0.18.0. Aid open |

**Restored:** combat, tokens, actors, folder and chat removed. Baseline checked: active scene ZZ SW Sweep with 11 tokens, Caves 7, 19 actors, 0 world items, world time 122, chat 3,240, paused, no combat. Dice reset to Math.random.

**Not run:** reloading a Ballista with bolts in combat (Load 10 over several turns). The core's reload uses the same matching as test 3.
