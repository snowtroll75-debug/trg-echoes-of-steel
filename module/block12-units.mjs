/**
 * Echoes of Steel — Block 12a: Chapter 7, Mass Combat. The Foundry side.
 *
 * A UNIT is an NPC actor (its average member's stat block) carrying the unit
 * block at `flags.trg-echoes-of-steel.unit`, as the core's vehicles carry
 * theirs (Graham's Q1, 9 December 2026). The member's own numbers are the
 * core's: its attack, Defence, saves, Speed, weapon and defences. What the
 * chapter adds on top (soldiers, losses, morale, orders, commanders) lives in
 * the block and in block12-rules.mjs.
 *
 * The unit's own sheet (EoSUnitSheet) shows the unit and carries its
 * buttons. Units take their turns in the combat tracker in Morale order; on
 * each turn the sheet walks the five phases.
 *
 * WHO WRITES. Whoever presses a button rolls. A change to a unit the user
 * does not own (the enemy's losses, its Morale check) is sent to the acting
 * GM over the module's socket, and done there.
 */
import {
  MODULE_ID, normaliseUnit, activeSoldiers, casualtyTier, CASUALTY, commandShort, subCommandersNeeded, commandCapacity,
  ORDERS, PHASES, PHASE_LABEL, ordersOpen, orderMods, expireMods, normaliseMod, moraleBonus, battlefieldMods, saveMods,
  movementPoints, battlefieldRange, rangePenalty, attackRows, attackRefusal, unitDamage, withCriticalDice, damageUnit, healUnit, stampMods,
  MORALE_TRIGGERS, MORALE_DC, moraleResult, rallyDC, rallyResult, AID_DC, AID_KINDS, aidResult, regroupResult, regroupRefusal,
  afterBattle, initiativeValue, stepUp, MORALE_STATE, TRAINING, damageMods, aidRefusal, aidGivenNow
} from "./block12-rules.mjs";

const SYSTEM_ID = "trg-prime";
const SOCKET = `module.${MODULE_ID}`;
export const whole = (v) => Math.trunc(Number(v) || 0);
const lower = (v) => String(v ?? "").trim().toLowerCase();
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const sign = (n) => (whole(n) >= 0 ? `+${whole(n)}` : `${whole(n)}`);

/**
 * BLOCK 12b'S WAY IN. Fortifications, siege engines, magic units and attached
 * heroes (block12b-units.mjs) add to the unit without this file knowing them:
 *   sections      (actor, view, editable) → the sheet's HTML, before "After the battle";
 *   actions       the sheet's buttons for those sections;
 *   dbRows        (actor, unit) → Defence rows the unit has (a fortification, a siege tower);
 *   turnEnd       (actor) → work at the end of a unit's turn (a reload);
 *   attackTargets { matches(actor), attack(unitActor, token) } — something else a unit may attack.
 */
export const B12_EXT = { sections: [], actions: {}, dbRows: [], turnEnd: [], attackTargets: [] };
export const helpers = () => {
  const h = globalThis.game?.trgPrime?.modules?.helpers;
  if (!h) throw new Error("Echoes of Steel: TRG Prime's module helpers are not available.");
  return h;
};
export const warn = (t) => { globalThis.ui?.notifications?.warn(t); return null; };
export const card = (actor, title, lines) => helpers().postCard(actor, title, lines.filter(Boolean).map((l) => helpers().line(l)));
export const isActingGM = () => Boolean(globalThis.game?.users?.activeGM?.isSelf);
/** Whether it is this unit's own turn in the encounter (out of combat, it counts as its own). */
/** The battle turn now, as round × 100 + turn (0 outside an encounter). */
export const nowStamp = () => { const c = globalThis.game?.combat; return c?.started ? whole(c.round) * 100 + whole(c.turn) : 0; };
export const ownTurn = (actor) => { const c = globalThis.game?.combat; return !c?.started || c.combatant?.actorId === actor?.id; };

/** The core's modules this block reads synchronously, loaded once at ready. */
const CORE12 = {};
export async function preloadBlock12() {
  CORE12.area = await import(`/systems/${SYSTEM_ID}/module/creature-area.mjs`);
}

/* ------------------------------------------------------------------ */
/* Reading a unit                                                       */
/* ------------------------------------------------------------------ */

export const UNIT_FLAG = "unit";
export const isUnit = (actor) => Boolean(actor?.flags?.[MODULE_ID]?.[UNIT_FLAG]);
export const unitOf = (actor) => normaliseUnit(actor?.flags?.[MODULE_ID]?.[UNIT_FLAG]);
export const featOf = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "feat" && lower(i.name) === lower(name)) ?? null;
export const tokenOf = (actor) => actor?.token?.object ?? actor?.getActiveTokens?.()?.[0] ?? null;

/** The unit's commander, if one is set and can be found. */
export function commanderOf(unit) {
  const uuid = unitOf(unit).commanderUuid;
  if (!uuid) return null;
  try { return globalThis.fromUuidSync?.(uuid) ?? null; } catch { return null; }
}

/** The member's weapons; the chosen one (or the first equipped, or the first). */
export function weaponsOf(actor) { return Array.from(actor?.items ?? []).filter((i) => i.type === "weapon"); }
export function weaponOf(actor) {
  const u = unitOf(actor);
  const all = weaponsOf(actor);
  return all.find((w) => w.id === u.weaponId) ?? all.find((w) => w.system?.equipped) ?? all[0] ?? null;
}
const isRangedWeapon = (w) => ["missile", "thrown", "ranged"].includes(lower(w?.system?.attackMode)) || whole(w?.system?.rangeIncrement) > 0;

