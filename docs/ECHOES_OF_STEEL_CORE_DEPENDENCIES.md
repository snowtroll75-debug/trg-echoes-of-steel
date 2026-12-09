# Echoes of Steel — Core Dependencies

30 November 2026, module 0.1.0, core 3.721.2.

**No core change has been made.** Block 1 uses only what 3.721.2 already offers: the grant fields, `grantInnate`, `spellChoice`, `specialistChoice`, `convictionPool`, conditionals, `statBonuses`, and the registers for racial Power Points, languages and skill substitutions.

## Proposed, for your approval

| # | Seam | For | Why the module cannot do it alone | Until then |
|---|---|---|---|---|
| D8 | A character-wide reduction to armour and shield ACP and Speed penalty, read where `armourExemplarAdjust` is read (`actor.mjs`, encumbrance) | Skuldiran heritage | ACP and the armour Speed penalty are derived inside actor preparation from the worn pieces. Nothing a module declares reaches them. | By hand |
| D9 | `registerDegreeUpgrades` extended from skill actions to saving throws, keyed by the save's traits (Fear, Mental) | Astoriath, Unshaken Resolve | The core's degree upgrade ("treat a Partial as a Success", Shadowborn Agility's shape) is keyed by a skill action only. A save has no action key. | By hand |
| D10 | `statBonuses` rows that apply "while wearing Medium or Heavy armour" | Drazhkarin, Combat Hardened | **Not needed.** The module switches the row's effect on and off itself. Listed because a `when: { armour: [...] }` condition would be cleaner if you want it. | Works without |

## Expected from later blocks (unconfirmed until each block's code is read)

| # | For | Why |
|---|---|---|
| D1 | Beastwalker, Warmage | Two class types on one class. You ruled both count, as for the Bard; I will follow whatever the Bard does in the core. Likely no change. |
| D2 | Warmage | A repertoire limited to three schools; armour not prohibited; a weapon as casting focus |
| D3 | Bravo | Refocus by events and by Perform, for one ability only |
| D4 | Warlord | Conviction regained on entering combat; two new conviction spends |
| D5 | Firearms | Load against Capacity, propellant, Ballistic, the misfire table in place of the missile fumble table |
| D6 | Mithgarim, Warborn | Large weapons without penalty for one character |
| D7 | Mass Combat | A subsystem with nothing in the core to extend |
| D11 | Mindless Rager | Invoke Rage replaced and Revoke Rage refused for one archetype (your ruling of 30 November) |

## Found while building Block 2 (30 November 2026)

| # | Seam | For | Without it |
|---|---|---|---|
| D12 | A switch for "languages from Linguistics ranks" | Realistic Language Learning | The two methods work; the GM does not hand out the rank-given languages |
| D14 | The chosen ladder rung passed to `trgPrimeActionResolved` | Tactics (how many allies were declared) | The module reads the rung from the roll's chat card. It works, but it depends on the card's wording |
| D15 | A register for basic actions (no skill; no check, or an Attack check against a save DC) | Change Grip, Defensive Stance, Offensive Stance, Dirty Trick | **Not built.** `registerSkillActions` needs a skill, and these four belong to none |

**Done in the core:** the change of grip itself (3.721.4, R-0057), with `registerGripChangeRule` for Change Grip to take it over once D15 exists.

**Done in the core as 3.721.5 (R-0058), on Graham's "Yes on the decision" of 30 November 2026:** D14 (the chosen ladder option on `trgPrimeActionResolved`) and D15 (`registerBasicActions`), with a listener's right to set an attempt's cost. Branch `fix/module-basic-actions`; not installed, not pushed. D12 is still open.

## Found while building Block 3 (30 November 2026)

Nothing in the core was changed for Block 3. These are for your decision.

| # | Finding | Effect | Proposal |
|---|---|---|---|
| D16 | Shape Of The Animal cast as an innate spell gives **0 temporary HP**. Its temporary HP is `@pp`, and an innate cast is 0 PP | A Beastwalker's form has no temporary HP. The same would be true of any innate cast of the spell | Your ruling: should an innate cast count the spell's own PP (4) for this? If yes, a small core change |
| D17 | The core's "Choose a Form" dialog says "Both cost the same 2 AP" | Under Animal Shift the form costs the 1 or 2 AP the Shifting check gave (and is charged correctly); the sentence is the core's fixed text | Cosmetic. A core wording change, or leave |
| D18 | `trgPrimeTurnEnded` is called on the one client that advanced the turn | A module that must act on another client has to pass the turn on itself | **Worked around** in the module with its socket. No core change needed |

**Decided and built as core 3.721.8 (R-0061), 1 December 2026:** D16 — Graham ruled that any innate spell is cast, warping included, at a PP equal to the character's level, so the form's temporary HP equal the level and its warping is the level less the spell's 4 PP. D17 — the form prompt now reads "Both forms cost the same". Echoes of Steel 0.4.1 asks for 3.721.8.

## Found while building Block 4 (3 December 2026)

None of these is built. Each is a core change for Graham's approval; the module works without them, with the step named left by hand.

| ID | What the core lacks | Who needs it | By hand until then |
|---|---|---|---|
| D19 | An action's degree moved a step for one use (the core's `degreeShift` is a named table for Fateful Temptation only; `registerDegreeUpgrades` is permanent) | Mocking Feint: "considered to be one step higher" | The card states the higher result; the GM applies that row |
| D20 | A Strike whose normal hit is a Minor critical, and a Deadly's +10 on the injury roll (`criticalBoost.severityUp` only raises a critical already scored) | Deadly Reversal | The GM treats a hit as a Minor critical and adds the +10 |
| D21 | A reaction between "hit" and "damage applied" that can negate the attack, and one before the roll that sets an opposed total to beat (`registerDefenceOffer` is before the roll and adds to DB) | Perfect Parry, Blade Diversion | Perfect Parry gives back the Hit Points and the GM removes any injury; Blade Diversion's total is compared by the GM |
| D22 | A die added to a check already rolled, with the card's degree rebuilt (conviction's +1d6 does this, for conviction only) | Dramatic Flare | The new total is shown; the result is re-read |
| D23 | "Flat-footed to one attacker" as a declaration (the core derives it only from the attacker's own conditions) | Showstopper | Given as a circumstance bonus equal to the Dexterity and dodge the target would lose, using the core's own sum. Anything that asks "is the target flat-footed" (precision dice) does not see it |
| D24 | A skill substitution on a basic attack action | Strategic Mind: Aid with Encourage (Diplomacy) | The player chooses Diplomacy |
| D25 | An attack of opportunity offered when a creature moves adjacent | En Garde | Made by hand with the reaction |

**Used as they are, no change needed:** the weapon-trait declaration (`flags.trg-prime.weaponTrait`, written for spells) grants Weapon Training's Keen; `applyRefocusOutcome` and `refocusBarred` drive Battle Performer; `rollWeaponAttack` with `isReaction` makes the two reaction Strikes; `trgPrimeStrikeResolved` carries what the offers need.

## What became of D19 to D25 (4 December 2026)

Graham: "Yes to all". Built as TRG Prime 3.721.9 (branch `fix/echoes-block4-seams`, R-0062), used by Echoes of Steel 0.6.0.

| ID | Outcome |
|---|---|
| D19 | Built: `resolveAction`'s `degreeShift: "stepUp"`. Mocking Feint uses it |
| D20 | Built: `rollWeaponAttack`'s `criticalRaise`. Deadly Reversal uses it |
| D21 | **No core change was needed.** I was wrong that the core lacked it: a check reaction's `miss` answer (3.685.0) makes a hit a miss before damage and critical, and its `before` and `after` halves carry Blade Diversion's opposed roll. Both acts use it |
| D22 | Built: a check reaction's `after` answer may carry `modifiers`. Dramatic Flare uses it |
| D23 | Built: `flags.trg-prime.flatFootedTargets` on the attacker. Showstopper uses it |
| D24 | **No core change was needed.** Ruled 4 December 2026: the Aid is made against the DC the aided ally faces, set by the GM. Built in the module (0.6.1) as its own action against no fixed DC, read on the core's Bonus Check Table |
| D25 | Built: `flags.trg-prime.opportunityOnApproach`. En Garde uses it. Offered only on a move that provokes |

## Found in the Block 5 audit (4 December 2026): proposed, not built

Read against core 3.721.9 before proposing (see `ECHOES_OF_STEEL_BLOCK5_AUDIT.md`). Each waits on Graham's answer.

| # | Seam | For | Without it |
|---|---|---|---|
| D26 | A class repertoire limited to spells carrying any of named traits (the pick, the swap and the filter's wording) | Warmage: "only … Alteration, Invocation, Warding" | The repertoire offers every arcane spell; the three-school limit is the player's to keep |
| D27 | Casting rules for one class's spells: armour categories not prohibited; a Defensive Casting increase other than +5, optionally only with the focus in hand | Battle Casting | Light and medium armour raise a Warmage's casting DC as for any arcane caster; Defensive Casting is +5 |
| D28 | Secondary damage offered after a Strike's damage has landed, joining the Strike's own secondary packets | Arcane Impact, if Graham chooses W5-12 (a) | The module deals Arcane Impact's force damage itself after the Strike, as typed damage through the core's pipeline |

**Used as they are:** `specialistChoice`, `registerSpecialistAccess`, `convictionPool`, the casting-focus switches (`magic.focusCasting`, `magic.focusReady`), one-shot conditionals on "cast"/"spellcraft" and on weapon attacks (`attackForms`), `trgPrimeStrikeResolved` (`damageTaken`), `trgPrimeSpellCast`, `trgPrimeDailyPreparation`, `traitGate` (Flourish), `applyTypedDamage`.

**Closed by reading the core:** EoS-M4 (Warmage BSB 0 at 1st): the core's Ranger, Crusader and Bard print the same.

## What became of D26 to D28 (4 December 2026)

Graham: "Yes please". Built as TRG Prime 3.721.10 (branch `fix/echoes-block5-seams`, R-0063), used by Echoes of Steel 0.7.0. **Not installed: waiting on Graham's approval.**

| ID | Outcome |
|---|---|
| D26 | Built: `flags.trg-prime.repertoire.traitsAny` on the class item (or the actor), read by `repertoireTraitRule`; the pick and the swap filter by it and their titles name the schools. The Warmage declares Alteration, Invocation, Warding |
| D27 | Built: `flags.trg-prime.classCasting` (`magic/class-casting.mjs`). For a spell cast through the named class: the armour tiers not prohibited, and a Defensive Casting increase (the cheaper of this and any other applies), optionally only with the focus in hand. A class spell is a repertoire pick granted by the class, or a specialist spell of the class, never innate. Battle Casting declares it |
| D28 | Built: `registerStrikeSecondaryOffer(key, offer)`. Asked once a Strike's HP damage has landed; what it answers joins the Strike's secondary packets. Arcane Impact uses it |

## Found while building Block 5: proposed, not built

Each waits on Graham's answer.

| # | Seam | For | Without it |
|---|---|---|---|
| D29 | A reduction a reaction can make to an attack's HP damage after mitigation and before temporary HP | Arcane Brace: "Reduce the HP damage from the triggering attack by 4, after all normal damage mitigation but before applying temporary HP" | The GM takes the reduction off by hand |
| D30 | A spell row (or the spell) declaring that an emanation's members keep its benefit after leaving, as `freezeMembership` does for a warp | Bastion Pulse: "may subsequently leave it without losing the benefits" | An ally who leaves the emanation loses the DB bonus (the temporary HP stays) |
| D31 | A warp may say how many times it can be bought (`maxTimes`), which the chooser honours before its own reckoning | Arcane Brace's and Arcane Footwork's repeatable warps; Battle Calls' "+1 … (max +3)" (two purchases); and Bastion Pulse's "+1 (max +3)" (two, not three) | A warp with no rule the core reads is a checkbox (bought once); the raw PP box buys more. A bonus warp whose maximum counts the spell's own bonus is sold once too often |

**Found in the core, not a seam:** the chooser's count for a bonus warp is `bonusMax ÷ bonusValue`, but `warpedBonusValue` caps the total, which already includes the spell's own bonus. So the last purchase is paid for and adds nothing. 22 core spells are affected (Bless, Aid, Divine Favour, Resistance, Radiant Aegis and others). Reported to Graham; nothing changed. D31 would let a spell say its count; the general fix is the core's to rule on.

## What became of D29 to D31 (4 December 2026)

Graham: "Yes please" to each. Built as TRG Prime 3.721.11 (branch `fix/echoes-block5-seams-2`, R-0064), used by Echoes of Steel 0.7.1. The core's bonus-warp count was left as it is ("Leave it").

| ID | Outcome |
|---|---|
| D29 | Built: `flags.trg-prime.damageReduction = { amount, label }` on an applied effect, spent by the next blow at `applyDamageDirect`, after its defences and before Delayed Respite, temporary HP and Sacrificing Shield. Declarable by a spell's `declare` row; a bonus warp grows it. Arcane Brace is cast through the core when a weapon attack hits (a check reaction's question to the defender), and its row lays the reduction the blow then meets |
| D30 | Built: a live emanation row carrying `freezeMembership: true` fixes the members at the cast, as the warp does. Bastion Pulse's DB row carries it |
| D31 | Built: `maxTimes` on a warp option (a number, or "unlimited"), read before the chooser's own count. Arcane Brace and Arcane Footwork: unlimited; Battle Calls' +4 PP: 2; Bastion Pulse's DB warp: 2 |

## Block 6: proposed in the audit (4 December 2026)

| # | What | For | Without it |
|---|---|---|---|
| D32 | A declared armour check penalty reduction | Armoured Grace | By hand |
| D33 | Ally-aura conditions: while the source is conscious; to those who can see it | Beacon of Hope, Harmonious Aura | Always on |
| D34 | A Strike that knows it is a Charge, and extra base dice from a module's weapon rule | Minoth Charge, Minoth Horns | By hand |
| D35 | Traits and a thrown range multiple from a module's weapon rule | Giant's Reach, Mighty Throw | By hand |
| D36 | Wielding a weapon one size larger | Titan's Grip | By hand |
| D37 | A trade-off's price lowered, or an option added, by a declaration | Imperial Grace, Noble Grace | By hand |
| D38 | Reactions while flat-footed once you have acted | Regal Defence | By hand |
| D39 | An edge on a critical's injury roll from a module | Godly Bloodline | Not possible |

## What became of D32 to D39 (4 December 2026)

Graham: "Yes" to the recommended five, and R6-Q10 (a) for D39. Built as TRG Prime 3.721.12 (R-0065).

| # | Outcome |
|---|---|
| D32 | Built: `flags.trg-prime.acpReduction = { amount, categories, perPiece, label }`, read off the total after Iron Walker and Armour Exemplar. Armoured Grace declares 1, medium and heavy, once |
| D33 | Built: an ally aura's `whileConscious` and `mustSee`. Beacon of Hope and Harmonious Aura declare them |
| D34 | Built: `rollWeaponAttack`'s `charge`, set by Charge and told to the weapon rules and `trgPrimeStrikeResolved`; a weapon rule's `baseDice`. Minoth Horns and Minoth Charge use it |
| D35 | Built: a weapon rule's `traits` and `rangeMultiplier`. Giant's Reach and Mighty Throw use them |
| D36 | Built in 3.721.13 (R-0066), Graham: "Core changes": `flags.trg-prime.oversizedGrip` and a weapon's `oversizedOneHand`. Titan's Grip declares it, relative to the wielder's size |
| D37 | Built: a waiver's `dc`, and `flags.trg-prime.tradeoffOptions`. Imperial Grace and Noble Grace declare them |
| D38 | Built in 3.721.13 (R-0066): `flags.trg-prime.flatFootedReactions`, after the combatant's first turn (`actedInCombat`). Regal Defence declares it |
| D39 | Built: a critical reaction's `advantage`. Godly Bloodline's edge is laid by Ancient Bloodline's Use and spent on the next critical you score |

## Block 7: proposed in the audit, and what became of them (4 December 2026)

Graham: "All of them please" (Q12, the seams with the openings). Built as TRG Prime 3.721.14 (R-0067). D46 was withdrawn in the audit.

| # | For | Outcome |
|---|---|---|
| D40 | Tactical Fortune | Built: `flags.trg-prime.convictionPerRound = { extra, label }`; the spend record counts a round's points |
| D41 | Hold the Line, Hampering Strike, Anchor the Advance | Built: `flags.trg-prime.opportunityOnMovement = { label, damageMode }`; offered on every permitted move begun in reach; `rollWeaponAttack`'s `opportunityRule` withholds the damage and the injury; the halved movement is the module's, on the hook. On a move that also provokes, both offers stand and the Warlord chooses (Graham, 4 December 2026) |
| D42 | Critical Rager | Built: `flags.trg-prime.injuryRollBonus` rows (`requires: ["raging"]`, `minBab`) |
| D43 | Arterial Wound | Built: a critical reaction's `bleedBonus` |
| D44 | Furious Resilience | Built: a critical reaction's `reroll` (the second injury roll stands) |
| D45 | Raging Will, Raging Recovery | Built: `flags.trg-prime.rageRules = { revokeApReduction, fatigueSeconds, label }`; helpers `isRaging`, `endRage`. Raging Recovery's Berserker minute is the module's (it rewrites its own declaration) |
| D47 | Primal Endurance | Built: `environmentalResistance` and `exhaustionDC` |
| D48 | Distance Thrower | Built: a weapon rule's `thrownRangePenalty` |
| D49 | Finesse Thrower | Built: a weapon rule's `thrownDamageAbility: "dexterity"` |

## Found while building Block 7a

| # | What | For | Outcome |
|---|---|---|---|
| D50 | A declaration that the bearer's melee-only rules also apply to a thrown weapon's Strike, while the bearer has at least 1 Conviction | Flying Blade (Graham, Q10) | Built in 3.721.15 (R-0068), Graham: "Please do it": `flags.trg-prime.thrownAsMelee = { label, requiresConviction }`; melee-scoped conditionals reach the thrown Strike; `trgPrimeStrikeResolved`'s `meleeBenefits`. Flying Blade declares it (0.9.1) |

## Block 7b: proposed in the audit, and what became of them (4 December 2026)

Graham: "Go ahead" (S1 to S8, as D51 to D58), "Core change" (Shielded Interpose's Shield Block, D59), "Yes to both" (D60 Strongbow, D61 Legendary Defender). All built in TRG Prime 3.721.16 (R-0069). Run live on 5 December 2026: D51's pool was clamped to each creature's AP maximum, repaired in 3.721.17 (R-0070, `flags.trg-prime.mountedApAllowance`); the other ten held as built. Echoes of Steel 0.10.1 needs 3.721.17.

| # | For | Built |
|---|---|---|
| D51 | Ride Like the Wind | `flags.trg-prime.mountedActionPoints = { pool, perCreature, label }`: the pair's pool at the turn start, each half's share refused past its cap |
| D52 | Hardened by Experience | `flags.trg-prime.armourAmendment = { reduction, label }` |
| D53 | Bulwark Stance | `flags.trg-prime.shieldBonus = { db, dr, label }`, where Shield Focus is read |
| D54 | Ironwall Stance, Valor Stance | `flags.trg-prime.forbiddenActions = { actions, label }`, at the action gate and the dragged move |
| D55 | Iron Crossguard | `flags.trg-prime.criticalResistanceAgainst = { value, attackModes, label }`, where the Strike reads CR |
| D56 | Evasive Layering | `defenceDC` rows' `when.attackModes` and `when.anyAttacker` |
| D57 | Ironwall Stance | `oneAttack: { against: "melee" }` |
| D58 | Knight's Challenge | `opportunityOnMovement`'s `targetUuids` and `awayOnly` |
| D59 | Shielded Interpose | `flags.trg-prime.shieldBlockFor = { allyUuid, allyName, label }` on the blocker |
| D60 | Strongbow | `flags.trg-prime.rangedAbility = { label, attack, groups, notTraits }` |
| D61 | Legendary Defender | a check reaction's `{ miss: true, redirect: tokenUuid }`; the `critical` in its context |

## Block 8: proposed in the audit, and what became of them (5 December 2026)

Graham: "approve all" (S1 to S6). Built in TRG Prime 3.721.20 (R-0073), on `fix/echoes-block8-seams`. Not installed, not run live.

| # | For | Built |
|---|---|---|
| S1 | Constable | `flags.trg-prime.surpriseRoundAP = { value, label }`: a surprised creature is not skipped in the surprise round and has that many AP |
| S2 | Hurling Master | `flags.trg-prime.intoMeleeCoverWaived = { kinds: ["thrown"], label }`; and a weapon enhancement is told `thrown` on a thrown Strike's attack and damage rolls |
| S3 | Bruiser | `flags.trg-prime.improvisedAsGroup = { group, label }`: the Improvised Attack's stand-in weapon takes the group and loses the standard −4 |
| S4 | Longarm Disciple | `flags.trg-prime.opportunityOnEnteringReach = { label, weaponTrait }`; `flags.trg-prime.opportunityAnswers = { actions, strideOnly, weaponTrait, label }` |
| S5 | Furious Rager; Reactive Rage, Invoke Mindless Rage | `rageRules.fatigueMultiplier`; helpers `rageRefusal(actor)` and `beginRage(actor, { degree, confused })` |
| S6 | Dervish | Not needed: a feat's `flags.trg-prime.classMagic = { tradition }` has changed its class's tradition since 3.680.0 |

## Found while building Block 8a

- **The thrown fact** (in S2 above) was not in the audit's wording: without it Hurling Master's +1 could not be told from a bow's or a held dagger's.
- **Begin a rage** (in S5 above) was assumed by the audit to be open to a module; it was not.
- **Brutal** (Chapter 6) is not a core trait. Bruiser carries its +2 damage itself until the gear block builds the trait; that block must not add it twice.
- **A reaction is not a conditional axis.** Longarm Disciple's "+1 class bonus to attacks of opportunity" is a tick box. An opening for it would be a `when.reaction` axis on attack conditionals: proposed, not built.
- **A granted-feat line splits on commas**, so "Armour Proficiency, Heavy" cannot be granted by name; the module adds it when Arcane Juggernaut is taken.


## Block 8b: proposed in the audit, and what became of them (6 December 2026)

Graham: "Approve all" (T1 to T7). Built in TRG Prime 3.721.22 (R-0075), on `fix/echoes-block8b-seams`. Not installed, not run live.

| # | For | Built |
|---|---|---|
| T1 | Returning Strike, Returning Stance | `flags.trg-prime.thrownReturns = { firstIncrementOnly, label }`: the thrown weapon is not spent, and the card names the rule |
| T2 | Mobile Thrower | `flags.trg-prime.strikesProvokeNothing = { kinds: ["thrown"], label }` |
| T3 | Mobile Thrower | Not needed: the core lets any held weapon that is not a missile weapon make an attack of opportunity |
| T4 | Twin Throw, Fast Throw | Not needed: the module's own action rolls the two Strikes with the core's Strike options (frozen penalty, one critical, DR once) and moves the attack counter itself |
| T5 | Deceptive Throw | Not needed: the core does not measure Feint's range |
| T6 | Pressure Point Mastery, Ambush Predator, Pitfighter's Precision | `registerCriticalReaction(key, { known })`: asked once the critical is known and before damage; answers `{ raise, voidDamage, line, label }`; `damageVoided` on the Strike's hook |
| T7 | Longarm Disciple | A conditional's `when.reaction` (boolean); the attack's context carries `reaction` |

## Found while building Block 8b

- **A tick box on a Strike cannot be read by a module.** The core's boxes are bonuses and penalties (a zero-value row is dropped), and nothing tells a module which were ticked. "Undetected" is therefore declared with Ghostwood Stalker's button. An opening for it would be a declared marker box whose labels are told to the critical's `known` offer and to `trgPrimeStrikeResolved`: proposed, not built.
- **`trgPrimeStrikeResolved` does not carry the weapon's group as the Strike read it.** An improvised weapon is Brawling only through Bruiser's declaration, so the module keeps the group the critical's `known` offer was told, and otherwise treats a Bruiser's Strike with something that is not a weapon item as Brawling.
- **Nothing kills a creature outright.** Perfect Hunter's Blunder takes it to 0 HP and sets Foundry's defeated mark.

## Block 9: proposed in the audit, and what became of them (6 December 2026)

Graham: "Approve all" (G1 to G5). Built in TRG Prime 3.721.24 (R-0077), on `fix/echoes-block9-seams`. Not installed, not run live.

| # | For | Built |
|---|---|---|
| G1 | Bulwark Line | Not needed: Graham chose a question to the attacker (Q1, "b"), which is a check reaction's `before` |
| G2 | Riven Ground | A warp's `mods.terrainMultiplier` (3 for formidable terrain), read by the terrain row and carried by the warp's aggregation. It never eases the row's own multiplier |
| G3 | Interposing Veil | Built as Q2 rules, not as first proposed: `registerDefenceOffer(name, { forAlly: true, protects: true, rangedOnly: true, reachFeet })`. An ally answers before the roll and does not become the target; the attack tells the offer whether it is ranged and how far each ally stands; each offer is held to its own reach |
| G4 | Steadfast Heart | A relief row's `oncePerMinute: "<key>"`: asked before the reduction, marked only when one happened, for the creature whoever casts |
| G5 | Armour Lock | Not needed: `registerCastRefusal` runs on the caster's client, where the targets are the user's own |

## Found while building Block 9

- **The warp aggregation dropped the new key.** The first build of G2 read `terrainMultiplier` in the terrain row and lost it in `aggregateWarpSelection`. verify-block9 (2.16) found it before any release; the core now carries it, with a check (G2c) and two mutations.
- **A spell's range can be set by a warp but not grown.** Interposing Veil's "+2 PP: increase the range by 15 feet (max 60 feet)" is therefore three lines (30, 45, 60 feet). Shield Other's range warp (Block 6) has the same limit. An opening for it would be a `rangeGrowth` and `rangeMax` pair beside `areaGrowth` and `areaMax`.
- **Neither cast hook carries the warps taken.** `castSpell` answers with them, so Interposing Veil (cast by its offer) and Siegehammer (cast through a prelude) read them from the cast's own answer.
- **"Until the end of the target's next turn" is not a length the core reads.** Armour Lock's rows carry the core's own "until the end of its next turn" instead.

## From the live test of 0.13.0 (6 December 2026)

No defect in the core. G2, G3 and G4 passed live. Three things for Graham:

- **A Partial on a basic save (Graham, 6 December 2026: "leave them as they are").** A row "on a failure" does not land on a Partial when the save is basic (the core's rule for basic saves: a row means exactly the degree it names). So Concussive Wave and Rending Shockwave do not push on a Partial, and the core's Shout does not deafen on one. If "a failed save" should include a Partial for these, it is a core ruling, or each spell names `partial` on its row.
- **A cast refusal runs before the cast's own target picker.** Armour Lock cannot check a target chosen there. An opening would be the refusal asked again once the targets are settled. **Built: TRG Prime 3.721.25 (R-0078), `registerCastTargetRefusal`; Graham, 6 December 2026: "Yes please".**
- **"Absolute Chaos: roll twice" has no limit on how deep it goes.** With real dice it ends. With every die fixed at one value (the test's own fault) it did not.

## From the live test of 0.12.0 (6 December 2026): repaired in TRG Prime 3.721.23

| Need | Graham | In the core |
|---|---|---|
| A Flourish reaction on another creature's turn after a Flourish on your own (Drunken Footwork, Warding Tip, Leverage the Blade, Pitfighter's Precision) | "if it is used at any point during a turn, it should always be available again for the following turn" | Every creature's Flourish count is cleared as any turn of the encounter starts (R-0076). The module is unchanged and still needs only 3.721.22; on that core the old behaviour remains |

## From the live test of 0.11.0 (5 December 2026): built in TRG Prime 3.721.21

| Need | Graham | In the core |
|---|---|---|
| A check reaction asked when the GM sets a check's DC after the roll (Silent Flow) | "Yes" | `registerCheckReaction(key, { after, lateDC: true })`; `ctx.late`, `ctx.check === null`; only `line` is read |
| A sustained innate cast that damage does not interrupt (Inspiring Tale) | "Exempt it" | `helpers.castInnateOnce(actor, data, { uninterrupted: true })` |

## Block 10a (7 December 2026): nothing asked

The audit proposed H1 (a module weapon trait adding base or secondary damage) for the gear. It was not needed: `registerWeaponEnhancement` (3.713.0, 3.721.12) already carries flat damage and secondary packets, and `registerMaterial` (3.688.0) the rest.

Three notes on items would become rules with small openings, none built and none approved:

| Opening | For |
|---|---|
| An armour item's DR against one damage type | Forgeplate (bludgeoning +2); Hornstone armour (bludgeoning +1) |
| A material's HP multiplier for shields alone | Giantbone |
| A shield's second bash damage type | The Targe (Versatile S) |

H2 to H4 (Capacity with Load, propellant, the category by feat or heritage, the misfire table and jams) and Ballistic remain proposals for Block 10b.

## Block 10a, after the rulings (7 December 2026): built in TRG Prime 3.721.26

| Need | Graham | In the core |
|---|---|---|
| An armour item's DR against one damage type (Forgeplate; Insulated, Flame Resistant) | "Yes please"; and ruling 1 | `flags.trg-prime.drByType`, read by `effectiveArmourDR` |
| The same from a material (Hornstone) | "Yes please" | `armourDrByType` on the material |
| A material's HP multiplier for shields alone (Giantbone) | "Yes please" | `shieldHpMultiplier` |
| A shield's second bash damage type (the Targe) | "Yes please" | `flags.trg-prime.bashVersatile` |
| A material that adds to a weapon's AR (Giantbone: "increases any AR on the weapon by 1") | Ruled; the property itself not separately approved | `weaponArmourRending` |

**Proposed, not built:** a weapon in two groups (Iron Fang, "Both"). About forty comparisons of `system.group` in the core.

## Built in TRG Prime 3.721.27 (7 December 2026)

| Need | Graham | In the core |
|---|---|---|
| A weapon in two groups (Iron Fang) | "Yes it needs to be built" | `system.group` may name several, split on "/"; `module/weapon-groups.mjs` |
| A material's weight on a weapon | "Yes please" | `weightPercent` on a weapon's modifiers |

`weaponArmourRending` (3.721.26): approved after the fact, "Yes to the fourth core property".

## Built in TRG Prime 3.721.28 (7 December 2026), for Block 10b

Approved by Graham on 7 December 2026 (the audit's three larger openings, and "4. Yes"). R-0082.

| Need | In the core |
|---|---|
| Load and Capacity together | A weapon with `Magazine N` and `Load M` fires from its magazine and refills it for M AP; `flags.trg-prime.partialReload` offers half a reload |
| "A jammed firearm cannot be fired or reloaded" | `registerWeaponRefusal` |
| Rounds and propellant chosen at loading | `registerReloadStep`; `flags.trg-prime.loadedAmmunition`; the hook `trgPrimeWeaponReloaded` |
| "Each shot consumes a round … and the propellant" | The hook `trgPrimeAmmunitionSpent` |
| "It is impossible to recover working ammunition" | `flags.trg-prime.noRecovery` on a stack |
| The Firearm Fumble/Misfire table; rolled twice with the wrong rounds | `registerFumbleTable`, with `rollTwice`, `manual` rows, a row's `reads` and `allyRangeIncrements` |
| Crystalline +2 and propellant −2 to the Fumble DC | `fumbleDc` on a weapon enhancement's answer |
| "Firearms can be fired in melee at disadvantage" | `engagedDisadvantage` on a weapon enhancement's answer |
| Ballistic | `rendingVersusNonRigid` on a weapon enhancement's answer |
| Gunforge Resonance on a magazine | A weapon enhancement's `reloadReduction` reaches a magazine's own Load |
| One discharge met by several creatures (Spread), and one round for two Strikes (Fan the Hammer, Ricochet) | The Strike option `presetAmmunition` |
| Ricochet's half damage | The Strike option `halfDamage` |

**Not needed after all:** the audit's H3 (firearms as martial by feat or heritage). The core's `weaponCategoryAs` effect flag already does it, and its Exotic rule already gives the untrained −4 and Clumsy.

**Still wanted, not asked for:** reloading a magazine outside an encounter; a way to pass a weapon's fumble check without rolling (Gunforge Resonance); an offer at the moment a creature would be left dying that a module can answer with a Strike (One Last Shot).

## Built in TRG Prime 3.721.29 (8 December 2026), after the player test of Block 10b

| What the module needed | What the core now does |
|---|---|
| A save an automation forces on another creature rolled by that creature's owner (nine automations, Blocks 6 to 10b) | `helpers.rollCheck` relays a save for a creature the user does not own through `rollSaveFor` (R-0083). It answers `{ outcome: { total, margin, degree } }`; the module reads only `outcome.degree` |

Approved by Graham on 8 December 2026 ("go with your recommendation on each"). Run in Foundry the same day.

## Built in TRG Prime 3.721.30 (8 December 2026), for Block 11a

| What the module needed | What the core now does |
|---|---|
| A rune that raises its own item's DR (Blocking on a shield, Stoneguard on armour, by tier and by armour category) | A registered rune may declare `itemDR`: a number, one per tier, or `{ amount, categories }`. `effectiveArmourDR` and `effectiveShieldDR` add it to the item's own DR; a shield that prints none gains one (R-0085) |
| A shield thrown as a ranged attack that returns (Ricochet) | A registered rune may declare `thrownBash: { range, returns }`. Shield Bash then asks melee or thrown; thrown, it is met at range increments in place of reach, fumbles on the thrown table, and provokes as a ranged attack (R-0086) |

Approved by Graham on 8 December 2026 ("Yes to all", then "Happy with your rulings"). Not yet run in Foundry.

Four needs the audit listed were already in the core and were used as they stood: the damage-reduction effect (3.721.11) for Absorption, a registered energy rune (3.673.0) for Toxic, the wondrous `resistance` ability with `registerInvestPrepare` for the Defender's Charm, and Mirror Image left to the table for Mirage. Spellshot, which the build notes feared would need one, did not: weapon rules already take `baseDice`, and a check reaction asks before the roll.

Block 11a also leans on, unchanged: `registerRunes` and its `bonuses`, `action` and `energy` declarations; `registerDamageReaction`; `registerCheckReaction`; `registerWeaponEnhancement`; `registerItemAutomation`; the rune timer's effect (`flags.trg-prime.runeTimer`); the temporary-immunity clock on a creature; `trgPrimeStrikeResolved`, `trgPrimeCriticalInjury`, `trgPrimeInitiativeRolled` and `trgPrimeTurnEnded`.

**One thing the core does not give, worked around and worth knowing:** `trgPrimeCriticalInjury` names no weapon. Binding pairs it with the same blow's `trgPrimeStrikeResolved`, whichever arrives first. A `weapon` on that hook would make this simpler; not asked for.

## Built in TRG Prime 3.721.31 (8 December 2026): a weapon rule's base dice at the hit (for Spellshot)

Found in Block 11a's live test, 8 December 2026. `registerWeaponEnhancement` lets a rule answer `baseDice`. The core reads that answer once, as the Strike begins (`strikeEnhancement`, before the attack roll). Its flat `damage` and its `packets` are read again where the damage is made. Spellshot decides its dice at the attack roll's question, which comes after the first reading, so its dice are never seen.

The repair: where the damage's base dice are put together, ask the weapon rules again and use that answer's `baseDice`. Nothing else changes; a rule that answers the same both times is unaffected.

Approved by Graham ("Please fix spellshot"), built as R-0087 and installed in the Test world. Seen working: Spellshot II's two extra dice were added (9d8 against 7d8) only when its PP were spent.

## Built in TRG Prime 3.721.32 (8 December 2026), for Block 11b: approved 9 December 2026

**R-0088: a specific item's printed spells.** The core's Spell Effect rune goes on a weapon or an armour, once an item, so a rune line was read for its first "Spell Effect (...)" and a shield's was not read. Block 11b's Luminous Aegis prints two innate spells and its Cyclone Shield, a shield, four.

An item flagged `specificItem` is now read for every "Spell Effect (...)" its rune line carries, and a specific shield is read too. An item without the flag is read as before. One function (`spellEffectRunesOf`); 19 checks, 22 mutations.

This was not one of the six needs of the Block 11 audit (O1 to O6). It is on the branch `fix/spell-effect-each-rune-and-specific-shield`, on top of 3.721.31; not merged. Approved by Graham, 9 December 2026.

**Everything else in Block 11b uses what the core already has:** `flags.trg-prime.specificItem` (printed figures final; no Customise dialog; `activationAP`), the `specific-items` pack joined by a module's, `dragonType` on dragonhide armour, the defender's disadvantage row (`defenceDC`, kind "disadvantage": the Grounded Greaves), the `spellTurning` ward an effect carries (the Luminous Aegis), an item's own Spell Adder rating (`flags.trg-prime.spellAdder`: Echo Edge), `registerFeatAutomation`, and the check card's `flags.trg-prime.check` (how the Aegis's counteract check is recognised).

## Asked of the core, not built: Spell Turning asked of the warded creature's player (found 9 December 2026)

The core's Spell Turning (`magic/spell-turning-workflow.mjs`, 3.608.0) asks "Turn it (reaction) / Let it land" with a dialog on the client that is casting. A warded creature a player owns is therefore answered by the caster, usually the GM. The core's `askReactor` already sends a reaction's question to the creature's player and waits for the answer. The repair would ask through it. This touches the core's own Spell Turning spell as well as the Luminous Aegis.

**Graham, 9 December 2026: "leave those decisions as GM for now."** Not built; the question stays on the caster's screen.

