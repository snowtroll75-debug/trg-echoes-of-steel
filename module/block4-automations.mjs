/**
 * Echoes of Steel — Block 4: the Bravo and the Warlord (Chapter 3).
 *
 * AS RULED BY GRAHAM, 3 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-03_BLOCK4.md):
 *   - one Focus use serves every Signature Act, reactions included;
 *   - the Mental Focus Refocus action does not restore it; Perform (Battle
 *     Performer) and the three 0 AP methods do;
 *   - "3 or more levels lower" is read by Effective Level; "disable" is 0 Hit
 *     Points, unconscious or dead; the GM may decline an offer;
 *   - Bravo Weapon Training is +1 at 5th, +2 at 9th, +3 at 13th, +4 at 17th;
 *   - Daring Dash does not provoke; Distracted lasts to the end of the
 *     Distracted creature's next turn;
 *   - a Warlord regains 1 conviction when an encounter begins;
 *   - Commanding Skill is a class bonus and stacks (Core Rulebook, Appendix 1);
 *   - Commanding Presence's Attack-or-Auditory restriction is a reminder.
 *
 * SINCE 0.6.0 (TRG Prime 3.721.9; Graham, 4 December 2026: "Yes to all"):
 * Mocking Feint's step, Deadly Reversal's raise, Dramatic Flare's die,
 * Showstopper's flat-footed, En Garde's attack of opportunity, Perfect Parry
 * and Blade Diversion go through the core's own seams, not a card for the GM.
 *
 * The decisions are pure functions at the top, run by tools/verify-block4.mjs.
 * The Foundry glue below them calls the system's own engines and nothing else.
 */
import { BOOK_B4 } from "./block4-text.mjs";
import { REFOCUS_TEXT, ENCOURAGE_AID } from "./block4-core-text.mjs";
import { SOCKET, SOURCE_FLAG, UNTIL_TURN_OF_FLAG, UNTIL_TURN_END_OF_FLAG, endsAtTurnOf } from "./block2-automations.mjs";
import { offerUserId } from "./block3-automations.mjs";

const MODULE_ID = "trg-echoes-of-steel";
const SYSTEM_ID = "trg-prime";

/* ------------------------------------------------------------------ */
/* The actions the module registers                                     */
/* ------------------------------------------------------------------ */

const act = (name) => BOOK_B4.acts[name];
const outcomes = (name) => ({ heroic: "", critical: "", success: "", partial: "", failure: "", fumble: "", blunder: "", ...act(name).outcomes });

/** Showstopper: "Make a Perform check vs. their Will DC". Rolled from the act's Use button. */
export const SHOWSTOPPER_ACTION = Object.freeze({
  key: "showstopper", name: "Showstopper", skills: ["perform"], traits: "Auditory, Mental, Visual",
  apCost: "1", checkType: "skill", against: "willDC", minRank: 0,
  requirements: "You are a Bravo using the Showstopper Signature Act (press Use on it, with the creature targeted).",
  description: act("Showstopper").text.join("\n\n"),
  outcomes: Object.freeze(outcomes("Showstopper")), outcomesApplied: true
});

/** Bravura Surge: "Make a level based Perform check". Rolled from the act's Use button. */
export const BRAVURA_ACTION = Object.freeze({
  key: "bravuraSurge", name: "Bravura Surge", skills: ["perform"], traits: "Auditory, Mental, Visual",
  apCost: "1", checkType: "skill", against: "selfLevelDC", minRank: 0,
  requirements: "You are a Bravo of 17th level using the Bravura Surge Signature Act (press Use on it).",
  description: act("Bravura Surge").text.join("\n\n"),
  outcomes: Object.freeze(outcomes("Bravura Surge")), outcomesApplied: true
});

/**
 * Battle Performer: "You may use the Perform skill in place of Mental Focus
 * to Refocus." Refocus's own action, with Perform: its cost, DC and results
 * are the core's, copied by tools/content/extract-core-block4.mjs and checked
 * against the core by the harness.
 */
export const BATTLE_PERFORMER_ACTION = Object.freeze({
  key: "battlePerformer", name: "Battle Performer (Refocus)", skills: ["perform"], traits: REFOCUS_TEXT.traits,
  apCost: REFOCUS_TEXT.apCost, checkType: "skill", against: REFOCUS_TEXT.against, minRank: 0,
  requirements: "You are a Bravo and your Signature Act is spent. This restores your Signature Act only.",
  description: REFOCUS_TEXT.description,
  outcomes: Object.freeze({ ...REFOCUS_TEXT.outcomes }), outcomesApplied: true
});

/**
 * Strategic Mind: "when making Aid checks to assist an ally that you have
 * studied (using Study Target), you may use an Encourage (Diplomacy) check in
 * place of the usual skill required by the Aid check".
 *
 * Graham, 4 December 2026: "An aid check is made against the same DC that the
 * character being assisted is facing. So the GM would assign." Hence no DC of
 * its own: the roll dialog's DC is set to the one the ally faces. The result
 * is read on the Bonus Check Table, as every Aid is.
 */
const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
const aidRow = (key) => {
  const n = Number(ENCOURAGE_AID.bonusCheck[key] ?? 0);
  return n ? `Your ally gains a ${signed(n)} circumstance ${n > 0 ? "bonus" : "penalty"} on the check you are aiding.` : "Your aid makes no difference.";
};
export const STRATEGIC_AID_ACTION = Object.freeze({
  key: "strategicAid", name: "Aid (Strategic Mind)", skills: ["diplomacy"], traits: ENCOURAGE_AID.traits,
  apCost: "1", checkType: "skill", against: "none", minRank: 0, bonusCheck: true,
  requirements: "You are a Warlord of 2nd level aiding an ally you have studied with Study Target (press Use on Strategic Mind, with the ally targeted). Set the DC to the one the ally faces.",
  description: "An Encourage (Diplomacy) check in place of the usual skill an Aid check needs, made against the same DC as the check of the ally you are assisting (the GM sets it). The result is read on the Bonus Check Table and given to that check.",
  outcomes: Object.freeze(Object.fromEntries(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map((k) => [k, aidRow(k)]))),
  outcomesApplied: true
});

export const BLOCK4_ACTIONS = Object.freeze([SHOWSTOPPER_ACTION, BRAVURA_ACTION, BATTLE_PERFORMER_ACTION, STRATEGIC_AID_ACTION]);

/* ------------------------------------------------------------------ */
/* The acts                                                             */
/* ------------------------------------------------------------------ */

/** Each act: the AP it costs (0 for a reaction), and whether it is a reaction. */
export const ACTS = Object.freeze({
  "Daring Dash": { ap: 1, reaction: false },
  "Dramatic Flare": { ap: 0, reaction: true },
  "En Garde": { ap: 1, reaction: false },
  "Riposte Flourish": { ap: 0, reaction: true },
  "Showstopper": { ap: 1, reaction: false, rolled: "showstopper" },
  "Acrobatic Blitz": { ap: 2, reaction: false },
  "Blade Diversion": { ap: 0, reaction: true },
  "Mocking Feint": { ap: 1, reaction: false, rolled: "feint" },
  "Bravura Surge": { ap: 1, reaction: false, rolled: "bravuraSurge" },
  "Deadly Reversal": { ap: 0, reaction: true },
  "Perfect Parry": { ap: 0, reaction: true }
});

/** What the book prints for an act's cost: "Action 1 AP", "Action 2 AP" or "Action R; Trigger …". */
export function printedCost(meta) {
  const m = /^Action (\d+) AP$/.exec(String(meta ?? "").trim());
  if (m) return { ap: Number(m[1]), reaction: false };
  if (/^Action R; Trigger /.test(String(meta ?? "").trim())) return { ap: 0, reaction: true };
  return null;
}

/* ------------------------------------------------------------------ */
/* Pure decisions                                                       */
/* ------------------------------------------------------------------ */

const lower = (v) => String(v ?? "").trim().toLowerCase();
const traitSet = (traits) => new Set((Array.isArray(traits) ? traits : String(traits ?? "").split(",")).map(lower).filter(Boolean));
const whole = (v) => Math.trunc(Number(v) || 0);

/** "an Agile or Finesse weapon". */
export function isAgileOrFinesse(traits) {
  const set = traitSet(traits);
  return set.has("agile") || set.has("finesse");
}

/** Bravo Weapon Training's bonus at a level: +1 at 5th, +2 at 9th, +3 at 13th, +4 at 17th; none before 5th. */
export function weaponTrainingBonus(level) {
  const l = whole(level);
  return l < 5 ? 0 : Math.min(4, 1 + Math.floor((l - 5) / 4));
}

/**
 * Bravo Weapon Training, as the core's weapon enhancement (`fn(weapon, actor)`,
 * asked at the attack's rows and the damage formula): "a +1-class bonus on
 * attack and damage rolls with Agile or Finesse melee weapons".
 *
 * A conditional cannot do this: the core's attack roll does not carry the
 * weapon's traits (found live, 4 December 2026). The damage is given as the
 * enhancement's always-added kind: class bonuses from different sources stack
 * (Core Rulebook, Appendix 1), so nothing it should lose to is lost.
 */
