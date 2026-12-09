/**
 * Echoes of Steel — Block 12b: Chapter 7's fortifications, siege weapons,
 * magic units and attached heroes. The Foundry side.
 *
 * A FORTIFICATION is an NPC actor carrying the fortification block at
 * `flags.trg-echoes-of-steel.fortification`, on its own sheet
 * (EoSFortSheet), with a token on the battle map. A unit standing in it
 * names it (`unit.fortUuid`) and takes its DB bonus while any of it stands.
 *
 * A SIEGE ENGINE is an item from "Echoes of Steel: Siege Weapons" carried
 * by its crew unit; the unit's sheet fires it. A MAGIC UNIT is any unit whose
 * stat block knows spells; the sheet casts one as the unit. An ATTACHED HERO
 * is an actor the unit names (`unit.heroUuid`).
 *
 * All of it reaches the unit through block12-units.mjs's B12_EXT: this file
 * adds sheet sections, buttons, Defence rows, turn-end work and a target a
 * unit may attack.
 */
import {
  B12_EXT, registerUnitOp, unitOps, unitView, unitOf, isUnit, featOf, tokenOf, commanderOf, spacesBetween, adjacentHostileUnit,
  writeUnit, onUnit, check, degreeOf, commanderCheck, soldierTakes, rollMorale, card, warn, esc, sign, whole, helpers, ownTurn,
  rerenderUnitSheets
} from "./block12-units.mjs";
import { MODULE_ID, battlefieldRange, rangePenalty, withCriticalDice, stampMods, normaliseMod, attackRefusal, attackRows, damageMods } from "./block12-rules.mjs";
import {
  FORTIFICATIONS, MATERIALS, DEFAULT_MATERIAL, normaliseFort, fortHardness, fortMaxHP, sectionsStanding, fortDefence, fortTargetDB, damageFort, breachFort,
  unitVsFortDamage, siegeVsFortDamage, siegeKind, setupTime, minutesLabel, underCrewed, siegeAttackRows, siegeRefusal, afterFiring, reloadTick,
  golemFistBreaches, GOLEM_FIST_PP, SIEGE_TOWER_DB, SPELL_CATEGORIES, AREA_LIMITS, soldiersAffected, areaFromSpell, spellCategoryOf, magicPP,
  concentrationCalledFor, HERO_ACTIONS, championMod, INSPIRE_DC, inspireResult
} from "./block12b-rules.mjs";

const SYSTEM_ID = "trg-prime";
export const FORT_FLAG = "fortification";
export const SIEGE_FLAG = "siege";
const UF = (field) => `flags.${MODULE_ID}.unit.${field}`;
const FF = (field) => `flags.${MODULE_ID}.${FORT_FLAG}.${field}`;
const turnStamp = () => { const c = globalThis.game?.combat; return c ? whole(c.round) * 100 + whole(c.turn) : 0; };
const fromUuid = (uuid) => { if (!uuid) return null; try { return globalThis.fromUuidSync?.(uuid) ?? null; } catch { return null; } };
const dialog = (title, content, buttons, render = null) => foundry.applications.api.DialogV2.wait({ window: { title }, content, rejectClose: false, buttons, ...(render ? { render } : {}) });

/* ------------------------------------------------------------------ */
/* Fortifications                                                       */
/* ------------------------------------------------------------------ */

export const isFort = (actor) => Boolean(actor?.flags?.[MODULE_ID]?.[FORT_FLAG]);
export const fortOf = (actor) => normaliseFort(actor?.flags?.[MODULE_ID]?.[FORT_FLAG]);
async function writeFort(actor, patch) {
  await actor.update(Object.fromEntries(Object.entries(patch).map(([k, value]) => [FF(k), value])));
}

/** The fortification a unit stands in, if it names one that can be found. */
export function fortificationOf(unitActor) { const a = fromUuid(unitOf(unitActor).fortUuid); return isFort(a) ? a : null; }

/** A unit's siege engines: the items it carries from the siege pack. */
export const enginesOf = (actor) => Array.from(actor?.items ?? []).filter((i) => i.flags?.[MODULE_ID]?.[SIEGE_FLAG]);
export function engineOf(actor) {
  const all = enginesOf(actor);
  return all.find((i) => i.id === unitOf(actor).siege.engineId) ?? all[0] ?? null;
}
const siegeData = (item) => item?.flags?.[MODULE_ID]?.[SIEGE_FLAG] ?? null;

/** Make a fortification (GM): an NPC actor on the fortification sheet. */
export async function createFortification({ type = "strong", name = "" } = {}) {
  if (!globalThis.game?.user?.isGM) return warn("Only the GM makes fortifications.");
  const f = normaliseFort({ type });
  const made = await Actor.create({
    name: name || FORTIFICATIONS[type].label, type: "npc", img: "icons/svg/castle.svg",
    flags: { core: { sheetClass: `${MODULE_ID}.EoSFortSheet` }, [MODULE_ID]: { [FORT_FLAG]: f } },
    prototypeToken: { actorLink: true, name: name || FORTIFICATIONS[type].label, disposition: 0, texture: { src: "icons/svg/castle.svg" } }
  });
  made?.sheet?.render(true);
  return made;
}

/** A fortification struck: HP falls, sections fall; at 0 it shelters no one. */
registerUnitOp("fortDamage", async (actor, { amount = 0, source = "", line = "" } = {}) => {
  const f = fortOf(actor);
  const r = damageFort(f, amount);
  await writeFort(actor, { hp: r.hp });
  await card(actor, "Mass combat: fortification", [
    `<strong>${esc(actor.name)}</strong> takes ${whole(amount)} damage${source ? ` from ${esc(source)}` : ""}${line ? ` (${esc(line)})` : ""}: ${r.hp} / ${fortMaxHP(f)} HP, ${r.standing} of ${f.sections} sections standing${r.fallen ? ` (${r.fallen} fallen)` : ""}.`,
    r.destroyed ? "<strong>The fortification is destroyed: it shelters no one.</strong>" : ""]);
  rerenderUnitSheets();
  return r;
});
/** The Golem's Fist: a section pulled away. */
registerUnitOp("fortBreach", async (actor, { source = "" } = {}) => {
  const f = fortOf(actor);
  const r = breachFort(f);
  await writeFort(actor, { hp: r.hp });
  await card(actor, "Mass combat: breach", [`<strong>${esc(source || "The Golem's Fist")}</strong> tears a section from ${esc(actor.name)}: ${r.standing} of ${f.sections} sections standing, ${r.hp} HP.`,
    r.destroyed ? "<strong>The fortification is destroyed: it shelters no one.</strong>" : "A breach wide enough for troops to pass."]);
  rerenderUnitSheets();
  return r;
});
/** A modifier laid on a unit by another (a spell's protection). */
registerUnitOp("addMod", async (actor, { mod } = {}) => {
  const m = normaliseMod(mod);
  const u = unitOf(actor);
  await writeUnit(actor, { mods: [...u.mods.filter((x) => x.key !== m.key), ...stampMods([m], ownTurn(actor))] });
  return m;
});

