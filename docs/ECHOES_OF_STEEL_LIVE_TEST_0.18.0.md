# Echoes of Steel 0.18.0 — live test (Block 12a, mass combat units)

9 December 2026. Test world, Foundry 14.367, TRG Prime 3.721.32. GM: Testing Dude, at localhost:30000 in the built-in browser. Player: PC Tester, in a second tab at 127.0.0.1:30000. Chrome was not connected.

**Set-up, all throwaway:** a folder "ZZ EoS Mass Combat" holding:
- the Fiends & Fables Skeleton Warrior and Goblin Warrior;
- "ZZ EoS Commander", a copy of Valmorius 4 given Leadership, Advanced Manoeuvres, Morale Booster and Indomitable Leader;
- two units made from the creatures.

Tokens went on Caves (5-foot squares). A combat was run there for three rounds.

**Result:** everything passed after four fixes, each built, run through the harness, installed and re-run in the world. No console error came from the module on either screen.

## What was seen working

| # | Test | Result |
|---|---|---|
| 1 | Install | 0.18.0 loads. Its six feats are in Echoes of Steel: Feats (258 entries). The unit sheet is registered for NPCs and is not the default |
| 2 | Make a unit (Actors directory, right-click) | "Echoes of Steel: make a mass combat unit" is offered to the GM. It makes "Skeleton Warrior (unit)": 50 soldiers, 69 HP each, Unit HP 3,450, token linked, on the unit sheet. The source creature is unchanged. The Goblins: 50 × 30 = 1,500 |
| 3 | The sheet's numbers | AB +5 and DB 14 (the member's own); MP 6 at Speed 30, 4 at Speed 20. Damage 1d8+3 slashing with the Broadsword (the core's formula); the Goblins' Shortbow is "1 hex increment, 6 at most". **Saves were +0 / +0 / +0: fix 1** |
| 4 | Commander from the selected token | "ZZ EoS Commander (Leadership)". Commands 100. Morale +1 → +3 (+2 in place of +1) |
| 5 | Orders open | Without a commander, the Goblins have only Advance and Hold Ground; each other order is refused with "no commander". With one, the Skeletons have every order but Volley ("a ranged unit's order") and Rally ("the unit is steady") |
| 6 | Initiative | On joining the tracker, and again after Roll All: Skeletons 3.2 (Morale 3, Leadership commander), Goblins 1 |
| 7 | The core's start-of-combat Flat-Footed | **Stayed on the Goblins: fix 2.** After the fix it was gone from both units as combat began |
| 8 | Charge | DB 14 → 12. The card gives the book's text and "up to 12 hexes" |
| 9 | Advanced Manoeuvres | Changing to Hold Ground spent the commander's conviction point (1 → 0). DB 12 → 18 (Charge's −2 gone, +4). A third order was refused: no conviction |
| 10 | Command Aid (Offensive) | The skill dialog, then Diplomacy **at advantage** against DC 15. A Fumble gave −1 AB until the next Command Phase (AB 5 → 4) |
| 11 | Attack, rear, first | AB +5 −1 +2 against DB 15. Partial: no damage. The Goblins' Morale was tested at once ("Attacked from the flank or rear"). Partial: −1 AB until the end of its next turn |
| 12 | Attack, second | −5 applied. A hit: 1d8+3 = 5, DR 1 → 4 × 50 = 200. The Goblins went 1,500 → 1,300, with 44 of 50 soldiers |
| 13 | Damage by hand, through defences | 15 slashing to 44 soldiers, DR 1 → 14 each: 616. 684 HP, 23 soldiers. "Less than 50%: −2 AB, DB and Morale, and −2 more Morale" (Q3). The Morale check it set off showed −2 and −2 (Morale −3 in all). The sheet showed AB +0 and DB 13 |
| 14 | Turns | At the Skeletons' turn end: phase Recovery, this-turn modifiers gone. At the start of round 2: order cleared, Hold Ground and the Aid −1 gone, attacked reset. **The Goblins' −1 AB from a Partial on the Skeletons' turn outlived the Goblins' own next turn: fix 3** |
| 15 | Rally (Shaken) | Refused while the turn's change of order was spent. In round 2: Diplomacy + Morale Booster +2 against DC 15. Partial counts as no improvement (R2) |
| 16 | Morale check button, Indomitable Leader | The trigger is picked. A Partial: the commander was asked, spent a point (1 → 0) and it became a Success. **The card did not say so, and Regroup was not offered the raise: both now are** |
| 17 | Regroup | Refused: "a hostile unit is adjacent" |
| 18 | Save | One roll: Fortitude +10 against DC 15 |
| 19 | Ranged attack while adjacent | Refused: "a ranged unit cannot make ranged attacks while a hostile unit is adjacent" |
| 20 | Moving the Goblin token on its turn | `moved` set. Moving back adjacent gave "must stop moving. Only Disengage moves it away safely". **Moving away posted the core's individual Attack of Opportunity card for the Skeleton unit: fix 4.** After the fix, moving adjacent and away posts nothing |
| 21 | Ranged attack, 3 hexes | "Range −8" (two increments beyond the first) |
| 22 | The player's attack (PC Tester owns the Skeletons) | From the player's screen: the attack rolled there. The rear Morale check and the damage were made on the GM's client, over the socket. A hit of 1d8+3, DR 1 → 10 × 50 = 500 took the Goblins to 184 HP (7 soldiers). The Morale checks for falling below 25% and the rear attack followed |
| 23 | Below 25% and engaged at turn end | The Goblins tested Morale at the end of their turn: "Below 25% and still engaged" |
| 24 | **Three checks at once** | In test 22 the Goblins' rear check (a Failure, Shaken) was undone by the below-25% check that ran beside it, leaving Steady: **fix 5**. After the fix, the same case (760 HP, 400 damage, crossing 50% and 25%, from the rear) gave three checks in order: Failure (Shaken), Partial, Partial. The unit stayed Shaken |
| 25 | Phase and End battle | The phase marker moves. End battle: "12 of 50 soldiers stand. 38 lost: about 19 dead, captured or missing, and 19 wounded or scattered…", with morale, orders and modifiers reset |
| 26 | Healing | 10 to 20 soldiers: 200 Unit HP, 560 and 19 soldiers, "it does not bring back the dead" |

