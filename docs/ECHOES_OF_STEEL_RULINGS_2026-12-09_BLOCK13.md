# Echoes of Steel — Graham's rulings, 9 December 2026 (Block 13)

The answers to `ECHOES_OF_STEEL_BLOCK13_AUDIT.md`, in Graham's words:

> 1. Yes refund on a result that is not a success or greater if that causes the action to fail.
> 2. This feat is tied to the realistic language learning rules which we are are not implementing as yet
> 3. Should read as follows: You can move away from an enemy as if using the Tumble (Acrobatics) action, using either your Culture skill or Warfare Lore specialist skill.
> 4. a and c
> 5. Should be fixated
> 6. Approve them
> 7. confirm as recommended

## What they mean for the build (0.20.0, on core 3.721.33)

1. **The ten Hero feats.** "Reroll" is conviction's Advantage (as Inner Tempest's B5-3). The point is refunded when the result is not a Success or better: Partial, Failure, Fumble or Blunder.
2. **Educated Ear.** Its "+2 ranks" half belongs to the Realistic Language Learning rules, which are not being implemented yet. It is built as text, saying so, and only the +1 circumstance to Lip Reading is applied.
3. **Tactical Retreat, as Graham rewords it:** "You can move away from an enemy as if using the Tumble (Acrobatics) action, using either your Culture skill or Warfare Lore specialist skill." The book's second sentence (out of a threatened area only, never through the enemy's space or into a threatened area) stands. The item carries Graham's wording, with the printed text noted.
4. **Still As Stone, "resistance to mental effects":** both (a) advantage on saves against mental effects, and (c) resistance to mental damage. Both last until the start of your next turn.
5. **Stage Presence:** "Fascinated" is **Fixated**, the core's condition (−2 status to attack and skill checks; no Concentrate actions unless about the object). It is applied for 1 round to the one creature chosen.
6. **Seams C1 and C2 approved.** They are built as TRG Prime 3.721.33 (R-0089), on branch `fix/echoes-block13-seams`:
   - C2 is `registerForcedMoveReaction`, used by Brace Against.
   - C1 is `heldChange` on `trgPrimeActionAttempt`, used by Quick Sheath.
   - The core's existing `trgPrimeActionAttempt` cost already serves Combat Acrobat's free Stand. No further core change was needed for it.
7. **R1 to R15 confirmed as recommended.**
