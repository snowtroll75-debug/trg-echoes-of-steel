# Echoes of Steel 0.7.0 — release notes (4 December 2026)

Needs **TRG Prime 3.721.10** (branch `fix/echoes-block5-seams`, R-0063). That core is built for Graham's approval and is not installed.

**Status: harness only. Neither 3.721.10 nor 0.7.0 has been run in Foundry.**

Block 5: the Warmage (Chapter 3, pages 26 and 27), its six class abilities and the six Warmage specialist spells (the supplied Chapter 9, Grimoire). Built as ruled by Graham on 4 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK5.md`).

## Added

| Entry | What the system does |
|---|---|
| Warmage (class) | The book's twenty-row table, class skills, proficiencies, 10 HP, 4 skill points, wealth 1, Charisma at least +2. Arcane, instinctive, on Charisma. The repertoire's picks and swaps offer only Alteration, Invocation and Warding spells (core seam D26) |
| Arcane Resolve | +1 conviction pool and points |
| Arcane Armament | Use, and each daily preparation: choose a weapon you are proficient with. It gains the Invested trait and uses an investment slot (ruled W5-9 (a)). While it is equipped it is your casting focus (+1 item bonus to Cast a Spell, in place of a somatic component). Changing it gives back only what the module added |
| Battle Casting | Applied by the system for spells cast through the Warmage class (core seam D27): light and medium armour are not prohibited; Defensive Casting +2, not +5, with the Armament in hand. A Warmage specialist spell learnt through the Specialist Spell feat counts (ruled W5-18) |
| Arcane Impact | Offered after a weapon Strike inflicts HP damage, once a turn (Flourish): up to class bonus − 1 PP, 1d6 force each, as the Strike's own secondary damage (core seam D28, ruled W5-12 (a)) |
| Arcane Momentum | Weapon Strike with HP damage: +1 circumstance to the next Cast a Spell check. Warmage spell of PP 1+ at Success or better: +1 circumstance to the next weapon attack roll. Each held once, until the end of your next turn |
| Specialist Spells | Use: choose the 1st-level PP 1 spell (Arcane Brace, Arcane Footwork, Battle Calls or Sundering Pulse); press again to change it. The Specialist Spell feat offers a Warmage all six |
| Arcane Brace (PP 1) | Cast as a reaction. The reduction is the GM's to apply (see D29) |
| Arcane Footwork (PP 1) | Arms your move: 10 feet, +5 per +2 PP, never past your Speed, no reactions |
| Bastion Pulse (PP 7) | You and your allies in the 15-foot emanation: 10 temporary HP and +1 status to DB until the end of your next turn; +5 temporary HP, +1 DB (max +3) and +5 feet (max 30) warps |
| Battle Calls (PP 1) | You choose each ally's call: Advance (Speed), Guard (DB), Strike (next weapon attack roll). One Battle Calls at a time. Keeps the id it has had since 0.1.0 |
| Rending Shockwave (PP 7) | 6d6 force, basic Reflex, to every other creature in the 15-foot emanation (the caster is spared by the core's ruling of 2 October 2026); pushed 5 feet on a failure, 10 feet and prone on a fumble; +1d6 and +5 feet warps |
| Sundering Pulse (PP 1) | Refused unless you inflicted HP damage on the targeted creature with a weapon Strike this turn (from the core's strike log). Fortitude: Off-Target on a failure or fumble, Stunned 1 on a fumble; the +4 PP warp adds Stunned 1 on a failure and Stunned 2 on a fumble |
| Off-Target (page 54) | An ability Sundering Pulse grants for its duration: −2 on all attack rolls |

## Still by hand, and why

- **Arcane Brace's damage reduction.** The reduction comes after mitigation and before temporary HP, and the core has no step there a spell can use. Proposed as **D29**.
- **Bastion Pulse's DB bonus** follows the emanation: an ally who leaves it loses the bonus, though the spell says they keep it. The core can freeze an emanation's membership only through a warp. Proposed as **D30**.
- **Warps the chooser sells once.** A warp the core cannot read (Arcane Brace's +2 reduction, Arcane Footwork's +5 feet, Battle Calls' +1/+5 feet) is drawn as a checkbox. The module reads the warps from the PP paid, so a second purchase can be made through the chooser's raw PP box. Proposed as **D31**: a warp may say how many times it can be bought.
- **Off-Target from two sources counts twice.** Sundering Pulse's Off-Target and Dirty Trick's (Block 2) are each a −2 untyped penalty, and the core stacks untyped penalties, so a creature given both is at −4 until one ends. A condition should apply once. The same was already true of two Dirty Tricks. Remove one by hand for now.
- Because the module counts warps from the PP paid, genuine Metamagic PP on Arcane Footwork or Battle Calls would also be read as warps. The card says what was applied.

## Found and fixed before release

- **Bastion Pulse would have reached foes.** The builder wrote every spell's area as reaching all creatures; Bastion Pulse's "you and willing allies" now keeps to the caster's side, as Bless does. Checked through the core's emanation rule.

## Found in the core, not changed

- **The chooser sells a bonus warp one purchase too many** when the spell's own bonus already counts toward the printed maximum. Bastion Pulse's "+1 (max +3)" from its printed +1 is two useful purchases; the chooser offers three, and the third is paid for and does nothing. The same is true of 22 core spells (Bless, Aid, Divine Favour, Resistance and others). A core question for Graham; nothing changed.

## Checks

- verify-block5: 112 checks; mutate-block5: 156 mutations, all caught.
- verify-block1 to 4: 1465, 421, 94, 181. mutate-block1 to 4: 75, 190, 168, 350, all caught.
- Core 3.721.10: verify-fixes-3721-10 45 checks, mutate-fixes-3721-10 59 mutations, all caught; the full battery (see the core's release notes).
