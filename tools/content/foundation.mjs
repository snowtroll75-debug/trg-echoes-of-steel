/**
 * Echoes of Steel — Chapter 2 (Block 1): the five races, their twenty-two
 * heritages, the racial abilities, the fourteen backgrounds, the thirteen
 * feats those backgrounds grant, and Battle Calls (Chapter 9), which the
 * Vokh-tar heritage grants.
 *
 * Every description is cut from the sourcebook (V1.3) by
 * extract-book-block1.py into book-text.json; nothing is retyped. Where a
 * rule is not automated the item says so in its own description.
 *
 * Rulings: docs/ECHOES_OF_STEEL_RULINGS_2026-11-30.md.
 */
import fs from "node:fs";
import {
  race, heritage, background, ability, feat, spell, naturalAttack,
  changesEffect, racialSkillEffect, resistanceEffect, noteEffect, conditional
} from "./builders.mjs";
import { md } from "./markdown.mjs";

const text = JSON.parse(fs.readFileSync(new URL("./book-text.json", import.meta.url), "utf8"));
const grimoire = JSON.parse(fs.readFileSync(new URL("./book-text-grimoire.json", import.meta.url), "utf8"));

const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);
const change = (label, changes, body) => (id, n) => changesEffect(id, `${n}: ${label}`, changes, body);
const racialSkill = (skills, value) => (id, n) => racialSkillEffect(id, n, skills, value);
const resistance = (type) => (id, n) => resistanceEffect(id, n, type);
const add = (key, value) => ({ key, mode: 2, value: String(value), priority: 20 });
const deathState = (value) => change(`Death State +${value}`, [add("system.combat.deathState", value)], `Death State +${value}.`);
/** A Base DR, as the core companions and Inner Tempest's hides carry it. */
const baseDR = (value, why) => change(`Base DR ${value}`,
  [{ key: "system.combat.naturalArmourBase.natural", mode: 5, value: String(value), priority: 20 }],
  `${why} A Base DR of ${value} (natural armour; scaled by your BDB like any Base DR).`);

/** A race may grant a natural attack (core, 3.560.0); the shared builder leaves the field blank. */
const withSystem = (doc, { system }) => ({ ...doc, system: { ...doc.system, ...system } });

const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

/* ------------------------------------------------------------------ */
/* Racial abilities                                                     */
/* ------------------------------------------------------------------ */

const abilityText = (name, raceName, extra) => `${md(text.abilities[`${name} (${raceName})`])}\n${applied(extra)}`;

