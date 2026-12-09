# Echoes of Steel V1.3 — Rules Audit (preliminary)

> **Updated 30 November 2026.** Graham's answers and three supplied documents close EoS-C1, C3, C4, M2, M5 and M10; see the status table at the end and `ECHOES_OF_STEEL_RULINGS_2026-11-30.md`. The findings below are kept as first written.

28 November 2026. Book: `TRG_Prime_Echoes_of_Steel_V1_3.docx`. Compared against the TRG Prime core at 3.721.2 (packs dumped from `main`, 971e617), Inner Tempest 1.1.3, Eldritch Arts 0.18.3 and Pillars of Faith 0.12.6 (the versions in their repositories today).

**How far this goes.** Chapters 1 to 4 and every table in Chapter 6 were read line by line. Chapter 5's 287 feats were parsed and checked by script (names, traits, prerequisites, action lines, cross-references), not yet read one by one. Chapters 7 and 8 were inventoried only. Each block gets its own full audit before it is built, as Inner Tempest and Eldritch Arts did, so this list will grow.

Nothing below has been changed in the rules. Each item is built as printed unless you rule otherwise; the ones marked **Ruling needed** block their block.

Page numbers are the book's own (from its contents list and index).

## Critical

| ID | Feature | Where | Problem | Core comparison | Impact | Proposed correction | Build implication |
|---|---|---|---|---|---|---|---|
| EoS-C1 | Firearm Fumble/Misfire table | Ch6 Firearms, "Fumbles & Misfires" (beside the firearm table, p84) | The text sends a firearm fumble to "the Firearm Fumble/Misfire table (chapter 7)" and Repair cites "the Firearm Fumble/Mishap table". No table of either name is in the book: Chapter 7 is Mass Combat, and the only other mentions of misfires are in passing. | The core resolves weapon fumbles from its own fumble tables. | A firearm fumble cannot be resolved. | Supply the table, or rule that firearms use a core fumble table until it exists. | **Ruling needed** before the firearms block. |
| EoS-C2 | Warmage, Magical Tradition | Ch3 (p26) | "You may only select Warmage spells belonging to one of the following schools:" is followed by no list. | — | The restriction that defines the class is missing from its rule text. | Alteration, Invocation, Warding: the class description and the next sentence both name these three. | I will build those three and nothing else unless you say otherwise. |
| EoS-C3 | Battle Calls; Searing Light; Shield Other | Vokh-tar heritage (p8); Angelic Retribution racial feat | Three spells are granted or relied on, and none is defined in this book, the core's 692 spells, or the three modules above. Battle Calls is called a "specialist spell". | — | The Vokh-tar heritage's main benefit, and both halves of Angelic Retribution, have nothing to run. | Tell me which book holds them (Dreams & Shadows, or a newer Pillars of Faith than 0.12.6?), or supply their text. | **Ruling needed** for Block 1 (Vokh-tar) and the racial feats block. |
| EoS-C4 | Stormlash, Staggering | Ch6 Special Materials (Stormheart Steel, Hornstone) | Both materials give weapons a trait the book never defines. They are not in the core's trait code either. | — | The weapon half of two materials does nothing. | Supply the two definitions. | **Ruling needed** for the gear block. |

## Major

