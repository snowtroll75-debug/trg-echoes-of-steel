/**
 * Echoes of Steel — Block 12b: Chapter 7's fortifications, siege weapons,
 * magic units and attached heroes. The rules, pure: no Foundry.
 *
 * AS RULED BY GRAHAM, 9 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md):
 *   Q4  the Golem's Fist: d20 + the operator's Siegecraft Lore or Warfare,
 *       picked on the roll, against the fortification's Hardness;
 *   Q5  the Siege Tower is a mobile Strong field fortification (+4 DB) for
 *       the unit with it, and lets that unit step onto an adjacent wall
 *       without the 3 MP a fortification costs;
 *   Q6  the readings R11 to R17 stand:
 *       R11 siege attacks: the crew leader's bonus picked on the roll;
 *           under-crewed −2; an untrained Exotic crew −4 and no Volley;
 *           against a fortification DB 10 + its bonus, Hardness once;
 *       R12 a unit against a fortification: Hardness off the one soldier's
 *           damage, then multiplied; Hardness is the core's, by material;
 *       R13 a magic unit's PP: the spell's cost × the casters, a note;
 *       R16 (12a);
 *       R17 the Ballista out of battle is a core ranged weapon.
 *
 * READINGS OF 0.19.0, CONFIRMED BY GRAHAM ("keep all", 9 December 2026;
 * docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12B.md):
 *   R19 a unit attacking a fortification rolls against DB 10 + its bonus,
 *       as a siege engine does (R11 names only siege attacks);
 *   R20 a siege engine's damage reaches a unit whole: "apply their damage
 *       directly to units", so it is not multiplied and the soldiers' own DR
 *       is not taken off;
 *   R21 the siege table prints no damage type: the Ballista's bolts pierce
 *       (R17), every other engine's damage is bludgeoning;
 *   R23 the crew leader's bonus may also be Crafting, which the page names
 *       beside Warfare ("Warfare, Crafting, or siege proficiency");
 *   R24 "may require an additional battle turn to reload": an under-crewed
 *       engine reloads over two Recovery Phases, a full crew over one;
 *   R25 Siege Engineer's extra attack does not need the engine loaded;
 *   R26 Inspire is DC 15 (as Rally and Command Aid), and gives the Command
 *       Aid table's Morale bonus, or removes Shaken on a Success or better;
 *   R27 Champion's Strike, done as a modifier: +1 to +3 to AB or to the one
 *       soldier's damage, for this turn;
 *   R28 a magic unit's spell attack is the Cast a Spell (Spellcraft) total,
 *       its DC the core's 10 + PP + casting ability; both editable;
 *   R29 a fear or mental spell: the unit's Will save; Failure or worse sets
 *       off its Morale check;
 *   R30 a spell's area is read to a first guess at the affected-soldier
 *       limit (no area: one soldier a caster; up to 10 feet small; up to 20
 *       moderate; larger, large); the caster changes it.
 */

const whole = (v) => Math.trunc(Number(v) || 0);
const lower = (v) => String(v ?? "").trim().toLowerCase();

/* ------------------------------------------------------------------ */
/* Fortifications                                                       */
/* ------------------------------------------------------------------ */

/** The chapter's fortification table, as printed. */
export const FORTIFICATIONS = Object.freeze({
  light: Object.freeze({ label: "Light field fortification", db: 2, dbMax: 2, perSection: 50, perSectionMax: 50, notes: "Stakes, light barricades, wagons, shallow trenches." }),
  strong: Object.freeze({ label: "Strong field fortification", db: 4, dbMax: 4, perSection: 100, perSectionMax: 100, notes: "Earthworks, timber palisades, deep trenches, shielded siege lines." }),
  permanent: Object.freeze({ label: "Permanent wall or tower", db: 6, dbMax: 6, perSection: 200, perSectionMax: 200, notes: "Stone walls, reinforced gates, towers, military keeps." }),
  major: Object.freeze({ label: "Major fortress structure", db: 8, dbMax: 10, perSection: 300, perSectionMax: 500, notes: "Citadel walls, magically reinforced gates, ancient bastions." })
});