export const ABILITIES = [
  ability({
    name: "Unshaken Resolve", sourceRace: "Astoriath",
    description: abilityText("Unshaken Resolve", "Astoriath", ["By hand: when a saving throw against a fear or mental effect comes up Partial, read it as a Success. The save card does not change the result itself."]),
    effects: [note("fear and mental saves", "A Partial on a saving throw against a fear or mental effect counts as a Success.")]
  }),
  ability({
    name: "Iron Discipline", sourceRace: "Drazhkarin",
    description: abilityText("Iron Discipline", "Drazhkarin", ["Applied automatically: advantage on saving throws against effects with the Emotion or Fear trait.", "Offered as a tick box on other saving throws, for a charm effect that carries neither trait."]),
    flags: {
      conditionals: [
        conditional({ kind: "advantage", label: "Iron Discipline", scope: "Saving throws against fear and emotion effects", auto: true, when: { checkTypes: ["save"], traits: ["emotion", "fear"] } }),
        conditional({ kind: "advantage", label: "Iron Discipline", scope: "Saving throws against a charm effect", auto: false, when: { checkTypes: ["save"], not: { traits: ["emotion", "fear"] } } })
      ]
    }
  }),
  ability({
    name: "Combat Hardened", sourceRace: "Drazhkarin",
    description: abilityText("Combat Hardened", "Drazhkarin", ["Applied by the module: +1 racial bonus to DB while you wear medium or heavy body armour; it goes when the armour comes off."]),
    flags: { eosCombatHardened: true },
    // OFF IN THE PACK: the module switches this effect on while a Medium or
    // Heavy armour item is equipped (module/block1-automations.mjs). The row
    // is the core's own statBonuses declaration, so it stacks as a racial
    // bonus in the DB pool.
    effects: [(id, n) => ({
      ...changesEffect(id, `${n}: DB +1 in medium or heavy armour`, [], "+1 racial bonus to DB while wearing medium or heavy armour.",
        { eosCombatHardenedRow: true, statBonuses: [{ target: "defence", type: "race", value: 1, label: "Combat Hardened" }] }),
      disabled: true
    })]
  }),
  ability({
    name: "Living Construct", sourceRace: "Kyraxi",
    description: abilityText("Living Construct", "Kyraxi", ["Applied automatically: immunity to sleep, disease and poison, and the Construct trait beside Humanoid.", "By hand: the GM rules on effects that turn on being a living creature or a construct."]),
    effects: [
      change("immunities", [add("system.combat.immunities", ", sleep, disease, poison")], "Immune to sleep, disease and poison."),
      change("construct", [add("system.details.traits", ", construct")], "Counts as a construct as well as a humanoid.")
    ]
  }),
  ability({
    name: "Reinforced Frame", sourceRace: "Kyraxi",
    description: abilityText("Reinforced Frame", "Kyraxi", ["Applied automatically: Base DR 1 (natural, rigid).", "By hand: no need to eat, sleep or breathe; four hours of rest mode count as a night's sleep."]),
    effects: [baseDR(1, "Reinforced Frame.")]
  }),
  ability({
    name: "Ancestral Guidance", sourceRace: "Minoth",
    description: abilityText("Ancestral Guidance", "Minoth", ["Applied automatically: your Conviction Pool's maximum rises by 1; the point is given when the race is added and taken back if it is removed."]),
    flags: { convictionPool: 1 }
  }),
  ability({
    name: "Minoth Horns", sourceRace: "Minoth",
    description: abilityText("Minoth Horns", "Minoth", ["Granted with the race: the Horns (Minoth) natural attack, a Medium slam (1d8 bludgeoning, Agile, Finesse).", "By hand: one extra die of base damage when the horns strike as part of a Charge."]),
    effects: [note("charging", "As part of a Charge, the horns deal one additional die of base damage.")]
  }),
  ability({
    name: "Precise Crafting", sourceRace: "Minoth",
    description: abilityText("Precise Crafting", "Minoth", ["Applied automatically: +1 racial bonus to Crafting."]),
    effects: [racialSkill(["Crafting"], 1)]
  }),
  ability({
    name: "Giant's Resilience", sourceRace: "Mithgarim",
    description: abilityText("Giant's Resilience", "Mithgarim", ["Applied automatically: +2 racial bonus to saving throws against disease and poison."]),
    flags: {
      conditionals: [conditional({ kind: "modifier", value: 2, type: "racial", label: "Giant's Resilience", scope: "Saving throws against disease and poison", auto: true, when: { checkTypes: ["save"], traits: ["disease", "poison"] } })]
    }
  })
];

/** Natural attacks, in a pack beside the core's companions pack, where the core looks for them. */
export const NATURAL_ATTACKS = [
  naturalAttack({
    // ITS OWN NAME (found live, 0.1.1): the core will not grant two items of
    // one name from one source, so a natural attack called "Minoth Horns"
    // was skipped as "already granted" once the ability of that name landed.
    name: "Horns (Minoth)", damage: "1d8", damageType: "bludgeoning", traits: "Agile, Finesse",
    description: "Horns (Minoth) – Dam 1d8 B; FDC 5; Traits Agile, Finesse\n\nA Minoth's horns: \"a natural medium slam attack\" (Echoes of Steel, Chapter 2), with the core Slam's statistics. As part of a Charge they deal one additional die of base damage."
  })
];

/* ------------------------------------------------------------------ */
/* Races                                                                */
/* ------------------------------------------------------------------ */

const raceDescription = (name, extra) => `${md(text.races[name])}\n${md(text.mechanics[name])}\n${applied(extra)}`;