/** Defence rows a unit has from 12b: its fortification while it stands, or a siege tower it has with it (the better). */
B12_EXT.dbRows.push((actor) => {
  const rows = [];
  const fort = fortificationOf(actor);
  if (fort) { const f = fortOf(fort); const b = fortDefence(f); if (b) rows.push({ label: `Fortification: ${fort.name}`, value: b }); }
  if (enginesOf(actor).some((i) => siegeKind(i.name) === "tower")) rows.push({ label: "Siege Tower (mobile Strong field fortification)", value: SIEGE_TOWER_DB });
  if (rows.length <= 1) return rows;
  return [rows.reduce((a, b) => (b.value > a.value ? b : a))];
});

/** A unit attacking a fortification (R12, R19). */
async function unitAttackFort(actor, token) {
  const fortActor = token.actor;
  const f = fortOf(fortActor);
  const v = unitView(actor);
  const me = tokenOf(actor);
  const hexes = spacesBetween(me, token);
  const adjacent = adjacentHostileUnit(me);
  const refused = attackRefusal({ morale: v.unit.morale, order: v.unit.order, ranged: v.ranged, adjacentHostile: adjacent && v.ranged, attacked: v.unit.attacked, extraAttack: true });
  if (refused) return warn(`${actor.name}: ${refused}.`);
  if (f.hp <= 0) return warn(`${fortActor.name} is already destroyed.`);
  if (!v.ranged && hexes > 1) return warn(`${fortActor.name} is ${hexes} hexes away: a melee unit must be adjacent.`);
  const range = v.ranged ? rangePenalty(hexes, v.rangeFeet) : { allowed: true, penalty: 0 };
  if (!range.allowed) return warn(`${fortActor.name} is beyond ${v.weapon?.name ?? "the weapon"}'s battlefield range.`);
  const hardness = fortHardness(f);
  const content = `<p class="hint">${esc(actor.name)} (${v.active} soldiers) against ${esc(fortActor.name)}: DB ${fortTargetDB(f)} (10 + ${f.dbBonus}), Hardness ${hardness} (${esc(MATERIALS[f.material].label)}${f.hardnessOverride !== null ? ", set by hand" : ""}).</p>
    <label>Attack this turn <select name="n"><option value="1">First</option><option value="2">Second (granted)</option><option value="3">Third (granted)</option></select></label>
    <label>Soldiers able to strike the structure <input type="number" name="frontage" value="${v.unit.frontage || v.active}"></label>
    <label>Circumstance to the DB (range, cover, weather) <input type="number" name="circ" value="0"></label>
    <label><input type="checkbox" name="canHarm" checked> Their weapons can harm ${esc(MATERIALS[f.material].label.toLowerCase())}</label>`;
  const pick = await dialog(`${actor.name}: attack ${fortActor.name}`, content, [{ action: "attack", label: "Attack", default: true, callback: (e, b) => { const x = b.form.elements; return { n: whole(x.n.value), frontage: whole(x.frontage.value), circ: whole(x.circ.value), canHarm: x.canHarm.checked }; } }, { action: "cancel", label: "Cancel" }]);
  if (!pick || pick === "cancel") return null;
  if (pick.n === 1 && v.unit.attacked) return warn(`${actor.name} has already made its attack this turn.`);
  const agile = /\bagile\b/i.test(String(v.weapon?.system?.traits ?? ""));
  const situational = attackRows({ order: v.unit.order, ranged: v.ranged, moved: v.unit.moved, adjacentHostile: adjacent, attackNumber: pick.n, agile, rangePenaltyValue: range.penalty });
  const dc = fortTargetDB(f, pick.circ);
  const rows = [{ label: `Member's attack${v.weapon ? ` with ${v.weapon.name}` : ""}`, value: v.memberAB, type: "untyped" }, ...v.bf.ab.map((r) => ({ ...r, type: "untyped" })), ...situational.map((r) => ({ ...r, type: "untyped" }))];
  const c = await check({ actor, label: `${actor.name} attacks ${fortActor.name}`, subtitle: `Against a fortification: DB 10 + ${f.dbBonus}${pick.circ ? ` ${sign(pick.circ)}` : ""}`, dc, modifiers: rows });
  const degree = degreeOf(c);
  if (!degree) return null;
  await writeUnit(actor, { attacked: true });
  if (!["heroic", "critical", "success"].includes(degree)) return card(actor, "Mass combat: attack", [`<strong>${esc(actor.name)}</strong> attacks ${esc(fortActor.name)}: <strong>${esc(degree)}</strong>. No damage.`]);
  // A structure takes no critical: objects are immune to critical hits. Champion's Strike's damage counts here too.
  const dmgBonus = damageMods({ mods: v.mods }).reduce((a, r) => a + r.value, 0);
  const formula = dmgBonus ? `${v.formula || "1d6"} + ${dmgBonus}` : (v.formula || "1d6");
  const roll = await new Roll(formula).evaluate();
  const dmg = unitVsFortDamage({ individual: roll.total, hardness, attackers: Math.min(v.active, pick.frontage || v.active), canHarm: pick.canHarm });
  try { await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `${actor.name}: one soldier's damage against ${fortActor.name}` }); } catch { /* the card carries it */ }
  await card(actor, "Mass combat: attack", [`<strong>${esc(actor.name)}</strong> hits ${esc(fortActor.name)}: <strong>${esc(degree)}</strong>.`,
    pick.canHarm ? `One soldier: ${esc(formula)} = ${roll.total}, less Hardness ${hardness} = ${dmg.each}; × ${dmg.attackers} soldiers = <strong>${dmg.total}</strong>.` : "Their weapons cannot harm the material: no damage."]);
  if (dmg.total > 0) await onUnit(fortActor, "fortDamage", { amount: dmg.total, source: actor.name });
  return { degree };
}
B12_EXT.attackTargets.push({ matches: isFort, attack: unitAttackFort });

/* ------------------------------------------------------------------ */
/* Siege engines                                                        */
/* ------------------------------------------------------------------ */

/** The crew leader: the commander, or (with none) the unit's own member. */
const crewLeaderOf = (actor) => commanderOf(actor) ?? actor;

/** The crew leader's bonus, picked on the roll (R11, R23): ranged attack, Warfare, Siegecraft Lore or Crafting. */
function leaderOptions(leader) {
  const ranged = whole(leader.system?.combat?.attack?.ranged ?? leader.system?.combat?.attack?.total);
  return [{ key: "r:ranged", label: "Ranged attack bonus", total: ranged, rows: [{ label: "Ranged attack bonus", value: ranged, type: "untyped" }] }];
}

