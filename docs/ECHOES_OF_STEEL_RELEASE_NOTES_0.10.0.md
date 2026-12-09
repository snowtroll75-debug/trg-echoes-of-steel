# Echoes of Steel 0.10.0 — Block 7b: the feats of the core's archetypes

4 December 2026. As ruled by Graham on 4 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md`, "Block 7b"), from the rulebook V1.5.

- **Needs TRG Prime 3.721.16** (D51 to D61, R-0069). Install the core first.
- **Harness only: not yet run in Foundry.** Live testing waits for Graham's approval.
- Install over 0.9.3. No migration. The Feats pack gains 27 documents.

## What is in it

- **26 class feats of the core's archetypes:** Aegis 5, Armour Master 7, Cavalier 6, Vanguard 7, Archer 1. The core's picker opens each to characters who own its archetype (the archetype is the feat's trait); Forceful Shot, "Archer, Martial", is open to the Archer or a Martial character, as the core reads Double Shot.
- **Strongbow**, the general feat Forceful Shot needs (Q2), with its prerequisite Str +3 and Weapon Focus (Bow) checked by the module.
- **Graham's text:** Bulwark Stance raises the shield's DR (Q5, printed "CR"); Aegis of Legend carries the Legendary Defender text box (Q3); Strongbow's Str 3 (Q2). Each feat says so where its text changed.

## How each kind of feat works

| How | Feats |
|---|---|
| Declared to the core (3.721.16) | Ride Like the Wind's pool (D51); Hardened by Experience's amendment (D52); Bulwark Stance's shield (D53); Ironwall and Valor Stance's forbidden actions (D54); Iron Crossguard's CR (D55); Evasive Layering's DB (D56); Ironwall's +2 base DR (D57); Knight's Challenge's opportunity (D58); Shielded Interpose's Shield Block (D59); Strongbow (D60); Legendary Defender (D61) |
| Automatic | Resolute Ward, Aegis of Legend, Hardened by Experience, Steelshroud Vitality, Encircled Guard, Iron Crossguard, Crushing Leverage, Weight Behind the Blow (+2), Forceful Shot, Ride Like the Wind, Hammering Charge, Strongbow; the stances' allies |
| Use buttons | Bulwark Stance, Ironwall Stance, Valor Stance (entered by the core's stance rules, Q4), Fortress Advance, Knight's Challenge, Knight's Rally, Adaptive Great Weapon, Eye of the Storm |
| Offered on screen | Shielded Interpose, Reactive Bash, Plate Rebound, Sweeping Reprisal, Defender's Bond, Legendary Defender, Knight's Rally's reroll, Weight Behind the Blow's push |
| Tick boxes | Ride Like the Wind's Stay in Saddle, Evasive Layering's Reflex saves, Aegis of Legend and Ironwall's resisting being moved, Hardened by Experience's fatigue and environment saves |
| Notes only | Integrated Armourist |

## Readings taken where the book is silent

For Graham to confirm or correct:

1. **Shielded Interpose** gives the ally your shield's DB as a modifier on the attack against them (as Guarding does), whatever shield the ally has.
2. **Steelshroud Vitality's** "Critical Resistance increases to 2" is read as +1 CR over Armour Master's 1; its once-a-rest guard holds against bludgeoning, piercing and slashing damage, once a day (the core's daily guard).
3. **Knight's Challenge's** "moves away from you willingly": a move of its own that ends farther from you than it began, started within your reach.
4. **Knight's Rally:** the allies "who can see or hear you" are taken as every ally within 30 feet; their mounts are found by the core's mounted state.
5. **Encircled Guard** counts living enemies within the reach of your two-handed weapon (10 feet with Reach, or the Vanguard's Reach trait today).
6. **Ironwall Stance's** Stability is +4 to the DCs a Shove and a Trip are rolled against (the defence channel), and a tick box on your own checks and saves.
7. **Hardened by Experience's** "+2 item bonus to Fortitude saving throws made to resist Fatigue, Poison and Environmental effects": automatic against poison (the save's trait), a tick box for the others.
8. **Valor Stance** ends on Prone automatically; on a second Movement action in a turn, by hand.

## Not automated

- Integrated Armourist's embedded item; Fortress Advance's following allies; Weight Behind the Blow's push itself (its save is rolled); Legendary Defender's move provoking attacks of opportunity; the Vanguard traits (applied at the table, as the core's Vanguard leaves them); Defender's Bond's +2 to Aid Defensive on the mount.
- A dragged move spends from Ride Like the Wind's pool without its 3-AP share being asked first (the core's limit, D51).

## Testing

- verify-block7b: 53 checks. mutate-block7b: 97 mutations, all caught.
- Blocks 1 to 7 verified again (2657, 422, 94, 181, 123, 119, 76); mutated again, all caught (75, 194, 169, 351, 187, 115, 120). Their version pins admit 0.10.0 and 3.721.16; verify-block7 counts Block 7a's feats only.
- Core 3.721.16: see its release notes.
