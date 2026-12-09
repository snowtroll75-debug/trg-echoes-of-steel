/**
 * Echoes of Steel — Block 9: the eight Grimoire spells of no class (Chapter 9).
 *
 * Armour Lock, Concussive Wave, Grasp of Steel, Riven Ground and Steadfast
 * Heart are the core's own spell rows (packs-source/eos-spells); what is here
 * is what a row cannot say:
 *
 *   Armour Lock       the cast refused for a target not in medium or heavy armour;
 *   Bulwark Line      the cover, asked of whoever makes a ranged weapon Strike;
 *   Interposing Veil  offered before the attack is rolled, as Nimble Dodge and
 *                     Stone Shield are, to an ally-caster in range;
 *   Siegehammer       cast at an object: the card the GM applies the damage from.
 *
 * AS RULED BY GRAHAM, 6 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK9.md).
 *
 * Through TRG Prime 3.721.24: an ally's defence offer that protects without
 * stepping in, for ranged attacks only, held to its own reach (G3). Through
 * 3.721.25: a cast refused for the targets chosen (Armour Lock).
 *
 * Pure section first (driven by the harness), then the workflow.
 */
import { B6_SHARED } from "./block6-automations.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
const FLAG9 = "block9";

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

/* ------------------------------------------------------------------ */
/* Pure                                                                */
/* ------------------------------------------------------------------ */

/** The eight spells, as the pack names them. */
export const SPELLS_9 = Object.freeze([
  "Armour Lock", "Bulwark Line", "Concussive Wave", "Grasp of Steel",
  "Interposing Veil", "Riven Ground", "Siegehammer", "Steadfast Heart"
]);

/** Is this spell Item the named one? */
export const isSpellNamed = (item, name) => item?.type === "spell" && lower(item?.name) === lower(name);

/* ---- Armour Lock ---- */

/** "1 creature wearing medium or heavy armour": worn body armour of that category; a shield is not armour. */
export const LOCKABLE_ARMOUR = Object.freeze(["medium", "heavy"]);

/** Does this creature wear medium or heavy armour? Takes its items (plain objects serve the harness). */
export function wearsLockableArmour(items) {
  return Array.from(items ?? []).some((i) => i?.type === "armour" && i.system?.equipped === true
    && LOCKABLE_ARMOUR.includes(lower(i.system?.category)));
}

/** Why Armour Lock is refused for these targets, or "". `targets`: `[{ name, items }]`. */
export function armourLockRefusalFor(targets) {
  const bare = Array.from(targets ?? []).filter((t) => !wearsLockableArmour(t?.items)).map((t) => String(t?.name ?? "the target"));
  if (!bare.length) return "";
  return `Armour Lock: ${bare.join(", ")} ${bare.length === 1 ? "is" : "are"} not wearing medium or heavy armour.`;
}

/* ---- Bulwark Line ---- */

/**
 * "Physical ranged attacks": missile and thrown weapon Strikes (reading 4). The Strike's own check says which it
 * is: "ranged" for a missile weapon or a weapon thrown, "melee" otherwise (0.13.0, found live: the first build
 * asked for the WEAPON's mode, "missile" or "thrown", which a check never carries, so nobody was asked).
 */
export const BULWARK_MODES = Object.freeze(["ranged"]);

/** Is this check a Strike the Bulwark Line's question is put to? */
export function bulwarkAsked({ type = "", attackMode = "", lines = 0 } = {}) {
  return lower(type) === "attack" && BULWARK_MODES.includes(lower(attackMode)) && Number(lines) > 0;
}

/**
 * The cover as the attack roll's row. Lesser cover is +2 DB; "standard cover
 * (+4 DB) if the target already has lesser cover" is +2 more than that target
 * already has. Either way the attack is 2 worse, and never more however many
 * Bulwark Lines it crosses. Untyped, so no other penalty swallows it.
 */
export const BULWARK_ROW = Object.freeze({ label: "Bulwark Line (cover)", value: -2, type: "untyped" });

/** The label a wall's Region record carries for this spell. */
export const BULWARK_LABEL = "Bulwark Line";

/** How many Bulwark Lines these Region wall records name. */
export function bulwarkLinesAmong(records) {
  return Array.from(records ?? []).filter((r) => lower(r?.label) === lower(BULWARK_LABEL)).length;
}

