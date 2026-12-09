# Echoes of Steel 0.6.2 — release notes (4 December 2026)

Needs TRG Prime 3.721.9.

**Status: fixes found running 0.6.1 live in the Test world; see the test report for the re-run.**

## Fixed

- **Strategic Mind, rolled by a player.** The card waits for the GM's DC, and the GM sets it there. The aid is now given then, on the GM's screen. 0.6.1 answered "No DC was set … press Use again" and never gave it.
- **Riposte Flourish and Deadly Reversal** are offered only with a melee weapon in hand. 0.6.1 offered them with none, spent the reaction and the Signature Act, and left the Strike to be made from the sheet, where Deadly Reversal's raise does not apply.
- **Blade Diversion** is rolled with the melee weapon in hand, counting what a Strike with it counts (Bravo Weapon Training's +4 among them; the best weapon if more than one), and is offered only with one. 0.6.1 rolled the bare attack bonus.
- An "until your next turn" effect ended twice by two quick turn changes no longer shows the GM an error.

The four ability descriptions in the Abilities pack say the above (Riposte Flourish, Deadly Reversal, Blade Diversion, Strategic Mind). Nothing else in the packs changed.

## Checks

verify-block1 to 4: 1406, 421, 94, 181. mutate-block1 to 4: 75, 190, 168, 350, all caught.
