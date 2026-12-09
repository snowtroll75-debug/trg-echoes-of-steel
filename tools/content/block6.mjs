/**
 * Echoes of Steel — Block 6 content: the racial feats (Chapter 5), and the
 * spells they grant that the core does not have.
 *
 * Text is cut from the rulebook V1.5 by extract-book-block6.py
 * (book-text-block6.json); the three core spells a feat changes are copied
 * from the core by extract-core-block6.mjs (core-spells-block6.json).
 * Nothing here retypes a rule. Each item carries the book's words first, then
 * what the module does with them.
 *
 * AS RULED BY GRAHAM, 4 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK6.md).
 */
import fs from "node:fs";
import { feat, spell, conditional, changesEffect, noteEffect, racialSkillEffect, resistanceEffect, stableId } from "./builders.mjs";
import { md } from "./markdown.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block6.json", import.meta.url), "utf8"));
const CORE = JSON.parse(fs.readFileSync(new URL("./core-spells-block6.json", import.meta.url), "utf8"));

/** The races and lines a feat's printed trait line can name. */
export const RACE_WORDS = Object.freeze({
  ASTORIATH: "Astoriath", DRAZHKARIN: "Drazhkarin", KYRAXI: "Kyraxi", MINOTH: "Minoth", MITHGARIM: "Mithgarim",
  ELF: "Elf", DWARF: "Dwarf", ORC: "Orc", GNOME: "Gnome", HUMAN: "Human", SERAPHEL: "Seraphel"
});

const SMALL = new Set(["of", "the", "and"]);
/** "DRILL SERGEANT'S ROAR" → "Drill Sergeant's Roar"; "VOKH-TAR'S DIRECTIVE" → "Vokh-Tar's Directive". */
export function featTitle(printed) {
  return String(printed).toLowerCase().split(" ").map((w, i) => {
    if (i > 0 && SMALL.has(w)) return w;
    return w.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("-");
  }).join(" ");
}

/** The printed trait line less its race words, as the system's comma list. */
export function featTraits(line) {
  return String(line ?? "").split(/\s+/).filter((w) => w && !RACE_WORDS[w])
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ");
}

/** The races a printed trait line names. */
export function featRaces(line) {
  return String(line ?? "").split(/\s+/).filter((w) => RACE_WORDS[w]).map((w) => RACE_WORDS[w]);
}

/**
 * The names the module gives (printed names, title-cased, except where noted).
 * "SUBROUTINE OVERRRIDE" is printed with three r's (audit's printing notes).
 */
export const NAME_FIXES = Object.freeze({ "SUBROUTINE OVERRRIDE": "Subroutine Override" });

/**
 * Formation Fighter's corrected sentence (Graham, 4 December 2026, R6-Q14). The printed one is cut short:
 * "When adjacent to an ally who, you gain …".
 */
export const FORMATION_FIGHTER_TEXT = "When adjacent to an ally, you gain a +1-circumstance bonus to your AB & DB. This bonus does not stack with multiple adjacent allies.";

/** The prerequisite as the item carries it: printed, less a trailing full stop the parser would trip on. */
export const cleanPrerequisite = (p) => String(p ?? "").trim().replace(/\.$/, "").trim();

const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

function featText(printed, extra) {
  const b = BOOK.feats[printed];
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  if (b.prerequisites) parts.push(`**Prerequisites** ${b.prerequisites}`);
  const body = printed === "FORMATION FIGHTER" ? [FORMATION_FIGHTER_TEXT] : b.text;
  parts.push(...body);
  const corrected = printed === "FORMATION FIGHTER" ? ["The rule text above is Graham's correction of 4 December 2026; the book's sentence is cut short (\"adjacent to an ally who,\")."] : [];
  return `${md(parts.join("\n\n"))}\n${applied([...corrected, ...extra])}`;
}

const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);
const change = (label, changes, body, flags = {}) => (id, n) => changesEffect(id, `${n}: ${label}`, changes, body, flags);
const declare = (label, body, flags) => (id, n) => changesEffect(id, `${n}: ${label}`, [], body, flags);
const add = (key, value) => ({ key, mode: 2, value: String(value), priority: 20 });
const racialSkills = (skills, value) => (id, n) => racialSkillEffect(id, n, skills, value);
const auto = (label, scope, when, extra = {}) => conditional({ kind: "advantage", label, scope, auto: true, when, ...extra });
const tickAdv = (label, scope, when) => conditional({ kind: "advantage", label, scope, auto: false, when });
const mod = (label, value, type, scope, when, isAuto = true) => conditional({ kind: "modifier", value, type, label, scope, auto: isAuto, when });

/**
 * One racial feat. `spec`:
 *   races     overrides the races the trait line names (the Lightwoven line names none);
 *   extra     the "In Foundry" lines;
 *   flags, effects, usesPerDay, grantedSpells, grantedAbilities as the builder takes them.
 */
function racial(printed, spec = {}) {
  const b = BOOK.feats[printed];
  if (!b) throw new Error(`No racial feat "${printed}" in the book text.`);
  const name = NAME_FIXES[printed] ?? featTitle(printed);
  const races = spec.races ?? featRaces(b.traitsLine);
  if (!races.length) throw new Error(`${name}: no race`);
  return feat({
    name,
    category: "Racial",
    prerequisites: cleanPrerequisite(b.prerequisites),
    traits: spec.traits ?? featTraits(b.traitsLine),
    sourceRace: races.join(", "),
    usesPerDay: spec.usesPerDay ?? "",
    grantedSpells: spec.grantedSpells ?? "",
    grantedAbilities: spec.grantedAbilities ?? "",
    description: featText(printed, spec.extra ?? []),
    flags: { eosRacialFeat: true, ...(spec.flags ?? {}) },
    effects: spec.effects ?? []
  });
}

