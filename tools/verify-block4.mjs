#!/usr/bin/env node
/**
 * verify-block4 — Echoes of Steel, Block 4: the Bravo (with its eleven
 * Signature Acts) and the Warlord.
 *
 *   node tools/verify-block4.mjs   (core at $TRG_PRIME_ROOT, book at $EOS_BOOK and $EOS_BOXES, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the book, every declaration against
 * the core's own readers, the module's decisions by running them, and the
 * wiring. `runChecks(data)` is exported for mutate-block4.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "work", "trpg-prime"));
const BOOK = path.resolve(process.env.EOS_BOOK ?? path.join(ROOT, "..", "eos_src", "eos_clean.md"));
const BOXES = path.resolve(process.env.EOS_BOXES ?? path.join(ROOT, "..", "eos_src", "textboxes.md"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));
const B4 = ["Bravo", "Warlord"];

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b4-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b4x-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block4.py"), BOOK, BOXES, path.join(tmp, "fresh.json"), path.join(tmp, "fresh.mjs")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block4-automations.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const coreText = await load(ROOT, "module", "block4-core-text.mjs");
  const coreDocs = (name) => readJson(path.join(DUMP, `${name}.json`));
  const coreActions = (await load(CORE, "module", "data", "skill-actions.mjs")).SKILL_ACTIONS;
  const basic = (await load(CORE, "module", "data", "basic-actions.mjs"));
  const moduleActions = (await load(ROOT, "module", "skill-actions.mjs")).SKILL_ACTIONS;
  return {
    fresh: readJson(path.join(tmp, "fresh.json")),
    freshMjs: fs.readFileSync(path.join(tmp, "fresh.mjs"), "utf8"),
    storedMjs: read("module", "block4-text.mjs"),
    stored: readJson(path.join(ROOT, "tools", "content", "book-text-block4.json")),
    refocusCopy: clone(coreText.REFOCUS_TEXT),
    encourageCopy: clone(coreText.ENCOURAGE_AID),
    classes: readDir(path.join(ROOT, "packs-source", "eos-classes")).filter((c) => B4.includes(c.name)),
    abilities: readDir(path.join(ROOT, "packs-source", "eos-abilities")).filter((a) => B4.includes(a.system.sourceClass)),
    compiled: { classes: await readPack(path.join(ROOT, "packs", "eos-classes")), abilities: await readPack(path.join(ROOT, "packs", "eos-abilities")) },
    auto: { ...auto },
    actions: clone(auto.BLOCK4_ACTIONS),
    acts: clone(auto.ACTS),
    registrations: clone(reg.CLASS_REGISTRATIONS),
    core: {
      feats: coreDocs("feats").map((f) => f.name),
      weapons: coreDocs("weapons"), armour: coreDocs("armour"), shields: coreDocs("shields"),
      skills: Object.keys((await load(CORE, "module", "config.mjs")).SKILLS),
      conditionals: await load(CORE, "module", "conditionals.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      proficiency: await load(CORE, "module", "proficiency-rules.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      weaponTrait: await load(CORE, "module", "magic", "weapon-trait.mjs"),
      enhancements: await load(CORE, "module", "weapon-enhancements.mjs"),
      degreeShift: await load(CORE, "module", "dice", "degree-shift.mjs"),
      criticalRaise: await load(CORE, "module", "combat", "critical-raise.mjs"),
      opportunityRules: await load(CORE, "module", "combat", "opportunity-rules.mjs"),
      reactionsFlow: await load(CORE, "module", "reactions", "reactions-workflow.mjs"),
      strikeOptions: await load(CORE, "module", "combat", "strike-options.mjs"),
      refocusRules: await load(CORE, "module", "combat", "refocus.mjs"),
      refocus: clone(coreActions.find((a) => a.key === "refocus")),
      feint: clone(coreActions.find((a) => a.key === "feint")),
      encourage: clone(coreActions.find((a) => a.key === "encourage")),
      bonusCheckTable: clone((await load(CORE, "module", "dice", "resolution.mjs")).BONUS_CHECK_TABLE),
      actionKeys: [...coreActions.map((a) => a.key), ...Object.values(basic).flatMap((v) => (Array.isArray(v) ? v.map((a) => a.key) : []))],
      moduleActionKeys: moduleActions.map((a) => a.key),
      src: {
        attack: fs.readFileSync(path.join(CORE, "module", "combat", "attack-workflow.mjs"), "utf8"),
        action: fs.readFileSync(path.join(CORE, "module", "combat", "action-workflow.mjs"), "utf8"),
        cardInteractions: fs.readFileSync(path.join(CORE, "module", "dice", "check-card-interactions.mjs"), "utf8"),
        refocusFlow: fs.readFileSync(path.join(CORE, "module", "combat", "refocus-workflow.mjs"), "utf8"),
        apiFlow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8") + fs.readFileSync(path.join(CORE, "module", "feats-workflow.mjs"), "utf8"),
        config: fs.readFileSync(path.join(CORE, "module", "config.mjs"), "utf8"),
        study: fs.readFileSync(path.join(CORE, "module", "study-target-workflow.mjs"), "utf8"),
        opportunity: fs.readFileSync(path.join(CORE, "module", "combat", "opportunity.mjs"), "utf8"),
        reactions: fs.readFileSync(path.join(CORE, "module", "reactions", "reactions-workflow.mjs"), "utf8"),
        check: fs.readFileSync(path.join(CORE, "module", "dice", "check.mjs"), "utf8"),
        api: fs.readFileSync(path.join(CORE, "module", "module-api.mjs"), "utf8"),
        combat: fs.readFileSync(path.join(CORE, "module", "documents", "combat.mjs"), "utf8"),
        actor: fs.readFileSync(path.join(CORE, "module", "documents", "actor.mjs"), "utf8"),
        againsts: fs.readFileSync(path.join(CORE, "module", "combat", "action.mjs"), "utf8")
      }
    },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")), source: read("module", "block4-automations.mjs"), b2: read("module", "block2-automations.mjs") }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const title = (line) => line.split(" ").filter(Boolean).map((w) => w[0] + w.slice(1).toLowerCase()).join(", ");

export function runChecks(d) {
  let checks = 0;
  const failures = [];
  const ok = (label, condition, detail = "") => { checks += 1; if (!condition) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto;
  const flags = (doc) => doc?.flags?.[SYS] ?? {};
  const ab = (name) => d.abilities.find((x) => x.name === name);

  /* 1. the book, and the packs */
  ok("1.1 the stored cut is a fresh cut of the book", same(d.stored, d.fresh));
  ok("1.2 the generated act text is a fresh cut", d.storedMjs === d.freshMjs);
  ok("1.3 two classes", same(d.classes.map((c) => c.name).sort(), B4));
  const sameDoc = (back, doc) => Boolean(back) && back.name === doc.name && same(back.system, doc.system) && same(back.flags, doc.flags) && (back.effects ?? []).length === (doc.effects ?? []).length;
  ok("1.4 the compiled packs hold what the sources hold", d.abilities.every((a) => sameDoc(d.compiled.abilities.find((c) => c._id === a._id), a)) && d.classes.every((a) => sameDoc(d.compiled.classes.find((c) => c._id === a._id), a)));
  const EXPECT = {
    Bravo: { type: "Martial", hp: 10, sp: 6, feats: ["Weapon Finesse"], own: { "Signature Act": 1, "Bravo's Luck": 1, "Battle Performer": 1, Nimble: 1, "Bravo Weapon Training": 5 }, min: { charisma: 2 }, wealth: "1", skills: 12 },
    Warlord: { type: "Martial", hp: 10, sp: 6, feats: ["Bravery"], own: { "Warlord's Resolve": 1, "Commanding Skill": 1, "Commanding Presence": 1, "Strategic Mind": 2 }, min: { charisma: 2 }, wealth: "2", skills: 14 }
  };
  const TIER = { Basic: 1, Greater: 9, Heroic: 17 };
  const actLevel = (name) => TIER[Object.entries(d.fresh.acts.tiers).find(([, t]) => t.acts.includes(name))?.[0]];
  for (const c of d.classes) {
    const e = EXPECT[c.name]; const b = d.fresh[c.name]; const s = c.system;
    if (!e || !b) { ok(`1 ${c.name} is known`, false); continue; }
    const sec = (l) => b.sections[l].join("\n\n");
    ok(`1 ${c.name}: class type is the book's`, s.classType === e.type && sec("CLASS TYPE") === e.type);
    ok(`1 ${c.name}: Hit Points and skill points are the book's`, s.hitPoints === e.hp && s.skillPoints === e.sp && sec("HIT POINTS") === `${e.hp} + Con per level` && sec("SKILL POINTS") === `${e.sp} + Int per level`);
    ok(`1 ${c.name}: class skills are the book's, all core skills`, s.classSkills === sec("CLASS SKILLS") && s.classSkills.split(",").length === e.skills);
    ok(`1 ${c.name}: proficiencies are the book's words`, s.proficiencies === sec("PROFICIENCIES"));
    ok(`1 ${c.name}: key ability scores, Charisma at least +2`, s.keyAbilityScores === sec("KEY ABILITY SCORES").replace(/,\s*$/, "") && same(flags(c).minimumAbilities, e.min) && /Charisma \(min \+2\)/.test(s.keyAbilityScores));
    ok(`1 ${c.name}: the table is the book's twenty rows`, b.table.length === 20 && s.progression.length === 20 && s.progression.every((r, i) => same([r.bab, r.bdb, r.fortitude, r.reflex, r.will, r.bonusFeats], b.table[i]) && r.level === i + 1 && r.pp === 0 && r.casterLevel === 0 && r.bsb === 0));
    ok(`1 ${c.name}: class feats at 1st, 4th and every 4 levels after`, same(s.progression.map((r) => r.bonusFeats), Array.from({ length: 20 }, (_, i) => 1 + Math.floor((i + 1) / 4))) && /At 4th level and then every 4 levels/.test(sec("BONUS FEATS")));
    const granted = s.grantedFeats.split(",").map((x) => x.trim()).filter(Boolean);
    ok(`1 ${c.name}: the granted feat, at 1st level, in the core`, same(granted, e.feats.map((f) => `1: ${f}`)) && e.feats.every((f) => d.core.feats.includes(f) && sec("BONUS FEATS").includes(f)));
    const want = { ...e.own, ...(c.name === "Bravo" ? Object.fromEntries(d.fresh.acts.order.map((n) => [n, actLevel(n)])) : {}) };
    ok(`1 ${c.name}: class abilities with their levels, each an item of this class`, s.classAbilities === Object.entries(want).map(([n, l]) => `${l}: ${n}`).join(", ") && same(flags(c).abilityLevels, want) && same(b.abilityOrder, Object.keys(e.own)) && Object.entries(want).every(([n, l]) => d.abilities.filter((x) => x.name === n && flags(x).classAbility?.class === c.name && flags(x).classAbility?.level === l && x.system.sourceClass === c.name).length === 1));
    ok(`1 ${c.name}: wealth is Chapter 6's`, String(s.wealth) === e.wealth && String(d.fresh.wealth[c.name]) === e.wealth && d.registrations[c.name]?.wealth === Number(e.wealth));
    const desc = strip(s.description);
    ok(`1 ${c.name}: the description carries the book's, whole`, b.sections.DESCRIPTION.every((p) => desc.includes(strip(p))) && desc.includes(strip(sec("BONUS FEATS"))));
    ok(`1 ${c.name}: the bonus feats and magical tradition notes are the book's`, flags(c).bonusFeatsNote === sec("BONUS FEATS") && flags(c).magicalNote === sec("MAGICAL TRADITION") && !s.magicalTradition);
    for (const a of Object.keys(e.own)) {
      const text = strip(ab(a)?.system?.description);
      ok(`1 ${a}: the book's text, whole`, Boolean(ab(a)) && b.abilities[a].text.every((p) => text.includes(strip(p))) && /In Foundry:/.test(text));
    }
  }
  ok("1.5 the book's levels: Weapon Training at 5th, Strategic Mind at 2nd", /^At 5th level/.test(d.fresh.Bravo.abilities["Bravo Weapon Training"].text[0]) && /2nd level/.test(d.fresh.Warlord.abilities["Strategic Mind"].text.join(" ")));
  ok("1.6 eleven acts in three tiers, at 1st, 9th and 17th", d.fresh.acts.order.length === 11 && same(Object.keys(d.fresh.acts.tiers), ["Basic", "Greater", "Heroic"]) && ["1st", "9th", "17th"].every((l, i) => d.fresh.acts.tiers[Object.keys(TIER)[i]].line.startsWith(`At ${l} level`)) && same(Object.keys(d.acts), d.fresh.acts.order));
  for (const name of d.fresh.acts.order) {
    const a = d.fresh.acts.acts[name]; const doc = ab(name); const text = strip(doc?.system?.description);
    ok(`1 ${name}: the book's text and results, whole`, Boolean(doc) && a.text.every((p) => text.includes(strip(p))) && Object.values(a.outcomes).every((o) => text.includes(strip(o))) && /In Foundry:/.test(text));
    ok(`1 ${name}: the book's traits`, doc?.system?.traits === (a.traitsLine ? title(a.traitsLine) : ""), doc?.system?.traits);
    ok(`1 ${name}: the cost the book prints`, same(A.printedCost(a.meta), { ap: d.acts[name].ap, reaction: d.acts[name].reaction }), a.meta);
    ok(`1 ${name}: an act of the Signature Act, with a Use button`, flags(doc).eosSignatureActOf === name && flags(doc).eosAutomation === "signatureActUse" && !doc.system.usesPerDay && typeof A.BLOCK4_AUTOMATIONS[name.toLowerCase()]?.use === "function" && A.BLOCK4_AUTOMATIONS[name.toLowerCase()].ownsFocusUse === true);
  }
  ok("1.7 a cost the book does not print is not read", A.printedCost("Action 3 AP")?.ap === 3 && A.printedCost("Free") === null && A.printedCost("Action R") === null);

  const { normaliseConditional, matchesCheck } = d.core.conditionals;
  const { declaredStatRows, statRowValue } = d.core.statRows;
  const entry = (raw, scaling = {}) => (raw ? normaliseConditional(raw, { name: "x", uuid: "x" }, 0, scaling) : null);

  /* 2. the declarations, through the core's own readers */
  const sig = ab("Signature Act");
  ok("2.1 Signature Act: one use a day, shared by every act (ruled)", sig?.system.usesPerDay === "1" && sig.system.usesValue === 1 && flags(sig).eosSignatureAct === true && d.abilities.filter((x) => flags(x).eosSignatureAct).length === 1 && /Focus/.test(d.fresh.Bravo.abilities["Signature Act"].traitsLine + d.fresh.Bravo.abilities["Signature Act"].text.join(" ")));
  ok("2.2 Signature Act is not offered by the core's Refocus (ruled: Mental Focus does not restore it)", !/focus/i.test(sig?.system.traits ?? "") && /hasTrait\(|traits/.test(d.core.src.refocusFlow) && /focusRestorableItems/.test(d.core.src.refocusFlow));
  ok("2.3 Bravo's Luck: +1 conviction", flags(ab("Bravo's Luck")).convictionPool === 1 && /conviction pool and conviction points by 1/i.test(d.fresh.Bravo.abilities["Bravo's Luck"].text.join(" ")));
  const nim = ab("Nimble")?.effects?.[0]; const nimRows = declaredStatRows([{ flags: nim?.flags ?? {} }]);
  ok("2.4 Nimble: class bonus as a dodge bonus to DB", nimRows.length === 1 && nimRows[0].target === "defence" && nimRows[0].type === "dodge" && statRowValue(nimRows[0], { classBonus: 3 }) === 3 && flags(nim).eosNimbleRow === true && nim.disabled !== true && /add your class bonus as a dodge bonus to DB/i.test(d.fresh.Bravo.abilities.Nimble.text.join(" ")));
  const wt = ab("Bravo Weapon Training")?.effects?.[0];
  const bravoAt = (level, has = true) => ({ items: has ? [{ type: "ability", name: "Bravo Weapon Training" }] : [], system: { identity: { level } } });
  const wp = (traits, attackMode = "melee", type = "weapon") => ({ id: "w", name: "W", type, system: { traits, attackMode } });
  const enh = (weapon, actor) => d.core.enhancements.weaponEnhancementsFor(weapon, actor, [{ key: "eos", fn: A.weaponTrainingFor }]);
  const got = enh(wp("Agile, Finesse"), bravoAt(9));
  ok("2.5 Weapon Training: through the core's weapon enhancements, a class bonus on the attack and as much on the damage", same(got.attackRows, [{ label: "Bravo Weapon Training", value: 2, type: "class" }]) && got.flatDamage === 2 && got.itemDamage === 0 && same([5, 13, 17].map((l) => enh(wp("Finesse"), bravoAt(l)).attackRows[0]?.value), [1, 3, 4]));
  ok("2.5b only Agile or Finesse melee weapons, only from 5th level, only for one who has the ability", [enh(wp("Reach"), bravoAt(9)), enh(wp("Agile", "missile"), bravoAt(9)), enh(wp("Agile", "thrown"), bravoAt(9)), enh(wp("Agile"), bravoAt(4)), enh(wp("Agile"), bravoAt(9, false)), enh(wp("Agile", "melee", "shield"), bravoAt(9))].every((r) => r.attackRows.length === 0 && r.flatDamage === 0) && d.core.weapons.filter((w) => /agile|finesse/i.test(w.system.traits) && w.system.attackMode === "melee").length > 5);
  ok("2.5c the row carries Keen and no conditional (the core's attack roll does not carry a weapon's traits)", flags(wt).eosWeaponTrainingRow === true && !flags(wt).conditionals && !/\n    traits:/.test(d.core.src.attack.slice(d.core.src.attack.indexOf("const attackCheckConfig = {"), d.core.src.attack.indexOf("const attackCheckConfig = {") + 9000)) && /api\.registerWeaponEnhancement\("eos-bravo-weapon-training", weaponTrainingFor, moduleId\);/.test(d.wiring.registration) && /export function registerWeaponEnhancement\(key, fn, moduleId = null\)/.test(d.core.src.api));
  const cs = flags(ab("Commanding Skill")).conditionals ?? []; const csE = entry(cs[0]);
  const SEVEN = ["aidDefensive", "aidOffensive", "command", "demoralise", "encourage", "rally", "tactics"];
  ok("2.6 Commanding Skill: +2 class bonus on the book's seven actions, and no other", cs.length === 1 && Boolean(csE) && csE.value === 2 && csE.type === "class" && cs[0].auto === true && same(cs[0].when.actions, SEVEN) && SEVEN.every((k) => matchesCheck(csE, { checkType: "skill", actionKey: k }) || matchesCheck(csE, { checkType: "attack", actionKey: k })) && !matchesCheck(csE, { checkType: "skill", actionKey: "feint" }) && !matchesCheck(csE, { checkType: "skill" }) && /\+2-class bonus/.test(d.fresh.Warlord.abilities["Commanding Skill"].text.join(" ")));
  ok("2.7 each of the seven is an action the core or the module has", SEVEN.every((k) => d.core.actionKeys.includes(k) || d.core.moduleActionKeys.includes(k)) && SEVEN.every((k) => new RegExp(k.replace(/([A-Z])/g, " $1").replace("demoralise", "demorali[sz]e"), "i").test(d.fresh.Warlord.abilities["Commanding Skill"].text.join(" "))));
  ok("2.8 Warlord's Resolve: the pool is the module's to keep at Charisma", flags(ab("Warlord's Resolve")).convictionPool === 0 && flags(ab("Warlord's Resolve")).eosWarlordsResolve === true && /convictionPool/.test(d.core.src.actor));
  // The core's own route: the class registered through its API, then the profile of an actor carrying the class item.
  const profiles = {};
  for (const name of B4) {
    if (!d.registrations[name]) continue;
    d.core.api.registerClass(name, clone(d.registrations[name]), "verify-b4");
    profiles[name] = d.core.proficiency.proficiencyProfile({ items: [d.classes.find((c) => c.name === name)].filter(Boolean), effects: [], system: { identity: {} } });
  }
  const prof = (cls, item) => Boolean(profiles[cls]) && Boolean(item) && d.core.proficiency.isProficientWith(profiles[cls], item);
  const weapon = (c) => d.core.weapons.find((w) => String(w.system.category).toLowerCase() === c);
  const armourOf = (c) => d.core.armour.find((a) => a.system.category === c); const shield = (re) => d.core.shields.find((s) => re.test(s.name));
  ok("2.9 the samples exist in the core's packs", Boolean(weapon("simple") && weapon("martial") && weapon("exotic") && armourOf("Light") && armourOf("Medium") && armourOf("Heavy") && shield(/Buckler/) && shield(/Heavy/) && shield(/Tower/)));
  ok("2.10 Bravo: simple and martial weapons, light armour, bucklers", prof("Bravo", weapon("simple")) && prof("Bravo", weapon("martial")) && !prof("Bravo", weapon("exotic")) && prof("Bravo", armourOf("Light")) && !prof("Bravo", armourOf("Medium")) && prof("Bravo", shield(/Buckler/)) && !prof("Bravo", shield(/Heavy/)));
  ok("2.11 Warlord: simple and martial weapons, all armour, shields but not the tower", prof("Warlord", weapon("simple")) && prof("Warlord", weapon("martial")) && !prof("Warlord", weapon("exotic")) && prof("Warlord", armourOf("Light")) && prof("Warlord", armourOf("Medium")) && prof("Warlord", armourOf("Heavy")) && prof("Warlord", shield(/Buckler/)) && prof("Warlord", shield(/Heavy/)) && !prof("Warlord", shield(/Tower/)));

  /* 3. the actions */
  const action = (key) => d.actions.find((a) => a.key === key);
  const acts = d.fresh.acts.acts;
  const full = (o) => ({ heroic: "", critical: "", success: "", partial: "", failure: "", fumble: "", blunder: "", ...o });
  const show = action("showstopper"); const brav = action("bravuraSurge"); const perf = action("battlePerformer");
  ok("3.1 Showstopper: Perform against the creature's Will DC, the book's five rows", same(show?.skills, ["perform"]) && show.against === "willDC" && show.apCost === "1" && show.traits === title(acts.Showstopper.traitsLine) && same(show.outcomes, full(acts.Showstopper.outcomes)) && Object.keys(acts.Showstopper.outcomes).length === 5 && /Perform check vs\. their Will DC/.test(acts.Showstopper.text.join(" ")) && show.description === acts.Showstopper.text.join("\n\n"));
  ok("3.2 Bravura Surge: a level-based Perform check, the book's three rows", same(brav?.skills, ["perform"]) && brav.against === "selfLevelDC" && brav.apCost === "1" && same(brav.outcomes, full(acts["Bravura Surge"].outcomes)) && Object.keys(acts["Bravura Surge"].outcomes).length === 3 && /level based Perform check/.test(acts["Bravura Surge"].text.join(" ")));
  ok("3.3 Battle Performer: the core's Refocus, with Perform", same(perf?.skills, ["perform"]) && perf.against === d.core.refocus.against && perf.apCost === d.core.refocus.apCost && perf.traits === d.core.refocus.traits && same(perf.outcomes, d.core.refocus.outcomes) && /Perform skill in place of Mental Focus to Refocus/i.test(d.fresh.Bravo.abilities["Battle Performer"].text.join(" ")));
  ok("3.4 the copy of the core's Refocus is the core's", same(d.refocusCopy, { traits: d.core.refocus.traits, apCost: d.core.refocus.apCost, against: d.core.refocus.against, description: d.core.refocus.description, outcomes: d.core.refocus.outcomes }) && same(d.core.refocus.skills, ["mentalFocus"]));
  ok("3.5 the core's register takes the four, none is a core action, Perform is a core skill", d.core.api.queueSkillActions(clone(d.actions), "verify-b4") >= 0 && d.actions.length === 4 && d.actions.every((a) => !d.core.actionKeys.includes(a.key) && ["key", "name", "skills", "checkType", "against"].every((k) => a[k] !== undefined)) && d.core.skills.includes("perform") && ["willDC", "selfLevelDC"].every((k) => new RegExp(`\\n  ${k}: \\{ label:`).test(d.core.src.againsts)));
  ok("3.6 Mocking Feint rolls the core's own Feint, with Deception", d.core.feint?.skills.includes("deception") && /Feint \(Deception\) check/.test(acts["Mocking Feint"].text.join(" ")) && /SKILL_ACTIONS\.find\(\(a\) => a\.key === "feint"\)/.test(d.wiring.source) && /rollFrom\(actor, "Mocking Feint", feint, "deception", \{ degreeShift: "stepUp", degreeShiftBy: "Mocking Feint" \}\)/.test(d.wiring.source));

  /* 4. the decisions */
  ok("4.1 Agile or Finesse", A.isAgileOrFinesse("Agile, Thrown") && A.isAgileOrFinesse(["finesse"]) && A.isAgileOrFinesse("FINESSE") && !A.isAgileOrFinesse("Reach, Fragile") && !A.isAgileOrFinesse("") && !A.isAgileOrFinesse(null));
  ok("4.2 Weapon Training: +1 at 5th, +2 at 9th, +3 at 13th, +4 at 17th (ruled)", same([1, 4, 5, 8, 9, 12, 13, 16, 17, 20].map(A.weaponTrainingBonus), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]));
  const wpn = (id, traits, type = "weapon") => ({ id, type, system: { traits } });
  const held = [wpn("b", "Finesse, Thrown"), wpn("a", "Agile"), wpn("c", "Reach"), wpn("d", "Agile", "shield"), wpn("e", "Agile, Missile")];
  ok("4.2b Keen: the character's Agile and Finesse weapons, ranged included, from 5th level (ruled)", same(A.keenWeaponIds(held, 5), ["a", "b", "e"]) && same(A.keenWeaponIds(held, 4), []) && same(A.keenWeaponIds([], 9), []) && /gains the Keen trait/.test(d.fresh.Bravo.abilities["Bravo Weapon Training"].text.join(" ")));
  ok("4.2c Keen is granted by the core's own weapon-trait declaration, which its Strike reads", d.core.weaponTrait.WEAPON_TRAIT_FLAG === "weaponTrait" && d.core.weaponTrait.GRANTABLE_WEAPON_TRAITS.includes("keen") && d.core.weaponTrait.weaponHasSpellTrait([{ flags: { [SYS]: { weaponTrait: { weaponIds: A.keenWeaponIds(held, 5), traits: ["keen"] } } } }], "b", "keen") === true && d.core.weaponTrait.weaponHasSpellTrait([{ flags: { [SYS]: { weaponTrait: { weaponIds: A.keenWeaponIds(held, 5), traits: ["keen"] } } } }], "c", "keen") === false && /weaponHasSpellTrait\(actor\.appliedEffects \?\? actor\.effects \?\? \[\], weapon\?\.id \?\? "", "keen"\)/.test(d.core.src.attack) && /update\[`flags\.\$\{SYSTEM_ID\}\.weaponTrait`\] = \{ weaponIds: keen, traits: \["keen"\] \};/.test(d.wiring.source) && /\["armour", "ability", "class", "weapon"\]\.includes\(item\.type\)/.test(d.wiring.source));
  const worn = (category, equipped = true, type = "armour", name = "x") => ({ name, type, system: { equipped, category } });
  const HEAVIER = [...d.core.proficiency.OTHER_ARMOUR_TIERS.medium, ...d.core.proficiency.OTHER_ARMOUR_TIERS.heavy];
  const coreArmour = (c) => { const a = d.core.armour.find((x) => x.system.category === c); return { name: a.name, type: a.type, system: { equipped: true, category: a.system.category } }; };
  ok("4.3b Nimble reads the core's own armour items: their type and categories as the packs have them", d.core.armour.every((a) => a.type === "armour") && A.nimbleApplies([coreArmour("Light")], HEAVIER) && !A.nimbleApplies([coreArmour("Medium")], HEAVIER) && !A.nimbleApplies([coreArmour("Heavy")], HEAVIER));
  ok("4.3c a helmet or greaves counts by the core's tier for it", HEAVIER.length === 6 && A.nimbleApplies([worn("Other", true, "armour", d.core.proficiency.OTHER_ARMOUR_TIERS.light[0])], HEAVIER) && !A.nimbleApplies([worn("Other", true, "armour", d.core.proficiency.OTHER_ARMOUR_TIERS.medium[0])], HEAVIER) && !A.nimbleApplies([worn("Other", true, "armour", d.core.proficiency.OTHER_ARMOUR_TIERS.heavy[2].toUpperCase())], HEAVIER) && A.nimbleApplies([worn("Other", false, "armour", d.core.proficiency.OTHER_ARMOUR_TIERS.heavy[0])], HEAVIER) && /OTHER_ARMOUR_TIERS\.medium \?\? \[\]\), \.\.\.\(OTHER_ARMOUR_TIERS\.heavy \?\? \[\]\)\]\);/.test(d.wiring.source));
  const PC = A.convictionAfterPoolChange;
  ok("4.16b when the pool grows the points grow with it, never past the pool; when it shrinks they are capped", PC({ value: 2, max: 2, oldPool: 0, newPool: 3 }) === 5 && PC({ value: 0, max: 2, oldPool: 0, newPool: 3 }) === 3 && PC({ value: 4, max: 5, oldPool: 3, newPool: 4 }) === 5 && PC({ value: 5, max: 5, oldPool: 3, newPool: 1 }) === 3 && PC({ value: 1, max: 5, oldPool: 3, newPool: 1 }) === 1 && PC({ value: 2, max: 5, oldPool: 3, newPool: 3 }) === 2 && /conviction pool and conviction points/.test(d.fresh.Warlord.abilities["Warlord's Resolve"].text.join(" ")));
  ok("4.16c the pool compared is the stored one, and the points follow it", /const had = Number\(resolve\._source\?\.flags\?\.\[SYSTEM_ID\]\?\.convictionPool \?\? 0\);/.test(d.wiring.source) && /const value = convictionAfterPoolChange\(\{ value: c\.value, max: c\.max, oldPool: had, newPool: want \}\);/.test(d.wiring.source) && /if \(value !== whole\(c\.value\)\) await actor\.update\(\{ "system\.resources\.conviction\.value": value \}\);/.test(d.wiring.source));
  ok("4.3 Nimble: light or no armour", A.nimbleApplies([]) && A.nimbleApplies([worn("Light")]) && !A.nimbleApplies([worn("Medium")]) && !A.nimbleApplies([worn("Heavy")]) && A.nimbleApplies([worn("Heavy", false)]) && A.nimbleApplies([worn("heavy", true, "shield")]) && A.nimbleApplies([worn("Heavy", true, "armor")]) && /light or no armour/i.test(d.fresh.Bravo.abilities.Nimble.text.join(" ")));
  const S = (o) => A.strikeRefocus({ hits: true, weaponTraits: "Agile", level: 6, targetEL: 6, ...o });
  ok("4.4 Critical Hit: a Serious or Deadly critical with an Agile or Finesse weapon", same(S({ critical: "serious" }), { method: "criticalHit" }) && same(S({ critical: "deadly" }), { method: "criticalHit" }) && S({ critical: "minor" }) === null && S({}) === null && S({ critical: "serious", weaponTraits: "Reach" }) === null && S({ critical: "serious", hits: false }) === null);
  ok("4.5 Killing Blow: the target is brought down with such a weapon", same(S({ targetDown: true }), { method: "killingBlow" }) && same(S({ targetDown: true, critical: "minor" }), { method: "killingBlow" }) && S({ targetDown: true, weaponTraits: "" }) === null && same(S({ targetDown: true, critical: "deadly" }), { method: "criticalHit" }));
  ok("4.6 never against the helpless, or a creature 3 or more Effective Levels below (ruled: by EL)", Boolean(S({ targetDown: true, targetHelpless: true }).refused) && Boolean(S({ critical: "serious", targetEL: 3 }).refused) && Boolean(S({ critical: "serious", targetEL: 0 }).refused) && same(S({ critical: "serious", targetEL: 4 }), { method: "criticalHit" }) && same(S({ critical: "serious", targetEL: null }), { method: "criticalHit" }) && same(S({ critical: "serious", targetEL: 9 }), { method: "criticalHit" }));
  ok("4.7 disable: 0 Hit Points, unconscious, dying or dead (ruled)", A.isDown({ hp: 0 }) && A.isDown({ hp: -4 }) && !A.isDown({ hp: 1 }) && A.isDown({ hp: 5, conditions: ["Unconscious"] }) && A.isDown({ hp: 5, conditions: ["dead"] }) && A.isDown({ hp: 5, conditions: ["dying"] }) && !A.isDown({ hp: 5, conditions: ["prone", "stunned"] }) && !A.isDown({}));
  ok("4.8 Mocking Feint is one step higher by the core's own named shift, on that check", d.core.degreeShift.knownDegreeShift("stepUp") === "stepUp" && d.core.degreeShift.applyDegreeShift({ degree: { key: "failure" } }, "stepUp").degree.key === "partial" && d.core.degreeShift.applyDegreeShift({ degree: { key: "critical" } }, "stepUp").degree.key === "heroic" && /degreeShift = "", degreeShiftBy = ""/.test(d.core.src.action) && /if \(row === "heroic"\) \? \[h\.line\(`<strong>\$\{targetActor\?\.name \?\? "The target"\}<\/strong> provokes an attack of opportunity from you\.`\)\]/.test(d.wiring.source.replace("...(row === \"heroic\" ?", "if (row === \"heroic\") ?")) && /considered to be one step higher/.test(acts["Mocking Feint"].text.join(" ")) && /after modification/.test(JSON.stringify(acts["Mocking Feint"])));
  const P = A.showstopperPlan;
  ok("4.9 Showstopper: Heroic to the end of your next turn with Distracted; Critical to its beginning with Distracted; Success to its beginning", same(P("heroic"), { flatFooted: "endOfNextTurn", distracted: true, backfire: false, attackFumble: false }) && same(P("critical"), { flatFooted: "startOfNextTurn", distracted: true, backfire: false, attackFumble: false }) && same(P("success"), { flatFooted: "startOfNextTurn", distracted: false, backfire: false, attackFumble: false }) && /end of your next turn/.test(acts.Showstopper.outcomes.heroic) && /beginning of your next turn/.test(acts.Showstopper.outcomes.critical) && !/Distracted/.test(acts.Showstopper.outcomes.success));
  ok("4.10 Showstopper: nothing on a Partial or Failure; the Fumble backfires; the Blunder adds an attack fumble", same(P("partial"), P("failure")) && !P("partial").flatFooted && !P("partial").backfire && same(P("fumble"), { flatFooted: null, distracted: false, backfire: true, attackFumble: false }) && same(P("blunder"), { flatFooted: null, distracted: false, backfire: true, attackFumble: true }) && !acts.Showstopper.outcomes.partial && !acts.Showstopper.outcomes.failure);
  ok("4.11 Bravura Surge: +3, +2, +1, else nothing", same(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map(A.bravuraBonus), [3, 2, 1, 0, 0, 0, 0]) && /\+3-luck/.test(acts["Bravura Surge"].outcomes.heroic) && /\+2-luck/.test(acts["Bravura Surge"].outcomes.critical) && /\+1-luck/.test(acts["Bravura Surge"].outcomes.success));
  ok("4.12 Deadly Reversal's raise is the book's, and the core reads it so", same(A.DEADLY_REVERSAL_RAISE, { steps: 1, deadlyInjuryModifier: 10, label: "Deadly Reversal" }) && (() => { const R = (c) => d.core.criticalRaise.raisedStrikeOutcome({ resolved: true, hits: true, critical: c ? { severity: c, injuryImmune: false } : null }, A.DEADLY_REVERSAL_RAISE); return R(null).outcome.critical.severity === "minor" && R("minor").outcome.critical.severity === "serious" && R("serious").outcome.critical.severity === "deadly" && R("deadly").injuryModifier === 10 && R("serious").injuryModifier === 0; })());
  ok("4.13 Deadly Reversal: each result a step up, a Deadly +10", /Minor/.test(A.deadlyReversalStep(null)) && /Serious/.test(A.deadlyReversalStep("minor")) && /Deadly/.test(A.deadlyReversalStep("serious")) && /\+10/.test(A.deadlyReversalStep("deadly")) && !/\+10/.test(A.deadlyReversalStep("serious")) && /A deadly crit gains a \+10 modifier/.test(acts["Deadly Reversal"].text.join(" ")));
  ok("4.14 Perfect Parry: once a minute", A.perfectParryRefusal(null, 500) === null && A.perfectParryRefusal(undefined, 500) === null && Boolean(A.perfectParryRefusal(500, 500)) && Boolean(A.perfectParryRefusal(500, 559)) && A.perfectParryRefusal(500, 560) === null && /once per minute/.test(acts["Perfect Parry"].text.join(" ")));
  ok("4.15 Rallying Cry: class bonus less 1, never below 0", same([1, 2, 3, 6, 0].map(A.rallyingCryBonus), [0, 1, 2, 5, 0]) && /Class Bonus -1|class bonus\s*[-−–]\s*1/i.test(d.fresh.Warlord.abilities["Commanding Presence"].text.join(" ")));
  ok("4.16 Warlord's Resolve: Charisma to the pool, never less than nothing", same([4, 2, 0, -1].map(A.warlordPool), [4, 2, 0, 0]) && /equal to your Charisma/i.test(d.fresh.Warlord.abilities["Warlord's Resolve"].text.join(" ")));
  ok("4.17 a point regained never passes the pool", A.convictionAfterRegain(2, 5) === 3 && A.convictionAfterRegain(5, 5) === 5 && A.convictionAfterRegain(0, 0) === 0 && A.convictionAfterRegain(-2, 3) === 1);
  ok("4.18 the open-ended d6 rolls on while it shows a 6", A.openEndedTotal([4]) === 4 && A.openEndedTotal([6, 6, 2]) === 14 && A.openEndedTotal([6, 3, 5]) === 9 && A.openEndedTotal([]) === 0 && /Top Ended D6/i.test(acts["Dramatic Flare"].text.join(" ")));
  ok("4.19 Dramatic Flare answers the book's four named checks", same([...A.DRAMATIC_FLARE_ACTIONS], ["climb", "escape", "tumble", "swim"]) && A.DRAMATIC_FLARE_ACTIONS.every((k) => d.core.actionKeys.includes(k)) && /Climbing, Escape, Tumble \(Acrobatics\), Swim \(Athletics\)/.test(acts["Dramatic Flare"].text.join(" ")));

  /* 5. the effects, through the core's own readers */
  const X = { uuid: "Actor.x", name: "Xan" }; const Y = { uuid: "Actor.y", name: "Yor" };
  const cond = (e, i = 0) => entry(e.flags[SYS].conditionals?.[i]);
  const dis = A.distractedEffect();
  ok("5.1 Distracted: −2 on Will saves and nothing else (page 54)", dis.name === "Distracted" && dis.flags[SYS].conditionals.length === 1 && cond(dis).value === -2 && matchesCheck(cond(dis), { checkType: "save", subject: "will" }) && !matchesCheck(cond(dis), { checkType: "save", subject: "reflex" }) && !matchesCheck(cond(dis), { checkType: "skill", subject: "will" }) && dis.flags[SYS].conditionals[0].auto === true && /–2 penalty to all Will saving throws/.test(d.fresh.distracted) && dis.description === d.fresh.distracted);
  const ff = A.flatFootedToYouEffect(Y);
  ok("5.2 flat-footed to you: the core's own declaration, on the Bravo, against that creature only", same(ff.flags[SYS].flatFootedTargets, { targetUuids: ["Actor.y"], label: "Showstopper" }) && !ff.flags[SYS].conditionals && d.core.strikeOptions.declaredFlatFootedTo([ff], "Actor.y") === "Showstopper" && d.core.strikeOptions.declaredFlatFootedTo([ff], "Actor.z") === "" && d.core.strikeOptions.declaredFlatFootedTo([{ ...ff, disabled: true }], "Actor.y") === "" && /declaredFlatFootedTo\(Array\.from\(actor\.appliedEffects \?\? actor\.effects \?\? \[\]\), targetActor\.uuid\)/.test(d.core.src.attack) && /flat-footed against your attacks/.test(acts.Showstopper.outcomes.success));
  const bf = A.showstopperBackfireEffect(X);
  ok("5.3 the Fumble: +1 circumstance on the target's attacks against you only", cond(bf).value === 1 && cond(bf).type === "circumstance" && matchesCheck(cond(bf), { checkType: "attack", targetUuid: "Actor.x" }) && !matchesCheck(cond(bf), { checkType: "attack", targetUuid: "Actor.y" }));
  const eg = A.enGardeEffect(); const egRows = declaredStatRows([{ flags: eg.flags }]);
  ok("5.4 En Garde: +2 circumstance to DB and to Reflex saves", egRows.length === 1 && egRows[0].target === "defence" && egRows[0].type === "circumstance" && statRowValue(egRows[0], {}) === 2 && cond(eg).value === 2 && cond(eg).type === "circumstance" && matchesCheck(cond(eg), { checkType: "save", subject: "reflex" }) && !matchesCheck(cond(eg), { checkType: "save", subject: "will" }) && /\+2-circumstance bonus to DB and Reflex saves/.test(acts["En Garde"].text.join(" ")));
  ok("5.4b En Garde: a creature that moves adjacent is offered as an attack of opportunity, by the core's own declaration", eg.flags[SYS].opportunityOnApproach === true && d.core.opportunityRules.declaresApproachOpportunity([eg]) === "En Garde" && d.core.opportunityRules.declaresApproachOpportunity([{ ...eg, disabled: true }]) === "" && d.core.opportunityRules.approachProvokes([10, 5]) && /approachReactors\(moverToken, movement,/.test(d.core.src.opportunity) && /moves into a square adjacent to you during this time, you may make an attack of opportunity/.test(acts["En Garde"].text.join(" ")));
  const dd = A.daringDashEffect(); const ddRows = declaredStatRows([{ flags: dd.flags }]);
  ok("5.5 Daring Dash: +1 circumstance to DB", ddRows.length === 1 && ddRows[0].target === "defence" && ddRows[0].type === "circumstance" && statRowValue(ddRows[0], {}) === 1 && !dd.flags[SYS].conditionals && /\+1-circumstance bonus to DB/.test(acts["Daring Dash"].text.join(" ")));
  const rp = A.riposteEffect(Y);
  ok("5.6 Riposte Flourish: 1d6 precision against the one who missed", same(rp.flags[SYS].strikeDamageRider, { dice: "1d6", label: "Riposte Flourish", damageType: "precision", targetUuids: ["Actor.y"] }) && /strikeDamageRider/.test(d.core.src.attack) && /\+1d6 precision damage/.test(acts["Riposte Flourish"].text.join(" ")));
  const bs = A.bravuraEffect(X, 3);
  ok("5.7 Bravura Surge: a luck bonus on every check", cond(bs).value === 3 && cond(bs).type === "luck" && ["attack", "save", "skill"].every((t) => matchesCheck(cond(bs), { checkType: t })) && bs.flags[SYS].conditionals[0].auto === true);
  const rc = A.rallyingCryEffect(X, 2);
  ok("5.8 Rallying Cry: a status bonus on one attack roll or saving throw", cond(rc).value === 2 && cond(rc).type === "status" && rc.flags[SYS].conditionals[0].oneShot === true && matchesCheck(cond(rc), { checkType: "attack" }) && matchesCheck(cond(rc), { checkType: "save", subject: "will" }) && !matchesCheck(cond(rc), { checkType: "skill" }) && /status bonus to their next attack roll or saving throw/.test(d.fresh.Warlord.abilities["Commanding Presence"].text.join(" ")));
  const timed = A.enGardeEffect({ untilTurnStartOf: { uuid: "Actor.x", combatId: "c", round: 3 } }, {});
  const clocked = A.distractedEffect({}, { spellEffect: true, spellEffectEnd: 112 });
  ok("5.9 an expiry rides on the effect: a turn's in the module's flags, a clock's in the system's", same(timed.flags[MOD].untilTurnStartOf, { uuid: "Actor.x", combatId: "c", round: 3 }) && clocked.flags[SYS].spellEffectEnd === 112 && clocked.flags[SYS].spellEffect === true && clocked.flags[SYS].conditionals.length === 1 && /spellEffectEnd/.test(d.core.src.apiFlow + d.core.src.attack + d.core.src.action));

  /* 6. the wiring */
  const w = d.wiring; const src = w.source;
  ok("6.1 the two classes are registered with the book's wealth", B4.every((n) => Boolean(d.registrations[n])) && /for \(const \[name, spec\] of Object\.entries\(CLASS_REGISTRATIONS\)\) api\.registerClass\(/.test(w.registration));
  ok("6.2 the four actions and the sixteen Use buttons are registered", /api\.registerSkillActions\(BLOCK4_ACTIONS\.map\(/.test(w.registration) && /for \(const \[name, entry\] of Object\.entries\(BLOCK4_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(w.registration) && same(Object.keys(A.BLOCK4_AUTOMATIONS).sort(), [...d.fresh.acts.order.map((n) => n.toLowerCase()), "signature act", "battle performer", "warlord's resolve", "commanding presence", "strategic mind"].sort()) && Object.values(A.BLOCK4_AUTOMATIONS).every((e) => typeof e.use === "function" && e.hint));
  ok("6.3 every act asks the one use, and its AP, before anything happens", /if \(!actGate\(actor, name\)\) return false;\n    if \(useAct\[name\]\) return useAct\[name\]\(actor\);/.test(src) && /if \(usesLeft\(sig\) <= 0\) return warn\(`\$\{name\}: your Signature Act is spent\./.test(src) && /spec\.ap > 0 && Number\(actor\.system\.resources\?\.ap\?\.value \?\? 0\) < spec\.ap\) return warn/.test(src));
  ok("6.4b a check cancelled before its roll leaves nothing pending", /\} finally \{\n    \/\/ Cancelled or refused before the roll: the next check of that action is not this act's\.\n    if \(PENDING\.get\(actor\.uuid\)\?\.act === name\) PENDING\.delete\(actor\.uuid\);/.test(src));
  ok("6.4 the three rolled actions cannot be rolled by themselves", /if \(PENDING\.get\(ctx\.actor\?\.uuid\)\?\.key === key\) return true;\n  return warn\(/.test(src) && /Hooks\.on\("trgPrimeActionAttempt", \(ctx\) => onActionAttemptB4\(ctx\)\);/.test(w.script));
  ok("6.5 a rolled act spends the use when its check resolves, and Battle Performer spends none", /if \(pending\.act === "Battle Performer"\) \{[\s\S]{0,900}return;\n    \}\n    await spendSignature\(actor\);/.test(src) && /Hooks\.on\("trgPrimeActionResolved", \(ctx\) => \{ onActionResolvedB4\(ctx\)/.test(w.script));
  ok("6.6 Battle Performer applies the core's own Refocus outcome to the Signature Act, and respects its bars", /const done = await applyRefocusOutcome\(sig, row, \{ inCombat: Boolean\(combatFor\(actor\)\) \}\);/.test(src) && /const verdict = refocusBarred\(refocusStateOf\(sig\), \{ worldTime: worldTime\(\) \}\);\n      if \(verdict\.barred\) return warn/.test(src) && /export async function applyRefocusOutcome\(item, degree, \{ inCombat = false/.test(d.core.src.refocusFlow) && typeof d.core.refocusRules.refocusBarred === "function" && d.core.refocusRules.refocusBarred({ dailyPrep: true }).barred === true && /if \(usesLeft\(sig\) > 0\) return warn\("Battle Performer: your Signature Act is not spent\."\);/.test(src));
  ok("6.7 the 0 AP methods are offered to the Bravo's player only when the act is spent, and may be declined", /if \(sig && forMe\(attacker\)\) \{/.test(src) && /const actSpent = usesLeft\(sig\) <= 0 && !sig\.getFlag\(SYSTEM_ID, "refocus"\)\?\.dailyPrep;\n    if \(actSpent \|\| B4_EXT\.wantsConviction\?\.\(attacker\)\) \{/.test(src) && /if \(verdict\?\.method\) \{[\s\S]{0,500}else if \(choice === "refocus" \|\| \(choice === undefined && actSpent && await confirm\(/.test(src) && /targetEL: effectiveLevelOf\(target\.system\), level: levelOf\(attacker\)/.test(src));
  ok("6.8 Bravado is the GM's to confirm", /globalThis\.game\.socket\.emit\(SOCKET, \{ type: BRAVADO, payload: \{ actorUuid: actor\.uuid, want: want \?\? "refocus" \} \}\);/.test(src) && /else if \(message\?\.type === BRAVADO && isActingGM\(\)\)/.test(src) && /if \(isActingGM\(\)\) return gmConfirmedBravado\(actor, want \?\? "refocus"\);/.test(src) && /if \(want === undefined\) \{\n        if \(usesLeft\(sig\) > 0\) return warn\("Signature Act: it is not spent\."\);/.test(src));
  ok("6.9 a resolved Strike is told to every client, and acted on once", /globalThis\.game\?\.socket\?\.emit\(SOCKET, \{ type: STRIKE, payload: message \}\);\n  await strikeSeen\(message\);/.test(src) && /if \(message\?\.type === STRIKE\) strikeSeen\(p\)\.catch\(fail\);/.test(src) && /if \(!mine \|\| !m\.melee \|\| !forMe\(target\) \|\| usesLeft\(mine\) <= 0\) return;/.test(src) && /Hooks\.on\("trgPrimeStrikeResolved", \(ctx\) => \{ onStrikeResolvedB4\(ctx\)/.test(w.script) && /Hooks\.callAll\("trgPrimeStrikeResolved"/.test(d.core.src.attack) && w.manifest.socket === true);
  ok("6.9b no reaction to an attack never resolved, or one the core says cannot be reacted to", /if \(!m\.resolved \|\| m\.noReactions\) return;/.test(src) && /resolved: Boolean\(resolved\), noReactions: Boolean\(noReactions\),/.test(src) && /noReactions/.test(d.core.src.attack));
  ok("6.10 a reaction act takes the reaction first, and only then the use", /const offer = async \(name, text\) => ability\(target, name\) && readyMeleeWeapons\(target\.items\)\.length > 0 && await confirm\([^\n]*&& await takeReaction\(target, name\);/.test(src) && /if \(!\(await takeReaction\(actor, "Blade Diversion"\)\)\) return \{ taken: false \};\n    await spendSignature\(actor\);/.test(src) && /if \(!\(await takeReaction\(actor, "Perfect Parry"\)\)\) return \{ taken: false \};\n    await spendSignature\(actor\);/.test(src) && /if \(!\(await takeReaction\(actor, "Dramatic Flare"\)\)\) return null;\n      await spendSignature\(actor\);/.test(src) && /spendReaction:/.test(d.core.src.apiFlow));
  ok("6.11 Riposte Flourish and Deadly Reversal are the core's own Strike, made with the reaction", /if \(\(await reactionStrike\(target, attacker, "Riposte Flourish"\)\) === false\) await removeOwn\(target, "riposteFlourish"\);/.test(src) && /i\.system\?\.equipped && lower\(i\.system\?\.attackMode\) === "melee"\);/.test(src) && /await removeOwn\(attacker, "riposteFlourish"\);/.test(src) && /try \{ await actor\.deleteEmbeddedDocuments\("ActiveEffect", ids\); \} catch/.test(src) && /await reactionStrike\(target, attacker, "Deadly Reversal", \{ criticalRaise: DEADLY_REVERSAL_RAISE \}\);/.test(src) && /return h\.rollWeaponAttack\(actor, weapon, \{ isReaction: true, skipTargetPrompt: true, \.\.\.options \}\);/.test(src) && /\n  criticalRaise = null,/.test(d.core.src.attack) && /rollWeaponAttack:/.test(d.core.src.apiFlow));
  ok("6.12 nothing of Perfect Parry is left after the damage: it is a check reaction now", !/damageTaken\)/.test(src.slice(src.indexOf("async function strikeSeen"), src.indexOf("export const PARRY_FLAG"))) && !/hp\.value/.test(src.slice(src.indexOf("async function strikeSeen"), src.indexOf("export const PARRY_FLAG"))));

  /* 6b. Strategic Mind's Aid (Graham, 4 December 2026) */
  const sa = action("strategicAid");
  ok("6b.1 Strategic Mind's Aid: Diplomacy, Encourage's traits, no DC of its own (the GM sets the one the ally faces), read on the Bonus Check Table", same(sa?.skills, ["diplomacy"]) && sa.traits === d.core.encourage.traits && sa.against === "none" && sa.bonusCheck === true && sa.apCost === "1" && /use an Encourage \(Diplomacy\) check in place of the usual skill required by the Aid check/.test(d.fresh.Warlord.abilities["Strategic Mind"].text.join(" ")) && /\n  none: \{ label:/.test(d.core.src.againsts));
  ok("6b.2 the Bonus Check Table is the core's, both signs", same(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map(A.aidBonus), ["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map((k) => d.core.bonusCheckTable[k])) && A.aidBonus("") === 0 && A.aidBonus("blunder") < 0 && /\+4 circumstance bonus/.test(sa.outcomes.heroic) && /-1 circumstance penalty/.test(sa.outcomes.fumble) && /no difference/.test(sa.outcomes.failure));
  ok("6b.3 only an ally on the Study Target list", A.hasStudied([{ name: "B", type: "creature", id: "abc" }], "abc") && !A.hasStudied([{ name: "B", type: "named" }], "abc") && !A.hasStudied([{ name: "B", type: "creature", id: "xyz" }], "abc") && !A.hasStudied([], "abc") && !A.hasStudied([{ type: "creature", id: "" }], "") && /await addStudiedTarget\(actor, \{ name, \.\.\.ref, flawed: result === "flawed" \}\);/.test(d.core.src.study) && /const ref = targetActor \? \{ type: "creature", id: targetActor\.id \} : \{ type: "named" \};/.test(d.core.src.study));
  const sae = A.strategicAidEffect(X, -2);
  ok("6b.4 the aid lands on the ally's next check, of either sign, once", entry(sae.flags[SYS].conditionals[0]).value === -2 && sae.flags[SYS].conditionals[0].type === "circumstance" && sae.flags[SYS].conditionals[0].oneShot === true && sae.flags[SYS].conditionals[0].always === true && entry(A.strategicAidEffect(X, 3).flags[SYS].conditionals[0]).value === 3);
  ok("6b.5 the Use button refuses an unstudied ally, and nothing happens with no DC set", /if \(!hasStudied\(getStudiedTargets\(actor\), ally\.id\)\) return warn\(/.test(src) && /return rollFrom\(actor, "Strategic Mind", STRATEGIC_AID_ACTION, "diplomacy"\);/.test(src) && /if \(!row\) return h\.postCard\(actor, "Strategic Mind", \[h\.line\("No DC yet: the GM sets it on the card/.test(src) && /const bonus = aidBonus\(row\);\n  if \(!ally \|\| !bonus\) return/.test(src) && /\[SHOWSTOPPER_ACTION\.key, BRAVURA_ACTION\.key, BATTLE_PERFORMER_ACTION\.key, STRATEGIC_AID_ACTION\.key\]\.includes\(key\)/.test(src));
  ok("6b.6 the copy of the core's Encourage and Bonus Check Table is the core's", same(d.encourageCopy, { traits: d.core.encourage.traits, bonusCheck: d.core.bonusCheckTable }));
  // 0.6.2, found live on 4 December 2026: a player's Aid waits for the GM's DC on the card, and the core resumes the
  // outcome on the GM's client, where no roll is pending. The aid follows the action's key, not the pending roll.
  ok("6b.7 the aid is given whenever its degree arrives, on whichever client (a DC the GM sets on the card later)", /if \(action\.key === STRATEGIC_AID_ACTION\.key\) \{\n    if \(pending\?\.key === action\.key\) PENDING\.delete\(actor\.uuid\);\n    return strategicAidResolved\(actor, targetActor, row\);\n  \}\n  if \(pending && pending\.key === action\.key\) \{/.test(src) && !/pending\.act === "Strategic Mind"/.test(src) && /const \{ resumeActionOutcome \} = await import\("\.\.\/combat\/action-workflow\.mjs"\);/.test(d.core.src.cardInteractions) && /Hooks\.callAll\("trgPrimeActionResolved", \{ actor, action, degree: rawDegree \?\? degree, resolvedDegree: degree, targetActor,/.test(d.core.src.action) && /await applyActionOutcome\(\{\n    actor, action, rawDegree, checkMargin: margin, lines: \[\], ctx\n  \}\);/.test(d.core.src.action));
  // 0.6.2, found live: with no melee weapon in hand, accepting spent the reaction and the use for nothing.
  const heldWpn = (equipped, attackMode, type = "weapon") => ({ type, system: { equipped, attackMode } });
  ok("6.13 Riposte Flourish and Deadly Reversal are offered only with a melee weapon in hand", A.readyMeleeWeapons([heldWpn(true, "melee"), heldWpn(false, "melee"), heldWpn(true, "ranged"), heldWpn(true, "melee", "armour")]).length === 1 && A.readyMeleeWeapons([heldWpn(false, "melee")]).length === 0 && A.readyMeleeWeapons([heldWpn(true, "Melee")]).length === 1 && A.readyMeleeWeapons(undefined).length === 0 && /  const ready = readyMeleeWeapons\(actor\.items\);\n  if \(!ready\.length\) return warn\(`\$\{label\}: you have no melee weapon ready/.test(src));

  /* 7. reactions to a roll, through the core's check reactions (0.6.0) */
  const FO = A.flareOffered; const PO = A.parryOffered; const BO = A.bladeOffered;
  ok("7.1 Dramatic Flare: the Bravo's own Climb, Escape, Tumble or Swim, with the use to spend", ["climb", "escape", "tumble", "swim"].every((k) => FO({ type: "skill", actionKey: k, hasAbility: true, uses: 1 })) && !FO({ type: "skill", actionKey: "feint", hasAbility: true, uses: 1 }) && !FO({ type: "save", actionKey: "climb", hasAbility: true, uses: 1 }) && !FO({ type: "skill", actionKey: "climb", hasAbility: false, uses: 1 }) && !FO({ type: "skill", actionKey: "climb", hasAbility: true, uses: 0 }) && !FO({ type: "skill", actionKey: "", hasAbility: true, uses: 1 }) && !FO());
  const Pp = (o) => PO({ type: "attack", succeeded: true, attackMode: "melee", hasAbility: true, uses: 1, lastUsed: null, now: 500, ...o });
  ok("7.2 Perfect Parry: a melee attack that hit, once a minute, with the use to spend", Pp({}) && !Pp({ succeeded: false }) && !Pp({ attackMode: "ranged" }) && !Pp({ type: "skill" }) && !Pp({ hasAbility: false }) && !Pp({ uses: 0 }) && !Pp({ lastUsed: 470 }) && Pp({ lastUsed: 440 }) && !PO() && /Trigger A melee attack hits you/.test(acts["Perfect Parry"].meta));
  const Bd = (o) => BO({ type: "attack", attackMode: "melee", hasAbility: true, uses: 1, ...o });
  ok("7.3 Blade Diversion: a melee or missile attack, before its roll", Bd({}) && Bd({ attackMode: "ranged" }) && !Bd({ attackMode: "" }) && !Bd({ type: "save" }) && !Bd({ hasAbility: false }) && !Bd({ uses: 0 }) && !BO() && /targeted by a melee or missile attack/.test(acts["Blade Diversion"].meta));
  ok("7.4 equal or better deflects; −5 against a missile", A.bladeDeflects(22, 22) && A.bladeDeflects(23, 22) && !A.bladeDeflects(21, 22) && !A.bladeDeflects(undefined, 22) && !A.bladeDeflects(22, undefined) && A.bladeModifier("ranged") === -5 && A.bladeModifier("melee") === 0 && /equals or exceeds the attacker's/.test(acts["Blade Diversion"].meta + acts["Blade Diversion"].text.join(" ")) && /Very Hard DC \+5 against missile/.test(acts["Blade Diversion"].meta + acts["Blade Diversion"].text.join(" ")));
  ok("7.5 the three are check reactions the core's register takes, Blade Diversion's verdict before Perfect Parry's offer", same(Object.keys(A.B4_CHECK_REACTIONS).sort(), ["eos-blade-diversion", "eos-dramatic-flare", "eos-perfect-parry"]) && typeof A.B4_CHECK_REACTIONS["eos-dramatic-flare"].after === "function" && typeof A.B4_CHECK_REACTIONS["eos-perfect-parry"].after === "function" && typeof A.B4_CHECK_REACTIONS["eos-blade-diversion"].before === "function" && typeof A.B4_CHECK_REACTIONS["eos-blade-diversion"].after === "function" && Object.entries(A.B4_CHECK_REACTIONS).every(([k, v]) => d.core.api.registerCheckReaction(k, v, "verify-b4") === true) && /for \(const key of \["eos-dramatic-flare", "eos-blade-diversion", "eos-perfect-parry"\]\) api\.registerCheckReaction\(key, B4_CHECK_REACTIONS\[key\], moduleId\);/.test(d.wiring.registration));
  ok("7.6 the reactor's side runs on the reactor's client, as the core's reaction steps", same(Object.keys(A.B4_REACTION_STEPS).sort(), ["eos-blade-diversion", "eos-perfect-parry"]) && Object.entries(A.B4_REACTION_STEPS).every(([k, v]) => d.core.api.registerReactionStep(k, v, "verify-b4") === true) && /for \(const \[name, run\] of Object\.entries\(B4_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);/.test(d.wiring.registration) && (src.match(/await helpers\(\)\.askReactor\(target, \{/g) ?? []).length === 2 && /step: "eos-perfect-parry"/.test(src) && /step: "eos-blade-diversion", data: \{ attackMode: mode \}/.test(src) && /askReactor:/.test(d.core.src.apiFlow));
  ok("7.7 Perfect Parry answers with the core's miss: no damage, no critical", /if \(!asked\?\.result\?\.taken\) return null;\n      return \{ miss: true, label: "Perfect Parry",/.test(src) && /if \(out\?\.miss === true && type === "attack" && succeeded\) \{/.test(d.core.src.reactions) && /await actor\.setFlag\(MODULE_ID, PARRY_FLAG, worldTime\(\)\);\n    return \{ taken: true \};/.test(src));
  ok("7.8 Blade Diversion's roll waits for the attack it answers, and is read once", /DIVERSIONS\.set\(ctx\.check, \{ total: Number\(asked\.result\.total\), name: target\.name \}\);/.test(src) && /const held = ctx\.check \? DIVERSIONS\.get\(ctx\.check\) : null;\n      if \(!held\) return null;\n      DIVERSIONS\.delete\(ctx\.check\);\n      if \(ctx\.type !== "attack" \|\| !ctx\.succeeded\) return null;\n      return bladeDeflects\(held\.total, ctx\.total\)\n        \? \{ miss: true, label: "Blade Diversion",/.test(src) && /this\.targetUuid = config\.targetUuid \?\? "";/.test(d.core.src.check));
  // 0.6.2, found live: "You spin your weapon … make an opposed weapon attack roll". The roll was the character's bare attack.
  const bdRows = A.bladeDiversionRows([{ label: "BAB and ability", value: 17, type: "untyped" }], [{ label: "Bravo Weapon Training", value: 4, type: "class" }], "ranged");
  ok("7.10 Blade Diversion is rolled with the weapon in hand: the core's rows for that weapon, −5 against a missile, stacked by the core", bdRows.length === 3 && bdRows[1].value === 4 && bdRows[2].value === -5 && A.bladeDiversionRows([{ value: 17 }], [], "melee").length === 1 && A.bladeDiversionRows().length === 0 && /const \{ weaponManeuverModifiers \} = await core\("combat\/attack-workflow\.mjs"\);/.test(src) && /const stacked = applyStacking\(bladeDiversionRows\(base, weaponManeuverModifiers\(actor, weapon\), data\.attackMode\)\);/.test(src) && /const base = Array\.from\(actor\.system\?\.combat\?\.attack\?\.checkModifiers \?\? \[\]\);/.test(src) && /\}\)\.sort\(\(x, y\) => y\.total - x\.total\);/.test(src) && /const roll = await new Roll\(`1d20 \+ \$\{best\.total\}`\)\.evaluate\(\);/.test(src) && /export function weaponManeuverModifiers\(actor, weapon\)/.test(d.core.src.attack) && /for \(const row of weaponEnhancementsFor\(weapon, actor\)\.attackRows\) rows\.push\(row\);/.test(d.core.src.attack));
  ok("7.11 Blade Diversion is offered only with a melee weapon in hand, and spends nothing without one", /\/\/ 0\.6\.2: "you spin your weapon": not offered with no melee weapon in hand\.\n      if \(!readyMeleeWeapons\(target\.items\)\.length\) return null;/.test(src) && /const ready = readyMeleeWeapons\(actor\.items\);\n    if \(!ready\.length\) \{ warn\([^\n]*\); return \{ taken: false \}; \}/.test(src) && src.indexOf("const best = options[0];") < src.indexOf("if (!(await takeReaction(actor, \"Blade Diversion\"))) return { taken: false };"));
  ok("7.9 Dramatic Flare's die is added by the core after the roll, and the result read again", /return \{ label: "Dramatic Flare", modifiers: \[\{ label: "Dramatic Flare", value: add, type: "untyped" \}\],/.test(src) && same(d.core.reactionsFlow.reactionModifiersOf({ modifiers: [{ label: "Dramatic Flare", value: 9, type: "untyped" }] }, "k"), [{ label: "Dramatic Flare", value: 9, type: "untyped" }]) && /const added = out\?\.reroll \? \[\] : reactionModifiersOf\(out, spec\.key\);/.test(d.core.src.reactions) && /this\.actionKey = config\.actionKey \?\? "";/.test(d.core.src.check) && !/DRAMATIC_FLARE_ACTIONS\.includes\(action\.key\)/.test(src));
  ok("6.13 Daring Dash and Acrobatic Blitz move by the core's own armed move, without provoking (ruled)", (src.match(/await h\.armMove\(actor, \{ maxFeet: speed, speedKey: "", provokes: false,/g) ?? []).length === 2 && /armMove:/.test(d.core.src.apiFlow));
  ok("6.14 Acrobatic Blitz charges 1 AP beside the Strike's own, 2 in all", /"Acrobatic Blitz"\(actor\) \{[\s\S]{0,300}await spendAP\(actor, 1\);/.test(src) && d.acts["Acrobatic Blitz"].ap === 2);
  ok("6.15 turn-bounded effects: until your next turn begins, or ends, and Distracted to the end of the target's next turn (ruled)", /until\(UNTIL_TURN_END_OF_FLAG, target\.uuid, tc\.id, nextTurnRound\(tc, target\)\)/.test(src) && /const flag = plan\.flatFooted === "endOfNextTurn" \? UNTIL_TURN_END_OF_FLAG : UNTIL_TURN_OF_FLAG;/.test(src) && /export const UNTIL_TURN_OF_FLAG = "untilTurnStartOf";/.test(w.b2) && /export const UNTIL_TURN_END_OF_FLAG = "untilTurnEndOf";/.test(w.b2));
  ok("6.16 what an ally carries to the end of the Bravo's turn is ended there, by the acting GM, where the core fires the hook", /if \(!actor \|\| !combat \|\| !isActingGM\(\)\) return;\n  for \(const c of combat\.combatants \?\? \[\]\) \{\n    const bearer = c\.actor;\n    if \(!bearer \|\| bearer === actor\) continue;\n    const ids = Array\.from\(bearer\.effects \?\? \[\]\)\.filter\(\(e\) => endsAtTurnOf\(e\.getFlag\?\.\(MODULE_ID, UNTIL_TURN_END_OF_FLAG\), actor\.uuid, combat\)\)/.test(src) && /Hooks\.on\("trgPrimeTurnEnded", \(ctx\) => \{ onTurnEndedB4\(ctx\)/.test(w.script) && /Fired on\s+\/\/ the acting GM's client only/.test(d.core.src.combat) && /export function endsAtTurnOf/.test(w.b2) && /for \(const ally of allies\) await h\.createEffectsOn\(ally, \[bravuraEffect\(actor, bonus, e\.module, e\.system\)\]\);/.test(src));
  ok("6.17 what lasts to the combat's end goes with the combat", (src.match(/combat\.id, 99999\)/g) ?? []).length === 3 && /String\(e\.getFlag\?\.\(MODULE_ID, f\)\?\.combatId \?\? ""\) === String\(combat\.id\)/.test(w.b2));
  ok("6.18 a Warlord regains 1 conviction as an encounter begins, once (ruled), and the GM may grant one", /if \(!isActingGM\(\) \|\| changes\?\.round !== 1 \|\| !combat\?\.started\) return;\n  if \(combat\.getFlag\(MODULE_ID, "resolveGranted"\)\) return;/.test(src) && /Hooks\.on\("updateCombat", \(combat, changes\) => \{ onCombatUpdatedB4\(combat, changes\)/.test(w.script) && /if \(!globalThis\.game\.user\.isGM\) return warn\("Warlord's Resolve:/.test(src));
  ok("6.19 Commanding Presence costs 1 conviction, spent through the core's round rule (0.9.1), and asks its allies first", /if \(have <= 0\) return warn\("Commanding Presence: you have no conviction to spend\."\);/.test(src) && /if \(!allies\.length\) return warn\([^\n]*\n  if \(picked === "tacticalManoeuvre" && allies\.length !== 1\) return warn\([^\n]*\n  if \(picked === "strategicCommand" && allies\.length !== 1\) return warn\([^\n]*\n(?:  \/\/[^\n]*\n)*  if \(!\(await B4_EXT\.spendCommandBonus\?\.\(actor\)\) && !\(await h\.spendConviction\(actor\)\)\) return warn\(/.test(src) && !/"system\.resources\.conviction\.value": have - 1/.test(src));
  ok("6.20 the passives are kept in step", ["createItem", "updateItem", "deleteItem", "updateActor"].every((h) => new RegExp(`Hooks\\.on\\("${h}", [^\\n]*B4\\(`).test(w.script)) && /reconcileAllB4\(\);/.test(w.script) && /const offNow = !nimbleApplies\(/.test(src) && /const want = warlordPool\(actor\.system\?\.attributes\?\.charisma\?\.total\);/.test(src));
  ok("6.21 Strategic Mind adds Warfare Lore as the core's own specialist skill", A.WARFARE_LORE === "Warfare Lore" && /\{ \.\.\.blankSpecialistSkill\(\), label: WARFARE_LORE \}/.test(src) && /export function blankSpecialistSkill/.test(d.core.src.config) && /export function slugifyKey/.test(d.core.src.config) && /Warfare Lore/.test(d.fresh.Warlord.abilities["Strategic Mind"].text.join(" ")));
  ok("6.22 the socket is listened to, and the manifest is this release's", /\n  registerBlock4Socket\(\);\n/.test(w.script) && Number(w.manifest.version.split(".")[1]) >= 6 && ["3.721.9", "3.721.10", "3.721.11", "3.721.12", "3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(w.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`const REQUIRED_SYSTEM = "${w.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}";`).test(w.script));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block4: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block4: OK — ${checks} checks.`);
}
