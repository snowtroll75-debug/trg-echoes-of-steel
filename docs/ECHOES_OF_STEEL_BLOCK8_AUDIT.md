# Echoes of Steel — Block 8 audit: the archetypes (Chapter 5)

5 December 2026. From the rulebook **V1.5**, Chapter 5 ("Archetype Feats", and the class feats that carry an Echoes archetype trait), with the text boxes and Chapter 4's Invoke Mindless Rage. Read against TRG Prime 3.721.19 and Echoes of Steel 0.10.1. Nothing is built yet. The questions are at the end.

## Scope

| Part | Count | Proposed |
|---|---|---|
| **The Echoes archetypes** (archetype feats) | 24 | **Block 8a**: all but Gunslinger |
| **What they grant that is printed elsewhere**: Mobile Strike, Boastful Declaration, Inspiring Tale, Feral Reprisal's reaction, Reactive Rage, Iron Veil, Silent Flow (text boxes); Invoke Mindless Rage (Chapter 4) | 8 | **Block 8a**, with their archetypes |
| **"Existing feats"**: Vanguard opened to Berserkers, Assassin to Bravos, Mastermind to Warlords (Beastwalkers: none) | 3 openings | **Block 8a** |
| **Feats of Echoes archetypes**: Bruiser 4, Ghostwood Stalker 3, Hurling Master 7, Iron Veil Disciple 3, Longarm Disciple 3 | 20 | **Block 8b**, after 8a (their prerequisites are the archetypes) |
| **Gunslinger** and its 4 feats (Deadeye's Discipline, Fan the Hammer, One Last Shot, Trick Shot Expansion), with Trick Shot | 1 + 4 | **Block 10**, with the firearms: its prerequisite Firearm Training and every one of its rules is about firearms |

Already built: **Sacred Smite** (7a), which Knight of the Sacred Order grants. **Frenzy**, **Quick Draw**, **Vital Strike**, **Double Stance**, **Precise Shot**, **Combat Awareness**, **Surprise Attack**, **Weapon Focus**, **Hunt Prey** and **Inspire Courage** are the core's. Commanding Presence, Natural Aspect, Animal Shift, Arcane Momentum, Battle Casting and the Signature Acts are the module's (Blocks 3 to 5).

Classes as before: **A** applied by the system, **B** a player's choice (a Use button, a stance, an offer on screen), **C** partly by hand, **D** narrative.

## What the core already gives (3.721.19)

- **Archetype feats** (category "Archetype"): the picker gates them by their trait (a class or a tier), by "Non-X" prerequisites, and by **progression**: while you own an archetype picked ordinarily whose `system.progressionRequirements` you have not met, no other archetype can be picked. The field parses ability, BAB, Level and "+N ranks" (one skill or an or-list); anything else never blocks.
- **`registerArchetype(name, { classGrants, tierGrants, countsAs })`**: "you may also learn feats which have the Bravo (Martial) trait" (the core's Gleeman, Warrior and others the same way). **`registerClassSkillGrant`**: "you may select either Acrobatics, Artistry, Diplomacy or Perform as a class skill", chosen once.
- **`registerFeatAccess("archetype", class, [names])`**: a core archetype opened to another class (the "Existing feats").
- **Initiative's class slot** (`system.combat.initiative.class`); **conditionals** on checks by action, trait, skill, target; **`statBonuses`** (DB, Speed); **weapon enhancements** (`registerWeaponEnhancement`: attack, damage, packets, traits, base dice) by weapon group; **check and critical reactions**; **`forbiddenActions`** (D54); **`opportunityOnMovement`** (D41, D58) for a foe that *begins* a move in reach; **`enterStance`**; **ally auras** (7a's).
- **Rage** (`beginRage`, `endRage`, `rageRules`, `castsWhileRaging`): +2 circumstance to Athletics, Fortitude, Will and Strength attacks; −2 DB; temporary HP of class bonus × 20; 1 minute; Confused on a fumble; fatigue on the way out.
- **Skill substitution** (`registerSkillSubstitution`: "use Perform instead of Mental Focus for Invoke Rage").
- **Hunt Prey** (`huntedPrey`); resistance (halves once); AP above the turn's own (`apGrant`, used by Haste).
- **Surprise**: a surprised creature is skipped in the surprise round.

## The archetypes (8a)

| Archetype | Trait | What it does | Class | How |
|---|---|---|---|---|
| **Adagio** | Expert, Martial | One Bravo Signature Act as a Focus ability, refocused by the Bravo's methods; a class skill (Acrobatics, Artistry, Diplomacy or Perform); Bravo (Martial) feats | B | A chooser on the feat's Use (one act, recorded); `registerClassSkillGrant`; `registerArchetype` classGrants Bravo, tierGrants Martial |
| **Arcane Juggernaut** | Warmage | Heavy armour proficiency; Battle Casting and Warmage casting in heavy armour; a Warding spell on yourself: +1 circumstance DB until your next turn | A | Proficiency effect; Block 5's armour check reads the feat; a cast reaction lays the +1 |
| **Bashkar** | Bard, Martial | A class skill (Athletics, Intimidate, Meditation or Mental Focus); the Frenzy feat; Berserker (Martial) feats | A | Grants Frenzy; class skill; classGrants Berserker |
| **Bravura** | Bravo | Conviction pool +1; Conviction may enhance each Signature Act (five enhancements); regain Conviction instead of refocusing by Critical Hit, Killing Blow or Bravado | B | Pool +1 on preparation; each act's card offers the Conviction enhancement; the refocus offer becomes "refocus, or regain 1 Conviction" |
| **Bruiser** | Martial | Brawling weapons (unarmed included) gain Keen and Brutal; improvised weapons join Brawling without their −4; +1 class DB while fighting with a Brawling weapon | A | Weapon enhancement by group; **S3** for the improvised weapons; DB row while a Brawling weapon is wielded |
| **Carnivaleur** | Bard, Bravo | Move 10 feet or more in your turn: +1 circumstance DB until your next turn; Mobile Strike | A / B | The core's movement record at your turn's end lays the +1; Mobile Strike a Use button (below) |
| **Constable** | Expert, Martial | +10 class initiative; **1 AP in a surprise round**; advantage on Gather Information; urban crowds not difficult terrain; class bonus to Grapple checks | A / C | Initiative class slot; **S1** for the surprise round; conditionals; the crowd by hand (C) |
| **Demagogue** | Bravo | Boastful Declaration and Inspiring Tale; a target ≤2 levels lower fumbling against your Boastful Declaration refocuses your Signature Act | B | Both as abilities with Use buttons (below); the refocus on the save's result |
| **Dervish** | Bard | Perform (dance) instead of Mental Focus for Invoke and Revoke Rage; bardic specialist spells while raging; **a divinity caster instead of ethereal** (Charisma kept) | A | Skill substitution; `castsWhileRaging` for those spells; **S6** for the tradition |
| **Feral Reprisal** | Beastwalker | In Animal Shift: the Feral Reprisal reaction (struck for HP damage: a natural-weapon Strike back, +1d6 base on a hit; Trip or Shove free if the attacker is Flat-Footed; a critical refocuses Natural Aspect free) | B | A damage reaction offered while in animal form |
| **Furious Rager** | Berserker | Reactive Rage instead of Invoke Rage; **double fatigue** when the rage ends | B | Reactive Rage offered when struck (below); Invoke Rage forbidden (D54); **S5** for the fatigue |
| **Ghostwood Stalker** | Ranger | Draw a weapon as part of Hunt Prey; undetected by your prey at your turn's start and Strike it: Keen; natural terrain: Sneak and Hide penalties −2 less, full speed without penalty | B / C | Hunt Prey's card offers the draw; "undetected" is a tick on the Strike (nothing records it); conditionals for Sneak and Hide, the terrain by hand |
| **Hurling Master** | Expert, Martial | +1 class attack and +1 base damage with thrown weapons; **ignore the +4 cover for throwing into melee** | A | Weapon enhancement on thrown attacks; **S2** for the cover (Precise Shot is read by name only) |
| **Iron Veil Disciple** | Expert, Martial | +10 class initiative; Iron Veil (Open Stance, 0 AP: +1 class Reflex and DB) and Silent Flow (in Iron Veil, a critical on Athletics, Acrobatics or Perception in combat: Step 5 ft, 0 AP) | A / B | Initiative; a stance at 0 AP; Silent Flow offered on the check's result |
| **Knight of the Sacred Order** | Crusader, Warlord | Aura 10 ft: allies +1 status DB and saves (+2 at BAB +12); Sacred Smite; a specialist skill of your order | A | 7a's aura; grants Sacred Smite; the skill named on Use |
| **Longarm Disciple** | Fighter | With a Reach weapon: +1 class to attacks of opportunity; **reactions on a foe entering your reach** even if it would not provoke; a Stride that provokes may be answered with **Shove or Trip** instead; Flow Strike's follow-up penalty −1 | A / B | Conditionals; **S4** (entering reach, and the Shove/Trip answer); Flow Strike's penalty by declaration |
| **Marshal** | (none) | Commanding Presence; a class skill (Culture, Deception, Diplomacy or Linguistics); Warlord (Martial) feats | A | Grants Block 4's ability; class skill; classGrants Warlord |
| **Mindless Rager** | Berserker | Invoke Mindless Rage replaces Invoke Rage, for good | B | Invoke Rage forbidden (D54); Invoke Mindless Rage (below) |
| **Primal Rager** | Berserker | On raging, choose acid, cold, electricity or fire: melee attacks +1d6 of it (2d6 at BAB +6, 3d6 at BAB +12…), and resistance to it | B | Chosen on the rage's card; a weapon enhancement while raging; a resistance effect while raging |
| **Tactical Commander** | Warlord | +1 Conviction at initiative, for Commanding Presence only; Strategic Command (1 Conviction: an ally within 30 ft who hears you gains 1 AP to use by the end of their next turn); +2 class Tactical Awareness | B / A | A second, encounter-long pool; Strategic Command on Commanding Presence's card, through the core's `apGrant`; a conditional |
| **Warstorm** | Warmage | Arcane Momentum's bonus +2 for Invocation; once a turn, an Invocation spell's HP damage: Step 5 ft, 0 AP | A / B | Block 5's Arcane Momentum reads it; a Step offered on the damage |
| **Wildheart** | (none) | Natural Aspect; a class skill (Acrobatics, Athletics, Climbing or Handle Animal); Beastwalker (Expert/Martial) feats | A | Grants Block 3's ability; class skill; classGrants Beastwalker |
| **Wildling** | Beastwalker | Three more Natural Aspect manifestations (Beast's Instinct: +1d6 top-ended on one skill; Primal Command: Command an Animal at 0 AP once a turn; Predator's Step: +1 on the next melee Strike after a 10-ft Stride, +5 to its critical roll); a serious or worse critical on a creature of your level or higher refocuses Natural Aspect | B | Block 3's manifestation chooser gains three; the refocus on the critical's result |

### What they grant (8a)

| Item | Text | Class | How |
|---|---|---|---|
| **Mobile Strike** (Carnivaleur) | 2 AP: a move, then a melee Strike; the move provokes nothing; the target counts as flanked | B | The core's armed move with no reactions, then the Strike with the flanked modifier |
| **Boastful Declaration** (Demagogue) | 1 AP; trigger: struck for HP damage. A target within 30 ft makes a Will save against your Perform DC: critical, it has advantage on its next attack; failure, disadvantage on its next; fumble, disadvantage on all attacks to the end of its next turn. +4 DC per extra target | B | Offered when struck (Q6); the save rolled for each target; next-attack rows |
| **Inspiring Tale** (Demagogue) | Inspire Courage as an innate spell, added to your Signature Acts and refocused with them; not magical | B | The core's Inspire Courage cast innately, spending the Signature Act |
| **Feral Reprisal** (reaction) | As above | B | |
| **Reactive Rage** (Furious Rager) | Reaction; trigger: struck for HP damage; not fatigued or raging. A level-based Mental Focus check: critical, rage with +3 instead of +2; success or partial, rage; failure, none; fumble, the fumble's rage at once | B | Offered when struck; the core's `beginRage`, the critical's +1 laid beside it |
| **Iron Veil**, **Silent Flow** (Iron Veil Disciple) | As above | A / B | |
| **Invoke Mindless Rage** (Mindless Rager) | Needs Frenzy and the archetype; level-based check: heroic 1 AP, critical 2, success 3, failure 3 and roll again next round, fumble 3 and −1 more DB for the first round. While mindless: +3 to Strength and Constitution checks and Will saves; temporary HP class bonus × 25; −3 DB; Confused; immune to stun; no Defence actions; no Concentrate actions unless they are Rage; no spells; 1 minute; no Revoke Rage | B | The core's rage started Confused, with a "Mindless Rage" effect adjusting the numbers; Defence and Concentrate actions and Revoke Rage forbidden (D54); stun immunity on the effect. Targets chosen at random (Q8) |

## The archetype feats (8b)

| Archetype | Feat | Class | Notes |
|---|---|---|---|
| Bruiser | **Smash & Grab** | B | Reaction on a Brawling critical: Grapple or Disarm at your MAP |
| | **Pitfighter's Precision** | B | On a Brawling critical, before damage: Flat-Footed to its next turn, or −2 on its next attack |
| | **Drunken Footwork** | B | Reaction when missed in melee: a Step |
| | **Brawl King** (stance) | A / B | +1 melee AB with Brawling weapons; refocus once a combat on a Brawling critical; the first foe struck each turn loses its reactions to its next turn |
| Ghostwood Stalker | **Silent Pursuit** | C | Tracking at full speed; Hide while tracking (by hand) |
| | **Ambush Predator** | B | Undetected (a tick) at your turn's start, Strike your prey: the first critical's severity +1 step; a Deadly critical: Flat-Footed |
| | **Perfect Hunter** | B | Undetected, a ranged hit on Flat-Footed prey: a Fortitude save with five results, up to death (Blunder: UM 100) |
| Hurling Master | **Returning Strike**, **Returning Stance** | B | 1 AP thrown attack whose weapon returns; the stance makes every throw return |
| | **Twin Throw**, **Fast Throw** | B | Double Slice with thrown weapons in Double Stance, 3 AP (2 with Fast Throw) |
| | **Mobile Thrower** | A | Thrown Strikes provoke nothing; an attack of opportunity holding a thrown weapon at 5 ft |
| | **Deceptive Throw** | B | In Returning Stance: Feint within your first range increment |
| | **Instinctive Throw** | B | Free when you roll initiative: a thrown attack on a creature you knew of |
| Iron Veil Disciple | **Sudden Reposition** | B | Entering Iron Veil: a free Step; at initiative, enter Iron Veil even if surprised |
| | **Veil Counter** | B | Reaction when missed in melee within reach: a Strike; on a hit, −10 ft Speed and no Step to your next turn |
| | **Pressure Point Mastery** | B | On a melee critical: forgo the weapon damage for +1 critical severity |
| Longarm Disciple | **Leverage the Blade** | B | Reaction on a Reach hit: Trip or Shove at your MAP |
| | **Warding Tip** | B | Reaction when a foe in reach attacks you or an ally beside you: an attack of opportunity, −2 to its attack on a hit |
| | **Piercing Step** | B | 0 AP with a Reach Strike: a Step before or after |

The 8b audit will be read again in detail against 8a's build before it is built; these are first readings.

## What it needs from the core (8a)

| # | For | Proposed |
|---|---|---|
| **S1** | Constable | `flags.trg-prime.surpriseRoundAP = n`: a surprised creature with it is not skipped in the surprise round and has n AP |
| **S2** | Hurling Master | Firing-into-melee cover waived by declaration for some attacks (`intoMeleeCoverWaived: { kinds: ["thrown"] }`), as Precise Shot waives it by name |
| **S3** | Bruiser | Improvised weapons counted in a weapon group, without their −4 (`improvisedAsGroup: "Brawling"`), so the group's enhancements reach them |
| **S4** | Longarm Disciple | D41's movement opportunity on a foe **entering** your reach (`entering: true`, limited to Reach weapons), and its answer by **Shove or Trip** instead of a Strike when the move is a Stride that provokes |
| **S5** | Furious Rager | Rage's fatigue multiplied by a declaration (`rageRules.fatigueMultiplier`) |
| **S6** | Dervish | A class's casting tradition changed by a declaration (`castingTradition: "divinity"`, the casting ability kept) |

Everything else uses openings already in the core. Without a seam, that piece is a card reminder (C).

## Text

- **Feral Reprisal's Progression Requirements** print "Perform & Religion +10 ranks each" — Dervish's sentence (Q2).
- **Marshal's** prerequisite "Charisma 15" (Q3), and it prints no trait line; **Wildheart** prints no trait line or Non-Beastwalker clause (Q4).
- **Demagogue's** progression "Perform +10 ranks each" reads as Perform +10 ranks. **Constable's** "must have worked as a law enforcer…" and **Knight of the Sacred Order's** "sworn allegiance to a Sacred Order" are background conditions the GM confirms; the picker gates only the ranks and BAB. **Dervish** is "Level 1 only".
- Trait spellings "GHOSTWOOD-STALKER", "IRON-VEIL-DISCIPLE", "LONGARM-DISCIPLE" read as the archetypes' names; "HURLING MASTER" is one trait. Iron Veil Disciple's feats say "Veil Stance" for the Iron Veil stance.

## Questions for Graham

1. **Q1 Scope.** 8a: the 23 archetypes (not Gunslinger), the eight things they grant, and the three openings. 8b: the 20 feats of Bruiser, Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm Disciple. Gunslinger and its four feats with Block 10's firearms. Agreed?
2. **Q2 Feral Reprisal's progression** prints "Perform & Religion +10 ranks each", Dervish's line. What should it be (Meditation +10 ranks, or Level 10, as Wildheart)?
3. **Q3 Marshal's "Charisma 15"**: Cha +3, as Strongbow's "Strength 15" became Str 3?
4. **Q4 Open archetypes.** Marshal and Wildheart print no class or tier trait. Open to every class except the one they copy (non-Warlord, non-Beastwalker)?
5. **Q5 Dervish "Level 1 only"**: only at character creation, so the picker refuses it after 1st level?
6. **Q6 Boastful Declaration** is "Action 1 AP; Trigger You are struck for HP damage". Is it a reaction that costs 1 AP from your next turn, or 1 AP spent in your own turn after you were struck since your last?
7. **Q7 Inspiring Tale**: Inspire Courage cast innately at your level's PP, as your other innate spells, spending your Signature Act (one Focus use)?
8. **Q8 Mindless Rage's targets**: "the GM should randomly determine eligible targets". A button on the Berserker's turn that picks one at random from the creatures they could attack (allies included) and names it on a card?
9. **Q9 Primal Rager's "Verdant Tradition"**: able to cast verdant spells (a Druid, or anyone with a verdant casting archetype)? And its damage, "+1d6 per 6 BAB" (4d6 at BAB +18)?
10. **Q10 Tactical Commander's bonus Conviction**: kept apart from your pool, usable only on Commanding Presence, lost when the encounter ends?
11. **Q11 Seams** S1 to S6 for core 3.721.20? Any you would rather leave as a card reminder?