/* ---- Interposing Veil ---- */

export const VEIL = Object.freeze({ bonus: 2, bonusMax: 4, rangeFeet: 15, rangeStepFeet: 15, rangeMaxFeet: 60, rangeStepPP: 2 });

/** The DB bonus with the +4 PP warp's total folded in ("+1 (max +4)"). */
export const veilBonus = (warpBonus = 0) => Math.min(VEIL.bonusMax, VEIL.bonus + Math.max(0, whole(warpBonus)));

/** How many times the range warp must be bought to reach `feet`; null beyond 60 feet. */
export function veilRangeSteps(feet) {
  const d = Number(feet);
  if (!Number.isFinite(d) || d <= VEIL.rangeFeet) return 0;
  if (d > VEIL.rangeMaxFeet) return null;
  return Math.ceil((d - VEIL.rangeFeet) / VEIL.rangeStepFeet);
}

/** The least PP a cast that reaches `feet` costs; null when nothing reaches. */
export function veilPPNeeded(feet, ppCost = 2) {
  const steps = veilRangeSteps(feet);
  return steps === null ? null : whole(ppCost) + steps * VEIL.rangeStepPP;
}

/**
 * Why Interposing Veil is not offered against this attack, or null. Pure over
 * the facts.
 *
 * @param {object} facts
 * @param {number} facts.pp the caster's PP
 * @param {number} facts.ppCost the spell's
 * @param {number|null} facts.feet from the caster to the attacked ally (null: not measured)
 * @param {string} facts.blocked the spell's own cast refusal, or ""
 */
export function veilRefusal({ pp = 0, ppCost = 2, feet = null, blocked = "" } = {}) {
  if (blocked) return String(blocked);
  const need = veilPPNeeded(feet === null ? 0 : feet, ppCost);
  if (need === null) return `beyond ${VEIL.rangeMaxFeet} feet`;
  if (Number(pp) < need) return `needs ${need} PP`;
  return null;
}

/** The line the offer shows about range, or "". */
export function veilRangeLine(feet) {
  const steps = veilRangeSteps(feet);
  if (!steps) return "";
  return `Your ally is ${whole(feet)} feet away: take the range warp for ${VEIL.rangeFeet + steps * VEIL.rangeStepFeet} feet (+${steps * VEIL.rangeStepPP} PP).`;
}

/* ---- Siegehammer ---- */

export const SIEGE = Object.freeze({ dice: 6, die: 10, ignoresDR: 5, ignoresMax: 15 });

/** The DR ignored with the +4 PP warp's total folded in ("by 5 (max 15)"). */
export const siegeIgnoredDR = (warpBonus = 0) => Math.min(SIEGE.ignoresMax, SIEGE.ignoresDR + Math.max(0, whole(warpBonus)));

/** The damage dice with the +2 PP warp's dice folded in ("6d10", "2d10" → "8d10"). */
export function siegeDamageFormula(warpDice = "") {
  const m = /^\s*(\d+)\s*d\s*(\d+)\s*$/i.exec(String(warpDice ?? ""));
  const extra = m && Number(m[2]) === SIEGE.die ? Number(m[1]) : 0;
  return `${SIEGE.dice + extra}d${SIEGE.die}`;
}

/** The degrees on which a cast goes off. */
const CAST_DEGREES = Object.freeze(["success", "critical", "heroic"]);
/** The cast's own word (`cast`) where it gives one; its degree otherwise. */
export const castWentOff = (result) => (typeof result?.cast === "boolean" ? result.cast : CAST_DEGREES.includes(lower(result?.degree?.key ?? result?.degree)));

/* ------------------------------------------------------------------ */
/* Workflow                                                            */
/* ------------------------------------------------------------------ */

const S = () => B6_SHARED;
const h = () => S().helpers();
const esc = (v) => S().esc(v);

function effect9(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID][FLAG9] = true;
  return e;
}

const spellOf = (actor, name) => Array.from(actor?.items ?? []).find((i) => isSpellNamed(i, name)) ?? null;

/* ---- Armour Lock: the cast refused for a target out of armour (the caster's own targets) ---- */

