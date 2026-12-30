/**
 * Echoes of Steel — what the module registers with TRG Prime's
 * companion-module API. Data only; the tables are checked against
 * tools/content/foundation.mjs by tools/verify-block1.mjs.
 */

/** Racial Power Points per level (Chapter 2: Astoriath "Power Points: +1"). */
export const RACIAL_PP = Object.freeze({ Astoriath: 1 });

/** Languages Chapter 2 names that the core does not have (EoS-N7: rarities to be confirmed). */
export const LANGUAGES = Object.freeze({
  Kyraxic: { rarity: "uncommon", speakers: "Kyraxi" },
  Akiriesh: { rarity: "rare", speakers: "Akindri Astoriath (forbidden to outsiders)" },
  Arisian: { rarity: "uncommon", speakers: "Bodachi Astoriath" }
});

/** "Use X instead of Y" feats (Chapter 5). */
export const SKILL_SUBSTITUTIONS = Object.freeze({
  "Subtle Influence": [{ action: "makeAnImpression", skill: "deception" }],
  // Block 13 (0.20.0): Tactical Retreat's Tumble with Culture (Graham, 9 December 2026: "using either your Culture skill or
  // Warfare Lore specialist skill"; the specialist is its Use button), and Stage Presence's Social Leverage with Perform.
  "Tactical Retreat": [{ action: "tumble", skill: "culture" }],
  "Stage Presence": [{ action: "socialLeverage", skill: "perform" }]
});

import { registerContainers } from "./containers.mjs";
import { SKILL_ACTIONS } from "./skill-actions.mjs";
import { BASIC_ACTIONS } from "./basic-actions.mjs";
import { SHIFTING_ACTION, BLOCK3_AUTOMATIONS, druidShiftingPrelude } from "./block3-automations.mjs";
import { BLOCK4_ACTIONS, BLOCK4_AUTOMATIONS, B4_CHECK_REACTIONS, B4_REACTION_STEPS, weaponTrainingFor } from "./block4-automations.mjs";
import { BLOCK5_AUTOMATIONS, B5_CHECK_REACTIONS, B5_REACTION_STEPS, arcaneImpactOffer, sunderingPulseRefusal, warmageSpecialistAccess } from "./block5-automations.mjs";
import {
  BLOCK6_AUTOMATIONS, B6_CHECK_REACTIONS, B6_REACTION_STEPS, MAKESHIFT_ACTION, GATED_FEATS, eligibilityCheck, preloadProficiency,
  minothHornsEnhancement, giantsReachEnhancement, mightyThrowEnhancement, wardShare, godlyBloodlineEdge, magicConduitOption
} from "./block6-automations.mjs";
import {
  BLOCK7_AUTOMATIONS, B7_CHECK_REACTIONS, B7_CRITICAL_REACTIONS, B7_REACTION_STEPS, GATED_FEATS_7, eligibilityReason7, determinedRagerUpgrades,
  distanceThrowerRule, finesseThrowerRule, orderOfViolenceRule, sacredSmiteRule
} from "./block7-automations.mjs";
import {
  BLOCK7B_AUTOMATIONS, B7B_CHECK_REACTIONS, B7B_REACTION_STEPS, GATED_FEATS_7B, eligibilityReason7b, weaponFocusGroupsOf,
  forcefulShotRule, weightBehindTheBlowRule, preloadB7b
} from "./block7b-automations.mjs";

