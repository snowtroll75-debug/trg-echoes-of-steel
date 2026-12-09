/**
 * Echoes of Steel — Block 8b: the 20 archetype feats (Chapter 5) of Bruiser,
 * Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm Disciple.
 *
 * AS RULED BY GRAHAM, 6 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK8B.md):
 *   Q1 Mobile Thrower is a stance of its own ("I have added stance trait to it");
 *   Q2 "undetected" is declared by the player (see UNDETECTED below);
 *   Q3 the GM confirms before Perfect Hunter drops or kills a creature;
 *   Q4 Perfect Hunter's results are his new ones (Failure 1 HP, Fumble 0 HP and
 *      dying, Blunder killed; Death's Door is gone);
 *   Q5 the core openings T1 to T7, as TRG Prime 3.721.22 (T3, T4 and T5 needed
 *      no change there);
 *   Q6 the thirteen readings of the audit.
 *
 * Through TRG Prime 3.721.22: a thrown weapon that returns by declaration
 * (T1), thrown Strikes that provoke nothing (T2), a critical raised and its
 * damage voided once it is known (T6), `when.reaction` (T7).
 *
 * Pure section first (driven by the harness), then the workflow.
 */
import { B6_SHARED } from "./block6-automations.mjs";
import { B8_EXT, b8StanceOf, isBrawling, useIronVeil } from "./block8-automations.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
const FLAG8B = "block8b";

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

/* ------------------------------------------------------------------ */
/* Pure                                                                */
/* ------------------------------------------------------------------ */

/** The 20 feats, by archetype. */
export const FEATS_8B = Object.freeze({
  Bruiser: ["Smash & Grab", "Pitfighter's Precision", "Drunken Footwork", "Brawl King"],
  "Ghostwood Stalker": ["Silent Pursuit", "Ambush Predator", "Perfect Hunter"],
  "Hurling Master": ["Returning Strike", "Returning Stance", "Twin Throw", "Fast Throw", "Mobile Thrower", "Deceptive Throw", "Instinctive Throw"],
  "Iron Veil Disciple": ["Sudden Reposition", "Veil Counter", "Pressure Point Mastery"],
  "Longarm Disciple": ["Leverage the Blade", "Warding Tip", "Piercing Step"]
});

/** One turn of one encounter; "" outside one. */
export const turnStamp = (combat) => (combat?.started ? `${combat.id}:${combat.round}:${combat.turn}` : "");

/** Whether a mark made at `madeAt` still stands at `now` (both turn stamps; outside an encounter both are ""). */
export const markStands = (madeAt, now) => String(madeAt ?? "") === String(now ?? "");

/** Twin Throw: 3 AP, 2 with Fast Throw. */
export const twinThrowCost = (fastThrow) => (fastThrow ? 2 : 3);

/** Twin Throw's second Strike: −2 circumstance unless that weapon is Agile, as Double Slice's. */
export const twinThrowSecondPenalty = (traits) => (/\bagile\b/i.test(String(traits ?? "")) ? 0 : -2);

/** A weapon that can be thrown: a thrown weapon, or one with the Thrown trait. */
export const throwable = (weapon) => lower(weapon?.system?.attackMode) === "thrown" || /\bthrown\b/i.test(String(weapon?.system?.traits ?? ""));

/** A weapon with the Reach trait. */
export const hasReach = (weapon) => /\breach\b/i.test(String(weapon?.system?.traits ?? ""));

/** Whether a target at `feet` stands in the first range increment. An unknown distance or increment refuses nothing. */
export function inFirstIncrement(feet, increment) {
  const d = Number(feet), inc = Number(increment);
  if (!Number.isFinite(d) || !(inc > 0)) return true;
  return d <= inc;
}

/**
 * Ambush Predator, once the critical is known: one step higher; a critical
 * that was already Deadly leaves the target Flat-Footed instead. Only the
 * first weapon critical of the turn, at hunted prey, while undetected.
 * @returns {{raise: number, flatFooted: boolean}|null}
 */
export function ambushPredatorAnswer({ severity = "", undetected = false, prey = false, already = false, weapon = true } = {}) {
  const s = lower(severity);
  if (!undetected || !prey || already || !weapon || !["minor", "serious", "deadly"].includes(s)) return null;
  return s === "deadly" ? { raise: 0, flatFooted: true } : { raise: 1, flatFooted: false };
}

/** Pressure Point Mastery: a melee critical below Deadly (reading 9: not offered on a Deadly critical). */
export const pressurePointOffered = ({ severity = "", melee = false } = {}) => Boolean(melee) && ["minor", "serious"].includes(lower(severity));

/** Pressure Point Mastery's answer to the core's `known` offer: no damage, one step higher. */
export const PRESSURE_POINT_ANSWER = Object.freeze({ raise: 1, voidDamage: true, label: "Pressure Point Mastery", line: "<strong>Pressure Point Mastery</strong>: the Strike deals no damage; its critical is one step higher." });

/**
 * Perfect Hunter's save, as Graham rewrote it on 6 December 2026: "Success
 * The attack is resolved normally. Partial The damage of your attack is
 * increased by 50%. Failure The target is immediately reduced to 1 HP. Fumble
 * The target is immediately reduced to 0 HP and gains the dying condition.
 * Blunder The attack kills the target instantly." A Critical or Heroic save
 * is a Success (reading 8).
 */
export function perfectHunterResult(degree) {
  switch (lower(degree)) {
    case "heroic": case "critical": case "success": return "normal";
    case "partial": return "half";
    case "failure": return "oneHP";
    case "fumble": return "dying";
    case "blunder": return "killed";
    default: return "";
  }
}

/** Partial: half the damage the Strike dealt, rounded down, dealt again (reading 8). */
export const perfectHunterExtra = (damageTaken) => Math.max(0, Math.floor(whole(damageTaken) / 2));