export async function armourLockCastRefusal({ actor, spell } = {}) {
  if (!actor || !isSpellNamed(spell, "Armour Lock")) return "";
  const targets = Array.from(globalThis.game?.user?.targets ?? []).map((t) => t?.actor).filter(Boolean);
  return armourLockRefusalFor(targets.map((a) => ({ name: a.name, items: Array.from(a.items ?? []) })));
}

/**
 * …and again once the cast's targets are final (0.13.2; TRG Prime 3.721.25, Graham: "Yes please"): the refusal above
 * is asked before the cast's own target picker and cannot see a target changed there.
 */
export function armourLockTargetRefusal({ spell, targets } = {}) {
  if (!isSpellNamed(spell, "Armour Lock")) return "";
  return armourLockRefusalFor(Array.from(targets ?? []).filter(Boolean).map((a) => ({ name: a.name, items: Array.from(a.items ?? []) })));
}

/* ---- Bulwark Line: the cover, asked of the attacker ---- */

function bulwarkLinesOnScene() {
  const regions = Array.from(globalThis.canvas?.scene?.regions ?? []);
  return bulwarkLinesAmong(regions.map((r) => r.getFlag?.(SYSTEM_ID, "wallSpell")).filter(Boolean));
}

export const B9_CHECK_REACTIONS = Object.freeze({
  /** A missile or thrown weapon Strike while a Bulwark Line stands on the scene: does it cross? */
  "eos-bulwark-line": {
    async before(ctx = {}) {
      const lines = bulwarkLinesOnScene();
      if (!ctx.actor || !bulwarkAsked({ type: ctx.type, attackMode: ctx.check?.attackMode ?? ctx.attackMode, lines })) return null;
      const victim = await S().targetOfCheck(ctx);
      const whom = victim && victim !== ctx.actor ? esc(victim.name) : "the target";
      const { DialogV2 } = globalThis.foundry.applications.api;
      const answer = await DialogV2.wait({
        window: { title: `Bulwark Line — ${ctx.actor.name}` },
        content: `<p>A <strong>Bulwark Line</strong> stands on the scene.</p>`
          + `<p>Does this attack cross it on its way to ${whom}? If so the target has lesser cover (+2 DB), or standard cover (+4 DB) if it already has lesser cover from something else: −2 on this attack roll either way.</p>`
          + `<p class="hint">Answer No if the line between you does not cross the barrier, or if the target already has standard cover or better.</p>`,
        buttons: [
          { action: "yes", label: "It crosses: −2" },
          { action: "no", label: "No", default: true }
        ],
        rejectClose: false
      }).catch(() => null);
      if (answer !== "yes") return null;
      return { modifiers: [{ ...BULWARK_ROW }], line: `<strong>Bulwark Line</strong>: the attack crosses the barrier — cover for ${whom}, −2 on the attack roll.` };
    }
  }
});

/* ---- Interposing Veil: offered before the attack is rolled ---- */

/** Cast the spell on the attacked ally and lay its one-attack bonus. Runs on the caster's client. */
async function castInterposingVeil(caster, spell, attack = {}) {
  const doc = attack.protectedUuid ? await globalThis.fromUuid(attack.protectedUuid) : null;
  const ally = doc?.actor ?? doc ?? null;
  const token = ally ? S().tokenOf(ally) : null;
  if (!ally || !token) { S().warn("Interposing Veil: the attacked ally has no token on this scene."); return null; }
  // Which range warp reaches, said before the warps are chosen (the offer's own text cannot measure).
  const feet = Number.isFinite(Number(attack.allyDistance)) && attack.allyDistance !== null && attack.allyDistance !== undefined
    ? Number(attack.allyDistance) : await Promise.resolve(h().distanceBetween(S().tokenOf(caster), token)).catch(() => null);
  const reach = veilRangeLine(feet);
  if (reach) globalThis.ui?.notifications?.info(`Interposing Veil: ${reach}`);
  const result = await h().castAsReaction(caster, spell, [token.id]);
  if (!castWentOff(result) || result?.refunded) return result ?? null;
  const bonus = veilBonus(result?.warpMods?.bonusValue);
  const from = String(attack.attackerUuid ?? "").trim();
  await h().createEffectsOn(ally, [effect9(`Interposing Veil: +${bonus} DB against this attack`, {
    system: {
      statBonuses: [{ target: "defence", type: "status", value: bonus, label: "Interposing Veil" }],
      // "Against the triggering attack … dissipates immediately after the attack is resolved."
      oneAttack: from ? { against: "weapon", fromUuids: [from] } : { against: "weapon" }
    },
    // Should the attack never be rolled, it does not outlast the caster's next turn.
    expiry: S().untilStartOfNextTurn(caster), img: "icons/svg/shield.svg"
  })]);
  await S().card(caster, "Interposing Veil", [`${esc(ally.name)} has a <strong>+${bonus} status bonus to DB</strong> against this attack.`]);
  return result;
}

