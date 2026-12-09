# Echoes of Steel 0.12.0 and 0.12.1 — live test, 6 December 2026

Graham: "Yes" (install and test). Core 3.721.22 and module 0.12.0 were written to the PC with Foundry closed, the Test world launched, and Block 8b run as GM (Testing Dude) and, for one cross-client case, as the player (PC Tester) on a second client. Three defects were found in the module, repaired as 0.12.1, installed and run again. No defect was found in the core.

Test bed: a temporary scene and three temporary actors, deleted afterwards. Dice were fixed where a result was needed.

## Passed

| What | Seen |
|---|---|
| Install | 3.721.22 and 0.12.0 (then 0.12.1) load with no console error and no registration problem; the Feats pack holds 245 |
| The archetype gates | Ghostwood Stalker, Hurling Master and Longarm Disciple were refused on a character without their requirements, and accepted once met |
| T1 Returning Stance | A Dart thrown at 5 feet: "returns to your hand after the Strike (Returning Stance)", quantity unchanged. At 40 feet (second increment): thrown and spent |
| T1 Returning Strike | Refused at 40 feet ("beyond Dart's first range increment (20 feet)"). At 5 feet: returns, quantity unchanged, its declaration gone afterwards |
| T2 Mobile Thrower | Without the stance a thrown Strike beside an enemy posts the provoke card; in the stance it posts none. The stance costs 1 AP |
| T6 Pressure Point Mastery | A Minor critical, Yes: "treated as a Serious critical", the injury rolled as Serious, no damage (HP unchanged), and the card says so. Not offered on a Deadly critical |
| T6 Ambush Predator | With the turn marked "undetected" and the target the hunted prey: Minor read as Serious; with Pressure Point Mastery as well, "Ambush Predator, Pressure Point Mastery: a Minor critical is treated as a Deadly critical". A mark from an earlier turn is ignored |
| T7 Longarm Disciple | The "+1 class, an attack of opportunity" box is offered on a reaction's Strike and applied when ticked; it is not offered on an ordinary Strike |
| Perfect Hunter | A ranged hit on Flat-Footed prey, marked undetected: the Fortitude save is rolled against the Attack DC. Partial: half the damage again. Failure: the GM is asked, and on Yes the creature is at 1 HP. "Dying" (applied through the GM's step): 0 HP, Dying 1 |
| Brawl King | 1 AP; its tick box on a Gauntlet attack (+1 class); the first enemy hit gets the no-reactions state; a Brawling critical offers the Refocus |
| Pitfighter's Precision | Offered on a Gauntlet critical before damage; Flat-Footed laid on the target |
| Smash & Grab | Offered on the Gauntlet critical; the core's Grapple at 0 AP and the multiple attack penalty as it stood (−5) |
| Leverage the Blade | Offered on a Long Spear hit; the core's Trip at 0 AP at the penalty as it stood; counted as the turn's Flourish |
| Sudden Reposition | Offered at initiative; Yes enters Iron Veil and arms the Step |
| Instinctive Throw | Offered at initiative after it; a free thrown Strike at the selected creature |
| Veil Counter | Offered after a missed melee Strike; the Strike in return; on a hit the target's Speed 30 to 20 and the core refuses its Step ("Veil Counter forbids it"); gone as the Iron Veil Disciple's next turn starts |
| Twin Throw | Refused outside Double Stance. In it: 2 AP with Fast Throw, two thrown Strikes at one penalty, the attack counter 0 to 2 |
| Warding Tip, two clients | The player was asked on their own client; their attack of opportunity hit; the GM's attack roll then carried "Warding Tip (T8B Hero) Circumstance −2" and missed by it |

## Defects found in 0.12.0, repaired in 0.12.1 and run again

| # | Defect | Repair | Run again |
|---|---|---|---|
| 1 | Perfect Hunter's kill set the system's defeated mark, which in TRG Prime is "dying", and opened its value box | Sets the system's own "dead" | Passed: dead, no box |
| 2 | With the reactor and the attacker on one client, Warding Tip's aim left the attacker's own Strike pointed at the attacker, which then took its own damage | A reaction's Strike puts the user's targets back (Warding Tip and Veil Counter) | Passed: the hit landed on the defender |
| 3 | Leverage the Blade (and Smash & Grab) were offered on a reaction's own Strike, when the reaction was already spent | Not offered on a reaction's Strike | Passed |

## Asked of Graham, and ruled

Ruled on 6 December 2026: a Flourish is free again each following turn. Repaired in the core, TRG Prime 3.721.23 (R-0076), and run live the same day with 0.12.1: Piercing Step on the Longarm's turn, then Drunken Footwork allowed on the enemy's turn (its Step armed); a second Flourish within one turn refused. The question as put:

1. **Flourish on another creature's turn.** The core clears a creature's Flourish record as its own turn starts. So a Bruiser who used Pitfighter's Precision on their turn is refused Drunken Footwork until their next turn ("you may only use one Flourish action per turn"), and a Longarm who used Warding Tip is refused Leverage the Blade likewise. Is that intended, or is "once per turn" each turn in the round, so that a Flourish reaction on an enemy's turn is allowed?

## Seen, not defects of this release

- Leverage the Blade's Trip is the core's Trip Attack, an unarmed check whose text asks for a free hand; it was not refused with a two-handed spear in hand.
- Brawl King's once-an-encounter Refocus is spent by answering Yes even when the core finds nothing to restore.
- A creature killed by Perfect Hunter carries Dying as well as Dead, since its HP is taken to 0 first.
- Test set-up: an encounter made by script is not the viewed encounter until it is activated; the core's Flourish record and the provoke card need the viewed encounter.

## Not run live

Pitfighter's −2 option; Smash & Grab's Disarm and Leverage's Shove; Ambush Predator's Flat-Footed on a critical already Deadly; Perfect Hunter's Blunder through the GM's question and against a player's character; Instinctive Throw while surprised; Returning Strike's once-a-turn refusal; the notes of Silent Pursuit and Deceptive Throw. Each is covered by the harness.

## The world afterwards

19 actors, 2 scenes, ZZ SW Sweep active, world time 122, 3,240 chat messages, paused. The party sheet "Test" had collected the thrown weapons: its Dart and Javelin entries were removed and its Dagger count put back to 3. At launch the core posted "Bastion Pulse fades" for an effect that had run out; that message went with the test's own.
