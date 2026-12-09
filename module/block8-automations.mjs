/**
 * Echoes of Steel — Block 8a: the archetypes (Chapter 5), the abilities they
 * grant, and the core archetypes opened to the Echoes classes.
 *
 * AS RULED BY GRAHAM, 5 December 2026 (ECHOES_OF_STEEL_RULINGS_2026-12-05_BLOCK8.md).
 * On TRG Prime 3.721.20's openings: AP in a surprise round (S1), the
 * into-melee cover waived and the thrown fact (S2), improvised weapons in a
 * group (S3), entering reach and the Shove or Trip answer (S4), rage's
 * fatigue multiplied and a rage begun by a module (S5). Dervish's tradition
 * uses the core's class magic (3.680.0).
 *
 * Pure functions first (tested by tools/verify-block8.mjs), then the
 * Foundry-facing parts.
 */
import { B6_SHARED } from "./block6-automations.mjs";
import { B3_EXT, inAnimalForm } from "./block3-automations.mjs";
import { ACTS, B4_EXT } from "./block4-automations.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
const FLAG8 = "block8";

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

/* ------------------------------------------------------------------ */
/* Pure                                                                 */
/* ------------------------------------------------------------------ */

/** "You may also learn feats which have the X trait": the classes and tiers each archetype opens. */
export const ARCHETYPE_GRANTS_8 = Object.freeze({
  Adagio: { classGrants: ["Bravo"], tierGrants: ["Martial"] },
  Bashkar: { classGrants: ["Berserker"], tierGrants: ["Martial"] },
  Marshal: { classGrants: ["Warlord"], tierGrants: ["Martial"] },
  Wildheart: { classGrants: ["Beastwalker"], tierGrants: ["Expert", "Martial"] }
});

/** "You may select either … as a class skill": the core's chooser entries. */
export const CLASS_SKILL_GRANTS_8 = Object.freeze([
  { name: "adagio", flag: "eosAdagioClassSkill", label: "Adagio", options: ["acrobatics", "artistry", "diplomacy", "perform"] },
  { name: "bashkar", flag: "eosBashkarClassSkill", label: "Bashkar", options: ["athletics", "intimidate", "meditation", "mentalFocus"] },
  { name: "marshal", flag: "eosMarshalClassSkill", label: "Marshal", options: ["culture", "deception", "diplomacy", "linguistics"] },
  { name: "wildheart", flag: "eosWildheartClassSkill", label: "Wildheart", options: ["acrobatics", "athletics", "climbing", "handleAnimal"] }
]);

/** Chapter 5's "Existing Feats": core archetypes the Echoes classes may take (Beastwalkers: none). */
export const EXISTING_ARCHETYPE_ACCESS = Object.freeze({ Berserker: ["Vanguard"], Bravo: ["Assassin"], Warlord: ["Mastermind"] });

/** Dervish: "use their Perform skill (dance) instead of Mental Focus to Invoke Rage and Revoke Rage". */
export const SKILL_SUBSTITUTIONS_8 = Object.freeze({
  Dervish: [{ action: "invokeRage", skill: "perform" }, { action: "revokeRage", skill: "perform" }]
});

/** The archetypes whose printed prerequisite the core's picker cannot read. */
export const GATED_FEATS_8 = Object.freeze(["Hurling Master", "Longarm Disciple", "Ghostwood Stalker", "Primal Rager"]);

/** The core's weapon groups that hold a thrown weapon (checked against the core's weapons pack by the harness). */
export const THROWN_GROUPS = Object.freeze(["axe", "club", "dart", "hammer", "knife", "sling", "spear", "sword"]);

/** Why a character may not take a gated archetype, or null. */
export function eligibilityReason8(featName, { weaponFocusGroups = [], strength = 0, dexterity = 0, hasHuntPrey = false, tradition = "" } = {}) {
  switch (lower(featName)) {
    case "hurling master": return weaponFocusGroups.map(lower).some((g) => THROWN_GROUPS.includes(g)) ? null : "it needs Weapon Focus in a group that has thrown weapons";
    case "longarm disciple": return whole(strength) >= 2 || whole(dexterity) >= 2 ? null : "it needs Strength or Dexterity +2";
    case "ghostwood stalker": return hasHuntPrey ? null : "it needs Hunt Prey";
    case "primal rager": return lower(tradition) === "verdant" ? null : "Verdant must be your tradition";
    default: return null;
  }
}

/** Bruiser: a weapon of the Brawling group (the core files the unarmed strike and the natural attacks there). */
export const isBrawling = (weapon) => lower(weapon?.system?.group) === "brawling";

/** Bruiser's +1 class DB: "when fighting with a weapon from the Brawling weapon group": every weapon held ready is one (fists count when nothing is held). */
export function bruiserDefends(readyWeapons = []) {
  return Array.from(readyWeapons ?? []).every((w) => isBrawling(w));
}

/** Brutal (Chapter 6): "+2 base damage on a successful hit". Bruiser grants the trait; until Chapter 6's trait is built, its damage rides here. */
export const BRUTAL_DAMAGE = 2;

/** Carnivaleur: "as long as you move at least 10 feet during your turn". */
export const carnivaleurApplies = (movedFeet) => Number(movedFeet) >= 10;

/** Knight of the Sacred Order: +1 status, +2 from BAB +12. */
export const knightAuraBonus = (bab) => (whole(bab) >= 12 ? 2 : 1);

/** Primal Rager: 1d6, "2d6 at BAB +6, 3d6 at BAB +12 etc". */
export const primalDice = (bab) => 1 + Math.floor(Math.max(0, whole(bab)) / 6);
export const PRIMAL_ELEMENTS = Object.freeze(["acid", "cold", "electricity", "fire"]);

/** Reactive Rage, by degree. A Heroic reads the Critical row and a Blunder the Fumble's (the standing rule). */
export function reactiveRageResult(degree) {
  switch (lower(degree)) {
    case "heroic": case "critical": return { rages: true, bonus: 3, confused: false };
    case "success": case "partial": return { rages: true, bonus: 2, confused: false };
    case "fumble": case "blunder": return { rages: true, bonus: 2, confused: true };
    default: return { rages: false, bonus: 0, confused: false };
  }
}

/** Invoke Mindless Rage, by degree. No Partial row is printed: it reads as Failure. */
export function mindlessRageResult(degree) {
  switch (lower(degree)) {
    case "heroic": return { ap: 1, rages: true, extraDbPenalty: 0 };
    case "critical": return { ap: 2, rages: true, extraDbPenalty: 0 };
    case "success": return { ap: 3, rages: true, extraDbPenalty: 0 };
    case "fumble": case "blunder": return { ap: 3, rages: true, extraDbPenalty: -1 };
    default: return { ap: 3, rages: false, extraDbPenalty: 0 };
  }
}

/** Mindless Rage's figures, beside the core rage's +2, −2 and class bonus × 20. */
export const MINDLESS = Object.freeze({ bonus: 3, dbPenalty: -3, tempPerClassBonus: 25, coreTempPerClassBonus: 20 });
/** The temporary HP Mindless Rage adds over the core rage's own. */
export const mindlessExtraTempHP = (classBonus) => Math.max(0, whole(classBonus)) * (MINDLESS.tempPerClassBonus - MINDLESS.coreTempPerClassBonus);

/** The rows a rage of this strength lays over the core's: circumstance, so the higher bonus and the worse penalty hold. */
export function rageOverRows(bonus, label) {
  const row = (scope, when) => ({ kind: "modifier", value: whole(bonus), type: "circumstance", label, scope, auto: true, when });
  return [
    row("Athletics", { checkTypes: ["skill"], subjects: ["athletics"] }),
    row("Fortitude saves", { checkTypes: ["save"], subjects: ["fortitude"] }),
    row("Will saves", { checkTypes: ["save"], subjects: ["will"] }),
    row("Melee attack rolls", { checkTypes: ["attack"], attackModes: ["melee"] })
  ];
}

/** Boastful Declaration: "increase the DC … in increments of +4, each time affecting an additional target". */
export const boastfulDC = (performDC, targets) => whole(performDC) + 4 * Math.max(0, whole(targets) - 1);