/**
 * "The hardness of a fortification is based upon the material it is made of
 * (see Core Rulebook)": the core's Materials HP & DR table (Chapter 6, Item
 * Damage), whose DR is an object's Hardness. Every row, as printed.
 */
export const MATERIALS = Object.freeze({
  paper: { label: "Paper", hardness: 0, hp: 1 },
  thinCloth: { label: "Thin cloth", hardness: 0, hp: 1 },
  thinGlass: { label: "Thin glass", hardness: 0, hp: 1 },
  cloth: { label: "Cloth", hardness: 1, hp: 2 },
  glass: { label: "Glass", hardness: 1, hp: 2 },
  glassStructure: { label: "Glass structure", hardness: 2, hp: 6 },
  thinLeather: { label: "Thin leather", hardness: 2, hp: 6 },
  thinRope: { label: "Thin rope", hardness: 2, hp: 6 },
  thinWood: { label: "Thin wood", hardness: 3, hp: 8 },
  leather: { label: "Leather", hardness: 4, hp: 12 },
  rope: { label: "Rope", hardness: 4, hp: 12 },
  thinStone: { label: "Thin stone", hardness: 5, hp: 12 },
  thinIron: { label: "Thin iron or steel", hardness: 5, hp: 15 },
  wood: { label: "Wood", hardness: 5, hp: 15 },
  stone: { label: "Stone", hardness: 7, hp: 20 },
  iron: { label: "Iron or steel", hardness: 9, hp: 30 },
  woodenStructure: { label: "Wooden structure", hardness: 10, hp: 30 },
  stoneStructure: { label: "Stone structure", hardness: 14, hp: 40 },
  ironStructure: { label: "Iron or steel structure", hardness: 18, hp: 50 }
});

/** A first material for each kind of fortification; the GM changes it. */
export const DEFAULT_MATERIAL = Object.freeze({ light: "wood", strong: "woodenStructure", permanent: "stoneStructure", major: "stoneStructure" });

/** The fortification block, made whole: type, its DB, its material and Hardness, its sections and HP. */
export function normaliseFort(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  const type = FORTIFICATIONS[r.type] ? r.type : "strong";
  const t = FORTIFICATIONS[type];
  const dbBonus = Math.min(t.dbMax, Math.max(t.db, whole(r.dbBonus) || t.db));
  const perSection = Math.min(t.perSectionMax, Math.max(t.perSection, whole(r.perSection) || t.perSection));
  const sections = Math.max(1, whole(r.sections) || 1);
  const max = sections * perSection;
  const material = MATERIALS[r.material] ? r.material : DEFAULT_MATERIAL[type];
  const hardnessOverride = r.hardnessOverride === undefined || r.hardnessOverride === null || r.hardnessOverride === "" ? null : Math.max(0, whole(r.hardnessOverride));
  const hp = r.hp === undefined || r.hp === null || r.hp === "" ? max : Math.max(0, Math.min(max, whole(r.hp)));
  return { type, dbBonus, perSection, sections, material, hardnessOverride, hp, note: String(r.note ?? "") };
}

export const fortHardness = (f) => (f.hardnessOverride ?? MATERIALS[f.material].hardness);
export const fortMaxHP = (f) => f.sections * f.perSection;
/** The 10-foot sections still standing (a section partly damaged stands). */
export const sectionsStanding = (f) => Math.ceil(Math.max(0, f.hp) / f.perSection);

/** "The DB bonus applies to units defending behind or within the fortification" — while any of it stands. */
export function fortDefence(f) { return f.hp > 0 ? f.dbBonus : 0; }

/** R11 (and R19): a fortification struck is DB 10 + its bonus, + any circumstance the GM adds. */
export function fortTargetDB(f, circumstance = 0) { return 10 + f.dbBonus + whole(circumstance); }

/** Damage reaching a fortification. */
export function damageFort(f, amount) {
  const hp = Math.max(0, f.hp - Math.max(0, whole(amount)));
  const before = sectionsStanding(f);
  const after = sectionsStanding({ ...f, hp });
  return { hp, standing: after, fallen: before - after, destroyed: hp <= 0 };
}