/** Fire the unit's engine at the targeted unit or fortification. */
export async function fireSiege(actor) {
  const v = unitView(actor);
  const engine = engineOf(actor);
  if (!engine) return warn(`${actor.name} has no siege engine.`);
  const sd = siegeData(engine);
  const kind = siegeKind(engine.name);
  if (kind === "fist") return golemFist(actor);
  const targets = Array.from(globalThis.game?.user?.targets ?? []).filter((t) => t.actor && t.actor !== actor && (isUnit(t.actor) || isFort(t.actor)));
  if (targets.length !== 1) return warn("Target one unit or fortification first.");
  const tt = targets[0];
  const me = tokenOf(actor);
  const hexes = spacesBetween(me, tt);
  const adjacent = adjacentHostileUnit(me);
  const s = v.unit.siege;
  const extra = s.extraStamp && s.extraStamp === turnStamp();
  const refused = siegeRefusal({ kind, loaded: s.loaded, attacked: v.unit.attacked, extra, morale: v.unit.morale, order: v.unit.order, adjacentHostile: adjacent, hexes, rangeFeet: whole(sd.rangeFeet) });
  if (refused) return warn(`${engine.name}: ${refused}.`);
  const range = kind === "missile" ? rangePenalty(hexes, whole(sd.rangeFeet)) : { allowed: true, penalty: 0 };
  if (!range.allowed) return warn(`${tt.actor.name} is ${hexes} hexes away, beyond ${engine.name}'s battlefield range (${battlefieldRange(whole(sd.rangeFeet))?.max ?? 0} hexes).`);
  const isTargetUnit = isUnit(tt.actor);
  let devastating = false;
  if (isTargetUnit) {
    const pick = await dialog(`${actor.name}: fire ${engine.name}`, `<p class="hint">${esc(engine.name)} (${esc(sd.damage)}) at ${esc(tt.actor.name)}, ${hexes} hex${hexes === 1 ? "" : "es"} away.</p><label><input type="checkbox" name="dev"> A devastating siege strike: on a hit, ${esc(tt.actor.name)} tests its Morale</label>`,
      [{ action: "fire", label: "Fire", default: true, callback: (e, b) => ({ dev: b.form.elements.dev.checked }) }, { action: "cancel", label: "Cancel" }]);
    if (!pick || pick === "cancel") return null;
    devastating = pick.dev;
  }
  const short = underCrewed(v.active, sd.crew);
  const leader = crewLeaderOf(actor);
  const savant = featOf(leader, "Siege Savant") ? [{ label: "Siege Savant", value: 2, type: "circumstance" }] : [];
  const rows = [...v.bf.ab.map((r) => ({ ...r, type: "untyped" })), ...siegeAttackRows({ underCrewed: short, exotic: Boolean(sd.exotic), trained: s.trained, order: v.unit.order, moved: v.unit.moved, adjacentHostile: adjacent, rangePenaltyValue: range.penalty }).map((r) => ({ ...r, type: "untyped" })), ...savant];
  let dc, dbLine, f = null;
  if (isTargetUnit) { const tv = unitView(tt.actor); dc = tv.db; dbLine = `DB ${tv.db}`; }
  else { f = fortOf(tt.actor); dc = fortTargetDB(f); dbLine = `DB 10 + ${f.dbBonus}, Hardness ${fortHardness(f)}`; }
  const c = await commanderCheck(leader, { label: `${engine.name}: ${actor.name} fires at ${tt.actor.name}`, subtitle: `Siege attack against ${dbLine}`, dc, extra: rows, skills: ["crafting"], specialists: /warfare|siegecraft/i, extraOptions: leaderOptions(leader), prefer: /siegecraft|warfare|ranged/i });
  const degree = degreeOf(c);
  if (!degree) return null;
  const state = extra ? { ...s, extraStamp: 0 } : { ...s, ...afterFiring({ underCrewed: short }) };
  await writeUnit(actor, { attacked: true, siege: state });
  const lines = [];
  if (extra) lines.push("Siege Engineer's extra attack (a conviction point).");
  if (!["heroic", "critical", "success"].includes(degree)) {
    await card(actor, "Mass combat: siege", [`<strong>${esc(engine.name)}</strong> (${esc(actor.name)}) at ${esc(tt.actor.name)}: <strong>${esc(degree)}</strong>. No damage.`, ...lines, reloadLine(state)]);
    return { degree };
  }
  let formula = sd.damage || "0";
  let crit = null;
  if (isTargetUnit) {
    const { criticalSeverity } = await import(`/systems/${SYSTEM_ID}/module/combat/attack.mjs`);
    crit = criticalSeverity(whole(c.outcome?.margin), 0, 10);
    formula = withCriticalDice(formula, crit?.bonusDice ?? 0);
  }
  const roll = await new Roll(formula).evaluate();
  try { await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `${engine.name}: damage` }); } catch { /* the card carries it */ }
  if (isTargetUnit) {
    lines.unshift(`<strong>${esc(engine.name)}</strong> (${esc(actor.name)}) hits ${esc(tt.actor.name)}: <strong>${esc(degree)}</strong>${crit ? `, a ${crit.severity} critical (+${crit.bonusDice} ${crit.bonusDice === 1 ? "die" : "dice"})` : ""}.`,
      `${esc(formula)} = <strong>${roll.total}</strong> ${esc(sd.damageType)}, applied to the unit whole (siege damage is not multiplied, and the soldiers' DR does not apply).`);
    await card(actor, "Mass combat: siege", [...lines, reloadLine(state)]);
    await onUnit(tt.actor, "damage", { amount: roll.total, source: engine.name });
    if (devastating) await onUnit(tt.actor, "morale", { trigger: "devastation" });
  } else {
    const hardness = fortHardness(f);
    const total = siegeVsFortDamage(roll.total, hardness);
    lines.unshift(`<strong>${esc(engine.name)}</strong> (${esc(actor.name)}) hits ${esc(tt.actor.name)}: <strong>${esc(degree)}</strong>.`, `${esc(formula)} = ${roll.total}, less Hardness ${hardness} once = <strong>${total}</strong>.`);
    await card(actor, "Mass combat: siege", [...lines, reloadLine(state)]);
    if (total > 0) await onUnit(tt.actor, "fortDamage", { amount: total, source: engine.name });
  }
  return { degree };
}
const reloadLine = (s) => (s.loaded ? "The engine is loaded." : `Reloading: ready after ${s.reloadLeft} more Recovery Phase${s.reloadLeft === 1 ? "" : "s"}.`);

