# Echoes of Steel 0.12.0 — 6 December 2026

Block 8b: the 20 archetype feats of Chapter 5, as ruled by Graham on 6 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK8B.md`). **Needs TRG Prime 3.721.22.** Harness only: not yet run in Foundry.

Each feat is a class feat that needs its archetype. Gunslinger's four wait for Block 10.

## Bruiser

| Feat | What happens |
|---|---|
| Smash & Grab | Offered on a critical with a Brawling weapon (or an improvised one): your reaction for a Grapple or Disarm at 0 AP, at the multiple attack penalty as it stands |
| Pitfighter's Precision | Offered on that critical before damage, once a turn: the target Flat-Footed until its next turn starts, or −2 circumstance on its next attack roll |
| Drunken Footwork | Offered when a melee attack misses you, once a turn: your reaction for a 5-foot Step |
| Brawl King | Use, 1 AP, a stance: +1 class to melee attacks with a Brawling weapon (a tick box); a Refocus at 0 AP offered once an encounter on a Brawling critical; the first enemy you hit each turn cannot take reactions until its next turn starts |

## Ghostwood Stalker

Declare "undetected by your prey" with Ghostwood Stalker's own button as your turn starts. It marks the turn.

| Feat | What happens |
|---|---|
| Silent Pursuit | A note: by hand |
| Ambush Predator | Your first weapon critical on your hunted prey that turn is one severity higher; one already Deadly leaves it Flat-Footed until the end of your next turn |
| Perfect Hunter | A ranged hit on your Flat-Footed prey, once a turn: its Fortitude save against your Attack DC, with Graham's new results. A Partial deals half the damage again. 1 HP, 0 HP and dying, or killed is put to the GM first |

## Hurling Master

| Feat | What happens |
|---|---|
| Returning Strike | Use, 1 AP, once a turn: a thrown Strike within the first range increment; the weapon is not spent |
| Returning Stance | Use, 1 AP, a stance: every thrown Strike within the first increment returns |
| Twin Throw | Use, 3 AP, in Double Stance with two thrown weapons: two Strikes at one target, as Double Slice makes its two |
| Fast Throw | Twin Throw costs 2 AP |
| Mobile Thrower | Use, 1 AP, a stance (Graham): thrown Strikes provoke no attacks of opportunity |
| Deceptive Throw | A note: the core does not measure Feint's range, so nothing needs opening |
| Instinctive Throw | Offered as you roll initiative, unless surprised: a free thrown Strike at the creature you select |

## Iron Veil Disciple

| Feat | What happens |
|---|---|
| Sudden Reposition | Entering Iron Veil arms a 5-foot Step; entering Iron Veil is offered as you roll initiative, surprised or not |
| Veil Counter | Offered when a creature in your reach misses you with a melee Strike: your reaction for a melee Strike; on a hit, −10 feet Speed and no Step until your next turn starts |
| Pressure Point Mastery | Offered on a melee critical below Deadly, before damage: no damage, one severity higher |

## Longarm Disciple

| Feat | What happens |
|---|---|
| Leverage the Blade | Offered on a hit with a Reach weapon, once a turn: your reaction for a Trip or Shove at 0 AP |
| Warding Tip | Offered before a creature in your Reach weapon's reach rolls a melee attack at you or an ally beside you, once a turn: your reaction for an attack of opportunity; on a hit its attack takes −2 circumstance |
| Piercing Step | Use, 0 AP, once a turn: a 5-foot Step |

Also: Longarm Disciple's +1 on attacks of opportunity is now offered only on a reaction's melee attack.

## Where it differs from the audit's proposal

See the rulings record: "undetected" is the button and not a box on the Strike; a kill is 0 HP and the defeated mark; Twin Throw's second-Strike fumble; Mobile Thrower's other reactions; two bonuses that stay tick boxes.

## Testing

| | |
|---|---|
| verify-block8b | 62 checks |
| mutate-block8b | 93 mutations, all caught |
| verify-block1 to 8 | 2954, 422, 94, 181, 123, 119, 76, 58 (7b), 111 |
| mutate-block1 to 8 | 75, 194, 169, 351, 187, 115, 120, 110 (7b), 220, all caught |

Not installed and not run in Foundry. Every Use button, offer and hook is read as source by the harness, not run.