/** Perfect Hunter's conditions: a ranged hit on hunted prey, undetected, the target Flat-Footed. */
export const perfectHunterApplies = ({ hits = false, melee = true, prey = false, undetected = false, flatFooted = false } = {}) =>
  Boolean(hits) && !melee && Boolean(prey) && Boolean(undetected) && Boolean(flatFooted);

/** Brawl King's rows: +1 class to melee attacks (reading 4). The Brawling weapon is the tick's condition. */
export function brawlKingRows() {
  return [{ kind: "modifier", value: 1, type: "class", label: "Brawl King", scope: "A melee attack with a Brawling weapon", auto: false, when: { checkTypes: ["attack"], attackModes: ["melee"] } }];
}

/** Veil Counter's hold on a creature it hit: −10 feet Speed, and no Step. */
export function veilCounterHold() {
  return { statBonuses: [{ target: "speed", type: "untyped", value: -10, label: "Veil Counter" }], forbiddenActions: { actions: ["step"], label: "Veil Counter" } };
}

/** Warding Tip's penalty on the triggering attack: −2 circumstance (reading 10). */
export const WARDING_TIP_ROW = Object.freeze({ label: "Warding Tip", value: -2, type: "circumstance" });

/** Pitfighter's −2 on the target's next attack roll: a circumstance penalty, spent by being used. */
export function pitfighterRow() {
  return { kind: "modifier", value: -2, type: "circumstance", label: "Pitfighter's Precision", scope: "Its next attack roll", auto: true, oneShot: true, when: { checkTypes: ["attack"] } };
}

/** What the stances of this block declare to the core. */
export const STANCES_8B = Object.freeze({
  "Returning Stance": { apCost: 1, flags: { thrownReturns: { firstIncrementOnly: true, label: "Returning Stance" } }, lines: ["Every thrown Strike within the weapon's first range increment returns to your hand, if it is free to."] },
  "Mobile Thrower": { apCost: 1, flags: { strikesProvokeNothing: { kinds: ["thrown"], label: "Mobile Thrower" } }, lines: ["Your thrown Strikes provoke no attacks of opportunity.", "You may make an attack of opportunity with a held thrown weapon against a creature within 5 feet."] },
  "Brawl King": { apCost: 1, flags: { conditionals: brawlKingRows() }, lines: ["+1 class to melee attacks with a Brawling weapon (a tick box on the attack).", "A Refocus is offered once an encounter on a Brawling critical.", "The first enemy you strike each turn with a Brawling weapon cannot take reactions until its next turn starts."] }
});

/* ------------------------------------------------------------------ */
/* Workflow                                                            */
/* ------------------------------------------------------------------ */

const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const featOf = (actor, name) => B6_SHARED.featOf(actor, name);
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const combatOf = (actor) => { const c = globalThis.game?.combat; return c?.started && Array.from(c.combatants ?? []).some((x) => x.actor === actor || x.actorId === actor?.id) ? c : null; };
const stampOf = (actor) => turnStamp(combatOf(actor));
const mine = (actor, key) => Array.from(actor?.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.[key]);
const targetsOf = () => Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter(Boolean);
const readyWeapons = (actor) => Array.from(actor?.items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped);
const meleeWeapons = (actor) => readyWeapons(actor).filter((w) => !["missile", "ranged"].includes(lower(w.system?.attackMode)) && lower(w.system?.attackMode) !== "thrown");
const confirm = async (title, content) => Boolean(await foundry.applications.api.DialogV2.confirm({ window: { title }, content, rejectClose: false }));
const foeFrom = async (uuid) => { const doc = await globalThis.fromUuid(uuid).catch(() => null); return doc?.actor ?? doc ?? null; };
const aimAt = (actor) => { const t = actor?.token?.object ?? actor?.getActiveTokens?.()?.[0]; t?.setTarget?.(true, { user: globalThis.game.user, releaseOthers: true }); return t; };
/**
 * A reaction's Strike at `foe`, with the user's own targets put back afterwards (0.12.1, found live: with the reactor
 * and the attacker on one client, Warding Tip's aim left the attacker's Strike pointed at the attacker itself).
 */
async function strikeAimedAt(foe, run) {
  const kept = Array.from(globalThis.game?.user?.targets ?? []);
  aimAt(foe);
  try { return await run(); } finally {
    for (const t of Array.from(globalThis.game?.user?.targets ?? [])) if (!kept.includes(t)) t.setTarget?.(false, { user: globalThis.game.user, releaseOthers: false });
    for (const t of kept) t.setTarget?.(true, { user: globalThis.game.user, releaseOthers: false });
  }
}
const inStance = (actor, name) => Array.from(actor?.effects ?? []).some((e) => !e.disabled && b8StanceOf(e) === name);
const inDoubleStance = (actor) => Array.from(actor?.effects ?? []).some((e) => !e.disabled && /^double stance\b/i.test(String(e.name ?? "")));
/** A Strike with a Brawling weapon; an improvised weapon (not a weapon item) is one for a Bruiser. */
const brawlingStrike = (actor, weapon, group = "") => lower(group) === "brawling" || isBrawling(weapon) || Boolean(weapon && weapon.type !== "weapon" && featOf(actor, "Bruiser"));