/** Boastful Declaration, by the target's save. No Partial row is printed: it reads as Failure (the standing rule). */
export function boastfulResult(degree) {
  switch (lower(degree)) {
    case "heroic": case "critical": return "advantageNext";
    case "success": return "none";
    case "fumble": case "blunder": return "disadvantageTurn";
    default: return "disadvantageNext";
  }
}

/** Demagogue: "if a target suffers a fumble … and is 2 levels or less lower than you, you refocus your signature act". */
export const demagogueRefocus = (result, targetLevel, level) => result === "disadvantageTurn" && whole(targetLevel) >= whole(level) - 2;

/** Wildling: "a critical hit of serious severity or higher to a creature of at least your level". */
export function wildlingRefocus({ critical = null, targetLevel = null, level = 0 } = {}) {
  if (!["serious", "deadly"].includes(lower(critical))) return false;
  return targetLevel !== null && Number.isFinite(Number(targetLevel)) && whole(targetLevel) >= whole(level);
}
export const BEAST_INSTINCT_SKILLS = Object.freeze(["acrobatics", "athletics", "stealth", "survival"]);

/** Silent Flow: a critical (or better) Athletics, Acrobatics or Perception check. */
export const SILENT_FLOW_SKILLS = Object.freeze(["athletics", "acrobatics", "perception"]);
/**
 * TRAINED, AS INVOKE RAGE IS (0.11.2; Graham, 5 December 2026: "Yes"). The core's Invoke Rage is a Trained action
 * of Mental Focus; the two that take its place, Reactive Rage and Invoke Mindless Rage, need the rank too.
 */
export const mentalFocusTrained = (actor) => whole(actor?.system?.skills?.mentalFocus?.ranks) >= 1;
export const untrainedRageRefusal = (actor, name) => (mentalFocusTrained(actor) ? "" : `${name}: a Trained action — you must be trained (at least 1 rank) in Mental Focus.`);

export const silentFlowOffered = ({ type = "", subject = "", degree = "", inStance = false, inCombat = false } = {}) =>
  lower(type) === "skill" && SILENT_FLOW_SKILLS.includes(lower(subject)) && ["critical", "heroic"].includes(lower(degree)) && Boolean(inStance) && Boolean(inCombat);

/** An open-ended d6: a 6 is rolled again and added. */
export function openEnded(rolls) {
  let total = 0;
  for (const r of Array.from(rolls ?? []).map(whole)) { total += r; if (r !== 6) break; }
  return total;
}

/** Mindless Rage: one of the creatures the Berserker could attack, by a number in [0, 1). */
export function randomTarget(candidates, rnd) {
  const list = Array.from(candidates ?? []);
  if (!list.length) return null;
  return list[Math.min(list.length - 1, Math.max(0, Math.floor(Number(rnd) * list.length)))];
}

/** Tactical Commander's bonus Conviction: one, for the encounter it was gained in. */
export const tacticalBonus = (record, combatId) => (record && combatId && record.combatId === combatId ? Math.max(0, whole(record.value)) : 0);

/** Dervish: while raging, only the Bard's specialist spells. */
export const dervishRefuses = ({ dervish = false, raging = false, specialist = false, specialistClass = "" } = {}) =>
  Boolean(dervish) && Boolean(raging) && !(Boolean(specialist) && lower(specialistClass) === "bard");

/** Bravura's enhancements, as printed. Daring Dash's is already true of the act as ruled (3 December 2026). */
export const BRAVURA_ACTS = Object.freeze({
  "Dramatic Flare": "roll an additional d6 (both open-ended)",
  "En Garde": "+4 to DB and Reflex instead of +2",
  "Riposte Flourish": "+2d6 precision damage instead of +1d6",
  Showstopper: "the result tier one step higher"
});

/* ------------------------------------------------------------------ */
/* Foundry                                                              */
/* ------------------------------------------------------------------ */

const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const featOf = (actor, name) => B6_SHARED.featOf(actor, name);
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const abilityOf = (actor, name) => Array.from(actor?.items ?? []).find((i) => i.type === "ability" && lower(i.name) === lower(name)) ?? null;
const levelOf = (actor) => whole(actor?.system?.identity?.level);
const levelDC = (actor) => h().levelDC(levelOf(actor));
const combatOf = (actor) => { const c = globalThis.game?.combat; return c?.started && Array.from(c.combatants ?? []).some((x) => x.actor === actor || x.actorId === actor?.id) ? c : null; };
const mine = (actor, key) => Array.from(actor?.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.[key]);
const targetsOf = () => Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter(Boolean);
const degreeKey = (check) => lower(check?.outcome?.degree?.key);
const readyWeapons = (actor) => Array.from(actor?.items ?? []).filter((i) => i.type === "weapon" && i.system?.equipped);
const meleeWeapons = (actor) => readyWeapons(actor).filter((w) => !["missile", "thrown", "ranged"].includes(lower(w.system?.attackMode)));
const confirm = async (title, content) => Boolean(await foundry.applications.api.DialogV2.confirm({ window: { title }, content, rejectClose: false }));

function effect8(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID][FLAG8] = true;
  return e;
}
async function setMine(actor, key, want) {
  const have = mine(actor, key);
  if (!want) { if (have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id)); return; }
  if (have.length === 1 && have[0].name === want.name) return;
  if (have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
  await actor.createEmbeddedDocuments("ActiveEffect", [want]);
}
async function spendAP(actor, ap) {
  if (!combatOf(actor) || ap <= 0) return true;
  const have = whole(actor.system?.resources?.ap?.value);
  if (have < ap) return warn(`It costs ${ap} AP.`);
  await actor.update({ "system.resources.ap.value": have - ap });
  return true;
}
async function pickWeapon(actor, label, list) {
  if (!list.length) { warn(`${label}: you have no fitting weapon ready.`); return null; }
  if (list.length === 1) return list[0];
  const id = await h().chooseFromList(label, "Weapon", list.map((w) => [w.id, w.name]));
  return list.find((w) => w.id === id) ?? null;
}
async function packItem(collection, name) {
  const pack = globalThis.game.packs.get(collection);
  const index = pack ? await pack.getIndex() : null;
  const entry = index ? Array.from(index.values()).find((d) => lower(d.name) === lower(name)) : null;
  return entry ? pack.getDocument(entry._id) : null;
}
async function grantAbility(actor, name) {
  if (abilityOf(actor, name)) return true;
  const doc = await packItem(`${MODULE_ID}.eos-abilities`, name);
  if (!doc) { warn(`"${name}" is not in the Echoes of Steel abilities compendium: add it by hand.`); return false; }
  const data = doc.toObject();
  delete data._id;
  await actor.createEmbeddedDocuments("Item", [data]);
  return true;
}
async function effectiveLevel(actor) {
  try { return (await S().core("rewards.mjs")).effectiveLevelOf(actor.system); } catch { return levelOf(actor); }
}
async function stepFree(actor, label) {
  await h().armMove(actor, { maxFeet: 5, speedKey: "", provokes: false, note: `${label}: a 5-foot Step at 0 AP.` }, label);
  await card(actor, label, ["A 5-foot Step at 0 AP: move your token now."]);
}

/* ---- class skills, and Adagio's act ---- */

async function chooseClassSkillOnce(actor, item) {
  if (item.getFlag(MODULE_ID, "classSkillChosen")) return false;
  const done = await h().useClassSkillGrant(actor, item);
  if (done) await item.setFlag(MODULE_ID, "classSkillChosen", true);
  return done;
}

async function useAdagio(actor, item) {
  await chooseClassSkillOnce(actor, item);
  const kept = item.getFlag(MODULE_ID, "adagioAct");
  if (kept) return warn(`Adagio: your Signature Act is ${kept}. Use it from its own entry.`);
  const act = await h().chooseFromList("Adagio", "Your Signature Act", Object.keys(ACTS).map((n) => [n, n]));
  if (!act) return false;
  for (const name of ["Signature Act", act, "Battle Performer"]) if (!(await grantAbility(actor, name))) return false;
  await item.setFlag(MODULE_ID, "adagioAct", act);
  await card(actor, "Adagio", [`<strong>${esc(act)}</strong> is yours, with the Signature Act's one Focus use.`, "Refocus it with Battle Performer (Perform), or at 0 AP by a critical hit, a killing blow or bravado, as a Bravo does."]);
  return true;
}

