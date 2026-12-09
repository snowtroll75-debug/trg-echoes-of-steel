#!/usr/bin/env node
/**
 * mutate-block5 — breaks the Block 5 data one way at a time and requires
 * verify-block5's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block5.mjs";

const base = await loadData();
const clean = runChecks(base);
if (clean.failures.length) { console.log(`mutate-block5: the unmutated data already fails ${clean.failures.length} check(s); run verify-block5 first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const SYS = "trg-prime";
const cls = (d) => d.classes[0];
const ab = (d, n) => d.abilities.find((a) => a.name === n);
const sp = (d, n) => d.spells.find((s) => s.name === n);
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const wrap = (d, name, f) => { const real = d.auto[name]; fn(d, name, (...args) => f(real(...args), ...args)); };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const coreSrc = (d, part, from, to) => { if (!d.core.src[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.core = { ...d.core, src: { ...d.core.src, [part]: d.core.src[part].replace(from, to) } }; };
const coreFn = (d, mod, name, f) => { d.core = { ...d.core, [mod]: { ...d.core[mod], [name]: f } }; };
const cond0 = (d, name, patch) => wrap(d, name, (e) => { if (!e) return e; const c = e.flags[SYS].conditionals; return { ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], conditionals: [{ ...c[0], ...patch(c[0]) }] } } }; });
const row0 = (d, call, patch) => wrap(d, "battleCallEffect", (e, c) => { if (c !== call || !e) return e; return { ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], statBonuses: [{ ...e.flags[SYS].statBonuses[0], ...patch }] } } }; });

const MUTATIONS = {
  /* the book and the packs */
  "the stored cut drifts from the book": (d) => { d.stored.Warmage.sections["HIT POINTS"] = ["12 + Con per level"]; },
  "the stored Grimoire cut drifts": (d) => { d.stored.specialist.spells["Bastion Pulse"].pp = 6; },
  "a compiled class is stale": (d) => { d.compiled.classes.find((c) => c.name === "Warmage").system.hitPoints = 99; },
  "a compiled ability is stale": (d) => { d.compiled.abilities.find((a) => a.name === "Battle Casting").flags[SYS].classCasting.defensiveDcAdd = 5; },
  "a compiled spell is stale": (d) => { d.compiled.spells.find((s) => s.name === "Sundering Pulse").system.ppCost = 2; },
  "the Warmage is a Martial": (d) => { cls(d).system.classType = "Martial"; },
  "the Warmage has 8 Hit Points": (d) => { cls(d).system.hitPoints = 8; },
  "the Warmage has 6 skill points": (d) => { cls(d).system.skillPoints = 6; },
  "a class skill is dropped": (d) => { const s = cls(d).system; s.classSkills = s.classSkills.split(", ").slice(1).join(", "); },
  "proficiencies are reworded": (d) => { cls(d).system.proficiencies += " and tower shields"; },
  "the Charisma minimum is lost": (d) => { cls(d).flags[SYS].minimumAbilities = {}; },
  "a BAB is off by one": (d) => { cls(d).system.progression[6].bab += 1; },
  "a PP row is off by one": (d) => { cls(d).system.progression[9].pp += 1; },
  "a caster level is off": (d) => { cls(d).system.progression[4].casterLevel -= 1; },
  "a class feat is given at 4th": (d) => { cls(d).system.progression[3].bonusFeats += 1; },
  "the table stops at 19th": (d) => { cls(d).system.progression.pop(); },
  "the Warmage is a divine caster": (d) => { cls(d).system.magicalTradition = "divine"; },
  "the Warmage casts by Intelligence": (d) => { cls(d).system.magicalAbility = "intelligence"; },
  "the Warmage memorises": (d) => { cls(d).system.casterStyle = "memorised"; },
  "wealth is 2": (d) => { cls(d).system.wealth = "2"; },
  "the registration's wealth drifts": (d) => { d.registrations.Warmage.wealth = 2; },
  "a class ability is left off the class": (d) => { const s = cls(d).system; s.classAbilities = s.classAbilities.replace(", 1: Arcane Impact", ""); },
  "a class ability is at 2nd": (d) => { cls(d).flags[SYS].abilityLevels["Arcane Momentum"] = 2; },
  "the class description loses a paragraph": (d) => { cls(d).system.description = cls(d).system.description.replace(/<p>An Invocation spell is artillery[^<]*<\/p>/, ""); },
  "an ability loses the book's words": (d) => { ab(d, "Arcane Momentum").system.description = ab(d, "Arcane Momentum").system.description.replace("does not stack with itself", "stacks"); },
  "Arcane Impact loses Flourish": (d) => { ab(d, "Arcane Impact").system.traits = "Force"; },
  "the Specialist Spells paragraph drifts": (d) => { d.content.SPECIALIST_SPELLS_TEXT[0] = d.content.SPECIALIST_SPELLS_TEXT[0].replace("PP 1", "PP 2"); },
  "a spell is dropped": (d) => { d.spells = d.spells.filter((s) => s.name !== "Arcane Footwork"); },
  "Battle Calls changes id": (d) => { sp(d, "Battle Calls")._id = "xxxxxxxxxxxxxxxx"; },
  "a spell shadows a core one": (d) => { d.core = { ...d.core, spellNames: [...d.core.spellNames, "Bastion Pulse"] }; },
  "a spell's PP drifts": (d) => { sp(d, "Bastion Pulse").system.ppCost = 6; },
  "a spell loses a trait": (d) => { sp(d, "Rending Shockwave").system.traits = "Force, Save, Warmage"; },
  "Arcane Brace is 1 AP": (d) => { sp(d, "Arcane Brace").system.castAP = 1; },
  "Battle Calls is somatic": (d) => { sp(d, "Battle Calls").system.components.somatic = true; },
  "a material component appears": (d) => { sp(d, "Sundering Pulse").system.components.material = true; },
  "Bastion Pulse's area drifts": (d) => { sp(d, "Bastion Pulse").system.area = "20-foot emanation"; },
  "Sundering Pulse's range drifts": (d) => { sp(d, "Sundering Pulse").system.range = "touch"; },
  "Rending Shockwave saves on Fortitude": (d) => { sp(d, "Rending Shockwave").system.defence = "Basic Fortitude"; },
  "a duration drifts": (d) => { sp(d, "Battle Calls").system.duration = "1 minute"; },
  "a spell is not specialist": (d) => { sp(d, "Arcane Footwork").system.specialist = false; },
  "a spell is a Wizard's": (d) => { sp(d, "Arcane Brace").system.specialistClass = "Wizard"; },
  "a spell is innate": (d) => { sp(d, "Bastion Pulse").system.innate = true; },
  "a spell's text loses an outcome": (d) => { sp(d, "Sundering Pulse").system.description = sp(d, "Sundering Pulse").system.description.replace("Off-Target and Stunned 1", "Off-Target"); },
  "a warp is dropped": (d) => { sp(d, "Bastion Pulse").system.warps.pop(); },
  "a warp's price drifts": (d) => { sp(d, "Battle Calls").system.warps[1].ppCost = 3; },
  "Rending Shockwave deals 5d6": (d) => { sp(d, "Rending Shockwave").system.damage.formula = "5d6"; },
  "Rending Shockwave deals fire": (d) => { sp(d, "Rending Shockwave").system.damage.type = "fire"; },

  /* the declarations, through the core */
  "the schools lose Warding": (d) => { cls(d).flags[SYS].repertoire.traitsAny = ["Alteration", "Invocation"]; },
  "the module's school list drifts": (d) => { d.auto = { ...d.auto, WARMAGE_SCHOOLS: ["Alteration", "Invocation", "Evocation"] }; },
  "the core's pick ignores the schools": (d) => coreFn(d, "repertoire", "repertoirePickEligible", (spell, o) => d.core.repertoire.repertoireSchedule && base.core.repertoire.repertoirePickEligible(spell, { ...o, traitsAny: null })),
  "the schedule takes picks at even levels": (d) => { cls(d).flags[SYS].repertoire.pickFrom = 2; },
  "the swap flow stops passing the rule": (d) => coreSrc(d, "repertoireFlow", "traitsAny", "traitsNone"),
  "Battle Casting allows heavy armour": (d) => { ab(d, "Battle Casting").flags[SYS].classCasting.armourAllowed.push("heavy"); },
  "Battle Casting's Defensive Casting is +3": (d) => { ab(d, "Battle Casting").flags[SYS].classCasting.defensiveDcAdd = 3; },
  "Battle Casting needs no focus": (d) => { ab(d, "Battle Casting").flags[SYS].classCasting.defensiveNeedsFocus = false; },
  "Battle Casting names another class": (d) => { ab(d, "Battle Casting").flags[SYS].classCasting.class = "Wizard"; },
  "the core treats a feat-learnt spell as not the class's": (d) => coreFn(d, "classCasting", "isClassSpell", (spell, c) => base.core.classCasting.isClassSpell(spell, c) && !spell?.flags?.[SYS]?.grantedBy),
  "the cast stops reading the cheaper Defensive Casting": (d) => coreSrc(d, "cast", "cheaperDefensive(", "pricierDefensive("),
  "Arcane Resolve gives 2": (d) => { ab(d, "Arcane Resolve").flags[SYS].convictionPool = 2; },
  "Arcane Momentum carries a conditional": (d) => { ab(d, "Arcane Momentum").flags[SYS].conditionals = [{ kind: "modifier", value: 1 }]; },
  "the Warmage loses medium armour": (d) => { const p = d.registrations.Warmage.proficiency; p.armourCategories = ["Light"]; p.otherTiers = ["light"]; },
  "the Warmage gains tower shields": (d) => { d.registrations.Warmage.proficiency.shieldCategories.push("tower"); },
  "the Warmage gains heavy armour": (d) => { d.registrations.Warmage.proficiency.armourCategories.push("Heavy"); },
  "the Warmage loses martial weapons": (d) => { d.registrations.Warmage.proficiency.weaponCategories = ["Simple"]; },
  "a row kind the core does not handle": (d) => { sp(d, "Bastion Pulse").system.effects.push({ kind: "brace" }); },
  "Off-Target is laid under another name": (d) => { sp(d, "Sundering Pulse").system.effects[0].label = "Off Target"; },
  "Off-Target stacks": (d) => { delete sp(d, "Sundering Pulse").system.effects[0].noStack; },
  "Off-Target is laid on a success": (d) => { sp(d, "Sundering Pulse").system.effects[0].onSave = ["success", "failure", "fumble"]; },
  "Off-Target is −1": (d) => { sp(d, "Sundering Pulse").system.effects[0].flags.conditionals[0].value = -1; },
  "Off-Target reaches saves": (d) => { sp(d, "Sundering Pulse").system.effects[0].flags.conditionals[0].when.checkTypes = ["attack", "save"]; },
  "Off-Target only on weapon attacks": (d) => { sp(d, "Sundering Pulse").system.effects[0].flags.conditionals[0].when.attackForms = ["weapon"]; },
  "Off-Target is an ability again": (d) => { d.allAbilities = [...d.allAbilities, { name: "Off-Target", system: {}, flags: {} }]; },
  "Dirty Trick's Off-Target is not recognised": (d) => { d.b2 = { ...d.b2, offTargetEffect: (...a) => { const e = base.b2.offTargetEffect(...a); delete e.flags[SYS].declaredKey; return e; } }; },
  "Dirty Trick lays it twice": (d) => { d.b2 = { ...d.b2, alreadyOffTarget: () => false }; },
  "Arcane Brace reduces nothing": (d) => { sp(d, "Arcane Brace").system.effects[0].flags.damageReduction.amount = 0; },
  "Arcane Brace reduces 5": (d) => { sp(d, "Arcane Brace").system.effects[0].flags.damageReduction.amount = 5; },
  "Arcane Brace lays it on the attacker": (d) => { sp(d, "Arcane Brace").system.effects[0].target = "targets"; },
  "Arcane Brace lasts past the round": (d) => { delete sp(d, "Arcane Brace").system.effects[0].rounds; },
  "Arcane Brace's warp adds 1": (d) => { sp(d, "Arcane Brace").system.warps[0].mods.bonusValue = 1; },
  "Arcane Brace's warp is bought once": (d) => { delete sp(d, "Arcane Brace").system.warps[0].maxTimes; },
  "Arcane Brace drops its note": (d) => { sp(d, "Arcane Brace").system.effects.pop(); },
  "the core reduces after temporary HP": (d) => coreSrc(d, "dying", "const absorbed = await spendTemporaryHP(actor, incoming);", "/* moved */"),
  "Bastion Pulse's members lose it on leaving": (d) => { delete sp(d, "Bastion Pulse").system.effects[1].freezeMembership; },
  "Bastion Pulse's DB warp is bought three times": (d) => { delete sp(d, "Bastion Pulse").system.warps[1].maxTimes; },
  "Footwork's warp is bought once": (d) => { delete sp(d, "Arcane Footwork").system.warps[0].maxTimes; },
  "Battle Calls' +4 warp is bought once": (d) => { delete sp(d, "Battle Calls").system.warps[1].maxTimes; },
  "Battle Calls' +4 warp is bought three times": (d) => { sp(d, "Battle Calls").system.warps[1].maxTimes = 3; },
  "Arcane Brace is offered on a miss": (d) => fn(d, "braceOffered", (o) => base.auto.braceOffered({ ...o, succeeded: true })),
  "Arcane Brace is offered against a spell": (d) => fn(d, "braceOffered", (o) => base.auto.braceOffered({ ...o, weaponUuid: "x" })),
  "Arcane Brace is offered with no PP": (d) => fn(d, "braceOffered", (o) => base.auto.braceOffered({ ...o, pp: 1 })),
  "Arcane Brace is offered to one who does not know it": (d) => fn(d, "braceOffered", (o) => base.auto.braceOffered({ ...o, knowsSpell: true })),
  "any item is the spell": (d) => fn(d, "ownSpell", (items, key) => Array.from(items ?? []).find((i) => i?.flags?.[SYS]?.eosSpell === key) ?? null),
  "Arcane Brace is cast without the reaction": (d) => wire(d, "source", "const out = await helpers().castSpell(actor, spell, { reaction: { presetTargets: true } });", "const out = await helpers().castSpell(actor, spell);"),
  "Arcane Brace's step is not registered": (d) => wire(d, "registration", "for (const [name, run] of Object.entries(B5_REACTION_STEPS)) api.registerReactionStep(name, run, moduleId);", ""),
  "Arcane Brace is asked before Perfect Parry": (d) => { const line = "  api.registerCheckReaction(\"eos-arcane-brace\", B5_CHECK_REACTIONS[\"eos-arcane-brace\"], moduleId);"; wire(d, "registration", line, ""); wire(d, "registration", "  for (const key of [\"eos-dramatic-flare\"", `${line}\n  for (const key of [\"eos-dramatic-flare\"`); },
  "Stunned 1 on a failure unwarped": (d) => { delete sp(d, "Sundering Pulse").system.effects[2].unlockedBy; },
  "the fumble's Stunned 1 survives the warp": (d) => { delete sp(d, "Sundering Pulse").system.effects[1].supersededBy; },
  "the warp unlocks the wrong row": (d) => { sp(d, "Sundering Pulse").system.warps[0].mods.unlocks = ["sunderStun"]; },
  "the Sundering warp can be bought twice": (d) => { delete sp(d, "Sundering Pulse").system.warps[0].mods.once; },
  "Bastion Pulse reaches foes": (d) => { sp(d, "Bastion Pulse").system.areaTargeting = "all"; },
  "Rending Shockwave spares foes": (d) => { sp(d, "Rending Shockwave").system.areaTargeting = "allies"; },
  "Rending Shockwave catches its caster": (d) => { sp(d, "Rending Shockwave").system.category = "utility"; sp(d, "Rending Shockwave").system.defence = ""; },
  "Bastion Pulse gives 5 temporary HP": (d) => { sp(d, "Bastion Pulse").system.effects[0].formula = "5"; },
  "Bastion Pulse's bonus is a circumstance bonus": (d) => { sp(d, "Bastion Pulse").system.effects[1].bonusType = "circumstance"; },
  "Bastion Pulse's temporary HP warp is +10": (d) => { sp(d, "Bastion Pulse").system.warps[0].mods.tempHPBonus = 10; },
  "Bastion Pulse's DB warp has no ceiling": (d) => { delete sp(d, "Bastion Pulse").system.warps[1].mods.bonusMax; },
  "Bastion Pulse's area has no ceiling": (d) => { delete sp(d, "Bastion Pulse").system.warps[2].mods.areaMax; },
  "Rending Shockwave pushes 10 on a failure": (d) => { sp(d, "Rending Shockwave").system.effects[0].feet = 10; },
  "Rending Shockwave pulls": (d) => { sp(d, "Rending Shockwave").system.effects[1].direction = "toward"; },
  "Rending Shockwave knocks prone on a failure": (d) => { sp(d, "Rending Shockwave").system.effects[2].onSave = ["failure", "fumble"]; },
  "Rending Shockwave's damage warp is 2d6": (d) => { sp(d, "Rending Shockwave").system.warps[0].mods.damageDice = "2d6"; },
  "Battle Calls' target warp is lost": (d) => { sp(d, "Battle Calls").system.warps[0].mods = {}; },
  "Arcane Impact's packet is mundane": (d) => wrap(d, "arcaneImpactAnswer", (a) => (a ? { ...a, packets: a.packets.map((p) => ({ ...p, mundane: true })) } : a)),
  "the core drops offered packets": (d) => coreSrc(d, "attack", "...offeredPackets", "...[]"),
  "the core asks before the damage lands": (d) => coreFn(d, "strikeOffer", "strikeOffersAsked", () => true),
  "the core is an older one": (d) => { d.core = { ...d.core, src: { ...d.core.src, system: { ...d.core.src.system, version: "3.721.10" } } }; },

  /* the decisions */
  "every specialist spell is the Warmage's": (d) => fn(d, "isWarmageSpecialist", (s) => Boolean(s?.system?.specialist)),
  "the first pick offers PP 7": (d) => fn(d, "firstPickOptions", (entries) => entries.filter((e) => d.auto.isWarmageSpecialist(e))),
  "the first pick offers a known spell": (d) => fn(d, "firstPickOptions", (entries) => base.auto.firstPickOptions(entries, [])),
  "Arcane Impact's cap is the class bonus": (d) => fn(d, "arcaneImpactCap", ({ classBonus = 0, pp = 0 } = {}) => Math.max(0, Math.min(classBonus, pp))),
  "Arcane Impact's cap ignores the PP left": (d) => fn(d, "arcaneImpactCap", ({ classBonus = 0 } = {}) => Math.max(0, classBonus - 1)),
  "Arcane Impact after an unarmed Strike": (d) => fn(d, "arcaneImpactOffered", (o) => base.auto.arcaneImpactOffered({ ...o, attackForm: "weapon" })),
  "Arcane Impact without damage": (d) => fn(d, "arcaneImpactOffered", (o) => base.auto.arcaneImpactOffered({ ...o, damageTaken: 1 })),
  "Arcane Impact for anyone": (d) => fn(d, "arcaneImpactOffered", (o) => base.auto.arcaneImpactOffered({ ...o, hasAbility: true })),
  "Arcane Impact is 1d8 a PP": (d) => wrap(d, "arcaneImpactAnswer", (a, n) => (a ? { ...a, packets: [{ ...a.packets[0], dice: `${n}d8` }] } : a)),
  "Arcane Impact is fire": (d) => wrap(d, "arcaneImpactAnswer", (a) => (a ? { ...a, packets: [{ ...a.packets[0], type: "fire" }] } : a)),
  "Momentum from an unarmed Strike": (d) => fn(d, "momentumFromStrike", (o) => base.auto.momentumFromStrike({ ...o, attackForm: "weapon" })),
  "Momentum from a miss": (d) => fn(d, "momentumFromStrike", (o) => base.auto.momentumFromStrike({ ...o, damageTaken: 1 })),
  "Momentum from a Partial": (d) => fn(d, "momentumFromCast", (o) => base.auto.momentumFromCast({ ...o, degree: o.degree === "partial" ? "success" : o.degree })),
  "Momentum from a cantrip": (d) => fn(d, "momentumFromCast", (o) => base.auto.momentumFromCast({ ...o, ppCost: 1 })),
  "Momentum from another class's spell": (d) => fn(d, "momentumFromCast", (o) => base.auto.momentumFromCast({ ...o, classSpell: true })),
  "Momentum from an innate spell": (d) => fn(d, "momentumFromCast", (o) => base.auto.momentumFromCast({ ...o, innate: false })),
  "Momentum from an item": (d) => fn(d, "momentumFromCast", (o) => base.auto.momentumFromCast({ ...o, itemCast: false })),
  "Momentum's spell bonus is +2": (d) => cond0(d, "momentumSpellEffect", () => ({ value: 2 })),
  "Momentum's spell bonus is untyped": (d) => cond0(d, "momentumSpellEffect", () => ({ type: "untyped" })),
  "Momentum's spell bonus lasts": (d) => cond0(d, "momentumSpellEffect", () => ({ oneShot: false })),
  "Momentum's spell bonus reaches attacks": (d) => cond0(d, "momentumSpellEffect", (c) => ({ when: { checkTypes: [...c.when.checkTypes, "attack"] } })),
  "Momentum's spell bonus stacks": (d) => wrap(d, "momentumSpellEffect", (e) => ({ ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], refreshKey: undefined } } })),
  "Momentum's weapon bonus reaches unarmed": (d) => cond0(d, "momentumWeaponEffect", (c) => ({ when: { checkTypes: c.when.checkTypes } })),
  "Momentum's weapon bonus is +2": (d) => cond0(d, "momentumWeaponEffect", () => ({ value: 2 })),
  "Momentum's weapon bonus lasts": (d) => cond0(d, "momentumWeaponEffect", () => ({ oneShot: false })),
  "Momentum's weapon bonus shares the spell key": (d) => wrap(d, "momentumWeaponEffect", (e) => ({ ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], refreshKey: "eos-arcane-momentum-spell" } } })),
  "warps round up": (d) => fn(d, "warpsBought", (pp, b, s) => (s > 0 && pp > b ? Math.ceil((pp - b) / s) : 0)),
  "Footwork ignores Speed": (d) => fn(d, "footworkFeet", ({ castPP = 1 } = {}) => 10 + 5 * base.auto.warpsBought(castPP, 1, 2)),
  "Footwork is 5 feet": (d) => fn(d, "footworkFeet", (o) => base.auto.footworkFeet(o) - 5),
  "Battle Calls' bonus has no ceiling": (d) => fn(d, "battleCallsWarps", ({ castPP = 1, targets = 0 } = {}) => { const r = base.auto.battleCallsWarps({ castPP, targets }); const steps = Math.floor(Math.max(0, castPP - 1 - 2 * r.extra) / 4); return { ...r, steps, bonus: 1 + steps, speed: 5 + 5 * steps }; }),
  "Battle Calls allows three by default": (d) => wrap(d, "battleCallsWarps", (r) => ({ ...r, allowed: r.allowed + 1 })),
  "Advance is a circumstance bonus": (d) => row0(d, "advance", { type: "circumstance" }),
  "Advance raises DB": (d) => row0(d, "advance", { target: "defence" }),
  "Guard raises Speed": (d) => row0(d, "guard", { target: "speed" }),
  "Guard is +1 always": (d) => row0(d, "guard", { value: 1 }),
  "Strike lasts past the roll": (d) => wrap(d, "battleCallEffect", (e, c) => (c === "strike" && e ? { ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], conditionals: [{ ...e.flags[SYS].conditionals[0], oneShot: false }] } } } : e)),
  "Strike reaches natural attacks": (d) => wrap(d, "battleCallEffect", (e, c) => (c === "strike" && e ? { ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], conditionals: [{ ...e.flags[SYS].conditionals[0], when: { checkTypes: ["attack"] } }] } } } : e)),
  "a second Battle Calls stacks": (d) => wrap(d, "battleCallEffect", (e, c, o) => (e ? { ...e, flags: { ...e.flags, [SYS]: { ...e.flags[SYS], refreshKey: `eos-battle-calls-${o?.casterName ?? ""}${c}` } } } : e)),
  "Sundering Pulse after any turn": (d) => fn(d, "struckThisTurn", (log, { targetUuid } = {}) => (log ?? []).some((e) => e.targetUuid === targetUuid && e.damage > 0)),
  "Sundering Pulse without damage": (d) => fn(d, "struckThisTurn", (log, { targetUuid, combat } = {}) => (log ?? []).some((e) => e.targetUuid === targetUuid && (!combat || (e.round === combat.round && e.turn === combat.turn)))),
  "Sundering Pulse on any creature struck": (d) => fn(d, "struckThisTurn", (log, o = {}) => (log ?? []).some((e) => base.auto.struckThisTurn([e], { ...o, targetUuid: e.targetUuid }))),
  "the Armament is in hand when sheathed": (d) => fn(d, "armamentFocus", ({ chosen = false } = {}) => ({ focusCasting: true, focusReady: Boolean(chosen) })),
  "Invested is added twice": (d) => fn(d, "withInvested", (t) => ({ traits: [String(t ?? ""), "Invested"].filter(Boolean).join(", "), added: true })),
  "release takes every trait": (d) => fn(d, "withoutInvested", () => ""),
  "the feat offers the six to anyone": (d) => fn(d, "warmageSpecialistAccess", (actor, s) => d.auto.isWarmageSpecialist(s)),

  /* the wiring */
  "a Use button is lost": (d) => { const { "Arcane Impact": _, ...rest } = d.auto.BLOCK5_AUTOMATIONS; d.auto = { ...d.auto, BLOCK5_AUTOMATIONS: rest }; },
  "the automations are not registered": (d) => wire(d, "registration", "api.registerFeatAutomation(name, entry, moduleId);\n  api.registerStrikeSecondaryOffer", "void 0;\n  api.registerStrikeSecondaryOffer"),
  "the strike offer is not registered": (d) => wire(d, "registration", "api.registerStrikeSecondaryOffer(\"eos-arcane-impact\", arcaneImpactOffer, moduleId);", ""),
  "the cast refusal is not registered": (d) => wire(d, "registration", "api.registerCastRefusal(\"eos-sundering-pulse\", sunderingPulseRefusal, moduleId);", ""),
  "the specialist access is not registered": (d) => wire(d, "registration", "api.registerSpecialistAccess(\"eos-warmage-specialists\", warmageSpecialistAccess, moduleId);", ""),
  "an item hook is lost": (d) => wire(d, "script", "Hooks.on(\"updateItem\", (item) => { onItemChangedB5(item)", "Hooks.on(\"updateItem\", (item) => { void (item)"),
  "the daily preparation hook is lost": (d) => wire(d, "script", "onDailyPreparationB5(ctx)", "void (ctx)"),
  "the strike hook is lost": (d) => wire(d, "script", "onStrikeResolvedB5(ctx)", "void (ctx)"),
  "the cast hook is lost": (d) => wire(d, "script", "onSpellCastB5(ctx)", "void (ctx)"),
  "Arcane Impact is not once a turn": (d) => wire(d, "source", "if (!traitGate(actor, act, \"Arcane Impact\")) return null;", ""),
  "Arcane Impact spends nothing": (d) => wire(d, "source", "await actor.update({ \"system.resources.pp.value\": pp - n });", ""),
  "the Armament is not invested": (d) => wire(d, "source", "\"system.invested\": true", "\"system.invested\": false"),
  "the focus is not kept in step": (d) => wire(d, "source", "await actor.update({ \"system.magic.focusCasting\": want.focusCasting, \"system.magic.focusReady\": want.focusReady });", ""),
  "any weapon may be the Armament": (d) => wire(d, "source", "isProficientWith(profile, i)", "true"),
  "Momentum's spell half asks no one": (d) => wire(d, "source", "classSpell: lower(className) === lower(WARMAGE) && isClassSpell(spell, className)", "classSpell: true"),
  "Footwork provokes": (d) => wire(d, "source", "speedKey: \"land\", provokes: false,", "speedKey: \"land\", provokes: true,"),
  "Sundering Pulse reads no log": (d) => wire(d, "source", "actor?.getFlag?.(SYSTEM_ID, \"strikeLog\")", "[]"),
  "an older core is accepted": (d) => { d.wiring.manifest.relationships.systems[0].compatibility.minimum = "3.721.10"; },
  "the version is not this release's": (d) => { d.wiring.manifest.version = "0.7.1"; },
  "a dash is a trait": (d) => fn(d, "withInvested", (t) => { const list = String(t ?? "").split(",").map((x) => x.trim()).filter(Boolean); return list.some((x) => x.toLowerCase() === "invested") ? { traits: list.join(", "), added: false } : { traits: [...list, "Invested"].join(", "), added: true }; }),
  "the old line is not given back": (d) => fn(d, "withoutInvested", (t) => base.auto.withoutInvested(t)),
  "the line is not kept": (d) => wire(d, "source", "{ addedTrait: added, traitsBefore, setInvested, at: worldTime() }", "{ addedTrait: added, setInvested, at: worldTime() }"),
  "Arcane Brace waits for the next blow": (d) => wire(d, "source", "      await actor.updateEmbeddedDocuments(\"ActiveEffect\", left.map((e) => ({ _id: e.id, ...stamp })));\n", ""),
  "Arcane Brace outlasts the turn": (d) => fn(d, "braceExpiry", ({ combatantUuid = "", worldTime = 0 } = {}) => base.auto.braceExpiry({ worldTime: worldTime + 60 })),
  "Off-Target's line is silent": (d) => { delete sp(d, "Sundering Pulse").system.effects[0].text; },
  "the script's required system drifts": (d) => wire(d, "script", "const REQUIRED_SYSTEM = \"3.721.33\";", "const REQUIRED_SYSTEM = \"3.721.10\";")
};

