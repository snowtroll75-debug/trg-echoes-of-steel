/**
 * Echoes of Steel — Block 3 content: the Beastwalker and the Berserker
 * (Chapter 3) and their nine class abilities.
 *
 * Text is cut from the book by extract-book-block3.py (book-text-block3.json);
 * nothing here retypes a rule. Each ability's item carries the book's words
 * first, then one line saying what the module does with them.
 *
 * AS RULED BY GRAHAM, 30 November 2026 (docs/ECHOES_OF_STEEL_RULINGS_2026-11-30_BLOCK3.md).
 */
import fs from "node:fs";
import { classItem, classAbility, changesEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block3.json", import.meta.url), "utf8"));
const NATURAL_DR = "system.combat.naturalArmourBase.natural";

const rows = (table) => table.map((r) => [...r, 0, 0, 0]);
const section = (cls, label) => BOOK[cls].sections[label].join("\n\n");

/** The class item's description: the book's sections, in the book's order. */
function classDescription(cls) {
  const s = BOOK[cls].sections;
  const part = (label) => `**${label}**\n\n${s[label].join("\n\n")}`;
  return md(["CLASS TYPE", "DESCRIPTION", "KEY ABILITY SCORES", "PROFICIENCIES", "CLASS SKILLS", "SKILL POINTS", "HIT POINTS", "BONUS FEATS", "MAGICAL TRADITION"].map(part).join("\n\n"));
}

/** An ability's description: the book's text, then what the module does. */
function abilityText(cls, name, automation) {
  const a = BOOK[cls].abilities[name];
  const traits = a.traitsLine ? `**${a.traitsLine}**\n\n` : "";
  return md(`${traits}${a.text.join("\n\n")}\n\n*In Foundry:* ${automation}`);
}

export const BEASTWALKER_ABILITIES = "1: Animal Shift, 1: Natural Aspect, 1: Natural Fighter, 1: Natural Resolve";
export const BERSERKER_ABILITIES = "1: Pain Resistance, 1: Careless Strike, 1: Furious Resolve, 1: Focused Anger, 1: Unhindered Motion";

/** Unhindered Motion: "+5-foot … increases by +5 feet at 6th level, and again every 6 levels thereafter (12th, 18th, etc.)". */
export const UNHINDERED_STEPS = Object.freeze([{ level: 1, value: 5 }, { level: 6, value: 10 }, { level: 12, value: 15 }, { level: 18, value: 20 }]);

export const CLASSES = [
  classItem({
    name: "Beastwalker",
    classType: section("Beastwalker", "CLASS TYPE"),
    keyAbilityScores: section("Beastwalker", "KEY ABILITY SCORES").replace(/,\s*$/, ""),
    classSkills: section("Beastwalker", "CLASS SKILLS"),
    proficiencies: section("Beastwalker", "PROFICIENCIES"),
    hitPoints: 12,
    skillPoints: 6,
    grantedFeats: "1: Wild Stride",
    classAbilities: BEASTWALKER_ABILITIES,
    wealth: String(BOOK.wealth.Beastwalker),
    table: rows(BOOK.Beastwalker.table),
    description: classDescription("Beastwalker"),
    flags: {
      bonusFeatsNote: section("Beastwalker", "BONUS FEATS"),
      magicalNote: section("Beastwalker", "MAGICAL TRADITION"),
      minimumAbilities: { wisdom: 2 }
    }
  }),
  classItem({
    name: "Berserker",
    classType: section("Berserker", "CLASS TYPE"),
    keyAbilityScores: section("Berserker", "KEY ABILITY SCORES"),
    classSkills: section("Berserker", "CLASS SKILLS"),
    proficiencies: section("Berserker", "PROFICIENCIES"),
    hitPoints: 14,
    skillPoints: 6,
    grantedFeats: "1: Combat Awareness, 1: Frenzy",
    classAbilities: BERSERKER_ABILITIES,
    wealth: String(BOOK.wealth.Berserker),
    table: rows(BOOK.Berserker.table),
    description: classDescription("Berserker"),
    flags: {
      bonusFeatsNote: section("Berserker", "BONUS FEATS"),
      magicalNote: section("Berserker", "MAGICAL TRADITION"),
      minimumAbilities: { constitution: 2 }
    }
  })
];

const off = (effect) => ({ ...effect, disabled: true });

export const CLASS_ABILITIES = [
  /* ---- Beastwalker ---- */
  classAbility({
    name: "Animal Shift", sourceClass: "Beastwalker", traits: "Concentrate, Focus",
    description: abilityText("Beastwalker", "Animal Shift", "press Use. The first time, choose Agile or Brawn; the choice is kept. A Shifting (Meditation) check is rolled against your Level DC and sets the cost (1 AP, or 2 AP) and how soon you may shift again. On a Critical, Success or Partial, Shape Of The Animal is cast as an innate spell at a PP equal to your level, lasting 1 hour: its temporary HP equal your level, and from 5th level what your level leaves above the spell's own 4 PP is free warping. It spends this ability's Focus use; Refocus restores it."),
    flags: { eosAutomation: "animalShift" }
  }),
  classAbility({
    name: "Natural Aspect", sourceClass: "Beastwalker", traits: "Concentrate, Focus",
    description: abilityText("Beastwalker", "Natural Aspect", "press Use in your own form. A Shifting (Meditation) check sets the cost (1 AP, or 2 AP) and how soon you may use it again; on a Critical, Success or Partial you choose one benefit, which lasts 10 minutes. It spends this ability's Focus use."),
    flags: { eosAutomation: "naturalAspect" }
  }),
  classAbility({
    name: "Natural Fighter", sourceClass: "Beastwalker",
    description: abilityText("Beastwalker", "Natural Fighter", "applied by the module while you are in an Animal form (Animal Shift, or a spell that makes you an Animal): a status bonus equal to your class bonus on attack checks and to your DB. Not under Natural Aspect."),
    flags: { eosNaturalFighter: true },
    // OFF IN THE PACK: the module switches it on while the actor carries the
    // Animal and Polymorph traits a form grants (module/block3-automations.mjs).
    effects: [(id, n) => off(changesEffect(id, `${n}: class bonus to AB and DB in animal form`, [], "A status bonus equal to your class bonus to attack checks and to DB while in animal form.", {
      eosNaturalFighterRow: true,
      conditionals: [{ kind: "modifier", valueFrom: "classBonus", type: "status", label: "Natural Fighter", scope: "Attack checks in animal form", auto: true, when: { checkTypes: ["attack"] } }],
      statBonuses: [{ target: "defence", type: "status", valueFrom: "classBonus", label: "Natural Fighter" }]
    }))]
  }),
  classAbility({
    name: "Natural Resolve", sourceClass: "Beastwalker",
    description: abilityText("Beastwalker", "Natural Resolve", "+1 to your conviction pool and points."),
    flags: { convictionPool: 1 }
  }),
  /* ---- Berserker ---- */
  classAbility({
    name: "Pain Resistance", sourceClass: "Berserker",
    description: abilityText("Berserker", "Pain Resistance", "applied by the module: natural DR equal to your Wisdom (at least 1), kept in step as your Wisdom changes, and switched off while you wear armour with an Armour Check Penalty (Graham, 30 November 2026: \"encumbrance penalty\" means ACP)."),
    flags: { eosPainResistance: true },
    effects: [(id, n) => changesEffect(id, `${n}: natural DR`, [{ key: NATURAL_DR, mode: 5, value: "1", priority: 20 }], "Natural DR equal to your Wisdom (minimum 1), without armour that has an Armour Check Penalty.", { eosPainResistanceRow: true })]
  }),
  classAbility({
    name: "Careless Strike", sourceClass: "Berserker",
    description: abilityText("Berserker", "Careless Strike", "offered as your turn begins in an encounter, and on the Use button. Until your next turn begins, your attack checks gain your class bonus (untyped) and your DB is lowered by the same."),
    flags: { eosAutomation: "carelessStrike" }
  }),
  classAbility({
    name: "Furious Resolve", sourceClass: "Berserker",
    description: abilityText("Berserker", "Furious Resolve", "+1 to your conviction pool and points."),
    flags: { convictionPool: 1 }
  }),
  classAbility({
    name: "Focused Anger", sourceClass: "Berserker",
    description: abilityText("Berserker", "Focused Anger", "your Constitution is added to Invoke Rage and Revoke Rage checks without a tick."),
    flags: { conditionals: [{ kind: "modifier", valueFrom: "constitution", type: "untyped", label: "Focused Anger", scope: "Invoke Rage and Revoke Rage checks", auto: true, when: { checkTypes: ["skill"], subjects: ["mentalFocus"], actions: ["invokeRage", "revokeRage"] } }] }
  }),
  classAbility({
    name: "Unhindered Motion", sourceClass: "Berserker",
    description: abilityText("Berserker", "Unhindered Motion", "applied by the module: a status bonus to Speed of +5 feet (+10 at 6th level, +15 at 12th, +20 at 18th), switched off while you wear armour with an Armour Check Penalty."),
    flags: { eosUnhinderedMotion: true },
    effects: [(id, n) => changesEffect(id, `${n}: Speed`, [], "A status bonus to Speed without armour that has an Armour Check Penalty.", {
      eosUnhinderedMotionRow: true,
      statBonuses: [{ target: "speed", type: "status", byLevel: UNHINDERED_STEPS.map((s) => ({ ...s })), label: "Unhindered Motion" }]
    })]
  })
];