/** The Golem's Fist (Q4): d20 + Siegecraft Lore or Warfare against the fortification's Hardness; 30 PP from the crew. */
export async function golemFist(actor) {
  const v = unitView(actor);
  const engine = engineOf(actor);
  const targets = Array.from(globalThis.game?.user?.targets ?? []).filter((t) => isFort(t.actor));
  if (targets.length !== 1) return warn("Target the fortification first.");
  const tt = targets[0];
  const hexes = spacesBetween(tokenOf(actor), tt);
  if (hexes > 1) return warn("The Golem's Fist must reach the wall: the engine must be adjacent to it.");
  const s = v.unit.siege;
  const extra = s.extraStamp && s.extraStamp === turnStamp();
  if (v.unit.attacked && !extra) return warn(`${actor.name} has already made its attack this turn.`);
  if (v.unit.morale === "routing") return warn("A Routing unit cannot attack.");
  const f = fortOf(tt.actor);
  if (f.hp <= 0) return warn(`${tt.actor.name} is already destroyed.`);
  const hardness = fortHardness(f);
  const leader = crewLeaderOf(actor);
  const short = underCrewed(v.active, siegeData(engine).crew);
  const rows = [...(short ? [{ label: "Under-crewed", value: -2, type: "untyped" }] : []), ...(siegeData(engine).exotic && !s.trained ? [{ label: "Untrained Exotic crew", value: -4, type: "untyped" }] : []), ...(featOf(leader, "Siege Savant") ? [{ label: "Siege Savant", value: 2, type: "circumstance" }] : [])];
  // AN OPERATOR WITH NEITHER SKILL ROLLS THE d20 ALONE (Q4 is "d20 + the operator's skill"; found live: a commander with
  // neither could not grip at all).
  const skilled = Object.entries(leader.system?.specialistSkills ?? {}).some(([k, x]) => /warfare|siegecraft/i.test(String(x?.label ?? k)));
  const bare = skilled ? [] : [{ key: "u:none", label: "No Siegecraft Lore or Warfare: the d20 alone", total: 0, rows: [{ label: "No Siegecraft Lore or Warfare", value: 0, type: "untyped" }] }];
  const c = await commanderCheck(leader, { label: `Golem's Fist: ${actor.name} grips ${tt.actor.name}`, subtitle: `Against its Hardness, DC ${hardness}`, dc: hardness, extra: rows, skills: [], specialists: /warfare|siegecraft/i, extraOptions: bare, prefer: /siegecraft/i });
  const degree = degreeOf(c);
  if (!degree) return null;
  await writeUnit(actor, { attacked: true, siege: extra ? { ...s, extraStamp: 0 } : s });
  const pp = `${GOLEM_FIST_PP} PP, pooled from the crew's own (spend it on their sheets).`;
  if (!golemFistBreaches(degree)) return card(actor, "Mass combat: siege", [`<strong>Golem's Fist</strong> (${esc(actor.name)}) on ${esc(tt.actor.name)}: <strong>${esc(degree)}</strong>. The structure holds.`, pp]);
  await card(actor, "Mass combat: siege", [`<strong>Golem's Fist</strong> (${esc(actor.name)}) on ${esc(tt.actor.name)}: <strong>${esc(degree)}</strong>. A section is pulled away.`, pp]);
  await onUnit(tt.actor, "fortBreach", { source: `The Golem's Fist (${actor.name})` });
  return { degree };
}

/** Siege Engineer: "use a point of conviction during the attack phase … to allow an additional attack from any one siege engine". */
export async function siegeEngineerExtra(actor) {
  const commander = commanderOf(actor);
  if (!commander || !featOf(commander, "Siege Engineer")) return warn("Only a commander with Siege Engineer can give an engine an extra attack.");
  if (!enginesOf(actor).length) return warn(`${actor.name} has no siege engine.`);
  if (!commander.isOwner) return warn(`Siege Engineer: ${commander.name}'s player spends the conviction point.`);
  if (!await helpers().spendConviction(commander)) return warn(`Siege Engineer: ${commander.name} has no conviction to spend this round.`);
  const u = unitOf(actor);
  await writeUnit(actor, { siege: { ...u.siege, extraStamp: turnStamp() } });
  return card(actor, "Mass combat: Siege Engineer", [`<strong>${esc(commander.name)}</strong> spends a conviction point: ${esc(engineOf(actor)?.name ?? "the engine")} may make an additional attack this turn.`]);
}

/** The Recovery Phase: a reload goes on. */
B12_EXT.turnEnd.push(async (actor) => {
  if (!enginesOf(actor).length) return;
  const u = unitOf(actor);
  if (u.siege.loaded && !u.siege.extraStamp) return;
  const next = { ...reloadTick(u.siege), extraStamp: 0 };
  await writeUnit(actor, { siege: next });
});

/* ------------------------------------------------------------------ */
/* Magic units                                                          */
/* ------------------------------------------------------------------ */

const spellsOf = (actor) => Array.from(actor?.items ?? []).filter((i) => i.type === "spell");

/** R28: the defaults: the Cast a Spell (Spellcraft) total, and the core's DC (10 + PP + casting ability). */
function spellDefaults(actor, spell) {
  const sys = actor.system ?? {};
  const attack = whole(sys.magic?.spellcraft?.total);
  const ability = whole(sys.attributes?.[sys.magic?.castingAbility ?? "intelligence"]?.total);
  const pp = whole(spell?.system?.ppCost);
  const dc = 10 + pp + ability;
  const heal = (spell?.system?.effects ?? []).find((e) => e?.kind === "heal");
  const bonus = (spell?.system?.effects ?? []).find((e) => e?.kind === "bonus");
  return {
    attack, dc, pp, formula: String(spell?.system?.damage?.formula || heal?.formula || ""), type: String(spell?.system?.damage?.type || "force"),
    defence: String(spell?.system?.defence ?? ""), category: spellCategoryOf(spell?.system ?? {}), area: areaFromSpell(spell?.system?.area),
    bonusValue: whole(bonus?.value), bonusSlot: String(bonus?.slot ?? "")
  };
}
const saveOf = (defence) => (/fort/i.test(defence) ? "fortitude" : /ref/i.test(defence) ? "reflex" : "will");

/** A spell's save against a unit, at its owner: one save, the basic save's share, the soldiers' defences, the multiplier. */
registerUnitOp("spellSave", async (actor, { save = "will", dc = 15, amount = 0, type = "force", basic = true, affected = 0, label = "", fear = false, baseDie = "", source = "" } = {}) => {
  const v = unitView(actor);
  const rows = [{ label: `Average member's ${save}`, value: v.saves[save], type: "untyped" }, ...v.mods.filter((m) => m.saves).map((m) => ({ label: m.label, value: m.saves, type: "untyped" }))];
  const c = await check({ actor, label: `${actor.name}: ${save} save`, subtitle: `${label} (one save for the unit)`, dc, modifiers: rows });
  const degree = degreeOf(c);
  if (!degree) return null;
  if (fear) {
    const failed = ["failure", "fumble", "blunder"].includes(degree);
    await card(actor, "Mass combat: spell", [`<strong>${esc(actor.name)}</strong> against ${esc(label)}: <strong>${esc(degree)}</strong>.${failed ? " The unit tests its Morale." : " It holds its nerve."}`]);
    if (failed) await rollMorale(actor, { trigger: "devastation" });
    return { degree };
  }
  let mult = 1, extraDice = 0;
  if (basic) {
    const { basicSavingThrow } = await import(`/systems/${SYSTEM_ID}/module/dice/resolution.mjs`);
    const b = basicSavingThrow(degree, whole(c.outcome?.margin));
    mult = b.damageMultiplier; extraDice = b.bonusBaseDamage;
  } else if (["heroic", "critical", "success"].includes(degree)) mult = 0;
  let each = Math.floor(whole(amount) * mult);
  let extraLine = "";
  if (each > 0 && extraDice > 0 && baseDie) {
    const r = await new Roll(`${extraDice}${String(baseDie).replace(/^\d*/, "")}`).evaluate();
    each += r.total; extraLine = ` + ${r.total} (${extraDice} more base ${extraDice === 1 ? "die" : "dice"} for the failure)`;
  }
  const t = each > 0 ? await soldierTakes(actor, each, type, { magical: true }) : { taken: 0, line: "" };
  const n = Math.min(v.active, Math.max(0, whole(affected)));
  const total = t.taken * n;
  await card(actor, "Mass combat: spell", [`<strong>${esc(actor.name)}</strong> against ${esc(label)}: <strong>${esc(degree)}</strong>. One soldier: ${whole(amount)} × ${mult}${extraLine} = ${each}; after its defences ${t.taken}${t.line ? ` (${esc(t.line)})` : ""}; × ${n} soldiers = <strong>${total}</strong>.`]);
  if (total > 0) await unitOps().damage(actor, { amount: total, source });
  return { degree, total };
});

