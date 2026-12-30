/**
 * Echoes of Steel Block 3 — the Beastwalker's and the Berserker's class
 * abilities (Chapter 3) and the Shifting (Meditation) action (Chapter 4).
 *
 * AS RULED BY GRAHAM, 30 November 2026 (docs/…RULINGS_2026-11-30_BLOCK3.md):
 *   - Focus and the Shifting wait both limit Animal Shift and Natural Aspect.
 *   - Animal Shift is warped as an innate spell is: by character level.
 *   - The Shifting result sets the AP cost of both abilities.
 *   - A Shifting Failure costs 2 AP and nothing more.
 *   - Natural Fighter applies in any Animal form, not under Natural Aspect.
 *   - Pain Resistance's "encumbrance penalty" is the Armour Check Penalty.
 *   - Careless Strike's bonus is untyped.
 *
 * WHAT THE CORE DOES, AND IS LEFT TO DO: the form itself. Animal Shift hands
 * the core a copy of its own Shape Of The Animal, set up as the ability says
 * (one base form, 1 hour, the cost the Shifting check gave), and the core
 * casts it as it casts any innate spell.
 *
 * Imports nothing from the system; helpers come from
 * game.trgPrime.modules.helpers at call time.
 */
import { BOOK_B3 } from "./block3-text.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
/** On the actor: when each shifting ability may next be used ({key: {until} | {prep: true}}). */
/** The module's socket (module.json declares it), and this block's one message. */
export const SOCKET_B3 = `module.${MODULE_ID}`;
const TURN_BEGAN = "b3TurnBegan";
export const SHIFT_LOCK_FLAG = "shiftLocks";
/** On the actor: the wait a running shift will leave when it ends ({key: seconds}). */
export const SHIFT_WAIT_FLAG = "shiftWaits";
/** On the Animal Shift item: the base form chosen at 1st level. */
export const SHAPE_FLAG = "animalShape";
/** On an effect this file makes: which ability made it. */
export const SOURCE_FLAG = "classAbility";
/** On a Natural Aspect effect: the ids of the items it lent. */
export const LENT_FLAG = "lentItems";
export const FORM_SPELL = "Shape Of The Animal";
export const SHAPES = Object.freeze(["Agile", "Brawn"]);

const text = (list) => (list ?? []).join("\n\n");
const NO_EFFECT = "No effect.";

/** Shifting, as a skill action. Rolled from Animal Shift and Natural Aspect, never by itself. */
export const SHIFTING_ACTION = Object.freeze({
  key: "shifting",
  name: "Shifting",
  skills: ["meditation"],
  traits: "Concentrate, Flourish, Mental",
  apCost: "Varies",
  checkType: "skill",
  against: "selfLevelDC",
  outcomesApplied: true,
  requirements: "You are using Animal Shift or Natural Aspect (press Use on the ability), or casting a Wild Shape form with the Shifting & Druids option on.",
  outcomes: {
    heroic: "",
    critical: BOOK_B3.shifting.outcomes.critical,
    success: BOOK_B3.shifting.outcomes.success,
    partial: BOOK_B3.shifting.outcomes.partial,
    failure: BOOK_B3.shifting.outcomes.failure,
    fumble: BOOK_B3.shifting.outcomes.fumble,
    blunder: ""
  },
  description: text(BOOK_B3.shifting.description)
});

/* ------------------------------------------------------------------ */
/* Pure decisions                                                       */
/* ------------------------------------------------------------------ */

/** The Shifting row a degree reads: Heroic as Critical, Blunder as Fumble. */
export function shiftingRow(degree) {
  return { heroic: "critical", blunder: "fumble" }[degree] ?? degree;
}

/**
 * What a Shifting result means for the ability it was rolled for.
 *   ap          the cost: "1 AP" on a Critical or Success, "2 AP" otherwise
 *   transforms  whether the ability takes effect
 *   wait        seconds after it ENDS before it may be used again
 *   prepLock    locked until the next daily preparation (Fumble)
 *   spendsFocus the Focus use is spent only when the ability takes effect
 */
export function shiftingResult(degree) {
  const row = shiftingRow(degree);
  if (row === "critical") return { row, ap: 1, transforms: true, wait: 600, prepLock: false, spendsFocus: true };
  if (row === "success") return { row, ap: 1, transforms: true, wait: 3600, prepLock: false, spendsFocus: true };
  if (row === "partial") return { row, ap: 2, transforms: true, wait: 3600, prepLock: false, spendsFocus: true };
  if (row === "fumble") return { row, ap: 2, transforms: false, wait: 0, prepLock: true, spendsFocus: false };
  return { row: "failure", ap: 2, transforms: false, wait: 0, prepLock: false, spendsFocus: false };
}

/** Why a shifting ability cannot be used now, or null. */
export function shiftLockRefusal(lock, worldTime) {
  if (!lock) return null;
  if (lock.prep) return "you cannot attempt it again until after your next daily preparation";
  const left = Number(lock.until ?? 0) - Number(worldTime ?? 0);
  if (left <= 0) return null;
  const minutes = Math.ceil(left / 60);
  return `you may use it again in ${minutes} minute${minutes === 1 ? "" : "s"}`;
}

/** The locks a daily preparation leaves: the Fumble's go, a running wait stays. */
export function locksAfterPreparation(locks) {
  return Object.fromEntries(Object.entries(locks ?? {}).filter(([, lock]) => !lock?.prep));
}

/** "An innate spell cannot be cast above your level": the allowance that lets the PP 4 form be taken from 1st level. */
export function formAllowance(basePP, level) {
  return Math.max(0, Math.trunc(Number(basePP) || 0) - Math.max(1, Math.trunc(Number(level) || 1)));
}

/**
 * The core's Shape Of The Animal, set up as Animal Shift says: the one base
 * form chosen at 1st level, lasting 1 hour, at the cost the Shifting check
 * gave. The warping options stay (ruled: warped by character level), bar the
 * one that buys a longer duration, which the ability already gives.
 */
