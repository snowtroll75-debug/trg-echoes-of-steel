#!/usr/bin/env node
/**
 * verify-block12b — Block 12b: Chapter 7's fortifications, siege weapons,
 * magic units and attached heroes; Siege Engineer; Siege Savant on siege
 * rolls.
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block12b.mjs
 *
 * What is checked: the rules against the book's own lines and the core
 * rulebook's Materials table (1), the rules' behaviour on the book's example
 * and Graham's rulings (2), the siege pack and the feats (3), the Foundry
 * side as source (4), how it is wired (5).
 *
 * HARNESS ONLY. Nothing here drives Foundry.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "trpg-prime"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function packDocs(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b12b-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs.sort((a, b) => a.name.localeCompare(b.name));
}

/** The core rulebook's Materials HP & DR table, read from its own text. */
function coreMaterials(text) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => /\|\s*MATERIALS HP & DR/.test(l));
  const cells = [];
  for (const l of lines.slice(start + 1)) {
    if (/^The above examples/.test(l)) break;
    const m = /^\s*\|\s*(.+?)\s*$/.exec(l);
    if (m) cells.push(m[1]);
  }
  const rows = [];
  for (let i = 4; i + 3 < cells.length; i += 4) rows.push({ label: cells[i], dr: Number(cells[i + 1]), hp: Number(cells[i + 2]) });
  return rows;
}

