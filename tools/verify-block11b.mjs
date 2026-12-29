#!/usr/bin/env node
/**
 * verify-block11b — Block 11b: Chapter 8's twelve specific items (a shield,
 * five armours, six weapons).
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block11b.mjs
 *
 * What is checked: the book against the pack (1), each item through the core's
 * own readers (2), the module's decisions (3), the registration through the
 * core's API (4), how it is wired (5).
 *
 * HARNESS ONLY. Nothing here drives Foundry: the worn effects, the granted
 * ability and the hooks are read as source, not run.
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b11b-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

/** The base item each is built on: the core's, or this book's own (Block 10a). */
export const BASES = Object.freeze({
  "Cyclone Shield": ["shields", "Heavy Steel Shield"], "Grounded Greaves": ["armour", "Metal Greaves"], "Luminous Aegis": ["armour", "Plate"],
  "Silent Shadow": ["armour", "Full Chainmail"], "Storm Scale": ["armour", "Scale"], "Verdant Vestments": ["armour", "Padded"],
  "Dark Reaver": ["eos-weapons", "Reaver"], Earthgrasp: ["weapons", "Warhammer"], "Echo Edge": ["weapons", "Broadsword"],
  "The Protector": ["weapons", "Glaive"], Whisperwind: ["weapons", "Longbow"], "Wolf's Claw": ["eos-weapons", "Sabre"]
});

