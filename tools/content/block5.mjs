/**
 * Echoes of Steel — Block 5 content: the Warmage (Chapter 3), its six class
 * abilities, and the six
 * Warmage specialist spells (the supplied Chapter 9, Grimoire).
 *
 * Text is cut from the book and the Grimoire by extract-book-block5.py
 * (book-text-block5.json); nothing here retypes a rule. Each item carries the
 * book's words first, then one line saying what the module does with them.
 *
 * AS RULED BY GRAHAM, 4 December 2026 (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK5.md).
 */
import fs from "node:fs";
import { classItem, classAbility, ability, spell, stableId } from "./builders.mjs";
import { md } from "./markdown.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block5.json", import.meta.url), "utf8"));
const W = BOOK.Warmage;
const section = (label) => W.sections[label].join("\n\n");
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** The Specialist Spells paragraph Graham supplied on 30 November 2026 (ECHOES_OF_STEEL_RULINGS_2026-11-30_BLOCK2.md). */
export const SPECIALIST_SPELLS_TEXT = Object.freeze([
  "At 1st level you may select any one PP 1 Warmage Specialist Spell. You may learn additional Warmage Specialist Spells by purchasing the Specialist Spell feat.",
  "Warmage Specialist Spells are detailed in Chapter 9 – Grimoire."
]);

function classDescription() {
  const part = (label) => `**${label}**\n\n${section(label)}`;
  return md([...["CLASS TYPE", "DESCRIPTION", "KEY ABILITY SCORES", "PROFICIENCIES", "CLASS SKILLS", "SKILL POINTS", "HIT POINTS", "BONUS FEATS", "MAGICAL TRADITION", "MAGICAL ABILITY SCORE"].map(part), `**SPECIALIST SPELLS**\n\n${SPECIALIST_SPELLS_TEXT.join("\n\n")}`, "*In Foundry:* the repertoire's picks and swaps offer only spells of the Alteration, Invocation and Warding schools (the core's school limit, 3.721.10)."].join("\n\n"));
}

function abilityText(name, automation) {
  const a = W.abilities[name];
  const traits = a.traitsLine ? `**${a.traitsLine}**\n\n` : "";
  return md(`${traits}${a.text.join("\n\n")}\n\n*In Foundry:* ${automation}`);
}

/** The printed trait line as the system's comma list ("FLOURISH FORCE" → "Flourish, Force"). */
export const traitList = (line) => String(line ?? "").split(/\s+/).filter(Boolean).map((w) => cap(w.toLowerCase())).join(", ");

export const WARMAGE_ABILITIES = "1: Arcane Resolve, 1: Arcane Armament, 1: Battle Casting, 1: Arcane Impact, 1: Arcane Momentum, 1: Specialist Spells";

export const CLASSES_B5 = [
  classItem({
    name: "Warmage",
    classType: section("CLASS TYPE"),
    keyAbilityScores: section("KEY ABILITY SCORES"),
    classSkills: section("CLASS SKILLS"),
    proficiencies: section("PROFICIENCIES"),
    hitPoints: 10,
    skillPoints: 4,
    classAbilities: WARMAGE_ABILITIES,
    magicalTradition: "arcane",
    magicalAbility: "charisma",
    casterStyle: "instinctive",
    wealth: String(BOOK.wealth.Warmage),
    table: W.table,
    description: classDescription(),
    flags: {
      bonusFeatsNote: section("BONUS FEATS"),
      minimumAbilities: { charisma: 2 },
      // THE THREE SCHOOLS (3.721.10, D26): read by the core's repertoire pick and swap.
      repertoire: { traitsAny: ["Alteration", "Invocation", "Warding"] }
    }
  })
];

/**
 * Echoes of Steel's Off-Target (page 54 text box): "While you are Off-Target, you suffer a –2 penalty to all attack
 * rolls." The same conditional Block 2's Dirty Trick lays (module/basic-actions.mjs OFF_TARGET), declared by Sundering
 * Pulse's row under the key "off-target", which Dirty Trick's effect also carries: a creature is Off-Target once,
 * whichever laid it first (Graham, 4 December 2026: the condition counts once).
 */
