# Echoes of Steel — Automation Report

Module 0.1.2, 30 November 2026. Block 1 only (Chapter 2). Classes are from the brief: **A** fully automated, **B** automated with an ordinary choice, **C** partly by hand, **D** narrative or not reasonably automatable.

"Automated" here means the declaration is in place, the core's own code accepts and applies it in the harness, and it was seen working in the Test world as Gamemaster (see the test report for what was and was not run).

| Class | Rows | |
|---|---|---|
| A | 44 | |
| B | 10 | |
| C | 13 | listed below |
| D | 2 | listed below |

## The C and D rows

| Feature | Class | What is by hand | Why | What would finish it | Status |
|---|---|---|---|---|---|
| Unshaken Resolve | C | Reading a Partial as a Success on fear and mental saves | The core's degree upgrade is keyed by skill action, not by a save's traits | Core seam D9 | Awaiting approval |
| Skuldiran | C | ACP lowered by 1 and the armour Speed penalty by one 5-foot step | Both are derived inside actor preparation | Core seam D8 | Awaiting approval |
| Minoth Horns | C | One extra die on a Charge | Not yet checked what the core's Charge exposes | Block 2, with the charge actions | Planned |
| Ashmarcher | C | Ignoring difficult terrain in the first round | Movement over terrain is not rule-checked per square | A first-round reminder card | Open |
| Blackiron | C | Frightened enemies Flat-Footed against you | A defender's state seen from one attacker | To be looked at with the class feats (target-state conditionals exist) | Planned, Block 7 |
| Vokh-tar | C | The three Battle Calls | The spell's effects are not built yet | Grimoire block | Planned |
| Battle Calls | C | As above | As above | Grimoire block | Planned |
| Gunwright | C | Firearms as martial weapons | No firearm exists yet | Block 10 | Planned |
| Warborn | C | Large weapons without penalty | Weapon size against wielder size is core arithmetic | Core seam D6 | Planned |
| Ambush Mastery | C | +5 to a positive critical modifier on Ambush or Sniping | Not yet checked what those actions expose | Block 2 | Planned |
| Frenzied Attack | C | The whole feat | Granted by Norsca; belongs to the Berserker | Block 3 | Planned |
| Guarding | C | The whole feat | Granted by Royal Guard; belongs to the class feats | Block 7 | Planned |
| Scavenger's Luck | C | The reroll and the extra find | The daily use is tracked; a reroll of "a check to find valuables" has no single action | A Use button that rerolls the last Search | Open |
| Naval Combatant | D | All of it | The system cannot tell a ship's deck from dry land | — | Narrative |
| Silent Step | D | All of it | Terrain penalties to Stealth are set by the GM | — | Narrative |

Every other Block 1 row is A or B; the matrix has each one.

## Block 2 (0.2.0): Chapter 4, skill actions

Twenty actions and one optional rule built: A 2, B 8, C 11. Four entries wait on core seam D15 and one reference entry is not built.

| Class | Entries |
|---|---|
| A | Fatigue Trance, Clarifying Insight |
| B | Social Leverage (GM tells the faux pas and alliance), Tactics (choose the allies), Quick Feet (drag the move), Momentum Charge (say the distance, then Strike), Guided Instruction and Immersive Adaptation (GM enters the DC and adds the language), Diagnose (GM sets the DC and passes on the findings), Realistic Language Learning (a setting) |
| C | Diving, Rolling Out, Weightlifting, Anchor Toss, Swinging, Coalition Builder, Strategic Concession, Lip Reading, Signalling, Rage Channeling (the free Strike, Stunned 1 and the fumble check are made by hand), Tactical Awareness |

The C rows are the ones where the book gives the DC and the outcome to the GM; the system rolls, spends the action and prints the book's row.

## Block 3 (0.4.0): Beastwalker and Berserker

Two classes, nine class abilities and one action: A 8, B 4, C 0, D 0.

| Class | Entries |
|---|---|
| A | Beastwalker, Berserker (class items), Natural Fighter, Natural Resolve, Pain Resistance, Furious Resolve, Focused Anger, Unhindered Motion |
| B | Shifting (rolled from the two abilities), Animal Shift (choose the shape once; choose any warping), Natural Aspect (choose the benefit), Careless Strike (answer the offer) |

By hand: each class's minimum ability score (+2 Wisdom, +2 Constitution) is printed on the class and not enforced, as for core classes. Refocus restores the Focus use, as for any Focus ability.

## Block 4 (0.5.0): Bravo and Warlord