export const RACES = [
  race({
    name: "Astoriath",
    description: raceDescription("Astoriath", ["Granted when the race is added: Death State +1, +1 Power Point per level, the Leadership specialist skill and Unshaken Resolve as an ability item."]),
    abilityModifiers: "Str +1, Con +1, Cha +1", speed: 25,
    coreLanguages: "High Tongue", additionalLanguages: "common, uncommon",
    specialistSkills: "Leadership", racialAbilities: "Unshaken Resolve",
    extraEffects: [deathState(1)]
  }),
  race({
    name: "Drazhkarin",
    description: raceDescription("Drazhkarin", ["Granted when the race is added: Drazhkarin Lore and Warfare as specialist skills; Iron Discipline, Darkvision and Combat Hardened as ability items."]),
    abilityModifiers: "Str +1, Wis +1", speed: 25,
    coreLanguages: "Low Tongue, Wargle", additionalLanguages: "common, regional",
    specialistSkills: "Drazhkarin Lore, Warfare", racialAbilities: "Iron Discipline, Darkvision, Combat Hardened"
  }),
  race({
    name: "Kyraxi",
    description: raceDescription("Kyraxi", ["Granted when the race is added: Artifice Lore as a specialist skill; Living Construct, Darkvision and Reinforced Frame (Base DR 1) as ability items. Kyraxic is an uncommon language in the language manager."]),
    abilityModifiers: "Str +1, Con +1, Cha -1", speed: 30,
    coreLanguages: "Low Tongue, Kyraxic", additionalLanguages: "common, regional",
    specialistSkills: "Artifice Lore", racialAbilities: "Living Construct, Darkvision, Reinforced Frame"
  }),
  withSystem(race({
    name: "Minoth",
    description: raceDescription("Minoth", ["Granted when the race is added: Minoth Lore as a specialist skill; Ancestral Guidance (+1 conviction), Darkvision, Minoth Horns and Precise Crafting as ability items, and the Horns (Minoth) natural attack."]),
    abilityModifiers: "Str +2, Con +1, Dex -1, Wis +1, Cha -1", speed: 30,
    coreLanguages: "Low Tongue, Mesnic", additionalLanguages: "common, regional",
    specialistSkills: "Minoth Lore", racialAbilities: "Ancestral Guidance, Darkvision, Minoth Horns, Precise Crafting"
  }), { system: { grantedWeapons: "Horns (Minoth)" } }),
  race({
    name: "Mithgarim",
    description: raceDescription("Mithgarim", ["Granted when the race is added: Large size, Death State +1, +1 Hit Point per level (kept in step with your level by the module), Giant Lore as a specialist skill; Nightvision and Giant's Resilience as ability items."]),
    abilityModifiers: "Str +2, Con +1, Int -1, Wis +1, Cha -1", size: "large", speed: 30,
    coreLanguages: "Gantish", additionalLanguages: "common, uncommon",
    specialistSkills: "Giant Lore", racialAbilities: "Nightvision, Giant's Resilience",
    // PER LEVEL (Graham, 30 November 2026). The core has no per-level racial
    // Hit Point line, so the effect carries the figure for 1st level and
    // the module keeps it at 1 x level (module/block1-automations.mjs).
    extraEffects: [deathState(1), (id, n) => changesEffect(id, `${n}: Hit Points +1 per level`, [add("system.resources.hp.other", 1)], "+1 Hit Point per level (racial).", { eosHpPerLevel: 1 })]
  })
];

/** Racial Power Points per level (the core's rule for every race). */
export const RACIAL_PP = Object.freeze({ Astoriath: 1 });

/** Languages the book names that the core does not have (EoS-N7). */
export const LANGUAGES = Object.freeze({
  Kyraxic: { rarity: "uncommon", speakers: "Kyraxi" },
  Akiriesh: { rarity: "rare", speakers: "Akindri Astoriath (forbidden to outsiders)" },
  Arisian: { rarity: "uncommon", speakers: "Bodachi Astoriath" }
});

/* ------------------------------------------------------------------ */
/* Heritages                                                            */
/* ------------------------------------------------------------------ */

const heritageText = (name, extra) => `${md(text.heritages[name])}\n${applied(extra)}`;
/** Granted innate: the core then gives the spell the Focus trait and casts it from the character's own magical ability. The book names no ability, so none is set. */
const innate = () => ({ grantInnate: true });

