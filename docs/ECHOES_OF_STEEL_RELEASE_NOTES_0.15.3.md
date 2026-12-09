# Echoes of Steel 0.15.3 — forced saves are the core's to relay

8 December 2026. **Needs TRG Prime 3.721.29.** As decided by Graham on 8 December 2026: "fix the decisions please, go with your recommendation on each".

**Run in Foundry on 8 December 2026** as the GM and as PC Tester with the GM connected (Test world, core 3.721.29, module 0.15.3), with Graham's approval. See "Run in Foundry" below.

## What changed

- **TRG Prime 3.721.29 (R-0083)** rolls a save that an automation forces on another creature where that creature is owned. With it, and with no change to their own code, these eight roll the GM's creature's save on the GM's client when a player uses them: **Drill Sergeant's Roar, Echoing Howl, Wild Lunge, Steel Advance, Weight Behind the Blow, Boastful Declaration, Perfect Hunter** and **Staggering**. Each reads only the save's degree, which is what the relay returns.
- **Trick Shot's save** (Pin Shot, Disarming Crack, Forceback Shot) goes back to the core's helper. 0.15.2 called the core's relay itself, as a stopgap on 3.721.28; with 3.721.29 the helper does it, and the module holds one path.
- The module now needs 3.721.29, in `module.json` and in its own check at start-up.

The packs are those of 0.15.0.

## The other two decisions

- **"Saving save"** is corrected in the core (R-0084): a save a reaction's card cannot name is a "saving throw".
- **`game.combat` empty for an instant** was looked into and nothing was changed: it was the test's own doing (an encounter made by script and never made active). `release-notes-3.721.29.md` has the finding.

## Tests

| Harness | Result |
|---|---|
| verify-block10b | 113 checks (6.22 re-seated on the core's relay) |
| mutate-block10b | 373 mutations caught |
| Blocks 1 to 10a | re-run, pass |
| Core verify-fixes-3721-29 / mutate | 15 checks / 27 mutations |

## Run in Foundry

| Tested live | Result |
|---|---|
| Install | Core 3.721.29 and module 0.15.3 load |
| Drill Sergeant's Roar, used by the GM | As before: the target's Will save on the GM's client |
| Drill Sergeant's Roar, used by the player on the GM's creature | The save posted by the GM with the GM's die; Fateful Temptation asked on the GM's screen; the player's card "B10 Target: Critical — unaffected" |
| Pin Shot, by the player | The Reflex save posted by the GM, its reactions and conviction asked there; a Failure; "Slowed 1 until the end of its next turn" on the player's card and on the creature |
| Echoing Howl, by the player | Its own Meditation check rolled on the player's client, as it should be; it failed (the test character has no Meditation), so the howl's save was not reached |

World restored: 19 actors, Caves 7 tokens, ZZ SW Sweep active, time 122, 3,240 chat messages, paused, no combat.

**Not run live:** Echoing Howl's save, Wild Lunge, Steel Advance, Weight Behind the Blow, Boastful Declaration, Perfect Hunter and Staggering from a player's screen. They ask the same helper in the same way as Drill Sergeant's Roar; Disarming Crack and Forceback Shot on 0.15.3 (the same line as Pin Shot).