export function animalShiftSpell(spellData, shape, ap) {
  const data = JSON.parse(JSON.stringify(spellData ?? {}));
  const system = data.system ?? (data.system = {});
  const parse = (v) => { try { return Array.isArray(v) ? v : JSON.parse(v || "[]"); } catch { return []; } };
  const options = parse(system.apOptions).filter((o) => String(o?.label ?? "").trim().toLowerCase().startsWith(String(shape).toLowerCase()));
  if (!options.length) return null;
  // The core keeps both lists as arrays; an older copy kept as text is handed back as text.
  const shaped = (was, list) => (typeof was === "string" ? JSON.stringify(list) : list);
  system.apOptions = shaped(system.apOptions, options.map((o) => ({ ...o, ap: Number(ap) })));
  system.castAP = Number(ap);
  system.duration = "1 hour (D)";
  system.warps = shaped(system.warps, parse(system.warps).filter((w) => !w?.mods?.durationText));
  const traits = String(system.traits ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  // Concentrate, as the ability. NOT Focus: the ability holds the Focus use, and the core
  // would count a Focus innate spell's own single use against this unsaved copy and refuse it.
  for (const t of ["Concentrate"]) if (!traits.some((x) => x.toLowerCase() === t.toLowerCase())) traits.push(t);
  const kept = traits.filter((t) => t.toLowerCase() !== "focus");
  traits.length = 0; traits.push(...kept);
  system.traits = traits.join(", ");
  data.name = `Animal Shift (${shape})`;
  return data;
}

/**
 * Whether a creature is in an Animal Shift form: it carries both traits a form
 * grants. Block 7 (Beast Shift, Graham 4 December 2026): Animal Shift may take
 * Shape Of The Beast's form, whose traits are Beast and Polymorph.
 */
export function inAnimalForm(grantedTraits) {
  const traits = Array.from(grantedTraits ?? []).map((t) => String(t).trim().toLowerCase());
  return (traits.includes("animal") || traits.includes("beast")) && traits.includes("polymorph");
}

/* ------------------------------------------------------------------ */
/* Shifting & Druids (0.21.0)                                            */
/* ------------------------------------------------------------------ */

/**
 * SHIFTING & DRUIDS, an optional rule in a text box of Chapter 4: "You may
 * wish to use the Shifting (Meditation) action for Druids when they use their
 * Wildshape ability. If this is the case, then the Druid is no longer
 * restricted to how many times per day that they can use the ability but
 * instead adheres to the guidelines above."
 *
 * Graham, 11 December 2026: "I would like an option for this to be turned on
 * or off however in settings (with the default being off)."
 *
 * With it on, casting a Wild Shape form (Shape Of The Animal, or the
 * Humanoid, Plant, Elemental or Wyrm form a Wild Shape feat unlocks) rolls the
 * Shifting check first, and the check decides, as for the Beastwalker:
 * 1 or 2 AP, whether the form is taken, and how long after it ends Wild Shape
 * may be used again (10 minutes on a Critical, 1 hour otherwise; a Fumble
 * until the next daily preparation). No daily use is spent.
 */
export const SETTING_DRUID_SHIFTING = "shiftingAndDruids";

/** The five spells Wild Shape takes a form through (the core's pool and its four members). */
export const WILD_SHAPE_FORMS = Object.freeze([
  "shape of the animal", "shape of the humanoid", "shape of the plant", "shape of the elemental", "shape of the wyrm"
]);

/** The core's ability, by name. */
export const WILD_SHAPE_NAME = "wild shape";

/** Wild Shape's one wait and lock: every form is the same ability. */
export const WILD_SHAPE_KEY = "wildShape";

const lower = (v) => String(v ?? "").trim().toLowerCase();

/**
 * Is this cast a Druid using Wild Shape, under the option? The form spell as an
 * innate spell, on a creature that has the Wild Shape ability, and not the
 * copy this module casts once the check is made.
 */
export function isWildShapeCast({ enabled = false, spell = null, itemNames = [] } = {}) {
  if (enabled !== true || !spell || spell.type !== "spell") return false;
  if (spell.system?.innate !== true) return false;
  if (spell.flags?.[SYSTEM_ID]?.innateOnce) return false;
  if (!WILD_SHAPE_FORMS.includes(lower(spell.name))) return false;
  return Array.from(itemNames ?? []).some((n) => lower(n) === WILD_SHAPE_NAME);
}

/**
 * The form spell to cast once the check is made: the Druid's own spell as it
 * stands (its warps, its tradition, the duration Wild Shape gives it), at the
 * AP the check gave.
 *
 * ITS NAME CARRIES "(Shifting)". The core finds Wild Shape's daily pool by
 * the form spell's exact name, so a copy named "Shape Of The Plant" would
 * still count, and spend, the Druid's daily uses. The name still begins
 * "Shape Of The", which is how the core reads that a creature is in a form.
 */
export function wildShapeCopy(spellData, ap) {
  const data = JSON.parse(JSON.stringify(spellData ?? {}));
  delete data._id;
  const system = data.system ?? (data.system = {});
  const parse = (v) => { try { return Array.isArray(v) ? v : JSON.parse(v || "[]"); } catch { return []; } };
  const shaped = (was, list) => (typeof was === "string" ? JSON.stringify(list) : list);
  const options = parse(system.apOptions);
  if (options.length) system.apOptions = shaped(system.apOptions, options.map((o) => ({ ...o, ap: Number(ap) })));
  system.castAP = Number(ap);
  // NOT FOCUS, as for Animal Shift: the core's Wild Shape button gives the
  // form spell the Focus trait, and the core counts a Focus innate spell with
  // no count of its own as one use, so the unsaved copy would read as spent
  // and be refused (found in the live test, 11 December 2026).
  system.traits = String(system.traits ?? "").split(",").map((t) => t.trim()).filter((t) => t && t.toLowerCase() !== "focus").join(", ");
  data.name = `${String(data.name ?? "").replace(/\s*\(Shifting\)$/i, "")} (Shifting)`;
  return data;
}

/** In any form: a granted Polymorph trait (every Shape spell lays one). */
export function inPolymorphForm(grantedTraits) {
  return Array.from(grantedTraits ?? []).some((t) => lower(t) === "polymorph");
}

/** The cast that put a creature in its present form. */
export function polymorphCastId(effects) {
  for (const e of Array.from(effects ?? [])) {
    const f = e?.flags?.[SYSTEM_ID] ?? {};
    if (e?.disabled !== true && inPolymorphForm(f.grantedTraits) && f.castId) return String(f.castId);
  }
  return null;
}

/** Beast Shift: the spell and its forms (Shape Of The Beast's own option labels). */
export const BEAST_SPELL = "Shape Of The Beast";
export const BEAST_SHAPES = Object.freeze(["Predator", "Brawn"]);

/** The cast that put a creature in its Animal form: the cast id on the effect granting both traits. */
export function formCastId(effects) {
  for (const e of Array.from(effects ?? [])) {
    const f = e?.flags?.[SYSTEM_ID] ?? {};
    if (e?.disabled !== true && inAnimalForm(f.grantedTraits) && f.castId) return String(f.castId);
  }
  return null;
}

/** Every effect one cast laid, by id (a form ended by removing one part ends whole). */
export function effectIdsOfCast(effects, castId) {
  if (!castId) return [];
  return Array.from(effects ?? []).filter((e) => String(e?.flags?.[SYSTEM_ID]?.castId ?? "") === String(castId)).map((e) => e.id ?? e._id);
}

/**
 * Whether worn armour has an Armour Check Penalty (a shield is carried, not worn).
 * The core's figure, after quality, Lightweight, material and feats: an item
 * keeps its printed one (0.22.12: Lightweight Full Leather, -1 printed, 0 worn).
 * A core before 3.721.134 has no such figure, and the printed ones are read.
 */
export function hinderedByArmour(actor) {
  const worn = actor?.system?.combat?.acp?.armour;
  return Number.isFinite(worn) ? worn > 0 : wearsAcpArmour(actor?.items);
}

/** The same from the printed figures alone. */
export function wearsAcpArmour(items) {
  return Array.from(items ?? []).some((i) => (i?.type === "armor" || i?.type === "armour") && Boolean(i.system?.equipped) && Math.abs(Number(i.system?.penalty) || 0) > 0);
}

/** Pain Resistance: "a base natural DR equal to your Wisdom ability score (minimum 1)". */
export function painResistanceDR(wisdom) {
  return Math.max(1, Math.trunc(Number(wisdom) || 0));
}

/** Natural Aspect's benefits. `pack` and `name` say what is lent; `{size}` is the creature's size. */
export const ASPECTS = Object.freeze([
  { key: "bite", group: "Natural Attack", label: "Bite", lend: { pack: "companions", name: "Bite ({size})" } },
  { key: "claw", group: "Natural Attack", label: "Claws", lend: { pack: "companions", name: "Claws ({size})" } },
  { key: "scent", group: "Heightened Senses", label: "Scent", lend: { pack: "abilities", name: "Scent" } },
  { key: "nightvision", group: "Heightened Senses", label: "Nightvision", lend: { pack: "abilities", name: "Nightvision" } },
  { key: "climb", group: "Enhanced Mobility", label: "Climb 20 ft.", movement: { key: "climb", feet: 20 } },
  { key: "burrow", group: "Enhanced Mobility", label: "Burrow 15 ft.", movement: { key: "burrow", feet: 15 } },
  { key: "swim", group: "Enhanced Mobility", label: "Swim 30 ft.", movement: { key: "swim", feet: 30 } }
]);

/** The name of the natural attack for a size ("Bite (Medium)"). */
export function sizedName(pattern, size) {
  const s = String(size ?? "medium").trim().toLowerCase() || "medium";
  return String(pattern).replace("{size}", s.charAt(0).toUpperCase() + s.slice(1));
}

/** The movement an aspect lends, as the item the core derives a speed from. */
export function movementItem(aspect) {
  return {
    name: `Natural Aspect: ${aspect.label}`, type: "ability", img: "icons/svg/wingfoot.svg",
    system: { description: `${aspect.label} Granted by Natural Aspect for 10 minutes.` },
    flags: { [SYSTEM_ID]: { creatureAbility: { derives: { movement: { key: aspect.movement.key, feet: aspect.movement.feet } } } } }
  };
}

/** Careless Strike: your class bonus on attacks (untyped), and as much off your DB, until your next turn begins. */
export function carelessStrikeEffect(classBonus, expiry) {
  const n = Math.max(0, Math.trunc(Number(classBonus) || 0));
  return {
    name: `Careless Strike (+${n} attack, −${n} DB)`,
    img: "icons/svg/sword.svg",
    description: `Careless Strike: +${n} to all attacks and −${n} to DB until the beginning of your next turn.`,
    changes: [],
    flags: {
      [SYSTEM_ID]: {
        conditionals: [{ kind: "modifier", value: n, type: "untyped", label: "Careless Strike", scope: "All attacks", auto: true, when: { checkTypes: ["attack"] } }],
        statBonuses: [{ target: "defence", type: "untyped", value: -n, label: "Careless Strike" }],
        ...(expiry?.system ?? {})
      },
      [MODULE_ID]: { [SOURCE_FLAG]: "carelessStrike", ...(expiry?.module ?? {}) }
    }
  };
}

/** Who answers a turn-start offer: the first connected player who owns the actor, else the acting GM. */
export function offerUserId(users, ownerIds, activeGMId) {
  const player = Array.from(users ?? []).filter((u) => u.active && !u.isGM && ownerIds.includes(u.id)).sort((a, b) => String(a.id).localeCompare(String(b.id)))[0];
  return player?.id ?? activeGMId ?? null;
}

/* ------------------------------------------------------------------ */
/* Foundry-facing                                                       */
/* ------------------------------------------------------------------ */

function helpers() {
  const h = globalThis.game?.trgPrime?.modules?.helpers;
  if (!h) throw new Error("Echoes of Steel: TRG Prime's module helpers are not available.");
  return h;
}
const worldTime = () => Number(globalThis.game?.time?.worldTime ?? 0);
const isActingGM = () => Boolean(globalThis.game?.users?.activeGM?.isSelf);
const warn = (t) => { globalThis.ui?.notifications?.warn(t); return false; };
const owned = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && String(i.name).trim().toLowerCase() === name.toLowerCase()) ?? null;
// The core derives the traits a form grants as a comma list.
const grantedTraits = (actor) => { const t = actor?.system?.details?.grantedTraits ?? []; return Array.isArray(t) ? t : String(t).split(","); };

