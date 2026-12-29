/**
 * Echoes of Steel — Block 6: the racial feats (Chapter 5).
 *
 * AS RULED BY GRAHAM, 4 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK6.md):
 *   - "X and Y heritage" is either one; the printed line stays and the module
 *     gates it, as it gates "Str 2+", "Lightwoven or Seraphel" and "proficiency
 *     with shields/bows" (none of which the core's parser reads);
 *   - Lightwoven and Seraphel: one or the other, 1st level only, the Good
 *     aligned trait on the character;
 *   - the Scholar feats add to every racial specialist skill;
 *   - Godly Bloodline's advantage is on a critical you score (core D39);
 *   - Drill Sergeant's Roar: a Critical reads as Success and a Partial as
 *     Failure where no entry is printed (the standing rule);
 *   - Formation Fighter: "When adjacent to an ally, you gain a +1-circumstance
 *     bonus to your AB & DB. This bonus does not stack …";
 *   - Armoured Grace once (core D32); Overcrank not again during its
 *     recharge; Honourable Legacy until the start of your next turn.
 *
 * Through TRG Prime 3.721.12: Armoured Grace's ACP (D32), Beacon of Hope's and
 * Harmonious Aura's auras (D33), Minoth Horns and Minoth Charge (D34), Giant's
 * Reach and Mighty Throw (D35), Imperial Grace and Noble Grace (D37), Godly
 * Bloodline (D39).
 *
 * The decisions are pure functions at the top, run by tools/verify-block6.mjs.
 * The Foundry glue below them calls the system's own engines and nothing else.
 */
import { SOCKET, UNTIL_TURN_END_OF_FLAG, UNTIL_TURN_OF_FLAG } from "./block2-automations.mjs";
import { offerUserId } from "./block3-automations.mjs";

const MODULE_ID = "trg-echoes-of-steel";
const SYSTEM_ID = "trg-prime";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);
const names = (items, type = null) => Array.from(items ?? []).filter((i) => !type || i?.type === type).map((i) => lower(i?.name));
const owns = (items, name, type = "feat") => names(items, type).includes(lower(name));

/* ------------------------------------------------------------------ */
/* Eligibility (the prerequisite lines the core cannot read)            */
/* ------------------------------------------------------------------ */

/** Ability minimums printed "Str 2+": the score's total, as the core reads "Str +2". */
export const ABILITY_MINIMUMS = Object.freeze({ "Minoth Charge": ["strength", 2], "Overcrank": ["constitution", 2], "Resolute Mind": ["wisdom", 2] });

/** "X and Y heritage" — Graham, 4 December 2026: "Should be either or". */
export const EITHER_HERITAGE = Object.freeze({
  "Celestial Navigator": ["Akindri", "Bodachi"],
  "Wisdom of the Ancients": ["Akindri", "Bodachi"],
  "Dune Strider": ["Bodachi", "Sundrathar"],
  "Sand Veil": ["Bodachi", "Sundrathar"],
  "Frost Walker": ["Akindri", "Tundaroth"]
});

/** "Lightwoven or Seraphel": owning either Heritage feat. */
export const LIGHT_OR_SERAPHEL = Object.freeze(["Ancient Bloodline", "Celestial Bloodline", "Godly Bloodline", "Celestial Fortitude", "Divine Spark", "Radiant Aegis"]);
export const HERITAGE_FEATS = Object.freeze(["Lightwoven", "Seraphel"]);

/**
 * PURE: why this character may not take the feat, or null. `facts`:
 * { items: [{type, name}], attributes: {strength: {total}}, level, proficientShields, proficientBows }.
 */
export function eligibilityReason(featName, facts = {}) {
  const items = facts.items ?? [];
  const heritage = Array.from(items).find((i) => i?.type === "heritage")?.name ?? "";
  const min = ABILITY_MINIMUMS[featName];
  if (min) {
    const [key, n] = min;
    const total = whole(facts.attributes?.[key]?.total);
    if (total < n) return `it needs ${key.charAt(0).toUpperCase()}${key.slice(1, 3)} ${n}+ (yours is ${total})`;
  }
  const either = EITHER_HERITAGE[featName];
  if (either && !either.some((h) => lower(h) === lower(heritage))) return `it needs the ${either.join(" or ")} heritage`;
  if (LIGHT_OR_SERAPHEL.includes(featName) && !HERITAGE_FEATS.some((h) => owns(items, h))) return "it needs Lightwoven or Seraphel";
  if (HERITAGE_FEATS.includes(featName)) {
    if (whole(facts.level) > 1) return "a Heritage feat is taken at 1st level only";
    const other = HERITAGE_FEATS.find((h) => h !== featName);
    if (owns(items, other)) return `you have ${other} already (one or the other)`;
  }
  if (featName === "Clan Shield Discipline" && facts.proficientShields === false) return "it needs proficiency with shields";
  if (featName === "Guardian's Arrow" && facts.proficientBows === false) return "it needs proficiency with bows";
  return null;
}

/** Every feat the module gates, for the registration. */
export const GATED_FEATS = Object.freeze([...new Set([...Object.keys(ABILITY_MINIMUMS), ...Object.keys(EITHER_HERITAGE), ...LIGHT_OR_SERAPHEL, ...HERITAGE_FEATS, "Clan Shield Discipline", "Guardian's Arrow"])]);

/* ------------------------------------------------------------------ */
/* Pure rules                                                           */
/* ------------------------------------------------------------------ */

/** The racial specialist skills: the keys the race's and the heritage's grants recorded (`grantedSpecialistSkills`). */
export function racialSpecialistKeys(record = {}, items = [], specialist = {}) {
  const sources = Array.from(items ?? []).filter((i) => i?.type === "race" || i?.type === "heritage").map((i) => i.id);
  const keys = new Set();
  for (const id of sources) for (const k of Array.isArray(record?.[id]) ? record[id] : []) if (specialist?.[k]) keys.add(k);
  return [...keys];
}

/** The changes a Scholar feat's effect carries: +N racial to each key. */
export function scholarChanges(keys = [], value = 1) {
  return keys.map((k) => ({ key: `system.specialistSkills.${k}.racial`, mode: 2, value: String(value), priority: 20 }));
}

/** Ancient Bloodline's choices, by the feats that widen it. */
export function bloodlineChoices(items = []) {
  const out = [["skill", "Your next skill check"]];
  if (owns(items, "Celestial Bloodline")) out.push(["attack", "Your next attack check"], ["save", "Your next saving throw"]);
  if (owns(items, "Godly Bloodline")) out.push(["critical", "The injury roll of the next critical you score"]);
  return out;
}

/** The one-shot advantage a Use lays: `{ label, checkTypes }`, or a critical edge. */
export function advantageEffectFor(kind, label) {
  if (kind === "critical") return { name: `${label}: advantage on your next critical's injury roll`, flags: { [MODULE_ID]: { criticalEdge: label } }, conditionals: [] };
  const scope = { skill: "your next skill check", attack: "your next attack check", save: "your next saving throw" }[kind];
  if (!scope) return null;
  return { name: `${label}: advantage on ${scope}`, flags: {}, conditionals: [{ kind: "advantage", label, scope: `Advantage on ${scope}`, auto: true, oneShot: true, when: { checkTypes: [kind] } }] };
}

/** Stone's Embrace: did this change take the creature from half or more to below half? */
export function crossedBelowHalf(before, after, max) {
  const half = Number(max) / 2;
  return Number(max) > 0 && Number(before) >= half && Number(after) < half && Number(after) >= 0;
}

/** Drill Sergeant's Roar: the penalty a save's degree leaves (Critical as Success, Partial as Failure). */
export function roarPenalty(degree) {
  const d = lower(degree);
  if (["fumble", "blunder"].includes(d)) return -2;
  if (["failure", "partial"].includes(d)) return -1;
  return 0;
}

/** Minoth Horns on a Charge: one extra base die; Minoth Charge doubles it. */
export function hornsDice({ charge = false, horns = false, minothCharge = false } = {}) {
  if (!charge || !horns) return 0;
  return minothCharge ? 2 : 1;
}

/** A Minoth's horns: the race's natural attack. */
export const isMinothHorns = (weapon) => lower(weapon?.name) === "horns (minoth)";

/** Giant's Reach: "Any huge weapon that you attack with gains the Reach trait." */
export const isHugeWeapon = (weapon) => weapon?.type === "weapon" && lower(weapon.system?.size) === "huge" && !weapon.system?.natural;

/** A bow proper (the core's Bow group holds the crossbows too). */
export const isBow = (weapon) => weapon?.type === "weapon" && lower(weapon.system?.group) === "bow" && !/crossbow/i.test(String(weapon.name ?? ""));

/** Overcrank's two effects. */
export function overcrankBoost(worldTime) {
  return { name: "Overcrank: +10 feet speed", img: "icons/svg/wingfoot.svg", changes: [],
    flags: { [SYSTEM_ID]: { spellEffect: true, spellEffectEnd: Math.trunc(worldTime) + 60, statBonuses: [{ target: "speed", type: "untyped", value: 10, label: "Overcrank" }] }, [MODULE_ID]: { overcrank: "boost" } } };
}
export function overcrankRecharge(worldTime) {
  return { name: "Overcrank: recharging (-5 feet speed)", img: "icons/svg/clockwork.svg", changes: [],
    flags: { [SYSTEM_ID]: { spellEffect: true, spellEffectEnd: Math.trunc(worldTime) + 600, statBonuses: [{ target: "speed", type: "untyped", value: -5, label: "Overcrank (recharging)" }] }, [MODULE_ID]: { overcrank: "recharge" } } };
}
/** Overcrank may be used when neither effect is on the actor. */
export const overcrankBusy = (effects = []) => Array.from(effects ?? []).some((e) => e?.flags?.[MODULE_ID]?.overcrank);