/** Arcane Juggernaut: "You gain proficiency with heavy armour": the core's own feat, given by name. */
export const JUGGERNAUT_FEAT = "Armour Proficiency, Heavy";
async function grantJuggernautProficiency(actor) {
  if (featOf(actor, JUGGERNAUT_FEAT)) return false;
  const doc = await packItem(`${SYSTEM_ID}.feats`, JUGGERNAUT_FEAT);
  if (!doc) { warn(`Arcane Juggernaut: "${JUGGERNAUT_FEAT}" is not in the core's feats compendium. Add heavy armour proficiency by hand.`); return false; }
  const data = doc.toObject();
  delete data._id;
  foundry.utils.setProperty(data, `flags.${SYSTEM_ID}.grantedBy`, { sourceName: "Arcane Juggernaut" });
  await actor.createEmbeddedDocuments("Item", [data], { trgAllowIneligibleFeat: true });
  await card(actor, "Arcane Juggernaut", [`<strong>${esc(JUGGERNAUT_FEAT)}</strong> is added to your sheet.`]);
  return true;
}
/** createItem: the archetype taken, on the acting GM's client. */
export async function onItemCreatedB8(item) {
  const actor = item?.parent;
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  if (item.type === "feat" && lower(item.name) === "arcane juggernaut") await grantJuggernautProficiency(actor);
}

const classSkillUse = (label) => ({
  hint: `${label}: choose your class skill.`,
  async use(actor, item) {
    if (item.getFlag(MODULE_ID, "classSkillChosen")) return warn(`${label}: your class skill is already chosen.`);
    return chooseClassSkillOnce(actor, item);
  }
});

/* ---- Bravura (through Block 4's acts) ---- */

async function bravuraEnhance(actor, act) {
  if (!featOf(actor, "Bravura") || !BRAVURA_ACTS[act]) return false;
  if (whole(actor.system?.resources?.conviction?.value) <= 0) return false;
  if (!(await confirm("Bravura", `<p><strong>${esc(act)}</strong>: spend 1 Conviction to enhance it?</p><p>${esc(BRAVURA_ACTS[act])}.</p>`))) return false;
  if (!(await h().spendConviction(actor))) { warn("Bravura: no Conviction point can be spent now (this round's is already spent)."); return false; }
  await card(actor, "Bravura", [`${esc(act)} enhanced: ${esc(BRAVURA_ACTS[act])}. <em>1 Conviction spent.</em>`]);
  return true;
}
const bravuraCanRegain = (actor) => {
  const c = actor?.system?.resources?.conviction ?? {};
  return Boolean(featOf(actor, "Bravura")) && whole(c.value) < whole(c.max);
};
/** "refocus", "conviction" or null: what a Bravura Bravo takes from a Critical Hit, a Killing Blow or Bravado. */
async function bravuraRefocusChoice(actor, what, { spent = true } = {}) {
  const buttons = [];
  if (spent) buttons.push({ action: "refocus", label: "Refocus the Signature Act", default: true });
  if (bravuraCanRegain(actor)) buttons.push({ action: "conviction", label: "Regain 1 Conviction", default: !spent });
  if (!buttons.length) return null;
  buttons.push({ action: "none", label: "Neither" });
  const picked = await foundry.applications.api.DialogV2.wait({
    window: { title: `Bravura — ${what}` },
    content: `<p>${esc(what)}.</p><p>"If you regain conviction in this way, you cannot also refocus your signature act at the same time."</p>`,
    buttons, rejectClose: false
  });
  return picked === "refocus" || picked === "conviction" ? picked : null;
}
async function bravuraRegain(actor, what) {
  const c = actor.system?.resources?.conviction ?? {};
  const next = Math.min(whole(c.max), whole(c.value) + 1);
  if (next === whole(c.value)) return false;
  await actor.update({ "system.resources.conviction.value": next });
  await card(actor, "Bravura", [`${esc(what)}: 1 Conviction regained (${next} of ${whole(c.max)}), in place of a Refocus.`]);
  return true;
}

/* ---- Bruiser, Hurling Master, Ghostwood Stalker, Primal Rager: weapon rules ---- */

export function bruiserRule(weapon, actor) {
  if (!featOf(actor, "Bruiser") || !isBrawling(weapon)) return null;
  return { label: "Bruiser (Keen, Brutal)", traits: ["Keen", "Brutal"], damage: BRUTAL_DAMAGE, damageType: "untyped" };
}
export function hurlingMasterRule(_weapon, actor, facts = {}) {
  if (!facts?.thrown || !featOf(actor, "Hurling Master")) return null;
  return { label: "Hurling Master", attack: 1, attackType: "class", damage: 1, damageType: "untyped" };
}
export function ghostwoodRule(_weapon, actor) {
  return mine(actor, "ghostwoodKeen").length ? { label: "Ghostwood Stalker (undetected)", traits: ["Keen"] } : null;
}
export function primalRagerRule(weapon, actor) {
  const fx = mine(actor, "primalElement")[0];
  const element = lower(fx?.flags?.[MODULE_ID]?.primalElement);
  if (!PRIMAL_ELEMENTS.includes(element)) return null;
  if (["missile", "thrown", "ranged"].includes(lower(weapon?.system?.attackMode))) return null;
  return { label: `Elemental Fury (${element})`, packets: [{ dice: `${primalDice(actor?.system?.combat?.bab?.total ?? actor?.system?.combat?.bab)}d6`, type: element }] };
}

/** The gated archetypes' check, read off the actor. */
export function eligibilityCheck8(featName) {
  return (actor) => eligibilityReason8(featName, {
    weaponFocusGroups: [...new Set([...Array.from(actor?.effects ?? []), ...Array.from(actor?.appliedEffects ?? [])].map((e) => String(e?.flags?.[SYSTEM_ID]?.weaponFocusGroup ?? "").trim()).filter(Boolean))],
    strength: actor?.system?.attributes?.strength?.total ?? 0,
    dexterity: actor?.system?.attributes?.dexterity?.total ?? 0,
    hasHuntPrey: Array.from(actor?.items ?? []).some((i) => lower(i.name) === "hunt prey"),
    tradition: actor?.system?.progression?.tradition || actor?.system?.magic?.tradition || ""
  });
}

/** Dervish: a cast while raging is refused unless it is a bardic specialist spell. */
export async function dervishCastRefusal({ actor, spell } = {}) {
  if (!actor || !spell || !featOf(actor, "Dervish")) return "";
  if (!(await h().isRaging(actor))) return "";
  return dervishRefuses({ dervish: true, raging: true, specialist: spell.system?.specialist === true, specialistClass: spell.system?.specialistClass })
    ? "Dervish: while raging you may cast only your bardic specialist spells." : "";
}

/* ---- rage: Reactive Rage, Invoke Mindless Rage, Primal Rager ---- */

const RAGE_NAME = "Raging";
const rageTraits = "Concentrate, Emotion, Mental, Rage";

function rageOverEffect(name, bonus, { dbPenalty = 0, mindlessFx = false, extraTemp = 0, expiry } = {}) {
  return effect8(name, {
    conditionals: rageOverRows(bonus, name),
    system: {
      ...(dbPenalty ? { statBonuses: [{ target: "defence", type: "circumstance", value: dbPenalty, label: name }] } : {}),
      ...(mindlessFx ? { forbiddenActions: { actions: ["revokeRage", "invokeRage"], label: "Mindless Rage" } } : {})
    },
    changes: mindlessFx ? [{ key: "system.combat.immunities", mode: 2, value: ", stunned", priority: 20 }] : [],
    module: { rageOver: true, ...(mindlessFx ? { mindlessRage: true } : {}), ...(extraTemp ? { extraTemp } : {}) },
    img: "icons/creatures/abilities/mouth-teeth-rows-red.webp",
    ...(expiry ? { expiry } : {})
  });
}

