/**
 * Echoes of Steel — Block 13 content: the 28 general feats of Chapter 5 not
 * built before (docs/ECHOES_OF_STEEL_BLOCK13_AUDIT.md).
 *
 * Text is the book's (extract-book-block12.py, book-text-block12.json, cut
 * from V1.5). Each item carries the book's words first, then what the module
 * does with them.
 *
 * AS RULED BY GRAHAM, 9 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK13.md):
 *   1  the Hero feats: conviction's Advantage, refunded on a result that is
 *      not a Success or better (Partial, Failure, Fumble, Blunder);
 *   2  Educated Ear's "+2 ranks" belongs to the Realistic Language Learning
 *      rules, not implemented yet: text only; Lip Reading's +1 is applied;
 *   3  Tactical Retreat reads "using either your Culture skill or Warfare
 *      Lore specialist skill";
 *   4  Still As Stone: advantage on saves against mental effects, and
 *      resistance to mental damage;
 *   5  Stage Presence's "Fascinated" is Fixated;
 *   6  seams C1 and C2 (TRG Prime 3.721.33);
 *   7  R1 to R15 as recommended.
 */
import fs from "node:fs";
import { conditional, feat } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

const B12 = JSON.parse(fs.readFileSync(new URL("./book-text-block12.json", import.meta.url), "utf8")).feats;
const trait = (line) => String(line ?? "").split(/\s+/).filter(Boolean).map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ");
const italic = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));
const auto = (label, value, type, scope, when) => conditional({ kind: "modifier", value, type, label, scope, auto: true, when });
const tick = (label, value, type, scope, when) => conditional({ kind: "modifier", value, type, label, scope, auto: false, when });
const advantage = (label, scope, when) => conditional({ kind: "advantage", label, scope, auto: true, when });

/** The Hero feats and the skill each serves (Graham's ruling 1). */
export const HERO_SKILLS = Object.freeze({
  "ACROBATIC HERO": "acrobatics", "ARTISTIC HERO": "artistry", "ATHLETIC HERO": "athletics", "CLIMBING HERO": "climbing",
  "CULTURAL HERO": "culture", "DECEPTIVE HERO": "deception", "DIPLOMATIC HERO": "diplomacy", "FOCUSED HERO": "mentalFocus",
  "INTIMIDATING HERO": "intimidate", "PERFORMING HERO": "perform"
});
/** Ruling 1: "refund on a result that is not a success or greater". */
export const HERO_REFUND_DEGREES = Object.freeze(["partial", "failure", "fumble", "blunder"]);

const heroSpec = (printed) => {
  const skill = HERO_SKILLS[printed];
  const label = featTitle(printed);
  return {
    flags: { convictionRefund: { skills: [skill], degrees: [...HERO_REFUND_DEGREES], label } },
    extra: [
      "In Foundry: the core's conviction has no reroll, so the reroll is conviction's Advantage (Graham, 9 December 2026, as Inner Tempest's Adaptive Mind). Spend it on the check; if the result is not a Success or better (a Partial, Failure, Fumble or Blunder), the point is given back.",
      "The prerequisite's \"is a class skill\" is checked when the feat is picked."
    ]
  };
};

