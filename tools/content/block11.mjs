/**
 * Echoes of Steel — Block 11a content: Chapter 8's 19 runes (34 pack entries,
 * one per tier) and 13 wondrous items (31), as two packs.
 *
 * Every level, price and sentence is the book's own (book-text-block11.json,
 * cut by extract-book-block11.py). What this file adds is how an entry is
 * read, and each reading is named.
 *
 * AS RULED BY GRAHAM, 8 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md):
 *   Q5  Toxic II and III: a secondary critical at −40 and at −20;
 *   Q6  Celerity answers every initiative roll;
 *   Q7  Rebounding Force: the wearer takes the damage in full;
 *   Q8  the Feathered Cap's text, rewritten (below);
 *   Q10 readings R1 to R15, and R16 and R17 with "Happy with your rulings".
 *
 * The runes' rules are in module/block11-automations.mjs (RUNE_SPECS), which
 * registers them with the core; the pack entries here are the same runes for
 * reading and for the compendium, as the core's own runes pack is.
 */
import fs from "node:fs";
import { gear, stableId } from "./builders.mjs";
import { RUNE_SPECS, TOXIC_TIERS, STEED_WARP_PP, tierText } from "../../module/block11-automations.mjs";

export const BOOK_11 = JSON.parse(fs.readFileSync(new URL("./book-text-block11.json", import.meta.url), "utf8"));

const SYSTEM_ID = "trg-prime";
const MODULE_ID = "trg-echoes-of-steel";
const title = (name) => String(name ?? "").split(" ").map((w, i) => (/^(I|II|III|IV|V)$/.test(w) ? w : /^(OF|THE)$/.test(w) && i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase())).join(" ");
const traitsOf = (line) => String(line ?? "").split(" ").filter(Boolean).map(title).join(", ");
const text = (l) => (typeof l === "string" ? l : l.italic);
const ROMAN = ["I", "II", "III", "IV", "V"];

/** The Feathered Cap as Graham rewrote it on 8 December 2026 (the book printed the Rage Amulet's italic line, and "Swashbuckler"). */
export const FEATHERED_CAP_TEXT = Object.freeze([
  "Adorned with a magnificent feather that sways gracefully even in the stillest air, this finely crafted cap lends its wearer an almost supernatural sense of poise and elegance.",
  "A stylish feathered cap that not only enhances the wearer's charm but also aids in their acrobatic endeavours, perfect for a Bravo.",
  "Provides a +2-item bonus to all Acrobatics and Perform checks, essential for manoeuvring with flair and engaging in dramatic escapades."
]);

/** Small faults in the printed text, kept as printed and said (R15). */
export const PRINTED_NOTES = Object.freeze({
  ABSORPTION: "As printed: \"base upon its level\" reads \"based upon its level\".",
  "WARDING LIGHT": "As printed: \"Usage 3/day\" is its Frequency.",
  SHADOWMELD: "As printed, with two Activate lines: Command (1 AP), 3/day, for the invisibility.",
  TOXIC: "The book prints \"a severity of -2\" and \"-1\". Ruled by Graham on 8 December 2026: −40 and −20, as the core's energy runes."
});

/* ------------------------------------------------------------------ */
/* The runes, one entry a tier                                          */
/* ------------------------------------------------------------------ */

function runeDoc(key, spec, entry, tierIndex) {
  const tier = entry.tiers[tierIndex] ?? null;
  const name = tier ? title(tier.name) : title(entry.name);
  const lines = entry.lines.map(text);
  const tierLines = tier ? [`${name}. ${tierText(key, tier, tierIndex)}`] : [];
  const description = [...lines, ...tierLines, spec.note, PRINTED_NOTES[entry.name] ?? ""].filter(Boolean).join("\n\n");
  const doc = gear({
    name, description, price: tier ? tier.price : entry.price, weight: 0, traits: traitsOf(entry.traits),
    system: { itemLevel: tier ? tier.level : entry.level, itemSize: "medium", gearCategory: "Rune", gearCategoryInferred: false },
    flags: { rune: { key, tier: tierIndex + 1, on: [...spec.on] } }
  });
  doc._id = stableId(`rune:${name}`);
  return doc;
}

export const RUNE_DOCS = Object.entries(RUNE_SPECS).flatMap(([key, spec]) => {
  const entry = [...BOOK_11.armourRunes, ...BOOK_11.weaponRunes].find((e) => e.name === spec.book);
  if (!entry) throw new Error(`block11: the book has no rune "${spec.book}"`);
  return entry.tiers.length ? entry.tiers.map((_, i) => runeDoc(key, spec, entry, i)) : [runeDoc(key, spec, entry, 0)];
});

