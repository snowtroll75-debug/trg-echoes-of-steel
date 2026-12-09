/**
 * Echoes of Steel — Block 10b: Chapter 6's firearms. Ten firearms, their
 * ammunition and propellant, Firearm Training and Full Metal Crafting, and the
 * Gunslinger with Trick Shot and its four feats.
 *
 * The table rows, descriptions and the misfire table are the book's
 * (book-text-block10b.json, made by extract-book-block10b.py). The ammunition
 * and propellant rules are Graham's supplied text of 7 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md).
 *
 * AS RULED BY GRAHAM, 7 December 2026:
 *   the Blunderbuss fires Scatter Loads only;
 *   the untrained −4 and Clumsy "just reiterates the rule" for Exotic weapons,
 *     which the core applies;
 *   repair needs "the Gunsmithing specialist skill";
 *   the Gunslinger's Agile and Finesse are for "qualifying features" only;
 *   Trick Shot is free, and Ricochet takes "only the −4 (on existing multiple
 *     attack penalty)";
 *   Friendly Fire and Errant Shot look for an ally within the first range
 *     increment ("First range");
 *   half a reload is offered ("Offer yes");
 *   Piercing Core Rounds' AR 2 is added to the firearm's, and Ballistic
 *     doubles the sum.
 *
 * Through TRG Prime 3.721.28 (R-0082): a magazine with a Load of its own, half
 * a reload, a weapon loaded from a named stack, rounds that are not found
 * again, a fumble table of the weapon's own, and what a module may say of a
 * weapon's Fumble DC, of a shot fired engaged and of Armour Rending against
 * armour that is not rigid.
 *
 * READINGS, CONFIRMED BY GRAHAM ON 8 DECEMBER 2026 ("Yes to all readings to
 * confirm"; docs/ECHOES_OF_STEEL_RELEASE_NOTES_0.15.0.md):
 *   specialist rounds are sold "for the appropriate weapon type": one stack
 *     for handguns and one for rifles and support weapons;
 *   a firearm of the Support group fires Rifle Slugs ("Rifle/Support");
 *   Capacity 1 is a weapon loaded shot by shot (Load); more is a magazine.
 */
import fs from "node:fs";
import { ability, conditional, feat, changesEffect, noteEffect, stableId, weapon } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { weaponTrait, splitTraits } from "./block10a.mjs";
import { archetypeFrom } from "./block8.mjs";
import { archetypeFeatFrom } from "./block8b.mjs";

export const BOOK_10B = JSON.parse(fs.readFileSync(new URL("./book-text-block10b.json", import.meta.url), "utf8"));

const SYSTEM_ID = "trg-prime";
const STATS = { compendiumSource: null, duplicateSource: null, coreVersion: "14", systemId: "trg-prime", systemVersion: "3.721.28", createdTime: null, modifiedTime: null, lastModifiedBy: null, exportSource: null };
const whole = (v) => Math.trunc(Number(String(v ?? "").replace(/[^0-9.\-]/g, "")) || 0);
const core = (kind, file) => `systems/trg-prime/assets/${kind}/${file}.png`;
const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));
const DAMAGE_TYPES = Object.freeze({ B: "bludgeoning", P: "piercing", S: "slashing" });
const SIZES = Object.freeze({ T: "tiny", S: "small", M: "medium", L: "large", H: "huge" });
const traitNumber = (traits, word) => {
  const hit = traits.map((t) => t.match(new RegExp(`^${word}\\s+\\+?(\\d+)`, "i"))).find(Boolean);
  return hit ? Number(hit[1]) : 0;
};

/* ------------------------------------------------------------------ */
/* Firearms                                                             */
/* ------------------------------------------------------------------ */

/** The ten, by name: what the feats and the heritage name as martial. */
export const FIREARM_NAMES = Object.freeze(BOOK_10B.firearms.map((row) => row[0]));
/** The three groups the table prints. */
export const FIREARM_GROUPS = Object.freeze(["Handgun", "Rifle", "Support"]);

/**
 * What each firearm is loaded with, as the ammunition table's "Weapon" column
 * puts it: Handgun; Rifle/Support; Blunderbuss.
 */
export function firearmFamily(name, group) {
  if (/blunderbuss/i.test(name)) return "Blunderbuss";
  return group === "Handgun" ? "Handgun" : "Rifle";
}

