/**
 * Echoes of Steel — Block 7b content: the class feats of the core's
 * archetypes (Aegis, Armour Master, Cavalier, Vanguard, Archer), Chapter 5,
 * and the general feat Strongbow, Forceful Shot's prerequisite.
 *
 * Text is cut from the rulebook V1.5: the class feats by extract-book-block7.py
 * (book-text-block7.json), Strongbow and the Legendary Defender text box by
 * extract-book-block7b.py (book-text-block7b.json). Nothing here retypes a
 * rule; each item carries the book's words, then what the module does.
 *
 * AS RULED BY GRAHAM, 4 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md, "Block 7b"):
 *   Q1 "Armour Master" is one trait; "CONCCENTRATE" is Concentrate;
 *   Q2 Strongbow's prerequisite is Str 3 (printed "Strength 15"), built now;
 *   Q3 Legendary Defender is the text box under Aegis of Legend;
 *   Q4 the stances are entered by the core's stance rules;
 *   Q5 Bulwark Stance's "Shield CR" is the shield's DR;
 *   Q6 to Q10 as recorded there. The core seams are TRG Prime 3.721.16's (D51 to D61).
 */
import fs from "node:fs";
import { feat, conditional, changesEffect, noteEffect } from "./builders.mjs";
import { md } from "./markdown.mjs";
import { featTitle, cleanPrerequisite } from "./block6.mjs";

const BOOK = JSON.parse(fs.readFileSync(new URL("./book-text-block7.json", import.meta.url), "utf8"));
const EXTRA = JSON.parse(fs.readFileSync(new URL("./book-text-block7b.json", import.meta.url), "utf8"));

/** Block 7b: the 26 feats of the core's archetypes (Q1). */
export const SCOPE_7B = Object.freeze([
  "SHIELDED INTERPOSE", "BULWARK STANCE", "REACTIVE BASH", "RESOLUTE WARD", "AEGIS OF LEGEND",
  "PLATE REBOUND", "EVASIVE LAYERING", "IRONWALL STANCE", "HARDENED BY EXPERIENCE", "INTEGRATED ARMOURIST", "FORTRESS ADVANCE", "STEELSHROUD VITALITY",
  "KNIGHT'S CHALLENGE", "DEFENDER'S BOND", "HAMMERING CHARGE", "VALOR STANCE", "RIDE LIKE THE WIND", "KNIGHT'S RALLY",
  "ADAPTIVE GREAT WEAPON", "ENCIRCLED GUARD", "IRON CROSSGUARD", "CRUSHING LEVERAGE", "SWEEPING REPRISAL", "WEIGHT BEHIND THE BLOW", "EYE OF THE STORM",
  "FORCEFUL SHOT"
]);

/** The trait words of a printed line read as one (Q1), and a misprint corrected. */
const JOINED = Object.freeze({ "ARMOUR MASTER": "Armour Master", "AEGIS CLASS": "Aegis", "CAVALIER CLASS": "Cavalier" });
const WORD_FIXES = Object.freeze({ CONCCENTRATE: "Concentrate" });

/** The printed trait line as the system's comma list. */
export function archetypeFeatTraits(line) {
  let rest = ` ${String(line ?? "").trim()} `;
  const out = [];
  for (const [printed, trait] of Object.entries(JOINED)) {
    if (rest.includes(` ${printed} `)) { out.push(trait); rest = rest.replace(` ${printed} `, " "); }
  }
  for (const w of rest.trim().split(/\s+/).filter(Boolean)) {
    if (w === "CLASS") continue;
    out.push(WORD_FIXES[w] ?? w.split("-").map((p) => p.charAt(0) + p.slice(1).toLowerCase()).join("-"));
  }
  return out.join(", ");
}

/** Names as the book prints them where the title-casing would not ("Hardened by Experience", as Steelshroud Vitality's prerequisite reads). */
export const NAME_FIXES_7B = Object.freeze({ "HARDENED BY EXPERIENCE": "Hardened by Experience" });

