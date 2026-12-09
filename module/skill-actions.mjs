/**
 * Echoes of Steel — Chapter 4, Skills & Actions (V1.3): the skill actions
 * that roll a skill check, in the shape TRG Prime's own SKILL_ACTIONS holds,
 * registered through `api.registerSkillActions`.
 *
 * BOOK TEXT IS THE BOOK'S. Descriptions, requirements, triggers and result
 * rows come from module/block2-text.mjs, which tools/content/
 * extract-book-block2.py cuts from the V1.3 text (and, for Diagnose, from the
 * text Graham supplied on 30 November 2026). Nothing below retypes a rule;
 * verify-block2 holds every row against a fresh extraction.
 *
 * AS RULED BY GRAHAM ON 30 NOVEMBER 2026 ("Yes to all",
 * docs/ECHOES_OF_STEEL_BLOCK2_AUDIT.md):
 *   B2-1  a result row the book does not print reads "No effect."; a Heroic
 *         reads the Critical row and a Blunder the Fumble row.
 *   B2-2  a Bonus Check result below zero counts as 0.
 *   B2-3  Fatigue Trance, Clarifying Insight and Momentum Charge are rolled
 *         against your own Level DC.
 *   B2-4  "Rank 1", "Ranks 5": the ranks the action needs (`minRank`).
 *   B2-5  the book's MOVE trait is the core's Movement.
 *   B2-6  "(TRAINED)": at least 1 rank.
 *
 * `outcomesApplied: true` on every one: module/block2-automations.mjs applies
 * each row itself, so the system's generic outcome readers leave the text
 * alone.
 *
 * NOT HERE: Change Grip, the two default stances and Dirty Trick. They belong
 * to no skill and are in module/basic-actions.mjs.
 */
import { BOOK_CH4 } from "./block2-text.mjs";
import { cheaperLadder } from "./block13-rules.mjs";

/** The skills Recall Knowledge may be rolled with (core, Chapter 4). */
export const RECALL_SKILLS = Object.freeze(["arcana", "artistry", "crafting", "culture", "linguistics", "medicine", "nature", "occultism", "planes", "religion"]);

/** Ruling B2-1. */
export const NO_EFFECT = "No effect.";

