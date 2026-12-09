# Echoes of Steel — Block 13 audit: the remaining general feats (Chapter 5)

9 December 2026. Module 0.19.1 on core 3.721.32. **Nothing has been built for this block.** This audit covers what the book prints, what the core and the module already give, how I propose to build each feat, the core changes it would need, my readings, and the questions for Graham.

Source: `eos_v15_clean.md`, Chapter 5, General Feats (lines 4972 to 5379). It was read against the core rulebook (`rulebook-core-3.7.txt`), the core's code, and the module's Chapter 4 skill actions (Block 2).

Classes, as in earlier blocks:
- **A** the system does it;
- **B** the system does it after asking, or on a button;
- **C** a note or tick box;
- **D** text only.

## 1. Scope, and two corrections to the Block 12 audit

Chapter 5 prints **42 general feats**. Fourteen are built already:
- Ambush Mastery, Mounted Archer, Naval Combatant, Pathfinder's Instinct, Rock Climber, Sand Walker, Silent Step, Strongbow, Subtle Influence and Tactical Advantage (earlier blocks);
- Siege Savant (Block 1; siege rolls in 12b);
- Morale Booster, Indomitable Leader and Guerrilla Warfare (12a);
- Siege Engineer (12b).

The core has none of the rest. **28 remain**, which is Block 13:

Acrobatic Hero, Artistic Hero, Athletic Hero, Battlefield Intuition, Be Still, Brace Against, Climbing Hero, Coalition Master, Combat Acrobat, Cunning Observer, Cultural Adaptation, Cultural Hero, Deceptive Hero, Diplomatic Hero, Educated Ear, False Centre, Focused Hero, Graceful, Intimidating Hero, Performing Hero, Powerful, Quick Sheath, Roll With It, Rope Mastery, Stage Presence, Still As Stone, Subtle Body Language, Tactical Retreat.

**Correction 1.** The Block 12 audit said "26". Its own list had 28 names. The count was wrong, not the list.

**Correction 2.** That audit also put the Warlord's class feat Tactical Retreat in this block. It is already built:
- Rulebook V1.5 renamed it **Tactical Withdrawal** (recorded in the 4 December rulings).
- It was built under that name in 0.9.0 (Block 7a), and is in Echoes of Steel: Feats.
- The name clash (rules audit EoS-M6) is therefore closed. Only the general Tactical Retreat is left, under its own name.
- The implementation matrix still lists the class feat as "Not started". That row will be corrected.

## 2. What the core and the module already give

| Need | Already there |
|---|---|
| A conviction point given back on a result | **`flags.trg-prime.convictionRefund`** (core 3.669.0): skills, degrees, label. Inner Tempest's Adaptive Mind uses it. Graham's B5-3 read its "reroll" as conviction's Advantage, refunded on the result |
| A bonus to one named skill action | **Conditionals with `when.actions`**: pre-ticked when the action settles the whole scope. Echoes' own actions (Rolling Out, Anchor Toss, Social Leverage and others) are registered with keys |
| Advantage on one action | The same, `kind: "advantage"` |
| A bonus against one creature | Conditionals with `when.targetUuids` / `sourceUuids` |
| A feat's version of an action's cost | An action entry's **`variants`** (cost and rows), and **`timeLadderByFeat`** (Diagnose's Battle Medic does this already). Both live on the module's own actions |
| A reroll once the result is seen | **`registerCheckReaction({ after })`**: `{ reroll: true }`. The context holds the check and its dice. It is only asked when the check has a DC |
| A skill used in place of another | **`registerSkillSubstitution(feat, { action, skill, modifier })`**. The modifier is a fixed value |
| A feat's prerequisite the parser cannot read | **`registerFeatEligibility`**: the module gates 18+ feats this way already |
| Initiative | **`trgPrimeInitiativeRolled`** |
| A turn ending; movement this turn | **`trgPrimeTurnEnded`**; `helpers.movementThisTurn(actor)` |
| NPC attitude | The core's attitude ladder (Make an Impression and the rest) |
| A free move that does not provoke | `helpers.armMove(actor, { provokes: false })` |
| Running a core action at another cost | `helpers.resolveAction(actor, action)` takes the action itself, so a copy at 0 AP is possible |

**What is not there:**
- **No module can change the AP cost of a core action.** Fast Aim and Sudden Charge are in a frozen core table. Stand (Combat Acrobat) and putting a weapon away (Quick Sheath, an Interact since 3.702.0) need this.
- **No reaction is offered to a creature being Shoved.** The defender rolls nothing; the check is the attacker's, against the defender's Fortitude DC. Brace Against needs this.
- **No "Fascinated" condition**, in the core or in Echoes. Stage Presence uses it.
- **No "resistance to mental effects".** The core's resistance is to damage types. Still As Stone uses it.

