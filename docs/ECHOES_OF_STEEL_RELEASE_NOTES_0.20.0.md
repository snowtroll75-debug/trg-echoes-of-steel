# Echoes of Steel 0.20.0 — 9 December 2026: Block 13, the remaining general feats

**Needs TRG Prime 3.721.33** (R-0089, on branch `fix/echoes-block13-seams`: seams C1 and C2, approved by Graham on 9 December 2026). Audit: `docs/ECHOES_OF_STEEL_BLOCK13_AUDIT.md`. Rulings: `docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK13.md`.

Chapter 5 prints 42 general feats. The 28 not built before are now in **Echoes of Steel: Feats**, so all 42 are built. The Warlord's class feat Tactical Retreat was renamed Tactical Withdrawal in V1.5 and was built in 0.9.0; it is not part of this block.

## The feats

| Feat | What Foundry does |
|---|---|
| **The ten Hero feats** (Acrobatic, Artistic, Athletic, Climbing, Cultural, Deceptive, Diplomatic, Focused, Intimidating, Performing) | Conviction's Advantage on that skill gives its point back when the result is not a Success or better (ruling 1). "X is a class skill" is checked when the feat is picked |
| **Battlefield Intuition** | Tactical Awareness is 1 AP cheaper (min 1). On a Critical, an adjacent ally of your choice gets +1 circumstance on their next attack or save (1 minute) |
| **Be Still** | At the end of a turn you did not move in, +1 circumstance to Will saves until your next turn starts |
| **Still As Stone** | With Be Still: advantage on saves against mental effects and resistance to mental damage (ruling 4) |
| **Brace Against** | When a Shove (or a push like it) would move you, you are asked. Your reaction, Weightlifting (Athletics); beat the attacker's total and nothing moves (core seam C2) |
| **Coalition Master** | Advantage on Coalition Builder. An NPC whose attitude your Diplomacy improved (not from hostile) is remembered; your Diplomacy checks aimed at it add your class bonus |
| **Combat Acrobat** | +2 on Diving, Quick Feet and Rolling Out. Stand is free as your next action after a successful Acrobatics movement action |
| **Cunning Observer** | +2 on Social Leverage; the card reminds you of your question to the GM |
| **Cultural Adaptation** | A tick box on Culture for an unfamiliar culture. Use: name a culture after 10 minutes' observation for +2 tick boxes on Deception, Diplomacy, Intimidate and Perform with its members |
| **Educated Ear** | +1 on Lip Reading. The ranks half is text only: the Realistic Language Learning rules are not implemented yet (ruling 2) |
| **False Centre** | Asked as you roll initiative: a creature and Deception or Stealth against its Will DC. Flat-Footed until the end of your first turn, or −1 DB against it on a Fumble |
| **Graceful**, **Powerful** | Once a turn, an Acrobatics (Athletics) check with a d20 of 10 or less that is neither Fumble nor Blunder offers a reroll |
| **Quick Sheath** | In combat, the first weapon put away each round from the sheet costs 0 AP (core seam C1) |
| **Roll With It** | Rolling Out's Success: move 10 feet provoking nothing. A Critical: instead a High Jump, Long Jump or Tumble at 0 AP |
| **Rope Mastery** | +2 on Anchor Toss; a Critical barrier's 1d4 is on the card |
| **Stage Presence** | Social Leverage with Perform. On a Success, the creature you choose is **Fixated** for 1 round (ruling 5) |
| **Subtle Body Language** | In combat, the first Signalling each round is 1 AP; the ally's Perception check is on the card |
| **Tactical Retreat** | As Graham reworded it: Tumble with Culture or Warfare Lore (ruling 3). Tumble appears under Culture; Use asks which. The card repeats the limit |

## Readings

R1 to R15 of the audit, confirmed by Graham ("confirm as recommended"). Each is in `module/block13-rules.mjs`.

## Tests

- verify-block13: 72 checks.
- mutate-block13: 143 mutations, all caught.
- Blocks 1 to 12b re-run on core 3.721.33: all 36 harness entries pass. The older version pins accept 0.20.0 and 3.721.33.
- Run live in the Test world on 9 December 2026 with TRG Prime 3.721.33, 15 tests, all passing: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.20.0.md`.