/** Everything the sheet and the buttons read about a unit, now. */
export function unitView(actor) {
  const u = unitOf(actor);
  const sys = actor?.system ?? {};
  const commander = commanderOf(actor);
  const leadership = Boolean(commander && featOf(commander, "Leadership"));
  const active = activeSoldiers(u.hp, u.soldierHP, u.original);
  const tier = casualtyTier(active, u.original);
  const short = commandShort({ soldiers: active, leadership, subCommanders: u.subCommanders, hasCommander: Boolean(commander) });
  const weapon = weaponOf(actor);
  const ranged = isRangedWeapon(weapon);
  const rangeFeet = u.rangeFeet || (ranged ? whole(weapon?.system?.rangeIncrement) : 0);
  const memberAB = (ranged ? whole(sys.combat?.attack?.ranged ?? sys.combat?.attack?.total) : whole(sys.combat?.attack?.total))
    + Math.max(whole(weapon?.system?.attackBonus), whole(weapon?.system?.runeModifiers?.attack));
  const memberDB = whole(sys.combat?.defence?.total);
  const saves = Object.fromEntries(["fortitude", "reflex", "will"].map((k) => [k, whole(sys.combat?.saves?.[k]?.total)]));
  const speed = whole(sys.combat?.movement?.land?.total);
  const mods = u.mods.map(normaliseMod);
  const morale = moraleBonus({ will: saves.will, training: u.training, hasCommander: Boolean(commander), leadership, tier, morale: u.morale, short, other: u.moraleOther, otherNote: u.moraleOtherNote, mods });
  const bf = battlefieldMods({ tier, morale: u.morale, mods });
  const extraDB = B12_EXT.dbRows.flatMap((f) => { try { return f(actor, u) ?? []; } catch { return []; } });
  bf.db.push(...extraDB);
  const ab = memberAB + bf.ab.reduce((a, r) => a + r.value, 0);
  const db = memberDB + bf.db.reduce((a, r) => a + r.value, 0);
  let formula = u.damageFormula;
  if (!formula && weapon) {
    try {
      formula = CORE12.area?.weaponDamageFormula?.(weapon, { bab: whole(sys.combat?.bab?.total), strength: ranged ? 0 : whole(sys.attributes?.strength?.total) }) ?? String(weapon.system?.damage ?? "");
    } catch { formula = String(weapon.system?.damage ?? ""); }
  }
  const damageType = u.damageType || String(weapon?.system?.damageTypeOverride || weapon?.system?.damageType || "bludgeoning");
  const open = ordersOpen({ hasCommander: Boolean(commander), short, morale: u.morale, leadership, ranged, aidGiven: aidGivenNow({ aidTurn: u.aidTurn, now: nowStamp() }) });
  return {
    unit: u, commander, leadership, active, tier, casualty: CASUALTY[tier], short, needed: subCommandersNeeded(active, leadership), capacity: commandCapacity(leadership),
    weapon, ranged, rangeFeet, range: battlefieldRange(rangeFeet), memberAB, memberDB, saves, speed, mp: movementPoints(speed),
    morale, bf, ab, db, mods, formula, damageType, open, maxHP: u.original * u.soldierHP, extraDB,
    feats: {
      shieldWall: Boolean(commander && featOf(commander, "Shield Wall Doctrine")),
      advanced: Boolean(commander && featOf(commander, "Advanced Manoeuvres")),
      booster: Boolean(commander && featOf(commander, "Morale Booster")),
      indomitable: Boolean(commander && featOf(commander, "Indomitable Leader")),
      guerrilla: Boolean(commander && featOf(commander, "Guerrilla Warfare"))
    }
  };
}

/* ------------------------------------------------------------------ */
/* The map                                                              */
/* ------------------------------------------------------------------ */

/** Hexes (grid spaces) between two tokens. */
export function spacesBetween(a, b) {
  const grid = globalThis.canvas?.grid;
  if (!a || !b || !grid) return Infinity;
  try {
    const path = grid.measurePath([a.center, b.center]);
    if (Number.isFinite(path?.spaces)) return path.spaces;
    return Math.round(Number(path?.distance ?? 0) / Number(globalThis.canvas.scene.grid.distance || 1));
  } catch { return Infinity; }
}
const hostile = (a, b) => a?.document?.disposition !== undefined && b?.document?.disposition !== undefined && a.document.disposition !== b.document.disposition;
/** Is a hostile unit adjacent to this unit's token? */
export function adjacentHostileUnit(token) {
  if (!token) return false;
  return Array.from(globalThis.canvas?.tokens?.placeables ?? []).some((t) => t !== token && isUnit(t.actor) && hostile(t, token) && unitOf(t.actor).hp > 0 && spacesBetween(t, token) <= 1);
}

/* ------------------------------------------------------------------ */
/* Writing a unit (here, or at the acting GM)                           */
/* ------------------------------------------------------------------ */

/** Writes only the fields given, so two changes close together do not undo each other. */
export async function writeUnit(actor, patch) {
  const next = { ...unitOf(actor), ...patch };
  await actor.update(Object.fromEntries(Object.entries(patch).map(([k, value]) => [`flags.${MODULE_ID}.${UNIT_FLAG}.${k}`, value])));
  return next;
}

/**
 * ONE CHANGE TO A UNIT AT A TIME. An attack's damage and the Morale checks it
 * sets off arrive together; run at once, a check read before another's result
 * was written would write its stale state back. Each unit's operations wait
 * for the one before.
 */
const UNIT_QUEUE = new Map();
export function queued(actor, fn) {
  const key = actor?.uuid ?? "";
  const next = (UNIT_QUEUE.get(key) ?? Promise.resolve()).catch(() => null).then(fn);
  UNIT_QUEUE.set(key, next);
  next.finally(() => { if (UNIT_QUEUE.get(key) === next) UNIT_QUEUE.delete(key); }).catch(() => null);
  return next;
}

/** Run `op` on the unit here if this user may, else at the acting GM. */
export async function onUnit(actor, op, payload = {}) {
  if (actor?.isOwner) return queued(actor, () => UNIT_OPS[op](actor, payload));
  if (!globalThis.game?.users?.activeGM) return warn("Mass combat: no GM is connected to apply that to an enemy unit.");
  globalThis.game.socket.emit(SOCKET, { type: "eosB12Unit", payload: { uuid: actor.uuid, op, ...payload } });
  return null;
}

/** Block 12b adds operations of its own (a fortification's damage, a breach, a spell's save). */
export function registerUnitOp(name, fn) { UNIT_OPS[name] = fn; }
/** The operations themselves, for one that must run another inside the same turn of the queue. */
export const unitOps = () => UNIT_OPS;

/** The operations a unit's owner (or the acting GM) carries out. */
const UNIT_OPS = {
  /** Damage arrives: HP falls, soldiers fall, and the losses may test its Morale. */
  async damage(actor, { amount = 0, source = "" } = {}) {
    const u = unitOf(actor);
    const r = damageUnit(u, amount);
    await writeUnit(actor, { hp: r.hp });
    const lines = [`<strong>${esc(actor.name)}</strong> takes ${whole(amount)} damage${source ? ` from ${esc(source)}` : ""}: Unit HP ${r.hp} / ${u.original * u.soldierHP}, ${r.active} of ${u.original} soldiers active${r.lost ? ` (${r.lost} lost)` : ""}.`];
    if (r.tier !== r.beforeTier) lines.push(`Losses now ${CASUALTY[r.tier].label}: ${sign(CASUALTY[r.tier].penalty)} AB, DB and Morale${CASUALTY[r.tier].moraleExtra ? `, and ${sign(CASUALTY[r.tier].moraleExtra)} more Morale` : ""}.`);
    if (r.destroyed) {
      lines.push("<strong>The unit is destroyed.</strong>");
      const combatant = globalThis.game?.combat?.getCombatantByActor?.(actor.id) ?? Array.from(globalThis.game?.combat?.combatants ?? []).find((c) => c.actorId === actor.id);
      if (combatant && !combatant.defeated) await combatant.update({ defeated: true });
    }
    await card(actor, "Mass combat: damage", lines);
    for (const t of r.triggers) await rollMorale(actor, { trigger: t });
    return r;
  },
  async heal(actor, { amount = 0 } = {}) {
    const r = healUnit(unitOf(actor), amount);
    await writeUnit(actor, { hp: r.hp });
    await card(actor, "Mass combat: healing", [`<strong>${esc(actor.name)}</strong> recovers ${whole(amount)} Unit HP: ${r.hp}, ${r.active} soldiers active. Healing restores Unit HP; it does not bring back the dead during a battle.`]);
    return r;
  },
  async morale(actor, { trigger = "gm" } = {}) { return rollMorale(actor, { trigger }); }
};

/* ------------------------------------------------------------------ */
/* Rolling                                                              */
/* ------------------------------------------------------------------ */

export async function check(config) {
  const { TRGCheck } = await import(`/systems/${SYSTEM_ID}/module/dice/check.mjs`);
  return TRGCheck.roll({ type: "generic", allowConviction: false, offerConditionals: false, conditionalsResolved: true, ...config });
}
export const degreeOf = (c) => String(c?.outcome?.degree?.key ?? "");

