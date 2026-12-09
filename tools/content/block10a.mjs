/**
 * Echoes of Steel — Block 10a content: Chapter 6's gear. 15 armours, 5
 * shields, 31 weapons and 12 goods and tools, as four packs.
 *
 * Every figure is the book's own cell (book-text-block10a.json, cut by
 * extract-book-block10a.py); nothing here retypes a number. What this file
 * adds is how a printed cell is read, and each reading is named.
 *
 * AS RULED BY GRAHAM, 7 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md):
 *   Q5  Waterproof has been removed; Arms, Legs or Head in an armour's traits
 *       means it protects that area as well, as in the core;
 *   Q7  a weapon with a people's name among its traits is one proficiency
 *       step easier for that people (the core already reads the trait);
 *   Q8  the Starbound Aegis: −10 initiative, and "on the battlefield" is
 *       "during an encounter";
 *   Q9  armour bonuses with no printed type are item bonuses;
 *   Q15 "Reload N" is Load N, and the Ashrake's "Piercing" is Penetrating;
 *   Q17 the Skyrun Hauberk and Scytharis descriptions (supplied), Serexis's
 *       "Versatile P", Frostforged with no footnote; Forgeplate and the
 *       Hornbow are right as printed.
 *
 * AND AGAIN THAT AFTERNOON, on 0.14.0's readings:
 *   Insulated and Flame Resistant are the Core Rulebook's traits (page 153):
 *     +1 DR against electricity and against fire, applied through the core's
 *     typed armour DR (TRG Prime 3.721.26), as Forgeplate's "Bludgeoning DR
 *     +2" is;
 *   the Ashrake's Range is 80 ("have amended the rulebook");
 *   the Dartcaster fires the core's blowgun darts, the Slingblade and the
 *     Thurnock sling bullets ("Correct");
 *   shield categories follow Defence Bonus as the core's shields do (1
 *     light, 2 and 3 heavy, 4 tower), with that category's bash ("Yes");
 *   the Targe's Versatile S bash is the core's (3.721.26);
 *   Iron Fang belongs to both groups ("Both"): its group stays as printed,
 *     "Polearm/Spear", which TRG Prime 3.721.27 reads as both (R-0080).
 *
 * READINGS, NOT YET CONFIRMED: the Ashen Glaive's "Rigid" is kept as printed.
 */
import fs from "node:fs";
import { conditional, gear, stableId, weapon } from "./builders.mjs";

export const BOOK_10A = JSON.parse(fs.readFileSync(new URL("./book-text-block10a.json", import.meta.url), "utf8"));

