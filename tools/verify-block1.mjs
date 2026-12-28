#!/usr/bin/env node
/**
 * verify-block1 — Echoes of Steel, Block 1 (Chapter 2): races, heritages,
 * racial abilities, backgrounds, the feats backgrounds grant, Battle Calls.
 *
 *   node tools/verify-block1.mjs                 (core at ../trpg-prime or $TRG_PRIME_ROOT)
 *
 * What it checks, and against what:
 *   1. the packs: declared, compiled, the LevelDB read back equals packs-source;
 *   2. the book: every item carries its book text whole, and every printed
 *      number (ability modifiers, size, speed, skills, wealth) is the item's;
 *   3. the core's PACKS: every granted name resolves to exactly one document;
 *   4. the core's CODE: every conditional is read by the core's own
 *      normaliser and matched by its own matcher against the roll it is for
 *      (and refused on one it is not for); the statBonuses row lands in the
 *      DB pool; the registrations run through the real module API;
 *   5. the module's own decisions (Combat Hardened's armour test).
 *
 * `runChecks(data)` is exported so mutate-block1.mjs can run the same
 * checks over deliberately broken data.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";
import { md } from "./content/markdown.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { pooledSpeedChanges } = await import(pathToFileURL(path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "module/block1-automations.mjs")));
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "work", "trpg-prime"));
const SYS = "trg-prime";

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

/** Read a LevelDB pack from a throwaway copy (never opens the original, so no LOCK is left). */
async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-pack-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = new Map(); const effects = [];
  for await (const [key, value] of db.iterator()) {
    if (key.startsWith("!items!")) docs.set(value._id, value);
    else if (key.startsWith("!items.effects!")) effects.push([key.split("!")[2].split(".")[0], value]);
  }
  await db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  return { docs, effects };
}

export async function loadData() {
  const manifest = readJson(path.join(ROOT, "module.json"));
  const source = {};
  for (const p of manifest.packs) source[p.name] = readDir(path.join(ROOT, "packs-source", p.name));
  const compiled = {};
  for (const p of manifest.packs) compiled[p.name] = await readPack(path.join(ROOT, p.path));
  const core = {};
  for (const name of ["abilities", "feats", "spells", "companions", "races", "heritages", "backgrounds"]) {
    core[name] = Array.from((await readPack(path.join(CORE, "packs", name))).docs.values()).map((d) => d.name);
  }
  const lib = {
    conditionals: await import(pathToFileURL(path.join(CORE, "module/conditionals.mjs"))),
    api: await import(pathToFileURL(path.join(CORE, "module/module-api.mjs"))),
    statRows: await import(pathToFileURL(path.join(CORE, "module/stat-rows.mjs"))),
    racialPP: await import(pathToFileURL(path.join(CORE, "module/racial-pp.mjs"))),
    languages: await import(pathToFileURL(path.join(CORE, "module/languages.mjs"))),
    skills: (await import(pathToFileURL(path.join(CORE, "module/config.mjs")).href).catch(() => null))
  };
  return {
    manifest, source, compiled, core, lib,
    coreVersion: readJson(path.join(CORE, "system.json")).version,
    text: readJson(path.join(ROOT, "tools/content/book-text.json")),
    grimoire: readJson(path.join(ROOT, "tools/content/book-text-grimoire.json")),
    registration: await import(pathToFileURL(path.join(ROOT, "module/registration.mjs"))),
    automations: await import(pathToFileURL(path.join(ROOT, "module/block1-automations.mjs")))
  };
}

const ATTR = { str: "strength", dex: "dexterity", con: "constitution", int: "intelligence", wis: "wisdom", cha: "charisma" };
const SKILL = { "acrobatics": "acrobatics", "athletics": "athletics", "climbing": "climbing", "crafting": "crafting", "culture": "culture", "deception": "deception", "diplomacy": "diplomacy", "handle animal": "handleAnimal", "intimidate": "intimidate", "mental focus": "mentalFocus", "nature": "nature", "perception": "perception", "sense motive": "senseMotive", "stealth": "stealth", "survival": "survival" };
const HERITAGE_RACE = {
  Akindri: "Astoriath", Bodachi: "Astoriath", Numari: "Astoriath", Undgar: "Astoriath",
  Ashmarcher: "Drazhkarin", Blackiron: "Drazhkarin", Greathorned: "Drazhkarin", Skuldiran: "Drazhkarin", "Vokh-tar": "Drazhkarin",
  Gunwright: "Kyraxi", Ironvow: "Kyraxi", Phantomline: "Kyraxi", Voltcore: "Kyraxi", Warborn: "Kyraxi",
  Aelori: "Minoth", Quaerelin: "Minoth", Sileth: "Minoth", Taurin: "Minoth",
  Jungaliath: "Mithgarim", Montarim: "Mithgarim", Sundrathar: "Mithgarim", Tundaroth: "Mithgarim"
};
/** Effect keys this block may write: each has a precedent in the core's own packs or Inner Tempest's. */
// 0.8.0 (Block 6): the racial feats' save and Initiative rows (the core's `racial` and `other` slots).
const KNOWN_KEYS = [/^system\.combat\.saves\.(fortitude|reflex|will)\.(racial|status)$/, /^system\.combat\.initiative\.(other|class)$/, /^system\.attributes\.\w+\.racial$/, /^system\.identity\.size$/, /^system\.combat\.movement\.land(\.base)?$/, /^system\.skills\.\w+\.(racial|class)$/,
  /^system\.combat\.(deathState|resistances|immunities)$/, /^system\.details\.traits$/, /^system\.resources\.hp\.other$/, /^system\.combat\.naturalArmourBase\.natural$/];

