#!/usr/bin/env node
/**
 * verify-block6 — Echoes of Steel, Block 6: the 99 racial feats (Chapter 5),
 * the "Existing Feats" openings, Searing Light and Shield Other (Chapter 9),
 * and the three core spells a feat changes. On core 3.721.12's D32 to D35,
 * D37 and D39.
 *
 *   node tools/verify-block6.mjs   (core at $TRG_PRIME_ROOT, rulebook V1.5 at $EOS_BOOK_V15, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the rulebook, every declaration
 * against the core's own readers, the module's decisions by running them,
 * and the wiring. `runChecks(data)` is exported for mutate-block6.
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b6-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b6x-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block6.py"), BOOK, path.join(tmp, "fresh.json")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block6-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block6.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const extractCore = await load(ROOT, "tools", "content", "extract-core-block6.mjs");
  const coreDocs = (name) => readJson(path.join(DUMP, `${name}.json`));
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  const spells = readDir(path.join(ROOT, "packs-source", "eos-spells"));
  return {
    fresh: readJson(path.join(tmp, "fresh.json")),
    stored: readJson(path.join(ROOT, "tools", "content", "book-text-block6.json")),
    coreCopy: readJson(path.join(ROOT, "tools", "content", "core-spells-block6.json")),
    coreNow: clone(await extractCore.coreSpells(CORE)),
    feats: feats.filter((f) => f.flags?.[SYS]?.eosRacialFeat),
    otherFeats: feats.filter((f) => !f.flags?.[SYS]?.eosRacialFeat),
    spells: spells.filter((s) => ["searingLight", "shieldOther"].includes(s.flags?.[SYS]?.eosSpell) || s.flags?.[SYS]?.eosVariantOf),
    otherNames: ["eos-abilities", "eos-races", "eos-heritages", "eos-backgrounds", "eos-classes", "eos-spells"].flatMap((p) => readDir(path.join(ROOT, "packs-source", p)).map((d) => d.name)),
    compiled: { feats: await readPack(path.join(ROOT, "packs", "eos-feats")), spells: await readPack(path.join(ROOT, "packs", "eos-spells")) },
    auto: { ...auto },
    content: { featTitle: content.featTitle, featTraits: content.featTraits, featRaces: content.featRaces, existingFeatAccess: content.existingFeatAccess, FORMATION_FIGHTER_TEXT: content.FORMATION_FIGHTER_TEXT, NAME_FIXES: clone(content.NAME_FIXES) },
    access: clone(reg.EXISTING_FEAT_ACCESS),
    core: {
      featNames: coreDocs("feats").map((f) => f.name), abilityNames: coreDocs("abilities").map((a) => a.name), spellNames: coreDocs("spells").map((s) => s.name),
      heritageNames: readDir(path.join(ROOT, "packs-source", "eos-heritages")).map((h) => h.name),
      conditionals: await load(CORE, "module", "conditionals.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      acp: await load(CORE, "module", "armour-check-reduction.mjs"), auras: await load(CORE, "module", "creature-auras.mjs"),
      allyAuras: await load(CORE, "module", "ally-aura-effects.mjs"), tradeoffs: await load(CORE, "module", "difficulty-tradeoffs.mjs"),
      defenceDC: await load(CORE, "module", "combat", "defence-dc.mjs"), defences: await load(CORE, "module", "defences.mjs"),
      enhance: await load(CORE, "module", "weapon-enhancements.mjs"), prereq: await load(CORE, "module", "prerequisites.mjs"),
      vsTrait: await load(CORE, "module", "magic", "vs-trait-damage.mjs"), spellDamage: await load(CORE, "module", "magic", "spell-damage-bonus.mjs"),
      warp: await load(CORE, "module", "magic", "spell-warp.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      held: await load(CORE, "module", "held-items.mjs"), reactions: await load(CORE, "module", "combat", "reactions.mjs"), items: await load(CORE, "module", "items.mjs"),
      src: {
        apiFlow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8"),
        system: readJson(path.join(CORE, "system.json"))
      }
    },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")), source: read("module", "block6-automations.mjs") }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();

/** The roll each Block 6 conditional is FOR and one it is NOT for, by feat then scope start. */
const ROLLS = {
  "Celestial Fortitude|": [{ checkType: "save", traits: ["poison"] }, { checkType: "save", traits: ["fear"] }],
  "Celestial Insight|": [{ checkType: "skill", subject: "religion", actionKey: "recallKnowledge" }, { checkType: "skill", subject: "religion", actionKey: "demoralise" }],
  "Celestial Navigator|": [{ checkType: "skill", subject: "survival", actionKey: "senseDirection" }, { checkType: "skill", subject: "survival", actionKey: "track" }],
  "Imperial Command|": [{ checkType: "skill", subject: "diplomacy", actionKey: "command" }, { checkType: "skill", subject: "diplomacy", actionKey: "request" }],
  "Noble Diplomacy|": [{ checkType: "skill", subject: "diplomacy", actionKey: "request" }, { checkType: "skill", subject: "diplomacy", actionKey: "command" }],
  "Crag Jumper|": [{ checkType: "skill", subject: "athletics", actionKey: "highJump" }, { checkType: "skill", subject: "athletics", actionKey: "swim" }],
  "Giant's Endurance|Saving throws against fatigue": [{ checkType: "save", traits: ["fatigue"] }, { checkType: "save", traits: ["fear"] }],
  "Giant's Endurance|A saving throw": [{ checkType: "save", traits: ["fear"] }, { checkType: "save", traits: ["fatigue"] }],
  "Rapid Regrowth|": [{ checkType: "flat" }, { checkType: "attack" }],
  "Rooted Stance|": [{ checkType: "save" }, { checkType: "skill", subject: "athletics" }],
  "Punitive Precision|": [{ checkType: "damage" }, { checkType: "attack" }],
  "Subjugator's Grip|": [{ checkType: "attack", actionKey: "grappleAttack" }, { checkType: "attack", actionKey: "shoveAttack" }],
  "Adaptive Camouflage|": [{ checkType: "skill", subject: "stealth" }, { checkType: "skill", subject: "perception" }],
  "Archive Access|": [{ checkType: "skill", subject: "crafting" }, { checkType: "save" }],
  "Heavyframe Momentum|": [{ checkType: "attack", attackMode: "melee" }, { checkType: "attack", attackMode: "missile" }],
  "Ancestral Wisdom|": [{ checkType: "skill", subject: "culture", actionKey: "recallKnowledge" }, { checkType: "skill", subject: "culture" }],
  "Honourable Heritage|": [{ checkType: "skill", subject: "diplomacy" }, { checkType: "skill", subject: "stealth" }],
  "Resolute Mind|": [{ checkType: "save", traits: ["emotion"] }, { checkType: "save", traits: ["poison"] }],
  "Engineer's Instinct|": [{ checkType: "skill", subject: "crafting" }, { checkType: "skill", subject: "stealth" }],
  "Master's Measure|": [{ checkType: "skill", subject: "crafting" }, { checkType: "attack" }],
  "Inquisitive Mind|": [{ checkType: "skill", subject: "thievery" }, { checkType: "save" }]
};