export async function loadData() {
  const R = { ...(await load(ROOT, "module", "block12b-rules.mjs")) };
  const R12 = { ...(await load(ROOT, "module", "block12-rules.mjs")) };
  const book = readJson(path.join(ROOT, "tools", "content", "book-text-block12.json"));
  const rulebook = fs.readFileSync(path.join(CORE, "tools", "source", "rulebook-core-3.7.txt"), "utf8");
  const prevGame = globalThis.game;
  globalThis.game = { actors: new Map() };
  const U12b = await load(ROOT, "module", "block12b-units.mjs");
  globalThis.game = prevGame;
  const fb = { type: "strong", dbBonus: 4, perSection: 100, sections: 1, material: "woodenStructure", hardnessOverride: null, hp: 100, note: "" };
  const resize = [U12b.fortResize(fb, { ...fb, type: "permanent" }), U12b.fortResize({ ...fb, hp: 60 }, { ...fb, hp: 60, sections: 3 }), U12b.fortResize({ ...fb, material: "stone" }, { ...fb, material: "stone", type: "permanent" }), U12b.fortResize(fb, { ...fb, sections: 2 }), U12b.fortResize(fb, { ...fb, hp: 40 })];
  return {
    resize,
    R, R12, book,
    materials: coreMaterials(rulebook),
    siege: readDir(path.join(ROOT, "packs-source", "eos-siege-weapons")),
    compiled: (await packDocs(path.join(ROOT, "packs", "eos-siege-weapons"))).map((d) => d.name),
    feats: readDir(path.join(ROOT, "packs-source", "eos-feats")),
    core: {
      resolution: fs.readFileSync(path.join(CORE, "module", "dice", "resolution.mjs"), "utf8"),
      ammo: fs.readFileSync(path.join(CORE, "module", "combat", "ammunition.mjs"), "utf8"),
      ammunition: readJson(path.join(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"), "ammunition.json")),
      actor: fs.readFileSync(path.join(CORE, "module", "documents", "actor.mjs"), "utf8"),
      weapons: readJson(path.join(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"), "weapons.json")),
      prereq: await load(CORE, "module", "prerequisites.mjs")
    },
    wiring: {
      units: read("module", "block12-units.mjs"), units12b: read("module", "block12b-units.mjs"), script: read("scripts", "echoes-of-steel.mjs"),
      foundation: read("tools", "content", "foundation.mjs"), content: read("tools", "content", "block12b.mjs"),
      manifest: readJson(path.join(ROOT, "module.json"))
    }
  };
}

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const { R, R12 } = d;
  const C7 = d.book.chapter7;
  const S = d.book.siege;
  const has = (lines, s) => lines.some((l) => l.includes(s));
  const row = (lines, name) => (lines.map((l) => new RegExp(`^\\s{2}${name.replace(/[()]/g, "\\$&")}\\s{2,}(.*)$`).exec(l)).find(Boolean) ?? [])[1]?.trim() ?? "";
  const U = d.wiring.units12b;
  const W = d.wiring.units;
  const item = (n) => d.siege.find((x) => x.name === n);
  const sf = (n) => item(n)?.flags?.[MOD]?.siege;

  // ---- 1. the rules against the book and the core rulebook ----
  ok("1.1 the four fortifications, their DB and HP per section, as printed", same(Object.values(R.FORTIFICATIONS).map((f) => row(C7, f.label).split(/\s{2,}/)), [
    ["+2 DB", "50 HP per 10-foot section", "Stakes, light barricades, wagons, shallow trenches."],
    ["+4 DB", "100 HP per 10-foot section", "Earthworks, timber palisades, deep trenches, shielded siege lines."],
    ["+6 DB", "200 HP per 10-foot section", "Stone walls, reinforced gates, towers, military keeps."],
    ["+8 to +10 DB", "300-500 HP per 10-foot section", "Citadel walls, magically reinforced gates, ancient bastions."]])
    && same(Object.values(R.FORTIFICATIONS).map((f) => [f.db, f.dbMax, f.perSection, f.perSectionMax]), [[2, 2, 50, 50], [4, 4, 100, 100], [6, 6, 200, 200], [8, 10, 300, 500]])
    && Object.values(R.FORTIFICATIONS).every((f) => row(C7, f.label).endsWith(f.notes)));
  ok("1.2 the bonus is for units behind or within it; Hardness by material, \"see Core Rulebook\"", has(C7, "The DB bonus applies to units defending behind or within the fortification. A unit outside the fortification does not gain the bonus merely by standing near it.") && has(C7, "The hardness of a fortification is based upon the material it is made of (see Core Rulebook)."));
  ok("1.3 every row of the core rulebook's Materials HP & DR table, its DR the Hardness", d.materials.length === 19 && same(Object.values(R.MATERIALS).map((m) => [m.label, m.hardness, m.hp]), d.materials.map((m) => [m.label, m.dr, m.hp])));
  ok("1.4 a unit against a fortification: Hardness off the one soldier, then × the attackers; the book's gate", has(C7, "Subtract the fortification's Hardness from the individual damage, then multiply the remaining damage by the number of active attackers able to strike the structure.") && has(C7, "A unit of 50 soldiers strikes a gate with Hardness 5. Their individual damage roll is 8. Each soldier deals 3 damage after Hardness, so the unit deals 150 damage to the gate.") && same(R.unitVsFortDamage({ individual: 8, hardness: 5, attackers: 50 }), { each: 3, attackers: 50, total: 150 }));
  ok("1.5 siege attacks: the crew leader's bonus; against a fortification DB 10 + its bonus; Hardness once", has(S, "A siege weapon attack rolls d20 + the crew's siege AB against the target DB. Use the crew leader's relevant attack bonus, Warfare, Crafting, or siege proficiency as the GM considers appropriate.") && has(S, "Against fortifications, the target DB is usually 10 + the fortification's DB bonus") && has(S, "Against fortifications, subtract Hardness once from the siege weapon's damage unless the weapon description says otherwise.") && R.fortTargetDB(R.normaliseFort({ type: "permanent" })) === 16 && R.siegeVsFortDamage(30, 14) === 16 && R.siegeVsFortDamage(10, 14) === 0);
  ok("1.6 under-crewed −2 (and maybe a turn more to reload); an untrained Exotic crew −4 and no Volley", has(S, "If it is under-crewed, it suffers -2 AB and may require an additional battle turn to reload or reposition.") && has(S, "An untrained exotic crew suffers -4 AB and cannot benefit from Volley / Focus Fire.")
    && same(R.siegeAttackRows({ underCrewed: true, exotic: true, trained: false, order: "volley" }), [{ label: "Under-crewed", value: -2 }, { label: "Untrained Exotic crew", value: -4 }]) && same(R.siegeAttackRows({ exotic: true, trained: true, order: "volley" }), [{ label: "Volley / Focus Fire", value: 2 }]) && same(R.siegeAttackRows({ order: "volley", moved: true }), []) && same(R.siegeAttackRows({ order: "volley", adjacentHostile: true }), []) && same(R.siegeAttackRows({ rangePenaltyValue: -4 }), [{ label: "Range", value: -4 }]));
  ok("1.7 the Golem's Fist: the page's d20 against Hardness and 30 PP; Q4 adds the skill", has(S, "the operator rolls a d20 with a DC equal to the fortification's hardness") && has(S, "Each use of the Golem's Fist requires its crew to expend 30 Power Points (PP)") && R.GOLEM_FIST_PP === 30 && ["heroic", "critical", "success"].every(R.golemFistBreaches) && !["partial", "failure", "fumble", "blunder"].some(R.golemFistBreaches));
  ok("1.8 the six spell categories, each with the book's words", Object.values(R.SPELL_CATEGORIES).every((c) => row(C7, c.label) === c.text) && Object.keys(R.SPELL_CATEGORIES).length === 6);
  ok("1.9 the affected-soldier limits: 5, 10, 20, the whole unit, × the casters, up to the target's soldiers", has(C7, "a small burst or line affects up to 5 soldiers, a moderate area affects up to 10, a large area affects up to 20, and a battlefield-scale ritual or enormous creature ability may affect the whole unit. When a full magic unit casts the same area spell in formation, multiply that limit by the number of participating casters, up to the number of active soldiers in the target unit.")
    && same(["small", "moderate", "large"].map((a) => R.AREA_LIMITS[a].limit), [5, 10, 20]) && R.soldiersAffected({ area: "moderate", casters: 2, targetActive: 30 }) === 20 && R.soldiersAffected({ area: "moderate", casters: 4, targetActive: 30 }) === 30 && R.soldiersAffected({ area: "whole", casters: 1, targetActive: 37 }) === 37 && R.soldiersAffected({ area: "single", casters: 12, targetActive: 30 }) === 12);
  ok("1.10 Concentration is called for when Shaken, Broken, adjacent or under fire", has(C7, "If the unit is Shaken, Broken, adjacent to a hostile unit, or under siege fire, the GM should call for the check.") && R.concentrationCalledFor({ morale: "shaken" }) && R.concentrationCalledFor({ morale: "broken" }) && R.concentrationCalledFor({ adjacentHostile: true }) && R.concentrationCalledFor({ tookDamage: true }) && !R.concentrationCalledFor({}));
  ok("1.11 the five hero actions, each with the book's words", Object.values(R.HERO_ACTIONS).every((h) => row(C7, h.label) === h.text) && Object.keys(R.HERO_ACTIONS).length === 5);
  ok("1.12 the Recovery Phase reloads siege weapons", has(C7, "-   Reload siege weapons if their reload time is measured in battle turns.") && has(S, "Unless stated otherwise, a siege weapon can be fired once per battle turn if fully crewed, loaded, and aimed."));

  // ---- 2. behaviour and rulings ----
  ok("2.1 a fortification made whole: its type's DB and section HP, clamped to the printed range; full HP; a material for its type", (() => { const a = R.normaliseFort({ type: "major", dbBonus: 12, perSection: 600 }); const b = R.normaliseFort({ type: "light", dbBonus: 9 }); const c = R.normaliseFort({}); return a.dbBonus === 10 && a.perSection === 500 && b.dbBonus === 2 && c.type === "strong" && c.hp === 100 && c.material === "woodenStructure" && R.normaliseFort({ type: "major", dbBonus: 9 }).dbBonus === 9 && R.normaliseFort({ material: "nonsense" }).material === "woodenStructure" && R.normaliseFort({ hardnessOverride: "" }).hardnessOverride === null && R.normaliseFort({ hardnessOverride: 3 }).hardnessOverride === 3; })());
  ok("2.2 Hardness is the material's unless set by hand", R.fortHardness(R.normaliseFort({ material: "stone" })) === 7 && R.fortHardness(R.normaliseFort({ material: "stone", hardnessOverride: 2 })) === 2 && R.fortHardness(R.normaliseFort({ type: "permanent" })) === 14);
  ok("2.3 sections stand while any of their HP is left; the bonus holds while any section stands", (() => { const f = R.normaliseFort({ type: "permanent", sections: 3 }); const hit = R.damageFort(f, 250); return R.sectionsStanding(f) === 3 && R.sectionsStanding({ ...f, hp: 350 }) === 2 && R.sectionsStanding({ ...f, hp: 1 }) === 1 && R.sectionsStanding({ ...f, hp: 0 }) === 0 && hit.hp === 350 && hit.standing === 2 && hit.fallen === 1 && !hit.destroyed && R.fortDefence({ ...f, hp: 1 }) === 6 && R.fortDefence({ ...f, hp: 0 }) === 0 && R.damageFort(f, 9999).destroyed && R.damageFort(f, -5).hp === 600; })());
  ok("2.4 the Golem's Fist pulls one section away", (() => { const f = R.normaliseFort({ type: "permanent", sections: 3, hp: 450 }); const b = R.breachFort(f); return b.hp === 400 && b.standing === 2 && b.fallen === 1 && R.breachFort({ ...f, hp: 100 }).destroyed && R.breachFort({ ...f, hp: 0 }).fallen === 0; })());
  ok("2.5 what an engine does, by name: rams adjacent, the Fist breaches, the Tower shelters, the rest are missiles", same(["Ballista", "Catapult", "Dragon Trebuchet", "Giant's Onager", "Golem's Fist", "Ironclad Ram", "Ram", "Siege Tower", "Wallsplitter"].map(R.siegeKind), ["missile", "missile", "missile", "missile", "fist", "ram", "ram", "tower", "missile"]));
  ok("2.6 why an engine may not fire", R.siegeRefusal({ kind: "tower" }) && R.siegeRefusal({ morale: "routing", rangeFeet: 100 }) && R.siegeRefusal({ order: "reposition", rangeFeet: 100 }) && R.siegeRefusal({ attacked: true, rangeFeet: 100 }) && R.siegeRefusal({ attacked: true, extra: true, rangeFeet: 100 }) === "" && R.siegeRefusal({ loaded: false, rangeFeet: 100 }) && R.siegeRefusal({ loaded: false, extra: true, rangeFeet: 100 }) === "" && R.siegeRefusal({ kind: "ram", hexes: 2 }) && R.siegeRefusal({ kind: "ram", hexes: 1 }) === "" && R.siegeRefusal({ kind: "missile", adjacentHostile: true, rangeFeet: 100 }) && R.siegeRefusal({ kind: "missile", rangeFeet: 0 }) && R.siegeRefusal({ kind: "missile", rangeFeet: 150 }) === "");
  ok("2.7 R24: fired, it reloads over one Recovery Phase with a full crew, two under-crewed", (() => { const full = R.afterFiring({}); const short = R.afterFiring({ underCrewed: true }); const s1 = R.reloadTick(short); return same(full, { loaded: false, reloadLeft: 1 }) && R.reloadTick(full).loaded && !s1.loaded && s1.reloadLeft === 1 && R.reloadTick(s1).loaded && same(R.reloadTick({ loaded: true, reloadLeft: 0 }), { loaded: true, reloadLeft: 0 }); })());
  ok("2.8 Siege Engineer halves setup; the printed setups read as minutes", R.setupMinutes("30 min") === 30 && R.setupMinutes("1 hour") === 60 && R.setupMinutes("4 hours") === 240 && R.setupMinutes("-") === 0 && R.setupTime(240, true) === 120 && R.setupTime(15, true) === 7.5 && R.setupTime(60, false) === 60 && R.minutesLabel(120) === "2 hours" && R.minutesLabel(7.5) === "7.5 min" && R.minutesLabel(150) === "2.5 hours");
  ok("2.9 under-crewed is fewer active soldiers than the crew", R.underCrewed(5, 6) && !R.underCrewed(6, 6) && !R.underCrewed(40, 3));
  ok("2.10 Q5: the Siege Tower is +4 DB", R.SIEGE_TOWER_DB === 4 && R.FORTIFICATIONS.strong.db === 4);
  ok("2.11 R30: a spell's area to a first limit", same(["", "10-foot burst", "20-foot radius", "30-foot emanation", "a line"].map(R.areaFromSpell), ["single", "small", "moderate", "large", "small"]));
  ok("2.12 which category a core spell falls in, from its own data", R.spellCategoryOf({ effects: [{ kind: "heal" }] }) === "healing" && R.spellCategoryOf({ damage: { formula: "6d6" } }) === "damage" && R.spellCategoryOf({ traits: "Enchantment, Fear" }) === "fear" && R.spellCategoryOf({ effects: [{ kind: "bonus" }] }) === "protection" && R.spellCategoryOf({ traits: "Enchantment, Mental", defence: "", effects: [{ kind: "bonus" }] }) === "protection" && R.spellCategoryOf({ traits: "Enchantment, Fear", defence: "Will", effects: [{ kind: "condition" }] }) === "fear" && R.spellCategoryOf({ description: "You summon a wolf" }) === "summoning" && R.spellCategoryOf({}) === "control");
  ok("2.13 R13: PP is the spell's cost × the casters", R.magicPP(6, 12) === 72 && R.magicPP(4, 0) === 4);
  ok("2.14 R27: Champion's Strike, +1 to +3 to AB or damage, this turn", same(R.championMod(5, true), { key: "hero:champion", label: "Champion's Strike", ab: 0, dmg: 3, until: "endOfTurn" }) && same(R.championMod(0, false), { key: "hero:champion", label: "Champion's Strike", ab: 1, dmg: 0, until: "endOfTurn" }));
  ok("2.15 R26: Inspire, DC 15; the Aid table's Morale, or Shaken removed on a Success", R.INSPIRE_DC === 15 && same(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map((g) => R.inspireResult("morale", g, "steady").value), [3, 2, 1, 0, 0, -1, -1]) && R.inspireResult("morale", "success", "steady").mods[0].until === "nextCommand" && R.inspireResult("shaken", "success", "shaken").state === "steady" && R.inspireResult("shaken", "partial", "shaken").state === "shaken" && R.inspireResult("shaken", "heroic", "broken").state === "broken");
  ok("2.16 the unit block keeps its fortification, hero and siege state; a damage modifier is kept", (() => { const u = R12.normaliseUnit({ fortUuid: "A", heroUuid: "B", siege: { engineId: "e", trained: 1, loaded: false, reloadLeft: 2, extraStamp: 102 } }); const z = R12.normaliseUnit({}); return u.fortUuid === "A" && u.heroUuid === "B" && same(u.siege, { engineId: "e", trained: true, loaded: false, reloadLeft: 2, extraStamp: 102 }) && same(z.siege, { engineId: "", trained: false, loaded: true, reloadLeft: 0, extraStamp: 0 }) && same(R12.normaliseSiegeState({}), { engineId: "", trained: false, loaded: true, reloadLeft: 0, extraStamp: 0 }) && R12.normaliseSiegeState({ loaded: false }).loaded === false && R12.normaliseMod({ dmg: 2 }).dmg === 2 && same(R12.damageMods({ mods: [R12.normaliseMod({ label: "C", dmg: 2 }), R12.normaliseMod({ label: "D", ab: 1 })] }), [{ label: "C", value: 2 }]); })());

  // ---- 3. the siege pack and the feats ----
  const ROWS = [["Ballista", "600 gp", "4", "3d10", "L", "800 lbs", "3", "30 min", "100", "\\-"], ["Catapult", "750 gp", "4", "5d10", "L", "2,000 lbs", "8", "1 hour", "150", "\\-"], ["Dragon Trebuchet", "2,000 gp", "6", "8d10", "G", "6,000 lbs", "10", "4 hours", "400", "Exotic"], ["Giant's Onager", "1,000 gp", "5", "5d10", "H", "3,000 lbs", "6", "2 hours", "200", "Exotic"], ["Golem's Fist", "12,000 gp", "12", "\\-", "C", "10,000 lbs", "15", "6 hours", "\\-", "Exotic, Magical"], ["Ironclad Ram", "800 gp", "4", "4d10", "L", "1,500 lbs", "5", "15 min", "\\-", "\\-"], ["Ram", "500 gp", "3", "3d10", "L", "1,000 lbs", "4", "15 min", "\\-", "\\-"], ["Siege Tower", "2,500 gp", "7", "\\-", "C", "12,000 lbs", "20", "5 hours", "\\-", "\\-"], ["Wallsplitter", "1,400 gp", "6", "7d10", "H", "3,500 lbs", "6", "2 hours", "150", "Exotic"]];
  const printed = S.map((l) => l.trim().split(/\s{2,}/)).filter((c) => c.length === 10 && !/\*\*/.test(c[0]));
  ok("3.1 the siege table, as printed (nine rows)", same(printed, ROWS));
  const PACKED = [...ROWS.map((r) => r[0]), "Ballista Bolts (5)"].sort();
  ok("3.2 the nine engines and Graham's Ballista Bolts are in the pack, compiled", same(d.siege.map((x) => x.name).sort(), PACKED) && same(d.compiled.slice().sort(), PACKED));
  const num = (v) => Number(String(v).replace(/[^0-9.]/g, "")) || 0;
  ok("3.3 every engine's price, level and weight are the table's", ROWS.every(([n, price, level, , , weight]) => item(n).system.price === num(price) && item(n).system.itemLevel === num(level) && item(n).system.weight === num(weight)));
  ok("3.4 every engine carries the table's damage, crew, setup, range and traits for the unit sheet", ROWS.every(([n, , level, dmg, size, , crew, setup, range, traits]) => { const s = sf(n); const dash = (v) => (v === "\\-" ? "" : v); return s && s.damage === dash(dmg) && s.crew === num(crew) && s.setup === setup && s.setupMinutes === R.setupMinutes(setup) && s.rangeFeet === num(dash(range)) && s.traits === dash(traits) && s.exotic === /Exotic/.test(traits) && s.magical === /Magical/.test(traits) && s.size === size && s.level === num(level); }));
  ok("3.5 R21: the Ballista pierces, the others bludgeon; nothing typed without damage", ROWS.every(([n, , , dmg]) => sf(n).damageType === (dmg === "\\-" ? "" : n === "Ballista" ? "piercing" : "bludgeoning")));
  ok("3.6 R17: the Ballista out of battle: 3d10 piercing, Range 100, AR 4, Load 10, Mechanical, Powerful +8, Large", (() => { const b = item("Ballista"); return b.type === "weapon" && b.system.damage === "3d10" && b.system.damageType === "piercing" && b.system.rangeIncrement === 100 && b.system.attackMode === "missile" && b.system.armourRending === 4 && b.system.traits === "AR 4, Load 10, Mechanical, Powerful +8, Range 100" && b.system.size === "large" && has(S, "AR 4, Load 10, Mechanical, Powerful +8"); })());
  ok("3.7 R22 and Graham (9 December): it fires Ballista Bolts; Martial, Bow group, Fumble DC 16, as the core's Heavy Crossbow", (() => { const b = item("Ballista"); const hc = (Array.isArray(d.core.weapons) ? d.core.weapons : d.core.weapons.docs).find((w) => w.name === "Heavy Crossbow"); return b.system.ammunitionFamily === "Ballista" && hc.system.ammunitionFamily === "Crossbow" && b.system.group === hc.system.group && b.system.fumbleDC === hc.system.fumbleDC && b.system.category === "Martial" && /return declared \|\| String\(weaponSystem\?\.group/.test(d.core.ammo); })());
  ok("3.8 the other eight are gear, filed as siege engines, at the table's size", d.siege.filter((x) => x.name !== "Ballista" && x.type !== "ammunition").length === 8 && d.siege.filter((x) => x.name !== "Ballista" && x.type !== "ammunition").every((x) => x.type === "gear" && x.system.gearCategory === "Siege engine" && x.system.itemSize === sf(x.name).size));
  {
    // Graham, 9 December 2026: "Ballista should have its own bolts"; Bundle of 5: 5 gp, 10 lb, level 0.
    const bolts = d.siege.find((x) => x.name === "Ballista Bolts (5)");
    const core = (Array.isArray(d.core.ammunition) ? d.core.ammunition : d.core.ammunition.docs).find((x) => x.name === "Bolts (10)");
    const fits = (ammo, weapon) => { const w = String(ammo.compatibleWeaponGroup ?? "").trim().toLowerCase(); const f = String(weapon.ammunitionFamily ?? "").trim().toLowerCase() || String(weapon.group ?? "").trim().toLowerCase(); return Boolean(w && f) && w === f; };
    const hc = (Array.isArray(d.core.weapons) ? d.core.weapons : d.core.weapons.docs).find((w) => w.name === "Heavy Crossbow");
    ok("3.14 Ballista Bolts (5): ammunition, 5 gp, 10 lb, a bundle of 5, level 0, in the core's own shape", bolts && bolts.type === "ammunition" && bolts.system.price === 5 && bolts.system.weight === 10 && bolts.system.quantity === 5 && bolts.system.batchSize === 5 && bolts.system.itemLevel === 0 && same(Object.keys(bolts.system).sort(), Object.keys(core.system).sort()) && bolts.flags?.["trg-echoes-of-steel"]?.ballistaBolts === true);
    ok("3.15 only a Ballista fires them, and a Ballista fires nothing else (the core's own matching)", bolts && bolts.system.compatibleWeaponGroup === "Ballista" && fits(bolts.system, item("Ballista").system) && !fits(bolts.system, hc.system) && !fits(core.system, item("Ballista").system) && fits(core.system, hc.system) && /return wanted === family;/.test(d.core.ammo) && /const declared = String\(weaponSystem\?\.ammunitionFamily/.test(d.core.ammo));
    ok("3.16 the bolts and the Ballista say Graham's ruling", bolts && /Ballista should have its own bolts/.test(bolts.system.description) && /9 December 2026/.test(bolts.system.description) && /It fires Ballista Bolts, in this pack \(Graham, 9 December 2026\)/.test(item("Ballista").system.description));
  }
  ok("3.9 each engine carries its own description from the book", ROWS.every(([n]) => { const i = S.findIndex((l) => l.trim() === n.toUpperCase()); const para = S[i + 1].replace(/\\$/, ""); return i > 0 && item(n).system.description.includes(para.slice(0, 120).replace(/'/g, "'")); }));
  ok("3.10 the Fist and the Tower say Graham's Q4 and Q5", /Siegecraft Lore or Warfare against the fortification's Hardness \(Graham, 9 December 2026\)/.test(item("Golem's Fist").system.description) && /mobile Strong field fortification \(\+4 DB\)/.test(item("Siege Tower").system.description));
  const se = d.feats.find((f) => f.name === "Siege Engineer");
  const sv = d.feats.find((f) => f.name === "Siege Savant");
  const t = (f) => String(f?.system?.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  ok("3.11 Siege Engineer: the book's words, General, Siegecraft Lore, marked for 12b", se && se.system.category === "General" && se.system.prerequisites === "Siegecraft Lore" && d.book.feats["SIEGE ENGINEER"].text.every((l) => t(se).includes(l)) && t(se).includes(d.book.feats["SIEGE ENGINEER"].flavour) && se.flags[SYS].eosMassCombat === true && se.flags[SYS].eosBlock === "12b" && /halved/.test(t(se)) && /Extra attack \(Siege Engineer\)/.test(t(se)));
  ok("3.12 \"Siegecraft Lore\" is a clause the core's picker does not read (so never blocks), as for Siege Savant since Block 1", d.core.prereq.parsePrerequisiteClause("Siegecraft Lore") === null && sv.system.prerequisites === "Siegecraft Lore");
  ok("3.13 Siege Savant says what the unit sheet does with it", /In mass combat \(Echoes of Steel's unit sheet\): \+2 circumstance on the siege attacks and Golem's Fist checks of a crew you lead\./.test(t(sv)));

  // ---- 4. the Foundry side, as source ----
  ok("4.1 the unit block's way in: sections, actions, Defence rows, turn-end work, attack targets", /export const B12_EXT = \{ sections: \[\], actions: \{\}, dbRows: \[\], turnEnd: \[\], attackTargets: \[\] \};/.test(W)
    && /const extraDB = B12_EXT\.dbRows\.flatMap\(\(f\) => \{ try \{ return f\(actor, u\) \?\? \[\]; \} catch \{ return \[\]; \} \}\);\s*bf\.db\.push\(\.\.\.extraDB\);/.test(W)
    && /const dbRows = \[\{ label: "Member's Defence", value: tv\.memberDB \}, \.\.\.tbf\.db, \.\.\.tv\.extraDB,/.test(W)
    && /if \(picked\.length === 1\) \{ const alt = B12_EXT\.attackTargets\.find\(\(h\) => h\.matches\(picked\[0\]\.actor\)\); if \(alt\) return alt\.attack\(actor, picked\[0\]\); \}/.test(W)
    && /for \(const f of B12_EXT\.turnEnd\) await f\(actor\);/.test(W) && /\$\{B12_EXT\.sections\.map\(/.test(W) && /\.\.\.B12_EXT\.actions\n\s*\}/.test(W));
  ok("4.2 Champion's Strike's damage goes into the one soldier's", /const dmgBonus = damageMods\(\{ mods: v\.mods \}\)\.reduce\(\(a, r\) => a \+ r\.value, 0\);\s*if \(dmgBonus\) formula = `\$\{formula\} \+ \$\{dmgBonus\}`;/.test(W));
  ok("4.3 a fortification is an NPC on its own sheet, its token linked; its block holds the type", /type: "npc", img: "icons\/svg\/castle\.svg",\s*flags: \{ core: \{ sheetClass: `\$\{MODULE_ID\}\.EoSFortSheet` \}, \[MODULE_ID\]: \{ \[FORT_FLAG\]: f \} \},\s*prototypeToken: \{ actorLink: true,/.test(U) && /if \(!globalThis\.game\?\.user\?\.isGM\) return warn\("Only the GM makes fortifications\."\);/.test(U));
  ok("4.4 a unit's Defence row: its fortification while it stands, or a siege tower it has (the better)", /if \(fort\) \{ const f = fortOf\(fort\); const b = fortDefence\(f\); if \(b\) rows\.push/.test(U) && /siegeKind\(i\.name\) === "tower"\)\) rows\.push\(\{ label: "Siege Tower \(mobile Strong field fortification\)", value: SIEGE_TOWER_DB \}\);/.test(U) && /return \[rows\.reduce\(\(a, b\) => \(b\.value > a\.value \? b : a\)\)\];/.test(U));
  ok("4.5 a unit attacking a fortification: DB 10 + its bonus, no critical, Hardness off one soldier × the attackers, applied at the GM", /const dc = fortTargetDB\(f, pick\.circ\);/.test(U) && /\/\/ A structure takes no critical: objects are immune to critical hits\. Champion's Strike's damage counts here too\.\s*const dmgBonus = damageMods\(\{ mods: v\.mods \}\)\.reduce\(\(a, r\) => a \+ r\.value, 0\);\s*const formula = dmgBonus \? `\$\{v\.formula \|\| "1d6"\} \+ \$\{dmgBonus\}` : \(v\.formula \|\| "1d6"\);\s*const roll = await new Roll\(formula\)\.evaluate\(\);\s*const dmg = unitVsFortDamage\(\{ individual: roll\.total, hardness, attackers: Math\.min\(v\.active, pick\.frontage \|\| v\.active\), canHarm: pick\.canHarm \}\);/.test(U) && /if \(dmg\.total > 0\) await onUnit\(fortActor, "fortDamage", \{ amount: dmg\.total, source: actor\.name \}\);/.test(U) && /B12_EXT\.attackTargets\.push\(\{ matches: isFort, attack: unitAttackFort \}\);/.test(U));
  ok("4.6 a unit attacking a fortification is refused as an attack on a unit would be, and by range", /const refused = attackRefusal\(\{ morale: v\.unit\.morale, order: v\.unit\.order, ranged: v\.ranged, adjacentHostile: adjacent && v\.ranged, attacked: v\.unit\.attacked, extraAttack: true \}\);/.test(U) && /if \(!v\.ranged && hexes > 1\) return warn/.test(U) && /if \(pick\.n === 1 && v\.unit\.attacked\) return warn/.test(U));
  ok("4.7 firing: the engine's refusal, its range, the crew leader's check with the unit's AB rows, the siege rows and Siege Savant", /const refused = siegeRefusal\(\{ kind, loaded: s\.loaded, attacked: v\.unit\.attacked, extra, morale: v\.unit\.morale, order: v\.unit\.order, adjacentHostile: adjacent, hexes, rangeFeet: whole\(sd\.rangeFeet\) \}\);\s*if \(refused\) return warn\(`\$\{engine\.name\}: \$\{refused\}\.`\);/.test(U)
    && /const range = kind === "missile" \? rangePenalty\(hexes, whole\(sd\.rangeFeet\)\) : \{ allowed: true, penalty: 0 \};/.test(U)
    && /const savant = featOf\(leader, "Siege Savant"\) \? \[\{ label: "Siege Savant", value: 2, type: "circumstance" \}\] : \[\];/.test(U)
    && /siegeAttackRows\(\{ underCrewed: short, exotic: Boolean\(sd\.exotic\), trained: s\.trained, order: v\.unit\.order, moved: v\.unit\.moved, adjacentHostile: adjacent, rangePenaltyValue: range\.penalty \}\)/.test(U)
    && /commanderCheck\(leader, \{ label: `\$\{engine\.name\}: \$\{actor\.name\} fires at \$\{tt\.actor\.name\}`, subtitle: `Siege attack against \$\{dbLine\}`, dc, extra: rows, skills: \["crafting"\], specialists: \/warfare\|siegecraft\/i, extraOptions: leaderOptions\(leader\)/.test(U)
    && /const crewLeaderOf = \(actor\) => commanderOf\(actor\) \?\? actor;/.test(U));
  ok("4.8 the target's DB: a unit's (with its fortification), or 10 + a fortification's bonus", /if \(isTargetUnit\) \{ const tv = unitView\(tt\.actor\); dc = tv\.db;/.test(U) && /else \{ f = fortOf\(tt\.actor\); dc = fortTargetDB\(f\);/.test(U));
  ok("4.9 R20: siege damage reaches a unit whole; a fortification less its Hardness once; a devastating strike tests Morale", /await onUnit\(tt\.actor, "damage", \{ amount: roll\.total, source: engine\.name \}\);\s*if \(devastating\) await onUnit\(tt\.actor, "morale", \{ trigger: "devastation" \}\);/.test(U) && /const total = siegeVsFortDamage\(roll\.total, hardness\);/.test(U) && /if \(total > 0\) await onUnit\(tt\.actor, "fortDamage", \{ amount: total, source: engine\.name \}\);/.test(U));
  ok("4.10 a siege critical against a unit adds the engine's dice; none against a structure", /if \(isTargetUnit\) \{\s*const \{ criticalSeverity \} = await import\(`\/systems\/\$\{SYSTEM_ID\}\/module\/combat\/attack\.mjs`\);\s*crit = criticalSeverity\(whole\(c\.outcome\?\.margin\), 0, 10\);\s*formula = withCriticalDice\(formula, crit\?\.bonusDice \?\? 0\);\s*\}/.test(U));
  ok("4.11 firing unloads the engine (or spends the extra attack) and is the unit's attack", /const state = extra \? \{ \.\.\.s, extraStamp: 0 \} : \{ \.\.\.s, \.\.\.afterFiring\(\{ underCrewed: short \}\) \};\s*await writeUnit\(actor, \{ attacked: true, siege: state \}\);/.test(U));
  ok("4.12 the Recovery Phase reloads, and an unspent extra attack lapses", /B12_EXT\.turnEnd\.push\(async \(actor\) => \{\s*if \(!enginesOf\(actor\)\.length\) return;\s*const u = unitOf\(actor\);\s*if \(u\.siege\.loaded && !u\.siege\.extraStamp\) return;\s*const next = \{ \.\.\.reloadTick\(u\.siege\), extraStamp: 0 \};/.test(U));
  ok("4.13 Siege Engineer: the feat on the commander, its player's conviction, then one extra attack this turn", /if \(!commander \|\| !featOf\(commander, "Siege Engineer"\)\) return warn/.test(U) && /if \(!await helpers\(\)\.spendConviction\(commander\)\) return warn/.test(U) && /await writeUnit\(actor, \{ siege: \{ \.\.\.u\.siege, extraStamp: turnStamp\(\) \} \}\);/.test(U) && /const extra = s\.extraStamp && s\.extraStamp === turnStamp\(\);/.test(U) && /setupTime\(sd\.setupMinutes, true\)/.test(U));
  ok("4.14 Q4: the Golem's Fist, adjacent, the leader's Siegecraft Lore or Warfare against the Hardness; a success breaches at the GM; 30 PP said", /if \(hexes > 1\) return warn\("The Golem's Fist must reach the wall/.test(U) && /commanderCheck\(leader, \{ label: `Golem's Fist: \$\{actor\.name\} grips \$\{tt\.actor\.name\}`, subtitle: `Against its Hardness, DC \$\{hardness\}`, dc: hardness, extra: rows, skills: \[\], specialists: \/warfare\|siegecraft\/i/.test(U) && /if \(!golemFistBreaches\(degree\)\) return card/.test(U) && /const bare = skilled \? \[\] : \[\{ key: "u:none", label: "No Siegecraft Lore or Warfare: the d20 alone", total: 0,/.test(U) && /extraOptions: bare, prefer: \/siegecraft\/i \}\);/.test(U) && /await onUnit\(tt\.actor, "fortBreach",/.test(U) && /const pp = `\$\{GOLEM_FIST_PP\} PP, pooled from the crew's own/.test(U));
  ok("4.15 a magic unit may not cast while Routing, adjacent, or after its attack; the cast is its attack", /if \(v\.unit\.morale === "routing"\) return warn\("A Routing unit cannot cast\."\);/.test(U) && /if \(adjacent\) return warn\(`\$\{actor\.name\} is adjacent to a hostile unit: a magic unit cannot cast until it Disengages or is protected\.`\);/.test(U) && /if \(v\.unit\.attacked\) return warn/.test(U) && /const pp = magicPP\(spell\.system\?\.ppCost, casters\);\s*const cat = SPELL_CATEGORIES\[pick\.category\] \?\? SPELL_CATEGORIES\.control;\s*await writeUnit\(actor, \{ attacked: true \}\);/.test(U));
  ok("4.16 R28: the spell's defaults are the core's: Spellcraft's total and 10 + PP + casting ability", /const attack = whole\(sys\.magic\?\.spellcraft\?\.total\);/.test(U) && /const dc = 10 \+ pp \+ ability;/.test(U) && /Save DC = 10 \+ PP Cost \+ Casting Ability Score \+ Other Modifiers\./.test(d.core.resolution + fs.readFileSync(path.join(CORE, "module", "magic", "casting.mjs"), "utf8")) && /const spellcraft = system\.magic\?\.spellcraft;/.test(d.core.actor));
  ok("4.16b choosing a spell fills the cast form from that spell's own data", /x\.spell\.addEventListener\("change", \(\) => \{\s*const sp = spells\.find\(\(s\) => s\.id === x\.spell\.value\);\s*if \(!sp\) return;\s*const dd = spellDefaults\(actor, sp\);/.test(U) && /x\.dc\.value = dd\.dc; x\.formula\.value = dd\.formula;/.test(U) && /\], refill\);/.test(U) && /\.\.\.\(render \? \{ render \} : \{\}\)/.test(U));
  ok("4.17 a spell attack: rolled against the target's DB, damage once (with critical dice), the soldiers' defences, × the soldiers reached", /const affected = soldiersAffected\(\{ area: pick\.area, casters, targetActive: tv\.active \}\);/.test(U) && /const each = await soldierTakes\(target, roll\.total, pick\.type, \{ magical: true \}\);\s*const total = each\.taken \* affected;/.test(U));
  ok("4.18 a save spell: rolled once by the caster, the save and the basic save's share at the target's owner", /return onUnit\(target, "spellSave", \{ save: pick\.save, dc: pick\.dc, amount: roll\.total,/.test(U) && /const \{ basicSavingThrow \} = await import\(`\/systems\/\$\{SYSTEM_ID\}\/module\/dice\/resolution\.mjs`\);\s*const b = basicSavingThrow\(degree, whole\(c\.outcome\?\.margin\)\);\s*mult = b\.damageMultiplier; extraDice = b\.bonusBaseDamage;/.test(U) && /export function basicSavingThrow\(degreeKey, margin = null\)/.test(d.core.resolution) && /if \(total > 0\) await unitOps\(\)\.damage\(actor, \{ amount: total, source \}\);/.test(U));
  ok("4.19 R29: a fear spell is a Will save; Failure or worse tests Morale", /if \(fear\) \{\s*const failed = \["failure", "fumble", "blunder"\]\.includes\(degree\);/.test(U) && /if \(failed\) await rollMorale\(actor, \{ trigger: "devastation" \}\);/.test(U));
  ok("4.20 healing × the casters; protection laid on the target as a modifier, replacing the same spell's", /const amount = roll\.total \* casters;/.test(U) && /return onUnit\(target, "heal", \{ amount \}\);/.test(U) && /const mod = \{ key: `spell:\$\{spell\.name\}`, label: spell\.name, \[pick\.stat\]: pick\.bonus, until: pick\.until \};/.test(U) && (U.match(/mods: \[\.\.\.u\.mods\.filter\(\(x\) => x\.key !== m\.key\), \.\.\.stampMods\(\[m\], ownTurn\(actor\)\)\]/g) ?? []).length === 2);
  ok("4.21 Champion's Strike lays its modifier; Inspire rolls the hero's skill against DC 15 and applies its result", /const m = championMod\(pick\.v, pick\.dmg\);\s*const u = unitOf\(actor\);\s*await writeUnit\(actor, \{ mods: \[\.\.\.u\.mods\.filter\(\(x\) => x\.key !== m\.key\), \.\.\.stampMods\(\[m\], ownTurn\(actor\)\)\] \}\);/.test(U) && /commanderCheck\(hero, \{ label: `Inspire: \$\{actor\.name\}`, subtitle: `Inspire \(/.test(U) && /dc: INSPIRE_DC, skills: \["diplomacy", "perform", "religion", "intimidate", "survival"\]/.test(U) && /const r = inspireResult\(aim, degree, unitOf\(actor\)\.morale\);/.test(U));
  ok("4.22 the fortification's and breach's changes are made at the GM, through the unit queue", /registerUnitOp\("fortDamage",/.test(U) && /registerUnitOp\("fortBreach",/.test(U) && /registerUnitOp\("addMod",/.test(U) && /registerUnitOp\("spellSave",/.test(U) && /export function registerUnitOp\(name, fn\) \{ UNIT_OPS\[name\] = fn; \}/.test(W));
  ok("4.23 the fortification sheet writes its own block's fields", ["type", "dbBonus", "perSection", "sections", "material", "hardnessOverride", "hp", "note"].every((f) => U.includes(`name="\${FF("${f}")}"`)) && /form: \{ submitOnChange: true, closeOnSubmit: false \}/.test(U));
  ok("4.24 the unit sheet's 12b buttons are actions", ["eosOpenFort", "eosLeaveFort", "eosSetFort", "eosNewFort", "eosFire", "eosSiegeEngineer", "eosCast", "eosOpenHero", "eosClearHero", "eosSetHero", "eosChampion", "eosInspire"].every((a) => new RegExp(`${a}: async function`).test(U) && U.includes(`data-action="${a}"`)));

  ok("4.25 an engine joining a unit weighs nothing there (crewed, not carried); its printed weight stays in the pack", /export function onPreCreateItemB12b\(item\) \{\s*if \(!isUnit\(item\?\.parent\) \|\| !item\?\.flags\?\.\[MODULE_ID\]\?\.\[SIEGE_FLAG\]\) return;\s*if \(Number\(item\.system\?\.weight \?\? 0\) !== 0\) item\.updateSource\(\{ "system\.weight": 0 \}\);/.test(U) && /Hooks\.on\("preCreateItem", \(item\) => \{ onPreCreateItemB12b\(item\); \}\);/.test(d.wiring.script) && item("Catapult").system.weight === 2000);

  ok("4.26 a fortification re-sized stays as whole as it was; its material follows a new type unless chosen", same(d.resize, [{ hp: 200, material: "stoneStructure" }, {}, { hp: 200 }, { hp: 200 }, {}])
    && /export function onPreUpdateActorB12b\(actor, changes\) \{\s*if \(!isFort\(actor\)\) return;/.test(U) && /const patch = fortResize\(actor\.flags\[MODULE_ID\]\[FORT_FLAG\], raw\);/.test(U) && /Hooks\.on\("preUpdateActor", \(actor, changes\) => \{ onPreUpdateActorB12b\(actor, changes\); \}\);/.test(d.wiring.script));

  // ---- 5. wiring ----
  const scr = d.wiring.script;
  const pack = d.wiring.manifest.packs.find((p) => p.name === "eos-siege-weapons");
  ok("5.1 the manifest is 0.19.0 or 0.19.1 on TRG Prime 3.721.32, or 0.20.0 on 3.721.33 (Block 13)", ((["0.19.0", "0.19.1"].includes(d.wiring.manifest.version) && ["3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && /const REQUIRED_SYSTEM = "3\.721\.3[23]";/.test(scr)) || (["0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.10"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.33" && /const REQUIRED_SYSTEM = "3\.721\.33";/.test(scr))));
  ok("5.2 the siege pack is declared, an Item pack extending the core's gear", pack?.path === "packs/eos-siege-weapons" && pack.type === "Item" && pack.flags?.[SYS]?.extends === "gear");
  ok("5.3 the siege pack and Siege Engineer are built into the release", /import \{ FEATS_B12B, PACKS_12B \} from "\.\/block12b\.mjs";/.test(d.wiring.foundation) && /\.\.\.FEATS_B12A, \.\.\.FEATS_B12B(, \.\.\.FEATS_B13)?\] \}/.test(d.wiring.foundation) && /\.\.\.PACKS_11B,\n[^\n]*\n\s*\.\.\.PACKS_12B\n\];/.test(d.wiring.foundation));
  ok("5.4 the fortification sheet is registered for NPCs, not the default; its changes redraw the units", /registerSheet\("trg-echoes-of-steel", fortSheetClass\(\), \{ types: \["npc"\], makeDefault: false, label: "Echoes of Steel: Fortification" \}\);/.test(scr) && /Hooks\.on\("updateActor", \(actor\) => \{ onUpdateActorB12b\(actor\); \}\);/.test(scr));
  ok("5.5 12b is imported (so it joins the unit sheet before the sheet is made), and its API offers createFortification", /import \{ fortSheetClass, onUpdateActorB12b, onPreCreateItemB12b, onPreUpdateActorB12b, createFortification \} from "\.\.\/module\/block12b-units\.mjs";/.test(scr) && /mod\.api = \{ \.\.\.\(mod\.api \?\? \{\}\), createFortification \};/.test(scr));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block12b: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block12b: OK — ${checks} checks.`);
}
