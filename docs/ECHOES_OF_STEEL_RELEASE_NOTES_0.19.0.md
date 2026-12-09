# Echoes of Steel 0.19.0 — Block 12b: fortifications, siege weapons, magic units, attached heroes

9 December 2026. **Needs TRG Prime 3.721.32.** No core change. Run in the Test world as GM and as a player on 9 December 2026: `ECHOES_OF_STEEL_LIVE_TEST_0.19.0.md`.

Built to Graham's rulings of 9 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md`), on top of 0.18.0's units. With it, Chapter 7 is built.

## What is new

### Fortifications

A fortification is an NPC actor on its own sheet, **Echoes of Steel: Fortification**, with a token on the battle map. The GM makes one with **Create a fortification…** on any unit sheet. It also goes by `game.modules.get("trg-echoes-of-steel").api.createFortification()`.

- **Type:** the chapter's four:
  - Light field, +2 DB, 50 HP a section;
  - Strong field, +4, 100;
  - Permanent wall or tower, +6, 200;
  - Major fortress, +8 to +10, 300 to 500.

  DB and HP per section are kept within the printed range.
- **Material:** Hardness is the core rulebook's Materials HP & DR table (all nineteen rows; its DR is an object's Hardness). It can be set by hand.
- **HP:** the number of 10-foot sections and the HP left. A section stands while any of its HP does.
- **Sheltering:** the sheet lists the units defending it.

**On a unit's sheet:** target the fortification and press **Defend the targeted fortification**. The unit then has its DB bonus while any section stands, and loses it when the fortification is destroyed.

**Attacking one:** target the fortification and press the unit's **Attack the targeted unit**.
- The attack rolls against DB 10 + the fortification's bonus, plus any circumstance the attacker enters.
- No critical: objects are immune.
- One soldier's damage, less the Hardness, × the soldiers striking. The book's gate is the example: 8 − 5 = 3 × 50 = 150.
- A tick box says whether their weapons can harm the material at all.

### Siege weapons

A new compendium, **Echoes of Steel: Siege Weapons**, holds the nine engines from the siege table, each with the book's description. It joins the core's gear in the picker.
- The Ballista is a core ranged weapon (R17): 3d10 piercing, Range 100, AR 4, Load 10, Mechanical, Powerful +8, Large.
- The other eight are gear, filed as "Siege engine".

**Crewing an engine:** give the engine to its crew unit (there it weighs nothing: the crew moves it, the member does not carry it). The unit sheet gains a **Siege engine** section.
- **The engine and its figures:**
  - damage;
  - battlefield range (Range ÷ 50 feet a hex increment, six at most);
  - crew against active soldiers;
  - setup, halved with a Siege Engineer commander;
  - traits.
- **Training:** an Exotic engine has a "crew trained" box.
- **Loaded:** whether the engine is loaded.

**Fire at the target** (a unit or a fortification):
- **The crew leader rolls:** the commander, or with none, the unit's own member. The bonus is picked on the roll: ranged attack bonus, Warfare, Siegecraft Lore or Crafting.
- **On top:** the unit's own AB modifiers (losses, Shaken and the like, Command Aid), and:
  - under-crewed −2;
  - an untrained Exotic crew −4, with no Volley;
  - Volley +2 if it stood still;
  - the range penalty;
  - Siege Savant +2 circumstance, if the leader has it.
- **Against a unit:** its DB, which includes its fortification. A critical adds the engine's dice. The damage reaches the unit whole (R20). A tick box makes it a devastating strike, which tests the target's Morale.
- **Against a fortification:** DB 10 + its bonus. Its Hardness comes off the damage once.
- **Rams:** strike only what they are adjacent to.
- **Loading:** firing is the unit's attack and unloads the engine. It reloads in one Recovery Phase with a full crew, two under-crewed (R24).

**The Golem's Fist (Q4):** **Grip the targeted fortification** (adjacent).
- d20 + the leader's Siegecraft Lore or Warfare (with neither, the d20 alone), against the fortification's Hardness.
- A Success or better pulls one section away.
- The 30 PP the crew pools are stated on the card, to be spent by hand.

**The Siege Tower (Q5):** the unit with it has +4 DB, as a Strong field fortification. The section says it may step onto an adjacent wall without the 3 MP. A unit in a fortification and with a tower takes the better bonus, not both.

### Magic units

A unit whose stat block knows spells has **Cast as a unit…**. It is refused when Routing, when adjacent to a hostile unit, or after the unit's attack. Target the unit the spell goes to; with no target, it is cast at the unit itself.

**The dialog:**
- spell and casting soldiers;
- category (the chapter's six, guessed from the spell's own data);
- area (one target a caster; small 5, moderate 10 or large 20 soldiers a caster; or the whole unit), guessed from the spell's Area line;
- the spell attack (the Cast a Spell total) and the save DC (10 + PP + casting ability);
- the damage or healing, its type, and any protection bonus.

The card states the PP, cost × casters, for the casters to pay (R13). It also says when Concentration should be called for.

**What each category does:**

