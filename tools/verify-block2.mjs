#!/usr/bin/env node
/**
 * verify-block2 — Echoes of Steel, Block 2 (Chapter 4): the skill actions.
 *
 *   node tools/verify-block2.mjs        (core at ../work/trpg-prime or $TRG_PRIME_ROOT;
 *                                        book at $EOS_BOOK or ../eos_src/eos_clean.md)
 *
 * What it checks, and against what:
 *   1. the book: the generated text file equals a fresh cut of the book, and
 *      every action's description, result rows, traits, cost and ranks are
 *      the book's (or the ruling's, where the audit records one);
 *   2. the core's CODE: its own register accepts every action, its own
 *      ladder reader accepts every ladder, every skill is a core skill;
 *   3. the module's decisions, run: distance, HP to 10%, records, failures,
 *      the effects' declarations;
 *   4. the wiring: registration, hooks, socket, version.
 *
 * `runChecks(data)` is exported so mutate-block2.mjs can run the same checks
 * over deliberately broken data.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "work", "trpg-prime"));
const BOOK = path.resolve(process.env.EOS_BOOK ?? path.join(ROOT, "..", "eos_src", "eos_clean.md"));
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const clone = (v) => JSON.parse(JSON.stringify(v));

/** What the audit and the rulings fix that the book's own lines do not print. */
const EXPECT = {
  socialLeverage: { skills: "recall", traits: "Visual", ap: "10 minutes", rank: 1, against: "levelDC", ladder: { round: -5, minute: -2, hour: 2, tenMinutes: 0 } },
  tactics: { skills: "recall", traits: "Auditory, Concentrate", ap: "3", rank: 1, against: "levelDC", bonus: true },
  diving: { skills: ["acrobatics"], traits: "Movement", ap: "1", rank: 1, against: "none" },
  quickFeet: { skills: ["acrobatics"], traits: "Flourish, Movement", ap: "1", rank: 1, against: "fixed", dc: 20 },
  rollingOut: { skills: ["acrobatics"], traits: "Flourish, Movement", ap: "1", rank: 1, against: "none" },
  momentumCharge: { skills: ["athletics"], traits: "", bookTraits: "ATTACK", ap: "1", rank: 5, against: "selfLevelDC", bonus: true },
  weightlifting: { skills: ["athletics"], traits: "Movement", ap: "1", rank: 0, against: "none" },
  anchorToss: { skills: ["climbing"], traits: "Attack", ap: "2", rank: 5, against: "none", noRows: true },
  swinging: { skills: ["climbing"], traits: "Movement", ap: "1", rank: 1, against: "none" },
  coalitionBuilder: { skills: ["diplomacy"], traits: "Auditory, Concentrate, Emotion, Linguistic", ap: "Varies", rank: 5, against: "none" },
  strategicConcession: { skills: ["diplomacy"], traits: "Auditory, Concentrate, Emotion, Linguistic", ap: "Varies", rank: 4, against: "none" },
  lipReading: { skills: ["linguistics"], traits: "Concentrate, Linguistic, Visual", ap: "Free", rank: 0, against: "fixed", dc: 20 },
  signalling: { skills: ["linguistics"], traits: "Visual", ap: "Varies", rank: 0, against: "fixed", dc: 20 },
  guidedInstruction: { skills: ["linguistics"], traits: "Secret", ap: "Varies", rank: 1, against: "none" },
  immersiveAdaptation: { skills: ["linguistics"], traits: "Secret", ap: "Varies", rank: 2, against: "none" },
  diagnose: { skills: ["medicine"], traits: "Concentrate, Secret", ap: "1 minute", rank: 1, against: "none", ladder: { minute: 0, rapid: -4 } },
  fatigueTrance: { skills: ["meditation"], traits: "Concentrate, Mental", ap: "30 minutes", rank: 1, against: "selfLevelDC" },
  clarifyingInsight: { skills: ["mentalFocus"], traits: "Concentrate, Mental", ap: "3", rank: 3, against: "selfLevelDC", bonus: true },
  rageChanneling: { skills: ["mentalFocus"], traits: "Concentrate, Mental, Rage", ap: "Reaction", rank: 5, against: "fixed", dc: 20 },
  tacticalAwareness: { skills: ["perception"], traits: "Concentrate", ap: "3", rank: 0, against: "none", ladder: { ap3: 0, ap1: -5, ap2: -2, minute: 2 } }
};
const TRAIT_WORDS = { MOVE: "Movement", MENTALRAGE: "Mental, Rage" };
const title = (w) => TRAIT_WORDS[w] ?? (w[0] + w.slice(1).toLowerCase());

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b2-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block2.py"), BOOK, path.join(ROOT, "docs", "supplied", "diagnose-medicine-2026-11-30.md"), path.join(tmp, "fresh.json")], { stdio: "pipe" });
  const fresh = JSON.parse(fs.readFileSync(path.join(tmp, "fresh.json"), "utf8"));
  const sa = await load(ROOT, "module", "skill-actions.mjs");
  const auto = await load(ROOT, "module", "block2-automations.mjs");
  const text = await load(ROOT, "module", "block2-text.mjs");
  const basic = await load(ROOT, "module", "basic-actions.mjs");
  const api = await load(CORE, "module", "module-api.mjs");
  const gso = await load(CORE, "module", "general-skill-options.mjs");
  const config = await load(CORE, "module", "config.mjs");
  const conditionals = await load(CORE, "module", "conditionals.mjs");
  return {
    fresh,
    generated: clone(text.BOOK_CH4),
    stored: JSON.parse(read("tools", "content", "book-text-ch4.json")),
    actions: sa.SKILL_ACTIONS.map((a) => clone(a)),
    constants: { recall: [...sa.RECALL_SKILLS], treat: [...sa.TREAT_ACTIONS], noEffect: sa.NO_EFFECT, momentum: { ...sa.MOMENTUM_DICE }, momentumChoices: clone(sa.MOMENTUM_CHOICES), maxAllies: sa.TACTICS_MAX_ALLIES, medicLadder: clone(sa.DIAGNOSE_BATTLE_MEDIC_LADDER) },
    auto: { ...auto },
    basic: { actions: basic.BASIC_ACTIONS.map((a) => clone(a)), stances: clone(basic.STANCES), conditions: clone(basic.DIRTY_TRICK_CONDITIONS), offTarget: clone(basic.OFF_TARGET), boxes: read("docs", "supplied", "book-text-boxes-v1.3.md") },
    core: { handsOccupied: (await load(CORE, "module", "held-items.mjs")).handsOccupied, queue: api.queueSkillActions, queueBasic: api.queueBasicActions, coreBasic: (await load(CORE, "module", "data", "basic-actions.mjs")).BASIC_ACTIONS.map((a) => a.key), statRows: await load(CORE, "module", "stat-rows.mjs"), ladder: gso.declaredTimeLadder, skills: Object.keys(config.SKILLS), coreActions: (await load(CORE, "module", "data", "skill-actions.mjs")).SKILL_ACTIONS?.map((a) => a.key) ?? [], conditionals },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: JSON.parse(read("module.json")), pkg: JSON.parse(read("package.json")), source: read("module", "block2-automations.mjs") }
  };
}