const FIREARM_IMAGES = Object.freeze({ Handgun: "hand-crossbow", Rifle: "light-crossbow", Support: "heavy-crossbow" });

function firearmFrom(row) {
  const [name, price, level, damage, size, fdc, load, capacity, weight, group, traitCell] = row;
  const printed = splitTraits(traitCell).map(weaponTrait);
  const cap = whole(capacity);
  // The table's Load and Capacity, as the traits the core reads: a magazine of
  // more than one round refills for its Load (TRG Prime 3.721.28); a weapon of
  // one round is loaded for each shot.
  const traits = ["Exotic", ...printed, `Load ${whole(load)}`, ...(cap > 1 ? [`Magazine ${cap}`] : [])];
  const [dice, letter] = damage.split(/\s+/);
  const range = traitNumber(printed, "Range");
  const rules = [
    `Load ${whole(load)}, Capacity ${cap}: ${cap > 1 ? `it fires ${cap} times before it must be reloaded, for ${whole(load)} AP (or half, for half the rounds)` : `reloaded for ${whole(load)} AP after every shot`}.`,
    "Loaded with one kind of round and one propellant, chosen as the reload completes; each shot spends one of each.",
    "A fumble is rolled on the Firearm Fumble/Misfire table.",
    ...(printed.includes("Spread") ? ["Spread: fired with Scatter Shot (its own action), at every creature in a cone half its first range increment long."] : [])
  ];
  const doc = weapon({
    name, description: `${md(BOOK_10B.descriptions[name.toUpperCase()])}\n${applied(rules)}`, price: whole(price), weight: whole(weight),
    damage: dice, damageType: DAMAGE_TYPES[letter], size: SIZES[size], fumbleDC: whole(fdc), group,
    category: "Exotic", traits: traits.join(", "), itemLevel: whole(level), armourRending: traitNumber(printed, "AR"),
    img: core("weapons", FIREARM_IMAGES[group])
  });
  doc._id = stableId(`firearms:${name}`);
  doc.system.attackMode = "missile";
  doc.system.rangeIncrement = range;
  doc.system.range = `${range} ft`;
  doc.system.ammunitionFamily = firearmFamily(name, group);
  doc.system.loaded = false;
  doc.system.magazine = 0;
  doc.system.reloadProgress = 0;
  doc.flags = { [SYSTEM_ID]: { eosFirearm: true, eosCapacity: cap, eosLoad: whole(load), ...(cap > 1 ? { partialReload: true } : {}) } };
  doc._stats = { ...STATS };
  return doc;
}

export const FIREARMS_10B = BOOK_10B.firearms.map(firearmFrom);

/* ------------------------------------------------------------------ */
/* Ammunition and propellant                                            */
/* ------------------------------------------------------------------ */

/** Graham's supplied text, by entry. */
export const AMMUNITION_TEXT = Object.freeze({
  Bullet: "The most common form of ammunition used in handguns, these rounds are relatively inexpensive and reliable, making them the preferred choice of most firearm users. Bullets use the standard statistics of the firearm and provide no additional benefits or penalties.",
  "Rifle Slug": "Heavier than conventional handgun ammunition, rifle slugs are designed for use with long-barrelled firearms and support weapons. Rifle slugs use the standard statistics of the firearm and provide no additional benefits or penalties.",
  "Scatter Loads": "Rather than a single projectile, scatter loads release a cluster of smaller projectiles, allowing the wielder to threaten multiple opponents at close range. When used with a firearm possessing the Spread trait, scatter loads allow the weapon to attack all targets within a cone equal to half the weapon's first range increment. A single scatter load is expended regardless of the number of targets attacked.",
  "Piercing Core Rounds": "These specialist rounds contain a hardened core of exceptionally dense material, designed to penetrate armour and the natural defences of heavily protected creatures. Attacks made using piercing core rounds gain AR 2, which is added to any Armour Rending value already possessed by the firearm. The combined value is subject to the normal rules for the Ballistic trait.",
  "Incendiary Rounds": "Containing a volatile alchemical substance, these rounds erupt in a flash of intense heat upon striking their target. Attacks made using incendiary rounds inflict an additional 1d6 secondary fire damage. If the attack inflicts a critical injury, the target also takes 1d4 recurring fire damage.",
  "Crystalline Rounds": "Developed from ancient Kyraxi technology, these exceptionally rare rounds contain crystalline material that releases a devastating surge of energy upon impact. Attacks made using crystalline rounds inflict an additional 2d6 secondary force damage. The force damage is non-magical in nature. The unstable nature of crystalline ammunition increases the Fumble DC of the firearm by 2.",
  "Common Propellant": "An inexpensive and widely available alchemical compound, common propellant is the standard choice amongst firearm users. Common propellant provides no additional benefits or penalties and uses the standard statistics of the firearm.",
  "Refined Propellant": "A superior grade of alchemical propellant prized for its consistency and reliability. Professional marksmen and experienced gunsmiths favour its use when the reliability of their weapon is of particular importance. When using refined propellant, reduce the Fumble DC of the firearm by 2 (minimum 4).",
  "Synergised Propellant": "An advanced alchemical compound derived from ancient Kyraxi knowledge, synergised propellant represents the pinnacle of contemporary firearm technology. Its exceptional properties allow firearms to deliver more powerful attacks without sacrificing reliability. When using synergised propellant, reduce the Fumble DC of the firearm by 2 (minimum 4) and increase the base damage of the firearm by 2. These benefits are cumulative with any modifiers provided by the ammunition being used."
});

