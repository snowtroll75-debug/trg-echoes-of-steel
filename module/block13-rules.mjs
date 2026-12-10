/**
 * Echoes of Steel — Block 13: the remaining general feats of Chapter 5. The
 * rules, pure: no Foundry.
 *
 * AS RULED BY GRAHAM, 9 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK13.md): the Hero feats
 * refund on a result that is not a Success or better; Educated Ear's ranks
 * are text only; Tactical Retreat with Culture or Warfare Lore; Still As
 * Stone gives advantage on saves against mental effects and resistance to
 * mental damage; Stage Presence's creature is Fixated; seams C1 and C2
 * (TRG Prime 3.721.33); and R1 to R15:
 *   R1  Graceful, Powerful: "any dice roll" is the d20;
 *   R2  …offered only on a check with a DC;
 *   R3  Battlefield Intuition's ladder: one AP cheaper, never below 1;
 *   R4  its ally's +1 is used on the next attack or save, or lapses in 1 minute;
 *   R5  Be Still: being pushed is not moving;
 *   R6  Brace Against: a push a check makes;
 *   R7  Coalition Master: a class bonus; any Diplomacy that raised an attitude;
 *   R8  Combat Acrobat: Stand is free as the next action after a successful
 *       Acrobatics action with the Movement trait;
 *   R9  Cultural Adaptation's observation lasts until removed;
 *   R10 False Centre's "no reactions" is a card line;
 *   R11 …Flat-Footed is the core's condition;
 *   R12 …"your first turn" is your first turn in the encounter;
 *   R13 Roll With It's free Jump or Tumble is the core's, at 0 AP;
 *   R14 Rope Mastery's 1d4 falls on each creature failing the barrier's save;
 *   R15 "X is a class skill" is gated when the feat is picked.
 */

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

export const SUCCESS_DEGREES = Object.freeze(["success", "critical", "heroic"]);
export const CRITICAL_DEGREES = Object.freeze(["critical", "heroic"]);
export const succeeded = (degree) => SUCCESS_DEGREES.includes(lower(degree));
export const critical = (degree) => CRITICAL_DEGREES.includes(lower(degree));

/* ---- the Hero feats: "is a class skill" (R15) ---- */

/** Feat → skill key, as the content builds them. */
export const HERO_FEATS = Object.freeze({
  "acrobatic hero": "acrobatics", "artistic hero": "artistry", "athletic hero": "athletics", "climbing hero": "climbing",
  "cultural hero": "culture", "deceptive hero": "deception", "diplomatic hero": "diplomacy", "focused hero": "mentalFocus",
  "intimidating hero": "intimidate", "performing hero": "perform"
});
const SKILL_LABELS = Object.freeze({
  acrobatics: "Acrobatics", artistry: "Artistry", athletics: "Athletics", climbing: "Climbing", culture: "Culture", deception: "Deception",
  diplomacy: "Diplomacy", mentalFocus: "Mental Focus", intimidate: "Intimidate", perform: "Perform"
});
/** Why the actor may not take the Hero feat: its skill is not a class skill. Null when it is, or the feat is not one. */
export function heroEligibility(featName, skills = {}) {
  const key = HERO_FEATS[lower(featName)];
  if (!key) return null;
  return skills?.[key]?.isClassSkill ? null : `${SKILL_LABELS[key]} must be a class skill`;
}

/* ---- Graceful, Powerful (R1, R2) ---- */

export const REROLL_FEATS = Object.freeze({ acrobatics: "Graceful", athletics: "Powerful" });
/**
 * May this skill check's d20 be rerolled? `{ feat }` or null. The feat's
 * skill, a result that is neither a Fumble nor a Blunder (a DC was met or
 * missed, so there is a result), a d20 of 10 or less, not already used this
 * turn (`usedKey` against `nowKey`).
 */