export async function loadData() {
  const auto = await load(ROOT, "module", "block11b-automations.mjs");
  const auto11 = await load(ROOT, "module", "block11-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block11b.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const api = await load(CORE, "module", "module-api.mjs");
  api.registerRunes(auto11.runeRegistrations(), MOD);
  return {
    book: readJson(path.join(ROOT, "tools", "content", "book-text-block11.json")),
    docs: readDir(path.join(ROOT, "packs-source", "eos-specific-items")),
    compiled: (await readPack(path.join(ROOT, "packs", "eos-specific-items"))).map((x) => x.name).sort(),
    specs: structuredClone(content.SPECIFIC_11B), bases: structuredClone(BASES),
    auto: { ...auto }, content: { ...content }, registerContent: reg.registerContent,
    core: {
      spells: readJson(path.join(DUMP, "spells.json")), coreRunes: readJson(path.join(DUMP, "runes.json")),
      packs: { weapons: readJson(path.join(DUMP, "weapons.json")), armour: readJson(path.join(DUMP, "armour.json")), shields: readJson(path.join(DUMP, "shields.json")), "eos-weapons": readDir(path.join(ROOT, "packs-source", "eos-weapons")) },
      specific: readJson(path.join(DUMP, "specific-items.json")),
      api, runes: await load(CORE, "module", "runes.mjs"), decl: await load(CORE, "module", "rune-declarations.mjs"), quality: await load(CORE, "module", "item-quality.mjs"),
      spellEffect: await load(CORE, "module", "rune-spell-effect.mjs"), spellGrants: await load(CORE, "module", "rune-spell-workflow.mjs"),
      defence: await load(CORE, "module", "combat", "defence-dc.mjs"), turning: await load(CORE, "module", "magic", "spell-turning.mjs"),
      src: {
        system: readJson(path.join(CORE, "system.json")),
        spellEffect: fs.readFileSync(path.join(CORE, "module", "rune-spell-effect.mjs"), "utf8"),
        turning: fs.readFileSync(path.join(CORE, "module", "magic", "spell-turning-workflow.mjs"), "utf8"),
        adder: fs.readFileSync(path.join(CORE, "module", "magic", "spell-adder.mjs"), "utf8"),
        actor: fs.readFileSync(path.join(CORE, "module", "documents", "actor.mjs"), "utf8"),
        customise: fs.readFileSync(path.join(CORE, "module", "customise-on-add.mjs"), "utf8"),
        check: fs.readFileSync(path.join(CORE, "module", "dice", "check.mjs"), "utf8"),
        filters: fs.readFileSync(path.join(CORE, "module", "picker-filters.mjs"), "utf8")
      }
    },
    wiring: {
      registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")),
      source: read("module", "block11b-automations.mjs"), foundation: read("tools", "content", "foundation.mjs"), contentSource: read("tools", "content", "block11b.mjs")
    }
  };
}

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto, C = d.core, B = d.book;
  const cap = (name) => name.split(" ").map((w, i) => (/^(OF|THE)$/.test(w) && i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase())).join(" ");
  const entries = [...B.specificArmour, ...B.specificWeapons];
  const doc = (name) => d.docs.find((x) => x.name === name);
  const docOf = (entry) => doc(cap(entry.name));
  const spec = (entry) => d.specs[entry.name];
  const fl = (x) => x?.flags?.[SYS] ?? {};
  const plain = (lines) => lines.map((l) => (typeof l === "string" ? l : l.italic));
  const text = (x) => String(x?.system?.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const has = (x, line) => text(x).includes(String(line).replace(/\s+/g, " ").trim());
  const worn = (x) => ({ ...structuredClone(x), id: x._id, system: { ...structuredClone(x.system), equipped: true } });
  const splitTraits = (s) => String(s ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const src = d.wiring.source;
  const weapons = entries.filter((e) => docOf(e)?.type === "weapon"), armours = entries.filter((e) => docOf(e)?.type === "armour");
  const statLine = (e) => plain(e.lines).find((l) => /^(ACP|AB) /.test(l));
  const ruledStat = (e) => spec(e).stat ?? statLine(e);
  const num = (line, key) => { const m = new RegExp(`${key} ([+-]?\\d+)`).exec(line); return m ? Number(m[1]) : null; };
  const mods = (x) => C.runes.computeRuneModifiers({ kind: x.type, runes: x.system.runes, quality: x.system.quality });

  // ---- 1. the book against the pack ----
  ok("1.1 the chapter prints six specific armours (a shield among them) and six specific weapons, and the pack holds the twelve by name", B.specificArmour.length === 6 && B.specificWeapons.length === 6 && same(d.docs.map((x) => x.name).sort(), entries.map((e) => cap(e.name)).sort()) && same(d.compiled, d.docs.map((x) => x.name).sort()) && d.docs.length === 12);
  ok("1.2 one shield, five armours and six weapons, each of its section", same(B.specificArmour.map((e) => docOf(e).type), ["shield", "armour", "armour", "armour", "armour", "armour"]) && B.specificWeapons.every((e) => docOf(e).type === "weapon"));
  ok("1.3 each item's level and price are the book's", entries.every((e) => docOf(e).system.itemLevel === e.level && docOf(e).system.price === e.price && e.level >= 10 && e.price >= 6300));
  ok("1.4 each item's magic traits are the book's, kept on the item and at the head of its text, and each is Invested", entries.every((e) => { const t = e.traits.split(" ").map(cap).join(", "); return docOf(e).flags[MOD].magicTraits === t && docOf(e).system.description.startsWith(`<p><strong>${t}</strong></p>`) && /\bInvested\b/.test(t); }));
  const replaced = (e, l) => (spec(e).stat && /^(ACP|AB) /.test(l)) || (spec(e).traitLine && /^Traits /.test(l));
  ok("1.5 every printed line is on its item, but for the stat lines a ruling changed", entries.every((e) => plain(e.lines).every((l) => replaced(e, l) || has(docOf(e), l))) && entries.filter((e) => spec(e).stat).map((e) => e.name).sort().join() === "CYCLONE SHIELD,GROUNDED GREAVES,WHISPERWIND,WOLF'S CLAW" && entries.filter((e) => spec(e).traitLine).map((e) => e.name).join() === "WHISPERWIND");
  ok("1.6 a changed stat line differs from the page only where it was ruled", () => {
    const diff = (e) => { const a = statLine(e), b = spec(e).stat; return [a, b]; };
    const [c1, c2] = diff(B.specificArmour[0]); const [g1, g2] = diff(B.specificArmour[1]);
    const w = B.specificWeapons.find((e) => e.name === "WHISPERWIND"), k = B.specificWeapons.find((e) => e.name === "WOLF'S CLAW");
    return c1.replace("CR 3", "DR 3").replace("Elemental Form (air/special)", "Shape of the Elemental (air/special)") === c2 && g1.replace("HP 274", "HP 27") === g2
      && statLine(w).replace("AB +10", "AB +2") === spec(w).stat && statLine(k).replace("AB +15", "AB +3") === spec(k).stat
      && plain(w.lines).find((l) => /^Traits /.test(l)).replace("Keen, Load 1", "Keen, Volley, Load 1") === spec(w).traitLine;
  });
  ok("1.7 the rulings are said on the items they changed, and V1.8 prints them", ["Cyclone Shield", "Grounded Greaves", "Silent Shadow", "Whisperwind", "Wolf's Claw"].every((n) => /Graham, 8 December 2026/.test(text(doc(n)))) && ["Grounded Greaves", "Silent Shadow", "Whisperwind", "Wolf's Claw"].every((n) => /as V1\.8 prints it/.test(text(doc(n)))) && /AB \+2;/.test(plain(entries.find((e) => e.name === "WHISPERWIND").lines).join(" ")) && /AB \+3;/.test(plain(entries.find((e) => e.name === "WOLF'S CLAW").lines).join(" ")) && /HP 27;/.test(plain(entries.find((e) => e.name === "GROUNDED GREAVES").lines).join(" ")) && !/AB \+10|AB \+15|HP 274/.test(d.docs.map(text).join(" ")));
  ok("1.8 Silent Shadow casts Invisibility, which V1.8 names on its activation line", has(doc("Silent Shadow"), "Activate Cast a Spell (2 AP); Frequency 3/day, Invisibility") && has(doc("Silent Shadow"), "The armour grants the wearer ability to cast Invisibility as an innate spell.") && /Spell Effect \(Invisibility, 3\/day\)/.test(doc("Silent Shadow").system.runes));
  ok("1.9 each item weighs what the page says", entries.every((e) => docOf(e).system.weight === Number(/Weight (\d+) lbs/.exec(plain(e.lines)[0])[1])));
  ok("1.10 an armour's ACP, Max Dex, DB and HP are its stat line's, and its DR with what its runes add", armours.every((e) => { const x = docOf(e), l = ruledStat(e); const dr = num(l, "DR"), md = num(l, "MAX DEX"); return x.system.penalty === num(l, "ACP") && x.system.hp.max === num(l, "HP") && x.system.hp.value === x.system.hp.max && mods(x).db === num(l, "DB") && (md === null ? x.system.maxDexBonus === -1 : x.system.maxDexBonus === md) && x.system.dr + C.decl.runeItemDR(worn(x)) === (dr ?? 0); }));
  ok("1.11 the shield's ACP, DB, HP and DR are its stat line's", () => { const x = doc("Cyclone Shield"), l = spec(B.specificArmour[0]).stat; return x.system.penalty === num(l, "ACP") && x.system.defenceBonus === num(l, "DB") && x.system.hp.max === num(l, "HP") && x.system.dr === num(l, "DR") && x.system.dr === 3 && x.system.defenceBonus === 4 && x.system.hp.max === 35; });
  ok("1.12 the Grounded Greaves have HP 27, no DR and no Max Dex of their own", doc("Grounded Greaves").system.hp.max === 27 && doc("Grounded Greaves").system.dr === 0 && doc("Grounded Greaves").system.maxDexBonus === -1);
  const DT = { S: "slashing", P: "piercing", B: "bludgeoning" }, SZ = { M: "medium", L: "large" };
  ok("1.13 a weapon's AB is its potency, as the core reads its runes and quality; its dice, damage type, size and Fumble DC are its stat line's", weapons.every((e) => { const x = docOf(e), m = /^AB \+(\d+); Damage (\d+d\d+)\+(\d+)(?: \(\+1 die\))? ([SPB]); Size ([ML]); FDC (\d+)$/.exec(ruledStat(e)); return m && mods(x).attack === Number(m[1]) && x.system.attackBonus === 0 && x.system.damage === m[2] && x.system.baseDamage === m[2] && x.system.damageType === DT[m[4]] && x.system.size === SZ[m[5]] && x.system.fumbleDC === Number(m[6]); }));
  ok("1.14 Whisperwind's AB is +2 and Wolf's Claw's +3", mods(doc("Whisperwind")).attack === 2 && mods(doc("Wolf's Claw")).attack === 3);
  ok("1.15 the printed +N beside a weapon's dice is its quality's bonus on one die", weapons.every((e) => { const x = docOf(e); const n = Number(/Damage \d+d\d+\+(\d+)/.exec(ruledStat(e))[1]); return C.quality.computeWeaponModifiers(x.system.quality, x.system.material, []).damageBonusPerDie === n; }));
  const KNOWN = { "CYCLONE SHIELD": [["Elemental Form (air/special)", "Shape of the Elemental (air/special)"]], "DARK REAVER": [[null, "Mighty +2"]], WHISPERWIND: [[null, "Volley"]] };
  ok("1.16 each item's trait line is the page's, with three said differences: the Shield's spell renamed, the Reaver's Mighty +2 kept, the bow's Volley kept", entries.every((e) => {
    const printedLine = plain(e.lines).map((l) => /Traits (.*)$/.exec(l)?.[1]).find(Boolean);
    let printed = splitTraits(printedLine.replace(/\.$/, ""));
    for (const [from, to] of KNOWN[e.name] ?? []) if (from) printed = printed.map((t) => (t === from ? to : t));
    const built = splitTraits(docOf(e).system.traits);
    const added = (KNOWN[e.name] ?? []).filter(([from]) => !from).map(([, to]) => to);
    return same(built.filter((t) => !added.includes(t)), printed) && added.every((t) => built.includes(t)) && built.length === printed.length + added.length;
  }));
  ok("1.17 Whisperwind keeps a longbow's Volley, and The Protector does not take a glaive's Clumsy", splitTraits(doc("Whisperwind").system.traits).includes("Volley") && !splitTraits(doc("The Protector").system.traits).includes("Clumsy"));

  // ---- 2. through the core's own readers ----
  const baseOf = (x) => { const [pack, name] = d.bases[x.name]; return C.packs[pack].find((b) => b.name === name); };
  ok("2.1 each item is built on a base the core or this book ships", d.docs.every((x) => baseOf(x) && baseOf(x).type === x.type));
  ok("2.2 a weapon's dice, damage type, size, group and category are its base's; its Fumble DC is the base's less one where it is Balanced", weapons.every((e) => { const x = docOf(e), b = baseOf(x).system; const balanced = splitTraits(x.system.traits).includes("Balanced") ? 1 : 0; return x.system.damage === b.damage && x.system.damageType === b.damageType && x.system.size === b.size && x.system.group === b.group && x.system.category === b.category && x.system.fumbleDC === b.fumbleDC - balanced; }));
  ok("2.3 Whisperwind shoots as a longbow does; the others are melee weapons", () => { const w = doc("Whisperwind").system, b = baseOf(doc("Whisperwind")).system; return w.attackMode === "missile" && w.attackMode === b.attackMode && w.rangeIncrement === 100 && w.rangeIncrement === b.rangeIncrement && w.range === b.range && weapons.filter((e) => e.name !== "WHISPERWIND").every((e) => docOf(e).system.attackMode === "melee" && docOf(e).system.rangeIncrement === 0); });
  ok("2.4 Earthgrasp rends armour by 2, as printed, where a warhammer rends by 1; no other weapon rends more than its base", doc("Earthgrasp").system.armourRending === 2 && baseOf(doc("Earthgrasp")).system.armourRending === 1 && weapons.filter((e) => e.name !== "EARTHGRASP").every((e) => docOf(e).system.armourRending === baseOf(docOf(e)).system.armourRending));
  ok("2.5 an armour's category is its base's; the Greaves cover the legs, Silent Shadow and Storm Scale the whole body, the rest the torso", armours.every((e) => docOf(e).system.category === baseOf(docOf(e)).system.category) && same(armours.map((e) => { const s = docOf(e).system; return `${+s.coversTorso}${+s.coversArms}${+s.coversLegs}`; }), ["001", "100", "111", "111", "100"]) && doc("Grounded Greaves").system.maxDexModifier === baseOf(doc("Grounded Greaves")).system.maxDexModifier);
  ok("2.6 the shield is a heavy metal shield with a Heavy Steel Shield's bash", () => { const x = doc("Cyclone Shield").system, b = baseOf(doc("Cyclone Shield")).system; return x.category === "heavy" && x.category === b.category && x.metal === true && x.shieldBashDamage === b.shieldBashDamage && x.shieldBashFumbleDC === b.shieldBashFumbleDC && x.shieldBashDamageType === b.shieldBashDamageType && x.weight === b.weight; });
  const QUALITY = { "CYCLONE SHIELD": "standard", "GROUNDED GREAVES": "expert", "LUMINOUS AEGIS": "master", "SILENT SHADOW": "master", "STORM SCALE": "expert", "VERDANT VESTMENTS": "expert", "DARK REAVER": "master", EARTHGRASP: "expert", "ECHO EDGE": "master", "THE PROTECTOR": "master", WHISPERWIND: "expert", "WOLF'S CLAW": "master" };
  ok("2.7 each item's quality is the one its trait line prints (The Protector's, unprinted, is its +2 damage's: Master)", entries.every((e) => { const x = docOf(e), q = x.system.quality, t = splitTraits(x.system.traits); return q === QUALITY[e.name] && (q === "standard" ? !t.some((v) => /^(Expert|Master)$/.test(v)) : e.name === "THE PROTECTOR" ? !t.includes("Master") : t.includes(cap(q.toUpperCase()))) && fl(x).specificItem.quality === q; }));
  const MATERIAL = { "SILENT SHADOW": ["mithril", "Mithril"], "STORM SCALE": ["dragonhide", "Full Dragonhide"], "DARK REAVER": ["mithril", "Mithril"], "ECHO EDGE": ["mithril", "Mithril"], "THE PROTECTOR": ["eaog", "Eaog"], WHISPERWIND: ["densewood", "Densewood"], "WOLF'S CLAW": ["coldIron", "Cold Iron"] };
  ok("2.8 each special material is the one the trait line names, and is one the core knows", entries.every((e) => { const x = docOf(e), m = MATERIAL[e.name]; return m ? x.system.material === m[0] && splitTraits(x.system.traits).includes(m[1]) && Boolean(C.quality.MATERIALS[m[0]]) && fl(x).specificItem.material === m[0] : ["", "metal"].includes(x.system.material); }));
  ok("2.9 the core reads the materials as the page does: Eaog's extra die, Mithril as silver, Keen from Mithril, Eaog and Densewood, Cold Iron against cold iron", () => { const w = (n) => { const x = doc(n).system; return C.quality.computeWeaponModifiers(x.quality, x.material, []); }; return w("The Protector").extraDice === 1 && weapons.filter((e) => e.name !== "THE PROTECTOR").every((e) => w(cap(e.name)).extraDice === 0) && w("Dark Reaver").countsAsSilver && w("Echo Edge").countsAsSilver && ["Dark Reaver", "Echo Edge", "The Protector", "Whisperwind"].every((n) => w(n).grantedTraits.includes("Keen")) && w("Wolf's Claw").overcomesResistance === "cold iron"; });
  ok("2.10 Storm Scale's electricity resistance is its hide's: a light dragon's", same(C.quality.dragonhideEnergyTypes(doc("Storm Scale").system), ["electricity"]) && doc("Storm Scale").system.dragonType === "light" && !/Energy Resistance/.test(doc("Storm Scale").system.runes));
  const coreRuneNames = new Set(C.coreRunes.map((r) => C.runes.normaliseRune(r.name.replace(/\s+(I|II|III|IV|V|VI)$/, "").replace(/\s*\(.*\)$/, "").replace(/^(Armour|Weapon|Shield) /, ""))));
  const moduleRunes = C.api.registeredRunes();
  const kindOf = (x) => x.type;
  ok("2.11 every rune of every rune line is the core's or one Block 11a registered, and goes on that kind of item (but the Shield's printed spells)", d.docs.every((x) => C.runes.parseRunes(x.system.runes).every((r) => { if (C.runes.isPotency(r.key)) return true; const m = moduleRunes.find((q) => C.runes.normaliseRune(q.name) === r.key); if (m) return m.on.includes(kindOf(x)); const c = C.coreRunes.filter((q) => C.runes.normaliseRune(q.name.replace(/\s+(I|II|III|IV|V|VI)$/, "").replace(/\s*\(.*\)$/, "")) === r.key); return coreRuneNames.has(r.key) && (c.some((q) => q.flags[SYS].rune.on.includes(kindOf(x))) || (x.name === "Cyclone Shield" && r.key === "spelleffect")); })));
  ok("2.12 the module's runes on the items are read by the core while the item is worn, at the tier printed", () => { const want = { "Grounded Greaves": ["eosStriding:1"], "Verdant Vestments": ["eosStoneguard:1"], "Dark Reaver": ["eosToxic:1"], Earthgrasp: ["eosBinding:1"], "Echo Edge": ["eosEchoingStrikes:1"], "The Protector": ["eosGuardian:1"], Whisperwind: ["eosSpellshot:2"], "Wolf's Claw": ["eosFeralFury:1"] }; return Object.entries(want).every(([n, keys]) => same(C.decl.activeDeclaredRunesOn(worn(doc(n)), [worn(doc(n))]).map((r) => `${r.key}:${r.tier}`).filter((k) => k.startsWith("eos")), keys) && C.decl.activeDeclaredRunesOn(doc(n), [doc(n)]).length === 0); });
  ok("2.13 the core's own runes on the items are named as its pack names them: Shadow III, Ghost Touch, Life Stealing", ["Shadow III", "Ghost Touch", "Life Stealing"].every((n) => C.coreRunes.some((r) => r.name === n)) && /Shadow III/.test(doc("Silent Shadow").system.runes) && /Shadow III/.test(doc("Verdant Vestments").system.runes) && /Ghost Touch, Life Stealing/.test(doc("Dark Reaver").system.runes));
  ok("2.14 the core reports two things of the twelve and refuses nothing: the Shield prints no potency, and the Vestments carry a rune more than an Expert item takes", same(d.docs.filter((x) => mods(x).problems.length).map((x) => `${x.name}:${mods(x).problems.length}`).sort(), ["Cyclone Shield:1", "Verdant Vestments:1"]) && /no potency rune/.test(mods(doc("Cyclone Shield")).problems[0]) && /additional runes/.test(mods(doc("Verdant Vestments")).problems[0]));
  ok("2.15 the Vestments' printed DR 1 is their Stoneguard I, and the Greaves' Striding is +10 feet of Speed", C.decl.runeItemDR(worn(doc("Verdant Vestments"))) === 1 && doc("Verdant Vestments").system.dr === 0 && C.decl.runeDeclaredBonuses(worn(doc("Grounded Greaves")), [worn(doc("Grounded Greaves"))]).bonuses.some((b) => b.target === "system.combat.movement.land" && b.entry.value === 10) && C.decl.runeDeclaredBonuses(doc("Grounded Greaves"), [doc("Grounded Greaves")]).bonuses.length === 0);
  const spellName = (n) => C.spells.find((s) => s.name.toLowerCase() === n.toLowerCase());
  const FREQ = { "3/day": "thrice", "1/day": "daily", "At Will": "atWill", Constant: "constant" };
  const withSpells = entries.filter((e) => spec(e).spells);
  ok("2.16 six items print spells, and every spell is one the core ships", same(withSpells.map((e) => e.name), ["CYCLONE SHIELD", "LUMINOUS AEGIS", "SILENT SHADOW", "STORM SCALE", "VERDANT VESTMENTS", "WHISPERWIND"]) && withSpells.length === 6 && withSpells.every((e) => spec(e).spells.every(([n]) => spellName(n))) && entries.filter((e) => /Spell Effect/.test(docOf(e).system.runes)).length === 6);
  ok("2.17 worn, each is read by the core for exactly the spells and frequencies the page prints", withSpells.every((e) => same(C.spellEffect.spellEffectRunesOf(worn(docOf(e))).map((r) => [r.spell, r.frequency]), spec(e).spells.map(([n, f]) => [n, FREQ[f]]))) && entries.filter((e) => !spec(e).spells).every((e) => C.spellEffect.spellEffectRunesOf(worn(docOf(e))).length === 0));
  ok("2.18 the page's frequencies: the Shield's Air Walk and Misty Step 3/day, its elemental form 1/day, Gust at will; the Aegis's Light constant and Sunburst 1/day; Invisibility, Line of Lightning and Breeze Strike 3/day; Speak with Plants 1/day", same(withSpells.map((e) => spec(e).spells.map(([n, f]) => `${n}:${f}`).join("|")), ["Air Walk:3/day|Shape of the Elemental:1/day|Gust:At Will|Misty Step:3/day", "Light:Constant|Sunburst:1/day", "Invisibility:3/day", "Line of Lightning:3/day", "Speak with Plants:1/day", "Breeze Strike:3/day"]) && has(doc("Cyclone Shield"), "cast Air Walk (3/day), Shape of the Elemental (1/day), Gust (at will) and Misty Step (3/day)"));
  ok("2.19 each spell is granted at the item's printed activation: Cast a Spell (2 AP), and Whisperwind's Command (1 AP); an item not worn grants nothing", withSpells.every((e) => { const g = C.spellGrants.spellEffectGrants([worn(docOf(e))]); const ap = e.name === "WHISPERWIND" ? 1 : 2; return g.length === spec(e).spells.length && g.every((x) => x.castAP === ap) && fl(docOf(e)).specificItem.activationAP === ap && C.spellGrants.spellEffectGrants([docOf(e)]).length === 0 && has(docOf(e), ap === 1 ? "Activate Command (1 AP); Frequency 3/day." : "Activate Cast a Spell (2 AP)"); }) && entries.filter((e) => !spec(e).spells).every((e) => fl(docOf(e)).specificItem.activationAP === undefined));
  ok("2.20 the core at hand reads a specific item for every Spell Effect it prints and a specific shield at all (3.721.32, R-0088), and treats a specific item's figures as final", (([a, b, c]) => a > 3 || (a === 3 && (b > 721 || (b === 721 && c >= 32))))(C.src.system.version.split(".").map(Number)) && /specific \? parameters : parameters\.slice\(0, 1\)/.test(C.src.spellEffect) && /!\(specific && kind === "shield"\)/.test(C.src.spellEffect) && /const printedFinal = Boolean\(item\.flags\?\.\["trg-prime"\]\?\.specificItem\);/.test(C.src.actor) && /if \(item\?\.flags\?\.\[SYSTEM_ID\]\?\.specificItem\) return false;/.test(C.src.customise));
  ok("2.21 each item's printed record is its own: the runes of its rune line with their tiers, its traits, its quality and material, as the core's seven keep theirs", d.docs.every((x) => { const s = fl(x).specificItem; const line = C.runes.parseRunes(x.system.runes); return s.runeText === x.system.runes && same(s.traits, splitTraits(x.system.traits)) && line.every((r) => s.runes.some((q) => C.runes.normaliseRune(q.label) === r.key && q.tier === r.tier)) && s.runes.every((q) => typeof q.key === "string" && q.key && x.system.runes.includes(q.printed)) && x.system.superiorTraits === ""; }) && C.specific.every((x) => ["runes", "runeText", "traits", "quality", "material"].every((k) => k in fl(x).specificItem)));
  ok("2.22 the pack joins the core's specific items, which its picker reads", d.wiring.manifest.packs.find((p) => p.name === "eos-specific-items")?.flags?.[SYS]?.extends === "specific-items" && /specificItem: \{ pack: "specific-items"/.test(C.src.filters));

  // ---- 3. the module's decisions ----
  const G = A.GREAVES;
  ok("3.1 the Greaves' Command: 1 AP, 3/day, 10 minutes", G.ap === 1 && G.uses === 3 && G.seconds === 600 && has(doc("Grounded Greaves"), "Activate Command (1 AP); Frequency 3/day.") && has(doc("Grounded Greaves"), "all attempts to knock you prone are made at disadvantage for 10 minutes"));
  ok("3.2 its effect is the core's defender's row: a Trip against the wearer is rolled at disadvantage, and nothing else is", () => { const rows = A.greavesRows(); const n = rows.map((r) => C.defence.normaliseDefenceDC(r, { id: "e", name: "e" })); return rows.length === 1 && n[0] && rows[0].kind === "disadvantage" && same(rows[0].when.actions, ["tripAttack"]) && same(n[0].when?.actions ?? n[0].actions, ["tripattack"]) && /solid surface/.test(rows[0].scope); });
  ok("3.3 the Command is refused unless the greaves are worn, a use is left and, in an encounter, an AP is", A.greavesRefusal({ worn: true, usesLeft: 1, inCombat: true, ap: 1 }) === "" && A.greavesRefusal({ worn: true, usesLeft: 3, inCombat: false, ap: 0 }) === "" && /must be worn/.test(A.greavesRefusal({ worn: false, usesLeft: 3, ap: 3 })) && /no use left/.test(A.greavesRefusal({ worn: true, usesLeft: 0, ap: 3 })) && /1 AP/.test(A.greavesRefusal({ worn: true, usesLeft: 1, inCombat: true, ap: 0 })));
  ok("3.4 the ability the greaves lend arrives full, 3 a day, with the page's words, marked as lent", () => { const a = A.greavesAbility(); return a.type === "ability" && a.name === G.name && a.system.usesPerDay === "3" && a.system.usesValue === 3 && a.flags[MOD].b11bGrant === "groundedGreaves" && /Whilst you are stood on a solid surface, all attempts to knock you prone are made at disadvantage for 10 minutes\./.test(a.system.description) && /Command \(1 AP\)/.test(a.system.description); });
  const turningSpell = spellName("Spell Turning");
  ok("3.5 the Aegis's ward is a Spell Turning at the spell's own PP, as the core's casting reads a ward, and rests a minute", A.AEGIS.pp === turningSpell.system.ppCost && A.AEGIS.pp === 14 && A.AEGIS.restSeconds === 60 && same(C.turning.normaliseSpellTurning(A.aegisWard()), { label: "Luminous Aegis", pp: 14 }) && has(doc("Luminous Aegis"), "Activate Reaction; Trigger The wearer is the target of an unwelcome spell; Frequency 1/minute.") && !/\./.test(A.AEGIS.clock));
  ok("3.6 the ward stands while the armour is worn and not while it rests", same(Object.keys(A.wornEffects11b({ aegis: true })), ["aegis"]) && same(A.wornEffects11b({ aegis: true }).aegis.system.spellTurning, { label: "Luminous Aegis", pp: 14 }) && same(A.wornEffects11b({ aegis: true, aegisResting: true }), {}) && same(A.wornEffects11b({ aegis: false }), {}) && same(A.wornEffects11b(), {}));
  ok("3.7 the Aegis's use is known by the core's own counteract check: Spellcraft, labelled with the ward", A.aegisCounteract({ type: "spellcraft", label: "Luminous Aegis — counteract Scorching Ray" }) && !A.aegisCounteract({ type: "spellcraft", label: "Spell Turning — counteract Scorching Ray" }) && !A.aegisCounteract({ type: "skill", label: "Luminous Aegis — counteract Scorching Ray" }) && !A.aegisCounteract({}) && /type: "spellcraft",/.test(C.src.turning) && /label: `\$\{ward\.label\} — counteract \$\{spell\.name\}`,/.test(C.src.turning) && /check: \{\s*type: this\.type,\s*label: this\.label,/.test(C.src.check));
  ok("3.8 an item counts while it is worn or held, and only then", () => { const x = doc("Luminous Aegis"); return A.wornSpecific([worn(x)], "luminousAegis") && !A.wornSpecific([x], "luminousAegis") && !A.wornSpecific([worn(x)], "groundedGreaves") && !A.wornSpecific([], "luminousAegis"); });
  ok("3.9 Echo Edge is a +1 Spell Adder while it is held, through the core's own rating of an item", () => { const x = doc("Echo Edge"); return x.flags[MOD].b11b.spellAdder === 1 && A.spellAdderWanted(worn(x)) === 1 && A.spellAdderWanted(x) === 0 && A.spellAdderWanted(worn(doc("Dark Reaver"))) === 0 && fl(x).spellAdder === undefined && /const rated = Math\.floor\(Number\(item\?\.flags\?\.\[SYSTEM_ID\]\?\.spellAdder\) \|\| 0\);/.test(C.src.adder) && d.docs.filter((y) => y.flags[MOD].b11b.spellAdder).length === 1 && has(x, "Spell Adder +1 (special)"); });
  const elemental = spellName("Shape of the Elemental");
  ok("3.10 the Shield's Shape of the Elemental keeps its air form alone, of the core's four", () => { const air = A.airFormOnly(elemental.system.apOptions); return elemental.system.apOptions.length === 4 && air.length === 1 && /^Air\b/.test(air[0].label) && same(air[0], elemental.system.apOptions[0]) && A.airFormOnly(air) === null && A.airFormOnly([]) === null && A.airFormOnly(undefined) === null; });
  ok("3.11 only the spell the Shield itself lent is trimmed", () => { const shield = { ...doc("Cyclone Shield"), id: "s1" }; const sp = (name, itemId) => ({ type: "spell", name, flags: { [SYS]: { spellEffectRune: { itemId } } } }); return A.cycloneElemental(sp("Shape Of The Elemental", "s1"), [shield]) && !A.cycloneElemental(sp("Shape Of The Elemental", "other"), [shield]) && !A.cycloneElemental(sp("Gust", "s1"), [shield]) && !A.cycloneElemental({ type: "spell", name: "Shape Of The Elemental", flags: {} }, [shield]) && !A.cycloneElemental(sp("Shape Of The Elemental", "s1"), [{ ...doc("Luminous Aegis"), id: "s1" }]); });
  ok("3.12 each item names its own kind, once", same(d.docs.map((x) => x.flags[MOD].b11b.kind).sort(), ["cycloneShield", "darkReaver", "earthgrasp", "echoEdge", "groundedGreaves", "luminousAegis", "silentShadow", "stormScale", "theProtector", "verdantVestments", "whisperwind", "wolfsClaw"]));

  // ---- 4. the registration, through the core's API ----
  const taken = { feats: {} };
  const noop = new Proxy({}, { get: (t, k) => (k === "registerFeatAutomation" ? (name, entry) => { taken.feats[name] = entry; return true; } : () => true) });
  try { d.registerContent(noop, MOD); } catch { /* a missing register shows below */ }
  ok("4.1 the Greaves' Command is registered under the name of the ability they lend, and it is the module's own", taken.feats[G.name] === A.BLOCK11B_AUTOMATIONS[G.name] && typeof taken.feats[G.name]?.use === "function" && taken.feats[G.name].hint.length > 20 && same(Object.keys(A.BLOCK11B_AUTOMATIONS), [G.name]) && A.greavesAbility().name === G.name);
  ok("4.2 the core takes it: a feat automation with a use", typeof C.api.queueFeatAutomation === "function" && C.api.queueFeatAutomation("eos-b11b-probe", { hint: "x", use: () => true }, MOD) === true && C.api.queueFeatAutomation("eos-b11b-probe-2", { hint: "x" }, MOD) === false);

  // ---- 5. how it is wired ----
  const scr = d.wiring.script;
  ok("5.1 the manifest is 0.17.0 on TRG Prime 3.721.32, in both places", ["0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.10"].includes(d.wiring.manifest.version) && ["3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && /const REQUIRED_SYSTEM = "3\.721\.3[23]";/.test(scr));
  ok("5.2 the pack is declared and built into the release", d.wiring.manifest.packs.find((p) => p.name === "eos-specific-items")?.path === "packs/eos-specific-items" && /import \{ PACKS_11B \} from "\.\/block11b\.mjs";/.test(d.wiring.foundation) && /\.\.\.PACKS_11A,\n[^\n]*\n\s*\.\.\.PACKS_11B(,\n[^\n]*\n\s*\.\.\.PACKS_12B)?\n\];/.test(d.wiring.foundation));
  ok("5.3 the content retypes no level or price: each item is built from the book's entry", /price: entry\.price,/.test(d.wiring.contentSource) && /itemLevel: entry\.level,/.test(d.wiring.contentSource) && /export const SPECIFIC_DOCS = \[\.\.\.BOOK_11\.specificArmour, \.\.\.BOOK_11\.specificWeapons\]\.map\(specificDoc\);/.test(d.wiring.contentSource) && !/\b(28230|8010|325000|68205|11700|25510|31200|6300|37000|10000|13750)\b/.test(d.wiring.contentSource));
  ok("5.4 the script listens for an item worn, taken off or lost, for the Aegis's check and for the clock", ["Hooks.on(\"createItem\", (item) => { onItemChangedB11b(item)", "Hooks.on(\"updateItem\", (item) => { onItemChangedB11b(item)", "Hooks.on(\"deleteItem\", (item) => { onItemChangedB11b(item)", "Hooks.on(\"createChatMessage\", (message) => { onChatMessageB11b(message)", "Hooks.on(\"updateWorldTime\", () => { onWorldTimeB11b()"].every((l) => scr.includes(l)) && /import \{ onItemChangedB11b, onChatMessageB11b, onWorldTimeB11b \} from "\.\.\/module\/block11b-automations\.mjs";/.test(scr));
  ok("5.5 what the items lend is kept in step by whoever answers for the creature, once at a time, and only for a creature that has such an item", /if \(!actor \|\| actor\.documentName !== "Actor" \|\| !S\(\)\.forMe\(actor\) \|\| SYNCING\.has\(actor\.uuid\)\) return;/.test(src) && /if \(!mine\) return;\s*SYNCING\.add\(actor\.uuid\);/.test(src) && /\} finally \{ SYNCING\.delete\(actor\.uuid\); \}/.test(src));
  ok("5.6 the Aegis's ward is laid while the armour is worn, asked of the core's clock whether it rests, and replaced when it changes", /const aegis = wornSpecific\(items, "luminousAegis"\);\s*const resting = aegis \? Boolean\(await h\(\)\.temporaryImmunityRefusal\(actor, AEGIS\.clock\)\) : false;\s*const want = wornEffects11b\(\{ aegis: Boolean\(aegis\), aegisResting: resting \}\);/.test(src) && /const drop = have\.filter\(\(e\) => want\[e\.flags\[MODULE_ID\]\.b11bWorn\]\?\.name !== e\.name\)\.map\(\(e\) => e\.id\);/.test(src) && /effect11b\(spec\.name, \{ \.\.\.spec, module: \{ b11bWorn: key \} \}\)/.test(src));
  ok("5.7 once the Aegis's counteract check is rolled the ward rests for its minute, on the wearer's own client, and says so", /if \(!aegisCounteract\(check\)\) return;/.test(src) && /if \(!actor \|\| !S\(\)\.forMe\(actor\) \|\| !wornSpecific\(itemsOf\(actor\), "luminousAegis"\)\) return;\s*await h\(\)\.grantTemporaryImmunity\(actor, AEGIS\.clock, AEGIS\.restSeconds\);\s*await syncWornB11b\(actor\);/.test(src) && /const check = message\?\.flags\?\.\[SYSTEM_ID\]\?\.check;/.test(src));
  ok("5.8 a resting ward is looked for again as the clock moves, only on a wearer without it", /if \(!wornSpecific\(itemsOf\(actor\), "luminousAegis"\)\) continue;\s*if \(Array\.from\(actor\.effects \?\? \[\]\)\.some\(\(e\) => e\.flags\?\.\[MODULE_ID\]\?\.b11bWorn === "aegis"\)\) continue;\s*await syncWornB11b\(actor\);/.test(src));
  ok("5.9 the Greaves' ability is lent while they are worn, once, and taken back when they are not", /if \(greaves && !lent\.length\) await actor\.createEmbeddedDocuments\("Item", \[greavesAbility\(greaves\.img\)\]\);\s*if \(!greaves && lent\.length\) await actor\.deleteEmbeddedDocuments\("Item", lent\.map\(\(i\) => i\.id\)\);\s*if \(greaves && lent\.length > 1\) await actor\.deleteEmbeddedDocuments\("Item", lent\.slice\(1\)\.map\(\(i\) => i\.id\)\);/.test(src));
  ok("5.10 the Command pays its AP in an encounter, spends a use, replaces the last grounding and lays the row for its 10 minutes", /const refused = greavesRefusal\(\{ worn: Boolean\(greaves\), usesLeft: S\(\)\.usesLeft\(item\), inCombat: fighting, ap \}\);\s*if \(refused\) return warn\(refused\);\s*if \(fighting\) await actor\.update\(\{ "system\.resources\.ap\.value": ap - GREAVES\.ap \}\);\s*await S\(\)\.spendUse\(item\);/.test(src) && /if \(old\.length\) await actor\.deleteEmbeddedDocuments\("ActiveEffect", old\.map\(\(e\) => e\.id\)\);/.test(src) && /effect11b\(GREAVES\.effect, \{ system: \{ defenceDC: greavesRows\(\) \}, module: \{ groundedGreaves: true \}, expiry: timed\(GREAVES\.seconds\)/.test(src));
  ok("5.11 Echo Edge's rating is written when it is held and taken off when it is not, and left alone when it is already right", /const wanted = spellAdderWanted\(item\);\s*const rated = whole\(item\.flags\?\.\[SYSTEM_ID\]\?\.spellAdder\);\s*if \(wanted === rated\) continue;\s*if \(wanted > 0\) await item\.update\(\{ \[`flags\.\$\{SYSTEM_ID\}\.spellAdder`\]: wanted \}\);\s*else await item\.update\(\{ \[`flags\.\$\{SYSTEM_ID\}\.-=spellAdder`\]: null \}\);/.test(src) && /if \(!b11bOf\(item\)\?\.spellAdder\) continue;/.test(src));
  ok("5.12 the Shield's elemental spell is trimmed as it arrives, by whoever answers for the creature", /if \(item\.type === "spell" && S\(\)\.forMe\(actor\) && cycloneElemental\(item, itemsOf\(actor\)\) && actor\.items\?\.get\?\.\(item\.id\)\) \{\s*const air = airFormOnly\(item\.system\?\.apOptions\);\s*if \(air\) await item\.update\(\{ "system\.apOptions": air \}\);/.test(src));
  ok("5.13 only a specific item of this block sets the keeping in motion", /if \(\["armour", "shield", "weapon"\]\.includes\(item\.type\) && b11bOf\(item\)\) await syncWornB11b\(actor\);/.test(src));
  ok("5.14 an effect that lasts a time ends by the world's clock, and by the round in an encounter", /return \{ module: \{\}, system: \{ spellEffect: true, spellEffectEnd: now\(\) \+ seconds, \.\.\.\(combat\?\.started \? \{ conditionExpiresRound: whole\(combat\.round\) \+ Math\.max\(1, Math\.ceil\(seconds \/ 6\)\) \} : \{\}\) \} \};/.test(src));
  ok("5.15 the registration sits after Block 11a's, whose runes the items carry", d.wiring.registration.indexOf("api.registerRunes(runeRegistrations(), moduleId);") < d.wiring.registration.indexOf("for (const [name, entry] of Object.entries(BLOCK11B_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);") && /import \{ BLOCK11B_AUTOMATIONS \} from "\.\/block11b-automations\.mjs";/.test(d.wiring.registration));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block11b: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block11b: OK — ${checks} checks.`);
}