async function runReactiveRage(actor) {
  const untrained = untrainedRageRefusal(actor, "Reactive Rage");
  if (untrained) return warn(untrained);
  const refusal = await h().rageRefusal(actor);
  if (refusal) return warn(`Reactive Rage: ${refusal}`);
  if (!(await h().spendReaction(actor, "Reactive Rage", { traits: rageTraits }))) return false;
  const dc = levelDC(actor);
  const check = await h().rollCheck({ actor, label: `${actor.name} — Reactive Rage (Mental Focus)`, subtitle: `Your Level DC ${dc}`, type: "skill", subject: "mentalFocus", dc, traits: rageTraits });
  if (!check) return false;
  const result = reactiveRageResult(degreeKey(check));
  if (!result.rages) { await card(actor, "Reactive Rage", ["You fail to rage. <em>Reaction spent.</em>"]); return true; }
  const started = await h().beginRage(actor, { degree: degreeKey(check), confused: result.confused });
  if (result.bonus > 2) await h().createEffectsOn(actor, [rageOverEffect("Reactive Rage (+3)", result.bonus)]);
  await card(actor, "Reactive Rage", [
    `<strong>${esc(actor.name)} is raging</strong> (1 minute)${started?.temporaryHP ? `, with ${started.temporaryHP} temporary HP` : ""}.`,
    result.bonus > 2 ? "A critical: the circumstance bonus is +3 in place of +2." : "",
    result.confused ? "<strong>Confused</strong>, as a fumbled Invoke Rage: the rage is immediate and cannot end until the condition does." : "",
    "<em>Reaction spent. Your fatigue is doubled when it ends (Furious Rager).</em>"
  ].filter(Boolean));
  return true;
}

async function useInvokeMindlessRage(actor) {
  if (!featOf(actor, "Mindless Rager")) return warn("Invoke Mindless Rage: it needs the Mindless Rager archetype.");
  const untrained = untrainedRageRefusal(actor, "Invoke Mindless Rage");
  if (untrained) return warn(untrained);
  const refusal = await h().rageRefusal(actor);
  if (refusal) return warn(`Invoke Mindless Rage: ${refusal}`);
  const combat = combatOf(actor);
  if (combat && whole(actor.system?.resources?.ap?.value) < 1) return warn("Invoke Mindless Rage: you have no AP left.");
  const dc = levelDC(actor);
  const check = await h().rollCheck({ actor, label: `${actor.name} — Invoke Mindless Rage (Mental Focus)`, subtitle: `Your Level DC ${dc}`, type: "skill", subject: "mentalFocus", actionKey: "invokeRage", dc, traits: rageTraits });
  if (!check) return false;
  const result = mindlessRageResult(degreeKey(check));
  if (combat) await actor.update({ "system.resources.ap.value": Math.max(0, whole(actor.system?.resources?.ap?.value) - result.ap) });
  if (!result.rages) { await card(actor, "Invoke Mindless Rage", [`${result.ap} AP spent; you fail to rage. You may roll again next round.`]); return true; }
  const started = await h().beginRage(actor, { degree: degreeKey(check), confused: true });
  const extra = mindlessExtraTempHP(actor.system?.identity?.classBonus);
  if (extra > 0) await actor.update({ "system.resources.hp.temp": whole(actor.system?.resources?.hp?.temp) + extra });
  const effects = [rageOverEffect("Mindless Rage", MINDLESS.bonus, { dbPenalty: MINDLESS.dbPenalty, mindlessFx: true, extraTemp: extra })];
  if (result.extraDbPenalty) effects.push(effect8("Mindless Rage: loss of control", {
    system: { statBonuses: [{ target: "defence", type: "circumstance", value: MINDLESS.dbPenalty + result.extraDbPenalty, label: "Mindless Rage (fumble)" }] },
    expiry: S().untilStartOfNextTurn(actor), module: { rageOver: true }
  }));
  await h().createEffectsOn(actor, effects);
  await card(actor, "Invoke Mindless Rage", [
    `<strong>${esc(actor.name)} is in a Mindless Rage</strong> (1 minute). ${result.ap} AP spent.`,
    `+3 circumstance to Athletics, Fortitude and Will saves and Strength attacks; −3 DB; ${whole(started?.temporaryHP) + extra} temporary HP (class bonus × 25); Confused; immune to Stunned.`,
    result.extraDbPenalty ? "A fumble: −1 more DB until your next turn begins." : "",
    "<em>No Defence actions, no Concentrate actions without the Rage trait, no spells, no Revoke Rage. Press Use on Mindless Rager for \"Who do I attack?\".</em>"
  ].filter(Boolean));
  return true;
}

/** Mindless Rager's Use: who the Berserker attacks, at random among those within reach, or anyone if nobody is. */
async function useMindlessTarget(actor) {
  const me = S().tokenOf(actor);
  if (!me) return warn("Mindless Rager: place your token on the scene first.");
  const alive = (t) => t.actor && Number(t.actor.system?.resources?.hp?.value ?? 1) > 0 && !t.document.hidden;
  const reach = Math.max(Number(actor.system?.combat?.reach ?? 5) || 5, meleeWeapons(actor).some((w) => /\breach\b/i.test(String(w.system?.traits ?? ""))) ? 10 : 5);
  // `tokensNear` answers `{ token, actor, feet }`; the pick is a token (0.11.1, found live: the card named nobody and targeted nobody).
  let pool = (await S().tokensNear(actor, reach, alive)).map((near) => near.token);
  const near = pool.length > 0;
  if (!near) pool = Array.from(globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t !== me && alive(t));
  const picked = randomTarget(pool, Math.random());
  if (!picked) return warn("Mindless Rager: there is nobody to attack.");
  picked.setTarget?.(true, { user: globalThis.game.user, releaseOthers: true });
  await card(actor, "Mindless Rage", [`<strong>${esc(picked.name)}</strong> — picked at random from the ${pool.length} ${near ? "within reach" : "on the field (nobody is within reach)"}, friend and foe alike.`, "<em>How you try to destroy them is yours to decide.</em>"]);
  return true;
}

async function choosePrimalElement(actor) {
  if (!(await h().isRaging(actor))) return warn("Primal Rager: you choose the element when you rage.");
  const element = await h().chooseFromList("Primal Rager — Elemental Fury", "Element", PRIMAL_ELEMENTS.map((e) => [e, e.charAt(0).toUpperCase() + e.slice(1)]));
  if (!PRIMAL_ELEMENTS.includes(element)) return false;
  const dice = primalDice(actor.system?.combat?.bab?.total ?? actor.system?.combat?.bab);
  await setMine(actor, "primalElement", null);
  await actor.createEmbeddedDocuments("ActiveEffect", [effect8(`Elemental Fury: ${element}`, {
    changes: [{ key: "system.combat.resistances", mode: 2, value: `, ${element}`, priority: 20 }],
    module: { primalElement: element, rageOver: true }, img: "icons/svg/fire.svg"
  })]);
  await card(actor, "Primal Rager", [`Elemental Fury: your melee Strikes deal ${dice}d6 ${element} damage more while you rage. Nature's Resilience: you resist ${element}.`]);
  return true;
}

/* ---- the Use buttons ---- */

async function useMobileStrike(actor) {
  const foe = targetsOf()[0];
  if (!foe || foe === actor) return warn("Mobile Strike: target the creature you will strike first.");
  const weapon = await pickWeapon(actor, "Mobile Strike", meleeWeapons(actor));
  if (!weapon) return false;
  if (!(await spendAP(actor, 2))) return false;
  const speed = whole(actor.system?.combat?.movement?.land?.total) || 30;
  await h().armMove(actor, { maxFeet: speed, speedKey: "", provokes: false, note: "Mobile Strike: the move provokes no reactions." }, "Mobile Strike");
  const go = await confirm("Mobile Strike", `<p>Move your token now (up to ${speed} feet; it provokes nothing).</p><p>Then: make the melee Strike against ${esc(foe.name)}, who is considered flanked?</p>`);
  if (go) await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, treatAsFlanked: true, optionLabel: "Mobile Strike" });
  await card(actor, "Mobile Strike", [`A move that provokes nothing, then a melee Strike at ${esc(foe.name)}, considered flanked. <em>2 AP.</em>`]);
  return true;
}