function effect8b(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID][FLAG8B] = true;
  return e;
}
async function dropMine(actor, key) {
  const have = mine(actor, key);
  if (have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
}
async function spendAP(actor, ap) {
  if (!combatOf(actor) || ap <= 0) return true;
  const have = whole(actor.system?.resources?.ap?.value);
  if (have < ap) return warn(`It costs ${ap} AP.`);
  await actor.update({ "system.resources.ap.value": have - ap });
  return true;
}
async function pickWeapon(actor, label, list) {
  if (!list.length) { warn(`${label}: you have no fitting weapon ready.`); return null; }
  if (list.length === 1) return list[0];
  const id = await h().chooseFromList(label, "Weapon", list.map((w) => [w.id, w.name]));
  return list.find((w) => w.id === id) ?? null;
}
async function stepFree(actor, label) {
  await h().armMove(actor, { maxFeet: 5, speedKey: "", provokes: false, note: `${label}: a 5-foot Step at 0 AP.` }, label);
  await card(actor, label, ["A 5-foot Step at 0 AP: move your token now. It provokes nothing."]);
}

/** FLOURISH: once a turn, through the core's own record (reading 3). */
async function flourish(actor, key, name, traits = "Flourish") {
  const { traitGate, recordTraitUsage } = await S().core("traits-workflow.mjs");
  const act = { key, name, traits };
  if (!traitGate(actor, act, name)) return null;
  return () => recordTraitUsage(actor, act);
}
async function basicAction(actor, key, label) {
  const { BASIC_ACTIONS } = await S().core("data/basic-actions.mjs");
  const action = BASIC_ACTIONS.find((a) => a.key === key);
  if (!action) return warn(`${label}: the core's action was not found.`);
  // "Using your current MAP" (reading 2): the core's own action, at the penalty as it stands; it then rises as for any attack.
  return h().resolveAction(actor, { ...action, apCost: "0", name: `${action.name} (${label})` }, { reachExempt: true });
}
async function isPrey(attacker, target) {
  try {
    const { isHuntedPrey } = await S().core("ranger.mjs");
    return isHuntedPrey(attacker, { tokenId: String(S().tokenOf(target)?.id ?? ""), actorId: String(target?.id ?? "") });
  } catch { return false; }
}
async function firstIncrementFeet(actor, weapon) {
  try {
    const { effectiveRangeIncrement } = await S().core("combat/ammunition.mjs");
    let inc = Number(effectiveRangeIncrement(weapon.system, null, {})) || 0;
    if (featOf(actor, "Far Shot")) inc *= 2;
    if (featOf(actor, "Mighty Throw")) inc *= 2;
    return inc;
  } catch { return 0; }
}
async function feetBetween(a, b) {
  const ta = S().tokenOf(a), tb = S().tokenOf(b);
  if (!ta || !tb) return NaN;
  return Number(await h().distanceBetween(ta, tb));
}
const reachOf = (actor, weapon) => (Number(actor?.system?.combat?.reach ?? 5) || 5) + (hasReach(weapon) ? 5 : 0);

/* ---- UNDETECTED (Q2) ---- */

/**
 * "Undetected" is the player's to declare and the GM's to allow. The system
 * does not know who has detected whom. Block 8a's Ghostwood Stalker button
 * ("Undetected by your prey") already makes that declaration for its Keen
 * Strike; pressed, it now also leaves this mark for the turn, which Ambush
 * Predator and Perfect Hunter read. The core's tick boxes on a Strike cannot
 * be read back by a module, so the declaration is made there and not on the
 * Strike's own dialog.
 */
async function markUndetected(actor) {
  await dropMine(actor, "undetectedTurn");
  await actor.createEmbeddedDocuments("ActiveEffect", [effect8b("Undetected by your prey (this turn)", {
    expiry: S().untilEndOfNextTurn(actor), module: { undetectedTurn: stampOf(actor) || "none" }, img: "icons/svg/eye.svg"
  })]);
}
const undetected = (actor) => mine(actor, "undetectedTurn").some((e) => markStands(e.flags[MODULE_ID].undetectedTurn, stampOf(actor) || "none"));

/* ---- the stances ---- */

async function enterStance8b(actor, item, name) {
  const spec = STANCES_8B[name];
  if (name === "Mobile Thrower" && !readyWeapons(actor).some(throwable)) return warn("Mobile Thrower: you must be wielding a thrown weapon.");
  if (name === "Returning Stance" && !featOf(actor, "Returning Strike")) return warn("Returning Stance: it needs Returning Strike.");
  const entered = await h().enterStance(actor, item, {
    name, apCost: spec.apCost, description: spec.lines.join(" "),
    flags: { ...foundry.utils.deepClone(spec.flags), [MODULE_ID]: { b8Stance: name } }
  });
  if (entered === false) return false;
  await card(actor, name, [...spec.lines, ...(name === "Returning Stance" && featOf(actor, "Deceptive Throw") ? ["Deceptive Throw: you may Feint against targets within your first range increment."] : [])]);
  return true;
}

/* ---- Hurling Master ---- */

async function useReturningStrike(actor) {
  const foe = targetsOf()[0];
  if (!foe || foe === actor) return warn("Returning Strike: target the creature first.");
  const weapon = await pickWeapon(actor, "Returning Strike", readyWeapons(actor).filter(throwable));
  if (!weapon) return false;
  const feet = await feetBetween(actor, foe);
  const inc = await firstIncrementFeet(actor, weapon);
  if (!inFirstIncrement(feet, inc)) return warn(`Returning Strike: ${foe.name} is ${feet} feet away, beyond ${weapon.name}'s first range increment (${inc} feet).`);
  if (lower(weapon.system?.attackMode) !== "thrown" && Number.isFinite(feet) && feet <= reachOf(actor, weapon)) return warn(`Returning Strike: ${foe.name} is within your reach, so the Strike would not be a throw.`);
  const used = await flourish(actor, "eosReturningStrike", "Returning Strike", "Attack, Flourish");
  if (!used) return false;
  if (!(await spendAP(actor, 1))) return false;
  await used();
  // T1: the declaration lasts for this one Strike.
  await dropMine(actor, "returningStrike");
  await actor.createEmbeddedDocuments("ActiveEffect", [effect8b("Returning Strike", { system: { thrownReturns: { firstIncrementOnly: true, label: "Returning Strike" } }, module: { returningStrike: true }, img: "icons/svg/target.svg" })]);
  try {
    await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, optionLabel: "Returning Strike" });
  } finally {
    await dropMine(actor, "returningStrike");
  }
  await card(actor, "Returning Strike", [`A thrown Strike with ${esc(weapon.name)} within its first range increment; it returns to your hand, if it is free to. <em>1 AP; once a turn.</em>`]);
  return true;
}