import {
  BLOCK8_AUTOMATIONS, B8_CHECK_REACTIONS, B8_REACTION_STEPS, GATED_FEATS_8, ARCHETYPE_GRANTS_8, CLASS_SKILL_GRANTS_8, EXISTING_ARCHETYPE_ACCESS,
  SKILL_SUBSTITUTIONS_8, eligibilityCheck8, bruiserRule, hurlingMasterRule, ghostwoodRule, primalRagerRule, dervishCastRefusal, installBlock8Extensions
} from "./block8-automations.mjs";
import { BLOCK8B_AUTOMATIONS, B8B_REACTION_STEPS, B8B_CHECK_REACTIONS, B8B_CRITICAL_REACTIONS, installBlock8bExtensions } from "./block8b-automations.mjs";
import { MATERIALS_10A, TRAITS_10A, ADAPTIVE_ACTION, brutalRule, elementalTraitRule } from "./block10a-automations.mjs";
import { ACTIONS_10B, BLOCK10B_AUTOMATIONS, MISFIRE_TABLE, firearmEnhancement, firearmRefusalFor, firearmReloadStep } from "./block10b-automations.mjs";
import {
  B11_CHECK_REACTIONS, B11_DAMAGE_REACTIONS, B11_ITEM_AUTOMATIONS, B11_REACTION_STEPS, defendersCharmPrepare, echoingStrikesRule, guardianRule,
  installBlock11Extensions, preloadBlock11, runeRegistrations, spellshotRule
} from "./block11-automations.mjs";
import { BLOCK11B_AUTOMATIONS } from "./block11b-automations.mjs";
import { BLOCK13_AUTOMATIONS, B13_CHECK_REACTIONS, B13_REACTION_STEPS, GATED_FEATS_13, eligibilityCheck13, braceAgainstReaction, preloadBlock13 } from "./block13-automations.mjs";
import { B9_CHECK_REACTIONS, INTERPOSING_VEIL, INTERPOSING_VEIL_OFFER, armourLockCastRefusal, armourLockTargetRefusal, siegehammerPrelude, preloadBlock9 } from "./block9-automations.mjs";

/** The gated Block 7b feat's check (Strongbow: Weapon Focus (Bow)), read off the actor. */
export function eligibilityCheck7b(featName) {
  return (actor) => eligibilityReason7b(featName, { weaponFocusGroups: weaponFocusGroupsOf(actor) });
}

/**
 * Chapter 5's "Existing Feats" for the classes: core class feats the Echoes classes may take (Block 7a, Q12: "All of
 * them please"). Checked against the book text (tools/content/block7.mjs `existingClassFeatAccess`) by verify-block7.
 */
export const EXISTING_CLASS_FEAT_ACCESS = Object.freeze({
  Beastwalker: ["Animal Companion", "Assess Tracks", "Combat Awareness", "Evasion", "Favoured Terrain", "Ferocious Shape", "Skirmish", "Trackless Step", "Wild Stride"],
  Berserker: ["Disrupting Stance", "Furious Focus", "Great Cleave", "Resolve", "Superior Resolve"],
  Bravo: ["Combat Awareness", "Combat Grapple", "Disarm Stance", "Distracting Strike", "Duelling Riposte", "Evasion", "Focused Strike", "Nimble Dodge", "Reactive Stance", "Stance Mastery", "Superior Evasion"],
  Warmage: ["Armoured Counter", "Combat Awareness", "Disrupting Stance", "Weapon Specialisation"],
  Warlord: ["Allied Strike", "Assess Target", "Combat Awareness", "Disrupting Stance", "Furious Focus", "Lunging Stance", "Reactive Stance"]
});

/** The gated Block 7 feats' check, read off the actor (BDB, Strength, Dexterity). */
export function eligibilityCheck7(featName) {
  return (actor) => eligibilityReason7(featName, {
    bdb: actor?.system?.combat?.bdb?.total ?? 0,
    strength: actor?.system?.attributes?.strength?.total ?? 0,
    dexterity: actor?.system?.attributes?.dexterity?.total ?? 0
  });
}

/**
 * Chapter 5's "Existing Feats": core racial feats the Echoes races may take. A bracket names the heritages it is
 * open to ("Beastman (Akindri)"); "(EA)" marks an Eldritch Arts feat, opened by name and inert without that module.
 * Checked against the book text (tools/content/block6.mjs `existingFeatAccess`) by tools/verify-block6.mjs.
 */