/** What a round does that the core's ammunition fields carry. */
export const ROUND_RULES = Object.freeze({
  "Piercing Core Rounds": { system: { armourRending: 2 }, key: "piercingCore" },
  "Incendiary Rounds": { system: { extraDamage: "1d6", extraDamageType: "fire" }, key: "incendiary" },
  "Crystalline Rounds": { system: { extraDamage: "2d6", extraDamageType: "force" }, key: "crystalline" }
});
/** What a propellant does: read by the module's weapon rule. */
export const PROPELLANT_RULES = Object.freeze({
  "Common Propellant": { key: "common", fumbleDc: 0, damage: 0 },
  "Refined Propellant": { key: "refined", fumbleDc: -2, damage: 0 },
  "Synergised Propellant": { key: "synergised", fumbleDc: -2, damage: 2 }
});
/** The family the propellant stacks are filed under; no weapon fires it as ammunition. */
export const PROPELLANT_FAMILY = "Firearm Propellant";

const AMMUNITION_NOTES = Object.freeze({
  "Scatter Loads": ["The Scatterlock Blunderbuss fires these and nothing else (Graham, 7 December 2026)."],
  "Piercing Core Rounds": ["Applied automatically: AR +2, added to the firearm's before Ballistic doubles it."],
  "Incendiary Rounds": ["Applied automatically: +1d6 fire damage; on a critical injury the target takes 1d4 recurring fire damage."],
  "Crystalline Rounds": ["Applied automatically: +2d6 force damage; the firearm's Fumble DC rises by 2 while they are loaded."],
  "Refined Propellant": ["Applied automatically while it is the propellant loaded: Fumble DC −2 (minimum 4)."],
  "Synergised Propellant": ["Applied automatically while it is the propellant loaded: Fumble DC −2 (minimum 4), damage +2."]
});

function stack(name, family, { batch, price, weight, variant = "", extra = {}, flags = {} }) {
  const full = variant ? `${name} (${variant})` : name;
  return {
    _id: stableId(`ammunition:${full}`),
    name: `${full} (${batch})`, type: "ammunition",
    img: "icons/svg/item-bag.svg",
    system: {
      quantity: batch, weight, price, equipped: false, invested: false, hp: { value: 0, max: 0 }, traits: "",
      description: `${md(AMMUNITION_TEXT[name])}\n${applied([
        ...(variant ? [`Made for ${variant === "Handgun" ? "handguns" : "rifles and support weapons"}: specialist ammunition "must be purchased or crafted for the appropriate weapon type and calibre".`] : []),
        ...(AMMUNITION_NOTES[name] ?? []),
        family === PROPELLANT_FAMILY ? "One charge is spent with every shot. Chosen when the firearm is loaded." : "Never recovered after a fight: \"it is impossible to recover working ammunition\"."
      ])}`,
      damage: "", armourRending: 0, compatibleWeaponGroup: family, itemLevel: 0, damageTypeOverride: "", rangeIncrementBonus: 0,
      damageModifier: 0, extraDamage: "", extraDamageType: "", splashDamage: 0, allowsSubdual: false, batchSize: batch, ...extra
    },
    effects: [], folder: null, sort: 0, ownership: { default: 0 },
    flags: { [SYSTEM_ID]: { noRecovery: true, ...flags } }, _stats: { ...STATS }
  };
}

