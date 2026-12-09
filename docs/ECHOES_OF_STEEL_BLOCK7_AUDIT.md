# Echoes of Steel — Block 7 audit: the class feats (Chapter 5)

4 December 2026. From the rulebook **V1.5** (`TRG_Prime_Echoes_of_Steel_V1_5.docx`), Chapter 5, "Class Feats" (pages 69 to 92 of the converted text) and its "Existing Feats" list. Read against TRG Prime 3.721.13 and Echoes of Steel 0.8.1. **Nothing is built yet.** The questions are at the end.

## Scope: 118 class feats, in five groups

| Group | Feats | Proposal |
|---|---|---|
| **The five Echoes classes' own feats** (a Beastwalker, Berserker, Bravo, Warlord or Warmage trait) | 56 | **Block 7a** |
| **General class feats** (Martial, Expert, Fighter, Class traits only) | 9 | **Block 7a** |
| **The "Existing Feats" list**: 36 core class feats opened to the five classes | 36 openings | **Block 7a** |
| **Feats of the core's archetypes** (Aegis 5, Armour Master 7, Cavalier 6, Vanguard 7, Archer 1) | 26 | **Block 7b**, after 7a (Q1) |
| **Feats of Echoes archetypes** (Bruiser, Ghostwood Stalker, Gunslinger, Hurling Master, Iron Veil Disciple, Longarm Disciple) | 24 | **Block 8**, with their archetypes: their prerequisites are the archetype feats. Gunslinger's three also need Block 10's firearms |
| **Mass Combat** (Leadership, Advanced Manoeuvres, Shield Wall Doctrine) | 3 | Items now, automated with Chapter 7 (Mass Combat) |

Guarding and Frenzied Attack were built in 0.1.0 as items only (granted by the Royal Guard background and the Berserker); they are automated here.

Classes as in earlier blocks: **A** applied by the system, **B** a player's choice (a Use button, a toggle, an offer on screen), **C** partly by hand, **D** narrative.

## What the core and the module already give

