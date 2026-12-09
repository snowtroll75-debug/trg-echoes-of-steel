# Echoes of Steel 0.7.2 — release notes (4 December 2026)

Needs **TRG Prime 3.721.11** (R-0063 and R-0064; contains 3.721.10).

**Status: installed in the Test world and run live as GM and as a player.** See the test report.

This release is Block 5 (the Warmage, 0.7.0) with Graham's second set of rulings (0.7.1) and what the live run found (0.7.2). 0.7.0's notes describe the class and the spells; what changed since:

## Since 0.7.0 (Graham's rulings, 4 December 2026)

| Ruling | What the system does now |
|---|---|
| D29 "Yes please" | **Arcane Brace** is offered when a physical weapon attack hits you, before its damage. Yes casts it through the system (your reaction, its warps, its Cast a Spell check). The attack's HP damage is reduced by 4, +2 per +1 PP, after its defences and before your temporary HP |
| D30 "Yes please" | **Bastion Pulse:** those in the area when it is cast keep the DB bonus (and the temporary HP) if they leave it |
| D31 "Yes please" | **Warps bought as often as the page allows:** Arcane Brace and Arcane Footwork without limit, Battle Calls' +4 PP twice, Bastion Pulse's DB warp twice (+1 to +3) |
| Core bonus-warp count: "Leave it" | Unchanged in the core. Bastion Pulse's own warp says 2 |
| Off-Target counts once: "Yes" | Sundering Pulse lays Off-Target as an effect under the same name Dirty Trick uses; neither lays it on a creature already Off-Target. The Off-Target ability item is gone from the Abilities pack |

## Found live and fixed (0.7.2)

- Arcane Armament on a weapon whose traits read "-" made "-, Invested"; the dash is now no trait, and the weapon's line is given back exactly.
- An Arcane Brace whose blow was stopped by armour waited for the next blow; it now ends with the turn in progress, or six seconds on outside an encounter.
- Sundering Pulse's card says what Off-Target does.

## Still by hand, or not run live

- A reaction that rerolls the attack after Arcane Brace has been cast (Missed Chance and the like) can turn the hit into a miss; the Brace is spent all the same.
- The Strike's damage card shows the damage before Arcane Brace; Arcane Brace's own card shows what it took.
- Not run live: the daily preparation prompt for the Armament; Dirty Trick refused on a creature Sundering Pulse made Off-Target (checked in the harness); Battle Calls' Advance and Strike calls.

## Checks

verify-block1 to 5: 1460, 422, 94, 181, 123. mutate-block1 to 5: 75, 194, 168, 350, 187, all caught. Core 3.721.11: see its release notes.
