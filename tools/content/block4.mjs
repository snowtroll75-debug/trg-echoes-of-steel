/**
 * Echoes of Steel — Block 4 content: the Bravo and the Warlord (Chapter 3),
 * their nine class abilities and the Bravo's eleven Signature Acts.
 *
 * Text is cut from the book by extract-book-block4.py (book-text-block4.json);
 * nothing here retypes a rule. Each item carries the book's words first, then
 * one line saying what the module does with them.
 *
 * AS RULED BY GRAHAM, 3 December 2026 (docs/ECHOES_OF_STEEL_RULINGS_2026-12-03_BLOCK4.md).
 */
import fs from "node:fs";
import { classItem, classAbility, changesEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block4.json", import.meta.url), "utf8"));

const rows = (table) => table.map((r) => [...r, 0, 0, 0]);
const section = (cls, label) => BOOK[cls].sections[label].join("\n\n");

function classDescription(cls, extra = "") {
  const s = BOOK[cls].sections;
  const part = (label) => `**${label}**\n\n${s[label].join("\n\n")}`;
  return md(["CLASS TYPE", "DESCRIPTION", "KEY ABILITY SCORES", "PROFICIENCIES", "CLASS SKILLS", "SKILL POINTS", "HIT POINTS", "BONUS FEATS", "MAGICAL TRADITION"].map(part).join("\n\n") + extra);
}

function abilityText(cls, name, automation) {
  const a = BOOK[cls].abilities[name];
  const traits = a.traitsLine ? `**${a.traitsLine}**\n\n` : "";
  return md(`${traits}${a.text.join("\n\n")}\n\n*In Foundry:* ${automation}`);
}

const DEGREES = ["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function actText(name, automation) {
  const a = BOOK.acts.acts[name];
  const outcomes = DEGREES.filter((d) => a.outcomes[d]).map((d) => `**${cap(d)}** ${a.outcomes[d]}`);
  return md([
    a.traitsLine ? `**${a.traitsLine}**` : "",
    a.flavour ? `*${a.flavour}*` : "",
    `**${a.meta.replace(/^Action/, "Action**").replace(/; Trigger/, "; **Trigger**")}`,
    ...a.text, ...outcomes,
    `*In Foundry:* ${automation}`
  ].filter(Boolean).join("\n\n"));
}

/** The printed trait line as the system's comma list ("AUDITORY MENTAL VISUAL" → "Auditory, Mental, Visual"). */
export const traitList = (line) => String(line ?? "").split(/\s+/).filter(Boolean).map((w) => cap(w.toLowerCase())).join(", ");

/** Bravo Weapon Training: +1 at 5th, +2 at 9th, +3 at 13th, +4 at 17th (ruled 3 December 2026). */
export const WEAPON_TRAINING_STEPS = Object.freeze([{ level: 5, value: 1 }, { level: 9, value: 2 }, { level: 13, value: 3 }, { level: 17, value: 4 }]);

/** The acts, in the book's order, with the level their tier opens at. */
export const TIER_LEVEL = Object.freeze({ Basic: 1, Greater: 9, Heroic: 17 });
export const ACT_NAMES = Object.freeze([...BOOK.acts.order]);
const actLevel = (name) => TIER_LEVEL[BOOK.acts.acts[name].tier];

export const BRAVO_ABILITIES = [
  "1: Signature Act", "1: Bravo's Luck", "1: Battle Performer", "1: Nimble", "5: Bravo Weapon Training",
  ...ACT_NAMES.map((n) => `${actLevel(n)}: ${n}`)
].join(", ");
export const WARLORD_ABILITIES = "1: Warlord's Resolve, 1: Commanding Skill, 1: Commanding Presence, 2: Strategic Mind";

const actsNote = `\n\n**SIGNATURE ACTS**\n\n${BOOK.acts.intro.join("\n\n")}`;

export const CLASSES_B4 = [
  classItem({
    name: "Bravo",
    classType: section("Bravo", "CLASS TYPE"),
    keyAbilityScores: section("Bravo", "KEY ABILITY SCORES"),
    classSkills: section("Bravo", "CLASS SKILLS"),
    proficiencies: section("Bravo", "PROFICIENCIES"),
    hitPoints: 10,
    skillPoints: 6,
    grantedFeats: "1: Weapon Finesse",
    classAbilities: BRAVO_ABILITIES,
    wealth: String(BOOK.wealth.Bravo),
    table: rows(BOOK.Bravo.table),
    description: classDescription("Bravo", actsNote),
    flags: {
      bonusFeatsNote: section("Bravo", "BONUS FEATS"),
      magicalNote: section("Bravo", "MAGICAL TRADITION"),
      minimumAbilities: { charisma: 2 }
    }
  }),
  classItem({
    name: "Warlord",
    classType: section("Warlord", "CLASS TYPE"),
    keyAbilityScores: section("Warlord", "KEY ABILITY SCORES"),
    classSkills: section("Warlord", "CLASS SKILLS"),
    proficiencies: section("Warlord", "PROFICIENCIES"),
    hitPoints: 10,
    skillPoints: 6,
    grantedFeats: "1: Bravery",
    classAbilities: WARLORD_ABILITIES,
    wealth: String(BOOK.wealth.Warlord),
    table: rows(BOOK.Warlord.table),
    description: classDescription("Warlord"),
    flags: {
      bonusFeatsNote: section("Warlord", "BONUS FEATS"),
      magicalNote: section("Warlord", "MAGICAL TRADITION"),
      minimumAbilities: { charisma: 2 }
    }
  })
];

const off = (effect) => ({ ...effect, disabled: true });

/** What the module does with each act, said on its item. */
const ACT_AUTOMATION = Object.freeze({
  "Daring Dash": "press Use (1 AP, and your Signature Act's use). Your move this turn does not provoke attacks of opportunity and ignores difficult terrain: move your token up to your Speed. You are then asked whether you passed an enemy, for +1 circumstance to DB until your next turn begins. If you end beside an enemy you may draw a weapon without spending an action.",
  "Dramatic Flare": "offered when you roll a Climb, Escape, Tumble or Swim action, once you have seen the result. An open-ended 1d6 is rolled and added, and the result is read again with the new total. It spends your reaction and your Signature Act's use. For a riding check press Use: the die is rolled for you to add by hand.",
  "En Garde": "press Use (1 AP, and your Signature Act's use). +2 circumstance to DB and to Reflex saves until your next turn begins. A creature whose move brings it into a square adjacent to you is offered to you as an attack of opportunity, for your reaction as normal (a Step, which provokes nothing, draws none).",
  "Riposte Flourish": "offered when a melee attack misses you, if you have a melee weapon in hand. It spends your reaction and your Signature Act's use; your melee Strike at that attacker is then rolled for you (you choose the weapon if more than one is ready), with +1d6 precision damage if it hits.",
  "Showstopper": "press Use with the creature targeted (1 AP, and your Signature Act's use). Perform is rolled against its Will DC and the result is applied: flat-footed against your attacks (each of your Strikes at it treats it as flat-footed), Distracted, or the bonus it gains against you.",
  "Acrobatic Blitz": "press Use (2 AP, and your Signature Act's use). Your move this turn does not provoke attacks of opportunity; move your token up to your Speed and make one melee Strike at any point. 1 AP is charged when you press Use and the Strike charges its own, 2 in all.",
  "Blade Diversion": "offered when a melee or missile attack is made against you, before it is rolled, if you have a melee weapon in hand. It spends your reaction and your Signature Act's use and rolls your opposed weapon attack with that weapon (the best, if more than one; at −5 against a missile); if the attack would hit and your total equals or exceeds the attacker's, it misses.",
  "Mocking Feint": "press Use with the creature targeted (1 AP, and your Signature Act's use). A Feint is rolled and its result is one step higher, which the card applies; on a Heroic you are told the target provokes an attack of opportunity from you.",
  "Bravura Surge": "press Use (1 AP, and your Signature Act's use). Perform is rolled against your Level DC; target the allies who can see or hear you before you press Use, and they gain the luck bonus on all checks until the end of your next turn.",
  "Deadly Reversal": "offered when a melee attack against you has been resolved, if you have a melee weapon in hand. It spends your reaction and your Signature Act's use. Your melee Strike at that attacker is then rolled for you, and its result is raised a step: a hit is a Minor critical, a Minor a Serious, a Serious a Deadly, and a Deadly adds +10 to its injury roll.",
  "Perfect Parry": "offered when a melee attack hits you, before its damage, once a minute. It spends your reaction and your Signature Act's use, and the attack misses: no damage and no critical."
});

export const CLASS_ABILITIES_B4 = [
  /* ---- Bravo ---- */
  classAbility({
    name: "Signature Act", sourceClass: "Bravo", usesPerDay: "1",
    // THE FOCUS TRAIT IS PRINTED AND DELIBERATELY NOT IN THE SYSTEM FIELD.
    // Graham, 3 December 2026 (B4-10): the Mental Focus Refocus action does
    // not restore the Signature Act. The core offers Refocus every item that
    // carries the trait, so the trait is said in the text and kept out of
    // `system.traits`; the module restores the use by the Bravo's own ways.
    description: abilityText("Bravo", "Signature Act", "this ability holds the one Focus use every Signature Act spends (ruled 3 December 2026: one act of any kind, reactions included, then Refocus). The Mental Focus Refocus action does not restore it. It is restored by Battle Performer (Perform), and at 0 AP by Critical Hit and Killing Blow, which are offered on screen when they happen. \"3 or more levels lower\" is read by Effective Level, and \"disable\" as 0 Hit Points, unconscious or dead. For Bravado press Use here: the GM is asked to confirm it."),
    flags: { eosSignatureAct: true, eosAutomation: "signatureAct" }
  }),
  classAbility({
    name: "Bravo's Luck", sourceClass: "Bravo",
    description: abilityText("Bravo", "Bravo's Luck", "+1 to your conviction pool and points."),
    flags: { convictionPool: 1 }
  }),
  classAbility({
    name: "Battle Performer", sourceClass: "Bravo",
    description: abilityText("Bravo", "Battle Performer", "press Use. Refocus is rolled with Perform against your Level DC, with Refocus's own results, and restores your Signature Act only."),
    flags: { eosAutomation: "battlePerformer" }
  }),
  classAbility({
    name: "Nimble", sourceClass: "Bravo",
    description: abilityText("Bravo", "Nimble", "applied by the module: a dodge bonus to DB equal to your class bonus, switched off while you wear medium or heavy armour."),
    flags: { eosNimble: true },
    effects: [(id, n) => changesEffect(id, `${n}: dodge bonus to DB`, [], "A dodge bonus to DB equal to your class bonus in light or no armour.", {
      eosNimbleRow: true,
      statBonuses: [{ target: "defence", type: "dodge", valueFrom: "classBonus", label: "Nimble" }]
    })]
  }),
  classAbility({
    name: "Bravo Weapon Training", sourceClass: "Bravo", level: 5,
    description: abilityText("Bravo", "Bravo Weapon Training", "applied by the module: a class bonus on attack and damage with Agile or Finesse melee weapons of +1 at 5th level, +2 at 9th, +3 at 13th and +4 at 17th (ruled 3 December 2026), kept in step with your level. From 5th level every Agile or Finesse weapon you own, ranged ones included, is Keen when you Strike with it."),
    flags: { eosWeaponTraining: true },
    effects: [(id, n) => changesEffect(id, `${n}: Keen`, [], "Your Agile and Finesse weapons are Keen.", {
      // The bonus is the module's weapon enhancement (the core's attack roll does not carry the
      // weapon's traits, so a conditional cannot see them). This row carries Keen: `weaponTrait`
      // is written by the module with the ids of the character's own Agile and Finesse weapons.
      eosWeaponTrainingRow: true
    })]
  }),
  ...ACT_NAMES.map((name) => classAbility({
    name, sourceClass: "Bravo", level: actLevel(name),
    traits: traitList(BOOK.acts.acts[name].traitsLine),
    description: actText(name, ACT_AUTOMATION[name]),
    flags: { eosSignatureActOf: name, eosAutomation: "signatureActUse" }
  })),

  /* ---- Warlord ---- */
  classAbility({
    name: "Warlord's Resolve", sourceClass: "Warlord",
    description: abilityText("Warlord", "Warlord's Resolve", "applied by the module: your conviction pool and points are raised by your Charisma, kept in step as it changes. You regain 1 conviction (never above your pool) when an encounter you are in begins; for any other strategic situation the GM presses Use here."),
    // The number is the module's to keep: it is set to the actor's Charisma.
    flags: { convictionPool: 0, eosWarlordsResolve: true, eosAutomation: "warlordsResolve" }
  }),
  classAbility({
    name: "Commanding Skill", sourceClass: "Warlord",
    description: abilityText("Warlord", "Commanding Skill", "+2 class bonus on those seven actions without a tick. It stacks with a class skill's own bonus (Core Rulebook, Appendix 1: class bonuses stack if gained from different sources)."),
    flags: { conditionals: [{ kind: "modifier", value: 2, type: "class", label: "Commanding Skill", scope: "Aid Defensive, Aid Offensive, Command, Demoralise, Encourage, Rally and Tactics", auto: true, when: { actions: ["aidDefensive", "aidOffensive", "command", "demoralise", "encourage", "rally", "tactics"] } }] }
  }),
  classAbility({
    name: "Commanding Presence", sourceClass: "Warlord",
    description: abilityText("Warlord", "Commanding Presence", "press Use and choose Rallying Cry or Tactical Manoeuvre; it spends one conviction point and no AP. Target the allies before you press Use. Rallying Cry: each gains the status bonus on whichever comes first, an attack roll or a saving throw (it lapses when the encounter ends). Tactical Manoeuvre: the one ally targeted is told they may take one Move action as a Reaction. The Attack-or-Auditory restriction is a reminder on the prompt, not a block (ruled 3 December 2026)."),
    flags: { eosAutomation: "commandingPresence" }
  }),
  classAbility({
    name: "Strategic Mind", sourceClass: "Warlord", level: 2,
    description: abilityText("Warlord", "Strategic Mind", "the Warfare Lore specialist skill is added to your sheet by the module. To aid a studied ally, target them and press Use: Diplomacy is rolled against the DC the ally faces, which the GM sets (Graham, 4 December 2026): in the roll dialog, or on the card when a player rolls. The Bonus Check Table result is then given to the ally's next check. Only an ally on your Study Target list can be aided this way."),
    flags: { eosStrategicMind: true, eosAutomation: "strategicMind" }
  })
];

export const BLOCK4_BOOK = BOOK;
