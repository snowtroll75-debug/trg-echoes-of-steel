# Echoes of Steel 0.15.2 — a Trick Shot's save is rolled by the creature's owner

8 December 2026. **Needs TRG Prime 3.721.28** (unchanged).

0.15.1 was run from a player's screen on 8 December 2026 at Graham's request: `ECHOES_OF_STEEL_LIVE_TEST_0.15.1_PLAYER.md`. The firearms work for a player as they do for the GM, with one defect.

## What changed

- **Pin Shot, Disarming Crack and Forceback Shot** roll the target's save where the target is owned, through the core's `rollSaveFor`, with the sheet's modifiers. Before, a player's Trick Shot rolled the GM's creature's save on the player's client: the player's dice, and no reaction spell or conviction offered to the GM.

Nothing else changed. The packs are those of 0.15.0. The core is not touched: `rollSaveFor` and `withCheckModifiers` are existing exports.

**Run in Foundry as PC Tester with the GM connected (8 December 2026):** Forceback Shot and Pin Shot at the GM's creature. The save card was posted by the GM with the GM's dice; Fateful Temptation, Lucky Break, Saintly Intercession and the conviction question were asked on the GM's screen; a Success read "It holds its ground" on the player's card, and a Failure laid Slowed 1.

## Waiting for a decision (decided 8 December 2026: corrected through the core, 0.15.3)

Eight older automations roll another creature's save on the user's own client in the same way: Drill Sergeant's Roar, Echoing Howl, Wild Lunge, Steel Advance, Weight Behind the Blow, Boastful Declaration, Perfect Hunter and Staggering. The same two lines would correct each. Not changed.

## Tests

| Harness | Result |
|---|---|
| verify-block10b | 113 checks (6.22 new) |
| mutate-block10b | 371 mutations caught |
| Blocks 1 to 10a | re-run, pass |