/** The Golem's Fist: one section pulled away (a breach). */
export function breachFort(f) {
  const standing = sectionsStanding(f);
  if (standing <= 0) return { hp: 0, standing: 0, fallen: 0, destroyed: true };
  const hp = Math.max(0, (standing - 1) * f.perSection);
  return { hp, standing: standing - 1, fallen: 1, destroyed: hp <= 0 };
}

/** R12: "Subtract the fortification's Hardness from the individual damage, then multiply … by the number of active attackers". */
export function unitVsFortDamage({ individual = 0, hardness = 0, attackers = 0, canHarm = true } = {}) {
  const each = canHarm ? Math.max(0, whole(individual) - Math.max(0, whole(hardness))) : 0;
  const n = Math.max(0, whole(attackers));
  return { each, attackers: n, total: each * n };
}

/** R11: "Against fortifications, subtract Hardness once from the siege weapon's damage". */
export const siegeVsFortDamage = (damage, hardness) => Math.max(0, whole(damage) - Math.max(0, whole(hardness)));

/* ------------------------------------------------------------------ */
/* Siege weapons                                                        */
/* ------------------------------------------------------------------ */

/** What an engine does, by name: rams strike what they are next to, the Fist breaches, the Tower shelters. */
export function siegeKind(name) {
  const n = lower(name);
  if (n === "golem's fist") return "fist";
  if (n === "siege tower") return "tower";
  if (n === "ram" || n === "ironclad ram") return "ram";
  return "missile";
}

/** "Setup" as printed ("30 min", "1 hour", "4 hours") in minutes. */
export function setupMinutes(printed) {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(min|minute|minutes|hour|hours)\s*$/i.exec(String(printed ?? ""));
  if (!m) return 0;
  return Math.round(Number(m[1]) * (/^h/i.test(m[2]) ? 60 : 1));
}

/** Siege Engineer: "You halve the setup time for all siege engines under your command". */
export function setupTime(minutes, engineer = false) {
  const m = Math.max(0, whole(minutes));
  return engineer ? m / 2 : m;
}
export function minutesLabel(m) {
  if (m >= 60) { const h = m / 60; return `${Number.isInteger(h) ? h : h.toFixed(1)} hour${h === 1 ? "" : "s"}`; }
  return `${Number.isInteger(m) ? m : m.toFixed(1)} min`;
}

/** "Under-crewed": fewer active soldiers than the engine's crew. */
export const underCrewed = (active, crew) => whole(active) < whole(crew);

/**
 * The rows a siege attack adds: under-crewed −2; an untrained Exotic crew −4
 * and no Volley / Focus Fire; Volley's +2 if it stood still and no enemy came
 * adjacent; the range penalty.
 */
export function siegeAttackRows({ underCrewed: short = false, exotic = false, trained = false, order = "", moved = false, adjacentHostile = false, rangePenaltyValue = 0 } = {}) {
  const rows = [];
  if (short) rows.push({ label: "Under-crewed", value: -2 });
  const untrained = exotic && !trained;
  if (untrained) rows.push({ label: "Untrained Exotic crew", value: -4 });
  if (order === "volley" && !moved && !adjacentHostile && !untrained) rows.push({ label: "Volley / Focus Fire", value: 2 });
  if (rangePenaltyValue) rows.push({ label: "Range", value: rangePenaltyValue });
  return rows;
}

/** Why an engine may not fire now, or "". */
export function siegeRefusal({ kind = "missile", loaded = true, attacked = false, extra = false, morale = "steady", order = "", adjacentHostile = false, hexes = 1, rangeFeet = 0 } = {}) {
  if (kind === "tower") return "a siege tower makes no attack: it shelters the unit with it";
  if (morale === "routing") return "a Routing unit cannot attack";
  if (order === "reposition") return "a unit on Reposition cannot attack";
  if (attacked && !extra) return "the unit has already made its attack this turn";
  if (!loaded && !extra) return "the engine is not loaded: it reloads in the Recovery Phase";
  if (kind === "ram" && hexes > 1) return "a ram must be adjacent to what it strikes";
  if (kind === "missile" && adjacentHostile) return "a ranged engine cannot fire while a hostile unit is adjacent";
  if (kind === "missile" && rangeFeet <= 0) return "the engine has no range";
  return "";
}

