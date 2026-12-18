/**
 * Echoes of Steel — Block 7a: the class feats of the five Echoes classes and
 * the general class feats (Chapter 5).
 *
 * AS RULED BY GRAHAM, 4 December 2026 (ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md).
 * On TRG Prime 3.721.14's openings (D40 to D45, D47 to D49): the declarations
 * live on the feats' own effects (tools/content/block7.mjs); what is here is
 * the choosing, the offering and the module's own rules. Beast Shift, Battle
 * Rhythm, Elemental Impact, Duellist's Swagger's healing, Tactical Withdrawal
 * and Mocking Counter's Showstopper are written into Blocks 3, 4 and 5, where
 * the abilities they change already live.
 *
 * Pure functions first (tested by tools/verify-block7.mjs), then the
 * Foundry-facing parts.
 */
import { B6_SHARED } from "./block6-automations.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
const FLAG7 = "block7";

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);
const SUCCESS = Object.freeze(["heroic", "critical", "success"]);

/* ------------------------------------------------------------------ */
/* Pure                                                                 */
/* ------------------------------------------------------------------ */

/** The feats whose printed prerequisite the core cannot read. */
export const GATED_FEATS_7 = Object.freeze(["Very Tough Mudder", "Finesse Thrower"]);

/** Why a character may not take one of the gated feats, or null. */
export function eligibilityReason7(featName, { bdb = 0, strength = 0, dexterity = 0 } = {}) {
  const n = lower(featName);
  const signed = (v) => `${whole(v) >= 0 ? "+" : ""}${whole(v)}`;
  if (n === "very tough mudder") return Number(bdb) >= 5 ? null : `it needs BDB +5 (yours is ${signed(bdb)})`;
  if (n === "finesse thrower") return Number(dexterity) >= Number(strength) + 1 ? null : `it needs Dexterity at least 1 higher than Strength (yours are ${signed(dexterity)} and ${signed(strength)})`;
  return null;
}

/** Determined Rager: Invoke and Revoke Rage are read one degree better (a Heroic stays Heroic). */
export const DEGREE_LADDER = Object.freeze(["blunder", "fumble", "failure", "partial", "success", "critical", "heroic"]);
export function determinedRagerUpgrades() {
  const steps = DEGREE_LADDER.slice(0, -1).map((from, i) => [from, DEGREE_LADDER[i + 1]]);
  return ["invokeRage", "revokeRage"].flatMap((actionKey) => steps.map(([from, to]) => ({ actionKey, from, to })));
}

/** Arterial Wound: the bleed a critical's severity adds. */
export function arterialBleed(severity) {
  return { minor: 1, serious: 2, deadly: 3 }[lower(severity)] ?? 0;
}

/** Does an injury row inflict bleed? Read off whatever the row says. */
export function rowBleeds(row = {}) {
  const text = [row?.effect, row?.effects, row?.conditions, row?.persistence, row?.text, row?.bleed]
    .map((v) => (typeof v === "string" ? v : JSON.stringify(v ?? ""))).join(" ");
  return /\bbleed/i.test(text);
}

/** Fortunate One (Graham, Q4): any d20 check that is not an unmodified 1 or 20, nor a chaos result. */
export function fortunateRerollable({ unmodified = null, chaos = false } = {}) {
  if (chaos) return false;
  const face = whole(unmodified);
  return face >= 2 && face <= 19;
}

/** Frenzied Endurance: below a quarter of the HP, having been at or above it. */
export function droppedBelowQuarter(before, after, max) {
  const m = Number(max) || 0;
  if (m <= 0) return false;
  return Number(after) < m / 4 && Number(before) >= m / 4;
}

/** Frenzied Endurance's healing: class bonus + Wisdom × 5. */
export function frenziedEnduranceHeal(classBonus, wisdom) {
  return Math.max(0, whole(classBonus) + whole(wisdom) * 5);
}

/** Hold the Line: the Speed penalty that halves a creature's land Speed. */
export function halvedSpeedPenalty(speed) {
  return -Math.floor(Math.max(0, whole(speed)) / 2);
}

/**
 * Steel Advance (Graham, Q3: the last row is the Blunder): feet pushed, and prone, by the target's save.
 * No Partial row is printed, so a Partial is a Failure (the core rule for a result a text does not name;
 * Graham, 7 December 2026). Until 0.14.1 a Partial pushed nobody.
 */
export function steelAdvancePush(degree) {
  const d = lower(degree);
  if (d === "failure" || d === "partial") return { feet: 5, prone: false };
  if (d === "fumble") return { feet: 10, prone: false };
  if (d === "blunder") return { feet: 10, prone: true };
  return { feet: 0, prone: false };
}

/** Echoing Howl (Graham, Q9): an enemy is Frightened 1 on a Partial or worse. */
export function howlFrightens(degree) {
  return ["partial", "failure", "fumble", "blunder"].includes(lower(degree));
}

/** Commanders Orders (Q11): the five orders, one to each copy of the feat. */
export const ORDERS = Object.freeze([
  ["aid", "Order of Aid"], ["celerity", "Order of Celerity"], ["striking", "Order of Striking"], ["violence", "Order of Violence"], ["unselfish", "Unselfish Order"]
]);
export const ORDER_FEAT_NAMES = Object.freeze(ORDERS.map(([, label]) => `Commanders Orders (${label})`));

/** The orders a new copy may take: those no other copy has. */
export function freeOrders(taken = []) {
  const t = new Set(Array.from(taken ?? []).map(lower));
  return ORDERS.filter(([k]) => !t.has(k));
}

/** The stances by degree: Dread and Inspiring by their check, Vigilant always. */
export function stancePlan(stance, degree) {
  const d = lower(degree);
  if (stance === "Vigilant Stance") return { enters: true, lockMinute: false, strong: false };
  return { enters: SUCCESS.includes(d), lockMinute: d === "fumble" || d === "blunder", strong: d === "heroic" || d === "critical" };
}

/** Inspiring Stance's own bonuses (its bearer's; allies in range have them from the feat's aura). */
export function inspiringConditionals(strong) {
  const v = strong ? 2 : 1;
  return [
    { kind: "modifier", value: v, type: "status", label: "Inspiring Stance", scope: "Attack rolls", auto: true, when: { checkTypes: ["attack"] } },
    { kind: "modifier", value: v, type: "status", label: "Inspiring Stance", scope: "Saves against mental effects", auto: true, when: { checkTypes: ["save"], traits: ["mental"] } }
  ];
}

/** The aura state Inspiring Stance switches on (the feat's two ally auras, tools/content/block7.mjs). */
export const inspiringAuraState = (strong) => (strong ? "eos-inspiring-2" : "eos-inspiring-1");

/** Vigilant Stance's tick box: +2 circumstance on Reflex saves against flanking or unseen attackers. */
export function vigilantConditionals() {
  return [{ kind: "modifier", value: 2, type: "circumstance", label: "Vigilant Stance", scope: "Reflex saves against flanking or unseen attackers", auto: false, when: { checkTypes: ["save"], subjects: ["reflex"] } }];
}

/** Very Tough Mudder: physical resistance at BDB +10. */
export function mudderPhysical(bdb) {
  return Number(bdb) >= 10;
}

/** Raging Recovery: a Berserker's fatigue lasts 1 minute, anyone else's 10. */
export function ragingRecoverySeconds(classNames = []) {
  return Array.from(classNames ?? []).some((n) => lower(n) === "berserker") ? 60 : 600;
}

/** Cloak & Blade: +1 DB with a buckler (or Shielding Cape's cape), +2 while En Garde holds. */
export function cloakAndBladeBonus({ buckler = false, enGarde = false } = {}) {
  if (!buckler) return 0;
  return enGarde ? 2 : 1;
}

/** Momentum Dancer: +1 status on the first melee attack of a turn in which the Bravo has moved 10 feet. */
export function momentumDancerApplies({ moved = 0, melee = false, usedThisTurn = false } = {}) {
  return Boolean(melee) && !usedThisTurn && Number(moved) >= 10;
}

/** Sizes, smallest first, as the core names them. */
export const SIZES = Object.freeze(["fine", "diminutive", "tiny", "small", "medium", "large", "huge", "gargantuan", "colossal"]);
const sizeIndex = (s) => SIZES.indexOf(lower(s) || "medium");
export function sizeAtMost(size, than) {
  const a = sizeIndex(size);
  const b = sizeIndex(than);
  return a >= 0 && b >= 0 && a <= b;
}