/** A Morale check (DC 10), its result applied; Indomitable Leader may raise it a step. */
export async function rollMorale(actor, { trigger = "gm", dc = MORALE_DC } = {}) {
  const v = unitView(actor);
  const t = MORALE_TRIGGERS[trigger] ?? MORALE_TRIGGERS.gm;
  const m = moraleBonus({ will: v.saves.will, training: v.unit.training, hasCommander: Boolean(v.commander), leadership: v.leadership, tier: v.tier, morale: v.unit.morale, short: v.short, other: v.unit.moraleOther, otherNote: v.unit.moraleOtherNote, mods: v.mods, vsFear: t.fear, order: v.unit.order });
  const c = await check({ actor, label: `${actor.name}: Morale check`, subtitle: t.label, dc, modifiers: m.rows.map((r) => ({ label: r.label, value: r.value, type: "untyped" })) });
  let degree = degreeOf(c);
  if (!degree) return null;
  // INDOMITABLE LEADER: "After your unit has made a morale check, you may expend a conviction point to increase the level of success by one step."
  // Regroup and Reform is a Morale check too, so it is offered there as well.
  let raised = "";
  if (v.feats.indomitable && degree !== "heroic" && v.commander?.isOwner) {
    const yes = await foundry.applications.api.DialogV2.confirm({ window: { title: `Indomitable Leader — ${v.commander.name}` }, content: `<p>${esc(actor.name)}'s Morale check is a <strong>${esc(degree)}</strong>. Spend a conviction point to make it a <strong>${esc(stepUp(degree))}</strong>?</p>`, rejectClose: false });
    if (yes && await helpers().spendConviction(v.commander)) { raised = `Raised from ${degree} by Indomitable Leader (${v.commander.name}'s conviction point).`; degree = stepUp(degree); }
  }
  if (trigger === "regroup") return { degree, check: c, raised };
  const r = moraleResult(v.unit.morale, degree);
  const mods = [...v.mods.filter((x) => !r.mods.some((y) => y.key === x.key)), ...stampMods(r.mods, ownTurn(actor))];
  await writeUnit(actor, { morale: r.state, mods });
  await card(actor, "Mass combat: Morale", [`<strong>${esc(actor.name)}</strong> — ${esc(t.label)}: <strong>${esc(degree)}</strong>. ${esc(r.line)}`, raised ? esc(raised) : "", r.state !== v.unit.morale ? `Now <strong>${esc(MORALE_STATE[r.state].label)}</strong>.` : ""]);
  if (r.state === "routing") await card(actor, "Mass combat: Routing", ["The unit flees: it cannot attack, cast or hold ground, and uses its Movement Phase to move away from visible enemies by the safest route. If trapped, it may surrender, scatter or be destroyed, as the GM decides. Adjacent allied units must test their Morale."]);
  return { degree, state: r.state };
}

/**
 * A commander's skill check, with the commander's own rows; Leadership's advantage where it applies.
 * `skills` names the ordinary skills offered; `specialists` filters the specialist skills (all, by default);
 * `extraOptions` adds others (a siege crew's ranged attack bonus).
 */
export async function commanderCheck(commander, { label, subtitle, dc, advantage = false, extra = [], skills: skillKeys = ["diplomacy", "intimidate", "perform", "religion", "survival"], specialists: specialistFilter = null, extraOptions = [], prefer = /warfare/i }) {
  const skills = commander.system?.skills ?? {};
  const specialists = commander.system?.specialistSkills ?? {};
  const options = [
    ...extraOptions,
    ...skillKeys.filter((k) => skills[k]).map((k) => ({ key: `s:${k}`, label: skills[k].label ?? k, total: whole(skills[k].total), rows: skills[k].checkModifiers })),
    ...Object.entries(specialists).filter(([k, s]) => !specialistFilter || specialistFilter.test(String(s.label ?? k))).map(([k, s]) => ({ key: `p:${k}`, label: s.label ?? k, total: whole(s.total), rows: s.checkModifiers }))
  ];
  if (!options.length) return warn(`${commander.name} has no skill to roll.`);
  const warfare = options.find((o) => prefer.test(o.label));
  const html = `<p class="hint">${esc(subtitle)}. DC ${dc}.</p><label>Skill <select name="skill">${options.map((o) => `<option value="${o.key}"${o === warfare ? " selected" : ""}>${esc(o.label)} (${sign(o.total)})</option>`).join("")}</select></label>`;
  const pick = await foundry.applications.api.DialogV2.wait({
    window: { title: `${label} — ${commander.name}` }, content: html, rejectClose: false,
    buttons: [{ action: "roll", label: "Roll", default: true, callback: (event, button) => button.form.elements.skill.value }, { action: "cancel", label: "Cancel" }]
  });
  const o = options.find((x) => x.key === pick);
  if (!o) return null;
  const rows = Array.isArray(o.rows) && o.rows.length ? o.rows : [{ label: o.label, value: o.total, type: "untyped" }];
  return check({ actor: commander, label, subtitle: `${o.label} — ${subtitle}`, dc, bias: advantage ? "advantage" : "normal", modifiers: [...rows, ...extra] });
}

/* ------------------------------------------------------------------ */
/* The buttons                                                          */
/* ------------------------------------------------------------------ */

/** Command Phase: give an order. Advanced Manoeuvres pays a conviction point to change one mid-turn. */
export async function giveOrder(actor, key) {
  const v = unitView(actor);
  if (!ORDERS[key]) return null;
  if (!v.open.allowed.includes(key)) return warn(`${ORDERS[key].label}: ${v.open.refused[key]}.`);
  const combat = globalThis.game?.combat;
  const turnStamp = combat ? whole(combat.round) * 100 + whole(combat.turn) : 0;
  const changing = Boolean(v.unit.order) && v.unit.orderTurn === turnStamp && v.unit.order !== key;
  if (changing) {
    if (!v.feats.advanced) return warn(`${actor.name} already has its order this turn (${ORDERS[v.unit.order].label}). Only a commander with Advanced Manoeuvres can change it.`);
    if (!v.commander?.isOwner) return warn(`Advanced Manoeuvres: ${v.commander?.name ?? "the commander"}'s player spends the conviction point.`);
    if (!await helpers().spendConviction(v.commander)) return warn(`Advanced Manoeuvres: ${v.commander.name} has no conviction to spend this round.`);
  }
  if (key === "rally") return rally(actor);
  const kept = v.mods.filter((m) => !m.key.startsWith("order:"));
  const mods = [...kept, ...orderMods(key, { shieldWall: v.feats.shieldWall })];
  await writeUnit(actor, { order: key, orderTurn: turnStamp, mods });
  const o = ORDERS[key];
  await card(actor, "Mass combat: order", [`<strong>${esc(actor.name)}</strong>: <strong>${esc(o.label)}</strong>${changing ? " (changed by Advanced Manoeuvres; the previous order's benefits are lost)" : ""}. ${esc(o.text)}`,
    key === "holdGround" && v.feats.shieldWall ? "Shield Wall Doctrine: a shield wall, +2 DB until the beginning of its next turn." : "",
    o.mp ? `Movement: up to ${o.mp * v.mp} hexes${o.mp > 1 ? " toward an enemy" : ""}.` : "No movement."]);
  return key;
}