/** The roll each conditional is FOR and one it is NOT for, by item then label+scope start. */
const ROLLS = {
  "Iron Discipline|Saving throws against fear": [{ checkType: "save", traits: ["fear"] }, { checkType: "save", traits: ["poison"] }],
  "Iron Discipline|Saving throws against a charm": [{ checkType: "save", traits: ["mental"] }, { checkType: "save", traits: ["emotion"] }],
  "Giant's Resilience|": [{ checkType: "save", traits: ["poison"] }, { checkType: "save", traits: ["fear"] }],
  "Greathorned|": [{ checkType: "skill", subject: "handleAnimal" }, { checkType: "skill", subject: "nature" }],
  "Vokh-tar|": [{ checkType: "spellcraft" }, { checkType: "skill", subject: "mentalFocus" }],
  "Gunwright|": [{ checkType: "skill", subject: "crafting" }, { checkType: "skill", subject: "stealth" }],
  "Ironvow|": [{ checkType: "save", traits: ["emotion"] }, { checkType: "save", traits: ["fear"] }],
  "Quaerelin|": [{ checkType: "skill", subject: "athletics", actionKey: "swim" }, { checkType: "skill", subject: "athletics", actionKey: "climb" }],
  "Taurin|": [{ checkType: "skill", subject: "handleAnimal" }, { checkType: "save" }],
  "Tactical Advantage|": [{ checkType: "attack" }, { checkType: "skill", subject: "stealth" }],
  "Rock Climber|": [{ checkType: "skill", subject: "climbing", actionKey: "climb" }, { checkType: "skill", subject: "climbing", actionKey: "balance" }],
  "Sand Walker|": [{ checkType: "skill", subject: "survival" }, { checkType: "skill", subject: "nature" }],
  "Siege Savant|": [{ checkType: "skill", subject: "crafting" }, { checkType: "attack" }],
  "Mounted Archer|": [{ checkType: "attack" }, { checkType: "save" }],
  "Pathfinder's Instinct|": [{ checkType: "skill", subject: "survival", actionKey: "track" }, { checkType: "skill", subject: "survival", actionKey: "subsist" }]
};

