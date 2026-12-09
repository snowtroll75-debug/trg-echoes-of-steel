/**
 * Echoes of Steel — Block 5: the Warmage (Chapter 3) and the Warmage
 * specialist spells (Chapter 9, Grimoire, supplied).
 *
 * AS RULED BY GRAHAM, 4 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK5.md):
 *   - Arcane Armament is invested automatically and uses an investment slot;
 *   - Arcane Impact's force dice are the Strike's own secondary damage, through
 *     the core's `registerStrikeSecondaryOffer` (3.721.10, D28);
 *   - the six specialist spells are built with the class;
 *   - a Warmage specialist spell learnt through the Specialist Spell feat is
 *     cast through the Warmage class (Battle Casting, through the core's
 *     `classCasting`, 3.721.10, D27).
 *
 * The school limit on the repertoire is the class item's own declaration,
 * read by the core (3.721.10, D26). Arcane Resolve is a declared conviction
 * pool. What is left is here: the Armament, Arcane Impact's offer, Arcane
 * Momentum, the 1st-level specialist pick, and the four spells the core's
 * rows cannot say on their own (Arcane Footwork's move, Battle Calls' three
 * calls, Sundering Pulse's requirement, Arcane Brace's note).
 */

import { SOURCE_FLAG, UNTIL_TURN_END_OF_FLAG } from "./block2-automations.mjs";
import { offerUserId } from "./block3-automations.mjs";

const MODULE_ID = "trg-echoes-of-steel";
const SYSTEM_ID = "trg-prime";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

/* ------------------------------------------------------------------ */
/* The rules (pure)                                                     */
/* ------------------------------------------------------------------ */

export const WARMAGE = "Warmage";
/** Magical Tradition: "You may only select Warmage spells belonging to one of the following schools". */
export const WARMAGE_SCHOOLS = Object.freeze(["Alteration", "Invocation", "Warding"]);
/** Battle Casting, as the core's class-casting declaration (3.721.10, D27). */
export const BATTLE_CASTING = Object.freeze({ class: WARMAGE, label: "Battle Casting", armourAllowed: Object.freeze(["light", "medium"]), defensiveDcAdd: 2, defensiveNeedsFocus: true });
/** The six Warmage specialist spells, and the four the 1st-level pick offers ("any one PP 1"). */
export const WARMAGE_SPECIALIST_SPELLS = Object.freeze(["Arcane Brace", "Arcane Footwork", "Bastion Pulse", "Battle Calls", "Rending Shockwave", "Sundering Pulse"]);
export const FIRST_PICK_PP = 1;

const CAST_DEGREES = Object.freeze(["success", "critical", "heroic"]);

/** Is this a spell of the Warmage's own list (a specialist spell tagged Warmage)? */
export function isWarmageSpecialist(spell) {
  const s = spell?.system ?? {};
  return Boolean(s.specialist) && String(s.specialistClass ?? "").split(/[,;/]/).map(lower).includes(lower(WARMAGE));
}

/** The 1st-level pick: a PP 1 Warmage specialist spell, not one already known. */
export function firstPickOptions(entries = [], knownNames = []) {
  const known = new Set(Array.from(knownNames ?? []).map(lower));
  return Array.from(entries ?? []).filter((e) => isWarmageSpecialist(e) && whole(e.system?.ppCost) === FIRST_PICK_PP && !known.has(lower(e.name)));
}

/** Arcane Impact: "an amount of PP up to your class bonus −1", and no more than you have. */
export function arcaneImpactCap({ classBonus = 0, pp = 0 } = {}) {
  return Math.max(0, Math.min(whole(classBonus) - 1, whole(pp)));
}

/** Arcane Impact is offered after a WEAPON Strike that inflicted HP damage, with a PP to spend. */
export function arcaneImpactOffered({ hasAbility = false, attackForm = "", damageTaken = 0, cap = 0 } = {}) {
  return Boolean(hasAbility) && lower(attackForm) === "weapon" && whole(damageTaken) > 0 && whole(cap) > 0;
}

/**
 * "For every 1 PP expended, the attack inflicts an additional 1d6 force damage … treated as secondary damage."
 * Elemental Impact (Block 7): "you may change its force damage to acid, cold, electricity, or fire … each Arcane
 * Impact damage die inflicts +1 additional damage".
 */