/** Wild Lunge's armed bonus: a melee natural attack. */
export function isNaturalWeapon(weapon) {
  const s = weapon?.system ?? {};
  return /\bnatural\b/i.test(`${s.traits ?? ""} ${s.group ?? ""} ${s.category ?? ""}`) || lower(s.attackForm) === "natural";
}

const ownsFeat = (actor, name) => Array.from(actor?.items ?? []).some((i) => i?.type === "feat" && lower(i.name) === lower(name));
const effectFlagged = (actor, key) => Array.from(actor?.effects ?? []).find((e) => !e.disabled && e.flags?.[MODULE_ID]?.[key]) ?? null;

/** The weapon rules (TRG Prime's registerWeaponEnhancement). Pure on the documents handed in. */
export function distanceThrowerRule(_weapon, actor) {
  return ownsFeat(actor, "Distance Thrower") ? { label: "Distance Thrower", thrownRangePenalty: -2 } : null;
}
export function finesseThrowerRule(weapon, actor) {
  if (!ownsFeat(actor, "Finesse Thrower")) return null;
  if (!sizeAtMost(weapon?.system?.size, actor?.system?.identity?.size)) return null;
  return { label: "Finesse Thrower", thrownDamageAbility: "dexterity" };
}
export function orderOfViolenceRule(_weapon, actor) {
  return effectFlagged(actor, "orderOfViolence") ? { label: "Order of Violence", baseDice: 1 } : null;
}
export function sacredSmiteRule(_weapon, actor) {
  return effectFlagged(actor, "sacredSmite") ? { label: "Sacred Smite", packets: [{ label: "Sacred Smite (good)", dice: "1d10", type: "essence" }] } : null;
}

/* ------------------------------------------------------------------ */
/* Foundry-facing                                                       */
/* ------------------------------------------------------------------ */

const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const featOf = (actor, name) => B6_SHARED.featOf(actor, name);
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const confirm = async (title, content) => Boolean(await foundry.applications.api.DialogV2.confirm({ window: { title }, content, rejectClose: false }));

function effect7(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID][FLAG7] = true;
  return e;
}
const targetsOf = () => Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter(Boolean);
const classBonusOf = (actor) => whole(actor?.system?.identity?.classBonus);
const levelDC = (actor) => h().levelDC(whole(actor?.system?.identity?.level));
const meleeWeapons = (actor) => Array.from(actor?.items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped && lower(i.system?.attackMode) === "melee");
const inCombat = (actor) => Boolean(globalThis.game?.combat?.started && Array.from(globalThis.game.combat.combatants ?? []).some((c) => c.actor === actor || c.actorId === actor?.id));
const turnKey = () => { const c = globalThis.game?.combat; return c?.started ? `${c.id}:${c.round}:${c.turn}` : ""; };
const succeeded = (check) => SUCCESS.includes(lower(check?.outcome?.degree?.key));

async function pickMelee(actor, label) {
  const ready = meleeWeapons(actor);
  if (!ready.length) { warn(`${label}: equip a melee weapon first.`); return null; }
  if (ready.length === 1) return ready[0];
  const id = await h().chooseFromList(label, "Weapon", ready.map((w) => [w.id, w.name]));
  return ready.find((w) => w.id === id) ?? null;
}

async function spendConvictionOr(actor, name) {
  const ok = await h().spendConviction(actor);
  if (!ok) warn(`${name}: no Conviction point can be spent now (none left, or this round's already spent).`);
  return ok;
}

async function spendAP(actor, ap) {
  if (!inCombat(actor) || ap <= 0) return true;
  const have = whole(actor.system?.resources?.ap?.value);
  if (have < ap) return warn(`It costs ${ap} AP.`);
  await actor.update({ "system.resources.ap.value": have - ap });
  return true;
}

/* ---- what a player's client may not write itself: another's temporary HP or Conviction, through the GM ---- */

const SOCKET = `module.${MODULE_ID}`;
const GIVE = "eosB7Give";

/** Temporary HP (never lowered) and Conviction (never past the maximum) for a creature, applied where it may be written. */
export function givenValues(system = {}, { tempHP = 0, conviction = 0 } = {}) {
  const out = {};
  const temp = Math.max(0, whole(tempHP));
  if (temp > whole(system?.resources?.hp?.temp)) out["system.resources.hp.temp"] = temp;
  const c = system?.resources?.conviction ?? {};
  const add = Math.max(0, whole(conviction));
  if (add > 0) {
    const next = Math.min(whole(c.max), whole(c.value) + add);
    if (next > whole(c.value)) out["system.resources.conviction.value"] = next;
  }
  return out;
}
async function give(actor, amounts) {
  if (!actor) return false;
  const update = givenValues(actor.system, amounts);
  if (!Object.keys(update).length) return false;
  if (actor.isOwner) { await actor.update(update); return true; }
  globalThis.game.socket.emit(SOCKET, { type: GIVE, payload: { uuid: actor.uuid, ...amounts } });
  return true;
}
export function registerBlock7Socket() {
  globalThis.game.socket.on(SOCKET, async (msg) => {
    if (msg?.type !== GIVE || !S().isActingGM()) return;
    const doc = await globalThis.fromUuid(msg.payload?.uuid);
    const actor = doc?.actor ?? doc;
    if (!actor) return;
    const update = givenValues(actor.system, { tempHP: msg.payload?.tempHP, conviction: msg.payload?.conviction });
    if (Object.keys(update).length) await actor.update(update);
  });
}

/* ---- what the last Strike did, for the Use buttons that make two ---- */

const LAST_STRIKE = new Map();
/** Recorded synchronously from trgPrimeStrikeResolved, before anything awaits. */
export function recordStrikeB7(ctx = {}) {
  if (ctx.attacker?.uuid) LAST_STRIKE.set(ctx.attacker.uuid, { hits: Boolean(ctx.hits), critical: Boolean(ctx.critical), target: ctx.target ?? null, at: Date.now() });
}
async function strikeAndRead(actor, weapon, options) {
  LAST_STRIKE.delete(actor.uuid);
  const done = await h().rollWeaponAttack(actor, weapon, options);
  if (!done) return null;
  return LAST_STRIKE.get(actor.uuid) ?? { hits: false, critical: false, target: null };
}

/* ---- Use buttons ---- */

async function useEchoingHowl(actor) {
  const dc = levelDC(actor);
  const check = await h().rollCheck({ actor, label: `${actor.name} — Shifting (Meditation)`, subtitle: `Echoing Howl — your Level DC ${dc}`, type: "skill", subject: "meditation", dc, traits: "Auditory, Fear" });
  if (!check) return false;
  if (!succeeded(check)) { await card(actor, "Echoing Howl", ["The howl fails to stir anyone."]); return true; }
  const lines = [];
  for (const ally of await S().alliesWithin(actor, 30)) {
    if (await give(ally, { conviction: 1 })) lines.push(`${esc(ally.name)} regains 1 Conviction.`);
  }
  for (const foe of await S().enemiesWithin(actor, 30)) {
    const save = await h().rollCheck({ actor: foe, label: `${foe.name} — Will Save`, subtitle: `Echoing Howl — DC ${dc}`, type: "save", save: "will", dc, traits: "Auditory, Fear" });
    const k = save?.outcome?.degree?.key;
    if (howlFrightens(k)) { await h().applyConditionTagsTo(foe, [{ key: "frightened", label: "Frightened", value: 1 }]); lines.push(`${esc(foe.name)}: ${esc(save?.outcome?.degree?.label)} — Frightened 1.`); }
    else lines.push(`${esc(foe.name)}: ${esc(save?.outcome?.degree?.label ?? "no save")} — unaffected.`);
  }
  await card(actor, "Echoing Howl", lines.length ? lines : ["Nobody within 30 feet."]);
  return true;
}

async function useWildLunge(actor) {
  const moved = Number(await h().movementThisTurn(actor) ?? 0);
  if (inCombat(actor) && moved < 10) return warn(`Wild Lunge: you have moved ${moved} feet this turn; it needs 10.`);
  await h().createEffectsOn(actor, [effect7("Wild Lunge: +2 on your next melee natural attack", {
    conditionals: [{ kind: "modifier", value: 2, type: "circumstance", label: "Wild Lunge", scope: "Your next melee natural attack this turn", auto: true, oneShot: true, when: { checkTypes: ["attack"], attackModes: ["melee"] } }],
    expiry: S().untilEndOfNextTurn(actor), module: { wildLunge: true }, img: "icons/svg/paw.svg"
  })]);
  await card(actor, "Wild Lunge", ["+2 circumstance on your next melee natural attack this turn. If it hits, the target makes a level-based Fortitude save or is Flat-Footed until the end of its next turn."]);
  return true;
}