/** Sources the trait line cannot say (the Lightwoven line, and the two Heritage feats). */
const RACES = {
  Lightwoven: "Astoriath, Human", Seraphel: "Astoriath, Human",
  "Dawn's Touch": "Lightwoven", "Divine Spark": "Lightwoven, Seraphel", "Radiant Aegis": "Lightwoven, Seraphel", "Beacon of Hope": "Lightwoven", "Light Incarnate": "Lightwoven",
  "Warded Flesh": "Seraphel", "Radiant Intercession": "Seraphel", "Angelic Retribution": "Seraphel", "Seraphic Ascendance": "Seraphel"
};
/** Innate grants: Focus (no count) or so many a day. */
const INNATE = {
  "Celestial Resonance": ["Cure (Celestial Resonance)", "1"], "Sense of the Hunter": ["Hunters Spirit", "1"], "Shield of Divinity": ["Shield Of Faith", "1"],
  "Sword of Divinity": ["Divine Favour", "1"], "Jungles Path": ["Pass Without Trace", "1"], "Wilderness Cloak": ["Concealing Terrain", "1"],
  Rockbinder: ["Entangle (Rockbinder)", "1"], "Sand Veil": ["Concealing Terrain (Sand Veil)", "3"],
  "Dawn's Touch": ["Stabilise", null], "Radiant Aegis": ["Protection", null], "Beacon of Hope": ["Heroism", null], "Light Incarnate": ["Prayer", null],
  "Warded Flesh": ["Resistance", null], "Radiant Intercession": ["Shield Other", null], "Angelic Retribution": ["Searing Light", null],
  "Seraphic Ascendance": ["Fly", null], "Nature's Ward": ["Barkskin", null], Lightwoven: ["Bless", null], Seraphel: ["Sanctuary", null]
};
const USES = { "Ancient Bloodline": "1", "Wisdom of the Ancients": "1", "Call of the Wild": "1", "Echoes of the Giants": "1", "Stone's Embrace": "1", "Ephemeral Echo": "1", "Honourable Legacy": "3", "Gunforge Resonance": "1" };