const DEGREE_KEYS = Object.freeze(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"]);

/** The book's rows, with "No effect." where it prints none (heroic and blunder left to the core's fallback). */
export function bookOutcomes(key) {
  const printed = BOOK_CH4[key]?.outcomes ?? {};
  const out = {};
  for (const d of DEGREE_KEYS) {
    if (printed[d]) out[d] = printed[d];
    else if (d === "heroic" || d === "blunder") out[d] = "";
    else out[d] = NO_EFFECT;
  }
  return out;
}

/** The Bonus Check table worked out (ruling B2-2: negatives count as 0). */
export function bonusCheckOutcomes(what) {
  return {
    heroic: `Bonus Check 4: a circumstance bonus of 4 ${what}.`,
    critical: `Bonus Check 3: a circumstance bonus of 3 ${what}.`,
    success: `Bonus Check 2: a circumstance bonus of 2 ${what}.`,
    partial: `Bonus Check 1: a circumstance bonus of 1 ${what}.`,
    failure: "Bonus Check 0: no bonus.",
    fumble: "Bonus Check −1, treated as 0: no bonus.",
    blunder: "Bonus Check −2, treated as 0: no bonus."
  };
}

const text = (key) => (BOOK_CH4[key]?.description ?? []).join("\n\n");
const meta = (key, label) => {
  const line = (BOOK_CH4[key]?.meta ?? []).find((m) => m.startsWith(`${label} `));
  return line ? line.slice(label.length + 1) : "";
};

const rung = (key, label, modifier, apCost) => ({ key, label, modifier, apCost });

/** Diagnose: the time taken. "Rapid diagnosis (3 AP) +4" to the DC is −4 to the check. */
export const DIAGNOSE_LADDER = Object.freeze({
  options: [rung("minute", "1 minute", 0, "1 minute"), rung("rapid", "Rapid diagnosis: 3 AP", -4, "3")],
  defaultKey: "minute",
  hint: "How long do you spend? A rapid diagnosis raises the DC by 4, applied to the check as −4."
});
/** "If you possess the Battle Medic feat, you may instead perform this action for 3 AP without increasing the DC, or for 1 AP by increasing the DC by +4." */
export const DIAGNOSE_BATTLE_MEDIC_LADDER = Object.freeze({
  options: [rung("minute", "1 minute", 0, "1 minute"), rung("medic3", "Battle Medic: 3 AP", 0, "3"), rung("medic1", "Battle Medic: 1 AP", -4, "1")],
  defaultKey: "minute",
  hint: "How long do you spend? Battle Medic: 3 AP at no increase, or 1 AP with the DC raised by 4 (applied to the check as −4)."
});

/** Tactics: "You may increase the DC of the check in increments of +2, each time granting the modifier to a new ally." */
export const TACTICS_MAX_ALLIES = 6;
export const TACTICS_LADDER = Object.freeze({
  options: Array.from({ length: TACTICS_MAX_ALLIES }, (_, i) => rung(`allies${i + 1}`, i === 0 ? "1 ally" : `${i + 1} allies`, -2 * i, "3")),
  defaultKey: "allies1",
  rowLabel: "Allies commanded",
  title: "Tactics — allies commanded",
  hint: "How many allies gain the modifier? Each ally after the first raises the DC by 2, applied to the check as −2."
});

/**
 * Momentum Charge: "1d6 secondary bludgeoning damage for every 20 feet you
 * moved towards the target, up to a maximum of 3d6." The distance is asked
 * once the check is rolled (it does not change the check).
 */
export const MOMENTUM_DICE = Object.freeze({ feet20: 1, feet40: 2, feet60: 3 });
export const MOMENTUM_CHOICES = Object.freeze([
  { key: "feet20", label: "20 feet (+1d6)" },
  { key: "feet40", label: "40 feet (+2d6)" },
  { key: "feet60", label: "60 feet or more (+3d6)" }
]);

const base = (key, o) => ({
  key,
  checkType: "skill",
  outcomesApplied: true,
  description: text(key),
  ...o
});

/** Tactical Awareness: "1 AP -5, 2 AP -2, 1 minute +2". */
export const TACTICAL_AWARENESS_LADDER = Object.freeze({
  options: [rung("ap3", "3 AP", 0, "3"), rung("ap1", "1 AP", -5, "1"), rung("ap2", "2 AP", -2, "2"), rung("minute", "1 minute", 2, "1 minute")],
  defaultKey: "ap3"
});

export const SKILL_ACTIONS = Object.freeze([
  base("socialLeverage", {
    name: "Social Leverage",
    skills: [...RECALL_SKILLS],
    traits: "Visual",
    apCost: "10 minutes",
    minRank: 1,
    against: "levelDC",
    requirements: "Trained: at least 1 rank in the skill used (the skill Recall Knowledge would use for the creature).",
    timeLadder: {
      options: [rung("tenMinutes", "10 minutes", 0, "10 minutes"), rung("round", "1 round", -5, "1 round"), rung("minute", "1 minute", -2, "1 minute"), rung("hour", "1 hour", 2, "1 hour")],
      defaultKey: "tenMinutes"
    },
    outcomes: bookOutcomes("socialLeverage")
  }),
  base("tactics", {
    name: "Tactics",
    skills: [...RECALL_SKILLS],
    traits: "Auditory, Concentrate",
    apCost: "3",
    minRank: 1,
    against: "levelDC",
    requirements: "Trained: at least 1 rank in the skill used (the skill Recall Knowledge would use for the creature). Target the creature first.",
    timeLadder: TACTICS_LADDER,
    outcomes: bonusCheckOutcomes("to each chosen ally's Attack checks or DB against the targeted creature, until the start of your next turn")
  }),
  base("diving", {
    name: "Diving", skills: ["acrobatics"], traits: "Movement", apCost: "1", minRank: 1, against: "none",
    requirements: "Rank 1.", outcomes: bookOutcomes("diving")
  }),
  base("quickFeet", {
    name: "Quick Feet", skills: ["acrobatics"], traits: "Flourish, Movement", apCost: "1", minRank: 1, against: "fixed", fixedDC: 20,
    requirements: "Rank 1.", outcomes: bookOutcomes("quickFeet")
  }),
  base("rollingOut", {
    name: "Rolling Out", skills: ["acrobatics"], traits: "Flourish, Movement", apCost: "1", minRank: 1, against: "none",
    requirements: "Rank 1.", outcomes: bookOutcomes("rollingOut")
  }),
  base("momentumCharge", {
    // THE STRIKE IS THE ATTACK AND THE 1 AP (ruling B2-16; found live in 0.3.0).
    // With the book's Attack trait on this Athletics check the system counted
    // the action as an attack, and then the Strike as a second one at −5 and
    // another 1 AP. The trait and the cost are the Strike's: the check carries
    // neither, and the attempt hook prints it as costing nothing by itself.
    name: "Momentum Charge", skills: ["athletics"], traits: "", apCost: "1", minRank: 5, against: "selfLevelDC",
    requirements: `Ranks 5. ${meta("momentumCharge", "Requirements")} Attack: the Strike this action makes carries the trait, the 1 AP and the multiple attack penalty.`,
    outcomes: bonusCheckOutcomes("to the melee Strike this action makes")
  }),
  base("weightlifting", {
    name: "Weightlifting", skills: ["athletics"], traits: "Movement", apCost: "1", against: "none",
    outcomes: bookOutcomes("weightlifting")
  }),
  base("anchorToss", {
    name: "Anchor Toss", skills: ["climbing"], traits: "Attack", apCost: "2", minRank: 5, against: "none",
    requirements: `Ranks 5. ${meta("anchorToss", "Requirements")}`,
    outcomes: { heroic: "", critical: "", success: "", partial: "", failure: "", fumble: "", blunder: "" }
  }),
  base("swinging", {
    name: "Swinging", skills: ["climbing"], traits: "Movement", apCost: "1", minRank: 1, against: "none",
    requirements: "Rank 1.", outcomes: bookOutcomes("swinging")
  }),
  base("coalitionBuilder", {
    name: "Coalition Builder", skills: ["diplomacy"], traits: "Auditory, Concentrate, Emotion, Linguistic", apCost: "Varies", minRank: 5, against: "none",
    requirements: "Ranks 5.", outcomes: bookOutcomes("coalitionBuilder")
  }),
  base("strategicConcession", {
    name: "Strategic Concession", skills: ["diplomacy"], traits: "Auditory, Concentrate, Emotion, Linguistic", apCost: "Varies", minRank: 4, against: "none",
    requirements: "Ranks 4.", outcomes: bookOutcomes("strategicConcession")
  }),
  base("lipReading", {
    name: "Lip Reading", skills: ["linguistics"], traits: "Concentrate, Linguistic, Visual", apCost: "Free", against: "fixed", fixedDC: 20,
    requirements: "You must be able to speak the language that is being spoken.", outcomes: bookOutcomes("lipReading")
  }),
  base("signalling", {
    name: "Signalling", skills: ["linguistics"], traits: "Visual", apCost: "Varies", against: "fixed", fixedDC: 20,
    outcomes: bookOutcomes("signalling")
  }),
  base("guidedInstruction", {
    name: "Guided Instruction", skills: ["linguistics"], traits: "Secret", apCost: "Varies", minRank: 1, against: "none",
    requirements: `${meta("guidedInstruction", "Prerequisites")}. The Realistic Language Learning rules are in use.`,
    outcomes: bookOutcomes("guidedInstruction")
  }),
  base("immersiveAdaptation", {
    name: "Immersive Adaptation", skills: ["linguistics"], traits: "Secret", apCost: "Varies", minRank: 2, against: "none",
    requirements: `${meta("immersiveAdaptation", "Prerequisites")}. The Realistic Language Learning rules are in use.`,
    outcomes: bookOutcomes("immersiveAdaptation")
  }),
  base("diagnose", {
    name: "Diagnose", skills: ["medicine"], traits: "Concentrate, Secret", apCost: "1 minute", minRank: 1, against: "none",
    requirements: "Ranks 1. Target the creature first. The base DC is 20; the GM adds the circumstances.",
    timeLadder: DIAGNOSE_LADDER,
    timeLadderByFeat: { "Battle Medic": DIAGNOSE_BATTLE_MEDIC_LADDER },
    outcomes: bookOutcomes("diagnose")
  }),
  base("fatigueTrance", {
    name: "Fatigue Trance", skills: ["meditation"], traits: "Concentrate, Mental", apCost: "30 minutes", minRank: 1, against: "selfLevelDC",
    requirements: "Ranks 1.", outcomes: bookOutcomes("fatigueTrance")
  }),
  base("clarifyingInsight", {
    name: "Clarifying Insight", skills: ["mentalFocus"], traits: "Concentrate, Mental", apCost: "3", minRank: 3, against: "selfLevelDC",
    requirements: "Ranks 3.",
    outcomes: bonusCheckOutcomes("to your next Recall Knowledge check made within 1 minute")
  }),
  base("rageChanneling", {
    name: "Rage Channeling", skills: ["mentalFocus"], traits: "Concentrate, Mental, Rage", apCost: "Reaction", minRank: 5, against: "fixed", fixedDC: 20,
    requirements: "Ranks 5. You are raging.",
    trigger: meta("rageChanneling", "Trigger"),
    outcomes: bookOutcomes("rageChanneling")
  }),
  base("tacticalAwareness", {
    name: "Tactical Awareness", skills: ["perception"], traits: "Concentrate", apCost: "3", against: "none",
    timeLadder: TACTICAL_AWARENESS_LADDER,
    // Battlefield Intuition (Block 13; Graham's R3, 9 December 2026): "reduce the AP cost … by 1 (min 1 AP)".
    timeLadderByFeat: { "Battlefield Intuition": cheaperLadder(TACTICAL_AWARENESS_LADDER) },
    outcomes: bookOutcomes("tacticalAwareness")
  })
]);

export const SKILL_ACTION_KEYS = Object.freeze(SKILL_ACTIONS.map((a) => a.key));

/** The core's Medicine actions a Diagnose result bears on (Graham, 30 November 2026: "Yes"). */
export const TREAT_ACTIONS = Object.freeze(["firstAid", "resuscitation", "treatDisease", "treatInjury", "treatToxin", "treatWounds"]);
