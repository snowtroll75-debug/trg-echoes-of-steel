#!/usr/bin/env node
/**
 * mutate-block8b — breaks the Block 8b data one way at a time and requires
 * verify-block8b's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block8b.mjs";

const base = await loadData();
const clean = await runChecks(base);
if (clean.failures.length) { console.log(`mutate-block8b: the unmutated data already fails ${clean.failures.length} check(s); run verify-block8b first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const SYS = "trg-prime";
const ft = (d, n) => d.feats.find((f) => f.name === n);
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const desc = (doc, from, to) => { if (!doc.system.description.includes(from)) throw new Error(`anchor missing: ${from}`); doc.system.description = doc.system.description.replace(from, to); };
const stance = (d, name, flags) => { d.auto = { ...d.auto, STANCES_8B: { ...d.auto.STANCES_8B, [name]: { ...d.auto.STANCES_8B[name], ...flags } } }; };

const MUTATIONS = {
  /* the book and the packs */
  "a feat is lost": (d) => { d.feats.pop(); },
  "a feat is filed as a general feat": (d) => { ft(d, "Smash & Grab").system.category = "General"; },
  "a feat loses its archetype's trait": (d) => { ft(d, "Veil Counter").system.traits = "Attack"; },
  "the archetype is not the first trait": (d) => { ft(d, "Returning Strike").system.traits = "Attack, Flourish, Hurling Master"; },
  "Hurling Master is read as two traits": (d) => { ft(d, "Fast Throw").system.traits = "Hurling, Master"; },
  "a printed trait is dropped": (d) => { ft(d, "Piercing Step").system.traits = "Longarm Disciple, Attack"; },
  "Mobile Thrower is not a stance": (d) => { ft(d, "Mobile Thrower").system.traits = "Hurling Master"; },
  "Mobile Thrower's ruling is unsaid": (d) => desc(ft(d, "Mobile Thrower"), "(V1.8's Stance trait; Graham, 6 December 2026)", "as printed"),
  "a rule line is lost": (d) => desc(ft(d, "Veil Counter"), "and cannot Step", ""),
  "Perfect Hunter keeps the printed Failure": (d) => desc(ft(d, "Perfect Hunter"), "<strong>Failure</strong> The target is immediately reduced to 1 HP.", "<strong>Failure</strong> The target is immediately reduced to 0 HP and gains the dying condition."),
  "Perfect Hunter keeps Death's Door": (d) => desc(ft(d, "Perfect Hunter"), "<strong>Fumble</strong> The target is immediately reduced to 0 HP and gains the dying condition.", "<strong>Fumble</strong> The target is immediately reduced to an amount of negative HP which takes it to Death's Door."),
  "Perfect Hunter's ruling is unsaid": (d) => desc(ft(d, "Perfect Hunter"), "as V1.8 prints them (Graham, 6 December 2026)", "as printed"),
  "Brawl King keeps the joined skills": (d) => { ft(d, "Brawl King").system.prerequisites = "Acrobatics & Athletics 12 ranks, Smash & Grab"; },
  "Returning Strike keeps the bare Dex 3": (d) => { ft(d, "Returning Strike").system.prerequisites = "Dex 3, Quick Draw"; },
  "a printed prerequisite is changed": (d) => { ft(d, "Warding Tip").system.prerequisites = "BAB +4"; },
  "a feat does not say what the module does": (d) => { const f = ft(d, "Fast Throw"); f.system.description = f.system.description.split("<p><em>Applied automatically")[0]; },
  "a feat takes a core feat's name": (d) => { ft(d, "Twin Throw").name = "Double Slice"; d.core = { ...d.core, featNames: [...d.core.featNames, "Double Slice"] }; },
  "a compiled feat is stale": (d) => { d.compiledFeats.find((f) => f.name === "Brawl King").system.traits = "Bruiser"; },
  "Silent Pursuit loses its note": (d) => { ft(d, "Silent Pursuit").effects = []; },
  /* the declarations */
  "Returning Stance returns at any range": (d) => stance(d, "Returning Stance", { flags: { thrownReturns: { label: "Returning Stance" } } }),
  "Returning Stance declares nothing": (d) => stance(d, "Returning Stance", { flags: {} }),
  "Returning Strike's declaration outlives its Strike": (d) => wire(d, "source", "  } finally {\n    await dropMine(actor, \"returningStrike\");\n  }", ""),
  "Returning Strike returns at any range": (d) => wire(d, "source", "system: { thrownReturns: { firstIncrementOnly: true, label: \"Returning Strike\" } }", "system: { thrownReturns: { label: \"Returning Strike\" } }"),
  "Mobile Thrower silences missile weapons too": (d) => stance(d, "Mobile Thrower", { flags: { strikesProvokeNothing: { kinds: ["ranged"], label: "Mobile Thrower" } } }),
  "Mobile Thrower declares nothing": (d) => stance(d, "Mobile Thrower", { flags: {} }),
  "Brawl King's bonus is applied unasked": (d) => fn(d, "brawlKingRows", () => base.auto.brawlKingRows().map((r) => ({ ...r, auto: true }))),
  "Brawl King's bonus on ranged attacks": (d) => fn(d, "brawlKingRows", () => base.auto.brawlKingRows().map((r) => ({ ...r, when: { checkTypes: ["attack"] } }))),
  "Brawl King's bonus is a circumstance bonus": (d) => fn(d, "brawlKingRows", () => base.auto.brawlKingRows().map((r) => ({ ...r, type: "circumstance" }))),
  "Brawl King's target keeps its reactions": (d) => wire(d, "source", "system: { noReactions: true }, expiry", "system: {}, expiry"),
  "Pitfighter's penalty is never spent": (d) => fn(d, "pitfighterRow", () => ({ ...base.auto.pitfighterRow(), oneShot: false })),
  "Pitfighter's penalty is −1": (d) => fn(d, "pitfighterRow", () => ({ ...base.auto.pitfighterRow(), value: -1 })),
  "Veil Counter leaves the Step": (d) => fn(d, "veilCounterHold", () => ({ statBonuses: base.auto.veilCounterHold().statBonuses })),
  "Veil Counter takes 5 feet": (d) => fn(d, "veilCounterHold", () => ({ ...base.auto.veilCounterHold(), statBonuses: [{ target: "speed", type: "untyped", value: -5, label: "Veil Counter" }] })),
  "Pressure Point Mastery keeps the damage": (d) => { d.auto = { ...d.auto, PRESSURE_POINT_ANSWER: { ...base.auto.PRESSURE_POINT_ANSWER, voidDamage: false } }; },
  "Pressure Point Mastery raises two steps": (d) => { d.auto = { ...d.auto, PRESSURE_POINT_ANSWER: { ...base.auto.PRESSURE_POINT_ANSWER, raise: 2 } }; },
  "Longarm's box is offered on every melee attack": (d) => { delete d.longarm.flags[SYS].conditionals[0].when.reaction; },
  /* the decisions */
  "a mark stands for ever": (d) => fn(d, "markStands", () => true),
  "Twin Throw costs 2 AP for all": (d) => fn(d, "twinThrowCost", () => 2),
  "Fast Throw saves nothing": (d) => fn(d, "twinThrowCost", () => 3),
  "an Agile second throw is penalised": (d) => fn(d, "twinThrowSecondPenalty", () => -2),
  "a missile weapon is throwable": (d) => fn(d, "throwable", (w) => ["thrown", "missile"].includes(w?.system?.attackMode) || /thrown/i.test(w?.system?.traits ?? "")),
  "Returning Strike at any range": (d) => fn(d, "inFirstIncrement", () => true),
  "Ambush Predator raises a Deadly": (d) => fn(d, "ambushPredatorAnswer", (x = {}) => { const r = base.auto.ambushPredatorAnswer(x); return r?.flatFooted ? { raise: 1, flatFooted: false } : r; }),
  "Ambush Predator when detected": (d) => fn(d, "ambushPredatorAnswer", (x = {}) => base.auto.ambushPredatorAnswer({ ...x, undetected: true })),
  "Ambush Predator on every critical of the turn": (d) => fn(d, "ambushPredatorAnswer", (x = {}) => base.auto.ambushPredatorAnswer({ ...x, already: false })),
  "Ambush Predator against any creature": (d) => fn(d, "ambushPredatorAnswer", (x = {}) => base.auto.ambushPredatorAnswer({ ...x, prey: true })),
  "Pressure Point Mastery on a Deadly": (d) => fn(d, "pressurePointOffered", ({ severity = "", melee = false } = {}) => Boolean(melee) && Boolean(severity)),
  "Pressure Point Mastery at range": (d) => fn(d, "pressurePointOffered", ({ severity = "" } = {}) => ["minor", "serious"].includes(severity)),
  "Perfect Hunter's Failure drops to 0 HP": (d) => fn(d, "perfectHunterResult", (x) => (String(x).toLowerCase() === "failure" ? "dying" : base.auto.perfectHunterResult(x))),
  "Perfect Hunter's Fumble kills": (d) => fn(d, "perfectHunterResult", (x) => (String(x).toLowerCase() === "fumble" ? "killed" : base.auto.perfectHunterResult(x))),
  "a Critical save is not a Success": (d) => fn(d, "perfectHunterResult", (x) => (String(x).toLowerCase() === "critical" ? "" : base.auto.perfectHunterResult(x))),
  "a Partial rounds up": (d) => fn(d, "perfectHunterExtra", (n) => Math.max(0, Math.ceil(Number(n) / 2))),
  "Perfect Hunter in melee": (d) => fn(d, "perfectHunterApplies", (x = {}) => base.auto.perfectHunterApplies({ ...x, melee: false })),
  "Perfect Hunter on a target not Flat-Footed": (d) => fn(d, "perfectHunterApplies", (x = {}) => base.auto.perfectHunterApplies({ ...x, flatFooted: true })),
  "Warding Tip's penalty is untyped": (d) => { d.auto = { ...d.auto, WARDING_TIP_ROW: { ...base.auto.WARDING_TIP_ROW, type: "untyped" } }; },
  "a stance is free": (d) => stance(d, "Brawl King", { apCost: 0 }),
  /* the registrations and the wiring */
  "the critical offers are not registered": (d) => wire(d, "registration", "  for (const [key, spec] of Object.entries(B8B_CRITICAL_REACTIONS)) api.registerCriticalReaction(key, spec, moduleId);\n", ""),
  "a step is not registered": (d) => { const { "eos-b8b-veil-counter": _gone, ...rest } = d.auto.B8B_REACTION_STEPS; d.auto = { ...d.auto, B8B_REACTION_STEPS: rest }; },
  "a Use is missing": (d) => { const { "twin throw": _gone, ...rest } = d.auto.BLOCK8B_AUTOMATIONS; d.auto = { ...d.auto, BLOCK8B_AUTOMATIONS: rest }; },
  "the manifest needs an older core": (d) => { d.wiring.manifest.relationships.systems[0].compatibility.minimum = "3.721.21"; },
  "the script needs an older core": (d) => wire(d, "script", "const REQUIRED_SYSTEM = \"3.721.33\";", "const REQUIRED_SYSTEM = \"3.721.21\";"),
  "the Strike hook is not wired": (d) => wire(d, "script", "Hooks.on(\"trgPrimeStrikeResolved\", (ctx) => { onStrikeResolvedB8b(ctx)", "// Hooks.on(\"trgPrimeStrikeResolved\", (ctx) => { onStrikeResolvedB8b(ctx)"),
  "the initiative hook is not wired": (d) => wire(d, "script", "Hooks.on(\"trgPrimeInitiativeRolled\", (ctx) => { onInitiativeRolledB8b(ctx)", "// Hooks.on(\"trgPrimeInitiativeRolled\", (ctx) => { onInitiativeRolledB8b(ctx)"),
  "Iron Veil does not tell Block 8b": (d) => wire(d, "b8src", "  await B8_EXT.afterIronVeil?.(actor);\n", ""),
  "the undetected button does not tell Block 8b": (d) => wire(d, "b8src", "  await B8_EXT.afterUndetected?.(actor);\n", ""),
  "Block 8b lends nothing": (d) => wire(d, "registration", "  installBlock8bExtensions();\n", ""),
  "the undetected mark is not stamped": (d) => wire(d, "source", "module: { undetectedTurn: stampOf(actor) || \"none\" }", "module: { undetectedTurn: \"always\" }"),
  "a Flourish is not gated": (d) => wire(d, "source", "\"eosDrunkenFootwork\"", "\"eosX\""),
  "the action is paid for": (d) => wire(d, "source", "{ ...action, apCost: \"0\", name: `${action.name} (${label})` }, { reachExempt: true }", "{ ...action, name: `${action.name} (${label})` }, { reachExempt: true }"),
  "Smash & Grab spends no reaction": (d) => wire(d, "source", "if (pick && (await h().spendReaction(attacker, \"Smash & Grab\"))) {", "if (pick) {"),
  "Twin Throw outside Double Stance": (d) => wire(d, "source", "  if (!inDoubleStance(actor)) return warn(\"Twin Throw: you must be in Double Stance.\");\n", ""),
  "Twin Throw counts as one attack": (d) => wire(d, "source", "await records.setAttackCount(actor, before + 2);", "await records.setAttackCount(actor, before + 1);"),
  "Twin Throw's second Strike follows a fumble": (d) => wire(d, "source", "if (one && !one.attackFumbled) {", "if (one) {"),
  "Twin Throw may inflict two criticals": (d) => wire(d, "source", "noCritical: Boolean(hit && one?.attackOutcome?.critical), drWaived: hit", "drWaived: hit"),
  "Returning Strike is free": (d) => wire(d, "source", "  if (!(await spendAP(actor, 1))) return false;\n  await used();", "  await used();"),
  "Returning Strike beyond the first increment": (d) => wire(d, "source", "if (!inFirstIncrement(feet, inc)) return warn(", "if (false) return warn("),
  "Veil Counter out of reach": (d) => wire(d, "source", "if (!Number.isFinite(feet) || feet <= reach) {\n          await h().askReactor(missed, { title: \"Veil Counter\"", "if (true) {\n          await h().askReactor(missed, { title: \"Veil Counter\""),
  "Veil Counter's hold never ends with your turn": (d) => wire(d, "source", "system: veilCounterHold(), expiry: S().untilStartOfNextTurn(actor)", "system: veilCounterHold()"),
  "Warding Tip's −2 on a miss": (d) => wire(d, "source", "if (answer && answer !== \"no\" && result === true) return { modifiers: [{ ...WARDING_TIP_ROW", "if (answer && answer !== \"no\") return { modifiers: [{ ...WARDING_TIP_ROW"),
  "Warding Tip beyond the weapon's reach": (d) => wire(d, "source", "        if (Number.isFinite(feet) && feet > reachOf(warden, weapon)) continue;\n", ""),
  "Perfect Hunter drops a creature unconfirmed": (d) => wire(d, "source", "await h().askReactor(target, { title: \"Perfect Hunter (GM)\"", "await applyNow(target, { title: \"Perfect Hunter (GM)\""),
  "Perfect Hunter asks a player to confirm": (d) => wire(d, "source", "  if (target.hasPlayerOwner) return void", "  if (false) return void"),
  "Perfect Hunter's Failure leaves more than 1 HP": (d) => wire(d, "source", "if (hp > 1) await target.update({ \"system.resources.hp.value\": 1 });", "if (hp > 1) await target.update({ \"system.resources.hp.value\": 2 });"),
  "Brawl King silences every enemy struck": (d) => wire(d, "source", "attacker.getFlag(MODULE_ID, \"brawlKingTurn\") !== stamp", "true"),
  "Brawl King's Refocus every critical": (d) => wire(d, "source", "attacker.getFlag(MODULE_ID, \"brawlKingRefocus\") !== (combat?.id ?? \"none\")", "true"),
  "Instinctive Throw while surprised": (d) => wire(d, "source", "if (wantsThrow && !surprised) await", "if (wantsThrow) await"),
  "Mobile Thrower with no thrown weapon": (d) => wire(d, "source", "  if (name === \"Mobile Thrower\" && !readyWeapons(actor).some(throwable)) return warn(\"Mobile Thrower: you must be wielding a thrown weapon.\");\n", ""),
  "a stance is not marked": (d) => wire(d, "source", "[MODULE_ID]: { b8Stance: name } }", "}"),
  "the critical's group is not read by Smash & Grab": (d) => wire(d, "source", "featOf(attacker, \"Smash & Grab\") && brawlingStrike(attacker, ctx.weapon, group)", "featOf(attacker, \"Smash & Grab\") && brawlingStrike(attacker, ctx.weapon)"),
  "a kill sets the defeated mark": (d) => wire(d, "source", "some((s) => s?.id === \"dead\") ? \"dead\" : ", ""),
  "Warding Tip leaves the user's targets changed": (d) => wire(d, "source", "await strikeAimedAt(foe, () => h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, reachAlreadyEstablished: true, optionLabel: \"Warding Tip\" }));", "await h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, reachAlreadyEstablished: true, optionLabel: \"Warding Tip\" });"),
  "the kept targets are not put back": (d) => wire(d, "source", "    for (const t of kept) t.setTarget?.(true, { user: globalThis.game.user, releaseOthers: false });\n", ""),
  "Smash & Grab on a reaction's Strike": (d) => wire(d, "source", "ctx.critical && !ctx.isReaction && featOf(attacker, \"Smash & Grab\")", "ctx.critical && featOf(attacker, \"Smash & Grab\")"),
  "Leverage the Blade on a reaction's Strike": (d) => wire(d, "source", "ctx.melee && !ctx.isReaction && hasReach(ctx.weapon)", "ctx.melee && hasReach(ctx.weapon)"),
  "the critical's group outlives its Strike": (d) => wire(d, "source", "  KNOWN_GROUP.delete(attacker.uuid);\n", ""),
  "the group offer is lost": (d) => { const { "eos-critical-group": _gone, ...rest } = d.auto.B8B_CRITICAL_REACTIONS; d.auto = { ...d.auto, B8B_CRITICAL_REACTIONS: rest }; },
  "a Step provokes": (d) => wire(d, "source", "{ maxFeet: 5, speedKey: \"\", provokes: false,", "{ maxFeet: 5, speedKey: \"\", provokes: true,"),
  "Longarm's box is pre-ticked": (d) => wire(d, "b8content", "scope: \"An attack of opportunity (with a Reach weapon)\", auto: false,", "scope: \"An attack of opportunity (with a Reach weapon)\", auto: true,")
};

const FNS = ["auto", "content", "core", "registerContent"];
let survived = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const plain = { ...base };
  for (const k of FNS) plain[k] = null;
  const d = structuredClone(plain);
  for (const k of FNS) d[k] = base[k];
  d.auto = { ...base.auto };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR    ${name}: ${err.message}`); survived += 1; continue; }
  let r;
  try { r = await runChecks(d); } catch { r = { failures: ["threw"] }; if (process.env.SHOW_THROWS) console.log(`  (threw)   ${name}`); }
  if (r.failures.length) console.log(`  caught    ${name}`);
  else { console.log(`  SURVIVED  ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
console.log(survived ? `\nmutate-block8b: FAILED — ${survived} of ${total} not caught.` : `\nmutate-block8b: OK — all ${total} mutations caught.`);
process.exit(survived ? 1 : 0);
