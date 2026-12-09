/**
 * Echoes of Steel — Block 8a content: the archetypes (Chapter 5, "Archetype
 * Feats"), the abilities they grant (text boxes, and Chapter 4's Invoke
 * Mindless Rage), and the core archetypes opened to the Echoes classes
 * ("Existing Feats").
 *
 * Text is cut from the rulebook V1.5 by extract-book-block8.py
 * (book-text-block8.json). Nothing here retypes a rule; each item carries the
 * book's words, then what the module does.
 *
 * AS RULED BY GRAHAM, 5 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-05_BLOCK8.md):
 *   Q1  8a is the 23 archetypes (Gunslinger goes with Block 10's firearms),
 *       what they grant, and the three openings; the 20 archetype feats are 8b;
 *   Q2  Feral Reprisal's progression is +10 ranks in each of the two skills
 *       printed (Perform and Religion);
 *   Q3  Marshal's "Charisma 15" is Cha +3;
 *   Q4  Marshal and Wildheart are open to every class but the one they copy;
 *   Q5  Dervish is taken at 1st level only;
 *   Q6  Boastful Declaration is a reaction;
 *   Q7  Inspiring Tale is Inspire Courage as an innate spell, spending the Signature Act;
 *   Q8  Mindless Rage's target is picked at random by a button;
 *   Q9  Primal Rager needs Verdant as your tradition (from your class, or your
 *       tradition pick as a non-caster);
 *   Q10 Tactical Commander's bonus Conviction is kept apart, for Commanding
 *       Presence only, and lost when the encounter ends;
 *   Q11 the core seams, as TRG Prime 3.721.20 (S1 to S5; S6 was already there).
 */
import fs from "node:fs";
import { feat, ability, conditional, changesEffect, noteEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle } from "./block6.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block8.json", import.meta.url), "utf8"));

/** Block 8a: every printed archetype but Gunslinger (Q1). */
export const DEFERRED_8 = Object.freeze(["GUNSLINGER"]);
export const SCOPE_8A = Object.freeze(BOOK.order.filter((n) => !DEFERRED_8.includes(n)));

/** Names the title-casing would get wrong. */
export const NAME_FIXES_8 = Object.freeze({ "KNIGHT OF THE SACRED ORDER": "Knight of the Sacred Order" });
const nameOf = (printed) => NAME_FIXES_8[printed] ?? featTitle(printed);

/** The printed trait line as the system's comma list ("EXPERT MARTIAL" → "Expert, Martial"). */
export function archetypeTraits(line) {
  return String(line ?? "").trim().split(/\s+/).filter(Boolean).map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ");
}

/**
 * Prerequisites as the core's picker reads them. The printed line is kept in the
 * description; `why` is said there when the change is more than notation.
 */
export const PREREQUISITES_8 = Object.freeze({
  ADAGIO: { text: "Dex +2, Acrobatics 2 ranks, Perform 2 ranks" },
  BRUISER: { text: "Str +2, Athletics 2 ranks" },
  CONSTABLE: { text: "Culture 2 ranks, Worked as a law enforcer or in a similar role within a city or town", why: "The background condition is the GM's to confirm; the picker checks the ranks." },
  "KNIGHT OF THE SACRED ORDER": { text: "BAB +4, Sworn allegiance to a Sacred Order", why: "The allegiance is the GM's to confirm; the picker checks the BAB." },
  "HURLING MASTER": { text: "BAB +2, Weapon Focus (thrown weapon)", why: "Weapon Focus in a weapon group that has thrown weapons, checked by the module." },
  "LONGARM DISCIPLE": { text: "BAB +2, Str +2 or Dex +2", why: "Strength or Dexterity, checked by the module." },
  "GHOSTWOOD STALKER": { text: "Stealth 2 ranks, Hunt Prey", why: "Hunt Prey checked by the module." },
  MARSHAL: { text: "Non-Warlord, Diplomacy 2 ranks, Cha +3", why: "Charisma +3, Graham's of 5 December 2026 (printed \"Charisma 15\", left from an earlier d100 version)." },
  "PRIMAL RAGER": { text: "BAB +2, Verdant Tradition", why: "Verdant must be your tradition, from your class or as your tradition pick if you are not a caster (Graham, 5 December 2026); checked by the module." },
  WILDHEART: { text: "Non-Beastwalker, Level 2", why: "Open to every class but the Beastwalker (Graham, 5 December 2026)." }
});