function ammunitionFrom(row) {
  const [typeCell, price, weight, forWeapon] = row;
  const m = typeCell.match(/^(.*?)\s*\((\d+)\)$/);
  const name = m[1]; const batch = Number(m[2]);
  const base = { batch, price: whole(price), weight: whole(weight) };
  if (PROPELLANT_RULES[name]) return [stack(name, PROPELLANT_FAMILY, { ...base, flags: { eosPropellant: PROPELLANT_RULES[name].key } })];
  const rule = ROUND_RULES[name];
  if (rule) {
    return ["Handgun", "Rifle"].map((family) => stack(name, family, { ...base, variant: family, extra: rule.system, flags: { eosRound: rule.key } }));
  }
  const family = forWeapon === "Rifle/Support" ? "Rifle" : forWeapon;
  return [stack(name, family, { ...base, flags: { eosRound: "standard" } })];
}

export const AMMUNITION_10B = BOOK_10B.ammunition.flatMap(ammunitionFrom);

/* ------------------------------------------------------------------ */
/* Feats                                                                */
/* ------------------------------------------------------------------ */

const martial = (label) => (id, n) => changesEffect(id, `${n}: ${label}`, [], "Firearms are martial weapons for you, not exotic.", { weaponCategoryAs: { category: "Martial", names: [...FIREARM_NAMES] } });
export const firearmsAsMartial = martial;

const autoLine = (what) => `Applied automatically: ${what}`;
const useLine = (what) => `Use: ${what}`;
const offerLine = (what) => `Offered on screen: ${what}`;
const handLine = (what) => `By hand: ${what}`;

const FIREARM_TRAINING = feat({
  name: "Firearm Training", category: "General", traits: "Rare",
  description: `${md(["**RARE**", "*The mystery of firearms has been revealed to you.*", "You treat all Firearm weapons as martial instead of exotic."].join("\n\n"))}\n${applied([autoLine("the ten firearms of this book are martial weapons for you. A firearm renamed on the sheet is not recognised: keep the printed name.")])}`,
  flags: { eosBlock10b: true },
  effects: [martial("firearms")]
});

const FULL_METAL_CRAFTING = feat({
  name: "Full Metal Crafting", category: "General", traits: "Rare",
  description: `${md(["**RARE**", "*You can create both firearms, firearm ammunition and propellants.*", "You gain Gunsmithing as a Create specialty and may make Firearm items using any of the skills normally allowed to do so. Each item requires a formula for you to be able to make it."].join("\n\n"))}\n${applied([autoLine("the Gunsmithing specialist skill is added to your sheet (Graham, 7 December 2026: repairing a firearm \"requires the Gunsmithing specialist skill\")."), handLine("the formula each item needs.")])}`,
  flags: { eosBlock10b: true, grantedSpecialistSkills: "Gunsmithing" }
});

/** Trick Shot, as the book's box prints it. */
export const TRICK_SHOT_TEXT = Object.freeze([
  "**Trick Shot** (Flourish, Focus)",
  "When you make a firearm attack, you may apply one of the following effects to the attack (choose before rolling damage):",
  "**Pin Shot** The target must succeed a Reflex save or become Slowed 1 until the end of their next turn.",
  "**Ricochet** You may make a second attack roll at –4 against another creature within 10 feet of the original target. This second attack deals half damage if it hits.",
  "**Disarming Crack** If the target is wielding a weapon, they must succeed a Fortitude save or become Flat-Footed until the end of their next turn due to the disorienting blast.",
  "All saving throws are made against your Attack DC."
]);

const TRICK_SHOT_NOTES = [
  offerLine("after a firearm Strike of yours at a creature, at no AP (Graham, 7 December 2026), while its Focus use is unspent. Declining leaves it for a later Strike."),
  "Focus: one use, spent when you apply a Trick Shot and restored by Refocus (the core's rule for a Focus ability with no printed count). Flourish: once a turn.",
  "Pin Shot and Disarming Crack are offered when the Strike hits; Ricochet whatever the roll; Smoke Veil and Forceback Shot with Trick Shot Expansion.",
  "Ricochet: a second Strike at −4 beside your multiple attack penalty as it stands, at a creature you pick within 10 feet of the first; half damage; it spends no second round.",
  "A Partial save is a Failure (the core rule for a result a text does not name)."
];