/** R24: firing unloads it; a full crew reloads in one Recovery Phase, an under-crewed one in two. */
export function afterFiring({ underCrewed: short = false } = {}) { return { loaded: false, reloadLeft: short ? 2 : 1 }; }
/** The Recovery Phase: a reload goes on. */
export function reloadTick(siege) {
  if (siege.loaded) return { ...siege };
  const left = Math.max(0, whole(siege.reloadLeft) - 1);
  return { ...siege, reloadLeft: left, loaded: left <= 0 };
}

/** The Golem's Fist (Q4): d20 + skill against the Hardness; a Success or better breaches. */
export function golemFistBreaches(degree) { return ["heroic", "critical", "success"].includes(degree); }
export const GOLEM_FIST_PP = 30;

/** The Siege Tower (Q5): a mobile Strong field fortification, +4 DB, for the unit with it. */
export const SIEGE_TOWER_DB = 4;

/* ------------------------------------------------------------------ */
/* Magic units                                                          */
/* ------------------------------------------------------------------ */

/** The chapter's spell categories, with the book's words. */
export const SPELL_CATEGORIES = Object.freeze({
  damage: { label: "Attack and Area Damage", text: "Resolve the spell attack or saving throw normally. Roll the spell's damage once, apply target defenses as appropriate, then multiply by the number of participating casters or by the affected-soldier limit chosen by the GM." },
  healing: { label: "Healing and Restoration", text: "Roll the healing once and multiply by participating casters. Healing restores Unit HP. It cannot restore dead soldiers during battle unless the spell can normally restore the dead." },
  protection: { label: "Protection and Enhancement", text: "Apply the spell's bonus to the unit as a whole. Bonuses of the same type do not stack; use the strongest applicable bonus. If converting an old d100 bonus, divide by 5." },
  control: { label: "Control and Terrain", text: "Spells that create walls, mud, fog, thorns, darkness, wind, or similar effects change movement costs, block lines of attack, impose DB modifiers, or force saving throws as the GM determines." },
  fear: { label: "Fear, Illusion, and Mental Effects", text: "Resolve a Will save or appropriate check against the unit. These spells usually impose Morale checks, Shaken, Broken, false movement, or temporary loss of orders rather than tracking individual victims." },
  summoning: { label: "Summoning", text: "Summoned creatures usually appear as a temporary unit or attached monster. If too few creatures are summoned to form a unit, they act as a battlefield hazard, attached hero, or encounter-scale threat." }
});

/** "A small burst or line affects up to 5 soldiers, a moderate area … 10, a large area … 20, … ritual … the whole unit." */
export const AREA_LIMITS = Object.freeze({
  single: { label: "One target (× the casters)", limit: 1 },
  small: { label: "Small burst or line (5 soldiers a caster)", limit: 5 },
  moderate: { label: "Moderate area (10 a caster)", limit: 10 },
  large: { label: "Large area (20 a caster)", limit: 20 },
  whole: { label: "Battlefield-scale (the whole unit)", limit: Infinity }
});

/** How many soldiers the spell reaches: the limit × the casters, never more than the target's active soldiers. */
export function soldiersAffected({ area = "single", casters = 1, targetActive = 0 } = {}) {
  const a = AREA_LIMITS[area] ?? AREA_LIMITS.single;
  const n = Math.max(0, whole(targetActive));
  if (a.limit === Infinity) return n;
  return Math.min(n, a.limit * Math.max(1, whole(casters)));
}

/** R30: a first guess at the area from the spell's own Area line. */
export function areaFromSpell(areaText) {
  const t = lower(areaText);
  if (!t) return "single";
  const feet = whole((/(\d+)\s*-?\s*(?:foot|feet|ft)/.exec(t) ?? [])[1]);
  if (!feet) return "small";
  if (feet <= 10) return "small";
  if (feet <= 20) return "moderate";
  return "large";
}