export function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; if (!cond) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ft = (n) => d.feats.find((f) => f.name === n);
  const sp = (n) => d.spells.find((s) => s.name === n);
  const fl = (doc) => doc?.flags?.[SYS] ?? {};
  const changes = (doc) => (doc?.effects ?? []).flatMap((e) => e.changes ?? []);
  const A = d.auto; const C = d.core;
  const printed = d.stored.order;

  /* 1. the book and the packs */
  ok("1.1 the stored cut is the rulebook V1.5's, word for word", same(d.fresh, d.stored));
  ok("1.2 99 racial feats, one per printed feat, none sharing a name with the core or the rest of the module", d.feats.length === 99 && printed.length === 99 && new Set(d.feats.map((f) => f.name)).size === 99 && d.feats.every((f) => !C.featNames.includes(f.name) && !C.abilityNames.includes(f.name) && !d.otherFeats.some((o) => o.name === f.name) && !d.otherNames.includes(f.name)));
  ok("1.3 each is named from the book (title case; Subroutine Override's three r's put right)", printed.every((p) => ft(d.content.NAME_FIXES[p] ?? d.content.featTitle(p))) && ft("Subroutine Override") && !ft("Subroutine Overrride") && ft("Drill Sergeant's Roar") && ft("Vokh-Tar's Directive") && ft("Master of the Unexpected"));
  const byPrinted = (p) => ft(d.content.NAME_FIXES[p] ?? d.content.featTitle(p));
  ok("1.4 each is a Racial feat of the race its trait line names (the Lightwoven line by its prerequisite)", printed.every((p) => { const f = byPrinted(p); if (!f) return false; const b = d.stored.feats[p]; const want = RACES[f.name] ?? d.content.featRaces(b.traitsLine).join(", "); return f.system.category === "Racial" && f.system.sourceRace === want && want; }));
  ok("1.5 its traits are the trait line's, less the race words", printed.every((p) => byPrinted(p)?.system.traits === d.content.featTraits(d.stored.feats[p].traitsLine)) && ft("Lightwoven")?.system.traits === "Heritage" && ft("Beastbond Discipline").system.traits === "Focus" && ft("Drill Sergeant's Roar").system.traits === "Auditory, Fear, Focus, Save");
  ok("1.6 its prerequisites are the printed line (a trailing full stop dropped)", printed.every((p) => byPrinted(p)?.system.prerequisites === String(d.stored.feats[p].prerequisites).replace(/\.$/, "").trim()) && ft("Rockbinder").system.prerequisites === "Level 5");
  ok("1.7 its description carries the book's words, flavour first, then what the module does", printed.every((p) => { const f = byPrinted(p); if (!f) return false; const b = d.stored.feats[p]; const t = strip(f.system.description); const body = p === "FORMATION FIGHTER" ? d.content.FORMATION_FIGHTER_TEXT : strip(b.text[0]); return (!b.flavour || t.includes(strip(b.flavour))) && t.includes(body) && /\S/.test(t.split(body)[1] ?? ""); }));
  ok("1.8 Formation Fighter carries Graham's corrected sentence and says so", /When adjacent to an ally, you gain a \+1-circumstance bonus to your AB & DB\./.test(strip(ft("Formation Fighter").system.description)) && !/ally who,/.test(strip(ft("Formation Fighter").system.description).split("The rule text above")[0]) && /Graham's correction/.test(ft("Formation Fighter").system.description));
  ok("1.9 the compiled feats and spells are their sources", d.feats.every((f) => { const c = d.compiled.feats.find((x) => x._id === f._id); return c && same(c.system, f.system) && same(c.flags, f.flags); }) && d.spells.every((s) => { const c = d.compiled.spells.find((x) => x._id === s._id); return c && same(c.system, s.system) && same(c.flags, s.flags); }));
  ok("1.10 innate grants: the spell, innate, by Focus or so many a day", Object.entries(INNATE).every(([n, [spell, uses]]) => { const f = ft(n); const t = fl(f); return f.system.grantedSpells === spell && t.grantInnate === true && (uses === null ? !t.grantedSpellUses : same(t.grantedSpellUses, { [spell]: uses })); }) && d.feats.filter((f) => f.system.grantedSpells).length === Object.keys(INNATE).length);
  ok("1.11 every granted spell resolves to one document (core or this pack)", Object.values(INNATE).every(([spell]) => C.spellNames.filter((n) => n === spell).length + d.spells.filter((s) => s.name === spell).length === 1));
  ok("1.12 daily uses where printed", Object.entries(USES).every(([n, u]) => ft(n).system.usesPerDay === u && ft(n).system.usesValue === Number(u)) && d.feats.filter((f) => f.system.usesPerDay).length === Object.keys(USES).length);
  ok("1.13 Nightvision and Tremorsense granted, and in the core", ["Lightwoven", "Seraphel"].every((n) => ft(n).system.grantedAbilities === "Nightvision") && ft("Echoes of the Earth").system.grantedAbilities === "Tremorsense" && C.abilityNames.includes("Nightvision") && C.abilityNames.includes("Tremorsense"));
  ok("1.14 every feat is marked as Block 6's", d.feats.every((f) => fl(f).eosRacialFeat === true));
  ok("1.15 the Scholar feats carry their figure", same(Object.fromEntries(d.feats.filter((f) => fl(f).eosScholar).map((f) => [f.name, fl(f).eosScholar.value]).sort()), { "Akindri Scholar": 1, "Bodachi Scholar": 1, "Drazhkarin Scholar": 2, "Minoth Scholar": 2, "Mithgarim Scholar": 1, "Numari Scholar": 1, "Undgar Scholar": 1 }));

  /* 2. declarations, read by the core */
  const { normaliseConditional, matchesCheck, SCOPE_AXES } = C.conditionals;
  const scaling = { classBonus: 3, level: 5, halfLevel: 2, strength: 4 };
  let conds = 0;
  for (const f of d.feats) {
    (fl(f).conditionals ?? []).forEach((raw, i) => {
      conds += 1;
      const entry = normaliseConditional(raw, { name: f.name, uuid: f._id }, i, scaling);
      ok(`2.1 ${f.name} ${i}: accepted by the core, on axes it reads`, Boolean(entry) && entry.kind === raw.kind && Object.keys(raw.when ?? {}).every((a) => a === "not" || SCOPE_AXES.includes(a)));
      const key = Object.keys(ROLLS).find((k) => { const [n, s] = k.split("|"); return n === f.name && String(raw.scope).startsWith(s); });
      ok(`2.2 ${f.name} ${i}: offered on its roll and not on another`, Boolean(key) && Boolean(entry) && matchesCheck(entry, ROLLS[key][0]) === true && matchesCheck(entry, ROLLS[key][1]) === false);
    });
  }
  ok("2.3 21 conditionals in the racial feats", conds === 21);
  ok("2.4 the racial bonuses are the core's race type; the circumstance ones circumstance", ["Celestial Fortitude", "Ancestral Wisdom", "Honourable Heritage", "Rapid Regrowth", "Rooted Stance", "Subjugator's Grip", "Adaptive Camouflage", "Archive Access", "Engineer's Instinct", "Master's Measure", "Inquisitive Mind"].every((n) => fl(ft(n)).conditionals.every((c) => c.type === "race")) && fl(ft("Heavyframe Momentum")).conditionals[0].type === "circumstance" && normaliseConditional(fl(ft("Crag Jumper")).conditionals[0], {}, 0, scaling)?.value === 4 && normaliseConditional(fl(ft("Giant's Endurance")).conditionals[0], {}, 0, scaling)?.value === 3);
  ok("2.5 the automatic advantages are automatic; the situational ones are ticked", ["Celestial Navigator", "Imperial Command", "Noble Diplomacy", "Resolute Mind"].every((n) => fl(ft(n)).conditionals.every((c) => c.auto === true && c.kind === "advantage")) && fl(ft("Celestial Insight")).conditionals[0].auto === false && ["Ancestral Wisdom", "Honourable Heritage", "Punitive Precision", "Subjugator's Grip", "Adaptive Camouflage", "Heavyframe Momentum"].every((n) => fl(ft(n)).conditionals.every((c) => c.auto === false)));
  const acpRows = (n) => C.acp.declaredAcpReductions((ft(n).effects ?? []));
  ok("2.6 Armoured Grace: -1 ACP once in medium or heavy armour, read by the core (D32)", same(C.acp.acpReductionFor(acpRows("Armoured Grace"), [{ name: "Chain", category: "medium", penalty: -3 }, { name: "Plate", category: "heavy", penalty: -6 }], {}), { amount: 1, labels: ["Armoured Grace"] }) && C.acp.acpReductionFor(acpRows("Armoured Grace"), [{ name: "Leather", category: "light", penalty: -1 }], {}).amount === 0);
  const aura = (n) => C.auras.normaliseAura(fl(ft(n)).auras[0], { id: ft(n)._id, name: n }, 0, 5);
  ok("2.7 Harmonious Aura: allies within 15 feet who can see you, +1 status on saves (D33)", aura("Harmonious Aura").kind === "ally" && aura("Harmonious Aura").radius === 15 && aura("Harmonious Aura").mustSee === true && aura("Harmonious Aura").whileConscious === false && same(aura("Harmonious Aura").allyEffect.changes.map((c) => c.key), ["system.combat.saves.fortitude.status", "system.combat.saves.reflex.status", "system.combat.saves.will.status"]) && aura("Harmonious Aura").allyEffect.changes.every((c) => c.value === "1" && c.type === "add"));
  const beacon = aura("Beacon of Hope");
  ok("2.8 Beacon of Hope: allies within 10 feet, +1 status against fear, while you are conscious (D33)", beacon.radius === 10 && beacon.whileConscious === true && beacon.mustSee === false && beacon.allyEffect.conditionals.length === 1 && matchesCheck(normaliseConditional(beacon.allyEffect.conditionals[0], {}, 0, {}), { checkType: "save", traits: ["fear"] }) && !matchesCheck(normaliseConditional(beacon.allyEffect.conditionals[0], {}, 0, {}), { checkType: "save", traits: ["poison"] }));
  const em = (statuses) => ({ id: "E", name: "A", centreFeet: { x: 0, y: 0 }, widthFeet: 5, disposition: 1, auras: [beacon], statuses, states: [] });
  ok("2.9 the core holds Beacon of Hope's aura only while its source is conscious", C.allyAuras.wantedAllyGrants({ subjects: [{ id: "S", centreFeet: { x: 5, y: 0 }, widthFeet: 5, disposition: 1, statuses: [] }], emitters: [em([])] }).get("S").length === 1 && C.allyAuras.wantedAllyGrants({ subjects: [{ id: "S", centreFeet: { x: 5, y: 0 }, widthFeet: 5, disposition: 1, statuses: [] }], emitters: [em(["unconscious"])] }).get("S").length === 0);
  const carriers = (n) => (ft(n).effects ?? []);
  ok("2.10 Imperial Grace: Command's doubling costs +1, read by the core (D37)", same(C.tradeoffs.declaredTradeoffWaivers(carriers("Imperial Grace"), "command"), { doubleTargets: { dc: 1 } }) && C.tradeoffs.resolveTradeoffs("command", { doubleTargets: 2 }, { waivers: C.tradeoffs.declaredTradeoffWaivers(carriers("Imperial Grace"), "command") }).dcIncrease === 2);
  const ng = (k) => C.tradeoffs.declaredTradeoffOptions(carriers("Noble Grace"), k);
  ok("2.11 Noble Grace: more targets on Make an Impression and Request, 1 each (D37)", ng("makeAnImpression").length === 1 && ng("request").length === 1 && ng("command").length === 0 && C.tradeoffs.resolveTradeoffs("request", { nobleGraceTarget: 2 }, { extra: ng("request") }).dcIncrease === 2);
  const rows = fl(ft("Rooted Stance")).defenceDC.map((r, i) => C.defenceDC.normaliseDefenceDC(r, { id: "x", name: "Rooted Stance" }));
  ok("2.12 Rooted Stance: the DC to Grapple, Shove or Trip you is 2 higher, read by the core", rows.every(Boolean) && rows.length === 2 && same(fl(ft("Rooted Stance")).defenceDC[0].when.actions, ["grappleAttack", "shoveAttack", "tripAttack"]) && fl(ft("Rooted Stance")).defenceDC.every((r) => r.value === 2));
  const ch = (n, key) => changes(ft(n)).filter((c) => c.key === key).map((c) => [c.mode, String(c.value)]);
  ok("2.13 the plain bonuses: Charisma, Fortitude, Perception, Initiative, base DR", same(ch("Regal Bearing", "system.attributes.charisma.racial"), [[2, "1"]]) && same(ch("Minoth Resilience", "system.combat.saves.fortitude.racial"), [[2, "1"]]) && same(ch("Minoth Vigilance", "system.skills.perception.racial"), [[2, "1"]]) && same(ch("Minoth Vigilance", "system.combat.initiative.other"), [[2, "10"]]) && same(ch("Constructed Resilience", "system.combat.naturalArmourBase.natural"), [[2, "1"]]) && changes(ft("Constructed Resilience"))[0].priority > 20);
  ok("2.14 the Scholar feats' fixed skills", same(ch("Akindri Scholar", "system.skills.occultism.racial"), [[2, "1"]]) && same(ch("Akindri Scholar", "system.skills.nature.racial"), [[2, "1"]]) && same(ch("Numari Scholar", "system.skills.religion.racial"), [[2, "1"]]) && same(ch("Undgar Scholar", "system.skills.planes.racial"), [[2, "1"]]) && same(ch("Drazhkarin Scholar", "system.skills.intimidate.racial"), [[2, "1"]]) && same(ch("Minoth Scholar", "system.skills.mentalFocus.racial"), [[2, "1"]]) && same(ch("Mithgarim Scholar", "system.skills.culture.racial"), [[2, "1"]]));
  ok("2.15 resistances: poison (Celestial Fortitude); mundane, the core's non-magical category (Mountain Resilience, ruling (a))", same(ch("Celestial Fortitude", "system.combat.resistances"), [[2, ", poison"]]) && same(ch("Mountain Resilience", "system.combat.resistances"), [[2, ", mundane"]]) && C.defences.DAMAGE_CATEGORIES.includes("mundane"));
  ok("2.16 Lightwoven and Seraphel carry the Good aligned trait", ["Lightwoven", "Seraphel"].every((n) => same(ch(n, "system.details.traits"), [[2, ", good"]])));
  const toggles = ["Dune Strider", "Frost Walker"].map((n) => ft(n).effects[0]);
  ok("2.17 Dune Strider and Frost Walker: a +5 feet speed toggle, off until switched on, read by the core", toggles.every((e) => e.disabled === true && C.statRows.declaredStatRows([{ ...e, disabled: false }]).some((r) => r.target === "speed" && Number(r.value) === 5)) && C.statRows.declaredStatRows(toggles).length === 0);
  ok("2.18 the prerequisites the core's parser cannot read are the ones the module gates", ["Minoth Charge", "Overcrank", "Resolute Mind"].every((n) => C.prereq.parsePrerequisiteClause(ft(n).system.prerequisites) === null) && C.prereq.parsePrerequisiteClause("Akindri and Bodachi heritage")?.names === undefined && C.prereq.parsePrerequisiteClause("Numari or Undgar heritage")?.names?.length === 2);
  ok("2.19 every heritage a gate or prerequisite names is in the pack", Object.values(A.EITHER_HERITAGE).flat().every((h) => C.heritageNames.some((n) => n.toLowerCase() === h.toLowerCase())) && d.feats.every((f) => (f.system.prerequisites.match(/([A-Za-z-]+) heritage/gi) ?? []).every((m) => { const n = m.replace(/ heritage/i, ""); return ["and", "or"].includes(n.toLowerCase()) || Boolean(ft(`${n} Heritage`)) || C.heritageNames.some((h) => h.toLowerCase() === n.toLowerCase()); })));

  /* 2b. the spells */
  const sl = sp("Searing Light"); const so = sp("Shield Other");
  ok("2.20 Searing Light as printed: PP 6, 2 AP, 60 feet, one creature, a spell attack of 4d8 essence, and 2d8 more against undead (the core's vs-trait packet)", sl && sl.system.ppCost === 6 && sl.system.castAP === 2 && sl.system.range === "60 feet" && sl.system.targets === "1 creature" && sl.system.category === "attack" && sl.system.damage.formula === "4d8" && sl.system.damage.type === "essence" && same(C.vsTrait.normaliseVsTraitDamage(sl.system.damage.vsTrait), { traits: ["undead"], formula: "2d8", type: "essence" }) && sl.system.tradition === "divinity, verdant" && sl.system.warps.length === 1 && sl.system.warps[0].mods.damageDice === "1d8");
  ok("2.21 Shield Other as printed: PP 4, 2 AP, 30 feet, a willing creature other than you, 1 minute (D); range warp twice (to 90 feet), duration once", so && so.system.ppCost === 4 && so.system.castAP === 2 && so.system.range === "30 feet" && /other than you/.test(so.system.targets) && so.system.duration === "1 minute (D)" && C.warp.warpMaxTimes(so.system.warps[0]) === 2 && C.warp.warpMaxTimes(so.system.warps[1]) === 1 && so.system.tradition === "arcane, divinity");
  ok("2.22 their descriptions are Chapter 9's words", ["Searing Light", "Shield Other"].every((n) => d.stored.spells[n].filter((l) => !/ PP \d+\*\*$/.test(l)).every((l) => strip(sp(n).system.description).includes(strip(l)))));
  ok("2.23 the core spells a feat changes are copied from the core as it is now", same(d.coreCopy, d.coreNow));
  const cr = sp("Cure (Celestial Resonance)"); const en = sp("Entangle (Rockbinder)"); const ct = sp("Concealing Terrain (Sand Veil)");
  const base = (n) => d.coreCopy[n].system;
  ok("2.24 Celestial Resonance's Cure: the 3 AP option only, verbal only; the rest the core's", cr.system.castAP === 3 && cr.system.apOptions.length === 1 && cr.system.apOptions[0].ap === 3 && same(cr.system.effects, base("Cure").apOptions.find((o) => o.ap === 3).effects) && same(cr.system.components, { somatic: false, verbal: true, material: false, focus: false }) && same(cr.system.warps, base("Cure").warps) && cr.system.ppCost === base("Cure").ppCost);
  ok("2.25 Rockbinder's Entangle: any ground, the core's rows and a note; the rest the core's", en.system.area === "all squares in a 20-foot-radius burst" && same(en.system.effects.slice(0, base("Entangle").effects.length), base("Entangle").effects) && /touching the ground/.test(en.system.effects.at(-1).text) && en.system.ppCost === base("Entangle").ppCost && en.system.range === base("Entangle").range);
  ok("2.26 Sand Veil's Concealing Terrain: no area warp, yourself only; the rest the core's", same(ct.system.warps, []) && same(ct.system.effects.slice(0, base("Concealing Terrain").effects.length), base("Concealing Terrain").effects) && /yourself only/.test(ct.system.effects.at(-1).text) && ct.system.ppCost === base("Concealing Terrain").ppCost);
  ok("2.27 the copies are named for their feat, and granted only by it", [[cr, "Cure", "Celestial Resonance"], [en, "Entangle", "Rockbinder"], [ct, "Concealing Terrain", "Sand Veil"]].every(([s, b, f]) => s.name === `${b} (${f})` && fl(s).eosVariantOf === b && fl(s).eosVariantFor === f && d.feats.filter((x) => x.system.grantedSpells === s.name).length === 1));

  /* 2c. the Existing Feats */
  ok("2.28 the openings are the book's list", same(d.access, d.content.existingFeatAccess(d.stored.existing)) && Object.values(d.access).flat().length === 33);
  ok("2.29 each opened feat is a core feat (the two Eldritch Arts feats aside), and each heritage limit is a heritage", Object.values(d.access).flat().every((e) => C.featNames.includes(e.name) || ["Chronal Awareness", "Chronal Echo"].includes(e.name)) && Object.values(d.access).flat().flatMap((e) => e.heritages).every((h) => C.heritageNames.includes(h)));

  /* 3. the module's decisions */
  const R = (n, facts) => A.eligibilityReason(n, facts);
  const items = (...list) => list.map(([type, name]) => ({ type, name }));
  ok("3.1 \"Str 2+\" and its kin read the score's total", R("Minoth Charge", { attributes: { strength: { total: 1 } } }) !== null && R("Minoth Charge", { attributes: { strength: { total: 2 } } }) === null && R("Overcrank", { attributes: { constitution: { total: 2 } } }) === null && R("Resolute Mind", { attributes: { wisdom: { total: 0 } } }) !== null);
  ok("3.2 \"X and Y heritage\" is either one (Graham)", R("Dune Strider", { items: items(["heritage", "Bodachi"]) }) === null && R("Dune Strider", { items: items(["heritage", "Sundrathar"]) }) === null && R("Dune Strider", { items: items(["heritage", "Akindri"]) }) !== null && R("Frost Walker", { items: items(["heritage", "Tundaroth"]) }) === null && R("Celestial Navigator", { items: items(["heritage", "Numari"]) }) !== null && R("Wisdom of the Ancients", { items: items(["heritage", "Akindri"]) }) === null);
  ok("3.3 \"Lightwoven or Seraphel\": either Heritage feat", A.LIGHT_OR_SERAPHEL.every((n) => R(n, { items: [] }) !== null && R(n, { items: items(["feat", "Seraphel"]) }) === null && R(n, { items: items(["feat", "Lightwoven"]) }) === null));
  ok("3.4 Lightwoven and Seraphel: 1st level only, and one or the other", R("Lightwoven", { level: 1, items: [] }) === null && R("Lightwoven", { level: 2, items: [] }) !== null && R("Seraphel", { level: 1, items: items(["feat", "Lightwoven"]) }) !== null && R("Lightwoven", { level: 1, items: items(["feat", "Seraphel"]) }) !== null);
  ok("3.5 proficiency with shields and bows, when the core can say", R("Clan Shield Discipline", { proficientShields: false }) !== null && R("Clan Shield Discipline", { proficientShields: true }) === null && R("Guardian's Arrow", { proficientBows: false }) !== null && R("Guardian's Arrow", {}) === null && R("Siegebreaker", {}) === null);
  ok("3.6 every gated feat is a feat of this block", A.GATED_FEATS.every((n) => ft(n)) && A.GATED_FEATS.length === 18);
  ok("3.7 a Scholar adds to the race's and heritage's specialist skills only", same(A.racialSpecialistKeys({ r1: ["giantLore"], h1: ["tundraLore"], bg: ["sailing"] }, [{ id: "r1", type: "race" }, { id: "h1", type: "heritage" }, { id: "bg", type: "background" }], { giantLore: {}, tundraLore: {}, sailing: {} }), ["giantLore", "tundraLore"]) && same(A.racialSpecialistKeys({ r1: ["gone"] }, [{ id: "r1", type: "race" }], {}), []) && same(A.scholarChanges(["a"], 2), [{ key: "system.specialistSkills.a.racial", mode: 2, value: "2", priority: 20 }]));
  ok("3.8 Ancient Bloodline's choices widen with Celestial and Godly Bloodline", same(A.bloodlineChoices([]).map((c) => c[0]), ["skill"]) && same(A.bloodlineChoices(items(["feat", "Celestial Bloodline"])).map((c) => c[0]), ["skill", "attack", "save"]) && same(A.bloodlineChoices(items(["feat", "Celestial Bloodline"], ["feat", "Godly Bloodline"])).map((c) => c[0]), ["skill", "attack", "save", "critical"]));
  const adv = A.advantageEffectFor("save", "Echoes of the Giants");
  ok("3.9 a Use lays one advantage, spent by the next such roll; the critical edge is a mark", adv.conditionals.length === 1 && adv.conditionals[0].oneShot === true && matchesCheck(normaliseConditional(adv.conditionals[0], {}, 0, {}), { checkType: "save" }) && !matchesCheck(normaliseConditional(adv.conditionals[0], {}, 0, {}), { checkType: "skill" }) && A.advantageEffectFor("critical", "Ancient Bloodline").flags[MOD].criticalEdge === "Ancient Bloodline" && A.advantageEffectFor("x", "y") === null);
  ok("3.10 Stone's Embrace: the first drop from half or more to below half", A.crossedBelowHalf(30, 14, 30) && !A.crossedBelowHalf(14, 10, 30) && !A.crossedBelowHalf(30, 15, 30) && A.crossedBelowHalf(15, 14, 30) && !A.crossedBelowHalf(10, 5, 0));
  ok("3.11 Drill Sergeant's Roar: Critical as Success, Partial as Failure (the standing rule)", ["heroic", "critical", "success"].every((g) => A.roarPenalty(g) === 0) && ["partial", "failure"].every((g) => A.roarPenalty(g) === -1) && ["fumble", "blunder"].every((g) => A.roarPenalty(g) === -2));
  const horns = { type: "weapon", name: "Horns (Minoth)", system: { natural: true } };
  const minoth = { items: items(["feat", "Minoth Charge"]) };
  ok("3.12 the horns on a Charge: one more base die; with Minoth Charge, two; not off a Charge", A.hornsDice({ charge: true, horns: true }) === 1 && A.hornsDice({ charge: true, horns: true, minothCharge: true }) === 2 && A.hornsDice({ charge: false, horns: true, minothCharge: true }) === 0 && A.hornsDice({ charge: true, horns: false }) === 0 && same(A.minothHornsEnhancement(horns, minoth, { charge: true }), { label: "Minoth Charge (horns on a Charge)", baseDice: 2 }) && A.minothHornsEnhancement(horns, minoth, {}) === null);
  const providers = [{ key: "h", fn: A.minothHornsEnhancement }, { key: "g", fn: A.giantsReachEnhancement }, { key: "m", fn: A.mightyThrowEnhancement }];
  const mith = { items: items(["feat", "Giant's Reach"], ["feat", "Mighty Throw"]) };
  const huge = { type: "weapon", name: "Huge Maul", system: { size: "huge" } };
  ok("3.13 through the core's weapon rules (D34, D35): the horns' dice on a Charge, Reach for a Huge weapon, a thrown range doubled", C.enhance.weaponEnhancementsFor(horns, { items: [] }, providers, { charge: true }).baseDice === 1 && C.enhance.weaponEnhancementsFor(horns, minoth, providers, { charge: true }).baseDice === 2 && same(C.enhance.weaponEnhancementsFor(huge, mith, providers).traits, ["Reach"]) && C.enhance.weaponEnhancementsFor({ type: "weapon", name: "Axe", system: { size: "medium" } }, mith, providers).traits.length === 0 && C.enhance.weaponEnhancementsFor(huge, mith, providers).rangeMultiplier === 2 && C.enhance.weaponEnhancementsFor(huge, { items: [] }, providers).rangeMultiplier === 1);
  ok("3.14 a bow is a bow, not a crossbow", A.isBow({ type: "weapon", name: "Longbow", system: { group: "Bow" } }) && !A.isBow({ type: "weapon", name: "Light Crossbow", system: { group: "Bow" } }) && !A.isBow({ type: "weapon", name: "Sling", system: { group: "Sling" } }));
  const boost = A.overcrankBoost(100); const rech = A.overcrankRecharge(160);
  ok("3.15 Overcrank: +10 feet for a minute, then -5 for ten, not again meanwhile", boost.flags[SYS].spellEffectEnd === 160 && boost.flags[SYS].statBonuses[0].value === 10 && rech.flags[SYS].spellEffectEnd === 760 && rech.flags[SYS].statBonuses[0].value === -5 && A.overcrankBusy([boost]) && A.overcrankBusy([rech]) && !A.overcrankBusy([]) && C.statRows.declaredStatRows([boost]).length === 1);
  const idx = [{ _id: "a", type: "spell", name: "Clarity", system: { traits: "Insight", ppCost: 4 } }, { _id: "b", type: "spell", name: "Scry", system: { traits: "Insight, Mental", ppCost: 8 } }, { _id: "c", type: "spell", name: "Fire", system: { traits: "Invocation", ppCost: 2 } }];
  ok("3.16 Wisdom of the Ancients: any Insight spell of PP below your level", same(A.wisdomSpells(idx, 5).map((e) => e._id), ["a"]) && same(A.wisdomSpells(idx, 9).map((e) => e._id), ["a", "b"]) && same(A.wisdomSpells(idx, 4), []));
  const tok = (id, x, y, disposition = 1, w = 5) => ({ id, centreFeet: { x, y }, widthFeet: w, disposition });
  ok("3.17 Formation Fighter: an ally adjacent (diagonals too), not an enemy, not further", A.adjacentAlly(tok("a", 0, 0), [tok("b", 5, 0)]) && A.adjacentAlly(tok("a", 0, 0), [tok("b", 5, 5)]) && !A.adjacentAlly(tok("a", 0, 0), [tok("b", 10, 0)]) && !A.adjacentAlly(tok("a", 0, 0), [tok("b", 5, 0, -1)]) && !A.adjacentAlly(tok("a", 0, 0), [{ ...tok("b", 5, 0), defeated: true }]) && A.adjacentAlly(tok("a", 0, 0), [tok("b", 10, 0, 1, 10)]));
  ok("3.18 Shield Other moves half, rounded down; Angelic Retribution 1d6 per 2 levels; Magic Conduit's extra AP", A.shieldOtherShare(9) === 4 && A.shieldOtherShare(1) === 0 && A.retributionDice(10) === "5d6" && A.retributionDice(1) === "1d6" && A.conduitExtraAP(1) === 2 && A.conduitExtraAP(2) === 1 && A.conduitExtraAP(3) === 0 && A.conduitExtraAP("Reaction") === 0);
  const nc = (list) => list.map((c) => normaliseConditional(c, { id: "e", name: "x", kind: "effect" }, 0, {}));
  const war = nc(A.warhornConditionals("Actor.t", "T"));
  ok("3.19 Warhorn Instinct: two one-shot rows against that creature, in one effect", war.every(Boolean) && war.every((e) => e.oneShot) && matchesCheck(war[0], { checkType: "skill", actionKey: "demoralise", targetUuid: "Actor.t" }) && !matchesCheck(war[0], { checkType: "skill", actionKey: "demoralise", targetUuid: "Actor.u" }) && matchesCheck(war[1], { checkType: "attack", attackMode: "melee", targetUuid: "Actor.t" }) && !matchesCheck(war[1], { checkType: "attack", attackMode: "missile", targetUuid: "Actor.t" }));
  const bd = nc(A.bloodDebtConditionals("Actor.t", "T"))[0];
  ok("3.20 Blood Debt: +4 base damage on the first melee hit against that creature", bd && bd.oneShot && bd.value === 4 && matchesCheck(bd, { checkType: "damage", attackMode: "melee", targetUuid: "Actor.t" }) && !matchesCheck(bd, { checkType: "damage", attackMode: "melee", targetUuid: "Actor.u" }) && !matchesCheck(bd, { checkType: "attack", attackMode: "melee", targetUuid: "Actor.t" }));
  const roar = nc(A.roarConditionals(-2))[0]; const leg = nc(A.legacyConditionals())[0]; const bb = nc(A.beastbondConditionals())[0]; const lum = nc(A.luminousConditionals())[0]; const tg = nc(A.tacticalGroundsConditionals())[0];
  ok("3.21 the Use buttons' rows are read by the core", roar?.value === -2 && matchesCheck(roar, { checkType: "attack" }) && !matchesCheck(roar, { checkType: "save" }) && leg?.value === 2 && matchesCheck(leg, { checkType: "save", traits: ["fear"] }) && bb?.oneShot && matchesCheck(bb, { checkType: "skill" }) && !matchesCheck(bb, { checkType: "save" }) && lum?.kind === "advantage" && lum.oneShot && matchesCheck(lum, { checkType: "skill", actionKey: "powerRecovery" }) && tg && tg.auto === false && matchesCheck(tg, { checkType: "attack" }));
  ok("3.22 Pulse Conduction: +2 per die on an electricity spell, read by the core", same(C.spellDamage.declaredSpellDamagePerDie([{ flags: { [SYS]: A.pulseConductionFlags() } }], { damageType: "fire", traits: ["electricity"] }).map((r) => r.perDie), [2]) && C.spellDamage.declaredSpellDamagePerDie([{ flags: { [SYS]: A.pulseConductionFlags() } }], { damageType: "fire", traits: ["fire"] }).length === 0);

  /* 4. the wiring */
  const reg = d.wiring.registration; const src = d.wiring.source; const scr = d.wiring.script;
  ok("4.1 registered: the openings, the gates, Lightwoven or Seraphel, the extra uses, the HP per level", /for \(const \[race, entries\] of Object\.entries\(EXISTING_FEAT_ACCESS\)\) api\.registerFeatAccess\("race", race,/.test(reg) && /for \(const name of GATED_FEATS\) api\.registerFeatEligibility\(name, eligibilityCheck\(name\), moduleId\);/.test(reg) && /api\.registerExclusiveFeats\("Heritage \(Lightwoven or Seraphel\)", \["Lightwoven", "Seraphel"\], moduleId\);/.test(reg) && /api\.registerExtraUses\("Celestial Bloodline", \{ ability: "Ancient Bloodline", perCopy: 1 \}, moduleId\);/.test(reg) && /api\.registerExtraUses\("Godly Bloodline", \{ ability: "Ancient Bloodline", perCopy: 1 \}, moduleId\);/.test(reg) && /api\.registerPPGrant\("Minoth Resilience", \{ perLevel: 1, stat: "hp", label: "Minoth Resilience", types: \["feat"\] \}, moduleId\);/.test(reg));
  ok("4.2 registered: the weapon rules, the damage share, the critical edge, Magic Conduit, Makeshift Genius, the Use buttons, the reactions", /api\.registerWeaponEnhancement\("eos-minoth-horns", minothHornsEnhancement, moduleId\);/.test(reg) && /api\.registerWeaponEnhancement\("eos-giants-reach", giantsReachEnhancement, moduleId\);/.test(reg) && /api\.registerWeaponEnhancement\("eos-mighty-throw", mightyThrowEnhancement, moduleId\);/.test(reg) && /api\.registerDamageShare\("eos-shield-other", wardShare, moduleId\);/.test(reg) && /api\.registerCriticalReaction\("eos-godly-bloodline", godlyBloodlineEdge, moduleId\);/.test(reg) && /api\.registerCastOption\("eos-magic-conduit-1", magicConduitOption\(1\), moduleId\);/.test(reg) && /api\.registerCastOption\("eos-magic-conduit-2", magicConduitOption\(2\), moduleId\);/.test(reg) && /api\.registerSkillActions\(\[\{ \.\.\.MAKESHIFT_ACTION/.test(reg) && /for \(const \[name, entry\] of Object\.entries\(BLOCK6_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(reg) && /for \(const \[name, run\] of Object\.entries\(B6_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);/.test(reg) && /for \(const \[key, spec\] of Object\.entries\(B6_CHECK_REACTIONS\)\) api\.registerCheckReaction\(key, spec, moduleId\);/.test(reg));
  ok("4.3 the core takes them: every register is in 3.721.13's API (and 3.721.14's)", ["registerFeatAccess", "registerFeatEligibility", "registerExclusiveFeats", "registerExtraUses", "registerPPGrant", "registerWeaponEnhancement", "registerDamageShare", "registerCriticalReaction", "registerCastOption", "registerSkillActions", "registerFeatAutomation", "registerReactionStep", "registerCheckReaction"].every((k) => new RegExp(`    ${k}:`).test(C.src.apiFlow)) && ["3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41", "3.721.42", "3.721.43", "3.721.44", "3.721.45", "3.721.46", "3.721.47", "3.721.48", "3.721.49", "3.721.50", "3.721.51", "3.721.52", "3.721.53", "3.721.54", "3.721.55", "3.721.56", "3.721.57", "3.721.58", "3.721.59", "3.721.60", "3.721.61", "3.721.62", "3.721.63", "3.721.64", "3.721.65", "3.721.66"].includes(C.src.system.version) && C.api.registerFeatEligibility("Minoth Charge", A.eligibilityCheck("Minoth Charge"), "verify-b6") === true && C.api.registerCastOption("verify-b6", A.magicConduitOption(1), "verify-b6") === true); // core list extended to 3.721.66 (17 Dec 2026)
  ok("4.4 each Use button is on a feat of this block that names it, with a hint", Object.entries(A.BLOCK6_AUTOMATIONS).every(([n, e]) => ft(n) && typeof e.use === "function" && e.hint) && Object.keys(A.BLOCK6_AUTOMATIONS).length === 23);
  ok("4.5 the reactions: before and after checks, and the steps they name", same(Object.keys(A.B6_CHECK_REACTIONS).sort(), ["eos-clan-shield", "eos-conviction-rerolls", "eos-experimental-recovery", "eos-radiant-intercession", "eos-regal-defence"]) && typeof A.B6_CHECK_REACTIONS["eos-clan-shield"].before === "function" && ["eos-conviction-rerolls", "eos-experimental-recovery", "eos-radiant-intercession", "eos-regal-defence"].every((k) => typeof A.B6_CHECK_REACTIONS[k].after === "function") && (src.match(/step: "(eos-b6-[a-z-]+)"/g) ?? []).map((s) => s.slice(7, -1)).every((s) => typeof A.B6_REACTION_STEPS[s] === "function"));
  ok("4.6 the hooks", ["createItem", "trgPrimeDailyPreparation", "preUpdateActor", "updateActor", "trgPrimeDamageApplied", "trgPrimeStrikeResolved", "trgPrimeSpellCast", "createActiveEffect", "deleteActiveEffect", "updateCombat", "updateToken"].every((h) => new RegExp(`Hooks\\.on\\("${h}",[^\\n]*B6\\(`).test(scr)) && /registerBlock6Socket\(\);/.test(scr) && /reconcileAllB6\(\)/.test(scr));
  ok("4.7 the manifest is 0.8.1 or later and needs 3.721.13 or later, in both places (0.9.0: 3.721.14)", ["0.8.1", "0.9.0", "0.9.1", "0.9.2", "0.9.3", "0.10.0", "0.10.1", "0.11.0", "0.11.1", "0.11.2", "0.12.0", "0.12.1", "0.13.0", "0.13.1", "0.13.2", "0.14.0", "0.14.1", "0.14.2", "0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4"].includes(d.wiring.manifest.version) && ["3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`const REQUIRED_SYSTEM = "${d.wiring.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}";`).test(scr));
  ok("4.8 the critical edge is spent once, and not on a deadly critical", /if \(!edge \|\| lower\(ctx\.bias\) === "advantage"\) return null;\n  await edge\.delete\(\);\n  return \{ advantage: true,/.test(src));
  ok("4.9 Shield Other: half after the defences, straight off the caster's HP (no defences, no share of its own)", /await applyDamageAndCheckDying\(caster, amount, \{ redirected: true, sourceName: label \}\);/.test(src) && /const share = shieldOtherShare\(amount - taken\);/.test(src));
  ok("4.10 Formation Fighter and Oathlocked Protocol are switched by the acting GM", /if \(want && !have\.length\) await t\.actor\.createEmbeddedDocuments\("ActiveEffect", \[formationEffect\(\)\]\);/.test(src) && /if \(!want && have\.length\) await t\.actor\.deleteEmbeddedDocuments/.test(src) && /export function reconcileFormation\(\) \{\n  if \(!isActingGM\(\) \|\| !globalThis\.canvas\?\.ready\) return;/.test(src));
  {
    // Titan's Grip (D36) and Regal Defence (D38), read by the core's own code.
    const effs = (n) => ft(n)?.effects ?? [];
    const titanFx = effs("Titan's Grip").map((e) => ({ disabled: false, flags: e.flags }));
    const regalFx = effs("Regal Defence").map((e) => ({ disabled: false, flags: e.flags }));
    const mith = { documentName: "Actor", appliedEffects: titanFx, effects: titanFx, items: [] };
    const w = (size, oneHand = false, traits = "") => ({ type: "weapon", id: size, name: size, system: { size, traits }, flags: oneHand ? { [SYS]: { oversizedOneHand: true } } : {}, parent: mith });
    ok("4.11 Titan's Grip: declared, -2; a Huge weapon one-handed and a Gargantuan one two-handed for a Large Mithgarim, at -2", same(C.held.declaredOversizedGrip(titanFx), { penalty: 2, label: "Titan's Grip" }) && C.held.itemRequiredHands(w("huge", true), "large") === 1 && C.held.itemRequiredHands(w("huge"), "large") === 2 && C.held.itemRequiredHands(w("gargantuan"), "large") === 2 && C.held.oversizedGripAttackRow(w("huge", true), "large")?.value === -2 && C.held.oversizedGripAttackRow(w("gargantuan"), "large")?.value === -2 && C.held.oversizedGripAttackRow(w("huge"), "large") === null && C.held.oversizedGripAttackRow(w("large"), "large") === null);
    ok("4.12 Titan's Grip's Use offers only weapons one size larger, not 2-Handed, not natural", same(A.titanGripCandidates([w("huge"), w("gargantuan"), w("large"), w("huge", false, "2-Handed"), { type: "weapon", system: { size: "huge", natural: true } }, { type: "armour", system: { size: "huge" } }], "large", C.items.itemSizeStep).map((x) => x.id), ["huge"]) && /await weapon\.update\(\{ \[`flags\.\$\{SYSTEM_ID\}\.\$\{OVERSIZED_ONE_HAND_FLAG\}`\]: toOne \}\);/.test(src) && /if \(handsOccupied\(others, size\) \+ 2 > 2\) return warn/.test(src));
    ok("4.13 Regal Defence: the flat-footed waiver is declared and read by the core", C.reactions.declaredFlatFootedReactions(regalFx) === "Regal Defence" && C.reactions.declaredFlatFootedReactions(effs("Armoured Grace").map((e) => ({ flags: e.flags }))) === "");
  }

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block6: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block6: OK — ${checks} checks.`);
}
