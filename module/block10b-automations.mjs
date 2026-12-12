/**
 * Echoes of Steel — Block 10b: Chapter 6's firearms.
 *
 * Through TRG Prime 3.721.28 (R-0082):
 *   loading      `registerReloadStep` (one kind of round and one propellant,
 *                chosen as the reload completes), the weapon's
 *                `loadedAmmunition`, and `registerWeaponRefusal` (nothing to
 *                load it with; jammed; in need of repair);
 *   each shot    `trgPrimeAmmunitionSpent` (the charge of propellant that goes
 *                with the round);
 *   the weapon   `registerWeaponEnhancement`: disadvantage when fired engaged,
 *                Ballistic's doubled Armour Rending against armour that is not
 *                rigid, the propellant's and the round's change to the Fumble
 *                DC and to damage, −2 with the wrong rounds;
 *   misfires     `registerFumbleTable` and `trgPrimeWeaponFumble`;
 *   the actions  Clear Jam, Cycle the Action, Scatter Shot (Spread) and the
 *                GM's Firearm Repaired, as basic actions;
 *   Gunslinger   Trick Shot on `trgPrimeStrikeResolved`; Fan the Hammer and
 *                One Last Shot from their own entries.
 *
 * AS RULED BY GRAHAM, 7 December 2026: see tools/content/block10b.mjs.
 *
 * THE CORE RULE FOR A RESULT A TEXT DOES NOT NAME (Graham, 7 December 2026):
 * a Partial is a Failure. Trick Shot's saves name only "succeed", so a Partial
 * fails.
 *
 * READINGS, CONFIRMED BY GRAHAM ON 8 DECEMBER 2026 ("Yes to all readings to
 * confirm"; the release notes list them): a charge of
 * propellant is spent with each shot, from the stack chosen at loading;
 * reloading a weapon that still holds rounds re-types every round in it;
 * Spread's cone is the width of the core's cone template; Trick Shot is
 * offered once the Strike has resolved, and spends the ability's Focus use.
 */
import { B6_SHARED } from "./block6-automations.mjs";
import { BOOK_B10B } from "./block10b-text.mjs";

const SYSTEM_ID = "trg-prime";
const MODULE_ID = "trg-echoes-of-steel";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);
const h = () => B6_SHARED.helpers();
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const featOf = (actor, name) => B6_SHARED.featOf(actor, name);

/* ------------------------------------------------------------------ */
/* What a firearm is, and the state it is in                            */
/* ------------------------------------------------------------------ */

export const isFirearm = (weapon) => weapon?.type !== "ammunition" && weapon?.flags?.[SYSTEM_ID]?.eosFirearm === true;
const traitList = (weapon) => String(weapon?.system?.traits ?? "").split(",").map((t) => lower(t)).filter(Boolean);
export const hasTrait = (weapon, trait) => traitList(weapon).includes(lower(trait));
/** The family a firearm is loaded from, as the core reads it. */
export const familyOf = (weapon) => lower(weapon?.system?.ammunitionFamily) || lower(weapon?.system?.group);
/** How many rounds it holds now: its magazine, or the one round of a weapon loaded shot by shot. */
export const roundsHeld = (weapon) => (whole(weapon?.flags?.[SYSTEM_ID]?.eosCapacity) > 1 ? Math.max(0, whole(weapon?.system?.magazine)) : (weapon?.system?.loaded ? 1 : 0));

/**
 * The module's record on a firearm: how it is loaded and what is wrong with it.
 * `jam` "" | "jam" | "severe"; `cycle` an interrupted cycle; `repair` it needs
 * repair; `destroyed`; `propellantId`/`propellant` the stack and grade loaded;
 * `round` the kind of round ("standard", "piercingCore", …); `wrong` the rounds
 * do not fit the weapon.
 */
export function firearmState(weapon) {
  const s = weapon?.flags?.[MODULE_ID]?.firearm ?? {};
  return {
    jam: ["jam", "severe"].includes(s.jam) ? s.jam : "", cycle: s.cycle === true, repair: s.repair === true, destroyed: s.destroyed === true,
    propellantId: String(s.propellantId ?? ""), propellant: String(s.propellant ?? ""), round: String(s.round ?? ""), wrong: s.wrong === true
  };
}

export const PROPELLANTS = Object.freeze({
  common: Object.freeze({ label: "Common Propellant", fumbleDc: 0, damage: 0 }),
  refined: Object.freeze({ label: "Refined Propellant", fumbleDc: -2, damage: 0 }),
  synergised: Object.freeze({ label: "Synergised Propellant", fumbleDc: -2, damage: 2 })
});
/** "The unstable nature of crystalline ammunition increases the Fumble DC of the firearm by 2." */
export const CRYSTALLINE_FUMBLE_DC = 2;
/** "Using incorrect or improvised ammunition imposes a −2 penalty to Attack Bonus". */
export const WRONG_AMMUNITION_ATTACK = -2;

/**
 * Why a firearm may not be fired or reloaded now, or null.
 * `facts`: `{ shared, charges, spread, rounds, propellants }` — a shot already
 * paid for; charges left in the propellant loaded; a Spread weapon about to be
 * fired by an ordinary Strike; rounds and propellant stacks to load it with.
 */
