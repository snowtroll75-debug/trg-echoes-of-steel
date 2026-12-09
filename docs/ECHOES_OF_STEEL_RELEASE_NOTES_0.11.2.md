# Echoes of Steel 0.11.2 — Graham's rulings on the live test

5 December 2026. Graham's four answers to the questions the live test of 0.11.0 raised (`ECHOES_OF_STEEL_RULINGS_2026-12-05_BLOCK8.md`, "After the live test").

- **Needs TRG Prime 3.721.21** (0.11.1 needed 3.721.20).
- Install over 0.11.1. No migration. The Abilities pack changes (four descriptions); the Feats pack does not.

## Changed

| What | Now |
|---|---|
| **Reactive Rage, Invoke Mindless Rage** | Trained, as Invoke Rage is. Without a rank in Mental Focus each is refused before anything is spent or rolled: "a Trained action — you must be trained (at least 1 rank) in Mental Focus." A Furious Rager with no rank is not asked when a Strike hurts them |
| **Silent Flow** | Also asked when a check was rolled with "Set by the GM" and the GM then sets the DC on its card. Asked once per card |
| **Inspiring Tale** | Damage to the Demagogue asks no Spell Concentration check for it. It is still sustained, and still ends, as Inspire Courage does |

## Not changed

- A Fumble on Reactive Rage or Invoke Mindless Rage still begins the rage, Confused (Graham: "Yes").
- Beast's Instinct is not asked on a late DC: it adds to the roll, and a roll already on its card is not changed.

## Testing

- verify-block8: 111 checks (5 new). mutate-block8: 220 mutations (15 new), all caught.
- Blocks 1 to 7b verified again (2834, 422, 94, 181, 123, 119, 76, 58) and mutated again, all caught (75, 194, 169, 351, 187, 115, 120, 110).
- **Run in Foundry on 5 December 2026**, as GM and as the player: all three changes passed, with no defect found. See `ECHOES_OF_STEEL_LIVE_TEST_0.11.2.md`.
