# Echoes of Steel 0.18.0 — Block 12a: Chapter 7's units, morale, orders and commanders

9 December 2026. **Needs TRG Prime 3.721.32.** No core change. Run in the Test world as GM and as a player on 9 December 2026: `ECHOES_OF_STEEL_LIVE_TEST_0.18.0.md`.

Built to Graham's rulings of 9 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md`) on the audit (`ECHOES_OF_STEEL_BLOCK12_AUDIT.md`). Block 12b (fortifications, the nine siege weapons, magic units, attached heroes, Siege Engineer and Siege Savant) follows.

## What is new

### Mass combat units

A unit is an NPC actor that carries a unit block and opens on its own sheet, **Echoes of Steel: Mass Combat Unit**. It is made from a stat block: right-click an NPC or a character in the Actors directory (GM only) and choose **Echoes of Steel: make a mass combat unit**. The stat block is copied, never changed; the copy is the unit, with 50 soldiers, each soldier's HP the stat block's maximum HP, and its token linked.

The sheet holds what Chapter 7 asks for:

- **Composition:** original soldiers, HP per soldier, Unit HP, active soldiers (rounded up: 815 HP of 20-HP soldiers is 41), the casualty tier, training (green, ordinary, veteran, elite), type, sub-commanders.
- **Commander:** set from a selected token (or your own character), opened, or cleared. The commander's Leadership, Advanced Manoeuvres, Shield Wall Doctrine, Morale Booster, Indomitable Leader and Guerrilla Warfare are read from the commander's own sheet.
- **Numbers:** AB, DB, the four saves, MP and range, each as the member's own figure (from the core's derived values) with every battlefield modifier listed. The damage of one soldier is the core's own weapon formula for the chosen weapon (dice, BAB dice, Strength in melee); it can be overridden.
- **Morale:** the Morale Bonus with every row (Will, training, commander, casualties, state, short command, the GM's own modifier), the state (Steady, Shaken, Broken, Routing), and the orders open this turn, each refused one with its reason.
- **Standing modifiers** with how long each lasts, and a button to clear them.

### The buttons

| Button | What it does |
|---|---|
| Order | Gives one of the nine orders. The book's text is on the button. An order the unit may not take (Charge while Shaken, Volley without missile weapons, anything but Rally while Routing, Rally without Leadership, only four orders when short of sub-commanders, only Advance and Hold Ground without a commander) is refused with the reason. A second order in a turn needs Advanced Manoeuvres and a conviction point, and replaces the first's modifiers |
| Command Aid | The commander's Diplomacy, Intimidate, Warfare or another skill against DC 15 (advantage with Leadership); +3, +2, +1, 0, 0, −1, −1 to Offensive, Defensive, Morale or Saves until the unit's next Command Phase. Aid Saves needs Leadership |
| Rally | Leadership only. DC 15, +2 Broken, +4 Routing. Morale Booster adds +2. Two steps, two steps, one step, none, worse by one, rout (or disperse if already Routing) |
| Attack | Target one enemy unit's token. Melee must be adjacent; ranged within its battlefield range. Flank (+1), rear (+2 and a Morale check for the target), the Flanking Manoeuvre and Brace asked as tick boxes, the attack number (−5/−10, or −4/−8 Agile), the frontage. The AB against the target's DB; on a hit the one soldier's damage is rolled once (with a critical's extra dice), meets the target soldier's DR and resistances through the core, and is multiplied by the attacking soldiers |
| Save | One roll for the unit: the member's save plus Aid Saves |
| Morale | A Morale check against DC 10, with its trigger. Indomitable Leader asks whether to spend a conviction point to raise the result one step (on Regroup too), and the card says so |
| Regroup | DC 10. Refused when adjacent to an enemy, after attacking, or Broken or Routing |
| Damage | Damage or healing applied by hand, optionally through the target's defences per soldier |
| End battle | Half the soldiers lost are dead, captured or missing; half may return |
| Phase | Moves the sheet's phase marker; the turn's start and end are done by the combat tracker |

Damage to an enemy unit is applied by the GM's client: a player's attack is sent over the module's socket. A unit's changes are made one at a time, so an attack's damage and the Morale checks it sets off are applied in turn. A unit at 0 HP is marked defeated.

The core's Attack of Opportunity is not offered between units: its card is not posted when a unit moves, or when only units could answer.

### In the combat tracker

