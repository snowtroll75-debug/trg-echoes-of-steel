# Echoes of Steel — Block 5 audit: the Warmage

4 December 2026. Against TRG Prime: Echoes of Steel V1.3, Chapter 3 (pages 26 and 27), the supplied Specialist Spells paragraph (30 November) and Chapter 9, Grimoire (supplied), and TRG Prime 3.721.9. Nothing is built yet. Items marked **Ruling** need your answer; the rest is what I intend to do unless you say otherwise.

## Scope

| In this block | Count |
|---|---|
| Class | 1 (Warmage) |
| Class abilities | 6 (Arcane Resolve, Arcane Armament, Battle Casting, Arcane Impact, Arcane Momentum, Specialist Spells) |
| Spellcasting | Arcane, instinctive, Charisma; a repertoire from three schools only |
| Warmage specialist spells | 6, if you agree (W5-17): Arcane Brace, Arcane Footwork, Battle Calls, Sundering Pulse (PP 1); Bastion Pulse, Rending Shockwave (PP 7) |

Not in this block: the Warmage class feats (Arcane Bulwark, Battle Rhythm, Cataclysmic Follow-Through, Elemental Impact, Point Blank Devastation, Warded Advance, and the two that change Arcane Momentum and Battle Casting) go to Block 7; Arcane Juggernaut and Warstorm (archetypes) to Block 8; the ten normal Grimoire spells to Block 9.

## What the core already has (read in 3.721.9, not assumed)

- **The instinctive repertoire**, on the Warmage's printed schedule: two PP 2 picks at 1st, one more at 3rd and every two levels, a swap at 5th and every two levels (`magic/repertoire.mjs`; the Ranger, Bard and Crusader print the same words).
- **Specialist spells** chosen by an ability (`specialistChoice`), and **the Specialist Spell feat** opened to a module's list (`registerSpecialistAccess`). The feat has no class prerequisite.
- **Conviction pool and points** declared on an ability (`convictionPool`): Arcane Resolve is Natural Resolve's and Furious Resolve's +1.
- **A casting focus:** the core's +1 item bonus with the focus in hand, −2 without, +10 on a fumble without it, and "a held Casting Focus can stand in for a somatic component" (`magic.focusCasting` and `magic.focusReady`, read by the component gate and the cast). Arcane Armament can drive those two switches. The core has no item that *is* the focus; the switches are on the sheet.
- **One-shot conditionals scoped to a check type:** "cast"/"spellcraft" for a Cast a Spell check, "attack" with `attackForms: ["weapon"]` for a weapon attack roll. Arcane Momentum needs nothing new.
- **The hooks:** `trgPrimeStrikeResolved` carries `damageTaken`; `trgPrimeSpellCast` carries the degree, the spell and `castPP`; `trgPrimeDailyPreparation`.
- **The Flourish trait**, once per turn, through `traitGate`.
- **Typed damage through the whole pipeline** (`applyTypedDamage`), and secondary damage as packets of their own type in the Strike (runes, spell riders, unguents), each met against the target's defences at the struck location.
- **A Partial does not cast a spell** (`cast: false`, no PP lost), so "successfully cast" is Success, Critical or Heroic.

What it does **not** have, and Block 5 needs (three seams; any core change comes to you first):