export function arcaneImpactAnswer(pp, type = "force") {
  const n = whole(pp);
  if (n <= 0) return null;
  const t = ELEMENTAL_IMPACT_TYPES.includes(lower(type)) ? lower(type) : "force";
  const dice = t === "force" ? `${n}d6` : `${n}d6+${n}`;
  return {
    packets: [{ dice, type: t, label: t === "force" ? "Arcane Impact" : "Arcane Impact (Elemental Impact)" }],
    line: `<strong>Arcane Impact</strong> — ${n} PP for ${dice} secondary ${t} damage.${t === "force" ? "" : " (Elemental Impact: +1 a die.)"}`
  };
}

/** Elemental Impact's types, and those an actor's Invocation spells deal (their damage type, or a type among their traits). */
export const ELEMENTAL_IMPACT_TYPES = Object.freeze(["acid", "cold", "electricity", "fire"]);
export function elementalImpactTypes(spells = []) {
  const found = new Set();
  for (const s of Array.from(spells ?? [])) {
    const traits = String(s?.system?.traits ?? "").toLowerCase().split(",").map((t) => t.trim());
    if (!traits.includes("invocation")) continue;
    const dealt = lower(s?.system?.damage?.type);
    if (ELEMENTAL_IMPACT_TYPES.includes(dealt)) found.add(dealt);
    for (const t of traits) if (ELEMENTAL_IMPACT_TYPES.includes(t)) found.add(t);
  }
  return ELEMENTAL_IMPACT_TYPES.filter((t) => found.has(t));
}

/** Battle Rhythm (Block 7): Arcane Momentum's +1 becomes +2 after a critical Strike, or a Critical or Heroic cast. */
export function momentumValue({ battleRhythm = false, critical = false, degree = "" } = {}) {
  if (!battleRhythm) return 1;
  return critical || ["critical", "heroic"].includes(lower(degree)) ? 2 : 1;
}

/** Arcane Momentum, the weapon half: "When you successfully inflict HP damage with a weapon Strike". */
export function momentumFromStrike({ hasAbility = false, attackForm = "", damageTaken = 0 } = {}) {
  return Boolean(hasAbility) && lower(attackForm) === "weapon" && whole(damageTaken) > 0;
}

/**
 * Arcane Momentum, the spell half: "When you successfully cast a Warmage spell with a PP cost of at least 1".
 * Successfully: a Success or better (a Partial casts nothing). The printed cost, so a cantrip never counts.
 */
export function momentumFromCast({ hasAbility = false, degree = "", innate = false, itemCast = false, classSpell = false, ppCost = 0 } = {}) {
  return Boolean(hasAbility) && CAST_DEGREES.includes(lower(degree)) && !innate && !itemCast && Boolean(classSpell) && whole(ppCost) >= 1;
}

const fx = (key, name, description, system, module = {}, img = "icons/svg/aura.svg") => ({
  name, img, description, changes: [],
  flags: { [SYSTEM_ID]: { ...system }, [MODULE_ID]: { [SOURCE_FLAG]: key, ...module } }
});

/**
 * Arcane Momentum's rows for the next Cast a Spell check. WARSTORM (Block 8): "Whenever you use the bonus … to cast an
 * Invocation spell, the circumstance bonus increases from +1 to +2": two rows that cannot both match, one for an
 * Invocation spell (+2) and one for any other; whichever is used spends the effect, as the single row does.
 */
export function momentumSpellRows(value, warstorm = false) {
  const v = whole(value) === 2 ? 2 : 1;
  const row = (amount, label, when) => ({ kind: "modifier", value: amount, type: "circumstance", label, scope: "Your next Cast a Spell check", auto: true, oneShot: true, when });
  if (!warstorm) return [row(v, "Arcane Momentum", { checkTypes: ["cast", "spellcraft"] })];
  return [
    row(Math.max(2, v), "Arcane Momentum (Warstorm)", { checkTypes: ["cast", "spellcraft"], traits: ["invocation"] }),
    row(v, "Arcane Momentum", { checkTypes: ["cast", "spellcraft"], not: { traits: ["invocation"] } })
  ];
}

/** "+1-circumstance bonus to your next Cast a Spell check". Held once: a second replaces the first. */
export function momentumSpellEffect(expiry = {}, system = {}, value = 1, warstorm = false) {
  const v = whole(value) === 2 ? 2 : 1;
  return fx("arcaneMomentumSpell", "Arcane Momentum (spell)", `+${v} circumstance bonus to your next Cast a Spell check made before the end of your next turn.${v === 2 ? " (Battle Rhythm.)" : ""}${warstorm ? " +2 for an Invocation spell (Warstorm)." : ""}`, {
    conditionals: momentumSpellRows(v, warstorm),
    refreshKey: "eos-arcane-momentum-spell",
    ...system
  }, expiry);
}