/** Which of the chapter's categories a core spell falls in, from its own data. */
export function spellCategoryOf(sys = {}) {
  const effects = Array.isArray(sys.effects) ? sys.effects : [];
  const traits = lower(sys.traits);
  if (effects.some((e) => e?.kind === "heal")) return "healing";
  if (String(sys.damage?.formula ?? "").trim()) return "damage";
  // A bonus with no save is protection, whatever its traits (found live: Bless is Enchantment, Mental).
  if (effects.some((e) => e?.kind === "bonus") && !String(sys.defence ?? "").trim()) return "protection";
  if (/\b(fear|mental|illusion)\b/.test(traits) || /\bwill\b/.test(lower(sys.defence))) return "fear";
  if (effects.some((e) => e?.kind === "bonus")) return "protection";
  if (/\bsummon/.test(traits) || /\bsummon/.test(lower(sys.description))) return "summoning";
  return "control";
}

/** R13: "Every participating caster … must pay any PP": the spell's cost × the casters. */
export const magicPP = (pp, casters) => Math.max(0, whole(pp)) * Math.max(1, whole(casters));

/** "If the unit is Shaken, Broken, adjacent to a hostile unit, or under siege fire, the GM should call for the check." */
export function concentrationCalledFor({ morale = "steady", adjacentHostile = false, tookDamage = false } = {}) {
  return morale === "shaken" || morale === "broken" || adjacentHostile || tookDamage;
}

/* ------------------------------------------------------------------ */
/* Attached heroes                                                      */
/* ------------------------------------------------------------------ */

export const HERO_ACTIONS = Object.freeze({
  command: { label: "Command", text: "The hero acts as commander and may issue orders, Aid, or Rally if qualified." },
  champion: { label: "Champion's Strike", text: "The hero personally attacks a key enemy. Resolve as a normal encounter-scale attack or as +1-to-+3-unit damage/AB for the turn, depending on the deed." },
  inspire: { label: "Inspire", text: "The hero attempts Diplomacy, Performance, Religion, Intimidate, or another suitable skill to grant a Morale bonus or remove Shaken." },
  sabotage: { label: "Sabotage", text: "The hero targets a gate, siege engine, bridge, supply cart, signal tower, or officer. Resolve as a normal scene or an appropriate skill check." },
  spell: { label: "Spell Support", text: "The hero casts a spell that affects the attached unit, an enemy unit, or the terrain. Convert the result into unit damage, a modifier, a Morale check, or a battlefield condition." }
});

/** R27: Champion's Strike as a modifier, +1 to +3 to AB or to the one soldier's damage, for this turn. */
export function championMod(value, onDamage = false) {
  const v = Math.min(3, Math.max(1, whole(value)));
  return { key: "hero:champion", label: "Champion's Strike", ab: onDamage ? 0 : v, dmg: onDamage ? v : 0, until: "endOfTurn" };
}

export const INSPIRE_DC = 15;
/** R26: Inspire. The Command Aid table's Morale bonus, or Shaken removed on a Success or better. */
export function inspireResult(aim, degree, state) {
  if (aim === "shaken") {
    const ok = ["heroic", "critical", "success"].includes(degree);
    if (state !== "shaken") return { state, mods: [], line: "The unit is not Shaken." };
    return ok ? { state: "steady", mods: [], line: "Shaken is removed." } : { state, mods: [], line: "Shaken remains." };
  }
  const table = { heroic: 3, critical: 2, success: 1, partial: 0, failure: 0, fumble: -1, blunder: -1 };
  const value = table[degree] ?? 0;
  const mods = value ? [{ key: "hero:inspire", label: `Inspire (${degree})`, morale: value, until: "nextCommand" }] : [];
  return { state, mods, value, line: value ? `${value > 0 ? "+" : ""}${value} Morale until the unit's next Command Phase.` : "No bonus." };
}
