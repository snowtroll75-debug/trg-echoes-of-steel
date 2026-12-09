/**
 * Echoes of Steel — Block 12b content: Chapter 7's nine siege weapons, and
 * Siege Engineer.
 *
 * Every figure is the siege table's own cell (book-text-block12.json, cut by
 * extract-book-block12.py); each engine's description is the book's.
 *
 * AS RULED BY GRAHAM, 9 December 2026: R17, the Ballista out of mass combat
 * is a core ranged weapon, with the page's "AR 4, Load 10, Mechanical,
 * Powerful +8".
 *
 * READINGS, CONFIRMED BY GRAHAM ("keep all", 9 December 2026):
 *   R21 the table prints no damage type: the Ballista pierces (R17), the
 *       others' damage is bludgeoning;
 *   R22 it is a Martial weapon of the Bow group, Fumble DC 16, two-handed to
 *       reload, as the core's Heavy Crossbow.
 *
 * GRAHAM, 9 December 2026: "Ballista should have its own bolts". Ballista
 * Bolts (5): 5 gp, 10 lb, level 0 (his choice of the three offered; the
 * book prints none). Only a Ballista fires them, and it fires nothing else.
 */
import fs from "node:fs";
import { feat, gear, weapon, stableId, SYSTEM_ID } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