/** "+1-circumstance bonus to your next weapon attack roll". Held once. */
export function momentumWeaponEffect(expiry = {}, system = {}, value = 1) {
  const v = whole(value) === 2 ? 2 : 1;
  return fx("arcaneMomentumWeapon", "Arcane Momentum (weapon)", `+${v} circumstance bonus to your next weapon attack roll made before the end of your next turn.${v === 2 ? " (Battle Rhythm.)" : ""}`, {
    conditionals: [{ kind: "modifier", value: v, type: "circumstance", label: "Arcane Momentum", scope: "Your next weapon attack roll", auto: true, oneShot: true, when: { checkTypes: ["attack"], attackForms: ["weapon"] } }],
    refreshKey: "eos-arcane-momentum-weapon",
    ...system
  }, expiry);
}

/** Warps bought, read off the PP the cast was made at (`castPP`): how many of a warp of `step` PP above `base`. */
export function warpsBought(castPP, base, step) {
  const over = whole(castPP) - whole(base);
  return step > 0 && over > 0 ? Math.floor(over / step) : 0;
}

/** Arcane Footwork: "Move up to 10 feet … +2 PP: increase the maximum distance by 5 feet … You cannot move further than your current Speed." */
export function footworkFeet({ castPP = 1, speed = 0 } = {}) {
  const feet = 10 + 5 * warpsBought(castPP, 1, 2);
  const cap = whole(speed);
  return cap > 0 ? Math.min(feet, cap) : feet;
}

/**
 * Battle Calls' warps: "+2 PP: affect one additional willing ally" and "+4 PP: increase the DB and AB bonuses by +1 (max +3)
 * and the Speed bonus by 5 feet (max +15 feet)". The extra allies are the targets beyond two; the rest of the PP buys the +4s.
 */
export function battleCallsWarps({ castPP = 1, targets = 0 } = {}) {
  const extra = Math.max(0, whole(targets) - 2);
  const rest = Math.max(0, whole(castPP) - 1 - 2 * extra);
  const steps = Math.min(2, Math.floor(rest / 4));
  return { extra, steps, bonus: 1 + steps, speed: 5 + 5 * steps, allowed: 2 + extra };
}

export const BATTLE_CALLS = Object.freeze({
  advance: "Advance — a status bonus to Speed",
  guard: "Guard — a status bonus to DB",
  strike: "Strike — a status bonus to the next weapon attack roll"
});

/** One target's call. "Each target may benefit from only one Battle Calls spell at a time": one refresh key for every caster. */
export function battleCallEffect(call, { bonus = 1, speed = 5, casterName = "" } = {}, expiry = {}) {
  const by = casterName ? ` (${casterName})` : "";
  const common = { refreshKey: "eos-battle-calls" };
  if (call === "advance") {
    return fx("battleCalls", `Battle Calls: Advance${by}`, `+${speed} feet status bonus to Speed until the end of your next turn.`, { ...common, statBonuses: [{ target: "speed", type: "status", value: whole(speed), label: "Battle Calls (Advance)" }] }, expiry, "icons/svg/wingfoot.svg");
  }
  if (call === "guard") {
    return fx("battleCalls", `Battle Calls: Guard${by}`, `+${bonus} status bonus to DB until the end of your next turn.`, { ...common, statBonuses: [{ target: "defence", type: "status", value: whole(bonus), label: "Battle Calls (Guard)" }] }, expiry, "icons/svg/shield.svg");
  }
  if (call === "strike") {
    return fx("battleCalls", `Battle Calls: Strike${by}`, `+${bonus} status bonus to your next weapon attack roll, until the end of your next turn.`, { ...common, conditionals: [{ kind: "modifier", value: whole(bonus), type: "status", label: "Battle Calls (Strike)", scope: "Your next weapon attack roll", auto: true, oneShot: true, when: { checkTypes: ["attack"], attackForms: ["weapon"] } }] }, expiry, "icons/svg/sword.svg");
  }
  return null;
}

/**
 * Sundering Pulse's requirement: "you inflicted HP damage on the target with a weapon Strike this turn". Read from the
 * core's own strike log on the caster (`flags.trg-prime.strikeLog`): in an encounter, this round and turn; outside one,
 * the last six seconds.
 */
