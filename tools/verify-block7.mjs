#!/usr/bin/env node
/**
 * verify-block7 — Echoes of Steel, Block 7a: the 56 class feats of the five
 * Echoes classes and the 9 general class feats (Chapter 5), and the 36
 * "Existing Feats" openings, as Graham ruled on 4 December 2026. On core
 * 3.721.14's D40 to D45 and D47 to D49.
 *
 *   node tools/verify-block7.mjs   (core at $TRG_PRIME_ROOT, rulebook V1.5 at $EOS_BOOK_V15, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the rulebook, every declaration
 * against the core's own readers, the module's decisions by running them,
 * and the wiring. `runChecks(data)` is exported for mutate-block7.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "work", "trpg-prime"));
const BOOK = path.resolve(process.env.EOS_BOOK_V15 ?? path.join(ROOT, "..", "eos_src", "eos_v15_clean.md"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b7-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b7x-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block7.py"), BOOK, path.join(tmp, "fresh.json")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block7-automations.mjs");
  const b5 = await load(ROOT, "module", "block5-automations.mjs");
  const b3 = await load(ROOT, "module", "block3-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block7.mjs");
  const builders = await load(ROOT, "tools", "content", "builders.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  return {
    fresh: readJson(path.join(tmp, "fresh.json")),
    stored: readJson(path.join(ROOT, "tools", "content", "book-text-block7.json")),
    // 0.10.0: Block 7b's archetype feats are verify-block7b's (and count among "the rest of the module" here).
    feats: feats.filter((f) => f.flags?.[SYS]?.eosClassFeat && !f.flags?.[SYS]?.eosArchetypeFeat),
    otherFeats: feats.filter((f) => !f.flags?.[SYS]?.eosClassFeat || f.flags?.[SYS]?.eosArchetypeFeat),
    otherNames: ["eos-abilities", "eos-races", "eos-heritages", "eos-backgrounds", "eos-classes", "eos-spells"].flatMap((p) => readDir(path.join(ROOT, "packs-source", p)).map((d) => d.name)),
    backgrounds: readDir(path.join(ROOT, "packs-source", "eos-backgrounds")),
    compiled: await readPack(path.join(ROOT, "packs", "eos-feats")),
    auto: { ...auto },
    b5: { arcaneImpactAnswer: b5.arcaneImpactAnswer, elementalImpactTypes: b5.elementalImpactTypes, momentumValue: b5.momentumValue, momentumSpellEffect: b5.momentumSpellEffect, momentumWeaponEffect: b5.momentumWeaponEffect, ELEMENTAL_IMPACT_TYPES: b5.ELEMENTAL_IMPACT_TYPES },
    b3: { inAnimalForm: b3.inAnimalForm, animalShiftSpell: b3.animalShiftSpell, BEAST_SPELL: b3.BEAST_SPELL, BEAST_SHAPES: b3.BEAST_SHAPES },
    content: { SCOPE_7A: [...content.SCOPE_7A], NAME_FIXES_7: clone(content.NAME_FIXES_7), TEXT_FIXES_7: clone(content.TEXT_FIXES_7), classFeatTraits: content.classFeatTraits, classFeatClasses: content.classFeatClasses, existingClassFeatAccess: content.existingClassFeatAccess, featTitle: (await load(ROOT, "tools", "content", "block6.mjs")).featTitle },
    stableId: builders.stableId,
    access: clone(reg.EXISTING_CLASS_FEAT_ACCESS),
    eligibilityCheck7: reg.eligibilityCheck7,
    core: {
      featNames: readJson(path.join(DUMP, "feats.json")).map((f) => f.name), abilityNames: readJson(path.join(DUMP, "abilities.json")).map((a) => a.name),
      beast: readJson(path.join(DUMP, "spells.json")).find((s) => s.name === "Shape Of The Beast") ?? null,
      conditionals: await load(CORE, "module", "conditionals.mjs"), conviction: await load(CORE, "module", "conviction.mjs"),
      opportunity: await load(CORE, "module", "combat", "opportunity-rules.mjs"), injury: await load(CORE, "module", "combat", "injury-roll-bonus.mjs"),
      rage: await load(CORE, "module", "combat", "rage.mjs"), environment: await load(CORE, "module", "environment-declarations.mjs"),
      enhance: await load(CORE, "module", "weapon-enhancements.mjs"), ranged: await load(CORE, "module", "combat", "ranged.mjs"),
      auras: await load(CORE, "module", "creature-auras.mjs"), allyAuras: await load(CORE, "module", "aura-conditionals.mjs"),
      statRows: await load(CORE, "module", "stat-rows.mjs"), thrown: await load(CORE, "module", "combat", "thrown-as-melee.mjs"), api: await load(CORE, "module", "module-api.mjs"), uses: await load(CORE, "module", "uses.mjs"),
      src: { apiFlow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8"), system: readJson(path.join(CORE, "system.json")) }
    },
    wiring: {
      registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")),
      source: read("module", "block7-automations.mjs"), b6: read("module", "block6-automations.mjs"), b3: read("module", "block3-automations.mjs"), b4: read("module", "block4-automations.mjs"), b5: read("module", "block5-automations.mjs")
    }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();

/** The roll each Block 7 conditional is FOR and one it is NOT for, by feat and its index. */
const ROLLS = {
  "Pack Mentality|0": [{ checkType: "attack", attackMode: "melee" }, { checkType: "attack", attackMode: "missile" }],
  "Pack Mentality|1": [{ checkType: "damage", attackMode: "melee" }, { checkType: "attack", attackMode: "melee" }],
  "Duellist's Swagger|0": [{ checkType: "skill", subject: "deception" }, { checkType: "skill", subject: "stealth" }],
  "Negotiator|0": [{ checkType: "skill", subject: "diplomacy", actionKey: "makeAnImpression" }, { checkType: "skill", subject: "diplomacy", actionKey: "request" }],
  "Tactical Skill|0": [{ checkType: "attack", actionKey: "tripAttack" }, { checkType: "attack", actionKey: "feint" }]
};

