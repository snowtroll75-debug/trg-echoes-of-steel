# Echoes of Steel 0.4.0 — release notes

30 November 2026. Block 3: the Beastwalker and the Berserker. Needs TRG Prime 3.721.5. Prepared for review; not published.

## What is new

- **Echoes of Steel: Classes**, a new pack with the Beastwalker and the Berserker. Adding the class grants its feats and abilities.
- **Shifting**, a Meditation action against your own Level DC, rolled by pressing Use on Animal Shift or Natural Aspect.

| Shifting result | AP | Then |
|---|---|---|
| Critical | 1 | Usable again 10 minutes after it ends |
| Success | 1 | Usable again 1 hour after it ends |
| Partial | 2 | As Success |
| Failure | 2 | No transformation; the Focus use is kept |
| Fumble | 2 | No transformation; locked until your next daily preparation |

- **Animal Shift:** Agile or Brawn, chosen once. The core's Shape Of The Animal as an innate spell for 1 hour, warped free up to your level.
- **Natural Aspect:** bite, claws, Scent, Nightvision, climb 20 ft., burrow 15 ft. or swim 30 ft. for 10 minutes.
- **Natural Fighter**, **Natural Resolve**, **Pain Resistance**, **Furious Resolve**, **Focused Anger** and **Unhindered Motion** apply themselves.
- **Careless Strike** is offered as your turn begins.

## Your rulings, as built

Both class types count for the Beastwalker. Focus and the Shifting wait both apply. Animal Shift is warped by character level. The Shifting result sets the AP for both abilities. A Failure costs 2 AP and nothing more. Natural Fighter applies in any Animal form and not under Natural Aspect. "Encumbrance penalty" is read as ACP. Careless Strike's bonus is untyped. Invoke Mindless Rage waits for Block 8. Shifting & Druids is left.

## For your decision

1. **The animal form gives 0 temporary HP** (D16). The spell's temporary HP equals its PP cost and the core counts an innate cast as 0 PP. Should it be 4?
2. The core's form dialog says "Both cost the same 2 AP" under Animal Shift (D17). The right AP is charged.

## Install

Unzip over `Data/modules/trg-echoes-of-steel/` with the world shut down (two packs changed: Abilities, and the new Classes).

## Tested

`verify-block3` 93 checks, `mutate-block3` 166 mutations; Blocks 1 and 2 re-run clean. Live as GM and as a player in the Test world: see the test report, which also lists what was not tested.