function combatFor(actor) {
  const combat = globalThis.game?.combat;
  if (!combat?.started) return null;
  return Array.from(combat.combatants ?? []).some((c) => c.actor === actor || c.actorId === actor?.id) ? combat : null;
}

function hasUse(item) {
  const { itemUsesMax, itemUsesRemaining } = helpers();
  const max = itemUsesMax(item);
  if (max === null || max === Infinity) return true;
  return itemUsesRemaining(item) > 0;
}

async function spendUse(item) {
  const { itemUsesMax, itemUsesRemaining } = helpers();
  const max = itemUsesMax(item);
  if (max === null || max === Infinity) return;
  await item.update({ "system.usesValue": Math.max(0, itemUsesRemaining(item) - 1) });
}

async function spendAP(actor, ap) {
  if (!combatFor(actor) || ap <= 0) return;
  const have = Number(actor.system.resources?.ap?.value ?? 0);
  await actor.update({ "system.resources.ap.value": Math.max(0, have - ap) });
}

/** Write a flag object WHOLE: Foundry merges objects, so a key left out of a plain setFlag would stay. */
async function replaceFlag(actor, flag, value) {
  await actor.unsetFlag(MODULE_ID, flag);
  if (value && Object.keys(value).length) await actor.setFlag(MODULE_ID, flag, value);
}