/** Command Aid: the commander rolls against DC 15 (advantage with Leadership); Aid Saves needs Leadership. */
export async function commandAid(actor, kind) {
  const v = unitView(actor);
  const k = AID_KINDS[kind];
  if (!k) return null;
  if (!v.commander) return warn(`${actor.name} has no commander to Aid it.`);
  if (k.leadership && !v.leadership) return warn("Only commanders with the Leadership feat can Aid Saves.");
  const now = nowStamp();
  const instead = aidRefusal({ order: v.unit.order, orderTurn: v.unit.orderTurn, now });
  if (instead) return warn(`${k.label}: ${instead}.`);
  const c = await commanderCheck(v.commander, { label: `${k.label}: ${actor.name}`, subtitle: "Command Aid", dc: AID_DC, advantage: v.leadership });
  const degree = degreeOf(c);
  if (!degree) return null;
  const r = aidResult(kind, degree);
  await writeUnit(actor, { aidTurn: now, mods: [...v.mods.filter((m) => !m.key.startsWith("aid:")), ...stampMods(r.mods, ownTurn(actor))] });
  await card(actor, "Mass combat: Command Aid", [`<strong>${esc(v.commander.name)}</strong>, ${esc(k.label)} for ${esc(actor.name)}: <strong>${esc(degree)}</strong>. ${esc(r.line)}`]);
  return degree;
}

/** Rally: Leadership only; DC 15, +2 Broken, +4 Routing; Morale Booster +2. */
export async function rally(actor) {
  const v = unitView(actor);
  if (!v.commander) return warn(`${actor.name} has no commander to Rally it.`);
  if (!v.leadership) return warn("Only a character with the Leadership feat can rally a unit.");
  if (v.unit.morale === "steady") return warn(`${actor.name} is steady: there is nothing to rally.`);
  const dc = rallyDC(v.unit.morale);
  const extra = v.feats.booster ? [{ label: "Morale Booster", value: 2, type: "circumstance" }] : [];
  const c = await commanderCheck(v.commander, { label: `Rally: ${actor.name}`, subtitle: `Rally a ${MORALE_STATE[v.unit.morale].label} unit`, dc, extra });
  const degree = degreeOf(c);
  if (!degree) return null;
  const r = rallyResult(v.unit.morale, degree);
  const combat = globalThis.game?.combat;
  await writeUnit(actor, { morale: r.state, mods: [...v.mods, ...stampMods(r.mods, ownTurn(actor))], order: "rally", orderTurn: combat ? whole(combat.round) * 100 + whole(combat.turn) : 0 });
  await card(actor, "Mass combat: Rally", [`<strong>${esc(v.commander.name)}</strong> rallies ${esc(actor.name)} (DC ${dc}): <strong>${esc(degree)}</strong>. ${esc(r.line)}`]);
  return degree;
}

/** The unit's save: d20 + the member's save + Aid Saves; one roll for the unit. */
export async function unitSave(actor) {
  const v = unitView(actor);
  const html = `<label>Save <select name="save"><option value="fortitude">Fortitude</option><option value="reflex">Reflex</option><option value="will">Will</option></select></label><label>DC <input type="number" name="dc" value="15"></label>`;
  const pick = await foundry.applications.api.DialogV2.wait({ window: { title: `${actor.name}: save` }, content: html, rejectClose: false,
    buttons: [{ action: "roll", label: "Roll", default: true, callback: (e, b) => ({ save: b.form.elements.save.value, dc: whole(b.form.elements.dc.value) }) }, { action: "cancel", label: "Cancel" }] });
  if (!pick || pick === "cancel") return null;
  const rows = [{ label: `Average member's ${pick.save}`, value: v.saves[pick.save], type: "untyped" }, ...saveMods({ mods: v.mods }).map((r) => ({ ...r, type: "untyped" }))];
  return check({ actor, label: `${actor.name}: ${pick.save} save`, subtitle: "One save for the unit. Damage: roll once, apply the soldier's defences, multiply by the soldiers affected.", dc: pick.dc, modifiers: rows });
}

/** Damage or heal a unit by hand (spells, hazards, breath weapons, healing). */
export async function damageByHand(actor) {
  const v = unitView(actor);
  const types = ["slashing", "piercing", "bludgeoning", "fire", "cold", "electricity", "acid", "sonic", "force", "poison", "negative", "positive", "mental", "radiant"];
  const html = `<p class="hint">One soldier's damage, before the soldier's defences; then multiplied by the soldiers affected.</p>
    <label>Damage to one soldier <input type="number" name="amount" value="0"></label>
    <label>Type <select name="type">${types.map((t) => `<option value="${t}">${t}</option>`).join("")}</select></label>
    <label>Soldiers affected <input type="number" name="count" value="${v.active}"></label>
    <label><input type="checkbox" name="defences" checked> Apply the soldier's DR, resistances and immunities</label>
    <label><input type="checkbox" name="heal"> Healing instead (rolled once × casters; restores Unit HP)</label>`;
  const pick = await foundry.applications.api.DialogV2.wait({ window: { title: `${actor.name}: damage or healing` }, content: html, rejectClose: false,
    buttons: [{ action: "apply", label: "Apply", default: true, callback: (e, b) => { const f = b.form.elements; return { amount: whole(f.amount.value), type: f.type.value, count: whole(f.count.value), defences: f.defences.checked, heal: f.heal.checked }; } }, { action: "cancel", label: "Cancel" }] });
  if (!pick || pick === "cancel") return null;
  if (pick.heal) return onUnit(actor, "heal", { amount: pick.amount * Math.max(1, pick.count) });
  const each = pick.defences ? await soldierTakes(actor, pick.amount, pick.type, {}) : { taken: pick.amount, line: "" };
  const total = each.taken * Math.max(0, Math.min(pick.count, v.active));
  return onUnit(actor, "damage", { amount: total, source: `${pick.amount} ${pick.type} to each of ${Math.min(pick.count, v.active)} soldiers${each.line ? ` (${each.line})` : ""}` });
}

/** One soldier's damage through the soldier's own defences (the core's DR, resistance, weakness, immunity). */
export async function soldierTakes(target, amount, type, { magical = false, material = "" } = {}) {
  const { resolveAgainstDefences } = await import(`/systems/${SYSTEM_ID}/module/combat/damage-workflow.mjs`);
  const packet = resolveAgainstDefences(target.system, { amount: whole(amount), type, magical, material, targeted: true });
  return { taken: whole(packet?.taken ?? amount), line: Array.isArray(packet?.steps) ? packet.steps.join("; ") : "" };
}

