/**
 * Echoes of Steel — Block 7a content: the class feats of the five Echoes
 * classes and the general class feats (Chapter 5), and the core class feats
 * the "Existing Feats" list opens to the five classes.
 *
 * Text is cut from the rulebook V1.5 by extract-book-block7.py
 * (book-text-block7.json). Nothing here retypes a rule. Each item carries the
 * book's words first, then what the module does with them.
 *
 * AS RULED BY GRAHAM, 4 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md):
 *   Q2  Pack Instinct is renamed Pack Mentality;
 *   Q3  Steel Advance's second Fumble row is Blunder;
 *   Q4  Fortunate One and Q7 Furious Resilience take Graham's new sentences;
 *   Q11 Commanders Orders may be taken again, one order each time.
 * The core seams D40 to D45 and D47 to D49 are core 3.721.14's.
 */
import fs from "node:fs";
import { feat, conditional, changesEffect, noteEffect, resistanceEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block7.json", import.meta.url), "utf8"));

/** The five Echoes classes, as their trait word prints them. */
export const EOS_CLASSES = Object.freeze({ BEASTWALKER: "Beastwalker", BERSERKER: "Berserker", BRAVO: "Bravo", WARLORD: "Warlord", WARMAGE: "Warmage" });

/** Block 7a: the 56 Echoes class feats and the 9 general class feats (Q1). */
export const SCOPE_7A = Object.freeze([
  "ANIMAL FRIENDS", "ANIMAL TONGUE", "BEAST SHIFT", "CLAWED GRAPPLE", "ECHOING HOWL", "PACK INSTINCT", "PRIMAL ENDURANCE", "SHIFTING RIPOSTE", "WILD LUNGE",
  "BLOODLUST", "CRITICAL RAGER", "DETERMINED RAGER", "FRENZIED ATTACK", "FRENZIED ENDURANCE", "FURIOUS COUNTER", "FURIOUS RESILIENCE", "MINDLESS STRIKE", "RAGING WILL", "RAMPAGING ASSAULT", "VERY TOUGH MUDDER",
  "ARTERIAL WOUND", "BLADE WALTZ", "CLOAK & BLADE", "DODGING PANACHE", "DUELLIST'S SWAGGER", "FLOURISH OF STEEL", "FLYING BLADE", "FORTUNATE ONE", "MENACING SWORDPLAY", "MOCKING COUNTER", "MOMENTUM DANCER", "SHIELDING CAPE",
  "ANCHOR THE ADVANCE", "CAGE OF IRON", "COMMANDERS INSIGHT", "COMMANDERS ORDERS", "DEFENDER", "DREAD STANCE", "HAMPERING STRIKE", "HOLD THE LINE", "INSPIRED BRAVERY", "INSPIRING STANCE", "NEGOTIATOR", "STEEL ADVANCE", "TACTICAL FORTUNE", "TACTICAL PRESENCE", "TACTICAL SKILL", "TACTICAL WITHDRAWAL", "TARGETED STRIKE", "VIGILANT STANCE",
  "ARCANE BULWARK", "BATTLE RHYTHM", "CATACLYSMIC FOLLOW-THROUGH", "ELEMENTAL IMPACT", "POINT BLANK DEVASTATION", "WARDED ADVANCE",
  "DISTANCE THROWER", "FINESSE THROWER", "GUARDING", "MOMENTUM CHARGE", "RAGING RECOVERY", "RIDE BY ATTACK", "SACRED SMITE", "SHATTER THE GUARD", "WOUND THE ADVANCE"
]);

/** Built in Block 1 as items (their background grants them): their text and automation are updated, their documents kept. */
export const BUILT_IN_BLOCK1 = Object.freeze(["FRENZIED ATTACK", "GUARDING"]);

/** Names the module gives in place of the printed ones (Q2). */
export const NAME_FIXES_7 = Object.freeze({ "PACK INSTINCT": "Pack Mentality" });

/** Rule text Graham replaced (Q4, Q7, Order of Celerity) or corrected (Q3). */
export const TEXT_FIXES_7 = Object.freeze({
  "COMMANDERS ORDERS": { from: "-   **Order of Celerity**: You expend a conviction point which allows you to grant any one target that can hear you within 30 feet a bonus to their speed equal to your Charisma ability score. This bonus lasts until the end of their next turn.", to: "-   **Order of Celerity**: You expend a conviction point which allows you to grant any one target that can hear you within 30 feet a bonus to their speed equal to five times your Charisma ability score, in feet. This bonus lasts until the end of their next turn.", note: "Order of Celerity's bonus is Graham's of 4 December 2026: five times your Charisma in feet. The printed \"equal to your Charisma ability score\" would be lost to the 5-foot grid." },
  "FORTUNATE ONE": { from: "You can use a point of conviction to reroll a check that results in an UM 01, 66 or 100.", to: "You can use a point of conviction to reroll any d20 check that is not an unmodified 1, 20 or chaos result (if that option is being used).", note: "The rule text above is Graham's of 4 December 2026; the printed sentence was left from an earlier d100 version (\"an UM 01, 66 or 100\")." },
  "FURIOUS RESILIENCE": { from: "You may use your Furious Resolve ability to force an opponent to reroll a critical check against you.", to: "You may use a point of conviction to force an opponent to reroll an injury roll against you. You must take the result of the second check.", note: "The rule text above is Graham's of 4 December 2026, in place of the printed \"You may use your Furious Resolve ability to force an opponent to reroll a critical check against you.\"" },
  "STEEL ADVANCE": { from: "**Fumble** The creature is pushed 10 feet and falls prone.", to: "**Blunder** The creature is pushed 10 feet and falls prone.", note: "The last row is printed as a second Fumble; Graham, 4 December 2026: it is the Blunder." }
});

const TRAIT_WORDS = Object.freeze({ "SIGNATURE-ACT": "Signature Act", "FOLLOW-THROUGH": "Follow-Through" });

/** The printed trait line as the system's comma list. "CLASS" is a heading word, not a trait, and is left out. */
export function classFeatTraits(line) {
  return String(line ?? "").split(/\s+/).filter((w) => w && w !== "CLASS")
    .map((w) => TRAIT_WORDS[w] ?? w.split("-").map((p) => p.charAt(0) + p.slice(1).toLowerCase()).join("-")).join(", ");
}

/** The Echoes classes a printed trait line names. */
export function classFeatClasses(line) {
  return String(line ?? "").split(/\s+/).filter((w) => EOS_CLASSES[w]).map((w) => EOS_CLASSES[w]);
}

const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

function featText(printed, extra) {
  const b = BOOK.feats[printed];
  const fix = TEXT_FIXES_7[printed];
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  if (b.prerequisites) parts.push(`**Prerequisites** ${b.prerequisites}`);
  const body = b.text.map((l) => (fix && l === fix.from ? fix.to : l));
  parts.push(...body);
  const notes = [];
  if (fix) notes.push(fix.note);
  if (NAME_FIXES_7[printed] === "Pack Mentality") notes.push("Printed as \"Pack Instinct\"; renamed by Graham on 4 December 2026 (the core has a racial feat of that name).");
  return `${md(parts.join("\n\n"))}\n${applied([...notes, ...extra])}`;
}

const declare = (label, body, flags) => (id, n) => changesEffect(id, `${n}: ${label}`, [], body, flags);
const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);
const tick = (label, value, type, scope, when) => conditional({ kind: "modifier", value, type, label, scope, auto: false, when });
const auto = (label, value, type, scope, when) => conditional({ kind: "modifier", value, type, label, scope, auto: true, when });