## The fixes

1. **Saves read where the core keeps them.** The core keeps them at `system.combat.saves`, and the sheet read `system.saves`. Now +10 / +6 / +1. The harness now checks the core's path, not only the module's.
2. **The start-of-combat Flat-Footed is taken off when its mark arrives.** The core creates the effect and then stamps it, so the mark arrives as an update. The module now listens for that update too.
3. **"Until the end of its next turn" is counted from the turn it arises in.** If it arises on another unit's turn, it ends with the unit's coming turn; if it arises on the unit's own turn, it ends with the turn after. This covers Morale's Heroic and Partial, Rally's Heroic and Command Aid (R7).
4. **No Attack of Opportunity between units.** The core's card, and its "No Attack of Opportunity", is no longer posted when a unit moves, or when only units could answer. A card offering anyone else stands, so attached heroes (Block 12b) are untouched. No core change.
5. **One change to a unit at a time.** On the GM's client and the owner's, a unit's changes now wait their turn, and each writes only its own fields.

Also: Indomitable Leader's raise is now said on the card, and offered on Regroup and Reform (a Morale check).

## Noted, not changed

- **Conviction once a round.** "No conviction to spend this round" is the core's rule, met in test 9 and again for Rally in test 15.
- **The sheet's section headings** (Commander, Battle turn, Morale) are faint on the parchment, and a long unit name is cut off in the large title. Cosmetic.
- **Grid.** On a 5-foot square scene, one space counts as one hex. A battle map wants its grid set to 50 feet, as Chapter 7 says.
- **End battle asks nothing first.** It only resets morale, orders and modifiers, and reports the losses.

## Clean-up

- **Deleted:** the combat; the three tokens on Caves; the five actors and their folder; 51 chat messages.
- **PC Tester** is logged out, and the player's tab (where a die was forced) is closed.
- **Restored:** 19 actors; Caves 7 tokens; ZZ SW Sweep active and showing, with 11; world time 122; 3,240 messages; paused; no combat.