export const HERITAGES = [
  // ASTORIATH
  heritage({
    name: "Akindri", sourceRace: "Astoriath",
    description: heritageText("Akindri", ["Applied automatically: +2 racial Survival, +1 racial Constitution, the Tundra Lore specialist skill and the Akiriesh language."]),
    abilityModifiers: "Con +1", specialistSkills: "Tundra Lore", coreLanguages: "Akiriesh",
    effects: [racialSkill(["Survival"], 2)]
  }),
  heritage({
    name: "Bodachi", sourceRace: "Astoriath",
    description: heritageText("Bodachi", ["Applied automatically: +2 racial Survival, +1 racial Constitution, the Desert Lore specialist skill and the Arisian language."]),
    abilityModifiers: "Con +1", specialistSkills: "Desert Lore", coreLanguages: "Arisian",
    effects: [racialSkill(["Survival"], 2)]
  }),
  heritage({
    name: "Numari", sourceRace: "Astoriath",
    description: heritageText("Numari", ["Applied automatically: +2 racial Culture, +1 racial Wisdom and the Low Tongue language.", "Chosen with the heritage's Use button: your specialist skill (Legal Lore, Theology or Warfare)."]),
    abilityModifiers: "Wis +1", coreLanguages: "Low Tongue",
    effects: [racialSkill(["Culture"], 2)],
    flags: { specialistChoice: { label: "Legal Lore, Theology or Warfare", prompt: "Your Numari specialist skill", placeholder: "Legal Lore, Theology or Warfare", from: ["Legal Lore", "Theology", "Warfare"] } }
  }),
  heritage({
    name: "Undgar", sourceRace: "Astoriath",
    description: heritageText("Undgar", ["Applied automatically: +2 racial Crafting (Create is a use of Crafting) and +1 racial Wisdom.", "Chosen with the heritage's Use button: your specialist skill (Theology or Warfare).", "One extra language slot: choose Aelvish, Dengaris or Sharuk in the language manager."]),
    abilityModifiers: "Wis +1", languageChoices: "1 common|uncommon",
    effects: [racialSkill(["Crafting"], 2)],
    flags: { specialistChoice: { label: "Theology or Warfare", prompt: "Your Undgar specialist skill", placeholder: "Theology or Warfare", from: ["Theology", "Warfare"] } }
  }),
  // DRAZHKARIN
  heritage({
    name: "Ashmarcher", sourceRace: "Drazhkarin",
    description: heritageText("Ashmarcher", ["Applied automatically: +2 racial Stealth.", "By hand: you ignore difficult terrain when moving during the first round of combat."]),
    effects: [racialSkill(["Stealth"], 2), note("first round", "You ignore difficult terrain when moving during the first round of combat.")]
  }),
  heritage({
    name: "Blackiron", sourceRace: "Drazhkarin",
    description: heritageText("Blackiron", ["Applied automatically: +1 racial Intimidate.", "By hand: an enemy under a fear effect is Flat-Footed against your attacks."]),
    effects: [racialSkill(["Intimidate"], 1), note("frightened foes", "An enemy suffering a fear effect is Flat-Footed against your attacks.")]
  }),
  heritage({
    name: "Greathorned", sourceRace: "Drazhkarin",
    description: heritageText("Greathorned", ["Applied automatically: advantage on every Handle Animal check."]),
    flags: { conditionals: [conditional({ kind: "advantage", label: "Greathorned", scope: "Handle Animal checks", auto: true, when: { checkTypes: ["skill"], subjects: ["handleAnimal"] } })] }
  }),
  heritage({
    name: "Skuldiran", sourceRace: "Drazhkarin",
    description: heritageText("Skuldiran", ["By hand for now: lower the armour check penalty of your armour and shield by 1 and their Speed penalty by one step. The core has no place for a character-wide reduction; the seam is proposed as D8 in the core dependencies."]),
    effects: [note("armour and shields", "The ACP and Speed penalties of your armour and shields are lowered by 1.")]
  }),
  heritage({
    name: "Vokh-tar", sourceRace: "Drazhkarin",
    description: heritageText("Vokh-tar", ["Granted: Battle Calls (Chapter 9) as an innate spell with the Focus trait.", "Applied automatically: +1 racial Mental Focus.", "Offered as a tick box on Spellcraft checks: +1 racial on a Concentration check."]),
    grantedSpells: "Battle Calls",
    effects: [racialSkill(["Mental Focus"], 1)],
    flags: {
      ...innate(),
      conditionals: [conditional({ kind: "modifier", value: 1, type: "racial", label: "Vokh-tar", scope: "Concentration checks", auto: false, when: { checkTypes: ["spellcraft"] } })]
    }
  }),
  // KYRAXI
  heritage({
    name: "Gunwright", sourceRace: "Kyraxi",
    description: heritageText("Gunwright", ["Offered as a tick box on Crafting checks: +2 circumstance to create, repair or identify a firearm or its ammunition.", "Applied automatically: the ten firearms of this book are martial weapons for you, not exotic. A firearm renamed on the sheet is not recognised: keep the printed name."]),
    flags: {
      eosGunwright: true,
      conditionals: [conditional({ kind: "modifier", value: 2, type: "circumstance", label: "Gunwright", scope: "Creating, repairing or identifying firearms or ammunition", auto: false, when: { checkTypes: ["skill"], subjects: ["crafting"] } })]
    },
    effects: [firearmsAsMartial("firearms")]
  }),
  heritage({
    name: "Ironvow", sourceRace: "Kyraxi",
    description: heritageText("Ironvow", ["Granted: Sanctuary as an innate spell with the Focus trait.", "Applied automatically: advantage on saving throws against effects with the Emotion trait."]),
    grantedSpells: "Sanctuary",
    flags: {
      ...innate(),
      conditionals: [conditional({ kind: "advantage", label: "Ironvow", scope: "Saving throws against emotion effects", auto: true, when: { checkTypes: ["save"], traits: ["emotion"] } })]
    }
  }),
  heritage({
    name: "Phantomline", sourceRace: "Kyraxi",
    description: heritageText("Phantomline", ["Granted: Cloak of Greying as an innate spell with the Focus trait.", "Applied automatically: +2 racial Stealth."]),
    grantedSpells: "Cloak Of Greying",
    effects: [racialSkill(["Stealth"], 2)],
    flags: innate()
  }),
  heritage({
    name: "Voltcore", sourceRace: "Kyraxi",
    description: heritageText("Voltcore", ["Granted: Shocking Grasp as an innate spell with the Focus trait.", "Applied automatically: resistance to electricity."]),
    grantedSpells: "Shocking Grasp",
    effects: [resistance("electricity")],
    flags: innate()
  }),
  heritage({
    name: "Warborn", sourceRace: "Kyraxi",
    description: heritageText("Warborn", ["Applied automatically: a further +1 racial Strength and +1 racial Constitution (Str +2, Con +2 in all).", "By hand: weapons sized for Large creatures carry no penalty for you."]),
    abilityModifiers: "Str +1, Con +1",
    effects: [note("Large weapons", "You wield weapons sized for Large creatures without penalty.")]
  }),
  // MINOTH
  heritage({
    name: "Aelori", sourceRace: "Minoth",
    description: heritageText("Aelori", ["Applied automatically: +5 feet racial land Speed and +1 racial Dexterity."]),
    abilityModifiers: "Dex +1",
    // ON `land`, NOT `land.base` (found live, 0.1.1): the race sets its Speed
    // on `system.combat.movement.land`, as Inner Tempest's races do, and an
    // ADD to `.base` beside that override left the Speed unreadable.
    effects: [change("Speed +5", [add("system.combat.movement.land.base", 5)], "Your land Speed increases by 5 feet.")]
  }),
  heritage({
    name: "Quaerelin", sourceRace: "Minoth",
    description: heritageText("Quaerelin", ["Applied automatically: +2 racial on Swim (Athletics) checks, and the Sailing specialist skill.", "By hand: you hold your breath for twice the usual time."]),
    specialistSkills: "Sailing",
    effects: [note("breath", "You can hold your breath for twice the usual time underwater.")],
    flags: { conditionals: [conditional({ kind: "modifier", value: 2, type: "racial", label: "Quaerelin", scope: "Swim (Athletics) checks", auto: true, when: { checkTypes: ["skill"], actions: ["swim"] } })] }
  }),
  heritage({
    name: "Sileth", sourceRace: "Minoth",
    description: heritageText("Sileth", ["Applied automatically: Base DR 1 (natural) and +1 racial Constitution."]),
    abilityModifiers: "Con +1",
    effects: [baseDR(1, "Sileth.")]
  }),
  heritage({
    name: "Taurin", sourceRace: "Minoth",
    description: heritageText("Taurin", ["Chosen with the heritage's Use button: one Verdant cantrip, held as an innate spell.", "Offered as a tick box on Handle Animal, Nature and Diplomacy checks: +2 racial on an interaction with an animal."]),
        flags: {
      spellChoice: { label: "verdant cantrip", tradition: "verdant", ppCost: 0, innate: true, note: "Held as an innate spell (Taurin)." },
      conditionals: [conditional({ kind: "modifier", value: 2, type: "racial", label: "Taurin", scope: "Interactions with animals", auto: false, when: { checkTypes: ["skill"], subjects: ["handleAnimal", "nature", "diplomacy"] } })]
    }
  }),
  // MITHGARIM
  heritage({
    name: "Jungaliath", sourceRace: "Mithgarim",
    description: heritageText("Jungaliath", ["Applied automatically: +2 racial Climbing, +1 racial Dexterity and the Jungle Lore specialist skill."]),
    abilityModifiers: "Dex +1", specialistSkills: "Jungle Lore",
    effects: [racialSkill(["Climbing"], 2)]
  }),
  heritage({
    name: "Montarim", sourceRace: "Mithgarim",
    description: heritageText("Montarim", ["Applied automatically: +2 racial Perception and Survival, immunity to poison and the Mountain Lore specialist skill."]),
    specialistSkills: "Mountain Lore",
    effects: [racialSkill(["Perception", "Survival"], 2), change("immunities", [add("system.combat.immunities", ", poison")], "Immune to poison.")]
  }),
  heritage({
    name: "Sundrathar", sourceRace: "Mithgarim",
    description: heritageText("Sundrathar", ["Applied automatically: +2 racial Survival, resistance to fire and the Desert Lore specialist skill."]),
    specialistSkills: "Desert Lore",
    effects: [racialSkill(["Survival"], 2), resistance("fire")]
  }),
  heritage({
    name: "Tundaroth", sourceRace: "Mithgarim",
    description: heritageText("Tundaroth", ["Applied automatically: +2 racial Survival, resistance to cold and the Tundra Lore specialist skill."]),
    specialistSkills: "Tundra Lore",
    effects: [racialSkill(["Survival"], 2), resistance("cold")]
  })
];