/** Wisdom of the Ancients: Insight spells whose PP is less than the level. */
export function wisdomSpells(index = [], level = 1) {
  return Array.from(index ?? []).filter((e) => e?.type === "spell" && /\binsight\b/i.test(String(e.system?.traits ?? "")) && Number(e.system?.ppCost ?? 99) < Number(level))
    .sort((a, b) => Number(a.system.ppCost) - Number(b.system.ppCost) || String(a.name).localeCompare(String(b.name)));
}

/** Formation Fighter: is any ally's footprint adjacent to this token's (centres in feet; widths in feet)? */
export function adjacentAlly(self, others = []) {
  return Array.from(others ?? []).some((o) => {
    if (!o || o.id === self.id || o.disposition !== self.disposition || o.disposition === 0 || o.defeated) return false;
    const reach = (Number(self.widthFeet) || 5) / 2 + (Number(o.widthFeet) || 5) / 2 + 5;
    return Math.abs(o.centreFeet.x - self.centreFeet.x) < reach + 0.01 && Math.abs(o.centreFeet.y - self.centreFeet.y) < reach + 0.01
      && Math.max(Math.abs(o.centreFeet.x - self.centreFeet.x), Math.abs(o.centreFeet.y - self.centreFeet.y)) <= reach - 2.5 + 0.01;
  });
}

/** Pulse Conduction: the spell damage row, until the next electricity spell or the end of the next turn. */
export function pulseConductionFlags() {
  return { spellDamageBonus: { label: "Pulse Conduction", perDie: 2, type: "untyped", traits: ["electricity"] } };
}

/** Warhorn Instinct: one effect, two one-shot rows; spending either removes both. */
export function warhornConditionals(targetUuid, targetName) {
  return [
    { kind: "modifier", value: 2, type: "circumstance", label: "Warhorn Instinct", scope: `Your next Demoralise against ${targetName}`, auto: true, oneShot: true, when: { checkTypes: ["skill"], actions: ["demoralise"], targetUuids: [targetUuid] } },
    { kind: "modifier", value: 1, type: "circumstance", label: "Warhorn Instinct", scope: `Your next melee attack against ${targetName}`, auto: true, oneShot: true, when: { checkTypes: ["attack"], attackModes: ["melee"], targetUuids: [targetUuid] } }
  ];
}

/** Blood Debt: +4 base damage on the first successful melee Strike against the designated creature. */
export function bloodDebtConditionals(targetUuid, targetName) {
  return [{ kind: "modifier", value: 4, type: "untyped", label: "Blood Debt", scope: `Your first melee Strike that hits ${targetName}`, auto: true, oneShot: true, when: { checkTypes: ["damage"], attackModes: ["melee"], targetUuids: [targetUuid] } }];
}

/** Beastbond Discipline: +2 circumstance on the companion's next attack or skill check. */
export function beastbondConditionals() {
  return [{ kind: "modifier", value: 2, type: "circumstance", label: "Beastbond Discipline", scope: "Your next attack or skill check", auto: true, oneShot: true, when: { checkTypes: ["attack", "skill"] } }];
}

/** Honourable Legacy: +2 circumstance on saves against fear. */
export function legacyConditionals() {
  return [{ kind: "modifier", value: 2, type: "circumstance", label: "Honourable Legacy", scope: "Saving throws against fear", auto: true, when: { checkTypes: ["save"], traits: ["fear"] } }];
}

/** Drill Sergeant's Roar: the penalty on the enemy's checks. */
export function roarConditionals(penalty) {
  return [{ kind: "modifier", value: penalty, type: "circumstance", label: "Drill Sergeant's Roar", scope: "All actions", auto: true, when: { checkTypes: ["attack", "skill", "specialist", "cast", "spellcraft"] } }];
}

/** Martial Architect: the round 1 tick box. */
export function tacticalGroundsConditionals() {
  return [{ kind: "modifier", value: 1, type: "untyped", label: "Tactical Grounds", scope: "Round 1: you stand in one of the Martial Architect's Tactical Grounds", auto: false, when: { checkTypes: ["attack"] } }];
}

/** Luminous Recovery: the day's first Power Recovery check. */
export function luminousConditionals() {
  return [{ kind: "advantage", label: "Luminous Recovery", scope: "Your first Power Recovery (Meditation) check today", auto: true, oneShot: true, when: { checkTypes: ["skill"], actions: ["powerRecovery"] } }];
}

/** Shield Other: the share of an HP loss that moves to the caster (half, rounded down). */
export const shieldOtherShare = (amount) => Math.max(0, Math.floor(Number(amount) / 2));

/** Angelic Retribution: 1d6 per 2 levels (at least 1d6). */
export const retributionDice = (level) => `${Math.max(1, Math.floor(whole(level) / 2))}d6`;

/**
 * Titan's Grip: the wielder's weapons exactly one size larger, which the Use
 * button may set to one hand. `stepOf` is the core's `itemSizeStep`.
 */
export function titanGripCandidates(weapons, actorSize, stepOf) {
  const own = stepOf(actorSize) ?? 0;
  return Array.from(weapons ?? []).filter((w) => w?.type === "weapon" && !w.system?.natural
    && stepOf(w.system?.size) !== null && stepOf(w.system?.size) - own === 1
    && !/\btwo-handed\b|\b2-handed\b/i.test(String(w.system?.traits ?? "")));
}

/** Magic Conduit's extra AP for a spell of this casting time (1 → up to 2; 2 → 1; else none). */
export function conduitExtraAP(castAP) {
  const ap = whole(castAP);
  if (ap === 1) return 2;
  if (ap === 2) return 1;
  return 0;
}

/* ------------------------------------------------------------------ */
/* Foundry-facing                                                       */
/* ------------------------------------------------------------------ */

