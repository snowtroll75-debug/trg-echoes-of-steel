# Echoes of Steel 0.15.1 — after the live test of the firearms

8 December 2026. **Needs TRG Prime 3.721.28** (the build of 8 December, which carries the two core corrections below).

0.15.0 was run in Foundry as GM on 8 December 2026 with Graham's approval: `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`. Loading, firing, nine misfire rows, Scatter Shot, the five Trick Shots, Deadeye's Discipline, Fan the Hammer and One Last Shot behaved as 0.15.0's notes say. Three defects were seen.

## What changed

- **The module's cards name the creature, not its token.** Scatter Shot, Ricochet (and its chooser), Fan the Hammer and One Last Shot named the token where the core's cards beside them named the creature.
- **Core 3.721.28, follow-up commit (R-0082):** the attack card of a shot already paid for reads "— the same shot." where it read "— null left."; and such a shot provokes nothing a second time, so a Scatter Shot fired beside an enemy raises one Attack of Opportunity card, not one for each creature in the cone.

The packs are byte for byte those of 0.15.0.

## Tests

| Harness | Result |
|---|---|
| verify-block10b | 112 checks (6.21 new) |
| mutate-block10b | 368 mutations caught |
| Blocks 1 to 10a | re-run, pass |
| Core verify-fixes-3721-28 / mutate | 65 checks (W3b new) / 102 mutations |

## Run in Foundry

**Run in Foundry as GM (8 December 2026, Test world, core 3.721.28 as rebuilt, module 0.15.1),** one Scatter Shot beside an enemy with a second creature in the cone:

| Tested live | Result |
|---|---|
| Install | Core 3.721.28 and module 0.15.1 load |
| The second creature's attack card | "Fired Scatter Loads (5) — the same shot." |
| Attack of Opportunity | One card for the discharge |
| The Scatter Shot card | "met by every creature in a 10-foot cone: B10 Target, B10 Ally" |

World restored: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11 tokens, time 122, 3,240 chat messages, paused, no combat.

**Not run live in 0.15.1:** the same corrections on Ricochet, Fan the Hammer and One Last Shot (they take the same lines; read by the harness). Everything listed as not run in `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md` is still not run.