export function weaponTrainingFor(weapon, actor) {
  const has = Array.from(actor?.items ?? []).some((i) => i?.type === "ability" && lower(i.name) === "bravo weapon training");
  if (!has || weapon?.type !== "weapon") return null;
  const bonus = weaponTrainingBonus(actor?.system?.identity?.level);
  if (bonus <= 0 || lower(weapon.system?.attackMode) !== "melee" || !isAgileOrFinesse(weapon.system?.traits)) return null;
  return { label: "Bravo Weapon Training", attack: bonus, attackType: "class", damage: bonus, damageType: "untyped" };
}

/**
 * "any Agile or Finesse weapon that you wield gains the Keen trait" (ruled:
 * from 5th level, ranged ones included): the ids of the character's own.
 */
export function keenWeaponIds(items, level) {
  if (weaponTrainingBonus(level) <= 0) return [];
  return Array.from(items ?? []).filter((i) => i?.type === "weapon" && isAgileOrFinesse(i.system?.traits)).map((i) => String(i.id ?? i._id)).sort();
}

/**
 * Nimble: "while wearing light or no armour". Worn medium or heavy armour
 * switches it off. A piece from the core's Other table (helmets, greaves,
 * bracers) counts by the tier the core gives it: `heavierPieces` is the
 * medium and heavy names from its OTHER_ARMOUR_TIERS.
 */
export function nimbleApplies(items, heavierPieces = []) {
  const heavier = new Set(Array.from(heavierPieces ?? []).map(lower));
  return !Array.from(items ?? []).some((i) => {
    if (i?.type !== "armour" || i.system?.equipped !== true) return false;
    const category = lower(i.system?.category);
    if (category === "other") return heavier.has(lower(i.name));
    return !["", "light"].includes(category);
  });
}

/**
 * Warlord's Resolve: "increase both your conviction pool and conviction
 * points". When the pool's share grows, the points grow by as much, never
 * past the new maximum; when it shrinks the points are only capped.
 */
export function convictionAfterPoolChange({ value = 0, max = 0, oldPool = 0, newPool = 0 } = {}) {
  const newMax = Math.max(0, whole(max) - whole(oldPool) + whole(newPool));
  const gained = Math.max(0, whole(newPool) - whole(oldPool));
  return Math.min(newMax, Math.max(0, whole(value)) + gained);
}

const SEVERITY = Object.freeze({ minor: 1, serious: 2, deadly: 3 });

/**
 * Which 0 AP method a resolved Strike opens, if any.
 *
 * Critical Hit: "a critical hit with a minimum severity of serious using an
 * Agile or Finesse weapon". Killing Blow: "You kill or disable a creature
 * with an Agile or Finesse weapon" (ruled: 0 Hit Points, unconscious or dead).
 * Neither against a target that is "helpless, unaware or a creature that is 3
 * or more levels lower than you" (ruled: by Effective Level; "unaware" is the
 * GM's to decline).
 *
 * @returns {{method: "criticalHit"|"killingBlow"}|{refused: string}|null}
 */
export function strikeRefocus({ hits = false, critical = null, weaponTraits = "", targetDown = false, targetHelpless = false, targetEL = null, level = 0 } = {}) {
  if (!hits || !isAgileOrFinesse(weaponTraits)) return null;
  const crit = (SEVERITY[lower(critical)] ?? 0) >= SEVERITY.serious;
  if (!crit && !targetDown) return null;
  if (targetHelpless) return { refused: "the target is helpless" };
  if (Number.isFinite(Number(targetEL)) && targetEL !== null && whole(targetEL) <= whole(level) - 3) return { refused: `the target's Effective Level (${whole(targetEL)}) is 3 or more below your level` };
  return { method: crit ? "criticalHit" : "killingBlow" };
}

/** "disable": 0 Hit Points or below, unconscious, dying or dead. */
export function isDown({ hp = null, conditions = [] } = {}) {
  if (hp !== null && Number.isFinite(Number(hp)) && Number(hp) <= 0) return true;
  const set = traitSet(conditions);
  return ["unconscious", "dying", "dead"].some((c) => set.has(c));
}

/** Showstopper, by degree. No Partial or Failure row is printed: nothing happens. */
export function showstopperPlan(degree) {
  const d = lower(degree);
  if (d === "heroic") return { flatFooted: "endOfNextTurn", distracted: true, backfire: false, attackFumble: false };
  if (d === "critical") return { flatFooted: "startOfNextTurn", distracted: true, backfire: false, attackFumble: false };
  if (d === "success") return { flatFooted: "startOfNextTurn", distracted: false, backfire: false, attackFumble: false };
  if (d === "fumble") return { flatFooted: null, distracted: false, backfire: true, attackFumble: false };
  if (d === "blunder") return { flatFooted: null, distracted: false, backfire: true, attackFumble: true };
  return { flatFooted: null, distracted: false, backfire: false, attackFumble: false };
}

/** Bravura Surge's luck bonus, by degree. */
export function bravuraBonus(degree) {
  return { heroic: 3, critical: 2, success: 1 }[lower(degree)] ?? 0;
}

/** Deadly Reversal: "A normal hit is treated as Minor critical, a Minor critical as a Serious and a Serious as a Deadly. A deadly crit gains a +10 modifier." */
export function deadlyReversalStep(severity) {
  const s = lower(severity);
  if (s === "minor") return "a Serious critical";
  if (s === "serious") return "a Deadly critical";
  if (s === "deadly") return "a Deadly critical with +10 on its injury roll";
  return "a Minor critical";
}

/** Perfect Parry: "This act may only be used once per minute." */
export function perfectParryRefusal(lastUsed, now) {
  if (lastUsed === null || lastUsed === undefined) return null;
  const left = whole(lastUsed) + 60 - whole(now);
  return left > 0 ? `used ${60 - left} seconds ago; once per minute` : null;
}

/** Strategic Mind: "an ally that you have studied (using Study Target)": the core's studied-target list holds them by actor id. */
export function hasStudied(studied, allyId) {
  const id = String(allyId ?? "");
  return Boolean(id) && Array.from(studied ?? []).some((e) => e?.type === "creature" && String(e.id ?? "") === id);
}

/** The Bonus Check Table, as the core prints it: what the aided check gains (a Fumble or Blunder hinders it). */
export function aidBonus(degree) {
  return Number(ENCOURAGE_AID.bonusCheck[lower(degree)] ?? 0);
}

/** The aid, on the ally: a circumstance row on their next check, of either sign. */
export function strategicAidEffect(warlord, value, expiry = {}, system = {}) {
  const n = whole(value);
  return fx("strategicAid", `Aid from ${warlord.name}`, `${signed(n)} circumstance on the check ${warlord.name} is aiding.`, {
    conditionals: [{ kind: "modifier", value: n, type: "circumstance", label: `Aid (${warlord.name}, Strategic Mind)`, scope: "The check being aided", auto: true, oneShot: true, always: true, when: {} }],
    ...system
  }, expiry);
}

/** Rallying Cry: "a status bonus … equal to your Class Bonus -1". */
export function rallyingCryBonus(classBonus) {
  return Math.max(0, whole(classBonus) - 1);
}

/** Warlord's Resolve: "increase both your conviction pool and conviction points by an amount equal to your Charisma". */
export function warlordPool(charisma) {
  return Math.max(0, whole(charisma));
}

/** A point of conviction regained: never above the pool. */
export function convictionAfterRegain(value, max) {
  return Math.min(Math.max(0, whole(max)), Math.max(0, whole(value)) + 1);
}

/** An open-ended d6: "if a 6 is rolled, you continue to roll until a result other than a 6 is rolled and all of the additional rolls together". */
export function openEndedTotal(rolls) {
  const list = Array.from(rolls ?? []).map(whole);
  let total = 0;
  for (const r of list) { total += r; if (r !== 6) break; }
  return total;
}

/* ---- effects (data only) ---- */

const fx = (key, name, description, system, module = {}) => ({
  name, img: "icons/svg/aura.svg", description, changes: [],
  flags: { [SYSTEM_ID]: { ...system }, [MODULE_ID]: { [SOURCE_FLAG]: key, ...module } }
});
const until = (flag, uuid, combatId, round) => (combatId ? { [flag]: { uuid: String(uuid), combatId: String(combatId), round: Number(round) } } : {});
const clock = (seconds, now) => ({ spellEffect: true, spellEffectEnd: whole(now) + seconds });

/** Distracted (page 54): "you suffer a –2 penalty to all Will saving throws". */
export function distractedEffect(expiry = {}, system = {}) {
  return fx("distracted", "Distracted", BOOK_B4.distracted, {
    conditionals: [{ kind: "modifier", value: -2, type: "untyped", label: "Distracted", scope: "Will saving throws", auto: true, when: { checkTypes: ["save"], subjects: ["will"] } }],
    ...system
  }, expiry);
}

/**
 * Showstopper's success: "The target is flat-footed against your attacks".
 * On the Bravo, by the core's own declaration (3.721.9): each of their
 * Strikes at that creature treats it as flat-footed, for the bonus and for
 * everything that asks whether the target is flat-footed.
 */
export function flatFootedToYouEffect(target, expiry = {}, system = {}) {
  return fx("showstopper", `Showstopper: ${target.name} is flat-footed to you`, `${target.name} is flat-footed against your attacks.`, {
    flatFootedTargets: { targetUuids: [String(target.uuid)], label: "Showstopper" },
    ...system
  }, expiry);
}