async function setLock(actor, key, lock) {
  const all = { ...(actor.getFlag(MODULE_ID, SHIFT_LOCK_FLAG) ?? {}) };
  if (lock) all[key] = lock; else delete all[key];
  await replaceFlag(actor, SHIFT_LOCK_FLAG, all);
}

async function setWait(actor, key, seconds, castId = null) {
  const all = { ...(actor.getFlag(MODULE_ID, SHIFT_WAIT_FLAG) ?? {}) };
  if (seconds) all[key] = castId ? { seconds, castId } : { seconds }; else delete all[key];
  await replaceFlag(actor, SHIFT_WAIT_FLAG, all);
}

async function packDoc(packName, docName) {
  const pack = globalThis.game.packs.get(`${SYSTEM_ID}.${packName}`);
  const index = pack ? await pack.getIndex() : null;
  const entry = index ? Array.from(index.values()).find((d) => String(d.name).trim().toLowerCase() === docName.toLowerCase()) : null;
  return entry ? pack.getDocument(entry._id) : null;
}

/** Marks the lines of a shift that took effect (one that did not spends nothing). */
const taken = (lines) => Object.assign(lines, { taken: true });

/** A Shifting check in flight: actor uuid → what it is for. The hook picks it up. */
const PENDING = new Map();

async function chooseShape(item) {
  const kept = item.getFlag(MODULE_ID, SHAPE_FLAG);
  if (SHAPES.includes(kept)) return kept;
  const DialogV2 = foundry.applications.api.DialogV2;
  const picked = await DialogV2.wait({
    window: { title: "Animal Shift — your shape" },
    content: "<p>\"You must select either the Agile or Brawn shape when you gain this ability.\" The choice is kept.</p><p><strong>Agile:</strong> Str +1, Dex +2, Speed 35 ft., DR 1.<br><strong>Brawn:</strong> Str +2, Speed 25 ft., DR 2.</p>",
    buttons: SHAPES.map((s, i) => ({ action: s, label: s, default: i === 0 })),
    rejectClose: false
  });
  if (!SHAPES.includes(picked)) return null;
  await item.setFlag(MODULE_ID, SHAPE_FLAG, picked);
  return picked;
}