/* ------------------------------------------------------------------ */
/* Backgrounds (Chapter 2; wealth from Chapter 6's Background Wealth)   */
/* ------------------------------------------------------------------ */

const BACKGROUND_ROWS = [
  ["Corsair", "Naval Combatant", "Acrobatics, Climbing, Survival", "Sailing Lore", 1],
  ["Court Whisperer", "Subtle Influence", "Culture, Deception, Diplomacy", "Courtly Lore", 2],
  ["Forester", "Silent Step", "Perception, Stealth, Survival", "Forestry Lore", 0],
  ["Highland Raider", "Ambush Mastery", "Climbing, Stealth, Survival", "Mountain Warfare", -1],
  ["Mercenary", "Tactical Advantage", "Diplomacy, Intimidate, Sense Motive", "Logistics", 1],
  ["Mountain Warrior", "Rock Climber", "Climbing, Crafting, Survival", "Tunnel Fighting", 0],
  ["Nomad", "Linguist", "Culture, Stealth, Survival", "Lore (Nomads)", -1],
  ["Norsca", "Frenzied Attack", "Athletics, Intimidate, Mental Focus", "Tundra Lore", -1],
  ["Royal Guard", "Guarding", "Culture, Diplomacy, Perception", "Ceremonial Tactics", 1],
  ["Sandstrider", "Sand Walker", "Nature, Stealth, Survival", "Desert Camouflage", -1],
  ["Siegeborn", "Siege Savant", "Athletics, Crafting, Survival", "Siegecraft Lore", 1],
  ["Steppes Horseman", "Mounted Archer", "Acrobatics, Handle Animal, Nature", "Horsemanship", -1],
  ["Wasteland Survivor", "Scavenger's Luck", "Crafting, Culture, Survival", "Makeshift Lore", -2],
  ["Wayfarer Scout", "Pathfinder's Instinct", "Perception, Stealth, Survival", "Trail Lore", 0]
];