export function rerollOffer({ type = "", subject = "", degree = "", unmodified = null, has = () => false, usedKey = "", nowKey = "" } = {}) {
  if (type !== "skill") return null;
  const feat = REROLL_FEATS[subject];
  if (!feat || !has(feat)) return null;
  if (!degree || ["fumble", "blunder"].includes(lower(degree))) return null;
  const die = Number(unmodified);
  if (!Number.isFinite(die) || die > 10) return null;
  if (nowKey && usedKey === nowKey) return null;
  return { feat };
}

/** A key for "this turn": the combat, round and turn, or the second out of one (R: once a turn). */
export function turnKey(combat = null, worldTime = 0) {
  if (combat?.started) return `${combat.id}:${whole(combat.round)}:${whole(combat.turn)}`;
  return `t:${Math.floor(whole(worldTime) / 6)}`;
}
/** A key for "this round", for Quick Sheath and Subtle Body Language. */
export function roundKey(combat = null) {
  return combat?.started ? `${combat.id}:${whole(combat.round)}` : "";
}

/* ---- Battlefield Intuition (R3, R4) ---- */

/** Tactical Awareness's ladder, one AP cheaper, never below 1 (the 1 minute rung is not AP). */
export function cheaperLadder(ladder) {
  const options = (ladder?.options ?? []).map((o) => {
    const ap = /^\d+$/.test(String(o.apCost)) ? Math.max(1, Number(o.apCost) - 1) : null;
    return ap === null ? { ...o } : { ...o, apCost: String(ap), label: `${ap} AP` };
  });
  return { ...ladder, options, hint: "Battlefield Intuition: each AP rung costs 1 AP less (never below 1)." };
}
/** The ally's share: +1 circumstance, once, on an attack or a save. */
export const INSIGHT_ROW = Object.freeze({ kind: "modifier", value: 1, type: "circumstance", label: "Battlefield Intuition", scope: "your next attack or saving throw", auto: true, oneShot: true });
export const INSIGHT_SECONDS = 60;

/* ---- Be Still, Still As Stone (R5) ---- */

/** Feet moved this turn from the core's movement pools (`flags.trg-prime.movementPools`). A push is not in them. */
export function movedFeet(pools = {}) {
  return Object.values(pools ?? {}).reduce((sum, p) => sum + Math.max(0, Number(p?.movedFeet) || 0), 0);
}
export const BE_STILL_ROW = Object.freeze({ kind: "modifier", value: 1, type: "circumstance", label: "Be Still", scope: "Will saves", auto: true, when: Object.freeze({ checkTypes: ["save"], subjects: ["will"] }) });
export const STILL_AS_STONE_ROW = Object.freeze({ kind: "advantage", label: "Still As Stone", scope: "saves against mental effects", auto: true, when: Object.freeze({ checkTypes: ["save"], traits: ["mental"] }) });

/* ---- Brace Against (R6) ---- */

/** "If your result exceeds the attacker's check result". */
export const braceHolds = (yours, theirs) => Number.isFinite(Number(yours)) && Number.isFinite(Number(theirs)) && Number(yours) > Number(theirs);
/**
 * The DC the Weightlifting check is rolled against (0.20.1): one more than
 * the attacker's total, so the card's Success is exactly "exceeds". It was
 * rolled with no DC and the card read "Awaiting Difficulty".
 */
export const braceDC = (theirs) => Number.isFinite(Number(theirs)) && theirs !== null && theirs !== "" ? Math.trunc(Number(theirs)) + 1 : null;

/* ---- Coalition Master (R7) ---- */