/* ------------------------------------------------------------------ */
/* The wondrous items                                                   */
/* ------------------------------------------------------------------ */

const SKILL = (skill) => `system.skills.${skill}`;
const stat = (name, label) => (n) => [{ kind: "stat", value: n, bonusType: "status", stat: name, target: `system.attributes.${name}`, label, removalPenalty: true }];
const note = (label, said) => ({ kind: "note", value: 0, reported: true, label, note: said });

/**
 * How each item is read. `slot` is where it is worn (R13, where the book says
 * only "worn"); `abilities(n)` the core's wondrous abilities for tier n (1 for
 * an item with no tiers); `b11(n)` the module's own record, read by
 * block11-automations.mjs; `applied` what is done for you and what is not.
 */
export const WONDROUS_SPECS = Object.freeze({
  "BATTLE TABARD": {
    slot: "chest", b11: () => ({ kind: "battleTabard" }),
    abilities: () => [note("Battle Tabard", "One Commanding Presence a day costs no conviction, and its range is 50 feet.")],
    applied: "Applied for you: the first Commanding Presence each day that would cost your own conviction costs none (daily preparation restores it), and its range reads 50 feet. Range is not measured for Commanding Presence, with or without the Tabard."
  },
  "CONVICTION CLOAK": {
    slot: "shoulders", b11: (n) => ({ kind: "convictionCloak", value: n }),
    abilities: (n) => [note("Conviction Cloak", `+${n} to your conviction maximum.`)],
    applied: "Applied for you while worn and invested: the conviction maximum is raised. It does not add conviction points: they are regained as usual."
  },
  "DEFENDER'S CHARM": {
    slot: "neck", b11: () => ({ kind: "defendersCharm", value: "" }),
    abilities: () => [note("Defender's Charm", "Physical Resistance against one physical damage type, asked when the charm is first invested.")],
    applied: "Asked once, as the charm is first invested: bludgeoning, piercing or slashing. From then on that resistance is applied while it is worn and invested."
  },
  "DIADEM OF PRESENCE": { slot: "head", abilities: stat("charisma", "Diadem of Presence"), applied: "Applied for you: the status bonus to Charisma, and the 24-hour penalty for removing it after a day's wear, as the core's own such items." },
  "FEATHERED CAP": {
    slot: "head", text: FEATHERED_CAP_TEXT,
    abilities: () => ["acrobatics", "perform"].map((skill) => ({ kind: "skillBonus", value: 2, bonusType: "item", skill, target: SKILL(skill), label: "Feathered Cap" })),
    applied: "Applied for you: +2 item bonus to Acrobatics and Perform. Text as rewritten by Graham on 8 December 2026."
  },
  "GOBLET OF HEALTH": {
    slot: "", held: 1,
    abilities: () => [{ kind: "use", value: 0, label: "Fill the goblet", automation: "eos-goblet-of-health", activation: "Engage (1 AP)", frequency: "atWill" }],
    applied: "A Use button: choose Anti-Plague or Antitoxin, and a level 9 one is put on your sheet. Deleting it if it is not drunk within a minute is by hand."
  },
  "IRONHEART TORC": { slot: "neck", abilities: stat("constitution", "Ironheart Torc"), applied: "Applied for you: the status bonus to Constitution, and the 24-hour penalty for removing it after a day's wear." },
  "NEVER ENDING SAWBONES SATCHEL": {
    slot: "waist", b11: () => ({ kind: "satchel" }), uses: 10,
    abilities: () => [
      note("Healer's Bounty", "+3 circumstance bonus on Medicine checks made with its supplies (a tick box on the check). 10 uses of supplies, replenished every 24 hours."),
      note("Elixir Cache", "Holds up to 30 potions, vials or elixirs; the satchel always weighs the same."),
      note("Mystery Concoction", "Empty of potions for more than 24 hours, it makes a random level 1 or 2 potion or elixir: the GM's to choose.")
    ],
    applied: "Applied for you while worn and invested: the +3 on Medicine is offered as a tick box, since it is the supplies that give it. Its 10 uses are a counter on the item, set back to 10 by hand each day. What is kept in the Elixir Cache, and the Mystery Concoction, are the table's."
  },
  "PANACHE PENDANT": {
    slot: "neck",
    abilities: () => [{ kind: "use", value: 0, label: "Refocus your Signature Act", automation: "eos-panache-pendant", activation: "Free", frequency: "daily" }],
    applied: "A Use button, once a day: your Signature Act's use is restored."
  },
  "RAGE AMULET": {
    slot: "neck", b11: (n) => ({ kind: "rageAmulet", value: n }),
    abilities: (n) => [note("Rage Amulet", `While raging: a further +${n} item bonus to Athletics, Fortitude and Will saves and melee attack rolls (the rage's own checks).`)],
    applied: "Applied for you while worn, invested and raging (any rage): the item bonus on the checks the rage itself raises."
  },
  "REVEALING LAMP": {
    slot: "", held: 1,
    abilities: () => [{ kind: "use", value: 0, label: "Light the lamp", automation: "eos-revealing-lamp", activation: "Engage (1 AP)", frequency: "atWill" }],
    applied: "A Use button: an effect for one hour that says what the light reveals. Taking the pint of oil off the sheet, and revealing creatures on the map, are by hand."
  },
  "STEED RING": {
    slot: "ring",
    abilities: (n) => [{ kind: "spell", spell: "Phantom Steed", frequency: "daily", castAP: 1, label: "Steed Ring", note: STEED_WARP_PP[n - 1] ? `with its +${STEED_WARP_PP[n - 1]} PP warping option, and no other` : "with no warping options" }],
    applied: "Applied for you: Phantom Steed as the ring's own innate spell, Engage (1 AP), once a day. Choose only the warping option the ring names."
  },
  "TITAN GAUNTLETS": { slot: "hands", abilities: stat("strength", "Titan Gauntlets"), applied: "Applied for you: the status bonus to Strength, and the 24-hour penalty for removing them after a day's wear." }
});