/** Showstopper's Fumble: "+1-circumstance bonus to all attacks made against you until the combat ends". On the target. */
export function showstopperBackfireEffect(bravo, expiry = {}) {
  return fx("showstopperBackfire", `Unimpressed by ${bravo.name}`, `+1 circumstance to attacks against ${bravo.name} until the combat ends.`, {
    conditionals: [{ kind: "modifier", value: 1, type: "circumstance", label: `Unimpressed by ${bravo.name} (Showstopper)`, scope: `Attacks against ${bravo.name}`, auto: true, when: { checkTypes: ["attack"], targetUuids: [String(bravo.uuid)] } }]
  }, expiry);
}

/** En Garde: "+2-circumstance bonus to DB and Reflex saves". */
export function enGardeEffect(expiry = {}, system = {}, value = 2) {
  // BRAVURA (Block 8): "+4 to DB and Reflex instead of +2".
  const v = whole(value) === 4 ? 4 : 2;
  return fx("enGarde", "En Garde", `+${v} circumstance to DB and Reflex saves until your next turn begins. A creature that moves adjacent to you draws an attack of opportunity.`, {
    statBonuses: [{ target: "defence", type: "circumstance", value: v, label: "En Garde" }],
    conditionals: [{ kind: "modifier", value: v, type: "circumstance", label: "En Garde", scope: "Reflex saves", auto: true, when: { checkTypes: ["save"], subjects: ["reflex"] } }],
    // "if a creature moves into a square adjacent to you … you may make an attack of opportunity": the core offers it (3.721.9).
    opportunityOnApproach: true,
    ...system
  }, expiry);
}

/** Daring Dash: "+1-circumstance bonus to DB until the start of your next turn". */
export function daringDashEffect(expiry = {}, system = {}) {
  return fx("daringDash", "Daring Dash", "+1 circumstance to DB until your next turn begins.", {
    statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Daring Dash" }], ...system
  }, expiry);
}

/** Riposte Flourish: "If your attack hits, it deals an additional +1d6 precision damage." */
export function riposteEffect(attacker, expiry = {}, system = {}, dice = 1) {
  // BRAVURA (Block 8): "+2d6 precision damage instead of +1d6".
  const n = whole(dice) === 2 ? 2 : 1;
  return fx("riposteFlourish", "Riposte Flourish", `Your melee attack against ${attacker.name} deals +${n}d6 precision damage.`, {
    strikeDamageRider: { dice: `${n}d6`, label: "Riposte Flourish", damageType: "precision", targetUuids: [String(attacker.uuid)] }, ...system
  }, expiry);
}

/** Bravura Surge: "a +N-luck bonus to all checks until the end of your next turn". */
export function bravuraEffect(bravo, bonus, expiry = {}, system = {}) {
  return fx("bravuraSurge", `Bravura Surge (${bravo.name})`, `+${bonus} luck bonus to all checks until the end of ${bravo.name}'s next turn.`, {
    conditionals: [{ kind: "modifier", value: whole(bonus), type: "luck", label: "Bravura Surge", scope: "All checks", auto: true, always: true, when: {} }], ...system
  }, expiry);
}

/** Rallying Cry: "a status bonus to their next attack roll or saving throw". One roll, then gone. */
export function rallyingCryEffect(warlord, bonus, expiry = {}) {
  return fx("rallyingCry", `Rallying Cry (${warlord.name})`, `+${bonus} status bonus to your next attack roll or saving throw.`, {
    conditionals: [{ kind: "modifier", value: whole(bonus), type: "status", label: "Rallying Cry", scope: "Your next attack roll or saving throw", auto: true, oneShot: true, when: { checkTypes: ["attack", "save"] } }]
  }, expiry);
}

/* ------------------------------------------------------------------ */
/* Foundry glue                                                         */
/* ------------------------------------------------------------------ */

function helpers() {
  const h = globalThis.game?.trgPrime?.modules?.helpers;
  if (!h) throw new Error("Echoes of Steel: TRG Prime's module helpers are not available.");
  return h;
}
const core = (file) => import(`/systems/${SYSTEM_ID}/module/${file}`);
const worldTime = () => Number(globalThis.game?.time?.worldTime ?? 0);
const isActingGM = () => Boolean(globalThis.game?.users?.activeGM?.isSelf);
const warn = (t) => { globalThis.ui?.notifications?.warn(t); return false; };
const ability = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && lower(i.name) === lower(name)) ?? null;
const signatureItem = (actor) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && i.flags?.[SYSTEM_ID]?.eosSignatureAct === true) ?? null;
const levelOf = (actor) => whole(actor?.system?.identity?.level);
const ownersOf = (actor) => Object.entries(actor?.ownership ?? {}).filter(([, level]) => Number(level) >= 3).map(([id]) => id);
const forMe = (actor) => offerUserId(globalThis.game.users, ownersOf(actor), globalThis.game.users.activeGM?.id) === globalThis.game.user.id;
const ownEffects = (actor, key) => Array.from(actor?.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, SOURCE_FLAG) === key);
/** Remove the module's own effects of one kind. One already gone (another handler was quicker) is not an error. */
async function removeOwn(actor, key) {
  const ids = ownEffects(actor, key).map((e) => e.id).filter((id) => actor.effects.has(id));
  if (!ids.length) return;
  try { await actor.deleteEmbeddedDocuments("ActiveEffect", ids); } catch (err) { if (!/does not exist/i.test(String(err?.message ?? err))) throw err; }
}

function combatFor(actor) {
  const combat = globalThis.game?.combat;
  if (!combat?.started) return null;
  return Array.from(combat.combatants ?? []).some((c) => c.actor === actor || c.actorId === actor?.id) ? combat : null;
}

function nextTurnRound(combat, actor) {
  const round = Math.max(0, Number(combat?.round ?? 0));
  const index = Array.from(combat?.turns ?? []).findIndex((c) => c.actor === actor);
  if (index < 0) return round + 1;
  return index > Number(combat?.turn ?? 0) ? round : round + 1;
}

/** "Until your next turn begins" / "ends", in an encounter; six seconds outside one. */
function turnExpiry(actor, flag) {
  const combat = combatFor(actor);
  if (combat) return { module: until(flag, actor.uuid, combat.id, nextTurnRound(combat, actor)), system: {} };
  return { module: {}, system: clock(6, worldTime()) };
}

function usesLeft(item) {
  if (!item) return 0;
  const { itemUsesMax, itemUsesRemaining } = helpers();
  const max = itemUsesMax(item);
  return max === null || max === Infinity ? 1 : itemUsesRemaining(item);
}
async function spendSignature(actor) {
  const item = signatureItem(actor);
  if (item) await item.update({ "system.usesValue": Math.max(0, usesLeft(item) - 1) });
}
async function restoreSignature(actor) {
  const item = signatureItem(actor);
  if (!item) return false;
  const max = helpers().itemUsesMax(item);
  await item.update({ "system.usesValue": Number.isFinite(max) ? max : 1 });
  // A restore still pending from Battle Performer has nothing left to hand back.
  await item.unsetFlag(SYSTEM_ID, "refocus");
  return true;
}

/** The gate every act shares: the Signature Act's one use, and the AP in an encounter. */
function actGate(actor, name) {
  const spec = ACTS[name];
  const sig = signatureItem(actor);
  if (!spec || !sig) return warn(`${name}: this is a Bravo's Signature Act.`);
  if (usesLeft(sig) <= 0) return warn(`${name}: your Signature Act is spent. Refocus with Battle Performer, a critical hit, a killing blow or bravado.`);
  if (combatFor(actor) && spec.ap > 0 && Number(actor.system.resources?.ap?.value ?? 0) < spec.ap) return warn(`${name}: it costs ${spec.ap} AP.`);
  return true;
}

async function spendAP(actor, ap) {
  if (!combatFor(actor) || ap <= 0) return;
  const have = Number(actor.system.resources?.ap?.value ?? 0);
  await actor.update({ "system.resources.ap.value": Math.max(0, have - ap) });
}

async function takeReaction(actor, name) {
  if (!combatFor(actor)) return true;
  const ok = await helpers().spendReaction(actor, name);
  return ok !== false;
}

async function confirm(title, content) {
  return Boolean(await foundry.applications.api.DialogV2.confirm({ window: { title }, content, rejectClose: false }));
}

/** A melee Strike made with the reaction (already taken): the core's own Strike, its multiple attack penalty not applying. */
/** The melee weapons in hand: a reaction's Strike is made with one of these (thrown and missile weapons are not). */
export function readyMeleeWeapons(items) {
  return Array.from(items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped && lower(i.system?.attackMode) === "melee");
}

async function reactionStrike(actor, foe, label, options = {}) {
  const h = helpers();
  const ready = readyMeleeWeapons(actor.items);
  if (!ready.length) return warn(`${label}: you have no melee weapon ready. Make the attack from your sheet.`);
  let weapon = ready[0];
  if (ready.length > 1) {
    const id = await h.chooseFromList(label, "Weapon", ready.map((w) => [w.id, w.name]));
    if (!id) return false;
    weapon = ready.find((w) => w.id === id) ?? weapon;
  }
  const token = foe.token?.object ?? foe.getActiveTokens?.()[0] ?? null;
  if (token) token.setTarget(true, { user: globalThis.game.user, releaseOthers: true });
  return h.rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, ...options });
}