function helpers() {
  const h = globalThis.game?.trgPrime?.modules?.helpers;
  if (!h) throw new Error("Echoes of Steel: TRG Prime's module helpers are not available.");
  return h;
}
const core = (file) => import(`/systems/${SYSTEM_ID}/module/${file}`);
const worldTime = () => Number(globalThis.game?.time?.worldTime ?? 0);
const warn = (t) => { globalThis.ui?.notifications?.warn(t); return false; };
const featOf = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "feat" && lower(i.name) === lower(name)) ?? null;
const ownersOf = (actor) => Object.entries(actor?.ownership ?? {}).filter(([, level]) => Number(level) >= 3).map(([id]) => id);
const forMe = (actor) => offerUserId(globalThis.game.users, ownersOf(actor), globalThis.game.users.activeGM?.id) === globalThis.game.user.id;
const isActingGM = () => Boolean(globalThis.game?.users?.activeGM?.isSelf);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const card = (actor, title, lines) => helpers().postCard(actor, title, lines.map((l) => helpers().line(l)));
const tokenOf = (actor) => actor?.token?.object ?? actor?.getActiveTokens?.()?.[0] ?? null;
const usesLeft = (item) => {
  const h = helpers();
  const max = h.itemUsesMax(item);
  return max === null || max === Infinity ? Infinity : h.itemUsesRemaining(item);
};
async function spendUse(item) {
  const h = helpers();
  const max = h.itemUsesMax(item);
  if (max === null || max === Infinity) return true;
  const left = h.itemUsesRemaining(item);
  if (left <= 0) return false;
  await item.update({ "system.usesValue": left - 1 });
  return true;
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
/** "Until the end of [its] next turn": twelve seconds outside an encounter. */
function untilEndOfNextTurn(actor) {
  const combat = combatFor(actor);
  if (combat) return { module: { [UNTIL_TURN_END_OF_FLAG]: { uuid: String(actor.uuid), combatId: String(combat.id), round: nextTurnRound(combat, actor) } }, system: {} };
  return { module: {}, system: { spellEffect: true, spellEffectEnd: Math.trunc(worldTime()) + 12 } };
}
/** "Until the start of your next turn" (the user's): six seconds outside an encounter. */
function untilStartOfNextTurn(actor) {
  const combat = combatFor(actor);
  if (combat) return { module: { [UNTIL_TURN_OF_FLAG]: { uuid: String(actor.uuid), combatId: String(combat.id), round: Number(combat.round ?? 0) + 1 } }, system: {} };
  return { module: {}, system: { spellEffect: true, spellEffectEnd: Math.trunc(worldTime()) + 6 } };
}
function effect(name, { conditionals = [], expiry = { module: {}, system: {} }, system = {}, module = {}, img = "icons/svg/aura.svg", changes = [], statuses } = {}) {
  return {
    name, img, changes,
    ...(statuses ? { statuses } : {}),
    flags: {
      [SYSTEM_ID]: { ...(conditionals.length ? { conditionals } : {}), ...system, ...(expiry.system ?? {}) },
      [MODULE_ID]: { block6: true, ...module, ...(expiry.module ?? {}) }
    }
  };
}

let CORE_PROF = null;
let CORE_PROF_LOADING = null;
/** Loaded once for the synchronous eligibility checks; until it lands they pass open, as the core's own unreadable lines do. */
export function preloadProficiency() {
  if (CORE_PROF || CORE_PROF_LOADING) return;
  CORE_PROF_LOADING = core("proficiency-rules.mjs").then((m) => { CORE_PROF = m; }).catch(() => { CORE_PROF_LOADING = null; });
}
function proficientWith(actor, stubs) {
  if (!CORE_PROF) return null;
  const profile = CORE_PROF.proficiencyProfile(actor);
  return stubs.some((s) => CORE_PROF.isProficientWith(profile, s));
}
const SHIELD_STUBS = [{ type: "shield", name: "Light Shield", system: { category: "Light" } }, { type: "shield", name: "Medium Shield", system: { category: "Medium" } }, { type: "shield", name: "Buckler", system: { category: "Light" } }];
const BOW_STUBS = [{ type: "weapon", name: "Short Bow", system: { category: "Martial", group: "Bow" } }, { type: "weapon", name: "Longbow", system: { category: "Martial", group: "Bow" } }];

/** The eligibility check the core asks (synchronous). */
export function eligibilityCheck(featName) {
  return (actor) => eligibilityReason(featName, {
    items: Array.from(actor?.items ?? []),
    attributes: actor?.system?.attributes ?? {},
    level: actor?.system?.identity?.level ?? 1,
    proficientShields: featName === "Clan Shield Discipline" ? (proficientWith(actor, SHIELD_STUBS) ?? true) : undefined,
    proficientBows: featName === "Guardian's Arrow" ? (proficientWith(actor, BOW_STUBS) ?? true) : undefined
  });
}

/* ---- the weapon rules (core D34, D35) ---- */

export function minothHornsEnhancement(weapon, actor, ctx = {}) {
  const dice = hornsDice({ charge: ctx?.charge === true, horns: isMinothHorns(weapon), minothCharge: owns(actor?.items, "Minoth Charge") });
  return dice ? { label: dice === 2 ? "Minoth Charge (horns on a Charge)" : "Minoth Horns (on a Charge)", baseDice: dice } : null;
}
export function giantsReachEnhancement(weapon, actor) {
  return owns(actor?.items, "Giant's Reach") && isHugeWeapon(weapon) ? { label: "Giant's Reach", traits: ["Reach"] } : null;
}
export function mightyThrowEnhancement(weapon, actor) {
  return owns(actor?.items, "Mighty Throw") ? { label: "Mighty Throw", rangeMultiplier: 2 } : null;
}

/* ---- Scholar feats and Divine Spark: chosen when the feat is added ---- */

async function setItemEffect(item, name, changes, description) {
  const existing = Array.from(item.effects ?? []).find((e) => e.getFlag?.(MODULE_ID, "block6Choice"));
  const data = { name, img: item.img, changes, transfer: true, description, flags: { [MODULE_ID]: { block6Choice: true } } };
  if (existing) await existing.update({ name, changes, description });
  else await item.createEmbeddedDocuments("ActiveEffect", [data]);
}

export async function applyScholar(actor, item) {
  const value = whole(item?.flags?.[SYSTEM_ID]?.eosScholar?.value);
  if (!value) return false;
  const keys = racialSpecialistKeys(actor.getFlag?.(SYSTEM_ID, "grantedSpecialistSkills") ?? {}, actor.items, actor.system?.specialistSkills ?? {});
  if (!keys.length) return warn(`${item.name}: your race and heritage have granted no specialist skill yet. Press Use once they have.`);
  await setItemEffect(item, `${item.name}: racial specialist skills +${value}`, scholarChanges(keys, value), `+${value} racial to each racial specialist skill.`);
  const labels = keys.map((k) => actor.system.specialistSkills[k]?.label ?? k);
  await card(actor, item.name, [`+${value} racial to ${labels.map(esc).join(", ")} (your racial specialist skills).`]);
  return true;
}

const ABILITIES = [["strength", "Strength"], ["dexterity", "Dexterity"], ["constitution", "Constitution"], ["intelligence", "Intelligence"], ["wisdom", "Wisdom"], ["charisma", "Charisma"]];
export async function applyDivineSpark(actor, item) {
  const key = await helpers().chooseFromList("Divine Spark", "Which ability score gains +1 racial?", ABILITIES);
  if (!key) return false;
  const label = ABILITIES.find(([k]) => k === key)[1];
  await setItemEffect(item, `Divine Spark: ${label} +1`, [{ key: `system.attributes.${key}.racial`, mode: 2, value: "1", priority: 20 }], `+1 racial to ${label}.`);
  await card(actor, "Divine Spark", [`+1 racial to <strong>${label}</strong>.`]);
  return true;
}

/** createItem: the choices made when a feat arrives, on the client that added it. */
export async function onItemCreatedB6(item, userId) {
  if (userId !== globalThis.game.user?.id) return;
  const actor = item?.parent;
  if (!actor || actor.documentName !== "Actor" || item.type !== "feat") return;
  if (item.flags?.[SYSTEM_ID]?.eosScholar) await applyScholar(actor, item);
  if (lower(item.name) === "divine spark") await applyDivineSpark(actor, item);
}

/* ---- the Use buttons ---- */

async function useAdvantage(actor, item, label, choices) {
  if (usesLeft(item) <= 0) return warn(`${label}: no uses left today.`);
  const kind = choices.length === 1 ? choices[0][0] : await helpers().chooseFromList(label, "Advantage on…", choices);
  if (!kind) return false;
  const made = advantageEffectFor(kind, label);
  if (!made) return false;
  await spendUse(item);
  await helpers().createEffectsOn(actor, [effect(made.name, { conditionals: made.conditionals, module: made.flags[MODULE_ID] ?? {}, img: "icons/svg/sun.svg" })]);
  await card(actor, label, [`${made.name.split(": ")[1].replace(/^./, (c) => c.toUpperCase())}.`]);
  return true;
}

async function useAncientBloodline(actor, item) {
  return useAdvantage(actor, item, "Ancient Bloodline", bloodlineChoices(actor.items));
}

async function useEchoesOfTheGiants(actor, item) {
  return useAdvantage(actor, item, "Echoes of the Giants", [["attack", "Your next attack roll"], ["skill", "Your next skill check"], ["save", "Your next saving throw"]]);
}

async function useWisdomOfTheAncients(actor, item) {
  if (usesLeft(item) <= 0) return warn("Wisdom of the Ancients: no use left today.");
  const level = whole(actor.system?.identity?.level) || 1;
  const pack = globalThis.game.packs.get(`${SYSTEM_ID}.spells`);
  if (!pack) return warn("Wisdom of the Ancients: the core spells pack is missing.");
  const index = await pack.getIndex({ fields: ["system.traits", "system.ppCost", "type"] });
  const list = wisdomSpells(Array.from(index), level);
  if (!list.length) return warn(`Wisdom of the Ancients: no Insight spell has a PP below your level (${level}).`);
  const id = await helpers().chooseFromList("Wisdom of the Ancients", `An Insight spell of PP below ${level}:`, list.map((e) => [e._id, `${e.name} (PP ${e.system.ppCost})`]));
  if (!id) return false;
  const doc = await pack.getDocument(id);
  // "Instead of a spellcraft check": the DC a Cast a Spell check for it would need, by the core's own assembly.
  const { assembledCastingDC } = await core("magic/casting-dc.mjs");
  const dc = whole(assembledCastingDC({ totalPP: whole(doc.system.ppCost), casterLevel: level }).dc);
  await spendUse(item);
  const check = await helpers().rollCheck({ actor, label: `${actor.name} — Meditation`, subtitle: `Wisdom of the Ancients — ${doc.name}, DC ${dc}`, type: "skill", subject: "meditation", dc });
  const degree = lower(check?.outcome?.degree?.key);
  if (!["success", "critical", "heroic"].includes(degree)) {
    await card(actor, "Wisdom of the Ancients", [`Ten minutes' meditation: <strong>${esc(check?.outcome?.degree?.label ?? "Failure")}</strong>. ${esc(doc.name)} is not cast; the day's use is spent.`]);
    return true;
  }
  await card(actor, "Wisdom of the Ancients", [`Ten minutes' meditation: <strong>${esc(check.outcome.degree.label)}</strong>. ${esc(doc.name)} is cast as an innate spell.`]);
  await helpers().castInnateOnce(actor, doc.toObject(), {});
  return true;
}

async function useCardOnly(actor, item, title, text) {
  if (usesLeft(item) <= 0) return warn(`${title}: no use left today.`);
  await spendUse(item);
  await card(actor, title, [text]);
  return true;
}

async function useBeastbond(actor) {
  const target = Array.from(globalThis.game?.user?.targets ?? [])[0]?.actor ?? null;
  if (!target || target === actor) return warn("Beastbond Discipline: target your animal companion or mount first.");
  const e = untilEndOfNextTurn(target);
  await helpers().createEffectsOn(target, [effect("Beastbond Discipline: +2 on the next attack or skill check", { conditionals: beastbondConditionals(), expiry: e, img: "icons/svg/pawprint.svg" })]);
  await card(actor, "Beastbond Discipline", [`<strong>${esc(target.name)}</strong>: +2 circumstance on its next attack or skill check, before the end of its next turn.`]);
  return true;
}

async function enemiesWithin(actor, feet) {
  const h = helpers();
  const me = tokenOf(actor);
  if (!me) return [];
  const out = [];
  for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
    if (!t.actor || t.actor === actor) continue;
    if (Number(t.document.disposition) === Number(me.document.disposition) || Number(t.document.disposition) === 0) continue;
    if (Number(await h.distanceBetween(me, t)) <= feet) out.push(t.actor);
  }
  return out;
}
async function alliesWithin(actor, feet, { self = false } = {}) {
  const h = helpers();
  const me = tokenOf(actor);
  if (!me) return self ? [actor] : [];
  const out = self ? [actor] : [];
  for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
    if (!t.actor || t.actor === actor) continue;
    if (Number(t.document.disposition) !== Number(me.document.disposition)) continue;
    if (Number(await h.distanceBetween(me, t)) <= feet) out.push(t.actor);
  }
  return out;
}

async function useDrillSergeantsRoar(actor) {
  const dc = whole(actor.system?.skills?.intimidate?.dc);
  const foes = await enemiesWithin(actor, 20);
  if (!foes.length) { await card(actor, "Drill Sergeant's Roar", ["No enemy is within 20 feet."]); return true; }
  const lines = [`Will saves against Intimidate DC ${dc}.`];
  for (const foe of foes) {
    const check = await helpers().rollCheck({ actor: foe, label: `${foe.name} — Will Save`, subtitle: `Drill Sergeant's Roar — DC ${dc}`, type: "save", save: "will", dc, traits: "Auditory, Fear" });
    const penalty = roarPenalty(check?.outcome?.degree?.key);
    if (penalty) {
      const e = untilEndOfNextTurn(foe);
      await helpers().createEffectsOn(foe, [effect(`Drill Sergeant's Roar: ${penalty} on all actions`, { conditionals: roarConditionals(penalty), expiry: e, img: "icons/svg/terror.svg" })]);
    }
    lines.push(`${esc(foe.name)}: <strong>${esc(check?.outcome?.degree?.label ?? "?")}</strong>${penalty ? ` — ${penalty} circumstance on all actions until the end of its next turn.` : " — unaffected."}`);
  }
  await card(actor, "Drill Sergeant's Roar", lines);
  return true;
}

