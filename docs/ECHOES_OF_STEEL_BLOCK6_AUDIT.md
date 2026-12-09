# Echoes of Steel — Block 6 audit: racial feats

4 December 2026. Checked against TRG Prime: Echoes of Steel V1.3, Chapter 5, Racial Feats (99 feats, and the "Existing Feats" list that ends the section), against TRG Prime 3.721.11, and against Echoes of Steel 0.7.2 (the Block 1 races and heritages). Nothing has been built yet. Items marked **Ruling** need your answer. Everything else is what I intend to do unless you say otherwise.

## Scope

| In this block | Count |
|---|---|
| Racial feats for the five Echoes races | Astoriath 29, Mithgarim 21, Drazhkarin 11, Kyraxi 10, Minoth 9. Dune Strider, Frost Walker and Sand Veil carry both the Astoriath and Mithgarim traits; Ephemeral Echo carries Elf and Minoth |
| New racial feats for core races | Dwarf 4, Gnome 4, Orc 4, Elf 1 (Guardian's Arrow), plus Ephemeral Echo |
| The Lightwoven and Seraphel line | Two Heritage feats (Astoriath and Human), plus the nine feats built on them. Eight of the nine print no race trait (Radiant Intercession prints only Conviction); Warded Flesh's trait is SERAPHEL |
| Core feats opened to the Echoes races | 33 openings across the five races (the "Existing Feats" list) |

Totals: 99 feats. None shares a name with a core feat or ability, or with anything in the Echoes packs. **Radiant Aegis** is also the name of a core spell. Prerequisites are read against feats and abilities only, so Beacon of Hope's "Radiant Aegis" means the feat.

Not in this block: Gunforge Resonance's firearm rules wait for Block 10. The feat item is built now, and its automation arrives with the firearms.

## What the core already has (read in 3.721.11, not assumed)

- **Racial feat picks and filtering.**
  - `system.sourceRace` takes a comma list.
  - A Heritage-trait feat adds its own name to the races a character counts as (`effectiveRaces`). So a feat whose source race is "Lightwoven" is offered to anyone who owns the Lightwoven feat, whatever their race. Half-Elf and Half-Orc already work this way.
  - `registerFeatAccess("race", …, {name, heritages})` opens a core feat to a race, optionally to named heritages only.
  - `registerFeatEligibility(name, check)` hides a feat whose line the parser cannot read, and refuses it on an actor.
  - `registerExclusiveFeats` exists.
- **The prerequisite parser.**
  - It reads `Level N`, `X heritage`, `X heritage or Y heritage`, `Skill N ranks` (including "Diplomacy Rank 5"), `Str +2`, and named feats.
  - It does **not** read "Str 2+", "Con 2+" or "Wis 2+" (the core prints "Con +2"). It does not read "Akindri **and** Bodachi heritage", "Lightwoven or Seraphel", or "proficiency with shields/bows".
  - It does not read "Level 5." or "…heritage." with a trailing full stop.
  - Every clause it cannot read passes open, so as printed these feats would be offered to everyone.
- **Bonuses.**
  - Racial bonuses stack from different sources (Appendix 1). Numari Scholar's +1 Culture therefore adds to the Numari heritage's +2.
  - Conditionals are scoped by check type, skill, action key (`command`, `makeAnImpression`, `request`, `recallKnowledge`, `senseDirection`, `highJump`, `longJump`, `demoralise`, `powerRecovery`, `repair`, `search`), traits, target states (flat-footed, isolated, duel) and light level.
  - A value can scale (`valueFrom: "classBonus"`, `"strength"`).
  - A conditional can be automatic or ticked by the player. A conditional on an *effect* can be one-shot (spent when used). One on an item cannot.
- **Racial specialist skills.**
  - The race and heritage grant them, and the actor records which they granted (`grantedSpecialistSkills`). The heritages that let you choose (Numari, Undgar) grant theirs through the Use button.
  - The core's Elven Scholar asks the player to choose one specialist skill for its +2 (the core book says "skill", singular).
- **HP per level** by feature name (`registerPPGrant(name, {stat: "hp"})`, as Stone-Like Endurance).
- **Uses.** `usesPerDay`, extra uses granted by another feat (`registerExtraUses`), and the Focus trait (expended, regained by Refocus).
- **Innate spells.**
  - `flags.trg-prime.grantInnate` gives an innate spell with the Focus trait (core precedent: Injury Relief, One with the Mountain).
  - `grantedSpellUses: {Name: "N"}` gives N uses per day.
  - An innate spell rolls no casting check: its DC and attack are ability + level.
  - Core spells exist for everything named **except Searing Light and Shield Other** (in no installed pack, core or module). "Hunters Spirit" is the core's spelling. The "speak to animals' spell" is the core's Speak with Animals.
- **Check reactions.**
  - Before a roll, a reaction may answer advantage or modifiers. After it, a reaction may answer a reroll (optionally with advantage, keep the better, or modifiers).
  - `askReactor` asks the right player. `spendConviction` and `spendReaction` exist.
  - The Strike hook carries the damage dealt. `registerDamageShare` takes a share of incoming HP damage.
  - `spellDamagePerDieBonus` and `grantTempHP` exist.
  - `registerCastOption` can add AP to a cast and move its casting DC.
- **Ally auras on items** (`flags.trg-prime.auras`, kind "ally", with changes and conditionals). Allies are found on the canvas each time a token moves. Nothing checks whether the emitter is conscious or whether the ally can see it.
- **Defences.**
  - The resistance category "mundane" means non-magical damage of any type.
  - A natural Base DR exists.
  - Declared `defenceDC` rows raise the DC to grapple, shove or trip you.
- **Not in the core:**
  - An armour check penalty reduction a module feat can declare (Iron Walker and Armour Exemplar are hard-coded by name).
  - A "you are adjacent to an ally" context.
  - A Strike that knows it is a Charge (the Charge flag is cleared before its Strike is rolled).
  - Traits or range changes from a module's weapon rule (`registerWeaponEnhancement` answers attack, damage, packets and reload only).
  - Wielding a weapon one size larger.
  - A changed price on a "raise the difficulty for more targets" option.
  - Reactions while flat-footed (the core's only waiver is Improved Combat Reflexes, by name).
  - A target state for "suffering a condition".

## Proposed core seams (each comes to you first; none is built)

| # | Seam | For | Without it |
|---|---|---|---|
| D32 | A declared armour check penalty reduction: `{amount, categories: ["medium","heavy"], perPiece}` on a feat or effect, read beside Iron Walker | Armoured Grace | By hand |
| D33 | Ally-aura conditions: `whileConscious` (the emitter is not Unconscious, Dying or dead) and `mustSee` (the ally is not Blinded, and the emitter is not Invisible to it) | Beacon of Hope ("while you remain conscious"), Harmonious Aura ("that can see you") | The module can switch the aura off while its owner is unconscious. The "can see" half would be by hand |
| D34 | The Strike knows it is a Charge: `charge: true` on the Strike, passed to weapon enhancements and the Strike hooks | Minoth Charge; Heavyframe Momentum's "not as part of a charge". It would also let Block 1's Minoth Horns die, by hand today, be automatic (**Ruling R6-Q7**) | By hand |
| D35 | A weapon rule may add traits (Reach) and multiply a thrown weapon's range increments | Giant's Reach, Mighty Throw | By hand |
| D36 | "Wield weapons one size larger": the size used for hands and grip is one step up, with a declared attack penalty | Titan's Grip | By hand (the core would refuse the grip) |
| D37 | A declaration that changes a trade-off's price (Command's doubling: 2 → 1) or adds a repeatable "+1 target for −1" option to an action | Imperial Grace; Noble Grace (Make an Impression, Request) | By hand (the player adjusts the DC) |
| D38 | A declared waiver of the flat-footed reaction block "once you have acted in this combat" | Regal Defence's second sentence | By hand |
| D39 | Only if R6-Q10 is (a): a module-offered advantage on a critical's injury roll, as a rune's already is | Godly Bloodline | Not possible module-side |

Optional: a `conditioned` and a `frightened` target state for Punitive Precision and Subjugator's Grip. Without them both are ticked by the player, which I think is enough. Your call.

Module-only (no core change):
- Formation Fighter's adjacency: the module watches token moves and switches an effect.
- The once-a-day advantages: a Use button lays a one-shot effect.
- The conviction rerolls.
- The Scholar feats' specialist bonus.
- Every innate spell.
- The prerequisite gates.
- Magic Conduit, through `registerCastOption`.

## How each feat is handled

Key:
- **A** applied automatically.
- **T** offered in the check dialog for the player to tick when it applies.
- **U** a Use button, a prompt or a reaction question; the system does the rest.
- **G** partly automated; the rest is the GM's.
- **N** a note only (the item's text tells the table).

### Astoriath

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-1 | Akindri Scholar | Akindri heritage | A: +1 racial Occultism and Nature. When added: +1 racial to **every** racial specialist skill (see R6-Q4) |
| R6-2 | Bodachi Scholar | Bodachi heritage | A: +1 racial Culture and Nature; specialist as R6-1 |
| R6-3 | Numari Scholar | *none printed* | A: +1 racial Culture and Religion; specialist as R6-1. **Ruling R6-Q5:** no heritage printed |
| R6-4 | Undgar Scholar | *none printed* | A: +1 racial Culture and Planes; specialist as R6-1. R6-Q5 |
| R6-5 | Ancient Bloodline | Lightwoven or Seraphel | U: once per day. The Use button lays "advantage on your next skill check" (one-shot). A Use button is better than a question before every skill check |
| R6-6 | Celestial Bloodline | Lightwoven or Seraphel, Ancient Bloodline, Level 10 | A: +1 Ancient Bloodline use (`registerExtraUses`). The Use button then asks: skill check, attack check or saving throw |
| R6-7 | Godly Bloodline | …Celestial Bloodline, Level 15 | A: +1 use; the Use button adds "critical injury roll". **Ruling R6-Q10** |
| R6-8 | Celestial Fortitude | Lightwoven or Seraphel | A: +2 racial on saves against disease and poison traits; Poison resistance |
| R6-9 | Celestial Insight | Numari heritage | T: advantage on Recall Knowledge, ticked when the subject is ancient history or theology |
| R6-10 | Celestial Navigator | Akindri **and** Bodachi heritage | A: advantage on Sense Direction (Survival). Prerequisite: **R6-Q1** |
| R6-11 | Celestial Resonance | Numari heritage | U: once a day, Cure as an innate spell, **3 AP option only, verbal component only**. **R6-Q6** |
| R6-12 | Harmonious Aura | Numari heritage | A: ally aura, 15 ft, +1 status on saving throws; "that can see you" by D33 |
| R6-13 | Imperial Command | — | A: advantage on Command (Diplomacy) |
| R6-14 | Imperial Grace | Imperial Command, Level 5 | D37: Command's "+2 DC to double the targets" costs +1 |
| R6-15 | Noble Diplomacy | Numari or Undgar heritage | A: advantage on Make an Impression and Request (Diplomacy) |
| R6-16 | Noble Grace | Noble Diplomacy, Level 5 | D37: Make an Impression and Request may take extra targets, −1 to the check each |
| R6-17 | Regal Bearing | Numari or Undgar heritage | A: +1 racial Charisma |
| R6-18 | Regal Defence | Numari or Undgar heritage, Level 10 | U: when an attack against you carries a flanking circumstance bonus, you are offered a reaction Strike against the attacker (if you have a reaction left). The flat-footed sentence needs D38 |
| R6-19 | Luminous Recovery | — | A: at daily preparation, a one-shot "advantage on your first Power Recovery (Meditation) check today" |
| R6-20 | Magic Conduit (Metamagic) | Level 5 | U: on casting a 1 or 2 AP spell, the Casting Conditions prompt offers "+1 AP" (and "+2 AP" on a 1 AP spell): +1 racial per AP. The AP is charged with the cast; never more than 3 AP; never carried into the next round |
| R6-21 | Sense of the Hunter | Akindri heritage, Level 5 | A: Hunters Spirit, innate, once a day |
| R6-22 | Shield of Divinity | Level 5 | A: Shield of Faith, innate, once a day |
| R6-23 | Sword of Divinity | — | A: Divine Favour, innate, once a day |
| R6-24 | Wisdom of the Ancients | Akindri **and** Bodachi heritage, Meditation 5 ranks | **R6-Q8.** Proposed U: once a day, choose any Insight spell with total PP below your level. After 10 minutes, roll Meditation against the DC a Cast a Spell check for it would need. On a Success or better it is cast as an innate spell; otherwise nothing is cast and the use is spent |
| R6-25 | Lightwoven (Heritage) | — (Astoriath, Human) | A: the Good aligned trait, Nightvision, and Bless as an innate spell with the Focus trait. Opens the Lightwoven feats. **R6-Q3** |
| R6-26 | Seraphel (Heritage) | — (Astoriath, Human) | A: Good, Nightvision, and Sanctuary as an innate spell with the Focus trait. Opens the Seraphel feats. R6-Q3 |

Dune Strider, Frost Walker and Sand Veil are listed under the Mithgarim. Celestial Navigator and Wisdom of the Ancients read "Akindri and Bodachi heritage": both are Astoriath heritages.

### The Lightwoven and Seraphel feats

Source race "Lightwoven", "Seraphel" or both, as each prerequisite says. Each is offered only to a character who owns that Heritage feat.

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-27 | Dawn's Touch | Lightwoven | A: Stabilise, innate, Focus trait |
| R6-28 | Divine Spark | Lightwoven or Seraphel | U: when added, choose an ability score: +1 racial |
| R6-29 | Radiant Aegis | Lightwoven or Seraphel | A: Protection, innate, Focus. If you target yourself, the cast offers one adjacent ally as a second target |
| R6-30 | Beacon of Hope | Level 5, Lightwoven, Radiant Aegis | A: Heroism, innate, Focus. Ally aura, 10 ft, +1 status on saves against fear, "while you remain conscious" by D33 |
| R6-31 | Light Incarnate | Lightwoven | A: Prayer, innate, Focus. While that Prayer runs, you shed light as the Light cantrip, and allies in its radius when it is cast gain Fast Healing 1 until it ends |
| R6-32 | Warded Flesh (Seraphel) | Seraphel | A: Resistance, innate, Focus. Cast on an ally: you are asked whether to take half the damage of the first attack it takes while the spell runs (`registerDamageShare`) |
| R6-33 | Radiant Intercession (Conviction) | Seraphel, Warded Flesh, Level 5 | A: Sanctuary, innate, Focus (**R6-Q9**: Seraphel already grants it). U: when a melee attack against an adjacent ally is rolled, you are offered "spend a Conviction point: the attacker rerolls". No reaction is spent; none is printed |
| R6-34 | Angelic Retribution | Seraphel, Radiant Intercession, Level 10 | **R6-Q2**: Searing Light does not exist. "Damage from Shield Other" presumably means Warded Flesh's shared damage. Then: as a reaction, 1d6 per 2 levels essence damage to the attacker (basic Fortitude) |
| R6-35 | Seraphic Ascendance | Seraphel, Angelic Retribution, Level 15 | A: Fly, innate, Focus; immunity to Frightened while that Fly runs |

### Mithgarim

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-36 | Mithgarim Scholar | — | A: +1 racial Culture and Nature; +1 to the racial specialist skills |
| R6-37 | Call of the Wild | Voice of the Wild, Level 5 | G: once a day; a card says an animal native to the area comes (none within a mile: the feat cannot be used); the GM places it |
| R6-38 | Crag Jumper | Montarim heritage, Level 5 | A: High Jump and Long Jump get + your Strength ("lower the DC by your Strength ability score" is the same arithmetic) |
| R6-39 | Dune Strider | Bodachi **and** Sundrathar heritage | G: a toggle, "In the desert": +5 ft land speed. Ignoring natural difficult terrain is the GM's. R6-Q1 |
| R6-40 | Frost Walker | Akindri **and** Tundaroth heritage | G: the same, "In tundra or snow". R6-Q1 |
| R6-41 | Sand Veil | Bodachi **and** Sundrathar heritage | U: Concealing Terrain, innate, three times a day, on yourself only; "desert or similar" is the GM's. R6-Q1, R6-Q6 |
| R6-42 | Echoes of the Earth | — | A: Tremorsense (the core ability) |
| R6-43 | Echoes of the Giants | Echoes of the Earth, Level 5 | U: once a day; the Use button asks attack, skill or save, and lays a one-shot advantage |
| R6-44 | Giant's Endurance | — | A: + your class bonus on saves against fatigue and on Exhaustion checks (scaling with level) |
| R6-45 | Titan's Grip | — | D36. **R6-Q11**: the example is for a Medium wielder. Mithgarim are Large |
| R6-46 | Giant's Reach | Titan's Grip, Level 5 | D35: a Huge weapon you attack with has Reach |
| R6-47 | Mighty Throw | — | D35: thrown weapons' range increments doubled |
| R6-48 | Jungles Path | Jungaliath heritage | A: Pass Without Trace, innate, once a day |
| R6-49 | Nature's Ward | Jungaliath heritage, Level 5 | A: Barkskin, innate, Focus |
| R6-50 | Wilderness Cloak | — | A: Concealing Terrain, innate, once a day |
| R6-51 | Rockbinder | Level 5 | U: Entangle, innate, once a day; it catches only creatures touching the ground, and needs no plants. R6-Q6 |
| R6-52 | Voice of the Wild | — | N: you converse with animals as if under Speak with Animals, always |
| R6-53 | Mountain Resilience | Montarim heritage, Level 5 | A: **R6-Q12** |
| R6-54 | Rapid Regrowth | — | T: +2 racial on Fatigue Recovery checks and checks to recover from injury. G: +50% HP from rest outdoors |
| R6-55 | Rooted Stance | Montarim or Tundaroth heritage | A: the DC to Grapple, Shove or Trip you +2. T: +2 racial on saves against effects that hamper your movement |
| R6-56 | Stone's Embrace | Level 5 | A: the first time each day you drop below half your HP, you gain temporary HP equal to twice your level (spends the daily use) |

### Drazhkarin

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-57 | Drazhkarin Scholar | — | A: +1 racial Diplomacy and Intimidate; +2 to the racial specialist skills (Drazhkarin Lore, Warfare) |
| R6-58 | Beastbond Discipline (Focus) | Greathorned heritage | U, 1 AP: your companion or mount gains +2 circumstance on its next attack or skill check before the end of its next turn (one-shot) |
| R6-59 | Drill Sergeant's Roar (Focus) | Intimidate 5 ranks | U, 1 AP: enemies within 20 ft make a Will save against your Intimidate DC. Failure: −1 circumstance on all checks until the end of their next turn. Fumble: −2. **R6-Q13** (Partial and Critical are not printed) |
| R6-60 | Formation Fighter | — | **R6-Q14**: the sentence is cut short ("adjacent to an ally who,"). Then A: the module switches +1 circumstance AB and DB on and off as you stand adjacent to such an ally |
| R6-61 | Iron March | Skuldiran heritage | N: terrain one step less difficult in medium or heavy armour |
| R6-62 | Martial Architect | Level 5 | G: the Use button places three 20 × 20 ft Tactical Grounds on the scene. In round 1, an ally's attacks made while it stands in one get +1. **Tell me if you would rather this were a note** |
| R6-63 | Punitive Precision | Level 10 | T: +1 base damage, ticked when the target has a condition |
| R6-64 | Smoke Walker | Ashmarcher heritage | N: smoke, fog and magical obscuration do not conceal from you for Stealth or targeting |
| R6-65 | Subjugator's Grip | Blackiron heritage | T: +2 racial on Grapple checks, ticked against a creature under a fear effect |
| R6-66 | Vokh-Tar's Directive | Vokh-Tar heritage | U: when you cast Battle Calls, choose one affected ally: it gets a free 5-ft step, armed until the end of its next turn. (Battle Calls is a Warmage specialist spell, so this matters only to a Drazhkarin who can cast it) |
| R6-67 | Will of Steel (Conviction) | Level 5 | U: after a failed save against a charm, fear or emotion effect, you are offered "spend a Conviction point: reroll with advantage" |

### Kyraxi

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-68 | Adaptive Camouflage | Phantomline heritage | T: +2 more racial Stealth (Phantomline's +2 "increases to +4"), ticked while you have concealment |
| R6-69 | Archive Access | Level 5 | T: +2 racial, ticked on checks related to constructs. (Its Concentrate trait is printed; it does nothing on a passive bonus) |
| R6-70 | Armoured Grace | — | D32: −1 ACP in medium or heavy armour. **R6-Q15**: once, or per piece? |
| R6-71 | Constructed Resilience | Level 5 | A: natural Base DR +1 (Reinforced Frame's 1 becomes 2) |
| R6-72 | Gunforge Resonance | Gunwright heritage | Built now; automation in Block 10 |
| R6-73 | Heavyframe Momentum | Warborn heritage | T: +1 circumstance on a melee attack after moving 10 ft or more in a straight line, not on a Charge. Offered only when you have moved at least 10 ft this turn; with D34, not offered on a Charge |
| R6-74 | Oathlocked Protocol | Ironvow heritage | A: +1 DB while you carry a Sanctuary effect |
| R6-75 | Overcrank (Concentrate) | Con 2+ | U, 1 AP: +10 ft speed for 1 minute, then −5 ft for 10 minutes. **R6-Q16** |
| R6-76 | Pulse Conduction | Voltcore heritage | A: after you take electricity damage, your next spell with the Electricity trait before the end of your next turn deals +2 damage per die |
| R6-77 | Subroutine Override (Conviction) | — | U: after a failed save, you are offered "spend a Conviction point: reroll". If the reroll succeeds, you cannot take reactions until the end of your next turn |

### Minoth

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-78 | Minoth Scholar | — | A: +1 racial Culture and Mental Focus; +2 to the racial specialist skill (Minoth Lore) |
| R6-79 | Ancestral Wisdom | — | T: +2 racial on Recall Knowledge about your ancestors and history |
| R6-80 | Ephemeral Echo (Elf, Minoth) | — | N, once a day: the GM gives the insight |
| R6-81 | Honourable Heritage | — | T: +2 racial on Charisma-based skill checks with honourable individuals or situations |
| R6-82 | Honourable Legacy (Aura, Concentrate) | Honourable Heritage, Diplomacy Rank 5 | U, 1 AP, three times a day: allies within 10 ft gain +2 circumstance on saves against fear. **R6-Q17**: for how long? |
| R6-83 | Minoth Charge | Str 2+ | D34: on a Charge made with the horns, the Charge's extra base damage is doubled on a hit, and you are flat-footed until the end of your next turn. R6-Q7 |
| R6-84 | Minoth Resilience | — | A: +1 HP per level (`registerPPGrant`, stat HP); +1 racial on Fortitude saves |
| R6-85 | Minoth Vigilance | — | A: +1 racial Perception, +10 racial Initiative |
| R6-86 | Resolute Mind | Wis 2+ | A: advantage on saves against effects with the Emotion or Fear trait (the book reads "emotion of fear traits") |

### Core races

| ID | Feat | Prerequisite | Proposal |
|---|---|---|---|
| R6-87 | Guardian's Arrow (Elf; Attack) | Level 10, proficiency with bows | U, reaction: when a creature within your bow's first range increment hits an ally you can see with a melee Strike, after its damage you are offered a ranged Strike at −2 against it |
| R6-88 | Clan Shield Discipline (Dwarf; Defence) | Level 5, proficiency with shields | U, reaction: when an adjacent ally carrying a shield is Shoved (or another check would move it), while you carry a shield and are not flat-footed, the mover's check takes −2 ("their DC is increased by 2"). A save to resist forced movement gets +2 circumstance |
| R6-89 | Engineer's Instinct (Dwarf) | Level 10, Crafting 8 ranks | T: +2 racial on Crafting and Search for structural or mechanical weakness. G: the extra HP on Repair |
| R6-90 | Master's Measure (Dwarf) | — | T: +2 racial on checks to appraise or examine manufactured objects. N: the weakness found |
| R6-91 | Work of Generations (Dwarf) | Level 15, Master's Measure, Crafting 12 ranks | G: your Aid on Crafting gives +2 more. N: the shared repair time |
| R6-92 | Inquisitive Mind (Gnome) | — | T: +2 racial on checks to learn how a mechanism works. N: the component |
| R6-93 | Experimental Recovery (Gnome; Chance, Focus) | Level 10, Inquisitive Mind, Crafting 8 ranks | U: after a failed Crafting or Thievery check, you are offered "reroll with +1 circumstance; the new result stands" (Focus expended). Whether the device qualifies is yours to judge |
| R6-94 | Makeshift Genius (Gnome; Manipulate) | Level 5, Crafting 4 ranks | U, 2 AP: a Crafting check at a DC the GM sets; the card gives the printed outcome. G: the tool |
| R6-95 | Master of the Unexpected (Gnome) | Level 15, Makeshift Genius, Experimental Recovery | N |
| R6-96 | Blood Debt (Orc; Emotion) | Level 5 | U, reaction: when an enemy you can see within 30 ft damages an ally, you may designate it. Your first successful melee Strike against it before the end of your next turn gets +4 base damage. A new designation ends the old one |
| R6-97 | Break Their Line (Orc; Attack, Flourish) | — | U, 2 AP: a melee Strike against a creature adjacent to one of its allies. On a hit, a free Shove at −2 circumstance (needs a free hand) |
| R6-98 | Siegebreaker (Orc; Attack) | Level 15, Athletics 12 ranks | G: against objects and structures, ignore 3 DR; on a critical, + Strength damage. N where the core has no object stats |
| R6-99 | Warhorn Instinct (Orc; Auditory, Emotion) | Level 10, Intimidate 8 ranks | U, reaction on your melee critical: choose an ally within 30 ft. It gains one of +2 circumstance on its next Demoralise against that creature, or +1 circumstance on its next melee attack against it, before the end of its next turn. Using one removes both |

## Core feats opened to the Echoes races (`registerFeatAccess`)

| Race | Feats (as printed) | Notes |
|---|---|---|
| Astoriath | Ageless Knowledge, Beastman (Akindri), Component Savant (Numari & Undgar), Half-Elf, Half-Ogre (Akindri), Half-Orc | The bracketed heritages become heritage limits. Half-Elf, Half-Orc and Half-Ogre are Heritage feats, so an Astoriath half-elf can then take Elf racial feats, as a Human half-elf can |
| Drazhkarin | Fast Healer, Focused Pursuit, Hammerhands, Incredible Tenacity, Iron Walker, Tusks, Unyielding Tenacity | |
| Kyraxi | Ambitious, Big Menacing Fella (or Lass), Chronal Awareness (EA), Chronal Echo (EA), Exceptional Training, Fast Healer, Hammerhands, Mental Fortress, Physical Might | The two Eldritch Arts feats are opened by name. Without Eldritch Arts installed the opening does nothing |
| Minoth | Big Menacing Fella, Incredible Tenacity, Iron Hide, Unyielding Tenacity | |
| Mithgarim | Ambitious, Beastman, Big Menacing Fella (or Lass), Half-Ogre, Half-Orc, Hammerhands, Sure Footed | |

Block 1 did not register these. The book's sentence says "Astoriath and Mithgarim also gain access", but the list covers all five races. I will register all five as listed.

## Printing notes (nothing changed without your say)

- Formation Fighter: "adjacent to an ally who," (cut short; R6-Q14).
- Subroutine Overrride (three r's). I propose naming the item Subroutine Override.
- Echoes of the Giants' flavour: "he ancient".
- Nature's Ward's flavour: "row vines".
- Lightwoven ends with a comma.
- Resolute Mind: "emotion of fear traits" (read as "or").
- Noble Grace: "apples".
- Titan's Grip: "weapons that a size bigger".
- Crag Jumper's "ability score" is the Strength figure the core uses.
- "Jungles Path" is printed without an apostrophe; I keep it as printed.
- "Level 5." and "…heritage." have trailing full stops that stop the parser. I drop the stop in the prerequisite field only.

## Questions

1. **R6-Q1, "X and Y heritage"** (Celestial Navigator, Wisdom of the Ancients: Akindri and Bodachi; Dune Strider, Sand Veil: Bodachi and Sundrathar; Frost Walker: Akindri and Tundaroth). No character can have two heritages. The cross-race pairs are each race's desert or tundra heritage. I read "and" as "or".
   - (a) Keep the printed line, and gate with the module (`registerFeatEligibility`). **Recommended.**
   - (b) Change the prerequisite text to "X heritage or Y heritage".

   The same choice applies to "Str 2+", "Con 2+" and "Wis 2+" (the core prints "Str +2"), to "Lightwoven or Seraphel", and to "proficiency with shields/bows". Under (a) all are gated by the module and the printed text stays.
2. **R6-Q2, Angelic Retribution:**
   - Searing Light is in no pack. Should I (a) build it in this block from text you supply; (b) leave the innate grant waiting until it exists; or (c) use another spell?
   - Shield Other is also in no pack. Does "damage from Shield Other" mean the damage you take through Warded Flesh's sharing?
3. **R6-Q3, Lightwoven and Seraphel:**
   - Should they be exclusive of each other?
   - Should they be limited to 1st level (as the core's Beastman is), or open at any racial feat pick (as the core's Half-Elf is)?
   - Their Good aligned trait goes onto the character's traits, as Half-Elf's elf trait does. Agreed?
4. **R6-Q4, "+N to your racial specialist skills"** (the Scholar feats, plural): every specialist skill your race and heritage granted, or one you choose, as the core's Elven Scholar asks? I propose every one, as printed.
5. **R6-Q5, Numari Scholar and Undgar Scholar** print no heritage, unlike Akindri and Bodachi Scholar. Should they be open to any Astoriath as printed, or gated to their heritage?
6. **R6-Q6, innate spells that change the spell** (Celestial Resonance: Cure, 3 AP option only, verbal only; Rockbinder: Entangle, ground only, no plants needed; Sand Veil: Concealing Terrain, self only):
   - (a) A module copy of each spell carrying the change (e.g. "Entangle (Rockbinder)"). **Recommended.**
   - (b) The core spell, with the limit as a note.
7. **R6-Q7, Minoth Charge and the Minoth Horns die:** with D34, may Block 1's Minoth Horns "one extra die on a Charge" become automatic too (it is by hand today), and Minoth Charge double it?
8. **R6-Q8, Wisdom of the Ancients:**
   - Is the proposal right (Meditation against the Cast a Spell DC, then cast as an innate spell)?
   - Does a failed check spend the day's use?
   - Is it "any Insight spell", not only spells you know?
9. **R6-Q9, Radiant Intercession's Sanctuary:** Seraphel already grants Sanctuary as an innate Focus spell. Does Radiant Intercession give a second use, or nothing more?
10. **R6-Q10, Godly Bloodline's "advantage on critical injury roll":**
    - (a) When **you** score a critical, the injury roll is made with advantage (more severe), as the core's critical runes do. This needs D39.
    - (b) When you **suffer** one, the roll goes in your favour (the core's disadvantage, possible today).
11. **R6-Q11, Titan's Grip for a Large Mithgarim:** the example is a Medium wielder ("a large weapon 1-handed with −2, or a huge weapon 2-handed"). For a Mithgarim that is a Huge weapon one-handed at −2, or a Gargantuan weapon two-handed. Is that correct?
12. **R6-Q12, Mountain Resilience, "physical resistance against all non-magical attacks":**
    - (a) The core's "mundane" (non-magical damage of any type).
    - (b) Bludgeoning, piercing and slashing only, and only when non-magical. This needs a small core change.

    I recommend (a).
13. **R6-Q13, Drill Sergeant's Roar** prints Success, Failure and Fumble. I propose that Critical and Partial are unaffected, as Success is. Is that right?
14. **R6-Q14, Formation Fighter:** what is the end of "When adjacent to an ally who, …"?
15. **R6-Q15, Armoured Grace:** −1 to the total ACP once (as Armour Exemplar), or −1 per medium or heavy piece (as Iron Walker)? I propose once.
16. **R6-Q16, Overcrank:** can it be used again while the 10-minute recharge runs? I propose not.
17. **R6-Q17, Honourable Legacy:** how long does the +2 last? I propose until the start of your next turn, for allies within 10 ft when you use it.
18. **The core seams D32 to D39:** which do you want built, on a new branch as core 3.721.12, for your approval before any install? My recommendation: D32, D33, D34, D35 and D37. D36 and D38 are worth it if Titan's Grip and Regal Defence matter to your table. D39 is only needed for R6-Q10 (a).