async function useInspiringTale(actor) {
  if (!B4_EXT.signatureReady?.(actor)) return warn("Inspiring Tale: your Signature Act is spent. Refocus it first.");
  const doc = await packItem(`${SYSTEM_ID}.spells`, "Inspire Courage");
  if (!doc) return warn("Inspiring Tale: Inspire Courage is not in the core's spells compendium.");
  // NOT MAGICAL (0.11.2; Graham, 5 December 2026: "Exempt it"): damage asks no Spell Concentration check for it.
  const cast = await h().castInnateOnce(actor, doc.toObject(), { ability: "charisma", uninterrupted: true });
  if (!cast) return false;
  await B4_EXT.spendSignature?.(actor);
  await card(actor, "Inspiring Tale", ["Inspire Courage, as an innate spell. Not magical: your own inspiration. <em>Signature Act spent.</em>"]);
  return true;
}

/** What Block 8b lends to this file (0.12.0): `afterIronVeil(actor)`, `afterUndetected(actor)`. */
export const B8_EXT = {};

export async function useIronVeil(actor, item) {
  const lines = ["+1 class to Reflex saves and to DB while the stance holds.", "Entered at 0 AP."];
  const entered = await h().enterStance(actor, item ?? abilityOf(actor, "Iron Veil"), {
    name: "Iron Veil", apCost: 0, description: lines.join(" "),
    flags: {
      statBonuses: [{ target: "defence", type: "class", value: 1, label: "Iron Veil" }],
      conditionals: [{ kind: "modifier", value: 1, type: "class", label: "Iron Veil", scope: "Reflex saves", auto: true, when: { checkTypes: ["save"], subjects: ["reflex"] } }],
      [MODULE_ID]: { b8Stance: "Iron Veil" }
    }
  });
  if (entered === false) return false;
  await card(actor, "Iron Veil", lines);
  await B8_EXT.afterIronVeil?.(actor);
  return true;
}
/** The core files a stance's flags under `flags.trg-prime`, so the marker lands at `flags.trg-prime.trg-echoes-of-steel.b8Stance` (0.11.1, found live; Block 7b's stances, 0.10.1, were the same). */
export const b8StanceOf = (effect) => effect?.flags?.[SYSTEM_ID]?.[MODULE_ID]?.b8Stance ?? effect?.flags?.[MODULE_ID]?.b8Stance ?? null;
const inIronVeil = (actor) => Array.from(actor?.effects ?? []).some((e) => !e.disabled && b8StanceOf(e) === "Iron Veil");

async function useGhostwood(actor) {
  await setMine(actor, "ghostwoodKeen", effect8("Ghostwood Stalker: undetected by your prey", { expiry: S().untilEndOfNextTurn(actor), module: { ghostwoodKeen: true }, img: "icons/svg/eye.svg" }));
  await card(actor, "Ghostwood Stalker", ["You began your turn undetected by your hunted prey: your next Strike this turn has the Keen trait.", "<em>For a Strike at your prey only; the mark is taken off when you Strike.</em>"]);
  await B8_EXT.afterUndetected?.(actor);
  return true;
}

async function useKnight(actor, item) {
  const kept = item.getFlag(MODULE_ID, "orderSkill");
  if (kept) return warn(`Knight of the Sacred Order: your order's specialist skill is ${kept}.`);
  const label = String((await h().enterText("Knight of the Sacred Order", "Your order's specialist skill", "")) ?? "").trim();
  if (!label) return false;
  const { blankSpecialistSkill, slugifyKey } = await S().core("config.mjs");
  const key = slugifyKey(label);
  if (!actor.system?.specialistSkills?.[key]) await actor.update({ [`system.specialistSkills.${key}`]: { ...blankSpecialistSkill(), label } });
  await item.setFlag(MODULE_ID, "orderSkill", label);
  await card(actor, "Knight of the Sacred Order", [`<strong>${esc(label)}</strong> is added to your specialist skills.`]);
  return true;
}

async function usePrimalCommand(actor) {
  if (!mine(actor, "primalCommand").length) return warn("Primal Command: manifest it with Natural Aspect first.");
  const combat = combatOf(actor);
  const stamp = combat ? `${combat.id}:${combat.round}:${combat.turn}` : "";
  if (stamp && actor.getFlag(MODULE_ID, "primalCommandTurn") === stamp) return warn("Primal Command: once a turn.");
  const { SKILL_ACTIONS } = await S().core("data/skill-actions.mjs");
  const action = SKILL_ACTIONS.find((a) => a.key === "commandAnAnimal");
  if (!action) return warn("Primal Command: the core's Command an Animal was not found.");
  if (stamp) await actor.setFlag(MODULE_ID, "primalCommandTurn", stamp);
  await h().resolveAction(actor, { ...action, apCost: "0", name: "Command an Animal (Primal Command)" }, { invokedSkillKey: "handleAnimal" });
  return true;
}

export const BLOCK8_AUTOMATIONS = Object.freeze({
  adagio: { hint: "Adagio: choose your Signature Act and your class skill.", use: useAdagio },
  bashkar: classSkillUse("Bashkar"),
  marshal: classSkillUse("Marshal"),
  wildheart: classSkillUse("Wildheart"),
  "arcane juggernaut": { hint: "Adds the core's Armour Proficiency, Heavy to your sheet, if it is not there.", async use(actor) { return (await grantJuggernautProficiency(actor)) || warn("Arcane Juggernaut: you already have Armour Proficiency, Heavy."); } },
  "mobile strike": { hint: "Mobile Strike (2 AP): a move that provokes nothing, then a melee Strike at a flanked target. Target the creature first.", use: useMobileStrike },
  "inspiring tale": { hint: "Inspiring Tale: Inspire Courage as an innate spell. Spends your Signature Act.", ownsFocusUse: true, use: useInspiringTale },
  "boastful declaration": { hint: "Boastful Declaration: offered on screen when a Strike deals you HP damage.", use: () => warn("Boastful Declaration: it is offered on screen when a Strike deals you HP damage.") },
  "reactive rage": { hint: "Reactive Rage: offered on screen when a Strike deals you HP damage.", use: () => warn("Reactive Rage: it is offered on screen when a Strike deals you HP damage.") },
  "iron veil": { hint: "Iron Veil (0 AP): +1 class to Reflex saves and DB.", use: useIronVeil },
  "silent flow": { hint: "Silent Flow: offered on a critical Athletics, Acrobatics or Perception check while in Iron Veil.", use: () => warn("Silent Flow: it is offered on screen on a critical Athletics, Acrobatics or Perception check in an encounter.") },
  "invoke mindless rage": { hint: "Invoke Mindless Rage: a Mental Focus check against your Level DC; its result is its AP.", use: useInvokeMindlessRage },
  "mindless rager": { hint: "Who do I attack? One creature at random from those you could attack.", use: useMindlessTarget },
  "primal rager": { hint: "Choose your element for this rage.", use: choosePrimalElement },
  "ghostwood stalker": { hint: "Undetected by your prey: Keen on your next Strike this turn.", use: useGhostwood },
  "knight of the sacred order": { hint: "Name your order's specialist skill.", use: useKnight },
  wildling: { hint: "Primal Command: Command an Animal at 0 AP, once a turn.", use: usePrimalCommand }
});

/* ---- reaction steps ---- */

async function strikeBackWith(actor, foe, weapon, label, options = {}) {
  const token = foe?.token?.object ?? foe?.getActiveTokens?.()?.[0];
  token?.setTarget?.(true, { user: globalThis.game.user, releaseOthers: true });
  return h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, optionLabel: label, ...options });
}