export const OFF_TARGET_CONDITIONAL = Object.freeze({ kind: "modifier", value: -2, type: "untyped", label: "Off-Target", scope: "All attack rolls", auto: true, when: Object.freeze({ checkTypes: Object.freeze(["attack"]) }) });

export const CLASS_ABILITIES_B5 = [
  classAbility({
    name: "Arcane Resolve", sourceClass: "Warmage",
    description: abilityText("Arcane Resolve", "+1 to your conviction pool and points."),
    flags: { convictionPool: 1 }
  }),
  classAbility({
    name: "Arcane Armament", sourceClass: "Warmage",
    description: abilityText("Arcane Armament", "press Use to choose the weapon (one you are proficient with); you are asked again at each daily preparation. While it is equipped it is your casting focus: the core's +1 item bonus to Cast a Spell checks, and it stands in for a somatic component. Unequipped, the core's penalties for casting without your focus apply. It gains the Invested trait and is invested, using an investment slot (ruled 4 December 2026); choosing another weapon takes back only what the module gave the old one."),
    flags: { eosAutomation: "arcaneArmament" }
  }),
  classAbility({
    name: "Battle Casting", sourceClass: "Warmage",
    description: abilityText("Battle Casting", "applied by the system for spells cast through your Warmage class (your repertoire and your Warmage specialist spells, including one learnt through the Specialist Spell feat; ruled 4 December 2026): light and medium armour do not raise the casting DC, and the cast card says so. With your Arcane Armament in hand, ticking Defensive Casting costs DC +2 instead of +5."),
    flags: { classCasting: { class: "Warmage", label: "Battle Casting", armourAllowed: ["light", "medium"], defensiveDcAdd: 2, defensiveNeedsFocus: true } }
  }),
  classAbility({
    name: "Arcane Impact", sourceClass: "Warmage",
    traits: traitList(W.abilities["Arcane Impact"].traitsLine),
    description: abilityText("Arcane Impact", "offered on screen after your weapon Strike inflicts HP damage, once a turn (Flourish): choose up to your class bonus − 1 PP, each 1d6 force damage. The dice join the Strike's own secondary damage and meet the target's defences as a rune's do (ruled 4 December 2026)."),
    flags: { eosAutomation: "arcaneImpact" }
  }),
  classAbility({
    name: "Arcane Momentum", sourceClass: "Warmage",
    description: abilityText("Arcane Momentum", "applied by the module. A weapon Strike (not unarmed or a natural attack) that inflicts HP damage gives +1 circumstance to your next Cast a Spell check; a Warmage spell of PP 1 or more cast with a Success or better gives +1 circumstance to your next weapon attack roll. Each lasts until the end of your next turn and is used up by that roll; gaining one you already hold renews it."),
    flags: { eosArcaneMomentum: true }
  }),
  classAbility({
    name: "Specialist Spells", sourceClass: "Warmage",
    description: md(`${SPECIALIST_SPELLS_TEXT.join("\n\n")}\n\n*In Foundry:* press Use to choose Arcane Brace, Arcane Footwork, Battle Calls or Sundering Pulse (press again to change it). The Specialist Spell feat offers a Warmage the six Warmage specialist spells.`),
    flags: { eosAutomation: "warmageSpecialist" }
  })
];

/* ---- the six specialist spells ---- */

const G = BOOK.specialist.spells;
// THE BOOK'S WORDS, WITH THEIR BOLD: Block 1's cut of the supplied Grimoire (book-text-grimoire.json), the same text
// Battle Calls has carried since 0.1.0. The structured cut above gives the costs, warps and traits.
const GRIMOIRE = JSON.parse(fs.readFileSync(new URL("./book-text-grimoire.json", import.meta.url), "utf8"));
function spellText(name, automation) {
  return `${md(GRIMOIRE[name])}\n${md(`*In Foundry:* ${automation}`)}`;
}
const traitsOf = (name) => traitList(G[name].traitsLine);
const comps = (somatic, verbal) => ({ somatic, verbal, material: false, focus: false });
const warpRow = (name, i, mods = {}) => ({ ppCost: G[name].warps[i].pp, text: G[name].warps[i].text.replace(/\.$/, ""), mods });