export function runChecks(data) {
  const { manifest, source, compiled, core, lib, text, grimoire, registration, automations } = data;
  let passed = 0; const failures = [];
  const ok = (cond, label) => { if (cond) passed += 1; else failures.push(label); };
  const eq = (a, b, label) => ok(JSON.stringify(a) === JSON.stringify(b), `${label}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
  const byName = (pack, name) => source[pack].filter((d) => d.name === name);
  const one = (pack, name) => { const hits = byName(pack, name); ok(hits.length === 1, `${pack}: exactly one "${name}" (found ${hits.length})`); return hits[0]; };
  const changesOf = (doc) => (doc?.effects ?? []).flatMap((e) => e.disabled ? [] : e.changes ?? []);
  const sum = (doc, key) => changesOf(doc).filter((c) => c.key === key).reduce((n, c) => n + Number(c.value), 0);
  const condOf = (doc) => doc?.flags?.[SYS]?.conditionals ?? [];

  /* 1. packs */
  eq(manifest.id, "trg-echoes-of-steel", "module id");
  ok(/^\d+\.\d+\.\d+$/.test(manifest.version), "module version is x.y.z");
  eq(manifest.packs.map((p) => p.name).sort(), ["eos-abilities", "eos-ammunition", "eos-armour", "eos-backgrounds", "eos-classes", "eos-companions", "eos-feats", "eos-firearms", "eos-gear", "eos-heritages", "eos-races", "eos-runes", "eos-shields", "eos-siege-weapons", "eos-specific-items", "eos-spells", "eos-weapons", "eos-wondrous"], "declared packs");
  // 0.7.0 (Block 5): the Warmage and its six class abilities; the six Warmage specialist spells (Battle Calls among them). 0.7.1: Off-Target is a declared effect, not an ability.
  // 0.8.0: Block 6's racial feats and spells are verify-block6's, and are left out of these counts.
  // 0.9.0: Block 7's class feats are verify-block7's too, bar the two Block 1 built for its backgrounds (their documents kept).
  const laterBlock = (d) => Boolean(d.flags?.[SYS]?.eosRacialFeat || d.flags?.[SYS]?.eosVariantOf || ["searingLight", "shieldOther", "armourLock", "bulwarkLine", "concussiveWave", "graspOfSteel", "interposingVeil", "rivenGround", "siegehammer", "steadfastHeart"].includes(d.flags?.[SYS]?.eosSpell)
    || (d.flags?.[SYS]?.eosClassFeat && !["Frenzied Attack", "Guarding"].includes(d.name))
    // 0.10.0: Block 7b's Strongbow is verify-block7b's.
    || d.flags?.[SYS]?.eosGeneralFeat
    // 0.11.0: Block 8a's archetypes and the abilities they grant are verify-block8's.
    || d.flags?.[SYS]?.eosArchetype || d.flags?.[SYS]?.eosGranted
    // 0.15.0: Block 10b's firearm feats and Trick Shot are verify-block10b's.
    || d.flags?.[SYS]?.eosBlock10b
    // 0.18.0: Block 12a's mass combat feats are verify-block12a's.
    || d.flags?.[SYS]?.eosMassCombat
    // 0.19.0: Block 12b's siege weapons are verify-block12b's.
    || d.flags?.["trg-echoes-of-steel"]?.siege
    // 0.19.1: Graham's Ballista Bolts, in the siege pack, are verify-block12b's.
    || d.flags?.["trg-echoes-of-steel"]?.ballistaBolts
    // 0.20.0: Block 13's general feats are verify-block13's.
    || d.flags?.[SYS]?.eosBlock === "13");
  const counts = { "eos-races": 5, "eos-heritages": 22, "eos-backgrounds": 14, "eos-abilities": 44, "eos-classes": 5, "eos-feats": 13, "eos-spells": 6, "eos-companions": 1,
    // 0.14.0: Block 10a's four gear packs, whose contents are verify-block10a's.
    "eos-weapons": 31, "eos-armour": 15, "eos-shields": 5, "eos-gear": 12,
    // 0.15.0: Block 10b's firearms and their ammunition and propellant, whose contents are verify-block10b's.
    "eos-firearms": 10, "eos-ammunition": 12, "eos-runes": 34, "eos-wondrous": 31,
    // 0.17.0: Block 11b's specific items, whose contents are verify-block11b's.
    "eos-specific-items": 12,
    // 0.19.0: Block 12b's siege weapons, whose contents are verify-block12b's.
    "eos-siege-weapons": 0 };
  // 0.15.0: the firearms are a pack of their own beside the weapons, and extend the same core pack.
  const EXTENDS = { "eos-firearms": "weapons", "eos-siege-weapons": "gear" };
  const ids = new Set();
  for (const p of manifest.packs) {
    ok(p.system === SYS && p.type === "Item" && p.flags?.[SYS]?.extends === (EXTENDS[p.name] ?? p.name.replace("eos-", "")), `${p.name}: Item pack of trg-prime extending its core pack`);
    eq(source[p.name].filter((d) => !laterBlock(d)).length, counts[p.name], `${p.name}: document count`);
    eq(Array.from(compiled[p.name].docs.values()).filter((d) => !laterBlock(d)).length, counts[p.name], `${p.name}: compiled document count`);
    ok(fs.existsSync(path.join(ROOT, p.path, "CURRENT")), `${p.name}: a compiled LevelDB (CURRENT present)`);
    for (const doc of source[p.name]) {
      ok(/^[A-Za-z0-9]{16}$/.test(doc._id) && !ids.has(doc._id), `${p.name}/${doc.name}: a unique 16-character id`); ids.add(doc._id);
      const back = compiled[p.name].docs.get(doc._id);
      ok(Boolean(back) && back.name === doc.name && JSON.stringify(back.system) === JSON.stringify(doc.system) && JSON.stringify(back.flags) === JSON.stringify(doc.flags), `${p.name}/${doc.name}: the compiled document equals its source`);
      const effBack = compiled[p.name].effects.filter(([owner]) => owner === doc._id).length;
      eq(effBack, (doc.effects ?? []).length, `${p.name}/${doc.name}: compiled effect count`);
      // Gear is in the core's own shape, which has no source field (0.14.0), as weapons and spells have none.
      if (!["weapon", "spell", "armour", "shield", "gear", "ammunition"].includes(doc.type)) eq(doc.system.source, "Echoes of Steel", `${p.name}/${doc.name}: source`);
      for (const c of (doc.effects ?? []).flatMap((e) => e.changes ?? [])) ok(KNOWN_KEYS.some((re) => re.test(c.key)), `${p.name}/${doc.name}: effect key ${c.key} is one the system is known to read`);
    }
  }

  /* 2. the book: races */
  for (const [name, raw] of Object.entries(text.mechanics)) {
    const doc = one("eos-races", name); if (!doc) continue;
    ok(doc.system.description.includes(md(text.races[name])) && doc.system.description.includes(md(raw)), `${name}: carries its book text whole`);
    const mods = /\*\*Ability Modifiers\*\*\s*([^;*\n]+)/.exec(raw)[1].trim();
    eq(doc.system.abilityModifiers, mods, `${name}: ability modifiers as printed`);
    for (const part of mods.split(",")) { const [, a, v] = /([A-Za-z]{3})\s*([+-]\d+)/.exec(part); eq(sum(doc, `system.attributes.${ATTR[a.toLowerCase()]}.racial`), Number(v), `${name}: ${a} ${v} applied`); }
    const size = /\*\*Size:\*\*\s*(\w+)/.exec(raw)[1].toLowerCase(); const speed = Number(/\*\*Speed:\*\*\s*(\d+)/.exec(raw)[1]);
    const ch = changesOf(doc);
    eq(ch.find((c) => c.key === "system.identity.size")?.value, size, `${name}: size`);
    eq(Number(ch.find((c) => /^system\.combat\.movement\.land/.test(c.key) && c.mode === 5)?.value), speed, `${name}: speed`);
    const ds = /\*\*Death State:\*\*\s*\+(\d+)/.exec(raw); eq(sum(doc, "system.combat.deathState"), ds ? Number(ds[1]) : 0, `${name}: Death State`);
    const hp = /\*\*Hit Points:\*\*\s*\+(\d+)/.exec(raw); eq(sum(doc, "system.resources.hp.other"), hp ? Number(hp[1]) : 0, `${name}: Hit Points`);
    const pp = /\*\*Power Points:\*\*\s*\+?(-?\d+)/.exec(raw); eq(Number(registration.RACIAL_PP[name] ?? 0), pp ? Number(pp[1]) : 0, `${name}: racial Power Points registered`);
    const coreLang = /\*\*Core Languages:\*\*\s*([^*\n]+)/.exec(raw)[1].trim(); eq(doc.system.coreLanguages, coreLang, `${name}: core languages`);
    const printedAbilities = Object.keys(text.abilities).filter((k) => k.endsWith(`(${name})`) && !/Heritage \(/.test(k)).map((k) => k.replace(` (${name})`, ""));
    eq(doc.system.racialAbilities.split(",").map((s) => s.trim()).sort(), printedAbilities.sort(), `${name}: racial abilities as printed`);
    const spec = Array.from(raw.matchAll(/gain (?:the )?(.+?) (?:as (?:a )?)?specialist skills?/g))[0][1].replace(/ and /g, ", ");
    eq(doc.system.specialistSkills, spec, `${name}: specialist skills`);
  }
  eq(one("eos-races", "Minoth")?.system.grantedWeapons, "Horns (Minoth)", "Minoth: the horns' natural attack is granted by the race");
  const horns = one("eos-companions", "Horns (Minoth)");
  ok(horns?.system.damage === "1d8" && horns?.system.damageType === "bludgeoning" && horns?.system.size === "medium" && horns?.system.natural === true, "Minoth Horns: a Medium slam (1d8 bludgeoning), natural");

  /* 2. the book: abilities */
  for (const [key, raw] of Object.entries(text.abilities)) {
    const [, n, r] = /^(.+) \((\w+)\)$/.exec(key);
    if (/Heritage$/.test(n) || n === "Darkvision" || n === "Nightvision") continue;
    const doc = one("eos-abilities", n); if (!doc) continue;
    ok(doc.system.description.includes(md(raw)), `${n}: carries its book text whole`);
    eq(doc.system.sourceRace, r, `${n}: source race`);
  }
  eq(one("eos-abilities", "Ancestral Guidance")?.flags?.[SYS]?.convictionPool, 1, "Ancestral Guidance: +1 conviction declared");
  eq(sum(one("eos-abilities", "Precise Crafting"), "system.skills.crafting.racial"), 1, "Precise Crafting: +1 racial Crafting");
  eq(changesOf(one("eos-abilities", "Reinforced Frame")).find((c) => c.key === "system.combat.naturalArmourBase.natural")?.value, "1", "Reinforced Frame: Base DR 1");
  const lc = changesOf(one("eos-abilities", "Living Construct"));
  for (const word of ["sleep", "disease", "poison"]) ok(lc.some((c) => c.key === "system.combat.immunities" && c.value.split(",").map((s) => s.trim()).includes(word)), `Living Construct: immune to ${word}`);
  ok(lc.some((c) => c.key === "system.details.traits" && /construct/.test(c.value)), "Living Construct: the Construct trait");

  /* 2. the book: heritages */
  eq(Object.keys(text.heritages).sort(), source["eos-heritages"].map((d) => d.name).sort(), "heritages: the book's twenty-two, no more");
  for (const [name, raw] of Object.entries(text.heritages)) {
    const doc = one("eos-heritages", name); if (!doc) continue;
    ok(doc.system.description.includes(md(raw)), `${name}: carries its book text whole`);
    eq(doc.system.sourceRace, HERITAGE_RACE[name], `${name}: source race`);
    for (const m of raw.matchAll(/\+(\d)\s*racial bonus to (?:all )?([A-Z][A-Za-z ]+?)(?: skill)? checks/g)) {
      for (const label of m[2].split(/ and | & /).map((s) => s.trim().toLowerCase())) {
        if (!SKILL[label]) continue; // "Swim (Athletics)", "Crafting & Create": checked by name below
        eq(sum(doc, `system.skills.${SKILL[label]}.racial`), Number(m[1]), `${name}: +${m[1]} racial ${label}`);
      }
    }
    for (const m of raw.matchAll(/\+1 racial bonus to (Constitution|Wisdom|Dexterity)|\+1 (Dexterity)/g)) eq(sum(doc, `system.attributes.${(m[1] ?? m[2]).toLowerCase()}.racial`), 1, `${name}: +1 racial ${m[1] ?? m[2]}`);
    for (const m of raw.matchAll(/(?:gain|gain the|gain either) ([A-Z][a-z]+ Lore|Sailing)(?: specialist skill| as an additional)/g)) ok(doc.system.specialistSkills.split(",").map((s) => s.trim()).includes(m[1]), `${name}: the ${m[1]} specialist skill`);
    for (const m of raw.matchAll(/(Fire|Cold) Resistance|resistance to (electricity)/g)) ok(changesOf(doc).some((c) => c.key === "system.combat.resistances" && c.value.includes((m[1] ?? m[2]).toLowerCase())), `${name}: resistance to ${(m[1] ?? m[2]).toLowerCase()}`);
    const spell = /cast ([A-Z][A-Za-z ]+?) as an innate spell|gain the ([A-Z][A-Za-z ]+?) specialist spell/.exec(raw);
    if (spell) {
      const printed = (spell[1] ?? spell[2]);
      eq(doc.system.grantedSpells.toLowerCase(), printed.toLowerCase(), `${name}: grants ${printed}`);
      ok(doc.flags?.[SYS]?.grantInnate === true, `${name}: its spell is granted innate (and so takes Focus by the core's rule)`);
    } else if (name !== "Taurin") eq(doc.system.grantedSpells, "", `${name}: grants no spell`);
  }
  eq(sum(one("eos-heritages", "Undgar"), "system.skills.crafting.racial"), 2, "Undgar: +2 racial Crafting");
  eq(sum(one("eos-heritages", "Blackiron"), "system.skills.intimidate.racial"), 1, "Blackiron: +1 racial Intimidate");
  eq(sum(one("eos-heritages", "Warborn"), "system.attributes.strength.racial") + sum(one("eos-heritages", "Warborn"), "system.attributes.constitution.racial"), 2, "Warborn: a further Str +1 and Con +1");
  eq(sum(one("eos-heritages", "Aelori"), "system.combat.movement.land.base"), 5, "Aelori: +5 ft Speed");
  // THE POOLED KEY (0.21.1; Graham, 11 December 2026): since TRG Prime 3.412.0 a Speed is a pool at
  // movement.<speed>.base. A bare movement.<speed> override replaces the whole pool, discarding its status,
  // item, circumstance and other bonuses, and the core corrects it only when Migrate World runs.
  for (const pack of ["eos-races", "eos-heritages"]) for (const d of source[pack]) for (const c of changesOf(d)) ok(!/^system\.combat\.movement\.(land|fly|swim|climb|burrow)$/.test(c.key), `${d.name}: Speed on the pooled key, not bare ${c.key}`);
  // One Speed key per race line: a heritage adds where its race sets (found live, 0.1.1).
  for (const h of source["eos-heritages"]) for (const c of changesOf(h)) if (/movement\.land/.test(c.key)) ok(changesOf(byName("eos-races", h.system.sourceRace)[0]).some((r) => r.key === c.key), `${h.name}: its Speed change is on the key its race sets (${c.key})`);
  {
    eq(JSON.stringify(pooledSpeedChanges([{ key: "system.combat.movement.land", mode: 5, value: "25" }, { key: "system.identity.size", mode: 5, value: "medium" }])),
      JSON.stringify([{ key: "system.combat.movement.land.base", mode: 5, value: "25" }, { key: "system.identity.size", mode: 5, value: "medium" }]), "0.21.1: a character's bare Speed key is moved to .base, the rest left alone");
    eq(pooledSpeedChanges([{ key: "system.combat.movement.land.base", mode: 2, value: "5" }]), null, "0.21.1: an effect already on the pooled key is left alone");
  }
  eq(changesOf(one("eos-heritages", "Sileth")).find((c) => c.key === "system.combat.naturalArmourBase.natural")?.value, "1", "Sileth: Base DR 1");
  ok(changesOf(one("eos-heritages", "Montarim")).some((c) => c.key === "system.combat.immunities" && /poison/.test(c.value)), "Montarim: immune to poison");
  eq(one("eos-heritages", "Akindri")?.system.coreLanguages, "Akiriesh", "Akindri: Akiriesh"); eq(one("eos-heritages", "Bodachi")?.system.coreLanguages, "Arisian", "Bodachi: Arisian");
  eq(one("eos-heritages", "Numari")?.system.coreLanguages, "Low Tongue", "Numari: Low Tongue");
  ok(/^1 /.test(one("eos-heritages", "Undgar")?.system.languageChoices ?? ""), "Undgar: one extra language slot");
  for (const n of ["Numari", "Undgar"]) ok(typeof one("eos-heritages", n)?.flags?.[SYS]?.specialistChoice?.label === "string", `${n}: its specialist skill is asked for`);
  // 0.22.3: from the printed list, on the pack's heritage and on a character's made before it.
  for (const [n, want] of [["Numari", ["Legal Lore", "Theology", "Warfare"]], ["Undgar", ["Theology", "Warfare"]]]) {
    const h = one("eos-heritages", n); const from = h?.flags?.[SYS]?.specialistChoice?.from;
    eq(JSON.stringify(from), JSON.stringify(want), `${n}: picked from the book's list`);
    const old = structuredClone(h ?? {}); delete old.flags?.[SYS]?.specialistChoice?.from;
    eq(JSON.stringify(automations.missingSpecialistList(old)), JSON.stringify(want), `${n}: an older character's is given the list`);
    eq(automations.missingSpecialistList(h), null, `${n}: one that has it is left alone`);
  }
  const taurin = one("eos-heritages", "Taurin")?.flags?.[SYS] ?? {};
  ok(taurin.spellChoice?.tradition === "verdant" && taurin.spellChoice?.ppCost === 0 && taurin.spellChoice?.innate === true, "Taurin: one Verdant cantrip is chosen, innate");
  for (const h of source["eos-heritages"]) ok(h.flags?.[SYS]?.grantedSpellAbility === undefined && h.flags?.[SYS]?.spellChoice?.castingAbility === undefined, `${h.name}: no casting ability is invented (the book names none)`);

  /* 2. the book: backgrounds and their feats */
  eq(Object.keys(text.backgrounds).sort(), source["eos-backgrounds"].map((d) => d.name).sort(), "backgrounds: the book's fourteen, no more");
  for (const [name, raw] of Object.entries(text.backgrounds)) {
    const doc = one("eos-backgrounds", name); if (!doc) continue;
    ok(doc.system.description.includes(md(raw)), `${name}: carries its book text whole`);
    const field = (label) => new RegExp(`\\*\\*${label}\\*\\*\\n\\n([^\\n]+)`).exec(raw)[1].trim();
    eq(doc.system.grantedFeats, field("BONUS FEAT"), `${name}: bonus feat`);
    eq(doc.system.skillBonuses, field("SKILL BONUSES"), `${name}: skill bonuses`);
    eq(doc.system.specialistSkill, field("SPECIALIST SKILL"), `${name}: specialist skill`);
    eq(doc.flags?.[SYS]?.grantedSpecialistSkills, field("SPECIALIST SKILL"), `${name}: specialist skill granted`);
    eq(Number(doc.system.wealth), text.backgroundWealth[name], `${name}: wealth (Chapter 6)`);
    for (const label of field("SKILL BONUSES").split(",").map((s) => s.trim().toLowerCase())) ok(changesOf(doc).some((c) => c.key === `system.skills.${SKILL[label]}.class` && c.value === "1"), `${name}: +1 class ${label}`);
  }
  for (const [name, t] of Object.entries(text.feats)) {
    const doc = one("eos-feats", name); if (!doc) continue;
    for (const para of t.body.split("\n\n")) ok(doc.system.description.includes(md(para)), `${name}: carries its book text (${para.slice(0, 24)}…)`);
    eq(doc.system.prerequisites, t.prerequisites, `${name}: prerequisites`);
    eq(doc.system.category, t.section === "class" ? "Class" : "General", `${name}: category`);
    eq(doc.system.traits.toUpperCase().replace(/,/g, ""), t.traits, `${name}: traits`);
  }
  eq(one("eos-feats", "Scavenger's Luck")?.system.usesPerDay, "1", "Scavenger's Luck: once per day");
  const bc = one("eos-spells", "Battle Calls");
  ok(bc && bc.system.description.includes(md(grimoire["Battle Calls"])), "Battle Calls: carries its Grimoire text whole");
  ok(bc?.system.ppCost === 1 && bc?.system.castAP === 1 && bc?.system.specialist === true && bc?.system.specialistClass === "Warmage" && bc?.system.tradition === "arcane", "Battle Calls: PP 1, 1 AP, a Warmage specialist spell");
  eq((bc?.system.warps ?? []).map((w) => w.ppCost), [2, 4], "Battle Calls: its two warps");

  /* 3. every granted name resolves, once, in the module's packs or the core's */
  const resolves = (name, modPack, corePack) => byName(modPack, name).length + core[corePack].filter((n) => n === name).length;
  const list = (s) => String(s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  for (const doc of [...source["eos-races"], ...source["eos-heritages"], ...source["eos-backgrounds"], ...source["eos-feats"]]) {
    for (const n of list(doc.system.racialAbilities)) eq(resolves(n, "eos-abilities", "abilities"), 1, `${doc.name}: ability "${n}" resolves to one document`);
    for (const n of list(doc.system.grantedFeats)) eq(resolves(n, "eos-feats", "feats"), 1, `${doc.name}: feat "${n}" resolves to one document`);
    for (const n of list(doc.system.grantedSpells)) eq(resolves(n, "eos-spells", "spells"), 1, `${doc.name}: spell "${n}" resolves to one document`);
    for (const n of list(doc.system.grantedWeapons)) eq(resolves(n, "eos-companions", "companions"), 1, `${doc.name}: natural attack "${n}" resolves to one document`);
  }
  // The core grants one item of a name from one source (found live, 0.1.1):
  // every name an item grants, across all its grant fields, must be different.
  for (const doc of [...source["eos-races"], ...source["eos-heritages"], ...source["eos-backgrounds"], ...source["eos-feats"]]) {
    const names = ["racialAbilities", "grantedFeats", "grantedSpells", "grantedWeapons"].flatMap((f) => list(doc.system[f]));
    eq(new Set(names).size, names.length, `${doc.name}: no two of its grants share a name`);
  }
  for (const h of source["eos-heritages"]) ok(byName("eos-races", h.system.sourceRace).length === 1, `${h.name}: its race is in the pack`);
  for (const [pack, corePack] of [["eos-races", "races"], ["eos-heritages", "heritages"], ["eos-backgrounds", "backgrounds"], ["eos-abilities", "abilities"], ["eos-feats", "feats"], ["eos-spells", "spells"], ["eos-companions", "companions"]]) {
    for (const d of source[pack]) ok(!core[corePack].includes(d.name), `${pack}/${d.name}: no core document of the same name`);
  }

  /* 4. the core's code: conditionals */
  const { normaliseConditional, matchesCheck, SCOPE_AXES } = lib.conditionals;
  let conditionalCount = 0;
  // Class abilities are a later block's, and verify-block3 tries theirs with the roll data they need.
  // Nor a condition a later block's spell grants (Off-Target, Block 5): verify-block5 tries it.
  for (const doc of [...source["eos-abilities"].filter((a) => !a.flags?.[SYS]?.classAbility && !a.flags?.[SYS]?.eosCondition && !a.flags?.[SYS]?.eosGranted), ...source["eos-heritages"], ...source["eos-feats"].filter((f) => !laterBlock(f))]) {
    condOf(doc).forEach((raw, i) => {
      conditionalCount += 1;
      for (const axis of Object.keys(raw.when ?? {})) ok(axis === "not" || SCOPE_AXES.includes(axis), `${doc.name}: conditional axis "${axis}" is one the core reads`);
      const entry = normaliseConditional(raw, { name: doc.name, uuid: doc._id }, i, {});
      ok(Boolean(entry) && entry.kind === raw.kind, `${doc.name}: conditional ${i} is accepted by the core's normaliser`);
      if (raw.kind === "modifier") ok(["race", "circumstance"].includes(entry?.type) && Number(entry?.value) === raw.value, `${doc.name}: conditional ${i} keeps its type and value (${entry?.type} ${entry?.value})`);
      const key = Object.keys(ROLLS).find((k) => { const [n, s] = k.split("|"); return n === doc.name && String(raw.scope).startsWith(s); });
      ok(Boolean(key), `${doc.name}: conditional ${i} has a roll to be tried on`);
      if (key && entry) {
        ok(matchesCheck(entry, ROLLS[key][0]) === true, `${doc.name}: conditional ${i} is offered on ${JSON.stringify(ROLLS[key][0])}`);
        ok(matchesCheck(entry, ROLLS[key][1]) === false, `${doc.name}: conditional ${i} is not offered on ${JSON.stringify(ROLLS[key][1])}`);
      }
    });
  }
  eq(conditionalCount, 15, "conditionals declared in this block");
  const autoOf = (pack, name) => condOf(one(pack, name)).map((c) => c.auto);
  eq(autoOf("eos-abilities", "Iron Discipline"), [true, false], "Iron Discipline: automatic against fear and emotion, a tick box otherwise");
  eq(autoOf("eos-heritages", "Greathorned"), [true], "Greathorned: automatic"); eq(autoOf("eos-feats", "Pathfinder's Instinct"), [true], "Pathfinder's Instinct: automatic");
  for (const n of ["Tactical Advantage", "Sand Walker", "Siege Savant", "Mounted Archer", "Rock Climber"]) eq(autoOf("eos-feats", n), [false], `${n}: a tick box (the system cannot see its condition)`);

  /* 4. the core's code: Combat Hardened's row, and the armour test */
  const ch = one("eos-abilities", "Combat Hardened");
  const row = ch?.effects?.find((e) => e.flags?.[SYS]?.eosCombatHardenedRow);
  ok(Boolean(row) && row.disabled === true && row.transfer === true && ch?.flags?.[SYS]?.eosCombatHardened === true, "Combat Hardened: its row sits on an effect that starts switched off");
  const { declaredStatRows, statRowEntries } = lib.statRows;
  eq(statRowEntries(declaredStatRows([{ ...row, disabled: false, name: row?.name }]), {}).map((e) => [e.path, e.entry.value, e.entry.type]), [["system.combat.defence", 1, "race"]], "Combat Hardened: switched on, the core adds +1 racial to DB");
  eq(statRowEntries(declaredStatRows([row]), {}).length, 0, "Combat Hardened: switched off, the core adds nothing");
  const armour = (category, equipped = true) => ({ type: "armour", system: { category, equipped } });
  const { wearsMediumOrHeavy, combatHardenedState } = automations;
  eq([wearsMediumOrHeavy([armour("Medium")]), wearsMediumOrHeavy([armour("Heavy")]), wearsMediumOrHeavy([armour("Light")]), wearsMediumOrHeavy([armour("Heavy", false)]), wearsMediumOrHeavy([{ type: "shield", system: { category: "Heavy", equipped: true } }]), wearsMediumOrHeavy([])],
    [true, true, false, false, false, false], "Combat Hardened: medium or heavy, equipped, armour only");
  eq(combatHardenedState([ch, armour("Medium")])?.disabled, false, "Combat Hardened: on in medium armour");
  eq(combatHardenedState([ch, armour("Light")])?.disabled, true, "Combat Hardened: off in light armour");
  eq(combatHardenedState([armour("Heavy")]), null, "Combat Hardened: nothing to do for a character without it");

  /* 5. Mithgarim's Hit Point per level (ruling of 30 November 2026) */
  const mith = one("eos-races", "Mithgarim");
  const hpEffect = mith?.effects?.find((e) => e.flags?.[SYS]?.eosHpPerLevel);
  eq(hpEffect?.flags?.[SYS]?.eosHpPerLevel, 1, "Mithgarim: its Hit Point line is declared per level");
  const { racialHitPoints, racialHitPointUpdates } = automations;
  eq([racialHitPoints(1, 1), racialHitPoints(1, 7), racialHitPoints(1, 20), racialHitPoints(1, 0), racialHitPoints(0, 9)], [1, 7, 20, 1, 0], "racial Hit Points: per level, never less than 1st");
  const at = (level) => racialHitPointUpdates([mith], level).map((u) => u.changes.find((c) => c.key === "system.resources.hp.other")?.value);
  eq(at(1), [], "Mithgarim at 1st level: the pack's figure already stands");
  eq(at(6), ["6"], "Mithgarim at 6th level: +6 Hit Points");
  eq(racialHitPointUpdates([mith], 6)[0]?.changes.length, hpEffect?.changes.length, "Mithgarim: the update keeps every other change on the effect");
  eq(racialHitPointUpdates([one("eos-races", "Minoth")], 6), [], "a race with no Hit Point line is left alone");
  const entry = fs.readFileSync(path.join(ROOT, "scripts/echoes-of-steel.mjs"), "utf8");
  ok(/Hooks\.on\("updateActor"[^\n]*onActorUpdatedB1/.test(entry), "the entry script listens for a change of XP (level is derived from XP)");
  ok(typeof automations.onActorUpdatedB1 === "function", "onActorUpdatedB1 is exported");

  /* 4. the core's code: registrations through the real API */
  const api = lib.api; api.resetModuleRegistry?.();
  const before = api.registrationProblems?.().length ?? 0;
  // The module is handed the workflow's API, where the skill-action register is the queue (Block 2).
  registration.registerContent({ ...api, registerSkillActions: api.queueSkillActions, registerBasicActions: api.queueBasicActions, registerFeatAutomation: api.queueFeatAutomation, registerClassSkillGrant: api.queueClassSkillGrant, registerDefenceOffer: () => true }, manifest.id);
  eq((api.registrationProblems?.().length ?? 0) - before, 0, "registerContent: the core's API reports no problem");
  eq(api.registeredRacialPP("Astoriath"), 1, "Astoriath: +1 Power Point per level registered");
  eq(lib.racialPP.racialPPTotal("Astoriath", "Akindri", 5), 5, "Astoriath Akindri at 5th level: 5 racial Power Points by the core's own sum");
  eq(lib.racialPP.racialPPTotal("Minoth", "Sileth", 5), 0, "Minoth: no racial Power Points");
  for (const name of Object.keys(registration.LANGUAGES)) ok(JSON.stringify(api.registeredLanguages()).includes(`"${name}"`) || Object.keys(lib.languages.LANGUAGES).includes(name), `${name}: registered as a language`);
  for (const name of ["High Tongue", "Low Tongue", "Wargle", "Mesnic", "Gantish"]) ok(Object.keys(lib.languages.LANGUAGES).includes(name), `${name}: a core language`);
  const used = new Set(source["eos-races"].flatMap((d) => list(d.system.coreLanguages)).concat(source["eos-heritages"].flatMap((d) => list(d.system.coreLanguages))));
  for (const name of used) ok(Object.keys(lib.languages.LANGUAGES).includes(name) || Object.keys(registration.LANGUAGES).includes(name), `${name}: a language the system will know`);
  eq(api.registeredSkillSubstitution("Subtle Influence"), [{ action: "makeAnImpression", skill: "deception" }], "Subtle Influence: Deception for Make an Impression, registered");
  api.resetModuleRegistry?.();

  return { passed, failures };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = await loadData();
  const { passed, failures } = runChecks(data);
  for (const f of failures) console.log(`FAIL  ${f}`);
  console.log(`verify-block1: ${passed} passed, ${failures.length} failed (core ${data.coreVersion}, module ${data.manifest.version}).`);
  process.exit(failures.length ? 1 : 0);
}