export const BOOK_12 = JSON.parse(fs.readFileSync(new URL("./book-text-block12.json", import.meta.url), "utf8"));
const MODULE_ID = "trg-echoes-of-steel";
const whole = (v) => Math.trunc(Number(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0);
const dash = (v) => (/^\\?-$/.test(String(v ?? "").trim()) ? "" : String(v ?? "").trim());

/** The siege table's rows, as printed. */
export function siegeRows(lines = BOOK_12.siege) {
  const start = lines.findIndex((l) => /\*\*Name\*\*\s+\*\*Price\*\*/.test(l));
  const rows = [];
  for (const l of lines.slice(start + 1)) {
    if (/^\s*-{5,}/.test(l)) { if (rows.length) break; continue; }
    const cells = l.trim().split(/\s{2,}/);
    if (cells.length < 10) continue;
    const [name, price, level, damage, size, weight, crew, setup, range, traits] = cells;
    rows.push({ name, price, level, damage: dash(damage), size, weight, crew, setup, range: dash(range), traits: dash(traits) });
  }
  return rows;
}

/** An engine's description: the paragraph under its name. */
export function siegeDescription(name, lines = BOOK_12.siege) {
  const i = lines.findIndex((l) => l.trim() === name.toUpperCase());
  if (i < 0) return "";
  const out = [];
  for (const l of lines.slice(i + 1)) {
    if (/^[A-Z' ]{3,}$/.test(l.trim()) || /^##/.test(l)) break;
    out.push(l.replace(/\\$/, ""));
  }
  return out.join("\n\n").trim();
}

const SIZE = Object.freeze({ L: "large", H: "huge", G: "gargantuan", C: "colossal" });
const SIZE_WORD = Object.freeze({ L: "Large", H: "Huge", G: "Gargantuan", C: "Colossal" });
/** R21: the Ballista's bolts pierce; every other engine bludgeons. */
export const SIEGE_DAMAGE_TYPE = (name) => (name === "Ballista" ? "piercing" : "bludgeoning");
const IMG = Object.freeze({ Ballista: "systems/trg-prime/assets/weapons/heavy-crossbow.png", "Siege Tower": "icons/svg/castle.svg", "Golem's Fist": "icons/svg/explosion.svg" });

/** The siege block every engine carries: what the unit sheet reads. */
export function siegeFlag(row) {
  return {
    damage: row.damage, damageType: row.damage ? SIEGE_DAMAGE_TYPE(row.name) : "",
    rangeFeet: whole(row.range), crew: whole(row.crew), setup: row.setup, setupMinutes: setupMinutesOf(row.setup),
    exotic: /\bexotic\b/i.test(row.traits), magical: /\bmagical\b/i.test(row.traits), traits: row.traits, size: row.size, level: whole(row.level)
  };
}
function setupMinutesOf(printed) {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(min|hour|hours)\s*$/i.exec(String(printed ?? ""));
  return m ? Math.round(Number(m[1]) * (/^h/i.test(m[2]) ? 60 : 1)) : 0;
}

const NOTE = "Carried by its crew unit in mass combat (Echoes of Steel's unit sheet): the crew leader's ranged attack, Warfare, Siegecraft Lore or Crafting against the target's DB (a fortification: DB 10 + its bonus, and its Hardness off the damage once). Under-crewed −2; an untrained Exotic crew −4 and no Volley / Focus Fire. Fired once a battle turn, then reloaded in the Recovery Phase.";
const KIND_NOTE = Object.freeze({
  "Golem's Fist": "On the unit sheet: d20 + the operator's Siegecraft Lore or Warfare against the fortification's Hardness (Graham, 9 December 2026); a success pulls away one 10-foot section. Each use costs 30 PP from the crew, spent by hand.",
  "Siege Tower": "On the unit sheet: a mobile Strong field fortification (+4 DB) for the unit with it, which may step onto an adjacent wall without the 3 MP a fortification costs (Graham, 9 December 2026).",
  Ram: "On the unit sheet: strikes a unit or fortification it is adjacent to.",
  "Ironclad Ram": "On the unit sheet: strikes a unit or fortification it is adjacent to.",
  Ballista: "Out of mass combat it is a ranged weapon (Graham's R17): AR 4, Load 10, Mechanical, Powerful +8. It fires Ballista Bolts, in this pack (Graham, 9 December 2026)."
});

function siegeText(row) {
  const stats = `**${row.name}** — ${row.price}; level ${row.level}; damage ${row.damage || "—"}; ${SIZE_WORD[row.size] ?? row.size}; ${row.weight}; crew ${row.crew}; setup ${row.setup}; range ${row.range ? `${row.range} feet` : "—"}${row.traits ? `; ${row.traits}` : ""}.`;
  return `${md(`${stats}\n\n${siegeDescription(row.name)}`)}\n${md([KIND_NOTE[row.name], row.damage ? NOTE : ""].filter(Boolean).map((l) => `*${l}*`).join("\n\n"))}`;
}

function siegeItem(row) {
  const flags = { [MODULE_ID]: { siege: siegeFlag(row) } };
  if (row.name === "Ballista") {
    const doc = weapon({
      name: row.name, description: siegeText(row), price: whole(row.price), weight: whole(row.weight),
      damage: row.damage, damageType: "piercing", size: SIZE[row.size], fumbleDC: 16, group: "Bow", category: "Martial",
      traits: "AR 4, Load 10, Mechanical, Powerful +8, Range 100", itemLevel: whole(row.level), armourRending: 4, img: IMG.Ballista
    });
    Object.assign(doc.system, { attackMode: "missile", rangeIncrement: whole(row.range), range: `${whole(row.range)} ft`, hands: 2, reloadHands: 2, ammunitionFamily: "Ballista" });
    doc.flags = flags;
    return doc;
  }
  const doc = gear({
    name: row.name, description: siegeText(row), price: whole(row.price), weight: whole(row.weight), traits: row.traits,
    system: { itemSize: row.size, itemLevel: whole(row.level), gearCategory: "Siege engine", gearCategoryInferred: false },
    img: IMG[row.name] ?? "icons/svg/target.svg"
  });
  doc.flags = flags;
  return doc;
}

export const SIEGE_ROWS = siegeRows();

/**
 * BALLISTA BOLTS (Graham, 9 December 2026: "Ballista should have its own
 * bolts"; a bundle of 5 for 5 gp and 10 lb, level 0). Shaped as the core's
 * Bolts (10); compatibleWeaponGroup "Ballista" matches the Ballista's
 * ammunitionFamily and nothing else.
 */
export const BALLISTA_BOLTS = {
  _id: stableId("ammunition:Ballista Bolts"),
  name: "Ballista Bolts (5)", type: "ammunition", img: "icons/svg/item-bag.svg",
  system: {
    quantity: 5, weight: 10, price: 5, equipped: false, invested: false, hp: { value: 0, max: 0 }, traits: "",
    description: md([
      "**Ballista Bolts (5)** — 5 gp; level 0; 10 lb for the bundle of 5.",
      "Heavy, iron-headed bolts the length of a spear, made for the ballista.",
      "*Not printed in Echoes of Steel: added by Graham's ruling of 9 December 2026 (\"Ballista should have its own bolts\"). Only a Ballista fires them, and a Ballista fires nothing else.*"
    ].join("\n\n")),
    damage: "", armourRending: 0, compatibleWeaponGroup: "Ballista", itemLevel: 0, damageTypeOverride: "", rangeIncrementBonus: 0,
    damageModifier: 0, extraDamage: "", extraDamageType: "", splashDamage: 0, allowsSubdual: false, batchSize: 5
  },
  effects: [], folder: null, sort: 0, ownership: { default: 0 },
  flags: { [SYSTEM_ID]: { eosGrahamRuling: "2026-12-09" }, [MODULE_ID]: { ballistaBolts: true, block: "12b" } },
  _stats: { compendiumSource: null, duplicateSource: null, coreVersion: "14", systemId: SYSTEM_ID, systemVersion: "3.721.32", createdTime: null, modifiedTime: null, lastModifiedBy: null, exportSource: null }
};

export const SIEGE_WEAPONS = [...SIEGE_ROWS.map(siegeItem), BALLISTA_BOLTS];

/* ------------------------------------------------------------------ */
/* Siege Engineer                                                       */
/* ------------------------------------------------------------------ */

const B = BOOK_12.feats["SIEGE ENGINEER"];
export const SIEGE_ENGINEER = feat({
  name: featTitle("SIEGE ENGINEER"),
  category: "General",
  prerequisites: cleanPrerequisite(B.prerequisites),
  traits: "",
  description: `${md([`*${B.flavour}*`, `**Prerequisites** ${B.prerequisites}`, ...B.text].join("\n\n"))}\n${md([
    "*On the unit sheet, as the commander of a unit crewing a siege engine: the engine's setup time is shown halved, and \"Extra attack (Siege Engineer)\" spends one of your conviction points (the core's one a round) to let it make an additional attack this turn, loaded or not.*",
    "*\"Siegecraft Lore\" is the specialist skill of that name (Graham's R15).*"
  ].join("\n\n"))}`,
  flags: { eosMassCombat: true, eosBlock: "12b" }
});

export const FEATS_B12B = [SIEGE_ENGINEER];
export const PACKS_12B = [{ name: "eos-siege-weapons", label: "Echoes of Steel: Siege Weapons", extends: "gear", docs: SIEGE_WEAPONS }];