async function useTwinThrow(actor) {
  if (!inDoubleStance(actor)) return warn("Twin Throw: you must be in Double Stance.");
  const foe = targetsOf()[0];
  if (!foe || foe === actor) return warn("Twin Throw: target the creature first; both Strikes are made against it.");
  const held = readyWeapons(actor).filter(throwable);
  if (held.length < 2 && !(held.length === 1 && whole(held[0].system?.quantity) >= 2)) return warn("Twin Throw: you need two thrown weapons ready.");
  let first = held[0], second = held[1] ?? held[0];
  if (held.length > 2) {
    const a = await h().chooseFromList("Twin Throw", "First Strike", held.map((w) => [w.id, w.name]));
    first = held.find((w) => w.id === a) ?? null;
    if (!first) return false;
    const rest = held.filter((w) => w !== first);
    const b = await h().chooseFromList("Twin Throw", "Second Strike (−2 unless Agile)", rest.map((w) => [w.id, w.name]));
    second = rest.find((w) => w.id === b) ?? null;
    if (!second) return false;
  }
  const cost = twinThrowCost(Boolean(featOf(actor, "Fast Throw")));
  if (!(await spendAP(actor, cost))) return false;
  const records = await S().core("combat/turn-records.mjs");
  const before = records.attackCountOf(actor);
  // As the core's Double Slice makes its two Strikes: both at the penalty as it stands, −2 on the second unless Agile,
  // one critical, DR met once. The counter then moves by two.
  const one = await h().rollWeaponAttack(actor, first, { apPaid: true, mapFrozen: true, skipTargetPrompt: true, optionLabel: "Twin Throw" });
  const hit = Boolean(one?.attackOutcome?.hits);
  const penalty = twinThrowSecondPenalty(second.system?.traits);
  if (one && !one.attackFumbled) {
    await h().rollWeaponAttack(actor, second, {
      apPaid: true, mapFrozen: true, skipTargetPrompt: true, optionLabel: "Twin Throw",
      extraModifiers: penalty ? [{ label: "Twin Throw (second Strike)", value: penalty, type: "circumstance" }] : [],
      noCritical: Boolean(hit && one?.attackOutcome?.critical), drWaived: hit
    });
  }
  await records.setAttackCount(actor, before + 2);
  await card(actor, "Twin Throw", [
    `Two thrown Strikes at ${esc(foe.name)}, both at your multiple attack penalty as it stood${penalty ? "; −2 circumstance on the second" : ""}. They count as two attacks.`,
    ...(one?.attackFumbled ? ["The first Strike fumbled: the second automatically misses and was not rolled."] : []),
    ...(inStance(actor, "Returning Stance") ? ["Returning Stance: each returns to your hand within its first range increment."] : []),
    `<em>${cost} AP${cost === 2 ? " (Fast Throw)" : ""}.</em>`
  ]);
  return true;
}

/* ---- Longarm Disciple ---- */

async function usePiercingStep(actor) {
  if (!readyWeapons(actor).some(hasReach)) return warn("Piercing Step: you need a melee weapon with the Reach trait ready.");
  const used = await flourish(actor, "eosPiercingStep", "Piercing Step", "Attack, Flourish");
  if (!used) return false;
  await used();
  await stepFree(actor, "Piercing Step");
  return true;
}

