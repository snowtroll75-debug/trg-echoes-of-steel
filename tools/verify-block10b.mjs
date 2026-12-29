#!/usr/bin/env node
/**
 * verify-block10b — Block 10b: Chapter 6's firearms. 10 firearms, 12 stacks of
 * ammunition and propellant, the misfire table, Firearm Training, Full Metal
 * Crafting, the Gunslinger with Trick Shot and its four feats.
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block10b.mjs
 *
 * What is checked: the book against the packs (1), each item through the
 * core's own readers (2), the module's decisions (3), the feats (4), the
 * registrations through the core's API (5), how it is wired (6).
 *
 * HARNESS ONLY. Nothing here drives Foundry: the reload dialog, the misfire
 * handling, the actions and Trick Shot are read as source, not run.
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b10b-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const auto = await load(ROOT, "module", "block10b-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block10b.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const text = await load(ROOT, "module", "block10b-text.mjs");
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  const abilities = readDir(path.join(ROOT, "packs-source", "eos-abilities"));
  const names = async (n) => (await readPack(path.join(ROOT, "packs", n))).map((x) => x.name).sort();
  return {
    book: readJson(path.join(ROOT, "tools", "content", "book-text-block10b.json")),
    featBook: readJson(path.join(ROOT, "tools", "content", "book-text-block7.json")).feats,
    archetypeBook: readJson(path.join(ROOT, "tools", "content", "book-text-block8.json")).feats,
    firearms: readDir(path.join(ROOT, "packs-source", "eos-firearms")), ammunition: readDir(path.join(ROOT, "packs-source", "eos-ammunition")),
    otherWeapons: readDir(path.join(ROOT, "packs-source", "eos-weapons")),
    feats: feats.filter((f) => f.flags?.[SYS]?.eosBlock10b), allFeats: feats, abilities: abilities.filter((a) => a.flags?.[SYS]?.eosBlock10b),
    heritages: readDir(path.join(ROOT, "packs-source", "eos-heritages")),
    compiled: { firearms: await names("eos-firearms"), ammunition: await names("eos-ammunition"), feats: await names("eos-feats"), abilities: await names("eos-abilities") },
    runtime: structuredClone(text.BOOK_B10B),
    rows: auto.MISFIRE_ROWS.map((r) => ({ ...r })),
    auto: { ...auto }, content: { ...content }, registerContent: reg.registerContent,
    core: {
      weapons: readJson(path.join(DUMP, "weapons.json")), feats: readJson(path.join(DUMP, "feats.json")), ammunition: readJson(path.join(DUMP, "ammunition.json")),
      attack: await load(CORE, "module", "combat", "attack.mjs"), ammo: await load(CORE, "module", "combat", "ammunition.mjs"),
      reload: await load(CORE, "module", "combat", "reload.mjs"), hit: await load(CORE, "module", "combat", "hit-location.mjs"),
      openings: await load(CORE, "module", "combat", "weapon-openings.mjs"), riders: await load(CORE, "module", "combat", "fumble-riders.mjs"),
      parser: await load(CORE, "module", "effect-parser.mjs"), enhancements: await load(CORE, "module", "weapon-enhancements.mjs"),
      conditionals: await load(CORE, "module", "conditionals.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      checkModifiers: await load(CORE, "module", "dice", "check-modifiers.mjs"),
      src: {
        system: readJson(path.join(CORE, "system.json")),
        apiWorkflow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8"),
        attack: fs.readFileSync(path.join(CORE, "module", "combat", "attack-workflow.mjs"), "utf8"),
        reload: fs.readFileSync(path.join(CORE, "module", "combat", "reload-workflow.mjs"), "utf8"),
        proficiency: fs.readFileSync(path.join(CORE, "module", "proficiency-rules.mjs"), "utf8"),
        relay: fs.readFileSync(path.join(CORE, "module", "combat", "target-relay-workflow.mjs"), "utf8")
      }
    },
    wiring: {
      registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")),
      source: read("module", "block10b-automations.mjs"), foundation: read("tools", "content", "foundation.mjs"), contentSource: read("tools", "content", "block10b.mjs")
    }
  };
}

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto, C = d.core, K = d.content, B = d.book;
  const num = (v) => Math.trunc(Number(String(v).replace(/[^0-9.\-]/g, "")) || 0);
  const strip = (s) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
  const by = (list, name) => list.find((x) => x.name === name);
  const fl = (doc) => doc?.flags?.[SYS] ?? {};
  const traitsOf = (doc) => String(doc?.system?.traits ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const TYPES = { B: "bludgeoning", P: "piercing", S: "slashing" };
  const SIZES = { T: "tiny", S: "small", M: "medium", L: "large", H: "huge" };
  const firearm = (name, extra = {}) => { const doc = structuredClone(by(d.firearms, name)); doc.flags[MOD] = { firearm: extra }; return doc; };

  // ---- 1. the book against the packs ----
  ok("1.1 ten firearms in the book and in the pack, by the printed names", B.firearms.length === 10 && d.firearms.length === 10 && same(d.firearms.map((f) => f.name).sort(), B.firearms.map((r) => r[0]).sort()) && d.firearms.every((f) => f.type === "weapon"));
  ok("1.2 each firearm's price, level, damage, size, Fumble DC, weight and group are the table's", B.firearms.every((r) => { const f = by(d.firearms, r[0]); const [dice, letter] = r[3].split(" "); return f.system.price === num(r[1]) && f.system.itemLevel === num(r[2]) && f.system.damage === dice && f.system.damageType === TYPES[letter] && f.system.size === SIZES[r[4]] && f.system.fumbleDC === num(r[5]) && f.system.weight === num(r[8]) && f.system.group === r[9]; }));
  ok("1.3 every firearm is Exotic, by category and by its first trait", d.firearms.every((f) => f.system.category === "Exotic" && traitsOf(f)[0] === "Exotic"));
  ok("1.4 the printed traits are kept, in the order printed", B.firearms.every((r) => { const printed = r[10].split(",").map((t) => t.trim()); const got = traitsOf(by(d.firearms, r[0])).filter((t) => t !== "Exotic" && !/^(Load|Magazine) \d+$/.test(t)); return same(got, printed); }));
  ok("1.5 the table's Load is the Load trait; a Capacity above one is a magazine, and a Capacity of one is none", B.firearms.every((r) => { const t = traitsOf(by(d.firearms, r[0])); const cap = num(r[7]); return t.includes(`Load ${num(r[6])}`) && (cap > 1 ? t.includes(`Magazine ${cap}`) : !t.some((x) => /^Magazine/.test(x))); }) && d.firearms.filter((f) => /Magazine/.test(f.system.traits)).length === 7);
  ok("1.6 each is fired, with its Range as the range increment", B.firearms.every((r) => { const f = by(d.firearms, r[0]); const range = num(r[10].match(/Range (\d+)/)[1]); return f.system.attackMode === "missile" && f.system.rangeIncrement === range && f.system.range === `${range} ft`; }));
  ok("1.7 the AR trait is the weapon's Armour Rending", B.firearms.every((r) => by(d.firearms, r[0]).system.armourRending === num(r[10].match(/AR (\d+)/)[1])) && same(d.firearms.map((f) => f.system.armourRending).sort(), [1, 1, 1, 1, 2, 2, 2, 2, 2, 3]));
  ok("1.8 what each is loaded with: handguns Handgun, the Blunderbuss its own, rifles and support weapons Rifle", same(Object.fromEntries(B.firearms.map((r) => [r[0], by(d.firearms, r[0]).system.ammunitionFamily])), { "Draeth Pistol": "Handgun", "Kyraxi Revolver": "Handgun", "Scatterlock Blunderbuss": "Blunderbuss", "Thurnock Rifle": "Rifle", "Dragoon Rifle": "Rifle", "Longshot Musket": "Rifle", "Windspire Rifle": "Rifle", "Ironclad Arquebus": "Rifle", "Gallows Pike": "Rifle", "Ironhowl Repeater": "Rifle" })
    && B.firearms.every((r) => K.firearmFamily(r[0], r[9]) === by(d.firearms, r[0]).system.ammunitionFamily));
  ok("1.9 each is marked a firearm with its Capacity and Load, and half a reload is offered only on a magazine", B.firearms.every((r) => { const f = fl(by(d.firearms, r[0])); const cap = num(r[7]); return f.eosFirearm === true && f.eosCapacity === cap && f.eosLoad === num(r[6]) && (cap > 1 ? f.partialReload === true : f.partialReload === undefined); }));
  ok("1.10 each carries the book's description, and starts unloaded", B.firearms.every((r) => { const f = by(d.firearms, r[0]); return strip(f.system.description).includes(strip(B.descriptions[r[0].toUpperCase()]).slice(0, 120)) && f.system.loaded === false && f.system.magazine === 0 && f.system.reloadProgress === 0; }) && Object.keys(B.descriptions).length === 10);
  ok("1.11 none shares a name or an id with the module's other weapons or the core's", d.firearms.every((f) => !d.otherWeapons.some((w) => w.name === f.name || w._id === f._id) && !C.weapons.some((w) => w.name === f.name)) && new Set(d.firearms.map((f) => f._id)).size === 10);
  ok("1.12 the compiled firearms pack holds the ten", same(d.compiled.firearms, d.firearms.map((f) => f.name).sort()));
  ok("1.13 only the Blunderbuss has Spread; every firearm is Ballistic", same(d.firearms.filter((f) => traitsOf(f).includes("Spread")).map((f) => f.name), ["Scatterlock Blunderbuss"]) && d.firearms.every((f) => traitsOf(f).includes("Ballistic")));

  const stack = (name) => by(d.ammunition, name);
  const rowOf = (name) => B.ammunition.find((r) => r[0].startsWith(name));
  ok("1.14 nine entries in the book's table, twelve stacks: the three specialist rounds once for handguns and once for rifles", B.ammunition.length === 9 && d.ammunition.length === 12 && d.ammunition.every((a) => a.type === "ammunition")
    && same(d.ammunition.map((a) => a.name).sort(), ["Bullet (10)", "Common Propellant (20)", "Crystalline Rounds (Handgun) (5)", "Crystalline Rounds (Rifle) (5)", "Incendiary Rounds (Handgun) (5)", "Incendiary Rounds (Rifle) (5)", "Piercing Core Rounds (Handgun) (10)", "Piercing Core Rounds (Rifle) (10)", "Refined Propellant (20)", "Rifle Slug (10)", "Scatter Loads (5)", "Synergised Propellant (20)"]));
  ok("1.15 each stack's count, price and weight are the table's", d.ammunition.every((a) => { const base = a.name.replace(/ \((Handgun|Rifle)\)/, ""); const r = B.ammunition.find((x) => x[0] === base); const batch = num(base.match(/\((\d+)\)$/)[1]); return r && a.system.quantity === batch && a.system.batchSize === batch && a.system.price === num(r[1]) && a.system.weight === num(r[2]); }));
  ok("1.16 what each fits: the table's Weapon column", stack("Bullet (10)").system.compatibleWeaponGroup === "Handgun" && rowOf("Bullet")[3] === "Handgun" && stack("Rifle Slug (10)").system.compatibleWeaponGroup === "Rifle" && rowOf("Rifle Slug")[3] === "Rifle/Support"
    && stack("Scatter Loads (5)").system.compatibleWeaponGroup === "Blunderbuss" && rowOf("Scatter Loads")[3] === "Blunderbuss" && ["Piercing Core Rounds", "Incendiary Rounds", "Crystalline Rounds"].every((n) => rowOf(n)[3] === "-" && d.ammunition.filter((a) => a.name.startsWith(n)).map((a) => a.system.compatibleWeaponGroup).sort().join() === "Handgun,Rifle"));
  ok("1.17 propellant is filed under a family no weapon fires", ["Common", "Refined", "Synergised"].every((g) => stack(`${g} Propellant (20)`).system.compatibleWeaponGroup === K.PROPELLANT_FAMILY && fl(stack(`${g} Propellant (20)`)).eosPropellant === g.toLowerCase()) && !d.firearms.some((f) => C.ammo.ammunitionFitsWeapon(stack("Common Propellant (20)").system, f.system)));
  ok("1.18 Piercing Core Rounds add AR 2; Incendiary 1d6 fire; Crystalline 2d6 force; the plain rounds add nothing", d.ammunition.filter((a) => a.name.startsWith("Piercing Core")).every((a) => a.system.armourRending === 2 && !a.system.extraDamage && fl(a).eosRound === "piercingCore")
    && d.ammunition.filter((a) => a.name.startsWith("Incendiary")).every((a) => a.system.extraDamage === "1d6" && a.system.extraDamageType === "fire" && a.system.armourRending === 0 && fl(a).eosRound === "incendiary")
    && d.ammunition.filter((a) => a.name.startsWith("Crystalline")).every((a) => a.system.extraDamage === "2d6" && a.system.extraDamageType === "force" && fl(a).eosRound === "crystalline")
    && ["Bullet (10)", "Rifle Slug (10)", "Scatter Loads (5)"].every((n) => stack(n).system.armourRending === 0 && !stack(n).system.extraDamage && stack(n).system.damageModifier === 0 && fl(stack(n)).eosRound === "standard"));
  ok("1.19 no round is found again after a fight, and no propellant", d.ammunition.every((a) => fl(a).noRecovery === true && C.ammo.isRecoverable(fl(a)) === false));
  ok("1.20 each stack carries Graham's supplied text", d.ammunition.every((a) => { const base = a.name.replace(/ \((Handgun|Rifle)\)/, "").replace(/ \(\d+\)$/, ""); return K.AMMUNITION_TEXT[base] && strip(a.system.description).includes(K.AMMUNITION_TEXT[base].slice(0, 100)); }) && Object.keys(K.AMMUNITION_TEXT).length === 9);
  ok("1.21 the compiled ammunition pack holds the twelve, none named as a core stack is", same(d.compiled.ammunition, d.ammunition.map((a) => a.name).sort()) && d.ammunition.every((a) => !C.ammunition.some((c) => c.name === a.name)) && new Set(d.ammunition.map((a) => a._id)).size === 12);

  // ---- 2. through the core's own readers ----
  ok("2.1 the core reads each magazine and refills it for the table's Load", B.firearms.filter((r) => num(r[7]) > 1).every((r) => { const t = by(d.firearms, r[0]).system.traits; return C.reload.extractMagazine(t) === num(r[7]) && C.reload.magazineReloadAp(t) === num(r[6]) && C.reload.loadsEachShot(t) === false; }));
  ok("2.2 a firearm of one round is loaded for each shot, for its Load", B.firearms.filter((r) => num(r[7]) === 1).every((r) => { const t = by(d.firearms, r[0]).system.traits; return C.reload.extractMagazine(t) === 0 && C.reload.loadsEachShot(t) === true && C.reload.extractLoadValue(t) === num(r[6]); }) && B.firearms.filter((r) => num(r[7]) === 1).length === 3);
  ok("2.3 half a reload, by the core's rule: the Revolver 3 AP for 3, the Pistol 2 for 1, the Musket 2 for 1, the Windspire 3 for 2", same(C.reload.halfReload(6, 6, 0), { ap: 3, rounds: 3 }) && same(C.reload.halfReload(3, 3, 0), { ap: 2, rounds: 1 }) && same(C.reload.halfReload(3, 2, 0), { ap: 2, rounds: 1 }) && same(C.reload.halfReload(5, 5, 0), { ap: 3, rounds: 2 })
    && d.firearms.filter((f) => fl(f).partialReload).every((f) => C.reload.halfReload(fl(f).eosLoad, fl(f).eosCapacity, 0) !== null));
  ok("2.4 the core fits each plain round to its firearms and to no other", d.firearms.every((f) => ["Bullet (10)", "Rifle Slug (10)", "Scatter Loads (5)"].filter((n) => C.ammo.ammunitionFitsWeapon(stack(n).system, f.system)).length === 1)
    && C.ammo.ammunitionFitsWeapon(stack("Rifle Slug (10)").system, by(d.firearms, "Ironclad Arquebus").system) && C.ammo.ammunitionFitsWeapon(stack("Scatter Loads (5)").system, by(d.firearms, "Scatterlock Blunderbuss").system) && !C.ammo.ammunitionFitsWeapon(stack("Bullet (10)").system, by(d.firearms, "Scatterlock Blunderbuss").system));
  ok("2.5 Piercing Core Rounds' AR is added to the firearm's by the core's rule", C.ammo.combinedArmourRending(C.attack.armourRendingValue(by(d.firearms, "Ironclad Arquebus").system.traits, "standard"), stack("Piercing Core Rounds (Rifle) (10)").system) === 5 && C.ammo.combinedArmourRending(1, stack("Bullet (10)").system) === 1);
  ok("2.6 Ballistic doubles that sum against worn armour that is not rigid, and not against rigid or none", C.hit.rendingVersusArmour(5, 2, { worn: true, rigid: false }) === 10 && C.hit.rendingVersusArmour(5, 2, { worn: true, rigid: true }) === 5 && C.hit.rendingVersusArmour(5, 2, { worn: false, rigid: false }) === 5);
  ok("2.7 the core takes the misfire table: 26 rows covering 1 to 100, and it applies to a firearm and nothing else", (() => {
    C.api.resetModuleRegistry();
    const taken = C.api.registerFumbleTable("t-misfire", { label: A.MISFIRE_TABLE.label, applies: A.MISFIRE_TABLE.applies, rollTwice: A.MISFIRE_TABLE.rollTwice, rows: d.rows }, "t");
    const pistol = firearm("Draeth Pistol"); const sabre = by(d.otherWeapons, "Sabre");
    const table = C.openings.moduleFumbleTableFor(pistol.system, { weapon: pistol });
    const none = C.openings.moduleFumbleTableFor(sabre.system, { weapon: sabre });
    const res = taken === true && d.rows.length === 26 && table?.label === "Firearm Fumble/Misfire" && table.rows.length === 26 && none === null && C.openings.moduleFumbleTableFor(pistol.system, {}) === null;
    C.api.resetModuleRegistry();
    return res;
  })());
  ok("2.8 the rows are the book's, by range, name and wording", same(d.rows.map((r) => [r.min, r.max, r.name, r.effect]), B.misfire.map((r) => [r.min, r.max, r.name, r.effect])) && same(d.runtime.misfire, B.misfire) && B.misfire.reduce((n, r) => n + r.max - r.min + 1, 0) === 100);
  ok("2.9 a misfire is rolled twice only with the wrong rounds loaded", A.MISFIRE_TABLE.rollTwice({ weapon: firearm("Draeth Pistol", { wrong: true }) }) === true && A.MISFIRE_TABLE.rollTwice({ weapon: firearm("Draeth Pistol", {}) }) === false && A.MISFIRE_TABLE.rollTwice({}) === false);
  const row = (name) => d.rows.find((r) => r.name === name);
  ok("2.10 the core's own readers take the rows the module leaves to them", (() => {
    const tags = (name) => C.parser.extractConditionTags(row(name).effect).map((t) => `${t.key}${t.value ?? ""}`);
    return tags("Overextended").includes("prone") && tags("Distracted").includes("flatFooted") && tags("Tangled Weapon").includes("stunned2") && tags("Pulled Muscle").includes("weakened1") && tags("Smoke & Flash").includes("blinded")
      && tags("Snagged Weapon").includes("slowed1") && tags("Exhaustion").includes("fatigued2") && tags("Back Injury").includes("injured1") && tags("Headache").includes("dazed2") && tags("Heavy Fall").includes("unconscious")
      && C.riders.fumbleRowRiders(row("Lost Grip")).dropWeapon?.drops === true && C.riders.fumbleRowRiders(row("Snagged Weapon")).untilInteract?.interacts === 2;
  })());
  ok("2.11 three rows are read in the Core Rulebook's wording of the same rule, and shown as printed", (() => {
    const foot = row("Shot in the Foot"), friendly = row("Friendly Fire"), errant = row("Errant Shot");
    const r = (x) => C.riders.fumbleRowRiders({ ...x, effect: x.reads });
    return r(foot).typeSplit !== null && C.riders.fumbleRowRiders(foot).typeSplit === null && r(friendly).allyReroll?.target === "randomAlly" && r(friendly).allyReroll.fallback === "self" && r(errant).allyReroll?.ignoresMAP === true
      && [foot, friendly, errant].every((x) => !x.manual && x.effect === B.misfire.find((b) => b.name === x.name).effect) && d.rows.filter((x) => x.reads).length === 3;
  })());
  ok("2.12 Friendly Fire and Errant Shot look for an ally within the first range increment (Graham: \"First range\")", row("Friendly Fire").allyRangeIncrements === 1 && row("Errant Shot").allyRangeIncrements === 1 && C.riders.allyRangeFeet(300, by(d.firearms, "Kyraxi Revolver").system, row("Friendly Fire")) === 50 && C.riders.allyRangeFeet(900, by(d.firearms, "Thurnock Rifle").system, row("Errant Shot")) === 150 && d.rows.filter((x) => x.allyRangeIncrements !== undefined).length === 2);
  ok("2.13 the rows the module settles: Failed Discharge, Interrupted Cycle, both Jams, Severe Jam, Backlash, Seized, Ruptured, Catastrophic", same(d.rows.filter((r) => r.manual).map((r) => r.key), ["failedDischarge", "interruptedCycle", "jam", "jam", "severeJam", "backlash", "seized", "ruptured", "catastrophic"]) && d.rows.filter((r) => r.manual).every((r) => A.misfireOutcome(r.key, { damage: "1d8", damageType: "piercing" }) !== null) && d.rows.filter((r) => !r.manual).every((r) => !r.key));
  ok("2.14 through the core's summary, a firearm's rule says: fired engaged at disadvantage, and Ballistic's doubling", (() => {
    const pistol = firearm("Draeth Pistol");
    const got = C.enhancements.weaponEnhancementsFor(pistol, { items: [] }, [{ key: "eos-firearm", fn: A.firearmEnhancement }]);
    const sabre = C.enhancements.weaponEnhancementsFor(by(d.otherWeapons, "Sabre"), { items: [] }, [{ key: "eos-firearm", fn: A.firearmEnhancement }]);
    return got.engagedDisadvantage === "Firearm" && got.rendingVersusNonRigid === 2 && got.rendingVersusNonRigidLabel === "Ballistic" && got.fumbleDcCut === 0 && got.fumbleDcRaise === 0 && got.attackRows.length === 0 && got.flatDamage === 0
      && sabre.engagedDisadvantage === "" && sabre.rendingVersusNonRigid === 1;
  })());
  ok("2.15 …and the propellant and the round loaded: Refined −2; Synergised −2 and damage +2; Crystalline +2; the wrong rounds −2 to attack", (() => {
    const sum = (state) => C.enhancements.weaponEnhancementsFor(firearm("Kyraxi Revolver", state), { items: [] }, [{ key: "eos-firearm", fn: A.firearmEnhancement }]);
    const refined = sum({ propellant: "refined" }), syn = sum({ propellant: "synergised", round: "crystalline" }), common = sum({ propellant: "common", round: "standard" }), wrong = sum({ wrong: true });
    return refined.fumbleDcCut === 2 && refined.fumbleDcRaise === 0 && refined.flatDamage === 0 && syn.fumbleDcCut === 2 && syn.fumbleDcRaise === 2 && syn.flatDamage === 2 && syn.itemDamage === 0 && common.fumbleDcCut === 0 && common.flatDamage === 0
      && same(wrong.attackRows, [{ label: "Incorrect ammunition", value: -2, type: "untyped" }]) && common.attackRows.length === 0
      && C.attack.effectiveFumbleDC(16 + syn.fumbleDcRaise, { floored: syn.fumbleDcCut }) === 16 && C.attack.effectiveFumbleDC(10, { floored: refined.fumbleDcCut }) === 8 && C.attack.effectiveFumbleDC(5, { floored: 2 }) === 4;
  })());
  ok("2.16 Gunforge Resonance takes 1 AP off a full reload through the core's reduction, and never brings a Load below 1", (() => {
    const actor = { items: [{ type: "feat", name: "Gunforge Resonance" }] };
    const sum = (name, who) => C.enhancements.weaponEnhancementsFor(firearm(name), who, [{ key: "eos-firearm", fn: A.firearmEnhancement }]).reloadReduction;
    return sum("Kyraxi Revolver", actor) === 1 && sum("Kyraxi Revolver", { items: [] }) === 0 && C.enhancements.enhancedLoad(6, 1) === 5 && A.gunforgeReduction(1, true) === 0 && A.gunforgeReduction(2, true) === 1 && A.gunforgeReduction(6, false) === 0
      && /const fullCost = ownLoad \? enhancedLoad\(printedCost, weaponEnhancementsFor\(weapon, actor\)\.reloadReduction\) : printedCost;/.test(C.src.reload);
  })());

  // ---- 3. the module's decisions ----
  ok("3.1 a firearm is an item marked as one; ammunition and other weapons are not", A.isFirearm(by(d.firearms, "Gallows Pike")) && !A.isFirearm(by(d.otherWeapons, "Sabre")) && !A.isFirearm(stack("Bullet (10)")) && !A.isFirearm(null) && !A.isFirearm({ flags: { [SYS]: { eosFirearm: "yes" } } }));
  ok("3.2 a firearm with nothing recorded is sound and unloaded; what is recorded is read strictly", same(A.firearmState(by(d.firearms, "Draeth Pistol")), { jam: "", cycle: false, repair: false, destroyed: false, propellantId: "", propellant: "", round: "", wrong: false })
    && A.firearmState(firearm("Draeth Pistol", { jam: "severe", cycle: true, repair: 1, destroyed: "true", wrong: true })).jam === "severe" && A.firearmState(firearm("Draeth Pistol", { jam: "stuck" })).jam === "" && A.firearmState(firearm("Draeth Pistol", { repair: 1 })).repair === false && A.firearmState(firearm("Draeth Pistol", { cycle: true })).cycle === true);
  const sound = A.firearmState({});
  ok("3.3 a jammed firearm cannot be fired or reloaded, and the message names the cost: 2 AP, or 3 for a Severe Jam", /jammed.*2 AP/.test(A.firearmRefusal("Pistol", { ...sound, jam: "jam" }, "strike")) && /jammed.*3 AP/.test(A.firearmRefusal("Pistol", { ...sound, jam: "severe" }, "reload", { rounds: 1, propellants: 1 })) && /jammed/.test(A.firearmRefusal("Pistol", { ...sound, jam: "jam" }, "strike", { shared: true })));
  ok("3.4 one needing repair, or destroyed, cannot be fired or reloaded; destroyed is said first", /needs repair/.test(A.firearmRefusal("P", { ...sound, repair: true }, "strike")) && /needs repair/.test(A.firearmRefusal("P", { ...sound, repair: true }, "reload", { rounds: 1, propellants: 1 })) && /is destroyed/.test(A.firearmRefusal("P", { ...sound, repair: true, destroyed: true, jam: "jam" }, "strike")) && /Gunsmithing specialist skill/.test(A.firearmRefusal("P", { ...sound, repair: true }, "strike")));
  ok("3.5 an interrupted cycle stops a shot and not a reload", /Cycle the Action first \(1 AP\)/.test(A.firearmRefusal("P", { ...sound, cycle: true }, "strike", { loaded: true, charges: 3 })) && A.firearmRefusal("P", { ...sound, cycle: true }, "reload", { rounds: 1, propellants: 1 }) === null);
  ok("3.6 a Spread weapon's ordinary Strike is sent to Scatter Shot; a loaded firearm with no charge left cannot fire; a sound one may", /use Scatter Shot/.test(A.firearmRefusal("B", sound, "strike", { spread: true, loaded: true, charges: 5 })) && /no propellant left/.test(A.firearmRefusal("P", sound, "strike", { loaded: true, charges: 0 })) && A.firearmRefusal("P", sound, "strike", { loaded: true, charges: 1 }) === null && A.firearmRefusal("P", sound, "strike", { loaded: false, charges: 0 }) === null);
  ok("3.7 a shot already paid for is not refused for its cycle, its cone or its propellant", A.firearmRefusal("B", { ...sound, cycle: true }, "strike", { shared: true, spread: true, loaded: true, charges: 0 }) === null);
  ok("3.8 a reload needs rounds and propellant to hand", /no ammunition/.test(A.firearmRefusal("P", sound, "reload", { rounds: 0, propellants: 2 })) && /no propellant/.test(A.firearmRefusal("P", sound, "reload", { rounds: 2, propellants: 0 })) && A.firearmRefusal("P", sound, "reload", { rounds: 1, propellants: 1 }) === null);
  ok("3.9 what can be loaded: rounds that fit, rounds that do not, and propellant; empty stacks are left out", (() => {
    const items = d.ammunition.map((a) => structuredClone(a)); items.find((a) => a.name === "Rifle Slug (10)").system.quantity = 0;
    const pistol = A.loadChoices(items, by(d.firearms, "Draeth Pistol")); const rifle = A.loadChoices(items, by(d.firearms, "Gallows Pike"));
    return same(pistol.fitting.map((a) => a.name).sort(), ["Bullet (10)", "Crystalline Rounds (Handgun) (5)", "Incendiary Rounds (Handgun) (5)", "Piercing Core Rounds (Handgun) (10)"]) && same(pistol.wrong.map((a) => a.name).sort(), ["Crystalline Rounds (Rifle) (5)", "Incendiary Rounds (Rifle) (5)", "Piercing Core Rounds (Rifle) (10)"])
      && pistol.propellants.length === 3 && rifle.fitting.length === 3 && !rifle.fitting.some((a) => a.name === "Rifle Slug (10)") && rifle.wrong.some((a) => a.name === "Bullet (10)");
  })());
  ok("3.10 the Blunderbuss takes Scatter Loads and nothing else, and Scatter Loads go in nothing else (Graham, 7 December 2026)", (() => {
    const b = A.loadChoices(d.ammunition, by(d.firearms, "Scatterlock Blunderbuss"));
    return same(b.fitting.map((a) => a.name), ["Scatter Loads (5)"]) && b.wrong.length === 0 && d.firearms.filter((f) => f.name !== "Scatterlock Blunderbuss").every((f) => !A.loadChoices(d.ammunition, f).wrong.some((a) => a.name === "Scatter Loads (5)") && !A.loadChoices(d.ammunition, f).fitting.some((a) => a.name === "Scatter Loads (5)"));
  })());
  ok("3.11 a reload puts in no more rounds than the stack has beyond those already in the weapon", A.roundsFromStack(6, 10, 0) === 6 && A.roundsFromStack(6, 4, 0) === 4 && A.roundsFromStack(3, 5, 3) === 2 && A.roundsFromStack(3, 3, 3) === 0 && A.roundsFromStack(3, 0, 0) === 0 && A.roundsFromStack(1, 1, 0) === 1 && A.roundsFromStack(3, 2, 5) === 0);
  ok("3.12 rounds held: a magazine's count, or the one round of a weapon loaded shot by shot", A.roundsHeld({ ...firearm("Kyraxi Revolver"), system: { magazine: 4 } }) === 4 && A.roundsHeld({ ...firearm("Thurnock Rifle"), system: { loaded: true, magazine: 0 } }) === 1 && A.roundsHeld({ ...firearm("Thurnock Rifle"), system: { loaded: false } }) === 0 && A.roundsHeld(firearm("Kyraxi Revolver")) === 0);
  ok("3.13 base dice are read off the printed damage", same(A.baseDice("1d8"), { count: 1, faces: 8 }) && same(A.baseDice("2d10"), { count: 2, faces: 10 }) && same(A.baseDice("d6"), { count: 1, faces: 6 }) && same(A.baseDice(""), { count: 0, faces: 0 }));
  const out = (key, name) => A.misfireOutcome(key, by(d.firearms, name).system);
  ok("3.14 Jam and Severe Jam jam it; Interrupted Cycle stops its cycle; Failed Discharge does nothing more; none of them harms the wielder or the rounds", same(out("jam", "Draeth Pistol"), { state: { jam: "jam" }, damage: "", damageType: "", losesRounds: false }) && same(out("severeJam", "Draeth Pistol").state, { jam: "severe" }) && same(out("interruptedCycle", "Draeth Pistol"), { state: { cycle: true }, damage: "", damageType: "", losesRounds: false }) && same(out("failedDischarge", "Draeth Pistol"), { state: {}, damage: "", damageType: "", losesRounds: false }));
  ok("3.15 Alchemical Backlash: 1d6 fire for each listed base damage die, and a jam", same(out("backlash", "Draeth Pistol"), { state: { jam: "jam" }, damage: "1d6", damageType: "fire", losesRounds: false }) && out("backlash", "Ironclad Arquebus").damage === "2d6");
  ok("3.16 Seized Mechanism needs repair; Ruptured needs repair, loses its rounds and deals its base dice of its own type", same(out("seized", "Kyraxi Revolver"), { state: { repair: true }, damage: "", damageType: "", losesRounds: false }) && same(out("ruptured", "Kyraxi Revolver"), { state: { repair: true }, damage: "1d10", damageType: "piercing", losesRounds: true }) && out("ruptured", "Gallows Pike").damage === "2d10");
  ok("3.17 Catastrophic Failure destroys it, loses its rounds and deals twice its base dice", same(out("catastrophic", "Kyraxi Revolver"), { state: { destroyed: true }, damage: "2d10", damageType: "piercing", losesRounds: true }) && out("catastrophic", "Ironclad Arquebus").damage === "4d10" && A.misfireOutcome("nothing", {}) === null);
  ok("3.18 a Severe Jam's third AP: paid if it is there, refused if not, and not asked outside an encounter", same(A.severeJamPayment(1, true), { ok: true, left: 0 }) && same(A.severeJamPayment(3, true), { ok: true, left: 2 }) && same(A.severeJamPayment(0, true), { ok: false, left: 0 }) && same(A.severeJamPayment(0, false), { ok: true, left: 0 }));
  ok("3.19 Clear Jam is the book's action: Manipulate, 2 AP, its requirement and its text", A.CLEAR_JAM_ACTION.apCost === "2" && A.CLEAR_JAM_ACTION.traits === "Manipulate" && A.CLEAR_JAM_ACTION.requirements === "You are wielding a jammed firearm." && A.CLEAR_JAM_ACTION.description.startsWith(B.clearJam[2]) && B.clearJam[0] === "MANIPULATE" && /^Action 2 AP; Requirements You are wielding a jammed firearm\.$/.test(B.clearJam[1]) && same(d.runtime.clearJam, B.clearJam));
  ok("3.20 Cycle the Action is 1 AP, Manipulate, as the Interrupted Cycle row says", A.CYCLE_ACTION.apCost === "1" && A.CYCLE_ACTION.traits === "Manipulate" && /expend 1 AP \(Manipulate\)/.test(row("Interrupted Cycle").effect) && A.CYCLE_ACTION.description.includes("expend 1 AP (Manipulate)"));
  ok("3.21 four actions, each with its own key", same(A.ACTIONS_10B.map((a) => a.key), ["eosClearJam", "eosCycleAction", "eosScatterShot", "eosFirearmRepaired"]) && A.SCATTER_SHOT_ACTION.apCost === "0" && A.REPAIRED_ACTION.apCost === "0" && A.ACTIONS_10B.every((a) => a.name && a.description && a.checkType === "none"));
  ok("3.22 Spread's cone is half the first range increment long: 10 feet for the Blunderbuss", A.spreadLength(by(d.firearms, "Scatterlock Blunderbuss").system.rangeIncrement) === 10 && A.spreadLength(50) === 25 && A.spreadLength(0) === 5);
  ok("3.23 a creature is in the cone when it is within its length and its angle of the creature aimed at", (() => {
    const o = { x: 0, y: 0 }, aim = { x: 10, y: 0 };
    return A.inCone(o, aim, { x: 10, y: 0 }, 10) && A.inCone(o, aim, { x: 5, y: 2 }, 10) && !A.inCone(o, aim, { x: 5, y: 5 }, 10) && !A.inCone(o, aim, { x: -5, y: 0 }, 10) && !A.inCone(o, aim, { x: 15, y: 0 }, 10) && !A.inCone(o, aim, { x: 0, y: 0 }, 10) && A.inCone(o, aim, { x: 5, y: 5 }, 10, 91) && !A.inCone(o, { x: 0, y: 0 }, { x: 5, y: 0 }, 10);
  })());
  ok("3.24 Trick Shot's choices: Ricochet on any roll; Pin Shot on a hit; Disarming Crack on a hit against an armed target", same(A.trickShotChoices({ hits: false }), ["ricochet"]) && same(A.trickShotChoices({ hits: true }), ["pin", "ricochet"]) && same(A.trickShotChoices({ hits: true, targetArmed: true }), ["pin", "ricochet", "disarming"]) && same(A.trickShotChoices({ hits: false, targetArmed: true }), ["ricochet"]));
  ok("3.25 …and with Trick Shot Expansion, Smoke Veil on any roll and Forceback Shot on a hit", same(A.trickShotChoices({ hits: false, expansion: true }), ["ricochet", "smoke"]) && same(A.trickShotChoices({ hits: true, expansion: true, targetArmed: true }), ["pin", "ricochet", "disarming", "smoke", "forceback"]));
  ok("3.25a Trick Shot is the ability on the sheet, and is ready while that is held with its Focus use unspent (the core: one use for a Focus ability with no printed count)", (() => {
    const item = { type: "ability", name: "Trick Shot" };
    return A.trickShotItem({ items: [{ type: "feat", name: "Trick Shot" }, item] }) === item && A.trickShotItem({ items: [{ type: "feat", name: "Gunslinger" }] }) === null && A.trickShotItem(null) === null
      && A.trickShotReady(item, 1) === true && A.trickShotReady(item, 0) === false && A.trickShotReady(null, 1) === false && A.trickShotReady(item, Infinity) === true
      && d.abilities[0].system.usesPerDay === "" && /\bFocus\b/.test(d.abilities[0].system.traits) && /one use, spent when you apply a Trick Shot and restored by Refocus/.test(strip(d.abilities[0].system.description));
  })());
  ok("3.26 the saves are against the Attack DC, or Mental Focus where Deadeye's Discipline makes that the higher", A.trickShotDC({ attackDC: 18, mentalFocus: 12 }) === 18 && A.trickShotDC({ attackDC: 18, mentalFocus: 12, deadeye: true }) === 22 && A.trickShotDC({ attackDC: 25, mentalFocus: 12, deadeye: true }) === 25 && A.trickShotDC({}) === 0);
  ok("3.27 a save that names only success: a Partial, a Failure, a Fumble and a Blunder fail (the core rule)", ["partial", "failure", "fumble", "blunder"].every((k) => A.trickShotSaveFailed(k)) && ["success", "critical", "heroic", ""].every((k) => !A.trickShotSaveFailed(k)));
  ok("3.28 Ricochet is −4 beside the multiple attack penalty as it stands; Fan the Hammer's Strikes are each at −3", same(A.RICOCHET_ROW, { label: "Ricochet", value: -4, type: "untyped" }) && same(A.FAN_ROW, { label: "Fan the Hammer", value: -3, type: "untyped" }));
  ok("3.29 Forceback Shot: 5 feet on a failed save, nothing on a save made, 10 feet and Prone on a critical hit", same(A.forcebackResult({ saveFailed: true }), { feet: 5, prone: false }) && same(A.forcebackResult({ saveFailed: false }), { feet: 0, prone: false }) && same(A.forcebackResult({ critical: true }), { feet: 10, prone: true }));
  ok("3.30 Fan the Hammer is for a Handgun-group firearm that is not a Spread weapon; its second shot gains a precision die only if the first hit", A.fanWeapon(by(d.firearms, "Kyraxi Revolver")) && A.fanWeapon(by(d.firearms, "Draeth Pistol")) && !A.fanWeapon(by(d.firearms, "Scatterlock Blunderbuss")) && !A.fanWeapon(by(d.firearms, "Dragoon Rifle")) && !A.fanWeapon(by(d.otherWeapons, "Sabre")) && A.fanPrecisionDice(true) === 1 && A.fanPrecisionDice(false) === 0);
  ok("3.31 the three propellants and what they change", same(A.PROPELLANTS, { common: { label: "Common Propellant", fumbleDc: 0, damage: 0 }, refined: { label: "Refined Propellant", fumbleDc: -2, damage: 0 }, synergised: { label: "Synergised Propellant", fumbleDc: -2, damage: 2 } }) && A.CRYSTALLINE_FUMBLE_DC === 2 && A.WRONG_AMMUNITION_ATTACK === -2
    && same(Object.fromEntries(Object.entries(K.PROPELLANT_RULES).map(([k, v]) => [v.key, [v.fumbleDc, v.damage]])), Object.fromEntries(Object.entries(A.PROPELLANTS).map(([k, v]) => [k, [v.fumbleDc, v.damage]]))));

  // ---- 4. the feats ----
  const ft = (name) => by(d.feats, name);
  ok("4.1 seven feats and one ability are Block 10b's", same(d.feats.map((f) => f.name).sort(), ["Deadeye's Discipline", "Fan the Hammer", "Firearm Training", "Full Metal Crafting", "Gunslinger", "One Last Shot", "Trick Shot Expansion"]) && same(d.abilities.map((a) => a.name), ["Trick Shot"]) && [...d.feats.map((f) => f.name)].every((n) => d.compiled.feats.includes(n)) && d.compiled.abilities.includes("Trick Shot") && d.feats.every((f) => !C.feats.some((c) => c.name === f.name)));
  ok("4.2 Firearm Training and Full Metal Crafting are general feats, Rare, with the book's words", ["Firearm Training", "Full Metal Crafting"].every((n) => ft(n).system.category === "General" && ft(n).system.traits === "Rare") && strip(ft("Firearm Training").system.description).includes("You treat all Firearm weapons as martial instead of exotic.") && strip(ft("Full Metal Crafting").system.description).includes("You gain Gunsmithing as a Create specialty and may make Firearm items using any of the skills normally allowed to do so. Each item requires a formula for you to be able to make it."));
  const martialOf = (doc) => (doc.effects ?? []).map((e) => e.flags?.[SYS]?.weaponCategoryAs).find(Boolean);
  ok("4.3 Firearm Training makes the ten firearms martial through the core's own flag, by their printed names", same(martialOf(ft("Firearm Training")), { category: "Martial", names: B.firearms.map((r) => r[0]) }) && /const categoryAs = effect\.getFlag\?\.\(SYSTEM_ID, "weaponCategoryAs"\);/.test(C.src.proficiency) && same(K.FIREARM_NAMES, B.firearms.map((r) => r[0])));
  ok("4.4 so does the Gunwright heritage, which says so", same(martialOf(by(d.heritages, "Gunwright")), { category: "Martial", names: B.firearms.map((r) => r[0]) }) && /the ten firearms of this book are martial weapons for you/.test(strip(by(d.heritages, "Gunwright").system.description)) && !/arrives with the firearms/.test(by(d.heritages, "Gunwright").system.description));
  ok("4.5 Full Metal Crafting gives the Gunsmithing specialist skill (Graham, 7 December 2026)", fl(ft("Full Metal Crafting")).grantedSpecialistSkills === "Gunsmithing" && !martialOf(ft("Full Metal Crafting")));
  ok("4.6 Gunslinger is an archetype, Martial, with the book's prerequisites in the picker's notation and its progression", ft("Gunslinger").system.category === "Archetype" && ft("Gunslinger").system.traits === "Martial" && ft("Gunslinger").system.prerequisites === "Level 2, Dex +2, Firearm Training, Mental Focus 2 ranks" && d.archetypeBook.GUNSLINGER.prerequisites === "Level 2, Dex 2+, Firearm Training, Mental Focus 2 ranks" && ft("Gunslinger").system.progressionRequirements === "Level 10" && fl(ft("Gunslinger")).eosArchetype === true);
  ok("4.7 it grants Quick Draw, a core feat, and Trick Shot, and prints Trick Shot's box", ft("Gunslinger").system.grantedFeats === "Quick Draw" && C.feats.some((f) => f.name === "Quick Draw") && ft("Gunslinger").system.grantedAbilities === "Trick Shot" && strip(ft("Gunslinger").system.description).includes("Ricochet You may make a second attack roll at –4 against another creature within 10 feet of the original target.") && strip(ft("Gunslinger").system.description).includes(d.archetypeBook.GUNSLINGER.text[1].slice(0, 80)));
  ok("4.8 its Agile and Finesse are said to be for qualifying only (Graham, 7 December 2026)", /for qualifying for class features, feats and effects only/.test(strip(ft("Gunslinger").system.description)) && !/Agile|Finesse/.test(ft("Gunslinger").system.traits));
  ok("4.9 Trick Shot is the box as printed, Flourish and Focus, granted by the Gunslinger", d.abilities[0].system.traits === "Flourish, Focus" && fl(d.abilities[0]).eosGranted === "Gunslinger" && K.TRICK_SHOT_TEXT.slice(1).every((l) => strip(d.abilities[0].system.description).includes(l.replace(/\*\*/g, ""))) && /Pin Shot/.test(K.TRICK_SHOT_TEXT[2]) && /All saving throws are made against your Attack DC\./.test(K.TRICK_SHOT_TEXT[5]));
  ok("4.10 the Gunslinger's four feats, with the book's prerequisites and traits", same(K.GUNSLINGER_FEATS, ["DEADEYE'S DISCIPLINE", "FAN THE HAMMER", "ONE LAST SHOT", "TRICK SHOT EXPANSION"]) && same(["Deadeye's Discipline", "Fan the Hammer", "One Last Shot", "Trick Shot Expansion"].map((n) => [ft(n).system.category, ft(n).system.traits, ft(n).system.prerequisites]), [["Class", "Gunslinger", "BAB +4"], ["Class", "Flourish, Gunslinger", "BAB +8, Deadeye's Discipline"], ["Class", "Focus, Gunslinger", "BAB +12, Deadeye's Discipline"], ["Class", "Gunslinger", "BAB +6, Deadeye's Discipline"]]));
  ok("4.11 each carries the book's text", K.GUNSLINGER_FEATS.every((p) => { const b = d.featBook[p]; const doc = d.feats.find((f) => f.name.toUpperCase() === p); return doc && b.text.every((l) => strip(doc.system.description).includes(strip(l.replace(/\*\*/g, "")))); }));
  ok("4.12 they are Block 10b's and not counted as Block 8b's", ["Deadeye's Discipline", "Fan the Hammer", "One Last Shot", "Trick Shot Expansion"].every((n) => fl(ft(n)).eosBlock10b === true && fl(ft(n)).eosBlock8b === undefined && fl(ft(n)).eosArchetypeFeat === true));
  ok("4.13 Deadeye's Discipline: +1 circumstance on firearm attacks, a tick box in the book's words", (() => {
    const c = fl(ft("Deadeye's Discipline")).conditionals;
    return c.length === 1 && c[0].kind === "modifier" && c[0].value === 1 && c[0].type === "circumstance" && c[0].auto === false && same(c[0].when, { checkTypes: ["attack"], attackGroups: ["handgun", "rifle", "support"] }) && /Flat-Footed, Distracted or in Partial Cover/.test(c[0].scope)
      && same(K.FIREARM_GROUPS.map((g) => g.toLowerCase()).sort(), [...new Set(d.firearms.map((f) => f.system.group.toLowerCase()))].sort());
  })());
  ok("4.14 what is left to the table is said: One Last Shot's 1 HP, Gunforge Resonance's daily fumble check, Quick Draw for firearms only", /By hand: if the Strike hits and drops the enemy, you stay at 1 HP and become Fatigued 1/.test(strip(ft("One Last Shot").system.description)) && /By hand: it is for firearms only/.test(strip(ft("Gunslinger").system.description))
    && /By hand: once a day, pass one Fumble DC check with a firearm without rolling/.test(strip(by(d.allFeats, "Gunforge Resonance").system.description)) && /a full reload of a firearm you wield costs 1 AP less \(never less than 1\)/.test(strip(by(d.allFeats, "Gunforge Resonance").system.description)) && !/Not yet automated/.test(by(d.allFeats, "Gunforge Resonance").system.description));
  ok("4.15 the two Uses are for feats of this block, each with a hint", same(Object.keys(A.BLOCK10B_AUTOMATIONS), ["fan the hammer", "one last shot"]) && Object.entries(A.BLOCK10B_AUTOMATIONS).every(([k, v]) => d.feats.some((f) => f.name.toLowerCase() === k) && typeof v.use === "function" && v.hint) && d.feats.filter((f) => /(^|\s)Use: /.test(strip(f.system.description))).every((f) => Object.keys(A.BLOCK10B_AUTOMATIONS).includes(f.name.toLowerCase())));

  // ---- 5. the registrations, through the core's API ----
  const api = C.api;
  api.resetModuleRegistry();
  const before = api.registrationProblems?.().length ?? 0;
  let registered = false;
  const taken = { basic: [], enhancements: {}, refusals: {}, steps: {}, tables: {}, uses: {} };
  try {
    d.registerContent({
      ...api, registerSkillActions: api.queueSkillActions, registerClassSkillGrant: api.queueClassSkillGrant, registerDefenceOffer: () => true,
      registerFeatAutomation: (name, entry, moduleId) => { taken.uses[name] = entry; return api.queueFeatAutomation(name, entry, moduleId); },
      registerBasicActions: (actions, moduleId) => { taken.basic.push(...actions.map((a) => ({ ...a }))); return api.queueBasicActions(actions, moduleId); },
      registerWeaponEnhancement: (key, fn, moduleId) => { taken.enhancements[key] = fn; return api.registerWeaponEnhancement(key, fn, moduleId); },
      registerWeaponRefusal: (key, fn, moduleId) => { taken.refusals[key] = fn; return api.registerWeaponRefusal(key, fn, moduleId); },
      registerReloadStep: (key, fn, moduleId) => { taken.steps[key] = fn; return api.registerReloadStep(key, fn, moduleId); },
      registerFumbleTable: (key, spec, moduleId) => { taken.tables[key] = spec; return api.registerFumbleTable(key, spec, moduleId); }
    }, MOD);
    registered = true;
  } catch { registered = false; }
  ok("5.1 registerContent runs against the core's API with no problem reported", registered && (api.registrationProblems?.().length ?? 0) - before === 0);
  ok("5.2 the core's API has each register Block 10b uses", ["registerWeaponEnhancement", "registerWeaponRefusal", "registerReloadStep", "registerFumbleTable", "registerBasicActions", "registerFeatAutomation"].every((r) => new RegExp(`\\b${r}: \\(`).test(C.src.apiWorkflow)));
  ok("5.3 the firearm's weapon rule, refusal and reload step are registered and are the module's own", taken.enhancements["eos-firearm"] === A.firearmEnhancement && taken.refusals["eos-firearm"] === A.firearmRefusalFor && taken.steps["eos-firearm"] === A.firearmReloadStep && api.registeredWeaponRefusals().some((r) => r.key === "eos-firearm") && api.registeredReloadSteps().some((r) => r.key === "eos-firearm"));
  ok("5.4 the misfire table is registered with the core, whole, with the module's test and its roll-twice rule", (() => {
    const t = api.registeredFumbleTables().find((x) => x.key === "eos-firearm-misfire");
    return Boolean(t) && t.label === "Firearm Fumble/Misfire" && t.rows.length === 26 && t.applies === A.MISFIRE_TABLE.applies && t.rollTwice === A.MISFIRE_TABLE.rollTwice && same(t.rows.map((r) => [r.min, r.max, r.name, r.key, r.manual]), A.MISFIRE_ROWS.map((r) => [r.min, r.max, r.name, r.key ?? "", r.manual === true])) && t.rows.find((r) => r.name === "Friendly Fire").allyRangeIncrements === 1 && Boolean(t.rows.find((r) => r.name === "Shot in the Foot").reads);
  })());
  ok("5.5 the four actions are basic actions, and the two Uses are registered", ["eosClearJam", "eosCycleAction", "eosScatterShot", "eosFirearmRepaired"].every((k) => taken.basic.some((a) => a.key === k)) && same(Object.keys(taken.uses).filter((k) => A.BLOCK10B_AUTOMATIONS[k]).sort(), ["fan the hammer", "one last shot"]) && taken.uses["fan the hammer"] === A.BLOCK10B_AUTOMATIONS["fan the hammer"]);
  ok("5.6 the manifest is 0.15.0 to 0.15.2 on TRG Prime 3.721.28, or 0.15.3 on 3.721.29, in both places, and the core at hand is that or later", ["0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.10"].includes(d.wiring.manifest.version) && ((!["0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.10"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.28" && /const REQUIRED_SYSTEM = "3\.721\.28";/.test(d.wiring.script)) || ((d.wiring.manifest.version === "0.15.3" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.29" && /const REQUIRED_SYSTEM = "3\.721\.29";/.test(d.wiring.script)) || ((["0.16.0", "0.16.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.30" && /const REQUIRED_SYSTEM = "3\.721\.30";/.test(d.wiring.script)) || (["0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.10"].includes(d.wiring.manifest.version) && ["3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && /const REQUIRED_SYSTEM = "3\.721\.3[23]";/.test(d.wiring.script))))) && Number(C.src.system.version.split(".")[2]) >= 28);
  ok("5.7 the core at hand has what 3.721.28 opened for firearms", typeof C.reload.magazineReloadAp === "function" && typeof C.reload.halfReload === "function" && typeof C.ammo.loadedAmmunitionOf === "function" && typeof C.riders.allyRangeFeet === "function" && typeof C.hit.rendingVersusArmour === "function"
    && /Hooks\.callAll\("trgPrimeAmmunitionSpent", \{ actor, weapon, ammunition: ammo, remaining: ammoRemaining \}\);/.test(C.src.attack) && /presetAmmunition = null,/.test(C.src.attack) && /\n  halfDamage = false,\n/.test(C.src.attack) && /Hooks\.callAll\("trgPrimeWeaponFumble", \{/.test(C.src.attack) && /row: fumbled,/.test(C.src.attack));
  api.resetModuleRegistry();

  // ---- 6. how it is wired ----
  const src = d.wiring.source;
  ok("6.1 the two packs are declared, extending the core's weapons and ammunition, and built", same(["eos-firearms", "eos-ammunition"].map((n) => d.wiring.manifest.packs.find((p) => p.name === n)?.flags?.[SYS]?.extends), ["weapons", "ammunition"]) && ["eos-firearms", "eos-ammunition"].every((n) => d.wiring.manifest.packs.find((p) => p.name === n).path === `packs/${n}` && d.wiring.manifest.packs.find((p) => p.name === n).type === "Item")
    && /import \{ PACKS_10B, FEATS_10B, ABILITIES_10B, firearmsAsMartial \} from "\.\/block10b\.mjs";/.test(d.wiring.foundation) && /\n  \.\.\.PACKS_10B,\n/.test(d.wiring.foundation) && /\.\.\.FEATS_B8B, \.\.\.FEATS_10B(, \.\.\.FEATS_B12A)?(, \.\.\.FEATS_B12B)?(, \.\.\.FEATS_B13)?\] \}/.test(d.wiring.foundation) && /\.\.\.ABILITIES_B8, \.\.\.ABILITIES_10B\] \}/.test(d.wiring.foundation));
  ok("6.2 registration hands the core the module's own functions and a copy of the table's rows", /api\.registerWeaponEnhancement\("eos-firearm", firearmEnhancement, moduleId\);/.test(d.wiring.registration) && /api\.registerWeaponRefusal\("eos-firearm", firearmRefusalFor, moduleId\);/.test(d.wiring.registration) && /api\.registerReloadStep\("eos-firearm", firearmReloadStep, moduleId\);/.test(d.wiring.registration)
    && /api\.registerFumbleTable\("eos-firearm-misfire", \{ label: MISFIRE_TABLE\.label, applies: MISFIRE_TABLE\.applies, rollTwice: MISFIRE_TABLE\.rollTwice, rows: MISFIRE_TABLE\.rows\.map\(\(row\) => \(\{ \.\.\.row \}\)\) \}, moduleId\);/.test(d.wiring.registration)
    && /api\.registerBasicActions\(ACTIONS_10B\.map\(\(action\) => \(\{ \.\.\.action \}\)\), moduleId\);/.test(d.wiring.registration) && /for \(const \[name, entry\] of Object\.entries\(BLOCK10B_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(d.wiring.registration));
  ok("6.3 the script listens for a round spent, a weapon fumble, a resolved action and a resolved Strike", /Hooks\.on\("trgPrimeAmmunitionSpent", \(ctx\) => \{ onAmmunitionSpentB10b\(ctx\)\.catch\(b10b\("propellant"\)\); \}\);/.test(d.wiring.script) && /Hooks\.on\("trgPrimeWeaponFumble", \(ctx\) => \{ onWeaponFumbleB10b\(ctx\)\.catch\(b10b\("misfire"\)\); \}\);/.test(d.wiring.script)
    && /Hooks\.on\("trgPrimeActionResolved", \(ctx\) => \{ onActionResolvedB10b\(ctx\)\.catch\(b10b\("firearm action"\)\); \}\);/.test(d.wiring.script) && /Hooks\.on\("trgPrimeStrikeResolved", \(ctx\) => \{ onStrikeResolvedB10b\(ctx\)\.catch\(b10b\("Trick Shot"\)\); \}\);/.test(d.wiring.script));
  ok("6.4 a charge of the propellant loaded is spent with each round, by the wielder's own client, for a firearm only", /export async function onAmmunitionSpentB10b\(ctx = \{\}\) \{\s*const \{ actor, weapon \} = ctx;\s*if \(!actor \|\| !isFirearm\(weapon\) \|\| !B6_SHARED\.forMe\(actor\)\) return;\s*const stack = stackOf\(actor, firearmState\(weapon\)\.propellantId\);\s*if \(!stack\) return;\s*await stack\.update\(\{ "system\.quantity": Math\.max\(0, whole\(stack\.system\?\.quantity\) - 1\) \}\);/.test(src));
  ok("6.5 the reload step records the stack loaded where the core reads it, and the propellant, the kind of round and whether it fits where the module does", /\[`flags\.\$\{SYSTEM_ID\}\.loadedAmmunition`\]: round\.id,/.test(src) && /\[`flags\.\$\{MODULE_ID\}\.firearm\.propellantId`\]: propellant\.id,/.test(src) && /\[`flags\.\$\{MODULE_ID\}\.firearm\.propellant`\]: String\(propellant\.flags\?\.\[SYSTEM_ID\]\?\.eosPropellant \?\? "common"\),/.test(src)
    && /\[`flags\.\$\{MODULE_ID\}\.firearm\.round`\]: String\(round\.flags\?\.\[SYSTEM_ID\]\?\.eosRound \?\? "standard"\),/.test(src) && /\[`flags\.\$\{MODULE_ID\}\.firearm\.wrong`\]: wrong/.test(src) && /const put = roundsFromStack\(ctx\.rounds, round\.system\.quantity, held\);/.test(src) && /return \{\s*rounds: put,/.test(src));
  ok("6.6 the reload step answers nothing for a weapon that is not a firearm, and no rounds when there is nothing to load", /export async function firearmReloadStep\(ctx = \{\}\) \{\s*const \{ actor, weapon \} = ctx;\s*if \(!actor \|\| !isFirearm\(weapon\)\) return null;/.test(src) && /if \(!rounds\.length \|\| !choices\.propellants\.length\) return \{ rounds: 0,/.test(src));
  ok("6.7 the refusal reads only the sheet, for a firearm only, and lets a shot already paid for through", /export function firearmRefusalFor\(ctx = \{\}\) \{\s*const \{ actor, weapon, use \} = ctx;\s*if \(!isFirearm\(weapon\)\) return null;/.test(src) && /shared: SHARED_SHOT > 0,/.test(src) && /spread: hasTrait\(weapon, "Spread"\),/.test(src) && /charges: whole\(stackOf\(actor, state\.propellantId\)\?\.system\?\.quantity\),/.test(src) && !/export async function firearmRefusalFor/.test(src));
  ok("6.8 a misfire the module settles is settled once, by the wielder's client, from the row the core rolled", /export async function onWeaponFumbleB10b\(ctx = \{\}\) \{\s*const \{ attacker: actor, weapon, row \} = ctx;\s*if \(!actor \|\| !isFirearm\(weapon\) \|\| !row\?\.key \|\| !B6_SHARED\.forMe\(actor\)\) return;\s*const outcome = misfireOutcome\(row\.key, weapon\.system\);/.test(src));
  ok("6.9 rounds lost with the weapon come off the stack it was loaded from, and the weapon is emptied", /if \(outcome\.losesRounds\) \{\s*const lost = roundsHeld\(weapon\);\s*const stack = stackOf\(actor, weapon\.flags\?\.\[SYSTEM_ID\]\?\.loadedAmmunition\);\s*if \(lost > 0 && stack\) await stack\.update\(\{ "system\.quantity": Math\.max\(0, whole\(stack\.system\?\.quantity\) - lost\) \}\);\s*updates\["system\.magazine"\] = 0;\s*updates\["system\.loaded"\] = false;/.test(src));
  ok("6.10 misfire damage is the dice alone, dealt through the core's typed damage", /const roll = await new globalThis\.Roll\(outcome\.damage\)\.evaluate\(\);\s*const dealt = await h\(\)\.applyTypedDamage\(actor, \{ amount: roll\.total, type: outcome\.damageType \}\);/.test(src));
  ok("6.11 Clear Jam clears only a jam, takes a Severe Jam's third AP or gives the two back, and leaves the rounds", /const jammed = readyFirearms\(actor\)\.filter\(\(w\) => firearmState\(w\)\.jam\);/.test(src) && /const pay = severeJamPayment\(actor\.system\?\.resources\?\.ap\?\.value, inCombat\(actor\)\);\s*if \(!pay\.ok\) \{\s*await actor\.update\(\{ "system\.resources\.ap\.value": whole\(actor\.system\?\.resources\?\.ap\?\.value\) \+ 2 \}\);/.test(src) && /await weapon\.update\(\{ \[`flags\.\$\{MODULE_ID\}\.firearm\.jam`\]: "" \}\);/.test(src));
  ok("6.12 Firearm Repaired clears a need for repair and never a destroyed firearm", /const broken = firearmsOf\(actor\)\.filter\(\(w\) => firearmState\(w\)\.repair && !firearmState\(w\)\.destroyed\);/.test(src));
  ok("6.13 the actions run for the actor's owner, each by its own key", /export async function onActionResolvedB10b\(ctx = \{\}\) \{\s*const actor = ctx\.actor;\s*if \(!actor \|\| !B6_SHARED\.forMe\(actor\)\) return;/.test(src) && /if \(key === CLEAR_JAM_ACTION\.key\) return clearJam\(actor\);/.test(src) && /if \(key === CYCLE_ACTION\.key\) return cycleAction\(actor\);/.test(src) && /if \(key === SCATTER_SHOT_ACTION\.key\) return scatterShot\(actor\);/.test(src) && /if \(key === REPAIRED_ACTION\.key\) return firearmRepaired\(actor\);/.test(src));
  ok("6.14 Scatter Shot is one roll and one round: the later creatures meet the first die, at its penalty, with the round already spent; and it asks first what would stop an ordinary shot", /\.\.\.\(later \? \{ apPaid: true, presetDice: dice, mapFrozen: true, mapOverride: map, presetAmmunition: stack \} : \{\}\)/.test(src) && /const length = spreadLength\(weapon\.system\?\.rangeIncrement\);/.test(src) && /SHARED_SHOT \+= 1;\s*try \{\s*for \(const t of caught\) \{/.test(src) && /const refused = firearmRefusal\(weapon\.name, state, "strike", \{ loaded: roundsHeld\(weapon\) > 0, charges: whole\(stackOf\(actor, state\.propellantId\)\?\.system\?\.quantity\) \}\);\s*if \(refused\) return void warn\(refused\);/.test(src) && src.indexOf("const refused = firearmRefusal(weapon.name, state, \"strike\"") < src.indexOf("SHARED_SHOT += 1;\n  try {\n    for (const t of caught)") && /\} finally \{\s*SHARED_SHOT -= 1;\s*for \(const t of caught\)/.test(src));
  ok("6.15 Trick Shot is offered to whoever made a firearm Strike while its Focus use is unspent, once a turn through the core's record, spends that use when applied, and is not offered on a Ricochet's or a cone's own Strikes", /if \(!attacker \|\| !target \|\| !isFirearm\(weapon\) \|\| !B6_SHARED\.forMe\(attacker\)\) return;/.test(src) && /const trick = trickShotItem\(attacker\);\s*if \(IN_TRICK \|\| ctx\.optionLabel === "Scatter Shot" \|\| !trickShotReady\(trick, B6_SHARED\.usesLeft\(trick\)\)\) return;/.test(src) && /await recordTraitUsage\(attacker, TRICK_ACT\);\s*await B6_SHARED\.spendUse\(trick\);/.test(src) && /if \(traitCheck\(attacker, TRICK_ACT\)\.blocked\) return;/.test(src) && /await recordTraitUsage\(attacker, TRICK_ACT\);/.test(src)
    && src.indexOf("if (!picked || picked === \"none\" || !TRICK_SHOTS[picked]) return;") < src.indexOf("await recordTraitUsage(attacker, TRICK_ACT);") && /const TRICK_ACT = Object\.freeze\(\{ key: "eosTrickShot", name: "Trick Shot", traits: "Flourish, Focus" \}\);/.test(src));
  ok("6.16 Ricochet is a second Strike at −4 with the penalty as it stands, for half damage, with the round already spent", /await h\(\)\.rollWeaponAttack\(attacker, weapon, \{ apPaid: true, skipTargetPrompt: true, mapFrozen: true, presetAmmunition: stack, extraModifiers: \[\{ \.\.\.RICOCHET_ROW \}\], halfDamage: true, optionLabel: "Ricochet" \}\);/.test(src) && /distanceBetween\(from, t\) <= 10\)/.test(src));
  ok("6.17 Pin Shot and Disarming Crack lay their condition until the end of the target's next turn, only after a failed save", /if \(!trickShotSaveFailed\(degree\.key\)\) return void/.test(src) && /await h\(\)\.applyConditionTagsTo\(target, \[effect\], nextTurn\(\)\);/.test(src) && /const effect = picked === "pin" \? \{ key: "slowed", label: "Slowed", value: 1 \} : \{ key: "flatFooted", label: "Flat-Footed", value: null \};/.test(src));
  ok("6.18 Incendiary Rounds lay 1d4 recurring fire on a critical injury, through the core's recurring damage", /if \(ctx\.hits && ctx\.critical && firearmState\(weapon\)\.round === "incendiary"\) \{\s*const roll = await new globalThis\.Roll\("1d4"\)\.evaluate\(\);\s*await h\(\)\.addRecurringDamage\(target, roll\.total, "fire"\);/.test(src));
  ok("6.19 Fan the Hammer: 2 AP, once a turn, two Strikes at −3, the second with the round already spent and a precision die if the first hit", /const act = \{ key: "eosFanTheHammer", name: "Fan the Hammer", traits: "Attack, Flourish" \};/.test(src) && /if \(have < 2\) return warn\("Fan the Hammer costs 2 AP\."\);/.test(src)
    && /await h\(\)\.rollWeaponAttack\(actor, weapon, \{ apPaid: true, skipTargetPrompt: true, presetAmmunition: stack, extraModifiers: \[\{ \.\.\.FAN_ROW \}\], extraPrecisionDice: fanPrecisionDice\(firstHit\), optionLabel: "Fan the Hammer" \}\);/.test(src) && /const first = await h\(\)\.rollWeaponAttack\(actor, weapon, \{ apPaid: true, skipTargetPrompt: true, extraModifiers: \[\{ \.\.\.FAN_ROW \}\], optionLabel: "Fan the Hammer" \}\);/.test(src));
  ok("6.20 the content retypes no figure: every firearm and stack is built from the book's rows", /export const FIREARMS_10B = BOOK_10B\.firearms\.map\(firearmFrom\);/.test(d.wiring.contentSource) && /export const AMMUNITION_10B = BOOK_10B\.ammunition\.flatMap\(ammunitionFrom\);/.test(d.wiring.contentSource) && /const GUNSLINGER = archetypeFrom\("GUNSLINGER", \{/.test(d.wiring.contentSource));
  ok("6.21 a card names a token by its creature, as the core's cards do (live, 8 December 2026)", A.nameOf({ name: "ZZ SW Cleric", actor: { name: "B10 Target" } }) === "B10 Target" && A.nameOf({ name: "Lone Token" }) === "Lone Token" && A.nameOf(null) === ""
    && ["if (check) struck.push(nameOf(t));", "glances on to ${esc(nameOf(second))}:", "near.map((t) => [t.id, nameOf(t)])", "at ${esc(nameOf(foe))}, each at −3", "If it hits and drops ${esc(nameOf(foe))},", "Scatter Shot: ${nameOf(aimed)} is"].every((x) => d.wiring.source.includes(x)));
  ok("6.22 a Trick Shot's save is the core's to roll where the creature is owned (3.721.29, R-0083; live as a player, 8 December 2026)",
    /async function saveAgainst\(attacker, target, save, dc, label\) \{\s*const result = await h\(\)\.rollCheck\(\{ actor: target, [^\n]*type: "save", save, dc \}\);\s*return result\?\.outcome\?\.degree \?\? null;/.test(d.wiring.source)
    && /if \(savesElsewhere\(full, game\.user\)\) \{\s*const \{ rollSaveFor \} = await import\("\.\/combat\/target-relay-workflow\.mjs"\);\s*return rollSaveFor\(full\.actor, full\);/.test(d.core.src.apiWorkflow)
    && d.core.checkModifiers.savesElsewhere({ type: "save", actor: { isOwner: false } }, { isGM: false }) === true && d.core.checkModifiers.savesElsewhere({ type: "save", actor: { isOwner: false } }, { isGM: true }) === false
    && /export async function rollSaveFor\(target, params = \{\}\)/.test(d.core.src.relay));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block10b: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block10b: OK — ${checks} checks.`);
}