export function struckThisTurn(log = [], { targetUuid = "", combat = null, worldTime = 0 } = {}) {
  return Array.from(log ?? []).some((e) => {
    if (!e || String(e.targetUuid ?? "") !== String(targetUuid) || whole(e.damage) <= 0) return false;
    if (combat) return whole(e.round) === whole(combat.round) && whole(e.turn) === whole(combat.turn);
    return Number(e.at ?? -Infinity) >= Number(worldTime) - 6;
  });
}

/**
 * Arcane Brace's trigger: "you are hit by a physical weapon attack". A weapon attack (one the core rolls with a
 * weapon) that hit, against a creature that knows the spell and has a PP to pay for it.
 */
export function braceOffered({ type = "", succeeded = false, weaponUuid = "", knowsSpell = false, pp = 0 } = {}) {
  return lower(type) === "attack" && succeeded === true && String(weaponUuid ?? "").trim() !== "" && Boolean(knowsSpell) && whole(pp) >= 1;
}

/** The defender's own copy of a spell, by the module's mark. */
export function ownSpell(items = [], key = "") {
  return Array.from(items ?? []).find((i) => i?.type === "spell" && i.flags?.[SYSTEM_ID]?.eosSpell === key) ?? null;
}

/** What Arcane Armament asks of the focus switches: a focus caster, its focus in hand while the Armament is held. */
export function armamentFocus({ chosen = false, equipped = false } = {}) {
  return { focusCasting: true, focusReady: Boolean(chosen && equipped) };
}

/** The Armament's mark on its weapon: whether the module added the Invested trait and the investment, so it can take back only those. */
export function armamentMark(weapon) {
  return weapon?.flags?.[MODULE_ID]?.arcaneArmament ?? null;
}

/** A trait line's own words: "-" or "—" is how the packs print "none" (0.7.2, found live: "-, Invested"). */
const traitWords = (traits) => String(traits ?? "").split(",").map((t) => t.trim()).filter((t) => t && !/^[-–—]+$/.test(t));

/** "Invested" added to a trait line once; "" for none. */
export function withInvested(traits) {
  const list = traitWords(traits);
  if (list.some((t) => lower(t) === "invested")) return { traits: list.join(", "), added: false };
  return { traits: [...list, "Invested"].join(", "), added: true };
}

/** The trait line with the module's own "Invested" taken back. */
export function withoutInvested(traits, before = undefined) {
  // The line as it was before the module touched it, where the mark kept it (0.7.2).
  if (typeof before === "string") return before;
  return traitWords(traits).filter((t) => lower(t) !== "invested").join(", ");
}

/**
 * How long Arcane Brace's unspent reduction may wait (0.7.2, found live): "the triggering attack" only. A blow that
 * deals no HP damage after its defences never reaches the reduction, which would then wait for the next. In an
 * encounter it ends with the turn in progress (the attacker's), by the core's own turn-end clock; outside one, by its
 * world-time clock, six seconds on.
 */
export function braceExpiry({ combatantUuid = "", worldTime = 0 } = {}) {
  if (combatantUuid) return { [`flags.${SYSTEM_ID}.endsAtTurnEndOf`]: { of: String(combatantUuid), castTurn: "" } };
  return { [`flags.${SYSTEM_ID}.spellEffect`]: true, [`flags.${SYSTEM_ID}.spellEffectEnd`]: Math.trunc(Number(worldTime) || 0) + 6 };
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
const warn = (t) => { globalThis.ui?.notifications?.warn(t); return false; };
const featNamed = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "feat" && lower(i.name) === lower(name)) ?? null;
const ability = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && lower(i.name) === lower(name)) ?? null;
const ownersOf = (actor) => Object.entries(actor?.ownership ?? {}).filter(([, level]) => Number(level) >= 3).map(([id]) => id);
/** The one client that acts for this actor: its owner's, or the GM's when no owner is on. */
const forMe = (actor) => offerUserId(globalThis.game.users, ownersOf(actor), globalThis.game.users.activeGM?.id) === globalThis.game.user.id;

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
/** "Until the end of [its] next turn": Block 2's turn sweep ends it as that turn ends; twelve seconds outside an encounter. */
function untilEndOfNextTurn(actor) {
  const combat = combatFor(actor);
  if (combat) return { module: { [UNTIL_TURN_END_OF_FLAG]: { uuid: String(actor.uuid), combatId: String(combat.id), round: nextTurnRound(combat, actor) } }, system: {} };
  return { module: {}, system: { spellEffect: true, spellEffectEnd: Math.trunc(worldTime()) + 12 } };
}