/** Progression Requirements as the core's parser reads them. */
export const PROGRESSION_8 = Object.freeze({
  DEMAGOGUE: { text: "Perform +10 ranks", why: "Printed \"Perform +10 ranks each\": one skill." },
  DERVISH: { text: "Perform and Religion both +10 ranks" },
  "FERAL REPRISAL": { text: "Perform and Religion both +10 ranks", why: "+10 ranks in each of the two skills (Graham, 5 December 2026)." },
  MARSHAL: { text: "Culture, Deception, Diplomacy or Linguistics +10 ranks", why: "Printed \"Selected Class skill +10 ranks\": the picker counts any of the four the archetype offers; the one you selected is the GM's to hold you to." }
});

const prerequisiteOf = (printed) => PREREQUISITES_8[printed]?.text ?? BOOK.feats[printed].prerequisites.replace(/[.,]\s*$/, "").trim();
const progressionOf = (printed) => PROGRESSION_8[printed]?.text ?? BOOK.feats[printed].progression.replace(/\.\s*$/, "").trim();

const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));
const useLine = (what) => `Use: ${what}`;
const offerLine = (what) => `Offered on screen: ${what}`;
const autoLine = (what) => `Applied automatically: ${what}`;
const handLine = (what) => `By hand: ${what}`;
const declare = (label, body, flags, changes = []) => (id, n) => changesEffect(id, `${n}: ${label}`, changes, body, flags);
const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);
const add = (key, value) => ({ key, mode: 2, value: String(value), priority: 20 });

const TRAIT_WORDS = Object.freeze({ LINGUITIC: "Linguistic", MOVE: "Movement" });
/** A text box's trait line as the system's list (the book's LINGUITIC is Linguistic). */
export function boxTraits(line) {
  return String(line ?? "").trim().split(/\s+/).filter(Boolean).map((w) => TRAIT_WORDS[w] ?? (w.charAt(0) + w.slice(1).toLowerCase())).join(", ");
}

/** A granted ability's text box, as it is printed. */
function boxText(name) {
  const box = BOOK.boxes[name];
  const title = name.split(" ").map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(" ");
  return [`**${title}**${box.traitsLine ? ` (${boxTraits(box.traitsLine)})` : ""}`, ...box.text];
}

function featText(printed, spec) {
  const b = BOOK.feats[printed];
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  if (b.prerequisites) parts.push(`**Prerequisites** ${b.prerequisites}`);
  parts.push(...b.text);
  for (const box of spec.boxes ?? []) parts.push(...boxText(box));
  const notes = [];
  if (PREREQUISITES_8[printed]?.why) notes.push(`Prerequisites read as "${PREREQUISITES_8[printed].text}". ${PREREQUISITES_8[printed].why}`);
  if (PROGRESSION_8[printed]?.why) notes.push(`Progression read as "${PROGRESSION_8[printed].text}". ${PROGRESSION_8[printed].why}`);
  return `${md(parts.join("\n\n"))}\n${applied([...notes, ...(spec.extra ?? [])])}`;
}