/** One class feat. `spec`: extra (the "In Foundry" lines), flags, effects, usesPerDay, repeatable. */
function classFeat(printed, spec = {}) {
  const b = BOOK.feats[printed];
  if (!b) throw new Error(`No class feat "${printed}" in the book text.`);
  const name = NAME_FIXES_7[printed] ?? featTitle(printed);
  const classes = classFeatClasses(b.traitsLine);
  return feat({
    name,
    category: "Class",
    prerequisites: cleanPrerequisite(b.prerequisites),
    traits: classFeatTraits(b.traitsLine),
    sourceClass: classes.join(", "),
    usesPerDay: spec.usesPerDay ?? "",
    repeatable: spec.repeatable ?? false,
    description: featText(printed, spec.extra ?? []),
    flags: { eosClassFeat: true, ...(spec.flags ?? {}) },
    effects: spec.effects ?? []
  });
}

const useLine = (what) => `Use: ${what}`;
const offerLine = (what) => `Offered on screen: ${what}`;
const autoLine = (what) => `Applied automatically: ${what}`;
const handLine = (what) => `By hand: ${what}`;

/** An ally aura (TRG Prime's creature-auras): a modifier offered to allies within the radius; `state` limits it to a switched-on stance. */
const allyAura = (name, value, type, scope, grant, state = "") => ({
  kind: "ally", name, radius: 30, ...(state ? { emitterState: state } : {}),
  grants: { kind: "modifier", value, type, scope, ...grant }
});