/** The gate both shifting abilities share, then the Shifting check itself. */
async function beginShift(actor, item, key, label, beast = "") {
  const refusal = shiftLockRefusal((actor.getFlag(MODULE_ID, SHIFT_LOCK_FLAG) ?? {})[key], worldTime());
  if (refusal) return warn(`${label}: ${refusal}.`);
  if ((actor.getFlag(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[key]) return warn(`${label}: it is already in effect.`);
  if (!hasUse(item)) return warn(`${label}: expended — Refocus restores it.`);
  if (combatFor(actor) && Number(actor.system.resources?.ap?.value ?? 0) < 2) return warn(`${label}: keep 2 AP for it — the Shifting check decides whether it costs 1 or 2.`);
  PENDING.set(actor.uuid, { key, itemId: item.id, label, beast });
  try {
    await helpers().resolveAction(actor, SHIFTING_ACTION, { invokedSkillKey: "meditation" });
  } finally {
    // The hook has run by now if a degree came; a cancelled dialog leaves nothing behind.
    setTimeout(() => { if (PENDING.get(actor.uuid)?.itemId === item.id) PENDING.delete(actor.uuid); }, 15000);
  }
  return true;
}

/** Beast Shift: the beast's form this time, or "" for the animal's; null when cancelled. */
async function chooseBeastForm(actor) {
  if (!Array.from(actor?.items ?? []).some((i) => i.type === "feat" && String(i.name).trim().toLowerCase() === "beast shift")) return "";
  const DialogV2 = foundry.applications.api.DialogV2;
  const picked = await DialogV2.wait({
    window: { title: "Animal Shift — Beast Shift" },
    content: "<p><strong>Beast Shift</strong>: \"You may use your Animal Shift ability to transform into a beast as if using the Shape of the Beast spell.\"</p><p>Take your animal shape, or a beast's?</p>",
    buttons: [{ action: "animal", label: "Animal (your shape)", default: true }, ...BEAST_SHAPES.map((s) => ({ action: s, label: `Beast: ${s}` }))],
    rejectClose: false
  });
  if (!picked) return null;
  return picked === "animal" ? "" : picked;
}

export const BLOCK3_AUTOMATIONS = Object.freeze({
  "animal shift": {
    // The use is spent only when the ability takes effect (a Shifting Failure spends none).
    ownsFocusUse: true,
    hint: "Shifting (Meditation) check, then Shape Of The Animal as an innate spell in your chosen shape for 1 hour. Spends its Focus use.",
    async use(actor, item) {
      if (inAnimalForm(grantedTraits(actor))) return warn("Animal Shift: you are already in an animal form. End the form from your Effects to revert.");
      const beast = await chooseBeastForm(actor);
      if (beast === null) return false;
      if (!beast && !(await chooseShape(item))) return false;
      return beginShift(actor, item, "animalShift", "Animal Shift", beast);
    }
  },
  "natural aspect": {
    // The use is spent only when the ability takes effect (a Shifting Failure spends none).
    ownsFocusUse: true,
    hint: "Shifting (Meditation) check, then one animal trait for 10 minutes. Spends its Focus use.",
    async use(actor, item) {
      if (inAnimalForm(grantedTraits(actor))) return warn("Natural Aspect: you must be in your own form.");
      return beginShift(actor, item, "naturalAspect", "Natural Aspect");
    }
  },
  "careless strike": {
    hint: "Until your next turn begins: your class bonus on all attacks, and as much off your DB.",
    async use(actor) { return applyCarelessStrike(actor); }
  }
});

/** trgPrimeActionAttempt: Shifting is rolled from its two abilities only. */
export function onActionAttemptB3({ actor, action } = {}) {
  if (String(action?.key ?? "") !== "shifting" || !actor) return true;
  if (PENDING.has(actor.uuid)) return true;
  return warn("Shifting is rolled from Animal Shift or Natural Aspect (press Use on the ability), or by casting a Wild Shape form when the Shifting & Druids option is on.");
}

/**
 * What a later block adds to Natural Aspect's chooser (Block 8's Wildling: "you may choose from its normal options or
 * select one of the following additional manifestations"). `extraAspects(actor)` answers `[{ key, group, label }]`;
 * `manifest(actor, aspect)` answers the effect it lays (`{ name, description, module, conditionals, line }`) or null.
 */
export const B3_EXT = { extraAspects: null, manifest: null };

/** The aspects offered to this creature: Natural Aspect's own, then any a later block adds. */
export function aspectsFor(extra = []) {
  return [...ASPECTS, ...Array.from(extra ?? []).filter((a) => a?.key && !ASPECTS.some((x) => x.key === a.key)).map((a) => ({ ...a, extension: true }))];
}

async function chooseAspect(actor) {
  const DialogV2 = foundry.applications.api.DialogV2;
  const ALL = aspectsFor(B3_EXT.extraAspects?.(actor) ?? []);
  const groups = [...new Set(ALL.map((a) => a.group))];
  const options = groups.map((g) => `<optgroup label="${g}">${ALL.filter((a) => a.group === g).map((a) => `<option value="${a.key}">${a.label}</option>`).join("")}</optgroup>`).join("");
  const key = await DialogV2.prompt({
    window: { title: "Natural Aspect — the trait you call on" },
    content: `<p>You gain one of these for 10 minutes.</p><div class="form-group"><label>Benefit</label><select name="aspect">${options}</select></div>`,
    ok: { label: "Manifest", callback: (event, button) => button.form.elements.aspect.value },
    rejectClose: false
  });
  return ALL.find((a) => a.key === key) ?? null;
}

async function manifestAspect(actor, wait) {
  const h = helpers();
  const aspect = await chooseAspect(actor);
  if (!aspect) return [h.line("No benefit was chosen. Nothing is spent.")];
  // A MANIFESTATION A LATER BLOCK ADDS (Block 8, Wildling): an effect for the same 10 minutes, nothing lent.
  if (aspect.extension) {
    const made = await B3_EXT.manifest?.(actor, aspect);
    if (!made) return [h.line("No benefit was chosen. Nothing is spent.")];
    await h.createEffectsOn(actor, [{
      name: `Natural Aspect (${made.name})`, img: "icons/svg/pawprint.svg", description: `Natural Aspect: ${made.description}`, changes: [],
      flags: {
        [SYSTEM_ID]: { spellEffect: true, spellEffectEnd: worldTime() + 600, ...(made.conditionals?.length ? { conditionals: made.conditionals } : {}) },
        [MODULE_ID]: { [SOURCE_FLAG]: "naturalAspect", [LENT_FLAG]: [], ...(made.module ?? {}) }
      }
    }]);
    await setWait(actor, "naturalAspect", wait);
    return taken([h.line(`${made.line} For 10 minutes.`)]);
  }
  let data;
  if (aspect.movement) data = movementItem(aspect);
  else {
    const name = sizedName(aspect.lend.name, actor.system?.identity?.size);
    const doc = await packDoc(aspect.lend.pack, name);
    if (!doc) return [h.line(`"${name}" is not in the core's ${aspect.lend.pack} compendium: add the benefit by hand.`)];
    data = doc.toObject();
    delete data._id;
    if (data.type === "weapon") data.system.equipped = true;
  }
  foundry.utils.setProperty(data, `flags.${MODULE_ID}.naturalAspect`, true);
  const [lent] = await actor.createEmbeddedDocuments("Item", [data]);
  await h.createEffectsOn(actor, [{
    name: `Natural Aspect (${aspect.label})`, img: "icons/svg/pawprint.svg",
    description: `Natural Aspect: ${aspect.label}, for 10 minutes.`, changes: [],
    flags: {
      [SYSTEM_ID]: { spellEffect: true, spellEffectEnd: worldTime() + 600 },
      [MODULE_ID]: { [SOURCE_FLAG]: "naturalAspect", [LENT_FLAG]: [lent.id] }
    }
  }]);
  await setWait(actor, "naturalAspect", wait);
  return taken([h.line(`<strong>${aspect.label}</strong> for 10 minutes, added to your sheet and removed when it ends.`)]);
}

async function castAnimalShift(actor, item, result, beast = "") {
  const h = helpers();
  const spellName = beast ? BEAST_SPELL : FORM_SPELL;
  const source = await packDoc("spells", spellName);
  if (!source) return [h.line(`${spellName} is not in the core's spells compendium.`)];
  const shape = beast || item.getFlag(MODULE_ID, SHAPE_FLAG);
  const data = animalShiftSpell(source.toObject(), shape, result.ap);
  if (!data) return [h.line(`${spellName} has no ${shape} form in this version of the core.`)];
  if (beast) data.name = `Animal Shift — Beast Shift (${shape})`;
  const level = Number(actor.system?.identity?.level ?? 1);
  const cast = await h.castInnateOnce(actor, data, { tradition: "verdant", allowance: formAllowance(data.system.ppCost, level) });
  if (cast === null || cast === undefined || cast === false) return [h.line("The form was not taken (the cast was cancelled or refused). Nothing is spent.")];
  // THE FORM ITSELF SAYS WHETHER IT WAS TAKEN: a cancelled cast leaves no
  // Animal trait. The wait is recorded only once the form stands, so nothing
  // that happens during the cast can mistake "not yet" for "ended".
  for (let n = 0; n < 10 && !inAnimalForm(grantedTraits(actor)); n += 1) await new Promise((resolve) => setTimeout(resolve, 200));
  if (!inAnimalForm(grantedTraits(actor))) return [h.line("The form was not taken (the cast was cancelled or refused). Nothing is spent.")];
  await setWait(actor, "animalShift", result.wait, formCastId(actor.effects));
  return taken([h.line(`<strong>${shape} form</strong> for 1 hour, cast at ${level} PP (your level). End the form from your Effects to revert.`)]);
}

/** Is the Shifting & Druids option on? (Off by default.) */
export function druidShiftingOn() {
  try { return globalThis.game?.settings?.get(MODULE_ID, SETTING_DRUID_SHIFTING) === true; } catch { return false; }
}

/**
 * THE CAST'S PRELUDE (core registerCastPrelude): a Druid casting a Wild Shape
 * form, with the option on, makes the Shifting check instead. The prelude
 * always takes the cast over, so a refused or cancelled check casts nothing
 * and spends no daily use; the form, if taken, is cast once the check has a
 * degree (onActionResolvedB3).
 */
export async function druidShiftingPrelude({ actor, spell } = {}) {
  const itemNames = Array.from(actor?.items ?? []).map((i) => i.name);
  if (!isWildShapeCast({ enabled: druidShiftingOn(), spell, itemNames })) return null;
  const label = "Wild Shape";
  const refusal = shiftLockRefusal((actor.getFlag(MODULE_ID, SHIFT_LOCK_FLAG) ?? {})[WILD_SHAPE_KEY], worldTime());
  if (refusal) { warn(`${label}: ${refusal}.`); return { handled: true, result: null }; }
  if ((actor.getFlag(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[WILD_SHAPE_KEY]) { warn(`${label}: you are already in a form. End it from your Effects first.`); return { handled: true, result: null }; }
  if (combatFor(actor) && Number(actor.system.resources?.ap?.value ?? 0) < 2) { warn(`${label}: keep 2 AP for it — the Shifting check decides whether it costs 1 or 2.`); return { handled: true, result: null }; }
  PENDING.set(actor.uuid, { key: WILD_SHAPE_KEY, spellId: spell.id, label });
  try {
    await helpers().resolveAction(actor, SHIFTING_ACTION, { invokedSkillKey: "meditation" });
  } finally {
    setTimeout(() => { if (PENDING.get(actor.uuid)?.spellId === spell.id) PENDING.delete(actor.uuid); }, 15000);
  }
  return { handled: true, result: true };
}

/** The Druid's form, cast as the Shifting check allows: no daily use spent. */
async function castWildShape(actor, spellId, result) {
  const h = helpers();
  const spell = actor.items.get(spellId);
  if (!spell) return [h.line("The form spell is no longer on the sheet.")];
  const data = wildShapeCopy(spell.toObject(), result.ap);
  const cast = await h.castInnateOnce(actor, data, {});
  if (cast === null || cast === undefined || cast === false) return [h.line("The form was not taken (the cast was cancelled or refused). Nothing is spent.")];
  for (let n = 0; n < 10 && !inPolymorphForm(grantedTraits(actor)); n += 1) await new Promise((resolve) => setTimeout(resolve, 200));
  if (!inPolymorphForm(grantedTraits(actor))) return [h.line("The form was not taken (the cast was cancelled or refused). Nothing is spent.")];
  await setWait(actor, WILD_SHAPE_KEY, result.wait, polymorphCastId(actor.effects));
  return taken([h.line(`<strong>${spell.name}</strong> taken. <em>Shifting & Druids: no daily use of Wild Shape is spent.</em>`)]);
}

/** trgPrimeActionResolved: the Shifting check has a degree. */
export async function onActionResolvedB3({ actor, action, degree } = {}) {
  if (String(action?.key ?? "") !== "shifting" || !actor || !degree) return;
  const pending = PENDING.get(actor.uuid);
  if (!pending) return;
  PENDING.delete(actor.uuid);
  const h = helpers();
  const item = actor.items.get(pending.itemId);
  const result = shiftingResult(degree);
  const lines = [];
  if (!result.transforms) {
    await spendAP(actor, result.ap);
    lines.push(h.line(`<strong>${result.ap} AP</strong> spent; you fail to transform.`));
    if (result.prepLock) {
      await setLock(actor, pending.key, { prep: true });
      lines.push(h.line(`<em>${pending.label} cannot be attempted again until after your next daily preparation.</em>`));
    } else lines.push(h.line(pending.key === WILD_SHAPE_KEY
      ? "<em>You may try again on a later turn. No daily use is spent.</em>"
      : "<em>You may try again on a later turn. The Focus use is not spent.</em>"));
  } else {
    const when = result.wait === 600 ? "10 minutes" : "1 hour";
    // The core charges the form's AP with the cast: the copy carries the cost the check gave.
    // SHIFTING & DRUIDS: the Druid's own form, at the cost the check gave. No Focus use, no daily use.
    if (pending.key === WILD_SHAPE_KEY) {
      const done = await castWildShape(actor, pending.spellId, result);
      lines.push(...done);
      if (done.taken) lines.push(h.line(`<em>${result.ap} AP. You may use Wild Shape again ${when} after the form ends.</em>`));
      await h.postCard(actor, pending.label, lines);
      return;
    }
    const done = pending.key === "animalShift" ? await castAnimalShift(actor, item, result, pending.beast ?? "") : await manifestAspect(actor, result.wait);
    lines.push(...done);
    if (done.taken) {
      if (pending.key !== "animalShift") await spendAP(actor, result.ap);
      if (item) await spendUse(item);
      lines.push(h.line(`<em>${result.ap} AP. Focus use spent. You may use ${pending.label} again ${when} after it ends, once you have Refocused.</em>`));
    }
  }
  await h.postCard(actor, pending.label, lines);
}

const ENDING = new Set();

/** A shift has ended: its wait begins now. */
async function shiftEnded(actor, key) {
  const held = (actor.getFlag(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[key];
  const wait = Number(held?.seconds ?? 0);
  // Several effects ending at once each ask; the first to arrive does the work.
  const mark = `${actor.uuid}|${key}`;
  if (!wait || ENDING.has(mark)) return;
  ENDING.add(mark);
  try {
    await setWait(actor, key, 0);
    await setLock(actor, key, { until: worldTime() + wait });
    // A form ended by removing one of its parts ends whole.
    const rest = effectIdsOfCast(actor.effects, held.castId).filter((id) => actor.effects.get(id));
    if (rest.length) await actor.deleteEmbeddedDocuments("ActiveEffect", rest);
  } finally { ENDING.delete(mark); }
}

/* ---- keeping the passive abilities in step ------------------------ */

function effectFlagged(actor, flag) {
  for (const item of actor?.items ?? []) {
    const effect = Array.from(item.effects ?? []).find((e) => e.flags?.[SYSTEM_ID]?.[flag]);
    if (effect) return effect;
  }
  return null;
}

/** Natural Fighter, Pain Resistance and Unhindered Motion, brought into step with the actor. */
export async function reconcileB3(actor) {
  if (!actor?.items) return;
  const acp = hinderedByArmour(actor);
  const fighter = effectFlagged(actor, "eosNaturalFighterRow");
  if (fighter) {
    const on = inAnimalForm(grantedTraits(actor));
    if (fighter.disabled === on) await fighter.update({ disabled: !on });
  }
  const motion = effectFlagged(actor, "eosUnhinderedMotionRow");
  if (motion && motion.disabled !== acp) await motion.update({ disabled: acp });
  const pain = effectFlagged(actor, "eosPainResistanceRow");
  if (pain) {
    const want = String(painResistanceDR(actor.system?.attributes?.wisdom?.total));
    const changes = Array.from(pain.changes ?? []).map((c) => ({ ...c }));
    const row = changes.find((c) => String(c.key).endsWith("naturalArmourBase.natural"));
    const update = {};
    if (row && String(row.value) !== want) { row.value = want; update.changes = changes; }
    if (pain.disabled !== acp) update.disabled = acp;
    if (Object.keys(update).length) await pain.update(update);
  }
  // Animal Shift's wait begins when the form is gone.
  if ((actor.getFlag?.(MODULE_ID, SHIFT_WAIT_FLAG) ?? {}).animalShift && !inAnimalForm(grantedTraits(actor))) await shiftEnded(actor, "animalShift");
  // Shifting & Druids: Wild Shape's wait begins when the form is gone.
  if ((actor.getFlag?.(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[WILD_SHAPE_KEY] && !inPolymorphForm(grantedTraits(actor))) await shiftEnded(actor, WILD_SHAPE_KEY);
}

const mine = (userId) => userId === globalThis.game?.user?.id;

export async function onItemChangedB3(item, userId) {
  if (!mine(userId) || !item?.parent || item.parent.documentName !== "Actor") return;
  await reconcileB3(item.parent);
}

export async function onActorUpdatedB3(actor, changes, userId) {
  if (!mine(userId)) return;
  if (changes?.system?.attributes || changes?.system?.identity) await reconcileB3(actor);
}

export async function onEffectChangedB3(effect, userId, deleted = false) {
  const actor = effect?.parent?.documentName === "Actor" ? effect.parent : null;
  if (!actor) return;
  // Whoever can change the actor and is the acting GM does the bookkeeping, once.
  if (!isActingGM()) return;
  if (deleted && effect.flags?.[MODULE_ID]?.[SOURCE_FLAG] === "naturalAspect") {
    const ids = (effect.flags[MODULE_ID][LENT_FLAG] ?? []).filter((id) => actor.items.get(id));
    if (ids.length) await actor.deleteEmbeddedDocuments("Item", ids);
    await shiftEnded(actor, "naturalAspect");
  }
  // The form's traits are derived: wait for the actor to be prepared again.
  setTimeout(() => { reconcileB3(actor).catch((err) => console.warn("Echoes of Steel | keeping a class ability in step", err)); }, 250);
}

/** trgPrimeDailyPreparation: a Shifting Fumble's lockout ends. */
export async function onDailyPreparationB3({ actor } = {}) {
  if (!actor?.getFlag) return;
  const locks = actor.getFlag(MODULE_ID, SHIFT_LOCK_FLAG);
  if (!locks) return;
  const after = locksAfterPreparation(locks);
  if (Object.keys(after).length !== Object.keys(locks).length) await replaceFlag(actor, SHIFT_LOCK_FLAG, after);
}

/* ---- Careless Strike ------------------------------------------------ */

async function applyCarelessStrike(actor) {
  const h = helpers();
  const n = Math.max(0, Math.trunc(Number(actor.system?.identity?.classBonus) || 0));
  if (!n) return warn("Careless Strike: your class bonus is 0.");
  const combat = combatFor(actor);
  const old = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.[SOURCE_FLAG] === "carelessStrike").map((e) => e.id);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
  const expiry = combat
    ? { system: {}, module: { carelessUntil: { combatId: combat.id, round: Number(combat.round) + 1 } } }
    : { system: { spellEffect: true, spellEffectEnd: worldTime() + 6 }, module: {} };
  await h.createEffectsOn(actor, [carelessStrikeEffect(n, expiry)]);
  await h.postCard(actor, "Careless Strike", [h.line(`<strong>+${n}</strong> to all attacks and <strong>−${n}</strong> to DB until the beginning of your next turn.`)]);
  return true;
}

/** trgPrimeTurnEnded: the next creature's turn begins. Its Careless Strike ends, and is offered again. */
/** The acting GM's part of a turn beginning: last turn's Careless Strike ends. */
async function endCarelessStrike(actor, combatId, round) {
  const done = Array.from(actor?.effects ?? []).filter((e) => {
    const until = e.flags?.[MODULE_ID]?.carelessUntil;
    return until && String(until.combatId) === String(combatId) && Number(round) >= Number(until.round);
  }).map((e) => e.id);
  if (done.length) await actor.deleteEmbeddedDocuments("ActiveEffect", done);
}

/** The offered user's part: "at the beginning of your turn you can decide". */
async function offerCarelessStrike(actor) {
  const DialogV2 = foundry.applications.api.DialogV2;
  const yes = await DialogV2.confirm({
    window: { title: `Careless Strike — ${actor.name}` },
    content: "<p>Make careless strikes until the beginning of your next turn? All your attacks gain your class bonus, and your DB is reduced by the same.</p>",
    rejectClose: false
  });
  if (yes) await applyCarelessStrike(actor);
}

/** One turn beginning, as each client must act on it. */
async function turnBegan({ actorUuid, combatId, round, offerTo } = {}) {
  const actor = actorUuid ? await globalThis.fromUuid(actorUuid) : null;
  if (!actor) return;
  if (isActingGM()) await endCarelessStrike(actor, combatId, round);
  if (offerTo && offerTo === globalThis.game.user.id) await offerCarelessStrike(actor);
}

/**
 * trgPrimeTurnEnded. THE CORE FIRES THIS ON ONE CLIENT ONLY (the one that
 * advanced the turn), so the two parts are sent to whoever must do them: the
 * acting GM ends last turn's Careless Strike, and the offer goes to a
 * connected owner, else to the acting GM.
 */
export async function onTurnEndedB3({ combat } = {}) {
  const starting = combat?.combatant?.actor;
  if (!starting) return;
  const owners = Object.entries(starting.ownership ?? {}).filter(([, level]) => Number(level) >= 3).map(([id]) => id);
  const offerTo = owned(starting, "Careless Strike") ? offerUserId(globalThis.game.users, owners, globalThis.game.users.activeGM?.id) : null;
  const message = { actorUuid: starting.uuid, combatId: combat.id, round: Number(combat.round), offerTo };
  globalThis.game?.socket?.emit(SOCKET_B3, { type: TURN_BEGAN, payload: message });
  await turnBegan(message);
}

/** ready: hear the turns other clients advanced. */
export function registerBlock3Socket() {
  globalThis.game?.socket?.on(SOCKET_B3, (message) => {
    if (message?.type !== TURN_BEGAN) return;
    turnBegan(message.payload).catch((err) => console.warn("Echoes of Steel | Careless Strike", err));
  });
}

/** deleteCombat: a Careless Strike bound to that combat goes with it. */
export async function onCombatDeletedB3(combat) {
  if (!combat || !isActingGM()) return;
  for (const c of combat.combatants ?? []) {
    const ids = Array.from(c.actor?.effects ?? []).filter((e) => String(e.flags?.[MODULE_ID]?.carelessUntil?.combatId ?? "") === String(combat.id)).map((e) => e.id);
    if (ids.length) await c.actor.deleteEmbeddedDocuments("ActiveEffect", ids);
  }
}

/** ready (acting GM): every character brought into step once. */
export async function reconcileAllB3() {
  for (const actor of globalThis.game?.actors ?? []) {
    try { await reconcileB3(actor); } catch (err) { console.warn("Echoes of Steel | keeping a class ability in step", err); }
  }
}

/** The Shifting & Druids switch (0.21.0): a world setting, off by default. */
export function registerB3Settings() {
  globalThis.game?.settings?.register(MODULE_ID, SETTING_DRUID_SHIFTING, {
    name: "Shifting & Druids",
    hint: "Echoes of Steel, Chapter 4 (optional rule). A Druid using Wild Shape makes the Shifting (Meditation) check instead of spending a daily use: 1 AP on a Critical or Success, 2 AP otherwise; no form on a Failure or Fumble; usable again 10 minutes (Critical) or 1 hour after the form ends, or after the next daily preparation on a Fumble.",
    scope: "world", config: true, type: Boolean, default: false
  });
}