| ID | Feature | Where | Problem | Impact / proposed correction |
|---|---|---|---|---|
| EoS-M1 | Classes introduction, "Magical Tradition" | Ch3 (p16) | "These classes manipulate chi and do not follow the magic rules from the TRG Core Rulebook." This is Inner Tempest's sentence. It contradicts every class's own Magical Tradition entry and the Warmage, an arcane caster. | Delete or replace. I will ignore it and follow each class's own entry. |
| EoS-M2 | Beastwalker "Expert/Martial"; Warmage "Adept/Martial" | Ch3 | Two class types on one class. The core holds one class type per class, and feat traits (Martial, Expert), archetype tiers and weapon-trait rules read it. | Which is primary, or do both count for every purpose? **Ruling needed** for the class blocks. Likely a small core change (see Core Dependencies). |
| EoS-M3 | Beastwalker abilities | Ch3 (p17) | Animal Shift has no Action line. Natural Fighter and Natural Resolve give no level. Natural Aspect says "1 AP" while Shifting says the check sets the cost (1 or 2 AP). Shifting's Failure reads "As partial but you fail to transform", leaving the wait before a retry unstated. Natural Aspect requires "human form". | Proposed: all four abilities at 1st level; Shifting sets the AP cost for both; a Failure costs 2 AP and may be retried at once; "human form" means your own form. |
| EoS-M4 | Warmage table, 1st level | Ch3 (p27) | Caster Level 1 but BSB 0. From 2nd level on, BSB equals Caster Level. | Built as printed unless you say BSB 1. |
| EoS-M5 | Brawler archetype | Ch5 Archetype feats (p47 on) | Inner Tempest already has an archetype named Brawler. With both modules on, two feats share the name and four class feats carry the Brawler trait. | Same archetype reprinted, or a different one? **Ruling needed** for the archetypes block. |
| EoS-M6 | Tactical Retreat | Ch5 Class feats (p63) and General feats | Two different feats with one name: a Warlord class feat (Tactical Manoeuvre without reactions) and a general feat (Tumble with Culture). | Rename one. Until then the module needs a suffix on one of them. |
| EoS-M7 | Pack Instinct | Ch5 | The core already has a feat named Pack Instinct. | Confirm whether this replaces, reprints or is separate from the core feat. |
| EoS-M8 | Seven racial feats with no race | Ch5 Racial feats | Angelic Retribution, Beacon of Hope, Dawn's Touch, Divine Spark, Light Incarnate, Radiant Aegis and Seraphic Ascendance have no trait line. Their prerequisites name Seraphel or Lightwoven, which are Pillars of Faith races. | Tag them Seraphel (and Lightwoven where the prerequisite says so). They will only be offered when Pillars of Faith is installed. |
| EoS-M9 | Racial feats for other books' races | Ch5 Racial feats | The section also holds feats tagged Orc, Dwarf, Gnome, Elf and Human (core races), and names Eldritch Arts feats for the Kyraxi (Chronal Awareness, Chronal Echo). | No error, but the module must work without Pillars of Faith and Eldritch Arts. Built as optional links. |
| EoS-M10 | Invoke Mindless Rage | Ch4 Mental Focus (p34–35); Mindless Rager archetype | Permanently replaces Invoke Rage and forbids Revoke Rage. Your standing instruction was to leave Invoke Rage and Revoke Rage alone. | **Ruling needed:** may the Berserker block now touch them? |
| EoS-M11 | Feats with Attack or Flourish and no Action line | Ch5 | Siegebreaker, Elemental Impact, Fan the Hammer, Perfect Hunter, Pitfighter's Precision, Tactical Fortune, Targeted Strike. | Each needs a cost, or a statement that it rides on a Strike. To be read in their blocks. |
| EoS-M12 | Gunsmithing | Ch6 Firearms, Repair | "Requires the Gunsmithing general feat." No feat has that name. Gunsmithing is a Create specialty that another feat grants. | Reword to "the Gunsmithing specialty". |
| EoS-M13 | Scytharis | Ch6 weapon tables | In the exotic melee table with no entry in Weapon Descriptions (31 weapons, 30 descriptions). | Supply the description. Table stats are enough to build it. |
| EoS-M14 | Traits used, never defined here | Ch6 tables | Concealable, Insulated, Flame Resistant, Waterproof (armour and weapons) are not in the book's Traits section and not in the core's trait code. | Supply definitions, or confirm they are descriptive only. |
| EoS-M15 | Scatterlock Blunderbuss | Ch6 firearm and ammunition tables | Its group is Handgun, but the ammunition table gives Scatter Loads to "Blunderbuss" and Bullets to "Handgun". | Rule that it fires Scatter Loads only. |

## Minor

