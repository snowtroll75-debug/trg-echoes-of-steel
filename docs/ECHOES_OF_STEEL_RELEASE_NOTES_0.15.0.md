# Echoes of Steel 0.15.0 — Block 10b: Chapter 6's firearms

7 December 2026. As ruled by Graham on 7 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`). **Needs TRG Prime 3.721.28**, which opens what firearms need of the core (R-0082).

**Run in Foundry as GM on 8 December 2026** (Test world, core 3.721.28, module 0.15.0), with Graham's approval: `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md` lists what was driven and what was not. Three defects seen there are corrected in 0.15.1.

## What it adds

Two new compendia:

| Pack | Contents |
|---|---|
| Echoes of Steel: Firearms | 10 firearms (handguns, rifles, support weapons) |
| Echoes of Steel: Ammunition & Propellant | 12 stacks: Bullets, Rifle Slugs, Scatter Loads; Piercing Core, Incendiary and Crystalline Rounds, each for handguns and for rifles; Common, Refined and Synergised Propellant |

And in the existing packs: Firearm Training, Full Metal Crafting, the Gunslinger archetype with Trick Shot, and its four feats (Deadeye's Discipline, Fan the Hammer, One Last Shot, Trick Shot Expansion). The Gunwright heritage and Gunforge Resonance, built earlier, now do what they print.

Every figure is the book's own table cell, read by `tools/content/extract-book-block10b.py`. The ammunition and propellant rules are the text Graham supplied on 7 December 2026.

## What the system does

| Entry | What happens | Class |
|---|---|---|
| Firearms | Table stats. Exotic: the core's −4 and Clumsy for the untrained | A |
| Load and Capacity | A firearm of more than one round fires from a magazine and refills it for its Load. One of a single round is loaded for each shot | A |
| Half a reload | Offered when a reload of a magazine begins: half the Load rounded up, for half the Capacity rounded down | B |
| Loading | As the reload completes you pick the rounds and the propellant (asked only where you carry more than one kind). Each shot then spends one round and one charge | B |
| Incorrect ammunition | Rounds made for another kind of firearm can be loaded: −2 to attack, and a misfire is rolled twice, the higher kept. The Blunderbuss takes Scatter Loads and nothing else | A |
| Rounds are not recovered | No firearm round or charge is offered back after a fight | A |
| Fired in melee | A firearm fired while engaged is at disadvantage, beside the core's −4 for firing engaged | A |
| Ballistic | The combined Armour Rending is doubled against worn armour that is not rigid | A |
| Piercing Core Rounds | AR +2, added before Ballistic doubles it | A |
| Incendiary Rounds | +1d6 fire damage; on a critical injury, 1d4 recurring fire damage on the target | A |
| Crystalline Rounds | +2d6 force damage; the firearm's Fumble DC +2 while loaded | A |
| Refined Propellant | Fumble DC −2 (minimum 4) | A |
| Synergised Propellant | Fumble DC −2 (minimum 4), damage +2 | A |
| Misfires | A confirmed fumble with a firearm rolls on the Firearm Fumble/Misfire table. Its rows are applied: conditions, damage, a dropped weapon, an attack redirected at an ally within the first range increment, a jam, a severe jam, an interrupted cycle, a weapon needing repair or destroyed, rounds lost | A |
| Clear Jam | A basic action, 2 AP, Manipulate. A Severe Jam takes 3: the third is taken as it is cleared, or the 2 are returned if you have not got it | B |
| Cycle the Action | A basic action, 1 AP, Manipulate, after an Interrupted Cycle | B |
| Firearm Repaired | A basic action, 0 AP: marks a firearm working again once its Repair check has been passed | D |
| Spread (Blunderbuss) | Fired with Scatter Shot: target a creature to aim; every creature in a cone half the first range increment long (10 feet) is attacked with one roll, for one Scatter Load. An ordinary Strike with it is refused and points here | B |
| Firearm Training, Gunwright | The ten firearms are martial weapons for you | A |
| Full Metal Crafting | Adds the Gunsmithing specialist skill | A |
| Gunforge Resonance | A full reload costs 1 AP less (never below 1). The daily fumble check passed without rolling is by hand | A / D |
| Gunslinger | Grants Quick Draw and Trick Shot. Agile and Finesse are for qualifying only | A / C |
| Trick Shot | Offered after a firearm Strike of yours at a creature, at no AP, while its Focus use is unspent; applying one spends the use (Refocus restores it) and is your Flourish for the turn. Pin Shot and Disarming Crack on a hit (the save is rolled and the condition laid until the end of the target's next turn); Ricochet on any roll (a second Strike at −4, half damage, no second round) | B |
| Trick Shot Expansion | Smoke Veil (the target and those adjacent are Concealed) and Forceback Shot (a Fortitude save or pushed 5 feet; 10 feet and Prone on a critical; the GM moves the token) | B |
| Deadeye's Discipline | A tick box on firearm attacks: +1 circumstance against a target Flat-Footed, Distracted or in Partial Cover. Trick Shot's saves use Mental Focus where that is the higher | B / A |
| Fan the Hammer | From its entry: 2 AP, once a turn, two Strikes with a Handgun-group firearm at one target, each at −3, for one round and one charge; 1d6 more precision damage on the second if both hit | B |
| One Last Shot | From its entry: a firearm Strike at 0 AP; its Focus use is spent by the core and restored by Refocus. Staying at 1 HP and Fatigued 1 is by hand | D |

Classes: A applied automatically; B offered or used on screen; C text; D by hand.

## Readings built on, confirmed by Graham on 8 December 2026

"Yes to all readings to confirm." Readings 1, 3, 5, 6, 9 and 10 were set out in the message he answered; the rest stood in these notes. "All" is taken to cover the fourteen.

1. **Specialist rounds** are stocked once for handguns and once for rifles and support weapons ("must be purchased or crafted for the appropriate weapon type and calibre"). The table's nine entries are twelve stacks.
2. **A support weapon fires Rifle Slugs** (the table's "Rifle/Support").
3. **A charge of propellant is spent with each shot**, from the stack chosen at loading, as the round is. A firearm whose propellant stack has run out cannot fire until it is reloaded with another.
4. **Reloading a firearm that still holds rounds** makes every round in it the kind just chosen. Nothing is lost by it, because rounds and charges leave their stacks only when fired.
5. **Fired in melee:** disadvantage beside the core's −4 for firing while engaged, not instead of it.
6. **Half a reload:** half the Load rounded up, half the Capacity rounded down, never less than one round.
7. **Ballistic and worn armour:** rigid or not is judged by the pieces covering the torso. Natural armour is not worn armour and takes the plain Armour Rending.
8. **Spread's cone** is the width of Foundry's cone template (about 53 degrees).
9. **Trick Shot** has one Focus use, as the core gives any Focus ability with no printed count: applying a Trick Shot spends it, and Refocus restores it. It is offered once the Strike has resolved, damage included. Pin Shot and Disarming Crack are offered on a hit; Ricochet and Smoke Veil whatever the roll. Ricochet spends no second round or charge.
10. **Fan the Hammer's "one-handed firearm"** is a firearm of the Handgun group, the Blunderbuss excepted.
11. **Synergised Propellant's "+2 base damage"** is +2 damage, untyped.
12. **A Severe Jam** is cleared by the same Clear Jam action, with a third AP taken as it is cleared.
13. **Misfire rows shared with the Core Rulebook** (Shot in the Foot, Friendly Fire, Errant Shot) are shown as the book prints them and applied by the core's own rule for the same result.
14. **Ricochet and a glancing blow:** each halves, so a glancing Ricochet deals a quarter.

## Not built

- **One Last Shot's trigger.** It is used from its entry; the system does not offer it at the moment you would be left dying, nor hold you at 1 HP.
- **Gunforge Resonance's daily automatic fumble check.** Spend the use and ignore the check.
- **Quick Draw for firearms only.** The Gunslinger is granted the core's Quick Draw as it is.
- **Repair.** The Repair check is made as for any object; Firearm Repaired then marks the firearm working. Nothing checks that the repairer has Gunsmithing.
- **Scrap recovered** ("equal to 50% of that used") is not tracked.
- **Improvised ammunition** has no item; the GM sets the "wrong rounds" mark by loading rounds of another kind.
- **A firearm renamed on a sheet** is not recognised as martial by Firearm Training or Gunwright, which go by the printed names.
- **Reloading out of combat.** The core reloads a magazine only in an encounter; outside one, set the rounds on the weapon's sheet.

## Testing

| Tool | Result |
|---|---|
| verify-block10b | 111 checks, all pass |
| mutate-block10b | 360 mutations, all caught |
| verify-block1 to 10a | all pass (3313, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72, 89) |
| mutate-block1 to 10a | all caught (75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180, 313) |
| Core 3.721.28 | verify-fixes-3721-28 64 checks, mutate 100; the core's battery is recorded in its repair log, R-0082 |

Not run in Foundry. What a live test must show is listed in `ECHOES_OF_STEEL_TEST_REPORT.md`.
