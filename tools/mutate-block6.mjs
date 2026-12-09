#!/usr/bin/env node
/**
 * mutate-block6 — breaks the Block 6 data one way at a time and requires
 * verify-block6's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block6.mjs";

const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block6: the unmutated data already fails ${clean.failures.length} check(s); run verify-block6 first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const SYS = "trg-prime";
const ft = (d, n) => d.feats.find((f) => f.name === n);
const sp = (d, n) => d.spells.find((s) => s.name === n);
const fl = (doc) => doc.flags[SYS];
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const wrap = (d, name, f) => { const real = d.auto[name]; fn(d, name, (...args) => f(real(...args), ...args)); };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const cond = (d, n, i, patch) => { const c = fl(ft(d, n)).conditionals; c[i] = { ...c[i], ...patch }; };
const eff0 = (d, n) => ft(d, n).effects[0];

const MUTATIONS = {
  /* the book and the packs */
  "the stored cut drifts from the book": (d) => { d.stored.feats["MIGHTY THROW"].text = ["The range of all thrown weapons is tripled for you."]; },
  "a feat is lost": (d) => { d.feats.pop(); },
  "a feat takes a core name": (d) => { ft(d, "Overcrank").name = "Iron Hide"; },
  "the three r's come back": (d) => { ft(d, "Subroutine Override").name = "Subroutine Overrride"; },
  "a feat is General": (d) => { ft(d, "Mighty Throw").system.category = "General"; },
  "a feat goes to the wrong race": (d) => { ft(d, "Overcrank").system.sourceRace = "Minoth"; },
  "Lightwoven loses Humans": (d) => { ft(d, "Lightwoven").system.sourceRace = "Astoriath"; },
  "a Seraphel feat is anyone's": (d) => { ft(d, "Warded Flesh").system.sourceRace = "Astoriath"; },
  "a race word is left in the traits": (d) => { ft(d, "Overcrank").system.traits = "Concentrate, Kyraxi"; },
  "Lightwoven is not a Heritage feat": (d) => { ft(d, "Lightwoven").system.traits = ""; },
  "a prerequisite is reworded": (d) => { ft(d, "Minoth Charge").system.prerequisites = "Str +2"; },
  "a full stop is kept": (d) => { ft(d, "Rockbinder").system.prerequisites = "Level 5."; },
  "a description loses its book text": (d) => { const f = ft(d, "Titan's Grip"); f.system.description = f.system.description.replace(/<p>You can wield[^<]*<\/p>/, ""); },
  "Formation Fighter prints the broken sentence": (d) => { const f = ft(d, "Formation Fighter"); f.system.description = f.system.description.replace("When adjacent to an ally, you gain", "When adjacent to an ally who, you gain"); },
  "a compiled feat is stale": (d) => { d.compiled.feats.find((f) => f.name === "Overcrank").system.prerequisites = "Con 3+"; },
  "a compiled spell is stale": (d) => { d.compiled.spells.find((s) => s.name === "Searing Light").system.ppCost = 4; },
  "an innate grant loses its Focus": (d) => { delete fl(ft(d, "Dawn's Touch")).grantInnate; },
  "a Focus grant gets a daily count": (d) => { fl(ft(d, "Nature's Ward")).grantedSpellUses = { Barkskin: "1" }; },
  "Sand Veil is once a day": (d) => { fl(ft(d, "Sand Veil")).grantedSpellUses = { "Concealing Terrain (Sand Veil)": "1" }; },
  "Radiant Intercession grants Sanctuary (V1.3)": (d) => { ft(d, "Radiant Intercession").system.grantedSpells = "Sanctuary"; },
  "a granted spell names nothing": (d) => { ft(d, "Shield of Divinity").system.grantedSpells = "Shield of Faith"; fl(ft(d, "Shield of Divinity")).grantedSpellUses = { "Shield of Faith": "1" }; },
  "Honourable Legacy is twice a day": (d) => { const s = ft(d, "Honourable Legacy").system; s.usesPerDay = "2"; s.usesValue = 2; },
  "a daily feat arrives spent": (d) => { ft(d, "Ancient Bloodline").system.usesValue = 0; },
  "Seraphel loses Nightvision": (d) => { ft(d, "Seraphel").system.grantedAbilities = ""; },
  "a feat loses its block mark": (d) => { delete fl(ft(d, "Mighty Throw")).eosRacialFeat; d.feats = d.feats.filter((f) => f.flags[SYS].eosRacialFeat); },
  "Drazhkarin Scholar gives +1": (d) => { fl(ft(d, "Drazhkarin Scholar")).eosScholar.value = 1; },

  /* declarations */
  "a conditional on an axis the core does not read": (d) => cond(d, "Celestial Navigator", 0, { when: { checkTypes: ["skill"], skills: ["survival"] } }),
  "Imperial Command reaches every Diplomacy check": (d) => cond(d, "Imperial Command", 0, { when: { checkTypes: ["skill"], subjects: ["diplomacy"] } }),
  "Celestial Fortitude covers every save": (d) => cond(d, "Celestial Fortitude", 0, { when: { checkTypes: ["save"] } }),
  "Resolute Mind is a tick box": (d) => cond(d, "Resolute Mind", 0, { auto: false }),
  "Ancestral Wisdom is automatic": (d) => cond(d, "Ancestral Wisdom", 0, { auto: true }),
  "a racial bonus is untyped": (d) => cond(d, "Rooted Stance", 0, { type: "untyped" }),
  "Crag Jumper adds Dexterity": (d) => cond(d, "Crag Jumper", 0, { valueFrom: "dexterity" }),
  "Heavyframe reaches missile attacks": (d) => cond(d, "Heavyframe Momentum", 0, { when: { checkTypes: ["attack"] } }),
  "a conditional is dropped": (d) => { fl(ft(d, "Archive Access")).conditionals = []; },
  "Armoured Grace in light armour": (d) => { fl(eff0(d, "Armoured Grace")).acpReduction.categories = []; },
  "Armoured Grace per piece": (d) => { fl(eff0(d, "Armoured Grace")).acpReduction.perPiece = true; },
  "Harmonious Aura ignores sight": (d) => { fl(ft(d, "Harmonious Aura")).auras[0].mustSee = false; },
  "Harmonious Aura at 10 feet": (d) => { fl(ft(d, "Harmonious Aura")).auras[0].radius = 10; },
  "Harmonious Aura is a circumstance bonus": (d) => { fl(ft(d, "Harmonious Aura")).auras[0].allyEffect.changes[0].key = "system.combat.saves.fortitude.circumstance"; },
  "Beacon of Hope while unconscious": (d) => { fl(ft(d, "Beacon of Hope")).auras[0].whileConscious = false; },
  "Imperial Grace waives the price": (d) => { fl(eff0(d, "Imperial Grace")).tradeoffWaivers[0].dc = 0; },
  "Noble Grace on Command": (d) => { fl(eff0(d, "Noble Grace")).tradeoffOptions[0].actions = ["command"]; },
  "Rooted Stance misses Trip": (d) => { fl(ft(d, "Rooted Stance")).defenceDC[0].when.actions = ["grappleAttack", "shoveAttack"]; },
  "Regal Bearing adds 2": (d) => { eff0(d, "Regal Bearing").changes[0].value = "2"; },
  "Minoth Vigilance's Initiative is +5": (d) => { eff0(d, "Minoth Vigilance").changes[1].value = "5"; },
  "Constructed Resilience overrides the frame": (d) => { eff0(d, "Constructed Resilience").changes[0].mode = 5; },
  "Mountain Resilience resists all physical damage": (d) => { eff0(d, "Mountain Resilience").changes[0].value = ", physical"; },
  "Seraphel is not Good": (d) => { ft(d, "Seraphel").effects = ft(d, "Seraphel").effects.filter((e) => !e.changes?.some((c) => c.key === "system.details.traits")); },
  "Dune Strider is always on": (d) => { eff0(d, "Dune Strider").disabled = false; },
  "Searing Light is 3d8": (d) => { sp(d, "Searing Light").system.damage.formula = "3d8"; },
  "Searing Light forgets the undead": (d) => { delete sp(d, "Searing Light").system.damage.vsTrait; },
  "Shield Other's range warp is unlimited": (d) => { sp(d, "Shield Other").system.warps[0].maxTimes = "unlimited"; },
  "Shield Other has no (D)": (d) => { sp(d, "Shield Other").system.duration = "1 minute"; },
  "Shield Other loses its text": (d) => { const s = sp(d, "Shield Other").system; s.description = s.description.replace(/rounded down/, "rounded up"); },
  "the core copy is stale": (d) => { d.coreCopy.Cure.system.ppCost = 3; },
  "Celestial Resonance's Cure keeps every option": (d) => { sp(d, "Cure (Celestial Resonance)").system.apOptions = d.coreCopy.Cure.system.apOptions; },
  "Celestial Resonance's Cure is somatic": (d) => { sp(d, "Cure (Celestial Resonance)").system.components.somatic = true; },
  "Rockbinder needs plants": (d) => { sp(d, "Entangle (Rockbinder)").system.area = d.coreCopy.Entangle.system.area; },
  "Sand Veil keeps the area warp": (d) => { sp(d, "Concealing Terrain (Sand Veil)").system.warps = d.coreCopy["Concealing Terrain"].system.warps; },
  "an opening is dropped": (d) => { d.access.Kyraxi = d.access.Kyraxi.slice(1); },
  "a heritage limit is lost": (d) => { d.access.Astoriath[1].heritages = []; },

  /* decisions */
  "Str 2+ reads 3+": (d) => wrap(d, "eligibilityReason", (r, n, f) => (n === "Minoth Charge" && Number(f?.attributes?.strength?.total) === 2 ? "too weak" : r)),
  "\"and\" means both": (d) => wrap(d, "eligibilityReason", (r, n, f) => (n === "Dune Strider" && f?.items?.some((i) => i.name === "Sundrathar") ? "needs Bodachi too" : r)),
  "Lightwoven at any level": (d) => wrap(d, "eligibilityReason", (r, n, f) => (n === "Lightwoven" && Number(f?.level) === 2 ? null : r)),
  "Lightwoven and Seraphel together": (d) => wrap(d, "eligibilityReason", (r, n, f) => (n === "Seraphel" && f?.items?.some((i) => i.name === "Lightwoven") ? null : r)),
  "a gate is forgotten": (d) => { d.auto = { ...d.auto, GATED_FEATS: d.auto.GATED_FEATS.slice(1) }; },
  "a Scholar adds to a background's skill": (d) => fn(d, "racialSpecialistKeys", (record) => Object.values(record).flat()),
  "Celestial Bloodline adds nothing": (d) => fn(d, "bloodlineChoices", () => [["skill", "x"]]),
  "a Use's advantage lasts": (d) => wrap(d, "advantageEffectFor", (e) => (e?.conditionals?.length ? { ...e, conditionals: e.conditionals.map((c) => ({ ...c, oneShot: false })) } : e)),
  "Stone's Embrace at exactly half": (d) => fn(d, "crossedBelowHalf", (b, a, m) => Number(m) > 0 && b >= m / 2 && a <= m / 2),
  "a Partial is unaffected": (d) => wrap(d, "roarPenalty", (p, g) => (g === "partial" ? 0 : p)),
  "the horns off a Charge": (d) => fn(d, "hornsDice", ({ horns = false, minothCharge = false } = {}) => (horns ? (minothCharge ? 2 : 1) : 0)),
  "Minoth Charge triples": (d) => wrap(d, "hornsDice", (n) => (n === 2 ? 3 : n)),
  "Giant's Reach on any weapon": (d) => fn(d, "giantsReachEnhancement", () => ({ label: "Giant's Reach", traits: ["Reach"] })),
  "Mighty Throw triples": (d) => fn(d, "mightyThrowEnhancement", () => ({ label: "Mighty Throw", rangeMultiplier: 3 })),
  "a crossbow is a bow": (d) => fn(d, "isBow", (w) => w?.system?.group === "Bow"),
  "Overcrank lasts ten minutes": (d) => wrap(d, "overcrankBoost", (e) => ({ ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], spellEffectEnd: e.flags[SYS].spellEffectEnd + 540 } } })),
  "Overcrank during its recharge": (d) => fn(d, "overcrankBusy", (effects) => effects.some((e) => e?.flags?.["trg-echoes-of-steel"]?.overcrank === "boost")),
  "Wisdom of the Ancients takes PP equal to level": (d) => fn(d, "wisdomSpells", (index, level) => index.filter((e) => /insight/i.test(e.system.traits) && e.system.ppCost <= level)),
  "Formation Fighter counts an enemy": (d) => fn(d, "adjacentAlly", (self, others) => others.some((o) => o.id !== self.id && Math.abs(o.centreFeet.x - self.centreFeet.x) <= 5 && Math.abs(o.centreFeet.y - self.centreFeet.y) <= 5)),
  "Shield Other rounds up": (d) => fn(d, "shieldOtherShare", (a) => Math.ceil(a / 2)),
  "Retribution per level": (d) => fn(d, "retributionDice", (l) => `${l}d6`),
  "Magic Conduit on a 3 AP spell": (d) => fn(d, "conduitExtraAP", (ap) => (Number(ap) === 3 ? 1 : Number(ap) === 1 ? 2 : Number(ap) === 2 ? 1 : 0)),
  "Warhorn's rows last": (d) => wrap(d, "warhornConditionals", (rows) => rows.map((r) => ({ ...r, oneShot: false }))),
  "Blood Debt against anyone": (d) => wrap(d, "bloodDebtConditionals", (rows) => rows.map((r) => ({ ...r, when: { ...r.when, targetUuids: undefined } }))),
  "the Roar reaches saves": (d) => wrap(d, "roarConditionals", (rows) => rows.map((r) => ({ ...r, when: { checkTypes: ["save", "attack"] } }))),
  "Luminous Recovery every check": (d) => wrap(d, "luminousConditionals", (rows) => rows.map((r) => ({ ...r, oneShot: false }))),
  "Pulse Conduction on every spell": (d) => fn(d, "pulseConductionFlags", () => ({ spellDamageBonus: { label: "Pulse Conduction", perDie: 2, type: "untyped" } })),

  /* wiring */
  "the openings are not registered": (d) => wire(d, "registration", 'api.registerFeatAccess("race", race,', 'void ("race", race,'),
  "the gates are not registered": (d) => wire(d, "registration", "api.registerFeatEligibility(name, eligibilityCheck(name), moduleId);", ""),
  "Lightwoven and Seraphel are not exclusive": (d) => wire(d, "registration", 'api.registerExclusiveFeats("Heritage (Lightwoven or Seraphel)", ["Lightwoven", "Seraphel"], moduleId);', ""),
  "Godly Bloodline adds no use": (d) => wire(d, "registration", 'api.registerExtraUses("Godly Bloodline", { ability: "Ancient Bloodline", perCopy: 1 }, moduleId);', ""),
  "Minoth Resilience gives PP": (d) => wire(d, "registration", 'stat: "hp", label: "Minoth Resilience"', 'stat: "pp", label: "Minoth Resilience"'),
  "the horns are not registered": (d) => wire(d, "registration", 'api.registerWeaponEnhancement("eos-minoth-horns", minothHornsEnhancement, moduleId);', ""),
  "Shield Other's share is not registered": (d) => wire(d, "registration", 'api.registerDamageShare("eos-shield-other", wardShare, moduleId);', ""),
  "the critical edge is not registered": (d) => wire(d, "registration", 'api.registerCriticalReaction("eos-godly-bloodline", godlyBloodlineEdge, moduleId);', ""),
  "the reactions are not registered": (d) => wire(d, "registration", "for (const [key, spec] of Object.entries(B6_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);", ""),
  "a Use button names no feat": (d) => { d.auto = { ...d.auto, BLOCK6_AUTOMATIONS: { ...d.auto.BLOCK6_AUTOMATIONS, "Bloodline": d.auto.BLOCK6_AUTOMATIONS["Ancient Bloodline"] } }; },
  "a reaction step is missing": (d) => { const steps = { ...d.auto.B6_REACTION_STEPS }; delete steps["eos-b6-guardian"]; d.auto = { ...d.auto, B6_REACTION_STEPS: steps }; },
  "a hook is not listened to": (d) => wire(d, "script", 'Hooks.on("trgPrimeDamageApplied", (ctx) => { onDamageAppliedB6(ctx)', 'Hooks.on("trgPrimeDamageX", (ctx) => { onDamageAppliedB6(ctx)'),
  "the manifest is still 0.7.2": (d) => { d.wiring.manifest = { ...d.wiring.manifest, version: "0.7.2" }; },
  "the script needs an older core": (d) => wire(d, "script", 'const REQUIRED_SYSTEM = "3.721.33";', 'const REQUIRED_SYSTEM = "3.721.12";'),
  "the manifest is still 0.8.0": (d) => { d.wiring.manifest = { ...d.wiring.manifest, version: "0.8.0" }; },
  "Titan's Grip declares nothing": (d) => { delete fl(eff0(d, "Titan's Grip")).oversizedGrip; },
  "Titan's Grip costs -1": (d) => { fl(eff0(d, "Titan's Grip")).oversizedGrip = { penalty: 1, label: "Titan's Grip" }; },
  "Titan's Grip's Use offers two sizes larger": (d) => wrap(d, "titanGripCandidates", (out, weapons) => Array.from(weapons).filter((w) => w?.type === "weapon" && ["huge", "gargantuan"].includes(w.system?.size))),
  "Titan's Grip's Use offers a 2-Handed weapon": (d) => wrap(d, "titanGripCandidates", (out, weapons) => Array.from(weapons).filter((w) => w?.type === "weapon" && w.system?.size === "huge" && !w.system?.natural)),
  "Titan's Grip's Use sets nothing": (d) => wire(d, "source", "await weapon.update({ [`flags.${SYSTEM_ID}.${OVERSIZED_ONE_HAND_FLAG}`]: toOne });", ""),
  "Titan's Grip's Use ignores the other hand": (d) => wire(d, "source", "if (handsOccupied(others, size) + 2 > 2) return warn", "if (false) return warn"),
  "Regal Defence declares nothing": (d) => { delete fl(eff0(d, "Regal Defence")).flatFootedReactions; },
  "Titan's Grip has no Use button": (d) => { const a = { ...d.auto.BLOCK6_AUTOMATIONS }; delete a["Titan's Grip"]; d.auto = { ...d.auto, BLOCK6_AUTOMATIONS: a }; },
  "the edge is spent on a deadly critical": (d) => wire(d, "source", 'if (!edge || lower(ctx.bias) === "advantage") return null;', "if (!edge) return null;"),
  "Shield Other's share meets defences": (d) => wire(d, "source", "await applyDamageAndCheckDying(caster, amount, { redirected: true, sourceName: label });", "await helpers().applyTypedDamage(caster, amount, \"untyped\", { sourceName: label });"),
  "Formation Fighter is switched by every client": (d) => wire(d, "source", "export function reconcileFormation() {\n  if (!isActingGM() || !globalThis.canvas?.ready) return;", "export function reconcileFormation() {\n  if (!globalThis.canvas?.ready) return;")
};

let survived = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = structuredClone({ ...base, auto: {}, content: {}, core: {} });
  d.auto = { ...base.auto }; d.content = base.content; d.core = base.core;
  try { mutate(d); } catch (err) { console.log(`  ANCHOR    ${name}: ${err.message}`); survived += 1; continue; }
  // A check that throws on broken data fails verify-block6 too: caught.
  let r;
  try { r = runChecks(d); } catch { r = { failures: ["threw"] }; if (process.env.SHOW_THROWS) console.log(`  (threw)   ${name}`); }
  if (r.failures.length) console.log(`  caught    ${name}`);
  else { console.log(`  SURVIVED  ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
console.log(survived ? `\nmutate-block6: FAILED — ${survived} of ${total} not caught.` : `\nmutate-block6: OK — all ${total} mutations caught.`);
process.exit(survived ? 1 : 0);
