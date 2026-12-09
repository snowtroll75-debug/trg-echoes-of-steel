# Echoes of Steel 0.9.1 (with TRG Prime 3.721.15): live testing report

4 December 2026. Test world. Installed over 0.8.1 and 3.721.13 (runtime and document files; the feats pack swapped with the world shut down). Run as Gamemaster and as the player PC Tester. Own scene ("ZZ B7 Test"), five level-12 test characters (one per Echoes class) and a foe, all deleted afterwards; ZZ SW Sweep active again, clock back to 122 s, chat back to 3,240 messages; nothing laid on a ZZ SW creature. Dice were forced where a result was needed and restored afterwards.

| What | How | Result |
|---|---|---|
| Install | System 3.721.15, module 0.9.1, 175 feats in the pack | Pass; no error from the system or module in the console |
| D40 Tactical Fortune | Three spends in one round | Pass: two spent, the third refused; the Bravo (no feat) one only |
| Commanding Presence (0.9.1) | After the round's two points; next round | Pass: refused with its own message, nothing spent; next round spent through the core (count 1) |
| D41 Hold the Line, Hampering Strike | The foe moved out of the Warlord's reach on its turn | Pass: offered on a card naming the rule; a critical with Hampering Strike dealt damage and halved the movement (30 → 15); without Hampering Strike the hit dealt no damage and no injury, and halved the movement |
| D42 Critical Rager | Read off the live Berserker | Pass: +5 raging at BAB +12 |
| D43 Arterial Wound | A serious critical with a bleeding row | Pass: offered, 1 Conviction spent, "bleed +2" applied |
| D45 Raging Will, Raging Recovery | Read off the live Berserker | Pass: Revoke Rage −1 AP; fatigue 60 s (the module set the Berserker's minute) |
| D47 Primal Endurance | Read off the live Beastwalker | Pass |
| D48, D49 Distance and Finesse Thrower | A thrown dagger at 20 feet | Pass: −2 for the increment; Dexterity (+4) to damage |
| D50 Flying Blade | The same throw, with a melee-only +1 on the Bravo | Pass: the card says "Flying Blade: your melee benefits apply to this thrown Strike" and the +1 applied |
| Very Tough Mudder | BDB +12 | Pass: mundane, and bludgeoning, piercing and slashing |
| Determined Rager | The core's degree lookup, live | Pass: Invoke Rage Failure read as Partial. A real rage roll was not run |
| Fortunate One | A failed Stealth check, as GM and as the player | Pass both: asked, Conviction spent, rerolled, the second result stands |
| Inspiring Stance, Inspired Bravery | Entered on a Critical | Pass: +2 on the Warlord's own rows; the Bravo within 30 feet offered +2 on attacks and on mental saves, and Bravery's +2 |
| Vigilant Stance | Entered the next round | Pass: replaced Inspiring Stance, 1 AP, the approach opportunity declared |
| Commanders Orders | Added to the Warlord | Pass: asked its order, renamed "Commanders Orders (Order of Celerity)"; its Use spent 1 Conviction and laid the Speed bonus |
| Shielding Cape, Cloak & Blade | Use, as the player | Pass: the cape laid as a buckler (+1 DB) and Cloak & Blade's +1, DB 30 → 32. Found: the core's Customise dialog opened for the cape. Fixed in 0.9.2, installed, and seen live with no dialog |
| Frenzied Endurance | Damage to below a quarter of HP | Pass: asked of the player, reaction and daily use spent, 14 HP regained |
| Beast Shift | Animal Shift, as the player | Pass: offered the beast's forms; Predator taken at 12 PP, Beast and Polymorph, Speed 40, Strength +4 |
| Echoing Howl | Use, on a Success | Pass: four allies regained 1 Conviction; the foe frightened on its failed save |

Not run live (harness only): Battle Rhythm, Elemental Impact, Arcane Bulwark, Defender, Guarding, Dodging Panache, Mocking Counter, Furious Counter, Steel Advance, Cage of Iron, Momentum Dancer, Tactical Presence, Frenzied Attack, Mindless Strike, Rampaging Assault, Wild Lunge, Sacred Smite, Ride By Attack, Wound the Advance, the after-Strike reminders, and the GM relay for another player's temporary HP or Conviction.

Observed, for Graham:

1. **Order of Celerity** adds your Charisma in feet ("a bonus to their speed equal to your Charisma ability score"). With Charisma 4 that is +4 feet, which the core's 5-foot grid rounds away (30 → 34 → 30). Was ×5 feet meant? **Graham: "Should be Charisma x5 in feet". Built in 0.9.3.**
2. **Hold the Line** on a move that already provokes: the Warlord is offered both the ordinary attack of opportunity and Hold the Line, on two cards. Only one reaction can be spent. Is offering both (the Warlord chooses) right, or should Hold the Line replace the ordinary one? **Graham: "Should have the choice of which to use." As built; no change.**

## 0.9.3 (4 December 2026, GM)

Installed over 0.9.2 in the Test world (TRG Prime 3.721.15): module script, manifest, docs and the feats pack (swapped with the world shut down; 175 feats loaded).

| Feat | How | Result |
|---|---|---|
| Commanders Orders | Added to a Warlord with Charisma 4; the order picker offered; Order of Celerity chosen | Pass: renamed "Commanders Orders (Order of Celerity)"; its text shows "five times your Charisma ability score, in feet" and the note of Graham's ruling |
| Order of Celerity | Use, the ally targeted | Pass: 1 Conviction spent; the ally's land Speed 30 → 50 (+20 = Charisma 4 × 5); the card read "+20 feet Speed (Charisma × 5) until the end of their next turn" |

Run outside combat, so the end-of-next-turn expiry (unchanged since 0.9.1) was not exercised again. No console error from the module. The world was restored: ZZ SW Sweep active, 122 seconds, 3,240 messages, the test scene and actors deleted.