/** What each feat does in Foundry, beyond the Hero feats. */
export const SPECS_13 = Object.freeze({
  "BATTLEFIELD INTUITION": { extra: [
    "In Foundry: Tactical Awareness offers its time ladder 1 AP cheaper: 2 AP at +0, 1 AP at −2, 1 AP at −5 (never below 1), 1 minute at +2 (Graham's R3).",
    "On a Critical (or Heroic), you choose an adjacent ally: +1 circumstance on their next attack or saving throw, used then or lapsing after 1 minute (R4).",
    "Printed \"If get a critical result\": kept as printed."
  ] },
  "BE STILL": { extra: [
    "In Foundry: at the end of your turn in an encounter, if you did not move (being pushed does not count, R5), +1 circumstance to Will saves until the start of your next turn, applied for you."
  ] },
  "BRACE AGAINST": { extra: [
    "In Foundry (TRG Prime 3.721.33): when a check would push you (a Shove, or the like, R6), you are asked whether to Brace. Your reaction is spent and you roll Weightlifting (Athletics); a result higher than the attacker's negates the push, and nothing moves."
  ] },
  "COALITION MASTER": { flags: { conditionals: [advantage("Coalition Master", "Coalition Builder (Diplomacy) checks", { checkTypes: ["skill"], actions: ["coalitionBuilder"] })] }, extra: [
    "In Foundry: advantage on Coalition Builder, applied.",
    "When Make an Impression with Diplomacy improves the attitude of an NPC that was not hostile, that NPC is remembered: your Diplomacy checks targeting it add your class bonus as a class bonus (R7)."
  ] },
  "COMBAT ACROBAT": { flags: { conditionals: [auto("Combat Acrobat", 2, "circumstance", "Diving, Quick Feet and Rolling Out (Acrobatics)", { checkTypes: ["skill"], actions: ["diving", "quickFeet", "rollingOut"] })] }, extra: [
    "In Foundry: +2 circumstance on Diving, Quick Feet and Rolling Out, applied.",
    "After an Acrobatics action with the Movement trait succeeds, the next action you take that turn, if it is Stand, costs 0 AP (R8)."
  ] },
  "CUNNING OBSERVER": { flags: { conditionals: [auto("Cunning Observer", 2, "circumstance", "Social Leverage checks", { checkTypes: ["skill"], actions: ["socialLeverage"] })] }, extra: [
    "In Foundry: +2 circumstance on Social Leverage, applied. After a Success or better, the card reminds you of your question to the GM."
  ] },
  "CULTURAL ADAPTATION": { flags: { conditionals: [tick("Cultural Adaptation", 2, "circumstance", "Culture checks to recall knowledge or understand customs of a culture you are not familiar with", { checkTypes: ["skill"], subjects: ["culture"] })] }, extra: [
    "In Foundry: a tick box on Culture checks for an unfamiliar culture.",
    "Use: after 10 minutes observing a new culture, name it; +2 circumstance tick boxes on Deception, Diplomacy, Intimidate and Perform with its members, until you remove the effect (R9)."
  ] },
  "EDUCATED EAR": { flags: { conditionals: [auto("Educated Ear", 1, "circumstance", "Lip Reading checks", { checkTypes: ["skill"], actions: ["lipReading"] })] }, extra: [
    "In Foundry: +1 circumstance on Lip Reading, applied.",
    "The ranks for Immersive Adaptation and Guided Instruction belong to the Realistic Language Learning rules, which are not implemented yet (Graham, 9 December 2026): that half is text only."
  ] },
  "FALSE CENTRE": { extra: [
    "In Foundry: as you roll initiative you are asked to choose a creature and Deception or Stealth, rolled against its Will DC.",
    "Critical (or Heroic) and Success: it is Flat-Footed until the end of your first turn in the encounter (R11, R12); on a Critical the card says it cannot use reactions your movement triggers (R10). Fumble (or Blunder): −1 DB against its attacks until the end of its next turn."
  ] },
  GRACEFUL: { extra: [
    "In Foundry: once a turn, after an Acrobatics check with a DC whose d20 shows 10 or less and is neither a Fumble nor a Blunder, you are offered the reroll; the second roll stands (R1, R2)."
  ] },
  POWERFUL: { extra: [
    "In Foundry: once a turn, after an Athletics check with a DC whose d20 shows 10 or less and is neither a Fumble nor a Blunder, you are offered the reroll; the second roll stands (R1, R2)."
  ] },
  "QUICK SHEATH": { extra: [
    "In Foundry (TRG Prime 3.721.33): in an encounter, the first time each round you put a weapon away from your sheet (Sheathe/Stow), it costs 0 AP."
  ] },
  "ROLL WITH IT": { extra: [
    "In Foundry: on a Success with Rolling Out you may move 10 feet, provoking nothing. On a Critical (or Heroic), you may instead take a High Jump, a Long Jump or a Tumble at 0 AP, with its own check (R13)."
  ] },
  "ROPE MASTERY": { flags: { conditionals: [auto("Rope Mastery", 2, "circumstance", "Anchor Toss (Climbing) checks", { checkTypes: ["skill"], actions: ["anchorToss"] })] }, extra: [
    "In Foundry: +2 circumstance on Anchor Toss, applied.",
    "On a Critical (or Heroic) Anchor Toss used to create a barrier, each creature that fails the barrier's Reflex save also takes 1d4 base damage, bludgeoning unless the GM picks another type (R14); the card says so."
  ] },
  "STAGE PRESENCE": { extra: [
    "In Foundry: Social Leverage can be rolled with Perform (GM discretion).",
    "On a Success or better with Perform, the creature you choose is Fixated for 1 round (Graham, 9 December 2026: \"Should be fixated\")."
  ] },
  "STILL AS STONE": { extra: [
    "In Foundry: whenever Be Still applies, you also have advantage on saves against mental effects and resistance to mental damage, until the start of your next turn (Graham, 9 December 2026: \"a and c\")."
  ] },
  "SUBTLE BODY LANGUAGE": { extra: [
    "In Foundry: in an encounter, the first Signalling each round costs 1 AP; the card reminds you it is for a message of 3 words or fewer. An ally you signal who is flat-footed or surprised may attempt a Perception check to act (the GM sets the DC)."
  ] },
  "TACTICAL RETREAT": { extra: [
    "As Graham reworded it (9 December 2026): \"You can move away from an enemy as if using the Tumble (Acrobatics) action, using either your Culture skill or Warfare Lore specialist skill.\" The printed text said \"using your Culture skill modified by Warfare Lore\".",
    "In Foundry: Tumble is offered under Culture; Use asks Culture or your Warfare Lore and makes the Tumble with it. The card repeats the limit: out of a threatened area only, never through the enemy's space or into a threatened area."
  ] }
});