/** Attack Phase: the unit attacks the targeted enemy unit. */
export async function unitAttack(actor) {
  const v = unitView(actor);
  const me = tokenOf(actor);
  const picked = Array.from(globalThis.game?.user?.targets ?? []);
  if (picked.length === 1) { const alt = B12_EXT.attackTargets.find((h) => h.matches(picked[0].actor)); if (alt) return alt.attack(actor, picked[0]); }
  const targets = picked.filter((t) => isUnit(t.actor) && t.actor !== actor);
  if (targets.length !== 1) return warn("Target one enemy unit first.");
  const tt = targets[0];
  const target = tt.actor;
  const tv = unitView(target);
  const adjacent = adjacentHostileUnit(me);
  const hexes = spacesBetween(me, tt);
  const refused = attackRefusal({ morale: v.unit.morale, order: v.unit.order, ranged: v.ranged, adjacentHostile: adjacent && v.ranged, attacked: v.unit.attacked, extraAttack: true });
  if (refused) return warn(`${actor.name}: ${refused}.`);
  if (!v.ranged && hexes > 1) return warn(`${target.name} is ${hexes} hexes away: a melee unit must be adjacent.`);
  const range = v.ranged ? rangePenalty(hexes, v.rangeFeet) : { allowed: true, penalty: 0 };
  if (!range.allowed) return warn(`${target.name} is ${hexes} hexes away, beyond ${v.weapon?.name ?? "the weapon"}'s battlefield range (${v.range?.max ?? 0} hexes).`);
  const targetCharging = tv.unit.order === "charge";
  const flankOrder = v.unit.order === "flanking";
  const html = `<p class="hint">${esc(actor.name)} (${v.active} soldiers) against ${esc(target.name)}, ${Number.isFinite(hexes) ? hexes : "?"} hex${hexes === 1 ? "" : "es"} away.</p>
    <label>Side struck <select name="side"><option value="front">Front</option><option value="flank">Flank (+1 AB)</option><option value="rear">Rear (+2 AB, Morale check)</option></select></label>
    ${flankOrder ? `<label><input type="checkbox" name="flankReached" checked> Flanking Manoeuvre reached a flank or rear (+2 AB)</label><label><input type="checkbox" name="bothFlanking"> Both units used Flanking Manoeuvre against each other</label>` : ""}
    ${v.unit.order === "brace" && targetCharging ? `<label><input type="checkbox" name="braceFirst" checked> First attack against the Charging unit (+2 AB)</label>` : ""}
    <label>Attack this turn <select name="n"><option value="1">First</option><option value="2">Second (granted)</option><option value="3">Third (granted)</option></select></label>
    <label>Soldiers able to fight (frontage) <input type="number" name="frontage" value="${v.unit.frontage || v.active}"></label>`;
  const pick = await foundry.applications.api.DialogV2.wait({ window: { title: `${actor.name}: attack` }, content: html, rejectClose: false,
    buttons: [{ action: "attack", label: "Attack", default: true, callback: (e, b) => { const f = b.form.elements; return { side: f.side.value, flankReached: Boolean(f.flankReached?.checked), bothFlanking: Boolean(f.bothFlanking?.checked), braceFirst: Boolean(f.braceFirst?.checked), n: whole(f.n.value), frontage: whole(f.frontage.value) }; } }, { action: "cancel", label: "Cancel" }] });
  if (!pick || pick === "cancel") return null;
  if (pick.n === 1 && v.unit.attacked) return warn(`${actor.name} has already made its attack this turn; choose a granted second or third attack.`);
  const agile = /\bagile\b/i.test(String(v.weapon?.system?.traits ?? ""));
  const situational = attackRows({ order: v.unit.order, side: pick.side, flankReached: pick.flankReached, bothFlanking: pick.bothFlanking, targetCharging, braceFirst: pick.braceFirst, ranged: v.ranged, moved: v.unit.moved, adjacentHostile: adjacent, attackNumber: pick.n, agile, rangePenaltyValue: range.penalty });
  // THE TARGET'S DEFENCE: the member's, its losses, state and standing modifiers (Brace only against a Charge),
  // and Guerrilla Warfare's +2 against attacks from beyond 30 feet (R16: from a unit not adjacent).
  const tbf = battlefieldMods({ tier: tv.tier, morale: tv.unit.morale, mods: tv.mods, vs: v.unit.order === "charge" ? "charge" : "" });
  const guerrilla = tv.feats.guerrilla && hexes > 1 ? 2 : 0;
  const dbRows = [{ label: "Member's Defence", value: tv.memberDB }, ...tbf.db, ...tv.extraDB, ...(guerrilla ? [{ label: "Guerrilla Warfare (beyond 30 feet)", value: 2 }] : [])];
  const db = dbRows.reduce((a, r) => a + r.value, 0);
  const rows = [{ label: `Member's attack${v.weapon ? ` with ${v.weapon.name}` : ""}`, value: v.memberAB, type: "untyped" }, ...v.bf.ab.map((r) => ({ ...r, type: "untyped" })), ...situational.map((r) => ({ ...r, type: "untyped" }))];
  const c = await check({ actor, label: `${actor.name} attacks ${target.name}`, subtitle: `Unit attack against DB ${db} (${dbRows.map((r) => `${r.label} ${sign(r.value)}`).join(", ")})`, dc: db, modifiers: rows });
  const degree = degreeOf(c);
  if (!degree) return null;
  await writeUnit(actor, { attacked: true });
  const margin = whole(c.outcome?.margin);
  const hit = ["heroic", "critical", "success"].includes(degree);
  const lines = [];
  if (pick.side === "rear") lines.push(`${esc(target.name)} is attacked from the rear: it must test its Morale.`);
  if (!hit) {
    await card(actor, "Mass combat: attack", [`<strong>${esc(actor.name)}</strong> attacks ${esc(target.name)}: <strong>${esc(degree)}</strong>. No damage.`, ...lines]);
  } else {
    // R4: severity from the attack value; the weapon's critical dice go into the one soldier's damage. No injury roll.
    const { criticalSeverity } = await import(`/systems/${SYSTEM_ID}/module/combat/attack.mjs`);
    const deadly = /\bdeadly\b/i.test(String(v.weapon?.system?.traits ?? ""));
    const crit = criticalSeverity(margin, whole(target.system?.combat?.criticalResistance?.total ?? target.system?.combat?.criticalResistance), deadly ? 9 : 10);
    let formula = withCriticalDice(v.formula || "1d6", crit?.bonusDice ?? 0);
    // GUERRILLA WARFARE: "when using the Flanking Manoeuvre, your units inflict 1d6 precision damage per soldier".
    const precision = v.feats.guerrilla && v.unit.order === "flanking" && pick.flankReached && !pick.bothFlanking;
    if (precision) formula = `${formula} + 1d6`;
    // CHAMPION'S STRIKE (an attached hero, Block 12b): its damage goes into the one soldier's.
    const dmgBonus = damageMods({ mods: v.mods }).reduce((a, r) => a + r.value, 0);
    if (dmgBonus) formula = `${formula} + ${dmgBonus}`;
    const roll = await new Roll(formula).evaluate();
    const magical = whole(v.weapon?.system?.runeModifiers?.potency?.numeral) > 0;
    const each = await soldierTakes(target, roll.total, v.damageType, { magical, material: String(v.weapon?.system?.material ?? "") });
    const dmg = unitDamage({ individual: each.taken, attackers: Math.min(v.active, pick.frontage || v.active), frontage: 0 });
    lines.unshift(`<strong>${esc(actor.name)}</strong> hits ${esc(target.name)}: <strong>${esc(degree)}</strong>${crit ? `, a ${crit.severity} critical (+${crit.bonusDice} ${crit.bonusDice === 1 ? "die" : "dice"} of the weapon's damage; no injury rolled for ordinary soldiers)` : ""}.`,
      `One soldier: ${esc(formula)} = ${roll.total} ${esc(v.damageType)}${precision ? " (with Guerrilla Warfare's 1d6 precision)" : ""}; after ${esc(target.name)}'s defences ${each.taken}${each.line ? ` (${esc(each.line)})` : ""}.`,
      `× ${dmg.attackers} soldiers = <strong>${dmg.total}</strong> damage.`);
    try { await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `${actor.name}: one soldier's damage` }); } catch { /* the card carries it */ }
    await card(actor, "Mass combat: attack", lines);
    await onUnit(target, "damage", { amount: dmg.total, source: actor.name });
  }
  if (pick.side === "rear") await onUnit(target, "morale", { trigger: "flankRear" });
  return { degree, hit };
}