export const BLOCK8B_AUTOMATIONS = Object.freeze({
  "returning strike": { hint: "Returning Strike (1 AP, once a turn): a thrown Strike within the first range increment; the weapon returns. Target the creature first.", use: useReturningStrike },
  "returning stance": { hint: "Returning Stance (1 AP): thrown Strikes within the first range increment return to your hand.", use: (actor, item) => enterStance8b(actor, item, "Returning Stance") },
  "mobile thrower": { hint: "Mobile Thrower (1 AP, a stance): your thrown Strikes provoke nothing.", use: (actor, item) => enterStance8b(actor, item, "Mobile Thrower") },
  "brawl king": { hint: "Brawl King (1 AP, a stance): +1 class to melee attacks with a Brawling weapon, and more.", use: (actor, item) => enterStance8b(actor, item, "Brawl King") },
  "twin throw": { hint: "Twin Throw (3 AP; 2 with Fast Throw): two thrown Strikes at one target, in Double Stance. Target the creature first.", use: useTwinThrow },
  "piercing step": { hint: "Piercing Step (0 AP, once a turn): a 5-foot Step before or after your melee Strike with a Reach weapon.", use: usePiercingStep },
  "smash & grab": { hint: "Smash & Grab: offered on screen on a critical with a Brawling weapon.", use: () => warn("Smash & Grab: it is offered on screen when you critically hit with a Brawling weapon.") },
  "pitfighter's precision": { hint: "Pitfighter's Precision: offered on screen on a critical with a Brawling weapon, before damage.", use: () => warn("Pitfighter's Precision: it is offered on screen when you critically hit with a Brawling weapon.") },
  "drunken footwork": { hint: "Drunken Footwork: offered on screen when a melee attack misses you.", use: () => warn("Drunken Footwork: it is offered on screen when a creature misses you with a melee attack.") },
  "veil counter": { hint: "Veil Counter: offered on screen when a creature within your reach misses you with a melee Strike.", use: () => warn("Veil Counter: it is offered on screen when a creature within your reach misses you with a melee Strike.") },
  "pressure point mastery": { hint: "Pressure Point Mastery: offered on screen on a melee critical, before damage.", use: () => warn("Pressure Point Mastery: it is offered on screen when you inflict a melee critical.") },
  "leverage the blade": { hint: "Leverage the Blade: offered on screen when you hit with a Reach weapon.", use: () => warn("Leverage the Blade: it is offered on screen when you hit with a melee weapon that has the Reach trait.") },
  "warding tip": { hint: "Warding Tip: offered on screen when a creature in your Reach weapon's reach attacks you or an ally beside you.", use: () => warn("Warding Tip: it is offered on screen before the attack is rolled.") },
  "instinctive throw": { hint: "Instinctive Throw: offered on screen as you roll initiative.", use: () => warn("Instinctive Throw: it is offered on screen as you roll initiative.") },
  "sudden reposition": { hint: "Sudden Reposition: a Step on entering Iron Veil; Iron Veil offered as you roll initiative.", use: () => warn("Sudden Reposition: its Step follows Iron Veil; entering Iron Veil is offered as you roll initiative.") },
  "ambush predator": { hint: "Ambush Predator: press Ghostwood Stalker's button (\"undetected by your prey\") as your turn starts.", use: () => warn("Ambush Predator: declare \"undetected by your prey\" with Ghostwood Stalker's button; your first weapon critical on your prey this turn is then raised.") },
  "perfect hunter": { hint: "Perfect Hunter: press Ghostwood Stalker's button (\"undetected by your prey\") as your turn starts.", use: () => warn("Perfect Hunter: declare \"undetected by your prey\" with Ghostwood Stalker's button; a ranged hit on your Flat-Footed prey then asks its Fortitude save.") }
});

/* ---- the critical, once it is known (TRG Prime 3.721.22, T6) ---- */

async function pitfighterChoice(ctx) {
  const { attacker, target } = ctx;
  if (!featOf(attacker, "Pitfighter's Precision") || !brawlingStrike(attacker, ctx.weapon, ctx.attackGroup)) return null;
  const used = await flourish(attacker, "eosPitfightersPrecision", "Pitfighter's Precision");
  if (!used) return null;
  const pick = await h().chooseFromList("Pitfighter's Precision", `A critical on ${target.name} with a Brawling weapon`, [["flat", "Flat-Footed until its next turn starts"], ["attack", "−2 circumstance on its next attack roll before your next turn"], ["", "Neither"]]);
  if (!pick) return null;
  await used();
  if (pick === "flat") {
    await h().createEffectsOn(target, [effect8b("Flat-Footed (Pitfighter's Precision)", { statuses: ["flatFooted"], expiry: S().untilStartOfNextTurn(target), img: "icons/svg/falling.svg" })]);
    return { line: `<strong>Pitfighter's Precision</strong>: ${esc(target.name)} is Flat-Footed until the start of its next turn.` };
  }
  await h().createEffectsOn(target, [effect8b("Pitfighter's Precision: −2 on its next attack roll", { conditionals: [pitfighterRow()], expiry: S().untilStartOfNextTurn(attacker), img: "icons/svg/downgrade.svg" })]);
  return { line: `<strong>Pitfighter's Precision</strong>: ${esc(target.name)} takes −2 circumstance on its next attack roll before your next turn.` };
}

async function ambushChoice(ctx) {
  const { attacker, target } = ctx;
  if (!featOf(attacker, "Ambush Predator")) return null;
  const stamp = stampOf(attacker);
  const answer = ambushPredatorAnswer({
    severity: ctx.severity, undetected: undetected(attacker), prey: await isPrey(attacker, target),
    already: Boolean(stamp) && attacker.getFlag(MODULE_ID, "ambushTurn") === stamp, weapon: Boolean(ctx.weapon)
  });
  if (!answer) return null;
  if (stamp) await attacker.setFlag(MODULE_ID, "ambushTurn", stamp);
  if (answer.flatFooted) {
    await h().createEffectsOn(target, [effect8b("Flat-Footed (Ambush Predator)", { statuses: ["flatFooted"], expiry: S().untilEndOfNextTurn(attacker), img: "icons/svg/falling.svg" })]);
    return { line: `<strong>Ambush Predator</strong>: a Deadly critical; ${esc(target.name)} is Flat-Footed until the end of your next turn.` };
  }
  return { raise: answer.raise, label: "Ambush Predator" };
}

async function pressurePointChoice(ctx) {
  const { attacker, target } = ctx;
  if (!featOf(attacker, "Pressure Point Mastery") || !pressurePointOffered({ severity: ctx.severity, melee: ctx.melee })) return null;
  const yes = await confirm("Pressure Point Mastery", `<p>A ${esc(ctx.severity)} critical on ${esc(target.name)}.</p><p><strong>Pressure Point Mastery</strong>: forgo this Strike's damage to raise the critical one step?</p>`);
  return yes ? { ...PRESSURE_POINT_ANSWER } : null;
}

/**
 * The weapon group a critical was struck with, as the Strike itself read it (an improvised weapon is Brawling through
 * Bruiser's declaration). The core tells the `known` offer; `trgPrimeStrikeResolved` is not told, so it is kept here
 * for Smash & Grab and Brawl King's Refocus.
 */
const KNOWN_GROUP = new Map();