export const SPECS_7A = Object.freeze({
  // ---- Beastwalker ----
  "ANIMAL FRIENDS": { extra: [handLine("you are under a constant innate Charm Animal with the animals you can shift into.")], effects: [note("animals", "A constant innate Charm Animal with animals you can shift into.")] },
  "ANIMAL TONGUE": { extra: [handLine("you converse with animals you can shift into, as a constant innate Speak with Animals.")], effects: [note("animals", "A constant innate Speak with Animals with animals you can shift into.")] },
  "BEAST SHIFT": { extra: [useLine("Animal Shift offers Shape of the Beast as well as Shape of the Animal; either is cast as an innate spell, warped to your level (Graham, 4 December 2026).")] },
  "CLAWED GRAPPLE": { extra: [offerLine("in Animal Shift, after a claw or bite hits, a Grapple for 0 AP; a fumble on it is read as a failure.")] },
  "ECHOING HOWL": { extra: [useLine("a Shifting (Meditation) check against your Level DC (the Shifting action's cost). On a success: allies within 30 feet regain 1 Conviction; each enemy within 30 feet makes a Will save against your Level DC and is Frightened 1 on a Partial or worse (Graham, 4 December 2026).")] },
  "PACK INSTINCT": { extra: [offerLine("tick boxes on your melee attack and damage rolls, +1 and +2, when an ally flanks the target with you while you are in Animal Shift or Natural Aspect.")],
    flags: { conditionals: [tick("Pack Mentality", 1, "untyped", "An ally flanks this enemy with you; you are in Animal Shift or Natural Aspect", { checkTypes: ["attack"], attackModes: ["melee"] }), tick("Pack Mentality", 2, "untyped", "An ally flanks this enemy with you; you are in Animal Shift or Natural Aspect", { checkTypes: ["damage"], attackModes: ["melee"] })] } },
  "PRIMAL ENDURANCE": { extra: [autoLine("Chapter 12's environmental damage is halved for you, and your Exhaustion checks' DC is 2 lower (TRG Prime 3.721.14).")],
    effects: [declare("environment", "Resistance to environmental damage; Exhaustion check DC −2.", { environmentalResistance: { label: "Primal Endurance" }, exhaustionDC: { value: -2, label: "Primal Endurance" } })] },
  "SHIFTING RIPOSTE": { extra: [offerLine("after you score a critical on a Strike, Natural Aspect for 0 AP, replacing your current aspect.")] },
  "WILD LUNGE": { extra: [useLine("after a move of 10 feet or more in Animal Shift: your next melee natural attack this turn has +2 circumstance; if it hits, the target makes a level-based Fortitude save or is Flat-Footed until the end of its next turn.")] },
  // ---- Berserker ----
  "BLOODLUST": { extra: [offerLine("when your melee Strike incapacitates a creature and another is within your melee reach, a free Strike against it at your current multiple attack penalty, which it does not raise.")] },
  "CRITICAL RAGER": { extra: [autoLine("while raging, +5 to the injury roll of a critical you score (+10 at BAB +20) (TRG Prime 3.721.14).")],
    effects: [declare("injury roll", "+5 to critical injury rolls while raging (+10 at BAB +20).", { injuryRollBonus: [{ value: 5, label: "Critical Rager", requires: ["raging"] }, { value: 10, label: "Critical Rager", requires: ["raging"], minBab: 20 }] })] },
  "DETERMINED RAGER": { extra: [autoLine("Invoke Rage and Revoke Rage are read one degree better.")] },
  "FRENZIED ATTACK": { extra: ["Granted by the Norsca background whatever its prerequisites.", useLine("two melee attacks as one Strike, each at −2 (the second also takes the next multiple attack penalty step, as any second attack does); if both hit, each deals one more die of base damage (the first's added once the second hits, Graham, 4 December 2026); no reactions until your next turn begins.")] },
  "FRENZIED ENDURANCE": { usesPerDay: "1", extra: [offerLine("when you drop below a quarter of your HP, a reaction to regain your class bonus plus five times your Wisdom in HP (once a day).")] },
  "FURIOUS COUNTER": { extra: [offerLine("while raging, when an enemy strikes you with a melee attack, an attack of opportunity against it with your reaction.")] },
  "FURIOUS RESILIENCE": { extra: [offerLine("when a critical scored against you has been rolled, a Conviction point to have the injury roll made again; the second stands.")] },
  "MINDLESS STRIKE": { extra: [useLine("3 AP, while raging: two Strikes at one target, neither taking a multiple attack penalty.")] },
  "RAGING WILL": { extra: [autoLine("Revoke Rage costs 1 AP less when it ends your rage (TRG Prime 3.721.14)."), useLine("end your rage at once when a mental effect reaches you (the GM says when).")],
    effects: [declare("rage", "Revoke Rage costs 1 AP less.", { rageRules: { revokeApReduction: 1, label: "Raging Will" } })] },
  "RAMPAGING ASSAULT": { extra: [useLine("once a turn, with Careless Strike in force: one more melee weapon Strike at your full attack bonus, with no multiple attack penalty.")] },
  "VERY TOUGH MUDDER": { extra: [autoLine("resistance to mundane damage; at BDB +10, to bludgeoning, piercing and slashing damage too. Prerequisite \"BDB +5\" checked by the module.")],
    effects: [(id, n) => resistanceEffect(id, n, "mundane")] },
  // ---- Bravo ----
  "ARTERIAL WOUND": { extra: [offerLine("when a critical you score inflicts bleed, a Conviction point to raise it by 1, 2 or 3 (Minor, Serious, Deadly) (TRG Prime 3.721.14).")] },
  "BLADE WALTZ": { extra: [offerLine("after a critical with an agile or finesse weapon, a 10-foot move that provokes no attacks of opportunity.")] },
  "CLOAK & BLADE": { extra: [autoLine("+1 to DB while you carry a buckler (or your cape through Shielding Cape), +2 while En Garde holds (kept by the GM's client).")] },
  "DODGING PANACHE": { extra: [offerLine("when a melee attack is made against you, in light or no armour: your reaction for a dodge bonus to DB equal to your Charisma against it, and a 5-foot move that others may punish.")] },
  "DUELLIST'S SWAGGER": { usesPerDay: "Charisma", extra: [offerLine("tick boxes: +2 circumstance to Perform and Deception checks in combat."), autoLine("a successful Battle Performer Refocus restores 1 HP per level, Charisma times a day.")],
    flags: { conditionals: [tick("Duellist's Swagger", 2, "circumstance", "During combat", { checkTypes: ["skill"], subjects: ["perform", "deception"] })] } },
  "FLOURISH OF STEEL": { extra: [offerLine("when Riposte Flourish hits, a Step; next to a different enemy, +1 circumstance on your next attack at it before the end of your next turn.")] },
  "FLYING BLADE": { extra: [autoLine("with at least 1 Conviction, the bonuses your feats and the Bravo's abilities give melee attacks also reach a thrown Strike's attack and damage rolls, and the offers that follow a melee hit follow a thrown one (Graham, 4 December 2026; TRG Prime 3.721.15)."), handLine("a core feat whose melee rule is written in the system's code, not as a bonus on the roll.")],
    effects: [declare("thrown", "Your melee benefits apply to thrown Strikes while you have a Conviction point.", { thrownAsMelee: { label: "Flying Blade", requiresConviction: true } })] },
  "FORTUNATE ONE": { extra: [offerLine("after any d20 check of yours that is not an unmodified 1 or 20 or a chaos result, a Conviction point to reroll it.")] },
  "MENACING SWORDPLAY": { extra: [offerLine("when your melee weapon deals damage, a Demoralise against the target as your reaction.")] },
  "MOCKING COUNTER": { extra: [offerLine("when an enemy misses you in melee and your Signature Act has its use, Showstopper against it with your reaction (no AP; the act's use is spent, as any Showstopper's is); if it was already Flat-Footed to you, 1 Conviction back (once an encounter).")] },
  "MOMENTUM DANCER": { extra: [autoLine("having moved 10 feet this turn, +1 status on your first melee attack that turn."), handLine("+1d4 precision damage on that Strike if the move passed through a threatened square.")] },
  "SHIELDING CAPE": { extra: [useLine("your cape or cloak becomes a buckler that needs no hand; press again to put it away.")] },
  // ---- Warlord ----
  "ANCHOR THE ADVANCE": { extra: [autoLine("Hold the Line's attack deals its damage (criticals included) and still halves the movement (TRG Prime 3.721.14).")],
    effects: [declare("hold the line", "Hold the Line's hit deals normal damage.", { opportunityOnMovement: { label: "Hold the Line", damageMode: "normal" } })] },
  "CAGE OF IRON": { extra: [autoLine("an enemy that fumbles a melee attack against you is Off-Target until the end of its next turn.")] },
  "COMMANDERS INSIGHT": { extra: [useLine("a Conviction point: allies within 30 feet who hear you gain advantage on their next attack roll against your target (it must have taken an Attack action in your sight).")] },
  "COMMANDERS ORDERS": { repeatable: true, extra: ["When the feat is added you choose its order; take the feat again for another (Graham, 4 December 2026).", useLine("the order, for a Conviction point, at the ally you target.")] },
  "DEFENDER": { extra: [offerLine("when a creature you can see hits you or an adjacent ally with a melee Strike, your reaction adds your class bonus to the target's DB and the attack is read again.")] },
  "DREAD STANCE": { extra: [useLine("enter the stance with a level-based Demoralise. Critical: your allies within Commanding Presence's range have the Deadly trait, and a Serious or Deadly injury they inflict Frightens its target 5 (10 on a Deadly); Success: the frightening only; Failure: no stance; Fumble: and not again for a minute.")] },
  "HAMPERING STRIKE": { extra: [autoLine("a critical with Hold the Line's attack deals its normal damage as well as halving the movement (TRG Prime 3.721.14).")],
    effects: [declare("hold the line", "Hold the Line's critical deals normal damage.", { opportunityOnMovement: { label: "Hold the Line", damageMode: "critical" } })] },
  "HOLD THE LINE": { extra: [offerLine("an attack of opportunity against any creature that begins a move within your reach, even one that would not provoke (TRG Prime 3.721.14). A hit deals no damage; the creature's movement is halved until the end of its turn.")],
    effects: [declare("hold the line", "An attack of opportunity on any move within your reach; a hit halves movement instead of dealing damage.", { opportunityOnMovement: { label: "Hold the Line", damageMode: "none" } })] },
  "INSPIRED BRAVERY": { extra: [offerLine("an aura: allies within 30 feet are offered Bravery's +2 circumstance on saves against emotion and fear."), handLine("only studied allies who can see you benefit; and Bravery's lowering of Frightened.")],
    flags: { auras: [allyAura("Inspired Bravery", 2, "circumstance", "Saves against emotion and fear (Bravery)", { checkTypes: ["save"], traits: ["emotion", "fear"] })] } },
  "INSPIRING STANCE": { extra: [useLine("enter the stance with a level-based Encourage. Critical: +2 status, Success: +1 status to attack rolls and to saves against mental effects for you and your allies within Commanding Presence's range (30 feet; the allies' as an aura while the stance holds); Failure: no stance; Fumble: and not again for a minute.")],
    flags: { auras: [
      allyAura("Inspiring Stance", 1, "status", "Attack rolls (Inspiring Stance)", { checkTypes: ["attack"] }, "eos-inspiring-1"),
      allyAura("Inspiring Stance", 1, "status", "Saves against mental effects (Inspiring Stance)", { checkTypes: ["save"], traits: ["mental"] }, "eos-inspiring-1"),
      allyAura("Inspiring Stance", 2, "status", "Attack rolls (Inspiring Stance)", { checkTypes: ["attack"] }, "eos-inspiring-2"),
      allyAura("Inspiring Stance", 2, "status", "Saves against mental effects (Inspiring Stance)", { checkTypes: ["save"], traits: ["mental"] }, "eos-inspiring-2")
    ] } },
  "NEGOTIATOR": { extra: [autoLine("Commanding Skill's +2 class bonus also reaches Aggravate, Barter (buying and selling), Detect Deception and Make an Impression.")],
    flags: { conditionals: [auto("Negotiator (Commanding Skill)", 2, "class", "Aggravate, Barter, Detect Deception and Make an Impression", { actions: ["aggravate", "barterSelling", "barterPurchasing", "detectDeception", "makeAnImpression"] })] } },
  "STEEL ADVANCE": { extra: [offerLine("when your melee attack hits, your reaction for a Step and a Fortitude save against your Attack DC: pushed 5 feet on a Failure, 10 on a Fumble, 10 and prone on a Blunder (prone applied; the push by hand).")] },
  "TACTICAL FORTUNE": { extra: [autoLine("you may spend a second Conviction point each round (TRG Prime 3.721.14).")],
    effects: [declare("conviction", "One more Conviction point a round.", { convictionPerRound: { extra: 1, label: "Tactical Fortune" } })] },
  "TACTICAL PRESENCE": { extra: [offerLine("when you roll initiative, a Conviction point: allies within 30 feet gain five times your Charisma in temporary HP.")] },
  "TACTICAL SKILL": { extra: [autoLine("Commanding Skill's +2 class bonus also reaches Disarm, Grapple, Shove and Trip.")],
    flags: { conditionals: [auto("Tactical Skill (Commanding Skill)", 2, "class", "Disarm, Grapple, Shove and Trip", { actions: ["disarmAttack", "grappleAttack", "shoveAttack", "tripAttack"] })] } },
  "TACTICAL WITHDRAWAL": { extra: [autoLine("Tactical Manoeuvre on an ally you have studied: its move is free and provokes no reactions.")] },
  "TARGETED STRIKE": { extra: [useLine("a Conviction point: your next Strike is a Vital Strike as well.")] },
  "VIGILANT STANCE": { extra: [useLine("enter the stance: +2 circumstance to Reflex saves against flanking or unseen attackers (a tick box; the DB's by hand), and an attack of opportunity offered against a foe that moves adjacent to you (TRG Prime's approach opportunity).")] },
  // ---- Warmage ----
  "ARCANE BULWARK": { extra: [autoLine("while a Warding spell you cast on yourself holds: +1 base DR and critical resistance 1, and a tick box for advantage against being Shoved, Tripped, Grappled or moved. One set, however many wards.")] },
  "BATTLE RHYTHM": { extra: [autoLine("Arcane Momentum's bonuses are +2 after a critical Strike, or after a Critical or Heroic Warmage cast.")] },
  "CATACLYSMIC FOLLOW-THROUGH": { extra: [offerLine("when an Invocation spell of yours damages an enemy within your Arcane Armament's reach, a free Strike with the Armament against it.")] },
  "ELEMENTAL IMPACT": { extra: [offerLine("Arcane Impact asks for its damage type: force, or acid, cold, electricity or fire if an Invocation spell in your repertoire deals it, at +1 per die.")] },
  "POINT BLANK DEVASTATION": { extra: [offerLine("on an Invocation spell cast with Arcane Momentum's bonus: one creature within 30 feet takes +1 damage per die; the card says the cast provokes no reactions from it.")] },
  "WARDED ADVANCE": { extra: [offerLine("after a Warding spell you cast on yourself succeeds, a move of half your Speed that provokes no reactions.")] },
  // ---- General ----
  "DISTANCE THROWER": { extra: [autoLine("a thrown Strike's range penalty is −2 per increment beyond the first (TRG Prime 3.721.14).")] },
  "FINESSE THROWER": { extra: [autoLine("a thrown Strike with a weapon your size or smaller adds your Dexterity to damage when it is higher than your Strength (TRG Prime 3.721.14). Prerequisite checked by the module.")] },
  "GUARDING": { extra: ["Granted by the Royal Guard background.", offerLine("when an adjacent ally is targeted by an attack, your reaction takes it: the attack is made against your DB +1 and you take any damage.")] },
  "MOMENTUM CHARGE": { extra: [handLine("with Ride by Attack, +1 circumstance to the attack and base damage per 10 feet the mount moved (max +3); a critical injury leaves the target Flat-Footed until your next turn begins.")] },
  "RAGING RECOVERY": { extra: [autoLine("rage's fatigue lasts 10 minutes, or 1 minute for a Berserker (TRG Prime 3.721.14).")],
    effects: [declare("rage", "Rage's fatigue lasts 10 minutes (1 minute for a Berserker).", { rageRules: { fatigueSeconds: 600, label: "Raging Recovery" } })] },
  "RIDE BY ATTACK": { extra: [useLine("2 AP: a Command an Animal check, then one melee Strike during the mount's move, provoking nothing."), handLine("the mount's straight-line move.")] },
  "SACRED SMITE": { usesPerDay: "", extra: [useLine("0 AP (Focus): your next attack, if it hits, deals 1d10 good essence secondary damage."), handLine("a critical from it read on the essence table.")] },
  "SHATTER THE GUARD": { extra: [offerLine("after a melee critical, a Feint with Intimidate as your reaction.")] },
  "WOUND THE ADVANCE": { extra: [useLine("2 AP: a melee Strike; a hit on a creature your size or smaller takes −10 feet Speed until your next turn begins.")] }
});

/** The 65 feats of Block 7a, Frenzied Attack and Guarding among them (Block 1's documents keep their ids). */
export const FEATS_B7 = SCOPE_7A.map((printed) => classFeat(printed, SPECS_7A[printed] ?? {}));

/** The "Existing Feats" list: class → core class feats opened to it. */
export function existingClassFeatAccess(access = BOOK.existing) {
  return Object.fromEntries(Object.entries(access).map(([cls, list]) => [cls, [...list]]));
}

export { BOOK as BOOK_B7 };