const targetOf = () => Array.from(globalThis.game?.user?.targets ?? [])[0]?.actor ?? null;

/**
 * WHAT A LATER BLOCK ADDS TO THE ACTS AND TO COMMANDING PRESENCE (Block 8). Bravura: `enhance(actor, act)` resolves true
 * when a Conviction point was spent to enhance the act; `refocusChoice(actor, what, { spent })` resolves "refocus",
 * "conviction" or null for a Bravura Bravo (undefined for anyone else, who is asked as before); `wantsConviction(actor)`
 * says whether a Critical Hit or Killing Blow is worth asking about with the act unspent; `regainConviction(actor, what)`
 * gives the point. Tactical Commander: `commandBonus(actor)`, `spendCommandBonus(actor)`, `commandOptions(actor)` and
 * `strategicCommand(actor, allies)`. The Signature Act's own doors are lent back the other way.
 */
export const B4_EXT = {
  enhance: null, refocusChoice: null, wantsConviction: null, regainConviction: null,
  commandBonus: null, spendCommandBonus: null, commandOptions: null, strategicCommand: null,
  signatureReady: (actor) => signatureReady(actor),
  spendSignature: (actor) => spendSignature(actor),
  restoreSignature: (actor) => restoreSignature(actor)
};

/** A check in flight: which act asked for it. */
const PENDING = new Map();
async function rollFrom(actor, name, action, skill, options = {}) {
  PENDING.set(actor.uuid, { act: name, key: action.key });
  try {
    return await helpers().resolveAction(actor, action, { invokedSkillKey: skill, ...options });
  } finally {
    // Cancelled or refused before the roll: the next check of that action is not this act's.
    if (PENDING.get(actor.uuid)?.act === name) PENDING.delete(actor.uuid);
  }
}

/**
 * MOCKING COUNTER (Block 7): "You may immediately attempt a Showstopper against them (no AP cost)." The act is still a
 * Signature Act: it needs, and spends, the Signature Act's use; only its AP is waived. The foe is targeted by the caller.
 */
export async function showstopperAsReaction(actor) {
  const sig = signatureItem(actor);
  if (!sig) return warn("Mocking Counter: you have no Signature Act.");
  if (usesLeft(sig) <= 0) return warn("Mocking Counter: your Signature Act is spent, so no Showstopper can follow.");
  return rollFrom(actor, "Showstopper", { ...SHOWSTOPPER_ACTION, apCost: "0" }, "perform");
}

/** Whether the Bravo's Signature Act has its use (Mocking Counter asks only then). */
export function signatureReady(actor) {
  const sig = signatureItem(actor);
  return Boolean(sig) && usesLeft(sig) > 0;
}

/* ---- the Use buttons ---- */

const useAct = {
  async "Daring Dash"(actor) {
    const h = helpers();
    await spendAP(actor, 1);
    await spendSignature(actor);
    const speed = whole(actor.system?.combat?.movement?.land?.total);
    if (speed > 0) await h.armMove(actor, { maxFeet: speed, speedKey: "", provokes: false, note: "Daring Dash: difficult terrain is ignored and the move does not provoke." }, "Daring Dash");
    const passed = await confirm("Daring Dash", "<p>Move your token now (up to your Speed).</p><p>Did you pass adjacent to an enemy during the move?</p>");
    if (passed) await h.createEffectsOn(actor, [daringDashEffect(turnExpiry(actor, UNTIL_TURN_OF_FLAG).module, turnExpiry(actor, UNTIL_TURN_OF_FLAG).system)]);
    await h.postCard(actor, "Daring Dash", [h.line(`Move up to ${speed} ft.; difficult terrain is ignored and the move does not provoke.${passed ? " +1 circumstance to DB until your next turn begins." : ""}`), h.line("<em>If you end adjacent to an enemy you may draw a weapon as part of this action. 1 AP; Signature Act spent.</em>")]);
  },
  async "En Garde"(actor) {
    const h = helpers();
    await spendAP(actor, 1);
    await spendSignature(actor);
    const e = turnExpiry(actor, UNTIL_TURN_OF_FLAG);
    const enGardeValue = (await B4_EXT.enhance?.(actor, "En Garde")) ? 4 : 2;
    await removeOwn(actor, "enGarde");
    await h.createEffectsOn(actor, [enGardeEffect(e.module, e.system, enGardeValue)]);
    await h.postCard(actor, "En Garde", [h.line(`+${enGardeValue} circumstance to DB and Reflex saves until your next turn begins.`), h.line("<em>A creature that moves into a square adjacent to you is offered to you as an attack of opportunity (your reaction, as normal). 1 AP; Signature Act spent.</em>")]);
  },
  async "Showstopper"(actor) {
    if (!targetOf()) return warn("Showstopper: target the creature first (within 30 feet, able to see or hear you).");
    // BRAVURA (Block 8): "Increase the result tier by one step", by the core's degree shift (3.721.9, D19).
    const raised = Boolean(await B4_EXT.enhance?.(actor, "Showstopper"));
    return rollFrom(actor, "Showstopper", SHOWSTOPPER_ACTION, "perform", raised ? { degreeShift: "stepUp", degreeShiftBy: "Bravura" } : {});
  },
  async "Acrobatic Blitz"(actor) {
    const h = helpers();
    // The Strike charges its own AP; the act's other AP is charged here, so the two together are the printed 2.
    await spendAP(actor, 1);
    await spendSignature(actor);
    const speed = whole(actor.system?.combat?.movement?.land?.total);
    if (speed > 0) await h.armMove(actor, { maxFeet: speed, speedKey: "", provokes: false, note: "Acrobatic Blitz: the move does not provoke." }, "Acrobatic Blitz");
    await h.postCard(actor, "Acrobatic Blitz", [h.line(`Move up to ${speed} ft. without provoking, and make one melee Strike at any point of the move.`), h.line("<em>2 AP in all: 1 charged now, 1 by the Strike. Signature Act spent.</em>")]);
  },
  async "Mocking Feint"(actor) {
    if (!targetOf()) return warn("Mocking Feint: target the creature first (within your melee reach).");
    const { SKILL_ACTIONS } = await core("data/skill-actions.mjs");
    const feint = SKILL_ACTIONS.find((a) => a.key === "feint");
    if (!feint) return warn("Mocking Feint: the system's Feint action was not found.");
    // "The results of your check are considered to be one step higher": the core's named shift, for this check.
    return rollFrom(actor, "Mocking Feint", feint, "deception", { degreeShift: "stepUp", degreeShiftBy: "Mocking Feint" });
  },
  async "Bravura Surge"(actor) {
    return rollFrom(actor, "Bravura Surge", BRAVURA_ACTION, "perform");
  },
  // A riding check, which the system has no action for: the die is rolled and added by hand.
  async "Dramatic Flare"(actor) {
    if (!(await confirm("Dramatic Flare", "<p>On a Climb, Escape, Tumble or Swim check this is offered when you roll, and the die is added for you.</p><p>Roll it now for a riding check, to add by hand?</p>"))) return false;
    if (!(await takeReaction(actor, "Dramatic Flare"))) return false;
    await spendSignature(actor);
    const { add, rolls } = await flareDie();
    await helpers().postCard(actor, "Dramatic Flare", [helpers().line(`Open-ended 1d6: ${rolls.join(" + ")} = <strong>+${add}</strong>, added to the riding check by hand.`), helpers().line("<em>Reaction and Signature Act spent.</em>")]);
    return true;
  }
};

/** The open-ended d6, rolled. */
async function flareDie() {
  const rolls = [];
  let roll;
  do { roll = await new Roll("1d6").evaluate(); rolls.push(roll.total); } while (roll.total === 6 && rolls.length < 20);
  return { add: openEndedTotal(rolls), rolls };
}

async function gmConfirmedBravado(actor, want = "refocus") {
  // BRAVURA (Block 8): the Bravo may have asked for Conviction in place of the Refocus.
  if (want === "conviction") {
    if (!(await confirm("Bravado", `<p>${actor.name} claims a moment of bravado: a critical result on an action with "a certain level of bravado".</p><p>Grant them 1 Conviction (Bravura, in place of a Refocus)?</p>`))) return false;
    return Boolean(await B4_EXT.regainConviction?.(actor, "Bravado"));
  }
  if (!(await confirm("Bravado", `<p>${actor.name} claims a moment of bravado: a critical result on an action with "a certain level of bravado".</p><p>Refocus their Signature Act (0 AP)?</p>`))) return false;
  await restoreSignature(actor);
  await helpers().postCard(actor, "Signature Act", [helpers().line("Refocused by Bravado (0 AP).")]);
  return true;
}