export const B8_REACTION_STEPS = Object.freeze({
  async "eos-b8-reactive-rage"(actor) { return runReactiveRage(actor); },

  async "eos-b8-feral-reprisal"(actor, _answer, data = {}) {
    const foe = await globalThis.fromUuid(data.foeUuid);
    if (!foe) return false;
    const natural = meleeWeapons(actor).filter((w) => w.system?.natural === true);
    const weapon = await pickWeapon(actor, "Feral Reprisal", natural);
    if (!weapon) return false;
    if (!(await h().spendReaction(actor, "Feral Reprisal", { traits: "Attack" }))) return false;
    const check = await strikeBackWith(actor, foe, weapon, "Feral Reprisal", { extraBaseDice: 1 });
    const lines = ["A natural-weapon Strike at the creature that struck you, +1 die of base damage on a hit. <em>Reaction spent.</em>"];
    if (check?.outcome?.critical?.severity || /critical/i.test(String(check?.outcome?.degree?.key ?? ""))) {
      if (await refocusNaturalAspect(actor)) lines.push("A critical: your Natural Aspect is refocused, with no Meditation check.");
    }
    await card(actor, "Feral Reprisal", lines);
    if (foe.hasCondition?.("flatFooted")) {
      const pick = await h().chooseFromList("Feral Reprisal", `${foe.name} is Flat-Footed: a free`, [["tripAttack", "Trip"], ["shoveAttack", "Shove"], ["", "Neither"]]);
      if (pick) {
        const { BASIC_ACTIONS } = await S().core("data/basic-actions.mjs");
        const action = BASIC_ACTIONS.find((a) => a.key === pick);
        if (action) await h().resolveAction(actor, { ...action, apCost: "0", name: `${action.name} (Feral Reprisal)` }, { reachExempt: true });
      }
    }
    return true;
  },

  async "eos-b8-boastful"(actor, _answer, data = {}) {
    const attacker = await globalThis.fromUuid(data.foeUuid);
    const me = S().tokenOf(actor);
    let targets = targetsOf().filter((a) => a !== actor);
    if (me) {
      const near = [];
      for (const a of targets) { const t = S().tokenOf(a); const d = t ? Number(await h().distanceBetween(me, t)) : NaN; if (!Number.isFinite(d) || d <= 30) near.push(a); }
      targets = near;
    }
    if (!targets.length && attacker) targets = [attacker];
    if (!targets.length) return warn("Boastful Declaration: target a creature within 30 feet that can hear you.");
    if (!(await h().spendReaction(actor, "Boastful Declaration", { traits: "Concentrate, Emotion, Linguistic, Mental" }))) return false;
    const dc = boastfulDC(actor.system?.skills?.perform?.dc, targets.length);
    const lines = [`Perform DC ${dc}${targets.length > 1 ? ` (+4 for each target after the first)` : ""}.`];
    let refocus = false;
    for (const foe of targets) {
      const save = await h().rollCheck({ actor: foe, label: `${foe.name} — Will Save`, subtitle: `Boastful Declaration — DC ${dc}`, type: "save", save: "will", dc, traits: "Concentrate, Emotion, Linguistic, Mental" });
      const result = boastfulResult(degreeKey(save));
      const said = esc(save?.outcome?.degree?.label ?? "no save");
      const row = (kind, oneShot) => ({ kind, label: "Boastful Declaration", scope: oneShot ? "Its next attack" : "Its attacks", auto: true, ...(oneShot ? { oneShot: true } : {}), when: { checkTypes: ["attack"] } });
      if (result === "advantageNext") {
        await h().createEffectsOn(foe, [effect8("Boastful Declaration: angered", { conditionals: [row("advantage", true)], module: { b8Encounter: true } })]);
        lines.push(`${esc(foe.name)}: ${said} — angered: advantage on its next attack.`);
      } else if (result === "disadvantageNext") {
        await h().createEffectsOn(foe, [effect8("Boastful Declaration: unsettled", { conditionals: [row("disadvantage", true)], module: { b8Encounter: true } })]);
        lines.push(`${esc(foe.name)}: ${said} — unsettled: disadvantage on its next attack.`);
      } else if (result === "disadvantageTurn") {
        await h().createEffectsOn(foe, [effect8("Boastful Declaration: rattled", { conditionals: [row("disadvantage", false)], expiry: S().untilEndOfNextTurn(foe), module: { b8Encounter: true } })]);
        lines.push(`${esc(foe.name)}: ${said} — rattled: disadvantage on all attacks until the end of its next turn.`);
        if (featOf(actor, "Demagogue") && demagogueRefocus(result, await effectiveLevel(foe), levelOf(actor))) refocus = true;
      } else lines.push(`${esc(foe.name)}: ${said} — it ignores you.`);
    }
    if (refocus && (await B4_EXT.restoreSignature?.(actor))) lines.push("Demagogue: a fumble by a creature no more than 2 levels below you. Your Signature Act is refocused.");
    lines.push("<em>Reaction spent.</em>");
    await card(actor, "Boastful Declaration", lines);
    return true;
  },

  async "eos-b8-step"(actor, _answer, data = {}) { await stepFree(actor, data.label ?? "Step"); return true; },

  async "eos-b8-primal-element"(actor) { return choosePrimalElement(actor); }
});

async function refocusNaturalAspect(actor) {
  const item = abilityOf(actor, "Natural Aspect");
  if (!item) return false;
  const max = h().itemUsesMax(item);
  if (max === null || max === Infinity) return false;
  if (h().itemUsesRemaining(item) >= max) return false;
  await item.update({ "system.usesValue": max });
  return true;
}

/* ---- check reactions: Silent Flow, Beast's Instinct ---- */

export const B8_CHECK_REACTIONS = Object.freeze({
  "eos-silent-flow": {
    // ASKED WHEN THE GM SETS THE DC AFTERWARDS TOO (0.11.2; TRG Prime 3.721.21): the check is then `ctx.check === null`.
    lateDC: true,
    async after(ctx = {}) {
      const actor = ctx.actor;
      if (!actor || !abilityOf(actor, "Silent Flow")) return null;
      if (!silentFlowOffered({ type: ctx.type, subject: ctx.check?.subject ?? ctx.subject, degree: ctx.check?.outcome?.degree?.key ?? ctx.degree, inStance: inIronVeil(actor), inCombat: Boolean(combatOf(actor)) })) return null;
      await h().askReactor(actor, { title: "Silent Flow", content: `<p>${esc(ctx.label || "Your check")}: a critical.</p><p><strong>Silent Flow</strong>: Step 5 feet at 0 AP?</p>`, step: "eos-b8-step", data: { label: "Silent Flow" } });
      return null;
    }
  },
  "eos-beasts-instinct": {
    async after(ctx = {}) {
      const actor = ctx.actor;
      const fx = actor ? mine(actor, "beastInstinct")[0] : null;
      if (!fx || lower(ctx.type) !== "skill") return null;
      if (lower(ctx.check?.subject ?? ctx.subject) !== lower(fx.flags[MODULE_ID].beastInstinct)) return null;
      const rolls = [];
      do { const r = await new Roll("1d6").evaluate(); rolls.push(r.total); } while (rolls[rolls.length - 1] === 6 && rolls.length < 20);
      const add = openEnded(rolls);
      return { label: "Beast's Instinct", modifiers: [{ label: "Beast's Instinct", value: add, type: "untyped" }], line: `Beast's Instinct: top-ended 1d6 (${rolls.join(" + ")}).` };
    }
  }
});

/* ---- Wildling: Natural Aspect's three more manifestations (Block 3's chooser) ---- */

const WILDLING_ASPECTS = Object.freeze([
  { key: "beastInstinct", group: "Wildling", label: "Beast's Instinct" },
  { key: "primalCommand", group: "Wildling", label: "Primal Command" },
  { key: "predatorStep", group: "Wildling", label: "Predator's Step" }
]);

