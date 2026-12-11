# Echoes of Steel 0.21.1 — Speed on the pooled key

11 December 2026. Graham: "I would also like you to repair the echoes of steel speed issue." Needs TRG Prime 3.721.33 or later, as before. No rules change.

## The fault

- **What was wrong.** The five races (Astoriath, Drazhkarin, Kyraxi, Minoth, Mithgarim) set their Speed with an override of the bare key `system.combat.movement.land`. The Aelori heritage added its +5 there too.
- **Why it matters.** Since TRG Prime 3.412.0 a Speed is a pool, at `system.combat.movement.land.base` beside its `item`, `status`, `circumstance` and `other` parts. An override of the bare node replaces the whole pool, so a status bonus to Speed (a Haste, say) was thrown away at every preparation. The core corrects bare keys only when Migrate World runs (`migrateMovementEffectKeys`), so a character given one of these races since then kept the fault.
- **How it was found.** While building Dreams & Shadows 0.1.0, whose tools were copied from this module's.

## The fix

1. **The packs.** The races' Speed overrides and Aelori's +5 now write `system.combat.movement.land.base`, as the core races do. `tools/content/builders.mjs` and `foundation.mjs` are corrected, so a rebuild cannot bring the bare key back.
2. **Characters who already have them.** When the world loads, the active GM's client moves any bare Speed key to `.base` on this module's own items: an item whose source is Echoes of Steel. Nothing else is touched. It runs each load and changes nothing once corrected.

## Harness

- **`verify-block1`:** 3,861 checks, all pass on TRG Prime 3.721.42. New:
  - no race or heritage writes a bare Speed key;
  - the Aelori +5 sits on `.base`;
  - two checks drive the repair (a bare key is moved and the rest left alone; an effect already pooled is left alone).
  - Putting the bare key back on the Minoth is caught.
- **Every block's version check** accepts 0.21.1.
- **Not run in this session:** the other blocks' harnesses need the book text (`eos_clean.md`), which this session does not have. They fail before running any check, with or without this change. The change touches only the race and heritage effects (covered by verify-block1) and Block 1's load-time pass.