async function commandingPresence(actor) {
  const h = helpers();
  // TACTICAL COMMANDER (Block 8): a bonus point kept apart, "which may only be used with your Commanding Presence abilities".
  const have = whole(actor.system?.resources?.conviction?.value) + whole(B4_EXT.commandBonus?.(actor));
  if (have <= 0) return warn("Commanding Presence: you have no conviction to spend.");
  const picked = await foundry.applications.api.DialogV2.wait({
    window: { title: "Commanding Presence" },
    content: "<p>Spend 1 conviction point. \"You may only use Commanding Presence when taking an action that has either the Attack or Auditory traits.\"</p>",
    buttons: [{ action: "rallyingCry", label: "Rallying Cry", default: true }, { action: "tacticalManoeuvre", label: "Tactical Manoeuvre" }, ...(B4_EXT.commandOptions?.(actor) ?? [])],
    rejectClose: false
  });
  if (!picked) return false;
  const allies = Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter((a) => a && a !== actor);
  if (!allies.length) return warn(`Commanding Presence: target the allies first (within ${B4_EXT.commandRange?.(actor) ?? 30} feet, able to hear you).`);
  if (picked === "tacticalManoeuvre" && allies.length !== 1) return warn("Tactical Manoeuvre: target one ally.");
  if (picked === "strategicCommand" && allies.length !== 1) return warn("Strategic Command: target one ally (within 30 feet, able to hear you).");
  // 0.9.1 (Graham, 4 December 2026): spent through the core, so it counts against the round's Conviction (one point,
  // two with Tactical Fortune), as every other Conviction spend does.
  // The bonus point first (Graham, 5 December 2026: kept apart, for Commanding Presence only); then the pool's, by the core's rule.
  if (!(await B4_EXT.spendCommandBonus?.(actor)) && !(await h.spendConviction(actor))) return warn("Commanding Presence: no Conviction point can be spent now (this round's is already spent).");
  if (picked === "strategicCommand") { await B4_EXT.strategicCommand?.(actor, allies); return true; }
  if (picked === "rallyingCry") {
    const bonus = rallyingCryBonus(actor.system?.identity?.classBonus);
    const combat = combatFor(actor);
    // "their next attack roll or saving throw": one roll. Unused, it goes with the encounter (ruled 3 December 2026).
    const expiry = combat ? until(UNTIL_TURN_OF_FLAG, actor.uuid, combat.id, 99999) : {};
    if (bonus > 0) for (const ally of allies) await h.createEffectsOn(ally, [rallyingCryEffect(actor, bonus, expiry)]);
    await h.postCard(actor, "Rallying Cry", [h.line(`${allies.map((a) => a.name).join(", ")}: +${bonus} status bonus on their next attack roll or saving throw.`), h.line("<em>1 conviction spent.</em>")]);
  } else {
    // TACTICAL WITHDRAWAL (Block 7): "your target may use a move action as free action and does not provoke reactions.
    // Your target must have been studied (using the Study Target action)."
    const withdrawal = Array.from(actor.items ?? []).some((i) => i.type === "feat" && lower(i.name) === "tactical withdrawal");
    await h.postCard(actor, "Tactical Manoeuvre", [
      h.line(`<strong>${allies[0].name}</strong> may take a single Move action as a Reaction (which still potentially provokes).`),
      ...(withdrawal ? [h.line(`<strong>Tactical Withdrawal</strong>: if you have studied ${allies[0].name} (Study Target), the move is a free action instead, and provokes no reactions.`)] : []),
      h.line("<em>1 conviction spent.</em>")
    ]);
  }
  return true;
}

/** Duellist's Swagger's healing, while it has a use left today. */
async function duellistSwaggerHeal(actor) {
  const h = helpers();
  const item = Array.from(actor.items ?? []).find((i) => i.type === "feat" && lower(i.name) === "duellist's swagger");
  if (!item || usesLeft(item) <= 0) return;
  const hp = actor.system?.resources?.hp ?? {};
  const level = Math.max(1, whole(actor.system?.identity?.level));
  if (Number(hp.value ?? 0) >= Number(hp.max ?? 0)) return;
  const left = usesLeft(item);
  await item.update({ "system.usesValue": Math.max(0, left - 1) });
  await h.healActor(actor, level, { magical: false });
  await h.postCard(actor, "Duellist's Swagger", [h.line(`Regains up to ${level} lost Hit Points (1 per level).`), h.line(`<em>${left - 1} use${left - 1 === 1 ? "" : "s"} left today.</em>`)]);
}

async function regainConviction(actor, why) {
  const c = actor.system?.resources?.conviction ?? {};
  const next = convictionAfterRegain(c.value, c.max);
  if (next === whole(c.value)) return false;
  await actor.update({ "system.resources.conviction.value": next });
  await helpers().postCard(actor, "Warlord's Resolve", [helpers().line(`${why}: 1 conviction regained (${next} of ${whole(c.max)}).`)]);
  return true;
}

const actUse = (name) => ({
  hint: `${name}: a Signature Act (${ACTS[name].reaction ? "reaction" : `${ACTS[name].ap} AP`}). Spends your Signature Act's one use.`,
  ownsFocusUse: true,
  async use(actor) {
    if (!actGate(actor, name)) return false;
    if (useAct[name]) return useAct[name](actor);
    // The four reactions offered when they happen (Riposte Flourish, Blade Diversion, Deadly Reversal, Perfect Parry).
    return warn(`${name}: it is offered on screen when its trigger happens.`);
  }
});

export const BLOCK4_AUTOMATIONS = Object.freeze({
  ...Object.fromEntries(Object.keys(ACTS).map((name) => [name.toLowerCase(), actUse(name)])),
  "signature act": {
    hint: "Bravado: ask the GM to confirm a 0 AP Refocus of your Signature Act.",
    ownsFocusUse: true,
    async use(actor) {
      const sig = signatureItem(actor);
      if (!sig) return false;
      const spent = usesLeft(sig) <= 0 && !sig.getFlag(SYSTEM_ID, "refocus")?.dailyPrep;
      // BRAVURA (Block 8): Bravado may give Conviction instead, whether or not the act is spent.
      const want = await B4_EXT.refocusChoice?.(actor, "Bravado (the GM confirms it)", { spent });
      if (want === null) return false;
      if (want === undefined) {
        if (usesLeft(sig) > 0) return warn("Signature Act: it is not spent.");
        if (sig.getFlag(SYSTEM_ID, "refocus")?.dailyPrep) return warn("Signature Act: after a Refocus Fumble it cannot be used again until your next daily preparation.");
      }
      if (isActingGM()) return gmConfirmedBravado(actor, want ?? "refocus");
      globalThis.game.socket.emit(SOCKET, { type: BRAVADO, payload: { actorUuid: actor.uuid, want: want ?? "refocus" } });
      globalThis.ui.notifications.info("Bravado: the GM has been asked.");
      return true;
    }
  },
  "battle performer": {
    hint: "Refocus with Perform. Restores your Signature Act only.",
    async use(actor) {
      const sig = signatureItem(actor);
      if (!sig) return warn("Battle Performer: you have no Signature Act.");
      if (usesLeft(sig) > 0) return warn("Battle Performer: your Signature Act is not spent.");
      const { refocusStateOf } = await core("combat/refocus-workflow.mjs");
      const { refocusBarred } = await core("combat/refocus.mjs");
      const verdict = refocusBarred(refocusStateOf(sig), { worldTime: worldTime() });
      if (verdict.barred) return warn(`Battle Performer: ${verdict.reason}.`);
      return rollFrom(actor, "Battle Performer", BATTLE_PERFORMER_ACTION, "perform");
    }
  },
  "warlord's resolve": {
    hint: "GM: grant 1 conviction for entering a strategic situation.",
    async use(actor) {
      if (!globalThis.game.user.isGM) return warn("Warlord's Resolve: the GM grants this for a strategic situation outside an encounter.");
      return regainConviction(actor, "A strategic situation");
    }
  },
  "strategic mind": {
    hint: "Aid a studied ally with Diplomacy. Target the ally first; set the DC to the one they face.",
    async use(actor) {
      const ally = targetOf();
      if (!ally || ally === actor) return warn("Strategic Mind: target the ally you are aiding first.");
      const { getStudiedTargets } = await core("study-target-workflow.mjs");
      if (!hasStudied(getStudiedTargets(actor), ally.id)) return warn(`Strategic Mind: ${ally.name} is not among your studied targets. Study them first (Study Target), or Aid with the usual skill.`);
      return rollFrom(actor, "Strategic Mind", STRATEGIC_AID_ACTION, "diplomacy");
    }
  },
  "commanding presence": {
    hint: "Spend 1 conviction: Rallying Cry or Tactical Manoeuvre. Target the allies first.",
    use: (actor) => commandingPresence(actor)
  }
});

/* ---- hooks ---- */

/** trgPrimeActionAttempt (sync): Showstopper and Bravura Surge are rolled from their acts. */
export function onActionAttemptB4(ctx = {}) {
  const key = ctx.action?.key;
  if (![SHOWSTOPPER_ACTION.key, BRAVURA_ACTION.key, BATTLE_PERFORMER_ACTION.key, STRATEGIC_AID_ACTION.key].includes(key)) return true;
  if (PENDING.get(ctx.actor?.uuid)?.key === key) return true;
  return warn(`${ctx.action.name} is rolled from its ability: press Use there.`);
}