| # | Seam | For | Why the core cannot do it now |
|---|---|---|---|
| D26 | A repertoire limited to spells carrying one of named traits | Magical Tradition: "only … Alteration, Invocation, Warding" | Schools are spell traits (Invocation 119 spells, Alteration 112, Warding 87). The repertoire filter knows a tradition and one category (the Ranger's "utility"), not traits. The pick, the swap and the filter's wording all need it |
| D27 | Casting rules for the spells of one class: armour categories not prohibited, and a Defensive Casting increase other than +5, optionally only with the focus in hand | Battle Casting | Arcane casting prohibits every armour piece; the only Defensive Casting change in the core is a creature that always casts defensively (Faultless Casting). Nothing is scoped to "spells cast through your Warmage class" |
| D28 | Secondary damage offered after a Strike's damage has landed, joining the Strike's own secondary packets | Arcane Impact (see W5-12) | The Strike's packets (runes, riders) are decided before the blow; a module cannot add one after seeing the HP damage. Only the ruling at W5-12 decides whether D28 is needed |

For D26 and D27, "the class's spells" means the spells the core already tags as the class's: repertoire picks and the class's specialist spells (`spell-availability.mjs` sources). Innate, racial, item and other-class spells are not.

## The class

| ID | Item | Proposal |
|---|---|---|
| W5-1 | Adept and Martial | Both count (your ruling EoS-M2), as for the Bard |
| W5-2 | Charisma (min +2), Strength, Dexterity; 10 HP + Con; 4 + Int skill points; the ten class skills | As printed; the minimum printed, not enforced, as for every class |
| W5-3 | Proficiencies: light and medium armour, shields except tower shields, simple and martial weapons | As printed |
| W5-4 | The table, BAB to BSB, 1st to 20th | As printed. **EoS-M4 closes itself:** Caster Level 1 with BSB 0 at 1st is what the core's Ranger, Crusader and Bard print too |
| W5-5 | Bonus feats: one class feat at 1st, another at 3rd and every 3 levels (Warmage or Martial) | The table's column (1 to 7); the note on the class, as for the four classes so far |
| W5-6 | Wealth | Chapter 6: +1 |
| W5-7 | Magical tradition: arcane, instinctive, Charisma; no cantrips (none printed, as the Crusader and Ranger) | Class fields as the core's instinctive casters |

## The abilities

| ID | Ability | As printed | Proposal |
|---|---|---|---|
| W5-8 | Arcane Resolve | Conviction pool and points +1 | Automatic, as Natural Resolve |
| **W5-9 Ruling** | Arcane Armament | At daily preparation choose a proficient weapon; while wielding it: it stands in for a somatic component, **"the weapon gains the Invested trait"**, and the +1 item bonus of a casting focus; without it, the normal penalties | The Warmage is a focus caster. Chosen at daily preparation (asked then, and a Use button for the first time); while it is equipped the focus is in hand; unequipped, the core's −2 and +10. **In the core an Invested-trait item works only while invested and uses an investment slot.** Which do you intend? (a) the Armament is invested automatically and **uses** a slot; (b) invested automatically and uses **no** slot; (c) the player must invest it as any item, using a slot |
| W5-10 | Battle Casting, armour | Light and medium armour are not prohibited for Warmage spells; heavy remains prohibited | Through D27. A helmet, greaves or bracers count by the tier the core gives them (as Nimble reads them). Shields are not armour to the core's casting rule and are unaffected |
| W5-11 | Battle Casting, Defensive Casting | While wielding the Armament, Defensive Casting raises the DC by +2 instead of +5; Warmage spells only | Through D27: the cast dialog shows "Defensive Casting (DC +2, Battle Casting)" for a Warmage spell with the Armament in hand |
| **W5-12 Ruling** | Arcane Impact (Flourish, Force; free) | After a weapon Strike inflicts HP damage, spend up to class bonus − 1 PP for 1d6 secondary force damage each; "follows the normal rules for secondary damage"; not a spell for Arcane Momentum | Offered on the Warmage's screen after the HP damage, choosing 0 to the cap; once per turn (Flourish). **How it is dealt:** (a) **with D28**, the dice join the Strike's own secondary packets, as a Flaming rune's do: the struck location's DR, the target's defences, the secondary-damage hook, all as the core decides for every other secondary damage; or (b) **without a core change**, the module rolls it after the Strike's card and deals it as typed force damage through the core's damage pipeline (defences, resistance, immunity), on a card of its own. (b) may differ from a rune's packet in how DR at the struck location is read. I recommend (a) |
| W5-13 | Arcane Momentum | HP damage with a weapon Strike: +1 circumstance on your next Cast a Spell check before the end of your next turn. A Warmage spell of PP 1 or more successfully cast: +1 circumstance on your next weapon attack roll, the same window. Both may be held; neither stacks with itself | Automatic, one-shot conditionals. "Successfully cast" is Success or better (a Partial casts nothing). PP is the spell's printed cost, so a cantrip never counts. Gaining one already held renews its window. A "weapon" Strike and attack roll is the core's `weapon` attack form: not unarmed, not natural attacks |
| W5-14 | Magical Tradition, the three schools | "only … Alteration, Invocation, Warding" | Through D26: a spell carrying any of the three traits. The 1st-level picks are PP 2 arcane spells of those schools; later picks are capped at what you can cast, as the core's instinctive casters |
| W5-15 | Spells from other sources | "racial abilities, innate spells, another spellcasting class, magic items … are unaffected" | Nothing to do: D26 filters only the class's own picks |
| W5-16 | Specialist Spells (supplied 30 November) | One PP 1 Warmage specialist spell at 1st; more through the Specialist Spell feat | A chooser at 1st offering the four PP 1 spells; the Specialist Spell feat opened to the Warmage's six for a Warmage (`registerSpecialistAccess`), each still capped as specialist spells are |
| **W5-17 Ruling** | The six specialist spells | Chapter 9 (Grimoire, Block 9) | Built in **this** block, so the Warmage's 1st-level choice is real: all six with their warps, Arcane Footwork as an armed move that provokes nothing, Battle Calls' three calls, Sundering Pulse's Fortitude save (Off-Target; Stunned 1 on a fumble) and its requirement checked against your Strikes this turn, Arcane Brace as a reaction to a physical weapon hit that reduces the HP damage by 4 (+2 per warp) after mitigation and before temporary HP, Bastion Pulse's emanation and Rending Shockwave's push. The ten normal Grimoire spells stay in Block 9. Agree? |
| **W5-18 Ruling** | "Spells cast through your Warmage class" (Battle Casting) | | The repertoire picks and the Warmage specialist spells, **including** one learnt through the Specialist Spell feat (it is a Warmage spell). Not innate, racial, item or other-class spells. Confirm the specialist-feat case |

## Questions, in short

1. **W5-9, Arcane Armament's Invested trait:** (a) invested automatically, uses a slot; (b) automatically, no slot; or (c) the player invests it as any item.
2. **W5-12, Arcane Impact:** (a) through a core seam (D28), as the Strike's own secondary damage; or (b) module-only, dealt after the Strike as typed force damage. I recommend (a).
3. **W5-17:** build the six Warmage specialist spells now, with the class (the ten normal Grimoire spells staying in Block 9)?
4. **W5-18:** a Warmage specialist spell learnt through the Specialist Spell feat counts as cast "through your Warmage class" for Battle Casting?
5. **The core seams D26 and D27** (and D28 if you choose W5-12 (a)): may I build them on a new branch as core 3.721.10, for your approval before any install, as with 3.721.9?
