#!/usr/bin/env node
/**
 * mutate-block3 — breaks the Block 3 data one way at a time and requires
 * verify-block3's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block3.mjs";

const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block3: the unmutated data already fails ${clean.failures.length} check(s); run verify-block3 first.`); process.exit(2); }

const SYS = "trg-prime";
const cls = (d, n) => d.classes.find((c) => c.name === n);
const ab = (d, n) => d.abilities.find((a) => a.name === n && ["Beastwalker", "Berserker"].includes(a.system.sourceClass));
const eff = (d, n) => ab(d, n).effects[0];
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const res = (d, deg, patch) => { const real = d.auto.shiftingResult; fn(d, "shiftingResult", (x) => (real(x).row === deg ? { ...real(x), ...patch } : real(x))); };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const autoEntry = (d, key, patch) => { d.auto = { ...d.auto, BLOCK3_AUTOMATIONS: { ...d.auto.BLOCK3_AUTOMATIONS, [key]: { ...d.auto.BLOCK3_AUTOMATIONS[key], ...patch } } }; };

const MUTATIONS = {
  "the stored cut drifts from the book": (d) => { d.stored.Berserker.sections["HIT POINTS"] = ["12 + Con per level"]; },
  "the generated Shifting text drifts": (d) => { d.storedMjs = d.storedMjs.replace("daily preparation", "a long rest"); },
  "a class is dropped": (d) => { d.classes = d.classes.filter((c) => c.name !== "Berserker"); },
  "the compiled pack is stale": (d) => { d.compiled.classes[0].system.hitPoints = 99; },
  "a compiled ability is stale": (d) => { d.compiled.abilities.find((a) => a.name === "Pain Resistance").flags[SYS].classAbility.level = 2; },
  "Beastwalker is a plain Martial": (d) => { cls(d, "Beastwalker").system.classType = "Martial"; },
  "Berserker has 12 Hit Points": (d) => { cls(d, "Berserker").system.hitPoints = 12; },
  "Beastwalker has 4 skill points": (d) => { cls(d, "Beastwalker").system.skillPoints = 4; },
  "a class skill is dropped": (d) => { const s = cls(d, "Beastwalker").system; s.classSkills = s.classSkills.split(", ").slice(1).join(", "); },
  "proficiencies are reworded": (d) => { cls(d, "Berserker").system.proficiencies += " and tower shields"; },
  "the Wisdom minimum is +1": (d) => { cls(d, "Beastwalker").flags[SYS].minimumAbilities.wisdom = 1; },
  "the Constitution minimum is lost": (d) => { cls(d, "Berserker").flags[SYS].minimumAbilities = {}; },
  "a BAB is off by one": (d) => { cls(d, "Beastwalker").system.progression[6].bab += 1; },
  "a save is off by one": (d) => { cls(d, "Berserker").system.progression[11].will += 1; },
  "a BDB is off by one": (d) => { cls(d, "Berserker").system.progression[3].bdb -= 1; },
  "a class feat is missed at 9th": (d) => { cls(d, "Beastwalker").system.progression[8].bonusFeats -= 1; },
  "the table stops at 19th": (d) => { cls(d, "Berserker").system.progression.pop(); },
  "a martial class is given PP": (d) => { cls(d, "Berserker").system.progression[0].pp = 2; },
  "Frenzy is not granted": (d) => { cls(d, "Berserker").system.grantedFeats = "1: Combat Awareness"; },
  "Wild Stride is granted at 2nd": (d) => { cls(d, "Beastwalker").system.grantedFeats = "2: Wild Stride"; },
  "a granted feat the core does not have": (d) => { d.core = { ...d.core, feats: d.core.feats.filter((f) => f !== "Combat Awareness") }; },
  "a class ability is left off the class": (d) => { const s = cls(d, "Berserker").system; s.classAbilities = s.classAbilities.replace(", 1: Focused Anger", ""); },
  "a class ability belongs to the other class": (d) => { ab(d, "Natural Resolve").system.sourceClass = "Berserker"; ab(d, "Natural Resolve").flags[SYS].classAbility.class = "Berserker"; },
  "a class ability comes at 2nd level": (d) => { ab(d, "Careless Strike").flags[SYS].classAbility.level = 2; },
  "Beastwalker's wealth is 0": (d) => { cls(d, "Beastwalker").system.wealth = "0"; },
  "the registered wealth differs from the item's": (d) => { d.registrations.Berserker.wealth = 1; },
  "a description loses a paragraph": (d) => { const s = cls(d, "Berserker").system; s.description = s.description.replace(/<p>[^<]{80,}<\/p>/, ""); },
  "the magical tradition note is dropped": (d) => { delete cls(d, "Beastwalker").flags[SYS].magicalNote; },
  "a class is given a tradition": (d) => { cls(d, "Beastwalker").system.magicalTradition = "Verdant"; },
  "an ability's text is cut short": (d) => { const s = ab(d, "Natural Aspect").system; s.description = s.description.replace(/burrow 15 ft\./, "burrow."); },
  "an ability loses its Foundry note": (d) => { const s = ab(d, "Unhindered Motion").system; s.description = s.description.replace(/In Foundry:/, "Note:"); },
  "Animal Shift loses Focus": (d) => { ab(d, "Animal Shift").system.traits = "Concentrate"; },
  "Natural Resolve gives 2 conviction": (d) => { ab(d, "Natural Resolve").flags[SYS].convictionPool = 2; },
  "Furious Resolve gives none": (d) => { delete ab(d, "Furious Resolve").flags[SYS].convictionPool; },
  "Focused Anger reads Wisdom": (d) => { ab(d, "Focused Anger").flags[SYS].conditionals[0].valueFrom = "wisdom"; },
  "Focused Anger is on every Mental Focus check": (d) => { const c = ab(d, "Focused Anger").flags[SYS].conditionals[0]; c.when = { subjects: ["mentalFocus"] }; },
  "Focused Anger misses Revoke Rage": (d) => { ab(d, "Focused Anger").flags[SYS].conditionals[0].when.actions = ["invokeRage"]; },
  "Focused Anger must be ticked": (d) => { ab(d, "Focused Anger").flags[SYS].conditionals[0].auto = false; },
  "Unhindered Motion steps at 5th": (d) => { const r = eff(d, "Unhindered Motion").flags[SYS].statBonuses[0]; r.byLevel.find((x) => x.level === 6).level = 5; },
  "Unhindered Motion tops out at +15": (d) => { const r = eff(d, "Unhindered Motion").flags[SYS].statBonuses[0]; r.byLevel = r.byLevel.filter((x) => x.level !== 18); },
  "Unhindered Motion is untyped": (d) => { eff(d, "Unhindered Motion").flags[SYS].statBonuses[0].type = "untyped"; },
  "Unhindered Motion's row is not the module's to toggle": (d) => { delete eff(d, "Unhindered Motion").flags[SYS].eosUnhinderedMotionRow; },
  "Natural Fighter is on from the start": (d) => { eff(d, "Natural Fighter").disabled = false; },
  "Natural Fighter is a circumstance bonus": (d) => { eff(d, "Natural Fighter").flags[SYS].conditionals[0].type = "circumstance"; },
  "Natural Fighter gives no DB": (d) => { eff(d, "Natural Fighter").flags[SYS].statBonuses = []; },
  "Natural Fighter's DB is a flat +1": (d) => { const r = eff(d, "Natural Fighter").flags[SYS].statBonuses[0]; delete r.valueFrom; r.value = 1; },
  "Natural Fighter is on saves too": (d) => { eff(d, "Natural Fighter").flags[SYS].conditionals[0].when = {}; },
  "Pain Resistance is added, not set": (d) => { eff(d, "Pain Resistance").changes[0].mode = 2; },
  "Pain Resistance writes another key": (d) => { eff(d, "Pain Resistance").changes[0].key = "system.combat.dr"; },
  "Careless Strike has no Use button": (d) => { delete ab(d, "Careless Strike").flags[SYS].eosAutomation; },
  "Beastwalker gets martial weapons": (d) => { d.registrations.Beastwalker.proficiency.weaponCategories.push("Martial"); },
  "Beastwalker loses the bow": (d) => { d.registrations.Beastwalker.proficiency.weaponRules = []; },
  "Beastwalker gets medium armour": (d) => { d.registrations.Beastwalker.proficiency.armourCategories.push("Medium"); },
  "Beastwalker gets shields": (d) => { d.registrations.Beastwalker.proficiency.shieldCategories = [...d.registrations.Berserker.proficiency.shieldCategories]; d.registrations.Beastwalker.proficiency.shieldNames = [...(d.registrations.Berserker.proficiency.shieldNames ?? [])]; },
  "Berserker loses martial weapons": (d) => { const p = d.registrations.Berserker.proficiency; p.weaponCategories = p.weaponCategories.filter((c) => c !== "Martial"); },
  "Berserker gets exotic weapons": (d) => { d.registrations.Berserker.proficiency.weaponCategories.push("Exotic"); },
  "Berserker loses shields": (d) => { const p = d.registrations.Berserker.proficiency; p.shieldCategories = []; p.shieldNames = []; },
  "Berserker is not registered": (d) => { delete d.registrations.Berserker; },
  "Shifting is a Mental Focus action": (d) => { d.shifting.skills = ["mentalFocus"]; },
  "Shifting loses Flourish": (d) => { d.shifting.traits = "Concentrate, Mental"; },
  "Shifting is rolled against a fixed DC": (d) => { d.shifting.against = "fixed"; },
  "Shifting costs a flat 1 AP": (d) => { d.shifting.apCost = "1"; },
  "the system applies Shifting's rows too": (d) => { d.shifting.outcomesApplied = false; },
  "a Shifting row is reworded": (d) => { d.shifting.outcomes.partial = "As success."; },
  "a Heroic row is invented": (d) => { d.shifting.outcomes.heroic = "You shift as a free action."; },
  "Shifting's description is cut": (d) => { d.shifting.description = d.shifting.description.split("\n\n")[0] + "x"; },
  "Shifting has no key": (d) => { delete d.shifting.checkType; },
  "a Critical costs 2 AP": (d) => res(d, "critical", { ap: 2 }),
  "a Critical waits an hour": (d) => res(d, "critical", { wait: 3600 }),
  "a Success waits 10 minutes": (d) => res(d, "success", { wait: 600 }),
  "a Partial costs 1 AP": (d) => res(d, "partial", { ap: 1 }),
  "a Partial does not transform": (d) => res(d, "partial", { transforms: false }),
  "a Failure costs 1 AP": (d) => res(d, "failure", { ap: 1 }),
  "a Failure spends the Focus use": (d) => res(d, "failure", { spendsFocus: true }),
  "a Failure locks the ability": (d) => res(d, "failure", { prepLock: true }),
  "a Fumble does not lock": (d) => res(d, "fumble", { prepLock: false }),
  "a Fumble transforms": (d) => res(d, "fumble", { transforms: true }),
  "a Heroic is not read as a Critical": (d) => { const real = d.auto.shiftingResult; fn(d, "shiftingResult", (x) => (x === "heroic" ? real("success") : real(x))); },
  "a Blunder is read as a Failure": (d) => { const real = d.auto.shiftingResult; fn(d, "shiftingResult", (x) => (x === "blunder" ? real("failure") : real(x))); },
  "a timed lock never ends": (d) => fn(d, "shiftLockRefusal", (lock) => (lock ? "you may use it again in 10 minutes" : null)),
  "a preparation lock is ignored": (d) => { const real = d.auto.shiftLockRefusal; fn(d, "shiftLockRefusal", (lock, now) => (lock?.prep ? null : real(lock, now))); },
  "the wait is told in seconds": (d) => { const real = d.auto.shiftLockRefusal; fn(d, "shiftLockRefusal", (lock, now) => (lock?.until > now ? `you may use it again in ${lock.until - now} seconds` : real(lock, now))); },
  "preparation clears every lock": (d) => fn(d, "locksAfterPreparation", () => ({})),
  "preparation clears nothing": (d) => fn(d, "locksAfterPreparation", (l) => ({ ...l })),
  "the core's spell is a different PP": (d) => { d.core = { ...d.core, spell: { ...d.core.spell, system: { ...d.core.spell.system, ppCost: 5 } } }; },
  "both shapes are offered at once": (d) => fn(d, "animalShiftSpell", (s, shape, ap) => { const m = JSON.parse(JSON.stringify(s)); if (!["Agile", "Brawn"].includes(shape)) return null; m.system.apOptions = m.system.apOptions.map((o) => ({ ...o, ap })); m.system.castAP = ap; m.system.duration = "1 hour (D)"; m.system.warps = m.system.warps.filter((w) => !w.mods?.durationText); m.system.traits += ", Concentrate, Focus"; return m; }),
  "the form lasts the spell's minute": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.duration = "1 minute (D)"; return m; }); },
  "the form costs the spell's 2 AP whatever the check": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (s, shape) => real(s, shape, 2)); },
  "the cast cost is not the option's": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.castAP = 2; return m; }); },
  "the longer-duration warp is kept": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (s, ...a) => { const m = real(s, ...a); if (m) m.system.warps = JSON.parse(JSON.stringify(s.system.warps)); return m; }); },
  "every warp is stripped": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.warps = []; return m; }); },
  "the form's effects are altered": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.apOptions[0].effects = m.system.apOptions[0].effects.slice(1); return m; }); },
  "Focus is put on the cast copy": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.traits += ", Focus"; return m; }); },
  "a Focus trait already on the spell is kept": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (s, ...a) => { const m = real(s, ...a); if (m && /Focus/.test(s.system.traits)) m.system.traits += ", Focus"; return m; }); },
  "Concentrate is not added to the cast": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) m.system.traits = m.system.traits.replace(", Concentrate", ""); return m; }); },
  "a refused cast is read as taken": (d) => wire(d, "source", "if (cast === null || cast === undefined || cast === false) return [h.line(\"The form was not taken", "if (false) return [h.line(\"The form was not taken"),
  "the form's traits are read as a list of letters": (d) => wire(d, "source", "Array.isArray(t) ? t : String(t).split(\",\")", "t"),
  "an unchosen benefit still spends the use": (d) => wire(d, "source", "if (!aspect) return [h.line(\"No benefit was chosen. Nothing is spent.\")];", "if (!aspect) return taken([]);"),
  "the core's spell is edited in place": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (s, ...a) => { const m = real(s, ...a); if (s?.system) s.system.duration = "1 hour (D)"; return m; }); },
  "an unknown shape falls back to the first": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (s, shape, ap) => real(s, shape, ap) ?? real(s, "Agile", ap)); },
  "the lists change shape": (d) => { const real = d.auto.animalShiftSpell; fn(d, "animalShiftSpell", (...a) => { const m = real(...a); if (m) { m.system.apOptions = JSON.stringify(m.system.apOptions); } return m; }); },
  "any trait effect is taken for the form": (d) => fn(d, "formCastId", (e) => Array.from(e ?? []).find((x) => x.flags?.[SYS]?.grantedTraits)?.flags[SYS].castId ?? null),
  "a disabled form still counts": (d) => { const real = d.auto.formCastId; fn(d, "formCastId", (e) => real(Array.from(e ?? []).map((x) => ({ ...x, disabled: false })))); },
  "ending a form removes every spell effect": (d) => fn(d, "effectIdsOfCast", (e, c) => (c ? Array.from(e ?? []).map((x) => x.id) : [])),
  "a form's parts are left behind": (d) => wire(d, "source", "if (rest.length) await actor.deleteEmbeddedDocuments(\"ActiveEffect\", rest);", ""),
  "the form's cast is not remembered": (d) => wire(d, "source", "await setWait(actor, \"animalShift\", result.wait, formCastId(actor.effects));", "await setWait(actor, \"animalShift\", result.wait);"),
  "a cleared wait is merged back": (d) => wire(d, "source", "await actor.unsetFlag(MODULE_ID, flag);\n", ""),
  "no allowance at low level": (d) => fn(d, "formAllowance", () => 0),
  "the allowance does not shrink with level": (d) => fn(d, "formAllowance", (pp) => pp - 1),
  "one trait is enough for a form": (d) => fn(d, "inAnimalForm", (t) => Array.from(t ?? []).map((x) => String(x).toLowerCase()).includes("animal")),
  "a form's traits are read case-sensitively": (d) => fn(d, "inAnimalForm", (t) => Array.from(t ?? []).includes("animal") && Array.from(t ?? []).includes("polymorph")),
  "a beast's form is not an Animal Shift form (Beast Shift)": (d) => fn(d, "inAnimalForm", (t) => { const x = Array.from(t ?? []).map((v) => String(v).toLowerCase()); return x.includes("animal") && x.includes("polymorph"); }),
  "Lightweight armour still hinders": (d) => fn(d, "hinderedByArmour", (actor) => actor.items.some((i) => Number(i.system?.penalty))),
  "unworn armour counts": (d) => fn(d, "wearsAcpArmour", (items) => Array.from(items ?? []).some((i) => i.type === "armor" && Math.abs(Number(i.system?.penalty) || 0) > 0)),
  "a shield's penalty counts": (d) => fn(d, "wearsAcpArmour", (items) => Array.from(items ?? []).some((i) => i.system?.equipped && Math.abs(Number(i.system?.penalty) || 0) > 0)),
  "only a negative ACP counts": (d) => fn(d, "wearsAcpArmour", (items) => Array.from(items ?? []).some((i) => i.type === "armor" && i.system?.equipped && Number(i.system?.penalty) < 0)),
  "Pain Resistance has no minimum": (d) => fn(d, "painResistanceDR", (w) => Math.trunc(Number(w) || 0)),
  "Pain Resistance is always 1": (d) => fn(d, "painResistanceDR", () => 1),
  "an aspect is dropped": (d) => { d.aspects = d.aspects.filter((a) => a.key !== "scent"); },
  "climb is 30 ft.": (d) => { d.aspects.find((a) => a.key === "climb").movement.feet = 30; },
  "a lent ability the core does not have": (d) => { d.aspects.find((a) => a.key === "nightvision").lend.name = "Cat's Eyes"; },
  "the bite is always Medium": (d) => fn(d, "sizedName", (p) => p.replace("{size}", "Medium")),
  "a lent speed is declared wrongly": (d) => { const real = d.auto.movementItem; fn(d, "movementItem", (a) => { const m = real(a); m.flags[SYS].creatureAbility.derives.movement.feet += 10; return m; }); },
  "Careless Strike is a status bonus": (d) => { const real = d.auto.carelessStrikeEffect; fn(d, "carelessStrikeEffect", (...a) => { const e = real(...a); e.flags[SYS].conditionals[0].type = "status"; return e; }); },
  "Careless Strike takes nothing off DB": (d) => { const real = d.auto.carelessStrikeEffect; fn(d, "carelessStrikeEffect", (...a) => { const e = real(...a); e.flags[SYS].statBonuses = []; return e; }); },
  "Careless Strike adds to DB": (d) => { const real = d.auto.carelessStrikeEffect; fn(d, "carelessStrikeEffect", (...a) => { const e = real(...a); e.flags[SYS].statBonuses[0].value = Math.abs(e.flags[SYS].statBonuses[0].value); return e; }); },
  "Careless Strike must be ticked": (d) => { const real = d.auto.carelessStrikeEffect; fn(d, "carelessStrikeEffect", (...a) => { const e = real(...a); e.flags[SYS].conditionals[0].auto = false; return e; }); },
  "Careless Strike is on every check": (d) => { const real = d.auto.carelessStrikeEffect; fn(d, "carelessStrikeEffect", (...a) => { const e = real(...a); e.flags[SYS].conditionals[0].when = {}; return e; }); },
  "the offer goes to the GM though the player is here": (d) => fn(d, "offerUserId", (u, o, gm) => gm),
  "the offer goes to an owner who is away": (d) => fn(d, "offerUserId", (u, o, gm) => o[0] ?? gm),
  "the classes are not registered": (d) => wire(d, "registration", "api.registerClass(", "void ("),
  "Shifting is not registered": (d) => wire(d, "registration", "api.registerSkillActions([{ ...SHIFTING_ACTION }], moduleId);", ""),
  "the Use buttons are not registered": (d) => wire(d, "registration", "api.registerFeatAutomation(name, entry, moduleId);", ";"),
  "a Use button has no handler": (d) => autoEntry(d, "careless strike", { use: null }),
  "the core spends the Focus use before the check": (d) => autoEntry(d, "animal shift", { ownsFocusUse: false }),
  "the Focus use is spent though nothing took effect": (d) => wire(d, "source", "if (done.taken) {\n      if (pending.key !== \"animalShift\") await spendAP(actor, result.ap);", "if (true) {\n      if (pending.key !== \"animalShift\") await spendAP(actor, result.ap);"),
  "Shifting can be rolled by itself": (d) => wire(d, "source", "return warn(\"Shifting is rolled from Animal Shift or Natural Aspect", "return true; warn(\"Shifting is rolled from Animal Shift or Natural Aspect"),
  "the attempt hook is not heard": (d) => wire(d, "script", "Hooks.on(\"trgPrimeActionAttempt\", (ctx) => onActionAttemptB3(ctx));", ""),
  "the wait is not asked before the check": (d) => wire(d, "source", "const refusal = shiftLockRefusal(", "const refusal = null && shiftLockRefusal("),
  "the Focus use is not asked before the check": (d) => wire(d, "source", "if (!hasUse(item)) return warn(", "if (false) return warn("),
  "the cast gets no allowance": (d) => wire(d, "source", "allowance: formAllowance(data.system.ppCost, level) }", "allowance: 0 }"),
  "the wait is recorded though the form was not taken": (d) => wire(d, "source", "if (!inAnimalForm(grantedTraits(actor))) return [h.line(\"The form was not taken", "if (false) return [h.line(\"The form was not taken"),
  "the wait starts when the form begins": (d) => wire(d, "source", "await setLock(actor, key, { until: worldTime() + wait });", "await setLock(actor, key, { until: worldTime() });"),
  "the form ending starts no wait": (d) => wire(d, "source", "animalShift && !inAnimalForm(grantedTraits(actor))) await shiftEnded(actor, \"animalShift\");", "animalShift && false) await shiftEnded(actor, \"animalShift\");"),
  "a Fumble's lock is a timed one": (d) => wire(d, "source", "await setLock(actor, pending.key, { prep: true });", "await setLock(actor, pending.key, { until: 0 });"),
  "daily preparation is not heard": (d) => wire(d, "script", "Hooks.on(\"trgPrimeDailyPreparation\", (ctx) => { onDailyPreparationB3(ctx)", "Hooks.on(\"eosNever\", (ctx) => { onDailyPreparationB3(ctx)"),
  "Natural Aspect can be used in an animal form": (d) => wire(d, "source", "return warn(\"Natural Aspect: you must be in your own form.\");", "warn(\"Natural Aspect: in a form.\");"),
  "what Natural Aspect lent is left behind": (d) => wire(d, "source", "if (ids.length) await actor.deleteEmbeddedDocuments(\"Item\", ids);\n    await shiftEnded(actor, \"naturalAspect\");", "await shiftEnded(actor, \"naturalAspect\");"),
  "an armour change is not heard": (d) => wire(d, "script", "Hooks.on(\"updateItem\", (item, changes, options, userId) => { onItemChangedB3(", "Hooks.on(\"eosNever\", (item, changes, options, userId) => { onItemChangedB3("),
  "an effect ending is not heard": (d) => wire(d, "script", "Hooks.on(\"deleteActiveEffect\",", "Hooks.on(\"eosNever\","),
  "nothing is reconciled at ready": (d) => wire(d, "script", "reconcileAllB3();", ""),
  "Natural Fighter stays on out of form": (d) => wire(d, "source", "if (fighter.disabled === on) await fighter.update({ disabled: !on });", "if (fighter.disabled) await fighter.update({ disabled: false });"),
  "Unhindered Motion ignores armour": (d) => wire(d, "source", "if (motion && motion.disabled !== acp) await motion.update({ disabled: acp });", ""),
  "Pain Resistance ignores armour": (d) => wire(d, "source", "if (pain.disabled !== acp) update.disabled = acp;", ""),
  "Pain Resistance reads Constitution": (d) => wire(d, "source", "painResistanceDR(actor.system?.attributes?.wisdom?.total)", "painResistanceDR(actor.system?.attributes?.constitution?.total)"),
  "Careless Strike lasts the encounter": (d) => wire(d, "source", "Number(round) >= Number(until.round)", "false"),
  "Careless Strike ends the same round": (d) => wire(d, "source", "round: Number(combat.round) + 1 }", "round: Number(combat.round) }"),
  "every client offers Careless Strike": (d) => wire(d, "source", "if (offerTo && offerTo === globalThis.game.user.id) await offerCarelessStrike(actor);", "if (offerTo) await offerCarelessStrike(actor);"),
  "Careless Strike is offered to one who lacks it": (d) => wire(d, "source", "const offerTo = owned(starting, \"Careless Strike\") ? offerUserId(", "const offerTo = true ? offerUserId("),
  "the turn is not sent to the other clients": (d) => wire(d, "source", "globalThis.game?.socket?.emit(SOCKET_B3, { type: TURN_BEGAN, payload: message });\n", ""),
  "the client that advanced the turn does nothing itself": (d) => wire(d, "source", "payload: message });\n  await turnBegan(message);", "payload: message });"),
  "any client ends the old strike": (d) => wire(d, "source", "if (isActingGM()) await endCarelessStrike(actor, combatId, round);", "await endCarelessStrike(actor, combatId, round);"),
  "the socket is not listened to": (d) => wire(d, "script", "\n  registerBlock3Socket();\n", "\n"),
  "the listener acts on other blocks' messages": (d) => wire(d, "source", "if (message?.type !== TURN_BEGAN) return;\n", ""),
  "the module declares no socket": (d) => { d.wiring.manifest.socket = false; },
  "the turn hook is not heard": (d) => wire(d, "script", "Hooks.on(\"trgPrimeTurnEnded\", (ctx) => { onTurnEndedB3(ctx)", "Hooks.on(\"eosNever\", (ctx) => { onTurnEndedB3(ctx)"),
  "the classes pack does not extend the core's": (d) => { delete d.wiring.manifest.packs.find((p) => p.name === "eos-classes").flags[SYS].extends; },
  "the card still says the form is warped up to the level": (d) => wire(d, "source", "for 1 hour, cast at ${level} PP (your level).", "for 1 hour, warped up to your level (${level} PP)."),
  "an older core is accepted": (d) => { d.wiring.manifest.relationships.systems[0].compatibility.minimum = "3.721.5"; },
  "the classes pack is not declared": (d) => { d.wiring.manifest.packs = d.wiring.manifest.packs.filter((p) => p.name !== "eos-classes"); }
};

const copy = (data) => ({
  ...data,
  fresh: JSON.parse(JSON.stringify(data.fresh)), stored: JSON.parse(JSON.stringify(data.stored)),
  classes: JSON.parse(JSON.stringify(data.classes)), abilities: JSON.parse(JSON.stringify(data.abilities)),
  compiled: JSON.parse(JSON.stringify(data.compiled)), shifting: JSON.parse(JSON.stringify(data.shifting)),
  aspects: JSON.parse(JSON.stringify(data.aspects)), registrations: JSON.parse(JSON.stringify(data.registrations)),
  auto: { ...data.auto }, core: { ...data.core },
  wiring: { ...data.wiring, manifest: JSON.parse(JSON.stringify(data.wiring.manifest)) }
});

let caught = 0; const survived = []; const broken = [];
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = copy(base);
  try { mutate(d); } catch (err) { broken.push(`${name}: ${err.message}`); continue; }
  let result;
  try { result = runChecks(d); } catch (err) { result = { failures: [`threw: ${err.message}`] }; }
  if (result.failures.length) caught += 1; else survived.push(name);
}
// the register must be left as the real data has it
runChecks(copy(base));
const total = Object.keys(MUTATIONS).length;
if (broken.length) console.log(`mutate-block3: ${broken.length} mutation(s) could not be applied:\n  ${broken.join("\n  ")}`);
if (survived.length) console.log(`mutate-block3: ${survived.length} of ${total} SURVIVED:\n  ${survived.join("\n  ")}`);
if (broken.length || survived.length) process.exit(1);
console.log(`mutate-block3: OK — all ${caught} mutations caught.`);