/** Regroup and Reform (Recovery Phase). */
export async function regroup(actor) {
  const v = unitView(actor);
  const refused = regroupRefusal({ adjacentHostile: adjacentHostileUnit(tokenOf(actor)), attacked: v.unit.attacked, morale: v.unit.morale });
  if (refused) return warn(`Regroup and Reform: ${refused}.`);
  const r0 = await rollMorale(actor, { trigger: "regroup" });
  if (!r0) return null;
  const r = regroupResult(v.unit.morale, v.mods, r0.degree);
  await writeUnit(actor, { morale: r.state, mods: r.mods });
  await card(actor, "Mass combat: Regroup and Reform", [`<strong>${esc(actor.name)}</strong> regroups (DC 10): <strong>${esc(r0.degree)}</strong>. ${esc(r.line)}`, r0.raised ? esc(r0.raised) : ""]);
  return r0.degree;
}

/** The end of the battle: the losses, and how many may come back. */
export async function endBattle(actor) {
  const v = unitView(actor);
  const r = afterBattle(v.unit.original, v.active);
  await card(actor, "Mass combat: after the battle", [`<strong>${esc(actor.name)}</strong>: ${v.active} of ${v.unit.original} soldiers stand. ${r.lost} lost: about ${r.dead} dead, captured or missing, and ${r.recoverable} wounded or scattered who may return after rest, Medicine, magic or recovery efforts.`]);
  await writeUnit(actor, { morale: "steady", mods: [], order: "", phase: "command", attacked: false, moved: false });
  return r;
}

/** Make a unit from a stat block: a copy of the actor, carrying the unit block, opened on the unit sheet. */
export async function createUnitFrom(source) {
  if (!source || isUnit(source)) return warn("Choose an NPC or character stat block that is not already a unit.");
  const data = source.toObject();
  delete data._id;
  data.type = "npc";
  data.name = `${source.name} (unit)`;
  data.folder = source.folder?.id ?? null;
  data.flags = data.flags ?? {};
  data.flags.core = { ...(data.flags.core ?? {}), sheetClass: `${MODULE_ID}.EoSUnitSheet` };
  const soldierHP = Math.max(1, whole(source.system?.resources?.hp?.max));
  data.flags[MODULE_ID] = { ...(data.flags[MODULE_ID] ?? {}), [UNIT_FLAG]: normaliseUnit({ original: 50, soldierHP, unitType: source.name }) };
  data.prototypeToken = { ...(data.prototypeToken ?? {}), actorLink: true, name: data.name };
  const made = await Actor.create(data);
  made?.sheet?.render(true);
  return made;
}

/* ------------------------------------------------------------------ */
/* Turns                                                                */
/* ------------------------------------------------------------------ */

/** The start of a unit's turn: its Command Phase. Orders and their modifiers end. */
export async function unitTurnStart(actor) {
  const u = unitOf(actor);
  await writeUnit(actor, { phase: "command", order: "", mods: expireMods(u.mods, "turnStart"), attacked: false, moved: false });
}
/** The end of a unit's turn: this-turn modifiers end; below 25% and engaged, it tests its Morale. */
export async function unitTurnEnd(actor) {
  const u = unitOf(actor);
  await writeUnit(actor, { phase: "recovery", mods: expireMods(u.mods, "turnEnd") });
  const v = unitView(actor);
  if (v.tier === 3 && u.hp > 0 && adjacentHostileUnit(tokenOf(actor))) await rollMorale(actor, { trigger: "engaged25" });
  for (const f of B12_EXT.turnEnd) await f(actor);
}

/** updateCombat: the turn moved. Run by the acting GM. */
export async function onCombatTurnB12(combat, changed) {
  if (!isActingGM() || !("turn" in changed || "round" in changed)) return;
  const prev = combat.previous?.combatantId ? combat.combatants.get(combat.previous.combatantId) : null;
  if (prev?.actor && isUnit(prev.actor) && prev.id !== combat.combatant?.id) await unitTurnEnd(prev.actor);
  const now = combat.combatant;
  if (now?.actor && isUnit(now.actor)) await unitTurnStart(now.actor);
}

/** A unit's initiative is its Morale Bonus (ties: the better commander). */
export function unitInitiative(actor) {
  const v = unitView(actor);
  return initiativeValue(v.morale.total, v.commander ? (v.leadership ? 2 : 1) : 0);
}
/** preUpdateCombatant: whatever rolled a unit's initiative, it is its Morale Bonus. */
export function onPreUpdateCombatantB12(combatant, changes) {
  if (!("initiative" in (changes ?? {})) || changes.initiative === null) return;
  const actor = combatant?.actor;
  if (!isUnit(actor)) return;
  changes.initiative = unitInitiative(actor);
}
/** createCombatant: a unit joins at its Morale Bonus. */
export async function onCreateCombatantB12(combatant) {
  if (!isActingGM() || !isUnit(combatant?.actor)) return;
  await combatant.update({ initiative: unitInitiative(combatant.actor) });
}
/** createActiveEffect: a unit is never Flat-Footed by the core's start of combat (the chapter has no such rule). */
export async function onCreateEffectB12(effect) {
  const actor = effect?.parent;
  if (!isActingGM() || !isUnit(actor)) return;
  if (effect.flags?.[SYSTEM_ID]?.initialFlatFooted === true) await actor.deleteEmbeddedDocuments("ActiveEffect", [effect.id]);
}

/**
 * NO ATTACK OF OPPORTUNITY BETWEEN UNITS. The core offers an individual's
 * Attack of Opportunity (and, when nobody can answer, says so) whenever a
 * token moves through an enemy's reach. Chapter 7 has no such reaction for a
 * unit, so the card is not posted when a unit is the one moving, or when
 * every creature offered the attack is a unit. A card offering a creature
 * that is not a unit is left alone.
 */
export function onPreCreateChatMessageB12(message) {
  const flags = message?.flags?.[SYSTEM_ID] ?? {};
  const aoo = flags.aooCard;
  const none = /<h3>No Attack of Opportunity<\/h3>/.test(String(message?.content ?? ""));
  if (!aoo && !none) return true;
  const speaker = globalThis.game?.actors?.get(message?.speaker?.actor ?? "");
  if (isUnit(speaker)) return false;
  const reactors = (aoo?.reactors ?? []).map((r) => globalThis.game?.actors?.get(r.actorId));
  if (aoo && reactors.length && reactors.every((a) => isUnit(a))) return false;
  return true;
}

/** The module's socket: an enemy unit's change, done by the acting GM. */
export function onSocketB12(message) {
  if (message?.type !== "eosB12Unit" || !isActingGM()) return;
  const { uuid, op, ...payload } = message.payload ?? {};
  const actor = globalThis.fromUuidSync?.(uuid);
  if (actor && UNIT_OPS[op]) queued(actor, () => UNIT_OPS[op](actor, payload)).catch((e) => console.warn("Echoes of Steel | mass combat", e));
}