export const BACKGROUNDS = BACKGROUND_ROWS.map(([name, grantedFeat, skills, specialist, wealth]) => background({
  name,
  description: `${md(text.backgrounds[name])}\n${applied([`Granted when the background is added: the ${grantedFeat} feat, +1 class bonus to ${skills}, the ${specialist} specialist skill, and a wealth modifier of ${wealth > 0 ? "+" : ""}${wealth} (Chapter 6).`])}`,
  grantedFeats: grantedFeat, skillBonuses: skills, specialistSkill: specialist, wealth: String(wealth)
}));

/* ------------------------------------------------------------------ */
/* The feats the backgrounds grant (Chapter 5)                          */
/* ------------------------------------------------------------------ */

const TITLE = { "MARTIAL": "Martial", "BERSERKER FOCUS": "Berserker, Focus", "CHANCE": "Chance", "": "" };
const bgFeat = (name, extra, more = {}) => {
  const t = text.feats[name];
  const traitLine = t.traits ? `**${t.traits}**\n\n` : "";
  return feat({
    name,
    category: t.section === "class" ? "Class" : "General",
    prerequisites: t.prerequisites,
    traits: TITLE[t.traits],
    description: `${md(`${traitLine}${t.body}`)}\n${applied(extra)}`,
    ...more
  });
};
const tick = (label, value, scope, when) => conditional({ kind: "modifier", value, type: "circumstance", label, scope, auto: false, when });