export const INTERPOSING_VEIL = "Interposing Veil";

let CORE_AVAILABILITY = null;
/**
 * The core's own "may this spell be cast today" (unprepared, cantrips only, …), loaded once: an offer's
 * `requires` is asked synchronously. Until it lands the offer is made and the cast itself refuses.
 */
export function preloadBlock9() {
  if (CORE_AVAILABILITY) return;
  S().core("magic/spell-availability.mjs").then((m) => { CORE_AVAILABILITY = m; }).catch(() => null);
}

/** The offer, in the core's own shape (3.721.24, G3). */
export const INTERPOSING_VEIL_OFFER = Object.freeze({
  label: "Interposing Veil",
  summary: "Cast with your reaction: a +2 status bonus to your ally's DB against this attack (+1 for each +4 PP warp, to +4). "
    + "15 feet; the range warp reaches 30, 45 or 60. Spends your reaction and its PP.",
  against: "weapon",
  forAlly: true,
  protects: true,
  rangedOnly: true,
  reachFeet: VEIL.rangeMaxFeet,
  find: (actor) => spellOf(actor, INTERPOSING_VEIL),
  requires: (actor, item, event) => veilRefusal({
    pp: Number(actor?.system?.resources?.pp?.value ?? 0),
    ppCost: Number(item?.system?.ppCost ?? VEIL.bonus),
    feet: Number.isFinite(Number(event?.allyDistance)) && event?.allyDistance !== null ? Number(event.allyDistance) : null,
    blocked: CORE_AVAILABILITY?.spellCastBlocked?.(item) || ""
  }),
  use: (actor, item, attack) => castInterposingVeil(actor, item, attack)
});

/* ---- Siegehammer: the card the GM applies the damage from ---- */

/** A cast of Siegehammer from the sheet: the core's cast, then the attack total, the damage and the DR ignored. */
export async function siegehammerPrelude({ actor, spell } = {}) {
  if (!actor || !isSpellNamed(spell, "Siegehammer")) return null;
  // Bare: the core's own cast (its dialog, check, PP and AP). A prelude's own call does not meet the prelude again.
  const result = await h().castSpell(actor, spell);
  if (castWentOff(result) && !result?.refunded) await siegehammerCard(actor, result);
  return { handled: true, result: result ?? null };
}

async function siegehammerCard(actor, result) {
  const formula = siegeDamageFormula(result?.warpMods?.damageDice);
  const ignored = siegeIgnoredDR(result?.warpMods?.bonusValue);
  const perDie = await h().spellDamagePerDieBonus(actor, { type: "force", dice: formula, traits: ["attack", "force", "invocation"] }).catch(() => null);
  const full = perDie?.total ? `${formula} + ${perDie.total}` : formula;
  const roll = await new globalThis.Roll(full).evaluate();
  const attack = result?.check?.outcome?.total ?? result?.check?.total ?? null;
  const lines = [];
  if (attack !== null && attack !== undefined) lines.push(`Spell attack: <strong>${whole(attack)}</strong>, against the object's defence as the GM sets it.`);
  lines.push(`On a hit: <strong>${roll.total} force damage</strong> (${esc(full)}${perDie?.text ? `; ${esc(perDie.text)}` : ""}), ignoring the first <strong>${ignored}</strong> points of the target's DR.`);
  lines.push("An unattended object or a section of a structure only. The GM applies the damage under the rules for objects and structures.");
  await S().card(actor, "Siegehammer", lines);
}
