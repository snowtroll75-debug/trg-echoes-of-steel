#!/usr/bin/env node
/**
 * verify-block5 — Echoes of Steel, Block 5: the Warmage, its six class
 * abilities, and the six Warmage specialist spells (0.7.1: on core 3.721.11's
 * D29 to D31, and Off-Target counted once).
 *
 *   node tools/verify-block5.mjs   (core at $TRG_PRIME_ROOT, book at $EOS_BOOK, Grimoire at $EOS_GRIMOIRE, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the book and the Grimoire, every
 * declaration against the core's own readers (3.721.10's three seams
 * included), the module's decisions by running them, and the wiring.
 * `runChecks(data)` is exported for mutate-block5.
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
const GRIM = path.resolve(process.env.EOS_GRIMOIRE ?? path.join(ROOT, "docs", "supplied", "Echoes_of_Steel_-_Grimoire_-_Sourcebook_Format.md"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));
const SIX = ["Arcane Resolve", "Arcane Armament", "Battle Casting", "Arcane Impact", "Arcane Momentum", "Specialist Spells"];
const SPELLS = ["Arcane Brace", "Arcane Footwork", "Bastion Pulse", "Battle Calls", "Rending Shockwave", "Sundering Pulse"];

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b5-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b5x-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block5.py"), BOOK, GRIM, path.join(tmp, "fresh.json")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block5-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block5.mjs");
  const builders = await load(ROOT, "tools", "content", "builders.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const coreDocs = (name) => readJson(path.join(DUMP, `${name}.json`));
  return {
    fresh: readJson(path.join(tmp, "fresh.json")),
    stored: readJson(path.join(ROOT, "tools", "content", "book-text-block5.json")),
    grimoire: readJson(path.join(ROOT, "tools", "content", "book-text-grimoire.json")),
    classes: readDir(path.join(ROOT, "packs-source", "eos-classes")).filter((c) => c.name === "Warmage"),
    abilities: readDir(path.join(ROOT, "packs-source", "eos-abilities")).filter((a) => a.system.sourceClass === "Warmage"),
    allAbilities: readDir(path.join(ROOT, "packs-source", "eos-abilities")),
    spells: readDir(path.join(ROOT, "packs-source", "eos-spells")),
    compiled: {
      classes: await readPack(path.join(ROOT, "packs", "eos-classes")),
      abilities: await readPack(path.join(ROOT, "packs", "eos-abilities")),
      spells: await readPack(path.join(ROOT, "packs", "eos-spells"))
    },
    auto: { ...auto },
    b2: { offTargetEffect: (await load(ROOT, "module", "block2-automations.mjs")).offTargetEffect, alreadyOffTarget: (await load(ROOT, "module", "block2-automations.mjs")).alreadyOffTarget, OFF_TARGET_KEY: (await load(ROOT, "module", "block2-automations.mjs")).OFF_TARGET_KEY, OFF_TARGET: clone((await load(ROOT, "module", "basic-actions.mjs")).OFF_TARGET), source: read("module", "block2-automations.mjs") },
    content: { OFF_TARGET_CONDITIONAL: clone(content.OFF_TARGET_CONDITIONAL), BATTLE_CALLS_ID: content.BATTLE_CALLS_ID, SPELL_IDS_B5: clone(content.SPELL_IDS_B5), SPECIALIST_SPELLS_TEXT: clone(content.SPECIALIST_SPELLS_TEXT) },
    stableId: builders.stableId,
    registrations: clone(reg.CLASS_REGISTRATIONS),
    core: {
      weapons: coreDocs("weapons"), armour: coreDocs("armour"), shields: coreDocs("shields"),
      spellNames: coreDocs("spells").map((s) => s.name),
      conditionals: await load(CORE, "module", "conditionals.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      proficiency: await load(CORE, "module", "proficiency-rules.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      repertoire: await load(CORE, "module", "magic", "repertoire.mjs"),
      classCasting: await load(CORE, "module", "magic", "class-casting.mjs"),
      strikeOffer: await load(CORE, "module", "combat", "strike-secondary-offer.mjs"),
      effectKinds: await load(CORE, "module", "magic", "effect-kinds.mjs"),
      warp: await load(CORE, "module", "magic", "spell-warp.mjs"),
      conditionWarp: await load(CORE, "module", "magic", "condition-warp.mjs"),
      declared: await load(CORE, "module", "magic", "declared-effect.mjs"),
      damageReduction: await load(CORE, "module", "combat", "damage-reduction.mjs"),
      casterInArea: await load(CORE, "module", "magic", "caster-in-area.mjs"),
      emanation: await load(CORE, "module", "magic", "emanation.mjs"),
      src: {
        attack: fs.readFileSync(path.join(CORE, "module", "combat", "attack-workflow.mjs"), "utf8"),
        cast: fs.readFileSync(path.join(CORE, "module", "magic", "cast-workflow.mjs"), "utf8"),
        repertoireFlow: fs.readFileSync(path.join(CORE, "module", "magic", "repertoire-workflow.mjs"), "utf8"),
        apiFlow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8"),
        effects: fs.readFileSync(path.join(CORE, "module", "magic", "spell-effects.mjs"), "utf8"),
        traits: fs.readFileSync(path.join(CORE, "module", "traits-workflow.mjs"), "utf8"),
        dying: fs.readFileSync(path.join(CORE, "module", "combat", "dying-workflow.mjs"), "utf8"),
        reactions: fs.readFileSync(path.join(CORE, "module", "reactions", "reactions-workflow.mjs"), "utf8"),
        system: readJson(path.join(CORE, "system.json"))
      }
    },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")), source: read("module", "block5-automations.mjs") }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
const traitList = (line) => String(line ?? "").split(/\s+/).filter(Boolean).map((w) => w[0] + w.slice(1).toLowerCase()).join(", ");

export function runChecks(d) {
  let checks = 0;
  const failures = [];
  const ok = (label, condition, detail = "") => { checks += 1; if (!condition) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto;
  const flags = (doc) => doc?.flags?.[SYS] ?? {};
  const ab = (name) => d.abilities.find((x) => x.name === name);
  const sp = (name) => d.spells.find((x) => x.name === name);
  const W = d.fresh.Warmage;
  const sec = (l) => W.sections[l].join("\n\n");

  /* 1. the book, and the packs */
  ok("1.1 the stored cut is a fresh cut of the book and the Grimoire", same(d.stored, d.fresh));
  const cls = d.classes[0]; const s = cls?.system ?? {};
  ok("1.2 one Warmage class", d.classes.length === 1);
  const sameDoc = (back, doc) => Boolean(back) && back.name === doc.name && same(back.system, doc.system) && same(back.flags, doc.flags) && (back.effects ?? []).length === (doc.effects ?? []).length;
  ok("1.3 the compiled packs hold what the sources hold", d.classes.every((c) => sameDoc(d.compiled.classes.find((x) => x._id === c._id), c)) && d.abilities.every((a) => sameDoc(d.compiled.abilities.find((x) => x._id === a._id), a)) && d.spells.every((a) => sameDoc(d.compiled.spells.find((x) => x._id === a._id), a)));
  ok("1.4 class type is the book's, Adept/Martial", s.classType === sec("CLASS TYPE") && s.classType === "Adept/Martial");
  ok("1.5 Hit Points and skill points are the book's", s.hitPoints === 10 && s.skillPoints === 4 && sec("HIT POINTS") === "10 + Con per level" && sec("SKILL POINTS") === "4 + Int per level");
  ok("1.6 class skills, proficiencies and key ability scores are the book's words", s.classSkills === sec("CLASS SKILLS") && s.proficiencies === sec("PROFICIENCIES") && s.keyAbilityScores === sec("KEY ABILITY SCORES").replace(/,\s*$/, "") && same(flags(cls).minimumAbilities, { charisma: 2 }) && /Charisma \(min \+2\)/.test(s.keyAbilityScores));
  ok("1.7 the table is the book's twenty rows", W.table.length === 20 && (s.progression ?? []).length === 20 && s.progression.every((r, i) => r.level === i + 1 && same([r.bab, r.bdb, r.fortitude, r.reflex, r.will, r.bonusFeats, r.casterLevel, r.pp, r.bsb], W.table[i])));
  ok("1.8 bonus class feats at 1st and every 3 levels, as the note says", same(s.progression.map((r) => r.bonusFeats), Array.from({ length: 20 }, (_, i) => 1 + Math.floor((i + 1) / 3))) && flags(cls).bonusFeatsNote === sec("BONUS FEATS") && /3rd level and every 3 levels/.test(sec("BONUS FEATS")));
  ok("1.9 a caster: arcane, Charisma, instinctive, as the book's tradition and ability score", s.magicalTradition === "arcane" && s.magicalAbility === "charisma" && s.casterStyle === "instinctive" && /arcane/i.test(sec("MAGICAL TRADITION")) && /charisma is your magical ability score/i.test(sec("MAGICAL ABILITY SCORE")) && s.progression[0].pp > 0 && s.progression[0].casterLevel > 0);
  ok("1.10 wealth is Chapter 6's", String(s.wealth) === "1" && d.fresh.wealth.Warmage === 1 && d.registrations.Warmage?.wealth === 1);
  ok("1.11 six class abilities at 1st, each an item of this class (the book's five and the supplied Specialist Spells)", s.classAbilities === SIX.map((n) => `1: ${n}`).join(", ") && same(flags(cls).abilityLevels, Object.fromEntries(SIX.map((n) => [n, 1]))) && same(W.abilityOrder, SIX.slice(0, 5)) && SIX.every((n) => d.abilities.filter((x) => x.name === n && x.system.sourceClass === "Warmage").length === 1));
  const desc = strip(s.description);
  ok("1.12 the class description carries the book's, whole", ["DESCRIPTION", "BONUS FEATS", "MAGICAL TRADITION", "MAGICAL ABILITY SCORE"].every((l) => W.sections[l].every((p) => desc.includes(strip(p)))) && d.content.SPECIALIST_SPELLS_TEXT.every((p) => desc.includes(p)));
  for (const n of SIX.slice(0, 5)) {
    const text = strip(ab(n)?.system?.description);
    ok(`1 ${n}: the book's text, whole, and what Foundry does`, Boolean(ab(n)) && W.abilities[n].text.every((p) => text.includes(strip(p))) && /In Foundry:/.test(text));
  }
  ok("1.13 Arcane Impact carries the book's traits", ab("Arcane Impact")?.system.traits === traitList(W.abilities["Arcane Impact"].traitsLine) && /Flourish/.test(ab("Arcane Impact").system.traits));
  ok("1.14 Specialist Spells: the paragraph Graham supplied, whole", d.content.SPECIALIST_SPELLS_TEXT.every((p) => strip(ab("Specialist Spells")?.system.description).includes(p)) && /any one PP 1 Warmage Specialist Spell/.test(d.content.SPECIALIST_SPELLS_TEXT[0]));

  const G = d.fresh.specialist.spells;
  ok("1.15 six specialist spells in the Grimoire, each built once", same([...d.fresh.specialist.order].sort(), SPELLS) && SPELLS.every((n) => d.spells.filter((x) => x.name === n).length === 1));
  ok("1.16 Battle Calls keeps the id it has had since 0.1.0", d.content.BATTLE_CALLS_ID === d.stableId("spells:Battle Calls") && sp("Battle Calls")?._id === d.content.BATTLE_CALLS_ID && d.content.SPELL_IDS_B5["Battle Calls"] === d.content.BATTLE_CALLS_ID);
  ok("1.17 none of the six shadows a core spell", SPELLS.every((n) => !d.core.spellNames.includes(n)));
  const castOf = (meta) => { const m = /^Cast (R|\d+ AP) \(([^)]*)\)/.exec(meta[0] ?? ""); return m ? { ap: m[1] === "R" ? "Reaction" : Number(m[1].split(" ")[0]), somatic: /somatic/.test(m[2]), verbal: /verbal/.test(m[2]) } : null; };
  const metaField = (meta, label) => { for (const line of meta) for (const part of line.split(";")) { const t = part.trim(); if (t.startsWith(`${label} `)) return t.slice(label.length + 1).trim(); } return ""; };
  for (const n of SPELLS) {
    const g = G[n]; const doc = sp(n); const y = doc?.system ?? {}; const text = strip(y.description);
    const c = castOf(g.meta);
    ok(`1 ${n}: PP, traits and cast are the Grimoire's`, y.ppCost === g.pp && y.traits === traitList(g.traitsLine) && Boolean(c) && y.castAP === c.ap && y.components?.somatic === c.somatic && y.components?.verbal === c.verbal && !y.components?.material && !y.components?.focus);
    ok(`1 ${n}: range, area, targets, duration and save as printed`, (y.range ?? "") === metaField(g.meta, "Range") && (y.area ?? "") === metaField(g.meta, "Area") && (y.targets ?? "") === metaField(g.meta, "Targets") && (y.duration ?? "") === metaField(g.meta, "Duration") && (y.defence ?? "") === metaField(g.meta, "Saving Throw") && (y.baseDamage ?? "") === metaField(g.meta, "Base Damage"));
    ok(`1 ${n}: a Warmage specialist spell, arcane, not innate`, y.specialist === true && y.specialistClass === "Warmage" && y.tradition === "arcane" && !y.innate && /Warmage/.test(y.traits));
    ok(`1 ${n}: the Grimoire's text, outcomes and warps, whole`, Boolean(doc) && g.text.every((p) => text.includes(strip(p))) && Object.values(g.outcomes).every((o) => text.includes(strip(o))) && g.warps.every((w) => text.includes(strip(w.text))) && /In Foundry:/.test(text) && strip(d.grimoire[n]).length > 0 && text.startsWith(strip(d.grimoire[n]).slice(0, 40)));
    ok(`1 ${n}: one warp row per printed warp, at its price and words`, (y.warps ?? []).length === g.warps.length && y.warps.every((w, i) => w.ppCost === g.warps[i].pp && w.text === g.warps[i].text.replace(/\.$/, "")));
  }
  ok("1.18 the 1st-level pick has four PP 1 spells to offer", SPELLS.filter((n) => G[n].pp === 1).length === 4 && G["Bastion Pulse"].pp === 7 && G["Rending Shockwave"].pp === 7);
  ok("1.19 Rending Shockwave: 6d6 force, as the text says", same([sp("Rending Shockwave")?.system.damage?.formula, sp("Rending Shockwave")?.system.damage?.type], ["6d6", "force"]) && /6d6 force damage/.test(G["Rending Shockwave"].text.join(" ")));

  /* 2. the declarations, through the core's own readers */
  const R = d.core.repertoire;
  const rule = R.repertoireTraitRule(cls);
  ok("2.1 the three schools reach the core's repertoire rule (D26)", same(rule, ["alteration", "invocation", "warding"]) && same(A.WARMAGE_SCHOOLS, ["Alteration", "Invocation", "Warding"]) && same(flags(cls).repertoire?.traitsAny, [...A.WARMAGE_SCHOOLS]) && A.WARMAGE_SCHOOLS.every((t) => sec("MAGICAL TRADITION").includes(t)));
  const pickable = (traits, pp = 2, firstPick = true) => R.repertoirePickEligible({ tradition: "arcane", category: "attack", ppCost: pp, traits }, { tradition: "arcane", category: "", firstPick, casterLevel: 5, traitsAny: rule });
  ok("2.2 the pick admits a spell of any of the three, and no other", pickable("Invocation, Fire") && pickable("Alteration") && pickable(["Warding"]) && !pickable("Evocation, Fire") && !pickable("") && R.repertoirePickEligible({ tradition: "arcane", category: "attack", ppCost: 2, traits: "Fire" }, { tradition: "arcane", firstPick: true, traitsAny: null }));
  const sched = R.repertoireSchedule(cls);
  ok("2.2b the repertoire schedule is the book's: two PP 2 picks at 1st, one at 3rd and every two levels, a swap at 5th and every two", same([1, 2, 3, 4, 5, 7, 20].map((l) => R.repertoirePickCount(l, sched)), [2, 2, 3, 3, 4, 5, 11]) && same([4, 5, 6, 7, 19].map((l) => R.repertoireSwapCount(l, sched)), [0, 1, 1, 2, 8]) && R.REPERTOIRE_FIRST_PICK_PP === 2 && /any two PP 2 Arcane spells/.test(sec("MAGICAL TRADITION")) && /At 3rd level and then every two levels thereafter/.test(sec("MAGICAL TRADITION")) && /At 5th level and then every two levels thereafter, you may swap/.test(sec("MAGICAL TRADITION")));
  ok("2.3 the label names the schools", R.repertoireTraitLabel(rule) === "of the Alteration, Invocation or Warding school");
  ok("2.4 the pick and the swap pass the traits and the rule", (d.core.src.repertoireFlow.match(/traitsAny/g) ?? []).length >= 4 && /system\.traits/.test(d.core.src.repertoireFlow));
  const CC = d.core.classCasting;
  const decls = CC.declaredClassCasting(d.abilities.filter((a) => flags(a).classCasting));
  ok("2.5 Battle Casting is one declaration the core reads (D27)", decls.length === 1 && same(decls[0], { class: "warmage", label: "Battle Casting", armourAllowed: ["light", "medium"], defensiveDcAdd: 2, defensiveNeedsFocus: true }) && same(flags(ab("Battle Casting")).classCasting, { ...A.BATTLE_CASTING, armourAllowed: [...A.BATTLE_CASTING.armourAllowed] }));
  const rules = (o) => CC.classCastingRules(decls, { className: "Warmage", ...o });
  ok("2.6 for a Warmage spell: light and medium armour allowed, heavy still prohibited", same(rules({ classSpell: true }).armourAllowed, ["light", "medium"]) && CC.piecesStillProhibited([{ category: "Light" }, { category: "Medium" }, { category: "Heavy", name: "Plate" }], rules({ classSpell: true }).armourAllowed).length === 1 && /Heavy armour remains prohibited/.test(W.abilities["Battle Casting"].text.join(" ")));
  ok("2.7 Defensive Casting +2, only with the Armament in hand", same(rules({ classSpell: true, focusInHand: true }).defensive, { dcAdd: 2, label: "Battle Casting" }) && rules({ classSpell: true, focusInHand: false }).defensive === null && /increased by only \+2 instead of becoming Very Hard \(\+5\)/.test(W.abilities["Battle Casting"].text.join(" ")));
  ok("2.8 nothing for a spell not cast through the class", same(rules({ classSpell: false, focusInHand: true }), { armourAllowed: [], armourLabel: "", defensive: null }) && same(CC.classCastingRules(decls, { className: "Wizard", classSpell: true, focusInHand: true }).armourAllowed, []));
  const spellDoc = (o, f = {}) => ({ system: { specialist: false, specialistClass: "", innate: false, ...o }, flags: { [SYS]: f } });
  ok("2.9 a Warmage spell: a repertoire pick by the class, or a Warmage specialist spell however learnt (ruled W5-18)", CC.isClassSpell(sp("Sundering Pulse"), "Warmage") && CC.isClassSpell(spellDoc({}, { repertoirePick: true, grantedBy: { sourceName: "Warmage" } }), "Warmage") && !CC.isClassSpell(spellDoc({}, { repertoirePick: true, grantedBy: { sourceName: "Wizard" } }), "Warmage") && !CC.isClassSpell(spellDoc({ innate: true, specialist: true, specialistClass: "Warmage" }), "Warmage") && !CC.isClassSpell(spellDoc({}, { grantedBy: { sourceName: "Specialist Spell" } }), "Warmage") && CC.isClassSpell(spellDoc({ specialist: true, specialistClass: "Warmage" }, { grantedBy: { sourceName: "Specialist Spell" } }), "Warmage"));
  ok("2.10 the cast reads the declarations, the armour allowance and the cheaper Defensive Casting", /classCastingRules\(/.test(d.core.src.cast) && /cheaperDefensive\(/.test(d.core.src.cast) && /isClassSpell\(/.test(d.core.src.cast) && same(CC.cheaperDefensive({ dcAdd: 5 }, { dcAdd: 2 }), { dcAdd: 2 }) && same(CC.cheaperDefensive(null, { dcAdd: 2 }), { dcAdd: 2 }));
  ok("2.11 Arcane Resolve: +1 conviction", flags(ab("Arcane Resolve")).convictionPool === 1 && /Conviction Pool and maximum Conviction Points by 1/.test(W.abilities["Arcane Resolve"].text.join(" ")));
  ok("2.12 the other abilities carry no rules of their own the core would apply twice", ["Arcane Armament", "Arcane Impact", "Arcane Momentum", "Specialist Spells"].every((n) => !flags(ab(n)).conditionals && !flags(ab(n)).statBonuses && !flags(ab(n)).classCasting && !flags(ab(n)).convictionPool));

  // proficiency, through the core's own route
  d.core.api.registerClass("Warmage", clone(d.registrations.Warmage ?? {}), "verify-b5");
  const profile = d.core.proficiency.proficiencyProfile({ items: [cls], effects: [], system: { identity: {} } });
  const prof = (item) => Boolean(item) && d.core.proficiency.isProficientWith(profile, item);
  const weapon = (c) => d.core.weapons.find((w) => String(w.system.category).toLowerCase() === c);
  const armourOf = (c) => d.core.armour.find((a) => a.system.category === c); const shield = (re) => d.core.shields.find((x) => re.test(x.name));
  ok("2.13 Warmage: simple and martial weapons, light and medium armour, shields but not the tower", prof(weapon("simple")) && prof(weapon("martial")) && !prof(weapon("exotic")) && prof(armourOf("Light")) && prof(armourOf("Medium")) && !prof(armourOf("Heavy")) && prof(shield(/Buckler/)) && prof(shield(/Heavy/)) && !prof(shield(/Tower/)));

  // the spells' rows, through the core
  const kinds = d.core.effectKinds.HANDLED_EFFECT_KINDS;
  ok("2.14 every row is a kind the core handles", d.spells.every((x) => (x.system.effects ?? []).every((e) => kinds.includes(e.kind))));
  const sundering = sp("Sundering Pulse");
  const { normaliseConditional, matchesCheck } = d.core.conditionals;
  const entry = (raw) => (raw ? normaliseConditional(raw, { name: "x", uuid: "x" }, 0, {}) : null);
  const DE = d.core.declared;
  const offRow = sundering.system.effects[0];
  const offSpec = DE.normaliseDeclaredEffect(offRow, { spellName: "Sundering Pulse" });
  ok("2.15 Sundering Pulse lays Off-Target as the core's declared effect, on a failure or fumble, once", offRow.kind === "declare" && offRow.label === "Off-Target" && offRow.noStack === true && offRow.text === "−2 to all attack rolls" && DE.declaredCastLine(offSpec) === "−2 to all attack rolls" && same(offRow.onSave, ["failure", "fumble"]) && Boolean(offSpec) && offSpec.key === d.b2.OFF_TARGET_KEY && !d.allAbilities.some((a) => a.name === "Off-Target"));
  const offE = entry(offSpec?.flags?.conditionals?.[0]);
  ok("2.16 Off-Target: −2 on every attack roll, nothing else (page 54), the same conditional Dirty Trick lays", offSpec?.flags?.conditionals?.length === 1 && offE?.value === -2 && matchesCheck(offE, { checkType: "attack", attackForm: "weapon" }) && matchesCheck(offE, { checkType: "attack", attackForm: "unarmed" }) && !matchesCheck(offE, { checkType: "save", subject: "reflex" }) && !matchesCheck(offE, { checkType: "skill" }) && same(offSpec.flags.conditionals, d.b2.OFF_TARGET.flags.conditionals) && same(d.content.OFF_TARGET_CONDITIONAL, d.b2.OFF_TARGET.flags.conditionals[0]));
  const dirty = d.b2.offTargetEffect("until the end of their next turn", null);
  ok("2.16b Off-Target counts once (ruled 4 December 2026): Sundering Pulse is refused on a creature Dirty Trick made Off-Target, and Dirty Trick on one already Off-Target", DE.declaredAlreadyOn([dirty], offSpec) === true && DE.declaredAlreadyOn([{ flags: { [SYS]: DE.declaredEffectData(offSpec).flags[SYS] } }], offSpec) === true && DE.declaredAlreadyOn([], offSpec) === false && d.b2.alreadyOffTarget([{ flags: { [SYS]: DE.declaredEffectData(offSpec).flags[SYS] } }]) === true && d.b2.alreadyOffTarget([dirty]) === true && d.b2.alreadyOffTarget([{ ...dirty, disabled: true }]) === false && d.b2.alreadyOffTarget([]) === false && /if \(chosen\.effect && alreadyOffTarget\(target\.effects\)\) \{/.test(d.b2.source));
  // Arcane Brace through the core's damage reduction (D29)
  const brace = sp("Arcane Brace"); const braceRow = brace.system.effects[0];
  const braceSpec = DE.normaliseDeclaredEffect(braceRow, { spellName: "Arcane Brace" });
  const DRC = d.core.damageReduction;
  ok("2.16c Arcane Brace declares the core's one-blow reduction on its caster: 4, for the round", braceRow.kind === "declare" && braceRow.target === "self" && braceRow.rounds === 1 && same(braceSpec?.flags?.damageReduction, { amount: 4, label: "Arcane Brace" }) && /Reduce the HP damage from the triggering attack by 4, after all normal damage mitigation but before applying temporary HP/.test(G["Arcane Brace"].text.join(" ")));
  ok("2.16d the reduction comes off after the defences, before temporary HP, and the carrier is spent", same(DRC.damageReductionSplit(DRC.normaliseDamageReduction(braceSpec.flags.damageReduction), 9), { reduced: 4, remaining: 5, spent: true }) && DRC.reductionCarrier([{ flags: { [SYS]: DE.declaredEffectData(braceSpec).flags[SYS] } }])?.record.amount === 4 && d.core.src.dying.indexOf("reductionCarrier(actor?.effects") < d.core.src.dying.indexOf("const absorbed = await spendTemporaryHP(actor, incoming);"));
  ok("2.16e its warp: +2 a purchase, as many as you like, through the core's bonus warp", same(brace.system.warps[0].mods, { bonusValue: 2 }) && brace.system.warps[0].maxTimes === "unlimited" && d.core.warp.warpMaxTimes(brace.system.warps[0]) === Infinity && d.core.warp.aggregateWarpSelection(brace.system.warps, { "warp-0": 3 }).mods.bonusValue === 6 && /amount: spec\.flags\.damageReduction\.amount \+ Math\.trunc\(warpBonus\)/.test(d.core.src.effects) && /increase the damage reduction by 2/.test(G["Arcane Brace"].warps[0].text));
  ok("2.16f and it says the attack's other effects stand", brace.system.effects[1]?.kind === "note" && /does not prevent any critical injury/.test(brace.system.effects[1].text));
  const W5 = d.core.warp; const CW = d.core.conditionWarp;
  const mods = (name, form) => W5.aggregateWarpSelection(sp(name).system.warps, form);
  const sunderMods = mods("Sundering Pulse", { "warp-0": 1 });
  const applies = (m, pp) => sundering.system.effects.map((e) => CW.rowAppliesToCast(e, m, pp));
  ok("2.17 Sundering Pulse unwarped: Off-Target on a failure or fumble, Stunned 1 on a fumble", same(applies({}, 1), [true, true, false, false]) && same(sundering.system.effects.filter((e) => e.kind === "condition").map((e) => [e.condition, e.value, e.onSave]), [["stunned", 1, ["fumble"]], ["stunned", 1, ["failure"]], ["stunned", 2, ["fumble"]]]));
  ok("2.18 Sundering Pulse with the +4 warp: Stunned 1 on a failure, 2 on a fumble, bought once", sunderMods.ppSpent === 4 && same(sunderMods.mods.unlocks, ["sunderingStun"]) && same(applies(sunderMods.mods, 5), [true, false, true, true]) && W5.warpMaxTimes(sundering.system.warps[0]) === 1 && /select once/.test(G["Sundering Pulse"].warps[0].text));
  const bastion = sp("Bastion Pulse");
  const bm = mods("Bastion Pulse", { "warp-0": 2, "warp-1": 1, "warp-2": 1 }).mods;
  ok("2.19 Bastion Pulse: 10 temporary HP and +1 status to DB, to the targets", same(bastion.system.effects, [{ kind: "tempHP", target: "targets", formula: "10" }, { kind: "bonus", target: "targets", slot: "defence", bonusType: "status", value: 1, freezeMembership: true }]) && /10 temporary HP and a \+1-status bonus to DB/.test(G["Bastion Pulse"].text.join(" ")));
  ok("2.20 Bastion Pulse's warps: +5 temporary HP each, +1 DB to +3 at most, +5 feet to 30 at most", bm.tempHPBonus === 10 && bm.bonusValue === 1 && bm.bonusMax === 3 && bm.areaGrowth === 5 && bm.areaMax === 30 && same(W5.warpedEmanationEffects(bastion.system.effects, mods("Bastion Pulse", { "warp-1": 5 }).mods)[1].value, 3) && same(W5.warpedEmanationEffects(bastion.system.effects, mods("Bastion Pulse", { "warp-1": 1 }).mods)[1].value, 2) && W5.warpMaxTimes(bastion.system.warps[2], bastion.system.area) === 3 && /tempHPBonus/.test(d.core.src.effects));
  ok("2.20d Bastion Pulse's DB warp is two purchases, +1 to +3 (D31)", bastion.system.warps[1].maxTimes === 2 && W5.warpMaxTimes(bastion.system.warps[1]) === 2 && W5.warpedEmanationEffects(bastion.system.effects, mods("Bastion Pulse", { "warp-1": 2 }).mods)[1].value === 3);
  ok("2.20e Bastion Pulse's members keep the bonus when they leave (D30)", bastion.system.effects[1].freezeMembership === true && d.core.emanation.membershipFrozen(null, bastion.system.effects.filter((e) => e.kind === "bonus")) === true && d.core.emanation.membershipFrozen(null, sp("Rending Shockwave").system.effects) === false && /may subsequently leave it without losing the benefits/.test(G["Bastion Pulse"].text.join(" ")));
  // who each area catches, through the core's own rules
  const members = (spell) => d.core.emanation.emanationMembers({ centreFeet: { x: 0, y: 0 }, radiusFeet: 15, casterDisposition: 1, mode: spell.system.areaTargeting, subjects: [{ id: "me", centreFeet: { x: 0, y: 0 }, disposition: 1 }, { id: "ally", centreFeet: { x: 10, y: 0 }, disposition: 1 }, { id: "foe", centreFeet: { x: 0, y: 10 }, disposition: -1 }, { id: "far", centreFeet: { x: 30, y: 0 }, disposition: 1 }] });
  ok("2.20b Bastion Pulse reaches you and your allies in the area, not a foe (\"you and willing allies\")", same(members(bastion), ["me", "ally"]) && !d.core.casterInArea.areaSparesCaster({ centredOnCaster: true, defence: bastion.system.defence, category: bastion.system.category }));
  ok("2.20c Rending Shockwave reaches every other creature in the area, and spares you (\"all other creatures\"; ruled 2 October 2026)", same(members(sp("Rending Shockwave")), ["me", "ally", "foe"]) && d.core.casterInArea.areaSparesCaster({ centredOnCaster: true, defence: sp("Rending Shockwave").system.defence, category: sp("Rending Shockwave").system.category }) && /all other creatures/.test(sp("Rending Shockwave").system.targets));
  const rend = sp("Rending Shockwave"); const rm = mods("Rending Shockwave", { "warp-0": 2, "warp-1": 1 });
  ok("2.21 Rending Shockwave: pushed 5 feet on a failure, 10 and prone on a fumble; +1d6 and +5 feet per warp", same(rend.system.effects.filter((e) => e.kind === "forcedMove").map((e) => [e.feet, e.direction, e.onSave]), [[5, "away", ["failure"]], [10, "away", ["fumble"]]]) && same(rend.system.effects.filter((e) => e.kind === "condition").map((e) => [e.condition, e.onSave]), [["prone", ["fumble"]]]) && rm.mods.damageDice === "2d6" && rm.mods.areaGrowth === 5 && rm.ppSpent === 4 && /case "forcedMove"/.test(d.core.src.effects));
  ok("2.22 Battle Calls' +2 PP warp is one more target, through the core", mods("Battle Calls", { "warp-0": 2 }).mods.extraTargets === 2);
  ok("2.23 the module's own warps are bought as often as the page allows (D31) and read off the PP paid", sp("Arcane Footwork").system.warps[0].maxTimes === "unlimited" && W5.warpMaxTimes(sp("Arcane Footwork").system.warps[0]) === Infinity && mods("Arcane Footwork", { "warp-0": 2 }).ppSpent === 4 && A.footworkFeet({ castPP: 1 + 4, speed: 30 }) === 20 && sp("Battle Calls").system.warps[1].maxTimes === 2 && W5.warpMaxTimes(sp("Battle Calls").system.warps[1]) === 2 && same(A.battleCallsWarps({ castPP: 1 + 8, targets: 2 }), { extra: 0, steps: 2, bonus: 3, speed: 15, allowed: 2 }));

  // Arcane Impact through the core's strike offer (D28)
  const packets = d.core.strikeOffer.offeredSecondaryPackets(A.arcaneImpactAnswer(3));
  ok("2.24 Arcane Impact's answer is one magical force packet the Strike's secondary loop takes", packets.length === 1 && packets[0].dice === "3d6" && packets[0].type === "force" && packets[0].mundane === false && packets[0].offered === true && /Arcane Impact/.test(packets[0].label) && d.core.strikeOffer.offeredSecondaryPackets(A.arcaneImpactAnswer(0)).length === 0);
  ok("2.25 the core asks the offers only once HP damage has landed, and not in stasis", d.core.strikeOffer.strikeOffersAsked({ taken: 4 }) && !d.core.strikeOffer.strikeOffersAsked({ taken: 0 }) && !d.core.strikeOffer.strikeOffersAsked({ taken: 4, damageCase: "stasis" }) && /registeredStrikeSecondaryOffers\(\)/.test(d.core.src.attack) && /\.\.\.offeredPackets/.test(d.core.src.attack));
  ok("2.26 the core's registers take what the module registers", ["registerStrikeSecondaryOffer", "registerCastRefusal", "registerSpecialistAccess", "registerFeatAutomation"].every((k) => new RegExp(`${k}:`).test(d.core.src.apiFlow)) && ["3.721.12", "3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41", "3.721.42", "3.721.43", "3.721.44", "3.721.45", "3.721.46", "3.721.47", "3.721.48", "3.721.49", "3.721.50", "3.721.51", "3.721.52", "3.721.53", "3.721.54", "3.721.55", "3.721.56", "3.721.57", "3.721.58", "3.721.59", "3.721.60", "3.721.61", "3.721.62", "3.721.63", "3.721.64", "3.721.65", "3.721.66"].includes(d.core.src.system.version)); // core list extended to 3.721.66 (17 Dec 2026)

  /* 3. the decisions */
  ok("3.1 a Warmage specialist spell", A.isWarmageSpecialist(sp("Arcane Brace")) && A.isWarmageSpecialist({ system: { specialist: true, specialistClass: "Wizard, Warmage" } }) && !A.isWarmageSpecialist({ system: { specialist: true, specialistClass: "Wizard" } }) && !A.isWarmageSpecialist({ system: { specialist: false, specialistClass: "Warmage" } }) && same([...A.WARMAGE_SPECIALIST_SPELLS], SPELLS));
  ok("3.2 the 1st-level pick: the four PP 1 spells, less any known", same(A.firstPickOptions(d.spells, []).map((x) => x.name).sort(), ["Arcane Brace", "Arcane Footwork", "Battle Calls", "Sundering Pulse"]) && same(A.firstPickOptions(d.spells, ["battle calls"]).map((x) => x.name).sort(), ["Arcane Brace", "Arcane Footwork", "Sundering Pulse"]) && A.FIRST_PICK_PP === 1);
  ok("3.3 Arcane Impact: up to class bonus − 1, never more than the PP left", A.arcaneImpactCap({ classBonus: 3, pp: 9 }) === 2 && A.arcaneImpactCap({ classBonus: 5, pp: 2 }) === 2 && A.arcaneImpactCap({ classBonus: 1, pp: 9 }) === 0 && A.arcaneImpactCap({}) === 0 && /up to your class bonus -1/.test(W.abilities["Arcane Impact"].text.join(" ")));
  ok("3.4 Arcane Impact is offered after a weapon Strike's HP damage, with a PP to spend", A.arcaneImpactOffered({ hasAbility: true, attackForm: "weapon", damageTaken: 3, cap: 1 }) && !A.arcaneImpactOffered({ hasAbility: true, attackForm: "unarmed", damageTaken: 3, cap: 1 }) && !A.arcaneImpactOffered({ hasAbility: true, attackForm: "natural", damageTaken: 3, cap: 1 }) && !A.arcaneImpactOffered({ hasAbility: true, attackForm: "weapon", damageTaken: 0, cap: 1 }) && !A.arcaneImpactOffered({ hasAbility: true, attackForm: "weapon", damageTaken: 3, cap: 0 }) && !A.arcaneImpactOffered({ attackForm: "weapon", damageTaken: 3, cap: 1 }));
  ok("3.5 1d6 force per PP", same(A.arcaneImpactAnswer(2).packets, [{ dice: "2d6", type: "force", label: "Arcane Impact" }]) && A.arcaneImpactAnswer(0) === null && A.arcaneImpactAnswer(-1) === null && /For every 1 PP expended, the attack inflicts an additional 1d6 force damage/.test(W.abilities["Arcane Impact"].text.join(" ")));
  ok("3.6 Momentum, weapon half: a weapon Strike that inflicts HP damage", A.momentumFromStrike({ hasAbility: true, attackForm: "weapon", damageTaken: 1 }) && !A.momentumFromStrike({ hasAbility: true, attackForm: "unarmed", damageTaken: 5 }) && !A.momentumFromStrike({ hasAbility: true, attackForm: "weapon", damageTaken: 0 }) && !A.momentumFromStrike({ attackForm: "weapon", damageTaken: 5 }));
  const MC = (o) => A.momentumFromCast({ hasAbility: true, degree: "success", classSpell: true, ppCost: 1, ...o });
  ok("3.7 Momentum, spell half: a Warmage spell of PP 1 or more cast with a Success or better", MC({}) && MC({ degree: "heroic" }) && MC({ degree: "Critical" }) && !MC({ degree: "partial" }) && !MC({ degree: "failure" }) && !MC({ ppCost: 0 }) && !MC({ classSpell: false }) && !MC({ innate: true }) && !MC({ itemCast: true }) && !MC({ hasAbility: false }) && /PP cost of at least 1/.test(W.abilities["Arcane Momentum"].text.join(" ")));
  const ms = A.momentumSpellEffect(); const mw = A.momentumWeaponEffect();
  const msE = entry(ms.flags[SYS].conditionals[0]); const mwE = entry(mw.flags[SYS].conditionals[0]);
  ok("3.8 Momentum's spell bonus: +1 circumstance on the next Cast a Spell check, held once", msE.value === 1 && msE.type === "circumstance" && ms.flags[SYS].conditionals[0].oneShot === true && matchesCheck(msE, { checkType: "cast" }) && matchesCheck(msE, { checkType: "spellcraft" }) && !matchesCheck(msE, { checkType: "attack", attackForm: "weapon" }) && ms.flags[SYS].refreshKey === "eos-arcane-momentum-spell");
  ok("3.9 Momentum's weapon bonus: +1 circumstance on the next weapon attack roll, held once", mwE.value === 1 && mwE.type === "circumstance" && mw.flags[SYS].conditionals[0].oneShot === true && matchesCheck(mwE, { checkType: "attack", attackForm: "weapon" }) && !matchesCheck(mwE, { checkType: "attack", attackForm: "unarmed" }) && !matchesCheck(mwE, { checkType: "cast" }) && mw.flags[SYS].refreshKey === "eos-arcane-momentum-weapon" && /each bonus can only be held once and does not stack with itself/.test(W.abilities["Arcane Momentum"].text.join(" ")));
  ok("3.10 warps read off the PP paid", A.warpsBought(5, 1, 2) === 2 && A.warpsBought(4, 1, 2) === 1 && A.warpsBought(1, 1, 2) === 0 && A.warpsBought(0, 1, 2) === 0 && A.warpsBought(9, 1, 0) === 0);
  ok("3.11 Arcane Footwork: 10 feet, +5 per +2 PP, never past your Speed", A.footworkFeet({ castPP: 1, speed: 30 }) === 10 && A.footworkFeet({ castPP: 3, speed: 30 }) === 15 && A.footworkFeet({ castPP: 9, speed: 20 }) === 20 && A.footworkFeet({ castPP: 1, speed: 0 }) === 10 && /You cannot move further than your current Speed/.test(G["Arcane Footwork"].text.join(" ")));
  const BW = A.battleCallsWarps;
  ok("3.12 Battle Calls: two allies, +1 per +2 PP; +1 and +5 feet per +4 PP, to +3 and +15 feet", same(BW({ castPP: 1, targets: 2 }), { extra: 0, steps: 0, bonus: 1, speed: 5, allowed: 2 }) && same(BW({ castPP: 3, targets: 3 }), { extra: 1, steps: 0, bonus: 1, speed: 5, allowed: 3 }) && same(BW({ castPP: 5, targets: 2 }), { extra: 0, steps: 1, bonus: 2, speed: 10, allowed: 2 }) && same(BW({ castPP: 13, targets: 2 }), { extra: 0, steps: 2, bonus: 3, speed: 15, allowed: 2 }) && same(BW({ castPP: 7, targets: 3 }), { extra: 1, steps: 1, bonus: 2, speed: 10, allowed: 3 }));
  const { declaredStatRows, statRowValue } = d.core.statRows;
  const adv = A.battleCallEffect("advance", { bonus: 2, speed: 10 }); const grd = A.battleCallEffect("guard", { bonus: 2, speed: 10 }); const stk = A.battleCallEffect("strike", { bonus: 2, speed: 10 });
  const advRows = declaredStatRows([{ flags: adv.flags }]); const grdRows = declaredStatRows([{ flags: grd.flags }]); const stkE = entry(stk.flags[SYS].conditionals[0]);
  ok("3.13 Advance: a status bonus to Speed, through the core's stat rows", advRows.length === 1 && advRows[0].target === "speed" && advRows[0].type === "status" && statRowValue(advRows[0], {}) === 10);
  ok("3.14 Guard: a status bonus to DB", grdRows.length === 1 && grdRows[0].target === "defence" && grdRows[0].type === "status" && statRowValue(grdRows[0], {}) === 2);
  ok("3.15 Strike: a status bonus to the next weapon attack roll, gone after it", stkE.value === 2 && stkE.type === "status" && stk.flags[SYS].conditionals[0].oneShot === true && matchesCheck(stkE, { checkType: "attack", attackForm: "weapon" }) && !matchesCheck(stkE, { checkType: "attack", attackForm: "natural" }) && /this benefit ends after that roll/.test(G["Battle Calls"].text.join(" ")));
  ok("3.16 one Battle Calls at a time, whoever cast it", [adv, grd, stk].every((e) => e.flags[SYS].refreshKey === "eos-battle-calls") && A.battleCallEffect("other") === null && /only one Battle Calls spell at a time/.test(G["Battle Calls"].text.join(" ")));
  const log = [{ targetUuid: "Actor.t", damage: 5, round: 3, turn: 1, at: 100 }, { targetUuid: "Actor.u", damage: 0, round: 3, turn: 1, at: 100 }];
  ok("3.17 Sundering Pulse needs HP damage on that creature with a weapon Strike this turn", A.struckThisTurn(log, { targetUuid: "Actor.t", combat: { round: 3, turn: 1 } }) && !A.struckThisTurn(log, { targetUuid: "Actor.t", combat: { round: 3, turn: 2 } }) && !A.struckThisTurn(log, { targetUuid: "Actor.t", combat: { round: 4, turn: 1 } }) && !A.struckThisTurn(log, { targetUuid: "Actor.u", combat: { round: 3, turn: 1 } }) && !A.struckThisTurn(log, { targetUuid: "Actor.v", combat: { round: 3, turn: 1 } }) && A.struckThisTurn(log, { targetUuid: "Actor.t", worldTime: 104 }) && !A.struckThisTurn(log, { targetUuid: "Actor.t", worldTime: 107 }) && !A.struckThisTurn([], { targetUuid: "Actor.t" }));
  ok("3.18 the Armament is the casting focus, in hand only while equipped", same(A.armamentFocus({ chosen: true, equipped: true }), { focusCasting: true, focusReady: true }) && same(A.armamentFocus({ chosen: true, equipped: false }), { focusCasting: true, focusReady: false }) && same(A.armamentFocus({}), { focusCasting: true, focusReady: false }));
  ok("3.19 the Invested trait is added once and only the module's is taken back", same(A.withInvested("Agile, Finesse"), { traits: "Agile, Finesse, Invested", added: true }) && same(A.withInvested("Invested, Agile"), { traits: "Invested, Agile", added: false }) && same(A.withInvested(""), { traits: "Invested", added: true }) && A.withoutInvested("Agile, Invested") === "Agile" && A.withoutInvested("invested") === "" && A.armamentMark({ flags: { [MOD]: { arcaneArmament: { addedTrait: true } } } })?.addedTrait === true && A.armamentMark({}) === null && /The weapon gains the Invested trait/.test(W.abilities["Arcane Armament"].text.join(" ")));
  ok("3.19b found live (0.7.2): a dash is how a weapon says it has no traits, and the line is given back as it was", same(A.withInvested("-"), { traits: "Invested", added: true }) && same(A.withInvested("—"), { traits: "Invested", added: true }) && same(A.withInvested("-, Agile"), { traits: "Agile, Invested", added: true }) && A.withoutInvested("Invested", "-") === "-" && A.withoutInvested("Agile, Invested", "Agile") === "Agile" && A.withoutInvested("Agile, Invested") === "Agile" && /traitsBefore = String\(weapon\.system\?\.traits \?\? ""\)/.test(d.wiring.source) && /withoutInvested\(weapon\.system\?\.traits, mark\.traitsBefore\)/.test(d.wiring.source));
  ok("3.19c found live (0.7.2): an unspent Arcane Brace ends with the turn in progress, through the core's turn-end clock, or six seconds on", same(A.braceExpiry({ combatantUuid: "Actor.a", worldTime: 50 }), { "flags.trg-prime.endsAtTurnEndOf": { of: "Actor.a", castTurn: "" } }) && same(A.braceExpiry({ worldTime: 50 }), { "flags.trg-prime.spellEffect": true, "flags.trg-prime.spellEffectEnd": 56 }) && /const stamp = braceExpiry\(\{ combatantUuid: combat\?\.combatant\?\.actor\?\.uuid \?\? "", worldTime: worldTime\(\) \}\);/.test(d.wiring.source) && /e\.flags\?\.\[SYSTEM_ID\]\?\.declaredKey === "arcane brace"/.test(d.wiring.source) && /await actor\.updateEmbeddedDocuments\("ActiveEffect", left\.map\(\(e\) => \(\{ _id: e\.id, \.\.\.stamp \}\)\)\);/.test(d.wiring.source) && DE.normaliseDeclaredEffect(sp("Arcane Brace").system.effects[0], {}).key === "arcane brace");
  ok("3.20 the Specialist Spell feat offers a Warmage the six, and no one else", A.warmageSpecialistAccess({ items: [{ type: "class", name: "Warmage" }] }, sp("Bastion Pulse")) && !A.warmageSpecialistAccess({ items: [{ type: "class", name: "Wizard" }] }, sp("Bastion Pulse")) && !A.warmageSpecialistAccess({ items: [{ type: "class", name: "Warmage" }] }, { system: { specialist: true, specialistClass: "Wizard" } }));

  /* 4. the wiring */
  const src = d.wiring.source; const w = d.wiring;
  ok("4.1 the three Use buttons, each on the ability that names it", same(Object.keys(A.BLOCK5_AUTOMATIONS).sort(), ["Arcane Armament", "Arcane Impact", "Specialist Spells"]) && Object.values(A.BLOCK5_AUTOMATIONS).every((e) => typeof e.use === "function" && e.hint) && ["Arcane Armament", "Arcane Impact", "Specialist Spells"].every((n) => flags(ab(n)).eosAutomation) && d.core.api.queueFeatAutomation("Arcane Armament", A.BLOCK5_AUTOMATIONS["Arcane Armament"], "verify-b5") === true);
  ok("4.2 registered with the core: the automations, the strike offer, the cast refusal, the specialist access", /for \(const \[name, entry\] of Object\.entries\(BLOCK5_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(w.registration) && /api\.registerStrikeSecondaryOffer\("eos-arcane-impact", arcaneImpactOffer, moduleId\);/.test(w.registration) && /api\.registerCastRefusal\("eos-sundering-pulse", sunderingPulseRefusal, moduleId\);/.test(w.registration) && /api\.registerSpecialistAccess\("eos-warmage-specialists", warmageSpecialistAccess, moduleId\);/.test(w.registration));
  ok("4.3 the hooks: items, daily preparation, strikes and casts", ["createItem", "updateItem", "deleteItem"].every((h) => new RegExp(`Hooks\\.on\\("${h}", \\(item\\) => \\{ onItemChangedB5\\(item\\)`).test(w.script)) && /Hooks\.on\("trgPrimeDailyPreparation", \(ctx\) => \{ onDailyPreparationB5\(ctx\)/.test(w.script) && /Hooks\.on\("trgPrimeStrikeResolved", \(ctx\) => \{ onStrikeResolvedB5\(ctx\)/.test(w.script) && /Hooks\.on\("trgPrimeSpellCast", \(ctx\) => \{ onSpellCastB5\(ctx\)/.test(w.script));
  ok("4.4 Arcane Impact spends its PP and is once a turn, through the core's Flourish record", /const \{ traitGate, recordTraitUsage \} = await core\("traits-workflow\.mjs"\);/.test(src) && /if \(!traitGate\(actor, act, "Arcane Impact"\)\) return null;/.test(src) && /await actor\.update\(\{ "system\.resources\.pp\.value": pp - n \}\);\n  await recordTraitUsage\(actor, act\);/.test(src) && /export function traitGate/.test(d.core.src.traits) && /export async function recordTraitUsage|export function recordTraitUsage/.test(d.core.src.traits));
  ok("4.5 the Armament is invested and marked, and the focus follows it", /"system\.invested": true/.test(src) && /\[`flags\.\$\{MODULE_ID\}\.arcaneArmament`\]: \{ addedTrait: added, traitsBefore, setInvested, at: worldTime\(\) \}/.test(src) && /await actor\.update\(\{ "system\.magic\.focusCasting": want\.focusCasting, "system\.magic\.focusReady": want\.focusReady \}\);/.test(src) && /isProficientWith\(profile, i\)/.test(src));
  ok("4.6 Momentum's spell half asks the core whether the spell is the Warmage's", /const \{ isClassSpell \} = await core\("magic\/class-casting\.mjs"\);/.test(src) && /classSpell: lower\(className\) === lower\(WARMAGE\) && isClassSpell\(spell, className\)/.test(src));
  ok("4.7 Footwork arms the core's move, without provoking", /await helpers\(\)\.armMove\(actor, \{ maxFeet: feet, speedKey: "land", provokes: false,/.test(src));
  ok("4.8 Sundering Pulse reads the core's strike log", /actor\?\.getFlag\?\.\(SYSTEM_ID, "strikeLog"\)/.test(src) && /strikeLog/.test(d.core.src.attack));
  ok("4.9 the manifest is 0.7.2 or later and needs 3.721.11 or later (0.8.x: 3.721.12 and later)", ["0.7.2", "0.8.0", "0.8.1", "0.9.0", "0.9.1", "0.9.2", "0.9.3", "0.10.0", "0.10.1", "0.11.0", "0.11.1", "0.11.2", "0.12.0", "0.12.1", "0.13.0", "0.13.1", "0.13.2", "0.14.0", "0.14.1", "0.14.2", "0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4"].includes(w.manifest.version) && ["3.721.11", "3.721.12", "3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(w.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`const REQUIRED_SYSTEM = "${w.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}";`).test(w.script));
  ok("4.10 Arcane Brace is offered when a weapon attack hits a creature that knows it and has a PP", A.braceOffered({ type: "attack", succeeded: true, weaponUuid: "Item.w", knowsSpell: true, pp: 1 }) && !A.braceOffered({ type: "attack", succeeded: false, weaponUuid: "Item.w", knowsSpell: true, pp: 1 }) && !A.braceOffered({ type: "attack", succeeded: true, weaponUuid: "", knowsSpell: true, pp: 1 }) && !A.braceOffered({ type: "save", succeeded: true, weaponUuid: "Item.w", knowsSpell: true, pp: 1 }) && !A.braceOffered({ type: "attack", succeeded: true, weaponUuid: "Item.w", knowsSpell: false, pp: 1 }) && !A.braceOffered({ type: "attack", succeeded: true, weaponUuid: "Item.w", knowsSpell: true, pp: 0 }) && A.ownSpell([{ type: "spell", flags: { [SYS]: { eosSpell: "arcaneBrace" } } }], "arcaneBrace") !== null && A.ownSpell([{ type: "feat", flags: { [SYS]: { eosSpell: "arcaneBrace" } } }], "arcaneBrace") === null && /weaponUuid: String\(check\.weaponUuid \?\? ""\)/.test(d.core.src.reactions));
  ok("4.11 it is cast through the core, with the reaction and preset targets, on the defender's client, after Perfect Parry and Blade Diversion", /const out = await helpers\(\)\.castSpell\(actor, spell, \{ reaction: \{ presetTargets: true \} \}\);/.test(src) && /step: "eos-arcane-brace"/.test(src) && /for \(const \[name, run\] of Object\.entries\(B5_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);\n  api\.registerCheckReaction\("eos-arcane-brace", B5_CHECK_REACTIONS\["eos-arcane-brace"\], moduleId\);/.test(w.registration) && w.registration.indexOf('"eos-perfect-parry"]) api.registerCheckReaction') < w.registration.indexOf('api.registerCheckReaction("eos-arcane-brace"') && typeof A.B5_CHECK_REACTIONS["eos-arcane-brace"].after === "function" && typeof A.B5_REACTION_STEPS["eos-arcane-brace"] === "function");

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block5: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block5: OK — ${checks} checks.`);
}
