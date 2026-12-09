# Echoes of Steel 0.11.1 — repairs from the live test of 0.11.0

5 December 2026. Five defects found running 0.11.0 in the Test world, all in the module. See `ECHOES_OF_STEEL_LIVE_TEST_0.11.0.md`.

- **Needs TRG Prime 3.721.20**, as 0.11.0 did. No core change.
- Install over 0.11.0 or 0.10.1. No migration. The packs are 0.11.0's.

## Repaired

| Where | What was wrong | Now |
|---|---|---|
| Mindless Rager, "Who do I attack?" | The card named nobody and targeted nobody | The picked creature is named and targeted |
| A Mindless Rage's end | 60 of its 75 temporary HP were left | All of it goes. The module takes its share after the core has cleared its own |
| Silent Flow | Never offered | Offered on a critical Athletics, Acrobatics or Perception check in Iron Veil, in an encounter |
| Knight of the Sacred Order's aura | One move behind | Measured once the tokens have stopped moving |
| Block 7b's auras, Block 6's formation pass | Measured the same way as the Knight's aura | They wait for the tokens too |
| Carnivaleur | No +1 DB after a turn of 10 feet | Laid at the end of such a turn |

## Not changed

- Silent Flow is still not asked when the GM sets a check's DC after the roll: the core asks a module only as the check is rolled. A core change, for Graham to decide.
- The readings listed in 0.11.0's release notes still wait for Graham.

## Testing

- verify-block8: 106 checks (4 new). mutate-block8: 205 mutations (15 new), all caught.
- Blocks 1 to 7b verified again (2834, 422, 94, 181, 123, 119, 76, 58) and mutated again, all caught (75, 194, 169, 351, 187, 115, 120, 110).
- Each repair was run again in the Test world, as GM and, for three of them, as the player. Block 7b's auras and Block 6's formation were not run again live after the change to their timing.