async function useHonourableLegacy(actor, item) {
  if (usesLeft(item) <= 0) return warn("Honourable Legacy: no use left today.");
  await spendUse(item);
  const allies = await alliesWithin(actor, 10);
  const e = untilStartOfNextTurn(actor);
  for (const ally of allies) await helpers().createEffectsOn(ally, [effect("Honourable Legacy: +2 on saves against fear", { conditionals: legacyConditionals(), expiry: e, img: "icons/svg/aura.svg" })]);
  await card(actor, "Honourable Legacy", [allies.length ? `${allies.map((a) => esc(a.name)).join(", ")}: +2 circumstance on saving throws against fear until the start of your next turn.` : "No ally is within 10 feet."]);
  return true;
}

async function useOvercrank(actor) {
  if (overcrankBusy(actor.effects)) return warn("Overcrank: it is running or still recharging.");
  await helpers().createEffectsOn(actor, [overcrankBoost(worldTime())]);
  await card(actor, "Overcrank", ["+10 feet speed for 1 minute; then -5 feet for ten minutes while it recharges."]);
  return true;
}

/** deleteActiveEffect: the boost ending starts the recharge (acting GM). */
export async function onEffectDeletedB6(effectDoc) {
  if (!isActingGM()) return;
  const actor = effectDoc?.parent;
  if (actor?.documentName !== "Actor") return;
  if (effectDoc.flags?.[MODULE_ID]?.overcrank === "boost") await actor.createEmbeddedDocuments("ActiveEffect", [overcrankRecharge(worldTime())]);
  const lit = effectDoc.flags?.[MODULE_ID];
  if (lit?.lightBefore && lit.tokenUuid) {
    const tokenDoc = await globalThis.fromUuid(lit.tokenUuid);
    if (tokenDoc) await tokenDoc.update({ light: lit.lightBefore }).catch(() => null);
  }
  if (effectDoc.statuses?.has?.("sanctuary") || effectDoc.flags?.[SYSTEM_ID]?.sanctuary || /sanctuary/i.test(effectDoc.name ?? "")) await reconcileOathlocked(actor);
}

/** Titan's Grip: a weapon one size larger, held in one hand (-2) or two (none). */
async function useTitansGrip(actor) {
  const { itemSizeStep } = await core("items.mjs");
  const { handsOccupied, OVERSIZED_ONE_HAND_FLAG } = await core("held-items.mjs");
  const size = actor.system?.identity?.size ?? "medium";
  const list = titanGripCandidates(actor.items, size, itemSizeStep);
  if (!list.length) return warn("Titan's Grip: you carry no weapon one size larger than you.");
  const oneHand = (w) => w.flags?.[SYSTEM_ID]?.[OVERSIZED_ONE_HAND_FLAG] === true;
  const id = list.length === 1 ? list[0].id : await helpers().chooseFromList("Titan's Grip", "Which weapon?",
    list.map((w) => [w.id, `${w.name} (now ${oneHand(w) ? "one hand, -2" : "two hands"})`]));
  const weapon = list.find((w) => w.id === id);
  if (!weapon) return false;
  const toOne = !oneHand(weapon);
  if (!toOne && weapon.system?.equipped) {
    const others = Array.from(actor.items ?? []).filter((i) => i.id !== weapon.id && i.system?.equipped);
    if (handsOccupied(others, size) + 2 > 2) return warn(`Titan's Grip: free your other hand before holding ${weapon.name} in two.`);
  }
  await weapon.update({ [`flags.${SYSTEM_ID}.${OVERSIZED_ONE_HAND_FLAG}`]: toOne });
  await card(actor, "Titan's Grip", [toOne
    ? `${esc(weapon.name)} is held in one hand: −2 to attack with it.`
    : `${esc(weapon.name)} is held in two hands again: no penalty.`]);
  return true;
}

async function useMartialArchitect(actor) {
  await actor.setFlag(MODULE_ID, "tacticalGrounds", { at: worldTime() });
  await card(actor, "Martial Architect", ["Ten minutes' study: mark up to three 20 × 20 ft Tactical Grounds on the map. When the next encounter begins, your allies get a tick box on their attack rolls in round 1: +1 while standing in one."]);
  return true;
}

async function useMakeshiftGenius(actor) {
  return helpers().resolveAction(actor, MAKESHIFT_ACTION, { invokedSkillKey: "crafting" });
}

async function useBreakTheirLine(actor) {
  const foe = Array.from(globalThis.game?.user?.targets ?? [])[0]?.actor ?? null;
  if (!foe) return warn("Break Their Line: target a creature adjacent to one of its allies first.");
  const melee = Array.from(actor.items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped && lower(i.system?.attackMode) === "melee");
  if (!melee.length) return warn("Break Their Line: you have no melee weapon ready.");
  let weapon = melee[0];
  if (melee.length > 1) {
    const id = await helpers().chooseFromList("Break Their Line", "Weapon", melee.map((w) => [w.id, w.name]));
    if (!id) return false;
    weapon = melee.find((w) => w.id === id) ?? weapon;
  }
  const check = await helpers().rollWeaponAttack(actor, weapon, { skipTargetPrompt: true, optionLabel: "Break Their Line" });
  const hit = Boolean(check?.outcome?.degree?.success) || /hit|critical/i.test(String(check?.outcome?.degree?.key ?? ""));
  if (!hit) return true;
  const shove = { key: "shoveAttack" };
  await card(actor, "Break Their Line", ["The Strike hit: a Shove follows at no AP cost, at -2 circumstance."]);
  const { BASIC_ACTIONS } = await core("data/basic-actions.mjs");
  const action = BASIC_ACTIONS.find((a) => a.key === shove.key);
  if (action) await helpers().resolveAction(actor, { ...action, apCost: "0" }, { extraModifiers: [{ label: "Break Their Line", value: -2, type: "circumstance" }] });
  return true;
}

async function useDivineSpark(actor, item) { return applyDivineSpark(actor, item); }
async function useScholar(actor, item) { return applyScholar(actor, item); }

/** Makeshift Genius: "Attempt a Crafting check against the normal DC for the task". The GM sets the DC in the roll dialog. */
export const MAKESHIFT_ACTION = Object.freeze({
  key: "makeshiftGenius", name: "Makeshift Genius", skills: ["crafting"], traits: "Manipulate", apCost: "2", checkType: "skill", against: "", minRank: 0,
  requirements: "You have suitable mundane materials within reach (Makeshift Genius).",
  description: "Improvise a simple, nonmagical tool. The GM sets the normal DC for the task.",
  outcomes: Object.freeze({
    heroic: "", critical: "The tool functions for 10 minutes.", success: "The tool functions for a single skill action.",
    partial: "The tool functions for one skill action, but the associated check takes a −2 circumstance penalty.",
    failure: "No functional tool is produced.", fumble: "The improvised materials are broken or rendered unusable.", blunder: ""
  })
});

export const BLOCK6_AUTOMATIONS = Object.freeze({
  "Ancient Bloodline": { hint: "Ancient Bloodline: advantage on your next skill check (attack check or save with Celestial Bloodline; a critical's injury roll with Godly Bloodline).", use: useAncientBloodline },
  "Celestial Bloodline": { hint: "Celestial Bloodline widens Ancient Bloodline: press Use on Ancient Bloodline.", async use() { return warn("Celestial Bloodline: press Use on Ancient Bloodline."); } },
  "Godly Bloodline": { hint: "Godly Bloodline widens Ancient Bloodline: press Use on Ancient Bloodline.", async use() { return warn("Godly Bloodline: press Use on Ancient Bloodline."); } },
  "Echoes of the Giants": { hint: "Echoes of the Giants: advantage on your next attack roll, skill check or saving throw (once a day).", use: useEchoesOfTheGiants },
  "Wisdom of the Ancients": { hint: "Wisdom of the Ancients: cast an Insight spell with a Meditation check (once a day).", use: useWisdomOfTheAncients },
  "Call of the Wild": { hint: "Call of the Wild: summon a native animal (once a day; the GM places it).", async use(actor, item) { return useCardOnly(actor, item, "Call of the Wild", "An animal native to the area answers the call and comes as quickly as it can, acting as Conjure Animal. The GM chooses and places it. (No animal within a mile: the call goes unanswered.)"); } },
  "Ephemeral Echo": { hint: "Ephemeral Echo: attune to a historical event here (once a day; the GM gives the insight).", async use(actor, item) { return useCardOnly(actor, item, "Ephemeral Echo", "You attune to the echoes of a historical event tied to this place. The GM gives the knowledge or insight it reveals."); } },
  "Beastbond Discipline": { hint: "Beastbond Discipline (1 AP, Focus): target your companion or mount: +2 on its next attack or skill check.", use: useBeastbond },
  "Drill Sergeant's Roar": { hint: "Drill Sergeant's Roar (1 AP, Focus): enemies within 20 feet make a Will save against your Intimidate DC.", use: useDrillSergeantsRoar },
  "Honourable Legacy": { hint: "Honourable Legacy (1 AP, 3/day): allies within 10 feet gain +2 on saves against fear until the start of your next turn.", use: useHonourableLegacy },
  "Overcrank": { hint: "Overcrank (1 AP): +10 feet speed for a minute, then -5 feet for ten minutes.", use: useOvercrank },
  "Titan's Grip": { hint: "Titan's Grip: hold a weapon one size larger than you in one hand (-2), or back in two.", use: useTitansGrip },
  "Martial Architect": { hint: "Martial Architect: after 10 minutes, mark three Tactical Grounds; allies there get +1 on attacks in round 1.", use: useMartialArchitect },
  "Makeshift Genius": { hint: "Makeshift Genius (2 AP): improvise a simple tool with a Crafting check (the GM sets the DC).", use: useMakeshiftGenius },
  "Break Their Line": { hint: "Break Their Line (2 AP): target a creature next to one of its allies; a Strike, and on a hit a free Shove at -2.", use: useBreakTheirLine },
  "Divine Spark": { hint: "Divine Spark: choose the ability score that gains +1 racial (press again to change it).", use: useDivineSpark },
  "Akindri Scholar": { hint: "Akindri Scholar: brings the +1 to your racial specialist skills up to date.", use: useScholar },
  "Bodachi Scholar": { hint: "Bodachi Scholar: brings the +1 to your racial specialist skills up to date.", use: useScholar },
  "Numari Scholar": { hint: "Numari Scholar: brings the +1 to your racial specialist skills up to date.", use: useScholar },
  "Undgar Scholar": { hint: "Undgar Scholar: brings the +1 to your racial specialist skills up to date.", use: useScholar },
  "Mithgarim Scholar": { hint: "Mithgarim Scholar: brings the +1 to your racial specialist skills up to date.", use: useScholar },
  "Drazhkarin Scholar": { hint: "Drazhkarin Scholar: brings the +2 to your racial specialist skills up to date.", use: useScholar },
  "Minoth Scholar": { hint: "Minoth Scholar: brings the +2 to your racial specialist skills up to date.", use: useScholar }
});