export const EXISTING_FEAT_ACCESS = Object.freeze({
  Astoriath: [{ name: "Ageless Knowledge", heritages: [] }, { name: "Beastman", heritages: ["Akindri"] }, { name: "Component Savant", heritages: ["Numari", "Undgar"] }, { name: "Half-Elf", heritages: [] }, { name: "Half-Ogre", heritages: ["Akindri"] }, { name: "Half-Orc", heritages: [] }],
  Drazhkarin: ["Fast Healer", "Focused Pursuit", "Hammerhands", "Incredible Tenacity", "Iron Walker", "Tusks", "Unyielding Tenacity"].map((name) => ({ name, heritages: [] })),
  Kyraxi: ["Ambitious", "Big Menacing Fella (or Lass)", "Chronal Awareness", "Chronal Echo", "Exceptional Training", "Fast Healer", "Hammerhands", "Mental Fortress", "Physical Might"].map((name) => ({ name, heritages: [] })),
  Minoth: ["Big Menacing Fella (or Lass)", "Incredible Tenacity", "Iron Hide", "Unyielding Tenacity"].map((name) => ({ name, heritages: [] })),
  Mithgarim: ["Ambitious", "Beastman", "Big Menacing Fella (or Lass)", "Half-Ogre", "Half-Orc", "Hammerhands", "Sure Footed"].map((name) => ({ name, heritages: [] }))
});

/**
 * Chapter 3's proficiencies as printed, and Chapter 6's class wealth.
 * Beastwalker: "all simple and bow weapons … all light armour".
 * Berserker: "all simple and martial weapons … all light armour and shields"
 * (shields without "including tower shields" are the core's four less the tower).
 */
export const CLASS_REGISTRATIONS = Object.freeze({
  Beastwalker: {
    wealth: -1,
    proficiency: {
      label: "Beastwalker",
      armourCategories: ["Light"], armourNames: [], otherTiers: ["light"], armourExclude: [],
      shieldCategories: [], shieldNames: [],
      weaponCategories: ["Simple"], weaponNames: [],
      weaponRules: [{ kind: "group", value: "Bow", why: "all bow weapons" }],
      deityWeapons: false
    }
  },
  Berserker: {
    wealth: 0,
    proficiency: {
      label: "Berserker",
      armourCategories: ["Light"], armourNames: [], otherTiers: ["light"], armourExclude: [],
      shieldCategories: ["buckler", "light", "heavy"], shieldNames: [],
      weaponCategories: ["Simple", "Martial"], weaponNames: [],
      weaponRules: [],
      deityWeapons: false
    }
  },
  // BLOCK 4. Bravo: "all simple and martial weapons … all light armour and bucklers".
  Bravo: {
    wealth: 1,
    proficiency: {
      label: "Bravo",
      armourCategories: ["Light"], armourNames: [], otherTiers: ["light"], armourExclude: [],
      shieldCategories: ["buckler"], shieldNames: [],
      weaponCategories: ["Simple", "Martial"], weaponNames: [],
      weaponRules: [],
      deityWeapons: false
    }
  },
  // BLOCK 5. Warmage: "all light and medium armour and shields (except tower shields) … all simple and martial weapons".
  Warmage: {
    wealth: 1,
    proficiency: {
      label: "Warmage",
      armourCategories: ["Light", "Medium"], armourNames: [], otherTiers: ["light", "medium"], armourExclude: [],
      shieldCategories: ["buckler", "light", "heavy"], shieldNames: [],
      weaponCategories: ["Simple", "Martial"], weaponNames: [],
      weaponRules: [],
      deityWeapons: false
    }
  },
  // Warlord: "all armour and shields (except tower shields) … all simple and martial weapons".
  Warlord: {
    wealth: 2,
    proficiency: {
      label: "Warlord",
      armourCategories: ["Light", "Medium", "Heavy"], armourNames: [], otherTiers: ["light", "medium", "heavy"], armourExclude: [],
      shieldCategories: ["buckler", "light", "heavy"], shieldNames: [],
      weaponCategories: ["Simple", "Martial"], weaponNames: [],
      weaponRules: [],
      deityWeapons: false
    }
  }
});