| ID | Where | Problem |
|---|---|---|
| EoS-m1 | Ch1 (p3) | The introduction lists "the daring Swashbuckler". The class is the Bravo. |
| EoS-m2 | Ch2 (p4) | "Racial feats can be found … in Chapter 6." They are in Chapter 5. |
| EoS-m3 | Ch2 Astoriath | Heritage is "Bodach" in the description and "Bodachi" in the mechanics. |
| EoS-m4 | Ch2 Mithgarim | "Tundraroth" in the description, "Tundaroth" in the mechanics, the armour table and the weapon table. |
| EoS-m5 | Ch2 Drazhkarin, Blackiron | "+1racial bonus". The heritage also shares its name with the Blackiron special material. |
| EoS-m6 | Ch2 Kyraxi, Living Construct | "…but may still be as both a living creature and construct": a word is missing (targeted? healed?). |
| EoS-m7 | Ch2 Kyraxi, Warborn | "Your racial bonus to both Constitution and Strength is increased by 1." Read as Str +2, Con +2. |
| EoS-m8 | Ch2 Undgar | "Crafting & Create skill checks": Create is a use of Crafting in the core. |
| EoS-m9 | Ch3 Bravo, Bonus Feats | "You must match the appropriate class traits": the other four classes say "meet the prerequisites or match". |
| EoS-m10 | Ch3 Bravo, Perfect Parry | Traits "Attack Movement" on a reaction that neither attacks nor moves (copied from Deadly Reversal). |
| EoS-m11 | Ch3 Bravo, Riposte Flourish, Blade Diversion, Dramatic Flare | No trait line, where every other act has one. |
| EoS-m12 | Ch4 Mental Focus | "…for both the Berserker and the Commander." The class is the Warlord. |
| EoS-m13 | Ch4 Rage Channeling; Ch5 | Trait typos: "MENTALRAGE", "CONCCENTRATE"; one feat's action is a lower-case "r". |
| EoS-m14 | Ch4 Momentum Charge, Anchor Toss | "Ranks 5" on the Action line, where the other actions use a Requirements line. |
| EoS-m15 | Ch6 tables | Targe weight "5 lbs" (others bare numbers); Serexis "Versatile P-"; Iron Fang group "Polearm/Spear"; "Frostforged*" with no footnote; exotic melee column headed "Fumble" not "FDC". |
| EoS-m16 | Ch6 | "Thurnock" is both a sling and the Thurnock Rifle. |
| EoS-m17 | Ch6 Forgeplate | Heavy armour with Speed 0 and the trait "Legs"; "Bludgeoning DR +2" sits in the traits column. |
| EoS-m18 | Ch6 firearm table | Load and Capacity are in bold for the Blunderbuss and the Longshot Musket only. |
| EoS-m19 | Ch6 Brace | Says the trait "originally appeared in Eldritch Arts". The module must define it for tables without Eldritch Arts, without doubling it when both are on. |

## Recommendations

| ID | Where | Note |
|---|---|---|
| EoS-R1 | Ch2 Mithgarim | A Large player race. Reach, weapon size, space and squeezing all follow from Size in the core. Worth a line in the book saying which apply. |
| EoS-R2 | Ch2 ability modifiers | Net modifiers before heritage: Astoriath +3, Drazhkarin +2, Kyraxi +1, Minoth +2, Mithgarim +2. Astoriath and Mithgarim heritages add a further +1. |
| EoS-R3 | Ch3 Warmage | Full BAB and BDB with spellcasting, medium armour and Arcane Impact (up to class bonus −1 d6 force per hit, for PP). Check against the Crusader and Eldritch Arts' Spellblade. |
| EoS-R4 | Ch3 Bravo, Perfect Parry | "Once per minute" sits beside the Focus rule that already limits acts to one per Refocus. Say which governs. |
| EoS-R5 | Ch4 Realistic Language Learning | An optional rule that removes languages from Linguistics ranks. Built as a world setting, off by default. |

## Not yet audited

- Chapter 5: the 287 feats one by one (99 racial, 24 archetype, 118 class, 46 general).
- Chapter 7: Mass Combat and the nine siege weapons.
- Chapter 8: 19 runes, 12 specific items, 13 wondrous items.
- Balance against the core's level bands, beyond the notes above.

## Status after 30 November 2026

| Item | Status |
|---|---|
| EoS-C1 Firearm misfire table | **Closed.** Table v2 supplied, with Clear Jam and Damage & Repair. |
| EoS-C2 Warmage schools | Open. Building Alteration, Invocation and Warding; the Grimoire's specialist-spell introduction names the same three. |
| EoS-C3 Battle Calls, Searing Light, Shield Other | **Closed.** All three are in the supplied Chapter 9, Grimoire (16 spells). |
| EoS-C4 Stormlash, Staggering | **Closed.** Definitions supplied. |
| EoS-M2 Two class types | **Closed.** Both count, as for the Bard. |
| EoS-M5 Brawler | **Closed.** Renamed Bruiser; corrected text supplied. |
| EoS-M10 Invoke Mindless Rage | **Closed.** The Mindless Rager archetype overrides the usual rage rules. |
| Everything else | Open, built as printed. |

