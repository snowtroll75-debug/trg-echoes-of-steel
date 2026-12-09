# Echoes of Steel 0.15.1 — live test from a player's screen, 8 December 2026

**Run in Foundry as the player "PC Tester" (8 December 2026, Test world, core 3.721.28, module 0.15.1),** with the GM "Testing Dude" connected in a second tab to answer what only a GM can. Asked for by Graham: "Run as PC Tester before moving onto block 11". The gunner was owned by PC Tester; the target (in leather, hostile) and the ally (in Full Platemail) were the GM's alone. Dice were fixed where a result was needed. The actions were started through the same functions the sheet's buttons call (reload, Strike, basic action, feat Use), on the player's client.

One defect was found and is corrected in **0.15.2**; the same fault stands in eight older automations and waits for Graham's word (below).

## From the player's screen

| Tested live | Result |
|---|---|
| Reload, half | "Full / Half" asked of the player; rounds and propellant choosers; 3 AP, 3 rounds |
| Reload, full, over two turns | "4 AP spent, 2 of 6 AP still needed"; completed with 2 AP the next turn |
| A reload with a short stack | 5 Incendiary Rounds into a revolver holding 1: "5 rounds ready … Only 4 rounds to put in" (the magazine holds no more than the stack it fires from) |
| A Strike at the GM's creature | Round, charge and magazine spent; the damage reached the target through the GM (150 → 125) |
| Crystalline Rounds | "(+2d6 force damage)" on the attack card, "11 force damage (2d6)" on the damage card; the fumble check at DC 18 (the revolver's 16, +2) |
| Incendiary Rounds | "(+1d6 fire damage)"; on a critical injury "B10 Target takes 3 recurring fire damage (1d4)", and the target carried "Recurring Damage 3 (Fire)" |
| Synergised Propellant | Damage "5d10 + 2"; a charge spent with each shot |
| Refined Propellant | Fumble check DC 14 |
| Ballistic against rigid armour | Against Full Platemail: "reduced by 1", with no Ballistic line; against leather the same shot reads "reduced by 2 instead" |
| A misfire: Jam | Rolled, named and applied on the player's client; a Strike refused; Clear Jam 2 AP cleared it |
| A misfire: Friendly Fire | "The attack lands on B10 Ally" |
| A misfire: Catastrophic Failure (Thurnock Rifle) | "takes 2d12 piercing damage: 12 rolled, 12 taken. Thurnock Rifle is destroyed"; fire and reload refused |
| Thurnock Rifle | Loaded for 3 AP, rounds and propellant asked, one shot |
| Deadeye's Discipline | The tick box before each firearm attack |
| Trick Shot | Offered to the player after each Strike while its Focus use was unspent; not offered again in the turn |
| Pin Shot, the save failed | Slowed 1 laid on the GM's creature through the GM |
| Ricochet | The second attack at the GM's ally with "Ricochet Untyped −4" and "— the same shot."; when it hit, "20 Piercing damage (4d10, half damage)" |
| Forceback Shot, the save made | "Success. It holds its ground." |
| Fan the Hammer | 2 AP; both Strikes at −3; the second "— the same shot." and "4d10 + 1d6"; its card names "B10 Target" |
| One Last Shot | 0 AP; its Focus use 1 → 0; its card names "B10 Target" |
| Scatter Shot | An ordinary Strike refused ("fires a cone: use Scatter Shot"); one roll at both of the GM's creatures, both damaged; one load, one charge; "met by every creature in a 10-foot cone: B10 Target, B10 Ally" |

## The defect: a Trick Shot's save was rolled on the shooter's client

Pin Shot, Disarming Crack and Forceback Shot make the target save. 0.15.1 rolled that save through the companion helper `rollCheck`, which rolls on whichever client calls it. From a player's screen, against a creature the player does not own, the save was rolled with the player's dice and posted by the player, and the GM was never asked: the creature's reaction spells (Fateful Temptation, Lucky Break, Saintly Intercession) and its conviction were not offered to anyone.

**0.15.2:** the save goes through the core's own relay, `rollSaveFor` ("a save rolled where the creature is owned"), with the sheet's modifiers from `withCheckModifiers`. Both are existing core exports; nothing in the core changed. Seen live after the change: the save card is posted by Testing Dude, with the GM's dice; Fateful Temptation, Lucky Break and Saintly Intercession and the conviction question appear on the GM's screen; the result comes back to the player's Trick Shot card; a failed save lays its condition.

**The same fault, not changed:** eight older automations roll another creature's save the same way — Drill Sergeant's Roar (Block 6), Echoing Howl, Wild Lunge and Steel Advance (Block 7), Weight Behind the Blow (7b), Boastful Declaration (8a), Perfect Hunter (8b) and Staggering (10a). They are right when the GM uses them and wrong in the same way when a player does. They are left as they are until Graham says.

## Seen, and not the module's

- **`game.combat` is empty for an instant after an actor is updated.** Foundry's tracker clears its viewed combat while it redraws. A reload called in the same breath as an AP change answered "Reloading a magazine spends Action Points, which only apply during combat". It happened only where the test script changed AP and called the reload at once; nothing a hand on a mouse can do that fast, but any core code that updates an actor and reads `game.combat` on the next line could meet it.
- A test setup trap: creatures cloned from the ZZ SW characters are owned by PC Tester. Until that was taken away the player "owned" the target, and its reaction dialogs came to the player for that reason.
- One reaction dialog on the GM's screen read "must attempt a Saving save" (the core's wording for a save it could not name).

## Not run from a player's screen

The four misfire rows that leave the firearm needing repair or its cycle interrupted (run as GM); Disarming Crack and Smoke Veil (run as GM); a critical on Forceback Shot; Gunwright; Gunforge Resonance; Gunsmithing and a Repair check; rounds not offered back after a fight; a reload outside an encounter. Nothing was clicked on the character sheet itself: the functions behind its buttons were called.

## The world afterwards

Restored: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11 tokens, time 122, 3,240 chat messages (149 test cards removed), paused, no combat. Only Testing Dude connected.