export function registerContent(api, moduleId) {
  if (!api || typeof api !== "object") throw new Error(`${moduleId}: TRG Prime module API missing`);
  // What holds things (TRG Prime 3.721.132).
  registerContainers(api, moduleId);
  api.registerSourcebook?.(moduleId, "Echoes of Steel", moduleId);
  for (const [name, spec] of Object.entries(LANGUAGES)) api.registerLanguage(name, spec, moduleId);
  for (const [name, per] of Object.entries(RACIAL_PP)) api.registerRacialPP(name, per, moduleId);
  for (const [name, entries] of Object.entries(SKILL_SUBSTITUTIONS)) api.registerSkillSubstitution(name, entries, moduleId);
  // Chapter 4's skill actions (Block 2). A copy each: the system keeps what it is given.
  api.registerSkillActions(SKILL_ACTIONS.map((action) => ({ ...action })), moduleId);
  // Chapter 4's basic actions (TRG Prime 3.721.5). Change Grip takes the change of grip over from the core's Release.
  api.registerBasicActions(BASIC_ACTIONS.map((action) => ({ ...action })), moduleId);
  api.registerGripChangeRule("eos-change-grip", { label: "Change Grip" }, moduleId);
  // BLOCK 3 (0.4.0): the Beastwalker and the Berserker, and Shifting.
  for (const [name, spec] of Object.entries(CLASS_REGISTRATIONS)) api.registerClass(name, { ...spec, proficiency: { ...spec.proficiency } }, moduleId);
  api.registerSkillActions([{ ...SHIFTING_ACTION }], moduleId);
  for (const [name, entry] of Object.entries(BLOCK3_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  // BLOCK 4 (0.5.0): the Bravo and the Warlord (their classes are in CLASS_REGISTRATIONS above).
  api.registerSkillActions(BLOCK4_ACTIONS.map((action) => ({ ...action, outcomes: { ...action.outcomes } })), moduleId);
  for (const [name, entry] of Object.entries(BLOCK4_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  api.registerWeaponEnhancement("eos-bravo-weapon-training", weaponTrainingFor, moduleId);
  // 0.6.0: the reactions to a roll, through the core's check reactions. Blade Diversion's verdict is
  // read before Perfect Parry is offered: an attack already deflected needs no parry.
  for (const key of ["eos-dramatic-flare", "eos-blade-diversion", "eos-perfect-parry"]) api.registerCheckReaction(key, B4_CHECK_REACTIONS[key], moduleId);
  for (const [name, run] of Object.entries(B4_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  // BLOCK 5 (0.7.0): the Warmage (its class is in CLASS_REGISTRATIONS above) and its specialist spells. Battle Casting and the
  // school limit are declarations the core reads (3.721.10, D26 and D27); Arcane Impact is the core's strike offer (D28).
  for (const [name, entry] of Object.entries(BLOCK5_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  api.registerStrikeSecondaryOffer("eos-arcane-impact", arcaneImpactOffer, moduleId);
  api.registerCastRefusal("eos-sundering-pulse", sunderingPulseRefusal, moduleId);
  api.registerSpecialistAccess("eos-warmage-specialists", warmageSpecialistAccess, moduleId);
  // Arcane Brace (0.7.1): offered once a weapon attack's hit is final, after Block 4's Perfect Parry and Blade
  // Diversion (registered first), so a parried blow asks nothing.
  for (const [name, run] of Object.entries(B5_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  api.registerCheckReaction("eos-arcane-brace", B5_CHECK_REACTIONS["eos-arcane-brace"], moduleId);
  // BLOCK 6 (0.8.0): the racial feats. Through TRG Prime 3.721.12: the ACP reduction (D32), the auras' conditions (D33),
  // the Charge and the weapon rules (D34, D35), the trade-off prices (D37) and the critical edge (D39).
  for (const [race, entries] of Object.entries(EXISTING_FEAT_ACCESS)) api.registerFeatAccess("race", race, entries.map((e) => ({ ...e, heritages: [...e.heritages] })), moduleId);
  for (const name of GATED_FEATS) api.registerFeatEligibility(name, eligibilityCheck(name), moduleId);
  api.registerExclusiveFeats("Heritage (Lightwoven or Seraphel)", ["Lightwoven", "Seraphel"], moduleId);
  api.registerExtraUses("Celestial Bloodline", { ability: "Ancient Bloodline", perCopy: 1 }, moduleId);
  api.registerExtraUses("Godly Bloodline", { ability: "Ancient Bloodline", perCopy: 1 }, moduleId);
  api.registerPPGrant("Minoth Resilience", { perLevel: 1, stat: "hp", label: "Minoth Resilience", types: ["feat"] }, moduleId);
  api.registerWeaponEnhancement("eos-minoth-horns", minothHornsEnhancement, moduleId);
  api.registerWeaponEnhancement("eos-giants-reach", giantsReachEnhancement, moduleId);
  api.registerWeaponEnhancement("eos-mighty-throw", mightyThrowEnhancement, moduleId);
  api.registerDamageShare("eos-shield-other", wardShare, moduleId);
  api.registerCriticalReaction("eos-godly-bloodline", godlyBloodlineEdge, moduleId);
  api.registerCastOption("eos-magic-conduit-1", magicConduitOption(1), moduleId);
  api.registerCastOption("eos-magic-conduit-2", magicConduitOption(2), moduleId);
  api.registerSkillActions([{ ...MAKESHIFT_ACTION, outcomes: { ...MAKESHIFT_ACTION.outcomes } }], moduleId);
  for (const [name, entry] of Object.entries(BLOCK6_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B6_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B6_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  preloadProficiency();
  // BLOCK 7a (0.9.0): the class feats. Through TRG Prime 3.721.14: Conviction per round (D40), Hold the Line's opportunity
  // (D41), the injury roll's bonus (D42), the bleed and the injury reroll (D43, D44), the rage's rules (D45), the
  // environment (D47) and the thrown weapons (D48, D49) are declared on the feats themselves.
  for (const [cls, names] of Object.entries(EXISTING_CLASS_FEAT_ACCESS)) api.registerFeatAccess("class", cls, [...names], moduleId);
  for (const name of GATED_FEATS_7) api.registerFeatEligibility(name, eligibilityCheck7(name), moduleId);
  api.registerDegreeUpgrades("Determined Rager", determinedRagerUpgrades(), moduleId);
  api.registerWeaponEnhancement("eos-distance-thrower", distanceThrowerRule, moduleId);
  api.registerWeaponEnhancement("eos-finesse-thrower", finesseThrowerRule, moduleId);
  api.registerWeaponEnhancement("eos-order-of-violence", orderOfViolenceRule, moduleId);
  api.registerWeaponEnhancement("eos-sacred-smite", sacredSmiteRule, moduleId);
  for (const [name, entry] of Object.entries(BLOCK7_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B7_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B7_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  for (const [key, spec] of Object.entries(B7_CRITICAL_REACTIONS)) api.registerCriticalReaction(key, spec, moduleId);
  // BLOCK 7b (0.10.0): the feats of the core's archetypes and Strongbow. Through TRG Prime 3.721.16: the mounted AP pool
  // (D51), the armour amendment (D52), the shield's rise (D53), forbidden actions (D54), CR against melee (D55), defence
  // rows by mode (D56), a melee one-attack effect (D57), the challenge's opportunity (D58), Shield Block for an ally
  // (D59), Strongbow's Strength (D60) and the moved critical (D61) are declared on the feats and their effects.
  for (const name of GATED_FEATS_7B) api.registerFeatEligibility(name, eligibilityCheck7b(name), moduleId);
  api.registerWeaponEnhancement("eos-forceful-shot", forcefulShotRule, moduleId);
  api.registerWeaponEnhancement("eos-weight-behind-the-blow", weightBehindTheBlowRule, moduleId);
  for (const [name, entry] of Object.entries(BLOCK7B_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B7B_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B7B_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  preloadB7b();
  // BLOCK 8a (0.11.0): the archetypes. Through TRG Prime 3.721.20: AP in a surprise round (S1), the into-melee cover and
  // the thrown fact (S2), improvised weapons in a group (S3), entering reach and the Shove or Trip answer (S4), rage's
  // fatigue and a rage begun here (S5) are declared on the feats; Dervish's tradition is the core's class magic.
  for (const [name, spec] of Object.entries(ARCHETYPE_GRANTS_8)) api.registerArchetype(name, { classGrants: [...spec.classGrants], tierGrants: [...spec.tierGrants] }, moduleId);
  for (const entry of CLASS_SKILL_GRANTS_8) api.registerClassSkillGrant({ ...entry, options: [...entry.options] }, moduleId);
  for (const [cls, names] of Object.entries(EXISTING_ARCHETYPE_ACCESS)) api.registerFeatAccess("archetype", cls, [...names], moduleId);
  for (const [name, entries] of Object.entries(SKILL_SUBSTITUTIONS_8)) api.registerSkillSubstitution(name, entries.map((e) => ({ ...e })), moduleId);
  for (const name of GATED_FEATS_8) api.registerFeatEligibility(name, eligibilityCheck8(name), moduleId);
  api.registerWeaponEnhancement("eos-bruiser", bruiserRule, moduleId);
  api.registerWeaponEnhancement("eos-hurling-master", hurlingMasterRule, moduleId);
  api.registerWeaponEnhancement("eos-ghostwood-stalker", ghostwoodRule, moduleId);
  api.registerWeaponEnhancement("eos-primal-rager", primalRagerRule, moduleId);
  api.registerCastRefusal("eos-dervish", dervishCastRefusal, moduleId);
  for (const [name, entry] of Object.entries(BLOCK8_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B8_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B8_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  installBlock8Extensions();
  // BLOCK 8b (0.12.0): the 20 archetype feats. Through TRG Prime 3.721.22: a thrown weapon that returns (T1) and thrown
  // Strikes that provoke nothing (T2) are declared by the stances; a critical raised and its damage voided once it is
  // known (T6) is answered here; Longarm Disciple's +1 on a reaction's attack is `when.reaction` (T7).
  for (const [name, entry] of Object.entries(BLOCK8B_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B8B_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B8B_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  for (const [key, spec] of Object.entries(B8B_CRITICAL_REACTIONS)) api.registerCriticalReaction(key, spec, moduleId);
  installBlock8bExtensions();
  // BLOCK 9 (0.13.0): the eight Grimoire spells of no class. Most are the core's own spell rows. Through TRG Prime
  // 3.721.24 (G3) Interposing Veil is an ally's defence offer that protects without stepping in, against ranged
  // weapon attacks only, held to its own reach; Riven Ground's warp is the core's formidable terrain (G2); Steadfast
  // Heart's reduction is once a minute for a creature (G4).
  api.registerDefenceOffer(INTERPOSING_VEIL, { ...INTERPOSING_VEIL_OFFER }, moduleId);
  api.registerCastRefusal("eos-armour-lock", armourLockCastRefusal, moduleId);
  // …and again once the targets are final, after the cast's own target picker (0.13.2; TRG Prime 3.721.25).
  api.registerCastTargetRefusal("eos-armour-lock", armourLockTargetRefusal, moduleId);
  api.registerCastPrelude("eos-siegehammer", siegehammerPrelude, moduleId);
  // Shifting & Druids (0.21.0): with the option on, a Druid's Wild Shape form is cast through the Shifting check.
  api.registerCastPrelude("eos-shifting-druids", druidShiftingPrelude, moduleId);
  for (const [key, spec] of Object.entries(B9_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  preloadBlock9();
  // BLOCK 10a (0.14.0, 0.14.1): Chapter 6's gear. The eight special materials are the core's own material properties
  // and rune vocabulary, three of them new at TRG Prime 3.721.26 (typed armour DR, a shield's HP, a weapon's AR); Brutal, Frostforged and Stormlash are weapon enhancements
  // read off the weapon's traits (its own, or its material's); Adaptive's change of damage type is a basic action.
  api.registerTraits([...TRAITS_10A], moduleId);
  for (const [key, spec] of Object.entries(MATERIALS_10A)) api.registerMaterial(key, structuredClone(spec), moduleId);
  api.registerWeaponEnhancement("eos-brutal", brutalRule, moduleId);
  api.registerWeaponEnhancement("eos-elemental-traits", elementalTraitRule, moduleId);
  api.registerBasicActions([{ ...ADAPTIVE_ACTION }], moduleId);
  // BLOCK 10b (0.15.0): Chapter 6's firearms, through TRG Prime 3.721.28 (R-0082). A firearm is loaded with one kind of
  // round and one propellant as its reload completes; it may be refused (jammed, in need of repair, nothing to load);
  // its fumbles roll on the Firearm Fumble/Misfire table; what it changes about its own Strike is a weapon enhancement.
  api.registerWeaponEnhancement("eos-firearm", firearmEnhancement, moduleId);
  api.registerWeaponRefusal("eos-firearm", firearmRefusalFor, moduleId);
  api.registerReloadStep("eos-firearm", firearmReloadStep, moduleId);
  api.registerFumbleTable("eos-firearm-misfire", { label: MISFIRE_TABLE.label, applies: MISFIRE_TABLE.applies, rollTwice: MISFIRE_TABLE.rollTwice, rows: MISFIRE_TABLE.rows.map((row) => ({ ...row })) }, moduleId);
  api.registerBasicActions(ACTIONS_10B.map((action) => ({ ...action })), moduleId);
  for (const [name, entry] of Object.entries(BLOCK10B_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  // BLOCK 11a (0.16.0): Chapter 8's 19 runes and 13 wondrous items, through TRG Prime 3.721.30. A rune's DR for its own
  // item (Blocking, Stoneguard: R-0085) and a shield thrown with Shield Bash (Ricochet: R-0086) are declarations the
  // core reads, as Toxic's commanded poison, Shadowmeld's Stealth and Striding's Speed are. Absorption and Iron Ward
  // answer before damage meets the defences; Spellshot is asked before the attack roll and paid for in PP.
  api.registerRunes(runeRegistrations(), moduleId);
  for (const [key, offer] of Object.entries(B11_DAMAGE_REACTIONS)) api.registerDamageReaction(key, offer, moduleId);
  for (const [name, run] of Object.entries(B11_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B11_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  api.registerWeaponEnhancement("eos-echoing-strikes", echoingStrikesRule, moduleId);
  api.registerWeaponEnhancement("eos-spellshot", spellshotRule, moduleId);
  api.registerWeaponEnhancement("eos-guardian", guardianRule, moduleId);
  for (const [name, entry] of Object.entries(B11_ITEM_AUTOMATIONS)) api.registerItemAutomation(name, entry, moduleId);
  api.registerInvestPrepare("eos-defenders-charm", defendersCharmPrepare, moduleId);
  installBlock11Extensions();
  preloadBlock11();
  // BLOCK 11b (0.17.0): Chapter 8's twelve specific items, through TRG Prime 3.721.32 (R-0088: a specific item is read
  // for every Spell Effect it prints, and a specific shield at all). Each is a base item with a quality, a material and
  // runes; what is left to the module is the Grounded Greaves' Command, here, and what scripts/echoes-of-steel.mjs keeps
  // in step with the item being worn (the Luminous Aegis's ward, Echo Edge's Spell Adder, the Cyclone Shield's air form).
  for (const [name, entry] of Object.entries(BLOCK11B_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  // BLOCK 13 (0.20.0): the 28 remaining general feats, through TRG Prime 3.721.33 (R-0089): Brace Against answers a push a
  // check made (seam C2); Quick Sheath reads the attempt's held change (seam C1). The Hero feats' refund is the core's
  // declared conviction refund; "X is a class skill" is gated here.
  for (const name of GATED_FEATS_13) api.registerFeatEligibility(name, eligibilityCheck13(name), moduleId);
  for (const [name, entry] of Object.entries(BLOCK13_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);
  for (const [name, run] of Object.entries(B13_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);
  for (const [key, spec] of Object.entries(B13_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);
  api.registerForcedMoveReaction("eos-brace-against", braceAgainstReaction, moduleId);
  preloadBlock13();
}