/* ---- reactions offered on screen ---- */

const targetOfCheck = async (ctx) => {
  if (ctx.target) return ctx.target.actor ?? ctx.target;
  const uuid = ctx.check?.targetUuid;
  if (!uuid) return null;
  const doc = await globalThis.fromUuid(uuid);
  return doc?.actor ?? doc ?? null;
};
/**
 * Every token has stopped moving (0.11.1, found live). Foundry V14 animates a move, and a token's position
 * is part-way along it until the animation ends: a pass that measures distances straight after `updateToken`
 * reads the move before, not this one. Waits for each token's own movement, three seconds at most.
 */
export async function tokensSettled(limitMs = 3000) {
  const moving = Array.from(globalThis.canvas?.tokens?.placeables ?? []).map((t) => t?.movementAnimationPromise).filter((p) => p && typeof p.then === "function");
  if (!moving.length) return;
  await Promise.race([Promise.allSettled(moving), new Promise((resolve) => setTimeout(resolve, limitMs))]);
}

async function tokensNear(actor, feet, predicate) {
  const h = helpers();
  const from = tokenOf(actor);
  if (!from) return [];
  const out = [];
  for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
    if (!t.actor || t.actor === actor || !predicate(t)) continue;
    const d = Number(await h.distanceBetween(from, t));
    if (d <= feet) out.push({ token: t, actor: t.actor, feet: d });
  }
  return out;
}
const sameSide = (a, b) => Number(a?.document?.disposition) === Number(b?.document?.disposition) && Number(a?.document?.disposition) !== 0;
const carriesShield = (actor) => Array.from(actor?.items ?? []).some((i) => i.type === "shield" && i.system?.equipped);

export const B6_CHECK_REACTIONS = Object.freeze({
  /** Will of Steel and Subroutine Override: a failed save, a Conviction point, a reroll. */
  "eos-conviction-rerolls": {
    async after(ctx = {}) {
      if (ctx.type !== "save" || !ctx.failed || !ctx.actor) return null;
      const actor = ctx.actor;
      const traits = String(ctx.traits ?? "").toLowerCase();
      const rows = [];
      if (featOf(actor, "Will of Steel") && /\b(charm|fear|emotion)\b/.test(traits)) rows.push({ name: "Will of Steel", advantage: true });
      if (featOf(actor, "Subroutine Override")) rows.push({ name: "Subroutine Override", advantage: false });
      for (const row of rows) {
        const { answer, result } = await helpers().askReactor(actor, {
          title: row.name,
          content: `<p>${esc(actor.name)} failed ${esc(ctx.label || "a saving throw")} (${ctx.total ?? "?"}).</p><p><strong>${row.name}</strong>: spend a Conviction point to reroll${row.advantage ? " with advantage" : ""}?${row.name === "Subroutine Override" ? " If the reroll succeeds, you cannot take reactions until the end of your next turn." : ""}</p>`,
          step: "eos-b6-conviction", data: { name: row.name }
        });
        if (answer && answer !== "no" && result === true) {
          if (row.name === "Subroutine Override") ctx.check.eosSubroutineOverride = true;
          return { reroll: true, advantage: row.advantage, label: row.name };
        }
      }
      return null;
    }
  },
  /** Radiant Intercession: a melee attack hits an adjacent ally; a Conviction point makes the attacker reroll. */
  "eos-radiant-intercession": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.succeeded || lower(ctx.check?.attackMode ?? ctx.attackMode) === "missile") return null;
      if (lower(ctx.check?.attackMode) && lower(ctx.check?.attackMode) !== "melee") return null;
      const ally = await targetOfCheck(ctx);
      const allyToken = tokenOf(ally);
      if (!allyToken) return null;
      const helpers_ = helpers();
      for (const near of await tokensNear(ally, 5, (t) => sameSide(t, allyToken) && featOf(t.actor, "Radiant Intercession"))) {
        if (near.actor === ctx.actor) continue;
        const { answer, result } = await helpers_.askReactor(near.actor, {
          title: "Radiant Intercession",
          content: `<p>${esc(ctx.actor?.name ?? "An enemy")}'s melee attack hits ${esc(ally.name)}, beside you.</p><p><strong>Radiant Intercession</strong>: spend a Conviction point to force the attacker to reroll (the second roll stands)?</p>`,
          step: "eos-b6-conviction", data: { name: "Radiant Intercession" }
        });
        if (answer && answer !== "no" && result === true) return { reroll: true, label: "Radiant Intercession", line: `<strong>Radiant Intercession</strong>: ${esc(near.actor.name)} forces a reroll.` };
      }
      return null;
    }
  },
  /** Experimental Recovery: a failed Crafting or Thievery check, rerolled at +1 (Focus). */
  "eos-experimental-recovery": {
    async after(ctx = {}) {
      if (ctx.type !== "skill" || !ctx.failed || !["crafting", "thievery"].includes(lower(ctx.subject))) return null;
      const item = featOf(ctx.actor, "Experimental Recovery");
      if (!item || usesLeft(item) <= 0) return null;
      const { answer, result } = await helpers().askReactor(ctx.actor, {
        title: "Experimental Recovery",
        content: `<p>${esc(ctx.actor.name)} failed ${esc(ctx.label || "a check")}.</p><p><strong>Experimental Recovery</strong> (reaction, Focus): if this was to Repair, Disable or manipulate a mundane mechanical device that still can be, reroll with +1 circumstance and keep the new result?</p>`,
        step: "eos-b6-focus-reaction", data: { name: "Experimental Recovery" }
      });
      return answer && answer !== "no" && result === true ? { reroll: true, label: "Experimental Recovery", modifiers: [{ label: "Experimental Recovery", value: 1, type: "circumstance" }] } : null;
    }
  },
  /** Regal Defence: an attack on you carries a flanking bonus; a Strike back with your reaction. */
  "eos-regal-defence": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.actor) return null;
      const flanked = (ctx.check?.modifiers ?? []).some((m) => /flank/i.test(String(m?.label ?? "")) && Number(m?.value) > 0);
      if (!flanked) return null;
      const target = await targetOfCheck(ctx);
      if (!target || !featOf(target, "Regal Defence")) return null;
      await helpers().askReactor(target, {
        title: "Regal Defence",
        content: `<p>${esc(ctx.actor.name)} attacks you with a flanking bonus.</p><p><strong>Regal Defence</strong>: make a Strike against it with your reaction?</p>`,
        step: "eos-b6-strike-back", data: { foeUuid: ctx.actor.uuid, label: "Regal Defence" }
      });
      return null;
    }
  },
  /** Clan Shield Discipline: a Shove or Trip at a shield-bearing ally beside you; -2 to the attempt. */
  "eos-clan-shield": {
    async before(ctx = {}) {
      const key = lower(ctx.check?.actionKey);
      if (ctx.type !== "attack" || !["shoveattack", "tripattack"].includes(key)) return null;
      const ally = await targetOfCheck(ctx);
      const allyToken = tokenOf(ally);
      if (!allyToken || !carriesShield(ally)) return null;
      for (const near of await tokensNear(ally, 5, (t) => sameSide(t, allyToken) && featOf(t.actor, "Clan Shield Discipline") && carriesShield(t.actor))) {
        if (near.actor === ctx.actor || near.actor.hasCondition?.("flatFooted") || near.actor.statuses?.has?.("flatFooted") || near.actor.statuses?.has?.("flat-footed")) continue;
        const { answer, result } = await helpers().askReactor(near.actor, {
          title: "Clan Shield Discipline",
          content: `<p>${esc(ctx.actor?.name ?? "An enemy")} tries to move ${esc(ally.name)}, beside you, by force.</p><p><strong>Clan Shield Discipline</strong>: brace them with your shield (your reaction): the attempt takes −2?</p>`,
          step: "eos-b6-reaction", data: { name: "Clan Shield Discipline" }
        });
        if (answer && answer !== "no" && result === true) return { modifiers: [{ label: `Clan Shield Discipline (${near.actor.name})`, value: -2, type: "circumstance" }], line: `<strong>Clan Shield Discipline</strong>: ${esc(near.actor.name)} braces ${esc(ally.name)}.` };
      }
      return null;
    }
  }
});