| Class | Entries |
|---|---|
| A | Bravo, Warlord (class items), Bravo's Luck, Nimble, Bravo Weapon Training (with Keen), Warlord's Resolve, Commanding Skill, Distracted |
| B | Signature Act (answer the 0 AP offer; Bravado through the GM), Battle Performer, Daring Dash, En Garde, Showstopper, Acrobatic Blitz, Riposte Flourish, Bravura Surge, Commanding Presence: Rallying Cry |
| C | Dramatic Flare, Blade Diversion, Mocking Feint, Deadly Reversal, Perfect Parry, Commanding Presence: Tactical Manoeuvre, Strategic Mind |

The seven C entries roll their dice and spend their costs; what is left by hand is one step each, listed in the changelog and tied to seams D19 to D25 in `ECHOES_OF_STEEL_CORE_DEPENDENCIES.md`. Commanding Presence's Attack-or-Auditory restriction is printed on its prompt and not enforced (ruled).

## 0.6.0: Block 4 after TRG Prime 3.721.9

| Class | Entries |
|---|---|
| A | unchanged |
| B | as 0.5.0, and now Dramatic Flare, Blade Diversion, Mocking Feint, Deadly Reversal, Perfect Parry |
| C | Commanding Presence: Tactical Manoeuvre (the ally's move), Strategic Mind (Aid with Diplomacy, waiting on a ruling) |

## Block 5 (0.7.0): the Warmage and its specialist spells

Needs TRG Prime 3.721.10 (seams D26 to D28). Harness only.

| Class | Entries |
|---|---|
| A | Warmage (class item, three-school repertoire), Arcane Resolve, Battle Casting, Arcane Momentum, Arcane Footwork, Bastion Pulse, Rending Shockwave, Sundering Pulse, Off-Target |
| B | Arcane Armament (the weapon chosen), Arcane Impact (the PP chosen), Specialist Spells (the spell chosen), Battle Calls (each ally's call chosen) |
| C | Arcane Brace: cast as a reaction; the damage reduction is the GM's (D29) |

Partly by hand within A and B: Bastion Pulse's DB bonus ends for an ally who leaves the emanation (D30); a second purchase of a warp the core cannot read is made through the raw PP box (D31); a creature Off-Target from two sources is at −4 until one is removed.

## 0.7.1: Block 5 after TRG Prime 3.721.11

| Class | Entries |
|---|---|
| A | as 0.7.0, with Bastion Pulse's members keeping the bonus and the warps bought as the page allows |
| B | as 0.7.0, and Arcane Brace (cast through the core when the blow lands; the reduction applied by the core) |
| C | none |

Off-Target counts once, whichever of Dirty Trick or Sundering Pulse laid it.

## Block 6 (0.8.0): Chapter 5's racial feats

Harness only; not yet run in Foundry. Needs TRG Prime 3.721.12.

| Class | Entries |
|---|---|
| A | 48 feats (plain bonuses and advantages, the Scholar feats, innate spells, the auras, Armoured Grace, Imperial and Noble Grace, Minoth Resilience and Horns, Giant's Reach, Mighty Throw, Formation Fighter, Oathlocked Protocol, Pulse Conduction, Luminous Recovery and others); Searing Light; Shield Other |
| B | 34 feats (36 in 0.8.1, with Titan's Grip and Regal Defence): a Use button (13; 14 in 0.8.1), an offer on screen (Conviction rerolls, Radiant Intercession, Regal Defence's Strike, Clan Shield, Guardian's Arrow, Blood Debt, Warded Flesh, Shield Other's share, Angelic Retribution and others), or a toggle or tick box the player chooses |
| C | 12 feats (14 in 0.8.0; Titan's Grip and Regal Defence moved to B in 0.8.1 with core 3.721.13): Iron March, Smoke Walker, Siegebreaker, Gunforge Resonance (Block 10), Dune Strider and Frost Walker (terrain), Giant's Endurance (the Exhaustion check), Rapid Regrowth (rest), Engineer's Instinct (repair HP), Master's Measure, Inquisitive Mind, Makeshift Genius (what is found or made) |
| D | 3 feats: Voice of the Wild, Work of Generations, Master of the Unexpected |

Partly by hand within A and B: Searing Light's extra undead die per warp; Martial Architect's zones on the map; Magic Conduit's two options can both be ticked; "can see" for Harmonious Aura is read from Blinded and Invisible only.

## Block 7a (0.9.0): Chapter 5's class feats

Harness only; not yet run in Foundry. Needs TRG Prime 3.721.15 (0.9.1).

| Class | Entries |
|---|---|
| A | 23 feats (0.9.1, with Flying Blade): declared to the core (Tactical Fortune, Hold the Line, Hampering Strike, Anchor the Advance, Critical Rager, Arterial Wound, Furious Resilience, Raging Will, Raging Recovery, Primal Endurance, Distance Thrower, Finesse Thrower) or applied by the module (Determined Rager, Negotiator, Tactical Skill, Very Tough Mudder, Cloak & Blade, Arcane Bulwark, Cage of Iron, Momentum Dancer, Battle Rhythm, Inspired Bravery) |
| B | 39 feats: a Use button (15), an offer on screen or a reminder card (22, Tactical Withdrawal and Elemental Impact among them), or a tick box (Pack Mentality, Duellist's Swagger) |
| C | 3 feats: Animal Friends and Animal Tongue (notes), Momentum Charge |
| D | none |

Partly by hand within A and B: Guarding's damage; the mount's move in Ride By Attack; Momentum Dancer's 1d4; Sacred Smite's essence critical; Inspired Bravery's "studied"; Dread Stance's Deadly quality and frightening; Steel Advance's push; Vigilant Stance's DB and a reach weapon's farther squares; Echoing Howl's AP; the reminder cards' own actions (Clawed Grapple's Grapple, Blade Waltz's move and the rest).

## Block 7b (0.10.0): the feats of the core's archetypes, and Strongbow

On TRG Prime 3.721.16 (D51 to D61). 27 feats.

| Class | Feats |
|---|---|
| A | 13 feats: Resolute Ward, Aegis of Legend, Evasive Layering, Hardened by Experience, Steelshroud Vitality, Ride Like the Wind, Encircled Guard, Iron Crossguard, Crushing Leverage, Weight Behind the Blow, Forceful Shot, Hammering Charge, Strongbow |
| B | 13 feats: a Use button (Bulwark, Ironwall and Valor Stance, Fortress Advance, Knight's Challenge, Knight's Rally, Adaptive Great Weapon, Eye of the Storm) or an offer on screen (Shielded Interpose, Reactive Bash, Plate Rebound, Sweeping Reprisal, Defender's Bond) |
| C | 1 feat: Integrated Armourist (a note) |
| D | none |

## Block 8a (0.11.0): the archetypes

On TRG Prime 3.721.20 (S1 to S5). 23 archetypes and the 7 abilities they grant. Harness only.

| Class | Items |
|---|---|
| A | Arcane Juggernaut, Bashkar, Bruiser, Dervish, Hurling Master, Knight of the Sacred Order, Marshal, Wildheart (their class skill or their order's skill is a Use button) |
| A with a B part | Carnivaleur (Mobile Strike), Furious Rager (Reactive Rage), Iron Veil Disciple (Iron Veil, Silent Flow), Longarm Disciple (the offers; two tick boxes), Tactical Commander (Strategic Command), Warstorm (the Step) |
| B | Adagio, Bravura, Demagogue (Boastful Declaration, Inspiring Tale), Feral Reprisal, Mindless Rager (Invoke Mindless Rage, the random target), Primal Rager |
| With a C part | Constable (urban crowds), Ghostwood Stalker (the draw, the terrain's speed), Wildling (Predator's Step's +5) |
| D | none |

Left as tick boxes because the core cannot tell them apart: Longarm Disciple's +1 on attacks of opportunity and Flow Strike's penalty; Ghostwood Stalker's natural terrain; Predator's Step.


## Block 8b (0.12.0): the archetype feats

| Class | Feats |
|---|---|
| A | Fast Throw, Ambush Predator (once "undetected" is declared), Sudden Reposition's Step |
| B | Smash & Grab, Pitfighter's Precision, Drunken Footwork, Brawl King, Perfect Hunter, Returning Strike, Returning Stance, Twin Throw, Mobile Thrower, Instinctive Throw, Sudden Reposition (at initiative), Veil Counter, Pressure Point Mastery, Leverage the Blade, Warding Tip, Piercing Step |
| C | Silent Pursuit, Deceptive Throw (the core does not measure Feint's range) |
| D | none |

By hand within a B feat: a kill's "UM 100" injury (Perfect Hunter); Perfect Hunter against a player's character; a fumbled second Strike undoing the first (Twin Throw); "other reactions triggered with ranged attacks" (Mobile Thrower).

Left as tick boxes: Brawl King's +1 (an improvised weapon is Brawling only for a Bruiser); Longarm Disciple's +1, now offered on a reaction's melee attack only.

## Block 9 (0.13.0): the Grimoire's eight spells of no class

| Class | Spells |
|---|---|
| A | Armour Lock, Concussive Wave, Riven Ground, Steadfast Heart, Grasp of Steel (its own manoeuvres and the DCs against them) |
| B | Interposing Veil (offered before the attack is rolled), Bulwark Line (the attacker is asked whether the Strike crosses), Grasp of Steel (a tick box where the target itself rolls to resist) |
| C | Siegehammer (the card gives the attack total, the damage and the DR ignored; the GM applies it) |
| D | none |

By hand within a spell: whether a Strike crosses a Bulwark Line; which squares of Riven Ground are natural earth or stone; what Siegehammer may target; Armour Lock against a creature whose armour is not an item on its sheet.

## Block 10a (0.14.0): Chapter 6's gear

| Class | Entries |
|---|---|
| A | The 31 weapons, 15 armours and 5 shields as items; the people's-name proficiency step; Brutal; Frostforged; Stormlash; armour coverage; +1 Reflex, +1 Fortitude, +2 Swim; saves against a named trait (fear, poison, essence, fire, spells); the Starbound Aegis's initiative penalty; each material's level, weight, weapon trait, ACP, shield DR, Intimidate, shield DB and electricity resistance |
| B | Staggering (a save rolled after the critical); Adaptive (a basic action and a choice); the tick boxes: Stealth in dim light, desert or jungle; the Aegis's social checks; seven goods; Graveloom's exhaustion saves; Stormheart Steel's advantage |
| C | Radiant; the Pavise's DB against fire; each material's note |
| D | Five goods (Firestone Lantern, Firestones, Seeker Goggles, Soundless Snare, Sunshard Mirror) |

0.14.1, through TRG Prime 3.721.26, moved to class A: Insulated, Flame Resistant, Forgeplate's bludgeoning DR, Hornstone armour's, Giantbone shields' HP and Giantbone weapons' AR; and to class B the Targe's Versatile S bash (a choice on the card).

## Block 10b (0.15.0): Chapter 6's firearms

Through TRG Prime 3.721.28 (R-0082).

| Class | Entries |
|---|---|
| A | The 10 firearms and 12 stacks as items; Exotic's −4 and Clumsy (the core's); a magazine refilled for its Load; rounds and propellant spent with each shot; rounds never recovered; disadvantage when fired engaged; Ballistic; Piercing Core, Incendiary and Crystalline Rounds; Refined and Synergised Propellant; −2 with the wrong rounds; the misfire table and each of its 26 rows; Firearm Training and Gunwright (firearms martial); Full Metal Crafting (Gunsmithing); Gunforge Resonance's cheaper full reload; Deadeye's Discipline on Trick Shot's saves |
| B | Half a reload; the choice of rounds and propellant as a reload completes; Clear Jam; Cycle the Action; Scatter Shot (Spread); Trick Shot and Trick Shot Expansion; Deadeye's Discipline's tick box; Fan the Hammer |
| C | The Gunslinger's Agile and Finesse (for qualifying only) |
| D | Firearm Repaired (the GM marks it after the Repair check); One Last Shot's trigger and its 1 HP; Gunforge Resonance's daily fumble check; Quick Draw for firearms only; the formula each crafted firearm needs; scrap recovered; improvised ammunition; reloading outside an encounter |

Its fourteen readings were confirmed by Graham on 8 December 2026: `ECHOES_OF_STEEL_RELEASE_NOTES_0.15.0.md`. Run in Foundry as GM the same day: `ECHOES_OF_STEEL_LIVE_TEST_0.15.0.md`, with three corrections in 0.15.1.

## Block 11a (0.16.0): Chapter 8's runes and wondrous items

Through TRG Prime 3.721.30 (R-0085, R-0086). Harness only: not yet run in Foundry.

| Class | Entries |
|---|---|
| A | Blocking; Stoneguard; Striding; Shadowmeld's Stealth; Aethiric Vision; Mistveil; Celerity; Iron Ward; Rebounding Force; Binding; Echoing Strikes; Battle Tabard; Conviction Cloak; Diadem of Presence; Feathered Cap; Ironheart Torc; Rage Amulet; Titan Gauntlets; the Defender's Charm once its type is chosen |
| B | Absorption (asked, a reaction); Mirage (asked, a reaction); Ricochet (Shield Bash asks melee or thrown); Shadowmeld's and Guardian's Command buttons; Warding Light's button and tick box; Feral Fury (asked); Spellshot (asked, PP spent); Toxic (commanded on and off); the Defender's Charm's one question; Goblet of Health, Panache Pendant and Revealing Lamp (Use); Steed Ring (its innate spell); the Satchel's Medicine tick box |
| C | Iron Ward's "metal armour" and Striding's "leg only" (said, not checked) |
| D | Mirage's d100 and the image's end; Shadowmeld ending on a hostile action; Ricochet's return; Guardian's allies between its measurements; the Goblet's minute; the Lamp's oil and what it reveals on the map; the Satchel's daily uses, its cache and its Mystery Concoction; the Steed Ring's one warp |

Eight readings wait for Graham: `ECHOES_OF_STEEL_RELEASE_NOTES_0.16.0.md`.

## Block 11b (0.17.0): Chapter 8's specific items

Through TRG Prime 3.721.32 (R-0088).

| Class | Entries |
|---|---|
| A | Every item's printed figures (ACP, Max Dex, DR, DB, HP, weight, level, price); potency to attack or DB; Striding's Speed; Shadow III's Stealth; Stoneguard I's DR; Storm Scale's electricity resistance; the materials (Eaog's extra die, Mithril as silver, Keen, Cold Iron); Ghost Touch; Life Stealing; Binding; Echoing Strikes; Echo Edge's Spell Adder while held; the Luminous Aegis's constant Light |
| B | Each item's innate spells (cast from the sheet, at the item's activation and uses a day); the Grounded Greaves' Command (a Use button, 1 AP, 3/day); the Luminous Aegis's Spell Turning (asked, a reaction, then a minute's rest); Toxic I and Guardian (commanded on and off); Spellshot II (asked, PP spent); Feral Fury (asked) |
| C | The Greaves' "whilst you are stood on a solid surface" (said on the effect, not checked) |
| D | Whether a spell that targets the Aegis's wearer is "unwelcome" (the wearer is asked every time); the Cyclone Shield's elemental form beyond its air form (trimmed away); the sheet's two reports (the Shield's runes with no potency, the Vestments' third rune) |

Seven readings, confirmed by Graham on 9 December 2026: `ECHOES_OF_STEEL_RELEASE_NOTES_0.17.0.md`.

## Block 12a (0.18.0): Chapter 7's units, morale, orders and commanders

No core change. Run live on 9 December 2026 (`ECHOES_OF_STEEL_LIVE_TEST_0.18.0.md`).

| Class | Entries |
|---|---|
| A | Active soldiers from Unit HP; casualty tiers and their penalties; the Morale Bonus (Q3: −4 and −8 below 50% and 25%); Morale states and their penalties; MP; battlefield range; command capacity and short command; the orders' modifiers and their expiry; initiative in Morale order; the core's initial Flat-Footed taken off; Leadership, Shield Wall Doctrine, Morale Booster, Guerrilla Warfare; damage per soldier through the target's defences, multiplied; a destroyed unit defeated |
| B | Giving an order (refused with its reason); Command Aid (the skill picked); Rally; Attack (side, Flanking Manoeuvre and Brace ticked, frontage entered); Save; Morale (trigger picked); Regroup; Advanced Manoeuvres and Indomitable Leader (asked, a conviction point); End battle |
| C | Movement and terrain: MP shown, adjacency warned, the token moved by hand |
| D | Facing and zones of control; which triggers beyond losses and rear attacks call for Morale; dispersal and a rout's path |

Graham's rulings of 9 December 2026: `ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md`.

## Block 12b (0.19.0): fortifications, siege weapons, magic units, attached heroes

No core change. Run live on 9 December 2026 (`ECHOES_OF_STEEL_LIVE_TEST_0.19.0.md`).

| Class | Entries |
|---|---|
| A | Fortification types, DB and section HP; Hardness by the core's materials; a unit's DB within a fortification while it stands; a fortification's damage, sections and destruction; Hardness off one soldier × attackers, and once off siege damage; the Siege Tower's +4 DB; the siege table's figures; Siege Savant's +2 on siege rolls |
| B | Firing an engine (the crew leader's bonus picked; under-crewed, Exotic training, Volley, range); reloading in the Recovery Phase; the Golem's Fist; Siege Engineer's extra attack; Cast as a unit (category, area, spell attack, DC, save, healing, protection, fear); Champion's Strike; Inspire |
| C | The setup time (shown, halved by Siege Engineer, not tracked); the Golem's Fist's 30 PP and a magic unit's PP (stated, spent by hand); Concentration (said when it is called for) |
| D | Control and Summoning spells; Sabotage and Spell Support; the Siege Tower's step onto a wall (MP, on the map) |

Fourteen readings (R19 to R32) and a question on Command Aid: `ECHOES_OF_STEEL_RELEASE_NOTES_0.19.0.md`.