async function choose(title, label, options) {
  const id = await helpers().chooseFromList(title, label, options);
  return id || null;
}

/* ---- Arcane Armament ---- */

/** The weapons the Warmage may choose: "one weapon with which you are proficient". */
async function proficientWeapons(actor) {
  const { proficiencyProfile, isProficientWith } = await core("proficiency-rules.mjs");
  const profile = proficiencyProfile(actor);
  return Array.from(actor.items ?? []).filter((i) => i.type === "weapon" && isProficientWith(profile, i));
}

/** Mark one weapon as the Armament, taking back from the old one only what the module gave it. */
export async function chooseArmament(actor, { prompt = "" } = {}) {
  const weapons = await proficientWeapons(actor);
  if (!weapons.length) return warn("Arcane Armament: you have no weapon you are proficient with on your sheet.");
  const current = Array.from(actor.items ?? []).find((i) => armamentMark(i));
  const id = await choose("Arcane Armament", prompt || "Which weapon is your Arcane Armament until your next daily preparation?", weapons.map((w) => [w.id, `${w.name}${w === current ? " (current)" : ""}`]));
  if (!id) return false;
  const weapon = actor.items.get(id);
  if (current && current.id !== weapon.id) await releaseArmament(current);
  if (!armamentMark(weapon)) {
    const traitsBefore = String(weapon.system?.traits ?? "");
    const { traits, added } = withInvested(traitsBefore);
    const setInvested = !weapon.system?.invested;
    await weapon.update({ "system.traits": traits, ...(setInvested ? { "system.invested": true } : {}), [`flags.${MODULE_ID}.arcaneArmament`]: { addedTrait: added, traitsBefore, setInvested, at: worldTime() } });
  }
  await syncArmamentFocus(actor);
  await helpers().postCard(actor, "Arcane Armament", [
    helpers().line(`<strong>${weapon.name}</strong> is your Arcane Armament until your next daily preparation: your casting focus while you wield it (+1 item bonus to Cast a Spell checks, and in place of a somatic component). It is invested, and uses an investment slot.`)
  ]);
  return true;
}

async function releaseArmament(weapon) {
  const mark = armamentMark(weapon);
  if (!mark) return;
  await weapon.update({
    ...(mark.addedTrait ? { "system.traits": withoutInvested(weapon.system?.traits, mark.traitsBefore) } : {}),
    ...(mark.setInvested ? { "system.invested": false } : {}),
    [`flags.${MODULE_ID}.-=arcaneArmament`]: null
  });
}

/** Keep the core's focus switches in step with the Armament: in hand while it is equipped. */
export async function syncArmamentFocus(actor) {
  if (!actor || !ability(actor, "Arcane Armament")) return;
  const weapon = Array.from(actor.items ?? []).find((i) => armamentMark(i));
  const want = armamentFocus({ chosen: Boolean(weapon), equipped: Boolean(weapon?.system?.equipped) });
  const magic = actor.system?.magic ?? {};
  if (Boolean(magic.focusCasting) === want.focusCasting && Boolean(magic.focusReady) === want.focusReady) return;
  await actor.update({ "system.magic.focusCasting": want.focusCasting, "system.magic.focusReady": want.focusReady });
}

/** updateItem/createItem/deleteItem: a weapon drawn or put away, the Armament gained or lost. */
export async function onItemChangedB5(item) {
  const actor = item?.parent;
  if (!actor || actor.documentName !== "Actor" || !forMe(actor)) return;
  if (item.type !== "weapon" && !(item.type === "ability" && lower(item.name) === "arcane armament")) return;
  await syncArmamentFocus(actor);
}

/** trgPrimeDailyPreparation: "During your daily preparation, select one weapon". */
export async function onDailyPreparationB5({ actor } = {}) {
  if (!actor || !ability(actor, "Arcane Armament") || !actor.isOwner) return;
  await chooseArmament(actor, { prompt: "Daily preparation: which weapon is your Arcane Armament until your next one?" });
}

/* ---- Arcane Impact (the core's strike secondary offer, 3.721.10 D28) ---- */