/** The reactor's side, run on the client that answers. */
export const B6_REACTION_STEPS = Object.freeze({
  async "eos-b6-conviction"(actor, _answer, data) {
    const ok = await helpers().spendConviction(actor);
    if (!ok) warn(`${data?.name ?? "Conviction"}: no Conviction point to spend.`);
    return ok;
  },
  async "eos-b6-reaction"(actor, _answer, data) {
    return Boolean(await helpers().spendReaction(actor, data?.name ?? "Reaction"));
  },
  async "eos-b6-focus-reaction"(actor, _answer, data) {
    const item = featOf(actor, data?.name);
    if (!item || usesLeft(item) <= 0) return false;
    if (globalThis.game?.combat?.started && !(await helpers().spendReaction(actor, data.name))) return false;
    return spendUse(item);
  },
  async "eos-b6-strike-back"(actor, _answer, data) {
    if (globalThis.game?.combat?.started && !(await helpers().spendReaction(actor, data?.label ?? "Reaction"))) return false;
    const foe = await globalThis.fromUuid(data?.foeUuid);
    return strikeAt(actor, foe?.actor ?? foe, data?.label ?? "Strike", { melee: true });
  },
  async "eos-b6-guardian"(actor, _answer, data) {
    if (globalThis.game?.combat?.started && !(await helpers().spendReaction(actor, "Guardian's Arrow"))) return false;
    const foe = await globalThis.fromUuid(data?.foeUuid);
    return strikeAt(actor, foe?.actor ?? foe, "Guardian's Arrow", { bow: true, extraModifiers: [{ label: "Guardian's Arrow", value: -2, type: "circumstance" }] });
  },
  async "eos-b6-blood-debt"(actor, _answer, data) {
    if (globalThis.game?.combat?.started && !(await helpers().spendReaction(actor, "Blood Debt"))) return false;
    const old = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "bloodDebt")).map((e) => e.id);
    if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
    const e = untilEndOfNextTurn(actor);
    await helpers().createEffectsOn(actor, [effect(`Blood Debt: ${data.name}`, { conditionals: bloodDebtConditionals(data.foeUuid, data.name), expiry: e, module: { bloodDebt: data.foeUuid }, img: "icons/svg/blood.svg" })]);
    await card(actor, "Blood Debt", [`${esc(data.name)} is the object of your vengeance: your first melee Strike that hits it before the end of your next turn deals +4 base damage.`]);
    return true;
  },
  async "eos-b6-retribution"(actor, _answer, data) {
    if (globalThis.game?.combat?.started && !(await helpers().spendReaction(actor, "Angelic Retribution"))) return false;
    const foe = await globalThis.fromUuid(data?.foeUuid);
    const target = foe?.actor ?? foe;
    if (!target) return false;
    const h = helpers();
    // The innate DC of the feat's own line (its Searing Light), the core's reckoning.
    const own = Array.from(actor.items ?? []).find((i) => i.type === "spell" && lower(i.flags?.[SYSTEM_ID]?.grantedBy?.sourceName) === "angelic retribution");
    const dc = whole((await h.innateSaveDCFor(actor, own ?? { name: "Searing Light", system: { ppCost: 6, innate: true } }))?.value);
    const dice = retributionDice(actor.system?.identity?.level);
    await h.basicSaveHit({ caster: actor, target, save: "fortitude", dc, label: "Angelic Retribution", formula: dice, type: "essence" });
    return true;
  },
  async "eos-b6-shield-other"(actor, _answer, data) {
    return applyTransfer(actor, whole(data?.amount), data?.note ?? "Shield Other");
  }
});

/** A reaction Strike at `foe`: a ready melee weapon, or a ready bow. */
async function strikeAt(actor, foe, label, { melee = false, bow = false, extraModifiers = [] } = {}) {
  const h = helpers();
  const ready = Array.from(actor.items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped && (bow ? isBow(i) : lower(i.system?.attackMode) === "melee"));
  if (!ready.length) return warn(`${label}: you have no ${bow ? "bow" : "melee weapon"} ready.`);
  let weapon = ready[0];
  if (ready.length > 1) {
    const id = await h.chooseFromList(label, "Weapon", ready.map((w) => [w.id, w.name]));
    if (!id) return false;
    weapon = ready.find((w) => w.id === id) ?? weapon;
  }
  const token = foe?.token?.object ?? foe?.getActiveTokens?.()?.[0] ?? null;
  if (token) token.setTarget(true, { user: globalThis.game.user, releaseOthers: true });
  await h.rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, extraModifiers, optionLabel: label });
  void melee;
  return true;
}

/** Shield Other's and Warded Flesh's transfer: taken from the caster's HP directly. */
async function applyTransfer(caster, amount, label) {
  if (!caster || amount <= 0) return false;
  const { applyDamageAndCheckDying } = await core("combat/dying-workflow.mjs");
  await applyDamageAndCheckDying(caster, amount, { redirected: true, sourceName: label });
  return true;
}

/* ---- the damage shares: Shield Other and Warded Flesh ---- */

/** The wards a creature is under: `{ casterUuid, kind: "shieldOther"|"wardedFlesh", effectId }`. */
function wardsOn(actor) {
  return Array.from(actor?.effects ?? []).filter((e) => !e.disabled && e.getFlag?.(MODULE_ID, "ward")).map((e) => ({ ...e.getFlag(MODULE_ID, "ward"), effect: e }));
}

export async function wardShare(actor, amount) {
  if (!(amount > 0)) return null;
  const wards = wardsOn(actor);
  if (!wards.length) return null;
  let taken = 0;
  for (const ward of wards) {
    const caster = await globalThis.fromUuid(ward.casterUuid);
    const casterActor = caster?.actor ?? caster;
    if (!casterActor || casterActor === actor) continue;
    if (casterActor.statuses?.has?.("unconscious") || casterActor.statuses?.has?.("dead") || Number(casterActor.system?.resources?.hp?.value ?? 0) <= 0) {
      await ward.effect.delete();
      continue;
    }
    if (ward.kind === "wardedFlesh") {
      const { answer } = await helpers().askReactor(casterActor, {
        title: "Warded Flesh",
        content: `<p>${esc(actor.name)}, under your Resistance, is about to take ${amount} HP damage.</p><p><strong>Warded Flesh</strong>: absorb half of it (${shieldOtherShare(amount - taken)})? Only the first attack while the spell runs.</p>`
      });
      await ward.effect.delete();
      if (!answer || answer === "no") continue;
    }
    const share = shieldOtherShare(amount - taken);
    if (!share) continue;
    taken += share;
    if (casterActor.isOwner) await applyTransfer(casterActor, share, ward.kind === "wardedFlesh" ? "Warded Flesh" : "Shield Other");
    else globalThis.game.socket.emit(SOCKET, { type: "eosB6Transfer", payload: { casterUuid: casterActor.uuid, amount: share, label: ward.kind === "wardedFlesh" ? "Warded Flesh" : "Shield Other" } });
    await card(casterActor, ward.kind === "wardedFlesh" ? "Warded Flesh" : "Shield Other", [`${esc(casterActor.name)} takes <strong>${share}</strong> of the damage meant for ${esc(actor.name)}, straight from their HP.`]);
    if (ward.kind === "shieldOther") await offerRetribution(casterActor, actor);
  }
  return taken ? { taken } : null;
}

/** Angelic Retribution: damage from Shield Other. The attacker is the one last recorded hurting the ward's subject. */
async function offerRetribution(caster, ward) {
  if (!featOf(caster, "Angelic Retribution")) return;
  const foeUuid = String(ward.getFlag?.(SYSTEM_ID, "lastDamagedBy") ?? LAST_SOURCE.get(ward.uuid) ?? "");
  if (!foeUuid) return;
  await helpers().askReactor(caster, {
    title: "Angelic Retribution",
    content: `<p>You suffer for ${esc(ward.name)}.</p><p><strong>Angelic Retribution</strong> (your reaction): ${retributionDice(caster.system?.identity?.level)} essence damage to the attacker, basic Fortitude?</p>`,
    step: "eos-b6-retribution", data: { foeUuid }
  });
}

/** Who last hurt a creature (trgPrimeDamageApplied carries the source); read by Angelic Retribution. */
const LAST_SOURCE = new Map();

/** The GM applies a transfer a player's client could not write. */
export function registerBlock6Socket() {
  globalThis.game.socket.on(SOCKET, async (msg) => {
    if (msg?.type !== "eosB6Transfer" || !isActingGM()) return;
    const caster = await globalThis.fromUuid(msg.payload?.casterUuid);
    await applyTransfer(caster?.actor ?? caster, whole(msg.payload?.amount), msg.payload?.label ?? "Shield Other");
  });
}

/* ---- the critical edge (core D39) ---- */

export async function godlyBloodlineEdge(ctx = {}) {
  const attacker = ctx.attacker;
  const edge = Array.from(attacker?.effects ?? []).find((e) => e.getFlag?.(MODULE_ID, "criticalEdge"));
  if (!edge || lower(ctx.bias) === "advantage") return null;
  await edge.delete();
  return { advantage: true, line: `<strong>${esc(edge.getFlag(MODULE_ID, "criticalEdge"))}</strong> (Godly Bloodline): the injury roll is made with advantage.` };
}

/* ---- Magic Conduit (a casting option) ---- */

export function magicConduitOption(extra) {
  return {
    offer(ctx = {}) {
      if (!featOf(ctx.actor, "Magic Conduit") || ctx.innate || ctx.itemCast || ctx.ritual || !globalThis.game?.combat?.started) return null;
      if (conduitExtraAP(ctx.spellData?.system?.castAP ?? ctx.spell?.system?.castAP) < extra) return null;
      return { label: `Magic Conduit: spend ${extra} more AP (+${extra} racial)`, hint: "Never more than 3 AP; not carried into the next round.", castingDC: -extra };
    },
    apply() {
      return { ap: extra, castingDC: -extra, label: `Magic Conduit (+${extra})`, lines: [`<strong>Magic Conduit</strong>: ${extra} more AP, +${extra} racial on the Spell Casting check.`] };
    }
  };
}

/* ---- hooks ---- */

