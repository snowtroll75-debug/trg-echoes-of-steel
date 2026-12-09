/**
 * Echoes of Steel — Block 11b content: Chapter 8's twelve specific items
 * (one shield, five armours, six weapons), as one pack that joins the core's
 * `specific-items`.
 *
 * Each is built as the core builds its own seven: a base item with a
 * quality, a material and a rune line, shipped with the page's figures
 * (which the core reads as final for a specific item) and a record of what
 * was printed (`flags.trg-prime.specificItem`). Every level, price and
 * sentence is the book's own (book-text-block11.json).
 *
 * AS RULED BY GRAHAM, 8 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md):
 *   Q1  Whisperwind's AB is +2 and Wolf's Claw's +3 (the book prints +10
 *       and +15); and, the same day, "build Whisperwind with Volley";
 *   Q2  Silent Shadow casts Invisibility;
 *   Q3  the Cyclone Shield's "Elemental Form (air)" is Shape of the
 *       Elemental, air form; its stat line stands (its "CR" is its DR);
 *   Q4  the Grounded Greaves have HP 27 (the book prints 274), no DR and
 *       no Max Dex.
 *
 * An item's innate spells are the core's Spell Effect rune (R10), each at the
 * item's own printed activation. Through TRG Prime 3.721.32 (R-0088) a
 * specific item is read for every Spell Effect it prints, and a specific
 * shield is read at all.
 */
import { html, stableId, SYSTEM_ID, MODULE_ID } from "./builders.mjs";
import { BOOK_11 } from "./block11.mjs";

const STATS = Object.freeze({ coreVersion: "14", systemId: SYSTEM_ID, systemVersion: "3.721.32", createdTime: 1796688000000, modifiedTime: 1796688000000, lastModifiedBy: null, compendiumSource: null, duplicateSource: null });
const core = (kind, file) => `systems/${SYSTEM_ID}/assets/${kind}/${file}.png`;
const text = (l) => (typeof l === "string" ? l : `<em>${l.italic}</em>`);
const ROMAN = Object.freeze({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 });

/**
 * What each item is, beside the page. `stat` replaces the page's stat line
 * where a ruling changed it; `traits` is the trait line as built; `runes` is
 * the core's rune field; `notes` are said under the page's own words.
 */