async function manifestWildling(actor, aspect) {
  if (aspect.key === "beastInstinct") {
    const skill = await h().chooseFromList("Beast's Instinct", "Skill", BEAST_INSTINCT_SKILLS.map((s) => [s, s.charAt(0).toUpperCase() + s.slice(1)]));
    if (!BEAST_INSTINCT_SKILLS.includes(skill)) return null;
    return { name: `Beast's Instinct (${skill})`, description: `A top-ended 1d6 added to your ${skill} checks, for 10 minutes.`, module: { beastInstinct: skill }, line: `<strong>Beast's Instinct</strong>: a top-ended 1d6 on your ${skill} checks, added when you roll.` };
  }
  if (aspect.key === "primalCommand") {
    return { name: "Primal Command", description: "Command an Animal at 0 AP, once a turn, for 10 minutes.", module: { primalCommand: true }, line: "<strong>Primal Command</strong>: Command an Animal at 0 AP once a turn (press Use on Wildling)." };
  }
  return {
    name: "Predator's Step", description: "Once a turn, after a Stride of 10 feet: +1 circumstance to your next melee Strike, and +5 to its critical roll.",
    module: { predatorStep: true },
    conditionals: [{ kind: "modifier", value: 1, type: "circumstance", label: "Predator's Step", scope: "Your next melee Strike after a Stride of 10 feet (once a turn)", auto: false, when: { checkTypes: ["attack"], attackModes: ["melee"] } }],
    line: "<strong>Predator's Step</strong>: a tick box on a melee Strike after a 10-foot Stride (+1 circumstance); +5 to that Strike's critical roll, by hand."
  };
}

/* ---- hooks ---- */

/**
 * trgPrimeStrikeResolved: what a Strike that dealt HP damage sets off, and the marks one Strike spends. The core fires
 * the hook on the client that rolled the Strike and nowhere else, so everything here runs once; whoever must answer is
 * asked through the core's `askReactor`, wherever they are.
 */
export async function onStrikeResolvedB8(ctx = {}) {
  const { attacker, target } = ctx;
  if (!attacker || !target) return;
  // Ghostwood Stalker's Keen is for the one Strike.
  if (mine(attacker, "ghostwoodKeen").length) await setMine(attacker, "ghostwoodKeen", null);
  // Wildling: a serious critical on a creature of your level or higher.
  if (featOf(attacker, "Wildling") && wildlingRefocus({ critical: ctx.critical, targetLevel: await effectiveLevel(target), level: levelOf(attacker) })) {
    if (await refocusNaturalAspect(attacker)) await card(attacker, "Wildling", [`A ${esc(ctx.critical)} critical on ${esc(target.name)}: your Natural Aspect is refocused.`]);
  }
  if (attacker === target || !ctx.hits || !(Number(ctx.damageTaken) > 0) || ctx.noReactions) return;
  const struck = `<p>${esc(attacker.name)}'s Strike deals you HP damage.</p>`;
  if (abilityOf(target, "Reactive Rage") && featOf(target, "Furious Rager") && mentalFocusTrained(target) && !(await h().rageRefusal(target))) {
    await h().askReactor(target, { title: "Reactive Rage", content: `${struck}<p><strong>Reactive Rage</strong>: your reaction for a Mental Focus check to rage?</p>`, step: "eos-b8-reactive-rage" });
  }
  const traits = target.system?.details?.grantedTraits ?? [];
  if (featOf(target, "Feral Reprisal") && inAnimalForm(Array.isArray(traits) ? traits : String(traits).split(","))) {
    await h().askReactor(target, { title: "Feral Reprisal", content: `${struck}<p><strong>Feral Reprisal</strong>: your reaction for a natural-weapon Strike at it (+1 die of base damage on a hit)?</p>`, step: "eos-b8-feral-reprisal", data: { foeUuid: attacker.uuid } });
  }
  if (abilityOf(target, "Boastful Declaration")) {
    await h().askReactor(target, { title: "Boastful Declaration", content: `${struck}<p><strong>Boastful Declaration</strong>: your reaction. Your targets within 30 feet (or ${esc(attacker.name)}, if you have targeted nobody) make a Will save against your Perform DC.</p>`, step: "eos-b8-boastful", data: { foeUuid: attacker.uuid } });
  }
}