async function useFrenziedAttack(actor) {
  const weapon = await pickMelee(actor, "Frenzied Attack");
  if (!weapon) return false;
  const minus2 = [{ label: "Frenzied Attack", value: -2, type: "untyped" }];
  const first = await strikeAndRead(actor, weapon, { extraModifiers: minus2, optionLabel: "Frenzied Attack (1 of 2)" });
  if (!first) return false;
  // "if both hit, you deal an additional die of base damage with each attack": the second carries its own die (it lands
  // only when both have hit); the first's is rolled once the second has hit (Graham, 4 December 2026).
  const second = await strikeAndRead(actor, weapon, { extraModifiers: minus2, apPaid: true, skipTargetPrompt: true, optionLabel: "Frenzied Attack (2 of 2)", extraBaseDice: first.hits ? 1 : 0 });
  const lines = ["Two melee attacks as one Strike, each at −2."];
  if (first.hits && second?.hits) {
    const target = second.target ?? first.target;
    const die = String(weapon.system?.damage ?? "1d6").match(/d\d+/)?.[0] ?? "d6";
    const roll = await new Roll(`1${die}`).evaluate();
    if (target) await h().applyTypedDamage(target, { amount: roll.total, type: lower(weapon.system?.damageType) || "bludgeoning", sourceName: "Frenzied Attack" });
    lines.push(`Both hit: the second dealt one more die of base damage; the first's die is rolled now — 1${die} = ${roll.total}${target ? `, to ${esc(target.name)}` : ""}.`);
  }
  await h().createEffectsOn(actor, [effect7("Frenzied Attack: no reactions", { system: { noReactions: true }, expiry: S().untilStartOfNextTurn(actor), img: "icons/svg/hazard.svg" })]);
  lines.push("<em>No reactions until your next turn begins.</em>");
  await card(actor, "Frenzied Attack", lines);
  return true;
}

async function useMindlessStrike(actor) {
  if (!(await h().isRaging(actor))) return warn("Mindless Strike: you must be raging.");
  const weapon = await pickMelee(actor, "Mindless Strike");
  if (!weapon) return false;
  if (inCombat(actor) && whole(actor.system?.resources?.ap?.value) < 3) return warn("Mindless Strike: it costs 3 AP.");
  const first = await strikeAndRead(actor, weapon, { apPaid: true, mapOverride: 0, optionLabel: "Mindless Strike (1 of 2)" });
  if (!first) return false;
  await spendAP(actor, 3);
  await strikeAndRead(actor, weapon, { apPaid: true, mapOverride: 0, mapFrozen: true, skipTargetPrompt: true, optionLabel: "Mindless Strike (2 of 2)" });
  await card(actor, "Mindless Strike", ["Two attacks at one target, neither taking a multiple attack penalty. <em>3 AP.</em>"]);
  return true;
}

async function useRagingWill(actor) {
  if (!(await h().isRaging(actor))) return warn("Raging Will: you are not raging.");
  await h().endRage(actor);
  await card(actor, "Raging Will", ["The rage ends at once, against the mental effect."]);
  return true;
}

async function useRampagingAssault(actor) {
  const careless = Array.from(actor.effects ?? []).some((e) => !e.disabled && /careless strike/i.test(e.name));
  if (!careless) return warn("Rampaging Assault: Careless Strike must be in force.");
  const key = turnKey();
  if (key && actor.getFlag(MODULE_ID, "rampagingTurn") === key) return warn("Rampaging Assault: once a turn.");
  const weapon = await pickMelee(actor, "Rampaging Assault");
  if (!weapon) return false;
  const done = await strikeAndRead(actor, weapon, { apPaid: true, mapOverride: 0, mapFrozen: true, optionLabel: "Rampaging Assault" });
  if (done && key) await actor.setFlag(MODULE_ID, "rampagingTurn", key);
  return Boolean(done);
}

async function useShieldingCape(actor) {
  const existing = Array.from(actor.items ?? []).find((i) => i.flags?.[MODULE_ID]?.shieldingCape);
  if (existing) { await existing.delete(); await card(actor, "Shielding Cape", ["The cape is a cape again."]); return true; }
  const pack = globalThis.game?.packs?.get(`${SYSTEM_ID}.shields`);
  const buckler = pack ? (await pack.getDocuments()).find((d) => /^buckler$/i.test(d.name)) : null;
  if (!buckler) return warn("Shielding Cape: the core's Buckler could not be found in its shields compendium.");
  const data = buckler.toObject();
  delete data._id;
  data.name = "Cape (as a buckler)";
  data.system.equipped = true;
  // 0.9.2 (found live): not offered the core's Customise dialog, as a conjured weapon is not. The cape is the feat's,
  // not a buckler bought and fitted out.
  data.flags = { ...(data.flags ?? {}), [SYSTEM_ID]: { ...(data.flags?.[SYSTEM_ID] ?? {}), conjuredWeapon: true }, [MODULE_ID]: { shieldingCape: true } };
  await actor.createEmbeddedDocuments("Item", [data]);
  await card(actor, "Shielding Cape", ["Your cape or cloak is used as a buckler; it needs no hand. Press Use again to put it away."]);
  return true;
}

async function useCommandersInsight(actor) {
  const target = targetsOf().find((a) => a !== actor);
  if (!target) return warn("Commanders Insight: target the creature first (it must have taken an Attack action where you could see it).");
  if (!(await spendConvictionOr(actor, "Commanders Insight"))) return false;
  const allies = await S().alliesWithin(actor, 30);
  for (const ally of allies) {
    await h().createEffectsOn(ally, [effect7(`Commanders Insight: advantage against ${target.name}`, {
      conditionals: [{ kind: "advantage", label: "Commanders Insight", scope: `Your next attack roll against ${target.name}`, auto: true, oneShot: true, when: { checkTypes: ["attack"], targetUuids: [String(target.uuid)] } }],
      expiry: S().untilEndOfNextTurn(ally), img: "icons/svg/eye.svg"
    })]);
  }
  await card(actor, "Commanders Insight", [allies.length ? `${allies.map((a) => esc(a.name)).join(", ")}: advantage on the next attack roll against ${esc(target.name)}.` : "No ally is within 30 feet.", "<em>1 Conviction spent.</em>"]);
  return true;
}

/**
 * Order of Celerity: Charisma × 5 feet of Speed (Graham, 4 December 2026).
 * The printed "equal to your Charisma ability score" read as feet is lost to
 * the 5-foot grid (30 + 4 rounds back to 30).
 */
export function celeritySpeedBonus(charisma) {
  return Math.max(0, whole(charisma)) * 5;
}

async function useCommandersOrders(actor, item) {
  const key = item?.flags?.[MODULE_ID]?.order;
  const order = ORDERS.find(([k]) => k === key);
  if (!order) { await chooseOrder(item); return warn("Commanders Orders: choose the order first, then press Use again."); }
  const ally = targetsOf().find((a) => a !== actor);
  if (!ally) return warn(`${order[1]}: target the ally first (within 30 feet, able to hear you).`);
  if (!(await spendConvictionOr(actor, order[1]))) return false;
  const lines = [];
  if (key === "celerity") {
    const feet = celeritySpeedBonus(actor.system?.attributes?.charisma?.total);
    await h().createEffectsOn(ally, [effect7(`Order of Celerity: +${feet} feet Speed`, { system: { statBonuses: [{ target: "speed", type: "untyped", value: feet, label: "Order of Celerity" }] }, expiry: S().untilEndOfNextTurn(ally), img: "icons/svg/wingfoot.svg" })]);
    lines.push(`${esc(ally.name)}: +${feet} feet Speed (Charisma × 5) until the end of their next turn.`);
  } else if (key === "violence") {
    await h().createEffectsOn(ally, [effect7("Order of Violence: one more die of base damage", { module: { orderOfViolence: true }, expiry: S().untilEndOfNextTurn(ally), img: "icons/svg/sword.svg" })]);
    lines.push(`${esc(ally.name)}: one more die of base damage on their attacks until the end of their next turn.`);
  } else if (key === "aid") {
    lines.push(`Make an Aid Defensive or Aid Offensive check for ${esc(ally.name)} now (the Aid action, from your sheet).`);
  } else if (key === "striking") {
    lines.push(`In place of your Strike, ${esc(ally.name)} takes one action with the Attack trait costing no more than 1 AP, at your multiple attack penalty; it counts as your attack.`);
  } else {
    lines.push(`${esc(ally.name)} may use one Conviction action without paying its point.`);
  }
  await card(actor, order[1], [...lines, "<em>1 Conviction spent.</em>"]);
  return true;
}