export const SPECIFIC_11B = Object.freeze({
  "CYCLONE SHIELD": {
    type: "shield", img: core("shields", "heavy-steel-shield"), kind: "cycloneShield",
    system: { weight: 15, hp: 35, dr: 3, penalty: -1, defenceBonus: 4, category: "heavy", metal: true, shieldBashDamage: "1d6", shieldBashFumbleDC: 8, shieldBashDamageType: "bludgeoning", quality: "standard", material: "" },
    stat: "ACP -1; DB +4; HP 35; DR 3; Traits Metal, Balanced, Air Walk (special), Shape of the Elemental (air/special), Gust (special), Misty Step (special)",
    traits: ["Metal", "Balanced", "Air Walk (special)", "Shape of the Elemental (air/special)", "Gust (special)", "Misty Step (special)"],
    runes: "Spell Effect (Air Walk, 3/day), Spell Effect (Shape of the Elemental, 1/day), Spell Effect (Gust, At Will), Spell Effect (Misty Step, 3/day)",
    activationAP: 2,
    spells: [["Air Walk", "3/day"], ["Shape of the Elemental", "1/day"], ["Gust", "At Will"], ["Misty Step", "3/day"]],
    notes: [
      "Ruled by Graham on 8 December 2026: the book's \"Elemental Form\" is Shape of the Elemental, in its air form only; the shield's \"CR 3\" is its DR; DB +4, HP 35 and DR 3 stand as printed.",
      "Built as a heavy metal shield (15 lbs, as a Heavy Steel Shield; its bash is that shield's). Held, its four spells appear among your innate spells, each cast at 2 AP."
    ]
  },
  "GROUNDED GREAVES": {
    type: "armour", img: core("armour", "metal-greaves"), kind: "groundedGreaves",
    system: { weight: 15, hp: 27, dr: 0, penalty: -1, maxDexBonus: -1, maxDexModifier: -1, speedPenalty: 0, category: "Other", material: "metal", isHelmet: false, quality: "expert", coversTorso: false, coversArms: false, coversLegs: true },
    stat: "ACP -1; DB +1; HP 27; Traits Metal, Rigid, Expert, Lightweight, Potency I, Striding, Special (see below).",
    traits: ["Metal", "Rigid", "Expert", "Lightweight", "Potency I", "Striding", "Special (see below)"],
    runes: "Potency I, Striding",
    notes: [
      "Ruled by Graham on 8 December 2026: HP 27 (the book prints 274); no DR and no Max Dex, as the core's greaves (which lower a suit's Max Dex by 1).",
      "Worn, they give you the Grounded Greaves (Command) ability: press Use (1 AP, 3/day). For 10 minutes a Trip against you is rolled at disadvantage; whether you stand on a solid surface is yours and the GM's to say."
    ]
  },
  "LUMINOUS AEGIS": {
    type: "armour", img: core("armour", "plate"), kind: "luminousAegis",
    system: { weight: 23, hp: 92, dr: 6, penalty: -3, maxDexBonus: 6, speedPenalty: 0, category: "Heavy", material: "metal", isHelmet: false, quality: "master", coversTorso: true, coversArms: false, coversLegs: false },
    traits: ["Metal", "Rigid", "Master", "Lightweight", "Potency II", "Light (constant)", "Spell Turning (Special)", "Sunburst (special)"],
    runes: "Potency II, Spell Effect (Light, Constant), Spell Effect (Sunburst, 1/day)",
    activationAP: 2,
    spells: [["Light", "Constant"], ["Sunburst", "1/day"]],
    notes: [
      "Worn: Light is constant and Sunburst is among your innate spells (2 AP, 1/day). The armour wards you as a Spell Turning spell of PP 14 (the spell's own cost): when a spell targets you, you are asked whether to spend your reaction on the counteract check. Once you have, the ward rests for 1 minute."
    ]
  },
  "SILENT SHADOW": {
    type: "armour", img: core("armour", "full-chainmail"), kind: "silentShadow",
    system: { weight: 17, hp: 146, dr: 4, penalty: 0, maxDexBonus: 8, speedPenalty: 0, category: "Medium", material: "mithril", isHelmet: true, quality: "master", coversTorso: true, coversArms: true, coversLegs: true },
    traits: ["Master", "Mithril", "Lightweight", "Potency II", "Shadow III (+3 to stealth)"],
    runes: "Potency II, Shadow III, Spell Effect (Invisibility, 3/day)",
    activationAP: 2,
    spells: [["Invisibility", "3/day"]],
    after: "The armour grants the wearer ability to cast Invisibility as an innate spell.",
    notes: ["The book prints the activation and no spell. Ruled by Graham on 8 December 2026: Invisibility."]
  },
  "STORM SCALE": {
    type: "armour", img: core("armour", "scale"), kind: "stormScale",
    system: { weight: 30, hp: 175, dr: 4, penalty: -3, maxDexBonus: 3, speedPenalty: 0, category: "Medium", material: "dragonhide", dragonType: "light", isHelmet: false, quality: "expert", coversTorso: true, coversArms: true, coversLegs: true },
    traits: ["Expert", "Lightweight", "Full Dragonhide", "Electricity Resistance", "Potency I", "Line of Lightning (special)"],
    runes: "Potency I, Spell Effect (Line of Lightning, 3/day)",
    activationAP: 2,
    spells: [["Line of Lightning", "3/day"]],
    notes: ["\"Full Dragonhide\" is read as dragonhide scale that covers the arms and legs. Its electricity resistance is the hide's own: a light dragon's."]
  },
  "VERDANT VESTMENTS": {
    type: "armour", img: core("armour", "padded"), kind: "verdantVestments",
    system: { weight: 5, hp: 21, dr: 0, penalty: 0, maxDexBonus: 9, speedPenalty: 0, category: "Light", material: "", isHelmet: false, quality: "expert", coversTorso: true, coversArms: false, coversLegs: false },
    traits: ["Expert", "Potency I", "Shadow III", "Stoneguard I", "Speak with Plants (special)"],
    runes: "Potency I, Shadow III, Stoneguard I, Spell Effect (Speak with Plants, 1/day)",
    activationAP: 2,
    spells: [["Speak with Plants", "1/day"]],
    notes: ["Built as robes (the core's Padded, DR 0): the printed DR 1 is its Stoneguard I, which the rune adds."]
  },
  "DARK REAVER": {
    type: "weapon", img: core("weapons", "greatsword"), kind: "darkReaver",
    system: { weight: 8, damage: "2d6", damageType: "slashing", size: "large", fumbleDC: 20, group: "Sword", category: "Martial", armourRending: 0, quality: "master", material: "mithril" },
    traits: ["Mithril", "Deadly", "Mighty +2", "Serrated", "Keen", "Master", "Potency III", "Ghost Touch", "Life Stealing", "Toxic I"],
    runes: "Potency III, Ghost Touch, Life Stealing, Toxic I",
    notes: ["A Reaver's own Mighty +2 is not in the printed trait line; it is read as an omission and kept."]
  },
  EARTHGRASP: {
    type: "weapon", img: core("weapons", "warhammer"), kind: "earthgrasp",
    system: { weight: 6, damage: "1d8", damageType: "bludgeoning", size: "medium", fumbleDC: 12, group: "Hammer", category: "Martial", armourRending: 2, quality: "expert", material: "" },
    traits: ["AR 2", "Shove", "Expert", "Mighty +1", "Potency II", "Binding"],
    runes: "Potency II, Binding",
    notes: ["AR 2 is as printed (a warhammer has AR 1)."]
  },
  "ECHO EDGE": {
    type: "weapon", img: core("weapons", "broadsword"), kind: "echoEdge", spellAdder: 1,
    system: { weight: 2, damage: "1d8", damageType: "slashing", size: "medium", fumbleDC: 10, group: "Sword", category: "Martial", armourRending: 0, quality: "master", material: "mithril" },
    traits: ["Mithril", "Keen", "Deadly", "Master", "Potency IV", "Echoing", "Spell Adder +1 (special)"],
    runes: "Potency IV, Echoing Strikes",
    notes: ["\"Echoing\" is the Echoing Strikes rune. While you hold the sword it is a +1 Spell Adder."]
  },
  "THE PROTECTOR": {
    type: "weapon", img: core("weapons", "glaive"), kind: "theProtector",
    system: { weight: 10, damage: "1d10", damageType: "slashing", size: "large", fumbleDC: 17, group: "Polearm", category: "Martial", armourRending: 0, quality: "master", material: "eaog" },
    traits: ["Eaog", "Keen", "Deadly", "Reach", "Balanced", "Potency IV", "Guardian"],
    runes: "Potency IV, Guardian",
    notes: ["No quality is printed: its +2 damage is a Master weapon's, and it is built as one. \"(+1 die)\" is Eaog's. A glaive's Clumsy is not in the printed trait line and is read as dropped on purpose."]
  },
  WHISPERWIND: {
    type: "weapon", img: core("weapons", "longbow"), kind: "whisperwind",
    system: { weight: 3, damage: "1d8", damageType: "piercing", size: "large", fumbleDC: 11, group: "Bow", category: "Martial", armourRending: 0, quality: "expert", material: "densewood", attackMode: "missile", rangeIncrement: 100, range: "100 ft" },
    stat: "AB +2; Damage 1d8+1 P; Size L; FDC 11",
    traits: ["Densewood", "Expert", "Balanced", "Deadly", "Keen", "Volley", "Load 1", "Range 100", "Potency II", "Spellshot II", "Breeze Strike (special)"],
    traitLine: "Traits Densewood, Expert, Balanced, Deadly, Keen, Volley, Load 1, Range 100, Potency II, Spellshot II, Breeze Strike (special)",
    runes: "Potency II, Spellshot II, Spell Effect (Breeze Strike, 3/day)",
    activationAP: 1,
    spells: [["Breeze Strike", "3/day"]],
    notes: ["Ruled by Graham on 8 December 2026: AB +2 (the book prints +10), and the bow keeps a longbow's Volley, which the printed trait line leaves out."]
  },
  "WOLF'S CLAW": {
    type: "weapon", img: core("weapons", "scimitar"), kind: "wolfsClaw",
    system: { weight: 2, damage: "1d6", damageType: "slashing", size: "medium", fumbleDC: 12, group: "Sword", category: "Martial", armourRending: 0, quality: "master", material: "coldIron" },
    stat: "AB +3; Damage 1d6+2 S; Size M; FDC 12",
    traits: ["Finesse", "Mighty +2", "Parry", "Cold Iron", "Master", "Serrated", "Potency III", "Feral Fury"],
    runes: "Potency III, Feral Fury",
    notes: ["Ruled by Graham on 8 December 2026: AB +3 (the book prints +15)."]
  }
});