/** trgPrimeSpellCast (fired on the casting client only): Arcane Juggernaut's ward, Warstorm's Step. */
export async function onSpellCastB8(ctx = {}) {
  const actor = ctx.actor;
  if (!actor || !ctx.spell || ctx.disrupted) return;
  const ok = ["success", "critical", "heroic", "partial"].includes(lower(ctx.degree)) || (ctx.innate && !ctx.rollsCheck);
  if (!ok) return;
  const traits = String(ctx.spell.system?.traits ?? "").toLowerCase().split(",").map((t) => t.trim());
  const targets = Array.from(ctx.targets ?? []);
  if (traits.includes("warding") && featOf(actor, "Arcane Juggernaut") && (!targets.length || targets.includes(actor))) {
    await setMine(actor, "juggernautWard", null);
    await actor.createEmbeddedDocuments("ActiveEffect", [effect8("Arcane Juggernaut: +1 circumstance DB", {
      system: { statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Arcane Juggernaut" }] },
      expiry: S().untilStartOfNextTurn(actor), module: { juggernautWard: true }, img: "icons/svg/shield.svg"
    })]);
  }
  if (traits.includes("invocation") && featOf(actor, "Warstorm")) {
    const combat = combatOf(actor);
    const stamp = combat ? `${combat.id}:${combat.round}:${combat.turn}` : "";
    if (stamp && actor.getFlag(MODULE_ID, "warstormTurn") === stamp) return;
    const foes = targets.filter((a) => a !== actor);
    if (!foes.length) return;
    if (await confirm("Warstorm", `<p>${esc(ctx.spell.name)}: if it dealt HP damage to an enemy, you may Step 5 feet at 0 AP (once a turn), before or after any critical is resolved.</p><p>Take the Step?</p>`)) {
      if (stamp) await actor.setFlag(MODULE_ID, "warstormTurn", stamp);
      await stepFree(actor, "Warstorm");
    }
  }
}

/** trgPrimeTurnEnded: Carnivaleur's +1 DB after a turn of 10 feet or more. */
export async function onTurnEndedB8({ actor } = {}) {
  if (!actor || !featOf(actor, "Carnivaleur") || !S().isActingGM()) return;
  // The core answers `{ feet, apOnMovement }` (0.11.1, found live: read as a number, it was never 10).
  const moved = Number((await h().movementThisTurn(actor))?.feet ?? 0);
  if (!carnivaleurApplies(moved)) return;
  await setMine(actor, "carnivaleur", null);
  await actor.createEmbeddedDocuments("ActiveEffect", [effect8("Carnivaleur: +1 circumstance DB", {
    system: { statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Carnivaleur" }] },
    expiry: S().untilStartOfNextTurn(actor), module: { carnivaleur: true }, img: "icons/svg/wingfoot.svg"
  })]);
}

/** trgPrimeInitiativeRolled: Tactical Commander's bonus Conviction, kept apart for the encounter. */
export async function onInitiativeRolledB8(ctx = {}) {
  const actor = ctx.actor ?? ctx.combatant?.actor;
  const combatId = ctx.combat?.id ?? "";
  if (!actor || !combatId || !featOf(actor, "Tactical Commander") || !S().isActingGM()) return;
  if (actor.getFlag(MODULE_ID, "tacticalBonus")?.combatId === combatId) return;
  await actor.setFlag(MODULE_ID, "tacticalBonus", { combatId, value: 1 });
  await card(actor, "Tactical Commander", ["1 bonus Conviction for this encounter, for Commanding Presence only. It is spent before your own and lost when the encounter ends."]);
}
const commandBonus = (actor) => tacticalBonus(actor?.getFlag?.(MODULE_ID, "tacticalBonus"), globalThis.game?.combat?.id ?? "");
async function spendCommandBonus(actor) {
  const record = actor.getFlag(MODULE_ID, "tacticalBonus");
  if (commandBonus(actor) <= 0) return false;
  await actor.setFlag(MODULE_ID, "tacticalBonus", { ...record, value: whole(record.value) - 1 });
  return true;
}
async function strategicCommand(actor, allies) {
  const lines = [];
  for (const ally of allies) {
    await h().createEffectsOn(ally, [effect8("Strategic Command: 1 bonus AP", {
      statuses: ["quickened"], expiry: S().untilEndOfNextTurn(ally), module: { strategicCommand: true }, img: "icons/svg/upgrade.svg"
    })]);
    lines.push(`<strong>${esc(ally.name)}</strong> has 1 bonus AP on their next turn, to use before it ends.`);
  }
  await card(actor, "Strategic Command", [...lines, "<em>1 conviction spent.</em>"]);
}

/** createActiveEffect: a rage begun by a Primal Rager asks for its element. */
export async function onEffectCreatedB8(effect) {
  const actor = effect?.parent;
  if (!actor || actor.documentName !== "Actor" || effect.name !== RAGE_NAME || !S().isActingGM()) return;
  if (featOf(actor, "Primal Rager")) {
    await h().askReactor(actor, { title: "Primal Rager", content: "<p>You rage. <strong>Elemental Fury</strong>: choose the element your melee Strikes carry, and that you resist, for this rage?</p>", step: "eos-b8-primal-element" });
  }
}

/** Resolves once the core's record of a rage's temporary HP is gone (it is cleared last), two seconds at most. */
export async function coreRageSettled(actor, { limitMs = 2000, stepMs = 50 } = {}) {
  for (let waited = 0; waited < limitMs; waited += stepMs) {
    if (actor?.getFlag?.(SYSTEM_ID, "rageTemporaryHP") == null) return true;
    await new Promise((resolve) => setTimeout(resolve, stepMs));
  }
  return false;
}

/** deleteActiveEffect: when the core's rage ends, so does what the module laid over it. */
export async function onEffectDeletedB8(effect) {
  const actor = effect?.parent;
  if (!actor || actor.documentName !== "Actor" || effect.name !== RAGE_NAME || !S().isActingGM()) return;
  const over = mine(actor, "rageOver");
  if (!over.length) return;
  const extra = over.reduce((n, e) => n + whole(e.flags?.[MODULE_ID]?.extraTemp), 0);
  await actor.deleteEmbeddedDocuments("ActiveEffect", over.map((e) => e.id).filter((id) => actor.effects.has(id)));
  if (extra > 0) {
    // AFTER THE CORE HAS TAKEN ITS OWN (0.11.1, found live). The core's endRage deletes the rage and then clears
    // the temporary HP it granted; this hook runs beside that, and two writes from the same reading left 60 of
    // 75. The core clears its record last, so wait for that, then take the module's share of what is left.
    await coreRageSettled(actor);
    const temp = whole(actor.system?.resources?.hp?.temp);
    if (temp > 0) await actor.update({ "system.resources.hp.temp": Math.max(0, temp - Math.min(temp, extra)) });
  }
}

/** deleteCombat: what lasts for the encounter goes with it. */
export async function onCombatDeletedB8(combat) {
  if (!S().isActingGM()) return;
  for (const c of Array.from(combat?.combatants ?? [])) {
    const actor = c.actor;
    if (!actor) continue;
    if (actor.getFlag(MODULE_ID, "tacticalBonus")) await actor.unsetFlag(MODULE_ID, "tacticalBonus");
    const gone = mine(actor, "b8Encounter");
    if (gone.length) await actor.deleteEmbeddedDocuments("ActiveEffect", gone.map((e) => e.id).filter((id) => actor.effects.has(id)));
  }
}

/* ---- the passives, kept in step ---- */

export async function reconcileB8(actor) {
  if (!S().isActingGM() || !actor) return;
  await setMine(actor, "bruiserGuard", featOf(actor, "Bruiser") && bruiserDefends(readyWeapons(actor).filter((w) => !w.system?.natural || isBrawling(w)))
    ? effect8("Bruiser: +1 class DB", { system: { statBonuses: [{ target: "defence", type: "class", value: 1, label: "Bruiser" }] }, module: { bruiserGuard: true }, img: "icons/svg/shield.svg" }) : null);
}

/** Knight of the Sacred Order's aura: allies within 10 feet, +1 status to DB and saves (+2 from BAB +12). */
export async function reconcileKnightAuras() {
  if (!S().isActingGM() || !globalThis.canvas?.tokens) return;
  await S().tokensSettled();
  const want = new Map();
  for (const t of globalThis.canvas.tokens.placeables) {
    const knight = t.actor;
    if (!knight || !featOf(knight, "Knight of the Sacred Order")) continue;
    const bonus = knightAuraBonus(knight.system?.combat?.bab?.total ?? knight.system?.combat?.bab);
    for (const near of await S().tokensNear(knight, 10, (x) => x.actor && S().sameSide(x, t))) {
      const fx = effect8(`Sacred Order (${knight.name}): +${bonus} status`, {
        system: { statBonuses: [{ target: "defence", type: "status", value: bonus, label: "Knight of the Sacred Order" }] },
        conditionals: [{ kind: "modifier", value: bonus, type: "status", label: "Knight of the Sacred Order", scope: "Saving throws", auto: true, when: { checkTypes: ["save"] } }],
        module: { b8Aura: `${knight.uuid}:sacredOrder` }, img: "icons/svg/holy-shield.svg"
      });
      if (!want.has(near.actor)) want.set(near.actor, new Map());
      want.get(near.actor).set(fx.flags[MODULE_ID].b8Aura, fx);
    }
  }
  const seen = new Set();
  for (const t of globalThis.canvas.tokens.placeables) {
    const a = t.actor;
    if (!a || seen.has(a)) continue;
    seen.add(a);
    const have = Array.from(a.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.b8Aura);
    const wanted = want.get(a) ?? new Map();
    const stale = have.filter((e) => !wanted.has(e.flags[MODULE_ID].b8Aura) || wanted.get(e.flags[MODULE_ID].b8Aura).name !== e.name);
    if (stale.length) await a.deleteEmbeddedDocuments("ActiveEffect", stale.map((e) => e.id));
    const keep = new Set(have.filter((e) => !stale.includes(e)).map((e) => e.flags[MODULE_ID].b8Aura));
    const add = [...wanted.entries()].filter(([k]) => !keep.has(k)).map(([, fx]) => fx);
    if (add.length) await a.createEmbeddedDocuments("ActiveEffect", add);
  }
}

const SOON = new Map();
export function reconcileSoonB8(actor) {
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  if (!featOf(actor, "Bruiser") && !mine(actor, "bruiserGuard").length) return;
  clearTimeout(SOON.get(actor.uuid));
  SOON.set(actor.uuid, setTimeout(() => { SOON.delete(actor.uuid); reconcileB8(actor).catch((err) => console.warn("Echoes of Steel | Block 8 reconcile", err)); }, 150));
}
let AURA_SOON = null;
export function reconcileKnightAurasSoon() {
  if (!S().isActingGM()) return;
  clearTimeout(AURA_SOON);
  AURA_SOON = setTimeout(() => { AURA_SOON = null; reconcileKnightAuras().catch((err) => console.warn("Echoes of Steel | Sacred Order aura", err)); }, 200);
}

/** What Block 8 lends to the earlier blocks' own code: Bravura to the Bravo's acts, Strategic Command to Commanding Presence, Wildling to Natural Aspect. */
export function installBlock8Extensions() {
  B4_EXT.enhance = bravuraEnhance;
  B4_EXT.refocusChoice = async (actor, what, opts) => (featOf(actor, "Bravura") ? bravuraRefocusChoice(actor, what, opts) : undefined);
  B4_EXT.regainConviction = bravuraRegain;
  B4_EXT.wantsConviction = bravuraCanRegain;
  B4_EXT.commandBonus = commandBonus;
  B4_EXT.spendCommandBonus = spendCommandBonus;
  B4_EXT.commandOptions = (actor) => (featOf(actor, "Tactical Commander") ? [{ action: "strategicCommand", label: "Strategic Command" }] : []);
  B4_EXT.strategicCommand = strategicCommand;
  B3_EXT.extraAspects = (actor) => (featOf(actor, "Wildling") ? WILDLING_ASPECTS : []);
  B3_EXT.manifest = manifestWildling;
}
