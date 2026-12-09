# Echoes of Steel — Block 11 rulings (Chapter 8, Magic Items)

8 December 2026. Graham's answers to the ten questions of `ECHOES_OF_STEEL_BLOCK11_AUDIT.md`, in his words, and what each means for the build. Graham then approved the two core openings and readings R16 and R17 ("Happy with your rulings"). The core openings are TRG Prime 3.721.30 (R-0085, R-0086); the runes and wondrous items are module 0.16.0 (Block 11a). The specific items (Q1 to Q4) are Block 11b, not yet built.

| | Question | Graham | Built as |
|---|---|---|---|
| Q1 | Whisperwind's AB +10, Wolf's Claw's AB +15 | "Yes should be +2 and +3" | Whisperwind AB +2 (Potency II), Wolf's Claw AB +3 (Potency III). Volley was asked in the same question and not answered: Whisperwind is built as its trait line prints, without Volley, until he says otherwise |
| Q2 | Silent Shadow's missing spell | "Invisibility" | Cast a Spell, 2 AP, 3/day: Invisibility |
| Q3 | Cyclone Shield's "Elemental Form (air)" and its stat line | "Shape of the Elemental and yes" | Shape of the Elemental, air form, 1/day. DB +4, HP 35, DR 3 (its "CR"), 15 lbs, as printed |
| Q4 | Grounded Greaves' HP 274; no DR or Max Dex | "HP 27, the rest correct" | HP 27. No DR and no Max Dex, as the core's greaves |
| Q5 | Toxic's "severity of −2 / −1" | "Should be -40 and -20" | Toxic II: a secondary critical at −40. Toxic III: at −20. The same as the core's energy runes. The book's text is shown corrected, with a note |
| Q6 | Celerity's frequency | "Yes" | Every time the wearer rolls initiative: Quickened for 1 minute |
| Q7 | Rebounding Force | "Full damage" | The wearer takes the full damage; the attacker takes half of the physical damage dealt, as force |
| Q8 | Feathered Cap's text | Rewritten (below) | The item carries the new text |
| Q9 | The split and the six core needs | "Yes to all" | 11a: the 19 runes and 13 wondrous items. 11b: the 12 specific items. Core needs approved in principle, each shape to be confirmed to him before it is built |
| Q10 | Readings R1 to R15 | "Confirm as you have recommended" | All fifteen stand as written in the audit |

## Feathered Cap, as rewritten by Graham

> *Adorned with a magnificent feather that sways gracefully even in the stillest air, this finely crafted cap lends its wearer an almost supernatural sense of poise and elegance.*
>
> A stylish feathered cap that not only enhances the wearer's charm but also aids in their acrobatic endeavours, perfect for a Bravo.
>
> Provides a +2-item bonus to all Acrobatics and Perform checks, essential for manoeuvring with flair and engaging in dramatic escapades.

The italic line replaces the Rage Amulet's, which the book printed there; "Swashbuckler" reads "Bravo".

## The six core needs, checked against the core after the answers

Four are not needed: the core already does them.