- **Stances** as Basic Actions (Block 2's default stances): one stance at a time, the core's one-round wait, ends the normal ways. Dread, Inspiring and Vigilant Stance are built the same way.
- **Check reactions** before and after an attack, save or skill check (`registerCheckReaction`): a reaction when an attack hits or misses you (Defender, Mocking Counter), a bonus after the roll.
- **Damage reactions**, **critical reactions** (before: an edge; after: a lower severity), **Strike secondary offers**, `trgPrimeStrikeResolved`.
- **`opportunityOnApproach`** (3.721.9): an attack of opportunity on a foe that moves adjacent (Vigilant Stance).
- **`registerDegreeUpgrades`**: "treat a degree as one better" for a named action (Determined Rager on Invoke and Revoke Rage).
- **Weapon rules** with `baseDice`, `traits`, `rangeMultiplier` (3.721.12).
- **Declared bleed bonus** (`flags.trg-prime.bleedBonus`), **death guards**, **damage reduction**, **resistance to "mundane"**, **spell damage per die**.
- The module's own Animal Shift, Natural Aspect, Careless Strike, Signature Acts (Riposte Flourish, Showstopper, En Garde), Battle Performer, Commanding Skill, Commanding Presence and its conviction actions (Tactical Manoeuvre), Strategic Mind, Arcane Momentum and Arcane Impact. Most class feats extend these, inside the module.
- Conviction: the core allows **one point per round** and six fixed spends. A feat's "conviction action" is the module's own Use button that spends the point through the core.

## Block 7a: the feats

### Beastwalker (9)

| Feat | Plan | Class |
|---|---|---|
| Animal Friends | Innate Charm Animal, constant, with shifted-into animals: a note | D |
| Animal Tongue | Innate Speak with Animals, constant: a note | D |
| Beast Shift | Animal Shift may take Shape of the Beast's form: the Use button offers it (Q8) | B |
| Clawed Grapple | After a claw or bite hit in Animal Shift: offered a Grapple for 0 AP; a fumble read as a failure | B |
| Echoing Howl | Use: a Shifting (Meditation) check (Q9); allies within 30 ft regain 1 Conviction; enemies a level-based Will save or Frightened 1 | B |
| Pack Instinct | **Name taken by a core racial feat** (Q2). +1 attack and +2 damage on melee against an enemy an ally flanks with you, in Animal Shift or Natural Aspect: a conditional | A |
| Primal Endurance | Resistance to environmental damage, and the Exhaustion check's DC −2: **needs D47** | A with D47, else C |
| Shifting Riposte | After a critical: offered Natural Aspect for 0 AP, replacing the current aspect | B |
| Wild Lunge | Melee natural attack at the end of a 10-ft move in Animal Shift: +2; on a hit a level-based Fortitude save or Flat-Footed until the end of its next turn. Offered after the move (the move is measured as Momentum Dancer's is) | B |

### Berserker (11)

| Feat | Plan | Class |
|---|---|---|
| Bloodlust | After a melee Strike drops a foe with another in reach: offered a free Strike at the current MAP that does not raise it | B |
| Critical Rager | +5 (+10 at BAB 20) to critical rolls while raging: **needs D42** (Q5) | A with D42 |
| Determined Rager | Invoke and Revoke Rage read one degree better: `registerDegreeUpgrades` | A |
| Frenzied Attack | Use (with the Strike): two attacks at −2; both hit: +1 base die on each; no reactions until your next turn (Q6) | B |
| Frenzied Endurance | Reaction offered when you drop below 25% HP: heal class bonus + Wisdom ×5, once a day | B |
| Furious Counter | Raging, struck by a melee attack: offered an attack of opportunity | B |
| Furious Resilience | Furious Resolve may force a reroll of a critical check against you (Q7) | B |
| Mindless Strike | Use, 3 AP: two attacks at the same target, no MAP | B |
| Raging Will | Revoke Rage costs 1 AP less; may end the rage at once when a mental effect reaches you: **needs D45** | B with D45 |
| Rampaging Assault | With Careless Strike: one more melee Strike a turn at full attack bonus | B |
| Very Tough Mudder | Resistance to mundane damage; to all physical damage at BDB +10. "BDB +5" gated by the module | A |

### Bravo (12)

| Feat | Plan | Class |
|---|---|---|
| Arterial Wound | Critical with bleed: offered a Conviction point for +1/+2/+3 bleed by severity: **needs D43** | B with D43 |
| Blade Waltz | Critical with an agile or finesse weapon: offered a 10-ft move that does not provoke | B |
| Cloak & Blade | Buckler (or Shielding Cape): shield DB +1, +2 during En Garde | A |
| Dodging Panache | Reaction to a melee attack, light or no armour and light load: +Charisma dodge DB, a 5-ft move that provokes from others | B |
| Duellist's Swagger | +2 Perform and Deception in combat; a Battle Performer Refocus success restores 1 HP per level, Charisma times a day | A, B |
| Flourish of Steel | Riposte Flourish hits: offered a Step; +1 on the next attack at a different adjacent enemy | B |
| Flying Blade | "Any benefits for melee attacks also apply to thrown weapons" (with 1 Conviction): the module's own melee-only Bravo rules are opened to thrown weapons; core and other modules' melee bonuses are not (Q10) | C |
| Fortunate One | Reroll a UM 01, 66 or 100 with a Conviction point: **needs D44** (Q4) | B with D44 |
| Menacing Swordplay | Melee damage dealt: offered Demoralise as a reaction | B |
| Mocking Counter | Missed by a melee attack: offered Showstopper (no AP); +1 Conviction once an encounter if the attacker was already Flat-Footed to you | B |
| Momentum Dancer | Moved 10 ft this turn: +1 status on the next melee attack; through a threatened square: +1d4 precision | A |
| Shielding Cape | A cape or cloak counts as a buckler, no hand used: the module's toggle on a worn cloak | B |

### Warlord (18)

| Feat | Plan | Class |
|---|---|---|
| Anchor the Advance | Hold the Line's attack of opportunity deals normal damage and still halves movement: **with D41** | A with D41 |
| Cage of Iron | An enemy that fumbles a melee attack on you: Off-Target until the end of its next turn | A |
| Commanders Insight | A conviction action: allies within 30 ft who hear you gain advantage on their next attack at a target that has made an attack | B |
| Commanders Orders | One of five conviction actions, chosen when taken (Q11) | B |
| Defender | Reaction when a seen creature hits you or an adjacent ally in melee: + class bonus DB, the attack recalculated | B |
| Dread Stance | A stance: level-based Demoralise on entering; Critical: allies' attacks Deadly, serious or deadly injuries Frighten 5/10; Success: the frightening only | B |
| Hampering Strike | Hold the Line's attack critically hits: normal damage and halved movement: **with D41** | A with D41 |
| Hold the Line | Reaction: an attack of opportunity on any Movement action within reach, even one that does not provoke; a hit halves movement instead of damage: **needs D41** | B with D41 |
| Inspired Bravery | Studied allies within 30 ft who see you gain Bravery's benefit: an ally aura | A |
| Inspiring Stance | A stance: level-based Encourage; +1 (+2 on a Critical) status to attacks and to saves against mental effects for you and allies in Commanding Presence's range | B |
| Negotiator | Commanding Skill extends to Aggravate, Barter, Detect Deception, Make an Impression | A |
| Steel Advance | Melee hit: offered a Step and a Fortitude save, pushed 5/10 ft (Q3) | B |
| Tactical Fortune | One more Conviction point a round: **needs D40** | A with D40 |
| Tactical Presence | A conviction action at initiative: allies within 30 ft gain Charisma ×5 temporary HP | B |
| Tactical Skill | Commanding Skill extends to Disarm, Grapple, Shove, Trip | A |
| Tactical Withdrawal | Tactical Manoeuvre on a studied ally: the move is free and does not provoke | A |
| Targeted Strike | Vital Strike as part of another Strike for a Conviction point | B |
| Vigilant Stance | A stance: +2 to Reflex and DB against flanking or unseen attackers; attacks of opportunity on foes moving into reach (`opportunityOnApproach`) | B |

### Warmage (6)

| Feat | Plan | Class |
|---|---|---|
| Arcane Bulwark | While a Warding spell you cast on yourself holds: +1 base DR, CR 1, advantage against being moved; not stacked | A |
| Battle Rhythm | Arcane Momentum's bonuses +2 after a critical Strike or a Critical or Heroic Warmage cast | A |
| Cataclysmic Follow-Through | An Invocation spell damages a foe in your Armament's reach: offered a free Strike with the Armament | B |
| Elemental Impact | Arcane Impact's damage type chosen (acid, cold, electricity, fire, if an Invocation spell in the repertoire deals it), +1 per die | B |
| Point Blank Devastation | With Arcane Momentum's cast bonus, on an Invocation spell: one creature within 30 ft takes +1 per die; "does not provoke" said on the card, as the core says Arcadian Caster's | B |
| Warded Advance | After a Warding spell on yourself: offered a half-Speed move that does not provoke | B |

### General class feats (9)

| Feat | Plan | Class |
|---|---|---|
| Distance Thrower | Thrown range penalty −2 per increment instead of −4: **needs D48** | A with D48 |
| Finesse Thrower | Dexterity to damage with a thrown weapon of your size or smaller: **needs D49** | A with D49 |
| Guarding | Reaction: take an attack aimed at an adjacent ally, at your DB +1 | B |
| Momentum Charge | Ride by Attack: +1 attack and base damage per 10 ft the mount moved (max +3); a critical injury leaves the target Flat-Footed | B |
| Raging Recovery | Rage's fatigue lasts 10 minutes, 1 minute for a Berserker: **needs D45** | A with D45 |
| Ride by Attack | Mount moves, one Strike during it, no reactions: a Use button with a Command an Animal check; the move is the player's | C |
| Sacred Smite | Focus, 0 AP: +1d10 good essence secondary damage on the hit; its critical on the essence table | B |
| Shatter the Guard | Melee critical: offered a Feint with Intimidate as a reaction | B |
| Wound the Advance | Use, 2 AP: a melee Strike; a hit on a creature your size or smaller: −10 ft Speed until your next turn | B |

## Core seams proposed

None is built. Each needs Graham's approval (D36 to D39 numbering continues).

| # | What | For | Without it |
|---|---|---|---|
| **D40** | A declared extra Conviction point a round (`flags.trg-prime.convictionPerRound`) read by the core's once-a-round rule | Tactical Fortune | By hand |
| **D41** | A declared attack of opportunity on **any** Movement action within reach (provoking or not), and a module rule that may replace the hit's damage (halve movement) or keep it | Hold the Line, Hampering Strike, Anchor the Advance | By hand |
| **D42** | A declared bonus to the critical (injury) roll the bearer makes, while a condition holds | Critical Rager | By hand |
| **D43** | A critical reaction's `after` answer may raise bleed (`bleedBonus`) | Arterial Wound | By hand |
| **D44** | A critical reaction's `after` answer may ask for a reroll of the injury roll (UM 01, 66, 100) | Fortunate One | By hand |
| **D45** | Rage: a declared Revoke Rage AP reduction, a declared post-rage fatigue duration, and an "end the rage now" step a module may call | Raging Will, Raging Recovery | By hand |
| **D46** | (Withdrawn while auditing: Vigilant Stance uses 3.721.9's `opportunityOnApproach`) | — | — |
| **D47** | Declared resistance to environmental damage and a declared Exhaustion check DC change | Primal Endurance | By hand |
| **D48** | A weapon rule's answer may change the thrown range penalty per increment | Distance Thrower | By hand |
| **D49** | A weapon rule's answer may name the damage ability (Dexterity for a thrown weapon) | Finesse Thrower | By hand |

My recommendation: D40, D41, D45, D48 and D49 (each is a whole feat); D42 to D44 and D47 if those feats matter at your table.

## Questions for Graham

1. **Q1 Scope.** Block 7a: the 56 class feats, the 9 general ones and the 36 openings. Then 7b: the 26 feats of the core's archetypes (Aegis, Armour Master, Cavalier, Vanguard, Archer). The 24 Echoes archetype feats with their archetypes in Block 8; the three Mass Combat feats as items now. Agreed?
2. **Q2 Pack Instinct** shares its name with the core's racial feat Pack Instinct. Rename the Beastwalker's (for example "Pack Instinct (Beastwalker)"), or keep the printed name beside the core's?
3. **Q3 Steel Advance** prints two Fumble rows (10 ft; 10 ft and prone). Is the second meant to be **Blunder**? And with no Critical or Partial listed, your standard rule applies (Critical as Success, Partial as Failure)?
4. **Q4 Fortunate One**, "reroll a check that results in an UM 01, 66 or 100": which rolls? (a) any d100 roll the Bravo makes (a critical's injury roll when they score one); (b) also rolls made against them; (c) something else?
5. **Q5 Critical Rager**, "+5 to all critical rolls": the injury (d100) roll when the raging Berserker scores a critical?
6. **Q6 Frenzied Attack**: "if both hit, an additional die of base damage with each attack". The core rolls a Strike's damage when it hits. Is it acceptable that the first attack's extra die is rolled and applied after the second attack hits?
7. **Q7 Furious Resilience**: "force an opponent to reroll a critical check against you" — the opponent's attack roll that scored a critical, or the injury roll? And does it spend a Furious Resolve use?
8. **Q8 Beast Shift**: Shape of the Beast as an innate spell, at what PP (Animal Shift was ruled the base form)? Base form only, or warped to your level as Animal Shift's?
9. **Q9 Echoing Howl**: the Shifting (Meditation) check's DC, and what a failure does (no howl?). Is it an action (AP)? Once a day or as often as you like?
10. **Q10 Flying Blade**: open the module's own melee-only Bravo rules to thrown weapons (Riposte Flourish, Momentum Dancer and the rest), and leave the core's and other modules' melee bonuses alone? Or something wider?
11. **Q11 Commanders Orders**: one of five orders when taken. May the feat be taken again for another order?
12. **Q12 The seams**: which of D40 to D45 and D47 to D49 do you want built, as core 3.721.14, for your approval before any install?