export const SCOPE_13 = Object.freeze([
  "ACROBATIC HERO", "ARTISTIC HERO", "ATHLETIC HERO", "BATTLEFIELD INTUITION", "BE STILL", "BRACE AGAINST", "CLIMBING HERO",
  "COALITION MASTER", "COMBAT ACROBAT", "CUNNING OBSERVER", "CULTURAL ADAPTATION", "CULTURAL HERO", "DECEPTIVE HERO",
  "DIPLOMATIC HERO", "EDUCATED EAR", "FALSE CENTRE", "FOCUSED HERO", "GRACEFUL", "INTIMIDATING HERO", "PERFORMING HERO",
  "POWERFUL", "QUICK SHEATH", "ROLL WITH IT", "ROPE MASTERY", "STAGE PRESENCE", "STILL AS STONE", "SUBTLE BODY LANGUAGE",
  "TACTICAL RETREAT"
]);

function generalFeat(printed) {
  const b = B12[printed];
  if (!b) throw new Error(`No feat "${printed}" in the book text.`);
  const spec = HERO_SKILLS[printed] ? heroSpec(printed) : SPECS_13[printed];
  if (!spec) throw new Error(`No spec for "${printed}".`);
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  if (b.prerequisites) parts.push(`**Prerequisites** ${b.prerequisites}`);
  parts.push(...b.text);
  return feat({
    name: featTitle(printed),
    category: "General",
    prerequisites: cleanPrerequisite(b.prerequisites),
    traits: trait(b.traitsLine),
    description: `${md(parts.join("\n\n"))}\n${italic(spec.extra)}`,
    flags: { eosBlock: "13", ...(spec.flags ?? {}) }
  });
}

export const FEATS_B13 = SCOPE_13.map(generalFeat);
