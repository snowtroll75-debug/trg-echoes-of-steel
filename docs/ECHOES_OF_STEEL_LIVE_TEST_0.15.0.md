# Echoes of Steel 0.15.0 — live test, 8 December 2026

**Run in Foundry as GM (8 December 2026, Test world, core 3.721.28, module 0.15.0).** Approved by Graham: "Yes, please install and test". Three level-20 test characters cloned for the test (a gunner, a hostile target in leather, an ally), placed on Caves in an encounter, removed afterwards. Dice were fixed where a particular result was needed (a natural 1, a d100 row, a failed save).

Three defects were seen and are corrected in **0.15.1** and a follow-up commit to core 3.721.28; they are listed after the table.

## Loading and firing

| Tested live | Result |
|---|---|
| Install | Core 3.721.28 and module 0.15.0 load; 14 packs, Firearms 10 and Ammunition & Propellant 12; no registration problem reported |
| Half a reload (Kyraxi Revolver, Capacity 6, Load 6) | Asked "Full (6 AP) / Half (3 AP)". Half: 3 AP, 3 rounds |
| Half a reload (Scatterlock Blunderbuss, Capacity 3, Load 3) | "Reload fully for 3 AP (3 rounds), or put in 1 round for 2 AP?" |
| A reload carried over a turn | "4 AP spent, 2 of 6 AP still needed. Progress carries over"; completed next turn without asking Full or Half again |
| The rounds and propellant choosers | Asked as the reload completes. Wrong rounds are offered and labelled "(incorrect: −2 to attack, misfires rolled twice)". Scatter Loads are not offered to the revolver; the Blunderbuss is offered Scatter Loads only |
| A reload with too few rounds | "Only 4 rounds to put in" |
| Each shot | 1 round and 1 charge spent, the magazine down by 1, the Strike 1 AP |
| A single-round firearm (Thurnock Rifle, Load 3) | 3 AP to load, rounds and propellant asked, "is now loaded"; one shot; a second Strike refused: "isn't loaded — reload it first" |
| Propellant run out | "has no propellant left for the shot"; the Strike refused |
| Piercing Core Rounds | "(AR +2)" on the attack card; damage card "reduced by 3 … Ballistic: the armour worn is not rigid — its DR is reduced by 6 instead" against leather |
| Bullets (AR 1) | "reduced by 1 … Ballistic … reduced by 2 instead" |
| Powerful | "+1" (revolver) and "+2" (Blunderbuss) "within 20 ft" |
| Fired while engaged | "Disadvantage" (18 and 3 rolled, 3 kept) and the core's "Engaged in melee −4" |
| Firearm Training | Without it "Non-proficient — exotic weapon −4"; with it no penalty |
| Refined Propellant | Fumble check DC 14 against the revolver's 16 with Common |
| Incorrect ammunition | "−2" on the attack; a misfire "rolled twice: 30 and 60, the higher kept" |

## Misfires

A natural 1, the core's fumble check, then the Firearm Fumble/Misfire table (named on the card).

| Row | Result |
|---|---|
| Failed Discharge | "The firearm fails to discharge. Nothing more." |
| Interrupted Cycle | Strike refused until Cycle the Action, 1 AP |
| Jam | Strike and reload refused; Clear Jam 2 AP |
| Severe Jam | With 2 AP, the 2 were returned; cleared with 3 |
| Friendly Fire | "The attack lands on B10 Ally" (the core's reroll; the printed wording shown) |
| Alchemical Backlash | "takes 1d6 fire damage: 4 rolled, 4 taken. Kyraxi Revolver is jammed" |
| Seized Mechanism | Fire and reload both refused, "needs repair" |
| Ruptured Mechanism | 3 rounds lost from the stack, 1d10 piercing (7) taken, needs repair; Firearm Repaired clears it |
| Catastrophic Failure | "The 1 round left in it is lost. … takes 2d10 piercing damage: 8 rolled, 8 taken. Kyraxi Revolver is destroyed. It cannot be repaired"; fire and reload refused: "is destroyed" |

## Scatter Shot

| Tested live | Result |
|---|---|
| An ordinary Strike with the Blunderbuss | Refused: "fires a cone: use Scatter Shot" |
| Scatter Shot, the aimed creature and one beside it in the 10-foot cone | Two attack cards on one roll (12 on both); the second's penalty row reads "Multiple Attack Penalty (Scatter Shot)" at the first's value; 1 AP; 1 Scatter Load, 1 charge and 1 round of the magazine spent, not 2 |

## Gunslinger

| Tested live | Result |
|---|---|
| Deadeye's Discipline | The tick box before the roll; ticked: "Deadeye's Discipline Circumstance +1" |
| Trick Shot, offered | After a hit: Pin Shot, Ricochet, Disarming Crack, Smoke Veil, Forceback Shot, No. After a miss: Ricochet and Smoke Veil only. Disarming Crack missing against a target with no weapon in hand |
| Its Focus use | 1 → 0 when one is applied; a second Strike the same turn offers nothing |
| Pin Shot | Reflex save against DC 30 (the Attack DC), a Failure: "Slowed 1 until the end of its next turn", expiring the next round |
| Disarming Crack | Fortitude save, a Failure: Flat-Footed until the end of its next turn |
| Ricochet | A second attack at the creature beside the target with "Ricochet Untyped −4"; no second round spent |
| Smoke Veil | The target and the creature adjacent both Concealed until the end of the gunner's next turn |
| Forceback Shot | Fortitude save, a Failure: "pushed 5 feet directly away … The GM moves the token" |
| Fan the Hammer | 2 AP; two Strikes each with "Fan the Hammer Untyped −3"; one round and one charge. Both hitting: the second's damage "4d10 + 1d6 … +1d6 precision damage". A second use the same turn did nothing and cost nothing |
| One Last Shot | One Strike at 0 AP; its Focus use 1 → 0; a second use did nothing |

## Defects seen, and corrected

1. **"— null left."** The attack card of a shot already paid for (the second creature of a Scatter Shot, a Ricochet, Fan the Hammer's second Strike) read "Fired Bullet (10) — null left". Core 3.721.28, follow-up commit: it now reads "— the same shot."
2. **One discharge provoked twice.** A Scatter Shot fired beside an enemy raised the Attack of Opportunity card once for each creature in the cone. Core, same commit: a shot already paid for provokes nothing again.
3. **Token names on the module's cards.** Scatter Shot, Ricochet, Fan the Hammer and One Last Shot named the token ("ZZ SW Cleric") where the core's cards beside them named the creature ("B10 Target"). Module 0.15.1: they name the creature.

**Seen, left as it is:** the misfire card reads "on the Firearm Fumble/Misfire fumble table" (the table's printed name, then the core's own words).

## Not run live

Anything from a player's screen. Incendiary, Crystalline and Synergised (not carried by the test character). Ballistic against rigid armour. Gunwright; Gunforge Resonance; Full Metal Crafting's Gunsmithing; a Repair check itself. A critical hit on Forceback Shot; a Ricochet that hits (the half damage); Deadeye's Mental Focus in place of the Attack DC (the test character's Mental Focus was lower). The other misfire rows (conditions, a dropped weapon, damage to the wielder). The rows of the table left to the GM. Rounds not offered back after a fight. A reload outside an encounter.

## The world afterwards

Restored: 19 actors, Caves 7 tokens, ZZ SW Sweep active and viewed, time 122, 3,240 chat messages (163 test cards removed), paused, no combat.