/* ------------------------------------------------------------------ */
/* The sheet                                                            */
/* ------------------------------------------------------------------ */

const STYLE = `<style>
.eos-unit{padding:6px 10px;font-size:13px}
.eos-unit h2{margin:4px 0;border-bottom:1px solid #9a8a6a}
.eos-unit h3{margin:10px 0 4px;font-size:14px;border-bottom:1px solid #c9bb9b}
.eos-unit .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:3px 0}
.eos-unit .row label{display:flex;gap:4px;align-items:center}
.eos-unit input[type=number]{width:70px}
.eos-unit .stat{border:1px solid #c9bb9b;border-radius:4px;padding:3px 7px;min-width:70px;text-align:center}
.eos-unit .stat b{display:block;font-size:16px}
.eos-unit .bar{height:10px;background:#ddd;border-radius:5px;overflow:hidden}
.eos-unit .bar>div{height:100%;background:#7a2b1e}
.eos-unit .phase{padding:2px 6px;border-radius:3px;border:1px solid #aaa}
.eos-unit .phase.on{background:#3d5a80;color:#fff}
.eos-unit button{flex:0 0 auto;width:auto;padding:2px 8px}
.eos-unit .hint{color:#555;font-size:12px}
.eos-unit table{width:100%;border-collapse:collapse}
.eos-unit td{padding:1px 4px;border-bottom:1px dotted #ccc}
</style>`;

const F = (field) => `flags.${MODULE_ID}.${UNIT_FLAG}.${field}`;