export const B8B_CRITICAL_REACTIONS = Object.freeze({
  "eos-critical-group": { known: (ctx = {}) => { if (ctx.attacker?.uuid) KNOWN_GROUP.set(ctx.attacker.uuid, lower(ctx.attackGroup)); return null; } },
  "eos-pitfighters-precision": { known: (ctx = {}) => (ctx.attacker && ctx.target ? pitfighterChoice(ctx) : null) },
  "eos-ambush-predator": { known: (ctx = {}) => (ctx.attacker && ctx.target ? ambushChoice(ctx) : null) },
  "eos-pressure-point-mastery": { known: (ctx = {}) => (ctx.attacker && ctx.target ? pressurePointChoice(ctx) : null) }
});

/* ---- reactions around an attack ---- */

const isMelee = (ctx) => lower(ctx.check?.attackMode ?? ctx.attackMode) === "melee";

export const B8B_CHECK_REACTIONS = Object.freeze({
  /** Warding Tip: before a melee attack on the Longarm or an ally beside them, the attacker in the Reach weapon's reach. */
  "eos-warding-tip": {
    async before(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.actor || !isMelee(ctx)) return null;
      const victim = await S().targetOfCheck(ctx);
      if (!victim || victim === ctx.actor) return null;
      const victimToken = S().tokenOf(victim);
      const wardens = [];
      if (featOf(victim, "Warding Tip")) wardens.push(victim);
      if (victimToken) {
        for (const near of await S().tokensNear(victim, 5, (t) => t.actor && t.actor !== ctx.actor && featOf(t.actor, "Warding Tip") && S().sameSide(t, victimToken))) wardens.push(near.actor);
      }
      for (const warden of wardens) {
        const weapon = readyWeapons(warden).find(hasReach);
        if (!weapon) continue;
        const feet = await feetBetween(warden, ctx.actor);
        if (Number.isFinite(feet) && feet > reachOf(warden, weapon)) continue;
        const who = warden === victim ? "you" : esc(victim.name);
        const { answer, result } = await h().askReactor(warden, {
          title: "Warding Tip", content: `<p>${esc(ctx.actor.name)} attempts a melee attack against ${who}.</p><p><strong>Warding Tip</strong>: your reaction for an attack of opportunity with ${esc(weapon.name)} first? On a hit, its attack takes −2.</p>`,
          step: "eos-b8b-warding-tip", data: { foeUuid: ctx.actor.uuid, weaponId: weapon.id }
        });
        if (answer && answer !== "no" && result === true) return { modifiers: [{ ...WARDING_TIP_ROW, label: `Warding Tip (${warden.name})` }], line: `<strong>Warding Tip</strong>: ${esc(warden.name)}'s attack of opportunity hit; this attack takes −2 circumstance.` };
      }
      return null;
    },
    /** Drunken Footwork and Veil Counter: a melee attack that missed. */
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.failed || !ctx.actor || !isMelee(ctx)) return null;
      const missed = await S().targetOfCheck(ctx);
      if (!missed || missed === ctx.actor) return null;
      if (featOf(missed, "Drunken Footwork")) {
        await h().askReactor(missed, { title: "Drunken Footwork", content: `<p>${esc(ctx.actor.name)} misses you with a melee attack.</p><p><strong>Drunken Footwork</strong>: your reaction for a Step?</p>`, step: "eos-b8b-drunken-footwork" });
      }
      if (featOf(missed, "Veil Counter") && meleeWeapons(missed).length) {
        const feet = await feetBetween(missed, ctx.actor);
        const reach = Math.max(...meleeWeapons(missed).map((w) => reachOf(missed, w)));
        if (!Number.isFinite(feet) || feet <= reach) {
          await h().askReactor(missed, { title: "Veil Counter", content: `<p>${esc(ctx.actor.name)} misses you with a melee Strike.</p><p><strong>Veil Counter</strong>: your reaction for a melee Strike in return? On a hit: −10 feet Speed and no Step until your next turn starts.</p>`, step: "eos-b8b-veil-counter", data: { foeUuid: ctx.actor.uuid } });
        }
      }
      return null;
    }
  }
});

async function applyPerfectHunter(target, result) {
  const hp = whole(target.system?.resources?.hp?.value);
  if (result === "oneHP") {
    if (hp > 1) await target.update({ "system.resources.hp.value": 1 });
    return `${esc(target.name)} is reduced to 1 HP.`;
  }
  if (hp > 0) await h().applyTypedDamage(target, { amount: hp + whole(target.system?.resources?.hp?.temp), type: "untyped", dr: 0 });
  if (result === "dying") return `${esc(target.name)} is reduced to 0 HP and is dying.`;
  // THE SYSTEM'S OWN "DEAD" (0.12.1, found live): TRG Prime's defeated mark is "dying", a valued condition whose toggle asks for a value.
  const dead = (globalThis.CONFIG?.statusEffects ?? []).some((s) => s?.id === "dead") ? "dead" : (globalThis.CONFIG?.specialStatusEffects?.DEFEATED ?? "dead");
  await target.toggleStatusEffect?.(dead, { active: true, overlay: true });
  return `${esc(target.name)} is killed outright.`;
}