export async function arcaneImpactOffer(ctx = {}) {
  const actor = ctx.attacker;
  if (!actor) return null;
  const cap = arcaneImpactCap({ classBonus: actor.system?.identity?.classBonus, pp: actor.system?.resources?.pp?.value });
  if (!arcaneImpactOffered({ hasAbility: Boolean(ability(actor, "Arcane Impact")), attackForm: ctx.attackForm, damageTaken: ctx.damageTaken, cap })) return null;
  // FLOURISH: once a turn, through the core's own record.
  const { traitGate, recordTraitUsage } = await core("traits-workflow.mjs");
  const act = { key: "eosArcaneImpact", name: "Arcane Impact", traits: "Flourish, Force" };
  if (!traitGate(actor, act, "Arcane Impact")) return null;
  // ELEMENTAL IMPACT (Block 7): the type is chosen each time, among those the Invocation spells known can deal.
  const types = Array.from(actor.items ?? []).some((i) => i.type === "feat" && lower(i.name) === "elemental impact")
    ? elementalImpactTypes(Array.from(actor.items ?? []).filter((i) => i.type === "spell")) : [];
  const options = [["0", "No"], ...Array.from({ length: cap }, (_, i) => [String(i + 1), `${i + 1} PP — ${i + 1}d6 force`]),
    ...types.flatMap((t) => Array.from({ length: cap }, (_, i) => [`${i + 1}:${t}`, `${i + 1} PP — ${i + 1}d6+${i + 1} ${t} (Elemental Impact)`]))];
  const picked = await choose("Arcane Impact", `${ctx.target?.name ?? "The target"} took ${whole(ctx.damageTaken)} HP damage. Spend PP for secondary force damage? (up to ${cap}; ${whole(actor.system?.resources?.pp?.value)} PP left)`, options);
  const [count, chosenType] = String(picked ?? "").split(":");
  const n = whole(count);
  if (n <= 0) return null;
  const pp = whole(actor.system?.resources?.pp?.value);
  if (n > pp) { warn("Arcane Impact: not enough PP."); return null; }
  await actor.update({ "system.resources.pp.value": pp - n });
  await recordTraitUsage(actor, act);
  return arcaneImpactAnswer(n, chosenType || "force");
}

/* ---- Arcane Momentum ---- */

/** trgPrimeStrikeResolved: the weapon half. */
export async function onStrikeResolvedB5(ctx = {}) {
  const actor = ctx.attacker;
  if (!actor || !forMe(actor)) return;
  const { attackFormOf } = await core("combat/unarmed-profile.mjs");
  const attackForm = ctx.weapon ? attackFormOf(ctx.weapon.system ?? {}) : "";
  if (!momentumFromStrike({ hasAbility: Boolean(ability(actor, "Arcane Momentum")), attackForm, damageTaken: ctx.damageTaken })) return;
  const e = untilEndOfNextTurn(actor);
  const value = momentumValue({ battleRhythm: Boolean(featNamed(actor, "Battle Rhythm")), critical: Boolean(ctx.critical) });
  await helpers().createEffectsOn(actor, [momentumSpellEffect(e.module, e.system, value, Boolean(featNamed(actor, "Warstorm")))]);
}

/** trgPrimeSpellCast: the spell half, and the spells the core's rows cannot say on their own. */
export async function onSpellCastB5(ctx = {}) {
  const actor = ctx.actor;
  const spell = ctx.spell;
  if (!actor || !spell || ctx.disrupted) return;
  const cast = CAST_DEGREES.includes(lower(ctx.degree)) || (ctx.innate && !ctx.rollsCheck);
  if (ability(actor, "Arcane Momentum")) {
    const { isClassSpell } = await core("magic/class-casting.mjs");
    const className = (await core("class-progression.mjs")).classItemOf(actor)?.name ?? "";
    if (momentumFromCast({ hasAbility: true, degree: ctx.degree, innate: ctx.innate, itemCast: ctx.itemCast, classSpell: lower(className) === lower(WARMAGE) && isClassSpell(spell, className), ppCost: spell.system?.ppCost })) {
      const e = untilEndOfNextTurn(actor);
      const value = momentumValue({ battleRhythm: Boolean(featNamed(actor, "Battle Rhythm")), degree: ctx.degree });
      await helpers().createEffectsOn(actor, [momentumWeaponEffect(e.module, e.system, value)]);
    }
  }
  if (!cast) return;
  const auto = spell.flags?.[SYSTEM_ID]?.eosSpell;
  if (auto === "arcaneFootwork") return footworkCast(actor, ctx);
  if (auto === "battleCalls") return battleCallsCast(actor, ctx);
}