const STATS = { compendiumSource: null, duplicateSource: null, coreVersion: "14", systemId: "trg-prime", systemVersion: "3.721.26", createdTime: null, modifiedTime: null, lastModifiedBy: null };
const whole = (v) => Math.trunc(Number(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0);
const upper = (s) => String(s ?? "").toUpperCase();
const core = (kind, file) => `systems/trg-prime/assets/${kind}/${file}.png`;

/** The eleven peoples (and their heritages) the gear tables name. */
export const PEOPLES = Object.freeze(["Akindri", "Astoriath", "Bodachi", "Drazhkarin", "Jungaliath", "Kyraxi", "Minoth", "Mithgarim", "Numari", "Sundrathar", "Tundaroth", "Undgar"]);

/* ------------------------------------------------------------------ */
/* Graham's text, 7 December 2026                                       */
/* ------------------------------------------------------------------ */

/**
 * The book as Graham has since amended it (7 December 2026): "Range 80, have
 * amended the rulebook". The supplied text still prints the Ashrake's row
 * without it.
 */
export const TABLE_CHANGES_10A = Object.freeze({ Ashrake: Object.freeze({ addTraits: Object.freeze(["Range 80"]) }) });

export const SUPPLIED_10A = Object.freeze({
  "SKYRUN HAUBERK": "Crafted by the Akindri, the Skyrun Hauberk consists of finely interlocking metal rings layered over an insulated lining, offering protection against both physical attacks and the biting cold of exposed mountain peaks. Its flexible construction distributes weight evenly across the wearer’s body, allowing for freedom of movement without sacrificing protection. Favoured by Akindri warriors and travellers, the hauberk is particularly suited to combat in harsh, windswept environments where heavier, more restrictive armour would prove cumbersome.",
  SCYTHARIS: "A traditional weapon of the Bodachi, the Scytharis is a broad, crescent-shaped sword with a finely honed cutting edge. Its distinctive curvature and forward-weighted blade lend themselves to sweeping strikes, allowing a skilled wielder to engage multiple opponents in rapid succession. Though capable of delivering devastating cuts, its unusual balance makes it difficult to master. Bodachi warriors favour the Scytharis for its fluid, sweeping fighting style, particularly when facing numerous opponents upon the open desert plains."
});

/** The book's description of an entry, or Graham's where he supplied one. */
export function describe(kind, name) {
  const key = upper(name).replace(/\s*\(\d+\)$/, "");
  if (SUPPLIED_10A[key]) return SUPPLIED_10A[key];
  return (BOOK_10A[`${kind}Descriptions`]?.[key] ?? []).join("\n\n");
}

/* ------------------------------------------------------------------ */
/* Traits as printed, and as read                                       */
/* ------------------------------------------------------------------ */

/** A printed trait cell, split. */
export const splitTraits = (cell) => String(cell ?? "").split(",").map((t) => t.trim()).filter(Boolean);

/**
 * One printed weapon trait, as the core writes it.
 *   "Frostforged*"  → Frostforged   (Q17: no footnote)
 *   "Versatile P-"  → Versatile P   (Q17)
 *   "Reload 2"      → Load 2        (Q15)
 *   "Piercing"      → Penetrating   (Q15; the Ashrake)
 *   "Range 20'"     → Range 20
 *   "Thrown 20"     → Thrown 20 ft  (as the core's Dagger and Javelin)
 */
export function weaponTrait(printed) {
  let t = String(printed ?? "").trim().replace(/\*$/, "").replace(/-$/, "").replace(/'$/, "");
  t = t.replace(/^Reload\s+(\d+)$/i, "Load $1");
  if (/^Piercing$/i.test(t)) t = "Penetrating";
  const thrown = t.match(/^Thrown\s+(\d+)(?:\s*ft)?$/i);
  if (thrown) t = `Thrown ${thrown[1]} ft`;
  return t;
}

const DAMAGE_TYPES = Object.freeze({ B: "bludgeoning", P: "piercing", S: "slashing" });
const SIZES = Object.freeze({ T: "tiny", S: "small", M: "medium", L: "large", H: "huge" });
const traitNumber = (traits, word) => {
  const hit = traits.map((t) => t.match(new RegExp(`^${word}\\s+\\+?(\\d+)`, "i"))).find(Boolean);
  return hit ? Number(hit[1]) : 0;
};

/* ------------------------------------------------------------------ */
/* Weapons                                                              */
/* ------------------------------------------------------------------ */

/** The core image nearest each weapon: its group's, by size. */
const WEAPON_IMAGES = Object.freeze({
  "Hooked Sickle": "sickle", Stonefang: "club", Windcutter: "shuriken", "Ashen Glaive": "glaive", Fellthorn: "long-spear",
  "Flanged Mace": "heavy-mace", "Iron Fang": "long-spear", Ravager: "halberd", Reaver: "greatsword", Sabre: "scimitar",
  Talion: "katana", Thornlash: "spiked-chain", "War Spear": "spear", Bracchus: "warhammer", Drakhal: "greatsword",
  Frostcleaver: "warhammer", Karnax: "mattock", Kragblade: "broadsword", Scytharis: "khopesh", Serexis: "bastard-sword",
  Solbrand: "rapier", Valdyran: "battle-axe", "Verdant Fang": "spear", Vorath: "greataxe", Xeraph: "short-sword",
  Slingblade: "sling", Thurnock: "sling", Hornbow: "composite-shortbow", Skyrend: "javelin", Ashrake: "heavy-crossbow", Dartcaster: "hand-crossbow"
});

/** R4: what a fired weapon draws on, where its group does not already say. */
export const AMMUNITION_FAMILIES = Object.freeze({ Dartcaster: "Blowgun" });

function weaponFrom(row) {
  const [name, price, level, damage, size, fdc, weight, group, traitCell] = row.cells;
  const category = row.section.match(/(SIMPLE|MARTIAL|EXOTIC)/)[1];
  const printed = [...splitTraits(traitCell).map(weaponTrait), ...(TABLE_CHANGES_10A[name]?.addTraits ?? [])];
  const traits = category === "EXOTIC" ? ["Exotic", ...printed] : printed;
  const [dice, letter] = damage.split(/\s+/);
  const range = traitNumber(printed, "Range");
  const ranged = row.section.startsWith("RANGED");
  const doc = weapon({
    name, description: describe("weapon", name), price: whole(price), weight: whole(weight),
    damage: dice, damageType: DAMAGE_TYPES[letter], size: SIZES[size], fumbleDC: whole(fdc), group,
    category: category.charAt(0) + category.slice(1).toLowerCase(), traits: traits.join(", "),
    itemLevel: whole(level), armourRending: traitNumber(printed, "AR"), img: core("weapons", WEAPON_IMAGES[name])
  });
  // A weapon in the ranged table is fired (it prints a Range) or, with Thrown and no Range, thrown.
  if (ranged) {
    const thrown = !range && printed.some((t) => /^Thrown\b/i.test(t));
    doc.system.attackMode = thrown ? "thrown" : "missile";
    if (range) { doc.system.rangeIncrement = range; doc.system.range = `${range} ft`; }
    if (AMMUNITION_FAMILIES[name]) doc.system.ammunitionFamily = AMMUNITION_FAMILIES[name];
  }
  return doc;
}

export const WEAPONS_10A = BOOK_10A.weapons.map(weaponFrom);

/* ------------------------------------------------------------------ */
/* Armour                                                               */
/* ------------------------------------------------------------------ */

const mod = (label, value, scope, when, auto = true) => conditional({ kind: "modifier", value, type: "item", label, scope, auto, when });

/**
 * The bonuses printed in the armour table's traits column (Q9: item bonuses).
 * One the roll itself settles arrives ticked; one that needs a person's
 * judgement ("in dim light", "in desert") is a tick box with the book's words.
 */
export const ARMOUR_BONUSES = Object.freeze({
  "+1 reflex": (n) => [mod(n, 1, "Reflex saves", { checkTypes: ["save"], subjects: ["reflex"] })],
  "+1 fortitude": (n) => [mod(n, 1, "Fortitude saves", { checkTypes: ["save"], subjects: ["fortitude"] })],
  "+2 Swim": (n) => [mod(n, 2, "Swim checks", { checkTypes: ["skill"], actions: ["swim"] })],
  "+1 Stealth in dim light": (n) => [mod(n, 1, "Stealth in dim light — tick if it is", { checkTypes: ["skill"], subjects: ["stealth"] }, false)],
  "+1 hide in desert": (n) => [mod(n, 1, "Hiding in desert — tick if you are", { checkTypes: ["skill"], subjects: ["stealth"] }, false)],
  "+1 stealth in jungle": (n) => [mod(n, 1, "Stealth in jungle — tick if you are", { checkTypes: ["skill"], subjects: ["stealth"] }, false)],
  "+1 Will vs fear": (n) => [
    mod(n, 1, "Will saves against fear", { checkTypes: ["save"], subjects: ["will"], traits: ["fear"] }),
    mod(n, 1, "A Will save against fear — tick if this is one", { checkTypes: ["save"], subjects: ["will"], not: { traits: ["fear"] } }, false)
  ],
  "+1 vs poison": (n) => [
    mod(n, 1, "Saving throws against poison", { checkTypes: ["save"], traits: ["poison"] }),
    mod(n, 1, "A save against poison — tick if this is one", { checkTypes: ["save"], not: { traits: ["poison"] } }, false)
  ],
  "+2 vs essence": (n) => [
    mod(n, 2, "Saving throws against essence effects", { checkTypes: ["save"], traits: ["essence"] }),
    mod(n, 2, "A save against an essence effect — tick if this is one", { checkTypes: ["save"], not: { traits: ["essence"] } }, false)
  ]
});

/**
 * The armour's own DR against one damage type (TRG Prime 3.721.26,
 * `flags.trg-prime.drByType`). Insulated and Flame Resistant are the Core
 * Rulebook's traits (page 153; Graham, 7 December 2026), at the figures the
 * core gives them: +1 against electricity, +1 against fire.
 */
export const ARMOUR_TYPED_DR = Object.freeze({
  "Bludgeoning DR +2": Object.freeze({ type: "bludgeoning", value: 2, note: "Bludgeoning DR +2: this armour's DR is 2 higher against bludgeoning damage." }),
  Insulated: Object.freeze({ type: "electricity", value: 1, note: "Insulated: +1 DR against electricity damage." }),
  "Flame Resistant": Object.freeze({ type: "fire", value: 1, note: "Flame Resistant: +1 DR against fire damage." })
});

const ARMOUR_IMAGES = Object.freeze({
  "Astrilion Veil": "padded", Lunaris: "leather", Marea: "leather", Siroc: "padded", Verdanith: "reinforced-leather",
  Aurathal: "chain", Karnath: "hardened-leather", Ignarok: "scale", "Skyrun Hauberk": "chain", Wyrmscale: "scale",
  Drakthar: "full-platemail", Forgeplate: "plate", Glacierguard: "splint", Valis: "full-platemail", Xerathim: "banded"
});

function armourFrom(row) {
  const [name, level, price, acp, maxDex, dr, hp, speed, weight, traitCell] = row.cells;
  const printed = splitTraits(traitCell).filter((t) => t !== "Waterproof"); // Q5: removed
  const bonuses = printed.filter((t) => ARMOUR_BONUSES[t]);
  const traits = printed.filter((t) => !ARMOUR_BONUSES[t] && t !== "Bludgeoning DR +2");
  const has = (word) => traits.some((t) => t.toLowerCase() === word);
  const notes = [
    ...bonuses.map((b) => `${b} (an item bonus).`),
    ...printed.filter((t) => ARMOUR_TYPED_DR[t]).map((t) => ARMOUR_TYPED_DR[t].note)
  ];
  const conditionals = bonuses.flatMap((b) => ARMOUR_BONUSES[b](name));
  const drByType = Object.fromEntries(printed.filter((t) => ARMOUR_TYPED_DR[t]).map((t) => [ARMOUR_TYPED_DR[t].type, ARMOUR_TYPED_DR[t].value]));
  const flags = { ...(conditionals.length ? { conditionals } : {}), ...(Object.keys(drByType).length ? { drByType } : {}) };
  return {
    _id: stableId(`armour:${name}`),
    name, img: core("armour", ARMOUR_IMAGES[name]), type: "armour",
    system: {
      quantity: 1, weight: whole(weight), price: whole(price), equipped: false, invested: false,
      hp: { value: whole(hp), max: whole(hp) },
      traits: traits.join(", "),
      description: [describe("armour", name), ...notes].filter(Boolean).join("\n\n"),
      category: { "LIGHT ARMOUR": "Light", "MEDIUM ARMOUR": "Medium", "HEAVY ARMOUR": "Heavy" }[row.section],
      material: has("metal") ? "Metal" : "", isHelmet: has("head"),
      dr: whole(dr), hardness: 0, penalty: whole(acp), proficiency: "", maxDexBonus: whole(maxDex), speedPenalty: whole(speed),
      itemLevel: whole(level),
      // Q5: Full is a whole suit's arms and legs, as the core's Full suits; Arms, Legs and Head name their own.
      coversTorso: true, coversArms: has("full") || has("arms"), coversLegs: has("full") || has("legs")
    },
    effects: [], folder: null, sort: 0, ownership: { default: 0 },
    flags: Object.keys(flags).length ? { "trg-prime": flags } : {},
    _stats: { ...STATS }
  };
}

export const ARMOUR_10A = BOOK_10A.armour.map(armourFrom);

/* ------------------------------------------------------------------ */
/* Shields                                                              */
/* ------------------------------------------------------------------ */

/** The category a Defence Bonus stands for among the core's shields, and that category's bash. */
export const shieldCategory = (db) => (db >= 4 ? "tower" : db >= 2 ? "heavy" : "light");
const BASH = Object.freeze({ light: ["1d4", 6], heavy: ["1d6", 8], tower: ["1d8", 10] });

/** What each shield is made of, from its description. */
const SHIELD_FACTS = Object.freeze({
  Pavise: { metal: true, img: "tower-shield" },
  Sentinnus: { metal: false, img: "light-wooden-shield" },
  "Starbound Aegis": { metal: true, img: "tower-shield" },
  Stonewark: { metal: true, img: "heavy-steel-shield" },
  Targe: { metal: true, img: "light-steel-shield" }
});

/** The rules printed in three of the descriptions. */
export const SHIELD_RULES = Object.freeze({
  Pavise: {
    conditionals: [
      mod("Pavise", 2, "Saving throws against fire effects", { checkTypes: ["save"], traits: ["fire"] }),
      mod("Pavise", 2, "A save against a fire effect — tick if this is one", { checkTypes: ["save"], not: { traits: ["fire"] } }, false)
    ],
    note: "Against an attack with the fire trait, add 2 (item) to your DB as well (applied by hand)."
  },
  "Starbound Aegis": {
    conditionals: [
      conditional({ kind: "modifier", value: -10, type: "untyped", label: "Starbound Aegis", scope: "Initiative", auto: true, when: { checkTypes: ["initiative"] } }),
      mod("Starbound Aegis", 2, "Diplomacy, Intimidate and Leadership during an encounter — tick if you are in one", { checkTypes: ["skill", "specialist"], subjects: ["diplomacy", "intimidate", "leadership"] }, false)
    ],
    note: "The −10 to initiative applies while the shield is slung as well as held (Graham, 7 December 2026); it is applied while the shield is equipped."
  },
  // "When used to shield bash, it gains the versatile-s trait": the core's own choice of type (3.721.26).
  Targe: { bashVersatile: "slashing" }
});

function shieldFrom(row) {
  const [name, price, level, db, acp, weight, dr, hp] = row.cells;
  const category = shieldCategory(whole(db));
  const rule = SHIELD_RULES[name] ?? {};
  const flags = {};
  if (rule.conditionals) flags.conditionals = rule.conditionals;
  if (rule.bashVersatile) flags.bashVersatile = rule.bashVersatile;
  return {
    _id: stableId(`shields:${name}`),
    name, img: core("shields", SHIELD_FACTS[name].img), type: "shield",
    system: {
      quantity: 1, weight: whole(weight), price: whole(price), equipped: false, invested: false,
      hp: { value: whole(hp), max: whole(hp) },
      traits: "",
      description: [describe("shield", name), rule.note].filter(Boolean).join("\n\n"),
      dr: whole(dr), hardness: 0, brokenThreshold: 0, proficiency: "", penalty: whole(acp), defenceBonus: whole(db),
      category, metal: SHIELD_FACTS[name].metal, itemLevel: whole(level),
      shieldBashDamage: BASH[category][0], shieldBashFumbleDC: BASH[category][1], shieldBashDamageType: "bludgeoning"
    },
    effects: [], folder: null, sort: 0, ownership: { default: 0 },
    flags: Object.keys(flags).length ? { "trg-prime": flags } : {},
    _stats: { ...STATS }
  };
}

export const SHIELDS_10A = BOOK_10A.shields.map(shieldFrom);

/* ------------------------------------------------------------------ */
/* Goods and tools                                                      */
/* ------------------------------------------------------------------ */

const tick = (label, value, scope, when) => conditional({ kind: "modifier", value, type: "item", label, scope, auto: false, when });
const tickAdv = (label, scope, when) => conditional({ kind: "advantage", label, scope, auto: false, when });

/** The printed effects a check can carry: each a tick box with the book's words. The rest is text. */
export const GOODS_RULES = Object.freeze({
  "Aquasteel Canteen": [tickAdv("Aquasteel Canteen", "Survival checks related to desert travel — tick if this is one", { checkTypes: ["skill"], subjects: ["survival"] })],
  "Boneweave Bandages (10)": [tick("Boneweave Bandages", 10, "Medicine checks to stabilise or stop bleeding — tick if you use one", { checkTypes: ["skill"], subjects: ["medicine"] })],
  "Duskveil Mask": [
    tick("Duskveil Mask", 5, "Stealth in dim or dark environments — tick if you are in one", { checkTypes: ["skill"], subjects: ["stealth"] }),
    tick("Duskveil Mask", 5, "Fortitude against airborne toxins — tick if this is one", { checkTypes: ["save"], subjects: ["fortitude"] })
  ],
  "Ironspike Pitons (5)": [tick("Ironspike Pitons", 10, "Climbing with a rope secured by pitons — tick if it is", { checkTypes: ["skill"], subjects: ["climbing"] })],
  "Iron Wind Compass": [tick("Iron Wind Compass", 15, "Sense Direction", { checkTypes: ["skill"], actions: ["senseDirection"] })],
  "Silentstep Boots": [tick("Silentstep Boots", 5, "Stealth when moving on natural surfaces — tick if you are", { checkTypes: ["skill"], subjects: ["stealth"] })],
  "Stormweave Cloak": [tickAdv("Stormweave Cloak", "Survival checks to endure harsh weather — tick if this is one", { checkTypes: ["skill"], subjects: ["survival"] })]
});

const GEAR_SIZES = Object.freeze({ T: "T", S: "S", M: "M", L: "L" });
/** What a character wears to use it (the rest is carried). */
const GEAR_CATEGORY = Object.freeze({ "Duskveil Mask": "Clothing", "Seeker Goggles": "Clothing", "Silentstep Boots": "Clothing", "Stormweave Cloak": "Clothing" });

function goodsFrom(row) {
  const [name, price, size, level, weight, effect] = row.cells;
  const batch = name.match(/\s*\((\d+)\)$/);
  // "Firestones (10)" is ten of them: the item is one, the stack ten, and the printed price and weight the stack's.
  const doc = gear({
    name: batch ? name.slice(0, batch.index) : name, description: [describe("goods", name), effect].filter(Boolean).join("\n\n"), price: whole(price), weight: whole(weight),
    flags: GOODS_RULES[name] ? { conditionals: GOODS_RULES[name] } : {},
    system: { itemSize: GEAR_SIZES[size], itemLevel: whole(level), gearCategory: GEAR_CATEGORY[name] ?? "Goods", gearCategoryInferred: false, ...(batch ? { quantity: Number(batch[1]) } : {}) },
    img: "icons/containers/bags/pack-leather-brown.webp"
  });
  if (batch) { doc.system.price = whole(price) / Number(batch[1]); doc.system.weight = whole(weight) / Number(batch[1]); }
  return doc;
}

export const GOODS_10A = BOOK_10A.goods.map(goodsFrom);

/* ------------------------------------------------------------------ */
/* The packs                                                            */
/* ------------------------------------------------------------------ */

export const PACKS_10A = [
  { name: "eos-weapons", label: "Echoes of Steel: Weapons", extends: "weapons", docs: WEAPONS_10A },
  { name: "eos-armour", label: "Echoes of Steel: Armour", extends: "armour", docs: ARMOUR_10A },
  { name: "eos-shields", label: "Echoes of Steel: Shields", extends: "shields", docs: SHIELDS_10A },
  { name: "eos-gear", label: "Echoes of Steel: Goods & Tools", extends: "gear", docs: GOODS_10A }
];