| | Need | Finding |
|---|---|---|
| O1 | A flat reduction from a damage reaction (Absorption) | **Not needed.** The core has it since 3.721.11 (Arcane Brace's seam D29): an effect carrying `flags.trg-prime.damageReduction = { amount, label }` is spent by the next blow, after its defences and before temporary HP. Absorption's reaction lays that |
| O3 | A registered rune as an activated secondary-damage rune (Toxic) | **Not needed.** A registered rune may declare `energy: { type, tiers: [{ dice, secondaryCritical }] }` (3.673.0, for Inner Tempest's Soulful Strike) and is then commanded on and off as the core's five are |
| O5 | Mirror Image with a stated number of images (Mirage) | **Not needed, and smaller than thought.** The core does not count Mirror Image's images for anyone: the spell lays its effect and the d100 is the table's. Mirage lays a one-image effect the same way; the roll is by hand, as the spell's is |
| O6 | Physical resistance on a wondrous item (Defender's Charm) | **Not needed.** A wondrous ability of kind `resistance` takes any damage type, and `registerInvestPrepare` lets the module ask for the type as the item is first invested |
| **O2** | A rune raises its own item's DR (Blocking, Stoneguard) | **Needed.** Shape below |
| **O4** | A shield thrown as a ranged Strike (Ricochet) | **Needed.** Shape below |

### O2, the shape proposed

A registered rune may declare `itemDR`, a number or one per tier. While the item counts (equipped, invested where it must be), the figure is added to that item's own base DR:

- on **armour**, to the armour's DR where the core sums worn armour, so it scales with BDB and follows the armour's coverage exactly as the printed DR does;
- on a **shield**, to the shield's DR for Shield Block, in the place Bulwark Stance's rise (D53) is already added.

One point for Graham: Bulwark Stance's rise applies only "to a shield that has DR". Blocking is the shield's own figure, so I would let it give DR to a shield that prints none (the Sentinnus, CR 0), which makes that shield able to Shield Block.

### O4, the shape proposed

A registered rune may declare `thrownBash: { range: 20, returns: true }`. When the equipped shield carries it, the core's Shield Bash asks "melee or thrown":

- thrown, it is a ranged attack with the shield's bash damage and Fumble DC, with a range increment of 20 feet and the core's range penalties, and it provokes as a ranged attack does;
- the shield leaves the hand (its DB is lost, as after any Shield Bash) and returns at the end of the thrower's turn, or falls in their space if their hands are full.

Shield Bash is its own small pipeline in the core, apart from the weapon Strike, so this is the larger of the two. If Graham would rather not open it, Ricochet can ship as class C: the rune, its text, and a note on the Shield Bash card.

## Two readings added by the findings

- **R16** Absorption's "DR 5 / 10 / 15 / 20 against the incoming spell" comes off in full, after the wielder's other defences, not halved as armour DR is against energy. It is spent by the first packet of damage the spell deals.
- **R17** Blocking gives its DR to a shield that prints none (above).

## After the build (8 December 2026)

"Okay install and test please. Happy with your readings to confirm." The eight readings in 0.16.0's release notes stand: Iron Ward counts attacks that reach the damage step; the Rage Amulet adds to the rage's own four checks; the Battle Tabard's free use is spent after Tactical Commander's point; Guardian stays on until switched off; Warding Light runs 10 minutes; the Conviction Cloak raises the maximum only; Binding fires on a critical hit that inflicted a critical injury and halves Speed down to the 5 feet below; Absorption and Mirage spend a reaction, Rebounding Force and Celerity do not.

## Later the same day (8 December 2026, after 0.16.1's live test)

"Please fix spellshot / Please build Whisperwind with Volley / Please finish testing".

| | Means |
|---|---|
| "Please fix spellshot" | The core repair is approved: TRG Prime 3.721.31 (R-0087), a weapon rule's base dice asked again when the Strike hits |
| "Please build Whisperwind with Volley" | Q1's unanswered half: Whisperwind keeps a longbow's Volley. Block 11b is to be built (0.17.0) |
| "Please finish testing" | The items 0.16.0's live test listed as "Not seen" are to be run |

One thing Block 11b needed of the core was not among the six needs approved in principle (O1 to O6): a specific item read for every Spell Effect it prints, and a specific shield read at all (the Luminous Aegis prints two spells, the Cyclone Shield four). It is built as TRG Prime 3.721.32 (R-0088) on its own branch and **waits for Graham's approval**; 0.17.0 needs it and is not installed.

## 9 December 2026, after 0.17.0 was built

| Asked | Graham |
|---|---|
| Install TRG Prime 3.721.32 (R-0088) with 0.17.0? | "Yes" |
| The Dark Reaver and The Protector take the core's Master +2 on each die (+4 in all), where the page prints +2 | "Leave it as is, the bonus should be to each die rolled" |
| The seven readings in 0.17.0's release notes | "Go with your recommendation on each smaller point": all seven stand as written |