/** The attitude rungs, worst first (the core's ladder). */
export const ATTITUDES = Object.freeze(["hostile", "unfriendly", "indifferent", "friendly", "helpful"]);
/** Did Diplomacy improve the attitude of an NPC that was not hostile? */
export function coalitionEarned({ skill = "", degree = "", before = "", after = "" } = {}) {
  if (lower(skill) !== "diplomacy" || !succeeded(degree)) return false;
  const b = ATTITUDES.indexOf(lower(before));
  const a = ATTITUDES.indexOf(lower(after));
  return b > 0 && a > b;
}
/** The class bonus on Diplomacy checks aimed at the NPCs remembered. */
export function coalitionRow(uuids = []) {
  const list = [...new Set((uuids ?? []).map(String).filter(Boolean))];
  if (!list.length) return null;
  return { kind: "modifier", valueFrom: "classBonus", type: "class", label: "Coalition Master", scope: "Diplomacy checks with an NPC whose attitude you improved", auto: true, when: { checkTypes: ["skill"], subjects: ["diplomacy"], targetUuids: list } };
}

/* ---- Combat Acrobat (R8) ---- */

/** A successful Acrobatics action with the Movement trait. */
export function acrobaticMovement({ action = {}, skill = "", degree = "" } = {}) {
  const used = lower(skill) || lower((action.skills ?? [])[0]);
  const traits = String(action.traits ?? "").split(",").map(lower);
  return used === "acrobatics" && traits.includes("movement") && succeeded(degree);
}

/* ---- False Centre (R10–R12) ---- */

export function falseCentreResult(degree) {
  const d = lower(degree);
  if (critical(d)) return { flatFooted: true, noReactions: true, dbPenalty: 0 };
  if (d === "success") return { flatFooted: true, noReactions: false, dbPenalty: 0 };
  if (d === "fumble" || d === "blunder") return { flatFooted: false, noReactions: false, dbPenalty: -1 };
  return { flatFooted: false, noReactions: false, dbPenalty: 0 };
}
/** The −1 DB against the target's attacks (the core's defence-DC rows, scoped to it). */
export function falseCentreDB(targetUuid) {
  return { dc: "defence", value: -1, type: "untyped", label: "False Centre (Fumble)", scope: "against the creature you tried to bait", when: { sourceUuids: [String(targetUuid)] } };
}

/* ---- Quick Sheath (C1), Subtle Body Language ---- */

/** A free Sheathe/Stow of a weapon, once a round in an encounter. */
export function quickSheathFree({ actionKey = "", heldChange = null, used = "", now = "" } = {}) {
  return actionKey === "interact" && Boolean(heldChange?.item) && heldChange.equip === false
    && lower(heldChange.item.type) === "weapon" && Boolean(now) && used !== now;
}
/** Signalling at 1 AP, once a round in an encounter. */
export const signallingCheap = ({ actionKey = "", used = "", now = "" } = {}) => actionKey === "signalling" && Boolean(now) && used !== now;

/* ---- Roll With It (R13) ---- */

export const ROLL_WITH_IT_CHOICES = Object.freeze([["move", "Move 10 feet (provokes nothing)"], ["highJump", "High Jump (Athletics), 0 AP"], ["longJump", "Long Jump (Athletics), 0 AP"], ["tumble", "Tumble (Acrobatics), 0 AP"]]);

/* ---- Rope Mastery (R14) ---- */

export const ROPE_MASTERY_LINE = "<strong>Rope Mastery</strong>: if this Anchor Toss made a barrier, each creature that fails its Reflex save also takes <strong>1d4</strong> base damage (bludgeoning unless the GM picks another type).";

/* ---- Tactical Retreat ---- */

export const TACTICAL_RETREAT_LINE = "<strong>Tactical Retreat</strong>: only to move out of a threatened area — not through the enemy's space, and not into a threatened area.";
/** The skills the Tumble may be made with: Culture, and the actor's Warfare Lore specialist skills. */
export function retreatSkills(specialists = {}) {
  const out = [["culture", "Culture"]];
  for (const [key, s] of Object.entries(specialists ?? {})) {
    const label = String(s?.label ?? key);
    if (/warfare/i.test(label) || /warfare/i.test(key)) out.push([`specialist:${key}`, label]);
  }
  return out;
}