/** trgPrimeDailyPreparation: Luminous Recovery's advantage, laid fresh. */
export async function onDailyPreparationB6({ actor } = {}) {
  if (!actor || !featOf(actor, "Luminous Recovery") || !actor.isOwner) return;
  const old = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "luminous")).map((e) => e.id);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
  await actor.createEmbeddedDocuments("ActiveEffect", [effect("Luminous Recovery: advantage on your first Power Recovery today", { conditionals: luminousConditionals(), module: { luminous: true }, img: "icons/svg/sun.svg" })]);
}

/** updateActor: Stone's Embrace, the first time today you drop below half. */
export async function onActorUpdatedB6(actor, changes, options = {}) {
  const after = changes?.system?.resources?.hp?.value;
  if (after === undefined || !forMe(actor)) return;
  const item = featOf(actor, "Stone's Embrace");
  if (!item || usesLeft(item) <= 0) return;
  const before = Number(options?.eosHpBefore ?? options?.trgHpBefore ?? NaN);
  const max = Number(actor.system?.resources?.hp?.max ?? 0);
  const was = Number.isFinite(before) ? before : HP_BEFORE.get(actor.uuid);
  HP_BEFORE.set(actor.uuid, Number(after));
  if (!Number.isFinite(was) || !crossedBelowHalf(was, after, max)) return;
  const amount = 2 * Math.max(1, whole(actor.system?.identity?.level));
  await spendUse(item);
  await helpers().grantTempHP(actor, amount);
  await card(actor, "Stone's Embrace", [`Below half your HP: <strong>${amount}</strong> temporary HP (twice your level). Once a day.`]);
}
const HP_BEFORE = new Map();
/** preUpdateActor: remember the HP before the change (for Stone's Embrace). */
export function onActorPreUpdateB6(actor, changes) {
  if (changes?.system?.resources?.hp?.value === undefined) return;
  HP_BEFORE.set(actor.uuid, Number(actor.system?.resources?.hp?.value ?? NaN));
}

/** trgPrimeDamageApplied: Pulse Conduction; Blood Debt's offer; the last source of harm. */
export async function onDamageAppliedB6(ctx = {}) {
  const actor = ctx.actor;
  if (!actor) return;
  if (ctx.sourceUuid) LAST_SOURCE.set(actor.uuid, ctx.sourceUuid);
  const types = Array.from(ctx.damageTypes ?? []).map(lower);
  if (types.includes("electricity") && featOf(actor, "Pulse Conduction") && forMe(actor)) {
    const old = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "pulseConduction")).map((e) => e.id);
    if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
    await helpers().createEffectsOn(actor, [effect("Pulse Conduction: +2 per die on your next electricity spell", { system: pulseConductionFlags(), expiry: untilEndOfNextTurn(actor), module: { pulseConduction: true }, img: "icons/svg/lightning.svg" })]);
  }
  if (!ctx.sourceUuid || globalThis.game.user?.id !== globalThis.game.users?.activeGM?.id) return;
  const source = await globalThis.fromUuid(ctx.sourceUuid);
  const foe = source?.actor ?? source;
  const foeToken = tokenOf(foe);
  const allyToken = tokenOf(actor);
  if (!foe || !foeToken || !allyToken || sameSide(foeToken, allyToken)) return;
  for (const orc of await tokensNear(foe, 30, (t) => sameSide(t, allyToken) && t.actor !== actor && featOf(t.actor, "Blood Debt"))) {
    await helpers().askReactor(orc.actor, {
      title: "Blood Debt",
      content: `<p>${esc(foe.name)} has damaged ${esc(actor.name)}.</p><p><strong>Blood Debt</strong> (your reaction): designate it as the object of your vengeance (+4 base damage on your first melee Strike that hits it, until the end of your next turn)?</p>`,
      step: "eos-b6-blood-debt", data: { foeUuid: foe.uuid, name: foe.name }
    });
  }
}

/** trgPrimeStrikeResolved: Minoth Charge, Warhorn Instinct, Guardian's Arrow. */
export async function onStrikeResolvedB6(ctx = {}) {
  const attacker = ctx.attacker;
  if (!attacker) return;
  if (ctx.charge && featOf(attacker, "Minoth Charge") && isMinothHorns(ctx.weapon) && forMe(attacker)) {
    const e = untilEndOfNextTurn(attacker);
    await helpers().createEffectsOn(attacker, [effect("Minoth Charge: flat-footed", { expiry: e, statuses: ["flatFooted"], img: "icons/svg/falling.svg" })]);
    await card(attacker, "Minoth Charge", ["Off balance: flat-footed until the end of your next turn."]);
  }
  // Flying Blade (0.9.1, D50): a thrown Strike that takes the attacker's melee benefits counts.
  if (ctx.hits && ctx.critical && (ctx.meleeBenefits ?? ctx.melee) && featOf(attacker, "Warhorn Instinct") && forMe(attacker) && ctx.target) {
    const allies = await alliesWithin(attacker, 30);
    if (allies.length && (await helpers().spendReaction(attacker, "Warhorn Instinct"))) {
      const id = await helpers().chooseFromList("Warhorn Instinct", "Which ally within 30 feet hears you?", allies.map((a) => [a.uuid, a.name]));
      const ally = allies.find((a) => a.uuid === id);
      if (ally) {
        const e = untilEndOfNextTurn(ally);
        await helpers().createEffectsOn(ally, [effect(`Warhorn Instinct: against ${ctx.target.name}`, { conditionals: warhornConditionals(ctx.target.uuid, ctx.target.name), expiry: e, img: "icons/svg/sound.svg" })]);
        await card(attacker, "Warhorn Instinct", [`${esc(ally.name)}: +2 on its next Demoralise against ${esc(ctx.target.name)}, or +1 on its next melee attack against it, before the end of its next turn (one only).`]);
      }
    }
  }
  if (ctx.hits && ctx.melee && ctx.target && isActingGM()) {
    const targetToken = tokenOf(ctx.target);
    const foeToken = tokenOf(attacker);
    if (!targetToken || !foeToken || sameSide(targetToken, foeToken)) return;
    for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
      const elf = t.actor;
      if (!elf || elf === ctx.target || !sameSide(t, targetToken) || !featOf(elf, "Guardian's Arrow")) continue;
      const bow = Array.from(elf.items ?? []).find((i) => i.type === "weapon" && i.system?.equipped && isBow(i));
      if (!bow) continue;
      const increment = whole(bow.system?.range ?? bow.system?.rangeIncrement);
      const feet = Number(await helpers().distanceBetween(t, foeToken));
      if (!increment || feet > increment) continue;
      await helpers().askReactor(elf, {
        title: "Guardian's Arrow",
        content: `<p>${esc(attacker.name)} hit ${esc(ctx.target.name)} with a melee Strike, ${feet} feet from you.</p><p><strong>Guardian's Arrow</strong> (your reaction): a ranged Strike at it with ${esc(bow.name)}, at −2?</p>`,
        step: "eos-b6-guardian", data: { foeUuid: attacker.uuid }
      });
    }
  }
}

/** trgPrimeSpellCast: the spells a feat changes after they are cast. */
export async function onSpellCastB6(ctx = {}) {
  const actor = ctx.actor;
  const spell = ctx.spell;
  if (!actor || !spell || ctx.disrupted || !forMe(actor)) return;
  const cast = ["success", "critical", "heroic"].includes(lower(ctx.degree)) || (ctx.innate && !ctx.rollsCheck);
  const name = lower(spell.name);
  const grantedBy = lower(spell.flags?.[SYSTEM_ID]?.grantedBy?.sourceName);
  // Pulse Conduction is spent by the next electricity spell, cast or not.
  if (/\belectricity\b/i.test(String(spell.system?.traits ?? ""))) {
    const spent = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "pulseConduction")).map((e) => e.id);
    if (spent.length && ctx.settledPulse !== false) setTimeout(() => actor.deleteEmbeddedDocuments("ActiveEffect", spent.filter((id) => actor.effects.has(id))).catch(() => null), 1500);
  }
  if (!cast) return;
  const targets = Array.from(ctx.targets ?? []).filter(Boolean);
  if (name === "prayer" && grantedBy === "light incarnate") return lightIncarnate(actor);
  if (name === "fly" && grantedBy === "seraphic ascendance") return seraphicAscendance(actor, targets.length ? targets : [actor]);
  if (name === "protection" && grantedBy === "radiant aegis" && (!targets.length || targets.includes(actor))) return radiantAegis(actor);
  if (name === "resistance" && grantedBy === "warded flesh") return markWard(actor, targets.filter((t) => t !== actor), "wardedFlesh", "Warded Flesh (Resistance)");
  if (name === "shield other") return markWard(actor, targets.filter((t) => t !== actor).slice(0, 1), "shieldOther", "Shield Other");
  if (name === "battle calls" && featOf(actor, "Vokh-Tar's Directive") && targets.length) return vokhTarDirective(actor, targets);
}

async function lightIncarnate(actor) {
  const allies = await alliesWithin(actor, 30, { self: true });
  const prayer = Array.from(actor.effects ?? []).find((e) => /prayer/i.test(e.name ?? ""));
  const end = prayer?.flags?.[SYSTEM_ID]?.spellEffectEnd ?? Math.trunc(worldTime()) + 60;
  const token = tokenOf(actor);
  // The light goes with the caster's own effect: what the token shed before is kept on it and given back.
  const before = token ? { dim: token.document.light?.dim ?? 0, bright: token.document.light?.bright ?? 0, color: token.document.light?.color ?? null, alpha: token.document.light?.alpha ?? 0.5 } : null;
  for (const ally of allies) {
    await helpers().createEffectsOn(ally, [effect("Light Incarnate: Fast Healing 1", { system: { fastHealing: 1, spellEffect: true, spellEffectEnd: end }, module: { lightIncarnate: actor.uuid, ...(ally === actor && before ? { lightBefore: before, tokenUuid: token.document.uuid } : {}) }, img: "icons/svg/regen.svg" })]);
  }
  if (token) await token.document.update({ light: { dim: 20, bright: 10, color: "#ffeeaa", alpha: 0.4 } }).catch(() => null);
  await card(actor, "Light Incarnate", [`You glow with light. ${allies.map((a) => esc(a.name)).join(", ")}: Fast Healing 1 while the Prayer runs.`]);
}

