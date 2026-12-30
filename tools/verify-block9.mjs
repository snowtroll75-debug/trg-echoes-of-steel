#!/usr/bin/env node
/**
 * verify-block9 — Block 9: the eight Grimoire spells of no class (Chapter 9):
 * Armour Lock, Bulwark Line, Concussive Wave, Grasp of Steel, Interposing Veil,
 * Riven Ground, Siegehammer and Steadfast Heart.
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block9.mjs
 *
 * What is checked: the book against the packs (1), each spell's rows through
 * the core's own readers (2), the module's decisions (3), the registrations
 * through the core's API (4), how it is wired (5).
 *
 * HARNESS ONLY. Nothing here drives Foundry: the casts, the offer and the
 * question to the attacker are read as source, not run.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "trpg-prime"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
process.on("unhandledRejection", (err) => { if (!/\/systems\/trg-prime\//.test(String(err?.message ?? "") + String(err?.url ?? ""))) throw err; });
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b9-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const auto = await load(ROOT, "module", "block9-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block9.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const all = readDir(path.join(ROOT, "packs-source", "eos-spells"));
  const NAMES = [...auto.SPELLS_9];
  return {
    book: readJson(path.join(ROOT, "tools", "content", "book-text-grimoire.json")),
    spells: all.filter((s) => NAMES.includes(s.name)), otherSpells: all.filter((s) => !NAMES.includes(s.name)),
    compiledSpells: await readPack(path.join(ROOT, "packs", "eos-spells")),
    auto: { ...auto }, content: { ...content }, registerContent: reg.registerContent,
    core: {
      spellNames: readJson(path.join(DUMP, "spells.json")).map((s) => s.name),
      warp: await load(CORE, "module", "magic", "spell-warp.mjs"), wall: await load(CORE, "module", "magic", "wall-spell.mjs"),
      terrain: await load(CORE, "module", "magic", "difficult-terrain.mjs"), relief: await load(CORE, "module", "magic", "condition-relief.mjs"),
      duration: await load(CORE, "module", "magic", "effect-duration.mjs"), spellConditional: await load(CORE, "module", "magic", "spell-conditional.mjs"),
      conditionals: await load(CORE, "module", "conditionals.mjs"), defenceDC: await load(CORE, "module", "combat", "defence-dc.mjs"),
      offer: await load(CORE, "module", "combat", "defence-offer.mjs"), oneAttack: await load(CORE, "module", "combat", "one-attack.mjs"),
      casting: await load(CORE, "module", "magic", "casting.mjs"), range: await load(CORE, "module", "magic", "spell-range.mjs"),
      kinds: await load(CORE, "module", "magic", "effect-kinds.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      src: {
        system: readJson(path.join(CORE, "system.json")),
        basicActions: fs.readFileSync(path.join(CORE, "module", "data", "basic-actions.mjs"), "utf8"),
        offerWorkflow: fs.readFileSync(path.join(CORE, "module", "combat", "defence-offer-workflow.mjs"), "utf8"),
        attack: fs.readFileSync(path.join(CORE, "module", "combat", "attack-workflow.mjs"), "utf8"),
        cast: fs.readFileSync(path.join(CORE, "module", "magic", "cast-workflow.mjs"), "utf8"),
        effects: fs.readFileSync(path.join(CORE, "module", "magic", "spell-effects.mjs"), "utf8"),
        wallWorkflow: fs.readFileSync(path.join(CORE, "module", "magic", "wall-spell-workflow.mjs"), "utf8"),
        apiWorkflow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8")
      }
    },
    wiring: {
      registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")),
      source: read("module", "block9-automations.mjs"), foundation: read("tools", "content", "foundation.mjs")
    }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
const norm = (x) => strip(x).replace(/\s+([:;,.])/g, "$1");

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto, C = d.core, K = d.content;
  const sp = (n) => d.spells.find((s) => s.name === n);
  const sys = (n) => sp(n)?.system ?? {};
  const rows = (n, kind) => (sys(n).effects ?? []).filter((e) => e.kind === kind);
  const text = (n) => norm(sys(n).description ?? "");
  const src = d.wiring.source;
  const NAMES = [...A.SPELLS_9];
  // The core's own aggregation of a warp bought `times` times.
  const warped = (n, picks) => C.warp.aggregateWarpSelection(sys(n).warps, Object.fromEntries(Object.entries(picks).map(([i, t]) => [`warp-${i}`, t]))).mods;
  const bookLines = (n) => K.bookText(n).split("\n\n").map((l) => l.trim()).filter(Boolean);

  // ---- 1. the book and the packs ----
  ok("1.1 eight spells, the book's eight, in the spells pack", NAMES.length === 8 && d.spells.length === 8 && same(NAMES, [...K.SPELL_NAMES_B9]) && NAMES.every((n) => sp(n)?.type === "spell" && typeof d.book[n] === "string"));
  ok("1.2 every printed line is in its spell", NAMES.every((n) => bookLines(n).every((l) => text(n).includes(norm(l)))));
  ok("1.3 the printed PP", same(NAMES.map((n) => sys(n).ppCost), [4, 6, 4, 2, 2, 4, 8, 2]) && NAMES.every((n) => new RegExp(`PP ${sys(n).ppCost}\\b`).test(bookLines(n)[0])));
  ok("1.4 the printed traits", NAMES.every((n) => sys(n).traits.toUpperCase().split(", ").join(" ") === bookLines(n)[1].replace(/\*/g, "").trim()));
  ok("1.5 the printed traditions", NAMES.every((n) => norm(d.book[n]).includes(`Tradition ${sys(n).tradition}`)) && sys("Siegehammer").tradition === "arcane" && sys("Steadfast Heart").tradition === "divinity, verdant");
  ok("1.6 the printed cast: 2 AP, Siegehammer 3, Interposing Veil a reaction with a somatic component alone", same(NAMES.map((n) => sys(n).castAP), [2, 2, 2, 2, "Reaction", 2, 3, 2]) && same(sys("Interposing Veil").components, { somatic: true, verbal: false, material: false, focus: false }) && NAMES.filter((n) => n !== "Interposing Veil").every((n) => sys(n).components.somatic && sys(n).components.verbal));
  ok("1.7 the printed range, area, targets and saving throw", sys("Armour Lock").range === "30 feet" && sys("Armour Lock").targets === "1 creature wearing medium or heavy armour" && sys("Armour Lock").defence === "Fortitude" && sys("Bulwark Line").range === "60 feet" && sys("Bulwark Line").area === "20-foot-long, 5-foot-high wall" && sys("Concussive Wave").area === "15-foot cone" && sys("Concussive Wave").defence === "Basic Fortitude" && sys("Grasp of Steel").range === "touch" && sys("Interposing Veil").range === "15 feet" && sys("Riven Ground").range === "60 feet" && sys("Riven Ground").area === "10-foot radius" && sys("Siegehammer").range === "60 feet" && sys("Siegehammer").targets === "1 unattended object or section of a structure" && sys("Steadfast Heart").range === "touch" && NAMES.every((n) => [sys(n).range, sys(n).area, sys(n).targets, sys(n).defence].filter(Boolean).every((v) => norm(d.book[n]).includes(v))));
  ok("1.8 the printed duration", sys("Armour Lock").duration === "until the end of the target's next turn" && sys("Bulwark Line").duration === "1 minute (D)" && sys("Grasp of Steel").duration === "1 minute" && sys("Riven Ground").duration === "1 minute (D)" && sys("Steadfast Heart").duration === "1 minute" && ["Concussive Wave", "Interposing Veil", "Siegehammer"].every((n) => sys(n).duration === "" && !/Duration/.test(d.book[n])));
  ok("1.9 the printed damage and base damage", same(sys("Concussive Wave").damage, { formula: "3d6", type: "force", persistent: "" }) && sys("Concussive Wave").baseDamage === "1d6" && same(sys("Siegehammer").damage, { formula: "6d10", type: "force", persistent: "" }) && sys("Siegehammer").baseDamage === "1d10" && NAMES.filter((n) => !["Concussive Wave", "Siegehammer"].includes(n)).every((n) => !sys(n).damage.formula && !sys(n).baseDamage));
  ok("1.10 every printed warp is offered at its printed cost, in its printed words", NAMES.every((n) => K.printedWarps(n).length > 0 && K.printedWarps(n).every((w) => sys(n).warps.some((x) => x.ppCost % w.pp === 0 && x.text.startsWith(w.text)))) && NAMES.filter((n) => n !== "Interposing Veil").every((n) => same(sys(n).warps.map((w) => [w.ppCost, w.text]), K.printedWarps(n).map((w) => [w.pp, w.text]))));
  ok("1.17 Riven Ground's +4 PP warp is Graham's wording of 6 December 2026: formidable terrain, which the core rulebook has; the supplied \"greater difficult terrain\" is gone", sys("Riven Ground").warps[1].text === "the affected ground becomes formidable terrain instead (select once)" && /\+4 PP: the affected ground becomes formidable terrain instead \(select once\)\./.test(text("Riven Ground")) && !/greater difficult terrain/i.test(text("Riven Ground")) && /greater difficult terrain/.test(d.book["Riven Ground"]) && same(Object.keys(K.TEXT_CHANGES_B9), ["Riven Ground"]) && NAMES.filter((n) => n !== "Riven Ground").every((n) => K.bookText(n) === d.book[n]));
  ok("1.11 Riven Ground has its two printed warps and no other (the audit's range and duration warps were Shield Other's)", sys("Riven Ground").warps.length === 2 && !sys("Riven Ground").warps.some((w) => /range|duration/i.test(w.text)));
  ok("1.12 the category: two saves, one attack, five utility; none a specialist spell", same(NAMES.map((n) => sys(n).category), ["save", "utility", "save", "utility", "utility", "utility", "attack", "utility"]) && NAMES.every((n) => sys(n).specialist === false && sys(n).specialistClass === "" && sys(n).innate === false));
  ok("1.13 every spell says what Foundry does with it", NAMES.every((n) => /In Foundry: /.test(strip(sys(n).description))));
  ok("1.14 none takes a core spell's name, or another of the module's", NAMES.every((n) => !C.spellNames.includes(n) && !C.spellNames.map((x) => x.toLowerCase()).includes(n.toLowerCase()) && !d.otherSpells.some((o) => o.name === n)) && d.otherSpells.length === 11);
  ok("1.15 the compiled pack holds the same eight", d.compiledSpells.length === 19 && d.spells.every((s) => { const c = d.compiledSpells.find((x) => x._id === s._id); return c && c.name === s.name && same(c.system, s.system) && same(c.flags, s.flags); }));
  ok("1.16 every row is a kind the core handles", NAMES.every((n) => (sys(n).effects ?? []).every((e) => C.kinds.HANDLED_EFFECT_KINDS.includes(e.kind))));

  // ---- 2. the rows, through the core's own readers ----
  // Armour Lock
  ok("2.1 Armour Lock: a success is −5 feet status to all Speeds; a failure Slowed 1; a fumble Slowed 2; a critical nothing", same(sys("Armour Lock").effects.map((e) => [e.kind, e.onSave, e.slot ?? e.condition, e.value, e.bonusType ?? null]), [["bonus", ["success"], "allSpeeds", -5, "status"], ["condition", ["failure"], "slowed", 1, null], ["condition", ["fumble"], "slowed", 2, null]]) && /Success The target takes a [-–−]+5-foot status penalty to Speed/.test(strip(d.book["Armour Lock"])) && /Failure The target is Slowed 1\./.test(strip(d.book["Armour Lock"])) && /Fumble The target is Slowed 2\./.test(strip(d.book["Armour Lock"])));
  ok("2.2 Armour Lock: each row ends as the core's own \"until the end of its next turn\" does (reading 3), which the core can read", sys("Armour Lock").effects.every((e) => e.duration === K.TARGETS_NEXT_TURN && C.duration.parseSpellDuration(C.duration.effectDurationText(e, sys("Armour Lock").duration))?.rounds === 2) && C.duration.unreadableEffectDurations(sys("Armour Lock").effects).length === 0);
  ok("2.3 Armour Lock: +2 PP is one more target, each time", warped("Armour Lock", { 0: 1 }).extraTargets === 1 && warped("Armour Lock", { 0: 3 }).extraTargets === 3);
  // Bulwark Line
  const wall = C.wall.normaliseWall(rows("Bulwark Line", "wall")[0]);
  ok("2.4 Bulwark Line: a wall 20 feet long and 5 high that blocks neither movement nor sight, on an unoccupied line", wall?.lengthFeet === 20 && wall.heightFeet === 5 && wall.block === null && wall.unobstructed === true && same(wall.forms, ["line"]) && !wall.crossing && !wall.turn && /Creatures may move and see through it normally/.test(d.book["Bulwark Line"]) && /unoccupied straight line/.test(d.book["Bulwark Line"]));
  ok("2.5 Bulwark Line: +2 PP is 10 feet longer each time; +4 PP is 10 minutes, once", C.wall.normaliseWall(rows("Bulwark Line", "wall")[0], warped("Bulwark Line", { 0: 2 })).lengthFeet === 40 && warped("Bulwark Line", { 1: 1 }).durationText === "10 minutes" && C.warp.warpMaxTimes(sys("Bulwark Line").warps[1]) === 1);
  // Concussive Wave
  ok("2.6 Concussive Wave: a failure is 5 feet away; a fumble 10 feet away and prone; nothing on a success", same(sys("Concussive Wave").effects.map((e) => [e.kind, e.onSave, e.feet ?? e.condition, e.direction ?? null]), [["forcedMove", ["failure"], 5, "away"], ["forcedMove", ["fumble"], 10, "away"], ["condition", ["fumble"], "prone", null]]) && /On a failed save, the creature is also pushed 5 feet directly away from you\. On a fumble, it is pushed 10 feet and falls prone/.test(d.book["Concussive Wave"]));
  ok("2.7 Concussive Wave: the core's forced move is the Shove's own, which provokes nothing and stops at a wall", /const moved = await forceMoveAway\(caster, target, feet\);/.test(C.src.effects) && /if \(feet <= 0 \|\| String\(effect\.direction \?\? "away"\) !== "away"\)/.test(C.src.effects));
  ok("2.8 Concussive Wave: +2 PP is 1d6 more each time; +2 PP is a cone 5 feet larger each time", warped("Concussive Wave", { 0: 2 }).damageDice === "2d6" && warped("Concussive Wave", { 1: 2 }).areaGrowth === 10);
  // Grasp of Steel
  const graspSpec = C.spellConditional.normaliseSpellConditional(rows("Grasp of Steel", "conditional")[0], C.conditionals.normaliseConditional);
  const graspGrants = (bonus) => C.spellConditional.warpedGrants(graspSpec, { bonusValue: bonus, bonusMax: 4 }, C.warp.warpedBonusValue);
  ok("2.9 Grasp of Steel: +2 status on Disarm, Grapple and Shove, applied unasked; a tick box where the target itself rolls to resist", graspSpec?.grants.length === 3 && same(graspSpec.grants.map((g) => [g.value, g.type, g.auto === true]), [[2, "status", true], [2, "status", false], [2, "status", false]]) && same(rows("Grasp of Steel", "conditional")[0].grants.map((g) => g.when), [{ actions: ["disarmAttack", "grappleAttack", "shoveAttack"] }, { checkTypes: ["save"] }, { actions: ["escape"] }]));
  ok("2.10 Grasp of Steel: the manoeuvres are the core's own, each rolled against the DC the spell raises", same([...K.GRASP_ACTIONS], ["disarmAttack", "grappleAttack", "shoveAttack"]) && /key: "disarmAttack",[^}]*?against: "attackDC"/s.test(C.src.basicActions) && /key: "grappleAttack",[^}]*?against: "fortitudeDC"/s.test(C.src.basicActions) && /key: "shoveAttack",[^}]*?against: "fortitudeDC"/s.test(C.src.basicActions));
  const graspDCs = rows("Grasp of Steel", "defenceDC").map((r) => C.defenceDC.defenceDCRowFrom(r, "Grasp of Steel", 0));
  ok("2.11 Grasp of Steel: \"increase that DC by the spell's bonus instead\": the Attack DC against Disarm, the Fortitude DC against Grapple and Shove, +2 status", graspDCs.length === 2 && graspDCs.every((r) => r.error === null && r.row.value === 2 && r.row.type === "status") && same(graspDCs.map((r) => [r.row.dc, r.row.when.actions]), [["attackDC", ["disarmAttack"]], ["fortitudeDC", ["grappleAttack", "shoveAttack"]]]));
  ok("2.12 Grasp of Steel: +4 PP is +1, to +4 at most (twice); the tick boxes and the DCs rise with it; +2 PP is 10 minutes, once", same(graspGrants(1).map((g) => g.value), [3, 3, 3]) && same(graspGrants(2).map((g) => g.value), [4, 4, 4]) && same(graspGrants(3).map((g) => g.value), [4, 4, 4]) && C.warp.warpMaxTimes(sys("Grasp of Steel").warps[0]) === 2 && same(warped("Grasp of Steel", { 0: 2 }).bonusValue, 2) && warped("Grasp of Steel", { 0: 1 }).bonusMax === 4 && warped("Grasp of Steel", { 1: 1 }).durationText === "10 minutes" && C.warp.warpMaxTimes(sys("Grasp of Steel").warps[1]) === 1);
  // Interposing Veil
  ok("2.13 Interposing Veil: +4 PP is +1 to the DB bonus, twice at most (+4)", warped("Interposing Veil", { 0: 2 }).bonusValue === 2 && warped("Interposing Veil", { 0: 1 }).bonusMax === 4 && C.warp.warpMaxTimes(sys("Interposing Veil").warps[0]) === 2);
  ok("2.14 Interposing Veil: \"+2 PP: increase the range by 15 feet (max 60 feet)\" as its three steps, each at the printed cost for that many purchases, read by the core's range", same(sys("Interposing Veil").warps.slice(1).map((w) => [w.ppCost, w.mods.rangeOverride, w.maxTimes]), [[2, "30 feet", 1], [4, "45 feet", 1], [6, "60 feet", 1]]) && same([...K.VEIL_RANGES], [30, 45, 60]) && [1, 2, 3].every((i) => C.range.spellRangeFeet(C.range.warpedRange(sys("Interposing Veil").range, warped("Interposing Veil", { [i]: 1 }))) === 15 + 15 * i) && C.range.spellRangeFeet(sys("Interposing Veil").range) === 15);
  ok("2.15 Interposing Veil: no row of its own lays the bonus (the offer does, for one attack)", same((sys("Interposing Veil").effects ?? []).map((e) => e.kind), ["note"]));
  // Riven Ground
  const terrain = (mods = {}) => C.terrain.normaliseDifficultTerrain(rows("Riven Ground", "difficultTerrain")[0], mods);
  ok("2.16 Riven Ground: the core's difficult terrain on its area; with the +4 PP warp its formidable terrain (×3), once", terrain()?.multiplier === C.terrain.DIFFICULT_MULTIPLIER && terrain(warped("Riven Ground", { 1: 1 })).multiplier === C.terrain.FORMIDABLE_MULTIPLIER && C.terrain.FORMIDABLE_MULTIPLIER === 3 && C.warp.warpMaxTimes(sys("Riven Ground").warps[1]) === 1 && rows("Riven Ground", "difficultTerrain")[0].target === "area");
  ok("2.17 Riven Ground: +2 PP is a radius 5 feet larger each time", warped("Riven Ground", { 0: 3 }).areaGrowth === 15);
  // Siegehammer
  ok("2.18 Siegehammer is cast at an object: the core asks for no creature (Q3)", C.casting.spellTargetsObject(sp("Siegehammer")) === true && NAMES.filter((n) => n !== "Siegehammer").every((n) => !C.casting.spellTargetsObject(sp(n))) && /if \(spellTargetsObject\(spell\)\) \{\n\s*const \{ withTargetsReleased \}/.test(C.src.cast));
  ok("2.19 Siegehammer: +2 PP is 1d10 more each time; +4 PP is 5 more DR ignored, twice at most (15)", warped("Siegehammer", { 0: 3 }).damageDice === "3d10" && warped("Siegehammer", { 1: 2 }).bonusValue === 10 && warped("Siegehammer", { 1: 1 }).bonusMax === 15 && C.warp.warpMaxTimes(sys("Siegehammer").warps[1]) === 2);
  // Steadfast Heart
  const heartSpec = C.spellConditional.normaliseSpellConditional(rows("Steadfast Heart", "conditional")[0], C.conditionals.normaliseConditional);
  ok("2.20 Steadfast Heart: +2 status on saves against effects with the Fear trait, applied unasked", heartSpec?.grants.length === 1 && heartSpec.grants[0].value === 2 && heartSpec.grants[0].type === "status" && heartSpec.grants[0].auto === true && same(rows("Steadfast Heart", "conditional")[0].grants[0].when, { checkTypes: ["save"], traits: ["fear"] }));
  const relief = C.relief.normaliseConditionRelief(rows("Steadfast Heart", "conditionRelief")[0]);
  ok("2.21 Steadfast Heart: Frightened reduced by 1, once a minute for a creature whoever casts (Q4; core 3.721.24, G4)", relief?.condition === "frightened" && relief.amount === 1 && relief.oncePerMinute === "steadfastHeart" && relief.oncePerDay === null && (() => { const rec = C.relief.markRelievedAt({}, relief.oncePerMinute, 100); return C.relief.relievedWithinMinute(rec, relief.oncePerMinute, 159) === true && C.relief.relievedWithinMinute(rec, relief.oncePerMinute, 160) === false && C.relief.relievedWithinMinute({}, relief.oncePerMinute, 100) === false; })());
  ok("2.22 Steadfast Heart: +2 PP is one more creature and a range of 30 feet; +4 PP is +1, to +4 at most (twice)", same([warped("Steadfast Heart", { 0: 1 }).extraTargets, warped("Steadfast Heart", { 0: 1 }).rangeOverride], [1, "30 feet"]) && warped("Steadfast Heart", { 0: 2 }).extraTargets === 2 && C.spellConditional.warpedGrants(heartSpec, { bonusValue: 2, bonusMax: 4 }, C.warp.warpedBonusValue)[0].value === 4 && C.warp.warpMaxTimes(sys("Steadfast Heart").warps[1]) === 2);

  // ---- 3. the module's decisions ----
  const armour = (category, equipped = true, type = "armour") => ({ type, system: { category, equipped } });
  ok("3.1 Armour Lock: medium or heavy body armour, worn; not light, not unworn, not a shield (reading 2)", A.wearsLockableArmour([armour("Medium")]) && A.wearsLockableArmour([armour("Heavy")]) && !A.wearsLockableArmour([armour("Light")]) && !A.wearsLockableArmour([armour("Other")]) && !A.wearsLockableArmour([armour("Heavy", false)]) && !A.wearsLockableArmour([armour("Heavy", true, "shield")]) && !A.wearsLockableArmour([]));
  ok("3.2 Armour Lock: refused naming each target out of armour; not refused when all are in it, or none is targeted", A.armourLockRefusalFor([{ name: "Asha", items: [armour("Light")] }, { name: "Bren", items: [armour("Heavy")] }]) === "Armour Lock: Asha is not wearing medium or heavy armour." && /Asha, Cole are not wearing/.test(A.armourLockRefusalFor([{ name: "Asha", items: [] }, { name: "Cole", items: [] }])) && A.armourLockRefusalFor([{ name: "Bren", items: [armour("Medium")] }]) === "" && A.armourLockRefusalFor([]) === "");
  ok("3.3 Bulwark Line: asked of missile and thrown weapon Strikes while one stands; never of melee, a spell attack, a save, or with none standing (reading 4)", A.bulwarkAsked({ type: "attack", attackMode: "ranged", lines: 1 }) && A.bulwarkAsked({ type: "attack", attackMode: "Ranged", lines: 2 }) && !A.bulwarkAsked({ type: "attack", attackMode: "melee", lines: 1 }) && !A.bulwarkAsked({ type: "attack", attackMode: "", lines: 1 }) && !A.bulwarkAsked({ type: "save", attackMode: "ranged", lines: 1 }) && !A.bulwarkAsked({ type: "attack", attackMode: "ranged", lines: 0 }));
  ok("3.11 the mode asked for is the one the core's Strike gives its check: \"ranged\" for a missile weapon or a weapon thrown, \"melee\" otherwise (found live in 0.13.0)", /\n    attackMode: isRanged \? "ranged" : "melee",\n/.test(C.src.attack) && /const isRanged = inherentRanged \|\| thrownByDistance;/.test(C.src.attack) && same([...A.BULWARK_MODES], ["ranged"]));
  ok("3.12 Interposing Veil says which range warp reaches before the warps are chosen", A.veilRangeLine(10) === "" && /take the range warp for 30 feet \(\+2 PP\)/.test(A.veilRangeLine(20)) && /40 feet away: take the range warp for 45 feet \(\+4 PP\)/.test(A.veilRangeLine(40)) && /60 feet \(\+6 PP\)/.test(A.veilRangeLine(60)) && A.veilRangeLine(70) === "" && /const reach = veilRangeLine\(feet\);\n  if \(reach\) globalThis\.ui\?\.notifications\?\.info\(`Interposing Veil: \$\{reach\}`\);\n  const result = await h\(\)\.castAsReaction/.test(src));
  ok("3.4 Bulwark Line: lesser cover, or the step from lesser to standard, is 2 on the attack roll, untyped, and never more", same({ ...A.BULWARK_ROW }, { label: "Bulwark Line (cover)", value: -2, type: "untyped" }) && /lesser cover \(\+2 DB\), or standard cover \(\+4 DB\) if the target already has lesser cover/.test(d.book["Bulwark Line"]) && /Multiple Bulwark Lines cannot increase the cover/.test(d.book["Bulwark Line"]));
  ok("3.5 Bulwark Line: found on the scene by the name the core's wall record carries", A.bulwarkLinesAmong([{ label: "Bulwark Line" }, { label: "Wall Of Fire" }, { label: "bulwark line" }, null]) === 2 && A.bulwarkLinesAmong([]) === 0 && /label: spellName,/.test(C.src.wallWorkflow) && C.wall.WALL_FLAG === "wallSpell" && /r\.getFlag\?\.\(SYSTEM_ID, "wallSpell"\)/.test(src));
  ok("3.6 Interposing Veil: +2, +3 with the warp once, +4 with it twice, never more", same([A.veilBonus(0), A.veilBonus(1), A.veilBonus(2), A.veilBonus(5), A.veilBonus(undefined)], [2, 3, 4, 4, 2]));
  ok("3.7 Interposing Veil: the range warp needed for a distance: none to 15 feet, one to 30, two to 45, three to 60, none reaches beyond", same([0, 15, 16, 30, 31, 45, 46, 60, 61].map((f) => A.veilRangeSteps(f)), [0, 0, 1, 1, 2, 2, 3, 3, null]));
  ok("3.8 Interposing Veil: not offered without the PP the cast that reaches would cost, beyond 60 feet, or when the spell cannot be cast today", A.veilRefusal({ pp: 2, ppCost: 2, feet: 10 }) === null && A.veilRefusal({ pp: 1, ppCost: 2, feet: 10 }) === "needs 2 PP" && A.veilRefusal({ pp: 5, ppCost: 2, feet: 40 }) === "needs 6 PP" && A.veilRefusal({ pp: 6, ppCost: 2, feet: 40 }) === null && A.veilRefusal({ pp: 50, ppCost: 2, feet: 65 }) === "beyond 60 feet" && A.veilRefusal({ pp: 50, feet: 10, blocked: "not prepared today" }) === "not prepared today" && A.veilRefusal({ pp: 2, ppCost: 2, feet: null }) === null);
  ok("3.9 Siegehammer: 6d10, +1d10 for each +2 PP; 5 DR ignored, +5 for each +4 PP, to 15", same([A.siegeDamageFormula(""), A.siegeDamageFormula("1d10"), A.siegeDamageFormula("3d10"), A.siegeDamageFormula("2d6")], ["6d10", "7d10", "9d10", "6d10"]) && same([A.siegeIgnoredDR(0), A.siegeIgnoredDR(5), A.siegeIgnoredDR(10), A.siegeIgnoredDR(20)], [5, 10, 15, 15]) && /inflicts 6d10 force damage, ignoring the first 5 points of the target's DR/.test(d.book["Siegehammer"]));
  ok("3.10 a cast that went off, and one that did not: the cast's own word first, its degree where it gives none", A.castWentOff({ cast: true }) && A.castWentOff({ degree: { key: "critical" } }) && A.castWentOff({ degree: "success" }) && !A.castWentOff({ cast: false, degree: { key: "failure" } }) && !A.castWentOff({ cast: false, degree: { key: "success" } }) && !A.castWentOff({ degree: { key: "partial" } }) && !A.castWentOff(null));

  // ---- 4. the registrations, through the core's API ----
  const api = C.api;
  const before = api.registrationProblems?.().length ?? 0;
  let registered = false;
  const taken = { offers: [], refusals: [], targetRefusals: [], preludes: [], reactions: [] };
  try {
    d.registerContent({
      ...api, registerSkillActions: api.queueSkillActions, registerBasicActions: api.queueBasicActions, registerFeatAutomation: api.queueFeatAutomation, registerClassSkillGrant: api.queueClassSkillGrant,
      registerDefenceOffer: (name, spec, moduleId) => { taken.offers.push([name, spec]); return C.offer.registerDefenceOffer(name, spec, moduleId); },
      registerCastRefusal: (key, fn, moduleId) => { taken.refusals.push(key); return api.registerCastRefusal(key, fn, moduleId); },
      // The module's function as this run has it (a mutation may have replaced it).
      registerCastTargetRefusal: (key, fn, moduleId) => { taken.targetRefusals.push(key); return api.registerCastTargetRefusal(key, (ctx) => d.auto.armourLockTargetRefusal(ctx), moduleId); },
      registerCastPrelude: (key, fn, moduleId) => { taken.preludes.push(key); return api.registerCastPrelude(key, fn, moduleId); },
      registerCheckReaction: (key, spec, moduleId) => { taken.reactions.push(key); return api.registerCheckReaction(key, spec, moduleId); }
    }, MOD);
    registered = true;
  } catch { registered = false; }
  ok("4.1 registerContent runs against the core's API with no problem reported", registered && (api.registrationProblems?.().length ?? 0) - before === 0);
  ok("4.2 the core's API has each register Block 9 uses", ["registerDefenceOffer", "registerCastRefusal", "registerCastPrelude", "registerCheckReaction"].every((r) => new RegExp(`\\b${r}: \\(`).test(C.src.apiWorkflow)) && taken.refusals.includes("eos-armour-lock") && taken.preludes.includes("eos-siegehammer") && taken.reactions.includes("eos-bulwark-line"));
  // What THIS registration handed over (the core's registry outlives a run).
  const veil = taken.offers.length === 1 && taken.offers[0][0] === "Interposing Veil" ? C.offer.registeredDefenceOffers().find((o) => o.key === "interposing veil") : null;
  ok("4.10 Armour Lock is refused again once the targets are final (core 3.721.25): the core's own asking, with the targets a picker may have changed", typeof api.registerCastTargetRefusal === "function" && taken.targetRefusals.includes("eos-armour-lock") && (await (await load(CORE, "module", "magic", "cast-hooks.mjs")).castTargetRefusalFrom({ actor: {}, spell: { type: "spell", name: "Armour Lock" }, targets: [{ name: "Asha", items: [] }, { name: "Bren", items: [{ type: "armour", system: { category: "Heavy", equipped: true } }] }] })) === "Armour Lock: Asha is not wearing medium or heavy armour." && (await (await load(CORE, "module", "magic", "cast-hooks.mjs")).castTargetRefusalFrom({ actor: {}, spell: { type: "spell", name: "Armour Lock" }, targets: [{ name: "Bren", items: [{ type: "armour", system: { category: "Medium", equipped: true } }] }] })) === "" && /const refusedAtTargets = await castTargetRefusalFrom\(\{/.test(C.src.cast));
  ok("3.13 the later refusal is Armour Lock's alone, and reads the targets it is handed", A.armourLockTargetRefusal({ spell: { type: "spell", name: "Siegehammer" }, targets: [{ name: "Asha", items: [] }] }) === "" && A.armourLockTargetRefusal({ spell: { type: "spell", name: "Armour Lock" }, targets: [{ name: "Asha", items: [] }, null] }) === "Armour Lock: Asha is not wearing medium or heavy armour." && A.armourLockTargetRefusal({ spell: { type: "spell", name: "Armour Lock" }, targets: [] }) === "" && A.armourLockTargetRefusal() === "");
  ok("4.3 Interposing Veil is a defence offer of the core's (Q2): for an ally, protecting without stepping in, against ranged weapon attacks, to 60 feet (core 3.721.24, G3)", veil && veil.forAlly === true && veil.protects === true && veil.rangedOnly === true && veil.against === "weapon" && veil.reachFeet === 60 && veil.moduleId === MOD && typeof veil.find === "function" && typeof veil.requires === "function" && typeof veil.use === "function");
  ok("4.4 the core holds it to that: a ranged weapon attack on an ally within 60 feet, and nothing else", veil && C.offer.defenceOfferReaches(veil, { kind: "weapon", ranged: true, allyDistance: 60 }) && !C.offer.defenceOfferReaches(veil, { kind: "weapon", ranged: true, allyDistance: 65 }) && !C.offer.defenceOfferReaches(veil, { kind: "weapon", ranged: false, allyDistance: 10 }) && C.offer.defenceAnswersAttack(veil.against, { kind: "weapon" }) && !C.offer.defenceAnswersAttack(veil.against, { kind: "spell" }) && C.offer.takenStepsIn([veil.key], [veil]) === false);
  ok("4.5 the core asks allies before the attack is rolled, saying whether it is ranged and how far each stands", /offerIntercepts\(actor, targetToken, attackerToken \?\? null, \{ kind: "weapon", what: weapon\.name, ranged: isRanged \}\)/.test(C.src.attack) && /allyDistance: c\.distance/.test(C.src.offerWorkflow) && /if \(spec\.use\) await spec\.use\(defender, item, attack\);/.test(C.src.offerWorkflow));
  ok("4.6 the offer finds the caster's own spell, and asks its requirement with the distance", veil && veil.find({ items: [{ type: "spell", name: "Interposing Veil" }] })?.name === "Interposing Veil" && veil.find({ items: [{ type: "feat", name: "Interposing Veil" }, { type: "spell", name: "Shield Other" }] }) === null && veil.requires({ system: { resources: { pp: { value: 3 } } } }, { system: { ppCost: 2 } }, { allyDistance: 25 }) === "needs 4 PP" && veil.requires({ system: { resources: { pp: { value: 4 } } } }, { system: { ppCost: 2 } }, { allyDistance: 25 }) === null);
  const oneAttack = C.oneAttack.oneAttackSpec({ against: "weapon", fromUuids: ["Actor.A"] });
  ok("4.7 the bonus is spent by that attacker's weapon attack and by no other (the core's one-attack effect)", C.oneAttack.oneAttackUsedBy(oneAttack, { kind: "weapon", attackerUuid: "Actor.A" }) && !C.oneAttack.oneAttackUsedBy(oneAttack, { kind: "weapon", attackerUuid: "Actor.B" }) && !C.oneAttack.oneAttackUsedBy(oneAttack, { kind: "spell", attackerUuid: "Actor.A" }) && /oneAttack: from \? \{ against: "weapon", fromUuids: \[from\] \} : \{ against: "weapon" \}/.test(src));
  ok("4.8 the manifest is 0.13.0 or 0.13.1 on 3.721.24, or 0.13.2 on 3.721.25, in both places, and the core at hand is that or later", ((["0.13.0", "0.13.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.24" && /const REQUIRED_SYSTEM = "3\.721\.24";/.test(d.wiring.script)) || (((["0.13.2", "0.14.0"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.25" && /const REQUIRED_SYSTEM = "3\.721\.25";/.test(d.wiring.script)) || ((d.wiring.manifest.version === "0.14.1" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.26" && /const REQUIRED_SYSTEM = "3\.721\.26";/.test(d.wiring.script)) || (((d.wiring.manifest.version === "0.14.2" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.27" && /const REQUIRED_SYSTEM = "3\.721\.27";/.test(d.wiring.script)) || (["0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && ((!["0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.28" && /const REQUIRED_SYSTEM = "3\.721\.28";/.test(d.wiring.script)) || ((d.wiring.manifest.version === "0.15.3" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.29" && /const REQUIRED_SYSTEM = "3\.721\.29";/.test(d.wiring.script)) || ((["0.16.0", "0.16.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.30" && /const REQUIRED_SYSTEM = "3\.721\.30";/.test(d.wiring.script)) || (["0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && ["3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && /const REQUIRED_SYSTEM = "3\.721\.3[23]";/.test(d.wiring.script)))))))))) && Number(C.src.system.version.split(".")[2]) >= 25)) && Number(C.src.system.version.split(".")[2]) >= 24);
  ok("4.9 the core at hand has the three openings: formidable terrain by a warp (G2), the protecting offer (G3), once a minute (G4)", /warpMods\?\.terrainMultiplier/.test(fs.readFileSync(path.join(CORE, "module", "magic", "difficult-terrain.mjs"), "utf8")) && typeof C.offer.defenceOfferReaches === "function" && typeof C.relief.relievedWithinMinute === "function");

  // ---- 5. how it is wired ----
  ok("5.1 the eight are built into the spells pack", /import \{ SPELLS_B9 \} from "\.\/block9\.mjs";/.test(d.wiring.foundation) && /docs: \[\.\.\.SPELLS, \.\.\.SPELLS_B5, \.\.\.SPELLS_B6, \.\.\.SPELLS_B9\] \}/.test(d.wiring.foundation));
  ok("5.2 registration: the offer, the refusal, the prelude, the question to the attacker, and the core's availability test loaded", /api\.registerDefenceOffer\(INTERPOSING_VEIL, \{ \.\.\.INTERPOSING_VEIL_OFFER \}, moduleId\);/.test(d.wiring.registration) && /api\.registerCastRefusal\("eos-armour-lock", armourLockCastRefusal, moduleId\);/.test(d.wiring.registration) && /api\.registerCastTargetRefusal\("eos-armour-lock", armourLockTargetRefusal, moduleId\);/.test(d.wiring.registration) && /api\.registerCastPrelude\("eos-siegehammer", siegehammerPrelude, moduleId\);/.test(d.wiring.registration) && /for \(const \[key, spec\] of Object\.entries\(B9_CHECK_REACTIONS\)\) api\.registerCheckReaction\(key, spec, moduleId\);/.test(d.wiring.registration) && /\n  preloadBlock9\(\);\n/.test(d.wiring.registration));
  ok("5.3 Armour Lock's refusal reads the caster's own targets, and only for Armour Lock", /if \(!actor \|\| !isSpellNamed\(spell, "Armour Lock"\)\) return "";/.test(src) && /Array\.from\(globalThis\.game\?\.user\?\.targets \?\? \[\]\)\.map\(\(t\) => t\?\.actor\)\.filter\(Boolean\)/.test(src));
  ok("5.4 Bulwark Line's question is put before the roll, defaults to No, and a Yes is the one row", typeof A.B9_CHECK_REACTIONS["eos-bulwark-line"].before === "function" && A.B9_CHECK_REACTIONS["eos-bulwark-line"].after === undefined && /\{ action: "no", label: "No", default: true \}/.test(src) && /if \(answer !== "yes"\) return null;\n      return \{ modifiers: \[\{ \.\.\.BULWARK_ROW \}\], line: /.test(src) && /attackMode: ctx\.check\?\.attackMode \?\? ctx\.attackMode, lines \}\)\) return null;/.test(src));
  ok("5.5 Interposing Veil's Yes casts the spell as a reaction at the attacked ally, and lays the bonus only if the cast went off", /const result = await h\(\)\.castAsReaction\(caster, spell, \[token\.id\]\);\n  if \(!castWentOff\(result\) \|\| result\?\.refunded\) return result \?\? null;/.test(src) && /const doc = attack\.protectedUuid \? await globalThis\.fromUuid\(attack\.protectedUuid\) : null;/.test(src));
  ok("5.6 the bonus is the warped one, a status bonus to DB, laid through the core's relay, and does not outlast the caster's next turn", /const bonus = veilBonus\(result\?\.warpMods\?\.bonusValue\);/.test(src) && /statBonuses: \[\{ target: "defence", type: "status", value: bonus, label: "Interposing Veil" \}\]/.test(src) && /await h\(\)\.createEffectsOn\(ally, \[effect9\(/.test(src) && /expiry: S\(\)\.untilStartOfNextTurn\(caster\)/.test(src));
  ok("5.7 the core's cast answers with the warps taken, which the offer and the card read", /return \{ \.\.\.outcome, ppSpent, check, spellSave, refunded: castRefunded, warpMods \};/.test(C.src.cast));
  ok("5.8 Siegehammer's cast from the sheet is the core's own, bare; the card follows a cast that went off", /const result = await h\(\)\.castSpell\(actor, spell\);\n  if \(castWentOff\(result\) && !result\?\.refunded\) await siegehammerCard\(actor, result\);\n  return \{ handled: true, result: result \?\? null \};/.test(src) && /if \(!actor \|\| !isSpellNamed\(spell, "Siegehammer"\)\) return null;/.test(src) && /PRELUDES_RUNNING\.has\(preludeKey\)/.test(C.src.cast));
  ok("5.9 the card: the spell attack total for the GM, the damage rolled with the warp's dice, the DR ignored with the warp's, and that the GM applies it (Q3)", /const formula = siegeDamageFormula\(result\?\.warpMods\?\.damageDice\);/.test(src) && /const ignored = siegeIgnoredDR\(result\?\.warpMods\?\.bonusValue\);/.test(src) && /const attack = result\?\.check\?\.outcome\?\.total \?\? result\?\.check\?\.total \?\? null;/.test(src) && /The GM applies the damage under the rules for objects and structures\./.test(src));
  ok("5.10 the offer's requirement uses the core's own \"may this be cast today\", loaded once", /S\(\)\.core\("magic\/spell-availability\.mjs"\)\.then\(\(m\) => \{ CORE_AVAILABILITY = m; \}\)/.test(src) && /blocked: CORE_AVAILABILITY\?\.spellCastBlocked\?\.\(item\) \|\| ""/.test(src) && fs.existsSync(path.join(CORE, "module", "magic", "spell-availability.mjs")) && /export function spellCastBlocked\(item\)/.test(fs.readFileSync(path.join(CORE, "module", "magic", "spell-availability.mjs"), "utf8")));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block9: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block9: OK — ${checks} checks.`);
}
