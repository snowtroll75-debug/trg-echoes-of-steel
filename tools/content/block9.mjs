/**
 * Echoes of Steel — Block 9 content: the eight Grimoire spells of no class
 * (Chapter 9): Armour Lock, Bulwark Line, Concussive Wave, Grasp of Steel,
 * Interposing Veil, Riven Ground, Siegehammer and Steadfast Heart.
 *
 * The book's words are Block 1's cut of the supplied Grimoire
 * (book-text-grimoire.json); nothing here retypes a rule. Each spell carries
 * the printed text first, then what Foundry does with it.
 *
 * AS RULED BY GRAHAM, 6 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-06_BLOCK9.md):
 *   Q1 Bulwark Line's cover is a question put to the attacker (a tick box);
 *   Q2 Interposing Veil is offered before the attack is resolved, as Nimble
 *      Dodge and Stone Shield are;
 *   Q3 Siegehammer affects unattended objects only, and the GM applies its damage;
 *   Q4 Steadfast Heart's reduction is once a minute for a creature, whoever casts;
 *   Q5 the core openings, as TRG Prime 3.721.24 (G2, G3 and G4; G1 and G5
 *      needed no change there);
 *   Q6 the twelve readings of the audit.
 */
import fs from "node:fs";
import { spell } from "./builders.mjs";
import { md } from "./markdown.mjs";

const SUPPLIED = JSON.parse(fs.readFileSync(new URL("./book-text-grimoire.json", import.meta.url), "utf8"));

/**
 * Graham's change to the book after the Grimoire was supplied (6 December 2026, 16:50): "I have updated the text
 * in Riven Ground to cover formidable terrain as follows: +4 PP: the affected ground becomes formidable terrain
 * instead (select once)." The supplied cut printed "greater difficult terrain", which the core rulebook does not have.
 */
export const TEXT_CHANGES_B9 = Object.freeze({
  "Riven Ground": Object.freeze([["the affected ground becomes greater difficult terrain instead (select once).", "the affected ground becomes formidable terrain instead (select once)."]])
});

/** The book's words for a spell, as they now stand. */
export function bookText(name) {
  let text = String(SUPPLIED[name] ?? "");
  for (const [from, to] of TEXT_CHANGES_B9[name] ?? []) {
    if (!text.includes(from)) throw new Error(`block9: "${name}" no longer prints: ${from}`);
    text = text.replace(from, to);
  }
  return text;
}
const GRIMOIRE = new Proxy({}, { get: (_t, name) => (typeof name === "string" && name in SUPPLIED ? bookText(name) : undefined) });

/** The eight, in the book's order. */
export const SPELL_NAMES_B9 = Object.freeze([
  "Armour Lock", "Bulwark Line", "Concussive Wave", "Grasp of Steel",
  "Interposing Veil", "Riven Ground", "Siegehammer", "Steadfast Heart"
]);

/** The printed PP, read from the book's own heading ("**ARMOUR LOCK** PP 4"). */
export function printedPP(name) {
  const m = /\*\*\s*PP\s*(\d+)|\bPP\s*(\d+)/.exec(String(GRIMOIRE[name] ?? "").split("\n")[0]);
  return m ? Number(m[1] ?? m[2]) : null;
}

/** The printed trait line ("**ALTERATION SAVE**") as the system's comma list. */
export function printedTraits(name) {
  const line = String(GRIMOIRE[name] ?? "").split("\n\n")[1] ?? "";
  return line.replace(/\*/g, "").trim().split(/\s+/).filter(Boolean)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ");
}

/** The printed warps, in order: `{ pp, text }` ("**+2 PP:** increase the damage by 1d6."). */
export function printedWarps(name) {
  return Array.from(String(GRIMOIRE[name] ?? "").matchAll(/\*\*\+(\d+) PP:\*\*\s*([^\n]+)/g))
    .map((m) => ({ pp: Number(m[1]), text: m[2].trim().replace(/\.$/, "") }));
}

function spellText(name, automation) {
  return `${md(GRIMOIRE[name])}\n${md(`*In Foundry:* ${automation}`)}`;
}
const comps = (somatic, verbal) => ({ somatic, verbal, material: false, focus: false });
const warpRow = (name, i, mods = {}) => ({ ppCost: printedWarps(name)[i].pp, text: printedWarps(name)[i].text, mods });

