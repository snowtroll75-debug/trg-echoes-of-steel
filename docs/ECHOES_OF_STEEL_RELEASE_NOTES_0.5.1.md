# Echoes of Steel 0.5.1 — release notes (4 December 2026)

Block 4's first live run, and its fixes. Needs TRG Prime 3.721.8.

**Status: run live in the Test world as GM and as a player. See the test report for what was and was not exercised.**

## Fixed

- Bravo Weapon Training now adds to the attack roll as well as the damage.
- Nimble is switched off by medium or heavy armour, and by a metal helmet, greaves or bracers.
- Warlord's Resolve raises conviction points with the pool.
- Riposte Flourish and Deadly Reversal offer melee weapons only.
- Bravura Surge ends on allies at the end of the Bravo's next turn.
- No error when two handlers remove the same spent effect.

## Withdrawn

0.5.0's notes claimed a Block 2 defect (turn-bounded effects not ending when a player advanced the turn). There was none.

## Known limit

Perfect Parry gives back the Hit Points an attack took. If the hit's critical injury itself drops the Bravo, that is not undone; the GM removes it. Seam D21 (approved, not yet built) moves the parry before the damage.

## Ruled since 0.5.0

An unused Rallying Cry lapses when the encounter ends (Graham, 4 December 2026).

## Checks

verify-block1 to 4: 1406, 420, 94, 161. mutate-block1 to 4: 75, 186, 168, 278, all caught.
