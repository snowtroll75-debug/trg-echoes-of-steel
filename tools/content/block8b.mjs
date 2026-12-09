/**
 * Echoes of Steel — Block 8b content: the 20 archetype feats (Chapter 5) of
 * Bruiser, Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm
 * Disciple. Gunslinger's four stay with Block 10.
 *
 * Text is cut from the rulebook V1.5 by extract-book-block7.py
 * (book-text-block7.json). Nothing here retypes a rule, but where Graham
 * changed one: each item carries the book's words, then what the module does.
 *
 * AS RULED BY GRAHAM, 6 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK8B.md):
 *   Q1 Mobile Thrower is a stance of its own: the Stance trait is added;
 *   Q2 "undetected" is the player's to declare;
 *   Q3 the GM confirms before Perfect Hunter drops or kills a creature;
 *   Q4 Perfect Hunter's Failure, Fumble and Blunder are his new ones;
 *   Q5 the core openings, as TRG Prime 3.721.22;
 *   Q6 the thirteen readings.
 */
import fs from "node:fs";
import { feat, changesEffect, noteEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block7.json", import.meta.url), "utf8"));

/** The 20 feats, in the book's order within each archetype. */
export const SCOPE_8B = Object.freeze([
  "SMASH & GRAB", "PITFIGHTER'S PRECISION", "DRUNKEN FOOTWORK", "BRAWL KING",
  "SILENT PURSUIT", "AMBUSH PREDATOR", "PERFECT HUNTER",
  "RETURNING STRIKE", "RETURNING STANCE", "TWIN THROW", "FAST THROW", "MOBILE THROWER", "DECEPTIVE THROW", "INSTINCTIVE THROW",
  "SUDDEN REPOSITION", "VEIL COUNTER", "PRESSURE POINT MASTERY",
  "LEVERAGE THE BLADE", "WARDING TIP", "PIERCING STEP"
]);

/** The archetype's printed trait as the archetype's name, which the core's picker gates on. */
const ARCHETYPE_TRAITS = Object.freeze({ "HURLING MASTER": "Hurling Master", "GHOSTWOOD-STALKER": "Ghostwood Stalker", "IRON-VEIL-DISCIPLE": "Iron Veil Disciple", "LONGARM-DISCIPLE": "Longarm Disciple", BRUISER: "Bruiser" });
/** Traits Graham added (Q1). */
export const ADDED_TRAITS_8B = Object.freeze({ "MOBILE THROWER": ["Stance"] });

/** The printed trait line as the system's comma list, the archetype first. */
export function archetypeFeatTraits8b(printed, line) {
  let rest = ` ${String(line ?? "").trim()} `;
  const out = [];
  for (const [token, trait] of Object.entries(ARCHETYPE_TRAITS)) {
    if (rest.includes(` ${token} `)) { out.push(trait); rest = rest.replace(` ${token} `, " "); }
  }
  for (const w of rest.trim().split(/\s+/).filter(Boolean)) out.push(w.charAt(0) + w.slice(1).toLowerCase());
  for (const t of ADDED_TRAITS_8B[printed] ?? []) if (!out.includes(t)) out.push(t);
  return out.join(", ");
}

/** Names the title-casing would get wrong. */
export const NAME_FIXES_8B = Object.freeze({ "LEVERAGE THE BLADE": "Leverage the Blade" });

/** Prerequisites as the core's picker reads them (readings 1; an ability printed bare is its modifier). */
export const PREREQUISITES_8B = Object.freeze({
  "BRAWL KING": "Acrobatics 12 ranks, Athletics 12 ranks, Smash & Grab",
  "AMBUSH PREDATOR": "Stealth 10 ranks, Survival 10 ranks, Silent Pursuit",
  "RETURNING STRIKE": "Dex +3, Quick Draw",
  "RETURNING STANCE": "Dex +4, Returning Strike, BAB +6",
  "TWIN THROW": "Dex +3, BAB +4, Double Stance",
  "FAST THROW": "Dex +4, BAB +6, Twin Throw"
});

/** Rule text Graham changed on 6 December 2026 (Q1, Q4). */
export const TEXT_FIXES_8B = Object.freeze({
  "PERFECT HUNTER": {
    replace: {
      "**Failure** The target is immediately reduced to 0 HP and gains the dying condition.": "**Failure** The target is immediately reduced to 1 HP.",
      "**Fumble** The target is immediately reduced to an amount of negative HP which takes it to Death's Door.": "**Fumble** The target is immediately reduced to 0 HP and gains the dying condition."
    },
    note: "Failure and Fumble as Graham rewrote them on 6 December 2026 (printed: Failure 0 HP and dying; Fumble \"Death's Door\")."
  },
  "MOBILE THROWER": { note: "A stance of its own: Graham added the Stance trait on 6 December 2026." }
});

const prerequisiteOf = (printed, b) => PREREQUISITES_8B[printed] ?? cleanPrerequisite(b.prerequisites).replace(/,\s*$/, "").trim();
const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

function featText(printed, b, extra) {
  const fix = TEXT_FIXES_8B[printed];
  const parts = [];
  parts.push(`**${archetypeFeatTraits8b(printed, b.traitsLine).toUpperCase().replace(/,/g, "")}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  const pre = prerequisiteOf(printed, b);
  if (pre) parts.push(`**Prerequisites** ${pre}`);
  parts.push(...b.text.map((l) => fix?.replace?.[l] ?? l));
  return `${md(parts.join("\n\n"))}\n${applied([...(fix?.note ? [fix.note] : []), ...extra])}`;
}

const useLine = (what) => `Use: ${what}`;
const offerLine = (what) => `Offered on screen: ${what}`;
const autoLine = (what) => `Applied automatically: ${what}`;
const handLine = (what) => `By hand: ${what}`;
const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);
const declare = (label, body, flags) => (id, n) => changesEffect(id, `${n}: ${label}`, [], body, flags);
const UNDETECTED = "Declare \"undetected by your prey\" with Ghostwood Stalker's button as your turn starts (the GM allows it); the mark lasts the turn.";

export const SPECS_8B = Object.freeze({
  // ---- Bruiser ----
  "SMASH & GRAB": { extra: [offerLine("when your Strike with a Brawling weapon (or an improvised one) is a critical: your reaction for the core's Grapple or Disarm against the target at 0 AP, at your multiple attack penalty as it stands.")] },
  "PITFIGHTER'S PRECISION": { extra: [offerLine("on a critical with a Brawling weapon, before damage, once a turn (Flourish): the target Flat-Footed until its next turn starts, or −2 circumstance on its next attack roll before your next turn (TRG Prime 3.721.22).")] },
  "DRUNKEN FOOTWORK": { extra: [offerLine("when a creature misses you with a melee attack, once a turn (Flourish): your reaction for a 5-foot Step at 0 AP.")] },
  "BRAWL KING": { extra: [useLine("1 AP, enter the stance (the core's stance rules). +1 class to melee attacks with a Brawling weapon (a tick box on the attack). On a Brawling critical, a Refocus at 0 AP is offered once an encounter. The first enemy you hit each turn with a Brawling weapon cannot take reactions until its next turn starts.")] },
  // ---- Ghostwood Stalker ----
  "SILENT PURSUIT": { extra: [handLine("full Speed while tracking your hunted prey, and Hide while tracking in natural terrain, even while moving. The system does not track pursuit speed.")],
    effects: [note("tracking", "Tracking your hunted prey: full Speed without penalty. You may Hide (Stealth) while tracking in natural terrain, even during movement.")] },
  "AMBUSH PREDATOR": { extra: [autoLine(`${UNDETECTED} Your first weapon critical on your hunted prey that turn is one severity higher; one that was already Deadly leaves the target Flat-Footed until the end of your next turn (TRG Prime 3.721.22).`)] },
  "PERFECT HUNTER": { extra: [autoLine(`${UNDETECTED} A ranged hit on your Flat-Footed hunted prey, once a turn (Flourish): it rolls a Fortitude save against your Attack DC. A Partial deals half the Strike's damage again. A Failure, Fumble or Blunder is put to the GM to confirm before it is applied; against a player's character it is applied by hand.`)] },
  // ---- Hurling Master ----
  "RETURNING STRIKE": { extra: [useLine("1 AP, once a turn (Flourish), a target selected: a thrown Strike within the weapon's first range increment (refused beyond it). The weapon is not spent and stays in your hand (TRG Prime 3.721.22).")] },
  "RETURNING STANCE": { extra: [useLine("1 AP, enter the stance (the core's stance rules): every thrown Strike within the weapon's first range increment returns to your hand, with no once-a-turn limit (TRG Prime 3.721.22).")] },
  "TWIN THROW": { extra: [useLine("3 AP, in Double Stance, two thrown weapons ready, a target selected: two thrown Strikes at it, both at your multiple attack penalty as it stands, −2 circumstance on the second unless that weapon is Agile; one critical only, DR met once; they count as two attacks. A fumbled first Strike means the second is not made."), handLine("\"if either attack fumbles, the other automatically misses\" when it is the second that fumbles.")] },
  "FAST THROW": { extra: [autoLine("Twin Throw costs 2 AP.")] },
  "MOBILE THROWER": { extra: [useLine("1 AP, wielding a thrown weapon, enter the stance (the core's stance rules): your thrown Strikes provoke no attacks of opportunity (TRG Prime 3.721.22). A held thrown weapon may make your attack of opportunity against a creature within 5 feet, as the core already allows."), handLine("\"any other reactions triggered with ranged attacks\": the GM does not offer them.")] },
  "DECEPTIVE THROW": { extra: [handLine("in Returning Stance, use the core's Feint against a target within your thrown weapon's first range increment. The core does not measure Feint's range, so nothing refuses it; the stance's card reminds you.")],
    effects: [note("Feint at range", "In Returning Stance: Feint (Deception) against targets within your first range increment. You do not have to throw the weapon.")] },
  "INSTINCTIVE THROW": { extra: [offerLine("as you roll initiative, unless you are surprised: select a creature you were aware of before the combat began and answer Yes for a thrown Strike at it, free.")] },
  // ---- Iron Veil Disciple ----
  "SUDDEN REPOSITION": { extra: [autoLine("entering Iron Veil arms a 5-foot Step at 0 AP."), offerLine("as you roll initiative, surprised or not: enter Iron Veil at once.")] },
  "VEIL COUNTER": { extra: [offerLine("when a creature within your reach misses you with a melee Strike: your reaction for a melee Strike in return. On a hit it takes −10 feet Speed and the core refuses its Step, until your next turn starts. Iron Veil need not be up.")] },
  "PRESSURE POINT MASTERY": { extra: [offerLine("on a melee critical below Deadly, before damage: the Strike deals no damage at all and its critical is one severity higher (TRG Prime 3.721.22). With Ambush Predator both raises apply, to Deadly at most.")] },
  // ---- Longarm Disciple ----
  "LEVERAGE THE BLADE": { extra: [offerLine("when you hit with a melee weapon that has the Reach trait, once a turn (Flourish): your reaction for the core's Trip or Shove against that creature at 0 AP, at your multiple attack penalty as it stands.")] },
  "WARDING TIP": { extra: [offerLine("before a creature within your Reach weapon's reach rolls a melee attack against you or an ally beside you, once a turn (Flourish): your reaction for an attack of opportunity with that weapon. On a hit, its attack takes −2 circumstance.")] },
  "PIERCING STEP": { extra: [useLine("0 AP, once a turn (Flourish), a Reach weapon ready: a 5-foot Step, pressed before or after your melee Strike.")] }
});

function archetypeFeat8b(printed, given = null) {
  const b = BOOK.feats[printed];
  if (!b) throw new Error(`No feat "${printed}" in the book text.`);
  const spec = given ?? SPECS_8B[printed] ?? {};
  return feat({
    name: NAME_FIXES_8B[printed] ?? featTitle(printed),
    category: "Class",
    prerequisites: prerequisiteOf(printed, b),
    traits: archetypeFeatTraits8b(printed, b.traitsLine),
    sourceClass: "",
    usesPerDay: "",
    repeatable: false,
    description: featText(printed, b, spec.extra ?? []),
    flags: { eosClassFeat: true, eosArchetypeFeat: true, eosBlock8b: true, ...(spec.flags ?? {}) },
    effects: spec.effects ?? []
  });
}

/** The 20 feats of Block 8b. */
export const FEATS_B8B = SCOPE_8B.map((printed) => archetypeFeat8b(printed));

/** One archetype feat built from the book text with a specification given by a later block (Gunslinger's four, Block 10b). */
export const archetypeFeatFrom = (printed, spec) => archetypeFeat8b(printed, spec);
export { BOOK as BOOK_B8B, declare as declare8b };