/** The core's own length for "until the end of [the target's] next turn" (Cloud Mind, Word of Distraction). */
export const TARGETS_NEXT_TURN = "until the end of its next turn";

/** Interposing Veil's range by its warp, bought one, two or three times ("+15 feet (max 60 feet)"). */
export const VEIL_RANGES = Object.freeze([30, 45, 60]);

/** Grasp of Steel's manoeuvres, and the DC each is rolled against (the core's Basic Actions). */
export const GRASP_ACTIONS = Object.freeze(["disarmAttack", "grappleAttack", "shoveAttack"]);
export const GRASP_DCS = Object.freeze([
  { dc: "attackDC", actions: ["disarmAttack"], scope: "be disarmed" },
  { dc: "fortitudeDC", actions: ["grappleAttack", "shoveAttack"], scope: "be grappled or shoved" }
]);

export const SPELLS_B9 = [
  spell({
    name: "Armour Lock",
    description: spellText("Armour Lock", "a Fortitude save against your spell DC. Success: a −5-foot status penalty to all its Speeds. Failure: Slowed 1. Fumble: Slowed 2. Each ends as the core's own \"until the end of its next turn\" effects do. The cast is refused, with the reason, for a target not wearing medium or heavy armour (an equipped armour item of that category; a shield does not count). The warp adds a target."),
    tradition: "arcane", category: "save", ppCost: printedPP("Armour Lock"), castAP: 2,
    range: "30 feet", targets: "1 creature wearing medium or heavy armour", defence: "Fortitude",
    duration: "until the end of the target's next turn",
    traits: printedTraits("Armour Lock"), components: comps(true, true),
    warps: [warpRow("Armour Lock", 0, { extraTargets: 1 })],
    effects: [
      { kind: "bonus", target: "targets", slot: "allSpeeds", bonusType: "status", value: -5, onSave: ["success"], duration: TARGETS_NEXT_TURN },
      { kind: "condition", target: "targets", condition: "slowed", value: 1, onSave: ["failure"], duration: TARGETS_NEXT_TURN },
      { kind: "condition", target: "targets", condition: "slowed", value: 2, onSave: ["fumble"], duration: TARGETS_NEXT_TURN }
    ],
    flags: { eosSpell: "armourLock" }
  }),
  spell({
    name: "Bulwark Line",
    description: spellText("Bulwark Line", "you place the wall on the scene as the core's walls are placed; it blocks neither movement nor sight, and is removed when the spell ends. It must rise along an unoccupied line. While a Bulwark Line stands, whoever makes a missile or thrown weapon Strike is asked whether the attack crosses it: yes is −2 on that attack roll, which is the lesser cover (+2 DB), or the step from lesser to standard cover (+4 DB) for a target that already has lesser cover. Not asked of melee Strikes, spell attacks or areas. One question however many Bulwark Lines stand."),
    tradition: "arcane, divinity", category: "utility", ppCost: printedPP("Bulwark Line"), castAP: 2,
    range: "60 feet", area: "20-foot-long, 5-foot-high wall", duration: "1 minute (D)",
    traits: printedTraits("Bulwark Line"), components: comps(true, true),
    warps: [
      warpRow("Bulwark Line", 0, { wallLength: 10 }),
      { ...warpRow("Bulwark Line", 1, { durationText: "10 minutes", once: true }), maxTimes: 1 }
    ],
    effects: [
      // No `block`: "Creatures may move and see through it normally." `unobstructed`: "an unoccupied straight line".
      { kind: "wall", target: "area", length: 20, height: 5, snap: "centre", unobstructed: true },
      { kind: "note", text: "Physical ranged attacks crossing the barrier: lesser cover (+2 DB), or standard cover (+4 DB) for a target that already has lesser cover. Asked of the attacker on each missile or thrown weapon Strike. Nothing against melee attacks, spell attacks or area effects." }
    ],
    flags: { eosSpell: "bulwarkLine" }
  }),
  spell({
    name: "Concussive Wave",
    description: spellText("Concussive Wave", "you place the cone; each creature in it makes a basic Fortitude save against 3d6 force damage. On a failure it is also moved 5 feet directly away from you; on a fumble 10 feet, and it falls prone. The movement provokes nothing and stops short of a wall or another creature. Both warps."),
    tradition: "arcane", category: "save", ppCost: printedPP("Concussive Wave"), castAP: 2,
    area: "15-foot cone", defence: "Basic Fortitude", baseDamage: "1d6",
    damage: { formula: "3d6", type: "force" },
    traits: printedTraits("Concussive Wave"), components: comps(true, true),
    warps: [
      warpRow("Concussive Wave", 0, { damageDice: "1d6" }),
      warpRow("Concussive Wave", 1, { areaGrowth: 5 })
    ],
    effects: [
      { kind: "forcedMove", target: "targets", label: "Concussive Wave", feet: 5, direction: "away", onSave: ["failure"] },
      { kind: "forcedMove", target: "targets", label: "Concussive Wave", feet: 10, direction: "away", onSave: ["fumble"] },
      { kind: "condition", target: "targets", condition: "prone", onSave: ["fumble"] }
    ],
    flags: { eosSpell: "concussiveWave" }
  }),
  spell({
    name: "Grasp of Steel",
    description: spellText("Grasp of Steel", "the target's Disarm, Grapple and Shove checks take the status bonus automatically. The DC another creature rolls against to disarm, grapple or shove the target rises by the same amount (its Attack DC for Disarm, its Fortitude DC for Grapple and Shove). Where the target itself rolls to resist (a save, or an Escape), the bonus is a tick box on that roll. Both warps."),
    tradition: "arcane, verdant", category: "utility", ppCost: printedPP("Grasp of Steel"), castAP: 2,
    range: "touch", targets: "1 willing creature", duration: "1 minute",
    traits: printedTraits("Grasp of Steel"), components: comps(true, true),
    warps: [
      { ...warpRow("Grasp of Steel", 0, { bonusValue: 1, bonusMax: 4 }), maxTimes: 2 },
      { ...warpRow("Grasp of Steel", 1, { durationText: "10 minutes", once: true }), maxTimes: 1 }
    ],
    effects: [
      {
        kind: "conditional", label: "Grasp of Steel", target: "targets",
        grants: [
          { kind: "modifier", value: 2, type: "status", label: "Grasp of Steel", scope: "Disarm, Grapple and Shove checks", when: { actions: [...GRASP_ACTIONS] }, auto: true },
          { kind: "modifier", value: 2, type: "status", label: "Grasp of Steel (resisting)", scope: "saving throws to resist being disarmed, grappled or shoved", when: { checkTypes: ["save"] }, auto: false },
          { kind: "modifier", value: 2, type: "status", label: "Grasp of Steel (resisting)", scope: "Escape checks to resist being grappled", when: { actions: ["escape"] }, auto: false }
        ]
      },
      ...GRASP_DCS.map((row) => ({ kind: "defenceDC", target: "targets", dc: row.dc, value: 2, bonusType: "status", label: "Grasp of Steel", actions: [...row.actions], scope: row.scope }))
    ],
    flags: { eosSpell: "graspOfSteel" }
  }),
  spell({
    name: "Interposing Veil",
    description: spellText("Interposing Veil", "offered on screen, as Nimble Dodge and Stone Shield are, when a missile or thrown weapon Strike is made against an ally within your range, before the attack is rolled (Graham, 6 December 2026). Yes casts the spell with your reaction: on a successful cast the ally has the status bonus to DB against that one attack, and it is gone once the attack is resolved. The bonus warp can be bought twice (+3, +4). The range warp is offered as its three steps (30, 45 or 60 feet): take the one that reaches the ally."),
    tradition: "arcane, divinity", category: "utility", ppCost: printedPP("Interposing Veil"), castAP: "Reaction",
    range: "15 feet", targets: "the triggering ally", duration: "",
    traits: printedTraits("Interposing Veil"), components: comps(true, false),
    warps: [
      { ...warpRow("Interposing Veil", 0, { bonusValue: 1, bonusMax: 4 }), maxTimes: 2 },
      // "+2 PP: increase the range by 15 feet (max 60 feet)", as its three steps: the core's range is set, never grown.
      ...VEIL_RANGES.map((feet, i) => ({
        ppCost: printedWarps("Interposing Veil")[1].pp * (i + 1),
        text: `${printedWarps("Interposing Veil")[1].text}: ${feet} feet${i ? ` (bought ${i + 1} times)` : ""}`,
        mods: { rangeOverride: `${feet} feet` }, maxTimes: 1
      }))
    ],
    effects: [
      { kind: "note", text: "The ally's status bonus to DB against the triggering attack is laid by the offer that casts this spell, and spent by that attack." }
    ],
    flags: { eosSpell: "interposingVeil" }
  }),
  spell({
    name: "Riven Ground",
    description: spellText("Riven Ground", "you place the area; it is difficult terrain on the scene until the spell ends, and is then removed. With the +4 PP warp it is formidable terrain instead (each foot of movement costs three). Which squares are natural earth or stone is yours and the GM's to judge."),
    tradition: "arcane, verdant", category: "utility", ppCost: printedPP("Riven Ground"), castAP: 2,
    range: "60 feet", area: "10-foot radius", duration: "1 minute (D)",
    traits: printedTraits("Riven Ground"), components: comps(true, true),
    warps: [
      warpRow("Riven Ground", 0, { areaGrowth: 5 }),
      // Formidable terrain, ×3 (core 3.721.24, G2). Graham reworded the warp on 6 December 2026: see TEXT_CHANGES_B9.
      { ...warpRow("Riven Ground", 1, { terrainMultiplier: 3, once: true }), maxTimes: 1 }
    ],
    effects: [
      { kind: "difficultTerrain", label: "Riven Ground", target: "area" },
      { kind: "note", text: "Natural earth or stone only. No damage to creatures or structures, and no pits." }
    ],
    flags: { eosSpell: "rivenGround" }
  }),
  spell({
    name: "Siegehammer",
    description: spellText("Siegehammer", "it is cast at an unattended object or a section of a structure, with no creature targeted (Graham, 6 December 2026). On a successful cast the card gives your spell attack total, for the GM to set against the object, the force damage rolled (6d10, +1d10 for each +2 PP warp), and how much of the target's DR it ignores (5, +5 for each +4 PP warp, to 15). The GM applies the damage under the rules for objects and structures."),
    tradition: "arcane", category: "attack", ppCost: printedPP("Siegehammer"), castAP: 3,
    range: "60 feet", targets: "1 unattended object or section of a structure", baseDamage: "1d10",
    damage: { formula: "6d10", type: "force" },
    traits: printedTraits("Siegehammer"), components: comps(true, true),
    warps: [
      warpRow("Siegehammer", 0, { damageDice: "1d10" }),
      // "+4 PP: increase the amount of DR ignored by 5 (max 15)": two purchases from the printed 5.
      { ...warpRow("Siegehammer", 1, { bonusValue: 5, bonusMax: 15 }), maxTimes: 2 }
    ],
    effects: [
      { kind: "note", text: "Not a creature, an item worn or carried by one, or a magical barrier without HP. It ignores the first 5 points of the target's DR. The GM applies the damage; it does not automatically destroy a fortification." }
    ],
    // The core asks for no creature (3.685.1): no picker, no count, no range gate on whatever is targeted.
    flags: { eosSpell: "siegehammer", targetsObject: true }
  }),
  spell({
    name: "Steadfast Heart",
    description: spellText("Steadfast Heart", "the target's saving throws against effects with the Fear trait take the status bonus automatically. A target that is Frightened when the spell lands has it reduced by 1, and not again within a minute, whoever casts (Graham, 6 December 2026; core 3.721.24, G4). Both warps; each extra target has the bonus and the reduction."),
    tradition: "divinity, verdant", category: "utility", ppCost: printedPP("Steadfast Heart"), castAP: 2,
    range: "touch", targets: "1 willing creature", duration: "1 minute",
    traits: printedTraits("Steadfast Heart"), components: comps(true, true),
    warps: [
      warpRow("Steadfast Heart", 0, { extraTargets: 1, rangeOverride: "30 feet" }),
      { ...warpRow("Steadfast Heart", 1, { bonusValue: 1, bonusMax: 4 }), maxTimes: 2 }
    ],
    effects: [
      {
        kind: "conditional", label: "Steadfast Heart", target: "targets",
        grants: [{ kind: "modifier", value: 2, type: "status", label: "Steadfast Heart", scope: "saving throws against effects with the Fear trait", when: { checkTypes: ["save"], traits: ["fear"] }, auto: true }]
      },
      { kind: "conditionRelief", target: "targets", label: "Steadfast Heart", condition: "frightened", amount: 1, oncePerMinute: "steadfastHeart" }
    ],
    flags: { eosSpell: "steadfastHeart" }
  })
];
