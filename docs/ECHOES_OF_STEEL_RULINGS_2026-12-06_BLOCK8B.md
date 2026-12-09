# Echoes of Steel — Graham's rulings on the Block 8b audit (6 December 2026)

Answers to the six questions of `ECHOES_OF_STEEL_BLOCK8B_AUDIT.md`.

| Question | Graham | Built as |
|---|---|---|
| Q1 Mobile Thrower: always on, only in Returning Stance, or a stance of its own | "c, I have added stance trait to it" | A stance of its own, entered by its Use at 1 AP through the core's stance rules. The feat carries the Stance trait and says it was added |
| Q2 "Undetected": a tick box for the player, or the GM confirming each time | "As proposed" | The player declares it, the GM allows it. See "Where the build differs from what I proposed" below: the declaration is Ghostwood Stalker's existing button, not a box in the Strike's dialog |
| Q3 Should the GM confirm before Perfect Hunter drops or kills a creature | "As proposed" (read as: yes, the GM is asked) | A Failure, Fumble or Blunder is put on screen to whoever owns the target, the GM for a creature of theirs, and applied only on Yes. Against a player's character it is said on a card and applied by hand |
| Q4 Perfect Hunter's "Death's Door" | "Changed as follows: Success The attack is resolved normally. Partial The damage of your attack is increased by 50%. Failure The target is immediately reduced to 1 HP. Fumble The target is immediately reduced to 0 HP and gains the dying condition. Blunder The attack kills the target instantly. Treat as an UM 100 on the critical roll." | The feat's text carries the new Failure and Fumble and says they are Graham's; Death's Door is gone |
| Q5 Core openings T1 to T7 | "Approve all" | TRG Prime 3.721.22 (R-0075): T1, T2, T6 and T7. T3, T4 and T5 needed no change in the core |
| Q6 The thirteen readings | "Approve all" | As listed in the audit |

## Where the build differs from what I proposed

1. **"Undetected" is declared with Ghostwood Stalker's button, not a tick box on the Strike.** The core's tick boxes on a Strike are bonuses and penalties; a module cannot read back which were ticked, so a box could not tell Ambush Predator or Perfect Hunter anything. Block 8a already gave Ghostwood Stalker a button, "Undetected by your prey", for its Keen Strike. Pressed, it now also marks the turn, and Ambush Predator and Perfect Hunter read that mark. It is still the player's declaration for the GM to allow. A real box on the Strike would need a further core opening (a tick box a module can read): say if you want it.
2. **A killed creature** is taken to 0 HP and given Foundry's defeated mark. "Treat as an UM 100 on the critical roll" is not rolled or applied as an injury.
3. **Twin Throw** follows Double Slice for the two Strikes (one multiple attack penalty, −2 on the second unless Agile, one critical, DR once, counts as two attacks). Of "if either attack fumbles the other automatically misses", a fumbled first Strike stops the second; a fumbled second does not undo a first that has already landed: by hand.
4. **Mobile Thrower's "any other reactions triggered with ranged attacks"** are not found by the system: the GM does not offer them.
5. **Longarm Disciple's +1 on attacks of opportunity** is now offered only on a reaction's melee attack (T7). It is still a tick box, because the system cannot tell that the weapon has Reach from the bonus's own conditions, nor an attack of opportunity from another reaction's Strike.
6. **Brawl King's +1** is a tick box on a melee attack: an improvised weapon is Brawling for a Bruiser, and the bonus's conditions cannot see that.

## Readings taken while building, for Graham to confirm or correct

1. **The three stances cost 1 AP** (Returning Stance is printed so; Mobile Thrower and Brawl King print no cost).
2. **Pitfighter's Precision's −2** is spent by the target's next attack roll and otherwise ends as the Bruiser's next turn starts.
3. **Perfect Hunter's Partial** deals its extra half as the weapon's damage type, with DR not applied again.
4. **Instinctive Throw** asks the player to select the target and answer Yes; the Strike is free.
5. **Sudden Reposition at initiative** is offered once an encounter, and brings Iron Veil's Step with it.
6. **Returning Strike is refused when the target is within reach** with a weapon that is not thrown-only: that Strike would be a melee Strike.

## Graham's answers after the build (6 December 2026, 12:58)

| Asked | Graham | Result |
|---|---|---|
| Install core 3.721.22 and module 0.12.0 in the Test world and live-test | "Yes" | Done: `ECHOES_OF_STEEL_LIVE_TEST_0.12.0.md` |
| "Undetected" as a real tick box on the Strike (one more core opening) | "Leave it as is" | Stays as Ghostwood Stalker's button, which marks the turn |
| The four readings: the three stances cost 1 AP; Pitfighter's −2 ends at the Bruiser's next turn if unused; Perfect Hunter's Partial as the weapon's type with DR not applied again; Returning Strike refused within reach unless the weapon is thrown-only | "Yes to all" | Confirmed |

## Flourish (6 December 2026, 13:36)

Asked whether a Flourish used on your own turn should refuse a Flourish reaction on another creature's turn, Graham: "An action with the flourish trait can only be used once per turn. Therefore if it is used at any point during a turn, it should always be available again for the following turn."

Built in the core, TRG Prime 3.721.23 (R-0076): every creature's Flourish is cleared as any turn of the encounter starts. The module needs no change: Drunken Footwork, Warding Tip and the rest ask the core's own record. On 3.721.22 they still follow the old behaviour.
