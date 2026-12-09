# Echoes of Steel 0.13.0 — 6 December 2026

Block 9: the eight Grimoire spells of no class (Chapter 9), as ruled by Graham on 6 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK9.md`). **Needs TRG Prime 3.721.24.** Harness only: not yet run in Foundry.

The spells are in the compendium **Echoes of Steel: Spells**. Any caster of a printed tradition may learn them under the core's rules.

| Spell | What happens |
|---|---|
| Armour Lock (PP 4, arcane) | A Fortitude save. Success: −5 feet status to all Speeds. Failure: Slowed 1. Fumble: Slowed 2. Each ends as the core's "until the end of its next turn" effects do. The cast is refused, with the reason, for a target without an equipped Medium or Heavy armour item. +2 PP: one more target |
| Bulwark Line (PP 6, arcane, divinity) | You place a wall 20 feet long; it blocks neither movement nor sight and is removed when the spell ends. While one stands, whoever makes a missile or thrown weapon Strike is asked whether the attack crosses it: Yes is −2 on that attack roll. +2 PP: 10 feet longer. +4 PP: 10 minutes |
| Concussive Wave (PP 4, arcane) | You place the 15-foot cone. A basic Fortitude save against 3d6 force; a failure is also moved 5 feet away from you, a fumble 10 feet and Prone. The movement provokes nothing. +2 PP: +1d6. +2 PP: the cone 5 feet larger |
| Grasp of Steel (PP 2, arcane, verdant) | +2 status on the target's Disarm, Grapple and Shove, applied for you. The DC others roll against to disarm, grapple or shove it rises by the same. A tick box on the target's own saves and Escape checks to resist. +4 PP: +1, to +4. +2 PP: 10 minutes |
| Interposing Veil (PP 2, arcane, divinity) | Offered on screen when a missile or thrown weapon Strike is made against an ally within your range, before the attack is rolled. Yes casts it with your reaction: on a successful cast the ally has +2 status to DB against that one attack. +4 PP: +1, to +4. Range 15 feet; the range warp is offered as 30 feet (+2 PP), 45 feet (+4 PP) or 60 feet (+6 PP) |
| Riven Ground (PP 4, arcane, verdant) | You place the 10-foot radius: difficult terrain on the scene until the spell ends. +2 PP: the radius 5 feet larger. +4 PP: formidable terrain instead (each foot costs three) |
| Siegehammer (PP 8, arcane) | Cast with no creature targeted. On a successful cast the card gives your spell attack total, the force damage rolled (6d10, +1d10 for each +2 PP) and the DR ignored (5, +5 for each +4 PP, to 15). The GM applies the damage |
| Steadfast Heart (PP 2, divinity, verdant) | +2 status on the target's saves against effects with the Fear trait, applied for you. A Frightened target has it reduced by 1, and not again within a minute, whoever casts. +2 PP: one more creature, range 30 feet. +4 PP: +1, to +4 |

## By hand

- **Armour Lock:** a creature whose armour is only in its description is refused; give it the armour item, or apply the result by hand.
- **Bulwark Line:** whether the attack crosses the barrier is the attacker's answer. Answer No for a target that already has standard cover or better.
- **Riven Ground:** which squares are natural earth or stone.
- **Siegehammer:** what may be targeted, the object's defence, and the damage.
- **Interposing Veil:** take the range warp that reaches the ally (the offer says which); the cast refuses an ally out of range.

## Changed from the audit

- Riven Ground's +4 PP warp reads "the affected ground becomes formidable terrain instead (select once)": Graham's rewording of 6 December 2026.
- Riven Ground has two warps, not four. The audit's range and duration warps were Shield Other's.
- Interposing Veil is offered before the attack is rolled, not after a hit (Graham's ruling).
- Bulwark Line's cover is one question worth −2, which covers both the lesser cover and the step from lesser to standard.

## Through TRG Prime 3.721.24

| Opening | Used by |
|---|---|
| G2: a warp's `terrainMultiplier` | Riven Ground's greater difficult terrain |
| G3: an ally's defence offer that protects without stepping in, for ranged attacks only, held to its own reach | Interposing Veil |
| G4: a condition relief once a minute | Steadfast Heart |

G1 (a wall that gives cover) and G5 (a cast refused for a target's armour) needed no change in the core.

## Tested

verify-block9: 68 checks. mutate-block9: 174 mutations, all caught. Blocks 1 to 8b re-run: all pass. Not installed and not run in Foundry.