export const FEATS = [
  bgFeat("Naval Combatant", ["By hand: no movement penalties on slick or unstable surfaces at sea, and +1 circumstance to DB while fighting there. The system cannot tell a deck from dry land."],
    { effects: [note("at sea", "No movement penalties from rough water or a moving ship; +1 circumstance to DB when fighting in such places.")] }),
  bgFeat("Subtle Influence", ["Applied automatically: Make an Impression may be rolled with Deception.", "By hand: on a critical success the GM adds one piece of gossip, rumour or opinion."]),
  bgFeat("Silent Step", ["By hand: ignore Stealth penalties from difficult terrain, light underbrush, shallow water or loose surfaces."],
    { effects: [note("quiet ground", "You ignore movement-based penalties to Stealth from difficult terrain, light underbrush, shallow water or loose surfaces.")] }),
  bgFeat("Ambush Mastery", ["By hand: on an Ambush or Sniping, raise any positive modifier to the critical result by +5."],
    { effects: [note("ambush criticals", "When using Ambush or Sniping, any positive modifier to critical results is increased by +5.")] }),
  bgFeat("Tactical Advantage", ["Offered as a tick box on your attack rolls: +1 circumstance when the target is already engaged by one of your allies."],
    { flags: { conditionals: [tick("Tactical Advantage", 1, "The target is already engaged by one of your allies", { checkTypes: ["attack"] })] } }),
  bgFeat("Rock Climber", ["Offered as a tick box on Climb checks: advantage when ascending natural rock.", "By hand: you are never Flat-Footed for climbing."],
    { flags: { conditionals: [conditional({ kind: "advantage", label: "Rock Climber", scope: "Ascending natural rock formations", auto: false, when: { checkTypes: ["skill"], actions: ["climb"] } })] },
      effects: [note("climbing", "You are never Flat-Footed due to climbing, on any surface.")] }),
  // Frenzied Attack and Guarding: built with the class feats since 0.9.0 (Block 7), same documents (block7.mjs).
  bgFeat("Scavenger's Luck", ["Tracked: one use a day, restored by Daily Preparation.", "By hand: the reroll and the extra find."], { usesPerDay: "1" }),
  bgFeat("Sand Walker", ["Offered as a tick box on Survival checks: +2 circumstance in a desert.", "By hand: no movement penalties from sand or loose earth; attempts to track you in a desert are made at disadvantage."],
    { flags: { conditionals: [tick("Sand Walker", 2, "Survival checks in desert environments", { checkTypes: ["skill"], subjects: ["survival"] })] },
      effects: [note("desert", "You ignore movement penalties from sand, loose earth and similar natural terrain. Attempts to track you in a desert are made at disadvantage.")] }),
  bgFeat("Siege Savant", ["Offered as a tick box on skill checks: +2 circumstance to operate, construct, damage or defend against siege engines, barricades or fortifications.", "In mass combat (Echoes of Steel's unit sheet): +2 circumstance on the siege attacks and Golem's Fist checks of a crew you lead.", "By hand: finding a structural weak point with Siegecraft Lore (DC set by the GM)."],
    { flags: { conditionals: [tick("Siege Savant", 2, "Operating, building, damaging or defending against siege engines, barricades or fortifications", { checkTypes: ["skill"] })] } }),
  bgFeat("Mounted Archer", ["Offered as a tick box on your attack rolls: +1 circumstance after your steed has moved this turn.", "By hand: no penalties for ranged attacks while mounted."],
    { flags: { conditionals: [tick("Mounted Archer", 1, "Mounted, and your steed has taken a move action this turn", { checkTypes: ["attack"] })] },
      effects: [note("mounted", "You suffer no penalties for making ranged attacks while mounted.")] }),
  bgFeat("Pathfinder's Instinct", ["Applied automatically: advantage on Sense Direction and Track (Survival) checks."],
    { flags: { conditionals: [conditional({ kind: "advantage", label: "Pathfinder's Instinct", scope: "Sense Direction and Track (Survival) checks", auto: true, when: { checkTypes: ["skill"], actions: ["senseDirection", "track"] } })] } })
];

