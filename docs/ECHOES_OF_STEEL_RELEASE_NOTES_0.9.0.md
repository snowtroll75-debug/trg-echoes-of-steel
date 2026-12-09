# Echoes of Steel 0.9.0 and 0.9.1 — Block 7a: the class feats

**0.9.1 (the same day), on TRG Prime 3.721.15.** Graham: the readings below are confirmed; Flying Blade's seam D50 built ("Please do it") and declared, so Flying Blade is automatic; Commanding Presence's Conviction is spent through the core ("Yes please"). The rest of these notes are 0.9.0's.

4 December 2026. As ruled by Graham on 4 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md`), from the rulebook V1.5.

- **Needs TRG Prime 3.721.14** (D40 to D45 and D47 to D49, R-0067). Install the core first.
- **Harness only: not yet run in Foundry.** Live testing waits for Graham's approval.
- Install over 0.8.1. No migration. The Feats pack gains 63 documents; Frenzied Attack and Guarding keep their ids.

## What is in it

- **65 class feats:** the 56 of the Beastwalker, Berserker, Bravo, Warlord and Warmage, and the 9 general class feats (Distance Thrower, Finesse Thrower, Guarding, Momentum Charge, Raging Recovery, Ride By Attack, Sacred Smite, Shatter the Guard, Wound the Advance). The core's feat picker gates them by the class or class type in their traits.
- **The 36 "Existing Feats"** opened to the five classes (Q12).
- **Graham's text:** Pack Mentality (Q2); Steel Advance's Blunder (Q3); Fortunate One (Q4) and Furious Resilience (Q7); Commanders Orders repeatable (Q11). Each feat says so where its text changed.

## How each kind of feat works

| How | Feats |
|---|---|
| Declared to the core (3.721.14) | Tactical Fortune (D40); Hold the Line, Hampering Strike, Anchor the Advance (D41); Critical Rager (D42); Arterial Wound (D43); Furious Resilience (D44); Raging Will, Raging Recovery (D45); Primal Endurance (D47); Distance Thrower (D48); Finesse Thrower (D49) |
| Automatic | Determined Rager, Negotiator, Tactical Skill, Very Tough Mudder, Cloak & Blade, Arcane Bulwark, Cage of Iron, Momentum Dancer, Battle Rhythm, Inspired Bravery, Inspiring Stance's aura, Vigilant Stance's attack of opportunity, Order of Violence's die, Sacred Smite's packet |
| Tick boxes | Pack Mentality, Duellist's Swagger, Vigilant Stance's Reflex save, Arcane Bulwark's advantage |
| Offered on screen | Fortunate One, Defender, Dodging Panache, Guarding, Mocking Counter, Furious Counter, Steel Advance, Frenzied Endurance, Tactical Presence, Elemental Impact, Beast Shift; reminder cards for Clawed Grapple, Menacing Swordplay, Shatter the Guard, Shifting Riposte, Blade Waltz, Flourish of Steel, Bloodlust, Warded Advance, Cataclysmic Follow-Through, Point Blank Devastation |
| Use buttons | Echoing Howl, Wild Lunge, Frenzied Attack, Mindless Strike, Raging Will, Rampaging Assault, Shielding Cape, Commanders Insight, Commanders Orders, Dread / Inspiring / Vigilant Stance, Targeted Strike, Ride By Attack, Sacred Smite, Wound the Advance |
| Notes only | Animal Friends, Animal Tongue (constant innate spells, ruled warped, Q8) |

Changed in earlier blocks' code:

- **Block 3:** Animal Shift asks Beast Shift's owner for the animal shape or a beast's (Shape Of The Beast's Predator or Brawn), cast the same way.
- **Block 4:** Battle Performer's success heals Duellist's Swagger's level in HP (Charisma times a day). Tactical Manoeuvre's card adds Tactical Withdrawal's free move. Mocking Counter's Showstopper costs no AP.
- **Block 5:** Arcane Momentum's +2 with Battle Rhythm. Arcane Impact offers Elemental Impact's types.

## Readings I took (confirmed by Graham, 4 December 2026)

1. **Frenzied Attack:** the second attack also takes the next multiple attack penalty step, as any second attack does. The book does not say it is free of it.
2. **Rampaging Assault:** the extra Strike costs no AP (it is "additional"), at full attack bonus.
3. **Mindless Strike:** 3 AP for the pair, neither with a multiple attack penalty.
4. **Mocking Counter:** Showstopper still needs and spends the Signature Act's use; only its AP is waived.
5. **Defender:** the class bonus is taken off the attack's total once it has hit, which is the same as adding it to the DB.
6. **Guarding:** the attack is made against the guard's DB +1. The damage is moved to the guard by hand.
7. **Commanders Orders:** each copy is named for its order, "Commanders Orders (Order of Aid)", so the sheet shows which is which.
8. **Echoing Howl:** a Meditation check against your Level DC. Its AP (the Shifting action's) is spent by hand.
9. **The stances' range:** "within the range of your Commanding Presence" is read as 30 feet.
10. **Vigilant Stance:** the core's approach opportunity is offered when a foe moves adjacent. A reach weapon's farther squares are by hand.
11. **Ride By Attack:** 2 AP is Command an Animal (1) and the Strike (1).

## By hand

Guarding's damage; Momentum Charge; the mount's move in Ride By Attack; Momentum Dancer's 1d4 precision; Sacred Smite's essence critical; Inspired Bravery's "studied"; Dread Stance's Deadly quality and frightening; Steel Advance's push; Vigilant Stance's DB.

## Found in the old code

Block 4's Commanding Presence spent its Conviction point by writing the value, so it did not count against the core's one point a round (or Tactical Fortune's two). Fixed in 0.9.1.

## Testing

- `verify-block7`: 72 checks in 0.9.0, 74 in 0.9.1. `mutate-block7`: 108 mutations, 114 in 0.9.1, all caught. 0.9.1: mutate-block4 351 (Commanding Presence's spend).
- Blocks 1 to 6 re-run on 3.721.14: verify all green (2495, 422, 94, 181, 123, 119 checks); mutate all caught (75, 194, 169, 350, 187, 115).
- Pins moved to 0.9.0 and 3.721.14 in verify-block2 to 6 and mutate-block4 to 6. verify-block3's 4.8 now reads a Beast form as an Animal Shift form (with a new mutation); verify-block1 leaves Block 7's feats out of its counts.
