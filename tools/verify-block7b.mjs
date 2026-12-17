#!/usr/bin/env node
/**
 * verify-block7b — Echoes of Steel, Block 7b: the 26 class feats of the core's
 * archetypes (Aegis, Armour Master, Cavalier, Vanguard, Archer) and the general
 * feat Strongbow, as Graham ruled on 4 December 2026. On core 3.721.16's D51 to D61.
 *
 *   node tools/verify-block7b.mjs   (core at $TRG_PRIME_ROOT, rulebook V1.5 at $EOS_BOOK_V15, its text boxes at
 *   $EOS_BOXES_V15, core packs dump at $TRG_PRIME_DUMP)
 *
 * Checks the packs against a fresh cut of the rulebook, every declaration
 * against the core's own readers, the module's decisions by running them,
 * and the wiring. `runChecks(data)` is exported for mutate-block7b.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "work", "trpg-prime"));
const BOOK = path.resolve(process.env.EOS_BOOK_V15 ?? path.join(ROOT, "..", "eos_src", "eos_v15_clean.md"));
const BOXES = path.resolve(process.env.EOS_BOXES_V15 ?? path.join(ROOT, "..", "eos_src", "textboxes_v15.txt"));
const DUMP = path.resolve(process.env.TRG_PRIME_DUMP ?? path.join(ROOT, "..", "coredump"));
const SYS = "trg-prime";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const clone = (v) => JSON.parse(JSON.stringify(v));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function readPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b7b-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export async function loadData() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b7bx-"));
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block7.py"), BOOK, path.join(tmp, "fresh7.json")], { stdio: "pipe" });
  execFileSync("python3", ["-I", path.join(ROOT, "tools", "content", "extract-book-block7b.py"), BOOK, BOXES, path.join(tmp, "fresh7b.json")], { stdio: "pipe" });
  const auto = await load(ROOT, "module", "block7b-automations.mjs");
  const content = await load(ROOT, "tools", "content", "block7b.mjs");
  const reg = await load(ROOT, "module", "registration.mjs");
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  // The feats of Block 8b (0.12.0) carry `eosArchetypeFeat` too, and their own `eosBlock8b`: verify-block8b reads those.
  // 0.15.0: the Gunslinger's four carry `eosArchetypeFeat` and their own `eosBlock10b`: verify-block10b reads those.
  const mine = (f) => (f.flags?.[SYS]?.eosArchetypeFeat && !f.flags?.[SYS]?.eosBlock8b && !f.flags?.[SYS]?.eosBlock10b) || f.flags?.[SYS]?.eosGeneralFeat;
  return {
    fresh7: readJson(path.join(tmp, "fresh7.json")), fresh7b: readJson(path.join(tmp, "fresh7b.json")),
    stored7: readJson(path.join(ROOT, "tools", "content", "book-text-block7.json")), stored7b: readJson(path.join(ROOT, "tools", "content", "book-text-block7b.json")),
    feats: feats.filter(mine), otherFeats: feats.filter((f) => !mine(f)),
    otherNames: ["eos-abilities", "eos-races", "eos-heritages", "eos-backgrounds", "eos-classes", "eos-spells"].flatMap((p) => readDir(path.join(ROOT, "packs-source", p)).map((d) => d.name)),
    compiled: await readPack(path.join(ROOT, "packs", "eos-feats")),
    auto: { ...auto },
    content: { SCOPE_7B: [...content.SCOPE_7B], TEXT_FIXES_7B: clone(content.TEXT_FIXES_7B), NAME_FIXES_7B: clone(content.NAME_FIXES_7B), archetypeFeatTraits: content.archetypeFeatTraits, featTitle: (await load(ROOT, "tools", "content", "block6.mjs")).featTitle },
    eligibilityCheck7b: reg.eligibilityCheck7b,
    core: {
      featNames: readJson(path.join(DUMP, "feats.json")).map((f) => f.name), abilityNames: readJson(path.join(DUMP, "abilities.json")).map((a) => a.name),
      conditionals: await load(CORE, "module", "conditionals.mjs"), statRows: await load(CORE, "module", "stat-rows.mjs"),
      mountedAp: await load(CORE, "module", "combat", "mounted-ap.mjs"), amendment: await load(CORE, "module", "combat", "armour-amendment.mjs"),
      shieldBonus: await load(CORE, "module", "combat", "shield-bonus.mjs"), forbidden: await load(CORE, "module", "combat", "forbidden-actions.mjs"),
      crAgainst: await load(CORE, "module", "combat", "critical-resistance-against.mjs"), defenceDC: await load(CORE, "module", "combat", "defence-dc.mjs"),
      oneAttack: await load(CORE, "module", "combat", "one-attack.mjs"), opportunity: await load(CORE, "module", "combat", "opportunity-rules.mjs"),
      meleeAbility: await load(CORE, "module", "combat", "melee-ability.mjs"), deathGuard: await load(CORE, "module", "combat", "death-guard.mjs"),
      prerequisites: await load(CORE, "module", "prerequisites.mjs"), api: await load(CORE, "module", "module-api.mjs"),
      actorHandle: await load(CORE, "module", "actor-handle.mjs"), mountFlow: fs.readFileSync(path.join(CORE, "module", "combat", "action-workflow.mjs"), "utf8"),
      src: { apiFlow: fs.readFileSync(path.join(CORE, "module", "module-api-workflow.mjs"), "utf8"), system: readJson(path.join(CORE, "system.json")), basicActions: fs.readFileSync(path.join(CORE, "module", "data", "basic-actions.mjs"), "utf8"), skillActions: fs.readFileSync(path.join(CORE, "module", "data", "skill-actions.mjs"), "utf8"), featsFlow: fs.readFileSync(path.join(CORE, "module", "feats-workflow.mjs"), "utf8"), stances: fs.readFileSync(path.join(CORE, "module", "combat", "basic-action-stances.mjs"), "utf8") }
    },
    wiring: { registration: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"), manifest: readJson(path.join(ROOT, "module.json")), source: read("module", "block7b-automations.mjs") }
  };
}

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
const norm = (x) => strip(x).replace(/\s+([:;,.])/g, "$1");

export function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ft = (n) => d.feats.find((f) => f.name === n);
  const fl = (doc) => doc?.flags?.[SYS] ?? {};
  const A = d.auto; const C = d.core;
  const names = d.content.SCOPE_7B.map((p) => d.content.NAME_FIXES_7B[p] ?? d.content.featTitle(p));

  /* 1. the book and the packs */
  ok("1.1 the stored cuts match a fresh cut of the rulebook (the 26 feats, Strongbow, Legendary Defender)", d.content.SCOPE_7B.every((p) => same(d.stored7.feats[p], d.fresh7.feats[p])) && same(d.stored7b, d.fresh7b));
  ok("1.2 the scope: Aegis 5, Armour Master 7, Cavalier 6, Vanguard 7, Archer 1 — every one in the book", d.content.SCOPE_7B.length === 26 && d.content.SCOPE_7B.every((p) => d.stored7.feats[p]) && ["AEGIS", "ARMOUR MASTER", "CAVALIER", "VANGUARD", "ARCHER"].map((k) => d.content.SCOPE_7B.filter((p) => d.stored7.feats[p].traitsLine.includes(k)).length).join() === "5,7,6,7,1");
  ok("1.3 27 feats in the pack (26 class, Strongbow general), none sharing a name with the core or the rest of the module", d.feats.length === 27 && new Set(d.feats.map((f) => f.name)).size === 27 && d.feats.filter((f) => f.system.category === "Class").length === 26 && ft("Strongbow")?.system?.category === "General" && d.feats.every((f) => !C.featNames.includes(f.name) && !C.abilityNames.includes(f.name) && !d.otherFeats.some((o) => o.name === f.name) && !d.otherNames.includes(f.name)));
  ok("1.4 the archetype is one trait (\"Armour Master\"), CLASS left out, CONCCENTRATE read as Concentrate (Q1)", ft("Ironwall Stance")?.system?.traits === "Armour Master, Stance" && ft("Bulwark Stance")?.system?.traits === "Aegis, Stance" && ft("Knight's Rally")?.system?.traits === "Cavalier, Concentrate, Focus" && ft("Forceful Shot")?.system?.traits === "Archer, Martial" && d.feats.every((f) => !/\bClass\b|Armour, Master|Conccentrate/.test(f.system.traits)));
  ok("1.5 each archetype's feats carry its trait, so the core's picker opens them to it", d.feats.filter((f) => f.system.category === "Class").every((f) => /\b(Aegis|Armour Master|Cavalier|Vanguard|Archer)\b/.test(f.system.traits)));
  ok("1.6 prerequisites as printed (a stray comma dropped); Strongbow's Str +3 (Q2); Hardened by Experience named as Steelshroud's prerequisite reads", ft("Valor Stance")?.system?.prerequisites === "BAB +6" && ft("Strongbow")?.system?.prerequisites === "Str +3, Bow proficiency, Weapon Focus (Bow)" && ft("Hardened by Experience") && /Hardened by Experience/.test(ft("Steelshroud Vitality")?.system?.prerequisites) && ft("Forceful Shot")?.system?.prerequisites === "BAB +8, Strongbow" && same(C.prerequisites.parsePrerequisiteClause("Str +3"), { type: "ability", key: "strength", min: 3 }));
  ok("1.7 each description carries the book's words (with Graham's corrections), then what the module does", d.content.SCOPE_7B.every((p, i) => { const f = ft(names[i]); if (!f) return false; const t = norm(f.system.description); const fix = d.content.TEXT_FIXES_7B[p]; const body = d.stored7.feats[p].text.map((l) => (fix?.from && l === fix.from ? fix.to : l)); return body.every((l) => t.includes(norm(l.replace(/^[-*]\s+/, "")))) && /(Use:|Offered on screen:|Applied automatically:|By hand:)/.test(t); }) && d.stored7b.feats.STRONGBOW.text.every((l) => norm(ft("Strongbow").system.description).includes(norm(l))));
  ok("1.8 Bulwark Stance's shield DR (Q5), Aegis of Legend's Legendary Defender (Q3) and Strongbow's Strength (Q2), each saying so", /Your Shield DR increases by \+1/.test(strip(ft("Bulwark Stance").system.description)) && !/Shield CR increases/.test(strip(ft("Bulwark Stance").system.description).split("The shield's DR, Graham's")[0]) && d.stored7b.boxes["LEGENDARY DEFENDER"].text.every((l) => norm(ft("Aegis of Legend").system.description).includes(norm(l))) && /Strength 3, Graham's of 4 December 2026/.test(strip(ft("Strongbow").system.description)) && /CR should be DR/.test(strip(ft("Bulwark Stance").system.description)));
  ok("1.9 the compiled pack matches the source", d.feats.every((f) => { const c = d.compiled.find((x) => x._id === f._id); return c && c.name === f.name && c.system.prerequisites === f.system.prerequisites && c.system.traits === f.system.traits && c.system.description === f.system.description; }));
  ok("1.10 every feat is marked as Block 7b's", d.feats.every((f) => fl(f).eosArchetypeFeat === true || fl(f).eosGeneralFeat === true));

  /* 2. the declarations, read by the core's own readers */
  const decl = (n) => (ft(n)?.effects ?? []).map((e) => ({ ...e, disabled: false }));
  ok("2.1 Ride Like the Wind declares the mounted pool: 4, 3 each (D51)", same(C.mountedAp.declaredMountedActionPoints(decl("Ride Like the Wind")), { pool: 4, perCreature: 3, label: "Ride Like the Wind" }));
  ok("2.2 Strongbow declares Strength for a bow, not a crossbow (D60)", C.meleeAbility.declaredRangedAbilities(decl("Strongbow"), { group: "Bow", traits: "Deadly, Volley" }).map((x) => x.ability).join() === "strength" && C.meleeAbility.declaredRangedAbilities(decl("Strongbow"), { group: "Bow", traits: "AR 1, Load 3, Mechanical, 2-Handed" }).length === 0);
  const rlw = C.conditionals.normaliseConditional(fl(ft("Ride Like the Wind")).conditionals?.[0], { name: "x" }, 0, {});
  ok("2.3 Ride Like the Wind's Stay in Saddle tick box: offered on that action, not ticked", Boolean(rlw) && rlw.kind === "advantage" && rlw.auto === false && C.conditionals.matchesCheck(rlw, { checkType: "skill", actionKey: "stayInSaddle" }) && !C.conditionals.matchesCheck(rlw, { checkType: "skill", actionKey: "climb" }));
  ok("2.4 Integrated Armourist's note", (ft("Integrated Armourist")?.effects ?? []).length === 1);

  /* 3. the module's decisions */
  ok("3.1 Strongbow's gate: Weapon Focus (Bow)", A.eligibilityReason7b("Strongbow", { weaponFocusGroups: ["Bow"] }) === null && /Weapon Focus \(Bow\)/.test(A.eligibilityReason7b("Strongbow", { weaponFocusGroups: ["Sword"] })) && A.eligibilityReason7b("Strongbow", {}) !== null && A.eligibilityReason7b("Bulwark Stance", {}) === null && same([...A.GATED_FEATS_7B], ["Strongbow"]));
  ok("3.2 Encircled Guard: +1 at two, +2 at four, none Flat-Footed", A.encircledBonus(1) === 0 && A.encircledBonus(2) === 1 && A.encircledBonus(3) === 1 && A.encircledBonus(4) === 2 && A.encircledBonus(6) === 2 && A.encircledBonus(4, true) === 0);
  ok("3.3 Reactive Bash: missed, but within the shield's DB", A.missedByShield(14, 16, 2) === true && A.missedByShield(13, 16, 2) === false && A.missedByShield(16, 16, 2) === false && A.missedByShield(15, 16, 0) === false);
  ok("3.4 Plate Rebound: Strength, at least 1; Hardened gives back up to 5 feet; Eye of the Storm 2 after the first; Fortress Advance's cover", A.plateReboundDamage(3) === 3 && A.plateReboundDamage(-1) === 1 && A.hardenedSpeedBack(-10) === 5 && A.hardenedSpeedBack(-5) === 5 && A.hardenedSpeedBack(0) === 0 && A.eyeOfTheStormBonus(0) === 0 && A.eyeOfTheStormBonus(1) === 2 && A.eyeOfTheStormBonus(3) === 2 && A.fortressCover(["heavy"]) === 4 && A.fortressCover(["tower"]) === 4 && A.fortressCover(["light"]) === 2 && A.fortressCover([]) === 2);
  ok("3.5 a two-handed melee weapon, by the core's hand count", A.twoHandedMelee({ system: { attackMode: "melee" } }, 2) && !A.twoHandedMelee({ system: { attackMode: "melee" } }, 1) && !A.twoHandedMelee({ system: { attackMode: "missile" } }, 2));
  ok("3.6 Crushing Leverage: the weapon's own trait, or today's Vanguard trait", A.hasLeverageTrait({ system: { traits: "AR 2, Shove" } }, "shoveAttack") && !A.hasLeverageTrait({ system: { traits: "AR 2, Shove" } }, "disarmAttack") && A.hasLeverageTrait({ system: { traits: "Keen" } }, "disarmAttack", ["Disarm"]) && !A.hasLeverageTrait({ system: { traits: "Keen" } }, "tripAttack", ["Trip"]));
  ok("3.7 Forceful Shot: bows only, the Shove trait", A.isBow({ system: { group: "Bow" } }) && !A.isBow({ system: { group: "Sling" } }) && /traits: \["Shove"\]/.test(d.wiring.source));
  const crow = A.challengerRows("Actor.foe").map((r, i) => C.conditionals.normaliseConditional(r, { name: "x" }, i, {}));
  const mrow = C.conditionals.normaliseConditional(A.markedRows("Actor.knight")[0], { name: "x" }, 0, {});
  ok("3.8 Knight's Challenge: +1 luck to attack and damage against the marked foe only; −2 luck to its attacks on anyone else", crow.every(Boolean) && C.conditionals.matchesCheck(crow[0], { checkType: "attack", targetUuid: "Actor.foe" }) && !C.conditionals.matchesCheck(crow[0], { checkType: "attack", targetUuid: "Actor.other" }) && C.conditionals.matchesCheck(crow[1], { checkType: "damage", targetUuid: "Actor.foe" }) && crow.every((r) => r.when && r.auto) && Boolean(mrow) && C.conditionals.matchesCheck(mrow, { checkType: "attack", targetUuid: "Actor.other" }) && !C.conditionals.matchesCheck(mrow, { checkType: "attack", targetUuid: "Actor.knight" }) && A.challengerRows("x")[0].type === "luck" && A.markedRows("x")[0].value === -2);
  ok("3.9 Legendary Defender: the free square beside the ally nearest the defender", same(A.squareBeside({ x: 5, y: 5 }, { x: 9, y: 5 }), { x: 6, y: 5 }) && same(A.squareBeside({ x: 5, y: 5 }, { x: 9, y: 5 }, [{ x: 6, y: 5 }]), { x: 6, y: 4 }) && same(A.squareBeside({ x: 5, y: 5, w: 2, h: 2 }, { x: 0, y: 0 }), { x: 4, y: 4 }));
  ok("3.10 Legendary Defender never picks the ally's own square, nor an occupied one", (() => { const occ = [{ x: 4, y: 4 }, { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 4, y: 5 }, { x: 6, y: 5 }, { x: 4, y: 6 }, { x: 5, y: 6 }]; const s = A.squareBeside({ x: 5, y: 5 }, { x: 0, y: 0 }, occ); return s && s.x === 6 && s.y === 6; })() && A.squareBeside({ x: 5, y: 5 }, { x: 5, y: 5 }, [4, 5, 6].flatMap((x) => [4, 5, 6].map((y) => ({ x, y })))) === null);
  ok("3.11 Knight's Rally's reroll: a save against Fear or Morale", A.fearOrMorale("Fear, Mental") && A.fearOrMorale("morale") && !A.fearOrMorale("Mental"));
  ok("3.12 Steelshroud's guard: physical damage only", A.PHYSICAL_TYPES.every((t) => !A.NON_PHYSICAL_TYPES.includes(t)) && ["fire", "essence", "acid"].every((t) => A.NON_PHYSICAL_TYPES.includes(t)));
  ok("3.13 the defensive stances the module follows are the core's", Object.keys(A.DEFENSIVE_STANCES).every((n) => new RegExp(`name: "${n.replace(/\b\w/g, (c) => c.toUpperCase())}"`).test(C.src.stances)));

  /* 4. what the module lays, read by the core's own readers */
  const src = d.wiring.source;
  ok("4.1 Bulwark Stance: the shield's DB and DR +1 (D53), entered by the core's stance rules (Q4)", same(C.shieldBonus.declaredShieldBonus([{ flags: { [SYS]: { shieldBonus: { db: 1, dr: 1, label: "Bulwark Stance" } } } }]), { db: 1, dr: 1, labels: ["Bulwark Stance"] }) && /const flags = \{ shieldBonus: \{ db: 1, dr: 1, label: "Bulwark Stance" \} \};/.test(src) && /h\(\)\.enterStance\(actor, item \?\? featOf\(actor, stance\), \{ name: stance, apCost: 1,/.test(src));
  ok("4.2 Ironwall and Valor Stance forbid their actions, by the core's keys (D54)", /forbiddenActions: \{ actions: \["stride", "tumble"\], label: "Ironwall Stance" \}/.test(src) && /forbiddenActions: \{ actions: \["fullDefence", "tumble"\], label: "Valor Stance" \}/.test(src) && ["stride", "fullDefence"].every((k) => new RegExp(`key: "${k}"`).test(C.src.basicActions)) && /key: "tumble"/.test(C.src.skillActions) && C.forbidden.forbiddenActionReason(C.forbidden.declaredForbiddenActions([{ flags: { [SYS]: { forbiddenActions: { actions: ["stride", "tumble"], label: "Ironwall Stance" } } } }]), "stride") === "Ironwall Stance forbids it");
  ok("4.3 Ironwall's +2 base DR, spent by the next melee Strike and laid again each round (D57)", /changes: \[\{ key: "system\.combat\.dr\.base", mode: 2, value: "2", priority: 20 \}\],\n    system: \{ oneAttack: \{ against: "melee" \} \}/.test(src) && C.oneAttack.oneAttackUsedBy(C.oneAttack.oneAttackSpec({ against: "melee" }), { kind: "weapon", melee: true }) && /if \(a && activeStance\(a, "Ironwall Stance"\) && !mine\(a, "ironwallGuard"\)\.length\) await layIronwallGuard\(a\);/.test(src));
  ok("4.4 Ironwall's Stability: +4 to the DCs a Shove and a Trip are rolled against", ["fortitudeDC|shoveAttack", "fortitudeDC|tripAttack", "skillDC:acrobatics|tripAttack"].every((pair) => { const [dc, act] = pair.split("|"); return C.defenceDC.normaliseDefenceDC({ dc, value: 4, type: "untyped", label: "x", when: { actions: [act] } }, { name: "x" }) !== null && new RegExp(`dc: "${dc}", value: 4, type: "untyped", label: "Ironwall Stance \\(Stability\\)", when: \\{ actions: \\["${act}"\\] \\}`).test(src); }));
  ok("4.5 Evasive Layering: ranged attacks (D56) and spell attacks, each kept by the core", C.defenceDC.normaliseDefenceDC({ dc: "defence", value: 1, type: "item", label: "x", when: { attackModes: ["ranged"] } }, { name: "x" }) !== null && C.defenceDC.normaliseDefenceDC({ dc: "defence", value: 1, type: "item", label: "x", when: { attackKinds: ["spell"], anyAttacker: true } }, { name: "x" }) !== null && /\{ dc: "defence", value: 1, type: "item", label: "Evasive Layering", when: \{ attackModes: \["ranged"\] \} \}/.test(src) && /when: \{ attackKinds: \["spell"\], anyAttacker: true \}/.test(src) && /wearsCategory\(actor, \["light"\]\) && !wearsCategory\(actor, \["medium", "heavy"\]\)/.test(src));
  ok("4.6 Hardened by Experience: the 25% amendment (D52), only in medium or heavy armour", C.amendment.declaredArmourAmendment([{ flags: { [SYS]: { armourAmendment: { reduction: 0.25, label: "Hardened by Experience" } } } }])?.reduction === 0.25 && /armourAmendment: \{ reduction: 0\.25, label: "Hardened by Experience" \}/.test(src) && /featOf\(actor, "Hardened by Experience"\) && heavy \?/.test(src));
  ok("4.7 Iron Crossguard: CR 1 against melee in Full Defence (D55); Resolute Ward and Steelshroud CR any", C.crAgainst.criticalResistanceAgainst([{ flags: { [SYS]: { criticalResistanceAgainst: { value: 1, attackModes: ["melee"], label: "Iron Crossguard" } } } }], "ranged").value === 0 && /criticalResistanceAgainst: \{ value: 1, attackModes: \["melee"\], label: "Iron Crossguard" \}/.test(src) && /\.\.\.\(fullDefence \? \{ criticalResistanceAgainst/.test(src) && /criticalResistanceAgainst: \{ value: 1, label: "Steelshroud Vitality" \}/.test(src));
  ok("4.8 Steelshroud's guard: automatic, once a rest, never against non-physical damage; Immobilized after", /deathGuard: \{ label: "Steelshroud Vitality", auto: true, frequency: "daily", exceptDamageTypes: \[\.\.\.NON_PHYSICAL_TYPES\] \}/.test(src) && /if \(ctx\.label !== "Steelshroud Vitality"/.test(src) && /statuses: \["immobilised"\]/.test(src));
  ok("4.9 Knight's Challenge: the opportunity for the marked creature moving away (D58)", /opportunityOnMovement: \{ label: "Knight's Challenge", damageMode: "normal", targetUuids: \[target\.uuid\], awayOnly: true \}/.test(src) && C.opportunity.declaredMovementOpportunity([{ flags: { [SYS]: { opportunityOnMovement: { label: "Knight's Challenge", damageMode: "normal", targetUuids: ["A"], awayOnly: true } } } }], { moverUuid: "A", movedAway: true })?.damageMode === "normal");
  ok("4.10 Shielded Interpose: the ally's DB through the attack, and Shield Block for them (D59)", /\{ modifiers: \[\{ label: `Shielded Interpose \(\$\{near\.actor\.name\}'s shield\)`, value: -db, type: "untyped" \}\]/.test(src) && /system: \{ shieldBlockFor: \{ allyUuid: data\?\.allyUuid \?\? "", allyName: data\?\.allyName \?\? "the ally", label: "Shielded Interpose" \} \}/.test(src));
  ok("4.11 Legendary Defender: on a critical against an ally within the base Speed, the hit moved to the defender (D61)", /if \(ctx\.type !== "attack" \|\| !ctx\.succeeded \|\| !ctx\.critical \|\| !ctx\.actor\) return null;/.test(src) && /if \(near\.feet > speed\) continue;/.test(src) && /return \{ miss: true, redirect: me\?\.document\?\.uuid \?\? "", label: `Legendary Defender/.test(src));
  ok("4.12 Reactive Bash: the core's Shield Bash at no AP, and its total the Shove's check for a Medium or smaller foe (Q8)", /h\(\)\.resolveAction\(actor, \{ \.\.\.bash, apCost: "0", name: "Shield Bash \(Reactive Bash\)" \}, \{\}\)/.test(src) && /resolveBasicActionAtTotal\(actor, foe, "shoveAttack", \{ total, label: "Reactive Bash \(Shove\)" \}\)/.test(src) && /key: "shieldBash"/.test(C.src.basicActions));
  ok("4.13 Plate Rebound: bludgeoning, no DR (Q7); Flat-Footed on a fumble", /applyTypedDamage\(foe, \{ amount: whole\(data\?\.damage\), type: "bludgeoning", dr: 0 \}\)/.test(src) && /bodyArmour\(master\)\.some\(\(i\) => \["medium", "heavy"\]\.includes\(lower\(i\.system\?\.category\)\) && \/\\brigid\\b\/i\.test/.test(src));
  ok("4.14 Hammering Charge: a mounted Charge's or Ride By Attack's damaging Strike; the attack roll its Trip's check (Q6)", /\(\(ctx\.charge && mounted\) \|\| \/ride by attack\/i\.test\(ctx\.optionLabel \?\? ""\)\)/.test(src) && /resolveBasicActionAtTotal\(attacker, target, "tripAttack", \{ total, label: "Hammering Charge \(Trip\)" \}\)/.test(src) && /Number\(ctx\.damageTaken\) > 0/.test(src));
  ok("4.15 Weight Behind the Blow: +2 damage two-handed; the push's Fortitude against your Level DC (Q7)", /return \{ label: "Weight Behind the Blow", damage: 2 \};/.test(src) && /const dc = levelDC\(attacker\);\n    const ok = await/.test(src) && /type: "save", save: "fortitude", dc \}/.test(src));
  ok("4.16 Knight's Rally: +1 luck DB and AB until your next turn, a mount's +10 feet, and the reroll once", /statBonuses: \[\{ target: "defence", type: "luck", value: 1, label: "Knight's Rally" \}/.test(src) && /\{ target: "speed", type: "untyped", value: 10, label: "Knight's Rally" \}/.test(src) && /return \{ reroll: true, label: "Knight's Rally" \};/.test(src) && /if \(rally\.isOwner\) await rally\.setFlag\(MODULE_ID, "rallyRerolled", true\);/.test(src) && /e\.flags\?\.\[MODULE_ID\]\?\.knightsRally && !e\.flags\[MODULE_ID\]\.rallyRerolled/.test(src));
  ok("4.17 Eye of the Storm: up to four, one Strike each, 3 AP paid once", /while \(chosen\.length < 4\)/.test(src) && /if \(!\(await spendAP\(actor, 3\)\)\) return false;/.test(src) && /apPaid: true, skipTargetPrompt: true, optionLabel: "Eye of the Storm"/.test(src));
  ok("4.18 the stance auras: Bulwark +2 dodge (10 feet with Resolute Ward), none while Flat-Footed; Valor +1 luck DB", /\["Bulwark Stance", featOf\(a, "Resolute Ward"\) \? 10 : 5,/.test(src) && /if \(!activeStance\(a, stance\) \|\| \(stance === "Bulwark Stance" && flatFooted\(a\)\)\) continue;/.test(src) && /type: "dodge", value: 2, label: "Bulwark Stance"/.test(src) && /type: "luck", value: 1, label: "Valor Stance"/.test(src));
  ok("4.19 every stat row the module lays is one the core reads", ["defence", "speed"].every((t) => C.statRows.declaredStatRows([{ flags: { [SYS]: { statBonuses: [{ target: t, type: "dodge", value: 1 }] } } }]).length === 1));
  ok("4.20 Prone ends Valor and Bulwark (Resolute Ward: at the end of your next turn); Valor's DR goes with it", /if \(activeStance\(actor, "Valor Stance"\)\) \{ await endStance\(actor, "Valor Stance"\); await deleteMine\(actor, "valorDR"\); \}/.test(src) && /if \(featOf\(actor, "Resolute Ward"\)\) await actor\.createEmbeddedDocuments/.test(src) && /if \(prone\(before\)\) await endStance\(before, "Bulwark Stance"\);/.test(src));

  /* 5. the wiring */
  const reg = d.wiring.registration, scr = d.wiring.script;
  ok("5.1 registered: the gate, the weapon rules, the Use buttons, the reaction steps, the check reactions", /for \(const name of GATED_FEATS_7B\) api\.registerFeatEligibility\(name, eligibilityCheck7b\(name\), moduleId\);/.test(reg) && /api\.registerWeaponEnhancement\("eos-forceful-shot", forcefulShotRule, moduleId\);/.test(reg) && /api\.registerWeaponEnhancement\("eos-weight-behind-the-blow", weightBehindTheBlowRule, moduleId\);/.test(reg) && /for \(const \[name, entry\] of Object\.entries\(BLOCK7B_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(reg) && /for \(const \[name, run\] of Object\.entries\(B7B_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);/.test(reg) && /for \(const \[key, spec\] of Object\.entries\(B7B_CHECK_REACTIONS\)\) api\.registerCheckReaction\(key, spec, moduleId\);/.test(reg));
  ok("5.2 the core takes them", ["registerFeatEligibility", "registerWeaponEnhancement", "registerFeatAutomation", "registerReactionStep", "registerCheckReaction"].every((k) => new RegExp(`    ${k}:`).test(C.src.apiFlow)) && /^\s*createEffectsOn,$/m.test(C.src.apiFlow) && ["resolveBasicActionAtTotal", "askReactor", "spendReaction", "applyTypedDamage", "rollWeaponAttack", "armMove", "healActor", "rollCheck", "resolveAction"].every((k) => new RegExp(`\\b${k}:`).test(C.src.apiFlow)) && ["enterStance", "chooseFromList", "replaceFeatEffect"].every((k) => new RegExp(`^\\s*${k}[:(,]`, "m").test(C.src.featsFlow)) && C.api.registerFeatEligibility("Strongbow", d.eligibilityCheck7b("Strongbow"), "verify-b7b") === true);
  ok("5.3 each Use button is on a feat of this block, with a hint", Object.entries(A.BLOCK7B_AUTOMATIONS).every(([n, e]) => ft(n) && typeof e.use === "function" && e.hint) && Object.keys(A.BLOCK7B_AUTOMATIONS).length === 8);
  ok("5.4 the reactions and every step they name", same(Object.keys(A.B7B_CHECK_REACTIONS).sort(), ["eos-defenders-bond", "eos-hammering-charge-total", "eos-knights-rally", "eos-legendary-defender", "eos-plate-rebound", "eos-reactive-bash", "eos-shielded-interpose", "eos-sweeping-reprisal"]) && [...src.matchAll(/step: "(eos-[a-z0-9-]+)"/g)].map((m) => m[1]).every((s) => s === "eos-b7-reaction" || typeof A.B7B_REACTION_STEPS[s] === "function"));
  ok("5.5 the hooks, the socket, the reconcile kept to the acting GM", ["trgPrimeStrikeResolved\", (ctx) => { onStrikeResolvedB7b", "trgPrimeActionResolved\", (ctx) => { onActionResolvedB7b", "trgPrimeDeathGuardHeld\", (ctx) => { onDeathGuardHeldB7b", "trgPrimeDamageApplied\", (ctx) => { onDamageAppliedB7b", "updateCombat\", (combat, changes) => { onCombatUpdatedB7b", "deleteActiveEffect\", (effect) => { onEffectDeletedB7b"].every((s) => scr.includes(s)) && /registerBlock7bSocket\(\);/.test(scr) && /export async function reconcileB7b\(actor\) \{\n  if \(!S\(\)\.isActingGM\(\) \|\| !actor\) return;/.test(src) && /export async function reconcileAuras\(\) \{\n  if \(!S\(\)\.isActingGM\(\)/.test(src));
  ok("5.6 the manifest is 0.10.1 or later and needs 3.721.17 or later, in both places (0.11.0: 3.721.20)", ["0.10.1", "0.11.0", "0.11.1", "0.11.2", "0.12.0", "0.12.1", "0.13.0", "0.13.1", "0.13.2", "0.14.0", "0.14.1", "0.14.2", "0.15.0", "0.15.1", "0.15.2", "0.15.3", "0.16.0", "0.16.1", "0.17.0", "0.18.0", "0.19.0", "0.19.1", "0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4"].includes(d.wiring.manifest.version) && ["3.721.17", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41", "3.721.42", "3.721.43", "3.721.44", "3.721.45", "3.721.46", "3.721.47", "3.721.48", "3.721.49", "3.721.50", "3.721.51", "3.721.52", "3.721.53", "3.721.54", "3.721.55", "3.721.56", "3.721.57", "3.721.58", "3.721.59", "3.721.60", "3.721.61", "3.721.62", "3.721.63", "3.721.64", "3.721.65", "3.721.66"].includes(d.wiring.manifest.relationships.systems[0].compatibility.minimum) && new RegExp(`const REQUIRED_SYSTEM = "${d.wiring.manifest.relationships.systems[0].compatibility.minimum.replace(/\./g, "\\.")}";`).test(scr) && ["3.721.17", "3.721.18", "3.721.19", "3.721.20", "3.721.21", "3.721.22", "3.721.24", "3.721.25", "3.721.26", "3.721.27", "3.721.28", "3.721.29", "3.721.30", "3.721.31", "3.721.32", "3.721.33", "3.721.34", "3.721.35", "3.721.36", "3.721.37", "3.721.38", "3.721.39", "3.721.40", "3.721.41", "3.721.42", "3.721.43", "3.721.44", "3.721.45", "3.721.46", "3.721.47", "3.721.48", "3.721.49", "3.721.50", "3.721.51", "3.721.52", "3.721.53", "3.721.54", "3.721.55", "3.721.56", "3.721.57", "3.721.58", "3.721.59", "3.721.60", "3.721.61", "3.721.62", "3.721.63", "3.721.64", "3.721.65", "3.721.66"].includes(C.src.system.version)); // core list extended to 3.721.66 (17 Dec 2026)

  /* 6. the shapes the core really writes (0.10.1: three found in the live test of 0.10.0) */
  // Weapon Focus's Use lays the group on an effect of the ACTOR ("Weapon Focus: Bow +1"), flagged weaponFocusGroup.
  const knight = { name: "Knight", effects: [] };
  const wf = { name: "Weapon Focus: Bow +1", parent: knight, flags: { [SYS]: { weaponFocusGroup: "Bow", choiceLabel: "Bow" } } };
  knight.effects.push(wf, { name: "Weapon Focus", parent: { name: "Weapon Focus" }, flags: { [SYS]: { featNote: true } } });
  ok("6.1 Weapon Focus as the core records it (on the actor, by its flag) opens Strongbow; no Bow focus, no Strongbow", /name: `Weapon Focus: \$\{choice\} \+1`,/.test(C.src.featsFlow) && /flags: \{ \[SYSTEM_ID\]: \{ weaponFocusGroup: choice, choiceLabel: choice \} \}/.test(C.src.featsFlow) && same(A.weaponFocusGroupsOf(knight), ["Bow"]) && A.eligibilityReason7b("Strongbow", { weaponFocusGroups: A.weaponFocusGroupsOf(knight) }) === null && A.eligibilityReason7b("Strongbow", { weaponFocusGroups: A.weaponFocusGroupsOf({ effects: [{ parent: knight, flags: { [SYS]: { weaponFocusGroup: "Sword" } } }] }) }) !== null);
  // The core's enterStance files the flags it is given under flags.trg-prime.
  const stanceFx = { name: "Bulwark Stance", flags: { [SYS]: { shieldBonus: { db: 1, dr: 1 }, "trg-echoes-of-steel": { b7bStance: "Bulwark Stance" }, featStance: true } } };
  ok("6.2 a stance entered through the core is found by its marker where the core files it", /\[SYSTEM_ID\]: \{\n[^]*?\.\.\.\(flags && typeof flags === "object" \? flags : \{\}\),/.test(C.src.featsFlow) && A.stanceMarkerOf(stanceFx) === "Bulwark Stance" && A.stanceMarkerOf({ flags: { "trg-echoes-of-steel": { b7bStance: "Valor Stance" } } }) === "Valor Stance" && A.stanceMarkerOf({ flags: { [SYS]: { featStance: true } } }) === null);
  ok("6.3 every reading of a stance goes through the marker", /const activeStance = \(actor, stance\) => Array\.from\(actor\?\.effects \?\? \[\]\)\.find\(\(e\) => !e\.disabled && stanceMarkerOf\(e\) === stance\) \?\? null;/.test(src) && /const stance = stanceMarkerOf\(effect\);/.test(src) && !/e\.flags\?\.\[MODULE_ID\]\?\.b7bStance ===/.test(src));
  // The core's Mount / Dismount records the steed as its actor handle.
  const handle = C.actorHandle.actorHandle({ id: "h1", uuid: "Actor.h1" }, { id: "t1" });
  ok("6.4 the steed as the core's Mount records it is found, through the core's own resolver", /const handle = targetActor \? actorHandle\(targetActor, targetToken\?\.document \?\? null\) : null;/.test(C.mountFlow) && same(A.steedHandleOf({ flags: { [SYS]: { mounted: { mount: "Horse", steed: handle } } } }), handle) && A.steedHandleOf({ flags: { [SYS]: { mounted: { mount: "Horse", steed: null } } } }) === null && A.steedHandleOf({ flags: {} }) === null && /const \{ resolveActorHandle \} = await S\(\)\.core\("actor-handle\.mjs"\);\n  return \(await resolveActorHandle\(handle\)\) \?\? null;/.test(src) && typeof C.actorHandle.resolveActorHandle === "function");
  ok("6.5 what a rider laid on a mount goes when it no longer rides it, or no longer has the feat", A.staleMountEffect({ rideLikeTheWind: "Actor.k" }, "Actor.k", { onCurrentSteed: false, ride: true }) && !A.staleMountEffect({ rideLikeTheWind: "Actor.k" }, "Actor.k", { onCurrentSteed: true, ride: true }) && A.staleMountEffect({ rideLikeTheWind: "Actor.k" }, "Actor.k", { onCurrentSteed: true, ride: false }) && A.staleMountEffect({ defendersBond: "Actor.k" }, "Actor.k", { onCurrentSteed: false, bond: true }) && !A.staleMountEffect({ defendersBond: "Actor.k" }, "Actor.k", { onCurrentSteed: true, bond: true }) && !A.staleMountEffect({ rideLikeTheWind: "Actor.other" }, "Actor.k", {}) && !A.staleMountEffect(undefined, "Actor.k", {}) && /  await clearStaleMountEffects\(actor, await mountOf\(actor\)\);\n  if \(featOf\(actor, "Defender's Bond"\)\) \{/.test(src));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = runChecks(await loadData());
  if (failures.length) { console.log(`verify-block7b: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block7b: OK — ${checks} checks.`);
}