/** Cast a spell as the unit (the chapter's Magic Units). */
export async function castAsUnit(actor) {
  const v = unitView(actor);
  const spells = spellsOf(actor);
  if (!spells.length) return warn(`${actor.name}'s stat block knows no spells.`);
  const adjacent = adjacentHostileUnit(tokenOf(actor));
  if (v.unit.morale === "routing") return warn("A Routing unit cannot cast.");
  if (adjacent) return warn(`${actor.name} is adjacent to a hostile unit: a magic unit cannot cast until it Disengages or is protected.`);
  if (v.unit.attacked) return warn(`${actor.name} has already made its attack this turn.`);
  const tokens = Array.from(globalThis.game?.user?.targets ?? []).filter((t) => isUnit(t.actor));
  if (tokens.length > 1) return warn("Target one unit (or none, for the unit itself).");
  const target = tokens[0]?.actor ?? actor;
  const tv = unitView(target);
  const first = spellDefaults(actor, spells[0]);
  const opt = (obj, sel) => Object.entries(obj).map(([k, x]) => `<option value="${k}"${k === sel ? " selected" : ""}>${esc(x.label)}</option>`).join("");
  const conc = concentrationCalledFor({ morale: v.unit.morale, adjacentHostile: adjacent });
  const content = `<p class="hint">${esc(actor.name)} casts as a unit at ${esc(target.name)}${target === actor ? " (itself)" : ""}.${conc ? " <b>The GM should call for a Concentration check first.</b>" : ""}</p>
    <label>Spell <select name="spell">${spells.map((s) => `<option value="${s.id}">${esc(s.name)} (PP ${whole(s.system?.ppCost)})</option>`).join("")}</select></label>
    <label>Casting soldiers <input type="number" name="casters" value="${v.active}"></label>
    <label>Category <select name="category">${opt(SPELL_CATEGORIES, first.category)}</select></label>
    <label>Area <select name="area">${opt(AREA_LIMITS, first.area)}</select></label>
    <label>Spell attack (Cast a Spell total) <input type="number" name="attack" value="${first.attack}"></label>
    <label><input type="checkbox" name="isAttack"${spells[0].system?.category === "attack" ? " checked" : ""}> An attack spell (rolled against the target's DB; otherwise the target saves)</label>
    <label>Save <select name="save"><option value="fortitude">Fortitude</option><option value="reflex"${saveOf(first.defence) === "reflex" ? " selected" : ""}>Reflex</option><option value="will"${saveOf(first.defence) === "will" ? " selected" : ""}>Will</option></select></label>
    <label><input type="checkbox" name="basic"${/basic/i.test(first.defence) || !first.defence ? " checked" : ""}> A basic save</label>
    <label>Save DC <input type="number" name="dc" value="${first.dc}"></label>
    <label>Damage or healing <input type="text" name="formula" value="${esc(first.formula)}"></label>
    <label>Damage type <input type="text" name="type" value="${esc(first.type)}"></label>
    <label>Protection: bonus <input type="number" name="bonus" value="${first.bonusValue || 1}"> to <select name="stat"><option value="ab"${first.bonusSlot === "attack" ? " selected" : ""}>AB</option><option value="db"${first.bonusSlot === "defence" ? " selected" : ""}>DB</option><option value="saves"${first.bonusSlot === "save" ? " selected" : ""}>Saves</option><option value="morale">Morale</option></select>
      until <select name="until"><option value="nextCommand">its next Command Phase</option><option value="endOfNextTurn">the end of its next turn</option><option value="endOfTurn">the end of this turn</option></select></label>
    <p class="hint">Choosing a spell fills these from it; change any before casting. PP: the spell's cost × the casting soldiers, paid by the casters (R13).</p>`;
  // A SPELL CHOSEN FILLS THE FORM FROM ITS OWN DATA (found live: the form kept the first spell's).
  const refill = (event, app) => {
    const form = (app?.element ?? event?.target)?.querySelector?.("form");
    const x = form?.elements;
    if (!x?.spell) return;
    x.spell.addEventListener("change", () => {
      const sp = spells.find((s) => s.id === x.spell.value);
      if (!sp) return;
      const dd = spellDefaults(actor, sp);
      x.category.value = dd.category; x.area.value = dd.area; x.attack.value = dd.attack; x.isAttack.checked = sp.system?.category === "attack";
      x.save.value = saveOf(dd.defence); x.basic.checked = /basic/i.test(dd.defence) || !dd.defence; x.dc.value = dd.dc; x.formula.value = dd.formula; x.type.value = dd.type;
      x.bonus.value = dd.bonusValue || 1; if (dd.bonusSlot) x.stat.value = { attack: "ab", defence: "db", save: "saves" }[dd.bonusSlot] ?? x.stat.value;
    });
  };
  const pick = await dialog(`${actor.name}: cast as a unit`, content, [{ action: "cast", label: "Cast", default: true, callback: (e, b) => { const x = b.form.elements; return { spell: x.spell.value, casters: whole(x.casters.value), category: x.category.value, area: x.area.value, attack: whole(x.attack.value), isAttack: x.isAttack.checked, save: x.save.value, basic: x.basic.checked, dc: whole(x.dc.value), formula: x.formula.value.trim(), type: x.type.value.trim() || "force", bonus: whole(x.bonus.value), stat: x.stat.value, until: x.until.value }; } }, { action: "cancel", label: "Cancel" }], refill);
  if (!pick || pick === "cancel") return null;
  const spell = spells.find((s) => s.id === pick.spell) ?? spells[0];
  const casters = Math.max(1, Math.min(v.active, pick.casters));
  const pp = magicPP(spell.system?.ppCost, casters);
  const cat = SPELL_CATEGORIES[pick.category] ?? SPELL_CATEGORIES.control;
  await writeUnit(actor, { attacked: true });
  const head = `<strong>${esc(actor.name)}</strong> casts <strong>${esc(spell.name)}</strong> as a unit (${casters} casters; ${esc(cat.label)}). PP: ${whole(spell.system?.ppCost)} × ${casters} = ${pp}, paid by the casters.`;
  if (pick.category === "damage") {
    const affected = soldiersAffected({ area: pick.area, casters, targetActive: tv.active });
    if (pick.isAttack) {
      const rows = [{ label: "Spell attack (Cast a Spell)", value: pick.attack, type: "untyped" }, ...v.bf.ab.map((r) => ({ ...r, type: "untyped" }))];
      const c = await check({ actor, label: `${actor.name}: ${spell.name} at ${target.name}`, subtitle: `Spell attack against DB ${tv.db}`, dc: tv.db, modifiers: rows });
      const degree = degreeOf(c);
      if (!degree) return null;
      if (!["heroic", "critical", "success"].includes(degree)) return card(actor, "Mass combat: spell", [head, `<strong>${esc(degree)}</strong>: no damage.`]);
      const { criticalSeverity } = await import(`/systems/${SYSTEM_ID}/module/combat/attack.mjs`);
      const crit = criticalSeverity(whole(c.outcome?.margin), whole(target.system?.combat?.criticalResistance?.total ?? target.system?.combat?.criticalResistance), 10);
      const formula = withCriticalDice(pick.formula || "0", crit?.bonusDice ?? 0);
      const roll = await new Roll(formula).evaluate();
      const each = await soldierTakes(target, roll.total, pick.type, { magical: true });
      const total = each.taken * affected;
      await card(actor, "Mass combat: spell", [head, `<strong>${esc(degree)}</strong>${crit ? `, a ${crit.severity} critical` : ""}. ${esc(formula)} = ${roll.total} ${esc(pick.type)}; after ${esc(target.name)}'s defences ${each.taken}; × ${affected} soldiers (${esc(AREA_LIMITS[pick.area].label)}) = <strong>${total}</strong>.`]);
      if (total > 0) await onUnit(target, "damage", { amount: total, source: `${actor.name}'s ${spell.name}` });
      return { degree };
    }
    const roll = await new Roll(pick.formula || "0").evaluate();
    await card(actor, "Mass combat: spell", [head, `${esc(pick.formula || "0")} = ${roll.total} ${esc(pick.type)}, rolled once; ${esc(target.name)} makes a ${pick.basic ? "basic " : ""}${esc(pick.save)} save (DC ${pick.dc}), ${affected} soldiers reached.`]);
    return onUnit(target, "spellSave", { save: pick.save, dc: pick.dc, amount: roll.total, type: pick.type, basic: pick.basic, affected, label: `${actor.name}'s ${spell.name}`, baseDie: String(spell.system?.baseDamage ?? ""), source: `${actor.name}'s ${spell.name}` });
  }
  if (pick.category === "healing") {
    const roll = await new Roll(pick.formula || "0").evaluate();
    const amount = roll.total * casters;
    await card(actor, "Mass combat: spell", [head, `${esc(pick.formula || "0")} = ${roll.total}, rolled once, × ${casters} casters = <strong>${amount}</strong> Unit HP to ${esc(target.name)}.`, cat.text]);
    return onUnit(target, "heal", { amount });
  }
  if (pick.category === "protection") {
    const mod = { key: `spell:${spell.name}`, label: spell.name, [pick.stat]: pick.bonus, until: pick.until };
    await card(actor, "Mass combat: spell", [head, `${esc(target.name)}: ${sign(pick.bonus)} ${esc(pick.stat === "ab" ? "AB" : pick.stat === "db" ? "DB" : pick.stat === "saves" ? "saves" : "Morale")}.`, cat.text]);
    return onUnit(target, "addMod", { mod });
  }
  if (pick.category === "fear") {
    await card(actor, "Mass combat: spell", [head, `${esc(target.name)} makes a Will save (DC ${pick.dc}); on a Failure or worse it tests its Morale.`]);
    return onUnit(target, "spellSave", { save: "will", dc: pick.dc, fear: true, label: `${actor.name}'s ${spell.name}` });
  }
  return card(actor, "Mass combat: spell", [head, cat.text, "Resolved by the GM: movement costs, lines of attack, DB modifiers, saves, a temporary unit."]);
}