/** Commanders Orders: the order is chosen when the feat is added (Graham, Q11), and names the copy. */
export async function chooseOrder(item) {
  if (!item || item.flags?.[MODULE_ID]?.order) return;
  const taken = Array.from(item.parent?.items ?? []).filter((i) => i !== item).map((i) => i.flags?.[MODULE_ID]?.order).filter(Boolean);
  const free = freeOrders(taken);
  if (!free.length) return warn("Commanders Orders: every order is already taken.");
  const pick = await h().chooseFromList("Commanders Orders", "Which order does this feat give?", free.map(([k, label]) => [k, label]));
  const order = ORDERS.find(([k]) => k === pick);
  if (order) await item.update({ name: `Commanders Orders (${order[1]})`, [`flags.${MODULE_ID}.order`]: order[0] });
}

async function useStance(actor, item, stance) {
  const lockKey = `stanceLock${stance.replace(/\s/g, "")}`;
  const lock = Number(actor.getFlag(MODULE_ID, lockKey) ?? 0);
  if (lock > S().worldTime()) return warn(`${stance}: not again until a minute has passed.`);
  let degree = "success";
  if (stance !== "Vigilant Stance") {
    const dc = levelDC(actor);
    const dread = stance === "Dread Stance";
    const check = await h().rollCheck({ actor, label: `${actor.name} — ${dread ? "Demoralise (Intimidate)" : "Encourage (Diplomacy)"}`, subtitle: `${stance} — your Level DC ${dc}`, type: "skill", subject: dread ? "intimidate" : "diplomacy", dc, traits: dread ? "" : "Auditory" });
    if (!check) return false;
    degree = lower(check?.outcome?.degree?.key);
  }
  const plan = stancePlan(stance, degree);
  if (plan.lockMinute) await actor.setFlag(MODULE_ID, lockKey, S().worldTime() + 60);
  if (!plan.enters) { await card(actor, stance, [`You fail to enter the stance${plan.lockMinute ? ", and cannot try again for 1 minute" : ""}.`]); return true; }
  const flags = {};
  let lines = [];
  if (stance === "Vigilant Stance") {
    flags.conditionals = vigilantConditionals();
    // "You may make Attacks of Opportunity even against foes that move into your threatened area": the core's approach
    // opportunity (3.721.9, D25), offered when a foe moves adjacent to you.
    flags.opportunityOnApproach = true;
    lines = ["+2 circumstance to Reflex saves (the tick box) and to DB (by hand) against flanking or unseen attackers.", "An attack of opportunity is offered against a foe that moves adjacent to you (a reach weapon's farther squares: by hand)."];
  } else if (stance === "Inspiring Stance") {
    flags.conditionals = inspiringConditionals(plan.strong);
    flags.auraSwitch = { state: inspiringAuraState(plan.strong), until: S().worldTime() + 10 * 365 * 86400 };
    lines = [`+${plan.strong ? 2 : 1} status to attack rolls and to saves against mental effects for you and your allies within 30 feet.`];
  } else {
    lines = [plan.strong
      ? "Your allies within 30 feet: their attacks have the Deadly quality, and a Serious or Deadly injury they inflict leaves its target Frightened 5 (10 on a Deadly)."
      : "Your allies within 30 feet: a Serious or Deadly injury they inflict leaves its target Frightened 5 (10 on a Deadly).", "<em>By hand: the Deadly quality and the frightening.</em>"];
  }
  const entered = await h().enterStance(actor, item, { name: stance, apCost: 1, description: lines.join(" "), flags });
  if (entered === false) return false;
  await card(actor, stance, lines);
  return true;
}

async function useTargetedStrike(actor) {
  if (!(await spendConvictionOr(actor, "Targeted Strike"))) return false;
  await card(actor, "Targeted Strike", ["1 Conviction spent: your next Strike is made as a Vital Strike as well (Vital Strike's rules: choose the location when it lands)."]);
  return true;
}

async function useRideByAttack(actor) {
  const { SKILL_ACTIONS } = await S().core("data/skill-actions.mjs");
  const command = SKILL_ACTIONS.find((a) => a.key === "commandAnAnimal");
  if (!command) return warn("Ride by Attack: the core's Command an Animal action could not be found.");
  if (!targetsOf().length) return warn("Ride by Attack: target your mount first (Command an Animal is made against it).");
  await h().resolveAction(actor, command, {});
  const go = await confirm("Ride by Attack", "<p>If the mount obeyed: move it up to its Speed (at least 10 feet) in a straight line. Neither of you provokes during the move.</p><p>Target the creature you pass and press Yes to Strike it.</p>");
  if (!go) return true;
  const weapon = await pickMelee(actor, "Ride by Attack");
  if (weapon) await h().rollWeaponAttack(actor, weapon, { optionLabel: "Ride by Attack" });
  return true;
}

async function useSacredSmite(actor, item) {
  if (S().usesLeft(item) <= 0) return warn("Sacred Smite: it is spent until you Refocus.");
  await S().spendUse(item);
  await h().createEffectsOn(actor, [effect7("Sacred Smite: your next attack", { module: { sacredSmite: true }, expiry: S().untilEndOfNextTurn(actor), img: "icons/svg/sun.svg" })]);
  await card(actor, "Sacred Smite", ["Your next attack, if it hits, deals 1d10 good essence secondary damage.", "<em>By hand: a critical from it is read on the essence table.</em>"]);
  return true;
}

async function useWoundTheAdvance(actor) {
  const weapon = await pickMelee(actor, "Wound the Advance");
  if (!weapon) return false;
  if (inCombat(actor) && whole(actor.system?.resources?.ap?.value) < 2) return warn("Wound the Advance: it costs 2 AP.");
  const done = await strikeAndRead(actor, weapon, { apPaid: true, optionLabel: "Wound the Advance" });
  if (!done) return false;
  await spendAP(actor, 2);
  const target = done.target;
  if (done.hits && target && sizeAtMost(target.system?.identity?.size, actor.system?.identity?.size)) {
    await h().createEffectsOn(target, [effect7("Wound the Advance: −10 feet Speed", { system: { statBonuses: [{ target: "speed", type: "untyped", value: -10, label: "Wound the Advance" }] }, expiry: S().untilStartOfNextTurn(actor), img: "icons/svg/blood.svg" })]);
    await card(actor, "Wound the Advance", [`${esc(target.name)}: −10 feet Speed until the start of your next turn. <em>2 AP.</em>`]);
  } else await card(actor, "Wound the Advance", [done.hits ? "The target is larger than you: its Speed is not reduced. <em>2 AP.</em>" : "The Strike missed. <em>2 AP.</em>"]);
  return true;
}

const pointer = (name, where) => ({ hint: `${name}: ${where}`, async use() { return warn(`${name}: ${where}`); } });
const stanceUse = (stance, hint) => ({ hint, async use(actor, item) { return useStance(actor, item ?? featOf(actor, stance), stance); } });
const ordersEntry = { hint: "Commanders Orders: target the ally and give your order (1 Conviction).", use: useCommandersOrders };