/** What each archetype declares and grants. */
export const SPECS_8A = Object.freeze({
  ADAGIO: {
    extra: [useLine("choose one Bravo Signature Act (kept) and your class skill. You gain the act, the Signature Act's one Focus use and Battle Performer (Refocus with Perform); the Bravo's 0 AP methods refocus it as they do a Bravo's."), autoLine("Bravo (Martial) feats are open to you.")]
  },
  "ARCANE JUGGERNAUT": {
    extra: [autoLine("the core's feat Armour Proficiency, Heavy is added to your sheet when you take the archetype (or press Use: a granted-feat line cannot carry a name with a comma); heavy armour is not prohibited for your Warmage spells or Battle Casting (the core's class casting, joined to Battle Casting's own); a Warding spell you cast while targeting yourself (or nobody) gives +1 circumstance DB until your next turn begins.")],
    effects: [declare("heavy armour", "Heavy armour is not prohibited for spells gained through your Warmage class; Battle Casting applies in it.",
      { classCasting: { class: "Warmage", label: "Arcane Juggernaut", armourAllowed: ["heavy"] } })]
  },
  BASHKAR: {
    grantedFeats: "Frenzy",
    extra: [useLine("choose your class skill."), autoLine("you gain the Frenzy feat; Berserker (Martial) feats are open to you.")]
  },
  BRAVURA: {
    flags: { convictionPool: 1 },
    extra: [autoLine("your Conviction pool is 1 larger."), offerLine("when you use Dramatic Flare, En Garde, Riposte Flourish or Showstopper with a Conviction point to spend: spend it to enhance the act (a second open-ended d6; +4 instead of +2; +2d6 instead of +1d6; the result one step higher). Daring Dash's move already provokes nothing (Graham, 3 December 2026), so its enhancement asks for no point."), offerLine("when a Critical Hit, a Killing Blow or Bravado would refocus your Signature Act: refocus it, or regain 1 Conviction instead.")]
  },
  BRUISER: {
    extra: [autoLine("weapons of the Brawling group (unarmed included) have the Keen and Brutal traits; an Improvised Attack is made as a Brawling weapon, without the −4 (TRG Prime 3.721.20); +1 class DB while every weapon you have ready is of the Brawling group (your fists count).")],
    effects: [declare("improvised weapons", "Improvised weapons are of the Brawling group and lose the −4 penalty.", { improvisedAsGroup: { group: "Brawling", label: "Bruiser" } })]
  },
  CARNIVALEUR: {
    grantedAbilities: "Mobile Strike",
    extra: [autoLine("at the end of a turn in which you moved 10 feet or more: +1 circumstance DB until your next turn begins."), useLine("Mobile Strike, on its own entry.")]
  },
  CONSTABLE: {
    flags: { conditionals: [
      conditional({ kind: "advantage", label: "Constable", scope: "Gather Information", auto: true, when: { actions: ["gatherInformation"] } }),
      conditional({ kind: "modifier", valueFrom: "classBonus", type: "class", label: "Constable", scope: "Grapple checks", auto: true, when: { actions: ["grappleAttack"] } })
    ] },
    extra: [autoLine("+10 class to initiative; 1 AP in a surprise round you are surprised in (TRG Prime 3.721.20); advantage on Gather Information; your class bonus on Grapple checks."), handLine("an urban crowd is not difficult terrain for you.")],
    effects: [declare("vigilance", "+10 class bonus to initiative; 1 AP in a surprise round.", { surpriseRoundAP: { value: 1, label: "Constable" } }, [add("system.combat.initiative.class", 10)])]
  },
  DEMAGOGUE: {
    grantedAbilities: "Boastful Declaration, Inspiring Tale",
    extra: [offerLine("Boastful Declaration, when a Strike deals you HP damage; a target that fumbles its save and is no more than 2 levels below you refocuses your Signature Act."), useLine("Inspiring Tale, on its own entry.")]
  },
  DERVISH: {
    flags: { classMagic: { tradition: "divinity" }, castsWhileRaging: true },
    extra: [autoLine("Invoke Rage and Revoke Rage are rolled with Perform; your tradition is divinity, your casting ability still Charisma; while raging you may cast, and only your bardic specialist spells (any other spell is refused)."), handLine("the spells you know from the ethereal tradition before taking the feat are not changed; it is taken at 1st level.")]
  },
  "FERAL REPRISAL": {
    boxes: ["FERAL REPRISAL"],
    extra: [offerLine("in an Animal Shift form, when a Strike deals you HP damage: your reaction for a Strike with a natural weapon at the attacker, +1 die of base damage on a hit; a Trip or a Shove at no AP if the attacker is Flat-Footed; a critical refocuses your Natural Aspect.")]
  },
  "FURIOUS RAGER": {
    grantedAbilities: "Reactive Rage",
    extra: [autoLine("Invoke Rage is refused; your rage's fatigue is doubled when it ends (TRG Prime 3.721.20)."), offerLine("Reactive Rage, when a Strike deals you HP damage and you are neither fatigued nor raging.")],
    effects: [declare("rage", "Rage only by Reactive Rage; double fatigue when it ends.", { rageRules: { fatigueMultiplier: 2, label: "Furious Rager" }, forbiddenActions: { actions: ["invokeRage"], label: "Furious Rager" } })]
  },
  "GHOSTWOOD STALKER": {
    flags: { conditionals: [
      conditional({ kind: "modifier", value: 2, type: "untyped", label: "Ghostwood Stalker", scope: "In natural terrain: the Sneak or Hide penalty 2 less", auto: false, when: { actions: ["sneak", "hide"] } })
    ] },
    extra: [useLine("\"Undetected by my prey\": your next Strike this turn has the Keen trait."), offerLine("a tick box on Sneak and Hide: in natural terrain, the penalty 2 less."), handLine("drawing a weapon as part of Hunt Prey; moving at full speed without penalty while sneaking or hiding in natural terrain.")]
  },
  "HURLING MASTER": {
    extra: [autoLine("thrown Strikes: +1 class to the attack roll and +1 damage; the +4 cover for throwing into melee is ignored (TRG Prime 3.721.20).")],
    effects: [declare("thrown weapons", "Throwing into melee ignores the +4 standard cover.", { intoMeleeCoverWaived: { kinds: ["thrown"], label: "Hurling Master" } })]
  },
  "IRON VEIL DISCIPLE": {
    grantedAbilities: "Iron Veil, Silent Flow",
    extra: [autoLine("+10 class to initiative."), useLine("Iron Veil, on its own entry (0 AP)."), offerLine("Silent Flow, on a critical Athletics, Acrobatics or Perception check in an encounter while in Iron Veil.")],
    effects: [declare("readiness", "+10 class bonus to initiative.", {}, [add("system.combat.initiative.class", 10)])]
  },
  "KNIGHT OF THE SACRED ORDER": {
    grantedFeats: "Sacred Smite",
    extra: [autoLine("allies within 10 feet: +1 status to DB and saving throws (+2 from BAB +12); you gain Sacred Smite."), useLine("name your order's specialist skill; it is added to your sheet.")]
  },
  "LONGARM DISCIPLE": {
    flags: { conditionals: [
      conditional({ kind: "modifier", value: 1, type: "class", label: "Longarm Disciple", scope: "An attack of opportunity (with a Reach weapon)", auto: false, when: { checkTypes: ["attack"], attackModes: ["melee"], reaction: true } }),
      conditional({ kind: "modifier", value: 1, type: "untyped", label: "Longarm Disciple", scope: "Flow Strike's follow-up with a Reach weapon: its penalty 1 less", auto: false, when: { checkTypes: ["attack"], attackModes: ["melee"] } })
    ] },
    extra: [offerLine("with a Reach weapon ready: an attack of opportunity when an enemy enters your reach, whether or not its move provokes; when an enemy's Stride provokes, \"Shove instead\" and \"Trip instead\" beside the Strike (TRG Prime 3.721.20)."), offerLine("two tick boxes on a melee attack: +1 class on an attack of opportunity with a Reach weapon; Flow Strike's follow-up penalty 1 less with one.")],
    effects: [declare("reach", "Reactions with Reach weapons against enemies entering your reach; a Shove or Trip in answer to a provoking Stride.", {
      opportunityOnEnteringReach: { label: "Longarm Disciple", weaponTrait: "reach" },
      opportunityAnswers: { actions: ["shoveAttack", "tripAttack"], strideOnly: true, weaponTrait: "reach", label: "Longarm Disciple" }
    })]
  },
  MARSHAL: {
    grantedAbilities: "Commanding Presence",
    extra: [useLine("choose your class skill."), autoLine("you gain Commanding Presence; Warlord (Martial) feats are open to you.")]
  },
  "MINDLESS RAGER": {
    grantedAbilities: "Invoke Mindless Rage",
    extra: [autoLine("Invoke Rage is refused; you rage by Invoke Mindless Rage."), useLine("\"Who do I attack?\": one creature picked at random from those you could attack, allies included, and named on a card (Graham, 5 December 2026).")],
    effects: [declare("rage", "Invoke Mindless Rage replaces Invoke Rage.", { forbiddenActions: { actions: ["invokeRage"], label: "Mindless Rager" } })]
  },
  "PRIMAL RAGER": {
    extra: [offerLine("when you begin to rage: choose acid, cold, electricity or fire. While that rage lasts your melee Strikes deal 1d6 more of it (2d6 at BAB +6, 3d6 at BAB +12, 4d6 at BAB +18) and you resist it."), useLine("choose or change the element while raging, if the offer was missed.")]
  },
  "TACTICAL COMMANDER": {
    flags: { conditionals: [conditional({ kind: "modifier", value: 2, type: "class", label: "Tactical Commander", scope: "Tactical Awareness", auto: true, when: { actions: ["tacticalAwareness"] } })] },
    extra: [autoLine("when you roll initiative: 1 bonus Conviction, kept apart, spent by Commanding Presence before your own and lost when the encounter ends (Graham, 5 December 2026); +2 class to Tactical Awareness."), useLine("Commanding Presence gains Strategic Command: 1 Conviction, an ally within 30 feet who can hear you has 1 more AP on their next turn.")]
  },
  WARSTORM: {
    extra: [autoLine("Arcane Momentum's bonus to your next Cast a Spell check is +2 when the spell is an Invocation."), offerLine("once a turn, when an Invocation spell of yours is cast at enemies: a 5-foot Step at 0 AP if it dealt one of them HP damage.")]
  },
  WILDHEART: {
    grantedAbilities: "Natural Aspect",
    extra: [useLine("choose your class skill."), autoLine("you gain Natural Aspect; Beastwalker feats are open to you.")]
  },
  WILDLING: {
    extra: [autoLine("Natural Aspect's chooser offers Beast's Instinct, Primal Command and Predator's Step; a critical of serious severity or worse against a creature of your level or higher refocuses Natural Aspect."), useLine("Primal Command (while that manifestation holds): Command an Animal at 0 AP, once a turn."), offerLine("Predator's Step: a tick box on a melee Strike after a Stride of 10 feet (+1 circumstance; +5 to its critical's injury roll by hand).")]
  }
});