/** An innate grant: the Focus trait (`grantInnate`), or so many uses a day (`grantedSpellUses`). */
const innateFocus = (spell) => ({ grantedSpells: spell, flags: { grantInnate: true } });
const innatePerDay = (spell, uses) => ({ grantedSpells: spell, flags: { grantInnate: true, grantedSpellUses: { [spell]: String(uses) } } });
const withFlags = (base, more) => ({ ...base, flags: { ...(base.flags ?? {}), ...more } });

/** "+N to your racial specialist skills" (R6-Q4: every one the race and heritage granted). Applied when the feat is added. */
const scholarFlags = (value) => ({ eosScholar: { value } });

const SAVE_KEYS = ["fortitude", "reflex", "will"];

/* ------------------------------------------------------------------ */
/* The feats                                                            */
/* ------------------------------------------------------------------ */

export const FEATS_B6 = [
  // ---- Astoriath ----
  racial("AKINDRI SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Occultism and Nature.", "When the feat is added: +1 racial to every specialist skill your race and heritage granted (Graham, 4 December 2026: every one)."],
    effects: [racialSkills(["Occultism", "Nature"], 1)], flags: scholarFlags(1)
  }),
  racial("BODACHI SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Culture and Nature.", "When the feat is added: +1 racial to every specialist skill your race and heritage granted."],
    effects: [racialSkills(["Culture", "Nature"], 1)], flags: scholarFlags(1)
  }),
  racial("NUMARI SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Culture and Religion.", "When the feat is added: +1 racial to every specialist skill your race and heritage granted.", "No heritage is printed as a prerequisite, so any Astoriath may take it."],
    effects: [racialSkills(["Culture", "Religion"], 1)], flags: scholarFlags(1)
  }),
  racial("UNDGAR SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Culture and Planes.", "When the feat is added: +1 racial to every specialist skill your race and heritage granted.", "No heritage is printed as a prerequisite, so any Astoriath may take it."],
    effects: [racialSkills(["Culture", "Planes"], 1)], flags: scholarFlags(1)
  }),
  racial("ANCIENT BLOODLINE", {
    usesPerDay: "1",
    extra: ["Use (once a day): advantage on your next skill check. With Celestial Bloodline the Use also offers an attack check or a saving throw, and with Godly Bloodline a critical injury roll when you score a critical; each of those feats adds a use."]
  }),
  racial("CELESTIAL BLOODLINE", { extra: ["Applied automatically: one more daily use of Ancient Bloodline, and its Use offers an attack check or a saving throw."] }),
  racial("GODLY BLOODLINE", { extra: ["Applied automatically: one more daily use of Ancient Bloodline, and its Use offers a critical injury roll: the next critical you score is rolled with advantage (Graham: \"When you inflict a critical not receive\")."] }),
  racial("CELESTIAL FORTITUDE", {
    extra: ["Applied automatically: +2 racial on saving throws against disease and poison effects, and resistance to poison."],
    flags: { conditionals: [mod("Celestial Fortitude", 2, "racial", "Saving throws against disease and poison", { checkTypes: ["save"], traits: ["disease", "poison"] })] },
    effects: [(id, n) => resistanceEffect(id, n, "poison")]
  }),
  racial("CELESTIAL INSIGHT", {
    extra: ["Offered as a tick box on Recall Knowledge: advantage when the subject is ancient history or theology."],
    flags: { conditionals: [tickAdv("Celestial Insight", "Recall Knowledge about ancient history or theology", { checkTypes: ["skill"], actions: ["recallKnowledge"] })] }
  }),
  racial("CELESTIAL NAVIGATOR", {
    extra: ["Applied automatically: advantage on Sense Direction (Survival) checks.", "Prerequisite: Akindri or Bodachi heritage (Graham: \"either or\")."],
    flags: { conditionals: [auto("Celestial Navigator", "Sense Direction (Survival) checks", { checkTypes: ["skill"], subjects: ["survival"], actions: ["senseDirection"] })] }
  }),
  racial("CELESTIAL RESONANCE", { ...innatePerDay("Cure (Celestial Resonance)", 1), extra: ["Granted: Cure (Celestial Resonance), an innate spell once a day: the 3 AP option only, verbal only."] }),
  racial("HARMONIOUS AURA", {
    extra: ["Applied automatically: allies within 15 feet of you gain +1 status on saving throws, while they can see you (not while they are Blinded or you are Invisible; anything subtler is the GM's)."],
    flags: { auras: [{ kind: "ally", radius: 15, mustSee: true, text: "Allies within 15 feet who can see you: +1 status on saving throws.", allyEffect: { changes: SAVE_KEYS.map((s) => ({ key: `system.combat.saves.${s}.status`, value: "1", type: "add" })) } }] }
  }),
  racial("IMPERIAL COMMAND", {
    extra: ["Applied automatically: advantage on Command (Diplomacy) checks."],
    flags: { conditionals: [auto("Imperial Command", "Command (Diplomacy) checks", { checkTypes: ["skill"], subjects: ["diplomacy"], actions: ["command"] })] }
  }),
  racial("IMPERIAL GRACE", {
    extra: ["Applied automatically: on Command, doubling the number of targets raises the DC by 1, not 2."],
    effects: [declare("Command's price", "Doubling Command's targets costs +1 DC, not +2.", { tradeoffWaivers: [{ actions: ["command"], option: "doubleTargets", dc: 1, label: "Imperial Grace" }] })]
  }),
  racial("NOBLE DIPLOMACY", {
    extra: ["Applied automatically: advantage on Make an Impression and Request (Diplomacy) checks."],
    flags: { conditionals: [auto("Noble Diplomacy", "Make an Impression and Request (Diplomacy) checks", { checkTypes: ["skill"], subjects: ["diplomacy"], actions: ["makeAnImpression", "request"] })] }
  }),
  racial("NOBLE GRACE", {
    extra: ["Applied automatically: Make an Impression and Request offer additional targets, each at -1 (offered as +1 DC each, the same trade)."],
    effects: [declare("more targets", "Make an Impression and Request may affect more targets, each additional one at -1.", { tradeoffOptions: [{ actions: ["makeAnImpression", "request"], key: "nobleGraceTarget", label: "An additional target (Noble Grace)", dc: 1, repeatable: true, effect: { kind: "extra", noun: "target" } }] })]
  }),
  racial("REGAL BEARING", {
    extra: ["Applied automatically: +1 racial to Charisma."],
    effects: [change("Charisma", [add("system.attributes.charisma.racial", 1)], "+1 racial to Charisma.")]
  }),
  racial("REGAL DEFENCE", {
    extra: ["Offered on screen: when an attack against you carries a circumstance bonus for flanking you, you may make a Strike against the attacker with your reaction.", "Applied automatically: once your first turn of a combat has started, being Flat-Footed no longer stops your reactions (Confused, Full Defence and the like still do)."],
    effects: [declare("reactions while flat-footed", "You may use reactions while flat-footed once you have acted in the combat.", { flatFootedReactions: { label: "Regal Defence" } })]
  }),
  racial("LUMINOUS RECOVERY", {
    extra: ["Applied by the module: at each daily preparation, your first Power Recovery (Meditation) check of the day is made with advantage."]
  }),
  racial("MAGIC CONDUIT", {
    extra: ["Offered on the Casting Conditions prompt for a 1 or 2 AP spell: spend 1 more AP (or 2 more on a 1 AP spell) for +1 racial per AP on the Spell Casting check (taken off its DC). Never more than 3 AP; in an encounter only; the AP cannot carry into the next round."]
  }),
  racial("SENSE OF THE HUNTER", { ...innatePerDay("Hunters Spirit", 1), extra: ["Granted: Hunters Spirit, an innate spell, once a day."] }),
  racial("SHIELD OF DIVINITY", { ...innatePerDay("Shield Of Faith", 1), extra: ["Granted: Shield of Faith, an innate spell, once a day."] }),
  racial("SWORD OF DIVINITY", { ...innatePerDay("Divine Favour", 1), extra: ["Granted: Divine Favour, an innate spell, once a day."] }),
  racial("WISDOM OF THE ANCIENTS", {
    usesPerDay: "1",
    extra: ["Use (once a day): choose any Insight spell whose PP is less than your level. After 10 minutes you roll Meditation against the DC a Cast a Spell check for it would need; on a Success or better it is cast as an innate spell, otherwise nothing is cast. Either way the use is spent (Graham, 4 December 2026).", "Prerequisite: Akindri or Bodachi heritage (\"either or\")."]
  }),
  racial("LIGHTWOVEN", {
    races: ["Astoriath", "Human"],
    ...innateFocus("Bless"),
    grantedAbilities: "Nightvision",
    extra: ["Applied automatically: the Good aligned trait and Nightvision; Bless as an innate spell with the Focus trait. Opens the Lightwoven feats.", "1st level only, and not with Seraphel (Graham, 4 December 2026)."],
    effects: [change("Good", [add("system.details.traits", ", good")], "The Good aligned trait.")]
  }),
  racial("SERAPHEL", {
    races: ["Astoriath", "Human"],
    ...innateFocus("Sanctuary"),
    grantedAbilities: "Nightvision",
    extra: ["Applied automatically: the Good aligned trait and Nightvision; Sanctuary as an innate spell with the Focus trait. Opens the Seraphel feats.", "1st level only, and not with Lightwoven."],
    effects: [change("Good", [add("system.details.traits", ", good")], "The Good aligned trait.")]
  }),

  // ---- The Lightwoven and Seraphel line ----
  racial("DAWN'S TOUCH", { races: ["Lightwoven"], ...innateFocus("Stabilise"), extra: ["Granted: Stabilise as an innate spell with the Focus trait."] }),
  racial("DIVINE SPARK", { races: ["Lightwoven", "Seraphel"], extra: ["When the feat is added (or with Use): choose an ability score; it gains +1 racial."] }),
  racial("RADIANT AEGIS", {
    races: ["Lightwoven", "Seraphel"], ...innateFocus("Protection"),
    extra: ["Granted: Protection as an innate spell with the Focus trait.", "Cast on yourself, the module offers one adjacent ally to share it."]
  }),
  racial("BEACON OF HOPE", {
    races: ["Lightwoven"], ...withFlags(innateFocus("Heroism"), {
      auras: [{ kind: "ally", radius: 10, whileConscious: true, text: "Allies within 10 feet: +1 status on saving throws against fear, while you remain conscious.",
        allyEffect: { conditionals: [{ kind: "modifier", value: 1, type: "status", label: "Beacon of Hope", scope: "Saving throws against fear", auto: true, when: { checkTypes: ["save"], traits: ["fear"] } }] } }]
    }),
    extra: ["Granted: Heroism as an innate spell with the Focus trait.", "Applied automatically: allies within 10 feet gain +1 status on saving throws against fear while you are conscious."]
  }),
  racial("LIGHT INCARNATE", {
    races: ["Lightwoven"], ...innateFocus("Prayer"),
    extra: ["Granted: Prayer as an innate spell with the Focus trait.", "Applied by the module when that Prayer is cast: you shed light as the Light cantrip, and the allies in its radius gain Fast Healing 1, until the Prayer ends."]
  }),
  racial("WARDED FLESH", {
    races: ["Seraphel"], ...innateFocus("Resistance"),
    extra: ["Granted: Resistance as an innate spell with the Focus trait.", "Cast on an ally: you are asked whether to absorb half of the damage of the first attack it takes while the spell runs."]
  }),
  racial("RADIANT INTERCESSION", {
    races: ["Seraphel"], ...innateFocus("Shield Other"),
    extra: ["Granted: Shield Other as an innate spell with the Focus trait (rulebook V1.5).", "Offered on screen: when a melee attack against an adjacent ally is rolled, spend a Conviction point to make the attacker reroll (the second roll stands). No reaction is spent; none is printed."]
  }),
  racial("ANGELIC RETRIBUTION", {
    races: ["Seraphel"], ...innateFocus("Searing Light"),
    extra: ["Granted: Searing Light as an innate spell with the Focus trait.", "Offered on screen: when Shield Other moves damage onto you, spend your reaction for 1d6 per 2 levels essence damage to the attacker (basic Fortitude against your innate DC)."]
  }),
  racial("SERAPHIC ASCENDANCE", {
    races: ["Seraphel"], ...innateFocus("Fly"),
    extra: ["Granted: Fly as an innate spell with the Focus trait.", "Applied by the module when that Fly is cast on you: immunity to Frightened until it ends."]
  }),

  // ---- Mithgarim ----
  racial("MITHGARIM SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Culture and Nature.", "When the feat is added: +1 racial to every specialist skill your race and heritage granted."],
    effects: [racialSkills(["Culture", "Nature"], 1)], flags: scholarFlags(1)
  }),
  racial("CALL OF THE WILD", { usesPerDay: "1", extra: ["Use (once a day): a card for the GM. An animal native to the area answers (none within a mile: no use is spent); the GM places it."] }),
  racial("CRAG JUMPER", {
    extra: ["Applied automatically: + your Strength on High Jump and Long Jump checks (lowering the DC by your Strength is the same arithmetic)."],
    flags: { conditionals: [conditional({ kind: "modifier", valueFrom: "strength", type: "untyped", label: "Crag Jumper", scope: "High Jump and Long Jump (Athletics)", auto: true, when: { checkTypes: ["skill"], actions: ["highJump", "longJump"] } })] }
  }),
  racial("DUNE STRIDER", {
    extra: ["Toggle: switch on \"In the desert\" on your Effects: +5 feet land speed.", "By hand: you ignore natural difficult terrain in deserts.", "Prerequisite: Bodachi or Sundrathar heritage (\"either or\")."],
    effects: [(id, n) => ({ ...changesEffect(id, `${n}: In the desert`, [], "+5 feet land speed while moving in a desert.", { statBonuses: [{ target: "speed", type: "race", value: 5, label: "Dune Strider" }] }), disabled: true })]
  }),
  racial("FROST WALKER", {
    extra: ["Toggle: switch on \"In tundra or snow\" on your Effects: +5 feet land speed.", "By hand: you ignore natural difficult terrain in tundra and snow.", "Prerequisite: Akindri or Tundaroth heritage (\"either or\")."],
    effects: [(id, n) => ({ ...changesEffect(id, `${n}: In tundra or snow`, [], "+5 feet land speed while moving in tundra or snow.", { statBonuses: [{ target: "speed", type: "race", value: 5, label: "Frost Walker" }] }), disabled: true })]
  }),
  racial("SAND VEIL", { ...innatePerDay("Concealing Terrain (Sand Veil)", 3), extra: ["Granted: Concealing Terrain (Sand Veil), an innate spell three times a day: yourself only; a desert or similar is the GM's.", "Prerequisite: Bodachi or Sundrathar heritage (\"either or\")."] }),
  racial("ECHOES OF THE EARTH", { grantedAbilities: "Tremorsense", extra: ["Granted: Tremorsense."] }),
  racial("ECHOES OF THE GIANTS", { usesPerDay: "1", extra: ["Use (once a day): choose an attack roll, a skill check or a saving throw; the next one is made with advantage."] }),
  racial("GIANT'S ENDURANCE", {
    extra: ["Applied automatically: + your class bonus on saving throws against fatigue effects (offered as a tick box on other saves).", "By hand: on an Exhaustion check (which opens no dialog), give your class bonus as its Situational modifier."],
    flags: { conditionals: [
      conditional({ kind: "modifier", valueFrom: "classBonus", type: "untyped", label: "Giant's Endurance", scope: "Saving throws against fatigue", auto: true, when: { checkTypes: ["save"], traits: ["fatigue", "fatigued"] } }),
      conditional({ kind: "modifier", valueFrom: "classBonus", type: "untyped", label: "Giant's Endurance", scope: "A saving throw against fatigue — tick if this roll is one", auto: false, when: { checkTypes: ["save"], not: { traits: ["fatigue", "fatigued"] } } })
    ] },
    effects: [note("exhaustion", "Add your class bonus to Exhaustion checks (by hand: the Situational modifier).")]
  }),
  racial("TITAN'S GRIP", {
    extra: ["Applied automatically, relative to your size: a weapon two sizes larger than you (Gargantuan, for a Large Mithgarim) can be held in two hands, at -2 to attack.", "Use: choose a weapon one size larger than you (Huge, for a Mithgarim) to hold in one hand, at -2 to attack; press again to go back to two hands, with no penalty."],
    effects: [declare("oversized grip", "Weapons one size larger in one hand, or two sizes larger in two, at -2 to attack.", { oversizedGrip: { penalty: 2, label: "Titan's Grip" } })]
  }),
  racial("GIANT'S REACH", { extra: ["Applied automatically: a Huge weapon you attack with has the Reach trait for that Strike."] }),
  racial("MIGHTY THROW", { extra: ["Applied automatically: a thrown attack's range increments are doubled."] }),
  racial("JUNGLES PATH", { ...innatePerDay("Pass Without Trace", 1), extra: ["Granted: Pass Without Trace, an innate spell, once a day."] }),
  racial("NATURE'S WARD", { ...innateFocus("Barkskin"), extra: ["Granted: Barkskin as an innate spell with the Focus trait."] }),
  racial("WILDERNESS CLOAK", { ...innatePerDay("Concealing Terrain", 1), extra: ["Granted: Concealing Terrain, an innate spell, once a day."] }),
  racial("ROCKBINDER", { ...innatePerDay("Entangle (Rockbinder)", 1), extra: ["Granted: Entangle (Rockbinder), an innate spell once a day: grasping stones and earth, catching only creatures touching the ground."] }),
  racial("VOICE OF THE WILD", { extra: ["By hand: you converse with animals as if under Speak with Animals, at all times."], effects: [note("animals", "You can converse with animals as if using Speak with Animals.")] }),
  racial("MOUNTAIN RESILIENCE", {
    extra: ["Applied automatically: resistance to mundane (non-magical) damage (Graham, R6-Q12 (a))."],
    effects: [(id, n) => resistanceEffect(id, n, "mundane")]
  }),
  racial("RAPID REGROWTH", {
    extra: ["Offered as a tick box: +2 racial on Fatigue Recovery checks and checks to recover from injury.", "By hand: 50% more HP from rest in a natural, outdoor place."],
    flags: { conditionals: [mod("Rapid Regrowth", 2, "racial", "Fatigue Recovery checks, or checks to recover from injury", { checkTypes: ["skill", "flat", "save"] }, false)] },
    effects: [note("rest outdoors", "HP recovery from resting in a natural, outdoor environment is 50% higher. This does not lower the flat check to stop bleeding.")]
  }),
  racial("ROOTED STANCE", {
    extra: ["Applied automatically: the DC to Grapple, Shove or Trip you is 2 higher.", "Offered as a tick box: +2 racial on saving throws against effects that hamper your movement."],
    flags: {
      defenceDC: [
        { dc: "fortitudeDC", value: 2, type: "race", label: "Rooted Stance", when: { actions: ["grappleAttack", "shoveAttack", "tripAttack"] } },
        { dc: "skillDC:acrobatics", value: 2, type: "race", label: "Rooted Stance", when: { actions: ["tripAttack"] } }
      ],
      conditionals: [mod("Rooted Stance", 2, "racial", "Saving throws against effects that hamper your movement", { checkTypes: ["save"] }, false)]
    }
  }),
  racial("STONE'S EMBRACE", { usesPerDay: "1", extra: ["Applied by the module, once a day: the first time you drop below half your HP, you gain temporary HP equal to twice your level."] }),

  // ---- Drazhkarin ----
  racial("DRAZHKARIN SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Diplomacy and Intimidate.", "When the feat is added: +2 racial to every specialist skill your race and heritage granted."],
    effects: [racialSkills(["Diplomacy", "Intimidate"], 1)], flags: scholarFlags(2)
  }),
  racial("BEASTBOND DISCIPLINE", { extra: ["Use (1 AP, Focus): target your animal companion or mount; its next attack or skill check before the end of its next turn gains +2 circumstance."] }),
  racial("DRILL SERGEANT'S ROAR", { extra: ["Use (1 AP, Focus): enemies within 20 feet make a Will save against your Intimidate DC. Failure (and Partial): -1 circumstance on all checks until the end of their next turn; Fumble: -2. Critical and Success: unaffected (Graham: where no entry is printed, a Critical reads as Success and a Partial as Failure)."] }),
  racial("FORMATION FIGHTER", { extra: ["Applied by the module: +1 circumstance to your attack checks and DB while an ally stands adjacent to you (once, however many)."] }),
  racial("IRON MARCH", { extra: ["By hand: terrain is one step less difficult for you in medium or heavy armour."], effects: [note("terrain", "All terrain is one step less difficult for you while wearing medium or heavy armour.")] }),
  racial("MARTIAL ARCHITECT", { extra: ["Use: after 10 minutes, mark up to three 20 × 20 ft Tactical Grounds on the map (a drawing will do). When the next encounter begins, your allies get a tick box on their attack rolls in round 1: +1 while standing in one."] }),
  racial("PUNITIVE PRECISION", {
    extra: ["Offered as a tick box on your damage rolls: +1 base damage when the target is suffering a condition."],
    flags: { conditionals: [mod("Punitive Precision", 1, "untyped", "The target is suffering a condition (fear, prone, restrained …)", { checkTypes: ["damage"] }, false)] }
  }),
  racial("SMOKE WALKER", { extra: ["By hand: smoke, fog and magical obscuration do not conceal from you for Stealth checks or targeting."], effects: [note("smoke", "You are not affected by the concealment penalties of smoke, fog or magical obscuration for Stealth checks or targeting enemies.")] }),
  racial("SUBJUGATOR'S GRIP", {
    extra: ["Offered as a tick box on Grapple: +2 racial against a creature under a fear effect."],
    flags: { conditionals: [mod("Subjugator's Grip", 2, "racial", "Grappling a creature affected by a fear effect", { actions: ["grappleAttack"] }, false)] }
  }),
  racial("VOKH-TAR'S DIRECTIVE", { extra: ["Applied by the module: when you cast Battle Calls you choose one affected ally, whose next move is armed as a free 5-foot step until the end of its next turn."] }),
  racial("WILL OF STEEL", { extra: ["Offered on screen: after a failed saving throw against a charm, fear or emotion effect, spend a Conviction point to reroll with advantage."] }),

  // ---- Kyraxi ----
  racial("ADAPTIVE CAMOUFLAGE", {
    extra: ["Offered as a tick box on Stealth: +2 more racial while you have concealment (your Phantomline +2 becomes +4)."],
    flags: { conditionals: [mod("Adaptive Camouflage", 2, "racial", "You are benefiting from concealment", { checkTypes: ["skill"], subjects: ["stealth"] }, false)] }
  }),
  racial("ARCHIVE ACCESS", {
    extra: ["Offered as a tick box on your checks: +2 racial when the check relates to constructs."],
    flags: { conditionals: [mod("Archive Access", 2, "racial", "Checks related to constructs", { checkTypes: ["skill", "specialist"] }, false)] }
  }),
  racial("ARMOURED GRACE", {
    extra: ["Applied automatically: your armour check penalty is 1 lower while you wear medium or heavy armour (once, Graham)."],
    effects: [declare("ACP", "-1 armour check penalty in medium or heavy armour.", { acpReduction: { amount: 1, categories: ["medium", "heavy"], label: "Armoured Grace" } })]
  }),
  racial("CONSTRUCTED RESILIENCE", {
    extra: ["Applied automatically: your natural Base DR rises by 1 (Reinforced Frame's 1 becomes 2)."],
    effects: [(id, n) => changesEffect(id, `${n}: Base DR +1`, [{ key: "system.combat.naturalArmourBase.natural", mode: 2, value: "1", priority: 30 }], "Natural Base DR +1.")]
  }),
  racial("GUNFORGE RESONANCE", { usesPerDay: "1", extra: ["Applied automatically: a full reload of a firearm you wield costs 1 AP less (never less than 1). Not half a reload.", "By hand: once a day, pass one Fumble DC check with a firearm without rolling. Spend the use on this entry and ignore the fumble check."] }),
  racial("HEAVYFRAME MOMENTUM", {
    extra: ["Offered as a tick box on melee attacks: +1 circumstance after moving 10 feet or more in a straight line, not on a Charge."],
    flags: { conditionals: [mod("Heavyframe Momentum", 1, "circumstance", "You moved 10 feet or more in a straight line first (not a Charge)", { checkTypes: ["attack"], attackModes: ["melee"] }, false)] }
  }),
  racial("OATHLOCKED PROTOCOL", { extra: ["Applied by the module: +1 DB while you carry a Sanctuary effect."] }),
  racial("OVERCRANK", { extra: ["Use (1 AP): +10 feet speed for 1 minute, then -5 feet for 10 minutes; not again until that recharge ends (Graham)."] }),
  racial("PULSE CONDUCTION", { extra: ["Applied by the module: after you take electricity damage, the next spell with the Electricity trait you cast before the end of your next turn deals +2 damage per die."] }),
  racial("SUBROUTINE OVERRRIDE", { extra: ["Offered on screen: after a failed saving throw, spend a Conviction point to reroll. If the reroll succeeds, you cannot take reactions until the end of your next turn."] }),

  // ---- Minoth ----
  racial("MINOTH SCHOLAR", {
    extra: ["Applied automatically: +1 racial to Culture and Mental Focus.", "When the feat is added: +2 racial to every specialist skill your race and heritage granted."],
    effects: [racialSkills(["Culture", "Mental Focus"], 1)], flags: scholarFlags(2)
  }),
  racial("ANCESTRAL WISDOM", {
    extra: ["Offered as a tick box on Recall Knowledge: +2 racial when it concerns your ancestors and history."],
    flags: { conditionals: [mod("Ancestral Wisdom", 2, "racial", "Recall Knowledge about your ancestors and history", { checkTypes: ["skill"], actions: ["recallKnowledge"] }, false)] }
  }),
  racial("EPHEMERAL ECHO", { usesPerDay: "1", extra: ["Use (once a day): a card for the GM, who gives the insight."] }),
  racial("HONOURABLE HERITAGE", {
    extra: ["Offered as a tick box on Charisma-based skill checks: +2 racial with honourable individuals or situations."],
    flags: { conditionals: [mod("Honourable Heritage", 2, "racial", "Dealing with honourable individuals or situations", { checkTypes: ["skill"], subjects: ["deception", "diplomacy", "intimidate", "perform"] }, false)] }
  }),
  racial("HONOURABLE LEGACY", { usesPerDay: "3", extra: ["Use (1 AP, three times a day): allies within 10 feet gain +2 circumstance on saving throws against fear until the start of your next turn (Graham)."] }),
  racial("MINOTH CHARGE", { extra: ["Applied automatically: on a Charge with your horns, the horns' extra base die is doubled (two dice), and you are flat-footed until the end of your next turn."] }),
  racial("MINOTH RESILIENCE", {
    extra: ["Applied automatically: +1 Hit Point per level, kept in step with your level; +1 racial on Fortitude saves."],
    effects: [change("Fortitude", [add("system.combat.saves.fortitude.racial", 1)], "+1 racial on Fortitude saving throws.")]
  }),
  racial("MINOTH VIGILANCE", {
    extra: ["Applied automatically: +1 racial to Perception, +10 to Initiative."],
    effects: [change("Perception and Initiative", [add("system.skills.perception.racial", 1), add("system.combat.initiative.other", 10)], "+1 racial to Perception; +10 to Initiative.")]
  }),
  racial("RESOLUTE MIND", {
    extra: ["Applied automatically: advantage on saving throws against effects with the Emotion or Fear trait (the book reads \"emotion of fear\")."],
    flags: { conditionals: [auto("Resolute Mind", "Saving throws against emotion or fear effects", { checkTypes: ["save"], traits: ["emotion", "fear"] })] }
  }),

  // ---- Core races ----
  racial("GUARDIAN'S ARROW", { extra: ["Offered on screen: when a creature within your bow's first range increment hits an ally you can see with a melee Strike, after its damage you may Strike it with a ready bow at -2, with your reaction."] }),
  racial("CLAN SHIELD DISCIPLINE", { extra: ["Offered on screen: when an adjacent ally carrying a shield is Shoved or Tripped, while you carry a shield and are not flat-footed, spend your reaction: the attempt takes -2 (the ally's DC is 2 higher)."] }),
  racial("ENGINEER'S INSTINCT", {
    extra: ["Offered as a tick box on Crafting and Search: +2 racial to find structural instability, mechanical defects or concealed weaknesses in constructed objects.", "By hand: the extra HP (half your level) when you Repair a mundane object."],
    flags: { conditionals: [mod("Engineer's Instinct", 2, "racial", "Identifying structural instability, mechanical defects or concealed weaknesses in constructed objects", { checkTypes: ["skill"], subjects: ["crafting", "perception"] }, false)] }
  }),
  racial("MASTER'S MEASURE", {
    extra: ["Offered as a tick box: +2 racial on checks to appraise or examine manufactured objects.", "By hand: the weakness, repair or technique you find."],
    flags: { conditionals: [mod("Master's Measure", 2, "racial", "Appraising or examining manufactured objects", { checkTypes: ["skill"] }, false)] }
  }),
  racial("WORK OF GENERATIONS", { extra: ["By hand: your Aid on a Crafting check gives 2 more; shared repair time 25% shorter."], effects: [note("crafting together", "Your Aid on Crafting gives +2 more; repairing together with a 5-rank crafter takes 25% less time.")] }),
  racial("INQUISITIVE MIND", {
    extra: ["Offered as a tick box: +2 racial on checks to work out how an unfamiliar mechanism, trap or device functions.", "By hand: the essential component you identify."],
    flags: { conditionals: [mod("Inquisitive Mind", 2, "racial", "Working out how an unfamiliar mechanical device, mundane trap or mechanism functions", { checkTypes: ["skill"] }, false)] }
  }),
  racial("EXPERIMENTAL RECOVERY", { extra: ["Offered on screen: after a failed Crafting or Thievery check, reroll with +1 circumstance; the new result stands. Spends the Focus use. Whether the device qualifies is yours to judge."] }),
  racial("MAKESHIFT GENIUS", { extra: ["Use (2 AP): a Crafting check against the DC the GM sets; the card gives the printed result. The tool itself is the GM's."] }),
  racial("MASTER OF THE UNEXPECTED", { extra: ["By hand: on a critical success to Repair or build a mundane mechanical device, choose one benefit for that project."], effects: [note("projects", "On a critical Crafting success to Repair or build a mundane mechanical device: 25% less time, 10% less material cost, or temporary HP (half your level) for the object.")] }),
  racial("BLOOD DEBT", { extra: ["Offered on screen: when an enemy you can see within 30 feet damages an ally, spend your reaction to designate it. Your first successful melee Strike against it before the end of your next turn deals +4 base damage. A new designation ends the old one."] }),
  racial("BREAK THEIR LINE", { extra: ["Use (2 AP, Flourish): target a creature adjacent to one of its allies; a melee Strike, and on a hit a free Shove at -2 (you need a free hand)."] }),
  racial("SIEGEBREAKER", { extra: ["By hand: against unattended objects, barricades, gates and structures, ignore 3 DR; a critical adds your Strength (minimum 1)."], effects: [note("structures", "Melee Strikes against unattended objects and structures ignore 3 DR; on a critical, +Strength damage (minimum 1).")] }),
  racial("WARHORN INSTINCT", { extra: ["Offered on screen when you critically hit with a melee Strike: choose an ally within 30 feet who can hear you. Before the end of its next turn: +2 circumstance on its next Demoralise against that creature, or +1 circumstance on its next melee attack against it. One is used, and both go."] })
];

