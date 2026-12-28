#!/usr/bin/env node
/**
 * mutate-block1 — breaks the Block 1 data one way at a time and requires
 * verify-block1's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block1.mjs";

const SYS = "trg-prime";
const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block1: the unmutated data already fails ${clean.failures.length} check(s); run verify-block1 first.`); process.exit(1); }

const doc = (d, pack, name) => d.source[pack].find((x) => x.name === name);
const change = (d, pack, name, key) => doc(d, pack, name).effects.flatMap((e) => e.changes).find((c) => c.key === key);
const cond = (d, pack, name, i = 0) => doc(d, pack, name).flags[SYS].conditionals[i];

const MUTATIONS = {
  "Astoriath loses its Charisma": (d) => { change(d, "eos-races", "Astoriath", "system.attributes.charisma.racial").value = "0"; },
  "Minoth Strength +2 printed as +1": (d) => { doc(d, "eos-races", "Minoth").system.abilityModifiers = "Str +1, Con +1, Dex -1, Wis +1, Cha -1"; },
  "Mithgarim made Medium": (d) => { change(d, "eos-races", "Mithgarim", "system.identity.size").value = "medium"; },
  "Kyraxi Speed 25": (d) => { doc(d, "eos-races", "Kyraxi").effects.flatMap((e) => e.changes).find((c) => /movement\.land/.test(c.key)).value = "25"; },
  "Astoriath Death State dropped": (d) => { change(d, "eos-races", "Astoriath", "system.combat.deathState").value = "0"; },
  "Mithgarim Hit Point dropped": (d) => { change(d, "eos-races", "Mithgarim", "system.resources.hp.other").value = "0"; },
  "Mithgarim Hit Points no longer per level": (d) => { delete doc(d, "eos-races", "Mithgarim").effects.find((e) => e.flags[SYS].eosHpPerLevel).flags[SYS].eosHpPerLevel; },
  "racial Hit Points ignore the level": (d) => { d.automations = { ...d.automations, racialHitPointUpdates: () => [] }; },
  "racial Hit Points doubled": (d) => { d.automations = { ...d.automations, racialHitPoints: (per, level) => 2 * per * Math.max(1, level) }; },
  "the horns' attack named as the ability is": (d) => { doc(d, "eos-companions", "Horns (Minoth)").name = "Minoth Horns"; doc(d, "eos-races", "Minoth").system.grantedWeapons = "Minoth Horns"; },
  "Aelori Speed back on the bare node": (d) => { change(d, "eos-heritages", "Aelori", "system.combat.movement.land.base").key = "system.combat.movement.land"; },
  "Drazhkarin loses Wargle": (d) => { doc(d, "eos-races", "Drazhkarin").system.coreLanguages = "Low Tongue"; },
  "Drazhkarin loses Combat Hardened": (d) => { doc(d, "eos-races", "Drazhkarin").system.racialAbilities = "Iron Discipline, Darkvision"; },
  "Kyraxi specialist skill renamed": (d) => { doc(d, "eos-races", "Kyraxi").system.specialistSkills = "Artificer Lore"; },
  "Minoth grants an attack that does not exist": (d) => { doc(d, "eos-races", "Minoth").system.grantedWeapons = "Gore"; },
  "Minoth Horns 1d6": (d) => { doc(d, "eos-companions", "Horns (Minoth)").system.damage = "1d6"; },
  "Astoriath racial PP unregistered": (d) => { d.registration = { ...d.registration, RACIAL_PP: {} }; },
  "a race's book text trimmed": (d) => { const x = doc(d, "eos-races", "Minoth"); x.system.description = x.system.description.replace("Precise Crafting:", "Crafting:"); },
  "Akindri Survival +1": (d) => { change(d, "eos-heritages", "Akindri", "system.skills.survival.racial").value = "1"; },
  "Akindri Constitution dropped": (d) => { change(d, "eos-heritages", "Akindri", "system.attributes.constitution.racial").value = "0"; },
  "Akindri loses Tundra Lore": (d) => { doc(d, "eos-heritages", "Akindri").system.specialistSkills = ""; },
  "Bodachi speaks Akiriesh": (d) => { doc(d, "eos-heritages", "Bodachi").system.coreLanguages = "Akiriesh"; },
  "Montarim Perception dropped": (d) => { change(d, "eos-heritages", "Montarim", "system.skills.perception.racial").value = "0"; },
  "Montarim poison immunity dropped": (d) => { change(d, "eos-heritages", "Montarim", "system.combat.immunities").value = ""; },
  "Sundrathar resists cold": (d) => { change(d, "eos-heritages", "Sundrathar", "system.combat.resistances").value = ", cold"; },
  "Voltcore grants Shocking Hands": (d) => { doc(d, "eos-heritages", "Voltcore").system.grantedSpells = "Shocking Hands"; },
  "Phantomline spell not innate": (d) => { delete doc(d, "eos-heritages", "Phantomline").flags[SYS].grantInnate; },
  "Vokh-tar grants nothing": (d) => { doc(d, "eos-heritages", "Vokh-tar").system.grantedSpells = ""; },
  "Vokh-tar under the wrong race": (d) => { doc(d, "eos-heritages", "Vokh-tar").system.sourceRace = "Kyraxi"; },
  "Aelori Speed +10": (d) => { change(d, "eos-heritages", "Aelori", "system.combat.movement.land.base").value = "10"; },
  "Sileth Base DR 2": (d) => { change(d, "eos-heritages", "Sileth", "system.combat.naturalArmourBase.natural").value = "2"; },
  "Taurin cantrip from the wrong tradition": (d) => { doc(d, "eos-heritages", "Taurin").flags[SYS].spellChoice.tradition = "arcane"; },
  "Taurin cantrip not innate": (d) => { delete doc(d, "eos-heritages", "Taurin").flags[SYS].spellChoice.innate; },
  "Voltcore given an invented casting ability": (d) => { doc(d, "eos-heritages", "Voltcore").flags[SYS].grantedSpellAbility = "intelligence"; },
  "Numari list drops Legal Lore": (d) => { doc(d, "eos-heritages", "Numari").flags[SYS].specialistChoice.from.shift(); },
  "older characters are not given the list": (d) => { d.automations = { ...d.automations, missingSpecialistList: () => null }; },
  "Numari choice removed": (d) => { delete doc(d, "eos-heritages", "Numari").flags[SYS].specialistChoice; },
  "a heritage dropped": (d) => { d.source["eos-heritages"] = d.source["eos-heritages"].filter((x) => x.name !== "Tundaroth"); },
  "a heritage written to an unknown key": (d) => { change(d, "eos-heritages", "Jungaliath", "system.skills.climbing.racial").key = "system.skills.climb.bonus"; },
  "Greathorned on the wrong skill": (d) => { cond(d, "eos-heritages", "Greathorned").when.subjects = ["nature"]; },
  "Ironvow against fear": (d) => { cond(d, "eos-heritages", "Ironvow").when.traits = ["fear"]; },
  "Quaerelin on every Athletics check": (d) => { delete cond(d, "eos-heritages", "Quaerelin").when.actions; },
  "Quaerelin typed as an unknown bonus": (d) => { cond(d, "eos-heritages", "Quaerelin").type = "racial"; },
  "Iron Discipline loses emotion": (d) => { cond(d, "eos-abilities", "Iron Discipline").when.traits = ["fear"]; cond(d, "eos-abilities", "Iron Discipline", 1).when.not.traits = ["fear"]; },
  "Iron Discipline's charm tick made automatic": (d) => { cond(d, "eos-abilities", "Iron Discipline", 1).auto = true; },
  "Giant's Resilience +1": (d) => { cond(d, "eos-abilities", "Giant's Resilience").value = 1; },
  "Giant's Resilience on an axis the core does not read": (d) => { const c = cond(d, "eos-abilities", "Giant's Resilience"); c.when = { checkTypes: ["save"], effectTraits: ["poison"] }; },
  "Living Construct not immune to disease": (d) => { change(d, "eos-abilities", "Living Construct", "system.combat.immunities").value = ", sleep, poison"; },
  "Ancestral Guidance conviction dropped": (d) => { delete doc(d, "eos-abilities", "Ancestral Guidance").flags[SYS].convictionPool; },
  "Combat Hardened row starts switched on": (d) => { doc(d, "eos-abilities", "Combat Hardened").effects[0].disabled = false; },
  "Combat Hardened +2": (d) => { doc(d, "eos-abilities", "Combat Hardened").effects[0].flags[SYS].statBonuses[0].value = 2; },
  "Combat Hardened aimed at Speed": (d) => { doc(d, "eos-abilities", "Combat Hardened").effects[0].flags[SYS].statBonuses[0].target = "speed"; },
  "Combat Hardened counts light armour": (d) => { d.automations = { ...d.automations, wearsMediumOrHeavy: (items) => items.some((i) => i.type === "armour" && i.system.equipped) }; },
  "Combat Hardened never switches": (d) => { d.automations = { ...d.automations, combatHardenedState: () => null }; },
  "Corsair grants the wrong feat": (d) => { doc(d, "eos-backgrounds", "Corsair").system.grantedFeats = "Silent Step"; },
  "Nomad grants a feat that does not exist": (d) => { doc(d, "eos-backgrounds", "Nomad").system.grantedFeats = "Linguistics"; },
  "Mercenary skill swapped": (d) => { doc(d, "eos-backgrounds", "Mercenary").system.skillBonuses = "Diplomacy, Intimidate, Perception"; },
  "Mercenary skill effect dropped": (d) => { doc(d, "eos-backgrounds", "Mercenary").effects[0].changes.pop(); },
  "Wasteland Survivor wealth -1": (d) => { doc(d, "eos-backgrounds", "Wasteland Survivor").system.wealth = "-1"; },
  "Royal Guard specialist skill dropped from the grant": (d) => { doc(d, "eos-backgrounds", "Royal Guard").flags[SYS].grantedSpecialistSkills = ""; },
  "Tactical Advantage on saves": (d) => { cond(d, "eos-feats", "Tactical Advantage").when.checkTypes = ["save"]; },
  "Tactical Advantage made automatic": (d) => { cond(d, "eos-feats", "Tactical Advantage").auto = true; },
  "Sand Walker +1": (d) => { cond(d, "eos-feats", "Sand Walker").value = 1; },
  "Pathfinder's Instinct loses Track": (d) => { cond(d, "eos-feats", "Pathfinder's Instinct").when.actions = ["senseDirection"]; },
  "Rock Climber on every Climbing check": (d) => { delete cond(d, "eos-feats", "Rock Climber").when.actions; },
  "Frenzied Attack prerequisite dropped": (d) => { doc(d, "eos-feats", "Frenzied Attack").system.prerequisites = ""; },
  "Guarding made a General feat": (d) => { doc(d, "eos-feats", "Guarding").system.category = "General"; },
  "Scavenger's Luck untracked": (d) => { doc(d, "eos-feats", "Scavenger's Luck").system.usesPerDay = ""; },
  "Scavenger's Luck trait dropped": (d) => { doc(d, "eos-feats", "Scavenger's Luck").system.traits = ""; },
  "a feat's rule sentence removed": (d) => { const x = doc(d, "eos-feats", "Silent Step"); x.system.description = x.system.description.replace("shallow water, ", ""); },
  "Subtle Influence substitution unregistered": (d) => { d.registration = { ...d.registration, registerContent: (api, id) => { api.registerRacialPP("Astoriath", 1, id); } }; },
  "Battle Calls costs 2 PP": (d) => { doc(d, "eos-spells", "Battle Calls").system.ppCost = 2; },
  "Battle Calls not a specialist spell": (d) => { doc(d, "eos-spells", "Battle Calls").system.specialist = false; },
  "Battle Calls loses a warp": (d) => { doc(d, "eos-spells", "Battle Calls").system.warps.pop(); },
  "a compiled pack out of step with its source": (d) => { doc(d, "eos-feats", "Guarding").system.repeatable = true; },
  "a duplicate id": (d) => { doc(d, "eos-feats", "Guarding")._id = doc(d, "eos-feats", "Silent Step")._id; },
  "a pack no longer extends its core pack": (d) => { d.manifest.packs[0].flags[SYS].extends = "feats"; }
};

let caught = 0; const survivors = [];
for (const [label, mutate] of Object.entries(MUTATIONS)) {
  const d = { ...base, manifest: structuredClone(base.manifest), source: structuredClone(base.source) };
  try { mutate(d); } catch (err) { survivors.push(`${label} (the mutation itself threw: ${err.message})`); continue; }
  let failures;
  try { failures = runChecks(d).failures; } catch (err) { failures = [`threw: ${err.message}`]; }
  if (failures.length) caught += 1; else survivors.push(label);
}
for (const s of survivors) console.log(`SURVIVED  ${s}`);
console.log(`mutate-block1: ${caught} of ${Object.keys(MUTATIONS).length} mutations caught.`);
process.exit(survivors.length ? 1 : 0);