export const BLOCK7_AUTOMATIONS = Object.freeze({
  "Echoing Howl": { hint: "Echoing Howl: a Shifting (Meditation) check against your Level DC; allies within 30 feet regain Conviction, enemies may be Frightened.", use: useEchoingHowl },
  "Wild Lunge": { hint: "Wild Lunge: after a move of 10 feet in Animal Shift, +2 on your next melee natural attack.", use: useWildLunge },
  "Beast Shift": pointer("Beast Shift", "press Use on Animal Shift; it offers a beast's form."),
  "Frenzied Attack": { hint: "Frenzied Attack: two melee attacks at −2 as one Strike (target the creature first).", use: useFrenziedAttack },
  "Mindless Strike": { hint: "Mindless Strike (3 AP, raging): two Strikes at one target, no multiple attack penalty.", use: useMindlessStrike },
  "Raging Will": { hint: "Raging Will: end your rage at once against a mental effect.", use: useRagingWill },
  "Rampaging Assault": { hint: "Rampaging Assault: once a turn with Careless Strike in force, one more melee Strike at your full attack bonus.", use: useRampagingAssault },
  "Shielding Cape": { hint: "Shielding Cape: your cape becomes a buckler (press again to put it away).", use: useShieldingCape },
  "Commanders Insight": { hint: "Commanders Insight: target the creature; allies within 30 feet gain advantage on their next attack at it (1 Conviction).", use: useCommandersInsight },
  "Commanders Orders": ordersEntry,
  ...Object.fromEntries(ORDER_FEAT_NAMES.map((n) => [n, ordersEntry])),
  "Dread Stance": stanceUse("Dread Stance", "Dread Stance: a level-based Demoralise to enter the stance (1 AP)."),
  "Inspiring Stance": stanceUse("Inspiring Stance", "Inspiring Stance: a level-based Encourage to enter the stance (1 AP)."),
  "Vigilant Stance": stanceUse("Vigilant Stance", "Vigilant Stance: enter the stance (1 AP)."),
  "Targeted Strike": { hint: "Targeted Strike: 1 Conviction, your next Strike is a Vital Strike as well.", use: useTargetedStrike },
  "Ride By Attack": { hint: "Ride By Attack (2 AP): Command an Animal (target your mount), then one Strike during the mount's move.", use: useRideByAttack },
  "Sacred Smite": { hint: "Sacred Smite (0 AP, Focus): your next hit deals 1d10 good essence secondary damage.", ownsFocusUse: true, use: useSacredSmite },
  "Wound the Advance": { hint: "Wound the Advance (2 AP): a melee Strike; a hit slows a creature your size or smaller by 10 feet.", use: useWoundTheAdvance }
});

/* ---- check reactions ---- */

const isMelee = (ctx) => lower(ctx.check?.attackMode ?? ctx.attackMode) === "melee";
/** The attacker's own melee benefit: a melee attack, or a thrown one that takes them (Flying Blade, D50). */
const meleeForAttacker = (ctx) => isMelee(ctx) || Array.from(ctx.check?.alsoAttackModes ?? []).map(lower).includes("melee");

export const B7_CHECK_REACTIONS = Object.freeze({
  /** Momentum Dancer: the first melee attack of a turn in which the Bravo has moved 10 feet. */
  "eos-momentum-dancer": {
    async before(ctx = {}) {
      const actor = ctx.actor;
      if (ctx.type !== "attack" || !actor || !featOf(actor, "Momentum Dancer") || !inCombat(actor)) return null;
      const key = turnKey();
      const moved = Number(await h().movementThisTurn(actor) ?? 0);
      if (!momentumDancerApplies({ moved, melee: meleeForAttacker(ctx), usedThisTurn: actor.getFlag(MODULE_ID, "momentumDancerTurn") === key })) return null;
      if (S().forMe(actor)) await actor.setFlag(MODULE_ID, "momentumDancerTurn", key);
      return { modifiers: [{ label: "Momentum Dancer", value: 1, type: "status" }], line: `<strong>Momentum Dancer</strong>: +1 status (moved ${moved} feet this turn).` };
    }
  },
  /** Dodging Panache: a melee attack at the Bravo, in light or no armour, not flat-footed: + Charisma dodge DB. */
  "eos-dodging-panache": {
    async before(ctx = {}) {
      if (ctx.type !== "attack" || !isMelee(ctx) || !ctx.actor) return null;
      const bravo = await S().targetOfCheck(ctx);
      if (!bravo || bravo === ctx.actor || !featOf(bravo, "Dodging Panache") || bravo.hasCondition?.("flatFooted")) return null;
      const heavy = Array.from(bravo.items ?? []).some((i) => (i.type === "armour" || i.type === "armor") && i.system?.equipped && ["medium", "heavy"].includes(lower(i.system?.category)));
      const cha = whole(bravo.system?.attributes?.charisma?.total);
      if (heavy || cha <= 0) return null;
      const { answer, result } = await h().askReactor(bravo, {
        title: "Dodging Panache", content: `<p>${esc(ctx.actor.name)} attacks you in melee.</p><p><strong>Dodging Panache</strong>: your reaction for +${cha} dodge DB against it, and a 5-foot move (the attack is still made against your old square; the move provokes from others)?</p>`,
        step: "eos-b7-reaction", data: { name: "Dodging Panache", move: 5 }
      });
      return answer && answer !== "no" && result === true ? { modifiers: [{ label: `Dodging Panache (${bravo.name})`, value: -cha, type: "untyped" }], line: `<strong>Dodging Panache</strong>: +${cha} dodge DB; ${esc(bravo.name)} moves 5 feet.` } : null;
    }
  },
  /** Guarding: an attack at an adjacent ally; the guard's reaction takes it at the guard's DB +1. */
  "eos-guarding": {
    async before(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.actor) return null;
      const ally = await S().targetOfCheck(ctx);
      if (!ally || ally === ctx.actor) return null;
      for (const near of await S().tokensNear(ally, 5, (t) => featOf(t.actor, "Guarding"))) {
        if (near.actor === ctx.actor || !S().sameSide(near.token, S().tokenOf(ally))) continue;
        const guardDB = whole(near.actor.system?.combat?.defence?.total) + 1;
        const allyDB = whole(ally.system?.combat?.defence?.total);
        const { answer, result } = await h().askReactor(near.actor, {
          title: "Guarding", content: `<p>${esc(ctx.actor.name)} attacks ${esc(ally.name)}, beside you.</p><p><strong>Guarding</strong>: take the hit with your reaction? The attack is made against your DB +1 (${guardDB}); any damage is yours.</p>`,
          step: "eos-b7-reaction", data: { name: "Guarding" }
        });
        if (answer && answer !== "no" && result === true) {
          return { modifiers: [{ label: `Guarding (${near.actor.name}'s DB +1)`, value: allyDB - guardDB, type: "untyped" }], line: `<strong>Guarding</strong>: ${esc(near.actor.name)} takes the attack, against DB ${guardDB}. <em>By hand: any damage goes to ${esc(near.actor.name)}, not ${esc(ally.name)}.</em>` };
        }
      }
      return null;
    }
  },
  /** Cage of Iron: an enemy that fumbles a melee attack on the Warlord is Off-Target until the end of its next turn. */
  "eos-cage-of-iron": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !["fumble", "blunder"].includes(lower(ctx.degree)) || !isMelee(ctx) || !ctx.actor) return null;
      const warlord = await S().targetOfCheck(ctx);
      if (!warlord || warlord === ctx.actor || !featOf(warlord, "Cage of Iron")) return null;
      const { offTargetEffect, alreadyOffTarget } = await import("./block2-automations.mjs");
      if (alreadyOffTarget(ctx.actor.effects)) return null;
      const e = S().untilEndOfNextTurn(ctx.actor);
      const fx = offTargetEffect("until the end of its next turn (Cage of Iron)", e.module);
      Object.assign(fx.flags[SYSTEM_ID], e.system ?? {});
      await h().createEffectsOn(ctx.actor, [fx]);
      return { line: `<strong>Cage of Iron</strong>: ${esc(ctx.actor.name)} is Off-Target until the end of its next turn.` };
    }
  },
  /** Defender: a melee hit on the Warlord or an ally beside them; the class bonus joins the DB and the attack is read again. */
  "eos-defender": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.succeeded || !isMelee(ctx) || !ctx.actor) return null;
      const target = await S().targetOfCheck(ctx);
      if (!target || target === ctx.actor) return null;
      const candidates = featOf(target, "Defender") ? [target] : [];
      for (const near of await S().tokensNear(target, 5, (t) => featOf(t.actor, "Defender"))) {
        if (near.actor !== ctx.actor && !candidates.includes(near.actor) && S().sameSide(near.token, S().tokenOf(target))) candidates.push(near.actor);
      }
      for (const warlord of candidates) {
        const bonus = classBonusOf(warlord);
        if (bonus <= 0) continue;
        const { answer, result } = await h().askReactor(warlord, {
          title: "Defender", content: `<p>${esc(ctx.actor.name)} hits ${esc(target.name)} in melee (${ctx.total ?? "?"}).</p><p><strong>Defender</strong>: your reaction adds ${bonus} (circumstance) to ${esc(target.name)}'s DB, and the attack is read again?</p>`,
          step: "eos-b7-reaction", data: { name: "Defender" }
        });
        if (answer && answer !== "no" && result === true) return { modifiers: [{ label: `Defender (${warlord.name}): DB +${bonus}`, value: -bonus, type: "untyped" }], label: "Defender" };
      }
      return null;
    }
  },
  /** Mocking Counter: an enemy misses the Bravo in melee: Showstopper at it with the reaction (no AP). */
  "eos-mocking-counter": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.failed || !isMelee(ctx) || !ctx.actor) return null;
      const bravo = await S().targetOfCheck(ctx);
      if (!bravo || bravo === ctx.actor || !featOf(bravo, "Mocking Counter")) return null;
      const { signatureReady } = await import("./block4-automations.mjs");
      if (!signatureReady(bravo)) return null;
      await h().askReactor(bravo, {
        title: "Mocking Counter", content: `<p>${esc(ctx.actor.name)} misses you in melee.</p><p><strong>Mocking Counter</strong>: a Showstopper against it with your reaction (no AP; your Signature Act's use)?</p>`,
        step: "eos-b7-mocking-counter", data: { foeUuid: ctx.actor.uuid }
      });
      return null;
    }
  },
  /** Furious Counter: a raging Berserker struck in melee: an attack of opportunity with the reaction. */
  "eos-furious-counter": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.succeeded || !isMelee(ctx) || !ctx.actor) return null;
      const berserker = await S().targetOfCheck(ctx);
      if (!berserker || berserker === ctx.actor || !featOf(berserker, "Furious Counter") || !(await h().isRaging(berserker))) return null;
      await h().askReactor(berserker, {
        title: "Furious Counter", content: `<p>${esc(ctx.actor.name)} strikes you in melee.</p><p><strong>Furious Counter</strong>: an attack of opportunity against it with your reaction?</p>`,
        step: "eos-b7-strike-back", data: { foeUuid: ctx.actor.uuid, label: "Furious Counter" }
      });
      return null;
    }
  },
  /** Fortunate One (Q4): a failed d20 check of the Bravo's, not an unmodified 1 or 20 nor a chaos result: Conviction to reroll. */
  "eos-fortunate-one": {
    async after(ctx = {}) {
      if (!ctx.failed || !ctx.actor || !featOf(ctx.actor, "Fortunate One")) return null;
      if (!["attack", "save", "skill"].includes(ctx.type)) return null;
      if (!fortunateRerollable({ unmodified: ctx.check?.dice?.unmodified, chaos: Boolean(ctx.check?.outcome?.chaos) })) return null;
      const { answer, result } = await h().askReactor(ctx.actor, {
        title: "Fortunate One", content: `<p>${esc(ctx.label || "Your check")} failed (${ctx.total ?? "?"}).</p><p><strong>Fortunate One</strong>: spend a Conviction point to reroll it (the second result stands)?</p>`,
        step: "eos-b7-conviction", data: { name: "Fortunate One" }
      });
      return answer && answer !== "no" && result === true ? { reroll: true, label: "Fortunate One" } : null;
    }
  }
});