export const SPELLS_B5 = [
  spell({
    name: "Arcane Brace",
    description: spellText("Arcane Brace", "offered on screen when a physical weapon attack hits you, before its damage: cast it with your reaction. The HP damage of that attack is reduced by 4 (+2 per +1 PP warp, bought as many times as you like) after its defences and before your temporary HP (core 3.721.11, D29). A critical injury and the attack's other effects are unchanged."),
    tradition: "arcane", category: "utility", ppCost: G["Arcane Brace"].pp, castAP: "Reaction",
    duration: "", traits: traitsOf("Arcane Brace"), components: comps(true, false),
    warps: [{ ...warpRow("Arcane Brace", 0, { bonusValue: 2 }), maxTimes: "unlimited" }],
    effects: [
      { kind: "declare", target: "self", label: "Arcane Brace", flags: { damageReduction: { amount: 4, label: "Arcane Brace" } }, rounds: 1, noStack: true },
      { kind: "note", text: "This does not prevent any critical injury or other effect of the attack." }
    ],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "arcaneBrace" }
  }),
  spell({
    name: "Arcane Footwork",
    description: spellText("Arcane Footwork", "on a successful cast your next move is armed: up to 10 feet (+5 per +2 PP warp, bought as often as you like), never more than your Speed, provoking no reactions. Drag your token."),
    tradition: "arcane", category: "utility", ppCost: G["Arcane Footwork"].pp, castAP: 1,
    traits: traitsOf("Arcane Footwork"), components: comps(true, false),
    // "+2 PP: increase the maximum distance by 5 feet", as often as you like (core 3.721.11, D31); the module reads the PP.
    warps: [{ ...warpRow("Arcane Footwork", 0, {}), maxTimes: "unlimited" }],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "arcaneFootwork" }
  }),
  spell({
    name: "Bastion Pulse",
    description: spellText("Bastion Pulse", "the system grants the temporary HP and the status bonus to DB to you and the allies in the emanation, until the end of your next turn, with the warps. Those in the area at the cast keep both if they leave it (core 3.721.11, D30). The DB warp can be bought twice (+1 to +3)."),
    tradition: "arcane", category: "utility", ppCost: G["Bastion Pulse"].pp, castAP: 2,
    area: "15-foot emanation", targets: "you and willing allies within the area",
    // "you and willing allies": the core's emanation keeps the caster's own side (Bless's declaration).
    areaTargeting: "allies",
    duration: "until the end of your next turn",
    traits: traitsOf("Bastion Pulse"), components: comps(true, true),
    warps: [
      warpRow("Bastion Pulse", 0, { tempHPBonus: 5 }),
      // "+1 (max +3)" from the printed +1: two purchases (core 3.721.11, D31).
      { ...warpRow("Bastion Pulse", 1, { bonusValue: 1, bonusMax: 3 }), maxTimes: 2 },
      warpRow("Bastion Pulse", 2, { areaGrowth: 5, areaMax: 30 })
    ],
    effects: [
      { kind: "tempHP", target: "targets", formula: "10" },
      // "may subsequently leave it without losing the benefits" (core 3.721.11, D30).
      { kind: "bonus", target: "targets", slot: "defence", bonusType: "status", value: 1, freezeMembership: true }
    ],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "bastionPulse" }
  }),
  spell({
    name: "Battle Calls",
    description: spellText("Battle Calls", "on a successful cast, with up to two allies targeted (+1 per +2 PP warp), you choose each one's call. Advance: a status bonus to Speed; Guard: a status bonus to DB; Strike: a status bonus to the next weapon attack roll, gone after that roll. +4 PP, bought up to twice, raises the bonus by 1 (max +3) and the Speed by 5 feet (max +15). Each lasts until the end of that ally's next turn, and an ally holds one Battle Calls at a time."),
    tradition: "arcane", category: "utility", ppCost: G["Battle Calls"].pp, castAP: 1,
    range: "30 feet", targets: "up to 2 willing allies who can hear you",
    duration: "until the end of each target's next turn",
    traits: traitsOf("Battle Calls"), components: comps(false, true),
    // "+4 PP: increase the DB and AB bonuses by +1 (max +3) and the Speed bonus by 5 feet (max +15 feet)": twice (D31).
    warps: [warpRow("Battle Calls", 0, { extraTargets: 1 }), { ...warpRow("Battle Calls", 1, {}), maxTimes: 2 }],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "battleCalls" }
  }),
  spell({
    name: "Rending Shockwave",
    description: spellText("Rending Shockwave", "the system rolls each target's basic Reflex save against the force damage, and pushes 5 feet away from you on a failure, 10 feet and prone on a fumble. You are not a target."),
    tradition: "arcane", category: "save", ppCost: G["Rending Shockwave"].pp, castAP: 2,
    area: "15-foot emanation", targets: "all other creatures in the area",
    defence: "Basic Reflex", baseDamage: "1d6", damage: { formula: "6d6", type: "force" },
    traits: traitsOf("Rending Shockwave"), components: comps(true, true),
    warps: [warpRow("Rending Shockwave", 0, { damageDice: "1d6" }), warpRow("Rending Shockwave", 1, { areaGrowth: 5 })],
    effects: [
      { kind: "forcedMove", target: "targets", label: "Rending Shockwave", feet: 5, direction: "away", onSave: ["failure"] },
      { kind: "forcedMove", target: "targets", label: "Rending Shockwave", feet: 10, direction: "away", onSave: ["fumble"] },
      { kind: "condition", target: "targets", condition: "prone", onSave: ["fumble"] },
      { kind: "note", text: "This movement does not provoke reactions." }
    ],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "rendingShockwave" }
  }),
  spell({
    name: "Sundering Pulse",
    description: spellText("Sundering Pulse", "refused unless you inflicted HP damage on the targeted creature with a weapon Strike this turn. The system rolls its Fortitude save: Off-Target on a failure or fumble, Stunned 1 on a fumble; the +4 PP warp adds Stunned 1 on a failure and makes the fumble's Stunned 2. Off-Target lasts until the end of the target's next turn and counts once: a creature already Off-Target (from Dirty Trick, say) is not made so twice."),
    tradition: "arcane", category: "save", ppCost: G["Sundering Pulse"].pp, castAP: 1,
    range: "30 feet", targets: "the creature struck", defence: "Fortitude",
    duration: "until the end of the target's next turn",
    traits: traitsOf("Sundering Pulse"), components: comps(true, false),
    warps: [warpRow("Sundering Pulse", 0, { unlocks: ["sunderingStun"], once: true })],
    effects: [
      { kind: "declare", target: "targets", label: "Off-Target", flags: { conditionals: [{ ...OFF_TARGET_CONDITIONAL, when: { checkTypes: ["attack"] } }] }, noStack: true, text: "−2 to all attack rolls", onSave: ["failure", "fumble"] },
      { kind: "condition", target: "targets", condition: "stunned", value: 1, onSave: ["fumble"], supersededBy: "sunderingStun" },
      { kind: "condition", target: "targets", condition: "stunned", value: 1, onSave: ["failure"], unlockedBy: "sunderingStun" },
      { kind: "condition", target: "targets", condition: "stunned", value: 2, onSave: ["fumble"], unlockedBy: "sunderingStun" }
    ],
    specialist: true, specialistClass: "Warmage",
    flags: { eosSpell: "sunderingPulse" }
  })
];

export const BLOCK5_BOOK = BOOK;
export const SPELL_IDS_B5 = Object.freeze(Object.fromEntries(SPELLS_B5.map((s) => [s.name, s._id])));
export const BATTLE_CALLS_ID = stableId("spells:Battle Calls");
