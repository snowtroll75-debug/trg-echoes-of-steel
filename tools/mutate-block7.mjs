#!/usr/bin/env node
/**
 * mutate-block7 — breaks the Block 7a data one way at a time and requires
 * verify-block7's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block7.mjs";

const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block7: the unmutated data already fails ${clean.failures.length} check(s); run verify-block7 first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const SYS = "trg-prime";
const ft = (d, n) => d.feats.find((f) => f.name === n);
const fl = (doc) => doc.flags[SYS];
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const fn5 = (d, name, f) => { d.b5 = { ...d.b5, [name]: f }; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const cond = (d, n, i, patch) => { const c = fl(ft(d, n)).conditionals; c[i] = { ...c[i], ...patch }; };
const effFlag = (d, n) => ft(d, n).effects[0].flags[SYS];
const lower = (v) => String(v ?? "").toLowerCase();

const MUTATIONS = {
  /* the book and the packs */
  "the stored cut drifts from the book": (d) => { d.stored.feats["DEFENDER"].text = ["You add your class bonus to your DB."]; },
  "a feat is lost": (d) => { d.feats.pop(); },
  "a feat takes a core name": (d) => { ft(d, "Defender").name = "Evasion"; },
  "Pack Instinct keeps its printed name": (d) => { ft(d, "Pack Mentality").name = "Pack Instinct"; },
  "a feat is General": (d) => { ft(d, "Bloodlust").system.category = "General"; },
  "CLASS is left in the traits": (d) => { ft(d, "Defender").system.traits = "Class, Warlord"; },
  "a feat goes to the wrong class": (d) => { ft(d, "Defender").system.sourceClass = "Bravo"; },
  "Menacing Swordplay loses its Fighter tag": (d) => { ft(d, "Menacing Swordplay").system.sourceClass = "Bravo"; },
  "a Warlord feat loses its Fighter tag": (d) => { ft(d, "Hold the Line").system.sourceClass = "Warlord"; },
  "a prerequisite is reworded": (d) => { ft(d, "Very Tough Mudder").system.prerequisites = "BDB +4"; },
  "a description loses its book text": (d) => { const f = ft(d, "Bloodlust"); f.system.description = f.system.description.replace(/You can make one additional melee attack/, "You can make one melee attack"); },
  "Fortunate One prints the d100 sentence": (d) => { const f = ft(d, "Fortunate One"); f.system.description = f.system.description.replace(/You can use a point of conviction to reroll any d20 check that is not an unmodified 1, 20 or chaos result \(if that option is being used\)\./, "You can use a point of conviction to reroll a check that results in an UM 01, 66 or 100."); },
  "Furious Resilience prints Furious Resolve": (d) => { const f = ft(d, "Furious Resilience"); f.system.description = f.system.description.replace(/force an opponent to reroll an injury roll against you\. You must take the result of the second check\./, "force an opponent to reroll a critical check against you."); },
  "Steel Advance's Blunder is a second Fumble": (d) => { const f = ft(d, "Steel Advance"); f.system.description = f.system.description.replace(/Blunder(<\/strong>|\*\*)? The creature is pushed 10 feet and falls prone/, "Fumble$1 The creature is pushed 10 feet and falls prone"); },
  "a feat has no line saying what the module does": (d) => { const f = ft(d, "Defender"); f.system.description = f.system.description.split("Offered on screen")[0]; },
  "a compiled feat is stale": (d) => { d.compiled.find((f) => f.name === "Defender").system.prerequisites = "BAB +2"; },
  "Frenzied Attack gets a new document": (d) => { ft(d, "Frenzied Attack")._id = "aaaaaaaaaaaaaaaa"; },
  "Guarding is also left in Block 1": (d) => { d.otherFeats.push({ name: "Guarding", flags: {} }); },
  "Frenzied Endurance is unlimited": (d) => { ft(d, "Frenzied Endurance").system.usesPerDay = ""; },
  "Duellist's Swagger's healing is once a day": (d) => { ft(d, "Duellist's Swagger").system.usesPerDay = "1"; },
  "Commanders Orders may not be taken again": (d) => { ft(d, "Commanders Orders").system.repeatable = false; },
  "Defender may be taken twice": (d) => { ft(d, "Defender").system.repeatable = true; },
  "Sacred Smite loses Focus": (d) => { ft(d, "Sacred Smite").system.traits = "Martial, Positive"; },
  "a feat is not marked as Block 7's": (d) => { delete fl(ft(d, "Defender")).eosClassFeat; },
  /* the openings */
  "an opening is lost": (d) => { d.access.Bravo = d.access.Bravo.slice(1); },
  "an opening is not a core feat": (d) => { d.access.Warmage = [...d.access.Warmage.slice(0, -1), "Weapon Specialization"]; },
  "a sixth class is opened": (d) => { d.access.Fighter = ["Evasion"]; },
  /* the declarations */
  "Pack Mentality is automatic": (d) => cond(d, "Pack Mentality", 0, { auto: true }),
  "Pack Mentality reaches missile attacks": (d) => cond(d, "Pack Mentality", 0, { when: { checkTypes: ["attack"] } }),
  "Duellist's Swagger reaches Stealth": (d) => cond(d, "Duellist's Swagger", 0, { when: { checkTypes: ["skill"], subjects: ["perform", "deception", "stealth"] } }),
  "Negotiator reaches Request": (d) => cond(d, "Negotiator", 0, { when: { actions: ["aggravate", "barterSelling", "barterPurchasing", "detectDeception", "makeAnImpression", "request"] } }),
  "Tactical Skill is a tick box": (d) => cond(d, "Tactical Skill", 0, { auto: false }),
  "Tactical Skill is +1": (d) => cond(d, "Tactical Skill", 0, { value: 1 }),
  "a conditional is on an axis the core cannot read": (d) => cond(d, "Negotiator", 0, { when: { actionKeys: ["aggravate"] } }),
  "Primal Endurance resists nothing": (d) => { delete effFlag(d, "Primal Endurance").environmentalResistance; },
  "Primal Endurance raises the DC": (d) => { effFlag(d, "Primal Endurance").exhaustionDC = { value: 2, label: "Primal Endurance" }; },
  "Critical Rager works unraged": (d) => { effFlag(d, "Critical Rager").injuryRollBonus = [{ value: 5, label: "Critical Rager" }]; },
  "Critical Rager's +10 comes early": (d) => { effFlag(d, "Critical Rager").injuryRollBonus[1].minBab = 8; },
  "Raging Will cuts nothing": (d) => { effFlag(d, "Raging Will").rageRules = { label: "Raging Will" }; },
  "Raging Recovery is an hour": (d) => { effFlag(d, "Raging Recovery").rageRules.fatigueSeconds = 3600; },
  "Tactical Fortune gives two more": (d) => { effFlag(d, "Tactical Fortune").convictionPerRound.extra = 2; },
  "Hold the Line deals damage": (d) => { effFlag(d, "Hold the Line").opportunityOnMovement.damageMode = "normal"; },
  "Hampering Strike deals damage on every hit": (d) => { effFlag(d, "Hampering Strike").opportunityOnMovement.damageMode = "normal"; },
  "Anchor the Advance deals damage only on a critical": (d) => { effFlag(d, "Anchor the Advance").opportunityOnMovement.damageMode = "critical"; },
  "Very Tough Mudder resists poison": (d) => { ft(d, "Very Tough Mudder").effects[0].changes[0].value = ", poison"; },
  "Inspired Bravery reaches 15 feet": (d) => { fl(ft(d, "Inspired Bravery")).auras[0].radius = 15; },
  "Inspired Bravery reaches attacks": (d) => { fl(ft(d, "Inspired Bravery")).auras[0].grants.checkTypes = ["attack", "save"]; },
  "Inspired Bravery needs a state": (d) => { fl(ft(d, "Inspired Bravery")).auras[0].emitterState = "eos-inspiring-1"; },
  "Inspiring Stance's aura is always on": (d) => { delete fl(ft(d, "Inspiring Stance")).auras[0].emitterState; },
  "Inspiring Stance's +2 is in the +1 state": (d) => { fl(ft(d, "Inspiring Stance")).auras[2].emitterState = "eos-inspiring-1"; },
  "Flying Blade declares nothing": (d) => { delete effFlag(d, "Flying Blade").thrownAsMelee; },
  "Flying Blade needs no Conviction": (d) => { effFlag(d, "Flying Blade").thrownAsMelee.requiresConviction = false; },
  /* the module's decisions */
  "Very Tough Mudder at BDB +4": (d) => { const real = d.auto.eligibilityReason7; fn(d, "eligibilityReason7", (n, s) => (lower(n) === "very tough mudder" ? (Number(s?.bdb) >= 4 ? null : "BDB +5") : real(n, s))); },
  "Finesse Thrower on equal scores": (d) => { const real = d.auto.eligibilityReason7; fn(d, "eligibilityReason7", (n, s) => (lower(n) === "finesse thrower" ? (Number(s?.dexterity) >= Number(s?.strength) ? null : "Dexterity") : real(n, s))); },
  "Determined Rager upgrades a Heroic": (d) => { const real = d.auto.determinedRagerUpgrades; fn(d, "determinedRagerUpgrades", () => [...real(), { actionKey: "invokeRage", from: "heroic", to: "heroic" }]); },
  "Determined Rager reaches only Invoke Rage": (d) => { const real = d.auto.determinedRagerUpgrades; fn(d, "determinedRagerUpgrades", () => real().filter((u) => u.actionKey === "invokeRage")); },
  "Arterial Wound adds 1 at every severity": (d) => fn(d, "arterialBleed", (s) => (["minor", "serious", "deadly"].includes(lower(s)) ? 1 : 0)),
  "Arterial Wound on any row": (d) => fn(d, "rowBleeds", () => true),
  "Fortunate One rerolls a natural 20": (d) => fn(d, "fortunateRerollable", ({ unmodified = null, chaos = false } = {}) => !chaos && Number(unmodified) >= 2),
  "Fortunate One rerolls a chaos result": (d) => fn(d, "fortunateRerollable", ({ unmodified = null } = {}) => Number(unmodified) >= 2 && Number(unmodified) <= 19),
  "Frenzied Endurance at a third": (d) => fn(d, "droppedBelowQuarter", (b, a, m) => Number(a) < m / 3 && Number(b) >= m / 3),
  "Frenzied Endurance heals Wisdom × 4": (d) => fn(d, "frenziedEnduranceHeal", (c, w) => Math.max(0, Number(c) + Number(w) * 4)),
  "Hold the Line rounds up": (d) => fn(d, "halvedSpeedPenalty", (s) => -Math.ceil(Number(s) / 2)),
  "Steel Advance's Partial pushes nobody": (d) => { const real = d.auto.steelAdvancePush; fn(d, "steelAdvancePush", (k) => (lower(k) === "partial" ? { feet: 0, prone: false } : real(k))); },
  "Steel Advance's Success pushes": (d) => { const real = d.auto.steelAdvancePush; fn(d, "steelAdvancePush", (k) => (lower(k) === "success" ? { feet: 5, prone: false } : real(k))); },
  "Steel Advance's Blunder does not prone": (d) => { const real = d.auto.steelAdvancePush; fn(d, "steelAdvancePush", (k) => (lower(k) === "blunder" ? { feet: 10, prone: false } : real(k))); },
  "Echoing Howl frightens on a Partial only from Failure": (d) => fn(d, "howlFrightens", (k) => ["failure", "fumble", "blunder"].includes(lower(k))),
  "Order of Celerity adds Charisma in feet": (d) => fn(d, "celeritySpeedBonus", (c) => Math.max(0, Math.trunc(Number(c) || 0))),
  "Order of Celerity can go negative": (d) => fn(d, "celeritySpeedBonus", (c) => Math.trunc(Number(c) || 0) * 5),
  "Menacing Swordplay is only named on the card again": (d) => wire(d, "source", 'step: "eos-b7-skill-reaction", data: { ...data, foeUuid: target.uuid }', 'step: "eos-b7-reaction", data: { ...data, foeUuid: target.uuid }'),
  "Menacing Swordplay on any hit, damage or not": (d) => wire(d, "source", 'if (hits && melee && Number(damageTaken) > 0 && featOf(attacker, "Menacing Swordplay"))', 'if (hits && melee && featOf(attacker, "Menacing Swordplay"))'),
  "Menacing Swordplay loses its Flourish gate": (d) => wire(d, "source", 'gateKey: "menacingSwordplay", gateTraits: "Flourish",', 'gateKey: "menacingSwordplay",'),
  "Shatter the Guard on any hit": (d) => wire(d, "source", 'if (critical && melee && featOf(attacker, "Shatter the Guard"))', 'if (hits && melee && featOf(attacker, "Shatter the Guard"))'),
  "Shatter the Guard feints with Deception": (d) => wire(d, "source", 'actionKey: "feint", skill: "intimidate",', 'actionKey: "feint", skill: "deception",'),
  "both asked after one is taken": (d) => wire(d, "source", '    if (answer && answer !== "no" && result === true) break;\n  }', '    if (answer && answer !== "no" && result === true) continue;\n  }'),
  "the reaction is not spent": (d) => wire(d, "source", '    if (!(await h().spendReaction(actor, name))) return false;\n    if (gate.traits)', '    if (gate.traits)'),
  "the action costs its AP": (d) => wire(d, "source", '{ ...core, skills: [skill], apCost: "0",', '{ ...core, skills: [skill],'),
  "the Flourish is never recorded": (d) => wire(d, "source", '    if (gate.traits) await recordTraitUsage(actor, gate);\n', ''),
  "Order of Celerity lays the Charisma score": (d) => wire(d, "source", "value: feet, label: \"Order of Celerity\"", "value: cha, label: \"Order of Celerity\""),
  "Order of Celerity's V1.5 text in the stored cut": (d) => { d.stored.feats["COMMANDERS ORDERS"] = { ...d.stored.feats["COMMANDERS ORDERS"], text: d.stored.feats["COMMANDERS ORDERS"].text.map((l) => l.replace("equal to your Charisma ability score x5.", "equal to your Charisma ability score.")) }; },
  "Order of Celerity's printed text in the pack": (d) => { const f = ft(d, "Commanders Orders"); f.system.description = f.system.description.replace("equal to your Charisma ability score x5.", "equal to your Charisma ability score."); },
  "Commanders Orders offers a taken order": (d) => fn(d, "freeOrders", () => d.auto.ORDERS),
  "a Fumble does not lock the stance": (d) => { const real = d.auto.stancePlan; fn(d, "stancePlan", (s, k) => ({ ...real(s, k), lockMinute: false })); },
  "Inspiring Stance's Critical is +1": (d) => { const real = d.auto.stancePlan; fn(d, "stancePlan", (s, k) => ({ ...real(s, k), strong: false })); },
  "Inspiring Stance's rows are circumstance": (d) => fn(d, "inspiringConditionals", (strong) => [{ kind: "modifier", value: strong ? 2 : 1, type: "circumstance", label: "x", scope: "x", auto: true, when: { checkTypes: ["attack"] } }, { kind: "modifier", value: strong ? 2 : 1, type: "circumstance", label: "x", scope: "x", auto: true, when: { checkTypes: ["save"], traits: ["mental"] } }]),
  "Vigilant Stance's Reflex row is automatic": (d) => fn(d, "vigilantConditionals", () => [{ kind: "modifier", value: 2, type: "circumstance", label: "x", scope: "x", auto: true, when: { checkTypes: ["save"], subjects: ["reflex"] } }]),
  "Very Tough Mudder's physical resistance at BDB +9": (d) => fn(d, "mudderPhysical", (b) => Number(b) >= 9),
  "Raging Recovery's minute for everyone": (d) => fn(d, "ragingRecoverySeconds", () => 60),
  "Cloak & Blade without a buckler": (d) => fn(d, "cloakAndBladeBonus", ({ enGarde = false } = {}) => (enGarde ? 2 : 1)),
  "Momentum Dancer every attack": (d) => fn(d, "momentumDancerApplies", ({ moved = 0, melee = false } = {}) => melee && moved >= 10),
  "a larger creature is slowed": (d) => fn(d, "sizeAtMost", () => true),
  "the GM relay lowers temporary HP": (d) => fn(d, "givenValues", (sys, { tempHP = 0 } = {}) => ({ "system.resources.hp.temp": tempHP })),
  /* the weapon rules */
  "Distance Thrower is −3": (d) => fn(d, "distanceThrowerRule", () => ({ label: "Distance Thrower", thrownRangePenalty: -3 })),
  "Finesse Thrower for a larger weapon": (d) => fn(d, "finesseThrowerRule", () => ({ label: "Finesse Thrower", thrownDamageAbility: "dexterity" })),
  "Order of Violence always": (d) => fn(d, "orderOfViolenceRule", () => ({ label: "Order of Violence", baseDice: 1 })),
  "Sacred Smite is force": (d) => fn(d, "sacredSmiteRule", (w, a) => (Array.from(a?.effects ?? []).length ? { label: "x", packets: [{ dice: "1d10", type: "force" }] } : null)),
  /* Blocks 3, 4 and 5 */
  "Battle Rhythm on any cast": (d) => fn5(d, "momentumValue", ({ battleRhythm = false } = {}) => (battleRhythm ? 2 : 1)),
  "Elemental Impact without its +1": (d) => fn5(d, "arcaneImpactAnswer", (pp, type = "force") => ({ packets: [{ dice: `${pp}d6`, type, label: "x" }] })),
  "Elemental Impact from any school": (d) => fn5(d, "elementalImpactTypes", (spells) => [...new Set(Array.from(spells).map((s) => s.system?.damage?.type).filter((t) => ["acid", "cold", "electricity", "fire"].includes(t)))].sort()),
  "Beast Shift is not offered": (d) => wire(d, "b3", "const beast = await chooseBeastForm(actor);", "const beast = \"\";"),
  "Duellist's Swagger heals on any Refocus": (d) => wire(d, "b4", 'if (["heroic", "critical", "success"].includes(row)) await duellistSwaggerHeal(actor);', "await duellistSwaggerHeal(actor);"),
  "Duellist's Swagger spends nothing": (d) => wire(d, "b4", 'await item.update({ "system.usesValue": Math.max(0, left - 1) });\n', ""),
  "Tactical Withdrawal says nothing": (d) => wire(d, "b4", "...(withdrawal ? [h.line(", "...(false ? [h.line("),
  "Mocking Counter's Showstopper costs AP": (d) => wire(d, "b4", '{ ...SHOWSTOPPER_ACTION, apCost: "0" }', "SHOWSTOPPER_ACTION"),
  "Mocking Counter's Showstopper without the Signature Act": (d) => wire(d, "b4", 'if (usesLeft(sig) <= 0) return warn("Mocking Counter: your Signature Act is spent', 'if (false) return warn("Mocking Counter: your Signature Act is spent'),
  /* the wiring */
  "the openings are not registered": (d) => wire(d, "registration", 'api.registerFeatAccess("class", cls, [...names], moduleId);', ""),
  "the gates are not registered": (d) => wire(d, "registration", "for (const name of GATED_FEATS_7) api.registerFeatEligibility(name, eligibilityCheck7(name), moduleId);", ""),
  "Determined Rager is not registered": (d) => wire(d, "registration", 'api.registerDegreeUpgrades("Determined Rager", determinedRagerUpgrades(), moduleId);', ""),
  "Sacred Smite's rule is not registered": (d) => wire(d, "registration", 'api.registerWeaponEnhancement("eos-sacred-smite", sacredSmiteRule, moduleId);', ""),
  "the critical reactions are not registered": (d) => wire(d, "registration", "api.registerCriticalReaction(key, spec, moduleId);", ""),
  "a Use button for no feat": (d) => { d.auto = { ...d.auto, BLOCK7_AUTOMATIONS: { ...d.auto.BLOCK7_AUTOMATIONS, "Flying Leap": { hint: "x", use() {} } } }; },
  "a Use button has no hint": (d) => { d.auto = { ...d.auto, BLOCK7_AUTOMATIONS: { ...d.auto.BLOCK7_AUTOMATIONS, Defender: { hint: "", use() {} } } }; },
  "Defender is asked before the roll": (d) => { d.auto = { ...d.auto, B7_CHECK_REACTIONS: { ...d.auto.B7_CHECK_REACTIONS, "eos-defender": { before() {} } } }; },
  "a step is named and missing": (d) => { const s = { ...d.auto.B7_REACTION_STEPS }; delete s["eos-b7-frenzied-endurance"]; d.auto = { ...d.auto, B7_REACTION_STEPS: s }; },
  "Arterial Wound answers a reroll": (d) => wire(d, "source", '? { bleedBonus: n, label: "Arterial Wound"', '? { reroll: true, label: "Arterial Wound"'),
  "Fortunate One reads the total, not the die": (d) => wire(d, "source", "fortunateRerollable({ unmodified: ctx.check?.dice?.unmodified,", "fortunateRerollable({ unmodified: ctx.total,"),
  "Conviction is written straight": (d) => wire(d, "source", "const ok = await h().spendConviction(actor);", "const ok = await actor.update({ \"system.resources.conviction.value\": whole(actor.system.resources.conviction.value) - 1 });"),
  "Frenzied Attack's second always carries the die": (d) => wire(d, "source", "extraBaseDice: first.hits ? 1 : 0", "extraBaseDice: 1"),
  "Frenzied Attack leaves reactions": (d) => wire(d, "source", "system: { noReactions: true }, expiry: S().untilStartOfNextTurn(actor)", "system: {}, expiry: S().untilStartOfNextTurn(actor)"),
  "Mindless Strike while calm": (d) => wire(d, "source", 'if (!(await h().isRaging(actor))) return warn("Mindless Strike: you must be raging.");', ""),
  "Vigilant Stance declares no approach": (d) => wire(d, "source", "flags.opportunityOnApproach = true;", ""),
  "Inspiring Stance switches nothing on": (d) => wire(d, "source", "flags.auraSwitch = { state: inspiringAuraState(plan.strong), until:", "flags.auraOff = { state: inspiringAuraState(plan.strong), until:"),
  "the reconcile runs on every client": (d) => wire(d, "source", 'if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;', 'if (!actor || actor.documentName !== "Actor") return;'),
  "the strike is recorded late": (d) => wire(d, "source", "export async function onStrikeResolvedB7(ctx = {}) {\n  recordStrikeB7(ctx);", "export async function onStrikeResolvedB7(ctx = {}) {\n  await null; recordStrikeB7(ctx);"),
  "the attacker's feats ignore Flying Blade": (d) => wire(d, "source", "const melee = Boolean(ctx.meleeBenefits ?? ctx.melee);", "const melee = Boolean(ctx.melee);"),
  "Wild Lunge follows a thrown Strike": (d) => wire(d, "source", "if (lunge && ctx.melee) {", "if (lunge && melee) {"),
  "Momentum Dancer ignores Flying Blade": (d) => wire(d, "source", "momentumDancerApplies({ moved, melee: meleeForAttacker(ctx),", "momentumDancerApplies({ moved, melee: isMelee(ctx),"),
  "Warhorn Instinct ignores Flying Blade": (d) => wire(d, "b6", "(ctx.meleeBenefits ?? ctx.melee) && featOf(attacker, \"Warhorn Instinct\")", "ctx.melee && featOf(attacker, \"Warhorn Instinct\")"),
  "the socket is not listened to": (d) => wire(d, "script", "registerBlock7Socket();", ""),
  "the initiative hook is missing": (d) => wire(d, "script", 'Hooks.on("trgPrimeInitiativeRolled"', 'Hooks.on("trgPrimeInitiativeRolledX"'),
  "the manifest is still 0.9.2": (d) => { d.wiring.manifest = { ...d.wiring.manifest, version: "0.9.2" }; },
  "the cape is offered the Customise dialog": (d) => wire(d, "source", "conjuredWeapon: true }, [MODULE_ID]: { shieldingCape: true }", "}, [MODULE_ID]: { shieldingCape: true }"),
  "the script needs an older core": (d) => wire(d, "script", 'const REQUIRED_SYSTEM = "3.721.33";', 'const REQUIRED_SYSTEM = "3.721.14";')
};

const FNS = ["auto", "b5", "b3", "content", "core", "eligibilityCheck7", "stableId"];
let survived = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const plain = { ...base };
  for (const k of FNS) plain[k] = null;
  const d = structuredClone(plain);
  for (const k of FNS) d[k] = base[k];
  d.auto = { ...base.auto }; d.b5 = { ...base.b5 };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR    ${name}: ${err.message}`); survived += 1; continue; }
  // A check that throws on broken data fails verify-block7 too: caught.
  let r;
  try { r = runChecks(d); } catch { r = { failures: ["threw"] }; if (process.env.SHOW_THROWS) console.log(`  (threw)   ${name}`); }
  if (r.failures.length) console.log(`  caught    ${name}`);
  else { console.log(`  SURVIVED  ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
console.log(survived ? `\nmutate-block7: FAILED — ${survived} of ${total} not caught.` : `\nmutate-block7: OK — all ${total} mutations caught.`);
process.exit(survived ? 1 : 0);