export const B8B_REACTION_STEPS = Object.freeze({
  async "eos-b8b-drunken-footwork"(actor) {
    const used = await flourish(actor, "eosDrunkenFootwork", "Drunken Footwork");
    if (!used) return false;
    if (!(await h().spendReaction(actor, "Drunken Footwork", { traits: "Flourish" }))) return false;
    await used();
    await stepFree(actor, "Drunken Footwork");
    return true;
  },

  async "eos-b8b-veil-counter"(actor, _answer, data = {}) {
    const foe = await foeFrom(data.foeUuid);
    if (!foe) return false;
    const weapon = await pickWeapon(actor, "Veil Counter", meleeWeapons(actor));
    if (!weapon) return false;
    if (!(await h().spendReaction(actor, "Veil Counter", { traits: "Attack" }))) return false;
    const check = await strikeAimedAt(foe, () => h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, optionLabel: "Veil Counter" }));
    const lines = [`A melee Strike at ${esc(foe.name)} in return. <em>Reaction spent.</em>`];
    if (check?.attackOutcome?.hits) {
      await h().createEffectsOn(foe, [effect8b("Veil Counter: −10 feet Speed, no Step", { system: veilCounterHold(), expiry: S().untilStartOfNextTurn(actor), img: "icons/svg/net.svg" })]);
      lines.push(`A hit: ${esc(foe.name)} takes −10 feet to its Speed and cannot Step until the start of your next turn.`);
    }
    await card(actor, "Veil Counter", lines);
    return true;
  },

  /** Answers true only when the attack of opportunity hit: the triggering attack then takes −2. */
  async "eos-b8b-warding-tip"(actor, _answer, data = {}) {
    const foe = await foeFrom(data.foeUuid);
    const weapon = actor.items.get(data.weaponId) ?? readyWeapons(actor).find(hasReach);
    if (!foe || !weapon) return false;
    const used = await flourish(actor, "eosWardingTip", "Warding Tip", "Attack, Flourish");
    if (!used) return false;
    if (!(await h().spendReaction(actor, "Warding Tip", { traits: "Attack" }))) return false;
    await used();
    const check = await strikeAimedAt(foe, () => h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, reachAlreadyEstablished: true, optionLabel: "Warding Tip" }));
    const hit = Boolean(check?.attackOutcome?.hits);
    await card(actor, "Warding Tip", [`An attack of opportunity at ${esc(foe.name)} before its attack is rolled.${hit ? " A hit: its attack takes −2 circumstance." : ""} <em>Reaction spent; once a turn.</em>`]);
    return hit;
  },

  async "eos-b8b-instinctive-throw"(actor) {
    const foe = targetsOf()[0];
    if (!foe || foe === actor) return warn("Instinctive Throw: target a creature you were aware of before the combat began, then use a thrown Strike from your sheet at 0 AP.");
    const weapon = await pickWeapon(actor, "Instinctive Throw", readyWeapons(actor).filter(throwable));
    if (!weapon) return false;
    await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, optionLabel: "Instinctive Throw" });
    await card(actor, "Instinctive Throw", [`A thrown Strike at ${esc(foe.name)} as you roll initiative. <em>Free.</em>`]);
    return true;
  },

  async "eos-b8b-iron-veil"(actor) { return useIronVeil(actor); },

  /** Asked of whoever owns the target (the GM, for a creature of theirs): Q3. */
  async "eos-b8b-perfect-hunter"(target, _answer, data = {}) {
    const line = await applyPerfectHunter(target, data.result);
    await card(target, "Perfect Hunter", [line]);
    return true;
  }
});

/* ---- after a Strike ---- */

async function perfectHunter(ctx) {
  const { attacker, target } = ctx;
  if (!featOf(attacker, "Perfect Hunter")) return;
  if (!perfectHunterApplies({ hits: ctx.hits, melee: ctx.melee, prey: await isPrey(attacker, target), undetected: undetected(attacker), flatFooted: Boolean(target.hasCondition?.("flatFooted")) })) return;
  const used = await flourish(attacker, "eosPerfectHunter", "Perfect Hunter");
  if (!used) return;
  await used();
  const dc = whole(attacker.system?.combat?.attack?.dc);
  const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Perfect Hunter — DC ${dc}`, type: "save", save: "fortitude", dc });
  const result = perfectHunterResult(save?.outcome?.degree?.key);
  const said = esc(save?.outcome?.degree?.label ?? "no save");
  if (!result) return void (await card(attacker, "Perfect Hunter", [`${esc(target.name)}: Fortitude save against your Attack DC (${dc}), by hand.`]));
  if (result === "normal") return void (await card(attacker, "Perfect Hunter", [`${esc(target.name)}: ${said}. The attack is resolved normally.`]));
  if (result === "half") {
    const extra = perfectHunterExtra(ctx.damageTaken);
    if (extra > 0) await h().applyTypedDamage(target, { amount: extra, type: lower(ctx.weapon?.system?.damageType) || "untyped", dr: 0 });
    return void (await card(attacker, "Perfect Hunter", [`${esc(target.name)}: ${said}. The Strike's damage is increased by 50%: ${extra} more.`]));
  }
  const what = { oneHP: "reduced to 1 HP", dying: "reduced to 0 HP and dying", killed: "killed outright (as an unmodified 100 on the critical roll)" }[result];
  await card(attacker, "Perfect Hunter", [`${esc(target.name)}: ${said}. It is ${what}, once the GM confirms.`]);
  // Q3: the GM confirms. A creature a player owns is not the GM's to answer for on screen, so it is applied by hand.
  if (target.hasPlayerOwner) return void (await card(attacker, "Perfect Hunter", [`<em>${esc(target.name)} is a player's character: for the GM to confirm and apply by hand.</em>`]));
  await h().askReactor(target, { title: "Perfect Hunter (GM)", content: `<p>${esc(attacker.name)}'s Perfect Hunter: ${esc(target.name)}'s Fortitude save is a ${said}.</p><p>Confirm: ${esc(target.name)} is ${what}?</p>`, step: "eos-b8b-perfect-hunter", data: { result } });
}