## 3. The feats, one by one

### The ten conviction "Hero" feats (A)

Acrobatic, Artistic, Athletic, Climbing, Cultural, Deceptive, Diplomatic, Focused (Mental Focus), Intimidating and Performing Hero. Each reads: "When you use a conviction point to reroll an X check and the reroll still results in a failure, the conviction point is not expended."

- **Build:** `convictionRefund: { skills: [x], degrees: ["partial", "failure", "fumble", "blunder"] }` on each (Q1).
- **"X is a class skill"** is not read by the core's parser, which never blocks on it. Gate it with `registerFeatEligibility`.

### Graceful, Powerful [Chance] (B)

"When performing an Acrobatics (Athletics) check, once per turn, you can reroll any dice roll of 10 or less as long as the check is not a fumble or blunder."

- **Build:** a check reaction after the roll.
  - It is offered on that skill when the d20 shows 10 or less and the result is neither Fumble nor Blunder.
  - It is offered once per turn (once per round out of combat).
  - The player chooses; the second roll stands.
- **R1:** "any dice roll" is the d20, not conviction's d6.
- **R2:** it is only offered on a check with a DC, since the core asks reactions on nothing else. A check without one has no result to keep or change.

### Battlefield Intuition (A/B)

- "Reduce the AP cost of Tactical Awareness by 1 (min 1 AP)".
  - **Build:** a `timeLadderByFeat` ladder: 3 AP becomes 2 AP at +0, 2 AP becomes 1 AP at −2, 1 AP stays 1 AP at −5 (min 1), and 1 minute is unchanged (R3).
- "If [you] get a critical result, you may share the key insight with one adjacent ally, granting them a +1-circumstance bonus to their next attack action or saving throw."
  - **Build:** on a Critical (and a Heroic, by the standing fallback), pick an adjacent ally.
  - They get a one-use +1 circumstance on their next attack or save, lasting until it is used or 1 minute passes (R4).

### Be Still and Still As Stone (A, and Q4)

- **Be Still:** "If you do not move during your turn, +1-circumstance to Will saves until the beginning of your next turn."
  - **Build:** at the end of the actor's turn, if `movementThisTurn` is 0, an effect gives +1 circumstance to Will saves until the start of their next turn.
  - **R5:** forced movement does not count as moving.
- **Still As Stone:** "you also gain resistance to mental effects until the start of your next turn." Nothing defines "resistance to mental effects" (Q4).

### Brace Against (B, needs a core seam)

"Reaction; Trigger: an opponent attempts to Shove you, or a similar effect would move you against your will. Weightlifting (Athletics) check; if your result exceeds the attacker's check result, you negate the attempt."
- **Build:** this needs **core seam C2**: before a Shove (or a forced move by an opposed check) lands, the target is asked. If they Brace, a Weightlifting check that beats the attacker's total cancels the movement and spends their reaction.
- **Without the seam:** a Use button rolls Weightlifting, and the GM undoes the push by hand (C).
- **R6:** "a similar effect" means a forced move that comes from a check: Shove and the like, not a spell's save.

### Coalition Master (A/B)

- "When you successfully use Diplomacy to improve the attitude of a non-hostile NPC, you may add your class bonus to any further Diplomacy checks made with that NPC."
  - **Build:** when Make an Impression (or another Diplomacy action that raises attitude) succeeds on an NPC that is not hostile, the NPC is remembered on the actor.
  - Diplomacy checks targeting that NPC then get +class bonus (a conditional on `targetUuids`, `valueFrom: "classBonus"`), as a **class** bonus (R7).
- "Advantage on all Coalition Builder (Diplomacy) checks."
  - **Build:** an advantage conditional on the action. A.

### Combat Acrobat (A, and core seam C1)

- "+2-circumstance to Acrobatics checks when using Diving, Quick Feet or Rolling Out."
  - **Build:** conditionals on the three actions. A.