async function seraphicAscendance(actor, targets) {
  if (!targets.includes(actor)) return;
  const fly = Array.from(actor.effects ?? []).find((e) => /fly/i.test(e.name ?? ""));
  const end = fly?.flags?.[SYSTEM_ID]?.spellEffectEnd ?? Math.trunc(worldTime()) + 60;
  await helpers().createEffectsOn(actor, [effect("Seraphic Ascendance: immune to Frightened", { changes: [{ key: "system.combat.immunities", mode: 2, value: ", frightened", priority: 20 }], system: { spellEffect: true, spellEffectEnd: end }, img: "icons/svg/angel.svg" })]);
  await card(actor, "Seraphic Ascendance", ["Wings of light: immune to the Frightened condition while Fly runs."]);
}

async function radiantAegis(actor) {
  const near = (await alliesWithin(actor, 5));
  if (!near.length) return;
  const id = await helpers().chooseFromList("Radiant Aegis", "Protection also on one adjacent ally?", [["", "No one"], ...near.map((a) => [a.uuid, a.name])]);
  const ally = near.find((a) => a.uuid === id);
  if (!ally) return;
  const own = Array.from(actor.effects ?? []).find((e) => /protection/i.test(e.name ?? ""));
  const data = own ? own.toObject() : effect("Protection (Radiant Aegis)", { img: "icons/svg/shield.svg" });
  delete data._id;
  data.name = `${own?.name ?? "Protection"} (Radiant Aegis, from ${actor.name})`;
  await helpers().createEffectsOn(ally, [data]);
  await card(actor, "Radiant Aegis", [`${esc(ally.name)} shares your Protection.`]);
}

async function markWard(caster, targets, kind, label) {
  const target = targets[0];
  if (!target) return;
  const spellEffect = Array.from(target.effects ?? []).find((e) => (kind === "shieldOther" ? /shield other/i : /resistance/i).test(e.name ?? ""));
  const end = spellEffect?.flags?.[SYSTEM_ID]?.spellEffectEnd ?? Math.trunc(worldTime()) + (kind === "shieldOther" ? 60 : 600);
  // "You may maintain only one Shield Other at a time; a creature may benefit from only one such ward."
  if (kind === "shieldOther") {
    for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
      const old = Array.from(t.actor?.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "ward")?.kind === "shieldOther" && (e.getFlag(MODULE_ID, "ward").casterUuid === caster.uuid || t.actor === target)).map((e) => e.id);
      if (old.length) await t.actor.deleteEmbeddedDocuments("ActiveEffect", old).catch(() => null);
    }
  }
  await helpers().createEffectsOn(target, [effect(`${label}: warded by ${caster.name}`, { module: { ward: { casterUuid: caster.uuid, kind, range: kind === "shieldOther" ? 30 : 0 } }, system: { spellEffect: true, spellEffectEnd: end }, img: "icons/svg/shield.svg" })]);
  await card(caster, label, [kind === "shieldOther"
    ? `${esc(target.name)} is warded: half of each HP loss it takes (rounded down) comes from your HP instead.`
    : `${esc(target.name)}: you may absorb half of the damage of the first attack it takes while Resistance runs.`]);
}

async function vokhTarDirective(actor, targets) {
  const id = await helpers().chooseFromList("Vokh-Tar's Directive", "Which ally takes a free 5-foot step?", targets.map((t) => [t.uuid, t.name]));
  const ally = targets.find((t) => t.uuid === id);
  if (!ally) return;
  await helpers().armMove(ally, { maxFeet: 5, speedKey: "land", provokes: false, note: "Vokh-Tar's Directive: a 5-foot step as a free action, before the end of your next turn." }, "Vokh-Tar's Directive");
  await card(actor, "Vokh-Tar's Directive", [`${esc(ally.name)} may take a 5-foot step as a free action before the end of its next turn: drag its token.`]);
}

/* ---- Formation Fighter and Oathlocked Protocol: switched on and off ---- */

const FORMATION_FLAG = "formationFighter";
function formationEffect() {
  return effect("Formation Fighter: +1 AB and DB (an ally adjacent)", {
    conditionals: [{ kind: "modifier", value: 1, type: "circumstance", label: "Formation Fighter", scope: "An ally is adjacent to you", auto: true, when: { checkTypes: ["attack"] } }],
    system: { statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Formation Fighter" }] },
    module: { [FORMATION_FLAG]: true }, img: "icons/svg/combat.svg"
  });
}

let formationPending = null;
/** Every Formation Fighter on the canvas, brought into step (acting GM; debounced). */
export function reconcileFormation() {
  if (!isActingGM() || !globalThis.canvas?.ready) return;
  clearTimeout(formationPending);
  formationPending = setTimeout(() => { formationNow().catch((e) => console.warn("Echoes of Steel | Formation Fighter", e)); }, 200);
}
async function formationNow() {
  const { tokenCentreFeet, tokenWidthFeet } = await core("creature-aura-workflow.mjs");
  const tokens = Array.from(globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t.actor);
  const view = tokens.map((t) => ({ id: t.id, centreFeet: tokenCentreFeet(t.document), widthFeet: tokenWidthFeet(t.document), disposition: Number(t.document.disposition), defeated: t.actor.statuses?.has?.("dead") || t.actor.statuses?.has?.("unconscious") }));
  for (const t of tokens) {
    if (!featOf(t.actor, "Formation Fighter")) continue;
    const self = view.find((v) => v.id === t.id);
    const want = adjacentAlly(self, view);
    const have = Array.from(t.actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, FORMATION_FLAG));
    if (want && !have.length) await t.actor.createEmbeddedDocuments("ActiveEffect", [formationEffect()]);
    if (!want && have.length) await t.actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
  }
}

const OATHLOCK_FLAG = "oathlocked";
export async function reconcileOathlocked(actor) {
  if (!actor || !featOf(actor, "Oathlocked Protocol")) return;
  const under = Array.from(actor.effects ?? []).some((e) => !e.disabled && !e.getFlag?.(MODULE_ID, OATHLOCK_FLAG) && (e.statuses?.has?.("sanctuary") || e.flags?.[SYSTEM_ID]?.sanctuary || /^sanctuary/i.test(e.name ?? "")));
  const have = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, OATHLOCK_FLAG));
  if (under && !have.length) await actor.createEmbeddedDocuments("ActiveEffect", [effect("Oathlocked Protocol: +1 DB under Sanctuary", { system: { statBonuses: [{ target: "defence", type: "untyped", value: 1, label: "Oathlocked Protocol" }] }, module: { [OATHLOCK_FLAG]: true }, img: "icons/svg/shield.svg" })]);
  if (!under && have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
}

/** createActiveEffect: Sanctuary arriving (acting GM). */
export async function onEffectCreatedB6(effectDoc) {
  if (!isActingGM()) return;
  const actor = effectDoc?.parent;
  if (actor?.documentName !== "Actor") return;
  if (effectDoc.getFlag?.(MODULE_ID, OATHLOCK_FLAG)) return;
  await reconcileOathlocked(actor);
}

/** updateCombat: Martial Architect's round 1, and the end of it. */
export async function onCombatUpdatedB6(combat, changes) {
  if (!isActingGM() || !("round" in (changes ?? {}))) return;
  const round = Number(combat.round ?? 0);
  if (round === 1) {
    for (const c of combat.combatants ?? []) {
      const architect = c.actor;
      if (!architect || !featOf(architect, "Martial Architect") || !architect.getFlag(MODULE_ID, "tacticalGrounds")) continue;
      const side = Number(c.token?.disposition ?? 0);
      for (const ally of combat.combatants ?? []) {
        if (!ally.actor || Number(ally.token?.disposition ?? 0) !== side) continue;
        await ally.actor.createEmbeddedDocuments("ActiveEffect", [effect("Tactical Grounds (round 1)", { conditionals: tacticalGroundsConditionals(), module: { tacticalGrounds: combat.id }, img: "icons/svg/target.svg" })]);
      }
      await architect.unsetFlag(MODULE_ID, "tacticalGrounds");
    }
  }
  if (round >= 2) {
    for (const c of combat.combatants ?? []) {
      const ids = Array.from(c.actor?.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "tacticalGrounds") === combat.id).map((e) => e.id);
      if (ids.length) await c.actor.deleteEmbeddedDocuments("ActiveEffect", ids);
    }
  }
}

/** Shield Other ends when the target moves beyond range (acting GM, on token moves). */
export async function onTokenMovedB6() {
  if (!isActingGM()) return;
  await tokensSettled();
  reconcileFormation();
  for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
    for (const ward of wardsOn(t.actor)) {
      if (ward.kind !== "shieldOther") continue;
      const caster = await globalThis.fromUuid(ward.casterUuid);
      const casterToken = tokenOf(caster?.actor ?? caster);
      if (!casterToken) continue;
      if (Number(await helpers().distanceBetween(casterToken, t)) > Number(ward.range || 30)) {
        await ward.effect.delete();
        await card(caster?.actor ?? caster, "Shield Other", [`${esc(t.actor.name)} has moved beyond range: the ward ends.`]);
      }
    }
  }
}

/** At ready, the acting GM brings Formation Fighter and Oathlocked Protocol into step. */
export async function reconcileAllB6() {
  preloadProficiency();
  if (!isActingGM()) return;
  reconcileFormation();
  for (const actor of globalThis.game.actors ?? []) await reconcileOathlocked(actor);
}

/** The Foundry-facing helpers Block 7 shares with this block (0.9.0). */
export const B6_SHARED = Object.freeze({
  helpers, core, worldTime, warn, featOf, isActingGM, forMe, esc, card, tokenOf, usesLeft, spendUse,
  untilEndOfNextTurn, untilStartOfNextTurn, effect, enemiesWithin, alliesWithin, targetOfCheck, tokensNear, sameSide, tokensSettled
});