/** trgPrimeActionResolved: the three rolled acts and Battle Performer. */
export async function onActionResolvedB4({ actor, action, degree, resolvedDegree, targetActor } = {}) {
  if (!actor || !action) return;
  const h = helpers();
  const row = lower(resolvedDegree ?? degree);
  const pending = PENDING.get(actor.uuid);
  // STRATEGIC MIND'S AID IS GIVEN WHEN ITS DEGREE ARRIVES (0.6.2). With the DC set in the roll dialog that is now, on the
  // roller's client. A player cannot set it: the card waits for the GM's DC, and the core then applies the outcome and
  // calls this hook again, on the GM's client, where no roll is pending. The action is rolled only from Strategic Mind
  // (onActionAttemptB4), so its key alone says whose it is.
  if (action.key === STRATEGIC_AID_ACTION.key) {
    if (pending?.key === action.key) PENDING.delete(actor.uuid);
    return strategicAidResolved(actor, targetActor, row);
  }
  if (pending && pending.key === action.key) {
    PENDING.delete(actor.uuid);
    if (pending.act === "Battle Performer") {
      const sig = signatureItem(actor);
      const { applyRefocusOutcome } = await core("combat/refocus-workflow.mjs");
      const done = await applyRefocusOutcome(sig, row, { inCombat: Boolean(combatFor(actor)) });
      const when = done.restored ? "restored now" : done.when === "nextTurn" ? "restored as your next turn begins" : done.when === "minute" ? "restored in a minute" : "not restored";
      await h.postCard(actor, "Battle Performer", [h.line(`Signature Act: ${when}.${done.backlash ? " The Refocus Blunder's backlash applies: see Refocus." : ""}`)]);
      // DUELLIST'S SWAGGER (Block 7): "if you succeed at a Perform check to Refocus via Battle Performer, you regain
      // 1 lost Hit Point per level", Charisma times a day.
      if (["heroic", "critical", "success"].includes(row)) await duellistSwaggerHeal(actor);
      return;
    }
    await spendSignature(actor);
    if (pending.act === "Showstopper") return showstopperResolved(actor, targetActor, row);
    if (pending.act === "Bravura Surge") return bravuraResolved(actor, row);
    if (pending.act === "Mocking Feint") {
      // The degree arrives already a step higher (the core's shift), and the card applied that row.
      await h.postCard(actor, "Mocking Feint", [
        ...(row === "heroic" ? [h.line(`<strong>${targetActor?.name ?? "The target"}</strong> provokes an attack of opportunity from you.`)] : []),
        h.line("<em>The Feint was read one step higher. Signature Act spent.</em>")
      ]);
    }
  }
}

/** The system's actions Dramatic Flare answers (a riding check is the player's to claim, on the act's own Use). */
export const DRAMATIC_FLARE_ACTIONS = Object.freeze(["climb", "escape", "tumble", "swim"]);

async function strategicAidResolved(actor, ally, row) {
  const h = helpers();
  if (!row) return h.postCard(actor, "Strategic Mind", [h.line("No DC yet: the GM sets it on the card (the DC the ally faces), and the aid is given then.")]);
  const bonus = aidBonus(row);
  if (!ally || !bonus) return h.postCard(actor, "Strategic Mind", [h.line(bonus ? "No ally was targeted." : "Your aid makes no difference.")]);
  const combat = combatFor(actor);
  const module = combat ? until(UNTIL_TURN_OF_FLAG, actor.uuid, combat.id, 99999) : {};
  await h.createEffectsOn(ally, [strategicAidEffect(actor, bonus, module, combat ? {} : clock(60, worldTime()))]);
  await h.postCard(actor, "Strategic Mind", [h.line(`<strong>${ally.name}</strong>: ${signed(bonus)} circumstance on the check you are aiding (their next check).`)]);
}

async function showstopperResolved(actor, target, row) {
  const h = helpers();
  const plan = showstopperPlan(row);
  const lines = [];
  const combat = combatFor(actor);
  if (target && plan.flatFooted) {
    const flag = plan.flatFooted === "endOfNextTurn" ? UNTIL_TURN_END_OF_FLAG : UNTIL_TURN_OF_FLAG;
    const e = turnExpiry(actor, flag);
    await removeOwn(actor, "showstopper");
    await h.createEffectsOn(actor, [flatFootedToYouEffect(target, e.module, e.system)]);
    lines.push(h.line(`<strong>${target.name}</strong> is flat-footed against your attacks until the ${plan.flatFooted === "endOfNextTurn" ? "end" : "beginning"} of your next turn.`));
  }
  if (target && plan.distracted) {
    const tc = combatFor(target);
    const module = tc ? until(UNTIL_TURN_END_OF_FLAG, target.uuid, tc.id, nextTurnRound(tc, target)) : {};
    await h.createEffectsOn(target, [distractedEffect(module, tc ? {} : clock(12, worldTime()))]);
    lines.push(h.line(`<strong>${target.name}</strong> is Distracted (−2 to Will saves) until the end of its next turn.`));
  }
  if (target && plan.backfire) {
    await h.createEffectsOn(target, [showstopperBackfireEffect(actor, combat ? until(UNTIL_TURN_OF_FLAG, target.uuid, combat.id, 99999) : {})]);
    lines.push(h.line(`<strong>${target.name}</strong> ignores your buffoonery: +1 circumstance to its attacks against you until the combat ends.`));
    if (plan.attackFumble) lines.push(h.line("<strong>Blunder:</strong> also roll an appropriate attack fumble."));
  }
  if (!lines.length) lines.push(h.line("No effect."));
  lines.push(h.line("<em>Signature Act spent.</em>"));
  await h.postCard(actor, "Showstopper", lines);
}

async function bravuraResolved(actor, row) {
  const h = helpers();
  const bonus = bravuraBonus(row);
  if (!bonus) return h.postCard(actor, "Bravura Surge", [h.line("No effect."), h.line("<em>Signature Act spent.</em>")]);
  const allies = Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter((a) => a && a !== actor);
  const e = turnExpiry(actor, UNTIL_TURN_END_OF_FLAG);
  for (const ally of allies) await h.createEffectsOn(ally, [bravuraEffect(actor, bonus, e.module, e.system)]);
  await h.postCard(actor, "Bravura Surge", [
    h.line(allies.length ? `${allies.map((a) => a.name).join(", ")}: +${bonus} luck bonus to all checks until the end of your next turn.` : `+${bonus} luck bonus to all checks for allies who can see or hear you, until the end of your next turn. No allies were targeted: target them and the GM applies it.`),
    h.line("<em>Signature Act spent.</em>")
  ]);
}

/* ---- a Strike resolved: seen by every client, acted on by whoever plays the creature ---- */

const STRIKE = "b4Strike";
const BRAVADO = "b4Bravado";
const ENCOUNTER = "b4Encounter";

/** trgPrimeStrikeResolved (fires on the attacker's client only): told to every client. */
export async function onStrikeResolvedB4({ attacker, target, weapon, hits, critical, melee, missed, resolved, damageTaken, isReaction, noReactions } = {}) {
  if (!attacker || !target) return;
  const message = {
    attackerUuid: attacker.uuid, targetUuid: target.uuid, hits: Boolean(hits), missed: Boolean(missed), melee: Boolean(melee),
    critical: critical ?? null, damageTaken: Number(damageTaken) || 0, isReaction: Boolean(isReaction),
    resolved: Boolean(resolved), noReactions: Boolean(noReactions),
    weaponTraits: String(weapon?.system?.traits ?? "")
  };
  globalThis.game?.socket?.emit(SOCKET, { type: STRIKE, payload: message });
  await strikeSeen(message);
}