/* ---- critical reactions (TRG Prime 3.721.14, D43 and D44) ---- */

export const B7_CRITICAL_REACTIONS = Object.freeze({
  /** Arterial Wound: the attacker's critical inflicts bleed: Conviction raises it by 1, 2 or 3. */
  "eos-arterial-wound": {
    async after(ctx = {}) {
      const attacker = ctx.attacker;
      if (!attacker || !featOf(attacker, "Arterial Wound") || !rowBleeds(ctx.row)) return null;
      const n = arterialBleed(ctx.severity);
      if (!n) return null;
      const { answer, result } = await h().askReactor(attacker, {
        title: "Arterial Wound", content: `<p>Your ${esc(ctx.severity)} critical on ${esc(ctx.target?.name ?? "the target")} causes bleeding.</p><p><strong>Arterial Wound</strong>: spend a Conviction point to raise the bleed by ${n}?</p>`,
        step: "eos-b7-conviction", data: { name: "Arterial Wound" }
      });
      return answer && answer !== "no" && result === true ? { bleedBonus: n, label: "Arterial Wound", line: `<strong>Arterial Wound</strong>: bleed +${n}.` } : null;
    }
  },
  /** Furious Resilience (Q7): the struck creature's Conviction has the injury roll made again; the second stands. */
  "eos-furious-resilience": {
    async after(ctx = {}) {
      const target = ctx.target;
      if (!target || !featOf(target, "Furious Resilience")) return null;
      const { answer, result } = await h().askReactor(target, {
        title: "Furious Resilience", content: `<p>${esc(ctx.attacker?.name ?? "An enemy")}'s critical on you: injury roll ${ctx.result ?? "?"}.</p><p><strong>Furious Resilience</strong>: spend a Conviction point to force the injury roll to be made again (the second stands)?</p>`,
        step: "eos-b7-conviction", data: { name: "Furious Resilience" }
      });
      return answer && answer !== "no" && result === true ? { reroll: true, label: "Furious Resilience" } : null;
    }
  }
});

/* ---- the reactor's side, run on the client that answers ---- */

export const B7_REACTION_STEPS = Object.freeze({
  async "eos-b7-conviction"(actor, _answer, data) {
    return Boolean(await spendConvictionOr(actor, data?.name ?? "Conviction"));
  },
  async "eos-b7-reaction"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, data?.name ?? "Reaction"))) return false;
    if (data?.move) await h().armMove(actor, { maxFeet: whole(data.move), speedKey: "", provokes: true, note: `${data.name}: a ${whole(data.move)}-foot move (not a Step).` }, data.name);
    return true;
  },
  async "eos-b7-strike-back"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, data?.label ?? "Reaction", { traits: "Attack" }))) return false;
    const foe = await globalThis.fromUuid(data?.foeUuid);
    const token = foe?.token?.object ?? foe?.getActiveTokens?.()?.[0];
    token?.setTarget?.(true, { releaseOthers: true });
    const weapon = await pickMelee(actor, data?.label ?? "Attack of opportunity");
    if (weapon) await h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, optionLabel: data?.label ?? "" });
    return true;
  },
  async "eos-b7-frenzied-endurance"(actor, _answer, data) {
    const item = featOf(actor, "Frenzied Endurance");
    if (!item || S().usesLeft(item) <= 0) return false;
    if (!(await h().spendReaction(actor, "Frenzied Endurance"))) return false;
    await S().spendUse(item);
    const heal = Math.max(0, whole(data?.heal));
    await h().healActor(actor, heal, { magical: false });
    await card(actor, "Frenzied Endurance", [`Regains ${heal} HP (class bonus + Wisdom × 5). <em>Once a day.</em>`]);
    return true;
  },
  async "eos-b7-tactical-presence"(actor, _answer, data) {
    if (data?.combatId && actor.getFlag(MODULE_ID, "tacticalPresenceCombat") === data.combatId) return false;
    if (!(await spendConvictionOr(actor, "Tactical Presence"))) return false;
    if (data?.combatId) await actor.setFlag(MODULE_ID, "tacticalPresenceCombat", data.combatId);
    const cha = whole(actor.system?.attributes?.charisma?.total);
    const allies = await S().alliesWithin(actor, 30);
    for (const ally of allies) await give(ally, { tempHP: cha * 5 });
    await card(actor, "Tactical Presence", [allies.length ? `${allies.map((a) => esc(a.name)).join(", ")}: ${cha * 5} temporary HP.` : "No ally is within 30 feet.", "<em>1 Conviction spent.</em>"]);
    return true;
  },
  // A SKILL ACTION AS THE REACTION (0.22.2). Graham, 18 December 2026, of the
  // "After the Strike" card's Menacing Swordplay and Shatter the Guard: "These
  // are not triggering in anyway". The card only named them. Now the reaction
  // is spent and the core's own action is run at 0 AP against the creature
  // struck: Demoralise, and a Feint "using your Intimidate skill instead of
  // Deception". A Flourish (Menacing Swordplay) is once a turn, through the
  // core's own record.
  async "eos-b7-skill-reaction"(actor, _answer, data) {
    const name = String(data?.name ?? "Reaction");
    const { traitGate, recordTraitUsage } = await S().core("traits-workflow.mjs");
    const gate = { key: data?.gateKey ?? "", name, traits: String(data?.gateTraits ?? "") };
    if (gate.traits && !traitGate(actor, gate, name)) return false;
    const { SKILL_ACTIONS } = await S().core("data/skill-actions.mjs");
    const core = SKILL_ACTIONS.find((a) => a.key === data?.actionKey);
    if (!core) { warn(`${name}: the core's ${data?.actionKey ?? "action"} was not found.`); return false; }
    if (!(await h().spendReaction(actor, name))) return false;
    if (gate.traits) await recordTraitUsage(actor, gate);
    const foe = await globalThis.fromUuid(data?.foeUuid).catch(() => null);
    const token = foe?.token?.object ?? foe?.getActiveTokens?.()?.[0];
    token?.setTarget?.(true, { releaseOthers: true, groupSelection: false });
    const skill = String(data?.skill ?? core.skills?.[0] ?? "");
    await h().resolveAction(actor, { ...core, skills: [skill], apCost: "0", name: `${core.name} (${name})` }, { invokedSkillKey: skill });
    return true;
  },
  async "eos-b7-mocking-counter"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, "Mocking Counter"))) return false;
    const foe = await globalThis.fromUuid(data?.foeUuid);
    const flatToMe = Boolean(foe?.hasCondition?.("flatFooted")) || Array.from(actor.effects ?? []).some((e) => !e.disabled && (e.flags?.[SYSTEM_ID]?.flatFootedTargets?.targetUuids ?? []).includes(String(foe?.uuid)));
    const token = foe?.token?.object ?? foe?.getActiveTokens?.()?.[0];
    token?.setTarget?.(true, { releaseOthers: true });
    const { showstopperAsReaction } = await import("./block4-automations.mjs");
    await showstopperAsReaction(actor);
    const combat = globalThis.game?.combat;
    if (flatToMe && combat && actor.getFlag(MODULE_ID, "mockingCounterCombat") !== combat.id) {
      await give(actor, { conviction: 1 });
      await actor.setFlag(MODULE_ID, "mockingCounterCombat", combat.id);
      await card(actor, "Mocking Counter", ["The target was already Flat-Footed to you: 1 Conviction regained (once this encounter)."]);
    }
    return true;
  }
});