async function footworkCast(actor, ctx) {
  const feet = footworkFeet({ castPP: ctx.castPP ?? ctx.spell?.system?.ppCost ?? 1, speed: actor.system?.combat?.movement?.land?.total });
  await helpers().armMove(actor, { maxFeet: feet, speedKey: "land", provokes: false, note: "Arcane Footwork: no reactions triggered by movement; not through occupied spaces, and difficult terrain still counts." }, "Arcane Footwork");
  await helpers().postCard(actor, "Arcane Footwork", [helpers().line(`Move up to <strong>${feet} feet</strong> without provoking reactions triggered by movement: drag your token now.`)]);
}

async function battleCallsCast(actor, ctx) {
  const targets = Array.from(ctx.targets ?? []).filter(Boolean);
  if (!targets.length) {
    await helpers().postCard(actor, "Battle Calls", [helpers().line("No allies were targeted: target up to two willing allies before casting.")]);
    return;
  }
  const w = battleCallsWarps({ castPP: ctx.castPP ?? 1, targets: targets.length });
  const out = [];
  for (const target of targets.slice(0, w.allowed)) {
    const call = await choose("Battle Calls", `${target.name}: which call?`, Object.entries(BATTLE_CALLS));
    if (!call) continue;
    const e = untilEndOfNextTurn(target);
    const made = battleCallEffect(call, { bonus: w.bonus, speed: w.speed, casterName: actor.name }, e.module);
    if (!made) continue;
    made.flags[SYSTEM_ID] = { ...made.flags[SYSTEM_ID], ...e.system };
    await helpers().createEffectsOn(target, [made]);
    out.push(`<strong>${target.name}</strong>: ${BATTLE_CALLS[call].split(" — ")[0]} (${call === "advance" ? `+${w.speed} ft Speed` : `+${w.bonus}`}).`);
  }
  if (targets.length > w.allowed) out.push(`<em>${targets.length - w.allowed} more target(s) than the spell allows were left out.</em>`);
  await helpers().postCard(actor, "Battle Calls", [...out.map((l) => helpers().line(l)), helpers().line("<em>Until the end of each target's next turn; one Battle Calls at a time.</em>")]);
}

/* ---- Sundering Pulse's requirement (the core's cast refusal) ---- */

export async function sunderingPulseRefusal({ actor, spell } = {}) {
  if (spell?.flags?.[SYSTEM_ID]?.eosSpell !== "sunderingPulse") return null;
  const target = Array.from(globalThis.game?.user?.targets ?? [])[0]?.actor ?? null;
  if (!target) return "Sundering Pulse: target the creature you struck.";
  const log = actor?.getFlag?.(SYSTEM_ID, "strikeLog") ?? [];
  const combat = globalThis.game?.combat?.started ? globalThis.game.combat : null;
  return struckThisTurn(log, { targetUuid: target.uuid, combat, worldTime: worldTime() })
    ? null
    : `Sundering Pulse: you must have inflicted HP damage on ${target.name} with a weapon Strike this turn.`;
}

/* ---- Arcane Brace, cast when the blow lands (core 3.721.11, D29) ---- */

const targetOfCheck = async (ctx) => ctx.target ?? (ctx.check?.targetUuid ? await globalThis.fromUuid(ctx.check.targetUuid) : null);

/**
 * Offered once the attack's hit is final and before its damage: the defender casts the spell through the core, with
 * their reaction, its warps and its Cast a Spell check. Its `declare` row lays the core's damage reduction, which the
 * blow then meets after its defences and before temporary HP. Nothing about the attack itself changes here.
 */
export const B5_CHECK_REACTIONS = Object.freeze({
  "eos-arcane-brace": {
    async after(ctx = {}) {
      const struck = await targetOfCheck(ctx);
      const defender = struck?.actor ?? struck;
      if (!defender || defender === ctx.actor) return null;
      const spell = ownSpell(defender.items, "arcaneBrace");
      if (!braceOffered({ type: ctx.type, succeeded: ctx.succeeded, weaponUuid: ctx.check?.weaponUuid ?? ctx.weaponUuid, knowsSpell: Boolean(spell), pp: defender.system?.resources?.pp?.value })) return null;
      await helpers().askReactor(defender, {
        title: "Arcane Brace",
        content: `<p>${ctx.actor?.name ?? "An enemy"}'s weapon attack hits ${defender.name}.</p><p>Cast Arcane Brace (your reaction, 1 PP and more for warps) to reduce its HP damage by 4, +2 per warp?</p>`,
        step: "eos-arcane-brace"
      });
      return null;
    }
  }
});