- "Standing from prone only costs you 0 AP if it follows a successful Acrobatics-based movement action."
  - This needs **core seam C1** (Stand's cost).
  - **R8:** "follows" means it is the next action you take this turn, after an Acrobatics action with the Movement trait that succeeded. That covers Echoes' Diving, Quick Feet and Rolling Out, and the core's Balance, Tumble, Squeeze, Catfall, Nimble Crawl, Aerial Manoeuvre and Hover.
  - **Without the seam:** a note on the card (C).

### Cunning Observer (A/C)

- "+2-circumstance on Social Leverage checks": a conditional on the action. A.
- "After a success or higher, ask the GM one question about the NPC dynamics … answered honestly": a line on the card. C.

### Cultural Adaptation (C/B)

- "+2-circumstance to Culture checks to recall knowledge or understand customs of a culture you are not familiar with."
  - A tick box on Culture checks. It cannot be settled automatically, so it is never pre-ticked.
- "10 minutes observing a new culture → +2-circumstance to social skill checks (Deception, Diplomacy, Intimidate, Perform) with members of that culture."
  - **Build:** a Use button asks which culture.
  - It lays an effect whose four tick boxes name it.
  - It lasts until removed (R9).

### Educated Ear (Q2)

- "When using Immersive Adaptation or Guided Instruction, treat your Linguistics ranks as 2 higher for purposes of learning time and DC thresholds."
  - Neither method prints a time or a DC that depends on ranks. The time comes from the check's degree, and the DC is the GM's. As printed, this half does nothing (Q2).
- "+1-circumstance to Lip Reading checks": a conditional on the action. A.

### False Centre (B)

"When you roll Initiative, choose one creature that can see you and attempt a Deception or Stealth check vs. their Will DC."

- **Build:** on `trgPrimeInitiativeRolled`, the player picks the creature (from the targeted tokens or a list) and the skill, and rolls against its Will DC.
- **Critical (Heroic):** the target is Flat-Footed until the end of your first turn. A card line says it cannot use reactions triggered by your movement (R10).
- **Success:** the same Flat-Footed, until the end of your first turn.
- **Fumble (Blunder):** −1 DB against that creature's attacks until the end of its next turn (a conditional on `sourceUuids`).
- **R11:** "Flat-Footed to you" is laid as the core's Flat-Footed condition, as the core's own Sense Weakness does. The card names who it is meant against.
- **R12:** "until the end of your first turn" lasts until the end of your first turn in the encounter, wherever you fall in the order.

### Quick Sheath (A with C1, else C)

"Quickly sheath a weapon as a free action once per round."
- Since 3.702.0, putting a weapon away in combat is an Interact (1 AP) on the core's own sheet.
- This needs **core seam C1**: once per round, the Sheathe/Stow choice costs nothing.
- **Without the seam:** the GM sets it by hand ("just set it").

### Roll With It (B)

- "When you use Rolling Out, if you succeed, you may immediately move 10 feet without provoking reaction attacks."
  - **Build:** on a Success or better, an `armMove` of 10 feet with `provokes: false`.
- "On a critical success, you may instead use a Jump (Athletics) or Tumble (Acrobatics) as a free action."
  - **Build:** on a Critical (Heroic), the card offers three choices: the 10 feet, or a High Jump, Long Jump or Tumble at 0 AP. The core's own action is run, with its own check (R13).

### Rope Mastery (A, and R14)

- "+2-circumstance to Anchor Toss checks": a conditional on the action. A.
- "If you critically succeed on an Anchor Toss used to create a barrier, the tripwire inflicts 1d4 base damage (type appropriate to the environment)."
- **R14:** Anchor Toss prints no result rows, so the check is against the GM's DC. On a Critical (or Heroic) with Create Barrier, the card adds 1d4 base damage.
  - The damage falls on each creature that fails the barrier's Reflex save.
  - The type defaults to bludgeoning, and the GM can change it.

### Stage Presence (B, and Q5)

- "When using Social Leverage, you may use Perform in place of one of the required Knowledge skills (GM discretion)."
  - **Build:** Perform is offered as Social Leverage's skill (`registerSkillSubstitution`, on the module's own action). The card says it is at the GM's discretion.
- "If successful, one creature who observed your performance is Fascinated for 1 round."
  - Fascinated is defined nowhere (Q5).

### Subtle Body Language (A/C)

- "You may use Signalling as 1 AP once per round if the message is 3 words or fewer."
  - **Build:** a variant of Signalling at 1 AP.
  - The module counts it once per round. A second use in the round is offered at the action's usual cost ("Varies").
  - The card says "3 words or fewer".
- "When signalling an ally, if they are flat-footed or surprised, they may immediately attempt a new Perception check (GM sets the DC) to act."
  - A line on the card. C.

### Tactical Retreat (B, and Q3)

"You can move away from an enemy as if using the Tumble (Acrobatics) action, using your Culture skill modified by Warfare Lore. This use of Tumble only allows you to move out of a threatened area and not through their space or into a threatened area."

- **Build:** Tumble with Culture in place of Acrobatics (`registerSkillSubstitution`).
- The card says the restriction: out of a threatened area only, never through the enemy's space.
- "Modified by Warfare Lore" is unclear (Q3).
- "Warfare Lore" in the prerequisite is the Warfare specialist skill (R15 of Block 12). The core's parser never blocks on it.

## 4. Core changes this would need (new seams, for approval)

- **C1: a module's AP-cost change for a core action.** `registerApCostModifier(key, (ctx) => cost | null)`, asked where the core already applies Fast Aim, Sudden Charge and Born to Ride. The context would hold the actor, the action key, the cost so far and, for a held change, which way it goes.
  - It serves Combat Acrobat (Stand) and Quick Sheath (putting a weapon away).
  - The module keeps the once-per-round and "follows" bookkeeping itself.
