# Echoes of Steel 0.16.1 — three corrections from Block 11a's live test

8 December 2026. Needs TRG Prime 3.721.30. Installed in the Test world and re-tested there the same day (`ECHOES_OF_STEEL_LIVE_TEST_0.16.0.md`).

## Corrected

- **Feral Fury**: its extra Strike is made at the triggering Strike's own multiple attack penalty. It was one step further down.
- **Guardian**: it lends the bonus the weapon's potency rune actually gives, which the weapon's quality may hold below the tier written. It lent the tier written.
- **Defender's Charm**: cancelling its question gives a proper message.

## Readings confirmed

Graham, 8 December 2026: "Happy with your readings to confirm." The eight readings in 0.16.0's release notes stand.

## Still open

**Spellshot's extra base dice are not added to the damage.** The question is asked and the PP are spent. The core reads a weapon rule's base dice before that question is asked. A small core repair would fix it; it is put to Graham and is not built.

## Harness

| Tool | Result |
|---|---|
| verify-block11a | 87 checks, all pass |
| mutate-block11a | 295 mutations, all caught |
| verify-block1 to 10b, mutate-block1 to 10b | all pass |

The harness passed 0.16.0 with all three faults in it. They were found by running it.
