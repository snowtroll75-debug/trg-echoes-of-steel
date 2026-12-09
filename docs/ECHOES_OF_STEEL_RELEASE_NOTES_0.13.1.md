# Echoes of Steel 0.13.1 — 6 December 2026

Repairs from the live test of 0.13.0 (`ECHOES_OF_STEEL_LIVE_TEST_0.13.0.md`). **Needs TRG Prime 3.721.24**, unchanged. Run in Foundry as GM and, for Interposing Veil, as the player.

- **Bulwark Line's question is now asked.** 0.13.0 looked for a weapon mode a Strike's check never carries, so no attacker was asked. It now asks every ranged weapon Strike (a missile weapon, or a weapon thrown) while a Bulwark Line stands.
- **Interposing Veil says which range warp reaches.** When the ally is more than 15 feet away, a notice names the step before the warps are chosen.
- **Riven Ground's +4 PP warp** reads "the affected ground becomes formidable terrain instead (select once)", Graham's wording of 6 December 2026.

## Known limits

- Interposing Veil is not offered before its caster has acted in the encounter (the core's Flat-Footed rule).
- Armour Lock's refusal reads the targets marked when the cast starts; a target changed in the cast's own picker is not checked again.
- On a Partial save Concussive Wave deals its damage and does not push, as the core's own basic-save spells read a Partial.

## Tested

verify-block9: 70 checks. mutate-block9: 177 mutations, all caught. Blocks 1 to 8b re-run: all pass.