const J = (v) => JSON.parse(JSON.stringify(v));
const copy = (data) => ({
  ...data,
  fresh: J(data.fresh), stored: J(data.stored), grimoire: J(data.grimoire),
  classes: J(data.classes), abilities: J(data.abilities), allAbilities: J(data.allAbilities), spells: J(data.spells), compiled: J(data.compiled),
  b2: { ...data.b2, OFF_TARGET: J(data.b2.OFF_TARGET) },
  content: J(data.content), registrations: J(data.registrations),
  auto: { ...data.auto }, core: { ...data.core },
  wiring: { ...data.wiring, manifest: J(data.wiring.manifest) }
});

let caught = 0; const survived = []; const broken = [];
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = copy(base);
  try { mutate(d); } catch (err) { broken.push(`${name}: ${err.message}`); continue; }
  let result;
  try { result = runChecks(d); } catch (err) { result = { failures: [`threw: ${err.message}`] }; }
  if (result.failures.length) caught += 1; else survived.push(name);
}
// the core's class register must be left as the real data has it
runChecks(copy(base));
const total = Object.keys(MUTATIONS).length;
if (broken.length) console.log(`mutate-block5: ${broken.length} mutation(s) could not be applied:\n  ${broken.join("\n  ")}`);
if (survived.length) console.log(`mutate-block5: ${survived.length} of ${total} SURVIVED:\n  ${survived.join("\n  ")}`);
if (broken.length || survived.length) process.exit(1);
console.log(`mutate-block5: OK — all ${caught} mutations caught.`);