function archetype(printed, given = null) {
  const b = BOOK.feats[printed];
  const spec = given ?? SPECS_8A[printed] ?? {};
  const doc = feat({
    name: nameOf(printed),
    category: "Archetype",
    prerequisites: prerequisiteOf(printed),
    traits: archetypeTraits(b.traitsLine),
    grantedFeats: spec.grantedFeats ?? "",
    grantedAbilities: spec.grantedAbilities ?? "",
    repeatable: false,
    description: featText(printed, spec),
    flags: { eosArchetype: true, ...(spec.flags ?? {}) },
    effects: spec.effects ?? []
  });
  doc.system.progressionRequirements = progressionOf(printed);
  return doc;
}

/** The 23 archetypes of Block 8a. */
export const FEATS_B8 = SCOPE_8A.map((printed) => archetype(printed));

/** One archetype built from the book text with a specification given by a later block (Gunslinger, Block 10b). */
export const archetypeFrom = (printed, spec) => archetype(printed, spec);

/* ---- what they grant ---- */

const grantedText = (name, extra) => `${md(boxText(name).join("\n\n"))}\n${applied(extra)}`;
const mindless = BOOK.actions["INVOKE MINDLESS RAGE"];

export const ABILITIES_B8 = [
  ability({ name: "Mobile Strike", traits: boxTraits(BOOK.boxes["MOBILE STRIKE"].traitsLine), flags: { eosGranted: "Carnivaleur" },
    description: grantedText("MOBILE STRIKE", [useLine("2 AP. Target the creature, press Use, move your token (the move provokes nothing), then confirm: a melee Strike against it, treated as flanked.")]) }),
  ability({ name: "Boastful Declaration", traits: boxTraits(BOOK.boxes["BOASTFUL DECLARATION"].traitsLine), flags: { eosGranted: "Demagogue" },
    description: grantedText("BOASTFUL DECLARATION", ["A reaction (Graham, 5 December 2026; printed \"Action 1 AP; Trigger …\").", offerLine("when a Strike deals you HP damage: your reaction. The creatures you have targeted within 30 feet (the attacker, if you have targeted none) each make a Will save against your Perform DC, +4 for each target after the first. Critical: advantage on its next attack. Failure: disadvantage on its next attack. Fumble: disadvantage on all attacks until the end of its next turn.")]) }),
  ability({ name: "Inspiring Tale", traits: "", flags: { eosGranted: "Demagogue" },
    description: grantedText("INSPIRING TALE", [useLine("Inspire Courage as an innate spell, cast at your level's PP (Graham, 1 and 5 December 2026); it spends your Signature Act's use and is refocused with it. Not magical: damage asks no Spell Concentration check for it (Graham, 5 December 2026; TRG Prime 3.721.21).")]) }),
  ability({ name: "Reactive Rage", traits: boxTraits(BOOK.boxes["REACTIVE RAGE"].traitsLine), flags: { eosGranted: "Furious Rager" },
    description: grantedText("REACTIVE RAGE", [offerLine("when a Strike deals you HP damage and you are neither fatigued nor raging: your reaction for a Mental Focus check against your Level DC. Trained, as Invoke Rage is: it needs at least 1 rank in Mental Focus (Graham, 5 December 2026). Critical: you rage with +3 in place of +2. Success or Partial: you rage. Failure: you do not. Fumble: you rage at once, Confused, as the core's fumbled Invoke Rage.")]) }),
  ability({ name: "Iron Veil", traits: boxTraits(BOOK.boxes["IRON VEIL"].traitsLine), flags: { eosGranted: "Iron Veil Disciple" },
    description: grantedText("IRON VEIL", [useLine("enter the stance at 0 AP (otherwise by the core's stance rules): +1 class to Reflex saves and to DB.")]) }),
  ability({ name: "Silent Flow", traits: boxTraits(BOOK.boxes["SILENT FLOW"].traitsLine), flags: { eosGranted: "Iron Veil Disciple" },
    description: grantedText("SILENT FLOW", [offerLine("in Iron Veil, in an encounter, on a critical Athletics, Acrobatics or Perception check: a 5-foot Step at 0 AP. Asked too when the GM sets the check's DC after the roll (TRG Prime 3.721.21).")]) }),
  ability({ name: "Invoke Mindless Rage", traits: boxTraits(mindless.traitsLine), flags: { eosGranted: "Mindless Rager" },
    description: `${md([`**Invoke Mindless Rage** (${boxTraits(mindless.traitsLine)})`, ...mindless.text].join("\n\n"))}\n${applied([
      useLine("a Mental Focus check against your Level DC. Trained, as Invoke Rage is: it needs at least 1 rank in Mental Focus (Graham, 5 December 2026). Heroic 1 AP, Critical 2 AP, Success 3 AP: you rage. Failure (and Partial): 3 AP, no rage. Fumble: 3 AP, you rage, with −1 more DB for the first round."),
      autoLine("the core's rage, begun Confused, with Mindless Rage's figures over it: +3 circumstance to Athletics, Fortitude and Will saves and Strength attacks, −3 DB, temporary HP of your class bonus × 25, immune to Stunned; Defence actions, Concentrate actions without the Rage trait, spells and Revoke Rage are refused. It lasts its minute.")
    ])}` })
];

/** "Existing Feats": the core archetypes the Echoes classes may take. */
export const existingArchetypeAccess = () => Object.fromEntries(Object.entries(BOOK.existing).filter(([, names]) => names.length).map(([cls, names]) => [cls, [...names]]));

export { BOOK as BOOK_B8, nameOf as archetypeName };