/** "Use X instead of Y" feats, in the core's SKILL_SUBSTITUTION shape. */
export const SKILL_SUBSTITUTIONS = Object.freeze({
  "Subtle Influence": [{ action: "makeAnImpression", skill: "deception" }]
});

/* ------------------------------------------------------------------ */
/* Battle Calls (Chapter 9, specialist spells) — for the Vokh-tar       */
/* ------------------------------------------------------------------ */

// Battle Calls moved to Block 5 (0.7.0), built there with the other five Warmage specialist spells and its automation.
// Same name, so the same id: the Vokh-tar's grant and every copy already on a sheet still match.
export const SPELLS = [];

/* ------------------------------------------------------------------ */
/* The packs                                                            */
/* ------------------------------------------------------------------ */

import { CLASSES, CLASS_ABILITIES } from "./block3.mjs";
import { CLASSES_B4, CLASS_ABILITIES_B4 } from "./block4.mjs";
import { CLASSES_B5, CLASS_ABILITIES_B5, SPELLS_B5 } from "./block5.mjs";
import { FEATS_B6, SPELLS_B6 } from "./block6.mjs";
import { SPELLS_B9 } from "./block9.mjs";
import { FEATS_B7 } from "./block7.mjs";
import { FEATS_B7B } from "./block7b.mjs";
import { FEATS_B8, ABILITIES_B8 } from "./block8.mjs";
import { FEATS_B8B } from "./block8b.mjs";
import { PACKS_10A } from "./block10a.mjs";
import { PACKS_10B, FEATS_10B, ABILITIES_10B, firearmsAsMartial } from "./block10b.mjs";
import { PACKS_11A } from "./block11.mjs";
import { PACKS_11B } from "./block11b.mjs";
import { FEATS_B12A } from "./block12.mjs";
import { FEATS_B12B, PACKS_12B } from "./block12b.mjs";
import { FEATS_B13 } from "./block13.mjs";

export const PACKS = [
  { name: "eos-classes", label: "Echoes of Steel: Classes", extends: "classes", docs: [...CLASSES, ...CLASSES_B4, ...CLASSES_B5] },
  { name: "eos-races", label: "Echoes of Steel: Races", extends: "races", docs: RACES },
  { name: "eos-heritages", label: "Echoes of Steel: Heritages", extends: "heritages", docs: HERITAGES },
  { name: "eos-backgrounds", label: "Echoes of Steel: Backgrounds", extends: "backgrounds", docs: BACKGROUNDS },
  { name: "eos-abilities", label: "Echoes of Steel: Abilities", extends: "abilities", docs: [...ABILITIES, ...CLASS_ABILITIES, ...CLASS_ABILITIES_B4, ...CLASS_ABILITIES_B5, ...ABILITIES_B8, ...ABILITIES_10B] },
  { name: "eos-feats", label: "Echoes of Steel: Feats", extends: "feats", docs: [...FEATS, ...FEATS_B6, ...FEATS_B7, ...FEATS_B7B, ...FEATS_B8, ...FEATS_B8B, ...FEATS_10B, ...FEATS_B12A, ...FEATS_B12B, ...FEATS_B13] },
  { name: "eos-spells", label: "Echoes of Steel: Spells", extends: "spells", docs: [...SPELLS, ...SPELLS_B5, ...SPELLS_B6, ...SPELLS_B9] },
  { name: "eos-companions", label: "Echoes of Steel: Natural Attacks", extends: "companions", docs: NATURAL_ATTACKS },
  // Block 10a (0.14.0): Chapter 6's gear.
  ...PACKS_10A,
  // Block 10b (0.15.0): Chapter 6's firearms, their ammunition and propellant.
  ...PACKS_10B,
  // Block 11a (0.16.0): Chapter 8's runes and wondrous items.
  ...PACKS_11A,
  // Block 11b (0.17.0): Chapter 8's twelve specific items.
  ...PACKS_11B,
  // Block 12b (0.19.0): Chapter 7's nine siege weapons; 0.19.1, Graham's Ballista Bolts.
  ...PACKS_12B
];
