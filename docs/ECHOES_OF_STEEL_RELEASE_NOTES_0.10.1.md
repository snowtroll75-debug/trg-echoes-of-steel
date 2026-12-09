# Echoes of Steel 0.10.1 — what the live test of 0.10.0 found

5 December 2026. **Needs TRG Prime 3.721.17** (install the core first). Install over 0.10.0: the module's scripts and manifest only; the packs are unchanged. No migration.

0.10.0 was installed in the Test world on TRG Prime 3.721.16 and run as GM. Its harness had checked each decision against shapes the module assumed; four of those were not the shapes the core writes. 0.10.1 reads the core's own shapes, and the harness now builds them from the core's sources.

| What | 0.10.0 | 0.10.1 |
|---|---|---|
| Strongbow | Could never be taken: Weapon Focus (Bow) was looked for on an effect whose parent is named "Weapon Focus", and the core lays "Weapon Focus: Bow +1" on the character | Reads the core's `weaponFocusGroup` flag wherever it is |
| The stances' follow-ups | Never saw a stance: the core files a stance's flags under `flags.trg-prime` | `stanceMarkerOf` reads the marker where the core puts it: Bulwark's and Valor's allies, Ironwall's guard each round, and what goes when a stance ends |
| The mount | Never found: the steed was read as a uuid; the core records an actor handle | Found through the core's `resolveActorHandle`: Ride Like the Wind's +10 feet, Defender's Bond's dodge |
| A former mount | (hidden by the above) | Loses what the rider laid on it when the rider dismounts or no longer has the feat |
| Ride Like the Wind's fourth AP | Clamped away by each creature's AP maximum (core) | TRG Prime 3.721.17 (R-0070) |

Run live afterwards with 3.721.17, as GM and as the player: every opening of 3.721.16 and 3.721.17 and the feats listed in `ECHOES_OF_STEEL_LIVE_TEST_0.10.0.md` pass. Three observations there are for Graham (CR from three sources stacking; a mount needs to be in the combat tracker; a GM move of an Ironwall Knight on its own turn is refused).

Harness: verify-block7b 58 checks, mutate-block7b 110 mutations caught; Blocks 1 to 7 verified and mutated again.