/** The core's key for a rune of the rune field, for the printed record. */
const RUNE_KEYS = Object.freeze({
  potency: "potency", shadow: "shadow", "ghost touch": "ghostTouch", "life stealing": "lifeStealing", "spell effect": "spellEffect",
  striding: "eosStriding", stoneguard: "eosStoneguard", toxic: "eosToxic", binding: "eosBinding", "echoing strikes": "eosEchoingStrikes",
  guardian: "eosGuardian", spellshot: "eosSpellshot", "feral fury": "eosFeralFury"
});

/** The rune field as the printed record keeps it: one entry a rune, a Spell Effect's spell in `printed`. */
export function runeRecord(field) {
  const out = [];
  const parts = String(field ?? "").match(/[^,(]+(?:\([^)]*\))?/g) ?? [];
  for (const raw of parts) {
    const printed = raw.trim();
    if (!printed) continue;
    const bare = printed.replace(/\s*\([^)]*\)/, "").trim();
    const m = /^(.*?)\s+(I|II|III|IV|V|VI)$/.exec(bare);
    const label = m ? m[1] : bare;
    const key = RUNE_KEYS[label.toLowerCase()];
    if (!key) throw new Error(`block11b: no rune key for "${label}"`);
    out.push({ key, label, tier: m ? ROMAN[m[2]] : 1, printed });
  }
  return out;
}