/** The defender's side, run on the client that answers. */
export const B5_REACTION_STEPS = Object.freeze({
  async "eos-arcane-brace"(actor) {
    const spell = ownSpell(actor.items, "arcaneBrace");
    if (!spell) return { taken: false };
    const out = await helpers().castSpell(actor, spell, { reaction: { presetTargets: true } });
    // ONLY THE TRIGGERING ATTACK (0.7.2): an unspent reduction ends with the turn in progress, or six seconds on.
    const left = Array.from(actor.effects ?? []).filter((e) => e.flags?.[SYSTEM_ID]?.damageReduction && e.flags?.[SYSTEM_ID]?.declaredKey === "arcane brace");
    if (left.length) {
      const combat = globalThis.game?.combat?.started ? globalThis.game.combat : null;
      const stamp = braceExpiry({ combatantUuid: combat?.combatant?.actor?.uuid ?? "", worldTime: worldTime() });
      await actor.updateEmbeddedDocuments("ActiveEffect", left.map((e) => ({ _id: e.id, ...stamp })));
    }
    return { taken: Boolean(out?.cast) };
  }
});

/* ---- Specialist Spells: the 1st-level pick, and the feat opened ---- */

export function warmageSpecialistAccess(actor, spell) {
  return Array.from(actor?.items ?? []).some((i) => i.type === "class" && lower(i.name) === lower(WARMAGE)) && isWarmageSpecialist(spell);
}

async function pickFirstSpecialist(actor, item) {
  const pack = globalThis.game.packs.get(`${MODULE_ID}.eos-spells`);
  if (!pack) return warn("Specialist Spells: the Echoes of Steel spells pack is missing.");
  const index = await pack.getIndex({ fields: ["system.specialist", "system.specialistClass", "system.ppCost"] });
  const previous = Array.from(actor.items ?? []).filter((i) => i.type === "spell" && i.flags?.[MODULE_ID]?.warmageFirstPick);
  const options = firstPickOptions(Array.from(index), Array.from(actor.items ?? []).filter((i) => i.type === "spell" && !previous.includes(i)).map((i) => i.name));
  if (!options.length) return warn("Specialist Spells: no PP 1 Warmage specialist spell is left to choose.");
  const id = await choose("Specialist Spells", "Your 1st-level Warmage specialist spell (PP 1):", options.map((e) => [e._id, e.name]));
  if (!id) return false;
  const doc = await pack.getDocument(id);
  const data = doc.toObject();
  delete data._id;
  data.flags = {
    ...data.flags,
    [SYSTEM_ID]: { ...(data.flags?.[SYSTEM_ID] ?? {}), grantedBy: { sourceId: item.id, sourceName: item.name, requested: doc.name } },
    [MODULE_ID]: { ...(data.flags?.[MODULE_ID] ?? {}), warmageFirstPick: true }
  };
  if (previous.length) await actor.deleteEmbeddedDocuments("Item", previous.map((i) => i.id));
  await actor.createEmbeddedDocuments("Item", [data]);
  await helpers().postCard(actor, "Specialist Spells", [helpers().line(`<strong>${doc.name}</strong> added${previous.length ? ` in place of ${previous.map((p) => p.name).join(", ")}` : ""}. More through the Specialist Spell feat.`)]);
  return true;
}

/* ---- the Use buttons ---- */

export const BLOCK5_AUTOMATIONS = Object.freeze({
  "Arcane Armament": {
    hint: "Arcane Armament: choose the weapon (proficient) that is your casting focus until your next daily preparation; asked again at each daily preparation.",
    async use(actor) { return chooseArmament(actor); }
  },
  "Specialist Spells": {
    hint: "Specialist Spells: choose your 1st-level PP 1 Warmage specialist spell (press again to change it).",
    async use(actor, item) { return pickFirstSpecialist(actor, item); }
  },
  "Arcane Impact": {
    hint: "Arcane Impact: offered after your weapon Strike inflicts HP damage (once a turn, Flourish).",
    async use() { return warn("Arcane Impact: it is offered on screen after your weapon Strike inflicts HP damage."); }
  }
});