/* ---- hooks ---- */

const inShiftForm = (actor) => {
  const t = actor?.system?.details?.grantedTraits ?? [];
  const traits = (Array.isArray(t) ? t : String(t).split(",")).map(lower);
  return traits.includes("polymorph") && (traits.includes("animal") || traits.includes("beast"));
};

/** trgPrimeStrikeResolved: what follows a Strike (on the attacker's client). */
export async function onStrikeResolvedB7(ctx = {}) {
  recordStrikeB7(ctx);
  const { attacker, target, weapon, hits, critical, damageTaken, opportunityRule, isReaction } = ctx;
  // FLYING BLADE (0.9.1, core 3.721.15 D50): a thrown Strike that takes the attacker's melee benefits is read as melee
  // for the attacker's own feats. Wild Lunge's natural attack and Hold the Line's reaction are not.
  const melee = Boolean(ctx.meleeBenefits ?? ctx.melee);
  if (!attacker || !S().forMe(attacker)) return;
  const traits = lower(weapon?.system?.traits);
  // Hold the Line: a hit halves the movement until the end of the target's turn.
  if (opportunityRule === "Hold the Line" && hits && target) {
    const speed = whole(target.system?.combat?.movement?.land?.total ?? target.system?.combat?.movement?.land);
    const cut = halvedSpeedPenalty(speed);
    if (cut) await h().createEffectsOn(target, [effect7("Hold the Line: movement halved", { system: { statBonuses: [{ target: "speed", type: "untyped", value: cut, label: "Hold the Line" }] }, expiry: S().untilEndOfNextTurn(target), img: "icons/svg/net.svg" })]);
    await card(attacker, "Hold the Line", [`${esc(target.name)}'s movement is halved until the end of its turn${cut ? ` (${cut} feet)` : ""}.`]);
  }
  // Sacred Smite and Wild Lunge are spent by the attack they armed.
  const smite = effectFlagged(attacker, "sacredSmite");
  if (smite) await smite.delete();
  const lunge = effectFlagged(attacker, "wildLunge");
  if (lunge && ctx.melee) {
    await lunge.delete();
    if (hits && target) {
      const dc = levelDC(attacker);
      const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Wild Lunge — DC ${dc}`, type: "save", save: "fortitude", dc });
      if (save && !succeeded(save)) await h().createEffectsOn(target, [effect7("Wild Lunge: Flat-Footed", { statuses: ["flatFooted"], expiry: S().untilEndOfNextTurn(target), img: "icons/svg/falling.svg" })]);
    }
  }
  if (!target) return;
  // Steel Advance: a melee hit: a Step, and the target's Fortitude save against your Attack DC.
  if (hits && melee && !isReaction && featOf(attacker, "Steel Advance") && inCombat(attacker)) {
    if (await confirm("Steel Advance", `<p>Your melee attack hits ${esc(target.name)}.</p><p><strong>Steel Advance</strong>: your reaction for a Step, and ${esc(target.name)} saves (Fortitude) against your Attack DC or is pushed?</p>`)) {
      if (await h().spendReaction(attacker, "Steel Advance")) {
        const dc = whole(attacker.system?.combat?.attack?.dc);
        const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Steel Advance — DC ${dc}`, type: "save", save: "fortitude", dc });
        const push = steelAdvancePush(save?.outcome?.degree?.key);
        if (push.prone) await h().applyConditionTagsTo(target, [{ key: "prone", label: "Prone" }]);
        await card(attacker, "Steel Advance", [`Take your Step (5 feet).`, push.feet ? `${esc(target.name)} is pushed ${push.feet} feet${push.prone ? " and falls prone" : ""}. <em>By hand: move its token.</em>` : `${esc(target.name)} holds its ground.`]);
      }
    }
  }
  const offers = [];
  if (hits && melee && featOf(attacker, "Clawed Grapple") && inShiftForm(attacker) && /\b(claw|bite)\b/i.test(weapon?.name ?? "")) offers.push(["Clawed Grapple", "a Grapple for 0 AP (a Fumble on it is read as a Failure)"]);
  // MENACING SWORDPLAY AND SHATTER THE GUARD ARE ASKED AND RUN (0.22.2), not
  // listed: see "eos-b7-skill-reaction". One reaction, so once one is taken
  // the other is not asked.
  const skillReactions = [];
  if (hits && melee && Number(damageTaken) > 0 && featOf(attacker, "Menacing Swordplay")) skillReactions.push({ name: "Menacing Swordplay", actionKey: "demoralise", skill: "intimidate", gateKey: "menacingSwordplay", gateTraits: "Flourish", what: "a Demoralise against it" });
  if (critical && melee && featOf(attacker, "Shatter the Guard")) skillReactions.push({ name: "Shatter the Guard", actionKey: "feint", skill: "intimidate", what: "a Feint against it, using Intimidate instead of Deception" });
  for (const r of skillReactions) {
    const { what, ...data } = r;
    const { answer, result } = await h().askReactor(attacker, {
      title: r.name,
      content: `<p>Your melee Strike ${critical ? "critically hits" : "damages"} ${esc(target.name)}.</p><p><strong>${r.name}</strong>: your reaction for ${what}?</p>`,
      step: "eos-b7-skill-reaction", data: { ...data, foeUuid: target.uuid }
    });
    if (answer && answer !== "no" && result === true) break;
  }
  if (critical && featOf(attacker, "Shifting Riposte")) offers.push(["Shifting Riposte", "Natural Aspect for 0 AP, even while transformed, replacing your current aspect"]);
  if (critical && /\b(agile|finesse)\b/.test(traits) && featOf(attacker, "Blade Waltz")) offers.push(["Blade Waltz", "a 10-foot move that provokes no attacks of opportunity"]);
  if (hits && isReaction && featOf(attacker, "Flourish of Steel") && Array.from(attacker.effects ?? []).some((e) => /riposte flourish/i.test(e.name))) offers.push(["Flourish of Steel", "a 5-foot Step; next to a different enemy, +1 circumstance on your next attack at it before the end of your next turn"]);
  if (melee && hits && featOf(attacker, "Bloodlust") && Number(target.system?.resources?.hp?.value ?? 1) <= 0) offers.push(["Bloodlust", "a 0 AP Strike at another creature in reach, at your current multiple attack penalty, which it does not raise"]);
  if (offers.length) await card(attacker, "After the Strike", offers.map(([n, w]) => `<strong>${n}</strong>: ${w}.`));
}

/** trgPrimeDamageApplied: Frenzied Endurance, asked of the damaged creature's player (or the GM) wherever the hook ran. */
export async function onDamageAppliedB7(ctx = {}) {
  const actor = ctx.actor;
  const item = featOf(actor, "Frenzied Endurance");
  if (!actor || !item || S().usesLeft(item) <= 0) return;
  const hp = actor.system?.resources?.hp ?? {};
  const after = Number(hp.value ?? 0);
  const before = after + Math.max(0, Number(ctx.amount ?? 0));
  if (!droppedBelowQuarter(before, after, hp.max)) return;
  const heal = frenziedEnduranceHeal(actor.system?.identity?.classBonus, actor.system?.attributes?.wisdom?.total);
  await h().askReactor(actor, {
    title: "Frenzied Endurance",
    content: `<p>${esc(actor.name)} drops below a quarter of their HP.</p><p><strong>Frenzied Endurance</strong> (reaction, once a day): regain ${heal} HP (class bonus + Wisdom × 5)?</p>`,
    step: "eos-b7-frenzied-endurance", data: { heal }
  });
}

