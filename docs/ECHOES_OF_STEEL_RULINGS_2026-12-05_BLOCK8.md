# Echoes of Steel — Graham's rulings on the Block 8 audit (5 December 2026)

Answers to the eleven questions of `ECHOES_OF_STEEL_BLOCK8_AUDIT.md`, as given at 05:35.

| Question | Graham | Built as |
|---|---|---|
| Q1 Scope | "Yes" | Block 8a: the 23 archetypes (not Gunslinger), the abilities they grant, the three openings. 8b: the 20 archetype feats. Gunslinger and its four feats with Block 10's firearms |
| Q2 Feral Reprisal's progression | "+10 skill ranks in the two skills (each skill)" | The two skills printed, Perform and Religion, +10 ranks each: `Perform and Religion both +10 ranks`, which the core's gate reads. Dervish's line, the same words, is written the same way |
| Q3 Marshal's "Charisma 15" | "Yes" | Cha +3. The feat's text keeps the printed line and says so |
| Q4 Open archetypes | "Yes" | Marshal and Wildheart carry no trait and exclude the class they copy: "Non-Warlord", "Non-Beastwalker", as the core's Gleeman is "Non-Bard" |
| Q5 Dervish "Level 1 only" | "Yes" | The core's picker reads "Level 1 only" as a level cap and refuses the feat after 1st level |
| Q6 Boastful Declaration | "Should just be a reaction" | A reaction with no AP cost, offered when a Strike deals the Bravo HP damage. The ability's text says so (printed "Action 1 AP; Trigger …") |
| Q7 Inspiring Tale | "Yes" | Inspire Courage cast as an innate spell at the character's level's PP (the innate ruling of 1 December 2026), spending the Signature Act's one use |
| Q8 Mindless Rage's targets | "Yes" | Mindless Rager's Use, "Who do I attack?": one creature picked at random from those within the Berserker's reach, allies included (from everyone on the scene when nobody is within reach), targeted and named on a card |
| Q9 Primal Rager's "Verdant Tradition" | "No, this means that Verdant must have been selected as your tradition, either granted automatically from class or as your tradition pick if a non-caster." | The module refuses the feat unless the character's tradition is verdant (the class's, or the sheet's tradition field for a non-caster). The damage half of the question was not answered: built as printed, 1d6, "2d6 at BAB +6, 3d6 at BAB +12 etc" (so 4d6 at BAB +18) |
| Q10 Tactical Commander's bonus Conviction | "Yes" | Kept apart from the pool (a record on the Warlord for the encounter), spent by Commanding Presence before the pool's own, lost when the encounter ends |
| Q11 Seams | "approve all" | TRG Prime 3.721.20 (R-0073): S1 to S5. S6 needed no change (the core has read a feat's `classMagic.tradition` since 3.680.0) |

## Found while building, for Graham to confirm or correct

These are readings taken where the audit did not ask. Each is in the release notes for 0.11.0.

1. **Q9's damage progression** (above): built as printed.
2. **Brutal is not a trait the core knows.** It is Chapter 6's ("+2 base damage on a successful hit"), not yet built. Bruiser's Brawling weapons are given the trait and its +2 damage directly. When Chapter 6's Brutal is built it must not add a second +2 for a Bruiser.
3. **A weapon enhancement had no way to know a Strike was thrown**, and the core's conditionals read a thrown Strike as ranged, so Hurling Master's "+1 with any kind of thrown weapon" could not be given without giving it to a bow or to a dagger in the hand. 3.721.20 tells a weapon enhancement `thrown` on the attack and damage rolls. This is one small opening more than S2 as the audit described it.
4. **A module could not begin a rage.** 3.721.20 adds two helpers, `rageRefusal` and `beginRage`, for Reactive Rage and Invoke Mindless Rage (counted with S5).
5. **Arcane Juggernaut's heavy armour proficiency** is the core's feat "Armour Proficiency, Heavy". A granted-feat line splits on commas, so the feat is added by the module when the archetype is taken (or by its Use), not by the line.
6. **Marshal's "Selected Class skill +10 ranks"**: the core's gate is given the four skills the archetype offers, any one at +10; which one was selected is the GM's to hold the player to.
7. **Bravura's Daring Dash** ("You ignore reactions caused by movement"): Daring Dash already provokes nothing (ruled 3 December 2026), so no Conviction is asked for it.
8. **Mindless Rage's "+3 to all Strength and Constitution based checks"** is laid where the core's rage lays its +2: Athletics, Fortitude saves, Will saves, melee attack rolls. Its damage bonus is the core rage's +2.
9. **Tactical Commander's bonus point** does not count against the core's one Conviction a round, because it is not spent from the pool.
10. **Strategic Command's bonus AP** is the core's Quickened on the ally until the end of their next turn: one more AP at the start of that turn.

## After the live test (5 December 2026)

Graham's answers to the four questions the live test of 0.11.0 raised. Built in 0.11.2, on TRG Prime 3.721.21.

| Question | Graham | Built |
|---|---|---|
| Silent Flow is not asked when the GM sets a check's DC after the roll. A core change? | "Yes" | TRG Prime 3.721.21 asks a check reaction registered `lateDC` when the GM sets the DC. Silent Flow is registered so |
| Should Invoke Mindless Rage and Reactive Rage need a rank in Mental Focus, as Invoke Rage does? | "Yes" | Each refuses without a rank, in the core's words, before anything is spent or rolled. An untrained Furious Rager is not asked |
| A Fumble on either still begins the rage, Confused, as a fumbled Invoke Rage does. Is that what you want? | "Yes" | No change |
| Inspiring Tale is "not magical", yet the core asks its Spell Concentration check when the Demagogue takes damage. Leave it, or exempt it? | "Exempt it" | TRG Prime 3.721.21 lets an innate cast say damage does not interrupt it. Inspiring Tale's cast says so |

## Confirmed (5 December 2026)

Graham's second set of answers the same day. Nothing in the build changes.

| Point | Graham |
|---|---|
| Primal Rager's damage as printed: 1d6, 2d6 at BAB +6, 3d6 at +12, 4d6 at +18 | "Yes that is correct" |
| Marshal's progression gate counts any of the four skills the archetype offers | "Yes that is fine" |
| The fourteen readings in 0.11.0's release notes ("Readings taken where the book is silent"), and the five smaller observations in `ECHOES_OF_STEEL_LIVE_TEST_0.11.0.md` | "as your suggestion": each stands as built |

Nothing from Block 8a is open with Graham.