- **C2: a reaction for the creature about to be Shoved** (and other check-based forced moves). It would be asked once the attacker's check has succeeded and before the push. It holds the attacker's total, and its answer `{ negate: true, line }` cancels the movement.
  - It serves Brace Against.
  - The core's `askReactor` already carries the asking across clients.

Each would go on a core branch, with an entry in `TRG_PRIME_REPAIR_LOG.md`, a harness, and no change for anyone not registering. If Graham prefers no core change, both fall back to C (a card note, and the GM's hand).

## 5. Readings I would build on (R1 to R15)

- **R1** Graceful and Powerful: "any dice roll" is the d20.
- **R2** Graceful and Powerful: offered only on checks with a DC.
- **R3** Battlefield Intuition: the Tactical Awareness ladder shifts down one AP; 1 AP stays 1 AP at −5; 1 minute is unchanged.
- **R4** Battlefield Intuition: the ally's +1 circumstance is used on their next attack or save, or lapses after 1 minute. Heroic counts as Critical.
- **R5** Be Still: only your own movement counts; forced movement does not.
- **R6** Brace Against: "a similar effect" is a forced move made by a check (Shove and its kind).
- **R7** Coalition Master: the class bonus is typed "class"; the NPC is remembered after any successful Diplomacy action that raised its attitude.
- **R8** Combat Acrobat: "follows" means the next action this turn, after a successful Acrobatics action with the Movement trait.
- **R9** Cultural Adaptation: the observation bonus lasts until removed by hand (the book gives no end).
- **R10** False Centre: "cannot use reactions triggered by your movement" is a card line, not enforced.
- **R11** False Centre: Flat-Footed is the core's condition, named on the card as meant against you.
- **R12** False Centre: "your first turn" is your first turn in that encounter.
- **R13** Roll With It: on a Critical, the free Jump or Tumble is the core's action at 0 AP, with its own check, instead of the 10 feet.
- **R14** Rope Mastery: on a Critical (or Heroic) Create Barrier, each creature failing the Reflex save takes 1d4 base damage, bludgeoning by default.
- **R15** Prerequisites: "X is a class skill" is gated with `registerFeatEligibility`; "Deception & Stealth 4 ranks" is both skills (the core's parser already reads it so); "Warfare Lore" never blocks.

Two small misprints are kept as printed, with a note:
- Battlefield Intuition's "If get a critical result";
- Intimidating Hero's "a Intimidate check".

## 6. Questions for Graham

1. **Q1 The Hero feats' reroll.** The core's conviction has no reroll. Inner Tempest's Adaptive Mind (your B5-3) read "reroll" as conviction's Advantage, refunded on the result. I propose the same: the point comes back when the result is a **Partial, Failure, Fumble or Blunder**, since a Partial is not a success in the core. Or only on Failure or worse?
2. **Q2 Educated Ear.** Guided Instruction and Immersive Adaptation have no learning time or DC that depends on ranks. What should "+2 ranks" do?
   - (a) +2 to those two checks (recommended);
   - (b) nothing, so only the Lip Reading bonus works;
   - (c) something you supply.
3. **Q3 Tactical Retreat, "your Culture skill modified by Warfare Lore".**
   - (a) a Culture check that adds your Warfare Lore ranks (recommended);
   - (b) a Culture check only, with Warfare Lore just the prerequisite;
   - (c) something else.
4. **Q4 Still As Stone, "resistance to mental effects".**
   - (a) advantage on saves against mental effects (recommended);
   - (b) +2 to those saves;
   - (c) half damage from mental damage;
   - (d) something else.
5. **Q5 Stage Presence, "Fascinated for 1 round".** Neither book defines it.
   - (a) a card line only;
   - (b) define it, for example −2 to Perception and skill checks and no Concentrate actions for that round;
   - (c) your own wording.
6. **Q6 The two core seams.** Approve C1 (AP cost of a core action: Combat Acrobat's Stand, Quick Sheath) and C2 (a reaction to being Shoved: Brace Against)? Or keep those three halves by hand?
7. **Q7 The readings R1 to R15.** Confirm, or name the ones to change.

## 7. Proposed build

One block, **0.20.0**. It would hold:
- the 28 feats in Echoes of Steel: Feats, marked `eosBlock: "13"`;
- `module/block13-automations.mjs` (pure rules apart) and its registrations;
- harnesses `verify-block13` and `mutate-block13`;
- if C1 and C2 are approved, a core release on its own branch first.

The matrix rows for the Warlord's Tactical Retreat (built as Tactical Withdrawal) and the 28 feats will be corrected.