export function runChecks(d) {
  let checks = 0;
  const failures = [];
  const ok = (label, condition, detail = "") => { checks += 1; if (!condition) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto;

  /* 1. the book */
  ok("1.1 the generated text is a fresh cut of the book", same(d.generated, d.fresh));
  ok("1.2 the stored cut is a fresh cut of the book", same(d.stored, d.fresh));
  ok("1.3 twenty actions, and exactly the expected ones", same(d.actions.map((a) => a.key).sort(), Object.keys(EXPECT).sort()), d.actions.map((a) => a.key).join(","));
  for (const a of d.actions) {
    const e = EXPECT[a.key]; const b = d.fresh[a.key];
    if (!e || !b) { ok(`1 ${a.key} is known`, false); continue; }
    ok(`1 ${a.key}: description is the book's, whole`, a.description === b.description.join("\n\n") && a.description.length > 40);
    if (b.traitsLine && !e.bookTraits) ok(`1 ${a.key}: traits are the book's line`, a.traits === b.traitsLine.split(" ").map(title).join(", "), `${a.traits} / ${b.traitsLine}`);
    if (e.bookTraits) ok(`1 ${a.key}: the book's trait is the Strike's, and the action says so`, b.traitsLine === e.bookTraits && /Attack: the Strike this action makes carries the trait, the 1 AP and the multiple attack penalty\./.test(a.requirements));
    ok(`1 ${a.key}: traits`, a.traits === e.traits, a.traits);
    const actionLine = (b.meta.find((m) => m.startsWith("Action ")) ?? "").slice(7);
    const bookAp = actionLine.split(",")[0].trim().replace(/ AP$/, "").replace(/^varies$/i, "Varies");
    ok(`1 ${a.key}: cost is the book's`, a.apCost === e.ap && bookAp === e.ap, `${a.apCost} / ${bookAp}`);
    const ranks = Number((/Ranks? (\d)/.exec(b.meta.join(" ")) ?? /Linguistics (\d) rank/.exec(b.meta.join(" ")) ?? [])[1] ?? 0);
    const trained = ["socialLeverage", "tactics"].includes(a.key) ? 1 : 0;
    ok(`1 ${a.key}: ranks needed are the book's`, Number(a.minRank ?? 0) === e.rank && e.rank === Math.max(ranks, trained), `${a.minRank} / ${ranks}`);
    ok(`1 ${a.key}: rolled against`, a.against === e.against && (e.dc === undefined || a.fixedDC === e.dc), `${a.against} ${a.fixedDC ?? ""}`);
    ok(`1 ${a.key}: skills`, same(a.skills, e.skills === "recall" ? d.constants.recall : e.skills), a.skills.join(","));
    ok(`1 ${a.key}: the module applies its rows`, a.outcomesApplied === true && a.checkType === "skill");
    if (e.bonus) {
      ok(`1 ${a.key}: the Bonus Check table, negatives as 0`, /^Bonus Check 4: a circumstance bonus of 4 /.test(a.outcomes.heroic) && /bonus of 3 /.test(a.outcomes.critical) && /bonus of 2 /.test(a.outcomes.success) && /bonus of 1 /.test(a.outcomes.partial) && /no bonus/.test(a.outcomes.failure) && /treated as 0/.test(a.outcomes.fumble) && /treated as 0/.test(a.outcomes.blunder));
    } else if (e.noRows) {
      ok(`1 ${a.key}: no rows of its own`, Object.values(a.outcomes).every((v) => v === ""));
    } else {
      for (const deg of ["critical", "success", "partial", "failure", "fumble"]) ok(`1 ${a.key}: ${deg} row`, a.outcomes[deg] === (b.outcomes[deg] ?? d.constants.noEffect), a.outcomes[deg]);
      ok(`1 ${a.key}: heroic row`, a.outcomes.heroic === (b.outcomes.heroic ?? ""));
      ok(`1 ${a.key}: no row is invented`, a.outcomes.blunder === "");
    }
    if (e.ladder) ok(`1 ${a.key}: time ladder`, same(a.timeLadder.options.map((o) => [o.key, o.modifier]).sort(), Object.entries(e.ladder).sort()) && a.timeLadder.defaultKey === Object.keys(e.ladder).find((k) => a.timeLadder.options.find((o) => o.key === k).apCost === e.ap), JSON.stringify(a.timeLadder?.options));
  }
  const byKey = Object.fromEntries(d.actions.map((a) => [a.key, a]));
  ok("1.4 Rage Channeling: the book's trigger", byKey.rageChanneling?.trigger === "You are hit and take HP damage.");
  ok("1.5 Diagnose: Battle Medic's ladder (3 AP at +0, 1 AP at +4 to the DC)", same(Object.fromEntries((byKey.diagnose?.timeLadderByFeat?.["Battle Medic"]?.options ?? []).map((o) => [`${o.apCost}`, o.modifier])), { "1 minute": 0, 3: 0, 1: -4 }));
  ok("1.6 Diagnose: rapid diagnosis costs 3 AP", byKey.diagnose?.timeLadder?.options.find((o) => o.key === "rapid")?.apCost === "3");
  ok("1.7 Diagnose: the supplied DC table has seven rows", (d.fresh.diagnose.table ?? []).length === 7 && d.fresh.diagnose.table[6][1] === "+4");
  ok("1.8 Tactics: +2 to the DC for each ally after the first", same(byKey.tactics?.timeLadder?.options.map((o) => o.modifier), [0, -2, -4, -6, -8, -10]) && byKey.tactics.timeLadder.options.every((o) => o.apCost === "3") && byKey.tactics.timeLadder.rowLabel === "Allies commanded");
  ok("1.9 Momentum Charge: 1d6 per 20 feet, 3d6 at most", same(d.constants.momentum, { feet20: 1, feet40: 2, feet60: 3 }) && same(d.constants.momentumChoices.map((c) => c.key), ["feet20", "feet40", "feet60"]) && d.constants.momentumChoices.every((c) => new RegExp(`\\+${d.constants.momentum[c.key]}d6`).test(c.label)) && !byKey.momentumCharge?.timeLadder && A.momentumDice("feet40") === 2 && A.momentumDice("feet60") === 3 && A.momentumDice(undefined) === 1);
  ok("1.10 the treatments are the core's six Medicine actions", same([...d.constants.treat].sort(), ["firstAid", "resuscitation", "treatDisease", "treatInjury", "treatToxin", "treatWounds"]) && d.constants.treat.every((k) => d.core.coreActions.includes(k)));

  /* 2. the core's code */
  ok("2.1 the core's register accepts all twenty", d.core.queue(d.actions.map((a) => clone(a)), "verify") === 20);
  for (const a of d.actions) {
    if (a.timeLadder) ok(`2 ${a.key}: the core reads its ladder`, Boolean(d.core.ladder(a)));
    for (const [feat, ladder] of Object.entries(a.timeLadderByFeat ?? {})) ok(`2 ${a.key}: the core reads ${feat}'s ladder`, Boolean(d.core.ladder({ ...a, timeLadder: ladder })));
    ok(`2 ${a.key}: every skill is a core skill`, a.skills.every((s) => d.core.skills.includes(s)), a.skills.filter((s) => !d.core.skills.includes(s)).join(","));
    ok(`2 ${a.key}: the key is not one of the core's`, !d.core.coreActions.includes(a.key));
  }

  /* 3. the module's decisions */
  ok("3.1 distance: nothing within 5 ft", A.diagnoseDistanceModifier(5) === 0 && A.diagnoseDistanceModifier(0) === 0 && A.diagnoseDistanceModifier(null) === 0);
  ok("3.2 distance: +2 per 10 ft or part beyond 5", A.diagnoseDistanceModifier(10) === 2 && A.diagnoseDistanceModifier(15) === 2 && A.diagnoseDistanceModifier(20) === 4 && A.diagnoseDistanceModifier(35) === 6);
  ok("3.3 HP to the nearest 10%", A.hpToNearestTenPercent(14, 30) === 50 && A.hpToNearestTenPercent(30, 30) === 100 && A.hpToNearestTenPercent(1, 30) === 0 && A.hpToNearestTenPercent(4, 30) === 10 && A.hpToNearestTenPercent(5, 0) === null);
  const crit = A.diagnoseFindings("critical", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ");
  const succ = A.diagnoseFindings("success", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ");
  ok("3.4 a Critical gives exact HP", /14 of 30/.test(crit) && /prone/.test(crit));
  ok("3.5 a Success gives a percentage and not the number", /50%/.test(succ) && !/14/.test(succ) && /prone/.test(succ));
  ok("3.6 a Partial gives no HP", !/14|50%|30/.test(A.diagnoseFindings("partial", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ")));
  ok("3.7 a Failure gives nothing", !/14|50%|prone/.test(A.diagnoseFindings("failure", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ")));
  ok("3.8 a Fumble says to misdiagnose, and gives nothing true", /Misdiagnosis/.test(A.diagnoseFindings("fumble", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ")) && !/14|prone/.test(A.diagnoseFindings("fumble", { hp: 14, hpMax: 30, conditions: ["prone"] }).join(" ")));
  const rec = A.diagnoseRecord(1000);
  ok("3.9 a Fumble's record: −2 for an hour", rec.value === -2 && rec.until === 4600);
  const k = A.diagnoseKey("Actor.a", "Scene.s.Token.t.Actor.b");
  ok("3.10 the record's key holds no dots", !k.includes(".") && k.includes("|"));
  const taken = A.takeDiagnoseRecord({ [k]: rec, other: { value: -2, until: 5000 }, stale: { value: -2, until: 900 } }, k, 2000);
  ok("3.11 the treatment takes its record, once", taken.found?.value === -2 && !(k in taken.records) && "other" in taken.records);
  ok("3.12 a record past its hour is dropped and not used", !("stale" in taken.records) && A.takeDiagnoseRecord({ [k]: rec }, k, 4600).found === null);
  ok("3.13 another patient's record is left", A.takeDiagnoseRecord({ other: rec }, k, 2000).found === null && "other" in A.takeDiagnoseRecord({ other: rec }, k, 2000).records);
  ok("3.14 language failures: a Failure adds one, a Fumble and a Partial none, success clears", A.languageFailuresAfter(1, "failure") === 2 && A.languageFailuresAfter(2, "fumble") === 2 && A.languageFailuresAfter(2, "success") === 0 && A.languageFailuresAfter(undefined, "failure") === 1 && A.languageFailuresAfter(1, "partial") === 1 && A.languageFailuresAfter(0, "partial") === 0 && A.languageFailuresAfter(3, "heroic") === 0);
  ok("3.15 language weeks are the book's", same(A.LANGUAGE_WEEKS, { guidedInstruction: { heroic: 12, critical: 24, success: 48 }, immersiveAdaptation: { heroic: 4, critical: 12, success: 24 } }));
  ok("3.16 a Bonus Check below zero counts as 0", A.positiveBonus(-2) === 0 && A.positiveBonus(-1) === 0 && A.positiveBonus(3) === 3);
  ok("3.17 the rung is read from the card", A.alliesFromCard("Untyped +1 Allies commanded (3 allies) Circumstance -4 Dice 15") === 3 && A.alliesFromCard("Allies commanded (6 allies)") === 6 && A.alliesFromCard("Allies commanded (9 allies)") === 1 && A.alliesFromCard("a card with no such row, 4 allies elsewhere") === 1);
  ok("3.18 a missing row reads the next one down", A.tableDegree(byKey.fatigueTrance, "heroic") === "critical" && A.tableDegree(byKey.fatigueTrance, "blunder") === "fumble" && A.tableDegree(byKey.guidedInstruction, "heroic") === "heroic");

  const T = { name: "Foe", uuid: "Actor.foe" };
  const sys = (e) => e.flags["trg-prime"]; const mod = (e) => e.flags["trg-echoes-of-steel"];
  const sl = A.socialLeverageEffect(T);
  ok("3.20 Social Leverage: +2 circumstance to Diplomacy and Deception with the observed", sys(sl).conditionals.length === 2 && sys(sl).conditionals.every((c) => c.value === 2 && c.type === "circumstance" && same(c.when.subjects, ["diplomacy", "deception"]) && same(c.when.checkTypes, ["skill"])) && sys(sl).conditionals[0].auto === true && same(sys(sl).conditionals[0].when.targetUuids, ["Actor.foe"]) && sys(sl).conditionals[1].auto === false);
  ok("3.21 Social Leverage with nobody targeted: one row to tick", sys(A.socialLeverageEffect(null)).conditionals.length === 1 && sys(A.socialLeverageEffect(null)).conditionals[0].auto === false);
  const exp = A.untilTurnOfExpiry({ uuid: "Actor.cmd", combatId: "c1", nextRound: 3 });
  const ta = A.tacticsEffect(2, T, "attack", exp); const td = A.tacticsEffect(2, T, "db", exp);
  ok("3.22 Tactics, Attack: against the targeted creature only", same(sys(ta).conditionals, [{ kind: "modifier", value: 2, type: "circumstance", label: "Tactics", scope: "Attack checks against Foe", auto: true, when: { checkTypes: ["attack"], targetUuids: ["Actor.foe"] } }]) && !sys(ta).defenceDC);
  ok("3.23 Tactics, DB: against the targeted creature only", same(sys(td).defenceDC, [{ dc: "defence", value: 2, label: "Tactics", scope: "against Foe", when: { sourceUuids: ["Actor.foe"] } }]) && !sys(td).conditionals);
  ok("3.24 Tactics ends as the commander's turn begins", same(mod(ta).untilTurnStartOf, { uuid: "Actor.cmd", combatId: "c1", round: 3 }) && A.endsAtTurnOf(mod(ta).untilTurnStartOf, "Actor.cmd", { id: "c1", round: 3 }) && !A.endsAtTurnOf(mod(ta).untilTurnStartOf, "Actor.cmd", { id: "c1", round: 2 }) && !A.endsAtTurnOf(mod(ta).untilTurnStartOf, "Actor.ally", { id: "c1", round: 3 }) && !A.endsAtTurnOf(mod(ta).untilTurnStartOf, "Actor.cmd", { id: "c2", round: 9 }));
  ok("3.25 Tactics out of combat: six seconds", A.untilTurnOfExpiry({ uuid: "x", worldTime: 100 }).system.spellEffectEnd === 106);
  const mc = A.momentumChargeEffect(2, 3, null); const mc0 = A.momentumChargeEffect(0, 1, null);
  ok("3.26 Momentum Charge: the dice ride the Strike as bludgeoning, and one Strike spends it", same(sys(mc).strikeDamageRider, { dice: "3d6", label: "Momentum Charge", damageType: "bludgeoning" }) && sys(mc).oneAttack === true && sys(mc).conditionals[0].value === 2 && sys(mc).conditionals[0].oneShot === true && same(sys(mc).conditionals[0].when, { checkTypes: ["attack"] }));
  ok("3.27 Momentum Charge with no bonus still carries the dice", !sys(mc0).conditionals && sys(mc0).strikeDamageRider.dice === "1d6");
  const ci = A.clarifyingInsightEffect(3, A.secondsExpiry(60, 500));
  ok("3.28 Clarifying Insight: the next Recall Knowledge within a minute", same(sys(ci).conditionals[0].when, { checkTypes: ["skill"], actions: ["recallKnowledge"] }) && sys(ci).conditionals[0].oneShot === true && sys(ci).conditionals[0].value === 3 && sys(ci).spellEffectEnd === 560 && d.core.coreActions.includes("recallKnowledge"));
  const dg = A.diagnoseBonusEffect(T, A.secondsExpiry(3600, 0));
  ok("3.29 Diagnose, Critical: +2 on the next treatment of that patient within the hour", sys(dg).conditionals.length === 2 && sys(dg).conditionals.every((c) => c.value === 2 && c.type === "circumstance" && c.oneShot === true && same(c.when.actions, d.constants.treat) && same(c.when.subjects, ["medicine"])) && same(sys(dg).conditionals[0].when.targetUuids, ["Actor.foe"]) && sys(dg).conditionals[0].auto === true && sys(dg).conditionals[1].auto === false && sys(dg).spellEffectEnd === 3600 && mod(dg).patient === "Actor.foe");
  const lb = A.languageBonusEffect("guidedInstruction", 2);
  ok("3.30 the language bonus is +2 a Failure, on that method's check only", sys(lb).conditionals[0].value === 4 && same(sys(lb).conditionals[0].when.actions, ["guidedInstruction"]));
  // Every conditional this block makes, through the core's own normaliser and matcher.
  const { normaliseConditional, matchesCheck } = d.core.conditionals;
  const offered = (effect, i, roll) => { const entry = normaliseConditional(sys(effect).conditionals[i], { name: effect.name, uuid: "x" }, i, {}); return Boolean(entry) && matchesCheck(entry, roll); };
  ok("3.31 the core offers Tactics on an attack against the target, and not against another", offered(ta, 0, { checkType: "attack", targetUuid: "Actor.foe" }) === true && offered(ta, 0, { checkType: "attack", targetUuid: "Actor.other" }) === false && offered(ta, 0, { checkType: "skill", subject: "athletics", targetUuid: "Actor.foe" }) === false);
  ok("3.32 the core offers Social Leverage on Diplomacy with the observed, pre-ticked there and to tick elsewhere", offered(sl, 0, { checkType: "skill", subject: "diplomacy", targetUuid: "Actor.foe" }) === true && offered(sl, 0, { checkType: "skill", subject: "diplomacy", targetUuid: "Actor.other" }) === false && offered(sl, 1, { checkType: "skill", subject: "deception", targetUuid: "Actor.other" }) === true && offered(sl, 0, { checkType: "skill", subject: "athletics", targetUuid: "Actor.foe" }) === false);
  ok("3.33 the core offers Clarifying Insight on Recall Knowledge only", offered(ci, 0, { checkType: "skill", subject: "arcana", actionKey: "recallKnowledge" }) === true && offered(ci, 0, { checkType: "skill", subject: "arcana", actionKey: "identifyPower" }) === false);
  ok("3.34 the core offers Diagnose's +2 on a treatment of the patient, and not on Diagnose itself", offered(dg, 0, { checkType: "skill", subject: "medicine", actionKey: "treatWounds", targetUuid: "Actor.foe" }) === true && offered(dg, 0, { checkType: "skill", subject: "medicine", actionKey: "diagnose", targetUuid: "Actor.foe" }) === false && offered(dg, 0, { checkType: "skill", subject: "medicine", actionKey: "treatWounds", targetUuid: "Actor.other" }) === false);
  ok("3.35 the core offers Momentum Charge's bonus on an attack", offered(mc, 0, { checkType: "attack" }) === true && offered(mc, 0, { checkType: "save" }) === false);
  ok("3.36 the core offers the language bonus on that method only", offered(lb, 0, { checkType: "skill", subject: "linguistics", actionKey: "guidedInstruction" }) === true && offered(lb, 0, { checkType: "skill", subject: "linguistics", actionKey: "immersiveAdaptation" }) === false);

  /* 4. the wiring */
  const w = d.wiring;
  ok("4.1 the actions are registered, a copy each", /api\.registerSkillActions\(SKILL_ACTIONS\.map\(\(action\) => \(\{ \.\.\.action \}\)\), moduleId\);/.test(w.registration));
  ok("4.2 attempts are answered synchronously", /Hooks\.on\("trgPrimeActionAttempt", \(ctx\) => onActionAttemptB2\(ctx\)\);/.test(w.script));
  ok("4.3 results are applied", /Hooks\.on\("trgPrimeActionResolved", \(ctx\) => \{ onActionResolvedB2\(ctx\)/.test(w.script));
  ok("4.4 turn-bounded effects are swept, and with their combat", /Hooks\.on\("trgPrimeTurnEnded", \(ctx\) => \{ onTurnEndedB2\(ctx\)/.test(w.script) && /Hooks\.on\("deleteCombat", \(combat\) => \{ onCombatDeletedB2\(combat\)/.test(w.script));
  // 0.6.2, found live: two turn changes in quick succession swept the same effect twice, and the second delete was an error on the GM's screen.
  ok("4.4b an effect already gone is not an error", /async function deleteEffects\(actor, ids\) \{\n  const present = ids\.filter\(\(id\) => actor\?\.effects\?\.has\?\.\(id\)\);\n  if \(!present\.length\) return;\n  try \{ await actor\.deleteEmbeddedDocuments\("ActiveEffect", present\); \} catch \(err\) \{ if \(!\/does not exist\/i\.test\(String\(err\?\.message \?\? err\)\)\) throw err; \}/.test(w.source) && /if \(done\.length\) await deleteEffects\(actor, done\);/.test(w.source) && /if \(ids\.length\) await deleteEffects\(bearer, ids\);\n  \}\n\}\n\n\/\*\* deleteCombat/.test(w.source));
  ok("4.5 settings at init, the socket at ready", /Hooks\.once\("init", \(\) => \{ registerBlock2Settings\(\);( registerB3Settings\(\);)? \}\);/.test(w.script) /* 0.21.0: Shifting & Druids registers beside it */ && /registerBlock2Socket\(\);/.test(w.script));
  ok("4.6 the manifest opens the socket", w.manifest.socket === true);
  ok("4.7 the version is 0.2.0 or later in both files", (w.pkg.version === undefined || w.manifest.version === w.pkg.version) && Number(w.manifest.version.split(".")[1]) >= 2);
  ok("4.8 the core needed is 3.721.5 or later (3.721.8 since 0.4.1), the same in both places", ["3.721.5", "3.721.8", "3.721.9", "3.721.10", "3.721.11", "3.721.12", "3.721.13", "3.721.14", "3.721.15", "3.721.16", "3.721.17", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(w.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`REQUIRED_SYSTEM = "${w.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}"`).test(w.script));
  ok("4.9 what the GM alone sees is whispered to GMs by the GM's client", /whisper: gmIds/.test(w.source) && /if \(isActingGM\(\)\) return gmHandlers\[type\]\?\.\(payload\);\n  globalThis\.game\?\.socket\?\.emit\(SOCKET, \{ type, payload \}\);/.test(w.source));
  ok("4.10 a Fumble's −2 is kept in a hidden setting of the GM's own browser, not on the sheet and not in the world", /records\[diagnoseKey\(actor\.uuid, target\.uuid\)\] = diagnoseRecord\(worldTime\(\)\);\n      await game\.settings\.set\(MODULE_ID, SETTING_DIAGNOSES, records\);/.test(w.source) && /SETTING_DIAGNOSES, \{ scope: "client", config: false/.test(w.source) && !/row === "fumble" && actor && target\) \{[^}]*createEffectsOn/.test(w.source));
  ok("4.11 the language methods need the world's switch, off by default", /LANGUAGE_METHODS\.includes\(key\) && !game\.settings\.get\(MODULE_ID, SETTING_LANGUAGE\)/.test(w.source) && /scope: "world", config: true, type: Boolean, default: false/.test(w.source));
  ok("4.12 Rage Channeling needs the rage", /key === "rageChanneling" && !Array\.from\(actor\.effects \?\? \[\]\)\.some\(\(e\) => e\.name === RAGE_EFFECT_NAME && !e\.disabled\)/.test(w.source) && A.RAGE_EFFECT_NAME === "Raging");
  ok("4.13 Fatigue Trance locks for an hour", /case "fatigueTrance": \{\n      await lockFor\(actor, key, 3600\);/.test(w.source));
  ok("4.15 Tactics reads the rung from the actor's last two cards, and gives no more allies than it allows", /filter\(\(m\) => m\.speaker\?\.actor === actor\?\.id\)\.slice\(-2\)/.test(w.source) && /return chosen\.slice\(0, limit\);/.test(w.source) && /alliesFromCard\(lastCardText\(actor\)\);/.test(w.source));
  ok("4.17 Momentum Charge is one attack and 1 AP: the check is charged nothing and does not count as an attack", /if \(key === "momentumCharge"\) ctx\.apCost = "Free";/.test(w.source) && !/attack/i.test(byKey.momentumCharge.traits));
  ok("4.16 Momentum Charge asks the distance and puts its dice on the Strike", /const dice = momentumDice\(await chooseMomentumDistance\(\)\);/.test(w.source));
  ok("4.14 a language Fumble locks for four weeks", /await lockFor\(actor, key, 4 \* 7 \* 86400\);/.test(w.source));

  /* 5. the basic actions (TRG Prime 3.721.5) */
  const B = Object.fromEntries(d.basic.actions.map((a) => [a.key, a]));
  const F = d.fresh;
  ok("5.1 four basic actions", same(Object.keys(B).sort(), ["eosChangeGrip", "eosDefensiveStance", "eosDirtyTrick", "eosOffensiveStance"]));
  ok("5.2 the core's register accepts all four", d.core.queueBasic(d.basic.actions.map((a) => clone(a)), "verify-b") + d.core.queueBasic(d.basic.actions.map((a) => clone(a)), "verify-b") >= 0 && d.basic.actions.every((a) => ["none", "attack"].includes(a.checkType) && a.skills === undefined && String(a.apCost).length > 0 && a.name && (a.checkType !== "attack" || a.against)));
  ok("5.3 no key is one of the core's, or a skill action's", d.basic.actions.every((a) => !d.core.coreBasic.includes(a.key) && !d.core.coreActions.includes(a.key) && !d.actions.some((x) => x.key === a.key)));
  ok("5.4 Change Grip: the book's text, Free, Manipulate, no check", B.eosChangeGrip?.description === F.changeGrip.description.join("\n\n") && B.eosChangeGrip.apCost === "Free" && F.changeGrip.meta[0] === "Action Free" && B.eosChangeGrip.traits === "Manipulate" && B.eosChangeGrip.checkType === "none");
  ok("5.5 Change Grip does not provoke (as Release)", B.eosChangeGrip?.provokeExempt === true);
  for (const [key, book, stat] of [["eosDefensiveStance", "defensiveStance", "DB"], ["eosOffensiveStance", "offensiveStance", "AB"]]) {
    ok(`5.6 ${key}: the book's text, 1 AP, a Stance`, B[key]?.description === `${F[book].italic}\n\n${F[book].description.join("\n\n")}` && F[book].italic.length > 20 && B[key].apCost === "1" && F[book].meta[0] === "Action 1 AP" && B[key].traits === "Stance" && B[key].checkType === "none" && new RegExp(`\\+1-circumstance bonus to your ${stat}`).test(B[key].description));
  }
  ok("5.7 Defensive Stance: +1 circumstance to DB, read by the core's stat rows", same(d.basic.stances.eosDefensiveStance.flags, { statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Defensive Stance" }] }) && d.core.statRows.declaredStatRows([{ flags: { "trg-prime": d.basic.stances.eosDefensiveStance.flags } }]).length === 1);
  const off = d.basic.stances.eosOffensiveStance.flags.conditionals;
  const offEntry = off?.[0] ? normaliseConditional(off[0], { name: "Offensive Stance", uuid: "x" }, 0, {}) : null;
  ok("5.8 Offensive Stance: +1 circumstance on Attack checks, and nothing else", off?.length === 1 && off[0].value === 1 && off[0].type === "circumstance" && off[0].auto === true && Boolean(offEntry) && matchesCheck(offEntry, { checkType: "attack" }) === true && matchesCheck(offEntry, { checkType: "skill", subject: "athletics" }) === false && matchesCheck(offEntry, { checkType: "save" }) === false && !d.basic.stances.eosOffensiveStance.flags.statBonuses);
  const dt = B.eosDirtyTrick;
  ok("5.9 Dirty Trick: Attack check against Reflex DC, 1 AP, the book's text and requirement", dt?.checkType === "attack" && dt.against === "reflexDC" && dt.traits === "Attack" && dt.apCost === "1" && dt.description === F.dirtyTrick.description.join("\n\n") && dt.requirements === "You have at least one hand free and are adjacent to your target." && dt.outcomesApplied === true);
  ok("5.10 Dirty Trick: the book's rows, and No effect where it prints none", dt?.outcomes.critical === F.dirtyTrick.outcomes.critical && dt.outcomes.success === F.dirtyTrick.outcomes.success && dt.outcomes.fumble === F.dirtyTrick.outcomes.fumble && dt.outcomes.partial === "No effect." && dt.outcomes.failure === "No effect." && dt.outcomes.heroic === "" && dt.outcomes.blunder === "");
  ok("5.11 Dirty Trick: −4 from two sizes larger, −4 more for each beyond", same(dt?.timeLadder.options.map((o) => [o.key, o.modifier, o.apCost]), [["size0", 0, "1"], ["size2", -4, "1"], ["size3", -8, "1"], ["size4", -12, "1"], ["size5", -16, "1"]]) && dt.timeLadder.defaultKey === "size0" && Boolean(d.core.ladder(dt)));
  ok("5.12 Dirty Trick: the four conditions, Sickened at 1, Off-Target as an effect", same(d.basic.conditions.map((c) => c.key), ["blinded", "deafened", "sickened", "offTarget"]) && d.basic.conditions[2].value === 1 && d.basic.conditions[3].effect === true && !d.basic.conditions[0].effect);
  ok("5.12a Off-Target is the book's text box", d.basic.boxes.includes("OFF-TARGET\nWhile you are Off-Target, you suffer a –2 penalty to all attack rolls. This condition usually lasts until the end of your next turn, unless otherwise specified.") && d.basic.offTarget.description === "Off-Target: you suffer a –2 penalty to all attack rolls.");
  const ot = A.offTargetEffect("until the end of their next turn", { untilTurnEndOf: { uuid: "Actor.t", combatId: "c", round: 4 } });
  const otEntry = normaliseConditional(sys(ot).conditionals[0], { name: "Off-Target", uuid: "x" }, 0, {});
  ok("5.12b Off-Target: −2 on every attack roll, applied without a tick, and on nothing else", sys(ot).conditionals.length === 1 && sys(ot).conditionals[0].value === -2 && sys(ot).conditionals[0].auto === true && Boolean(otEntry) && matchesCheck(otEntry, { checkType: "attack" }) === true && matchesCheck(otEntry, { checkType: "save" }) === false && matchesCheck(otEntry, { checkType: "skill", subject: "athletics" }) === false && ot.name === "Off-Target");
  ok("5.12c Off-Target carries its ending", same(mod(ot).untilTurnEndOf, { uuid: "Actor.t", combatId: "c", round: 4 }) && /if \(chosen\.effect\) \{\n      await target\.createEmbeddedDocuments\("ActiveEffect", \[offTargetEffect\(when, expiry\)\]\);/.test(w.source));
  // 0.7.1 (Graham, 4 December 2026): Off-Target counts once, from Dirty Trick or Sundering Pulse (Block 5).
  ok("5.12d Off-Target is laid under the key Sundering Pulse's declared effect uses, and never twice", sys(ot).declaredKey === "off-target" && A.OFF_TARGET_KEY === "off-target" && A.alreadyOffTarget([ot]) === true && A.alreadyOffTarget([{ flags: { ["trg-prime"]: { declaredKey: "off-target" } } }]) === true && A.alreadyOffTarget([{ ...ot, disabled: true }]) === false && A.alreadyOffTarget([{ flags: { ["trg-prime"]: { declaredKey: "other" } } }]) === false && /if \(chosen\.effect && alreadyOffTarget\(target\.effects\)\) \{\n      await gmCard\("Dirty Trick", \[`\$\{target\.name\} is already Off-Target; it counts once\.`\]\);\n    \} else if \(chosen\.effect\) \{/.test(w.source));
  const W = (name, traits, equipped, type = "weapon") => ({ id: name, name, type, system: { traits, equipped } });
  ok("5.13 Change Grip needs a held Hand & a Half weapon", same(A.heldHandAndAHalf([W("a", "Hand & a Half, Versatile S", true), W("b", "Hand & a Half", false), W("c", "Agile", true), W("d", "Hand & a Half", true, "armor"), W("e", "Versatile P, Hand and a Half", true)]).map((i) => i.name), ["a", "e"]));
  ok("5.14 Change Grip: free the first time each round, 1 AP after", A.changeGripCost(null, { combatId: "c", round: 2 }) === null && A.changeGripCost({ combatId: "c", round: 2 }, { combatId: "c", round: 2 }) === "1" && A.changeGripCost({ combatId: "c", round: 1 }, { combatId: "c", round: 2 }) === null && A.changeGripCost({ combatId: "x", round: 2 }, { combatId: "c", round: 2 }) === null);
  ok("5.15 Change Grip outside an encounter is always free", A.changeGripCost({ combatId: "c", round: 2 }, null) === null);
  ok("5.16 Tactics takes the rung from the hook", A.alliesFromOption({ key: "allies3" }) === 3 && A.alliesFromOption({ key: "allies1" }) === 1 && A.alliesFromOption({ key: "allies9" }) === null && A.alliesFromOption(null) === null && /const limit = alliesFromOption\(timeOption\) \?\? alliesFromCard\(lastCardText\(actor\)\);/.test(w.source));
  const xc = A.dirtyTrickExpiry("critical", { uuid: "Actor.t", combatId: "c", nextRound: 4 }); const xs = A.dirtyTrickExpiry("success", { uuid: "Actor.t", combatId: "c", nextRound: 4 });
  ok("5.17 Dirty Trick: a Critical lasts to the END of the target's next turn, a Success to its beginning", same(xc, { untilTurnEndOf: { uuid: "Actor.t", combatId: "c", round: 4 } }) && same(xs, { untilTurnStartOf: { uuid: "Actor.t", combatId: "c", round: 4 } }) && A.dirtyTrickExpiry("failure", { uuid: "x", combatId: "c" }) === null && A.dirtyTrickExpiry("critical", { uuid: "x" }) === null);
  ok("5.18 Stunned ends this module's stances and no other", same(A.stancesEndedByStun([{ id: "1", flags: { "trg-prime": { featStance: true, featSource: "eosDefensiveStance" } } }, { id: "2", flags: { "trg-prime": { featStance: true, featSource: "someFeatId" } } }, { id: "3", flags: { "trg-prime": { featSource: "eosOffensiveStance" } } }, { id: "4", flags: {} }]), ["1", "3"]));
  ok("5.19 the basic actions are registered, and Change Grip takes the change over from Release", /api\.registerBasicActions\(BASIC_ACTIONS\.map\(\(action\) => \(\{ \.\.\.action \}\)\), moduleId\);\n  api\.registerGripChangeRule\("eos-change-grip", \{ label: "Change Grip" \}, moduleId\);/.test(w.registration));
  ok("5.20 the second change of a round is charged through the attempt", /const cost = changeGripCost\(actor\.getFlag\?\.\("trg-prime", GRIP_USED_FLAG\), combat \? \{ combatId: combat\.id, round: combat\.round \} : null\);\n      if \(cost\) ctx\.apCost = cost;/.test(w.source));
  ok("5.21 a change is recorded only when it happened, in an encounter", /if \(result\.changed && combat\) await actor\.setFlag\("trg-prime", GRIP_USED_FLAG, \{ combatId: combat\.id, round: combat\.round \}\);/.test(w.source));
  ok("5.22 the grip is changed through the core's own function", /const result = await h\.changeWeaponGrip\(actor, weapon\);/.test(w.source));
  ok("5.23 the Stance action pays and waits once: the core's trait rule does both, and entering the stance adds neither", !/STANCES\[key\]\) ctx\.apCost/.test(w.source) && /await h\.enterStance\(actor, \{ id: key, img: stance\.img \}, \{ name: stance\.name, apCost: 0, waiveWait: true, description: stance\.description, flags: stance\.flags \}\);/.test(w.source) && B.eosDefensiveStance.traits === "Stance" && B.eosOffensiveStance.apCost === "1");
  ok("5.24 Dirty Trick's condition is the GM's choice", /if \(\(row === "critical" \|\| row === "success"\) && targetActor\) onGM\("dirtyTrick", /.test(w.source) && /buttons: DIRTY_TRICK_CONDITIONS\.map\(/.test(w.source));
  ok("5.25 a module's own no-check action is acted on, and a core one is not", /if \(BASIC_ACTION_KEYS\.includes\(key\)\) \{\n    if \(noCheck \|\| degree\) await onBasicActionUsed\(/.test(w.source));
  ok("5.26 the stun hook is wired", /Hooks\.on\("createActiveEffect", \(effect\) => \{ onEffectCreatedB2\(effect\)/.test(w.script) && /if \(!isActingGM\(\) \|\| !effect\?\.statuses\?\.has\?\.\("stunned"\)\) return;/.test(w.source));
  ok("5.27 the end of the target's turn sweeps what ends with it", /endsAtTurnOf\(e\.getFlag\?\.\(MODULE_ID, UNTIL_TURN_END_OF_FLAG\), actor\.uuid, combat\)/.test(w.source));
  const H = (name, type, hands, equipped = true, traits = "") => ({ id: name, name, type, system: { equipped, hands, traits, heldHands: hands } });
  const ho = d.core.handsOccupied;
  ok("5.29 a free hand: one-handed weapon alone", A.hasFreeHand([H("sword", "weapon", 1)], "medium", ho) === true);
  ok("5.30 no free hand: a weapon in each hand, or a weapon and a shield", A.hasFreeHand([H("a", "weapon", 1), H("b", "weapon", 1)], "medium", ho) === false);
  ok("5.31 no free hand: a Hand & a Half weapon in a two-handed grip; a free hand once it is held in one", A.hasFreeHand([{ id: "bs", name: "bs", type: "weapon", system: { equipped: true, hands: 1, traits: "Hand & a Half", twoHandedGrip: true } }], "medium", ho) === false && A.hasFreeHand([{ id: "bs", name: "bs", type: "weapon", system: { equipped: true, hands: 1, traits: "Hand & a Half", twoHandedGrip: false } }], "medium", ho) === true);
  ok("5.32 what is not held does not count", A.hasFreeHand([H("a", "weapon", 1), H("b", "weapon", 1, false)], "medium", ho) === true && A.hasFreeHand([], "medium", ho) === true);
  ok("5.33 without the core's count the requirement is not guessed", A.hasFreeHand([H("a", "weapon", 1), H("b", "weapon", 1)], "medium", null) === null);
  ok("5.34 Dirty Trick is refused without a free hand, and only when the count says so", /hasFreeHand\(actor\.items, actor\.system\?\.identity\?\.size, coreHandsOccupied\) === false\) return warn\("Dirty Trick: you need at least one hand free\."\);/.test(w.source) && /registerBlock2Socket\(\);\n  loadCoreHandCount\(\);/.test(w.script) && /handsOccupied \?\? null;/.test(w.source));
  ok("5.28 the version is 0.3.0 or later", Number(w.manifest.version.split(".")[1]) >= 3);

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block2: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block2: OK — ${checks} checks.`);
}