const TRICK_SHOT = ability({
  name: "Trick Shot", traits: "Flourish, Focus", flags: { eosGranted: "Gunslinger", eosBlock10b: true },
  description: `${md(TRICK_SHOT_TEXT.join("\n\n"))}\n${applied(TRICK_SHOT_NOTES)}`
});

const GUNSLINGER = archetypeFrom("GUNSLINGER", {
  grantedFeats: "Quick Draw",
  grantedAbilities: "Trick Shot",
  flags: { eosBlock10b: true },
  extra: [
    "Agile and Finesse: for qualifying for class features, feats and effects only (Graham, 7 December 2026). Your firearms do not gain the traits' own benefits.",
    autoLine("Quick Draw is granted. By hand: it is for firearms only."),
    offerLine("Trick Shot, on its own entry.")
  ]
});
// The printed "Dex 2+" in the picker's notation.
GUNSLINGER.system.prerequisites = "Level 2, Dex +2, Firearm Training, Mental Focus 2 ranks";
GUNSLINGER.system.description = `${GUNSLINGER.system.description}\n${md(TRICK_SHOT_TEXT.join("\n\n"))}`;

const FIREARM_ATTACK = { checkTypes: ["attack"], attackGroups: FIREARM_GROUPS.map((g) => g.toLowerCase()) };

const SPECS_10B = Object.freeze({
  "DEADEYE'S DISCIPLINE": {
    flags: {
      eosBlock10b: true,
      conditionals: [conditional({ kind: "modifier", value: 1, type: "circumstance", label: "Deadeye's Discipline", scope: "The target is Flat-Footed, Distracted or in Partial Cover", auto: false, when: FIREARM_ATTACK })]
    },
    extra: [offerLine("a tick box on firearm attacks: +1 circumstance against a target that is Flat-Footed, Distracted or in Partial Cover."), autoLine("Trick Shot's saves are set by your Mental Focus where that is the higher.")]
  },
  "FAN THE HAMMER": {
    flags: { eosBlock10b: true },
    extra: [useLine("2 AP, once a turn (Flourish). Target the creature first. Two Strikes with a Handgun-group firearm, each at −3; one round and one charge are spent. If both hit, the second deals 1d6 more precision damage."), "\"One-handed firearm\" is read as a firearm of the Handgun group."]
  },
  "ONE LAST SHOT": {
    flags: { eosBlock10b: true },
    extra: [useLine("0 AP, when you take damage or an attack that would leave you dying. Target the creature that attacked you: one firearm Strike at it. Focus: one use, restored by Refocus (the core spends it)."), handLine("if the Strike hits and drops the enemy, you stay at 1 HP and become Fatigued 1 (the GM sets your HP).")]
  },
  "TRICK SHOT EXPANSION": {
    flags: { eosBlock10b: true },
    extra: [offerLine("Smoke Veil and Forceback Shot join Trick Shot's choices."), "Smoke Veil: the target and every creature adjacent to it are Concealed until the end of your next turn. Forceback Shot: on a hit, a Fortitude save or pushed 5 feet; on a critical hit, 10 feet and Prone with no save printed (the GM moves the token)."]
  }
});

export const GUNSLINGER_FEATS = Object.freeze(Object.keys(SPECS_10B));
const GUNSLINGER_FEAT_DOCS = GUNSLINGER_FEATS.map((printed) => {
  const doc = archetypeFeatFrom(printed, SPECS_10B[printed]);
  // Built by Block 8b's maker, and Block 10b's own.
  delete doc.flags[SYSTEM_ID].eosBlock8b;
  return doc;
});

export const FEATS_10B = [FIREARM_TRAINING, FULL_METAL_CRAFTING, GUNSLINGER, ...GUNSLINGER_FEAT_DOCS];
export const ABILITIES_10B = [TRICK_SHOT];

/* ------------------------------------------------------------------ */
/* Packs                                                                */
/* ------------------------------------------------------------------ */

export const PACKS_10B = [
  { name: "eos-firearms", label: "Echoes of Steel: Firearms", extends: "weapons", docs: FIREARMS_10B },
  { name: "eos-ammunition", label: "Echoes of Steel: Ammunition & Propellant", extends: "ammunition", docs: AMMUNITION_10B }
];
