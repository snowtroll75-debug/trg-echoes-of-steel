#!/usr/bin/env node
/**
 * verify-block3 — Echoes of Steel, Block 3: the Beastwalker, the Berserker,
 * their class abilities and Shifting.
 *
 *   node tools/verify-block3.mjs     (core at $TRG_PRIME_ROOT, book at $EOS_BOOK, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the book, every declaration against
 * the core's own readers (proficiency, conditionals, stat rows, the skill-action
 * register, the real Shape Of The Animal), the module's decisions by running
 * them, and the wiring. `runChecks(data)` is exported for mutate-block3.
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
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b3-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b3x-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block3.py"), BOOK, path.join(tmp, "fresh.json"), path.join(tmp, "fresh.mjs")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block3-automations.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const coreDocs = (name) => readJson(path.join(DUMP, `${name}.json`));
  return {
    fresh: readJson(path.join(tmp, "fresh.json")),
    freshMjs: fs.readFileSync(path.join(tmp, "fresh.mjs"), "utf8"),
    storedMjs: read("module", "block3-text.mjs"),
    stored: readJson(path.join(ROOT, "tools", "content", "book-text-block3.json")),
    // Block 3's two; the classes of later blocks have their own harness.
    classes: readDir(path.join(ROOT, "packs-source", "eos-classes")).filter((c) => ["Beastwalker", "Berserker"].includes(c.name)),
    abilities: readDir(path.join(ROOT, "packs-source", "eos-abilities")),
    compiled: { classes: await readPack(path.join(ROOT, "packs", "eos-classes")), abilities: await readPack(path.join(ROOT, "packs", "eos-abilities")) },
    auto: { ...auto },
    shifting: clone(auto.SHIFTING_ACTION),
    aspects: clone(auto.ASPECTS),
    registrations: clone(reg.CLASS_REGISTRATIONS),
    core: {
      feats: coreDocs("feats").map((f) => f.name), spell: coreDocs("spells").find((s) => s.name === "Shape Of The Animal"),
      weapons: coreDocs("weapons"), armour: coreDocs("armour"), shields: coreDocs("shields"),
      companions: coreDocs("companions").map((c) => c.name), abilityNames: coreDocs("abilities").map((a) => a.name),
      skills: Object.keys((await load(CORE, "module", "config.mjs")).SKILLS),
      conditionals: await load(CORE, "module", "conditionals.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      proficiency: await load(CORE, "module", "proficiency-rules.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      coreActions: (await load(CORE, "module", "data", "skill-actions.mjs")).SKILL_ACTIONS.map((a) => a.key)
    },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")), source: read("module", "block3-automations.mjs") }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

export function runChecks(d) {
  let checks = 0;
  const failures = [];
  const ok = (label, condition, detail = "") => { checks += 1; if (!condition) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto;
  const flags = (doc) => doc?.flags?.[SYS] ?? {};

  /* 1. the book, and the packs */
  ok("1.1 the stored cut is a fresh cut of the book", same(d.stored, d.fresh));
  ok("1.2 the generated Shifting text is a fresh cut", d.storedMjs === d.freshMjs);
  ok("1.3 two classes", same(d.classes.map((c) => c.name).sort(), ["Beastwalker", "Berserker"]));
  const sameDoc = (back, doc) => Boolean(back) && back.name === doc.name && same(back.system, doc.system) && same(back.flags, doc.flags) && (back.effects ?? []).length === (doc.effects ?? []).length;
  ok("1.4 the compiled packs hold what the sources hold", d.abilities.every((a) => sameDoc(d.compiled.abilities.find((c) => c._id === a._id), a)) && d.classes.every((a) => sameDoc(d.compiled.classes.find((c) => c._id === a._id), a)));
  const EXPECT = {
    Beastwalker: { type: "Expert/Martial", hp: 12, sp: 6, feats: ["Wild Stride"], abilities: ["Animal Shift", "Natural Aspect", "Natural Fighter", "Natural Resolve"], min: { wisdom: 2 }, wealth: "-1", skills: 10 },
    Berserker: { type: "Martial", hp: 14, sp: 6, feats: ["Combat Awareness", "Frenzy"], abilities: ["Pain Resistance", "Careless Strike", "Furious Resolve", "Focused Anger", "Unhindered Motion"], min: { constitution: 2 }, wealth: "0", skills: 12 }
  };
  for (const c of d.classes) {
    const e = EXPECT[c.name]; const b = d.fresh[c.name]; const s = c.system;
    if (!e || !b) { ok(`1 ${c.name} is known`, false); continue; }
    const sec = (l) => b.sections[l].join("\n\n");
    ok(`1 ${c.name}: class type is the book's`, s.classType === e.type && sec("CLASS TYPE") === e.type);
    ok(`1 ${c.name}: Hit Points and skill points are the book's`, s.hitPoints === e.hp && s.skillPoints === e.sp && sec("HIT POINTS") === `${e.hp} + Con per level` && sec("SKILL POINTS") === `${e.sp} + Int per level`);
    ok(`1 ${c.name}: class skills are the book's, all core skills`, s.classSkills === sec("CLASS SKILLS") && s.classSkills.split(",").length === e.skills);
    ok(`1 ${c.name}: proficiencies are the book's words`, s.proficiencies === sec("PROFICIENCIES"));
    ok(`1 ${c.name}: key ability scores`, s.keyAbilityScores === sec("KEY ABILITY SCORES").replace(/,\s*$/, "") && same(flags(c).minimumAbilities, e.min) && new RegExp(`${Object.keys(e.min)[0]} \\(min \\+2\\)`, "i").test(s.keyAbilityScores));
    ok(`1 ${c.name}: the table is the book's twenty rows`, s.progression.length === 20 && s.progression.every((r, i) => same([r.bab, r.bdb, r.fortitude, r.reflex, r.will, r.bonusFeats], b.table[i]) && r.level === i + 1 && r.pp === 0 && r.casterLevel === 0 && r.bsb === 0) && b.table.length === 20);
    ok(`1 ${c.name}: class feats at 1st, 3rd and every 3 levels after`, same(s.progression.map((r) => r.bonusFeats), Array.from({ length: 20 }, (_, i) => 1 + Math.floor((i + 1) / 3))));
    const granted = s.grantedFeats.split(",").map((x) => x.trim()).filter(Boolean);
    ok(`1 ${c.name}: granted feats, at 1st level, all in the core`, same(granted, e.feats.map((f) => `1: ${f}`)) && e.feats.every((f) => d.core.feats.includes(f) && sec("BONUS FEATS").includes(f)));
    ok(`1 ${c.name}: class abilities, each an item of this class`, s.classAbilities === e.abilities.map((a) => `1: ${a}`).join(", ") && same(b.abilityOrder, e.abilities) && e.abilities.every((a) => d.abilities.filter((x) => x.name === a && flags(x).classAbility?.class === c.name && flags(x).classAbility?.level === 1 && x.system.sourceClass === c.name).length === 1));
    ok(`1 ${c.name}: wealth is Chapter 6's`, String(s.wealth) === e.wealth && String(d.fresh.wealth[c.name]) === e.wealth && d.registrations[c.name].wealth === Number(e.wealth));
    const desc = strip(s.description);
    ok(`1 ${c.name}: the description carries the book's, whole`, b.sections.DESCRIPTION.every((p) => desc.includes(strip(p))) && desc.includes(strip(sec("BONUS FEATS"))));
    ok(`1 ${c.name}: the bonus feats and magical tradition notes are the book's`, flags(c).bonusFeatsNote === sec("BONUS FEATS") && flags(c).magicalNote === sec("MAGICAL TRADITION") && !s.magicalTradition);
    for (const a of e.abilities) {
      const doc = d.abilities.find((x) => x.name === a && x.system.sourceClass === c.name);
      const text = strip(doc?.system?.description);
      ok(`1 ${a}: the book's text, whole`, Boolean(doc) && b.abilities[a].text.every((p) => text.includes(strip(p))) && /In Foundry:/.test(text));
      if (b.abilities[a].traitsLine) ok(`1 ${a}: the book's traits`, doc?.system?.traits === b.abilities[a].traitsLine.split(" ").map((w) => w[0] + w.slice(1).toLowerCase()).join(", "), doc?.system?.traits);
    }
  }
  const ab = (name) => d.abilities.find((x) => x.name === name && ["Beastwalker", "Berserker"].includes(x.system.sourceClass));
  const { normaliseConditional, matchesCheck } = d.core.conditionals;
  const { declaredStatRows, statRowValue } = d.core.statRows;

  /* 2. the declarations, through the core's own readers */
  ok("2.1 Natural Resolve and Furious Resolve: +1 conviction", flags(ab("Natural Resolve")).convictionPool === 1 && flags(ab("Furious Resolve")).convictionPool === 1);
  const fa = flags(ab("Focused Anger")).conditionals ?? [];
  const faEntry = fa[0] ? normaliseConditional(fa[0], { name: "Focused Anger", uuid: "x" }, 0, { constitution: 3, classBonus: 2 }) : null;
  ok("2.2 Focused Anger: Constitution on Invoke Rage and Revoke Rage, and nothing else", fa.length === 1 && Boolean(faEntry) && faEntry.value === 3 && fa[0].auto === true && matchesCheck(faEntry, { checkType: "skill", subject: "mentalFocus", actionKey: "invokeRage" }) && matchesCheck(faEntry, { checkType: "skill", subject: "mentalFocus", actionKey: "revokeRage" }) && !matchesCheck(faEntry, { checkType: "skill", subject: "mentalFocus", actionKey: "clarifyingInsight" }) && !matchesCheck(faEntry, { checkType: "attack" }) && ["invokeRage", "revokeRage"].every((k) => d.core.coreActions.includes(k)));
  const um = ab("Unhindered Motion")?.effects?.[0]; const umRows = declaredStatRows([{ flags: um?.flags ?? {} }]);
  const speedAt = (level) => statRowValue(umRows[0], { level });
  ok("2.3 Unhindered Motion: a status bonus to Speed, +5 at 1st, 6th, 12th and 18th", umRows.length === 1 && umRows[0].target === "speed" && umRows[0].type === "status" && same([1, 5, 6, 11, 12, 17, 18, 20].map(speedAt), [5, 5, 10, 10, 15, 15, 20, 20]) && flags(um).eosUnhinderedMotionRow === true && um.disabled !== true);
  const nf = ab("Natural Fighter")?.effects?.[0]; const nfRows = declaredStatRows([{ flags: nf?.flags ?? {} }]);
  const nfEntry = flags(nf).conditionals?.[0] ? normaliseConditional(flags(nf).conditionals[0], { name: "Natural Fighter", uuid: "x" }, 0, { classBonus: 3 }) : null;
  ok("2.4 Natural Fighter: class bonus as a status bonus to attacks and to DB, off until a form is taken", nf?.disabled === true && flags(nf).eosNaturalFighterRow === true && nfRows.length === 1 && nfRows[0].target === "defence" && nfRows[0].type === "status" && statRowValue(nfRows[0], { classBonus: 3 }) === 3 && Boolean(nfEntry) && nfEntry.value === 3 && nfEntry.type === "status" && matchesCheck(nfEntry, { checkType: "attack" }) && !matchesCheck(nfEntry, { checkType: "save" }));
  const pr = ab("Pain Resistance")?.effects?.[0];
  ok("2.5 Pain Resistance: natural DR, kept by the module", flags(pr).eosPainResistanceRow === true && same(pr.changes.map((c) => [c.key, c.mode, c.value]), [["system.combat.naturalArmourBase.natural", 5, "1"]]));
  ok("2.6 Animal Shift and Natural Aspect: Concentrate, Focus, and a Use button", ["Animal Shift", "Natural Aspect"].every((n) => ab(n)?.system.traits === "Concentrate, Focus") && flags(ab("Animal Shift")).eosAutomation === "animalShift" && flags(ab("Natural Aspect")).eosAutomation === "naturalAspect" && flags(ab("Careless Strike")).eosAutomation === "carelessStrike");
  // The core's own route: the class registered through its API, then the profile of an actor carrying the class item.
  const profiles = {};
  for (const [name, spec] of Object.entries(d.registrations)) {
    d.core.api.registerClass(name, clone(spec), "verify-b3");
    profiles[name] = d.core.proficiency.proficiencyProfile({ items: [d.classes.find((c) => c.name === name)].filter(Boolean), effects: [], system: { identity: {} } });
  }
  const prof = (cls, item) => Boolean(profiles[cls]) && d.core.proficiency.isProficientWith(profiles[cls], item);
  const weapon = (pred) => d.core.weapons.find(pred); const cat = (c) => (w) => String(w.system.category).toLowerCase() === c;
  const bow = weapon((w) => String(w.system.group).toLowerCase() === "bow" && String(w.system.category).toLowerCase() !== "simple");
  const martialNotBow = weapon((w) => cat("martial")(w) && String(w.system.group).toLowerCase() !== "bow");
  const armourOf = (c) => d.core.armour.find((a) => a.system.category === c); const shield = (re) => d.core.shields.find((s) => re.test(s.name));
  ok("2.7 the samples exist in the core's packs", Boolean(bow && martialNotBow && weapon(cat("simple")) && weapon(cat("exotic")) && armourOf("Light") && armourOf("Medium") && shield(/Heavy/) && shield(/Tower/)));
  ok("2.8 Beastwalker: simple and bow weapons, light armour, no shields", prof("Beastwalker", weapon(cat("simple"))) && prof("Beastwalker", bow) && !prof("Beastwalker", martialNotBow) && prof("Beastwalker", armourOf("Light")) && !prof("Beastwalker", armourOf("Medium")) && !prof("Beastwalker", shield(/Heavy/)));
  ok("2.9 Berserker: simple and martial weapons, light armour, shields but not the tower", prof("Berserker", weapon(cat("simple"))) && prof("Berserker", martialNotBow) && !prof("Berserker", weapon(cat("exotic"))) && prof("Berserker", armourOf("Light")) && !prof("Berserker", armourOf("Medium")) && prof("Berserker", shield(/Heavy/)) && !prof("Berserker", shield(/Tower/)));

  /* 3. Shifting */
  const sh = d.shifting; const bs = d.fresh.shifting;
  ok("3.1 Shifting: Meditation, the book's traits, against your own Level DC", same(sh.skills, ["meditation"]) && d.core.skills.includes("meditation") && sh.traits === "Concentrate, Flourish, Mental" && bs.head === "SHIFTING CONCENTRATE FLOURISH MENTAL" && sh.against === "selfLevelDC" && sh.apCost === "Varies" && bs.meta[0] === "Action varies" && sh.outcomesApplied === true);
  ok("3.2 Shifting: the book's five rows and its text", ["critical", "success", "partial", "failure", "fumble"].every((k) => sh.outcomes[k] === bs.outcomes[k] && bs.outcomes[k].length > 20) && sh.outcomes.heroic === "" && sh.outcomes.blunder === "" && sh.description === bs.description.join("\n\n"));
  ok("3.3 the core's register takes Shifting, and it is not a core action", d.core.api.queueSkillActions([clone(sh)], "verify-b3") >= 0 && !d.core.coreActions.includes("shifting") && ["key", "name", "skills", "checkType", "against"].every((k) => sh[k] !== undefined));
  const R = (deg) => A.shiftingResult(deg);
  ok("3.4 Critical: 1 AP, again 10 minutes after it ends", same(R("critical"), { row: "critical", ap: 1, transforms: true, wait: 600, prepLock: false, spendsFocus: true }) && /1 AP/.test(bs.outcomes.critical) && /10 minutes/.test(bs.outcomes.critical));
  ok("3.5 Success: 1 AP, again 1 hour after it ends", same(R("success"), { row: "success", ap: 1, transforms: true, wait: 3600, prepLock: false, spendsFocus: true }) && /1 hour/.test(bs.outcomes.success));
  ok("3.6 Partial: as Success at 2 AP", same(R("partial"), { row: "partial", ap: 2, transforms: true, wait: 3600, prepLock: false, spendsFocus: true }) && /2 AP/.test(bs.outcomes.partial));
  ok("3.7 Failure: 2 AP and nothing more (ruled)", same(R("failure"), { row: "failure", ap: 2, transforms: false, wait: 0, prepLock: false, spendsFocus: false }));
  ok("3.8 Fumble: 2 AP, no transformation, locked until daily preparation", same(R("fumble"), { row: "fumble", ap: 2, transforms: false, wait: 0, prepLock: true, spendsFocus: false }) && /daily preparation/.test(bs.outcomes.fumble));
  ok("3.9 Heroic reads as Critical, Blunder as Fumble", same(R("heroic"), R("critical")) && same(R("blunder"), R("fumble")));
  ok("3.10 a lock: by the clock, or until preparation", A.shiftLockRefusal(null, 0) === null && A.shiftLockRefusal({ until: 700 }, 100) === "you may use it again in 10 minutes" && A.shiftLockRefusal({ until: 700 }, 700) === null && /daily preparation/.test(A.shiftLockRefusal({ prep: true }, 0)) && A.shiftLockRefusal({ until: 160 }, 100) === "you may use it again in 1 minute");
  ok("3.11 daily preparation ends the Fumble's lock and no other", same(A.locksAfterPreparation({ animalShift: { prep: true }, naturalAspect: { until: 900 } }), { naturalAspect: { until: 900 } }));

  /* 4. Animal Shift against the core's real spell */
  const list = (v) => (Array.isArray(v) ? v : JSON.parse(v || "[]"));
  const spell = d.core.spell;
  ok("4.1 the core's Shape Of The Animal is PP 4 with Agile and Brawn", Boolean(spell) && spell.system.ppCost === 4 && list(spell.system.apOptions).length === 2);
  for (const shape of ["Agile", "Brawn"]) {
    const made = A.animalShiftSpell(clone(spell), shape, 1);
    const options = made ? list(made.system.apOptions) : [];
    ok(`4.2 ${shape}: the one base form, at the cost the check gave, for 1 hour`, options.length === 1 && options[0].label.startsWith(shape) && options[0].ap === 1 && made.system.castAP === 1 && made.system.duration === "1 hour (D)" && same(options[0].effects, list(spell.system.apOptions).find((o) => o.label.startsWith(shape)).effects));
    ok(`4.3 ${shape}: the warping options stay, bar the longer duration`, list(made.system.warps).length === list(spell.system.warps).length - 1 && !list(made.system.warps).some((w) => w.mods?.durationText) && list(spell.system.warps).some((w) => w.mods?.durationText));
    ok(`4.4 ${shape}: Concentrate added, the spell's own traits kept, and no Focus (the ability holds the Focus use; the core would count the copy's own)`, /Alteration/.test(made.system.traits) && /Polymorph/.test(made.system.traits) && /Concentrate/.test(made.system.traits) && !/Focus/i.test(made.system.traits) && !/Focus/i.test(A.animalShiftSpell({ ...clone(spell), system: { ...clone(spell.system), traits: "Alteration, Focus, Polymorph" } }, shape, 1).system.traits) && made.system.ppCost === 4);
  }
  ok("4.45 the lists keep the shape the core gave them", Array.isArray(A.animalShiftSpell(clone(spell), "Agile", 1).system.apOptions) === Array.isArray(spell.system.apOptions) && typeof A.animalShiftSpell({ system: { apOptions: JSON.stringify(spell.system.apOptions), warps: JSON.stringify(spell.system.warps) } }, "Brawn", 1).system.warps === "string");
  ok("4.5 a 2 AP result costs 2", list(A.animalShiftSpell(clone(spell), "Agile", 2).system.apOptions)[0].ap === 2);
  ok("4.6 the core's spell is not changed, and an unknown shape gives nothing", (() => { const before = JSON.stringify(spell); A.animalShiftSpell(spell, "Agile", 1); return JSON.stringify(spell) === before; })() && A.animalShiftSpell(clone(spell), "Wyrm", 1) === null);
  ok("4.7 the form can be taken from 1st level, and the allowance ends at 4th", same([1, 2, 3, 4, 10].map((l) => A.formAllowance(4, l)), [3, 2, 1, 0, 0]));
  ok("4.8 in an Animal Shift form: both traits (Beast and Polymorph too, Beast Shift, Block 7)", A.inAnimalForm(["animal", "polymorph"]) && A.inAnimalForm(["Polymorph", "Animal", "swift"]) && !A.inAnimalForm(["animal"]) && A.inAnimalForm(["beast", "polymorph"]) && !A.inAnimalForm(["beast"]) && !A.inAnimalForm(["polymorph"]) && !A.inAnimalForm([]) && !A.inAnimalForm(null));

  const fx = (id, castId, traits, disabled = false) => ({ id, disabled, flags: { [SYS]: { castId, ...(traits ? { grantedTraits: traits } : {}) } } });
  const form = [fx("a", "c1"), fx("b", "c1", ["animal", "polymorph"]), fx("c", "c2", ["swift"]), fx("d", "c1")];
  ok("4.9 the form's cast is the one granting both traits, and its parts are found by it", A.formCastId(form) === "c1" && A.formCastId([fx("c", "c2", ["animal"])]) === null && A.formCastId([fx("b", "c1", ["animal", "polymorph"], true)]) === null && same(A.effectIdsOfCast(form, "c1"), ["a", "b", "d"]) && same(A.effectIdsOfCast(form, null), []) && same(A.effectIdsOfCast(form, "zz"), []));

  /* 5. the other decisions */
  const arm = (penalty, equipped = true, type = "armor") => ({ type, system: { equipped, penalty } });
  const worn = (acp) => ({ items: [arm(-1)], system: { combat: { acp } } });
  ok("5.1b the core's worn figure decides, not the printed one or a shield's", !A.hinderedByArmour(worn({ total: 0, armour: 0 })) && !A.hinderedByArmour(worn({ total: 2, armour: 0 })) && A.hinderedByArmour(worn({ total: 1, armour: 1 })) && A.hinderedByArmour(worn({ total: 0 })));
  ok("5.1 armour with an ACP, worn", A.wearsAcpArmour([arm(-2)]) && A.wearsAcpArmour([arm(1)]) && !A.wearsAcpArmour([arm(0)]) && !A.wearsAcpArmour([arm(-2, false)]) && !A.wearsAcpArmour([arm(-2, true, "shield")]) && !A.wearsAcpArmour([]));
  ok("5.2 Pain Resistance: Wisdom, at least 1", same([-1, 0, 1, 3].map(A.painResistanceDR), [1, 1, 1, 3]) && A.painResistanceDR(undefined) === 1);
  ok("5.3 Natural Aspect: the book's seven benefits", same(d.aspects.map((a) => a.key), ["bite", "claw", "scent", "nightvision", "climb", "burrow", "swim"]) && same(d.aspects.filter((a) => a.movement).map((a) => [a.movement.key, a.movement.feet]), [["climb", 20], ["burrow", 15], ["swim", 30]]) && /climb 20 ft\., burrow 15 ft\., or swim 30 ft/.test(d.fresh.Beastwalker.abilities["Natural Aspect"].text.join(" ")));
  ok("5.4 what Natural Aspect lends is in the core's packs, for every size the core has", d.aspects.filter((a) => a.lend?.pack === "abilities").every((a) => d.core.abilityNames.includes(a.lend.name)) && ["Bite ({size})", "Claws ({size})"].every((p) => d.core.companions.includes(A.sizedName(p, "medium"))) && A.sizedName("Bite ({size})", "small") === "Bite (Small)" && A.sizedName("Claws ({size})", undefined) === "Claws (Medium)");
  const mv = A.movementItem(d.aspects.find((a) => a.key === "swim"));
  ok("5.5 a lent speed is the core's own declaration", same(mv.flags[SYS].creatureAbility.derives.movement, { key: "swim", feet: 30 }) && mv.type === "ability");
  const cs = A.carelessStrikeEffect(3, null); const csEntry = normaliseConditional(cs.flags[SYS].conditionals[0], { name: "Careless Strike", uuid: "x" }, 0, {});
  const csRows = declaredStatRows([{ flags: cs.flags }]);
  ok("5.6 Careless Strike: class bonus on attacks, untyped, and as much off DB", Boolean(csEntry) && csEntry.value === 3 && csEntry.type === "untyped" && cs.flags[SYS].conditionals[0].auto === true && matchesCheck(csEntry, { checkType: "attack" }) && !matchesCheck(csEntry, { checkType: "save" }) && csRows.length === 1 && csRows[0].target === "defence" && statRowValue(csRows[0], {}) === -3);
  const users = [{ id: "g", active: true, isGM: true }, { id: "p2", active: true, isGM: false }, { id: "p1", active: false, isGM: false }];
  ok("5.7 the turn-start offer goes to a connected owner, else to the acting GM", A.offerUserId(users, ["p1", "p2"], "g") === "p2" && A.offerUserId(users, ["p1"], "g") === "g" && A.offerUserId(users, [], "g") === "g");

  /* 6. the wiring */
  const w = d.wiring;
  ok("6.1 the classes are registered", /for \(const \[name, spec\] of Object\.entries\(CLASS_REGISTRATIONS\)\) api\.registerClass\(/.test(w.registration));
  ok("6.2 Shifting and the three Use buttons are registered", /api\.registerSkillActions\(\[\{ \.\.\.SHIFTING_ACTION \}\], moduleId\);/.test(w.registration) && /for \(const \[name, entry\] of Object\.entries\(BLOCK3_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(w.registration) && same(Object.keys(A.BLOCK3_AUTOMATIONS), ["animal shift", "natural aspect", "careless strike"]) && Object.values(A.BLOCK3_AUTOMATIONS).every((e) => typeof e.use === "function" && e.hint));
  ok("6.3 the Focus use is the module's to spend, only when the ability takes effect", A.BLOCK3_AUTOMATIONS["animal shift"].ownsFocusUse === true && A.BLOCK3_AUTOMATIONS["natural aspect"].ownsFocusUse === true && /if \(!result\.transforms\) \{/.test(w.source) && /if \(done\.taken\) \{\n      if \(pending\.key !== "animalShift"\) await spendAP\(actor, result\.ap\);\n      if \(item\) await spendUse\(item\);/.test(w.source) && /if \(!aspect\) return \[h\.line\("No benefit was chosen\. Nothing is spent\."\)\];/.test(w.source));
  ok("6.4 Shifting cannot be rolled by itself", /if \(PENDING\.has\(actor\.uuid\)\) return true;\n  return warn\("Shifting is rolled from Animal Shift or Natural Aspect/.test(w.source) && /Hooks\.on\("trgPrimeActionAttempt", \(ctx\) => onActionAttemptB3\(ctx\)\);/.test(w.script));
  ok("6.5 both limits are asked before the check: the wait, and the Focus use", /const refusal = shiftLockRefusal\(/.test(w.source.slice(w.source.indexOf("async function beginShift("), w.source.indexOf("async function chooseBeastForm("))) && /if \(!hasUse\(item\)\) return warn\(/.test(w.source) && w.source.indexOf("shiftLockRefusal((actor") < w.source.indexOf("helpers().resolveAction(actor, SHIFTING_ACTION"));
  ok("6.6 the form is the core's cast, with the allowance and the level's warping", /await h\.castInnateOnce\(actor, data, \{ tradition: "verdant", allowance: formAllowance\(data\.system\.ppCost, level\) \}\);/.test(w.source));
  ok("6.7 the wait is recorded once the form stands, and starts when it ends", /if \(cast === null \|\| cast === undefined \|\| cast === false\) return \[h\.line\("The form was not taken/.test(w.source.slice(w.source.indexOf("async function castAnimalShift("), w.source.indexOf("export function druidShiftingOn("))) && /if \(!inAnimalForm\(grantedTraits\(actor\)\)\) return \[h\.line\("The form was not taken/.test(w.source) && /Array\.isArray\(t\) \? t : String\(t\)\.split\(","\)/.test(w.source) && /await setLock\(actor, key, \{ until: worldTime\(\) \+ wait \}\);/.test(w.source) && /await setWait\(actor, "animalShift", result\.wait, formCastId\(actor\.effects\)\);/.test(w.source) && /if \(rest\.length\) await actor\.deleteEmbeddedDocuments\("ActiveEffect", rest\);/.test(w.source) && /await actor\.unsetFlag\(MODULE_ID, flag\);\n  if \(value && Object\.keys\(value\)\.length\) await actor\.setFlag\(MODULE_ID, flag, value\);/.test(w.source) && !/actor\.setFlag\(MODULE_ID, SHIFT_(LOCK|WAIT)_FLAG/.test(w.source) && /animalShift && !inAnimalForm\(grantedTraits\(actor\)\)\) await shiftEnded\(actor, "animalShift"\);/.test(w.source));
  ok("6.8 a Fumble locks until preparation, and preparation is heard", /await setLock\(actor, pending\.key, \{ prep: true \}\);/.test(w.source) && /Hooks\.on\("trgPrimeDailyPreparation", \(ctx\) => \{ onDailyPreparationB3\(ctx\)/.test(w.script));
  ok("6.9 Natural Aspect is refused in an animal form, and what it lent goes when it ends", /"natural aspect": \{[\s\S]{0,400}if \(inAnimalForm\(grantedTraits\(actor\)\)\) return warn\("Natural Aspect: you must be in your own form\."\);/.test(w.source) && /if \(ids\.length\) await actor\.deleteEmbeddedDocuments\("Item", ids\);\n    await shiftEnded\(actor, "naturalAspect"\);/.test(w.source));
  ok("6.10 the passives are kept in step on every change that bears on them", ["createItem", "updateItem", "deleteItem", "updateActor", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect"].every((h) => new RegExp(`Hooks\\.on\\("${h}", [^\\n]*B3\\(`).test(w.script)) && /reconcileAllB3\(\);/.test(w.script));
  ok("6.11 Natural Fighter follows the form; the two Berserker rows follow ACP armour", /const on = inAnimalForm\(grantedTraits\(actor\)\);\n    if \(fighter\.disabled === on\) await fighter\.update\(\{ disabled: !on \}\);/.test(w.source) && /if \(motion && motion\.disabled !== acp\) await motion\.update\(\{ disabled: acp \}\);/.test(w.source) && /if \(pain\.disabled !== acp\) update\.disabled = acp;/.test(w.source) && /const want = String\(painResistanceDR\(actor\.system\?\.attributes\?\.wisdom\?\.total\)\);/.test(w.source));
  ok("6.12 Careless Strike is offered as the turn begins and ends as the next begins", /Hooks\.on\("trgPrimeTurnEnded", \(ctx\) => \{ onTurnEndedB3\(ctx\)/.test(w.script) && /carelessUntil: \{ combatId: combat\.id, round: Number\(combat\.round\) \+ 1 \}/.test(w.source) && /Number\(round\) >= Number\(until\.round\)/.test(w.source) && /const offerTo = owned\(starting, "Careless Strike"\) \? offerUserId\(globalThis\.game\.users, owners, globalThis\.game\.users\.activeGM\?\.id\) : null;/.test(w.source));
  ok("6.12b the hook is heard on one client only, so the turn is sent on: the acting GM ends the old strike, the offered user is asked", /globalThis\.game\?\.socket\?\.emit\(SOCKET_B3, \{ type: TURN_BEGAN, payload: message \}\);\n  await turnBegan\(message\);/.test(w.source) && /if \(isActingGM\(\)\) await endCarelessStrike\(actor, combatId, round\);\n  if \(offerTo && offerTo === globalThis\.game\.user\.id\) await offerCarelessStrike\(actor\);/.test(w.source) && /if \(message\?\.type !== TURN_BEGAN\) return;\n    turnBegan\(message\.payload\)/.test(w.source) && /\n  registerBlock3Socket\(\);\n/.test(w.script) && w.manifest.socket === true && A.SOCKET_B3 === `module.${w.manifest.id}`);
  ok("6.14 Animal Shift follows the innate ruling of 1 December 2026: cast at the level's PP, on a core that does so", /cast as an innate spell at a PP equal to your level, lasting 1 hour/.test(strip(ab("Animal Shift")?.system?.description)) && /for 1 hour, cast at \$\{level\} PP \(your level\)\./.test(w.source) && !/warped up to your/.test(w.source + strip(ab("Animal Shift")?.system?.description)) && ["3.721.8", "3.721.9", "3.721.10", "3.721.11", "3.721.12", "3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(w.manifest.relationships.systems[0].compatibility.minimum) && /REQUIRED_SYSTEM = "3\.721\.(?:[89]|1[0-7]|2[012456789]|3[0123])"/.test(w.script));
  ok("6.13 the classes pack is declared, extending the core's", w.manifest.packs.some((p) => p.name === "eos-classes" && p.flags?.[SYS]?.extends === "classes" && p.type === "Item") && Number(w.manifest.version.split(".")[1]) >= 4);

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block3: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block3: OK — ${checks} checks.`);
}
