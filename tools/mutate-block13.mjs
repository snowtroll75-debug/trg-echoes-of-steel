#!/usr/bin/env node
/**
 * mutate-block13 — breaks Block 13 one way at a time (a feat, a rule, a line
 * of the Foundry side, the wiring) and requires verify-block13 to notice each.
 */
import { loadData, runChecks } from "./verify-block13.mjs";

const base = await loadData();
const clean = await runChecks(base);
if (clean.failures.length) { console.log(`mutate-block13: the unmutated data already fails ${clean.failures.length} check(s); run verify-block13 first.\n  ${clean.failures.join("\n  ")}`); process.exit(1); }

const SYS = "trg-prime";
const F = (d, n) => d.feats.find((f) => f.name === n);
const C = (d, n) => F(d, n).flags[SYS].conditionals;
const fn = (d, name, wrap) => { const orig = d.R[name]; d.R[name] = wrap(orig); };
const val = (d, name, v) => { d.R[name] = v; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const A = (d, from, to) => wire(d, "auto", from, to);
const desc = (d, n, from, to) => { const f = F(d, n); if (!f.system.description.includes(from)) throw new Error(`anchor missing: ${from}`); f.system.description = f.system.description.replace(from, to); };

const MUTATIONS = {
  /* 1. the feats */
  "a feat is missing": (d) => { d.feats = d.feats.filter((f) => f.name !== "Brace Against"); },
  "a feat is not compiled": (d) => { d.compiled = d.compiled.filter((n) => n !== "Graceful"); },
  "a feat loses its last line": (d) => desc(d, "Quick Sheath", "free action once per round", "free action"),
  "a feat's flavour is lost": (d) => desc(d, "Be Still", "In stillness", "In silence"),
  "a feat is a Class feat": (d) => { F(d, "Powerful").system.category = "Class"; },
  "the Conviction trait is lost": (d) => { F(d, "Athletic Hero").system.traits = ""; },
  "Graceful is not Chance": (d) => { F(d, "Graceful").system.traits = "Conviction"; },
  "a prerequisite is changed": (d) => { F(d, "Rope Mastery").system.prerequisites = "Climbing 5 ranks"; },
  "Tactical Withdrawal is gone": (d) => { d.allFeats = d.allFeats.filter((n) => n !== "Tactical Withdrawal"); },
  "a Hero feat refunds on a Success": (d) => { F(d, "Diplomatic Hero").flags[SYS].convictionRefund.degrees = ["success", "partial", "failure", "fumble", "blunder"]; },
  "a Hero feat keeps a Partial's point": (d) => { F(d, "Cultural Hero").flags[SYS].convictionRefund.degrees = ["failure", "fumble", "blunder"]; },
  "a Hero feat serves another skill": (d) => { F(d, "Climbing Hero").flags[SYS].convictionRefund.skills = ["athletics"]; },
  "a Hero feat refunds nothing": (d) => { delete F(d, "Performing Hero").flags[SYS].convictionRefund; },
  "a Hero feat does not say the ruling": (d) => desc(d, "Focused Hero", "conviction's Advantage (Graham, 9 December 2026", "conviction's Advantage (Graham"),
  "another feat refunds": (d) => { F(d, "Graceful").flags[SYS].convictionRefund = { skills: ["acrobatics"], degrees: ["failure"], label: "Graceful" }; },
  "Coalition Master's advantage is a tick box": (d) => { C(d, "Coalition Master")[0].auto = false; },
  "Coalition Master's advantage is on Make an Impression": (d) => { C(d, "Coalition Master")[0].when.actions = ["makeAnImpression"]; },
  "Combat Acrobat is +1": (d) => { C(d, "Combat Acrobat")[0].value = 1; },
  "Combat Acrobat covers Tumble": (d) => { C(d, "Combat Acrobat")[0].when.actions = ["diving", "quickFeet", "rollingOut", "tumble"]; },
  "Combat Acrobat forgets Rolling Out": (d) => { C(d, "Combat Acrobat")[0].when.actions = ["diving", "quickFeet"]; },
  "Cunning Observer is a status bonus": (d) => { C(d, "Cunning Observer")[0].type = "status"; },
  "Cultural Adaptation is pre-ticked": (d) => { C(d, "Cultural Adaptation")[0].auto = true; },
  "Educated Ear is +2": (d) => { C(d, "Educated Ear")[0].value = 2; },
  "Educated Ear does not say ruling 2": (d) => desc(d, "Educated Ear", "which are not implemented yet", "which apply"),
  "Rope Mastery is on Swinging": (d) => { C(d, "Rope Mastery")[0].when.actions = ["swinging"]; },
  "Be Still declares a conditional": (d) => { F(d, "Be Still").flags[SYS].conditionals = [{ kind: "modifier", value: 1, type: "circumstance", label: "Be Still", scope: "Will", auto: false, when: { checkTypes: ["save"], subjects: ["will"] } }]; },
  "Tactical Retreat keeps the printed wording only": (d) => desc(d, "Tactical Retreat", "using either your Culture skill or Warfare Lore specialist skill", "using your Culture skill"),
  "Still As Stone forgets ruling 4": (d) => desc(d, "Still As Stone", "resistance to mental damage", "resistance"),
  "Stage Presence says Fascinated": (d) => desc(d, "Stage Presence", "Fixated for 1 round", "Fascinated for 1 round"),
  "a feat does not say what Foundry does": (d) => { const f = F(d, "Roll With It"); f.system.description = f.system.description.replace(/In Foundry/g, "Here"); },

  /* 2. the rules */
  "the class skill is not asked": (d) => fn(d, "heroEligibility", () => () => null),
  "every feat needs a class skill": (d) => fn(d, "heroEligibility", (o) => (n, s) => o(n, s) ?? (String(n).toLowerCase() === "graceful" ? "x" : null)),
  "R1: an 11 may be rerolled": (d) => fn(d, "rerollOffer", (o) => (x) => o({ ...x, unmodified: Number(x.unmodified) === 11 ? 10 : x.unmodified })),
  "R1: a 10 may not": (d) => fn(d, "rerollOffer", (o) => (x) => (Number(x.unmodified) === 10 ? null : o(x))),
  "a Fumble may be rerolled": (d) => fn(d, "rerollOffer", (o) => (x) => o({ ...x, degree: x.degree === "fumble" ? "failure" : x.degree })),
  "R2: a check without a result may be rerolled": (d) => fn(d, "rerollOffer", (o) => (x) => o({ ...x, degree: x.degree || "failure" })),
  "twice a turn": (d) => fn(d, "rerollOffer", (o) => (x) => o({ ...x, usedKey: "" })),
  "a save may be rerolled": (d) => fn(d, "rerollOffer", (o) => (x) => o({ ...x, type: "skill" })),
  "Graceful serves Athletics": (d) => val(d, "REROLL_FEATS", { acrobatics: "Graceful", athletics: "Graceful" }),
  "the turn is the round": (d) => fn(d, "turnKey", () => (c, t) => (c?.started ? `${c.id}:${c.round}` : `t:${Math.floor(t / 6)}`)),
  "out of combat a round is a key": (d) => fn(d, "roundKey", (o) => (c) => o(c) || "x"),
  "R3: the ladder is 2 AP cheaper": (d) => fn(d, "cheaperLadder", () => (l) => ({ ...l, options: l.options.map((o) => (/^\d+$/.test(o.apCost) ? { ...o, apCost: String(Math.max(1, Number(o.apCost) - 2)) } : o)) })),
  "R3: 1 AP becomes 0": (d) => fn(d, "cheaperLadder", () => (l) => ({ ...l, options: l.options.map((o) => (/^\d+$/.test(o.apCost) ? { ...o, apCost: String(Number(o.apCost) - 1) } : o)) })),
  "R3: the ladder's modifiers change": (d) => fn(d, "cheaperLadder", (o) => (l) => { const r = o(l); return { ...r, options: r.options.map((x) => ({ ...x, modifier: 0 })) }; }),
  "R4: the insight is +2": (d) => val(d, "INSIGHT_ROW", { ...d.R.INSIGHT_ROW, value: 2 }),
  "R4: the insight lasts": (d) => val(d, "INSIGHT_ROW", { ...d.R.INSIGHT_ROW, oneShot: false }),
  "R4: the insight lasts 10 minutes": (d) => val(d, "INSIGHT_SECONDS", 600),
  "R5: a step forward counts backward": (d) => fn(d, "movedFeet", () => (p) => Object.values(p ?? {}).reduce((s, x) => s + (Number(x?.movedFeet) || 0), 0)),
  "Be Still is on Reflex": (d) => val(d, "BE_STILL_ROW", { ...d.R.BE_STILL_ROW, when: { checkTypes: ["save"], subjects: ["reflex"] } }),
  "Be Still is +2": (d) => val(d, "BE_STILL_ROW", { ...d.R.BE_STILL_ROW, value: 2 }),
  "ruling 4: Still As Stone is a +2": (d) => val(d, "STILL_AS_STONE_ROW", { ...d.R.STILL_AS_STONE_ROW, kind: "modifier", value: 2, type: "circumstance" }),
  "ruling 4: Still As Stone covers every save": (d) => val(d, "STILL_AS_STONE_ROW", { ...d.R.STILL_AS_STONE_ROW, when: { checkTypes: ["save"] } }),
  "a tie braces": (d) => fn(d, "braceHolds", () => (a, b) => Number(a) >= Number(b)),
  "the Brace DC is the total itself": (d) => fn(d, "braceDC", () => (t) => (t === null || t === undefined ? null : Number(t))),
  "the Brace DC is always set": (d) => fn(d, "braceDC", () => (t) => Number(t) + 1),
  "THE OLD WAY: Brace Against is rolled with no DC": (d) => A(d, ", ...(dc !== null ? { dc } : {}) });", " });"),
  "R7: a hostile NPC counts": (d) => fn(d, "coalitionEarned", (o) => (x) => o({ ...x, before: x.before === "hostile" ? "unfriendly" : x.before, after: x.before === "hostile" ? "indifferent" : x.after })),
  "R7: Deception counts": (d) => fn(d, "coalitionEarned", (o) => (x) => o({ ...x, skill: "diplomacy" })),
  "R7: a failure counts": (d) => fn(d, "coalitionEarned", (o) => (x) => o({ ...x, degree: "success" })),
  "R7: an attitude already at the top counts": (d) => fn(d, "coalitionEarned", (o) => (x) => (x.before === "helpful" ? true : o(x))),
  "R7: the bonus is a circumstance bonus": (d) => fn(d, "coalitionRow", (o) => (l) => { const r = o(l); return r && { ...r, type: "circumstance" }; }),
  "R7: the bonus is on every Diplomacy check": (d) => fn(d, "coalitionRow", (o) => (l) => { const r = o(l); return r && { ...r, when: { checkTypes: ["skill"], subjects: ["diplomacy"] } }; }),
  "R7: duplicates kept": (d) => fn(d, "coalitionRow", (o) => (l) => { const r = o(l); return r && { ...r, when: { ...r.when, targetUuids: l } }; }),
  "R8: a Partial counts": (d) => fn(d, "acrobaticMovement", (o) => (x) => o({ ...x, degree: x.degree === "partial" ? "success" : x.degree })),
  "R8: any Acrobatics action counts": (d) => fn(d, "acrobaticMovement", (o) => (x) => o({ ...x, action: { ...x.action, traits: `${x.action?.traits ?? ""}, Movement` } })),
  "R8: a Tumble with Culture counts": (d) => fn(d, "acrobaticMovement", (o) => (x) => o({ ...x, skill: "" })),
  "False Centre: a Success is no reactions too": (d) => fn(d, "falseCentreResult", (o) => (g) => (g === "success" ? { ...o(g), noReactions: true } : o(g))),
  "False Centre: a Partial is Flat-Footed": (d) => fn(d, "falseCentreResult", (o) => (g) => (g === "partial" ? o("success") : o(g))),
  "False Centre: a Blunder is nothing": (d) => fn(d, "falseCentreResult", (o) => (g) => (g === "blunder" ? o("failure") : o(g))),
  "False Centre: −2 DB": (d) => fn(d, "falseCentreResult", (o) => (g) => { const r = o(g); return r.dbPenalty ? { ...r, dbPenalty: -2 } : r; }),
  "False Centre's DB row against everyone": (d) => fn(d, "falseCentreDB", (o) => (u) => { const r = o(u); return { ...r, when: {} }; }),
  "False Centre's DB row is a bonus": (d) => fn(d, "falseCentreDB", (o) => (u) => ({ ...o(u), value: 1 })),
  "Quick Sheath: drawing is free too": (d) => fn(d, "quickSheathFree", (o) => (x) => o({ ...x, heldChange: x.heldChange && { ...x.heldChange, equip: false } })),
  "Quick Sheath: any item": (d) => fn(d, "quickSheathFree", (o) => (x) => o({ ...x, heldChange: x.heldChange && { ...x.heldChange, item: { type: "weapon" } } })),
  "Quick Sheath: every time": (d) => fn(d, "quickSheathFree", (o) => (x) => o({ ...x, used: "" })),
  "Quick Sheath: out of combat too": (d) => fn(d, "quickSheathFree", (o) => (x) => o({ ...x, now: x.now || "z" })),
  "Signalling: every time": (d) => fn(d, "signallingCheap", (o) => (x) => o({ ...x, used: "" })),
  "Signalling: any action": (d) => fn(d, "signallingCheap", (o) => (x) => o({ ...x, actionKey: "signalling" })),
  "R13: no Tumble": (d) => val(d, "ROLL_WITH_IT_CHOICES", d.R.ROLL_WITH_IT_CHOICES.slice(0, 3)),
  "ruling 3: only Culture": (d) => fn(d, "retreatSkills", () => () => [["culture", "Culture"]]),
  "ruling 3: any Lore": (d) => fn(d, "retreatSkills", () => (s) => [["culture", "Culture"], ...Object.entries(s ?? {}).map(([k, v]) => [`specialist:${k}`, v.label])]),
  "R14: 1d6": (d) => val(d, "ROPE_MASTERY_LINE", d.R.ROPE_MASTERY_LINE.replace("1d4", "1d6")),
  "the retreat's limit unsaid": (d) => val(d, "TACTICAL_RETREAT_LINE", "<strong>Tactical Retreat</strong>."),

  /* 3. the core and its input */
  "Battlefield Intuition's ladder is not on the action": (d) => { delete d.tactical.timeLadderByFeat; },
  "the ladder answers another feat": (d) => { d.tactical.timeLadderByFeat = { "Fast Aim": d.tactical.timeLadderByFeat["Battlefield Intuition"] }; },

  /* 4. the Foundry side */
  "the d20 is not read": (d) => A(d, "unmodified: ctx.check?.dice?.unmodified,", "unmodified: 1,"),
  "the reroll is not marked": (d) => A(d, "      await actor.setFlag(MODULE_ID, \"eosRerollTurn\", nowKey);\n", ""),
  "the reroll is not asked": (d) => A(d, "      if (answer !== \"yes\") return null;\n      await actor.setFlag(MODULE_ID, \"eosRerollTurn\"", "      await actor.setFlag(MODULE_ID, \"eosRerollTurn\""),
  "anyone braces": (d) => A(d, "  if (!target || !featOf(target, \"Brace Against\")) return null;", "  if (!target) return null;"),
  "a creature without a reaction braces": (d) => A(d, "  if (await h().reactionRefusal(target, \"\")) return null;\n", ""),
  "the reaction is not spent": (d) => A(d, "    if (!(await h().spendReaction(actor, \"Brace Against\"))) return null;\n", ""),
  "Brace Against rolls Fortitude": (d) => A(d, "type: \"skill\", subject: \"athletics\", ...(dc !== null ? { dc } : {}) });\n    return { total: Number(check?.outcome?.total) };", "type: \"save\", save: \"fortitude\", ...(dc !== null ? { dc } : {}) });\n    return { total: Number(check?.outcome?.total) };"),
  "any Brace negates": (d) => A(d, "  if (braceHolds(yours, ctx.total)) return { negate: true, label: \"Brace Against\",", "  if (true) return { negate: true, label: \"Brace Against\","),
  "False Centre asked every initiative": (d) => A(d, "  if (ctx.combat?.id && actor.getFlag(MODULE_ID, \"eosFalseCentreAsked\") === ctx.combat.id) return;", ""),
  "False Centre against Reflex": (d) => A(d, "const dc = Number(target.system?.combat?.saves?.will?.dc) || null;", "const dc = Number(target.system?.combat?.saves?.reflex?.dc) || null;"),
  "False Centre with Acrobatics": (d) => A(d, "[[\"deception\", \"Deception\"], [\"stealth\", \"Stealth\"]]", "[[\"deception\", \"Deception\"], [\"acrobatics\", \"Acrobatics\"]]"),
  "False Centre's Flat-Footed never lifted": (d) => A(d, "  const fc = actor.getFlag(MODULE_ID, \"eosFalseCentre\");\n  if (fc && fc.combatId === combat.id)", "  const fc = null;\n  if (fc && fc.combatId === combat.id)"),
  "False Centre's Fumble not laid": (d) => A(d, "system: { defenceDC: [falseCentreDB(target.uuid)] }", "system: {}"),
  "Quick Sheath charges": (d) => A(d, "    ctx.apCost = \"0\";\n    fire(actor.setFlag(MODULE_ID, \"eosQuickSheath\", rk));", "    fire(actor.setFlag(MODULE_ID, \"eosQuickSheath\", rk));"),
  "Quick Sheath ignores the held change": (d) => A(d, "quickSheathFree({ actionKey: key, heldChange: ctx.heldChange,", "quickSheathFree({ actionKey: key, heldChange: null,"),
  "Signalling is 2 AP": (d) => A(d, "    ctx.apCost = \"1\";\n", "    ctx.apCost = \"2\";\n"),
  "Stand is free at any time": (d) => A(d, "featOf(actor, \"Combat Acrobat\") && ready === turnKey(combat, now())) ctx.apCost = \"0\";", "featOf(actor, \"Combat Acrobat\")) ctx.apCost = \"0\";"),
  "the mark outlives the next action": (d) => A(d, "    fire(actor.unsetFlag(MODULE_ID, \"eosCombatAcrobat\"));\n", ""),
  "Battlefield Intuition on a Success": (d) => A(d, "if (key === \"tacticalAwareness\" && critical(degree) && featOf(actor, \"Battlefield Intuition\"))", "if (key === \"tacticalAwareness\" && succeeded(degree) && featOf(actor, \"Battlefield Intuition\"))"),
  "the insight to anyone within 30 feet": (d) => A(d, "const allies = await S().alliesWithin(actor, 5);", "const allies = await S().alliesWithin(actor, 30);"),
  "the insight is not laid": (d) => A(d, "  await h().createEffectsOn(ally, [fx]);\n", ""),
  "the insight is only on attacks": (d) => A(d, "conditionals: [{ ...INSIGHT_ROW, when: { checkTypes: [\"attack\", \"save\"] } }],", "conditionals: [{ ...INSIGHT_ROW, when: { checkTypes: [\"attack\"] } }],"),
  "Cunning Observer on a Partial": (d) => A(d, "if (key === \"socialLeverage\" && succeeded(degree) && featOf(actor, \"Cunning Observer\"))", "if (key === \"socialLeverage\" && featOf(actor, \"Cunning Observer\"))"),
  "Stage Presence without Perform": (d) => A(d, " && lower(ctx.invokedSkillKey) === \"perform\" && featOf(actor, \"Stage Presence\")", " && featOf(actor, \"Stage Presence\")"),
  "ruling 5: Fascinated, not Fixated": (d) => A(d, "[{ key: \"fixated\", label: \"Fixated\" }]", "[{ key: \"fascinated\", label: \"Fascinated\" }]"),
  "Fixated for 2 rounds": (d) => A(d, "{ expiresRound: Number(combat.round ?? 0) + 1 }", "{ expiresRound: Number(combat.round ?? 0) + 2 }"),
  "Roll With It's move provokes": (d) => A(d, "armMove(actor, { maxFeet: 10, speedKey: \"\", provokes: false,", "armMove(actor, { maxFeet: 10, speedKey: \"\", provokes: true,"),
  "Roll With It's jump costs AP": (d) => A(d, "return h().resolveAction(actor, { ...action, apCost: \"0\" });", "return h().resolveAction(actor, action);"),
  "Roll With It's jump on a Success": (d) => A(d, "const choices = crit ? ROLL_WITH_IT_CHOICES : ROLL_WITH_IT_CHOICES.slice(0, 1);", "const choices = ROLL_WITH_IT_CHOICES;"),
  "Rope Mastery on a Success": (d) => A(d, "if (key === \"anchorToss\" && critical(degree) && featOf(actor, \"Rope Mastery\"))", "if (key === \"anchorToss\" && succeeded(degree) && featOf(actor, \"Rope Mastery\"))"),
  "Coalition Master's before is not read": (d) => A(d, "    BEFORE.set(actor.uuid, { target: ctx.targetActor.uuid, before: String(ATTITUDE.attitudeOf(ctx.targetActor, actor.uuid)", "    BEFORE.set(actor.uuid, { target: ctx.targetActor.uuid, before: String(\"indifferent\""),
  "Coalition Master's critical is one step": (d) => A(d, "const steps = critical(degree) ? 2 : 1;", "const steps = 1;"),
  "Coalition Master's earning is not asked": (d) => A(d, "  if (!coalitionEarned({ skill, degree, before: was.before, after })) return;\n", ""),
  "Be Still on any client": (d) => A(d, "  if (!actor || !combat || !globalThis.game?.users?.activeGM?.isSelf) return;", "  if (!actor || !combat) return;"),
  "Be Still after moving": (d) => A(d, "  if (movedFeet(actor.getFlag(SYSTEM_ID, \"movementPools\") ?? {}) > 0) return;\n", ""),
  "Still As Stone without resistance": (d) => A(d, "changes: stone ? [{ key: \"system.combat.resistances\", mode: 2, value: \", mental\", priority: 20 }] : []", "changes: []"),
  "Still As Stone without advantage": (d) => A(d, "conditionals: stone ? [{ ...BE_STILL_ROW }, { ...STILL_AS_STONE_ROW }] : [{ ...BE_STILL_ROW }]", "conditionals: [{ ...BE_STILL_ROW }]"),
  "Be Still lasts a round more": (d) => A(d, "round: nextTurnRound(combat, actor) } }\n  });", "round: nextTurnRound(combat, actor) + 1 } }\n  });"),
  "Tactical Retreat's Use with Acrobatics": (d) => A(d, "  const options = retreatSkills(actor.system?.specialistSkills ?? {});", "  const options = [[\"acrobatics\", \"Acrobatics\"]];"),
  "Tactical Retreat's Tumble without its skill": (d) => A(d, "return h().resolveAction(actor, tumble, { invokedSkillKey: key });", "return h().resolveAction(actor, tumble);"),
  "the retreat's limit not on the card": (d) => A(d, "lines.push(TACTICAL_RETREAT_LINE);", "void 0;"),
  "Cultural Adaptation pre-ticked": (d) => A(d, "scope: `interacting with members of ${culture}`, auto: false,", "scope: `interacting with members of ${culture}`, auto: true,"),
  "the Hero gate reads nothing": (d) => A(d, "heroEligibility(featName, actor?.system?.skills ?? {});", "heroEligibility(featName, {});"),
  "the core is fetched in the harness": (d) => A(d, "export async function preloadBlock13() {\n  if (!globalThis.game) return;", "export async function preloadBlock13() {"),

  /* 5. wiring */
  "the manifest is 0.19.1": (d) => { d.wiring.manifest.version = "0.19.1"; },
  "the manifest asks for 3.721.32": (d) => { d.wiring.manifest.relationships.systems[0].compatibility.minimum = "3.721.32"; },
  "the script asks for 3.721.32": (d) => wire(d, "script", "const REQUIRED_SYSTEM = \"3.721.33\";", "const REQUIRED_SYSTEM = \"3.721.32\";"),
  "the feats are not built": (d) => wire(d, "foundation", "...FEATS_B12B, ...FEATS_B13] },", "...FEATS_B12B] },"),
  "the gates are not registered": (d) => wire(d, "reg", "  for (const name of GATED_FEATS_13) api.registerFeatEligibility(name, eligibilityCheck13(name), moduleId);\n", ""),
  "the Use buttons are not registered": (d) => wire(d, "reg", "  for (const [name, entry] of Object.entries(BLOCK13_AUTOMATIONS)) api.registerFeatAutomation(name, entry, moduleId);\n", ""),
  "the steps are not registered": (d) => wire(d, "reg", "  for (const [name, run] of Object.entries(B13_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);\n", ""),
  "the reroll is not registered": (d) => wire(d, "reg", "  for (const [key, spec] of Object.entries(B13_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);\n", ""),
  "Brace Against is not registered": (d) => wire(d, "reg", "  api.registerForcedMoveReaction(\"eos-brace-against\", braceAgainstReaction, moduleId);\n", ""),
  "the core is not preloaded": (d) => wire(d, "reg", "  preloadBlock13();\n}", "}"),
  "Tumble is not under Culture": (d) => wire(d, "reg", "  \"Tactical Retreat\": [{ action: \"tumble\", skill: \"culture\" }],", ""),
  "Social Leverage is not under Perform": (d) => wire(d, "reg", "  \"Stage Presence\": [{ action: \"socialLeverage\", skill: \"perform\" }]", ""),
  "the attempt hook is not registered": (d) => wire(d, "script", "Hooks.on(\"trgPrimeActionAttempt\", (ctx) => { try { onActionAttemptB13(ctx); }", "Hooks.on(\"trgPrimeActionAttemptOff\", (ctx) => { try { onActionAttemptB13(ctx); }"),
  "the result hook is not registered": (d) => wire(d, "script", "Hooks.on(\"trgPrimeActionResolved\", (ctx) => { onActionResolvedB13(ctx)", "Hooks.on(\"trgPrimeActionResolvedOff\", (ctx) => { onActionResolvedB13(ctx)"),
  "the turn hook is not registered": (d) => wire(d, "script", "Hooks.on(\"trgPrimeTurnEnded\", (ctx) => { onTurnEndedB13(ctx)", "Hooks.on(\"trgPrimeTurnEndedOff\", (ctx) => { onTurnEndedB13(ctx)"),
  "the initiative hook is not registered": (d) => wire(d, "script", "Hooks.on(\"trgPrimeInitiativeRolled\", (ctx) => { onInitiativeRolledB13(ctx)", "Hooks.on(\"trgPrimeInitiativeRolledOff\", (ctx) => { onInitiativeRolledB13(ctx)"),
  "Tactical Awareness has no feat ladder": (d) => wire(d, "skillActions", "    timeLadderByFeat: { \"Battlefield Intuition\": cheaperLadder(TACTICAL_AWARENESS_LADDER) },\n", "")
};

let survived = 0, broken = 0, threw = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = { ...structuredClone({ book: base.book, feats: base.feats, compiled: base.compiled, allFeats: base.allFeats, tactical: base.tactical, wiring: base.wiring }), R: { ...base.R }, core: base.core };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR   ${name}: ${err.message.slice(0, 140)}`); broken += 1; continue; }
  let failures = ["threw"];
  try { ({ failures } = await runChecks(d)); } catch { threw += 1; }
  if (!failures.length) { console.log(`  SURVIVED ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
if (survived || broken) { console.log(`mutate-block13: FAILED — ${survived} survived, ${broken} could not be applied, of ${total}.`); process.exit(1); }
console.log(`mutate-block13: OK — all ${total} mutations caught${threw ? ` (${threw} by a check that could not be evaluated)` : ""}.`);