/* ------------------------------------------------------------------ */
/* Attached heroes                                                      */
/* ------------------------------------------------------------------ */

export function heroOf(actor) { return fromUuid(unitOf(actor).heroUuid); }

/** Champion's Strike (R27): +1 to +3 to AB or to the one soldier's damage, for this turn. */
export async function championsStrike(actor) {
  const hero = heroOf(actor);
  if (!hero) return warn(`${actor.name} has no attached hero.`);
  const pick = await dialog(`${hero.name}: Champion's Strike`, `<p class="hint">${esc(HERO_ACTIONS.champion.text)}</p><label>Bonus <select name="v"><option value="1">+1</option><option value="2">+2</option><option value="3">+3</option></select></label><label>To <select name="to"><option value="ab">AB</option><option value="dmg">each soldier's damage</option></select></label>`,
    [{ action: "ok", label: "Apply", default: true, callback: (e, b) => ({ v: whole(b.form.elements.v.value), dmg: b.form.elements.to.value === "dmg" }) }, { action: "cancel", label: "Cancel" }]);
  if (!pick || pick === "cancel") return null;
  const m = championMod(pick.v, pick.dmg);
  const u = unitOf(actor);
  await writeUnit(actor, { mods: [...u.mods.filter((x) => x.key !== m.key), ...stampMods([m], ownTurn(actor))] });
  return card(actor, "Mass combat: attached hero", [`<strong>${esc(hero.name)}</strong>, Champion's Strike with ${esc(actor.name)}: ${sign(pick.v)} ${pick.dmg ? "to each soldier's damage" : "AB"} this turn.`]);
}

/** Inspire (R26): DC 15; the Aid table's Morale bonus, or Shaken removed. */
export async function inspire(actor) {
  const hero = heroOf(actor);
  if (!hero) return warn(`${actor.name} has no attached hero.`);
  const u = unitOf(actor);
  const aim = await dialog(`${hero.name}: Inspire`, `<p class="hint">${esc(HERO_ACTIONS.inspire.text)} DC ${INSPIRE_DC}.</p><label>Aim <select name="aim"><option value="morale">A Morale bonus</option><option value="shaken"${u.morale === "shaken" ? " selected" : ""}>Remove Shaken</option></select></label>`,
    [{ action: "ok", label: "Choose the skill", default: true, callback: (e, b) => b.form.elements.aim.value }, { action: "cancel", label: "Cancel" }]);
  if (!aim || aim === "cancel") return null;
  const c = await commanderCheck(hero, { label: `Inspire: ${actor.name}`, subtitle: `Inspire (${aim === "shaken" ? "remove Shaken" : "a Morale bonus"})`, dc: INSPIRE_DC, skills: ["diplomacy", "perform", "religion", "intimidate", "survival"], prefer: /diplomacy|perform/i });
  const degree = degreeOf(c);
  if (!degree) return null;
  const r = inspireResult(aim, degree, unitOf(actor).morale);
  const now = unitOf(actor);
  await writeUnit(actor, { morale: r.state, mods: [...now.mods.filter((x) => !r.mods.some((y) => y.key === x.key)), ...stampMods(r.mods, ownTurn(actor))] });
  return card(actor, "Mass combat: attached hero", [`<strong>${esc(hero.name)}</strong> inspires ${esc(actor.name)}: <strong>${esc(degree)}</strong>. ${esc(r.line)}`]);
}

/* ------------------------------------------------------------------ */
/* The unit sheet's 12b sections                                        */
/* ------------------------------------------------------------------ */