async function brawlKing(ctx, group) {
  const { attacker, target } = ctx;
  if (!inStance(attacker, "Brawl King") || !ctx.melee || !brawlingStrike(attacker, ctx.weapon, group)) return;
  const combat = combatOf(attacker);
  if (ctx.hits && combat) {
    const stamp = turnStamp(combat);
    if (attacker.getFlag(MODULE_ID, "brawlKingTurn") !== stamp) {
      await attacker.setFlag(MODULE_ID, "brawlKingTurn", stamp);
      await h().createEffectsOn(target, [effect8b("Brawl King: no reactions", { system: { noReactions: true }, expiry: S().untilStartOfNextTurn(target), img: "icons/svg/cancel.svg" })]);
      await card(attacker, "Brawl King", [`${esc(target.name)} is the first enemy you struck this turn: it cannot take reactions until the start of its next turn.`]);
    }
  }
  if (ctx.critical && attacker.getFlag(MODULE_ID, "brawlKingRefocus") !== (combat?.id ?? "none")) {
    if (await confirm("Brawl King", "<p>A critical with a Brawling weapon.</p><p><strong>Brawl King</strong>: Refocus now at 0 AP (once an encounter)?</p>")) {
      await attacker.setFlag(MODULE_ID, "brawlKingRefocus", combat?.id ?? "none");
      const { SKILL_ACTIONS } = await S().core("data/skill-actions.mjs");
      const action = SKILL_ACTIONS.find((a) => a.key === "refocus");
      if (action) await h().resolveAction(attacker, { ...action, apCost: "0", name: "Refocus (Brawl King)" }, { invokedSkillKey: "mentalFocus" });
      else warn("Brawl King: the core's Refocus was not found; Refocus by hand at 0 AP.");
    }
  }
}

/** trgPrimeStrikeResolved, on the client that rolled the Strike. */
export async function onStrikeResolvedB8b(ctx = {}) {
  const { attacker, target } = ctx;
  if (!attacker || !target || attacker === target || !ctx.resolved) return;
  const group = ctx.critical ? KNOWN_GROUP.get(attacker.uuid) ?? "" : "";
  KNOWN_GROUP.delete(attacker.uuid);
  await brawlKing(ctx, group);
  // Smash & Grab: a critical with a Brawling weapon.
  // Not on a reaction's own Strike (0.12.1, found live): the reaction is already spent.
  if (ctx.hits && ctx.critical && !ctx.isReaction && featOf(attacker, "Smash & Grab") && brawlingStrike(attacker, ctx.weapon, group)) {
    const pick = await h().chooseFromList("Smash & Grab", `A critical on ${target.name}: your reaction for`, [["grappleAttack", "a Grapple"], ["disarmAttack", "a Disarm"], ["", "Neither"]]);
    if (pick && (await h().spendReaction(attacker, "Smash & Grab"))) {
      aimAt(target);
      await basicAction(attacker, pick, "Smash & Grab");
    }
  }
  // Leverage the Blade: a hit with a Reach melee weapon.
  if (ctx.hits && ctx.melee && !ctx.isReaction && hasReach(ctx.weapon) && featOf(attacker, "Leverage the Blade")) {
    const used = await flourish(attacker, "eosLeverageTheBlade", "Leverage the Blade", "Attack, Flourish");
    if (used) {
      const pick = await h().chooseFromList("Leverage the Blade", `You hit ${target.name} with ${ctx.weapon.name}: your reaction for`, [["tripAttack", "a Trip"], ["shoveAttack", "a Shove"], ["", "Neither"]]);
      if (pick && (await h().spendReaction(attacker, "Leverage the Blade", { traits: "Attack" }))) {
        await used();
        aimAt(target);
        await basicAction(attacker, pick, "Leverage the Blade");
      }
    }
  }
  await perfectHunter(ctx);
}

/** trgPrimeInitiativeRolled: Instinctive Throw (not if surprised: reading 12), and Sudden Reposition's Iron Veil (surprised or not). */
export async function onInitiativeRolledB8b(ctx = {}) {
  const actor = ctx.actor ?? ctx.combatant?.actor;
  const combat = ctx.combat ?? globalThis.game?.combat;
  if (!actor || !combat?.id || !S().isActingGM()) return;
  const done = actor.getFlag(MODULE_ID, "initiativeOffers8b");
  if (done === combat.id) return;
  const wantsThrow = Boolean(featOf(actor, "Instinctive Throw")) && readyWeapons(actor).some(throwable);
  const wantsVeil = Boolean(featOf(actor, "Sudden Reposition")) && Array.from(actor.items ?? []).some((i) => i.type === "ability" && lower(i.name) === "iron veil") && !inStance(actor, "Iron Veil");
  if (!wantsThrow && !wantsVeil) return;
  await actor.setFlag(MODULE_ID, "initiativeOffers8b", combat.id);
  const combatant = ctx.combatant ?? Array.from(combat.combatants ?? []).find((c) => c.actor === actor);
  const surprised = Boolean(combatant?.getFlag?.(SYSTEM_ID, "surprised"));
  if (wantsVeil) await h().askReactor(actor, { title: "Sudden Reposition", content: `<p>You roll initiative${surprised ? " (surprised)" : ""}.</p><p><strong>Sudden Reposition</strong>: enter Iron Veil at once, with its Step?</p>`, step: "eos-b8b-iron-veil" });
  if (wantsThrow && !surprised) await h().askReactor(actor, { title: "Instinctive Throw", content: "<p>You roll initiative.</p><p><strong>Instinctive Throw</strong>: target one creature you were aware of before the combat began, then answer Yes for a thrown Strike at it.</p>", step: "eos-b8b-instinctive-throw" });
}

/** What Block 8b lends to Block 8a's own code: Sudden Reposition's Step on entering Iron Veil; the turn's "undetected" mark. */
export function installBlock8bExtensions() {
  B8_EXT.afterIronVeil = async (actor) => { if (featOf(actor, "Sudden Reposition")) await stepFree(actor, "Sudden Reposition"); };
  B8_EXT.afterUndetected = async (actor) => { if (featOf(actor, "Ambush Predator") || featOf(actor, "Perfect Hunter")) await markUndetected(actor); };
}