/** What the book prints as a use count, and what the module keeps. */
const USES = { "Frenzied Endurance": "1", "Duellist's Swagger": "Charisma" };

export function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ft = (n) => d.feats.find((f) => f.name === n);
  const fl = (doc) => doc?.flags?.[SYS] ?? {};
  const effs = (n) => (ft(n)?.effects ?? []).map((e) => ({ ...e, disabled: false }));
  const A = d.auto; const C = d.core;
  const printed = d.content.SCOPE_7A;
  const nameOf = (p) => d.content.NAME_FIXES_7[p] ?? d.content.featTitle(p);

  /* 1. the book and the packs */
  ok("1.1 the stored cut is the rulebook's (V1.8), word for word", same(d.fresh, d.stored));
  ok("1.2 65 feats in scope (Q1), each printed in the book's class feats", printed.length === 65 && new Set(printed).size === 65 && printed.every((p) => d.stored.feats[p]));
  ok("1.3 65 class feats in the pack, one per printed feat, none sharing a name with the core or the rest of the module", d.feats.length === 65 && new Set(d.feats.map((f) => f.name)).size === 65 && d.feats.every((f) => !C.featNames.includes(f.name) && !C.abilityNames.includes(f.name) && !d.otherFeats.some((o) => o.name === f.name) && !d.otherNames.includes(f.name)));
  ok("1.4 each is named from the book; Pack Instinct is Pack Mentality (Q2), the core's racial feat keeping its name", printed.every((p) => ft(nameOf(p))) && ft("Pack Mentality") && !ft("Pack Instinct") && C.featNames.includes("Pack Instinct") && ft("Commanders Orders") && ft("Commanders Insight") && ft("Cloak & Blade") && ft("Duellist's Swagger"));
  ok("1.5 each is a Class feat; its traits are the trait line's, less CLASS; its classes are the line's", printed.every((p) => { const f = ft(nameOf(p)); const b = d.stored.feats[p]; return f && f.system.category === "Class" && f.system.traits === d.content.classFeatTraits(b.traitsLine) && f.system.sourceClass === d.content.classFeatClasses(b.traitsLine).join(", "); }) && ft("Arterial Wound").system.traits === "Bravo" && /Signature Act/.test(ft("Dodging Panache").system.traits) && /Martial/.test(ft("Guarding").system.traits));
  // 0.22.1: a core class on the trait line is in the feat's class tag too, or
  // the core's picker refuses it to that class before reading the traits
  // (Graham, 18 Dec 2026: Menacing Swordplay not offered to a Fighter).
  const FIGHTER_TOO = { "Menacing Swordplay": "Bravo, Fighter", "Anchor the Advance": "Warlord, Fighter", "Cage of Iron": "Warlord, Fighter", "Hampering Strike": "Warlord, Fighter", "Hold the Line": "Warlord, Fighter", "Steel Advance": "Warlord, Fighter", "Vigilant Stance": "Warlord, Fighter" };
  ok("1.5b a feat traited for an Echoes class and a core class is tagged for both (the seven Fighter feats)", Object.entries(FIGHTER_TOO).every(([n, c]) => ft(n)?.system.sourceClass === c) && d.feats.filter((f) => f.system.category === "Class" && /\bFighter\b/.test(f.system.sourceClass)).length === 7);
  ok("1.6 its prerequisites are the printed line", printed.every((p) => ft(nameOf(p))?.system.prerequisites === String(d.stored.feats[p].prerequisites ?? "").replace(/\.$/, "").trim()));
  ok("1.7 its description carries the book's words, then what the module does", printed.every((p) => { const f = ft(nameOf(p)); const b = d.stored.feats[p]; if (!f) return false; const norm = (x) => strip(x).replace(/\s+([:;,.])/g, "$1"); const t = norm(f.system.description); const fix = d.content.TEXT_FIXES_7[p]; const body = b.text.map((l) => (fix && l === fix.from ? fix.to : l)); return body.every((l) => t.includes(norm(l.replace(/^[-*]\s+/, "")))) && /(Use:|Offered on screen:|Applied automatically:|By hand:)/.test(t); }));
  ok("1.8 Fortunate One and Furious Resilience carry Graham's sentences (Q4, Q7), Steel Advance its Blunder (Q3), each saying so", /reroll any d20 check that is not an unmodified 1, 20 or chaos result/.test(strip(ft("Fortunate One").system.description)) && !/UM 01, 66 or 100\./.test(strip(ft("Fortunate One").system.description)) && /force an opponent to reroll an injury roll against you\. You must take the result of the second check\./.test(strip(ft("Furious Resilience").system.description)) && /Blunder The creature is pushed 10 feet and falls prone/.test(strip(ft("Steel Advance").system.description)) && ["Fortunate One", "Furious Resilience", "Steel Advance"].every((n) => /Graham, 4 December 2026|Graham's rule of 4 December 2026/.test(ft(n).system.description) && /as V1\.8 prints/i.test(ft(n).system.description)));
  ok("1.9 the compiled feats are their sources", d.feats.every((f) => { const c = d.compiled.find((x) => x._id === f._id); return c && same(c.system, f.system) && same(c.flags, f.flags) && same((c.effects ?? []).length, (f.effects ?? []).length); }));
  ok("1.10 Frenzied Attack and Guarding keep Block 1's documents (ids), and their backgrounds still grant them", ["Frenzied Attack", "Guarding"].every((n) => ft(n)?._id === d.stableId(`feats:${n}`)) && d.backgrounds.some((b) => /Frenzied Attack/.test(b.system?.grantedFeats ?? "")) && d.backgrounds.some((b) => /Guarding/.test(b.system?.grantedFeats ?? "")) && !d.otherFeats.some((f) => ["Frenzied Attack", "Guarding"].includes(f.name)));
  ok("1.11 daily uses where printed (Duellist's Swagger: Charisma times a day), and no other", Object.entries(USES).every(([n, u]) => ft(n).system.usesPerDay === u) && d.feats.filter((f) => f.system.usesPerDay).length === Object.keys(USES).length && C.uses.usesMax("Charisma", { charisma: 3 }, 0, 5) === 3);
  ok("1.12 Commanders Orders may be taken again (Q11); nothing else is repeatable", ft("Commanders Orders").system.repeatable === true && d.feats.filter((f) => f.system.repeatable).length === 1);
  ok("1.13 Sacred Smite is a Focus feat: one use the core counts, arriving full", /Focus/.test(ft("Sacred Smite").system.traits) && C.uses.focusDefaultUses(ft("Sacred Smite").system, "feat") === 1);
  ok("1.14 every feat is marked as Block 7's", d.feats.every((f) => fl(f).eosClassFeat === true));

  /* 2. the openings (Q12) */
  ok("2.1 36 openings, as the book's list, every one a core feat", same(d.access, d.content.existingClassFeatAccess()) && Object.values(d.access).flat().length === 36 && Object.values(d.access).flat().every((n) => C.featNames.includes(n)));
  ok("2.2 to the five Echoes classes only", same(Object.keys(d.access).sort(), ["Beastwalker", "Berserker", "Bravo", "Warlord", "Warmage"]));

  /* 3. declarations, read by the core */
  const { normaliseConditional, matchesCheck, SCOPE_AXES } = C.conditionals;
  let conds = 0;
  for (const f of d.feats) {
    (fl(f).conditionals ?? []).forEach((raw, i) => {
      conds += 1;
      const entry = normaliseConditional(raw, { name: f.name, uuid: f._id }, i, {});
      ok(`3.1 ${f.name} ${i}: accepted by the core, on axes it reads`, Boolean(entry) && entry.kind === raw.kind && Object.keys(raw.when ?? {}).every((a) => a === "not" || SCOPE_AXES.includes(a)));
      const rolls = ROLLS[`${f.name}|${i}`];
      ok(`3.2 ${f.name} ${i}: offered on its roll and not on another`, Boolean(rolls) && Boolean(entry) && matchesCheck(entry, rolls[0]) === true && matchesCheck(entry, rolls[1]) === false);
    });
  }
  ok("3.3 five conditionals in the class feats; Pack Mentality's and Duellist's Swagger's ticked, Negotiator's and Tactical Skill's automatic", conds === 5 && fl(ft("Pack Mentality")).conditionals.every((c) => c.auto === false) && fl(ft("Duellist's Swagger")).conditionals.every((c) => c.auto === false) && ["Negotiator", "Tactical Skill"].every((n) => fl(ft(n)).conditionals.every((c) => c.auto === true && c.type === "class" && c.value === 2)));
  ok("3.4 Primal Endurance: the environment's damage halved, Exhaustion's DC 2 lower (D47)", C.environment.declaredEnvironmentalResistance(effs("Primal Endurance")) === "Primal Endurance" && C.environment.resistedEnvironmentalDamage(9, true) === 4 && same(C.environment.declaredExhaustionDC(effs("Primal Endurance")), { value: -2, labels: ["Primal Endurance"] }));
  ok("3.5 Critical Rager: +5 to the injury roll while raging, +10 at BAB +20, nothing otherwise (D42)", same(C.injury.declaredInjuryRollBonus(effs("Critical Rager"), { raging: true, bab: 8 }), { value: 5, labels: ["Critical Rager"] }) && C.injury.declaredInjuryRollBonus(effs("Critical Rager"), { raging: true, bab: 20 }).value === 10 && C.injury.declaredInjuryRollBonus(effs("Critical Rager"), { raging: false, bab: 20 }).value === 0);
  ok("3.6 Raging Will: Revoke Rage 1 AP cheaper when it ends the rage; Raging Recovery's fatigue 10 minutes, the shorter holding (D45)", C.rage.declaredRageRules(effs("Raging Will")).revokeApReduction === 1 && C.rage.revokeRageApCost({ apCost: 1, ended: true }, 1) === 0 && C.rage.revokeRageApCost({ apCost: 1, ended: false }, 1) === 1 && C.rage.declaredRageRules(effs("Raging Recovery")).fatigueSeconds === 600 && C.rage.declaredRageRules([...effs("Raging Recovery"), { flags: { [SYS]: { rageRules: { fatigueSeconds: 60, label: "x" } } } }]).fatigueSeconds === 60);
  ok("3.7 Tactical Fortune: two Conviction points a round (D40)", C.conviction.convictionPerRound(effs("Tactical Fortune")) === 2 && C.conviction.convictionPerRound([]) === 1 && C.conviction.convictionEligibility({ pool: 3, spent: { combatId: "c", round: 1, count: 1 }, current: { combatId: "c", round: 1 }, perRound: 2 }).ok === true);
  const htl = (...names) => C.opportunity.declaredMovementOpportunity(names.flatMap(effs));
  ok("3.8 Hold the Line: any movement in reach provokes; a hit withholds its damage; Hampering Strike's critical and Anchor the Advance's every hit deal it (D41)", same(htl("Hold the Line"), { label: "Hold the Line", damageMode: "none" }) && C.opportunity.opportunityRuleWithholds(htl("Hold the Line"), true) === true && C.opportunity.opportunityRuleWithholds(htl("Hold the Line", "Hampering Strike"), true) === false && C.opportunity.opportunityRuleWithholds(htl("Hold the Line", "Hampering Strike"), false) === true && C.opportunity.opportunityRuleWithholds(htl("Hold the Line", "Anchor the Advance"), false) === false && htl("Hold the Line", "Anchor the Advance").label === "Hold the Line");
  ok("3.9 Very Tough Mudder: mundane resistance on the feat", (ft("Very Tough Mudder").effects ?? []).flatMap((e) => e.changes ?? []).some((c) => c.key === "system.combat.resistances" && c.mode === 2 && c.value === ", mundane"));
  const auraOf = (n, i) => C.auras.normaliseAura(fl(ft(n)).auras[i], { id: ft(n)._id, name: n }, i, 5);
  ok("3.10 Inspired Bravery: an ally aura of 30 feet, +2 circumstance on saves against emotion and fear, read by the core", (() => { const a = auraOf("Inspired Bravery", 0); const rows = C.allyAuras.allyAuraConditionals(a, { id: "E", name: "W" }).map((r, i) => normaliseConditional(r, { name: "x" }, i, {})); return a.kind === "ally" && a.radius === 30 && !a.emitterState && rows.length >= 1 && rows.some((r) => r.value === 2 && matchesCheck(r, { checkType: "save", traits: ["fear"] })) && rows.every((r) => !matchesCheck(r, { checkType: "attack" })); })());
  ok("3.11 Inspiring Stance: four ally auras of 30 feet, alive only in their stance's state (+1 or +2)", (() => { const as = [0, 1, 2, 3].map((i) => auraOf("Inspiring Stance", i)); return as.every((a) => a.kind === "ally" && a.radius === 30) && same(as.map((a) => a.emitterState), ["eos-inspiring-1", "eos-inspiring-1", "eos-inspiring-2", "eos-inspiring-2"]) && same(as.map((a) => a.grants.value), [1, 1, 2, 2]) && A.inspiringAuraState(false) === "eos-inspiring-1" && A.inspiringAuraState(true) === "eos-inspiring-2"; })());
  ok("3.12 Inspiring Stance's auras reach an ally only while switched on", (() => { const a = auraOf("Inspiring Stance", 0); const em = (states) => ({ id: "E", name: "W", centreFeet: { x: 0, y: 0 }, widthFeet: 5, disposition: 1, states, auras: [a] }); const sub = { id: "S", centreFeet: { x: 10, y: 0 }, disposition: 1 }; return C.allyAuras.allyConditionalsInForce({ subject: sub, emitters: [em([])] }).length === 0 && C.allyAuras.allyConditionalsInForce({ subject: sub, emitters: [em(["eos-inspiring-1"])] }).length >= 1; })());

  ok("3.13 Flying Blade (D50): your melee benefits reach a thrown Strike while you have a Conviction point, read by the core", C.thrown.declaredThrownAsMelee(effs("Flying Blade"), { conviction: 1 }) === "Flying Blade" && C.thrown.declaredThrownAsMelee(effs("Flying Blade"), { conviction: 0 }) === "" && C.thrown.declaredThrownAsMelee(effs("Pack Mentality"), { conviction: 3 }) === "" && C.conditionals.matchesCheck(normaliseConditional(fl(ft("Pack Mentality")).conditionals[0], { name: "x" }, 0, {}), { checkType: "attack", attackMode: "ranged", alsoAttackModes: ["melee"] }) === true);

  /* 4. the module's decisions */
  const r7 = (n, s) => A.eligibilityReason7(n, s);
  ok("4.1 Very Tough Mudder needs BDB +5; Finesse Thrower Dexterity at least 1 above Strength; checked off the actor", r7("Very Tough Mudder", { bdb: 5 }) === null && /BDB \+5/.test(r7("Very Tough Mudder", { bdb: 4 })) && r7("Finesse Thrower", { strength: 2, dexterity: 3 }) === null && /Dexterity/.test(r7("Finesse Thrower", { strength: 3, dexterity: 3 })) && r7("Guarding", {}) === null && same([...A.GATED_FEATS_7], ["Very Tough Mudder", "Finesse Thrower"]) && d.eligibilityCheck7("Very Tough Mudder")({ system: { combat: { bdb: { total: 4 } }, attributes: {} } }) !== null && d.eligibilityCheck7("Very Tough Mudder")({ system: { combat: { bdb: { total: 6 } }, attributes: {} } }) === null);
  const up = A.determinedRagerUpgrades();
  ok("4.2 Determined Rager: Invoke and Revoke Rage one degree better, a Heroic left alone, in the core's shape", up.length === 12 && up.some((u) => u.actionKey === "invokeRage" && u.from === "failure" && u.to === "partial") && up.some((u) => u.actionKey === "revokeRage" && u.from === "blunder" && u.to === "fumble") && !up.some((u) => u.from === "heroic") && C.api.registerDegreeUpgrades("Determined Rager", up, "verify-b7") === true);
  ok("4.3 Arterial Wound: bleed +1, +2, +3 by severity, only when the row bleeds", A.arterialBleed("Minor") === 1 && A.arterialBleed("serious") === 2 && A.arterialBleed("deadly") === 3 && A.arterialBleed("") === 0 && A.rowBleeds({ effect: "Bleed 2" }) && A.rowBleeds({ conditions: [{ key: "bleeding" }] }) && !A.rowBleeds({ effect: "Stunned 1" }));
  ok("4.4 Fortunate One (Q4): not an unmodified 1 or 20, nor a chaos result", A.fortunateRerollable({ unmodified: 2 }) && A.fortunateRerollable({ unmodified: 19 }) && !A.fortunateRerollable({ unmodified: 1 }) && !A.fortunateRerollable({ unmodified: 20 }) && !A.fortunateRerollable({ unmodified: 10, chaos: true }) && !A.fortunateRerollable({}));
  ok("4.5 Frenzied Endurance: below a quarter, from at or above it; class bonus + Wisdom × 5", A.droppedBelowQuarter(30, 20, 100) && !A.droppedBelowQuarter(24, 20, 100) && A.droppedBelowQuarter(25, 24, 100) && !A.droppedBelowQuarter(30, 25, 100) && A.frenziedEnduranceHeal(3, 2) === 13 && A.frenziedEnduranceHeal(3, -1) === 0);
  ok("4.6 Hold the Line halves the Speed; Steel Advance pushes 5, 10, 10 and prone (Q3), and 5 on a Partial, which is a Failure where no Partial is printed", A.halvedSpeedPenalty(30) === -15 && A.halvedSpeedPenalty(25) === -12 && same(A.steelAdvancePush("failure"), { feet: 5, prone: false }) && same(A.steelAdvancePush("fumble"), { feet: 10, prone: false }) && same(A.steelAdvancePush("blunder"), { feet: 10, prone: true }) && same(A.steelAdvancePush("partial"), { feet: 5, prone: false }) && same(A.steelAdvancePush("Partial"), { feet: 5, prone: false }) && same(A.steelAdvancePush("success"), { feet: 0, prone: false }) && same(A.steelAdvancePush("critical"), { feet: 0, prone: false }));
  ok("4.7 Echoing Howl (Q9): Frightened 1 on a Partial or worse", ["partial", "failure", "fumble", "blunder"].every(A.howlFrightens) && !["success", "critical", "heroic"].some(A.howlFrightens));
  ok("4.8 Commanders Orders: five orders, a copy each, the taken ones withheld", A.ORDERS.length === 5 && A.freeOrders(["aid", "VIOLENCE"]).map(([k]) => k).join() === "celerity,striking,unselfish" && A.ORDER_FEAT_NAMES.every((n) => n.startsWith("Commanders Orders (")) && A.ORDER_FEAT_NAMES.every((n) => typeof A.BLOCK7_AUTOMATIONS[n]?.use === "function"));
  ok("4.8b Order of Celerity (Graham, 4 December 2026): Charisma × 5 feet of Speed, never negative, laid on the ally, and its rule text says so", A.celeritySpeedBonus(4) === 20 && A.celeritySpeedBonus(1) === 5 && A.celeritySpeedBonus(0) === 0 && A.celeritySpeedBonus(-2) === 0 && A.celeritySpeedBonus("3") === 15 && /const feet = celeritySpeedBonus\(actor\.system\?\.attributes\?\.charisma\?\.total\);/.test(d.wiring.source) && /statBonuses: \[\{ target: "speed", type: "untyped", value: feet, label: "Order of Celerity" \}\]/.test(d.wiring.source) && d.stored.feats["COMMANDERS ORDERS"].text.some((l) => /equal to your Charisma ability score x5\./.test(l)) && /equal to your Charisma ability score x5\./.test(strip(ft("Commanders Orders")?.system?.description ?? "")) && /Charisma ×5 feet of Speed, as V1\.8 prints it/.test(strip(ft("Commanders Orders")?.system?.description ?? "")));
  ok("4.9 the stances: Dread and Inspiring by their check (a Fumble locks a minute), Vigilant always", same(A.stancePlan("Dread Stance", "critical"), { enters: true, lockMinute: false, strong: true }) && same(A.stancePlan("Inspiring Stance", "success"), { enters: true, lockMinute: false, strong: false }) && same(A.stancePlan("Inspiring Stance", "failure"), { enters: false, lockMinute: false, strong: false }) && same(A.stancePlan("Dread Stance", "fumble"), { enters: false, lockMinute: true, strong: false }) && A.stancePlan("Vigilant Stance", "blunder").enters === true);
  const nc = (rows) => rows.map((r, i) => normaliseConditional(r, { name: "x" }, i, {}));
  ok("4.10 the stances' rows are read by the core", (() => { const ins = nc(A.inspiringConditionals(true)); const vig = nc(A.vigilantConditionals())[0]; return ins.every((r) => r.value === 2 && r.type === "status") && matchesCheck(ins[0], { checkType: "attack" }) && matchesCheck(ins[1], { checkType: "save", traits: ["mental"] }) && !matchesCheck(ins[1], { checkType: "save", traits: ["poison"] }) && nc(A.inspiringConditionals(false))[0].value === 1 && vig.auto === false && matchesCheck(vig, { checkType: "save", subject: "reflex" }) && !matchesCheck(vig, { checkType: "save", subject: "will" }); })());
  ok("4.11 Very Tough Mudder's physical resistance at BDB +10; Raging Recovery's Berserker minute; Cloak & Blade +1, +2 under En Garde", A.mudderPhysical(10) && !A.mudderPhysical(9) && A.ragingRecoverySeconds(["Berserker"]) === 60 && A.ragingRecoverySeconds(["Fighter"]) === 600 && A.ragingRecoverySeconds([]) === 600 && A.cloakAndBladeBonus({ buckler: true }) === 1 && A.cloakAndBladeBonus({ buckler: true, enGarde: true }) === 2 && A.cloakAndBladeBonus({ enGarde: true }) === 0);
  ok("4.12 Momentum Dancer: the first melee attack of a turn after 10 feet", A.momentumDancerApplies({ moved: 10, melee: true }) && !A.momentumDancerApplies({ moved: 5, melee: true }) && !A.momentumDancerApplies({ moved: 15, melee: false }) && !A.momentumDancerApplies({ moved: 15, melee: true, usedThisTurn: true }));
  ok("4.13 sizes: Wound the Advance and Finesse Thrower read 'your size or smaller'", A.sizeAtMost("medium", "medium") && A.sizeAtMost("small", "medium") && !A.sizeAtMost("large", "medium") && A.sizeAtMost("", "medium"));
  ok("4.14 temporary HP never lowered, Conviction never past its maximum (the GM relay's values)", same(A.givenValues({ resources: { hp: { temp: 5 } } }, { tempHP: 10 }), { "system.resources.hp.temp": 10 }) && same(A.givenValues({ resources: { hp: { temp: 12 } } }, { tempHP: 10 }), {}) && same(A.givenValues({ resources: { conviction: { value: 2, max: 3 } } }, { conviction: 1 }), { "system.resources.conviction.value": 3 }) && same(A.givenValues({ resources: { conviction: { value: 3, max: 3 } } }, { conviction: 1 }), {}));

  /* 5. the weapon rules, read by the core (D48, D49) */
  const actor = (feats, size = "medium", effects = []) => ({ items: feats.map((n) => ({ type: "feat", name: n })), effects, system: { identity: { size } } });
  const enh = (weapon, a) => C.enhance.weaponEnhancementsFor(weapon, a, [{ key: "dt", fn: A.distanceThrowerRule }, { key: "ft", fn: A.finesseThrowerRule }, { key: "ov", fn: A.orderOfViolenceRule }, { key: "ss", fn: A.sacredSmiteRule }]);
  const dagger = { name: "Dagger", system: { size: "small", traits: "Thrown 10 ft" } };
  ok("5.1 Distance Thrower: −2 a range increment, read by the core", enh(dagger, actor(["Distance Thrower"])).thrownRangePenalty === -2 && enh(dagger, actor([])).thrownRangePenalty === null && C.ranged.rangeIncrementPenalty(35, 10, { penaltyPerIncrement: -2 }).penalty * 2 === C.ranged.rangeIncrementPenalty(35, 10).penalty);
  ok("5.2 Finesse Thrower: Dexterity to a thrown weapon's damage, your size or smaller", enh(dagger, actor(["Finesse Thrower"])).thrownDamageAbility === "dexterity" && enh({ ...dagger, system: { size: "large" } }, actor(["Finesse Thrower"])).thrownDamageAbility === "");
  ok("5.3 Order of Violence: one more die of base damage while its effect holds; Sacred Smite's 1d10 essence packet while armed", enh(dagger, actor([], "medium", [{ disabled: false, flags: { [MOD]: { orderOfViolence: true } } }])).baseDice === 1 && enh(dagger, actor([])).baseDice === 0 && same(enh(dagger, actor([], "medium", [{ disabled: false, flags: { [MOD]: { sacredSmite: true } } }])).packets.map((p) => [p.dice, p.type]), [["1d10", "essence"]]));

  /* 6. what Block 7 changed in Blocks 3, 4 and 5 */
  const B5 = d.b5;
  ok("6.1 Battle Rhythm: Arcane Momentum's +2 after a critical Strike or a Critical or Heroic cast, +1 otherwise", B5.momentumValue({ battleRhythm: true, critical: true }) === 2 && B5.momentumValue({ battleRhythm: true, degree: "heroic" }) === 2 && B5.momentumValue({ battleRhythm: true, degree: "success" }) === 1 && B5.momentumValue({ critical: true }) === 1 && B5.momentumSpellEffect({}, {}, 2).flags[SYS].conditionals[0].value === 2 && B5.momentumWeaponEffect({}, {}).flags[SYS].conditionals[0].value === 1);
  ok("6.2 Elemental Impact: acid, cold, electricity or fire if an Invocation spell known deals it, +1 a die", same(B5.elementalImpactTypes([{ system: { traits: "Invocation, Attack", damage: { type: "fire" } } }, { system: { traits: "Evocation", damage: { type: "cold" } } }, { system: { traits: "Invocation, Electricity" } }]), ["electricity", "fire"]) && same(B5.arcaneImpactAnswer(2, "fire").packets[0], { dice: "2d6+2", type: "fire", label: "Arcane Impact (Elemental Impact)" }) && B5.arcaneImpactAnswer(2).packets[0].dice === "2d6" && B5.arcaneImpactAnswer(2, "sonic").packets[0].type === "force");
  ok("6.3 Beast Shift: Animal Shift may take Shape Of The Beast's Predator or Brawn form, read off the core's spell", d.b3.BEAST_SPELL === "Shape Of The Beast" && same([...d.b3.BEAST_SHAPES], ["Predator", "Brawn"]) && Boolean(C.beast) && d.b3.BEAST_SHAPES.every((s) => d.b3.animalShiftSpell(C.beast, s, 2)?.system?.castAP === 2) && d.b3.inAnimalForm(["beast", "polymorph"]) && /const beast = await chooseBeastForm\(actor\);/.test(d.wiring.b3) && /castAnimalShift\(actor, item, result, pending\.beast \?\? ""\)/.test(d.wiring.b3));
  ok("6.4 Duellist's Swagger heals on a Battle Performer success, once a use; Tactical Withdrawal's line on Tactical Manoeuvre", /if \(\["heroic", "critical", "success"\]\.includes\(row\)\) await duellistSwaggerHeal\(actor\);/.test(d.wiring.b4) && /await item\.update\(\{ "system\.usesValue": Math\.max\(0, left - 1\) \}\);\n  await h\.healActor\(actor, level, \{ magical: false \}\);/.test(d.wiring.b4) && /\.\.\.\(withdrawal \? \[h\.line\(/.test(d.wiring.b4));
  ok("6.5 Mocking Counter's Showstopper: the act's use needed and spent, its AP waived", /if \(usesLeft\(sig\) <= 0\) return warn\("Mocking Counter: your Signature Act is spent/.test(d.wiring.b4) && /return rollFrom\(actor, "Showstopper", \{ \.\.\.SHOWSTOPPER_ACTION, apCost: "0" \}, "perform"\);/.test(d.wiring.b4));

  /* 7. the wiring */
  const reg = d.wiring.registration; const src = d.wiring.source; const scr = d.wiring.script;
  ok("7.1 registered: the openings, the gates, Determined Rager, the weapon rules", /for \(const \[cls, names\] of Object\.entries\(EXISTING_CLASS_FEAT_ACCESS\)\) api\.registerFeatAccess\("class", cls, \[\.\.\.names\], moduleId\);/.test(reg) && /for \(const name of GATED_FEATS_7\) api\.registerFeatEligibility\(name, eligibilityCheck7\(name\), moduleId\);/.test(reg) && /api\.registerDegreeUpgrades\("Determined Rager", determinedRagerUpgrades\(\), moduleId\);/.test(reg) && ["distance-thrower\", distanceThrowerRule", "finesse-thrower\", finesseThrowerRule", "order-of-violence\", orderOfViolenceRule", "sacred-smite\", sacredSmiteRule"].every((s) => reg.includes(`api.registerWeaponEnhancement("eos-${s}, moduleId);`)));
  ok("7.2 registered: the Use buttons, the reaction steps, the check and critical reactions", /for \(const \[name, entry\] of Object\.entries\(BLOCK7_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(reg) && /for \(const \[name, run\] of Object\.entries\(B7_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);/.test(reg) && /for \(const \[key, spec\] of Object\.entries\(B7_CHECK_REACTIONS\)\) api\.registerCheckReaction\(key, spec, moduleId\);/.test(reg) && /for \(const \[key, spec\] of Object\.entries\(B7_CRITICAL_REACTIONS\)\) api\.registerCriticalReaction\(key, spec, moduleId\);/.test(reg));
  ok("7.3 the core takes them: every register is in 3.721.14's API", ["registerFeatAccess", "registerFeatEligibility", "registerDegreeUpgrades", "registerWeaponEnhancement", "registerFeatAutomation", "registerReactionStep", "registerCheckReaction", "registerCriticalReaction"].every((k) => new RegExp(`    ${k}:`).test(C.src.apiFlow)) && ((v) => String(v).split(".").map(Number).reduce((t, x) => t * 10000 + x, 0) >= String("3.721.14").split(".").map(Number).reduce((t, x) => t * 10000 + x, 0))(C.src.system.version) && C.api.registerCriticalReaction("verify-b7", A.B7_CRITICAL_REACTIONS["eos-arterial-wound"], "verify-b7") === true && C.api.registerFeatEligibility("Very Tough Mudder", d.eligibilityCheck7("Very Tough Mudder"), "verify-b7") === true); // any core from the first listed on (17 Dec 2026: the lists drifted every release)
  ok("7.4 each Use button is on a feat of this block (or a Commanders Orders copy), with a hint", Object.entries(A.BLOCK7_AUTOMATIONS).every(([n, e]) => (ft(n) || A.ORDER_FEAT_NAMES.includes(n)) && typeof e.use === "function" && e.hint) && Object.keys(A.BLOCK7_AUTOMATIONS).length === 17 + A.ORDER_FEAT_NAMES.length);
  ok("7.5 the reactions: befores and afters, the critical afters, and every step they name", same(Object.keys(A.B7_CHECK_REACTIONS).sort(), ["eos-cage-of-iron", "eos-defender", "eos-dodging-panache", "eos-fortunate-one", "eos-furious-counter", "eos-guarding", "eos-mocking-counter", "eos-momentum-dancer"]) && ["eos-dodging-panache", "eos-guarding", "eos-momentum-dancer"].every((k) => typeof A.B7_CHECK_REACTIONS[k].before === "function" && !A.B7_CHECK_REACTIONS[k].after) && ["eos-cage-of-iron", "eos-defender", "eos-fortunate-one", "eos-furious-counter", "eos-mocking-counter"].every((k) => typeof A.B7_CHECK_REACTIONS[k].after === "function") && same(Object.keys(A.B7_CRITICAL_REACTIONS).sort(), ["eos-arterial-wound", "eos-furious-resilience"]) && Object.values(A.B7_CRITICAL_REACTIONS).every((s) => typeof s.after === "function" && !s.before) && (src.match(/step: "(eos-b7-[a-z-]+)"/g) ?? []).map((s) => s.slice(7, -1)).every((s) => typeof A.B7_REACTION_STEPS[s] === "function"));
  ok("7.6 Arterial Wound answers a bleed bonus; Furious Resilience a reroll; Fortunate One a reroll — each after a Conviction point", /\? \{ bleedBonus: n, label: "Arterial Wound"/.test(src) && /\? \{ reroll: true, label: "Furious Resilience" \}/.test(src) && /\? \{ reroll: true, label: "Fortunate One" \}/.test(src) && (src.match(/step: "eos-b7-conviction"/g) ?? []).length === 3 && /async "eos-b7-conviction"\(actor, _answer, data\) \{\n    return Boolean\(await spendConvictionOr\(actor/.test(src));
  ok("7.7 Fortunate One reads the die as rolled: unmodified, and the outcome's chaos", /fortunateRerollable\(\{ unmodified: ctx\.check\?\.dice\?\.unmodified, chaos: Boolean\(ctx\.check\?\.outcome\?\.chaos\) \}\)/.test(src));
  ok("7.8 Conviction is spent through the core (the per-round rule), never written", /const ok = await h\(\)\.spendConviction\(actor\);/.test(src) && !/"system\.resources\.conviction\.value": [^\n]*- 1/.test(src));
  ok("7.9 Frenzied Attack: the second carries its die only after a first hit; no reactions after", /extraBaseDice: first\.hits \? 1 : 0/.test(src) && /system: \{ noReactions: true \}, expiry: S\(\)\.untilStartOfNextTurn\(actor\)/.test(src));
  ok("7.10 Mindless Strike and Rampaging Assault: no multiple attack penalty", (src.match(/mapOverride: 0/g) ?? []).length >= 3 && /if \(!\(await h\(\)\.isRaging\(actor\)\)\) return warn\("Mindless Strike: you must be raging\."\);/.test(src));
  ok("7.11 Vigilant Stance declares the core's approach opportunity; Inspiring Stance switches its aura on", /flags\.opportunityOnApproach = true;/.test(src) && /flags\.auraSwitch = \{ state: inspiringAuraState\(plan\.strong\), until:/.test(src) && /await h\(\)\.enterStance\(actor, item, \{ name: stance, apCost: 1,/.test(src));
  ok("7.12 the hooks, the socket, and the reconcile kept to the acting GM", ["trgPrimeStrikeResolved", "trgPrimeDamageApplied", "trgPrimeInitiativeRolled", "trgPrimeSpellCast", "createItem"].every((hk) => new RegExp(`Hooks\\.on\\("${hk}",[^\\n]*B7\\(`).test(scr)) && /registerBlock7Socket\(\);/.test(scr) && /reconcileSoonB7\(doc\?\.parent\)/.test(scr) && /if \(!actor \|\| actor\.documentName !== "Actor" \|\| !S\(\)\.isActingGM\(\)\) return;/.test(src) && /if \(!S\(\)\.isActingGM\(\) \|\| !actor\) return;/.test(src));
  ok("7.13 the strike recorder runs before anything awaits", /export async function onStrikeResolvedB7\(ctx = \{\}\) \{\n  recordStrikeB7\(ctx\);/.test(src));
  // 0.22.2: Menacing Swordplay and Shatter the Guard are asked and run, not listed (Graham, 18 Dec 2026: "not triggering in anyway").
  ok("7.13b Menacing Swordplay and Shatter the Guard are asked of the attacker, not named on the card", /step: "eos-b7-skill-reaction", data: \{ \.\.\.data, foeUuid: target\.uuid \}/.test(src) && !/offers\.push\(\["Menacing Swordplay"/.test(src) && !/offers\.push\(\["Shatter the Guard"/.test(src));
  ok("7.13c their triggers as printed: Menacing on melee damage (a Flourish), Shatter on a melee critical", /if \(hits && melee && Number\(damageTaken\) > 0 && featOf\(attacker, "Menacing Swordplay"\)\) skillReactions\.push\(\{ name: "Menacing Swordplay", actionKey: "demoralise", skill: "intimidate", gateKey: "menacingSwordplay", gateTraits: "Flourish"/.test(src) && /if \(critical && melee && featOf\(attacker, "Shatter the Guard"\)\) skillReactions\.push\(\{ name: "Shatter the Guard", actionKey: "feint", skill: "intimidate",/.test(src));
  ok("7.13d one reaction: once one is taken the other is not asked", /if \(answer && answer !== "no" && result === true\) break;\n  \}/.test(src));
  const step = src.slice(src.indexOf('async "eos-b7-skill-reaction"'), src.indexOf('async "eos-b7-mocking-counter"'));
  ok("7.13e the step: Flourish gate, the core action, the reaction spent, then recorded, aimed, run at 0 AP with the named skill", /if \(gate\.traits && !traitGate\(actor, gate, name\)\) return false;/.test(step) && /SKILL_ACTIONS\.find\(\(a\) => a\.key === data\?\.actionKey\)/.test(step) && step.indexOf("spendReaction(actor, name)") > step.indexOf("traitGate(") && step.indexOf("recordTraitUsage(actor, gate)") > step.indexOf("spendReaction(actor, name)") && /setTarget\?\.\(true, \{ releaseOthers: true/.test(step) && /resolveAction\(actor, \{ \.\.\.core, skills: \[skill\], apCost: "0", name: `\$\{core\.name\} \(\$\{name\}\)` \}, \{ invokedSkillKey: skill \}\)/.test(step));
  ok("7.15 Flying Blade: the attacker's own feats read a thrown Strike that takes melee benefits as melee (not Wild Lunge's)", /const melee = Boolean\(ctx\.meleeBenefits \?\? ctx\.melee\);/.test(src) && /if \(lunge && ctx\.melee\) \{/.test(src) && /momentumDancerApplies\(\{ moved, melee: meleeForAttacker\(ctx\),/.test(src) && /const meleeForAttacker = \(ctx\) => isMelee\(ctx\) \|\| Array\.from\(ctx\.check\?\.alsoAttackModes \?\? \[\]\)\.map\(lower\)\.includes\("melee"\);/.test(src) && /if \(ctx\.hits && ctx\.critical && \(ctx\.meleeBenefits \?\? ctx\.melee\) && featOf\(attacker, "Warhorn Instinct"\)/.test(d.wiring.b6));
  ok("7.16 Shielding Cape's buckler is not offered the Customise dialog (found live, 0.9.2)", /\[SYSTEM_ID\]: \{ \.\.\.\(data\.flags\?\.\[SYSTEM_ID\] \?\? \{\}\), conjuredWeapon: true \}, \[MODULE_ID\]: \{ shieldingCape: true \}/.test(src));
  ok("7.14 the manifest is 0.9.3 or later and needs 3.721.15 or later, in both places (0.10.0: 3.721.16)", ["0.9.3", "0.10.0", "0.10.1", "0.11.0", "0.11.1", "0.11.2", "0.12.0", "0.12.1", "0.13.0", "0.13.1", "0.13.2", "0.14.0", "0.14.1", "0.14.2", "0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.12"].includes(d.wiring.manifest.version) && ["3.721.15", "3.721.16", "3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`const REQUIRED_SYSTEM = "${d.wiring.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}";`).test(scr));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block7: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block7: OK — ${checks} checks.`);
}