/** Rule text Graham corrected (Q2, Q3, Q5). */
export const TEXT_FIXES_7B = Object.freeze({
  "BULWARK STANCE": { from: "-   Your Shield CR increases by +1", to: "-   Your Shield DR increases by +1", note: "The shield's DR, Graham's of 4 December 2026: \"CR should be DR\" (printed \"Your Shield CR increases by +1\")." },
  "AEGIS OF LEGEND": { append: "legendaryDefender", note: "Legendary Defender is printed in a text box below Aegis of Legend (Graham, 4 December 2026)." },
  "STRONGBOW": { prerequisites: "Str +3, Bow proficiency, Weapon Focus (Bow)", note: "Prerequisite Strength 3, Graham's of 4 December 2026 (printed \"Strength 15\", left from an earlier d100 version)." }
});

/** A printed prerequisite as the core's picker reads it: a stray comma dropped. */
const prerequisiteOf = (printed, b) => cleanPrerequisite(TEXT_FIXES_7B[printed]?.prerequisites ?? b.prerequisites).replace(/,\s*$/, "").trim();

const applied = (lines) => md(lines.map((l) => `*${l}*`).join("\n\n"));

function featText(printed, b, extra) {
  const fix = TEXT_FIXES_7B[printed];
  const parts = [];
  if (b.traitsLine) parts.push(`**${b.traitsLine}**`);
  if (b.flavour) parts.push(`*${b.flavour}*`);
  const pre = prerequisiteOf(printed, b);
  if (pre) parts.push(`**Prerequisites** ${pre}`);
  parts.push(...b.text.map((l) => (fix?.from && l === fix.from ? fix.to : l)));
  if (fix?.append === "legendaryDefender") {
    const box = EXTRA.boxes["LEGENDARY DEFENDER"];
    parts.push(`**Legendary Defender** (${box.traitsLine.split(/\s+/).map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(", ")})`, ...box.text);
  }
  const notes = fix?.note ? [fix.note] : [];
  return `${md(parts.join("\n\n"))}\n${applied([...notes, ...extra])}`;
}

const useLine = (what) => `Use: ${what}`;
const offerLine = (what) => `Offered on screen: ${what}`;
const autoLine = (what) => `Applied automatically: ${what}`;
const handLine = (what) => `By hand: ${what}`;
const declare = (label, body, flags) => (id, n) => changesEffect(id, `${n}: ${label}`, [], body, flags);
const note = (label, body) => (id, n) => noteEffect(id, `${n}: ${label}`, body);

function archetypeFeat(printed, spec = {}) {
  const b = BOOK.feats[printed];
  if (!b) throw new Error(`No class feat "${printed}" in the book text.`);
  return feat({
    name: NAME_FIXES_7B[printed] ?? featTitle(printed),
    category: "Class",
    prerequisites: prerequisiteOf(printed, b),
    traits: archetypeFeatTraits(b.traitsLine),
    sourceClass: "",
    usesPerDay: spec.usesPerDay ?? "",
    repeatable: false,
    description: featText(printed, b, spec.extra ?? []),
    flags: { eosClassFeat: true, eosArchetypeFeat: true, ...(spec.flags ?? {}) },
    effects: spec.effects ?? []
  });
}