- A unit's initiative is its Morale Bonus, with the better commander first on a tie, however it was rolled, and it joins at that figure.
- The core's start-of-combat Flat-Footed is taken off a unit, and only that effect.
- At the start of its turn a unit's order and next-Command-Phase modifiers are cleared; at its end this turn's modifiers go, and a unit below 25% that is still adjacent to an enemy unit tests Morale.
- Moving a unit's token on its turn marks it as moved (Volley's +2 needs it to stand still). Coming adjacent to an enemy unit warns that it must stop.

### The six feats

In **Echoes of Steel: Feats**, each with the book's text and a line saying what the unit sheet does with it:

| Feat | Category | Prerequisites |
|---|---|---|
| Leadership | Class [Martial] | Diplomacy or Intimidate 5 ranks, Cha +3 |
| Advanced Manoeuvres | Class [Martial] | Leadership |
| Shield Wall Doctrine | Class [Martial] | Warfare Lore, Diplomacy 3 ranks |
| Morale Booster | General | Leadership |
| Indomitable Leader | General [Conviction] | Diplomacy 10 ranks, Leadership |
| Guerrilla Warfare | General | Warfare Lore, Stealth 5 ranks |

Leadership's prerequisite is written so the core's picker reads the Charisma and the ranks; the printed form is kept in its text. Shield Wall Doctrine's "Warfare" is the Warfare specialist skill (R15).

## As ruled by Graham, 9 December 2026

- **Q1:** units on the vehicle pattern, with their own sheet and the combat tracker in Morale order.
- **Q2:** 12a and 12b as above; the other 28 missing feats in Block 13.
- **Q3:** below 50% a unit has −2 Morale and the additional −2 (−4 in all); below 25% −4 and −4 (−8). AB and DB take the casualty table's penalty alone.
- **Q6:** the readings R1 to R18 stand. Those that 12a uses:
  - **R1** the casualty penalties replace each other.
  - **R2** an outcome a table does not name follows the standing core rule (Rally's Partial is a Failure).
  - **R3** battlefield range: Range ÷ 50 feet per increment, six increments, −4 per increment beyond the first.
  - **R4** a critical's extra dice are the weapon's own, in the one soldier's damage, before multiplying.
  - **R5** the Morale Bonus is the member's Will plus the table; Leadership gives +2 in place of +1.
  - **R6** the numbers come from the stat block; battlefield modifiers on top.
  - **R7** an order's modifiers last to the unit's next Command Phase; Heroic and Partial Morale to the end of its next turn.
  - **R8** Hold Ground's +2 Morale meets fear, forced movement and rout, not losses or a fallen commander.
  - **R9** movement, terrain and facing stay on the map and with the GM.
  - **R10** Rally and Aid Saves need Leadership.
  - **R15** "Warfare" is the Warfare specialist skill.
  - **R16** Guerrilla Warfare's "beyond 30 feet" is any unit not adjacent; its 1d6 is in the one soldier's damage.

## What is left to the table

- Movement points are shown; moving the token, terrain, facing and zones of control are the GM's (R9).
- Which side of a unit an attack strikes, whether a Flanking Manoeuvre reached, and whether the target is Charging are ticked by the attacker.
- What sets off a Morale check other than losses, a rear attack and the engaged-below-25% test (a terrifying charge, an ally routing, a devastating spell, the commander falling) is the GM's: the Morale button asks for the trigger.
- A Disengage, a rout's movement and a dispersed unit's removal are moved by hand.

## Not in this release

Fortifications, the siege weapons (and the Ballista as a core weapon), magic units, attached heroes and PCs, Siege Engineer, Siege Savant on siege rolls: Block 12b. The 26 ordinary general feats and the Warlord's Tactical Retreat: Block 13.

## Testing

| Tool | Result |
|---|---|
| verify-block12a | 83 checks, all pass: the rules against Chapter 7's own lines, the book's two worked examples, the rulings, the feats, the Foundry side read as source, the Attack of Opportunity filter run, the wiring |
| mutate-block12a | 182 mutations, all caught |
| verify and mutate, Blocks 1 to 11b | all pass on core 3.721.32 |
| `node --check` | clean |

**Live, 9 December 2026:** every button, three rounds in the combat tracker, and a player's attacks applied by the GM. Five faults were found and fixed in this release before it was closed: the saves' path, the core's Flat-Footed mark, the end of "until the end of its next turn", the core's Attack of Opportunity between units, and concurrent Morale checks. See `ECHOES_OF_STEEL_LIVE_TEST_0.18.0.md`.