B12_EXT.sections.push((actor, v, editable) => {
  const dis = editable ? "" : " disabled";
  const fort = fortificationOf(actor);
  const f = fort ? fortOf(fort) : null;
  const gm = globalThis.game?.user?.isGM;
  const out = [`<h3>Fortification</h3><div class="row">${fort
    ? `<b>${esc(fort.name)}</b> (${esc(FORTIFICATIONS[f.type].label)}, ${f.hp > 0 ? `${sign(f.dbBonus)} DB` : "destroyed"}; ${sectionsStanding(f)} of ${f.sections} sections) <button type="button" data-action="eosOpenFort">Open</button> <button type="button" data-action="eosLeaveFort"${dis}>Leave</button>`
    : "<i>In the open.</i>"}
    <button type="button" data-action="eosSetFort"${dis} title="The fortification you have targeted or selected">Defend the targeted fortification</button>${gm ? ` <button type="button" data-action="eosNewFort">Create a fortification…</button>` : ""}</div>
    <p class="hint">"The DB bonus applies to units defending behind or within the fortification. A unit outside the fortification does not gain the bonus merely by standing near it." To attack one, target its token and use "Attack the targeted unit".</p>`];

  const engines = enginesOf(actor);
  if (engines.length) {
    const e = engineOf(actor);
    const sd = siegeData(e);
    const kind = siegeKind(e.name);
    const commander = commanderOf(actor);
    const engineer = Boolean(commander && featOf(commander, "Siege Engineer"));
    const s = v.unit.siege;
    const short = underCrewed(v.active, sd.crew);
    const range = kind === "missile" ? battlefieldRange(whole(sd.rangeFeet)) : null;
    out.push(`<h3>Siege engine</h3>
      <div class="row"><label>Engine <select name="${UF("siege.engineId")}"${dis}>${engines.map((i) => `<option value="${i.id}"${i.id === e.id ? " selected" : ""}>${esc(i.name)}</option>`).join("")}</select></label>
        <span>${sd.damage ? `Damage <b>${esc(sd.damage)}</b> ${esc(sd.damageType)}` : "No damage"}; ${kind === "missile" ? `range ${whole(sd.rangeFeet)} ft (${range?.increment ?? 0} hex increment, ${range?.max ?? 0} at most)` : kind === "ram" ? "strikes what it is adjacent to" : kind === "fist" ? "grips an adjacent fortification" : "no attack"}${sd.traits ? `; ${esc(sd.traits)}` : ""}</span></div>
      <div class="row"><span>Crew ${whole(sd.crew)}: ${v.active} active${short ? " — <b>under-crewed: −2 AB, and two Recovery Phases to reload</b>" : ""}.</span>
        <span>Setup ${esc(sd.setup)}${engineer ? ` → <b>${esc(minutesLabel(setupTime(sd.setupMinutes, true)))}</b> (Siege Engineer)` : ""}.</span>
        ${sd.exotic ? `<label><input type="checkbox" name="${UF("siege.trained")}"${s.trained ? " checked" : ""}${dis}> Crew trained (or supervised by a trained siege engineer); untrained −4 and no Volley</label>` : ""}</div>
      ${kind === "tower" ? `<p class="hint">The Siege Tower is a mobile Strong field fortification (+${SIEGE_TOWER_DB} DB) for this unit, and lets it step onto an adjacent wall without the 3 MP a fortification costs (Graham, Q5).</p>` : `
      <div class="row"><span>${s.loaded ? "<b>Loaded.</b>" : `Reloading: ${s.reloadLeft} more Recovery Phase${s.reloadLeft === 1 ? "" : "s"}.`}${s.extraStamp && s.extraStamp === turnStamp() ? " <b>An extra attack this turn (Siege Engineer).</b>" : ""}</span>
        <button type="button" data-action="eosFire">${kind === "fist" ? "Grip the targeted fortification" : "Fire at the target"}</button>
        ${engineer ? `<button type="button" data-action="eosSiegeEngineer" title="A conviction point: an additional attack from this engine">Extra attack (Siege Engineer)</button>` : ""}</div>
      ${kind === "fist" ? `<p class="hint">d20 + the operator's Siegecraft Lore or Warfare against the fortification's Hardness (Graham, Q4); ${GOLEM_FIST_PP} PP pooled from the crew each use.</p>` : ""}`}`);
  }

  if (spellsOf(actor).length) {
    out.push(`<h3>Magic unit</h3><div class="row"><button type="button" data-action="eosCast">Cast as a unit…</button>
      <span class="hint">Target the unit it is cast at (none: itself). A magic unit cannot cast while adjacent to a hostile unit.</span></div>`);
  }

  const hero = heroOf(actor);
  out.push(`<h3>Attached hero</h3><div class="row">${hero ? `<b>${esc(hero.name)}</b> <button type="button" data-action="eosOpenHero">Open</button> <button type="button" data-action="eosClearHero"${dis}>Remove</button>
      <button type="button" data-action="eosChampion">Champion's Strike</button> <button type="button" data-action="eosInspire">Inspire</button>` : "<i>None.</i>"}
    <button type="button" data-action="eosSetHero"${dis} title="The actor of your selected token, or your own character">Attach the selected hero</button></div>
    <p class="hint">Command: set the hero as commander above. ${esc(HERO_ACTIONS.sabotage.label)} and ${esc(HERO_ACTIONS.spell.label)} are resolved in play: "${esc(HERO_ACTIONS.sabotage.text)}"</p>`);
  return out.join("");
});

Object.assign(B12_EXT.actions, {
  eosOpenFort: async function () { fortificationOf(this.document)?.sheet?.render(true); },
  eosLeaveFort: async function () { await writeUnit(this.document, { fortUuid: "" }); },
  eosSetFort: async function () {
    const fromTarget = Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).find(isFort);
    const fromControl = Array.from(globalThis.canvas?.tokens?.controlled ?? []).map((t) => t.actor).find(isFort);
    const fort = fromTarget ?? fromControl;
    if (!fort) return warn("Target (or select) the fortification's token first.");
    await writeUnit(this.document, { fortUuid: fort.uuid });
  },
  eosNewFort: async function () { await createFortification(); },
  eosFire: async function () { await fireSiege(this.document); },
  eosSiegeEngineer: async function () { await siegeEngineerExtra(this.document); },
  eosCast: async function () { await castAsUnit(this.document); },
  eosOpenHero: async function () { heroOf(this.document)?.sheet?.render(true); },
  eosClearHero: async function () { await writeUnit(this.document, { heroUuid: "" }); },
  eosSetHero: async function () {
    const picked = Array.from(globalThis.canvas?.tokens?.controlled ?? []).map((t) => t.actor).find((a) => a && a !== this.document && !isUnit(a) && !isFort(a)) ?? globalThis.game?.user?.character ?? null;
    if (!picked) return warn("Select the hero's token first (or assign yourself a character).");
    await writeUnit(this.document, { heroUuid: picked.uuid });
  },
  eosChampion: async function () { await championsStrike(this.document); },
  eosInspire: async function () { await inspire(this.document); }
});

/* ------------------------------------------------------------------ */
/* The fortification sheet                                              */
/* ------------------------------------------------------------------ */

const FORT_STYLE = `<style>.eos-fort{padding:6px 10px;font-size:13px}.eos-fort h2{margin:4px 0;border-bottom:1px solid #9a8a6a}.eos-fort h3{margin:10px 0 4px;font-size:14px;border-bottom:1px solid #c9bb9b;color:#3b2a1a}
.eos-fort .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:3px 0}.eos-fort .row label{display:flex;gap:4px;align-items:center}.eos-fort input[type=number]{width:70px}
.eos-fort .bar{height:10px;background:#ddd;border-radius:5px;overflow:hidden}.eos-fort .bar>div{height:100%;background:#5a5a5a}.eos-fort .hint{color:#555;font-size:12px}</style>`;

export function fortSheetHTML(actor, editable = true) {
  const f = fortOf(actor);
  const t = FORTIFICATIONS[f.type];
  const dis = editable ? "" : " disabled";
  const max = fortMaxHP(f);
  const sheltering = Array.from(globalThis.game?.actors ?? []).filter((a) => isUnit(a) && unitOf(a).fortUuid === actor.uuid);
  return `${FORT_STYLE}<section class="eos-fort">
  <h2>${esc(actor.name)} <span class="hint">— fortification</span></h2>
  <div class="row"><label>Type <select name="${FF("type")}"${dis}>${Object.entries(FORTIFICATIONS).map(([k, x]) => `<option value="${k}"${k === f.type ? " selected" : ""}>${esc(x.label)} (+${x.db}${x.dbMax > x.db ? ` to +${x.dbMax}` : ""} DB)</option>`).join("")}</select></label></div>
  <p class="hint">${esc(t.notes)}</p>
  <div class="row"><label>DB bonus <input type="number" name="${FF("dbBonus")}" value="${f.dbBonus}" min="${t.db}" max="${t.dbMax}"${t.dbMax > t.db ? "" : " readonly"}${dis}></label>
    <label>HP per 10-foot section <input type="number" name="${FF("perSection")}" value="${f.perSection}" min="${t.perSection}" max="${t.perSectionMax}"${t.perSectionMax > t.perSection ? "" : " readonly"}${dis}></label>
    <label>Sections <input type="number" name="${FF("sections")}" value="${f.sections}" min="1"${dis}></label></div>
  <div class="row"><label>Material <select name="${FF("material")}"${dis}>${Object.entries(MATERIALS).map(([k, m]) => `<option value="${k}"${k === f.material ? " selected" : ""}>${esc(m.label)} (Hardness ${m.hardness})</option>`).join("")}</select></label>
    <label>Hardness by hand <input type="number" name="${FF("hardnessOverride")}" value="${f.hardnessOverride ?? ""}" placeholder="${MATERIALS[f.material].hardness}"${dis}></label>
    <span>Hardness <b>${fortHardness(f)}</b></span></div>
  <div class="row"><label>HP <input type="number" name="${FF("hp")}" value="${f.hp}"${dis}></label><span>of ${max}; <b>${sectionsStanding(f)}</b> of ${f.sections} sections standing${f.hp <= 0 ? " — <b>destroyed</b>" : ""}</span></div>
  <div class="bar"><div style="width:${max ? Math.round((f.hp / max) * 100) : 0}%"></div></div>
  <h3>Against it</h3>
  <p class="hint">Struck: DB 10 + ${f.dbBonus} = ${fortTargetDB(f)} (R11). A unit: Hardness off one soldier's damage, then × the soldiers striking (R12). A siege engine: Hardness off its damage once. The core's Materials table gives the Hardness (Core Rulebook, Item Damage).</p>
  <h3>Sheltering</h3>
  <div class="row">${sheltering.length ? sheltering.map((a) => esc(a.name)).join(", ") : "<i>No unit names it.</i>"}</div>
  <div class="row"><label>Notes <input type="text" name="${FF("note")}" value="${esc(f.note)}" style="width:420px"${dis}></label></div>
</section>`;
}

let EoSFortSheet = null;
export function fortSheetClass() {
  if (EoSFortSheet) return EoSFortSheet;
  const { ActorSheetV2 } = foundry.applications.sheets;
  EoSFortSheet = class EoSFortSheet extends ActorSheetV2 {
    static DEFAULT_OPTIONS = { classes: ["trg-prime", "eos-fort-sheet"], position: { width: 620, height: 560 }, window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false } };
    get title() { return `${this.document.name} — fortification`; }
    async _renderHTML() { return fortSheetHTML(this.document, this.isEditable); }
    _replaceHTML(result, content) { content.innerHTML = result; }
  };
  return EoSFortSheet;
}

/** updateActor: a fortification's sheet, and the units sheltering in it, show its new state. */
export function onUpdateActorB12b(actor) {
  if (!isFort(actor)) return;
  for (const app of Object.values(actor.apps ?? {})) if (app?.rendered && EoSFortSheet && app instanceof EoSFortSheet) app.render();
  rerenderUnitSheets();
}

/**
 * A FORTIFICATION RE-SIZED STAYS AS WHOLE AS IT WAS. Changing its type,
 * sections or section HP keeps a fortification at full HP if it was full
 * (found live: a full Strong palisade made a three-section wall stood at
 * 100 of 600, one section). Its material follows the new type's first
 * material while it is still the old type's first material (not one chosen).
 */
export function fortResize(before, after) {
  const was = normaliseFort(before);
  const now = normaliseFort({ ...before, ...after });
  const patch = {};
  if ((now.type !== was.type || now.sections !== was.sections || now.perSection !== was.perSection) && was.hp >= fortMaxHP(was)) patch.hp = fortMaxHP(now);
  if (now.type !== was.type && was.material === DEFAULT_MATERIAL[was.type] && (after.material === undefined || after.material === was.material)) patch.material = DEFAULT_MATERIAL[now.type];
  return patch;
}
export function onPreUpdateActorB12b(actor, changes) {
  if (!isFort(actor)) return;
  const raw = foundry.utils.getProperty(changes, `flags.${MODULE_ID}.${FORT_FLAG}`);
  if (!raw || typeof raw !== "object") return;
  const patch = fortResize(actor.flags[MODULE_ID][FORT_FLAG], raw);
  for (const [k, v] of Object.entries(patch)) foundry.utils.setProperty(changes, `flags.${MODULE_ID}.${FORT_FLAG}.${k}`, v);
}

/**
 * AN ENGINE IS CREWED, NOT CARRIED. The core counts every item's weight as
 * the actor's load; a unit's actor is its average member, so a 2,000 lb
 * catapult would crush that member's Dexterity and Defence (found live: DB
 * −1,233). When an engine joins a unit, its copy there weighs nothing; the
 * printed weight stays in the pack and in the item's own text.
 */
export function onPreCreateItemB12b(item) {
  if (!isUnit(item?.parent) || !item?.flags?.[MODULE_ID]?.[SIEGE_FLAG]) return;
  if (Number(item.system?.weight ?? 0) !== 0) item.updateSource({ "system.weight": 0 });
}

/** The material a fortification starts as, for its type (shown by createFortification's sheet). */
export { DEFAULT_MATERIAL };
