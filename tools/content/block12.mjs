/**
 * Echoes of Steel — Block 12a content: the six mass combat feats of
 * Chapter 5 that work in Chapter 7's battles.
 *
 * Text is the book's: the three class feats from Block 7's extract
 * (book-text-block7.json), the three general feats from
 * extract-book-block12.py (book-text-block12.json). Each item carries the
 * book's words first, then what the module does with them.
 *
 * AS RULED BY GRAHAM, 9 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md): R15, "Warfare" and
 * "Warfare Lore" are the Warfare specialist skill.
 */
import fs from "node:fs";
import { feat } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

const B7 = JSON.parse(fs.readFileSync(new URL("./book-text-block7.json", import.meta.url), "utf8")).feats;
const B12 = JSON.parse(fs.readFileSync(new URL("./book-text-block12.json", import.meta.url), "utf8")).feats;

const trait = (line) => String(line ?? "").split(/\s+/).filter(Boolean).map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ");
const italic = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

/**
 * The prerequisites as the core's picker reads them, where the printed form
 * is not: the printed form is kept in the text.
 */
export const PREREQUISITES_12 = Object.freeze({
  LEADERSHIP: { built: "Diplomacy or Intimidate 5 ranks, Cha +3", note: "Printed \"Diplomacy or Intimidate, 5 ranks, Charisma 3+\"; written for the feat picker, which then checks the Charisma." },
  "SHIELD WALL DOCTRINE": { built: "Warfare Lore, Diplomacy 3 ranks", note: "Printed \"Warfare\": the Warfare specialist skill (Graham's R15, 9 December 2026)." }
});

/** What each feat does in Foundry. */
export const SPECS_12 = Object.freeze({
  LEADERSHIP: { category: "Class", extra: [
    "In mass combat, as a unit's commander (Echoes of Steel's unit sheet): you can Rally a Shaken, Broken or Routing unit, and Aid its Saves; you roll Command Aid with advantage; you give the unit +2 Morale instead of +1; you command 100 soldiers before it needs sub-commanders."
  ] },
  "ADVANCED MANOEUVRES": { category: "Class", extra: [
    "On the unit sheet: giving the unit a second order in the same turn spends one of your conviction points (the core's one a round) and replaces the first order; its modifiers are removed and the new order's laid."
  ] },
  "SHIELD WALL DOCTRINE": { category: "Class", extra: [
    "On the unit sheet: when the unit you command is given Hold Ground, a shield wall adds +2 DB until its next Command Phase, beside Hold Ground's own +4."
  ] },
  "MORALE BOOSTER": { category: "General", extra: [
    "On the unit sheet: your Rally checks have +2 circumstance."
  ] },
  "INDOMITABLE LEADER": { category: "General", extra: [
    "On the unit sheet: after the unit you command makes a Morale check, you are asked whether to spend a conviction point to raise its result one step."
  ] },
  "GUERRILLA WARFARE": { category: "General", extra: [
    "On the unit sheet: the unit you command has +2 DB against attacks from a unit that is not adjacent (beyond 30 feet, Graham's R16). When it attacks under the Flanking Manoeuvre and reaches a flank or rear, each soldier's damage has 1d6 more (rolled once, with the soldier's damage, before it is multiplied)."
  ] }
});

/** The class feats are Block 7's extract; the general ones Block 12's. */
const sourceOf = (printed) => B7[printed] ?? B12[printed];

function featText(printed, extra) {
  const b = sourceOf(printed);
  const p = PREREQUISITES_12[printed];
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  if (b.prerequisites) parts.push(`**Prerequisites** ${b.prerequisites}`);
  parts.push(...b.text);
  return `${md(parts.join("\n\n"))}\n${italic([...(p ? [p.note] : []), ...extra])}`;
}

function massCombatFeat(printed) {
  const b = sourceOf(printed);
  if (!b) throw new Error(`No feat "${printed}" in the book text.`);
  const spec = SPECS_12[printed];
  const p = PREREQUISITES_12[printed];
  return feat({
    name: featTitle(printed),
    category: spec.category,
    prerequisites: p ? p.built : cleanPrerequisite(b.prerequisites),
    traits: trait(b.traitsLine),
    description: featText(printed, spec.extra),
    flags: { eosMassCombat: true }
  });
}

export const SCOPE_12A = Object.freeze(["LEADERSHIP", "ADVANCED MANOEUVRES", "SHIELD WALL DOCTRINE", "MORALE BOOSTER", "INDOMITABLE LEADER", "GUERRILLA WARFARE"]);
export const FEATS_B12A = SCOPE_12A.map(massCombatFeat);