const weightOf = (lines) => { const m = lines.map(text).join(" ").match(/Weight (\d+)/); return m ? Number(m[1]) : 0; };
const activationOf = (lines) => { const l = lines.map(text).find((x) => /^Activate /.test(x)); return l ? { activate: l.replace(/^Activate /, "").split(";")[0].trim(), frequency: (l.match(/Frequency ([^;.]+)/)?.[1] ?? "").trim() } : { activate: "", frequency: "" }; };

function wondrousDoc(entry, spec, tierIndex) {
  const tier = entry.tiers[tierIndex] ?? null;
  const n = tierIndex + 1;
  const name = tier ? title(tier.name) : title(entry.name);
  const usage = entry.lines.map(text).find((l) => /^Usage /.test(l)) ?? "";
  const body = spec.text ? [usage, ...spec.text] : entry.lines.map(text);
  const description = [...body, ...(tier ? [`${name}. ${tier.lines.map(text).join(" ")}`] : []), spec.applied].filter(Boolean).join("\n\n");
  const doc = gear({
    name, description, price: tier ? tier.price : entry.price, weight: weightOf(entry.lines), traits: traitsOf(entry.traits),
    system: {
      itemLevel: tier ? tier.level : entry.level, itemSize: "medium", slot: spec.slot, heldHands: spec.held ?? 0,
      gearCategory: "Wondrous Item", gearCategoryInferred: false,
      ...(spec.uses ? { uses: { value: spec.uses, max: spec.uses } } : {})
    },
    flags: { wondrous: { base: tier ? title(entry.name) : "", tier: tier ? ROMAN[tierIndex] : "", slotInferred: !/^Usage held/.test(usage), ...activationOf(entry.lines), abilities: spec.abilities(n) } }
  });
  doc._id = stableId(`wondrous:${name}`);
  if (spec.b11) doc.flags[MODULE_ID] = { b11: spec.b11(n) };
  return doc;
}

export const WONDROUS_DOCS = BOOK_11.wondrous.flatMap((entry) => {
  const spec = WONDROUS_SPECS[entry.name];
  if (!spec) throw new Error(`block11: no reading for the wondrous item "${entry.name}"`);
  return entry.tiers.length ? entry.tiers.map((_, i) => wondrousDoc(entry, spec, i)) : [wondrousDoc(entry, spec, 0)];
});

export const PACKS_11A = [
  { name: "eos-runes", label: "Echoes of Steel: Runes", extends: "runes", docs: RUNE_DOCS },
  { name: "eos-wondrous", label: "Echoes of Steel: Wondrous Items", extends: "wondrous", docs: WONDROUS_DOCS }
];

export { TOXIC_TIERS, SYSTEM_ID };
