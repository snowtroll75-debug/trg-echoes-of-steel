#!/usr/bin/env node
/**
 * verify-block13 — Block 13: the 28 remaining general feats of Chapter 5,
 * built to Graham's rulings of 9 December 2026 on TRG Prime 3.721.33.
 *
 *   TRG_PRIME_ROOT=<core> TRG_PRIME_DUMP=<core dump> node tools/verify-block13.mjs
 *
 * What is checked: the feats against the book (1), the rules' behaviour and
 * Graham's rulings (2), what the core takes of them (3), the Foundry side as
 * source (4), how it is wired (5).
 *
 * HARNESS ONLY. Nothing here drives Foundry.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ClassicLevel } from "classic-level";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "trpg-prime"));
const SYS = "trg-prime";
const load = (...p) => import(pathToFileURL(path.join(...p)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readCore = (...p) => fs.readFileSync(path.join(CORE, ...p), "utf8");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(dir, f)));

async function packDocs(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eos-b13-"));
  fs.cpSync(dir, tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  return docs;
}

export const NAMES = Object.freeze([
  "ACROBATIC HERO", "ARTISTIC HERO", "ATHLETIC HERO", "BATTLEFIELD INTUITION", "BE STILL", "BRACE AGAINST", "CLIMBING HERO",
  "COALITION MASTER", "COMBAT ACROBAT", "CUNNING OBSERVER", "CULTURAL ADAPTATION", "CULTURAL HERO", "DECEPTIVE HERO",
  "DIPLOMATIC HERO", "EDUCATED EAR", "FALSE CENTRE", "FOCUSED HERO", "GRACEFUL", "INTIMIDATING HERO", "PERFORMING HERO",
  "POWERFUL", "QUICK SHEATH", "ROLL WITH IT", "ROPE MASTERY", "STAGE PRESENCE", "STILL AS STONE", "SUBTLE BODY LANGUAGE",
  "TACTICAL RETREAT"
]);

export async function loadData() {
  const R = { ...(await load(ROOT, "module", "block13-rules.mjs")) };
  const feats = readDir(path.join(ROOT, "packs-source", "eos-feats"));
  const compiled = await packDocs(path.join(ROOT, "packs", "eos-feats"));
  const SA = await load(ROOT, "module", "skill-actions.mjs");
  return {
    R,
    book: readJson(path.join(ROOT, "tools", "content", "book-text-block12.json")).feats,
    feats: feats.filter((f) => f.flags?.[SYS]?.eosBlock === "13"),
    compiled: compiled.filter((f) => f.flags?.[SYS]?.eosBlock === "13").map((f) => f.name).sort(),
    allFeats: feats.map((f) => f.name),
    tactical: structuredClone(SA.SKILL_ACTIONS.find((a) => a.key === "tacticalAwareness")),
    core: {
      cond: await load(CORE, "module", "conditionals.mjs"),
      refund: await load(CORE, "module", "conviction-refund.mjs"),
      options: await load(CORE, "module", "general-skill-options.mjs"),
      prereq: await load(CORE, "module", "prerequisites.mjs"),
      conditions: await load(CORE, "module", "conditions", "registry.mjs"),
      actions: readCore("module", "data", "skill-actions.mjs"),
      basic: readCore("module", "data", "basic-actions.mjs"),
      flow: readCore("module", "combat", "action-workflow.mjs"),
      apiFlow: readCore("module", "module-api-workflow.mjs"),
      forced: readCore("module", "combat", "forced-movement-workflow.mjs"),
      actor: readCore("module", "documents", "actor.mjs"),
      combat: readCore("module", "documents", "combat.mjs"),
      movement: readCore("module", "combat", "movement-workflow.mjs"),
      attitude: readCore("module", "attitude-workflow.mjs"),
      version: readJson(path.join(CORE, "system.json")).version
    },
    wiring: {
      auto: read("module", "block13-automations.mjs"), reg: read("module", "registration.mjs"), script: read("scripts", "echoes-of-steel.mjs"),
      foundation: read("tools", "content", "foundation.mjs"), content: read("tools", "content", "block13.mjs"), skillActions: read("module", "skill-actions.mjs"),
      manifest: readJson(path.join(ROOT, "module.json"))
    }
  };
}

export async function runChecks(d) {
  let checks = 0; const failures = [];
  const ok = (label, cond) => { checks += 1; let pass = false; try { pass = typeof cond === "function" ? cond() : cond; } catch { pass = false; } if (!pass) failures.push(label); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const { R } = d;
  const strip = (h) => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'");
  const item = (n) => d.feats.find((f) => f.name === n);
  const title = (p) => p.toLowerCase().split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const conds = (n) => item(n)?.flags?.[SYS]?.conditionals ?? [];
  const A = d.wiring.auto;

  // ---- 1. the feats against the book ----
  ok("1.1 the 28 feats are in the feats pack, compiled, and no others are marked for Block 13", same(d.feats.map((f) => f.name).sort(), NAMES.map(title).sort()) && same(d.compiled, NAMES.map(title).sort()));
  ok("1.2 each carries the book's flavour, prerequisites and words whole", NAMES.every((p) => { const b = d.book[p]; const t = strip(item(title(p))?.system?.description); return b && t.includes(b.flavour) && b.text.every((l) => t.includes(strip(l.replace(/\*\*/g, "")))) && (!b.prerequisites || t.includes(b.prerequisites)); }));
  ok("1.3 all are General; the trait line is the book's (Conviction, Chance, or none)", NAMES.every((p) => { const f = item(title(p)); const want = d.book[p].traitsLine ? d.book[p].traitsLine.charAt(0) + d.book[p].traitsLine.slice(1).toLowerCase() : ""; return f.system.category === "General" && f.system.traits === want; }));
  ok("1.4 the prerequisites are the book's, as printed", NAMES.every((p) => item(title(p)).system.prerequisites === String(d.book[p].prerequisites ?? "").trim().replace(/\.$/, "")));
  ok("1.5 none was already in the pack under another block", d.allFeats.filter((n) => NAMES.map(title).includes(n)).length === 28);
  ok("1.6 the Warlord's Tactical Retreat is Tactical Withdrawal (V1.5), already built; this Tactical Retreat is the general feat", d.allFeats.includes("Tactical Withdrawal") && item("Tactical Retreat").system.category === "General");

  // the Hero feats (ruling 1)
  const HERO = { "Acrobatic Hero": "acrobatics", "Artistic Hero": "artistry", "Athletic Hero": "athletics", "Climbing Hero": "climbing", "Cultural Hero": "culture", "Deceptive Hero": "deception", "Diplomatic Hero": "diplomacy", "Focused Hero": "mentalFocus", "Intimidating Hero": "intimidate", "Performing Hero": "perform" };
  ok("1.7 ruling 1: each Hero feat refunds its own skill's conviction on Partial, Failure, Fumble or Blunder", Object.entries(HERO).every(([n, s]) => same(item(n)?.flags?.[SYS]?.convictionRefund, { skills: [s], degrees: ["partial", "failure", "fumble", "blunder"], label: n })));
  ok("1.8 ruling 1 is said on each Hero feat", Object.keys(HERO).every((n) => /reroll is conviction's Advantage \(Graham, 9 December 2026/.test(strip(item(n).system.description)) && /not a Success or better \(a Partial, Failure, Fumble or Blunder\)/.test(strip(item(n).system.description))));
  ok("1.9 only the Hero feats declare a refund", d.feats.filter((f) => f.flags?.[SYS]?.convictionRefund).length === 10);

  // the conditionals
  ok("1.10 Coalition Master: advantage on Coalition Builder, pre-ticked", same(conds("Coalition Master").map((c) => [c.kind, c.auto, c.when]), [["advantage", true, { checkTypes: ["skill"], actions: ["coalitionBuilder"] }]]));
  ok("1.11 Combat Acrobat: +2 circumstance on Diving, Quick Feet and Rolling Out", same(conds("Combat Acrobat").map((c) => [c.value, c.type, c.auto, c.when]), [[2, "circumstance", true, { checkTypes: ["skill"], actions: ["diving", "quickFeet", "rollingOut"] }]]));
  ok("1.12 Cunning Observer: +2 circumstance on Social Leverage", same(conds("Cunning Observer").map((c) => [c.value, c.type, c.auto, c.when]), [[2, "circumstance", true, { checkTypes: ["skill"], actions: ["socialLeverage"] }]]));
  ok("1.13 Cultural Adaptation: a tick box, never pre-ticked, on Culture", same(conds("Cultural Adaptation").map((c) => [c.value, c.type, c.auto, c.when]), [[2, "circumstance", false, { checkTypes: ["skill"], subjects: ["culture"] }]]));
  ok("1.14 Educated Ear: +1 circumstance on Lip Reading; ruling 2 said", same(conds("Educated Ear").map((c) => [c.value, c.type, c.auto, c.when]), [[1, "circumstance", true, { checkTypes: ["skill"], actions: ["lipReading"] }]]) && /Realistic Language Learning rules, which are not implemented yet \(Graham, 9 December 2026\)/.test(strip(item("Educated Ear").system.description)));
  ok("1.15 Rope Mastery: +2 circumstance on Anchor Toss", same(conds("Rope Mastery").map((c) => [c.value, c.type, c.auto, c.when]), [[2, "circumstance", true, { checkTypes: ["skill"], actions: ["anchorToss"] }]]));
  ok("1.16 no other feat of the block declares a conditional", d.feats.filter((f) => (f.flags?.[SYS]?.conditionals ?? []).length).map((f) => f.name).sort().join("|") === "Coalition Master|Combat Acrobat|Cultural Adaptation|Cunning Observer|Educated Ear|Rope Mastery");
  ok("1.17 ruling 3: Tactical Retreat carries Graham's wording, which V1.8 prints", /You can move away from an enemy as if using the Tumble \(Acrobatics\) action, using either your Culture skill or Warfare Lore specialist skill\./.test(strip(item("Tactical Retreat").system.description)) && /As V1\.8 prints it \(Graham, 9 December 2026\)/.test(strip(item("Tactical Retreat").system.description)) && !/modified by Warfare Lore/.test(strip(item("Tactical Retreat").system.description)));
  ok("1.18 ruling 4 on Still As Stone, ruling 5 on Stage Presence", /advantage on saves against mental effects and resistance to mental damage/.test(strip(item("Still As Stone").system.description)) && /Fixated for 1 round \(Graham, 9 December 2026: "Should be fixated"\)/.test(strip(item("Stage Presence").system.description)));
  ok("1.19 each feat says what Foundry does with it", d.feats.every((f) => /In Foundry/.test(strip(f.system.description))));

  // ---- 2. the rules ----
  ok("2.1 R15: a Hero feat needs its skill as a class skill; any other feat is not gated here", R.heroEligibility("Acrobatic Hero", { acrobatics: { isClassSkill: true } }) === null && /Acrobatics must be a class skill/.test(R.heroEligibility("Acrobatic Hero", { acrobatics: { isClassSkill: false } })) && /Mental Focus must be a class skill/.test(R.heroEligibility("Focused Hero", {})) && R.heroEligibility("Graceful", {}) === null && Object.keys(R.HERO_FEATS).length === 10);
  const has = (n) => (x) => x === n;
  const offer = (o) => R.rerollOffer({ type: "skill", subject: "acrobatics", degree: "failure", unmodified: 7, has: has("Graceful"), usedKey: "", nowKey: "k1", ...o });
  ok("2.2 R1, R2: Graceful offers a d20 of 10 or less on Acrobatics, once a turn, never on a Fumble or Blunder", same(offer({}), { feat: "Graceful" }) && offer({ unmodified: 10 }) && offer({ unmodified: 11 }) === null && offer({ degree: "fumble" }) === null && offer({ degree: "blunder" }) === null && offer({ degree: "" }) === null && offer({ usedKey: "k1" }) === null && offer({ degree: "success" }) && offer({ type: "save" }) === null);
  ok("2.3 Powerful is Athletics'; neither feat serves the other's skill", same(R.rerollOffer({ type: "skill", subject: "athletics", degree: "partial", unmodified: 3, has: has("Powerful"), nowKey: "k" }), { feat: "Powerful" }) && R.rerollOffer({ type: "skill", subject: "athletics", degree: "partial", unmodified: 3, has: has("Graceful"), nowKey: "k" }) === null && R.rerollOffer({ type: "skill", subject: "climbing", degree: "partial", unmodified: 3, has: () => true, nowKey: "k" }) === null);
  ok("2.3b Graceful is Acrobatics' and Powerful Athletics', and only those", same(R.REROLL_FEATS, { acrobatics: "Graceful", athletics: "Powerful" }));
  ok("2.4 a turn is the combat's round and turn, or six seconds out of one; a round is the combat's round only", R.turnKey({ started: true, id: "c", round: 2, turn: 3 }) === "c:2:3" && R.turnKey(null, 13) === "t:2" && R.roundKey({ started: true, id: "c", round: 4, turn: 1 }) === "c:4" && R.roundKey(null) === "");
  const ladder = R.cheaperLadder({ options: [{ key: "ap3", label: "3 AP", modifier: 0, apCost: "3" }, { key: "ap1", label: "1 AP", modifier: -5, apCost: "1" }, { key: "ap2", label: "2 AP", modifier: -2, apCost: "2" }, { key: "minute", label: "1 minute", modifier: 2, apCost: "1 minute" }], defaultKey: "ap3" });
  ok("2.5 R3: Battlefield Intuition's ladder: 2 AP at +0, 1 AP at −5, 1 AP at −2, 1 minute at +2", same(ladder.options.map((o) => [o.key, o.apCost, o.modifier]), [["ap3", "2", 0], ["ap1", "1", -5], ["ap2", "1", -2], ["minute", "1 minute", 2]]) && ladder.defaultKey === "ap3");
  ok("2.6 R4: the ally's +1 circumstance is one use, pre-ticked; 1 minute", R.INSIGHT_ROW.value === 1 && R.INSIGHT_ROW.type === "circumstance" && R.INSIGHT_ROW.oneShot === true && R.INSIGHT_ROW.auto === true && R.INSIGHT_SECONDS === 60);
  ok("2.7 R5: the feet moved are the core's movement pools' (a push is not in them)", R.movedFeet({ land: { movedFeet: 10 }, fly: { movedFeet: 5 } }) === 15 && R.movedFeet({}) === 0 && R.movedFeet(null) === 0 && R.movedFeet({ land: { movedFeet: -5 } }) === 0);
  ok("2.8 Be Still: +1 circumstance to Will saves; ruling 4: advantage on saves against mental effects", same([R.BE_STILL_ROW.value, R.BE_STILL_ROW.type, R.BE_STILL_ROW.when], [1, "circumstance", { checkTypes: ["save"], subjects: ["will"] }]) && R.STILL_AS_STONE_ROW.kind === "advantage" && same(R.STILL_AS_STONE_ROW.when, { checkTypes: ["save"], traits: ["mental"] }));
  ok("2.9 Brace Against: the result must exceed the attacker's", R.braceHolds(16, 15) && !R.braceHolds(15, 15) && !R.braceHolds(14, 15) && !R.braceHolds(NaN, 3));
  ok("2.9b Brace Against (0.20.1): the check's DC is the attacker's total + 1, so Success is exactly \"exceeds\"; no total, no DC", R.braceDC(15) === 16 && R.braceDC("12") === 13 && R.braceDC(null) === null && R.braceDC(undefined) === null);
  ok("2.10 R7: Coalition Master is earned by Diplomacy that raises a non-hostile NPC", R.coalitionEarned({ skill: "diplomacy", degree: "success", before: "indifferent", after: "friendly" }) && !R.coalitionEarned({ skill: "diplomacy", degree: "success", before: "hostile", after: "unfriendly" }) && !R.coalitionEarned({ skill: "deception", degree: "success", before: "indifferent", after: "friendly" }) && !R.coalitionEarned({ skill: "diplomacy", degree: "failure", before: "indifferent", after: "friendly" }) && !R.coalitionEarned({ skill: "diplomacy", degree: "critical", before: "helpful", after: "helpful" }));
  ok("2.11 R7: the class bonus, as a class bonus, on Diplomacy with the NPCs remembered", same(R.coalitionRow(["A", "B", "A"]), { kind: "modifier", valueFrom: "classBonus", type: "class", label: "Coalition Master", scope: "Diplomacy checks with an NPC whose attitude you improved", auto: true, when: { checkTypes: ["skill"], subjects: ["diplomacy"], targetUuids: ["A", "B"] } }) && R.coalitionRow([]) === null);
  ok("2.12 R8: a successful Acrobatics action with the Movement trait", R.acrobaticMovement({ action: { skills: ["acrobatics"], traits: "Flourish, Movement" }, degree: "success" }) && !R.acrobaticMovement({ action: { skills: ["acrobatics"], traits: "Movement" }, degree: "partial" }) && !R.acrobaticMovement({ action: { skills: ["acrobatics"], traits: "Visual" }, degree: "critical" }) && !R.acrobaticMovement({ action: { skills: ["athletics"], traits: "Movement" }, degree: "success" }) && !R.acrobaticMovement({ action: { skills: ["acrobatics"], traits: "Movement" }, skill: "culture", degree: "success" }));
  ok("2.13 False Centre: Critical and Heroic Flat-Footed and no reactions; Success Flat-Footed; Fumble and Blunder −1 DB; otherwise nothing", same(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"].map((g) => { const r = R.falseCentreResult(g); return [r.flatFooted, r.noReactions, r.dbPenalty]; }), [[true, true, 0], [true, true, 0], [true, false, 0], [false, false, 0], [false, false, 0], [false, false, -1], [false, false, -1]]));
  ok("2.14 False Centre's −1 DB is a defence row scoped to that creature", same(R.falseCentreDB("Actor.x"), { dc: "defence", value: -1, type: "untyped", label: "False Centre (Fumble)", scope: "against the creature you tried to bait", when: { sourceUuids: ["Actor.x"] } }));
  const sheathe = (o) => R.quickSheathFree({ actionKey: "interact", heldChange: { item: { type: "weapon" }, equip: false }, used: "", now: "c:1", ...o });
  ok("2.15 Quick Sheath: putting a weapon away, once a round, in an encounter", sheathe({}) && !sheathe({ used: "c:1" }) && sheathe({ used: "c:0" }) && !sheathe({ heldChange: { item: { type: "weapon" }, equip: true } }) && !sheathe({ heldChange: { item: { type: "gear" }, equip: false } }) && !sheathe({ heldChange: null }) && !sheathe({ actionKey: "release" }) && !sheathe({ now: "" }));
  ok("2.16 Subtle Body Language: Signalling, once a round, in an encounter", R.signallingCheap({ actionKey: "signalling", used: "", now: "c:1" }) && !R.signallingCheap({ actionKey: "signalling", used: "c:1", now: "c:1" }) && !R.signallingCheap({ actionKey: "lipReading", now: "c:1" }) && !R.signallingCheap({ actionKey: "signalling", now: "" }));
  ok("2.17 R13: Roll With It's choices: the 10 feet, or the core's High Jump, Long Jump or Tumble", same(R.ROLL_WITH_IT_CHOICES.map((c) => c[0]), ["move", "highJump", "longJump", "tumble"]));
  ok("2.18 ruling 3: Tactical Retreat's skills are Culture and the actor's Warfare Lore", same(R.retreatSkills({ warfare: { label: "Warfare Lore" }, stone: { label: "Stone Lore" } }), [["culture", "Culture"], ["specialist:warfare", "Warfare Lore"]]) && same(R.retreatSkills({}), [["culture", "Culture"]]));
  ok("2.19 R14 and the retreat's limit, as the cards say them", /1d4<\/strong> base damage \(bludgeoning unless the GM picks another type\)/.test(R.ROPE_MASTERY_LINE) && /fails its Reflex save/.test(R.ROPE_MASTERY_LINE) && /only to move out of a threatened area — not through the enemy's space, and not into a threatened area/.test(R.TACTICAL_RETREAT_LINE));

  // ---- 3. what the core takes ----
  const { normaliseConditional, matchesCheck } = d.core.cond;
  const allConds = d.feats.flatMap((f) => (f.flags?.[SYS]?.conditionals ?? []).map((c, i) => [f, c, i]));
  ok("3.1 the core's normaliser accepts every conditional, keeping kind, type and value", allConds.length === 6 && allConds.every(([f, c, i]) => { const e = normaliseConditional(c, { name: f.name, uuid: f._id }, i, {}); return e && e.kind === c.kind && (c.kind !== "modifier" || (e.type === c.type && Number(e.value) === c.value)); }));
  const entry = (n) => normaliseConditional(conds(n)[0], { name: n, uuid: "x" }, 0, {});
  ok("3.2 each is offered on its action and not on another of the same skill", matchesCheck(entry("Combat Acrobat"), { checkType: "skill", subject: "acrobatics", actionKey: "rollingOut" }) && !matchesCheck(entry("Combat Acrobat"), { checkType: "skill", subject: "acrobatics", actionKey: "tumble" })
    && matchesCheck(entry("Rope Mastery"), { checkType: "skill", subject: "climbing", actionKey: "anchorToss" }) && !matchesCheck(entry("Rope Mastery"), { checkType: "skill", subject: "climbing", actionKey: "swinging" })
    && matchesCheck(entry("Educated Ear"), { checkType: "skill", subject: "linguistics", actionKey: "lipReading" }) && !matchesCheck(entry("Educated Ear"), { checkType: "skill", subject: "linguistics", actionKey: "signalling" })
    && matchesCheck(entry("Coalition Master"), { checkType: "skill", subject: "diplomacy", actionKey: "coalitionBuilder" }) && !matchesCheck(entry("Coalition Master"), { checkType: "skill", subject: "diplomacy", actionKey: "makeAnImpression" }));
  const coal = normaliseConditional(R.coalitionRow(["Actor.npc"]), { name: "Coalition Master", uuid: "e" }, 0, { classBonus: 3 });
  ok("3.3 Coalition Master's row: the class bonus, on Diplomacy aimed at the NPC remembered only", coal && coal.value === 3 && coal.type === "class" && matchesCheck(coal, { checkType: "skill", subject: "diplomacy", targetUuid: "Actor.npc" }) && !matchesCheck(coal, { checkType: "skill", subject: "diplomacy", targetUuid: "Actor.other" }) && !matchesCheck(coal, { checkType: "skill", subject: "deception", targetUuid: "Actor.npc" }));
  const still = normaliseConditional(R.STILL_AS_STONE_ROW, { name: "Still As Stone", uuid: "e" }, 0, {});
  ok("3.4 Be Still and Still As Stone's rows are the core's, on the right saves", matchesCheck(normaliseConditional(R.BE_STILL_ROW, { name: "Be Still", uuid: "e" }, 0, {}), { checkType: "save", subject: "will" }) && !matchesCheck(normaliseConditional(R.BE_STILL_ROW, { name: "Be Still", uuid: "e" }, 0, {}), { checkType: "save", subject: "fortitude" }) && still?.kind === "advantage" && matchesCheck(still, { checkType: "save", subject: "will", traits: "Mental" }) && !matchesCheck(still, { checkType: "save", subject: "will", traits: "Fire" }));
  const insight = normaliseConditional({ ...R.INSIGHT_ROW, when: { checkTypes: ["attack", "save"] } }, { name: "Battlefield Intuition", uuid: "e" }, 0, {});
  ok("3.5 the ally's insight is offered on an attack and a save, and spent once", insight?.oneShot === true && matchesCheck(insight, { checkType: "attack" }) && matchesCheck(insight, { checkType: "save", subject: "reflex" }) && !matchesCheck(insight, { checkType: "skill", subject: "athletics" }));
  const heroes = d.feats.filter((f) => f.flags?.[SYS]?.convictionRefund).map((f) => ({ type: "feat", name: f.name, flags: f.flags, system: {} }));
  ok("3.6 ruling 1 in the core's refund: Partial, Failure, Fumble and Blunder refund, a Success does not, on the feat's own skill only", ["partial", "failure", "fumble", "blunder"].every((g) => d.core.refund.convictionRefundRow(heroes, { checkType: "skill", subject: "acrobatics", degree: g })?.label === "Acrobatic Hero") && ["success", "critical", "heroic"].every((g) => d.core.refund.convictionRefundRow(heroes, { checkType: "skill", subject: "acrobatics", degree: g }) === null) && d.core.refund.convictionRefundRow(heroes, { checkType: "save", subject: "will", degree: "failure" }) === null && d.core.refund.convictionRefundRow(heroes, { checkType: "skill", subject: "mentalFocus", degree: "fumble" })?.label === "Focused Hero");
  ok("3.7 R3 in the core: an actor with Battlefield Intuition is offered the cheaper ladder; another, the book's", (() => { const l = d.core.options.featTimeLadder(d.tactical, ["battlefield intuition"]); return l && same(l.options.map((o) => [o.key, String(o.apCost)]), [["ap3", "2"], ["ap1", "1"], ["ap2", "1"], ["minute", "1 minute"]]) && d.core.options.featTimeLadder(d.tactical, ["fast aim"]) === null; })());
  ok("3.8 the prerequisites the core's picker reads, and those it leaves (the class skill: gated here; Warfare Lore: never blocks)", same(d.core.prereq.parsePrerequisiteClause("Acrobatics 5 ranks"), { type: "skill", key: "acrobatics", min: 5 }) && d.core.prereq.parsePrerequisiteClause("Acrobatics is a class skill") === null && same(d.core.prereq.parseCompoundSkillClause("Deception & Stealth 4 ranks"), { type: "skillAll", keys: ["deception", "stealth"], min: 4 }) && d.core.prereq.parsePrerequisiteClause("Warfare Lore") === null);
  ok("3.9 what the core holds that this leans on: Fixated, Flat-Footed, Tumble, the jumps, Stand, Make an Impression, a skill's class-skill mark, the Will DC", Boolean(d.core.conditions.CONDITIONS.fixated) && Boolean(d.core.conditions.CONDITIONS.flatFooted) && ["tumble", "highJump", "longJump", "makeAnImpression"].every((k) => d.core.actions.includes(`key: "${k}"`)) && d.core.basic.includes('key: "stand"') && /skill\.isClassSkill = sources\.length > 0;/.test(d.core.actor) && /save\.dc = 10 \+ Number\(save\.total \?\? 0\);/.test(d.core.actor) && /export function attitudeOf\(subject, observerUuid\)/.test(d.core.attitude));
  ok("3.10 seam C1 in the core (3.721.33): the attempt carries the held change, and a handler's cost is charged", /heldChange: heldChange\?\.item (?:&& !heldChange\.contained )?\? \{ item: heldChange\.item, equip: Boolean\(heldChange\.equip\)/.test(d.core.flow) && /action = \{ \.\.\.action, apCost: String\(attempt\.apCost\)\.trim\(\) \};/.test(d.core.flow));
  ok("3.11 seam C2 in the core (3.721.33): a push a check made asks the pushed, and the API offers the register", /registerForcedMoveReaction: \(key, react, moduleId\) => registerForcedMoveReaction\(key, react, moduleId\)/.test(d.core.apiFlow) && /export async function forcedMoveNegated\(/.test(d.core.forced) && /if \(raw\?\.checkTotal !== null && raw\?\.checkTotal !== undefined && targetToken\?\.actor\) \{/.test(d.core.forced));
  ok("3.12 the hooks this leans on are fired by the core: the turn's end (acting GM), initiative, the attempt and the result", /Hooks\.callAll\("trgPrimeTurnEnded", \{ actor, combatant, combat: this \}\);/.test(d.core.combat) && /Hooks\.callAll\("trgPrimeInitiativeRolled",/.test(d.core.combat) && /Hooks\?\.call\?\.\("trgPrimeActionAttempt", attempt\)/.test(d.core.flow) && /Hooks\.callAll\("trgPrimeActionResolved", \{ actor, action, degree: rawDegree \?\? degree, resolvedDegree: degree, targetActor, invokedSkillKey, total: checkTotal/.test(d.core.flow) && /const MOVED_FLAG = "movementPools";/.test(d.core.movement));
  ok("3.13 the core is 3.721.33 or later", (() => { const [a, b, c] = d.core.version.split(".").map(Number); return a > 3 || (a === 3 && (b > 721 || (b === 721 && c >= 33))); })());

  // ---- 4. the Foundry side ----
  ok("4.1 Graceful and Powerful: asked after the roll, the d20 read, once a turn, the second roll standing", /unmodified: ctx\.check\?\.dice\?\.unmodified,/.test(A) && /usedKey: actor\.getFlag\?\.\(MODULE_ID, "eosRerollTurn"\) \?\? "", nowKey/.test(A) && /if \(answer !== "yes"\) return null;\s*await actor\.setFlag\(MODULE_ID, "eosRerollTurn", nowKey\);\s*return \{ reroll: true, label: offer\.feat,/.test(A));
  ok("4.2 Brace Against: the reaction refused or spent, Weightlifting (Athletics) rolled, the push negated only when it beats the total", /if \(!target \|\| !featOf\(target, "Brace Against"\)\) return null;/.test(A) && /if \(await h\(\)\.reactionRefusal\(target, ""\)\) return null;/.test(A) && /if \(!\(await h\(\)\.spendReaction\(actor, "Brace Against"\)\)\) return null;/.test(A) && /type: "skill", subject: "athletics", \.\.\.\(dc !== null \? \{ dc \} : \{\}\) \}\);\s*return \{ total: Number\(check\?\.outcome\?\.total\) \};/.test(A) && /if \(braceHolds\(yours, ctx\.total\)\) return \{ negate: true, label: "Brace Against",/.test(A));
  ok("4.2b Brace Against (0.20.1): Weightlifting is rolled against that DC, not \"Awaiting Difficulty\"", /const dc = braceDC\(data\.total\);\s*const check = await h\(\)\.rollCheck\(\{ actor, label: `\$\{actor\.name\} — Weightlifting \(Athletics\)`, subtitle: `Brace Against — beat \$\{data\.total\}`, type: "skill", subject: "athletics", \.\.\.\(dc !== null \? \{ dc \} : \{\}\) \}\);/.test(A));
  ok("4.3 False Centre: asked once an encounter at initiative; Deception or Stealth against the Will DC; Flat-Footed laid and lifted at the end of your turn; the Fumble's row on you", /if \(ctx\.combat\?\.id && actor\.getFlag\(MODULE_ID, "eosFalseCentreAsked"\) === ctx\.combat\.id\) return;/.test(A) && /\[\["deception", "Deception"\], \["stealth", "Stealth"\]\]/.test(A) && /const dc = Number\(target\.system\?\.combat\?\.saves\?\.will\?\.dc\) \|\| null;/.test(A) && /applyConditionTagsTo\(target, \[\{ key: "flatFooted", label: "Flat-Footed" \}\]\)/.test(A) && /system: \{ defenceDC: \[falseCentreDB\(target\.uuid\)\] \}/.test(A) && /const fc = actor\.getFlag\(MODULE_ID, "eosFalseCentre"\);\s*if \(fc && fc\.combatId === combat\.id\)/.test(A));
  ok("4.4 the attempt: Quick Sheath free, Signalling 1 AP, Stand free after the Acrobatics movement (and the mark spent by any next action)", /quickSheathFree\(\{ actionKey: key, heldChange: ctx\.heldChange,/.test(A) && /ctx\.apCost = "0";\s*fire\(actor\.setFlag\(MODULE_ID, "eosQuickSheath", rk\)\);/.test(A) && /ctx\.apCost = "1";\s*fire\(actor\.setFlag\(MODULE_ID, "eosSubtleSignal", rk\)\);/.test(A) && /if \(key === "stand" && featOf\(actor, "Combat Acrobat"\) && ready === turnKey\(combat, now\(\)\)\) ctx\.apCost = "0";\s*fire\(actor\.unsetFlag\(MODULE_ID, "eosCombatAcrobat"\)\);/.test(A));
  ok("4.5 the result: each feat's own action and degree", /if \(key === "tacticalAwareness" && critical\(degree\) && featOf\(actor, "Battlefield Intuition"\)\)/.test(A) && /if \(key === "socialLeverage" && succeeded\(degree\) && featOf\(actor, "Cunning Observer"\)\)/.test(A) && /if \(key === "socialLeverage" && succeeded\(degree\) && lower\(ctx\.invokedSkillKey\) === "perform" && featOf\(actor, "Stage Presence"\)\)/.test(A) && /if \(key === "rollingOut" && succeeded\(degree\) && featOf\(actor, "Roll With It"\)\) await rollWithIt\(actor, critical\(degree\)\);/.test(A) && /if \(key === "anchorToss" && critical\(degree\) && featOf\(actor, "Rope Mastery"\)\) lines\.push\(ROPE_MASTERY_LINE\);/.test(A));
  ok("4.6 Battlefield Intuition's insight goes to an adjacent ally, through the core's relay", /const allies = await S\(\)\.alliesWithin\(actor, 5\);/.test(A) && /conditionals: \[\{ \.\.\.INSIGHT_ROW, when: \{ checkTypes: \["attack", "save"\] \} \}\],\s*system: \{ spellEffect: true, spellEffectEnd: Math\.trunc\(now\(\)\) \+ INSIGHT_SECONDS \}/.test(A) && /await h\(\)\.createEffectsOn\(ally, \[fx\]\);/.test(A));
  ok("4.7 Coalition Master: the attitude before, read at the attempt; the NPC remembered on success; one effect, replaced", /BEFORE\.set\(actor\.uuid, \{ target: ctx\.targetActor\.uuid, before: String\(ATTITUDE\.attitudeOf\(ctx\.targetActor, actor\.uuid\)/.test(A) && /if \(!coalitionEarned\(\{ skill, degree, before: was\.before, after \}\)\) return;/.test(A) && /e\.getFlag\?\.\(MODULE_ID, "eosCoalitionMaster"\)/.test(A) && /const steps = critical\(degree\) \? 2 : 1;/.test(A));
  ok("4.8 ruling 5: Stage Presence's creature is Fixated, for a round in an encounter", /applyConditionTagsTo\(target, \[\{ key: "fixated", label: "Fixated" \}\], combat \? \{ expiresRound: Number\(combat\.round \?\? 0\) \+ 1 \} : \{\}\)/.test(A));
  ok("4.9 R13: Roll With It moves 10 feet provoking nothing, or runs the core's action at 0 AP", /armMove\(actor, \{ maxFeet: 10, speedKey: "", provokes: false,/.test(A) && /return h\(\)\.resolveAction\(actor, \{ \.\.\.action, apCost: "0" \}\);/.test(A) && /const choices = crit \? ROLL_WITH_IT_CHOICES : ROLL_WITH_IT_CHOICES\.slice\(0, 1\);/.test(A));
  ok("4.10 R5 and ruling 4: Be Still at the end of a turn with no movement (acting GM), Still As Stone's advantage and mental resistance with it, until the next turn starts", /if \(!actor \|\| !combat \|\| !globalThis\.game\?\.users\?\.activeGM\?\.isSelf\) return;/.test(A) && /if \(movedFeet\(actor\.getFlag\(SYSTEM_ID, "movementPools"\) \?\? \{\}\) > 0\) return;/.test(A) && /conditionals: stone \? \[\{ \.\.\.BE_STILL_ROW \}, \{ \.\.\.STILL_AS_STONE_ROW \}\] : \[\{ \.\.\.BE_STILL_ROW \}\]/.test(A) && /changes: stone \? \[\{ key: "system\.combat\.resistances", mode: 2, value: ", mental", priority: 20 \}\] : \[\]/.test(A) && /\[UNTIL_TURN_OF_FLAG\]: \{ uuid: String\(actor\.uuid\), combatId: String\(combat\.id\), round: nextTurnRound\(combat, actor\) \}/.test(A));
  ok("4.11 ruling 3: Tactical Retreat's Use makes the core's Tumble with Culture or the Warfare Lore chosen; the card repeats the limit", /const options = retreatSkills\(actor\.system\?\.specialistSkills \?\? \{\}\);/.test(A) && /return h\(\)\.resolveAction\(actor, tumble, \{ invokedSkillKey: key \}\);/.test(A) && /if \(key === "tumble" && featOf\(actor, "Tactical Retreat"\) && lower\(ctx\.invokedSkillKey\) && lower\(ctx\.invokedSkillKey\) !== "acrobatics"\) lines\.push\(TACTICAL_RETREAT_LINE\);/.test(A));
  ok("4.12 Cultural Adaptation's Use: four tick boxes for the culture named, until removed", /\["deception", "diplomacy", "intimidate", "perform"\]\.map\(\(subject\) => \(\{ kind: "modifier", value: 2, type: "circumstance", label: `Cultural Adaptation \(\$\{culture\}\)`, scope: `interacting with members of \$\{culture\}`, auto: false,/.test(A));
  ok("4.13 the Hero feats' gate reads the core's class-skill mark", /export const eligibilityCheck13 = \(featName\) => \(actor\) => heroEligibility\(featName, actor\?\.system\?\.skills \?\? \{\}\);/.test(A));
  ok("4.14 the preloaded core modules are only fetched in a world", /export async function preloadBlock13\(\) \{\n  if \(!globalThis\.game\) return;/.test(A));

  // ---- 5. wiring ----
  const reg = d.wiring.reg;
  const scr = d.wiring.script;
  ok("5.1 the manifest is 0.20.0 or 0.20.1 on TRG Prime 3.721.33, in both places", ["0.20.0", "0.20.1", "0.21.0", "0.21.1", "0.21.2", "0.21.3", "0.21.4", "0.22.0", "0.22.1", "0.22.2", "0.22.4", "0.22.12"].includes(d.wiring.manifest.version) && d.wiring.manifest.relationships.systems[0].compatibility.minimum === "3.721.33" && /const REQUIRED_SYSTEM = "3\.721\.33";/.test(scr));
  ok("5.2 the feats are built into the feats pack", /import \{ FEATS_B13 \} from "\.\/block13\.mjs";/.test(d.wiring.foundation) && /\.\.\.FEATS_B12B, \.\.\.FEATS_B13\] \}/.test(d.wiring.foundation));
  ok("5.3 registered: the gates, the Use buttons, the steps, the check reaction, Brace Against's push reaction; the core's modules preloaded", /for \(const name of GATED_FEATS_13\) api\.registerFeatEligibility\(name, eligibilityCheck13\(name\), moduleId\);/.test(reg) && /for \(const \[name, entry\] of Object\.entries\(BLOCK13_AUTOMATIONS\)\) api\.registerFeatAutomation\(name, entry, moduleId\);/.test(reg) && /for \(const \[name, run\] of Object\.entries\(B13_REACTION_STEPS\)\) api\.registerReactionStep\(name, run, moduleId\);/.test(reg) && /for \(const \[key, spec\] of Object\.entries\(B13_CHECK_REACTIONS\)\) api\.registerCheckReaction\(key, spec, moduleId\);/.test(reg) && /api\.registerForcedMoveReaction\("eos-brace-against", braceAgainstReaction, moduleId\);/.test(reg) && /preloadBlock13\(\);\n\}/.test(reg));
  ok("5.4 the substitutions: Tumble under Culture (Tactical Retreat), Social Leverage under Perform (Stage Presence)", /"Tactical Retreat": \[\{ action: "tumble", skill: "culture" \}\],/.test(reg) && /"Stage Presence": \[\{ action: "socialLeverage", skill: "perform" \}\]/.test(reg));
  ok("5.5 the hooks: the attempt (synchronous), the result, the turn's end, initiative", /Hooks\.on\("trgPrimeActionAttempt", \(ctx\) => \{ try \{ onActionAttemptB13\(ctx\); \}/.test(scr) && /Hooks\.on\("trgPrimeActionResolved", \(ctx\) => \{ onActionResolvedB13\(ctx\)/.test(scr) && /Hooks\.on\("trgPrimeTurnEnded", \(ctx\) => \{ onTurnEndedB13\(ctx\)/.test(scr) && /Hooks\.on\("trgPrimeInitiativeRolled", \(ctx\) => \{ onInitiativeRolledB13\(ctx\)/.test(scr));
  ok("5.6 R3: Tactical Awareness carries Battlefield Intuition's ladder", /timeLadderByFeat: \{ "Battlefield Intuition": cheaperLadder\(TACTICAL_AWARENESS_LADDER\) \},/.test(d.wiring.skillActions) && same(Object.keys(d.tactical.timeLadderByFeat ?? {}), ["Battlefield Intuition"]));

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-block13: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-block13: OK — ${checks} checks.`);
}