export function firearmRefusal(name, state, use, facts = {}) {
  if (state.destroyed) return `${name} is destroyed.`;
  if (state.repair) return `${name} needs repair before it can be fired or reloaded (Repair, with the Gunsmithing specialist skill).`;
  if (state.jam) return `${name} is jammed: clear the jam first (Clear Jam, ${state.jam === "severe" ? 3 : 2} AP).`;
  if (use === "strike") {
    if (facts.shared) return null;
    if (state.cycle) return `${name}'s cycle was interrupted: Cycle the Action first (1 AP).`;
    if (facts.spread) return `${name} fires a cone: use Scatter Shot.`;
    if (facts.loaded && whole(facts.charges) <= 0) return `${name} has no propellant left for the shot: reload it with another.`;
    return null;
  }
  if (use === "reload") {
    if (!whole(facts.rounds)) return `${name}: you carry no ammunition for it.`;
    if (!whole(facts.propellants)) return `${name}: you carry no propellant.`;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* What the weapon rule says                                            */
/* ------------------------------------------------------------------ */

/** Gunforge Resonance: "reduce its total Load by 1 (minimum 1)", on a full reload. */
export const gunforgeReduction = (load, hasFeat) => (hasFeat && whole(load) >= 2 ? 1 : 0);

/**
 * `registerWeaponEnhancement`: everything a firearm changes about its own
 * Strike and reload. Pure: `facts` is `{ gunforge }`.
 */
export function firearmRule(weapon, facts = {}) {
  if (!isFirearm(weapon)) return null;
  const state = firearmState(weapon);
  const out = [{ label: "Firearm", engagedDisadvantage: true }];
  if (hasTrait(weapon, "Ballistic")) out.push({ label: "Ballistic", rendingVersusNonRigid: 2 });
  const propellant = PROPELLANTS[state.propellant];
  if (propellant?.fumbleDc || propellant?.damage) {
    out.push({ label: propellant.label, ...(propellant.fumbleDc ? { fumbleDc: propellant.fumbleDc } : {}), ...(propellant.damage ? { damage: propellant.damage, damageType: "untyped" } : {}) });
  }
  if (state.round === "crystalline") out.push({ label: "Crystalline Rounds", fumbleDc: CRYSTALLINE_FUMBLE_DC });
  if (state.wrong) out.push({ label: "Incorrect ammunition", attack: WRONG_AMMUNITION_ATTACK, attackType: "untyped" });
  const cut = gunforgeReduction(weapon?.flags?.[SYSTEM_ID]?.eosLoad, facts.gunforge === true);
  if (cut) out.push({ label: "Gunforge Resonance", reloadReduction: cut });
  return out;
}

/* ------------------------------------------------------------------ */
/* Loading                                                              */
/* ------------------------------------------------------------------ */

const isRoundStack = (item) => item?.type === "ammunition" && Boolean(item.flags?.[SYSTEM_ID]?.eosRound) && whole(item.system?.quantity) > 0;
const isPropellantStack = (item) => item?.type === "ammunition" && Boolean(item.flags?.[SYSTEM_ID]?.eosPropellant) && whole(item.system?.quantity) > 0;

/**
 * What a creature can load a firearm with: rounds that fit it, rounds that do
 * not ("incorrect … ammunition"), and propellant. The Blunderbuss takes
 * Scatter Loads and nothing else (Graham, 7 December 2026), and Scatter Loads
 * go in nothing else.
 */
export function loadChoices(items, weapon) {
  const family = familyOf(weapon);
  const all = Array.from(items ?? []);
  const rounds = all.filter(isRoundStack);
  const fits = (item) => lower(item.system?.compatibleWeaponGroup) === family;
  const scatterOnly = family === "blunderbuss";
  return {
    fitting: rounds.filter(fits),
    wrong: scatterOnly ? [] : rounds.filter((item) => !fits(item) && lower(item.system?.compatibleWeaponGroup) !== "blunderbuss"),
    propellants: all.filter(isPropellantStack)
  };
}

/** How many rounds a reload can put in from a stack, beside those the weapon already holds from it. */
export function roundsFromStack(wanted, stackRounds, held) {
  return Math.max(0, Math.min(whole(wanted), whole(stackRounds) - Math.max(0, whole(held))));
}

async function choose(title, label, options) {
  if (options.length <= 1) return options[0]?.[0] ?? null;
  return (await h().chooseFromList(title, label, options)) ?? options[0][0];
}

/** `registerReloadStep`: what went in. */
export async function firearmReloadStep(ctx = {}) {
  const { actor, weapon } = ctx;
  if (!actor || !isFirearm(weapon)) return null;
  const choices = loadChoices(actor.items, weapon);
  const rounds = [...choices.fitting, ...choices.wrong];
  if (!rounds.length || !choices.propellants.length) return { rounds: 0, lines: [`<em>Nothing went in: ${actor.name} carries ${rounds.length ? "no propellant" : "no ammunition for it"}.</em>`] };
  const roundId = await choose(`${weapon.name} — ammunition`, "Rounds", rounds.map((item) => [item.id, `${item.name} — ${whole(item.system.quantity)} left${choices.wrong.includes(item) ? " (incorrect: −2 to attack, misfires rolled twice)" : ""}`]));
  const round = rounds.find((item) => item.id === roundId) ?? rounds[0];
  const propellantId = await choose(`${weapon.name} — propellant`, "Propellant", choices.propellants.map((item) => [item.id, `${item.name} — ${whole(item.system.quantity)} left`]));
  const propellant = choices.propellants.find((item) => item.id === propellantId) ?? choices.propellants[0];
  const held = whole(ctx.held);
  const put = roundsFromStack(ctx.rounds, round.system.quantity, held);
  const wrong = choices.wrong.includes(round);
  await weapon.update({
    [`flags.${SYSTEM_ID}.loadedAmmunition`]: round.id,
    [`flags.${MODULE_ID}.firearm.propellantId`]: propellant.id,
    [`flags.${MODULE_ID}.firearm.propellant`]: String(propellant.flags?.[SYSTEM_ID]?.eosPropellant ?? "common"),
    [`flags.${MODULE_ID}.firearm.round`]: String(round.flags?.[SYSTEM_ID]?.eosRound ?? "standard"),
    [`flags.${MODULE_ID}.firearm.wrong`]: wrong
  });
  return {
    rounds: put,
    lines: [
      `Loaded with <strong>${esc(round.name)}</strong> and <strong>${esc(propellant.name)}</strong>.`,
      ...(wrong ? ["<em>Incorrect ammunition: −2 to attack, and a misfire is rolled twice, the higher kept.</em>"] : []),
      ...(put < whole(ctx.rounds) ? [`<em>Only ${put} ${put === 1 ? "round" : "rounds"} to put in.</em>`] : []),
      ...(held > 0 ? ["<em>The rounds it already held are counted as the same kind.</em>"] : [])
    ]
  };
}

const stackOf = (actor, id) => (id ? actor?.items?.get?.(id) ?? null : null);
let SHARED_SHOT = 0;

/** `registerWeaponRefusal`. Not awaited: reads only what is already on the sheet. */
export function firearmRefusalFor(ctx = {}) {
  const { actor, weapon, use } = ctx;
  if (!isFirearm(weapon)) return null;
  const state = firearmState(weapon);
  const choices = use === "reload" ? loadChoices(actor?.items, weapon) : null;
  return firearmRefusal(weapon.name, state, use, {
    shared: SHARED_SHOT > 0,
    loaded: roundsHeld(weapon) > 0,
    charges: whole(stackOf(actor, state.propellantId)?.system?.quantity),
    spread: hasTrait(weapon, "Spread"),
    rounds: choices ? choices.fitting.length + choices.wrong.length : 0,
    propellants: choices ? choices.propellants.length : 0
  });
}

/** `trgPrimeAmmunitionSpent`: the charge that goes with the round. */
export async function onAmmunitionSpentB10b(ctx = {}) {
  const { actor, weapon } = ctx;
  if (!actor || !isFirearm(weapon) || !B6_SHARED.forMe(actor)) return;
  const stack = stackOf(actor, firearmState(weapon).propellantId);
  if (!stack) return;
  await stack.update({ "system.quantity": Math.max(0, whole(stack.system?.quantity) - 1) });
}

/* ------------------------------------------------------------------ */
/* Misfires                                                             */
/* ------------------------------------------------------------------ */

const CORE_FOOT = "Your weapon slips in your hand and you fire it into your own foot. For Piercing or Slashing weapons, you inflict 1d4 recurring bleed to yourself, for Bludgeoning you have just inflicted 1d10 damage ignoring DR & Resistance.";
const CORE_FRIENDLY = "You have somehow managed to attack one of your allies, reroll this attack against a randomly selected ally within range. If no allies are within range you inflict a Critical Injury to yourself.";
const CORE_ERRANT = "Reroll the attack targeting a random ally within range ignoring MAP. If no allies are available, you instead target a bystander or inflict a critical to yourself.";

/**
 * What each row is to the module: `key` and `manual` for a row the module
 * settles itself; `reads` for the Core Rulebook's wording of the same rule
 * where the book words it differently (the printed text is what is shown);
 * `allyRangeIncrements` 1 for "First range" (Graham, 7 December 2026).
 */
export const MISFIRE_ROW_RULES = Object.freeze({
  "Failed Discharge": Object.freeze({ key: "failedDischarge", manual: true }),
  "Interrupted Cycle": Object.freeze({ key: "interruptedCycle", manual: true }),
  "Shot in the Foot": Object.freeze({ reads: CORE_FOOT }),
  Jam: Object.freeze({ key: "jam", manual: true }),
  "Friendly Fire": Object.freeze({ reads: CORE_FRIENDLY, allyRangeIncrements: 1 }),
  "Severe Jam": Object.freeze({ key: "severeJam", manual: true }),
  "Alchemical Backlash": Object.freeze({ key: "backlash", manual: true }),
  "Seized Mechanism": Object.freeze({ key: "seized", manual: true }),
  "Ruptured Mechanism": Object.freeze({ key: "ruptured", manual: true }),
  "Errant Shot": Object.freeze({ reads: CORE_ERRANT, allyRangeIncrements: 1 }),
  "Catastrophic Failure": Object.freeze({ key: "catastrophic", manual: true })
});

export const MISFIRE_ROWS = Object.freeze(BOOK_B10B.misfire.map((row) => Object.freeze({ ...row, ...(MISFIRE_ROW_RULES[row.name] ?? {}) })));

export const MISFIRE_TABLE = Object.freeze({
  label: "Firearm Fumble/Misfire",
  applies: (_weaponSystem, ctx = {}) => isFirearm(ctx.weapon),
  rows: MISFIRE_ROWS,
  // "If you are using incorrect or improvised ammunition, roll twice and apply the higher result".
  rollTwice: (ctx = {}) => firearmState(ctx.weapon).wrong
});

/** "1d8" → { count: 1, faces: 8 }; "2d10" → { count: 2, faces: 10 }. */
export function baseDice(damage) {
  const m = String(damage ?? "").trim().match(/^(\d*)d(\d+)/i);
  return m ? { count: Math.max(1, whole(m[1] || 1)), faces: whole(m[2]) } : { count: 0, faces: 0 };
}

/**
 * What a row the module settles does. "Misfire damage uses the listed base
 * weapon damage dice without modifiers, extra dice, ammunition effects or
 * critical injuries."
 *
 * @returns {{state: object, damage: string, damageType: string, losesRounds: boolean}|null}
 */
export function misfireOutcome(key, weaponSystem = {}) {
  const dice = baseDice(weaponSystem.damage);
  const type = lower(weaponSystem.damageType) || "piercing";
  switch (key) {
    case "failedDischarge": return { state: {}, damage: "", damageType: "", losesRounds: false };
    case "interruptedCycle": return { state: { cycle: true }, damage: "", damageType: "", losesRounds: false };
    case "jam": return { state: { jam: "jam" }, damage: "", damageType: "", losesRounds: false };
    case "severeJam": return { state: { jam: "severe" }, damage: "", damageType: "", losesRounds: false };
    case "backlash": return { state: { jam: "jam" }, damage: dice.count ? `${dice.count}d6` : "", damageType: "fire", losesRounds: false };
    case "seized": return { state: { repair: true }, damage: "", damageType: "", losesRounds: false };
    case "ruptured": return { state: { repair: true }, damage: dice.count ? `${dice.count}d${dice.faces}` : "", damageType: type, losesRounds: true };
    case "catastrophic": return { state: { destroyed: true }, damage: dice.count ? `${dice.count * 2}d${dice.faces}` : "", damageType: type, losesRounds: true };
    default: return null;
  }
}

const stateUpdates = (state) => Object.fromEntries(Object.entries(state).map(([k, v]) => [`flags.${MODULE_ID}.firearm.${k}`, v]));

/** `trgPrimeWeaponFumble`: the rows the module settles. */
export async function onWeaponFumbleB10b(ctx = {}) {
  const { attacker: actor, weapon, row } = ctx;
  if (!actor || !isFirearm(weapon) || !row?.key || !B6_SHARED.forMe(actor)) return;
  const outcome = misfireOutcome(row.key, weapon.system);
  if (!outcome) return;
  const lines = [];
  const updates = stateUpdates(outcome.state);
  if (outcome.losesRounds) {
    const lost = roundsHeld(weapon);
    const stack = stackOf(actor, weapon.flags?.[SYSTEM_ID]?.loadedAmmunition);
    if (lost > 0 && stack) await stack.update({ "system.quantity": Math.max(0, whole(stack.system?.quantity) - lost) });
    updates["system.magazine"] = 0;
    updates["system.loaded"] = false;
    if (lost > 0) lines.push(`The ${lost} ${lost === 1 ? "round" : "rounds"} left in it ${lost === 1 ? "is" : "are"} lost.`);
  }
  if (Object.keys(updates).length) await weapon.update(updates);
  if (outcome.damage) {
    const roll = await new globalThis.Roll(outcome.damage).evaluate();
    const dealt = await h().applyTypedDamage(actor, { amount: roll.total, type: outcome.damageType });
    lines.push(`${esc(actor.name)} takes ${outcome.damage} ${outcome.damageType} damage: <strong>${roll.total}</strong> rolled, ${whole(dealt?.applied)} taken.`);
  }
  const after = { ...firearmState(weapon), ...outcome.state };
  if (after.destroyed) lines.push(`<strong>${esc(weapon.name)} is destroyed.</strong> It cannot be repaired.`);
  else if (after.repair) lines.push(`<strong>${esc(weapon.name)} needs repair</strong> before it can be fired or reloaded (Repair, with the Gunsmithing specialist skill; then Firearm Repaired).`);
  else if (after.jam) lines.push(`<strong>${esc(weapon.name)} is jammed.</strong> Clear Jam: ${after.jam === "severe" ? 3 : 2} AP.`);
  else if (after.cycle) lines.push(`<strong>${esc(weapon.name)} cannot be fired again</strong> until you Cycle the Action (1 AP). Its remaining rounds are unaffected.`);
  else lines.push("The firearm fails to discharge. Nothing more.");
  await card(actor, `Misfire: ${row.name}`, lines);
}

/* ------------------------------------------------------------------ */
/* The actions                                                          */
/* ------------------------------------------------------------------ */

export const CLEAR_JAM_ACTION = Object.freeze({
  key: "eosClearJam", hiddenByDefault: true, name: "Clear Jam", traits: "Manipulate", apCost: "2", checkType: "none",
  requirements: BOOK_B10B.clearJam[1].replace(/^Action 2 AP; Requirements\s*/, ""),
  description: `${BOOK_B10B.clearJam[2]} A Severe Jam takes 3 AP: the third is taken as the jam is cleared.`
});
export const CYCLE_ACTION = Object.freeze({
  key: "eosCycleAction", hiddenByDefault: true, name: "Cycle the Action", traits: "Manipulate", apCost: "1", checkType: "none",
  requirements: "You are wielding a firearm whose cycle was interrupted.",
  description: "Interrupted Cycle (Firearm Fumble/Misfire table): the firearm cannot be fired again until you expend 1 AP (Manipulate). Remaining ammunition is unaffected."
});
export const SCATTER_SHOT_ACTION = Object.freeze({
  key: "eosScatterShot", hiddenByDefault: true, name: "Scatter Shot", traits: "Attack", apCost: "0", checkType: "none",
  requirements: "You are wielding a loaded firearm with the Spread trait. Target a creature first.",
  description: "Spread: loaded with scatter loads, the weapon attacks all targets within a cone equal to half its first range increment. Target one creature to aim the cone; every creature in it, friend or foe, is attacked with one roll, and a single scatter load is expended. The Strike itself is paid for as any Strike is."
});
export const REPAIRED_ACTION = Object.freeze({
  key: "eosFirearmRepaired", hiddenByDefault: true, name: "Firearm Repaired", traits: "", apCost: "0", checkType: "none",
  requirements: "A firearm you carry has been successfully repaired (Repair, with the Gunsmithing specialist skill).",
  description: "Marks a firearm that needed repair as working again, once the Repair check has been made and passed. A destroyed firearm cannot be repaired."
});
/*
 * HIDDEN UNTIL CHOSEN (0.21.2; Graham, 12 December 2026: "any basic action
 * that involves firearms should be hidden by default and only show if the
 * character selects it to"). `hiddenByDefault` keeps each off a character's
 * Actions tab until that character shows it with Choose actions (core
 * 3.721.45; an older core ignores the field and shows them, as before).
 */
export const ACTIONS_10B = Object.freeze([CLEAR_JAM_ACTION, CYCLE_ACTION, SCATTER_SHOT_ACTION, REPAIRED_ACTION]);

const firearmsOf = (actor) => Array.from(actor?.items ?? []).filter((i) => i.type === "weapon" && isFirearm(i));
const readyFirearms = (actor) => firearmsOf(actor).filter((w) => w.system?.equipped);
async function pick(label, list) {
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const id = await h().chooseFromList(label, "Firearm", list.map((w) => [w.id, w.name]));
  return list.find((w) => w.id === id) ?? null;
}
const inCombat = (actor) => { const c = globalThis.game?.combat; return Boolean(c?.started && Array.from(c.combatants ?? []).some((x) => x.actor === actor || x.actorId === actor?.id)); };

/** A Severe Jam's third AP: whether it can be paid, and what is left. */
export function severeJamPayment(apNow, combat) {
  if (!combat) return { ok: true, left: whole(apNow) };
  return whole(apNow) >= 1 ? { ok: true, left: whole(apNow) - 1 } : { ok: false, left: whole(apNow) };
}

async function clearJam(actor) {
  const jammed = readyFirearms(actor).filter((w) => firearmState(w).jam);
  if (!jammed.length) return void warn(`Clear Jam: ${actor.name} wields no jammed firearm.`);
  const weapon = await pick("Clear Jam", jammed);
  if (!weapon) return;
  if (firearmState(weapon).jam === "severe") {
    const pay = severeJamPayment(actor.system?.resources?.ap?.value, inCombat(actor));
    if (!pay.ok) {
      await actor.update({ "system.resources.ap.value": whole(actor.system?.resources?.ap?.value) + 2 });
      return void warn(`Clear Jam: ${weapon.name}'s jam is severe and takes 3 AP. The 2 AP are returned.`);
    }
    if (inCombat(actor)) await actor.update({ "system.resources.ap.value": pay.left });
  }
  const severe = firearmState(weapon).jam === "severe";
  await weapon.update({ [`flags.${MODULE_ID}.firearm.jam`]: "" });
  await card(actor, "Clear Jam", [`${esc(weapon.name)} is cleared and in working order${severe ? " (a Severe Jam: 3 AP)" : ""}. Its rounds are as they were.`]);
}

async function cycleAction(actor) {
  const stuck = readyFirearms(actor).filter((w) => firearmState(w).cycle);
  if (!stuck.length) return void warn(`Cycle the Action: ${actor.name} wields no firearm whose cycle was interrupted.`);
  const weapon = await pick("Cycle the Action", stuck);
  if (!weapon) return;
  await weapon.update({ [`flags.${MODULE_ID}.firearm.cycle`]: false });
  await card(actor, "Cycle the Action", [`${esc(weapon.name)} can be fired again.`]);
}

async function firearmRepaired(actor) {
  const broken = firearmsOf(actor).filter((w) => firearmState(w).repair && !firearmState(w).destroyed);
  if (!broken.length) return void warn(`Firearm Repaired: ${actor.name} carries no firearm in need of repair.`);
  const weapon = await pick("Firearm Repaired", broken);
  if (!weapon) return;
  await weapon.update({ [`flags.${MODULE_ID}.firearm.repair`]: false, [`flags.${MODULE_ID}.firearm.jam`]: "", [`flags.${MODULE_ID}.firearm.cycle`]: false });
  await card(actor, "Firearm Repaired", [`${esc(weapon.name)} is repaired and in working order.`]);
}

/* ---- Spread ---- */

/** The core's cone template angle, where it says; Foundry's own otherwise. */
export const CONE_ANGLE = 53.13;

/**
 * Is `point` inside a cone from `origin` aimed at `toward`? Feet throughout;
 * the creature aimed at is always in it.
 */
export function inCone(origin, toward, point, lengthFeet, angleDegrees = CONE_ANGLE) {
  const ax = toward.x - origin.x; const ay = toward.y - origin.y;
  const px = point.x - origin.x; const py = point.y - origin.y;
  const dist = Math.hypot(px, py);
  if (dist > Number(lengthFeet) + 1e-6) return false;
  if (dist < 1e-6) return false;
  const aim = Math.hypot(ax, ay);
  if (aim < 1e-6) return false;
  const cos = (ax * px + ay * py) / (aim * dist);
  return cos >= Math.cos((Number(angleDegrees) / 2) * Math.PI / 180) - 1e-9;
}
/** A token is named as the core's own cards name it: by its creature (seen live, 8 December 2026: a card naming the token beside cards naming the actor). */
export const nameOf = (token) => token?.actor?.name ?? token?.name ?? "";

/** "A cone equal to half the weapon's first range increment." */
export const spreadLength = (rangeIncrement) => Math.max(5, Math.floor(whole(rangeIncrement) / 2));

async function scatterShot(actor) {
  const list = readyFirearms(actor).filter((w) => hasTrait(w, "Spread"));
  if (!list.length) return void warn(`Scatter Shot: ${actor.name} wields no firearm with the Spread trait.`);
  const weapon = await pick("Scatter Shot", list);
  if (!weapon) return;
  // Its own Strikes are let through as one shared shot, so what would stop an ordinary shot is asked here first.
  const state = firearmState(weapon);
  const refused = firearmRefusal(weapon.name, state, "strike", { loaded: roundsHeld(weapon) > 0, charges: whole(stackOf(actor, state.propellantId)?.system?.quantity) });
  if (refused) return void warn(refused);
  const aimed = Array.from(globalThis.game?.user?.targets ?? [])[0];
  const mine = B6_SHARED.tokenOf(actor);
  if (!aimed || !mine) return void warn("Scatter Shot: target a creature to aim the cone at first.");
  const { distanceBetween } = await B6_SHARED.core("combat/geometry.mjs");
  const length = spreadLength(weapon.system?.rangeIncrement);
  const feet = distanceBetween(mine, aimed);
  if (feet === null || feet > length) return void warn(`Scatter Shot: ${nameOf(aimed)} is ${feet} feet away; ${weapon.name}'s cone is ${length} feet long.`);
  const size = globalThis.canvas?.grid?.size || 100;
  const unit = globalThis.canvas?.grid?.distance || 5;
  const at = (t) => ({ x: (t.center?.x ?? t.x) / size * unit, y: (t.center?.y ?? t.y) / size * unit });
  const { isDead } = await B6_SHARED.core("combat/death-state.mjs");
  const others = (globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t.actor && t.id !== mine.id && t.id !== aimed.id && !isDead(t.actor)
    && distanceBetween(mine, t) !== null && distanceBetween(mine, t) <= length && inCone(at(mine), at(aimed), at(t), length + unit));
  const caught = [aimed, ...others];
  const stack = stackOf(actor, weapon.flags?.[SYSTEM_ID]?.loadedAmmunition);
  const { mapOfCheck } = await B6_SHARED.core("codex-action-rules.mjs");
  const sharedDamage = {};
  let dice = null; let map = 0;
  const struck = [];
  SHARED_SHOT += 1;
  try {
    for (const t of caught) {
      t.setTarget(true, { releaseOthers: true, groupSelection: false });
      const later = dice !== null;
      const check = await h().rollWeaponAttack(actor, weapon, {
        skipTargetPrompt: true, sharedDamage, optionLabel: "Scatter Shot",
        ...(later ? { apPaid: true, presetDice: dice, mapFrozen: true, mapOverride: map, presetAmmunition: stack } : {})
      });
      if (!later) {
        if (check === null || check === undefined) return;
        dice = check.dice; map = mapOfCheck(check.modifiers);
      }
      if (check) struck.push(nameOf(t));
    }
  } finally {
    SHARED_SHOT -= 1;
    for (const t of caught) t.setTarget(false, { releaseOthers: false, groupSelection: false });
    aimed.setTarget(true, { releaseOthers: true, groupSelection: false });
  }
  await card(actor, "Scatter Shot", [`One discharge of ${esc(weapon.name)}, met by every creature in a ${length}-foot cone: ${struck.map(esc).join(", ")}.`, "<em>One scatter load and one charge spent; one attack for the multiple attack penalty.</em>"]);
}

/** `trgPrimeActionResolved`. */
export async function onActionResolvedB10b(ctx = {}) {
  const actor = ctx.actor;
  if (!actor || !B6_SHARED.forMe(actor)) return;
  const key = ctx.action?.key;
  if (key === CLEAR_JAM_ACTION.key) return clearJam(actor);
  if (key === CYCLE_ACTION.key) return cycleAction(actor);
  if (key === SCATTER_SHOT_ACTION.key) return scatterShot(actor);
  if (key === REPAIRED_ACTION.key) return firearmRepaired(actor);
}

/* ------------------------------------------------------------------ */
/* Gunslinger                                                           */
/* ------------------------------------------------------------------ */

export const TRICK_SHOTS = Object.freeze({
  pin: Object.freeze({ label: "Pin Shot", save: "reflex", needsHit: true }),
  ricochet: Object.freeze({ label: "Ricochet", save: "", needsHit: false }),
  disarming: Object.freeze({ label: "Disarming Crack", save: "fortitude", needsHit: true }),
  smoke: Object.freeze({ label: "Smoke Veil", save: "", needsHit: false, expansion: true }),
  forceback: Object.freeze({ label: "Forceback Shot", save: "fortitude", needsHit: true, expansion: true })
});

/** The Trick Shots a Strike may take. Disarming Crack needs an armed target. */
export function trickShotChoices({ hits = false, expansion = false, targetArmed = false } = {}) {
  return Object.entries(TRICK_SHOTS)
    .filter(([key, shot]) => (!shot.expansion || expansion) && (!shot.needsHit || hits) && (key !== "disarming" || targetArmed))
    .map(([key]) => key);
}
/** "All saving throws are made against your Attack DC"; Deadeye's Discipline: "you may use Mental Focus instead". */
export function trickShotDC({ attackDC = 0, mentalFocus = 0, deadeye = false } = {}) {
  const base = whole(attackDC);
  return deadeye ? Math.max(base, whole(mentalFocus) + 10) : base;
}
/** A save that names only success: Partial, Failure, Fumble and Blunder fail. */
export const trickShotSaveFailed = (degreeKey) => ["partial", "failure", "fumble", "blunder"].includes(lower(degreeKey));
/** Ricochet: "a second attack roll at –4", beside the multiple attack penalty as it stands (Graham, 7 December 2026). */
export const RICOCHET_ROW = Object.freeze({ label: "Ricochet", value: -4, type: "untyped" });
/** Forceback Shot: 5 feet on a failed save; "on a critical hit, they are pushed 10 feet and knocked Prone". */
export function forcebackResult({ critical = false, saveFailed = false } = {}) {
  if (critical) return { feet: 10, prone: true };
  return saveFailed ? { feet: 5, prone: false } : { feet: 0, prone: false };
}

const TRICK_ACT = Object.freeze({ key: "eosTrickShot", name: "Trick Shot", traits: "Flourish, Focus" });
/** The Trick Shot ability on the sheet: its Focus use is what a Trick Shot spends (the core: a Focus ability with no printed count has one use, restored by Refocus). */
export const trickShotItem = (actor) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && lower(i.name) === "trick shot") ?? null;
/** Whether a Trick Shot may be offered: the ability is held and its Focus use is not spent. */
export const trickShotReady = (item, usesLeft) => Boolean(item) && Number(usesLeft) > 0;
const armed = (actor) => Array.from(actor?.items ?? []).some((i) => i.type === "weapon" && i.system?.equipped && !i.system?.natural);
const nextTurn = () => { const c = globalThis.game?.combat; return c?.started ? { expiresRound: whole(c.round) + 1 } : {}; };
let IN_TRICK = false;

/**
 * A Trick Shot's save. TRG Prime 3.721.29 rolls a forced save where the creature is owned (R-0083): asked from a
 * player's screen for the GM's creature, the GM's client rolls it and the outcome comes back. Seen live as a player,
 * 8 December 2026, before that: the player's dice, and the creature's reactions offered to nobody.
 */
async function saveAgainst(attacker, target, save, dc, label) {
  const result = await h().rollCheck({ actor: target, label: `${target.name} — ${save === "reflex" ? "Reflex" : "Fortitude"} Save`, subtitle: `${label} — DC ${dc}`, type: "save", save, dc });
  return result?.outcome?.degree ?? null;
}

/** `trgPrimeStrikeResolved`: Trick Shot, and the Incendiary Rounds' fire on a critical. */
export async function onStrikeResolvedB10b(ctx = {}) {
  const { attacker, target, weapon } = ctx;
  if (!attacker || !target || !isFirearm(weapon) || !B6_SHARED.forMe(attacker)) return;
  if (ctx.hits && ctx.critical && firearmState(weapon).round === "incendiary") {
    const roll = await new globalThis.Roll("1d4").evaluate();
    await h().addRecurringDamage(target, roll.total, "fire");
    await card(attacker, "Incendiary Rounds", [`A critical injury: ${esc(target.name)} takes <strong>${roll.total}</strong> recurring fire damage (1d4).`]);
  }
  const trick = trickShotItem(attacker);
  if (IN_TRICK || ctx.optionLabel === "Scatter Shot" || !trickShotReady(trick, B6_SHARED.usesLeft(trick))) return;
  const options = trickShotChoices({ hits: Boolean(ctx.hits), expansion: Boolean(featOf(attacker, "Trick Shot Expansion")), targetArmed: armed(target) });
  if (!options.length) return;
  // Asked quietly: a Flourish already used this turn is simply not offered.
  const { traitCheck, recordTraitUsage } = await B6_SHARED.core("traits-workflow.mjs");
  if (traitCheck(attacker, TRICK_ACT).blocked) return;
  const picked = await foundry.applications.api.DialogV2.wait({
    window: { title: "Trick Shot" },
    content: `<p>Your shot at ${esc(target.name)} ${ctx.hits ? "hits" : "misses"}. Apply a Trick Shot? It spends Trick Shot's Focus use (Refocus restores it), and is a Flourish: once a turn.</p>`,
    buttons: [...options.map((key) => ({ action: key, label: TRICK_SHOTS[key].label })), { action: "none", label: "No", default: true }],
    rejectClose: false
  });
  if (!picked || picked === "none" || !TRICK_SHOTS[picked]) return;
  await recordTraitUsage(attacker, TRICK_ACT);
  await B6_SHARED.spendUse(trick);
  const shot = TRICK_SHOTS[picked];
  const dc = trickShotDC({ attackDC: attacker.system?.combat?.attack?.dc, mentalFocus: attacker.system?.skills?.mentalFocus?.total, deadeye: Boolean(featOf(attacker, "Deadeye's Discipline")) });
  if (picked === "pin" || picked === "disarming") {
    const degree = await saveAgainst(attacker, target, shot.save, dc, shot.label);
    const effect = picked === "pin" ? { key: "slowed", label: "Slowed", value: 1 } : { key: "flatFooted", label: "Flat-Footed", value: null };
    if (!degree) return void (await card(attacker, shot.label, [`${esc(target.name)}: a ${shot.save === "reflex" ? "Reflex" : "Fortitude"} save against DC ${dc}, by hand. On a failure it is ${effect.label}${effect.value ? ` ${effect.value}` : ""} until the end of its next turn.`]));
    if (!trickShotSaveFailed(degree.key)) return void (await card(attacker, shot.label, [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. No effect.`]));
    await h().applyConditionTagsTo(target, [effect], nextTurn());
    return void (await card(attacker, shot.label, [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. ${effect.label}${effect.value ? ` ${effect.value}` : ""} until the end of its next turn.`]));
  }
  if (picked === "forceback") {
    const critical = Boolean(ctx.critical);
    const degree = critical ? null : await saveAgainst(attacker, target, "fortitude", dc, shot.label);
    if (!critical && !degree) return void (await card(attacker, shot.label, [`${esc(target.name)}: a Fortitude save against DC ${dc}, by hand. On a failure it is pushed 5 feet directly away.`]));
    const result = forcebackResult({ critical, saveFailed: critical || trickShotSaveFailed(degree?.key) });
    if (!result.feet) return void (await card(attacker, shot.label, [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. It holds its ground.`]));
    if (result.prone) await h().applyConditionTagsTo(target, [{ key: "prone", label: "Prone", value: null }]);
    return void (await card(attacker, shot.label, [`${esc(target.name)} is pushed <strong>${result.feet} feet</strong> directly away from ${esc(attacker.name)}${result.prone ? " and knocked Prone" : ""}. The GM moves the token.`]));
  }
  if (picked === "smoke") {
    const near = await B6_SHARED.tokensNear(target, 5, () => true);
    const veiled = [target, ...near.map((t) => t.actor).filter((a) => a && a !== target)];
    for (const a of veiled) await h().applyConditionTagsTo(a, [{ key: "concealed", label: "Concealed", value: null }], nextTurn());
    return void (await card(attacker, shot.label, [`Smoke and debris: ${veiled.map((a) => esc(a.name)).join(", ")} ${veiled.length === 1 ? "is" : "are"} Concealed until the end of your next turn.`]));
  }
  if (picked === "ricochet") {
    const from = B6_SHARED.tokenOf(target);
    const mine = B6_SHARED.tokenOf(attacker);
    const { distanceBetween } = await B6_SHARED.core("combat/geometry.mjs");
    const near = (globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t.actor && t.id !== from?.id && t.id !== mine?.id && distanceBetween(from, t) !== null && distanceBetween(from, t) <= 10);
    if (!near.length) return void (await card(attacker, shot.label, [`No other creature is within 10 feet of ${esc(target.name)}.`]));
    const id = near.length === 1 ? near[0].id : await h().chooseFromList("Ricochet", "Second target", near.map((t) => [t.id, nameOf(t)]));
    const second = near.find((t) => t.id === id) ?? near[0];
    const stack = stackOf(attacker, weapon.flags?.[SYSTEM_ID]?.loadedAmmunition);
    const kept = Array.from(globalThis.game?.user?.targets ?? []);
    IN_TRICK = true; SHARED_SHOT += 1;
    try {
      second.setTarget(true, { releaseOthers: true, groupSelection: false });
      await h().rollWeaponAttack(attacker, weapon, { apPaid: true, skipTargetPrompt: true, mapFrozen: true, presetAmmunition: stack, extraModifiers: [{ ...RICOCHET_ROW }], halfDamage: true, optionLabel: "Ricochet" });
    } finally {
      IN_TRICK = false; SHARED_SHOT -= 1;
      second.setTarget(false, { releaseOthers: false, groupSelection: false });
      for (const t of kept) t.setTarget?.(true, { releaseOthers: false, groupSelection: false });
    }
    return void (await card(attacker, shot.label, [`The shot glances on to ${esc(nameOf(second))}: a second attack at −4, for half damage. No second round is spent.`]));
  }
}

/* ---- Fan the Hammer ---- */

/** "Each attack takes a −3 penalty". */
export const FAN_ROW = Object.freeze({ label: "Fan the Hammer", value: -3, type: "untyped" });
/** "When wielding a one-handed firearm": read as a firearm of the Handgun group. */
export const fanWeapon = (weapon) => isFirearm(weapon) && lower(weapon?.system?.group) === "handgun" && !hasTrait(weapon, "Spread");
/** "If both attacks hit, apply 1d6 base precision damage to the second shot." */
export const fanPrecisionDice = (firstHit) => (firstHit ? 1 : 0);

async function useFanTheHammer(actor) {
  const list = readyFirearms(actor).filter(fanWeapon).filter((w) => roundsHeld(w) > 0);
  if (!list.length) return warn("Fan the Hammer: you wield no loaded Handgun-group firearm.");
  const foe = Array.from(globalThis.game?.user?.targets ?? [])[0];
  if (!foe?.actor) return warn("Fan the Hammer: target a creature first.");
  const weapon = await pick("Fan the Hammer", list);
  if (!weapon) return false;
  const refused = firearmRefusalFor({ actor, weapon, use: "strike" });
  if (refused) return warn(refused);
  const { traitGate, recordTraitUsage } = await B6_SHARED.core("traits-workflow.mjs");
  const act = { key: "eosFanTheHammer", name: "Fan the Hammer", traits: "Attack, Flourish" };
  if (!traitGate(actor, act, act.name)) return false;
  if (inCombat(actor)) {
    const have = whole(actor.system?.resources?.ap?.value);
    if (have < 2) return warn("Fan the Hammer costs 2 AP.");
    await actor.update({ "system.resources.ap.value": have - 2 });
  }
  await recordTraitUsage(actor, act);
  const stack = stackOf(actor, weapon.flags?.[SYSTEM_ID]?.loadedAmmunition);
  let firstHit = false;
  const watch = globalThis.Hooks.on("trgPrimeStrikeResolved", (ctx) => { if (ctx.attacker === actor && ctx.weapon === weapon) firstHit = Boolean(ctx.hits); });
  const wasTrick = IN_TRICK; IN_TRICK = true;
  try {
    const first = await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, extraModifiers: [{ ...FAN_ROW }], optionLabel: "Fan the Hammer" });
    globalThis.Hooks.off("trgPrimeStrikeResolved", watch);
    if (first === null || first === undefined) return false;
    SHARED_SHOT += 1;
    try {
      await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, presetAmmunition: stack, extraModifiers: [{ ...FAN_ROW }], extraPrecisionDice: fanPrecisionDice(firstHit), optionLabel: "Fan the Hammer" });
    } finally { SHARED_SHOT -= 1; }
  } finally {
    globalThis.Hooks.off("trgPrimeStrikeResolved", watch);
    IN_TRICK = wasTrick;
  }
  await card(actor, "Fan the Hammer", [`Two Strikes with ${esc(weapon.name)} at ${esc(nameOf(foe))}, each at −3; one round and one charge spent.${firstHit ? " The first hit: the second deals 1d6 more precision damage if it hits too." : ""} <em>2 AP; once a turn.</em>`]);
  return true;
}

async function useOneLastShot(actor) {
  const list = readyFirearms(actor).filter((w) => roundsHeld(w) > 0);
  if (!list.length) return warn("One Last Shot: you wield no loaded firearm.");
  const foe = Array.from(globalThis.game?.user?.targets ?? [])[0];
  if (!foe?.actor) return warn("One Last Shot: target the creature that attacked you first.");
  const weapon = await pick("One Last Shot", list);
  if (!weapon) return false;
  await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, mapFrozen: true, optionLabel: "One Last Shot" });
  await card(actor, "One Last Shot", [`A single firearm attack at ${esc(nameOf(foe))}, at 0 AP. If it hits and drops ${esc(nameOf(foe))}, ${esc(actor.name)} remains at 1 HP and becomes Fatigued 1: the GM sets the HP.`]);
  return true;
}

export const BLOCK10B_AUTOMATIONS = Object.freeze({
  "fan the hammer": { hint: "Fan the Hammer (2 AP, once a turn): two Strikes with a Handgun-group firearm at one target, each at −3, for one round. Target the creature first.", use: useFanTheHammer },
  "one last shot": { hint: "One Last Shot (0 AP): when you take damage or an attack that would leave you dying, one firearm Strike at the creature that attacked you. Target it first.", use: useOneLastShot }
});

/** `registerWeaponEnhancement`, with what only the wielder's sheet can say. */
export const firearmEnhancement = (weapon, actor) => firearmRule(weapon, { gunforge: Boolean(featOf(actor, "Gunforge Resonance")) });