/* ------------------------------------------------------------------ */
/* Spells: Searing Light, Shield Other, and the three changed copies    */
/* ------------------------------------------------------------------ */

const SP = BOOK.spells;
const spellLines = (name) => SP[name].filter((l) => !/^\*\*[A-Z' ]+ PP \d+\*\*$/.test(l));
function grimoireText(name, automation) {
  return `${md(spellLines(name).join("\n\n"))}\n${applied([`Rulebook V1.5, Chapter 9.`, automation])}`;
}

export const SPELLS_B6 = [
  spell({
    name: "Searing Light",
    description: grimoireText("Searing Light", "A spell attack: 4d8 essence damage, and 2d8 more essence against an undead target (+1d8 per +2 PP warp; by hand: one more 1d8 against undead for each warp)."),
    tradition: "divinity, verdant", category: "attack", ppCost: 6, castAP: 2,
    range: "60 feet", targets: "1 creature", baseDamage: "1d8",
    damage: { formula: "4d8", type: "essence", vsTrait: { traits: ["undead"], formula: "2d8", type: "essence" } },
    traits: "Attack, Essence, Invocation, Light", components: { somatic: true, verbal: true, material: false, focus: false },
    warps: [{ ppCost: 2, text: "increase the damage by 1d8, or by 2d8 against undead creatures", mods: { damageDice: "1d8" } }],
    flags: { eosSpell: "searingLight" }
  }),
  spell({
    name: "Shield Other",
    description: grimoireText("Shield Other", "Applied by the module: while the ward holds, half of each HP loss the target suffers after its defences (temporary HP included), rounded down, is taken from your HP directly. The ward ends when either of you dies, you fall unconscious, or the target moves beyond range. One ward each way."),
    tradition: "arcane, divinity", category: "utility", ppCost: 4, castAP: 2,
    range: "30 feet", targets: "1 willing creature other than you", duration: "1 minute (D)",
    traits: "Utility, Warding", components: { somatic: true, verbal: true, material: false, focus: false },
    warps: [
      { ppCost: 2, text: "increase the range by 30 feet (max 90 feet)", mods: {}, maxTimes: 2 },
      { ppCost: 4, text: "increase the duration to 10 minutes (select once)", mods: { durationText: "10 minutes" } }
    ],
    flags: { eosSpell: "shieldOther" }
  }),
  variant("Cure", "Celestial Resonance", (s) => {
    const three = (s.apOptions ?? []).find((o) => Number(o.ap) === 3);
    return {
      castAP: 3, range: three?.range ?? "", area: three?.area ?? "30-foot radius",
      apOptions: three ? [three] : [], effects: three?.effects ?? s.effects,
      components: { somatic: false, verbal: true, material: false, focus: false }
    };
  }, "Celestial Resonance: \"This acts as an innate Cure spell which uses only the 3 AP option … the components are purely verbal.\""),
  variant("Entangle", "Rockbinder", (s) => ({
    area: "all squares in a 20-foot-radius burst",
    effects: [...s.effects, { kind: "note", text: "Rockbinder: grasping stones and earth, not plants. It affects only creatures touching the ground." }]
  }), "Rockbinder: \"it only affects creatures that are touching the ground, and the effect resembles grasping stones and earth.\""),
  variant("Concealing Terrain", "Sand Veil", () => ({
    warps: [],
    effects: [...CORE["Concealing Terrain"].system.effects, { kind: "note", text: "Sand Veil: yourself only, and only in a desert or similar environment (GM discretion)." }]
  }), "Sand Veil: \"You can only effect yourself and the spell can only be used if you are in a desert or similar environment (GM discretion).\"")
];

/** A core spell copied with a feat's change (R6-Q6), named "Spell (Feat)". */
function variant(base, featName, change, quote) {
  const core = CORE[base];
  const s = core.system;
  const changed = change(s);
  const name = `${base} (${featName})`;
  return {
    _id: stableId(`spells:${name}`),
    name,
    img: core.img,
    type: "spell",
    system: {
      ...structuredClone(s),
      ...structuredClone(changed),
      innate: false, usesPerDay: "", bonusUses: 0, usesValue: 0, prepared: false,
      description: `${s.description}\n${applied([quote, `The core's ${base}, copied for ${featName} and granted only by it.`])}`
    },
    effects: [],
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { "trg-prime": { eosVariantOf: base, eosVariantFor: featName } },
    _stats: structuredClone(spell({ name: "_", description: "", tradition: "" })._stats)
  };
}

/** The Existing Feats list, as `registerFeatAccess` takes it: a bracket names heritages; "(EA)" and "(or lass)" are the name's. */
export function existingFeatAccess(access = BOOK.existing) {
  const out = {};
  for (const [race, list] of Object.entries(access)) {
    out[race] = list.map((entry) => {
      const m = String(entry).match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      // THE CORE'S NAME: Minoth's list prints "Big Menacing Fella" without the bracket.
      if (!m) return { name: /^big menacing fella$/i.test(entry.trim()) ? "Big Menacing Fella (or Lass)" : entry.trim(), heritages: [] };
      if (/^(EA|or lass)$/i.test(m[2].trim())) return { name: /^or lass$/i.test(m[2].trim()) ? `${m[1].trim()} (or Lass)` : m[1].trim(), heritages: [] };
      if (/^big menacing fella$/i.test(m[1].trim())) return { name: "Big Menacing Fella (or Lass)", heritages: [] };
      return { name: m[1].trim(), heritages: m[2].split(/\s*&\s*|\s+and\s+/).map((h) => h.trim()).filter(Boolean) };
    });
  }
  return out;
}

export { BOOK as BOOK_B6 };