async function strikeSeen(m) {
  const attacker = await globalThis.fromUuid(m.attackerUuid);
  const target = await globalThis.fromUuid(m.targetUuid);
  if (!attacker || !target) return;
  const h = helpers();

  // The Bravo struck.
  const sig = signatureItem(attacker);
  if (sig && forMe(attacker)) {
    // Riposte Flourish's dice are for the one attack.
    await removeOwn(attacker, "riposteFlourish");
    // BRAVURA (Block 8) may take Conviction instead, so it is worth asking with the act unspent too.
    const actSpent = usesLeft(sig) <= 0 && !sig.getFlag(SYSTEM_ID, "refocus")?.dailyPrep;
    if (actSpent || B4_EXT.wantsConviction?.(attacker)) {
      const { effectiveLevelOf } = await core("rewards.mjs");
      const verdict = strikeRefocus({
        hits: m.hits, critical: m.critical, weaponTraits: m.weaponTraits,
        targetDown: isDown({ hp: target.system?.resources?.hp?.value, conditions: Array.from(target.statuses ?? []) }),
        targetHelpless: Boolean(target.statuses?.has?.("helpless")),
        targetEL: effectiveLevelOf(target.system), level: levelOf(attacker)
      });
      if (verdict?.method) {
        const what = verdict.method === "criticalHit" ? "Critical Hit" : "Killing Blow";
        const choice = await B4_EXT.refocusChoice?.(attacker, `${what} against ${target.name} (not if the target was unaware of you)`, { spent: actSpent });
        if (choice === "conviction") await B4_EXT.regainConviction?.(attacker, what);
        else if (choice === "refocus" || (choice === undefined && actSpent && await confirm(`Signature Act — ${what}`, `<p>${what} against ${target.name}.</p><p>Refocus your Signature Act (0 AP)? Not if the target was unaware of you.</p>`))) {
          await restoreSignature(attacker);
          await h.postCard(attacker, "Signature Act", [h.line(`Refocused by ${what} (0 AP).`)]);
        }
      }
    }
  }

  // The Bravo was struck at, in melee.
  const mine = signatureItem(target);
  // Not an attack never resolved, nor one its target may not react to (the core's Drawn Verdict).
  if (!m.resolved || m.noReactions) return;
  if (!mine || !m.melee || !forMe(target) || usesLeft(mine) <= 0) return;
  // 0.6.2: not offered with no melee weapon in hand. Accepting spent the reaction and the use, and the Strike could then only be made from the sheet, without Deadly Reversal's raise.
  const offer = async (name, text) => ability(target, name) && readyMeleeWeapons(target.items).length > 0 && await confirm(name, `<p>${text}</p><p>Use ${name} (your reaction and your Signature Act)?</p>`) && await takeReaction(target, name);
  if (m.missed && await offer("Riposte Flourish", `${attacker.name}'s melee attack misses you.`)) {
    await spendSignature(target);
    const e = turnExpiry(target, UNTIL_TURN_END_OF_FLAG);
    const riposteDice = (await B4_EXT.enhance?.(target, "Riposte Flourish")) ? 2 : 1;
    await h.createEffectsOn(target, [riposteEffect(attacker, e.module, e.system, riposteDice)]);
    await h.postCard(target, "Riposte Flourish", [h.line(`A melee attack against <strong>${attacker.name}</strong>, as your Reaction. If it hits it deals +${riposteDice}d6 precision damage.`), h.line("<em>Reaction and Signature Act spent.</em>")]);
    // The dice are for this one attack: taken off when its Strike is seen (above), or here if it was never rolled.
    if ((await reactionStrike(target, attacker, "Riposte Flourish")) === false) await removeOwn(target, "riposteFlourish");
    return;
  }
  if (await offer("Deadly Reversal", `${attacker.name}'s melee attack against you has been resolved.`)) {
    await spendSignature(target);
    await h.postCard(target, "Deadly Reversal", [
      h.line(`An immediate melee attack against <strong>${attacker.name}</strong>.`),
      h.line(`Its result is raised a step: a hit is ${deadlyReversalStep(null)}, a Minor is ${deadlyReversalStep("minor")}, a Serious is ${deadlyReversalStep("serious")}, and a Deadly is ${deadlyReversalStep("deadly")}.`),
      h.line("<em>Reaction and Signature Act spent.</em>")
    ]);
    await reactionStrike(target, attacker, "Deadly Reversal", { criticalRaise: DEADLY_REVERSAL_RAISE });
  }
}

export const PARRY_FLAG = "perfectParryAt";

/** "A normal hit is treated as Minor critical, a Minor critical as a Serious and a Serious as a Deadly. A deadly crit gains a +10 modifier." */
export const DEADLY_REVERSAL_RAISE = Object.freeze({ steps: 1, deadlyInjuryModifier: 10, label: "Deadly Reversal" });

/* ------------------------------------------------------------------ */
/* Reactions to a roll, through the core's check reactions              */
/* ------------------------------------------------------------------ */

/** Dramatic Flare: one of the Bravo's own named checks, with the use to spend. */
export function flareOffered({ type = "", actionKey = "", hasAbility = false, uses = 0 } = {}) {
  return lower(type) === "skill" && DRAMATIC_FLARE_ACTIONS.includes(String(actionKey)) && Boolean(hasAbility) && whole(uses) > 0;
}

/** Perfect Parry: "A melee attack hits you", once a minute. */
export function parryOffered({ type = "", succeeded = false, attackMode = "", hasAbility = false, uses = 0, lastUsed = null, now = 0 } = {}) {
  return lower(type) === "attack" && succeeded === true && lower(attackMode) === "melee" && Boolean(hasAbility) && whole(uses) > 0 && perfectParryRefusal(lastUsed, now) === null;
}

/** Blade Diversion: "You are targeted by a melee or missile attack". */
export function bladeOffered({ type = "", attackMode = "", hasAbility = false, uses = 0 } = {}) {
  return lower(type) === "attack" && ["melee", "ranged"].includes(lower(attackMode)) && Boolean(hasAbility) && whole(uses) > 0;
}

/** "If your result equals or exceeds the attacker's, the attack is deflected and misses." */
export function bladeDeflects(opposed, attackTotal) {
  return Number.isFinite(Number(opposed)) && Number.isFinite(Number(attackTotal)) && Number(opposed) >= Number(attackTotal);
}

/** "Very Hard DC +5 against missile": the opposed roll's own modifier. */
export function bladeModifier(attackMode) {
  return lower(attackMode) === "ranged" ? -5 : 0;
}

/**
 * BLADE DIVERSION'S ROLL IS MADE WITH THE WEAPON (0.6.2): "You spin your weapon … make an opposed weapon attack roll".
 * The character's attack, the rows the core adds for that weapon (`weaponManeuverModifiers`: Finesse, the weapon's
 * own bonus, Weapon Training and other enhancements, runes, Weapon Focus, Exemplar, a favoured weapon, −4 untrained,
 * the rows Shove and Trip use for "your attack bonus with the weapon"), and −5 against a missile. Stacked by the core.
 */
export function bladeDiversionRows(baseRows = [], weaponRows = [], attackMode = "") {
  const missile = bladeModifier(attackMode);
  return [...baseRows, ...weaponRows, ...(missile ? [{ label: "Against a missile (Very Hard)", value: missile, type: "untyped" }] : [])];
}

/** The reactor's side of each, run on the client that answers (the core's reaction steps). */
export const B4_REACTION_STEPS = Object.freeze({
  async "eos-perfect-parry"(actor) {
    if (!(await takeReaction(actor, "Perfect Parry"))) return { taken: false };
    await spendSignature(actor);
    await actor.setFlag(MODULE_ID, PARRY_FLAG, worldTime());
    return { taken: true };
  },
  async "eos-blade-diversion"(actor, answer, data = {}) {
    const ready = readyMeleeWeapons(actor.items);
    if (!ready.length) { warn("Blade Diversion: you have no melee weapon in hand."); return { taken: false }; }
    const { weaponManeuverModifiers } = await core("combat/attack-workflow.mjs");
    const { applyStacking } = await core("dice/resolution.mjs");
    const base = Array.from(actor.system?.combat?.attack?.checkModifiers ?? []);
    // With more than one weapon in hand, the best of them.
    const options = ready.map((weapon) => {
      const stacked = applyStacking(bladeDiversionRows(base, weaponManeuverModifiers(actor, weapon), data.attackMode));
      return { weapon, total: whole(stacked.total), rows: stacked.modifiers.filter((m) => m.applied && m.value) };
    }).sort((x, y) => y.total - x.total);
    const best = options[0];
    if (!(await takeReaction(actor, "Blade Diversion"))) return { taken: false };
    await spendSignature(actor);
    const roll = await new Roll(`1d20 + ${best.total}`).evaluate();
    const shown = best.rows.map((m) => `${m.label} ${m.value > 0 ? "+" : "−"}${Math.abs(m.value)}`).join(", ");
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Blade Diversion — opposed weapon attack roll with ${best.weapon.name} (${shown})` });
    return { taken: true, total: roll.total };
  }
});

/** A Blade Diversion roll waiting for the attack it answers. */
const DIVERSIONS = new WeakMap();

const targetOfCheck = async (ctx) => ctx.target ?? (ctx.check?.targetUuid ? await globalThis.fromUuid(ctx.check.targetUuid) : null);

export const B4_CHECK_REACTIONS = Object.freeze({
  "eos-dramatic-flare": {
    async after(ctx = {}) {
      const actor = ctx.actor;
      if (!flareOffered({ type: ctx.type, actionKey: ctx.check?.actionKey, hasAbility: Boolean(ability(actor, "Dramatic Flare")), uses: usesLeft(signatureItem(actor)) })) return null;
      if (!(await confirm("Dramatic Flare", `<p>${ctx.label || "The check"}: ${ctx.degree || "rolled"}, total ${ctx.total}.</p><p>Use Dramatic Flare (your reaction and your Signature Act) to add an open-ended 1d6?</p>`))) return null;
      if (!(await takeReaction(actor, "Dramatic Flare"))) return null;
      await spendSignature(actor);
      const { add, rolls } = await flareDie();
      // BRAVURA (Block 8): "You roll an additional d6 (both are considered to be open ended)."
      if (await B4_EXT.enhance?.(actor, "Dramatic Flare")) {
        const second = await flareDie();
        return { label: "Dramatic Flare", modifiers: [{ label: "Dramatic Flare", value: add + second.add, type: "untyped" }], line: `Dramatic Flare: two open-ended d6 (${rolls.join(" + ")}; ${second.rolls.join(" + ")}), Bravura. Reaction and Signature Act spent.` };
      }
      return { label: "Dramatic Flare", modifiers: [{ label: "Dramatic Flare", value: add, type: "untyped" }], line: `Dramatic Flare: open-ended 1d6 (${rolls.join(" + ")}). Reaction and Signature Act spent.` };
    }
  },
  "eos-perfect-parry": {
    async after(ctx = {}) {
      const target = await targetOfCheck(ctx);
      if (!target || !parryOffered({ type: ctx.type, succeeded: ctx.succeeded, attackMode: ctx.check?.attackMode, hasAbility: Boolean(ability(target, "Perfect Parry")), uses: usesLeft(signatureItem(target)), lastUsed: target.getFlag?.(MODULE_ID, PARRY_FLAG) ?? null, now: worldTime() })) return null;
      const asked = await helpers().askReactor(target, {
        title: "Perfect Parry",
        content: `<p>${ctx.actor?.name ?? "An enemy"}'s melee attack hits ${target.name}.</p><p>Use Perfect Parry (your reaction and your Signature Act) to negate it?</p>`,
        step: "eos-perfect-parry"
      });
      if (!asked?.result?.taken) return null;
      return { miss: true, label: "Perfect Parry", line: `Perfect Parry: ${target.name} negates the attack. Reaction and Signature Act spent; not again for a minute.` };
    }
  },
  "eos-blade-diversion": {
    async before(ctx = {}) {
      const target = await targetOfCheck(ctx);
      if (!target || !ctx.check || !bladeOffered({ type: ctx.type, attackMode: ctx.attackMode || ctx.check.attackMode, hasAbility: Boolean(ability(target, "Blade Diversion")), uses: usesLeft(signatureItem(target)) })) return null;
      // 0.6.2: "you spin your weapon": not offered with no melee weapon in hand.
      if (!readyMeleeWeapons(target.items).length) return null;
      const mode = ctx.attackMode || ctx.check.attackMode;
      const asked = await helpers().askReactor(target, {
        title: "Blade Diversion",
        content: `<p>${ctx.actor?.name ?? "An enemy"} targets ${target.name} with a ${lower(mode) === "ranged" ? "missile" : "melee"} attack.</p><p>Use Blade Diversion (your reaction and your Signature Act)? Your opposed weapon attack roll${bladeModifier(mode) ? " (at −5 against a missile)" : ""} deflects it if it equals or exceeds the attacker's.</p>`,
        step: "eos-blade-diversion", data: { attackMode: mode }
      });
      if (!asked?.result?.taken) return null;
      DIVERSIONS.set(ctx.check, { total: Number(asked.result.total), name: target.name });
      return { label: "Blade Diversion", line: `Blade Diversion: ${target.name} rolls ${asked.result.total} to deflect. Reaction and Signature Act spent.` };
    },
    async after(ctx = {}) {
      const held = ctx.check ? DIVERSIONS.get(ctx.check) : null;
      if (!held) return null;
      DIVERSIONS.delete(ctx.check);
      if (ctx.type !== "attack" || !ctx.succeeded) return null;
      return bladeDeflects(held.total, ctx.total)
        ? { miss: true, label: "Blade Diversion", line: `Blade Diversion: ${held.total} equals or exceeds ${ctx.total}. The attack is deflected.` }
        : { label: "Blade Diversion", line: `Blade Diversion: ${held.total} is below ${ctx.total}. Not deflected.` };
    }
  }
});

