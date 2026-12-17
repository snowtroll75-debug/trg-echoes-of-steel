#!/usr/bin/env node
/**
 * mutate-block7b — breaks the Block 7b data one way at a time and requires
 * verify-block7b's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block7b.mjs";

const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block7b: the unmutated data already fails ${clean.failures.length} check(s); run verify-block7b first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const SYS = "trg-prime";
const ft = (d, n) => d.feats.find((f) => f.name === n);
const fl = (doc) => doc.flags[SYS];
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const desc = (d, n, from, to) => { const f = ft(d, n); if (!f.system.description.includes(from)) throw new Error(`anchor missing: ${from}`); f.system.description = f.system.description.replace(from, to); };
const lower = (v) => String(v ?? "").toLowerCase();

const MUTATIONS = {
  /* the book and the packs */
  "the stored cut drifts from the book": (d) => { d.stored7.feats["PLATE REBOUND"].text = ["The attacker takes damage."]; },
  "the Legendary Defender box drifts": (d) => { d.stored7b.boxes["LEGENDARY DEFENDER"].text = ["You move."]; },
  "a feat is lost": (d) => { d.feats.pop(); },
  "a feat takes a core name": (d) => { ft(d, "Encircled Guard").name = "Cleave"; },
  "a feat shares a name with Block 7a": (d) => { d.otherFeats.push({ name: "Valor Stance", flags: {} }); },
  "Strongbow is a class feat": (d) => { ft(d, "Strongbow").system.category = "Class"; },
  "Armour Master read as two traits": (d) => { ft(d, "Ironwall Stance").system.traits = "Armour, Master, Stance"; },
  "CLASS is left in the traits": (d) => { ft(d, "Bulwark Stance").system.traits = "Aegis, Class, Stance"; },
  "Conccentrate kept": (d) => { ft(d, "Knight's Rally").system.traits = "Cavalier, Conccentrate, Focus"; },
  "an archetype trait is dropped": (d) => { ft(d, "Encircled Guard").system.traits = ""; },
  "Valor keeps its stray comma": (d) => { ft(d, "Valor Stance").system.prerequisites = "BAB +6,"; },
  "Strongbow keeps Strength 15": (d) => { ft(d, "Strongbow").system.prerequisites = "Strength 15, Bow proficiency, Weapon Focus (Bow)"; },
  "Hardened is title-cased": (d) => { ft(d, "Hardened by Experience").name = "Hardened By Experience"; },
  "a description loses its book text": (d) => desc(d, "Plate Rebound", "rebounds awkwardly off your plate", "rebounds off your plate"),
  "a feat has no line saying what the module does": (d) => { const f = ft(d, "Encircled Guard"); f.system.description = f.system.description.split("Applied automatically")[0]; },
  "Bulwark prints Shield CR": (d) => desc(d, "Bulwark Stance", "Your Shield DR increases by +1", "Your Shield CR increases by +1"),
  "Aegis of Legend loses Legendary Defender": (d) => desc(d, "Aegis of Legend", "the attack is then resolved against you instead of them", "the attack misses"),
  "Strongbow's ruling is unsaid": (d) => desc(d, "Strongbow", "as V1.8 prints it (Graham, 4 December 2026)", "printed"),
  "a compiled feat is stale": (d) => { d.compiled.find((f) => f.name === "Plate Rebound").system.prerequisites = "BAB +2"; },
  "a feat is unmarked": (d) => { delete fl(ft(d, "Encircled Guard")).eosArchetypeFeat; },
  /* the declarations */
  "Ride Like the Wind's pool is 3": (d) => { fl(ft(d, "Ride Like the Wind").effects[0]).mountedActionPoints.pool = 3; },
  "Ride Like the Wind's share is 4": (d) => { fl(ft(d, "Ride Like the Wind").effects[0]).mountedActionPoints.perCreature = 4; },
  "Strongbow reaches crossbows": (d) => { fl(ft(d, "Strongbow").effects[0]).rangedAbility.notTraits = []; },
  "Strongbow uses Dexterity": (d) => { fl(ft(d, "Strongbow").effects[0]).rangedAbility.attack = ["dexterity"]; },
  "Stay in Saddle's advantage is ticked": (d) => { fl(ft(d, "Ride Like the Wind")).conditionals[0].auto = true; },
  "Stay in Saddle's advantage on every skill": (d) => { fl(ft(d, "Ride Like the Wind")).conditionals[0].when = { checkTypes: ["skill"] }; },
  /* the module's decisions */
  "Strongbow needs no Weapon Focus": (d) => fn(d, "eligibilityReason7b", () => null),
  "Strongbow wants any Weapon Focus": (d) => fn(d, "eligibilityReason7b", (n, { weaponFocusGroups = [] } = {}) => (lower(n) === "strongbow" && !weaponFocusGroups.length ? "it needs Weapon Focus (Bow)" : null)),
  "Encircled Guard at three for +2": (d) => fn(d, "encircledBonus", (n, ff) => (ff ? 0 : n >= 3 ? 2 : n >= 2 ? 1 : 0)),
  "Encircled Guard while Flat-Footed": (d) => fn(d, "encircledBonus", (n) => (n >= 4 ? 2 : n >= 2 ? 1 : 0)),
  "Reactive Bash on any miss": (d) => fn(d, "missedByShield", (t, db) => Number(t) < Number(db)),
  "Reactive Bash on a hit too": (d) => fn(d, "missedByShield", (t, db, s) => Number(t) >= Number(db) - Number(s)),
  "Plate Rebound can deal 0": (d) => fn(d, "plateReboundDamage", (s) => Math.max(0, Math.trunc(Number(s) || 0))),
  "Hardened gives back 10": (d) => fn(d, "hardenedSpeedBack", (p) => Math.min(10, Math.abs(Math.trunc(Number(p) || 0)))),
  "Eye of the Storm reduces the first": (d) => fn(d, "eyeOfTheStormBonus", () => 2),
  "Fortress Advance's Standard Cover with any shield": (d) => fn(d, "fortressCover", (c = []) => (c.length ? 4 : 2)),
  "two-handed means a missile weapon too": (d) => fn(d, "twoHandedMelee", (w, hands) => Boolean(w) && Number(hands) === 2),
  "Crushing Leverage ignores today's Vanguard trait": (d) => fn(d, "hasLeverageTrait", (w, a) => String(w?.system?.traits ?? "").toLowerCase().includes(a === "disarmAttack" ? "disarm" : "shove")),
  "Forceful Shot on any weapon": (d) => fn(d, "isBow", () => true),
  "the challenge's +1 against everyone": (d) => fn(d, "challengerRows", () => [{ kind: "modifier", value: 1, type: "luck", label: "x", scope: "x", auto: true, when: { checkTypes: ["attack"] } }, { kind: "modifier", value: 1, type: "luck", label: "x", scope: "x", auto: true, when: { checkTypes: ["damage"] } }]),
  "the marked foe's −2 against the knight too": (d) => fn(d, "markedRows", () => [{ kind: "modifier", value: -2, type: "luck", label: "x", scope: "x", auto: true, when: { checkTypes: ["attack"] } }]),
  "the challenge's bonus is circumstance": (d) => { const real = d.auto.challengerRows; fn(d, "challengerRows", (u) => real(u).map((r) => ({ ...r, type: "circumstance" }))); },
  "Legendary Defender takes the farthest square": (d) => { const real = d.auto.squareBeside; fn(d, "squareBeside", (a, b, o) => real(a, { x: -b.x * 10, y: -b.y * 10 }, o)); },
  "Legendary Defender ignores the occupied": (d) => { const real = d.auto.squareBeside; fn(d, "squareBeside", (a, b) => real(a, b, [])); },
  "Knight's Rally rerolls any save": (d) => fn(d, "fearOrMorale", () => true),
  "Steelshroud holds against fire": (d) => { d.auto = { ...d.auto, NON_PHYSICAL_TYPES: d.auto.NON_PHYSICAL_TYPES.filter((t) => t !== "fire") }; },
  "a stance name the core does not use": (d) => { d.auto = { ...d.auto, DEFENSIVE_STANCES: { "fighting defensively": "fightDefensively", "full defence": "fullDefence" } }; },
  /* what the module lays */
  "Bulwark raises only the DB": (d) => wire(d, "source", "const flags = { shieldBonus: { db: 1, dr: 1, label: \"Bulwark Stance\" } };", "const flags = { shieldBonus: { db: 1, label: \"Bulwark Stance\" } };"),
  "a stance costs 2 AP": (d) => wire(d, "source", "{ name: stance, apCost: 1,", "{ name: stance, apCost: 2,"),
  "Ironwall allows the Stride": (d) => wire(d, "source", "forbiddenActions: { actions: [\"stride\", \"tumble\"], label: \"Ironwall Stance\" }", "forbiddenActions: { actions: [\"tumble\"], label: \"Ironwall Stance\" }"),
  "Valor forbids Fight Defensively": (d) => wire(d, "source", "forbiddenActions: { actions: [\"fullDefence\", \"tumble\"], label: \"Valor Stance\" }", "forbiddenActions: { actions: [\"fightDefensively\", \"tumble\"], label: \"Valor Stance\" }"),
  "Ironwall's DR against any attack": (d) => wire(d, "source", "system: { oneAttack: { against: \"melee\" } }", "system: { oneAttack: { against: \"attack\" } }"),
  "Ironwall's guard is not renewed": (d) => wire(d, "source", "if (a && activeStance(a, \"Ironwall Stance\") && !mine(a, \"ironwallGuard\").length) await layIronwallGuard(a);", ""),
  "Ironwall's Stability +2": (d) => wire(d, "source", "{ dc: \"fortitudeDC\", value: 4, type: \"untyped\", label: \"Ironwall Stance (Stability)\", when: { actions: [\"shoveAttack\"] } }", "{ dc: \"fortitudeDC\", value: 2, type: \"untyped\", label: \"Ironwall Stance (Stability)\", when: { actions: [\"shoveAttack\"] } }"),
  "Evasive Layering against melee": (d) => wire(d, "source", "label: \"Evasive Layering\", when: { attackModes: [\"ranged\"] } }", "label: \"Evasive Layering\", when: { attackModes: [\"melee\"] } }"),
  "Evasive Layering's spell row unscoped": (d) => wire(d, "source", "when: { attackKinds: [\"spell\"], anyAttacker: true }", "when: { attackKinds: [\"spell\"] }"),
  "Evasive Layering in medium armour": (d) => wire(d, "source", "wearsCategory(actor, [\"light\"]) && !wearsCategory(actor, [\"medium\", \"heavy\"])", "wearsCategory(actor, [\"light\", \"medium\"])"),
  "Hardened at 50%": (d) => wire(d, "source", "armourAmendment: { reduction: 0.25, label: \"Hardened by Experience\" }", "armourAmendment: { reduction: 0.5, label: \"Hardened by Experience\" }"),
  "Hardened in light armour": (d) => wire(d, "source", "featOf(actor, \"Hardened by Experience\") && heavy ?", "featOf(actor, \"Hardened by Experience\") ?"),
  "Iron Crossguard's CR against everything": (d) => wire(d, "source", "criticalResistanceAgainst: { value: 1, attackModes: [\"melee\"], label: \"Iron Crossguard\" }", "criticalResistanceAgainst: { value: 1, label: \"Iron Crossguard\" }"),
  "Iron Crossguard's CR outside Full Defence": (d) => wire(d, "source", "...(fullDefence ? { criticalResistanceAgainst", "...(true ? { criticalResistanceAgainst"),
  "Steelshroud's guard against everything": (d) => wire(d, "source", "frequency: \"daily\", exceptDamageTypes: [...NON_PHYSICAL_TYPES] }", "frequency: \"daily\" }"),
  "Steelshroud's guard leaves no Immobilized": (d) => wire(d, "source", "statuses: [\"immobilised\"]", "statuses: []"),
  "the challenge's opportunity on any move": (d) => wire(d, "source", "targetUuids: [target.uuid], awayOnly: true }", "targetUuids: [target.uuid] }"),
  "the challenge's opportunity deals nothing": (d) => wire(d, "source", "label: \"Knight's Challenge\", damageMode: \"normal\"", "label: \"Knight's Challenge\", damageMode: \"none\""),
  "Shielded Interpose gives a fixed +2": (d) => wire(d, "source", "value: -db, type: \"untyped\" }]", "value: -2, type: \"untyped\" }]"),
  "Shielded Interpose lays no block": (d) => wire(d, "source", "system: { shieldBlockFor: { allyUuid", "system: { shieldBlockForX: { allyUuid"),
  "Legendary Defender on any hit": (d) => wire(d, "source", "if (ctx.type !== \"attack\" || !ctx.succeeded || !ctx.critical || !ctx.actor) return null;", "if (ctx.type !== \"attack\" || !ctx.succeeded || !ctx.actor) return null;"),
  "Legendary Defender at any distance": (d) => wire(d, "source", "if (near.feet > speed) continue;", ""),
  "Legendary Defender only makes it miss": (d) => wire(d, "source", "return { miss: true, redirect: me?.document?.uuid ?? \"\",", "return { miss: true,"),
  "Reactive Bash costs AP": (d) => wire(d, "source", "{ ...bash, apCost: \"0\", name: \"Shield Bash (Reactive Bash)\" }", "{ ...bash, name: \"Shield Bash (Reactive Bash)\" }"),
  "Reactive Bash's Shove rolled afresh": (d) => wire(d, "source", "resolveBasicActionAtTotal(actor, foe, \"shoveAttack\", { total, label: \"Reactive Bash (Shove)\" })", "resolveAction(actor, foe, \"shoveAttack\", { total, label: \"Reactive Bash (Shove)\" })"),
  "Plate Rebound meets DR": (d) => wire(d, "source", "type: \"bludgeoning\", dr: 0 }", "type: \"bludgeoning\", dr: whole(foe.system?.combat?.dr?.total) }"),
  "Plate Rebound in any armour": (d) => wire(d, "source", "[\"medium\", \"heavy\"].includes(lower(i.system?.category)) && /\\brigid\\b/i.test", "[\"light\", \"medium\", \"heavy\"].includes(lower(i.system?.category)) && /\\brigid\\b/i.test"),
  "Hammering Charge after any Strike": (d) => wire(d, "source", "((ctx.charge && mounted) || /ride by attack/i.test(ctx.optionLabel ?? \"\"))", "true"),
  "Hammering Charge without damage": (d) => wire(d, "source", "Number(ctx.damageTaken) > 0", "true"),
  "Hammering Charge's Trip rolled afresh": (d) => wire(d, "source", "resolveBasicActionAtTotal(attacker, target, \"tripAttack\", { total, label: \"Hammering Charge (Trip)\" })", "resolveAction(attacker, target, \"tripAttack\", { total, label: \"Hammering Charge (Trip)\" })"),
  "Weight Behind the Blow +1": (d) => wire(d, "source", "return { label: \"Weight Behind the Blow\", damage: 2 };", "return { label: \"Weight Behind the Blow\", damage: 1 };"),
  "the push against a fixed DC": (d) => wire(d, "source", "const dc = levelDC(attacker);\n    const ok = await", "const dc = 15;\n    const ok = await"),
  "Knight's Rally's DB is untyped": (d) => wire(d, "source", "statBonuses: [{ target: \"defence\", type: \"luck\", value: 1, label: \"Knight's Rally\" }", "statBonuses: [{ target: \"defence\", type: \"untyped\", value: 1, label: \"Knight's Rally\" }"),
  "Knight's Rally rerolls without end": (d) => wire(d, "source", "if (rally.isOwner) await rally.setFlag(MODULE_ID, \"rallyRerolled\", true);", ""),
  "Eye of the Storm takes five": (d) => wire(d, "source", "while (chosen.length < 4)", "while (chosen.length < 5)"),
  "Eye of the Storm pays per Strike": (d) => wire(d, "source", "apPaid: true, skipTargetPrompt: true, optionLabel: \"Eye of the Storm\"", "skipTargetPrompt: true, optionLabel: \"Eye of the Storm\""),
  "Bulwark's allies within 10 without Resolute Ward": (d) => wire(d, "source", "[\"Bulwark Stance\", featOf(a, \"Resolute Ward\") ? 10 : 5,", "[\"Bulwark Stance\", 10,"),
  "Bulwark's allies while it is Flat-Footed": (d) => wire(d, "source", "(stance === \"Bulwark Stance\" && flatFooted(a))", "false"),
  "Prone leaves Valor standing": (d) => wire(d, "source", "if (activeStance(actor, \"Valor Stance\")) { await endStance(actor, \"Valor Stance\"); await deleteMine(actor, \"valorDR\"); }", ""),
  "Resolute Ward ends at once on Prone": (d) => wire(d, "source", "if (prone(before)) await endStance(before, \"Bulwark Stance\");", ""),
  /* the wiring */
  "the gate is not registered": (d) => wire(d, "registration", "for (const name of GATED_FEATS_7B) api.registerFeatEligibility(name, eligibilityCheck7b(name), moduleId);", ""),
  "Forceful Shot is not registered": (d) => wire(d, "registration", "api.registerWeaponEnhancement(\"eos-forceful-shot\", forcefulShotRule, moduleId);", ""),
  "the check reactions are not registered": (d) => wire(d, "registration", "for (const [key, spec] of Object.entries(B7B_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);", ""),
  "a step a reaction names is missing": (d) => { const s = { ...d.auto.B7B_REACTION_STEPS }; delete s["eos-b7b-sweep"]; d.auto = { ...d.auto, B7B_REACTION_STEPS: s }; },
  "a Use button on a feat that is not here": (d) => { d.auto = { ...d.auto, BLOCK7B_AUTOMATIONS: { ...d.auto.BLOCK7B_AUTOMATIONS, "Shield Wall": { hint: "x", use() {} } } }; },
  "the death guard hook is missing": (d) => wire(d, "script", "Hooks.on(\"trgPrimeDeathGuardHeld\"", "Hooks.on(\"trgPrimeDeathGuardHeldX\""),
  "the socket is not listened to": (d) => wire(d, "script", "registerBlock7bSocket();", ""),
  "the reconcile is not the GM's": (d) => wire(d, "source", "export async function reconcileB7b(actor) {\n  if (!S().isActingGM() || !actor) return;", "export async function reconcileB7b(actor) {\n  if (!actor) return;"),
  "the manifest is still 0.9.3": (d) => { d.wiring.manifest = { ...d.wiring.manifest, version: "0.9.3" }; },
  "the script needs an older core": (d) => wire(d, "script", "const REQUIRED_SYSTEM = \"3.721.33\";", "const REQUIRED_SYSTEM = \"3.721.16\";"),
  /* the shapes the core really writes (0.10.1) */
  "Weapon Focus read off the parent's name": (d) => fn(d, "weaponFocusGroupsOf", (actor) => Array.from(actor?.effects ?? []).filter((e) => /weapon focus/i.test(String(e.parent?.name ?? e.name ?? ""))).map((e) => String(e.flags?.[SYS]?.weaponFocusGroup ?? "")).filter(Boolean)),
  "Weapon Focus read off applied effects only": (d) => fn(d, "weaponFocusGroupsOf", (actor) => Array.from(actor?.appliedEffects ?? []).map((e) => String(e.flags?.[SYS]?.weaponFocusGroup ?? "")).filter(Boolean)),
  "any focus opens Strongbow": (d) => fn(d, "eligibilityReason7b", () => null),
  "the stance marker read on the module's flags only": (d) => fn(d, "stanceMarkerOf", (e) => e?.flags?.["trg-echoes-of-steel"]?.b7bStance ?? null),
  "the stance marker read on the core's flags only": (d) => fn(d, "stanceMarkerOf", (e) => e?.flags?.[SYS]?.["trg-echoes-of-steel"]?.b7bStance ?? null),
  "activeStance skips the marker": (d) => wire(d, "source", "find((e) => !e.disabled && stanceMarkerOf(e) === stance)", "find((e) => !e.disabled && e.flags?.[MODULE_ID]?.b7bStance === stance)"),
  "a deleted stance read the old way": (d) => wire(d, "source", "  const stance = stanceMarkerOf(effect);", "  const stance = effect.flags?.[MODULE_ID]?.b7bStance;"),
  "the steed read as a uuid": (d) => fn(d, "steedHandleOf", (actor) => (actor?.flags?.[SYS]?.mounted?.steed?.uuid ? actor.flags[SYS].mounted.steed : null)),
  "a former mount keeps Ride Like the Wind": (d) => { const real = d.auto.staleMountEffect; fn(d, "staleMountEffect", (f, u, o) => (f?.rideLikeTheWind === u ? false : real(f, u, o))); },
  "the current mount loses its bond": (d) => { const real = d.auto.staleMountEffect; fn(d, "staleMountEffect", (f, u, o) => (f?.defendersBond === u ? true : real(f, u, o))); },
  "another rider's effects are cleared": (d) => fn(d, "staleMountEffect", (f) => Boolean(f?.rideLikeTheWind || f?.defendersBond)),
  "the reconcile never clears": (d) => wire(d, "source", "  await clearStaleMountEffects(actor, await mountOf(actor));\n", ""),
  "the steed found without the core's resolver": (d) => wire(d, "source", "const { resolveActorHandle } = await S().core(\"actor-handle.mjs\");\n  return (await resolveActorHandle(handle)) ?? null;", "return null;")
};

const FNS = ["auto", "content", "core", "eligibilityCheck7b"];
let survived = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const plain = { ...base };
  for (const k of FNS) plain[k] = null;
  const d = structuredClone(plain);
  for (const k of FNS) d[k] = base[k];
  d.auto = { ...base.auto };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR    ${name}: ${err.message}`); survived += 1; continue; }
  let r;
  try { r = runChecks(d); } catch { r = { failures: ["threw"] }; if (process.env.SHOW_THROWS) console.log(`  (threw)   ${name}`); }
  if (r.failures.length) console.log(`  caught    ${name}`);
  else { console.log(`  SURVIVED  ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
console.log(survived ? `\nmutate-block7b: FAILED — ${survived} of ${total} not caught.` : `\nmutate-block7b: OK — all ${total} mutations caught.`);
process.exit(survived ? 1 : 0);