| Category | What happens |
|---|---|
| Attack and Area Damage | An attack spell rolls against the target's DB. The damage is rolled once, with critical dice, through the soldiers' defences, × the soldiers reached. A save spell is rolled once; the target unit makes one save at its owner's, and a basic save halves or adds base dice as the core's does |
| Healing | Rolled once × the casters, to Unit HP |
| Protection | A modifier on the target unit (AB, DB, saves or Morale), replacing the same spell's |
| Fear, Illusion and Mental | The target's Will save. Failure or worse tests its Morale |
| Control, Summoning | A card with the book's words, for the GM |

### Attached heroes

Each unit sheet has an **Attached hero** slot: attach the selected token's actor.
- **Champion's Strike:** +1 to +3 to AB or to each soldier's damage, for this turn.
- **Inspire:** the hero's Diplomacy, Performance, Religion, Intimidate or Survival against DC 15. It aims either for the Command Aid table's Morale bonus, or to remove Shaken on a Success or better.
- **Command:** the commander slot.
- **Sabotage and Spell Support:** the book's text, resolved in play.

### Feats

- **Siege Engineer** (General, Siegecraft Lore): on the unit sheet, the commander's engine setup is shown halved, and **Extra attack (Siege Engineer)** spends a conviction point for one more attack from the engine this turn, loaded or not.
- **Siege Savant** (built in Block 1) now also gives +2 circumstance on a crew's siege attacks and Golem's Fist checks when its holder leads the crew. Its text says so.

## As ruled by Graham, 9 December 2026

- **Q4:** the Golem's Fist is d20 + skill against Hardness.
- **Q5:** the Siege Tower is a mobile +4 fortification, and the unit crosses onto the wall without the 3 MP.
- **Q6:** R11, R12, R13 and R17 stand, as built above.

## Readings of this build, not yet confirmed

These are mine. Each is said in the code and on the item or button it concerns.

1. **R19: a unit attacking a fortification rolls against DB 10 + its bonus**, as a siege engine does. R11 names only siege attacks.
2. **R20: siege damage reaches a unit whole.** "Siege weapons apply their damage directly to units or structures": it is not multiplied, and the soldiers' DR is not taken off.
3. **R21: damage types.** The table prints none. The Ballista pierces (R17); the other engines' damage is bludgeoning, the Dragon Trebuchet's included (its fire is in the description only).
4. **R22: the Ballista as a weapon** fires crossbow bolts. The core fires nothing without ammunition, and no ballista bolt is printed. It is Martial, Bow group, Fumble DC 16 and two-handed to reload, as the core's Heavy Crossbow. **Do you want a Ballista Bolt instead?**
5. **R23: the crew leader may roll Crafting** too, which the page names beside Warfare.
6. **R24: "may require an additional battle turn to reload"**: an under-crewed engine reloads over two Recovery Phases.
7. **R25: Siege Engineer's extra attack does not need the engine loaded.** The extra lapses at the turn's end.
8. **R26: Inspire is DC 15**, as Rally and Command Aid. It gives the Aid table's Morale bonus, or removes Shaken on a Success or better.
9. **R27: Champion's Strike as a modifier**: +1 to +3, AB or damage, this turn. The page's other way, an encounter-scale attack, is the GM's to run.
10. **R28: the spell attack is the Cast a Spell (Spellcraft) total** and the DC the core's 10 + PP + casting ability. Both are prefilled from the stat block and can be edited.
11. **R29: a fear or mental spell** is the target's Will save; Failure or worse sets off its Morale check.
12. **R30: a spell's area, a first guess.** No area: one soldier a caster. Up to 10 feet small; up to 20 moderate; larger, large. The caster changes it.
13. **R31 (found live): an operator with neither Siegecraft Lore nor Warfare rolls the Golem's Fist on the d20 alone**, rather than being unable to use it.
14. **R32 (found live): an engine weighs nothing on its crew unit.** The crew moves it; the core would otherwise count it as the average member's load.

## One question on 12a, found while building this

**Command Aid "instead of issuing a special order".** The chapter says a commander "may aid the unit instead of issuing a special order, or as part of a class feature that allows both". 0.18.0 lets a commander give an order and Aid in the same Command Phase.

Should Aid be refused once an order other than Advance or Hold Ground has been given, and an order refused after Aid? Or should it stay as built? I have not changed it.

## Testing

| Tool | Result |
|---|---|
| verify-block12b | 73 checks, all pass. They cover: the rules against the chapter's and the siege section's own lines and the core rulebook's Materials table; the book's gate; the rulings; the siege table and pack; the feats; the Foundry side read as source; the wiring |
| mutate-block12b | 161 mutations, all caught |
| verify and mutate, Blocks 1 to 12a | all pass on core 3.721.32 |
| `node --check` | clean |

**Live, 9 December 2026:** every section and button, two rounds in the tracker, and a player's siege shot applied by the GM. Five faults were found and fixed in this release before it was closed: an engine's weight on its unit; a re-sized fortification's HP and material; the cast form not refilling; Bless read as a fear spell; the Golem's Fist for an operator with neither skill (and Champion's Strike's damage against fortifications). See `ECHOES_OF_STEEL_LIVE_TEST_0.19.0.md`.