/** trgPrimeInitiativeRolled: Tactical Presence, asked of the Warlord's player (or the GM), once an encounter. */
export async function onInitiativeRolledB7(ctx = {}) {
  const actor = ctx.actor ?? ctx.combatant?.actor;
  if (!actor || !featOf(actor, "Tactical Presence")) return;
  const cha = whole(actor.system?.attributes?.charisma?.total);
  if (cha <= 0 || (ctx.combat?.id && actor.getFlag(MODULE_ID, "tacticalPresenceCombat") === ctx.combat.id)) return;
  await h().askReactor(actor, {
    title: "Tactical Presence",
    content: `<p><strong>Tactical Presence</strong>: spend a Conviction point to give your allies within 30 feet ${cha * 5} temporary HP?</p>`,
    step: "eos-b7-tactical-presence", data: { combatId: ctx.combat?.id ?? "" }
  });
}

/** trgPrimeSpellCast: Warded Advance, Cataclysmic Follow-Through, Point Blank Devastation. */
export async function onSpellCastB7(ctx = {}) {
  const actor = ctx.actor;
  if (!actor || !ctx.spell || ctx.disrupted || !S().forMe(actor)) return;
  const traits = String(ctx.spell.system?.traits ?? "").toLowerCase().split(",").map((t) => t.trim());
  const ok = SUCCESS.includes(lower(ctx.degree)) || (ctx.innate && !ctx.rollsCheck);
  const lines = [];
  if (ok && traits.includes("warding") && featOf(actor, "Warded Advance")) lines.push("<strong>Warded Advance</strong> (reaction): if the spell targets you, move up to half your Speed; the move provokes no reactions.");
  if (ok && traits.includes("invocation") && featOf(actor, "Cataclysmic Follow-Through")) lines.push("<strong>Cataclysmic Follow-Through</strong>: if the spell damaged an enemy within your Arcane Armament's reach, a free Strike with the Armament against it (current multiple attack penalty; Arcane Impact may follow).");
  if (traits.includes("invocation") && featOf(actor, "Point Blank Devastation") && Array.from(actor.effects ?? []).some((e) => /arcane momentum/i.test(e.name))) lines.push("<strong>Point Blank Devastation</strong>: one creature the spell affects within 30 feet takes +1 damage per die (by hand), and the cast provokes no reactions from it.");
  if (lines.length) await card(actor, ctx.spell.name ?? "Spell", lines);
  if (traits.includes("warding")) setTimeout(() => { reconcileB7(actor).catch(() => null); }, 500);
}

/** Arcane Bulwark: while a Warding spell the Warmage cast on themself holds. One set, however many wards. */
async function reconcileArcaneBulwark(actor) {
  const have = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.arcaneBulwark);
  const warded = Boolean(featOf(actor, "Arcane Bulwark")) && Array.from(actor.effects ?? []).some((e) => {
    const f = e.flags?.[SYSTEM_ID] ?? {};
    if (e.disabled || !f.spellEffect || e.flags?.[MODULE_ID]?.arcaneBulwark) return false;
    const traits = String(f.spellTraits ?? f.traits ?? e.description ?? "");
    const own = !f.casterUuid || f.casterUuid === actor.uuid || String(e.origin ?? "").includes(actor.id);
    return own && /\bwarding\b/i.test(traits);
  });
  if (warded && !have.length) {
    await actor.createEmbeddedDocuments("ActiveEffect", [effect7("Arcane Bulwark", {
      changes: [{ key: "system.combat.dr.base", mode: 2, value: "1", priority: 20 }, { key: "system.combat.criticalResistance.other", mode: 2, value: "1", priority: 20 }],
      conditionals: [{ kind: "advantage", label: "Arcane Bulwark", scope: "Resisting being Shoved, Tripped, Grappled or moved", auto: false, when: { checkTypes: ["save", "skill"] } }],
      module: { arcaneBulwark: true }, img: "icons/svg/shield.svg"
    })]);
  } else if (!warded && have.length) {
    await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
  }
}

/** The acting GM keeps what follows from the sheet: Very Tough Mudder, Raging Recovery, Cloak & Blade, Arcane Bulwark. */
export async function reconcileB7(actor) {
  if (!S().isActingGM() || !actor) return;
  // Very Tough Mudder: physical resistance at BDB +10.
  const wantMudder = Boolean(featOf(actor, "Very Tough Mudder")) && mudderPhysical(actor.system?.combat?.bdb?.total ?? 0);
  const mudder = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.mudderPhysical);
  if (wantMudder && !mudder.length) await actor.createEmbeddedDocuments("ActiveEffect", [effect7("Very Tough Mudder: physical resistance", { changes: [{ key: "system.combat.resistances", mode: 2, value: ", bludgeoning, piercing, slashing", priority: 20 }], module: { mudderPhysical: true }, img: "icons/svg/shield.svg" })]);
  if (!wantMudder && mudder.length) await actor.deleteEmbeddedDocuments("ActiveEffect", mudder.map((e) => e.id));
  // Raging Recovery: a Berserker's minute.
  const recovery = featOf(actor, "Raging Recovery");
  const rfx = recovery ? Array.from(recovery.effects ?? []).find((e) => e.flags?.[SYSTEM_ID]?.rageRules) : null;
  if (rfx) {
    const classes = Array.from(actor.items ?? []).filter((i) => i.type === "class").map((i) => i.name);
    const secs = ragingRecoverySeconds(classes);
    if (whole(rfx.flags[SYSTEM_ID].rageRules.fatigueSeconds) !== secs) await rfx.update({ [`flags.${SYSTEM_ID}.rageRules.fatigueSeconds`]: secs });
  }
  // Cloak & Blade.
  const buckler = Array.from(actor.items ?? []).some((i) => i.type === "shield" && i.system?.equipped && (/buckler/i.test(i.name) || i.flags?.[MODULE_ID]?.shieldingCape));
  const enGarde = Array.from(actor.effects ?? []).some((e) => !e.disabled && /en garde/i.test(e.name));
  const want = featOf(actor, "Cloak & Blade") ? cloakAndBladeBonus({ buckler, enGarde }) : 0;
  const cloak = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.cloakAndBlade);
  const now = whole(cloak[0]?.flags?.[SYSTEM_ID]?.statBonuses?.[0]?.value);
  if (want !== now || cloak.length > 1) {
    if (cloak.length) await actor.deleteEmbeddedDocuments("ActiveEffect", cloak.map((e) => e.id));
    if (want) await actor.createEmbeddedDocuments("ActiveEffect", [effect7(`Cloak & Blade: +${want} DB`, { system: { statBonuses: [{ target: "defence", type: "untyped", value: want, label: "Cloak & Blade" }] }, module: { cloakAndBlade: true }, img: "icons/svg/shield.svg" })]);
  }
  await reconcileArcaneBulwark(actor);
}

/** Reconcile an actor once things settle: many changes arrive together, and each reconcile writes effects of its own. */
const SOON = new Map();
export function reconcileSoonB7(actor) {
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  const relevant = ["Very Tough Mudder", "Raging Recovery", "Cloak & Blade", "Arcane Bulwark"].some((n) => featOf(actor, n))
    || Array.from(actor.effects ?? []).some((e) => e.flags?.[MODULE_ID]?.mudderPhysical || e.flags?.[MODULE_ID]?.cloakAndBlade || e.flags?.[MODULE_ID]?.arcaneBulwark);
  if (!relevant) return;
  clearTimeout(SOON.get(actor.uuid));
  SOON.set(actor.uuid, setTimeout(() => { SOON.delete(actor.uuid); reconcileB7(actor).catch((err) => console.warn("Echoes of Steel | Block 7 reconcile", err)); }, 150));
}

/** createItem: Commanders Orders asks its order; Duellist's Swagger arrives with its uses. */
export async function onItemCreatedB7(item, _options, userId) {
  if (userId !== globalThis.game?.user?.id || item?.type !== "feat" || !item.parent) return;
  if (/^commanders orders/i.test(item.name)) await chooseOrder(item);
  if (lower(item.name) === "duellist's swagger") {
    const max = h().itemUsesMax(item);
    if (Number.isFinite(max) && whole(item.system?.usesValue) < max) await item.update({ "system.usesValue": max });
  }
}
