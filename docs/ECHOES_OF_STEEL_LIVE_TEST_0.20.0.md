# Echoes of Steel 0.20.0 and TRG Prime 3.721.33 — live test (Block 13)

9 December 2026. Test world, Foundry 14.367. GM: Testing Dude, at localhost:30000 in the built-in browser. Graham's approval: "Okay please install and test".

**Install.** The Test world was shut down, and these were copied over 3.721.32 and 0.19.1:
- the core's 7 changed files (system.json, package.json, module-api, module-api-workflow, action-workflow, basic-action-at-total-workflow, forced-movement-workflow);
- the module's 6 changed files;
- the rebuilt feats pack.

Then the world was relaunched. The core reported 3.721.33 and the module 0.20.0. Echoes of Steel: Feats holds 287 entries, and `registerForcedMoveReaction` is on the API.

**Set-up, all throwaway, in a folder "ZZ EoS 0.20.0":**
- "ZZ B13 Hero", a copy of Syn, given 20 of the new feats;
- "ZZ B13 Ally", a copy of Kharon;
- "ZZ B13 Foe", the Fiends & Fables Skeleton Warrior, given Brace Against.

Tokens went on Caves, and a combat was run there for two rounds.

**Result:** every test passed. No console error came from the module.

| # | Test | Result |
|---|---|---|
| 1 | Hero feat gate (R15) | Acrobatic Hero was refused on creation ("Acrobatics must be a class skill"). Athletic Hero, whose skill is a class skill, was accepted |
| 2 | Hero refund (ruling 1) | Athletics with conviction's Advantage against DC 26: a Partial. The card said "Athletic Hero — the conviction point spent on advantage is not expended", and conviction stayed at 2 |
| 3 | Powerful (R1) | Athletics against DC 20, the d20 showing 7, a Failure. Powerful was offered; Yes rerolled it to 19 (Success), and the card said the second roll stands. The turn was marked |
| 4 | False Centre | Asked as the Hero's initiative was rolled. The only hostile creature was chosen, then Deception against the Foe's Will DC 11: 19, a Success. The Foe was Flat-Footed. At the end of the Hero's first turn it was removed, and the mark cleared |
| 5 | Battlefield Intuition (R3, R4) | Tactical Awareness offered the cheaper ladder: 2 AP +0, 1 AP −5, 1 AP −2, 1 minute +2. "1 AP (−2)" cost 1 AP. A Critical gave the adjacent Ally its one-use +1 circumstance on attacks and saves |
| 6 | Combat Acrobat (R8) | +2 circumstance was ticked on Rolling Out. Its Critical set the mark, and the next action, Stand from Prone, cost **0 AP** |
| 7 | Roll With It (R13) | On the Critical, the four choices were offered. "Move 10 feet" armed a 10-foot move, with no AP |
| 8 | Quick Sheath (C1) | The sheet's equip box was unticked in combat, and Sheathe or Stow was chosen: the Interact cost **0 AP** and was marked for the round |
| 9 | Be Still and Still As Stone (R5, ruling 4) | At the end of a turn without movement: +1 circumstance to Will saves, advantage on saves against mental effects, and resistance to mental (`resistances: mental`). They ended as the Hero's next turn began |
| 10 | Brace Against (C2) | The Foe Shoved the Hero (24 against DC 20), and the card stored `checkTotal: 24`. Pressing Push asked the Hero, Yes: Weightlifting 27. The Hero was not moved, its reaction was spent (3 → 2), and the card read "is not moved: Brace Against" |
| 11 | Subtle Body Language | Signalling cost 1 AP, and its card carried the line |
| 12 | Tactical Retreat (ruling 3) | Use offered Culture or Warfare. Warfare: the core's Tumble rolled with Warfare (+7) against the Foe, and the card repeated the limit |
| 13 | Stage Presence and Cunning Observer (ruling 5) | Social Leverage was offered with Perform, with +2 Cunning Observer ticked. A Critical left the Foe **Fixated** until round 3, and the Cunning Observer line was posted |
| 14 | Coalition Master (R7) | Make an Impression (Diplomacy) on the Ally: indifferent became friendly, and the Ally was remembered. On the next Diplomacy check aimed at it, "+2 class — Coalition Master" was offered |
| 15 | Cultural Adaptation | Use, "Vhalendari": four +2 circumstance tick boxes, not pre-ticked |

**Found, not changed:** Brace Against's Weightlifting card reads "Awaiting Difficulty — Set DC", because it is rolled with no DC; the comparison with the attacker's total is made and reported on the push's card. It is only how the card reads. A fix would roll it against the attacker's total + 1.

Make an Impression on the Skeleton Warrior was refused by the core ("immune to the mental trait"), which is correct. The Ally was used instead.

**Restored:** the combat, tokens, actors, folder and chat were removed. Baseline checked: ZZ SW Sweep with 11 tokens, Caves 7, 19 actors, 0 world items, world time 122, chat 3,240, paused, no combat. Dice reset to Math.random. The Test world is left running.