## Found while building Block 1

| ID | Where | Point | Built as |
|---|---|---|---|
| EoS-N1 | Grimoire, specialist spells | No Tradition line on the six Warmage spells. | Arcane |
| EoS-N2 | Grimoire | Bastion Pulse and Rending Shockwave cost PP 7. | **Closed:** intended, specialist spells have odd costs |
| EoS-N3 | Misfire table, 26–30 | "Shot in the Foot" has a Bludgeoning line; every firearm in the table deals piercing. | As printed |
| EoS-N4 | Misfire table, 01 | "You overextend your reach" reads as a melee result. | As printed |
| EoS-N5 | Phantomline | "Cloak of Greying" is "Cloak Of Greying" in the core. | The core's spelling |
| EoS-N6 | Mithgarim | "Hit Points: +1": once, or per level as racial Power Points are? No core race prints one. | **Closed:** per level (0.1.1) |
| EoS-N7 | Languages | Kyraxic, Akiriesh and Arisian are not core languages. | **Closed:** uncommon, rare, uncommon confirmed |
| EoS-N8 | Norsca, Royal Guard | Their bonus feats are class feats: Frenzied Attack (Berserker, Focus, BAB +5) and Guarding (Martial). | **Closed:** granted regardless of prerequisites, confirmed |
| EoS-N9 | Skuldiran | "Lower the ACP and speed penalties … by 1": the Speed penalty is in feet. One step (5 feet), as the core's Lightweight quality does? | **Closed:** one 5-foot step, confirmed. By hand until D8 |
| EoS-N10 | Innate heritage spells (Ironvow, Phantomline, Voltcore, Vokh-tar, Taurin) | No casting ability is named. | The character's own magical ability, as the core does when none is set |
| EoS-N11 | Minoth Horns | "A natural medium slam attack". | The core Slam's statistics: 1d8 bludgeoning, Agile, Finesse. The attack is named Horns (Minoth), because the core will not grant two items of one name from one source |
| EoS-N12 | Undgar | Language "either Aelvish, Dengaris or Sharuk". The core's language slots choose by rarity group, not by name. | One common-or-uncommon slot; the three names are in the description |
| EoS-N13 | Sileth | "+1 natural DR bonus". | Base DR 1 (natural), as Reinforced Frame |

## Found while building Block 2 (30 November 2026)

| ID | Where | Finding | Proposed | Status |
|---|---|---|---|---|
| EoS-B2-27 | Dirty Trick (p. 29) and the armour feat that names it | **"Off-Target" looked undefined. It is not:** it is in a text box on page 54, which Graham pointed to on 30 November 2026. "While you are Off-Target, you suffer a –2 penalty to all attack rolls. This condition usually lasts until the end of your next turn, unless otherwise specified." | Built as an effect carrying −2 on attack rolls (0.3.0). | **Closed: my error.** The first conversion of the docx dropped every text box |
| EoS-X1 | Whole book | **Sixteen text boxes were missing from the text the audit and inventory were made from** (`supplied/book-text-boxes-v1.3.md`): Distracted, Off-Target, Shifting & Druids, New Feats, and nine ability or feat entries (Mobile Strike, Boastful Declaration, Inspiring Tale, Feral Reprisal, Reactive Rage, Trick Shot, Iron Veil, Silent Flow, Legendary Defender). | Each goes into the matrix under its chapter and is audited with its block. Blocks 1 and 2 are affected only by Off-Target. | Open (inventory) |


## Found while building Block 4 (3 December 2026)

| ID | Where | Finding | Status |
|---|---|---|---|
| EoS-B4-28 | Commanding Skill (Warlord) | **The Block 4 audit was wrong:** it said the +2 class bonus would not stack with a class skill's bonus. Core Rulebook, Appendix 1: class bonuses stack if gained from different sources, and the core system already adds them. Graham, 3 December 2026 | Built as a class bonus; no rule gap |
| EoS-B4-9 | Signature Act | The book gives the acts no shared-use sentence beyond "must Refocus"; ruled as one Focus use for all of them | Ruled and built |
| EoS-B4-29 | Commanding Presence: Rallying Cry | "their next attack roll or saving throw" has no end if neither is rolled. Lapses with the encounter | Ruled 4 December 2026 and built |