/* ---- turns and encounters ---- */

/**
 * trgPrimeTurnEnded (the core fires it on the acting GM's client, whoever
 * advanced the turn). Block 2 ends what a creature carries to the end of ITS
 * OWN turn. Bravura Surge lasts on allies "until the end of your next turn",
 * the Bravo's: ended here for everyone else carrying it.
 */
export async function onTurnEndedB4({ actor, combat } = {}) {
  if (!actor || !combat || !isActingGM()) return;
  for (const c of combat.combatants ?? []) {
    const bearer = c.actor;
    if (!bearer || bearer === actor) continue;
    const ids = Array.from(bearer.effects ?? []).filter((e) => endsAtTurnOf(e.getFlag?.(MODULE_ID, UNTIL_TURN_END_OF_FLAG), actor.uuid, combat)).map((e) => e.id);
    if (!ids.length) continue;
    try { await bearer.deleteEmbeddedDocuments("ActiveEffect", ids); } catch (err) { if (!/does not exist/i.test(String(err?.message ?? err))) throw err; }
  }
}

/** updateCombat: an encounter has begun (round 0 to 1). */
export async function onCombatUpdatedB4(combat, changes) {
  if (!isActingGM() || changes?.round !== 1 || !combat?.started) return;
  if (combat.getFlag(MODULE_ID, "resolveGranted")) return;
  await combat.setFlag(MODULE_ID, "resolveGranted", true);
  for (const c of combat.combatants ?? []) {
    if (c.actor && ability(c.actor, "Warlord's Resolve")) await regainConviction(c.actor, "The encounter begins");
  }
}

export function registerBlock4Socket() {
  globalThis.game?.socket?.on(SOCKET, (message) => {
    const p = message?.payload ?? {};
    const fail = (err) => console.warn("Echoes of Steel | Block 4", err);
    if (message?.type === STRIKE) strikeSeen(p).catch(fail);
    else if (message?.type === BRAVADO && isActingGM()) Promise.resolve(globalThis.fromUuid(p.actorUuid)).then((a) => a && gmConfirmedBravado(a, p.want === "conviction" ? "conviction" : "refocus")).catch(fail);
  });
}

/* ---- the passives, kept in step ---- */

async function reconcileB4(actor) {
  if (!actor || actor.type !== "character") return;
  const items = Array.from(actor.items ?? []);
  const row = (name, flag) => Array.from(ability(actor, name)?.effects ?? []).find((e) => e.flags?.[SYSTEM_ID]?.[flag]);

  const nimble = row("Nimble", "eosNimbleRow");
  if (nimble) {
    const { OTHER_ARMOUR_TIERS } = await core("proficiency-rules.mjs");
    const offNow = !nimbleApplies(items.map((i) => ({ name: i.name, type: i.type, system: i.system })), [...(OTHER_ARMOUR_TIERS.medium ?? []), ...(OTHER_ARMOUR_TIERS.heavy ?? [])]);
    if (nimble.disabled !== offNow) await nimble.update({ disabled: offNow });
  }

  const training = row("Bravo Weapon Training", "eosWeaponTrainingRow");
  if (training) {
    const update = {};
    // A row built before 0.5.1 carried the bonus as a conditional, which never reached the attack roll.
    if ((training.flags[SYSTEM_ID].conditionals ?? []).length) update[`flags.${SYSTEM_ID}.conditionals`] = [];
    // Keen, by the core's own weapon-trait declaration (magic/weapon-trait.mjs), which the Strike reads.
    const keen = keenWeaponIds(items.map((i) => ({ id: i.id, type: i.type, system: i.system })), levelOf(actor));
    if (JSON.stringify(training.flags[SYSTEM_ID].weaponTrait?.weaponIds ?? []) !== JSON.stringify(keen)) update[`flags.${SYSTEM_ID}.weaponTrait`] = { weaponIds: keen, traits: ["keen"] };
    if (Object.keys(update).length) await training.update(update);
  }

  const resolve = ability(actor, "Warlord's Resolve");
  if (resolve) {
    const want = warlordPool(actor.system?.attributes?.charisma?.total);
    // The stored flag: the prepared copy is not the one the core's sum reads.
    const had = Number(resolve._source?.flags?.[SYSTEM_ID]?.convictionPool ?? 0);
    if (had !== want) {
      const c = actor.system?.resources?.conviction ?? {};
      const value = convictionAfterPoolChange({ value: c.value, max: c.max, oldPool: had, newPool: want });
      await resolve.update({ [`flags.${SYSTEM_ID}.convictionPool`]: want });
      if (value !== whole(c.value)) await actor.update({ "system.resources.conviction.value": value });
    }
  }

  if (ability(actor, "Strategic Mind")) {
    const { blankSpecialistSkill, slugifyKey } = await core("config.mjs");
    const key = slugifyKey(WARFARE_LORE);
    if (!actor.system?.specialistSkills?.[key]) await actor.update({ [`system.specialistSkills.${key}`]: { ...blankSpecialistSkill(), label: WARFARE_LORE } });
  }
}

export const WARFARE_LORE = "Warfare Lore";

const timers = new Map();
function later(actor) {
  if (!actor?.uuid) return;
  clearTimeout(timers.get(actor.uuid));
  timers.set(actor.uuid, setTimeout(() => { timers.delete(actor.uuid); reconcileB4(actor).catch((err) => console.warn("Echoes of Steel | Block 4 in step", err)); }, 300));
}

export async function onItemChangedB4(item, userId) {
  if (userId !== globalThis.game?.user?.id || !item?.parent || item.parent.documentName !== "Actor") return;
  if (["armour", "ability", "class", "weapon"].includes(item.type)) later(item.parent);
}

export async function onActorUpdatedB4(actor, changes, userId) {
  if (userId !== globalThis.game?.user?.id) return;
  if (changes?.system?.attributes || changes?.system?.identity) later(actor);
}

export function reconcileAllB4() {
  for (const actor of globalThis.game?.actors ?? []) {
    if (["Nimble", "Bravo Weapon Training", "Warlord's Resolve", "Strategic Mind"].some((n) => ability(actor, n))) later(actor);
  }
}
