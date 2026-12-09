# Echoes of Steel 0.11.0 and 0.11.1 (with TRG Prime 3.721.20): live testing report

5 December 2026. Test world, with Graham's approval ("Yes, please install and test"). Core 3.721.20 and module 0.11.0 were installed over 3.721.19 and 0.10.1 with the world shut down; the PC's files were compared with 3.721.19 first and were the same. Run as Gamemaster (Testing Dude) and, on a second client, as the player PC Tester. Own scene ("ZZ B8 Test") and 26 test characters, all deleted afterwards. ZZ SW Sweep is active again, the clock is back to 122 s, the chat is back to 3,240 messages and the game is paused; nothing was laid on a ZZ SW creature. Dice were fixed where a result mattered and the generator restored.

## 0.11.0: five defects found, all in the module

| # | Where | Found | Fixed in |
|---|---|---|---|
| 1 | Mindless Rager, "Who do I attack?" | The card named nobody and no token was targeted: the pick was the range helper's entry, not its token | 0.11.1 |
| 2 | A Mindless Rage's end | 60 of the 75 temporary HP were left. The core clears its own share as the rage ends and the module cleared its share beside it, both from the same reading | 0.11.1 |
| 3 | Silent Flow | Never offered. The module looked for Iron Veil's marker on its own flags; the core files a stance's flags under `flags.trg-prime` (the defect 0.10.1 repaired for Block 7b's stances) | 0.11.1 |
| 4 | Knight of the Sacred Order's aura | One move behind: an ally kept the aura after walking out of it and lost it on walking back. Foundry V14 animates a token's position, and the pass measured part-way through the move. Block 7b's auras and Block 6's formation pass measured the same way | 0.11.1 |
| 5 | Carnivaleur | No +1 DB after a turn of 15 feet: the core answers `{ feet, apOnMovement }` and the module read it as a number | 0.11.1 |

No defect was found in core 3.721.20.

## What passed

On 0.11.0 unless marked "(0.11.1)", which is the repaired code loaded into the same world.

| Archetype or seam | How | Result |
|---|---|---|
| Install | System 3.721.20, module 0.11.0; 225 feats and 51 abilities in the packs | Pass; no error from the system or the module in either client's console |
| The archetype slot's picker | Opened on a Berserker, three Fighters, a Bravo, a Warlord, a Warmage, a Bard, a Rogue and a Beastwalker | Pass: each archetype shown only when its prerequisite is met. Primal Rager only with Verdant; Hurling Master only after Weapon Focus (Knife); Bruiser only with Athletics ranks; Marshal at Cha +3 and not at +2; Dervish at 1st level and not at 5th; Furious Rager not below BAB +10 |
| The openings | The same picker | Pass: Vanguard for a Berserker, Assassin for a Bravo, Mastermind for a Warlord, once each one's own prerequisite was met |
| What an archetype grants | Taken on a character | Pass: Invoke Mindless Rage, Reactive Rage, Iron Veil and Silent Flow, Mobile Strike, Boastful Declaration and Inspiring Tale, Sacred Smite, Commanding Presence, Natural Aspect, Frenzy, and Armour Proficiency, Heavy for an Arcane Juggernaut |
| S1 Constable | A surprise round with the Constable and a Bruiser both surprised | Pass: the Constable acted with 1 AP ("Surprise round: AP capped at 1"); the Bruiser's turn was skipped. +10 class initiative on the sheet |
| S2 Hurling Master | A dagger thrown 30 feet at a foe beside an ally, with and without the archetype | Pass: with it, +1 class attack, +1 damage, no cover; without it, "+4 DB (Standard cover, firing into melee)" and a stray shot |
| S3 Bruiser | An unarmed Strike; an Improvised Attack with a bottle | Pass: +2 damage on each (1d4 + 3 + 2); no −4 on the bottle; "+1 class DB" laid with bare hands and kept with the bottle |
| S4 Longarm Disciple | A foe moved into, through and out of a long spear's reach | Pass: "entering your reach" offered when the foe came to 10 feet; leaving that reach, an ordinary provoke carried "Shove instead" and "Trip instead"; Trip instead spent the reaction, cost no AP and left the foe Prone |
| S5 Furious Rager | Invoke Rage; a Strike that dealt HP damage; the rage ended | Pass: "Invoke Rage: Furious Rager forbids it"; Reactive Rage asked, the reaction spent; Fatigued 2 at the end, the 80 temporary HP gone |
| Mindless Rager | Invoke Rage; Invoke Mindless Rage; Revoke Rage | Pass: refused; raging with 75 temporary HP, +3 Athletics, Fortitude and Will, −3 DB, Confused, immune to Stunned; "Revoke Rage: Mindless Rage forbids it" |
| Mindless Rager's end (0.11.1) | The rage ended | Pass: temporary HP 0, the rows and the immunity gone |
| "Who do I attack?" (0.11.1) | Use on Mindless Rager | Pass: the foe named and targeted |
| Primal Rager | Invoke Rage; a greataxe Strike | Pass: the element asked as the rage begins; "Elemental Fury (fire)" damage added to the Strike; fire among the resistances |
| Iron Veil | Use | Pass: entered at 0 AP |
| Silent Flow (0.11.1) | A critical Acrobatics check in the stance, in an encounter | Pass: asked; the Step moved 5 feet at 0 AP |
| Knight of the Sacred Order (0.11.1) | An ally beside, moved 20 feet away, moved back to 10 feet | Pass: on, off, on; never on the foe or the Knight |
| Bravura | The pool; En Garde | Pass: Conviction 3 to 4; asked, 1 point spent, +4 in place of +2 |
| Demagogue | Inspiring Tale; a Strike that dealt HP damage | Pass: Inspire Courage cast innate at 5 PP (level 5) with none of her own spent, the Signature Act spent; Boastful Declaration asked, the reaction spent, a Will save against Perform DC 21, the foe rattled on a Fumble |
| Carnivaleur | Mobile Strike | Pass: 2 AP, a 15-foot move that provoked nothing, the Strike with "Flanking (Mobile Strike)" |
| Carnivaleur's +1 DB (0.11.1) | A 15-foot Stride, the turn ended | Pass: DB 21 to 22 |
| Tactical Commander | Initiative rolled; Strategic Command; the encounter ended | Pass: the bonus point given; spent first (her own 5 untouched); the ally began its next turn with 4 AP; the record gone with the encounter |
| Dervish | Taken by a 1st-level Bard | Pass: tradition ethereal to divinity, ability still Charisma |
| Adagio, Bashkar, Wildheart | Use | Pass: the class skill asked from the archetype's four; Adagio then asked the Signature Act and gave it |
| Wildling | Natural Aspect | Pass: the three manifestations in the chooser; Beast's Instinct added a top-ended 1d6 to an Athletics check |

## As the player (PC Tester), on 0.11.1's code

| What | Result |
|---|---|
| Reactive Rage | Pass: asked on the player's client, not the GM's; the check rolled there; a Heroic result gave the +3 |
| Iron Veil and Silent Flow | Pass: the sheet's Use; asked on a critical with the DC known; the Step taken by the player at 0 AP |
| Invoke Mindless Rage and "Who do I attack?" | Pass: the foe named and targeted for the player; the rage ended later with no temporary HP left |
| Primal Rager's element | Pass: asked on the player's client; cold chosen |
| Longarm Disciple | Pass: the player pressed the entering-reach button; the "+1 class — Longarm Disciple" tick box was shown before the roll; the reaction spent |
| The picker | Pass: Iron Veil Disciple taken by the player from the slot's picker; its abilities and the +10 initiative arrived |

## Not run live (harness only)

Feral Reprisal; Ghostwood Stalker; Warstorm's Step and its +2; Arcane Juggernaut's ward and heavy armour casting; the Knight's order skill; Primal Command and Predator's Step; Dervish casting while raging and Perform for Invoke Rage; Riposte Flourish, Showstopper and Dramatic Flare with Bravura; the Bravo's refocus for Adagio, Bravura and Demagogue; Wildling's refocus; Marshal's Commanding Presence; "Shove instead"; Constable's Gather Information and Grapple; the progression gate at an archetype's later level; Block 7b's auras and Block 6's formation after the change to their timing (their harnesses pass).

## Observed, for Graham

Graham answered the first four on 5 December 2026; 0.11.2 and TRG Prime 3.721.21 build them (`ECHOES_OF_STEEL_RELEASE_NOTES_0.11.2.md`). The rest he confirmed the same day ("as your suggestion"): each stands as built.

1. **Silent Flow and a DC the GM sets afterwards.** When a player rolls with "Set by the GM" and the GM sets the DC on the card, Silent Flow is not asked: the core asks a module about a check only as it is rolled, when the degree is not yet known. With the DC known at the roll, it is asked. Mending this is a core change.
2. **Invoke Mindless Rage and Reactive Rage do not need a rank in Mental Focus.** The core's Invoke Rage is a Trained action ("you must be trained"); the two that replace it roll Mental Focus untrained. Should they need a rank?
3. **A Fumble on Reactive Rage or Invoke Mindless Rage still begins the rage**, Confused, as a fumbled Invoke Rage does. That is as built from the tables; said here because it reads oddly on the card.
4. **Inspiring Tale is "not magical", but the core asks its Spell Concentration check** when the Demagogue takes damage, as for any sustained spell.
5. **Hurling Master's +1 and Weapon Focus's +1 are both class bonuses and both apply**, as class bonuses from different sources stack (Appendix 1).
6. **A move from outside a long spear's reach to the square beside its bearer** posts two cards: "entering your reach" and the ordinary "moving through your reach". A Longarm with two reactions could answer both.
7. **Trip instead** runs the core's Trip Attack, whose line reads "You have at least one hand free"; it is not refused for a two-handed reach weapon.
8. **Mobile Strike's move** is a 0 AP move the module arms; whether it counts toward Carnivaleur's 10 feet was not tested.
9. The core's own **Brawler** archetype is still offered beside Bruiser.