const QUALITY_BONUS = Object.freeze({ standard: 0, expert: 1, master: 2, legendary: 3 });
const title = (name) => String(name ?? "").split(" ").map((w, i) => (/^(OF|THE)$/.test(w) && i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase())).join(" ");
const traitsOf = (line) => String(line ?? "").split(" ").filter(Boolean).map(title).join(", ");

/** The page's own lines, with the stat line (and Whisperwind's trait line) as ruled. */
export function pageLines(entry, spec) {
  const lines = entry.lines.map(text);
  const isStat = (l) => /^(ACP|AB) /.test(l);
  const out = lines.map((l) => (spec.stat && isStat(l) ? spec.stat : spec.traitLine && /^Traits /.test(l) ? spec.traitLine : l));
  if (spec.after) out.push(spec.after);
  return out;
}

function specificDoc(entry) {
  const spec = SPECIFIC_11B[entry.name];
  if (!spec) throw new Error(`block11b: no build for ${entry.name}`);
  const name = title(entry.name);
  const magic = traitsOf(entry.traits);
  const description = html([`<strong>${magic}</strong>`, ...pageLines(entry, spec), ...spec.notes].join("\n\n"));
  const potency = runeRecord(spec.runes).find((r) => r.key === "potency")?.tier ?? 0;
  const base = { quantity: 1, price: entry.price, equipped: false, invested: false, traits: spec.traits.join(", "), description, proficiency: "", itemLevel: entry.level, superiorTraits: "", runes: spec.runes };
  let system;
  if (spec.type === "weapon") {
    const { weight, ...rest } = spec.system;
    system = {
      ...base, weight, hp: { value: 0, max: 0 }, attackBonus: 0, baseDamage: rest.damage, damageTypeOverride: "", hands: 1, twoHandedGrip: false,
      range: "", attackMode: "melee", rangeIncrement: 0, loaded: false, magazine: 0, reloadProgress: 0, usedQuickLoadThisRound: false, spinBonus: 0,
      attackedThisTurn: false, natural: false, ...rest
    };
  } else {
    const { weight, hp, ...rest } = spec.system;
    system = { ...base, weight, hp: { value: hp, max: hp }, hardness: 0, ...(spec.type === "shield" ? { brokenThreshold: 0, size: "medium", dragonType: "", handBound: false, fightDefensivelyPenalty: 0 } : {}), ...rest };
  }
  return {
    _id: stableId(`specific-items:${name}`),
    name, img: spec.img, type: spec.type, system,
    effects: [], folder: null, sort: 0, ownership: { default: 0 },
    flags: {
      [SYSTEM_ID]: {
        specificItem: {
          runes: runeRecord(spec.runes), runeText: spec.runes, traits: [...spec.traits], quality: spec.system.quality, material: spec.system.material,
          printedItemBonus: potency || QUALITY_BONUS[spec.system.quality] || 0,
          ...(spec.activationAP ? { activationAP: spec.activationAP } : {})
        }
      },
      [MODULE_ID]: { b11b: { kind: spec.kind, ...(spec.spellAdder ? { spellAdder: spec.spellAdder } : {}) }, magicTraits: magic }
    },
    _stats: { ...STATS }
  };
}

export const SPECIFIC_DOCS = [...BOOK_11.specificArmour, ...BOOK_11.specificWeapons].map(specificDoc);

export const PACKS_11B = [
  { name: "eos-specific-items", label: "Echoes of Steel: Specific Armour & Weapons", extends: "specific-items", docs: SPECIFIC_DOCS }
];
