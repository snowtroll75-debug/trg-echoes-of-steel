#!/usr/bin/env node
/**
 * verify-block8b — Block 8b: the 20 archetype feats (Chapter 5) of Bruiser,
 * Ghostwood Stalker, Hurling Master, Iron Veil Disciple and Longarm Disciple.
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block8b.mjs
 *
 * What is checked: the book against the packs (1), the declarations through
 * the core's own readers (2), the module's decisions (3), the registrations
 * through the core's API (4), how it is wired (5).
 *
 * HARNESS ONLY. Nothing here drives Foundry: the Use buttons, the offers and
 * the hooks are read as source, not run.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "trpg-prime"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const MOD = "trg-echoes-of-steel";
process.on("unhandledRejection", (err) => { if (!/\/systems\/trg-prime\//.test(String(err?.message ?? "") + String(err?.url ?? ""))) throw err; });
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b8b-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const auto = await load(ROOT, "module", "block8b-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block8b.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  return {
    book: readJson(path.join(ROOT, "tools", "content", "book-text-block7.json")).feats,
    feats: feats.filter((f) => f.flags?.[SYS]?.eosBlock8b), otherFeats: feats.filter((f) => !f.flags?.[SYS]?.eosBlock8b),
    compiledFeats: await readPack(path.join(ROOT, "packs", "eos-feats")),
    auto: { ...auto }, content: { ...content }, registerContent: reg.registerContent,
    core: {
      featNames: readJson(path.join(DUMP, "feats.json")).map((f) => f.name),
      conditionals: await load(CORE, "module", "conditionals.mjs"), thrown: await load(CORE, "module", "combat", "thrown-weapons.mjs"),
      ranged: await load(CORE, "module", "combat", "ranged.mjs"), raise: await load(CORE, "module", "combat", "critical-raise.mjs"),
      forbidden: await load(CORE, "module", "combat", "forbidden-actions.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      api: await load(CORE, "module", "module-api.mjs"),
      src: {
        system: readJson(path.join(CORE, "system.json")), check: fs.readFileSync(path.join(CORE, "module", "dice", "check.mjs"), "utf8"), attack: fs.readFileSync(path.join(CORE, "module", "combat", "attack-workflow.mjs"), "utf8"),
        basicActions: fs.readFileSync(path.join(CORE, "module", "data", "basic-actions.mjs"), "utf8"), skillActions: fs.readFileSync(path.join(CORE, "module", "data", "skill-actions.mjs"), "utf8"),
        reactions: fs.readFileSync(path.join(CORE, "module", "combat", "reactions.mjs"), "utf8"), opportunity: fs.readFileSync(path.join(CORE, "module", "combat", "opportunity.mjs"), "utf8"), actionReach: fs.readFileSync(path.join(CORE, "module", "combat", "action-reach.mjs"), "utf8")
      }
    },
    wiring: {
      registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")),
      source: read("module", "block8b-automations.mjs"), b8src: read("module", "block8-automations.mjs"), b8content: read("tools", "content", "block8.mjs")
    },
    longarm: feats.find((f) => f.name === "Longarm Disciple")
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
const norm = (x) => strip(x).replace(/^-\s+/, "").replace(/\s+([:;,.])/g, "$1");

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = d.auto, C = d.core, K = d.content;
  const ft = (n) => d.feats.find((f) => f.name === n);
  const text = (n) => norm(ft(n)?.system?.description ?? "");
  const src = d.wiring.source;
  const names = Object.values(A.FEATS_8B).flat();

  // ---- 1. the book and the packs ----
  ok("1.1 twenty feats: Bruiser 4, Ghostwood Stalker 3, Hurling Master 7, Iron Veil Disciple 3, Longarm Disciple 3", K.SCOPE_8B.length === 20 && d.feats.length === 20 && same(Object.values(A.FEATS_8B).map((l) => l.length), [4, 3, 7, 3, 3]) && same(d.feats.map((f) => f.name).sort(), [...names].sort()));
  ok("1.2 each is a class feat that carries its archetype as its first trait, which the core's picker gates on", Object.entries(A.FEATS_8B).every(([arch, list]) => list.every((n) => ft(n)?.system?.category === "Class" && ft(n).system.traits.split(", ")[0] === arch)));
  ok("1.3 the printed traits are kept", ft("Returning Strike")?.system?.traits === "Hurling Master, Attack, Flourish" && ft("Brawl King")?.system?.traits === "Bruiser, Stance" && ft("Perfect Hunter")?.system?.traits === "Ghostwood Stalker, Flourish" && ft("Sudden Reposition")?.system?.traits === "Iron Veil Disciple, Movement" && ft("Pressure Point Mastery")?.system?.traits === "Iron Veil Disciple, Martial" && ft("Piercing Step")?.system?.traits === "Longarm Disciple, Attack, Flourish");
  ok("1.4 Mobile Thrower has the Stance trait Graham added (Q1), which V1.8 prints, and says so", ft("Mobile Thrower")?.system?.traits === "Hurling Master, Stance" && /A stance of its own \(V1\.8's Stance trait; Graham, 6 December 2026\)/.test(text("Mobile Thrower")) && d.book["MOBILE THROWER"].traitsLine === "HURLING MASTER STANCE");
  ok("1.5 every printed rule line is in its feat, but the two of Perfect Hunter that Graham rewrote", K.SCOPE_8B.every((printed) => {
    const f = d.feats.find((x) => x.name.toUpperCase() === printed);
    const changed = Object.keys(K.TEXT_FIXES_8B[printed]?.replace ?? {});
    return f && d.book[printed].text.filter((l) => !changed.includes(l)).every((l) => norm(f.system.description).includes(norm(l)));
  }));
  ok("1.6 Perfect Hunter's results are Graham's of 6 December 2026 (Q4): Failure 1 HP, Fumble 0 HP and dying, Blunder killed; Death's Door is gone", /Failure The target is immediately reduced to 1 HP\./.test(text("Perfect Hunter")) && /Fumble The target is immediately reduced to 0 HP and gains the dying condition\./.test(text("Perfect Hunter")) && /Blunder The attack kills the target instantly\. Treat as an UM 100 on the critical roll\./.test(text("Perfect Hunter")) && !/takes it to Death's Door/.test(text("Perfect Hunter")) && /Partial The damage of your attack is increased by 50%\./.test(text("Perfect Hunter")) && /Failure and Fumble as V1\.8 prints them \(Graham, 6 December 2026\)/.test(text("Perfect Hunter")));
  ok("1.7 prerequisites as the picker reads them: each skill its own ranks (reading 1), a bare ability its modifier", ft("Brawl King")?.system?.prerequisites === "Acrobatics 12 ranks, Athletics 12 ranks, Smash & Grab" && ft("Ambush Predator")?.system?.prerequisites === "Stealth 10 ranks, Survival 10 ranks, Silent Pursuit" && ft("Returning Strike")?.system?.prerequisites === "Dex +3, Quick Draw" && ft("Returning Stance")?.system?.prerequisites === "Dex +4, Returning Strike, BAB +6" && ft("Twin Throw")?.system?.prerequisites === "Dex +3, BAB +4, Double Stance" && ft("Fast Throw")?.system?.prerequisites === "Dex +4, BAB +6, Twin Throw");
  ok("1.8 the rest keep the printed prerequisite", K.SCOPE_8B.filter((p) => !K.PREREQUISITES_8B[p]).every((p) => d.feats.find((x) => x.name.toUpperCase() === p)?.system?.prerequisites === d.book[p].prerequisites.replace(/\.$/, "").trim()) && ft("Perfect Hunter").system.prerequisites === "Stealth 18 ranks, Ambush Predator, Precise Shot");
  ok("1.9 every feat says what the module does", d.feats.every((f) => /(Use|Offered on screen|Applied automatically|By hand): /.test(strip(f.system.description))));
  ok("1.10 none takes a core feat's name, and Gunslinger's four are Block 10b's (0.15.0), not these", d.feats.every((f) => !C.featNames.includes(f.name)) && !d.feats.some((f) => /gunslinger/i.test(f.system?.traits ?? "")) && d.otherFeats.filter((f) => /gunslinger/i.test(f.system?.traits ?? "") && f.system?.category === "Class").every((f) => f.flags?.[SYS]?.eosBlock10b === true));
  ok("1.11 the compiled pack holds the same twenty", d.feats.every((f) => { const c = d.compiledFeats.find((x) => x._id === f._id); return c && c.name === f.name && c.system.description === f.system.description && c.system.traits === f.system.traits && c.system.prerequisites === f.system.prerequisites; }));
  ok("1.12 Silent Pursuit and Deceptive Throw carry a note; nothing else carries an effect", ["Silent Pursuit", "Deceptive Throw"].every((n) => ft(n)?.effects?.length === 1 && ft(n).effects[0].flags?.[SYS]?.featNote === true) && d.feats.filter((f) => !["Silent Pursuit", "Deceptive Throw"].includes(f.name)).every((f) => (f.effects ?? []).length === 0));

  // ---- 2. the declarations, through the core's own readers (TRG Prime 3.721.22) ----
  const carrier = (name) => [{ name, flags: { [SYS]: A.STANCES_8B[name].flags } }];
  ok("2.1 Returning Stance (T1): a thrown weapon returns within the first increment only", same(C.thrown.declaredThrownReturn(carrier("Returning Stance"), { increment: 1 }), { returns: true, label: "Returning Stance" }) && C.thrown.declaredThrownReturn(carrier("Returning Stance"), { increment: 2 }).returns === false);
  ok("2.2 Returning Strike's one-Strike effect declares the same, under its own name", /system: \{ thrownReturns: \{ firstIncrementOnly: true, label: "Returning Strike" \} \}, module: \{ returningStrike: true \}/.test(src) && /\} finally \{\n    await dropMine\(actor, "returningStrike"\);/.test(src));
  ok("2.3 Mobile Thrower (T2): thrown Strikes provoke nothing; a missile weapon's still do", same(C.ranged.rangedStrikeProvokes(carrier("Mobile Thrower"), { thrown: true }), { provokes: false, label: "Mobile Thrower" }) && C.ranged.rangedStrikeProvokes(carrier("Mobile Thrower"), { thrown: false }).provokes === true && C.ranged.rangedStrikeProvokes(carrier("Returning Stance"), { thrown: true }).provokes === true);
  ok("2.4 Mobile Thrower's attack of opportunity (T3) needs nothing: the core refuses only a missile weapon for it", /attacks\.find\(\(w\) => w\.system\?\.attackMode !== "missile"\)/.test(C.src.opportunity) && !/attackMode !== "thrown"/.test(C.src.opportunity));
  {
    const row = C.conditionals.normaliseConditional(A.brawlKingRows()[0], { id: "s", name: "Brawl King" });
    ok("2.5 Brawl King: +1 class on a melee attack (reading 4), a tick box, and on nothing else", row?.value === 1 && row.type === "class" && row.auto === false && C.conditionals.matchesCheck(row, { checkType: "attack", attackMode: "melee" }) && !C.conditionals.matchesCheck(row, { checkType: "attack", attackMode: "ranged" }) && !C.conditionals.matchesCheck(row, { checkType: "skill" }));
  }
  ok("2.6 Brawl King's no-reactions state is the core's own flag", /system: \{ noReactions: true \}, expiry: S\(\)\.untilStartOfNextTurn\(target\)/.test(src) && /getFlag\?\.\("trg-prime", "noReactions"\) === true/.test(C.src.reactions));
  {
    const row = C.conditionals.normaliseConditional(A.pitfighterRow(), { id: "e", name: "Pitfighter", kind: "effect" });
    ok("2.7 Pitfighter's Precision: −2 circumstance on the next attack roll, spent by it", row?.value === -2 && row.type === "circumstance" && row.oneShot === true && row.auto === true && C.conditionals.matchesCheck(row, { checkType: "attack", attackMode: "ranged" }) && !C.conditionals.matchesCheck(row, { checkType: "save" }));
  }
  {
    const hold = [{ name: "Veil Counter", flags: { [SYS]: A.veilCounterHold() } }];
    ok("2.8 Veil Counter: the core refuses the Step, by its own key, and takes 10 feet of Speed", C.forbidden.declaredForbiddenActions(hold).get("step") === "Veil Counter" && /key: "step"/.test(C.src.basicActions) && same(C.statRows.declaredStatRows(hold).map((r) => [r.target, r.value]), [["speed", -10]]));
  }
  ok("2.9 Pressure Point Mastery (T6): no damage, one step higher, through the core's verdict", (() => { const v = C.raise.criticalKnownVerdict([A.PRESSURE_POINT_ANSWER], "minor"); return v.steps === 1 && v.to === "serious" && v.voidDamage === true && v.label === "Pressure Point Mastery" && v.lines.length === 1; })());
  ok("2.10 with Ambush Predator both raises apply, to Deadly at most (reading 9)", (() => { const amb = { raise: A.ambushPredatorAnswer({ severity: "minor", undetected: true, prey: true }).raise, label: "Ambush Predator" }; return C.raise.criticalKnownVerdict([amb, A.PRESSURE_POINT_ANSWER], "minor").to === "deadly" && C.raise.criticalKnownVerdict([amb, A.PRESSURE_POINT_ANSWER], "serious").steps === 1 && C.raise.criticalKnownVerdict([amb], "serious").to === "deadly" && C.raise.criticalKnownVerdict([amb], "serious").voidDamage === false; })());
  {
    const rows = (d.longarm?.flags?.[SYS]?.conditionals ?? []).map((r, i) => C.conditionals.normaliseConditional(r, { id: "l", name: "Longarm Disciple" }, i));
    const aoo = rows.find((r) => r?.when?.reaction === true);
    ok("2.11 Longarm Disciple's +1 on an attack of opportunity (T7) is offered on a reaction's melee attack only", Boolean(aoo) && aoo.value === 1 && aoo.type === "class" && C.conditionals.matchesCheck(aoo, { checkType: "attack", attackMode: "melee", reaction: true }) && !C.conditionals.matchesCheck(aoo, { checkType: "attack", attackMode: "melee", reaction: false }) && !C.conditionals.matchesCheck(aoo, { checkType: "attack", attackMode: "melee" }) && /reaction: Boolean\(isReaction \|\| asReaction\)/.test(C.src.attack) && /reaction: check\.reaction === true,/.test(C.src.check));
  }
  ok("2.12 Deceptive Throw (T5) needs nothing: the core does not measure Feint's range", !/feint/i.test(C.src.actionReach) && /key: "feint"/.test(C.src.skillActions));
  ok("2.13 the actions offered are the core's own, by key", ["grappleAttack", "disarmAttack", "tripAttack", "shoveAttack"].every((k) => new RegExp(`key: "${k}"`).test(C.src.basicActions) && src.includes(`"${k}"`)) && /key: "refocus"/.test(C.src.skillActions) && /a\.key === "refocus"/.test(src));

  // ---- 3. the module's decisions ----
  ok("3.1 a turn's stamp, and a mark that stands only in the turn it was made", A.turnStamp({ started: true, id: "c", round: 2, turn: 3 }) === "c:2:3" && A.turnStamp({ started: false, id: "c", round: 1, turn: 0 }) === "" && A.turnStamp(null) === "" && A.markStands("c:2:3", "c:2:3") && !A.markStands("c:2:3", "c:2:4") && !A.markStands("c:2:3", "none"));
  ok("3.2 Twin Throw: 3 AP, 2 with Fast Throw; −2 on the second unless Agile", A.twinThrowCost(false) === 3 && A.twinThrowCost(true) === 2 && A.twinThrowSecondPenalty("Thrown 10 ft") === -2 && A.twinThrowSecondPenalty("Agile, Thrown 10 ft") === 0);
  ok("3.3 a weapon that can be thrown, and one with Reach", A.throwable({ system: { attackMode: "thrown" } }) && A.throwable({ system: { attackMode: "melee", traits: "Agile, Thrown 10 ft" } }) && !A.throwable({ system: { attackMode: "melee", traits: "Reach" } }) && !A.throwable({ system: { attackMode: "missile", traits: "Range 60" } }) && A.hasReach({ system: { traits: "Reach, Trip" } }) && !A.hasReach({ system: { traits: "Trip" } }));
  ok("3.4 Returning Strike's range: within the first increment; an unknown distance refuses nothing", A.inFirstIncrement(20, 20) && !A.inFirstIncrement(25, 20) && A.inFirstIncrement(NaN, 20) && A.inFirstIncrement(25, 0));
  ok("3.5 Ambush Predator: one step higher on the turn's first weapon critical at undetected prey; a Deadly lays Flat-Footed instead", same(A.ambushPredatorAnswer({ severity: "minor", undetected: true, prey: true }), { raise: 1, flatFooted: false }) && same(A.ambushPredatorAnswer({ severity: "Serious", undetected: true, prey: true }), { raise: 1, flatFooted: false }) && same(A.ambushPredatorAnswer({ severity: "deadly", undetected: true, prey: true }), { raise: 0, flatFooted: true }));
  ok("3.6 and not otherwise: detected, not the prey, a second critical this turn, no weapon, no critical", [{ undetected: false, prey: true }, { undetected: true, prey: false }, { undetected: true, prey: true, already: true }, { undetected: true, prey: true, weapon: false }].every((x) => A.ambushPredatorAnswer({ severity: "minor", ...x }) === null) && A.ambushPredatorAnswer({ severity: "", undetected: true, prey: true }) === null);
  ok("3.7 Pressure Point Mastery: a melee critical below Deadly", A.pressurePointOffered({ severity: "minor", melee: true }) && A.pressurePointOffered({ severity: "serious", melee: true }) && !A.pressurePointOffered({ severity: "deadly", melee: true }) && !A.pressurePointOffered({ severity: "minor", melee: false }) && !A.pressurePointOffered({ severity: "", melee: true }));
  ok("3.8 Perfect Hunter's save, as Graham rewrote it (Q4); a Critical or Heroic is a Success (reading 8)", same(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder", ""].map(A.perfectHunterResult), ["normal", "normal", "normal", "half", "oneHP", "dying", "killed", ""]));
  ok("3.9 a Partial: half the damage dealt, rounded down", A.perfectHunterExtra(15) === 7 && A.perfectHunterExtra(1) === 0 && A.perfectHunterExtra(0) === 0 && A.perfectHunterExtra(-4) === 0);
  ok("3.10 Perfect Hunter needs all of: a ranged hit, hunted prey, undetected, the target Flat-Footed", A.perfectHunterApplies({ hits: true, melee: false, prey: true, undetected: true, flatFooted: true }) && [{ hits: false }, { melee: true }, { prey: false }, { undetected: false }, { flatFooted: false }].every((x) => !A.perfectHunterApplies({ hits: true, melee: false, prey: true, undetected: true, flatFooted: true, ...x })));
  ok("3.11 Warding Tip's −2 is a circumstance penalty (reading 10)", A.WARDING_TIP_ROW.value === -2 && A.WARDING_TIP_ROW.type === "circumstance");
  ok("3.12 the stances cost 1 AP, as the core's do (reading 4), and are three", same(Object.keys(A.STANCES_8B), ["Returning Stance", "Mobile Thrower", "Brawl King"]) && Object.values(A.STANCES_8B).every((s) => s.apCost === 1));

  // ---- 4. the registrations, through the core's API ----
  const api = C.api;
  const before = api.registrationProblems?.().length ?? 0;
  let registered = false;
  try { d.registerContent({ ...api, registerSkillActions: api.queueSkillActions, registerBasicActions: api.queueBasicActions, registerFeatAutomation: api.queueFeatAutomation, registerClassSkillGrant: api.queueClassSkillGrant, registerDefenceOffer: () => true }, MOD); registered = true; } catch { registered = false; }
  ok("4.1 registerContent runs against the core's API with no problem reported", registered && (api.registrationProblems?.().length ?? 0) - before === 0);
  ok("4.2 the core takes a critical reaction that is { known } alone (3.721.22): three offers, and the weapon group kept for the hook", typeof api.registeredCriticalKnownOffers === "function" && same(Object.keys(A.B8B_CRITICAL_REACTIONS), ["eos-critical-group", "eos-pitfighters-precision", "eos-ambush-predator", "eos-pressure-point-mastery"]) && Object.values(A.B8B_CRITICAL_REACTIONS).every((r) => typeof r.known === "function" && !r.before && !r.after) && api.registeredCriticalKnownOffers().length >= 4);
  ok("4.3 a known offer with nothing to answer answers nothing", Object.values(A.B8B_CRITICAL_REACTIONS).every((r) => r.known({}) === null));
  ok("4.4 Warding Tip is asked before the attack; Drunken Footwork and Veil Counter after a miss", typeof A.B8B_CHECK_REACTIONS["eos-warding-tip"].before === "function" && typeof A.B8B_CHECK_REACTIONS["eos-warding-tip"].after === "function" && /registerCheckReaction\(key, spec, moduleId\);\n  for \(const \[key, spec\] of Object\.entries\(B8B_CRITICAL_REACTIONS\)\) api\.registerCriticalReaction\(key, spec, moduleId\);/.test(d.wiring.registration));
  ok("4.5 every step asked for is registered", [...src.matchAll(/step: "(eos-b8b-[a-z-]+)"/g)].map((m) => m[1]).every((s) => typeof A.B8B_REACTION_STEPS[s] === "function") && Object.keys(A.B8B_REACTION_STEPS).length === 6);
  ok("4.6 every feat with a Use or an offer has its entry; the four without have none", same(Object.keys(A.BLOCK8B_AUTOMATIONS).sort(), names.map((n) => n.toLowerCase()).filter((n) => !["silent pursuit", "fast throw", "deceptive throw"].includes(n)).sort()) && Object.values(A.BLOCK8B_AUTOMATIONS).every((e) => e.hint && typeof e.use === "function"));
  ok("4.7 the manifest is 0.12.0 or 0.12.1 and needs 3.721.22 (0.13.0: 3.721.24), in both places, and the core at hand is that or later", ((["0.12.0", "0.12.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.22" && /const REQUIRED_SYSTEM = "3\.721\.22";/.test(d.wiring.script)) || (["0.13.0", "0.13.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.24" && /const REQUIRED_SYSTEM = "3\.721\.24";/.test(d.wiring.script)) || (((["0.13.2", "0.14.0"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.25" && /const REQUIRED_SYSTEM = "3\.721\.25";/.test(d.wiring.script)) || ((d.wiring.manifest.version === "0.14.1" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.26" && /const REQUIRED_SYSTEM = "3\.721\.26";/.test(d.wiring.script)) || (((d.wiring.manifest.version === "0.14.2" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.27" && /const REQUIRED_SYSTEM = "3\.721\.27";/.test(d.wiring.script)) || (["0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && ((!["0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.28" && /const REQUIRED_SYSTEM = "3\.721\.28";/.test(d.wiring.script)) || ((d.wiring.manifest.version === "0.15.3" && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.29" && /const REQUIRED_SYSTEM = "3\.721\.29";/.test(d.wiring.script)) || ((["0.16.0", "0.16.1"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.30" && /const REQUIRED_SYSTEM = "3\.721\.30";/.test(d.wiring.script)) || (["0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.11"].includes(d.wiring.manifest.version) && ["3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && /const REQUIRED_SYSTEM = "3\.721\.3[23]";/.test(d.wiring.script)))))))))))) && Number(C.src.system.version.split(".")[2]) >= 22);

  // ---- 5. how it is wired ----
  ok("5.1 the hooks: after a Strike, and at initiative", /\nHooks\.on\("trgPrimeStrikeResolved", \(ctx\) => \{ onStrikeResolvedB8b\(ctx\)/.test(d.wiring.script) && /\nHooks\.on\("trgPrimeInitiativeRolled", \(ctx\) => \{ onInitiativeRolledB8b\(ctx\)/.test(d.wiring.script));
  ok("5.2 Block 8a lends its Iron Veil and its \"undetected\" button", /export const B8_EXT = \{\};/.test(d.wiring.b8src) && /await B8_EXT\.afterIronVeil\?\.\(actor\);/.test(d.wiring.b8src) && /await B8_EXT\.afterUndetected\?\.\(actor\);/.test(d.wiring.b8src) && /installBlock8bExtensions\(\);/.test(d.wiring.registration) && /B8_EXT\.afterIronVeil = async \(actor\) => \{ if \(featOf\(actor, "Sudden Reposition"\)\) await stepFree\(actor, "Sudden Reposition"\); \};/.test(src));
  ok("5.3 \"undetected\" (Q2) is the player's declaration: the mark is laid for the turn and read by its stamp", /B8_EXT\.afterUndetected = async \(actor\) => \{ if \(featOf\(actor, "Ambush Predator"\) \|\| featOf\(actor, "Perfect Hunter"\)\) await markUndetected\(actor\); \};/.test(src) && /module: \{ undetectedTurn: stampOf\(actor\) \|\| "none" \}/.test(src) && /markStands\(e\.flags\[MODULE_ID\]\.undetectedTurn, stampOf\(actor\) \|\| "none"\)/.test(src));
  ok("5.4 Flourish is once a turn through the core's own record (reading 3), for the seven that have it", /const \{ traitGate, recordTraitUsage \} = await S\(\)\.core\("traits-workflow\.mjs"\);/.test(src) && ["eosReturningStrike", "eosPiercingStep", "eosPitfightersPrecision", "eosDrunkenFootwork", "eosWardingTip", "eosPerfectHunter", "eosLeverageTheBlade"].every((k) => src.includes(`"${k}"`)) && d.feats.filter((f) => /\bFlourish\b/.test(f.system.traits)).length === 7);
  ok("5.5 \"your current MAP\" (reading 2): the core's action at 0 AP, its reach not measured again", /resolveAction\(actor, \{ \.\.\.action, apCost: "0", name: `\$\{action\.name\} \(\$\{label\}\)` \}, \{ reachExempt: true \}\)/.test(src));
  ok("5.6 the reactions spend the reaction: Smash & Grab, Leverage the Blade, Drunken Footwork, Veil Counter, Warding Tip", ["Smash & Grab", "Leverage the Blade", "Drunken Footwork", "Veil Counter", "Warding Tip"].every((n) => src.includes(`spendReaction(${n === "Smash & Grab" || n === "Leverage the Blade" ? "attacker" : "actor"}, "${n}"`)));
  ok("5.7 Twin Throw: Double Stance, two throwable weapons, both Strikes at the frozen penalty, one critical, DR once, the counter moved by two", /if \(!inDoubleStance\(actor\)\) return warn\("Twin Throw: you must be in Double Stance\."\);/.test(src) && (src.match(/apPaid: true, mapFrozen: true, skipTargetPrompt: true, optionLabel: "Twin Throw"/g) ?? []).length === 2 && /noCritical: Boolean\(hit && one\?\.attackOutcome\?\.critical\), drWaived: hit/.test(src) && /await records\.setAttackCount\(actor, before \+ 2\);/.test(src) && /const cost = twinThrowCost\(Boolean\(featOf\(actor, "Fast Throw"\)\)\);/.test(src) && /if \(one && !one\.attackFumbled\) \{/.test(src));
  ok("5.8 Returning Strike: refused beyond the first increment and within reach, 1 AP, once a turn", /if \(!inFirstIncrement\(feet, inc\)\) return warn\(/.test(src) && /feet <= reachOf\(actor, weapon\)\) return warn\(/.test(src) && /if \(!\(await spendAP\(actor, 1\)\)\) return false;\n  await used\(\);/.test(src));
  ok("5.9 Veil Counter: asked only with the attacker in reach, a reaction's Strike, the hold laid on a hit until your next turn starts (reading 11: no stance needed)", /if \(!Number\.isFinite\(feet\) \|\| feet <= reach\) \{\n          await h\(\)\.askReactor\(missed, \{ title: "Veil Counter"/.test(src) && /system: veilCounterHold\(\), expiry: S\(\)\.untilStartOfNextTurn\(actor\)/.test(src) && !/inStance\(missed, "Iron Veil"\)/.test(src));
  ok("5.10 Warding Tip: the ally beside the Longarm, the attacker within the Reach weapon's reach, −2 only when the attack of opportunity hit", /S\(\)\.tokensNear\(victim, 5, \(t\) => t\.actor && t\.actor !== ctx\.actor && featOf\(t\.actor, "Warding Tip"\) && S\(\)\.sameSide\(t, victimToken\)\)/.test(src) && /if \(Number\.isFinite\(feet\) && feet > reachOf\(warden, weapon\)\) continue;/.test(src) && /if \(answer && answer !== "no" && result === true\) return \{ modifiers: \[\{ \.\.\.WARDING_TIP_ROW/.test(src) && /const hit = Boolean\(check\?\.attackOutcome\?\.hits\);[\s\S]{0,400}return hit;/.test(src));
  ok("5.11 Perfect Hunter: the save against the Attack DC; a drop or a kill is put to whoever owns the target, the GM for a creature (Q3); a player's character by hand", /const dc = whole\(attacker\.system\?\.combat\?\.attack\?\.dc\);/.test(src) && /if \(target\.hasPlayerOwner\) return void/.test(src) && /await h\(\)\.askReactor\(target, \{ title: "Perfect Hunter \(GM\)"/.test(src) && /step: "eos-b8b-perfect-hunter", data: \{ result \}/.test(src));
  ok("5.12 what the GM confirms: 1 HP; or all its HP in damage; and the defeated mark for a kill", /if \(hp > 1\) await target\.update\(\{ "system\.resources\.hp\.value": 1 \}\);/.test(src) && /applyTypedDamage\(target, \{ amount: hp \+ whole\(target\.system\?\.resources\?\.hp\?\.temp\), type: "untyped", dr: 0 \}\)/.test(src) && /toggleStatusEffect\?\.\(dead, \{ active: true, overlay: true \}\)/.test(src));
  ok("5.13 Brawl King: the first enemy hit each turn, and the Refocus once an encounter", /attacker\.getFlag\(MODULE_ID, "brawlKingTurn"\) !== stamp/.test(src) && /attacker\.getFlag\(MODULE_ID, "brawlKingRefocus"\) !== \(combat\?\.id \?\? "none"\)/.test(src) && /if \(!inStance\(attacker, "Brawl King"\) \|\| !ctx\.melee \|\| !brawlingStrike\(attacker, ctx\.weapon, group\)\) return;/.test(src));
  ok("5.18 a critical's weapon group is the Strike's own reading (an improvised weapon is Brawling for a Bruiser), kept from the known offer for the hook and dropped after it", A.B8B_CRITICAL_REACTIONS["eos-critical-group"].known({ attacker: { uuid: "Actor.A" }, attackGroup: "Brawling" }) === null && /const group = ctx\.critical \? KNOWN_GROUP\.get\(attacker\.uuid\) \?\? "" : "";\n  KNOWN_GROUP\.delete\(attacker\.uuid\);/.test(src) && /!ctx\.isReaction && featOf\(attacker, "Smash & Grab"\) && brawlingStrike\(attacker, ctx\.weapon, group\)/.test(src) && /lower\(group\) === "brawling" \|\| isBrawling\(weapon\)/.test(src));
  ok("5.14 at initiative: Instinctive Throw not if surprised (reading 12); Iron Veil surprised or not; once an encounter", /if \(wantsThrow && !surprised\) await h\(\)\.askReactor\(actor, \{ title: "Instinctive Throw"/.test(src) && /if \(wantsVeil\) await h\(\)\.askReactor\(actor, \{ title: "Sudden Reposition"/.test(src) && /if \(done === combat\.id\) return;/.test(src) && /getFlag\?\.\(SYSTEM_ID, "surprised"\)/.test(src));
  ok("5.15 the stances go through the core's stance rules, marked as Block 8's are; Mobile Thrower needs a thrown weapon wielded", /await h\(\)\.enterStance\(actor, item, \{\n    name, apCost: spec\.apCost, description: spec\.lines\.join\(" "\),\n    flags: \{ \.\.\.foundry\.utils\.deepClone\(spec\.flags\), \[MODULE_ID\]: \{ b8Stance: name \} \}/.test(src) && /if \(name === "Mobile Thrower" && !readyWeapons\(actor\)\.some\(throwable\)\) return warn\(/.test(src));
  ok("5.16 a Step is 5 feet and provokes nothing (reading 13)", /armMove\(actor, \{ maxFeet: 5, speedKey: "", provokes: false,/.test(src));
  ok("5.17 Longarm Disciple's tick box is the reaction's (0.12.0), and still a tick box: the Reach weapon is the player's to judge", /scope: "An attack of opportunity \(with a Reach weapon\)", auto: false, when: \{ checkTypes: \["attack"\], attackModes: \["melee"\], reaction: true \}/.test(d.wiring.b8content));

  // ---- 6. found live in 0.12.0 (6 December 2026), repaired in 0.12.1 ----
  ok("6.1 a kill sets the system's own \"dead\", not its defeated mark (\"dying\", which asks for a value)", /some\(\(s\) => s\?\.id === "dead"\) \? "dead" : /.test(src) && /toggleStatusEffect\?\.\(dead, \{ active: true, overlay: true \}\)/.test(src));
  ok("6.2 a reaction's Strike puts the user's own targets back: Warding Tip and Veil Counter", (src.match(/await strikeAimedAt\(foe, \(\) => h\(\)\.rollWeaponAttack\(actor, weapon, \{ isReaction: true,/g) ?? []).length === 2 && /try \{ return await run\(\); \} finally \{\n    for \(const t of Array\.from\(globalThis\.game\?\.user\?\.targets \?\? \[\]\)\) if \(!kept\.includes\(t\)\) t\.setTarget\?\.\(false,/.test(src) && /for \(const t of kept\) t\.setTarget\?\.\(true, \{ user: globalThis\.game\.user, releaseOthers: false \}\);/.test(src));
  ok("6.3 Smash & Grab and Leverage the Blade are not offered on a reaction's own Strike", /ctx\.critical && !ctx\.isReaction && featOf\(attacker, "Smash & Grab"\)/.test(src) && /ctx\.melee && !ctx\.isReaction && hasReach\(ctx\.weapon\) && featOf\(attacker, "Leverage the Blade"\)/.test(src));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block8b: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block8b: OK — ${checks} checks.`);
}