export const SPECS_7B = Object.freeze({
  // ---- Aegis ----
  "SHIELDED INTERPOSE": { extra: [offerLine("when an ally beside you is attacked (a melee or ranged attack) and your shield's bonus to DB is in force: your reaction gives the ally your shield's DB against that attack. If it hits regardless, Shield Block from your sheet blocks for the ally, as part of the same reaction (TRG Prime 3.721.16).")] },
  "BULWARK STANCE": { extra: [useLine("enter the stance (the core's stance rules). Your shield's DB +1 and its DR +1 (TRG Prime 3.721.16); allies beside you +2 dodge DB while you are not Flat-Footed. It ends if you fall Prone (see Resolute Ward), drop your shield or leave it.")] },
  "REACTIVE BASH": { extra: [offerLine("when an attack misses you by no more than your shield's DB: your reaction for the core's Shield Bash at the attacker (its roll and the shield's damage, losing your shield's DB as a Shield Bash does; it does not provoke). Against a Medium or smaller creature, the bash's attack total is also its Shove's check (Graham, 4 December 2026).")] },
  "RESOLUTE WARD": { extra: [autoLine("while you are in Bulwark Stance: advantage on saves against Fear and CR 1 for you and your allies within 10 feet, who also gain the stance's DB; falling Prone ends the stance only if you are still Prone at the end of your next turn.")] },
  "AEGIS OF LEGEND": { extra: [autoLine("with a shield: +1 base DR and CR +1; a Shove or Trip against you is rolled at disadvantage (the defence channel), and a tick box offers advantage on your own checks to resist being moved."), offerLine("Legendary Defender: when an ally within your base Speed takes a critical hit, your reaction moves you beside them and the attack is resolved against you instead (TRG Prime 3.721.16). The move provokes: by hand.")] },
  // ---- Armour Master ----
  "PLATE REBOUND": { extra: [offerLine("when a creature misses you with a melee attack while you wear medium or heavy Rigid armour: your reaction deals it bludgeoning damage equal to your Strength (min 1), DR not applied (Graham, 4 December 2026); Flat-Footed until the end of its next turn on a fumble.")] },
  "EVASIVE LAYERING": { extra: [autoLine("in light armour: +1 item DB against ranged attacks and spell attacks (TRG Prime 3.721.16)."), offerLine("a tick box on your Reflex saves: advantage against traps, hazards and area spells.")] },
  "IRONWALL STANCE": { extra: [useLine("with base DR 4 or more from worn armour, enter the stance (the core's stance rules): +4 against Shove and Trip (the defence channel; a tick box on your checks and saves to resist being moved); +2 base DR against the first melee attack made against you each round; Stride and Tumble are refused while it holds (TRG Prime 3.721.16).")] },
  "HARDENED BY EXPERIENCE": { extra: [autoLine("in medium or heavy armour: its Speed penalty 5 feet less; +2 item to Fortitude saves against poison (a tick box for fatigue and environmental effects); the armour's damage for reducing a critical 25% lower (TRG Prime 3.721.16).")] },
  "INTEGRATED ARMOURIST": { extra: [handLine("the embedded alchemical item or tool (one; two at BAB +12, three at +16), activated as a 1 AP Manipulate action.")], effects: [note("embedded", "One alchemical item or tool embedded in your armour (two at BAB +12, three at BAB +16), activated as a 1 AP Manipulate action; it cannot be disarmed or destroyed unless the armour is Broken.")] },
  "FORTRESS ADVANCE": { extra: [useLine("2 AP, in medium or heavy armour: Stride up to your Speed, then Lesser Cover (+2 DB) until the start of your next turn, Standard Cover (+4) with a heavy or tower shield."), handLine("the allies who follow your path.")] },
  "STEELSHROUD VITALITY": { extra: [autoLine("in medium or heavy armour: Fast Healing 1 at the start of your turn (not while Flat-Footed); +2 armour DR; your CR raised by 1 (Armour Master's 1 to 2); once a rest, a blow of physical damage that would reduce you to 0 HP leaves you at 1 HP, Immobilized for 1 round.")] },
  // ---- Cavalier ----
  "KNIGHT'S CHALLENGE": { extra: [useLine("1 AP, a target within 30 feet: Marked for 1 minute, or until either of you is unconscious or dead. +1 luck to your attack and damage rolls against it; −2 luck to its attack rolls against anyone else; an attack of opportunity when it moves away from you willingly, even when it would not provoke (TRG Prime 3.721.16). One challenge at a time.")] },
  "DEFENDER'S BOND": { extra: [autoLine("mounted, Fight Defensively gives your mount the same DB bonus."), offerLine("when your mount is attacked, your reaction for +2 dodge DB to it against that attack; your Aid Defensive on your mount gives +2 more.")] },
  "HAMMERING CHARGE": { extra: [autoLine("after a mounted Charge's Strike or Ride By Attack's that deals HP damage, a Trip resolved against the target with the Strike's attack roll as its check (Graham, 4 December 2026).")] },
  "VALOR STANCE": { extra: [useLine("enter the stance (the core's stance rules): +1 DR, +1 luck to saves against Mental effects; allies beside you +1 luck DB. Full Defence and Tumble are refused while it holds (TRG Prime 3.721.16). It ends if you fall Prone."), handLine("ending it when you take a second Movement action in a turn.")] },
  "RIDE LIKE THE WIND": { extra: [autoLine("mounted: your mount +10 feet Speed; you and your mount share 4 AP a round, neither spending more than 3 (TRG Prime 3.721.16)."), offerLine("a tick box on Stay in Saddle: advantage when moving more than 30 feet in the turn.")],
    flags: { conditionals: [conditional({ kind: "advantage", label: "Ride Like the Wind", scope: "Moving more than 30 feet this turn", auto: false, when: { actions: ["stayInSaddle"] } })] },
    effects: [declare("mounted AP", "You and your mount may use 4 AP during the round, neither more than 3.", { mountedActionPoints: { pool: 4, perCreature: 3, label: "Ride Like the Wind" } })] },
  "KNIGHT'S RALLY": { extra: [useLine("1 AP (Concentrate): allies within 30 feet gain +1 luck to DB and attack rolls until the start of your next turn, and a mounted ally's mount the same and +10 feet Speed; until then, an ally who fails a save against Fear or Morale is offered its reroll at once (Graham, 4 December 2026).")] },
  // ---- Vanguard ----
  "ADAPTIVE GREAT WEAPON": { extra: [useLine("daily preparation: a second Vanguard trait for your two-handed weapons (recorded as Vanguard records its first; applied at the table).")] },
  "ENCIRCLED GUARD": { extra: [autoLine("with a two-handed melee weapon: +1 dodge DB while two enemies are within your melee reach, +2 with four; none while Flat-Footed.")] },
  "IRON CROSSGUARD": { extra: [autoLine("with a two-handed melee weapon: Vanguard's +1 dodge in Fight Defensively and Full Defence becomes +2; in Full Defence, CR 1 against melee attacks (TRG Prime 3.721.16).")] },
  "CRUSHING LEVERAGE": { extra: [autoLine("with a two-handed melee weapon that has the Disarm or Shove trait (its own, or the Vanguard trait you chose today): +2 class to Disarm and Shove with it; a critical leaves the target Flat-Footed until the start of its next turn.")] },
  "SWEEPING REPRISAL": { extra: [offerLine("when a creature within your melee reach misses you with a melee attack (two-handed melee weapon in hand): your reaction for a Strike with it at that creature or another enemy within your reach, at your current multiple attack penalty; +2 circumstance if it fumbled.")] },
  "WEIGHT BEHIND THE BLOW": { extra: [autoLine("+2 damage with a two-handed melee weapon."), offerLine("on a critical with one, a push of 5 feet: the target's Fortitude save against your Level DC negates it (Graham, 4 December 2026); the push itself by hand.")] },
  "EYE OF THE STORM": { extra: [useLine("3 AP with a two-handed melee weapon: a Strike at each of up to four enemies within your reach, once each, the multiple attack penalty 2 less on each after the first (0, −3, −8, −8); they count as normal afterwards. Not with Cleave, Great Cleave or Power Attack.")] },
  // ---- Archer ----
  "FORCEFUL SHOT": { extra: [autoLine("your bow weapons have the Shove trait.")] }
});

/** Strongbow: the general feat Forceful Shot needs (Q2). */
function strongbow() {
  const b = EXTRA.feats.STRONGBOW;
  return feat({
    name: "Strongbow",
    category: "General",
    prerequisites: prerequisiteOf("STRONGBOW", b),
    traits: "",
    sourceClass: "",
    usesPerDay: "",
    repeatable: false,
    description: featText("STRONGBOW", b, [autoLine("a longbow or shortbow's attack rolls use your Strength when it is better than your Dexterity; not a crossbow (TRG Prime 3.721.16). Weapon Focus (Bow) checked by the module.")]),
    flags: { eosGeneralFeat: true },
    effects: [declare("bows", "Strength for longbow and shortbow attack rolls (not crossbows).", { rangedAbility: { label: "Strongbow", attack: ["strength"], groups: ["bow"], notTraits: ["mechanical"] } })]
  });
}

/** The 27 feats of Block 7b: the 26 of the core's archetypes and Strongbow. */
export const FEATS_B7B = [...SCOPE_7B.map((printed) => archetypeFeat(printed, SPECS_7B[printed] ?? {})), strongbow()];

export { BOOK as BOOK_B7B, EXTRA as EXTRA_B7B };