export function unitSheetHTML(actor, editable = true) {
  const v = unitView(actor);
  const u = v.unit;
  const dis = editable ? "" : " disabled";
  const pct = v.maxHP ? Math.round((u.hp / v.maxHP) * 100) : 0;
  const weaponOptions = weaponsOf(actor).map((w) => `<option value="${w.id}"${w.id === v.weapon?.id ? " selected" : ""}>${esc(w.name)}</option>`).join("");
  const orderButtons = Object.entries(ORDERS).map(([k, o]) => `<button type="button" data-action="eosOrder" data-order="${k}"${v.open.allowed.includes(k) ? "" : ` disabled title="${esc(v.open.refused[k])}"`}${u.order === k ? ' style="font-weight:bold;outline:2px solid #3d5a80"' : ""}>${esc(o.label)}</button>`).join("");
  const rowsTable = (rows) => rows.map((r) => `<tr><td>${esc(r.label)}</td><td style="text-align:right">${sign(r.value)}</td></tr>`).join("");
  return `${STYLE}<section class="eos-unit">
  <h2>${esc(actor.name)} <span class="hint">— mass combat unit</span></h2>
  <div class="row"><label>Type <input type="text" name="${F("unitType")}" value="${esc(u.unitType)}"${dis}></label>
    <label>Training <select name="${F("training")}"${dis}>${Object.entries(TRAINING).map(([k, t]) => `<option value="${k}"${u.training === k ? " selected" : ""}>${esc(k)} (${sign(t.morale)})</option>`).join("")}</select></label></div>
  <div class="row"><label>Original soldiers <input type="number" name="${F("original")}" value="${u.original}"${dis}></label>
    <label>Soldier HP <input type="number" name="${F("soldierHP")}" value="${u.soldierHP}"${dis}></label>
    <label>Unit HP <input type="number" name="${F("hp")}" value="${u.hp}"${dis}></label><span class="hint">of ${v.maxHP}</span></div>
  <div class="bar"><div style="width:${pct}%"></div></div>
  <div class="row">
    <div class="stat">Soldiers<b>${v.active} / ${u.original}</b></div>
    <div class="stat">Losses<b>${sign(v.casualty.penalty)}</b><span class="hint">${esc(v.casualty.label)}</span></div>
    <div class="stat">Morale<b>${sign(v.morale.total)}</b><span class="hint">${esc(MORALE_STATE[u.morale].label)}</span></div>
    <div class="stat">AB<b>${sign(v.ab)}</b></div>
    <div class="stat">DB<b>${v.db}</b></div>
    <div class="stat">MP<b>${v.mp}</b><span class="hint">Speed ${v.speed}</span></div>
    <div class="stat">Saves<b>${sign(v.saves.fortitude)} / ${sign(v.saves.reflex)} / ${sign(v.saves.will)}</b><span class="hint">F / R / W</span></div>
  </div>
  <div class="row"><label>Weapon <select name="${F("weaponId")}"${dis}><option value="">—</option>${weaponOptions}</select></label>
    <span>Damage <b>${esc(v.formula || "—")}</b> ${esc(v.damageType)}${v.ranged ? `, ranged: ${v.range?.increment ?? 0} hex increment, ${v.range?.max ?? 0} at most` : ", melee"}</span></div>
  <div class="row"><label>Damage override <input type="text" name="${F("damageFormula")}" value="${esc(u.damageFormula)}" placeholder="the weapon's"${dis}></label>
    <label>Frontage cap <input type="number" name="${F("frontage")}" value="${u.frontage}"${dis}></label><span class="hint">0 = every active soldier</span></div>

  <h3>Commander</h3>
  <div class="row">${v.commander ? `<b>${esc(v.commander.name)}</b>${v.leadership ? " (Leadership)" : ""} <button type="button" data-action="eosOpenCommander">Open</button> <button type="button" data-action="eosClearCommander"${dis}>Remove</button>` : "<i>None: the unit may only Advance or Hold Ground.</i>"}
    <button type="button" data-action="eosSetCommander"${dis} title="The actor of your controlled token, or your own character">Set from selected token</button></div>
  <div class="row"><label>Sub-commanders <input type="number" name="${F("subCommanders")}" value="${u.subCommanders}"${dis}></label>
    <span class="hint">Commands ${v.capacity}; needs ${v.needed}${v.short ? " — <b>short: −2 Morale, four orders only</b>" : ""}.</span></div>

  <h3>Battle turn</h3>
  <div class="row">${PHASES.map((p) => `<span class="phase${u.phase === p ? " on" : ""}">${esc(PHASE_LABEL[p])}</span>`).join("")}
    <button type="button" data-action="eosPhase"${dis}>Next phase</button></div>
  <div class="row">${orderButtons}</div>
  <div class="row">Order: <b>${u.order ? esc(ORDERS[u.order].label) : "none yet"}</b>${u.order ? ` <span class="hint">${esc(ORDERS[u.order].text)}</span>` : ""}</div>
  <div class="row"><button type="button" data-action="eosAid" data-kind="offensive">Aid Offensive</button><button type="button" data-action="eosAid" data-kind="defensive">Aid Defensive</button><button type="button" data-action="eosAid" data-kind="morale">Aid Morale</button><button type="button" data-action="eosAid" data-kind="saves"${v.leadership ? "" : " disabled title=\"Leadership only\""}>Aid Saves</button></div>
  <div class="row"><button type="button" data-action="eosAttack"><i class="fa-solid fa-swords"></i> Attack the targeted unit</button>
    <button type="button" data-action="eosSave">Save</button>
    <button type="button" data-action="eosMorale">Morale check</button>
    <button type="button" data-action="eosRegroup">Regroup and Reform</button>
    <button type="button" data-action="eosDamage">Damage or heal</button></div>

  <h3>Morale</h3>
  <div class="row"><label>State <select name="${F("morale")}"${dis}>${Object.entries(MORALE_STATE).map(([k, s]) => `<option value="${k}"${u.morale === k ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select></label>
    <label>GM adjustment <input type="number" name="${F("moraleOther")}" value="${u.moraleOther}"${dis}></label>
    <label>for <input type="text" name="${F("moraleOtherNote")}" value="${esc(u.moraleOtherNote)}" placeholder="supply, weather, zeal…"${dis}></label></div>
  <table>${rowsTable(v.morale.rows)}<tr><td><b>Morale Bonus</b></td><td style="text-align:right"><b>${sign(v.morale.total)}</b></td></tr></table>

  <h3>Standing modifiers</h3>
  <table><tr><td>Member's attack</td><td style="text-align:right">${sign(v.memberAB)}</td></tr>${rowsTable(v.bf.ab.map((r) => ({ ...r, label: `AB: ${r.label}` })))}
    <tr><td>Member's Defence</td><td style="text-align:right">${v.memberDB}</td></tr>${rowsTable(v.bf.db.map((r) => ({ ...r, label: `DB: ${r.label}` })))}
    ${rowsTable(v.mods.filter((m) => m.saves).map((m) => ({ label: `Saves: ${m.label}`, value: m.saves })))}</table>
  ${v.mods.length ? `<div class="row"><button type="button" data-action="eosClearMods"${dis}>Clear temporary modifiers</button></div>` : ""}

  ${B12_EXT.sections.map((f) => { try { return f(actor, v, editable) ?? ""; } catch (err) { console.warn("Echoes of Steel | mass combat sheet", err); return ""; } }).join("")}
  <h3>After the battle</h3>
  <div class="row"><button type="button" data-action="eosEndBattle"${dis}>End the battle for this unit</button><span class="hint">Reports the dead and the recoverable; resets morale and orders.</span></div>
  <p class="hint">The member's own numbers (attack, Defence, saves, Speed, weapons, defences) are this stat block's; edit them on the TRG Prime sheet (the sheet selector in the title bar).</p>
</section>`;
}

let EoSUnitSheet = null;
/** The unit sheet's class, built once Foundry's application classes exist. */
export function unitSheetClass() {
  if (EoSUnitSheet) return EoSUnitSheet;
  const { ActorSheetV2 } = foundry.applications.sheets;
  EoSUnitSheet = class EoSUnitSheet extends ActorSheetV2 {
    static DEFAULT_OPTIONS = {
      classes: ["trg-prime", "eos-unit-sheet"],
      position: { width: 720, height: 820 },
      window: { resizable: true },
      form: { submitOnChange: true, closeOnSubmit: false },
      actions: {
        eosOrder: async function (event, target) { await giveOrder(this.document, target.dataset.order); },
        eosAid: async function (event, target) { await commandAid(this.document, target.dataset.kind); },
        eosAttack: async function () { await unitAttack(this.document); },
        eosSave: async function () { await unitSave(this.document); },
        eosMorale: async function () { await moraleByHand(this.document); },
        eosRegroup: async function () { await regroup(this.document); },
        eosDamage: async function () { await damageByHand(this.document); },
        eosEndBattle: async function () { await endBattle(this.document); },
        eosClearMods: async function () { await writeUnit(this.document, { mods: [] }); },
        eosPhase: async function () { const u = unitOf(this.document); await writeUnit(this.document, { phase: PHASES[(PHASES.indexOf(u.phase) + 1) % PHASES.length] }); },
        eosOpenCommander: async function () { commanderOf(this.document)?.sheet?.render(true); },
        eosClearCommander: async function () { await writeUnit(this.document, { commanderUuid: "" }); },
        eosSetCommander: async function () {
          const picked = Array.from(globalThis.canvas?.tokens?.controlled ?? []).map((t) => t.actor).find((a) => a && a !== this.document && !isUnit(a)) ?? globalThis.game?.user?.character ?? null;
          if (!picked) return warn("Select the commander's token first (or assign yourself a character).");
          await writeUnit(this.document, { commanderUuid: picked.uuid });
        },
        ...B12_EXT.actions
      }
    };
    get title() { return `${this.document.name} — mass combat unit`; }
    async _renderHTML() { return unitSheetHTML(this.document, this.isEditable); }
    _replaceHTML(result, content) { content.innerHTML = result; }
  };
  return EoSUnitSheet;
}

/** A Morale check by hand: which trigger tested it. */
export async function moraleByHand(actor) {
  const html = `<label>Trigger <select name="t">${Object.entries(MORALE_TRIGGERS).filter(([k]) => k !== "regroup").map(([k, t]) => `<option value="${k}">${esc(t.label)}${t.fear ? " (Hold Ground +2)" : ""}</option>`).join("")}</select></label>`;
  const t = await foundry.applications.api.DialogV2.wait({ window: { title: `${actor.name}: Morale check` }, content: html, rejectClose: false,
    buttons: [{ action: "roll", label: "Roll", default: true, callback: (e, b) => b.form.elements.t.value }, { action: "cancel", label: "Cancel" }] });
  if (!t || t === "cancel") return null;
  return onUnit(actor, "morale", { trigger: t });
}

/** The Actor Directory's context menu: "Make a mass combat unit". */
export function onActorContextB12(app, options) {
  options.push({
    name: "Echoes of Steel: make a mass combat unit",
    icon: '<i class="fa-solid fa-people-group"></i>',
    condition: (li) => {
      const id = li?.dataset?.entryId ?? li?.[0]?.dataset?.entryId ?? li?.dataset?.documentId;
      const a = globalThis.game?.actors?.get(id);
      return Boolean(globalThis.game?.user?.isGM && a && ["npc", "character"].includes(a.type) && !isUnit(a));
    },
    callback: (li) => {
      const id = li?.dataset?.entryId ?? li?.[0]?.dataset?.entryId ?? li?.dataset?.documentId;
      return createUnitFrom(globalThis.game.actors.get(id));
    }
  });
}

/** Every open unit sheet shows its numbers again (a fortification it stands in has changed). */
export function rerenderUnitSheets() {
  for (const app of foundry.applications.instances.values()) if (app?.rendered && EoSUnitSheet && app instanceof EoSUnitSheet) app.render();
}

/** updateActor: a unit's sheet shows its new numbers. */
export function onUpdateActorB12(actor) {
  if (!isUnit(actor)) return;
  for (const app of Object.values(actor.apps ?? {})) if (app?.rendered && app.constructor === EoSUnitSheet) app.render();
}

/** updateToken: a unit that moves on its turn has moved (Volley / Focus Fire); one that comes adjacent to an enemy unit must stop. */
export async function onUpdateTokenB12(doc, changed) {
  if (!("x" in (changed ?? {}) || "y" in (changed ?? {}))) return;
  const actor = doc?.actor;
  if (!isUnit(actor) || !actor.isOwner) return;
  const combat = globalThis.game?.combat;
  if (combat?.started && combat.combatant?.actorId === actor.id && !unitOf(actor).moved) await writeUnit(actor, { moved: true });
  const token = doc.object;
  if (token && adjacentHostileUnit(token)) globalThis.ui?.notifications?.info(`${actor.name} is adjacent to a hostile unit and must stop moving. Only Disengage moves it away safely.`);
}

