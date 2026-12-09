#!/usr/bin/env node
/**
 * mutate-block9 — breaks the Block 9 data one way at a time and requires
 * verify-block9's checks to notice each. A mutation that survives means a
 * check is not looking at what it claims to.
 */
import { loadData, runChecks } from "./verify-block9.mjs";

const base = await loadData();
const clean = await runChecks(base);
if (clean.failures.length) { console.log(`mutate-block9: the unmutated data already fails ${clean.failures.length} check(s); run verify-block9 first.\n  ${clean.failures.join("\n  ")}`); process.exit(2); }

const sp = (d, n) => d.spells.find((s) => s.name === n);
const sys = (d, n) => sp(d, n).system;
const row = (d, n, kind, i = 0) => sys(d, n).effects.filter((e) => e.kind === kind)[i];
const fn = (d, name, f) => { d.auto = { ...d.auto, [name]: f }; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const desc = (doc, from, to) => { if (!doc.system.description.includes(from)) throw new Error(`anchor missing: ${from}`); doc.system.description = doc.system.description.replace(from, to); };
const offer = (d, change) => { d.auto = { ...d.auto, INTERPOSING_VEIL_OFFER: { ...d.auto.INTERPOSING_VEIL_OFFER, ...change } }; d.registerContent = (api, moduleId) => base.registerContent({ ...api, registerDefenceOffer: (name, spec, id) => api.registerDefenceOffer(name, { ...spec, ...change }, id) }, moduleId); };

const MUTATIONS = {
  /* the book and the packs */
  "a spell is lost": (d) => { d.spells.pop(); },
  "a spell is filed as a feat": (d) => { sp(d, "Riven Ground").type = "feat"; },
  "a printed line is lost": (d) => desc(sp(d, "Bulwark Line"), "Multiple Bulwark Lines cannot increase the cover granted by this spell.", ""),
  "a printed result is rewritten": (d) => desc(sp(d, "Armour Lock"), "The target is Slowed 2.", "The target is Slowed 3."),
  "a PP cost is wrong": (d) => { sys(d, "Siegehammer").ppCost = 6; },
  "a trait is dropped": (d) => { sys(d, "Concussive Wave").traits = "Force, Invocation"; },
  "a tradition is added": (d) => { sys(d, "Siegehammer").tradition = "arcane, verdant"; },
  "a tradition is lost": (d) => { sys(d, "Steadfast Heart").tradition = "divinity"; },
  "Siegehammer is cast in 2 AP": (d) => { sys(d, "Siegehammer").castAP = 2; },
  "Interposing Veil is cast in 1 AP": (d) => { sys(d, "Interposing Veil").castAP = 1; },
  "Interposing Veil gains a verbal component": (d) => { sys(d, "Interposing Veil").components.verbal = true; },
  "Armour Lock reaches 60 feet": (d) => { sys(d, "Armour Lock").range = "60 feet"; },
  "Armour Lock's save is Reflex": (d) => { sys(d, "Armour Lock").defence = "Reflex"; },
  "Concussive Wave's save is not basic": (d) => { sys(d, "Concussive Wave").defence = "Fortitude"; },
  "Concussive Wave's cone is 30 feet": (d) => { sys(d, "Concussive Wave").area = "30-foot cone"; },
  "Riven Ground's radius is 20 feet": (d) => { sys(d, "Riven Ground").area = "20-foot radius"; },
  "Siegehammer targets a creature": (d) => { sys(d, "Siegehammer").targets = "1 creature"; },
  "Grasp of Steel lasts 10 minutes": (d) => { sys(d, "Grasp of Steel").duration = "10 minutes"; },
  "Bulwark Line cannot be dismissed": (d) => { sys(d, "Bulwark Line").duration = "1 minute"; },
  "Interposing Veil is given a duration": (d) => { sys(d, "Interposing Veil").duration = "1 round"; },
  "Concussive Wave deals 4d6": (d) => { sys(d, "Concussive Wave").damage.formula = "4d6"; },
  "Concussive Wave's damage is bludgeoning": (d) => { sys(d, "Concussive Wave").damage.type = "bludgeoning"; },
  "Siegehammer's base damage is 1d8": (d) => { sys(d, "Siegehammer").baseDamage = "1d8"; },
  "a warp's cost is wrong": (d) => { sys(d, "Grasp of Steel").warps[0].ppCost = 2; },
  "a warp's words are changed": (d) => { sys(d, "Steadfast Heart").warps[1].text = "increase the bonus by +1"; },
  "a warp is lost": (d) => { sys(d, "Concussive Wave").warps.pop(); },
  "Riven Ground keeps the supplied wording": (d) => { sys(d, "Riven Ground").warps[1].text = "the affected ground becomes greater difficult terrain instead (select once)"; desc(sp(d, "Riven Ground"), "the affected ground becomes formidable terrain instead (select once).", "the affected ground becomes greater difficult terrain instead (select once)."); },
  "another spell's words are changed": (d) => { d.content = { ...d.content, bookText: (n) => (n === "Siegehammer" ? base.content.bookText(n).replace("6d10", "7d10") : base.content.bookText(n)) }; },
  "Riven Ground gains the audit's range warp": (d) => { sys(d, "Riven Ground").warps.push({ ppCost: 2, text: "increase the range by 30 feet (max 90 feet)", mods: { rangeOverride: "90 feet" } }); },
  "Armour Lock is filed as a utility spell": (d) => { sys(d, "Armour Lock").category = "utility"; },
  "Siegehammer is filed as a save spell": (d) => { sys(d, "Siegehammer").category = "save"; },
  "a spell is made a Warmage specialist spell": (d) => { sys(d, "Concussive Wave").specialist = true; sys(d, "Concussive Wave").specialistClass = "Warmage"; },
  "a spell does not say what Foundry does": (d) => { const s = sp(d, "Grasp of Steel"); s.system.description = s.system.description.split("<p><em>In Foundry:")[0]; },
  "a spell takes a core spell's name": (d) => { sp(d, "Riven Ground").name = "Entangle"; d.auto = { ...d.auto, SPELLS_9: d.auto.SPELLS_9.map((n) => (n === "Riven Ground" ? "Entangle" : n)) }; d.content = { ...d.content, SPELL_NAMES_B9: d.content.SPELL_NAMES_B9.map((n) => (n === "Riven Ground" ? "Entangle" : n)) }; d.book = { ...d.book, Entangle: d.book["Riven Ground"] }; },
  "a compiled spell is stale": (d) => { d.compiledSpells.find((s) => s.name === "Siegehammer").system.ppCost = 6; },
  "a compiled spell loses its flag": (d) => { d.compiledSpells.find((s) => s.name === "Siegehammer").flags = {}; },
  "a row is of a kind the core does not handle": (d) => { sys(d, "Riven Ground").effects.push({ kind: "greaterTerrain", target: "area" }); },
  /* the rows */
  "Armour Lock's Speed penalty is −10": (d) => { row(d, "Armour Lock", "bonus").value = -10; },
  "Armour Lock's Speed penalty is a circumstance one": (d) => { row(d, "Armour Lock", "bonus").bonusType = "circumstance"; },
  "Armour Lock's Speed penalty lands on a failure too": (d) => { row(d, "Armour Lock", "bonus").onSave = ["success", "failure"]; },
  "Armour Lock slows on a success": (d) => { row(d, "Armour Lock", "condition", 0).onSave = ["success", "failure"]; },
  "Armour Lock's fumble is Slowed 1": (d) => { row(d, "Armour Lock", "condition", 1).value = 1; },
  "Armour Lock's Speed penalty slows only the land Speed": (d) => { row(d, "Armour Lock", "bonus").slot = "speed"; },
  "Armour Lock's rows never end": (d) => { for (const e of sys(d, "Armour Lock").effects) delete e.duration; },
  "Armour Lock's rows last a length the core cannot read": (d) => { row(d, "Armour Lock", "condition", 0).duration = "until the end of the target's next turn"; },
  "Armour Lock's warp adds no target": (d) => { sys(d, "Armour Lock").warps[0].mods = {}; },
  "Bulwark Line is 30 feet long": (d) => { row(d, "Bulwark Line", "wall").length = 30; },
  "Bulwark Line is 10 feet high": (d) => { row(d, "Bulwark Line", "wall").height = 10; },
  "Bulwark Line blocks movement": (d) => { row(d, "Bulwark Line", "wall").block = { move: "normal" }; },
  "Bulwark Line blocks sight": (d) => { row(d, "Bulwark Line", "wall").block = { sight: "normal" }; },
  "Bulwark Line may rise through a creature": (d) => { row(d, "Bulwark Line", "wall").unobstructed = false; },
  "Bulwark Line harms those who cross": (d) => { row(d, "Bulwark Line", "wall").crossing = true; },
  "Bulwark Line's length warp adds 5 feet": (d) => { sys(d, "Bulwark Line").warps[0].mods.wallLength = 5; },
  "Bulwark Line's duration warp can be bought twice": (d) => { sys(d, "Bulwark Line").warps[1].maxTimes = 2; delete sys(d, "Bulwark Line").warps[1].mods.once; },
  "Bulwark Line's duration warp gives an hour": (d) => { sys(d, "Bulwark Line").warps[1].mods.durationText = "1 hour"; },
  "Concussive Wave pushes on a success": (d) => { row(d, "Concussive Wave", "forcedMove", 0).onSave = ["success", "failure"]; },
  "Concussive Wave pushes 10 feet on a failure": (d) => { row(d, "Concussive Wave", "forcedMove", 0).feet = 10; },
  "Concussive Wave pushes 5 feet on a fumble": (d) => { row(d, "Concussive Wave", "forcedMove", 1).feet = 5; },
  "Concussive Wave knocks prone on a failure": (d) => { row(d, "Concussive Wave", "condition").onSave = ["failure", "fumble"]; },
  "Concussive Wave pulls": (d) => { row(d, "Concussive Wave", "forcedMove", 0).direction = "toward"; },
  "Concussive Wave's damage warp adds 1d8": (d) => { sys(d, "Concussive Wave").warps[0].mods.damageDice = "1d8"; },
  "Concussive Wave's cone warp adds 10 feet": (d) => { sys(d, "Concussive Wave").warps[1].mods.areaGrowth = 10; },
  "Grasp of Steel's bonus is +1": (d) => { row(d, "Grasp of Steel", "conditional").grants[0].value = 1; },
  "Grasp of Steel's bonus is a circumstance one": (d) => { row(d, "Grasp of Steel", "conditional").grants[0].type = "circumstance"; },
  "Grasp of Steel's bonus must be ticked": (d) => { row(d, "Grasp of Steel", "conditional").grants[0].auto = false; },
  "Grasp of Steel's resisting bonus is applied to every save": (d) => { row(d, "Grasp of Steel", "conditional").grants[1].auto = true; },
  "Grasp of Steel covers Trip": (d) => { row(d, "Grasp of Steel", "conditional").grants[0].when.actions.push("tripAttack"); },
  "Grasp of Steel forgets Disarm": (d) => { row(d, "Grasp of Steel", "conditional").grants[0].when.actions.shift(); },
  "Grasp of Steel's Escape tick box is lost": (d) => { row(d, "Grasp of Steel", "conditional").grants.pop(); },
  "Grasp of Steel raises no DC": (d) => { sys(d, "Grasp of Steel").effects = sys(d, "Grasp of Steel").effects.filter((e) => e.kind !== "defenceDC"); },
  "Grasp of Steel raises the Reflex DC against Disarm": (d) => { row(d, "Grasp of Steel", "defenceDC", 0).dc = "reflexDC"; },
  "Grasp of Steel raises the DC against Trip": (d) => { row(d, "Grasp of Steel", "defenceDC", 1).actions.push("tripAttack"); },
  "Grasp of Steel's DC rises by 4": (d) => { row(d, "Grasp of Steel", "defenceDC", 1).value = 4; },
  "Grasp of Steel's DC bonus is untyped": (d) => { delete row(d, "Grasp of Steel", "defenceDC", 0).bonusType; },
  "Grasp of Steel's bonus warp has no ceiling": (d) => { delete sys(d, "Grasp of Steel").warps[0].mods.bonusMax; sys(d, "Grasp of Steel").warps[0].maxTimes = 5; },
  "Grasp of Steel's bonus warp can be bought three times": (d) => { sys(d, "Grasp of Steel").warps[0].maxTimes = 3; },
  "Grasp of Steel's duration warp is unlimited": (d) => { sys(d, "Grasp of Steel").warps[1].maxTimes = 3; delete sys(d, "Grasp of Steel").warps[1].mods.once; },
  "Interposing Veil's bonus warp adds +2": (d) => { sys(d, "Interposing Veil").warps[0].mods.bonusValue = 2; },
  "Interposing Veil's bonus warp can be bought three times": (d) => { sys(d, "Interposing Veil").warps[0].maxTimes = 3; },
  "Interposing Veil's first range step reaches 45 feet": (d) => { sys(d, "Interposing Veil").warps[1].mods.rangeOverride = "45 feet"; },
  "Interposing Veil's third range step costs 2 PP": (d) => { sys(d, "Interposing Veil").warps[3].ppCost = 2; },
  "Interposing Veil reaches 90 feet": (d) => { sys(d, "Interposing Veil").warps.push({ ppCost: 8, text: "increase the range by 15 feet (max 60 feet): 90 feet", mods: { rangeOverride: "90 feet" }, maxTimes: 1 }); },
  "Interposing Veil lays a lasting DB bonus of its own": (d) => { sys(d, "Interposing Veil").effects.push({ kind: "bonus", target: "targets", slot: "defence", bonusType: "status", value: 2 }); },
  "Riven Ground lays no terrain": (d) => { sys(d, "Riven Ground").effects = sys(d, "Riven Ground").effects.filter((e) => e.kind !== "difficultTerrain"); },
  "Riven Ground is formidable unwarped": (d) => { row(d, "Riven Ground", "difficultTerrain").multiplier = 3; },
  "Riven Ground's terrain is laid on its targets": (d) => { row(d, "Riven Ground", "difficultTerrain").target = "targets"; },
  "Riven Ground's greater terrain is no harder": (d) => { sys(d, "Riven Ground").warps[1].mods = { once: true }; },
  "Riven Ground's greater terrain can be bought twice": (d) => { sys(d, "Riven Ground").warps[1].maxTimes = 2; delete sys(d, "Riven Ground").warps[1].mods.once; },
  "Riven Ground's radius warp adds 10 feet": (d) => { sys(d, "Riven Ground").warps[0].mods.areaGrowth = 10; },
  "Siegehammer asks for a creature": (d) => { delete sp(d, "Siegehammer").flags["trg-prime"].targetsObject; },
  "another spell asks for no creature": (d) => { sp(d, "Armour Lock").flags["trg-prime"].targetsObject = true; },
  "Siegehammer's damage warp adds 1d8": (d) => { sys(d, "Siegehammer").warps[0].mods.damageDice = "1d8"; },
  "Siegehammer's DR warp has no ceiling": (d) => { sys(d, "Siegehammer").warps[1].maxTimes = 4; },
  "Siegehammer's DR warp ignores 10 more": (d) => { sys(d, "Siegehammer").warps[1].mods.bonusValue = 10; },
  "Steadfast Heart's bonus is +1": (d) => { row(d, "Steadfast Heart", "conditional").grants[0].value = 1; },
  "Steadfast Heart's bonus is on every save": (d) => { delete row(d, "Steadfast Heart", "conditional").grants[0].when.traits; },
  "Steadfast Heart's bonus must be ticked": (d) => { row(d, "Steadfast Heart", "conditional").grants[0].auto = false; },
  "Steadfast Heart relieves 2": (d) => { row(d, "Steadfast Heart", "conditionRelief").amount = 2; },
  "Steadfast Heart relieves Dazed": (d) => { row(d, "Steadfast Heart", "conditionRelief").condition = "dazed"; },
  "Steadfast Heart's reduction is unlimited": (d) => { delete row(d, "Steadfast Heart", "conditionRelief").oncePerMinute; },
  "Steadfast Heart's reduction is once a day": (d) => { const r = row(d, "Steadfast Heart", "conditionRelief"); r.oncePerDay = r.oncePerMinute; delete r.oncePerMinute; },
  "Steadfast Heart's extra creature keeps touch range": (d) => { delete sys(d, "Steadfast Heart").warps[0].mods.rangeOverride; },
  "Steadfast Heart's target warp adds none": (d) => { delete sys(d, "Steadfast Heart").warps[0].mods.extraTargets; },
  "Steadfast Heart's bonus warp has no ceiling": (d) => { delete sys(d, "Steadfast Heart").warps[1].mods.bonusMax; sys(d, "Steadfast Heart").warps[1].maxTimes = 5; },
  /* the module's decisions */
  "light armour can be locked": (d) => fn(d, "wearsLockableArmour", (items) => Array.from(items ?? []).some((i) => i?.type === "armour" && i.system?.equipped === true && ["light", "medium", "heavy"].includes(String(i.system?.category).toLowerCase()))),
  "armour in the pack can be locked": (d) => fn(d, "wearsLockableArmour", (items) => Array.from(items ?? []).some((i) => i?.type === "armour" && ["medium", "heavy"].includes(String(i.system?.category).toLowerCase()))),
  "a shield can be locked": (d) => fn(d, "wearsLockableArmour", (items) => Array.from(items ?? []).some((i) => i.system?.equipped === true && ["medium", "heavy"].includes(String(i.system?.category).toLowerCase()))),
  "Armour Lock is never refused": (d) => fn(d, "armourLockRefusalFor", () => ""),
  "Armour Lock is refused with nothing targeted": (d) => fn(d, "armourLockRefusalFor", (t) => (Array.from(t ?? []).length ? base.auto.armourLockRefusalFor(t) : "Armour Lock: no target.")),
  "Armour Lock's refusal names nobody": (d) => fn(d, "armourLockRefusalFor", (t) => (base.auto.armourLockRefusalFor(t) ? "Armour Lock: a target is not wearing medium or heavy armour." : "")),
  "Bulwark Line is asked of melee Strikes": (d) => fn(d, "bulwarkAsked", ({ type, lines }) => type === "attack" && lines > 0),
  "Bulwark Line asks for the weapon's own mode": (d) => { d.auto = { ...d.auto, BULWARK_MODES: ["missile", "thrown"] }; },
  "Bulwark Line is asked only of a lower-case mode": (d) => fn(d, "bulwarkAsked", (x) => x.type === "attack" && x.attackMode === "ranged" && x.lines > 0),
  "Interposing Veil does not say which range warp reaches": (d) => wire(d, "source", "  if (reach) globalThis.ui?.notifications?.info(`Interposing Veil: ${reach}`);\n", ""),
  "Interposing Veil names the wrong range step": (d) => fn(d, "veilRangeLine", (f) => base.auto.veilRangeLine(f).replace("45 feet (+4 PP)", "30 feet (+2 PP)")),
  "Bulwark Line is asked with none standing": (d) => fn(d, "bulwarkAsked", (x) => base.auto.bulwarkAsked({ ...x, lines: 1 })),
  "Bulwark Line is asked of saves": (d) => fn(d, "bulwarkAsked", (x) => base.auto.bulwarkAsked({ ...x, type: "attack" })),
  "Bulwark Line's cover is −4": (d) => { d.auto = { ...d.auto, BULWARK_ROW: { ...base.auto.BULWARK_ROW, value: -4 } }; },
  "Bulwark Line's cover is a circumstance penalty": (d) => { d.auto = { ...d.auto, BULWARK_ROW: { ...base.auto.BULWARK_ROW, type: "circumstance" } }; },
  "every wall is a Bulwark Line": (d) => fn(d, "bulwarkLinesAmong", (r) => Array.from(r ?? []).filter(Boolean).length),
  "Interposing Veil is +3 unwarped": (d) => fn(d, "veilBonus", (w) => Math.min(4, 3 + Math.max(0, Math.trunc(Number(w) || 0)))),
  "Interposing Veil has no ceiling": (d) => fn(d, "veilBonus", (w) => 2 + Math.max(0, Math.trunc(Number(w) || 0))),
  "Interposing Veil reaches 20 feet unwarped": (d) => fn(d, "veilRangeSteps", (f) => (Number(f) <= 20 ? 0 : base.auto.veilRangeSteps(f))),
  "Interposing Veil reaches beyond 60 feet": (d) => fn(d, "veilRangeSteps", (f) => (Number(f) > 60 ? Math.ceil((Number(f) - 15) / 15) : base.auto.veilRangeSteps(f))),
  "Interposing Veil is offered without the PP for the range": (d) => fn(d, "veilRefusal", (x) => base.auto.veilRefusal({ ...x, feet: x.feet === null || x.feet === undefined ? null : Math.min(x.feet, 15) })),
  "Interposing Veil is offered when it cannot be cast today": (d) => fn(d, "veilRefusal", (x) => base.auto.veilRefusal({ ...x, blocked: "" })),
  "Siegehammer rolls 6d8": (d) => fn(d, "siegeDamageFormula", (w) => base.auto.siegeDamageFormula(w).replace("d10", "d8")),
  "Siegehammer's damage warp is not rolled": (d) => fn(d, "siegeDamageFormula", () => "6d10"),
  "Siegehammer takes any warp's dice": (d) => fn(d, "siegeDamageFormula", (w) => { const m = /^(\d+)d(\d+)$/.exec(String(w ?? "")); return `${6 + (m ? Number(m[1]) : 0)}d10`; }),
  "Siegehammer ignores 10 DR unwarped": (d) => fn(d, "siegeIgnoredDR", (w) => Math.min(15, 10 + Math.max(0, Math.trunc(Number(w) || 0)))),
  "Siegehammer's DR ignored has no ceiling": (d) => fn(d, "siegeIgnoredDR", (w) => 5 + Math.max(0, Math.trunc(Number(w) || 0))),
  "a failed cast counts as cast": (d) => fn(d, "castWentOff", (r) => Boolean(r)),
  "a critical cast does not count": (d) => fn(d, "castWentOff", (r) => Boolean(r?.cast)),
  "a held or refused cast counts by its degree": (d) => fn(d, "castWentOff", (r) => Boolean(r?.cast) || ["success", "critical", "heroic"].includes(String(r?.degree?.key ?? r?.degree ?? "").toLowerCase())),
  "a partial cast counts": (d) => fn(d, "castWentOff", (r) => (typeof r?.cast === "boolean" ? r.cast : Boolean(r?.degree))),
  /* the registrations */
  "Interposing Veil is not registered": (d) => { d.registerContent = (api, moduleId) => base.registerContent({ ...api, registerDefenceOffer: () => true }, moduleId); },
  "Interposing Veil makes its caster the target": (d) => offer(d, { protects: false }),
  "Interposing Veil is offered to the attacked creature": (d) => offer(d, { forAlly: false }),
  "Interposing Veil is offered against melee Strikes": (d) => offer(d, { rangedOnly: false }),
  "Interposing Veil is offered against spell attacks": (d) => offer(d, { against: "attack" }),
  "Interposing Veil is offered only beside the ally": (d) => offer(d, { reachFeet: 5 }),
  "Interposing Veil is offered at any distance": (d) => offer(d, { reachFeet: 600 }),
  "Interposing Veil has no cast": (d) => offer(d, { use: null }),
  "Interposing Veil is offered whatever the PP": (d) => offer(d, { requires: () => null }),
  "Interposing Veil is found as a feat": (d) => offer(d, { find: (actor) => Array.from(actor?.items ?? []).find((i) => i.name === "Interposing Veil") ?? null }),
  "Armour Lock's later refusal is not registered": (d) => wire(d, "registration", "  api.registerCastTargetRefusal(\"eos-armour-lock\", armourLockTargetRefusal, moduleId);\n", ""),
  "Armour Lock's later refusal takes every spell": (d) => fn(d, "armourLockTargetRefusal", ({ targets } = {}) => base.auto.armourLockRefusalFor(Array.from(targets ?? []).filter(Boolean).map((a) => ({ name: a.name, items: Array.from(a.items ?? []) })))),
  "Armour Lock's later refusal refuses nothing": (d) => fn(d, "armourLockTargetRefusal", () => ""),
  "Armour Lock's refusal is not registered": (d) => wire(d, "registration", "  api.registerCastRefusal(\"eos-armour-lock\", armourLockCastRefusal, moduleId);\n", ""),
  "Siegehammer's prelude is not registered": (d) => wire(d, "registration", "  api.registerCastPrelude(\"eos-siegehammer\", siegehammerPrelude, moduleId);\n", ""),
  "Bulwark Line's question is not registered": (d) => wire(d, "registration", "  for (const [key, spec] of Object.entries(B9_CHECK_REACTIONS)) api.registerCheckReaction(key, spec, moduleId);\n", ""),
  "the availability test is never loaded": (d) => wire(d, "registration", "\n  preloadBlock9();\n", "\n"),
  "the manifest needs an older core": (d) => { d.wiring.manifest.relationships.systems[0].compatibility.minimum = "3.721.24"; },
  "the script needs an older core": (d) => wire(d, "script", "const REQUIRED_SYSTEM = \"3.721.33\";", "const REQUIRED_SYSTEM = \"3.721.24\";"),
  "the manifest is not this release's": (d) => { d.wiring.manifest.version = "0.12.1"; },
  /* how it is wired */
  "the eight are left out of the pack's build": (d) => wire(d, "foundation", "...SPELLS_B6, ...SPELLS_B9] }", "...SPELLS_B6] }"),
  "Armour Lock's refusal is asked of every spell": (d) => wire(d, "source", "if (!actor || !isSpellNamed(spell, \"Armour Lock\")) return \"\";", "if (!actor) return \"\";"),
  "Armour Lock's refusal reads every user's targets": (d) => wire(d, "source", "Array.from(globalThis.game?.user?.targets ?? []).map((t) => t?.actor).filter(Boolean)", "Array.from(globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t.isTargeted).map((t) => t?.actor).filter(Boolean)"),
  "Bulwark Line's question defaults to Yes": (d) => wire(d, "source", "{ action: \"yes\", label: \"It crosses: −2\" },\n          { action: \"no\", label: \"No\", default: true }", "{ action: \"yes\", label: \"It crosses: −2\", default: true },\n          { action: \"no\", label: \"No\" }"),
  "Bulwark Line's penalty is applied unasked": (d) => wire(d, "source", "if (answer !== \"yes\") return null;\n", ""),
  "Bulwark Line is asked after the roll": (d) => { d.auto = { ...d.auto, B9_CHECK_REACTIONS: { "eos-bulwark-line": { after: base.auto.B9_CHECK_REACTIONS["eos-bulwark-line"].before } } }; },
  "Bulwark Line reads another wall record": (d) => wire(d, "source", "r.getFlag?.(SYSTEM_ID, \"wallSpell\")", "r.getFlag?.(SYSTEM_ID, \"wall\")"),
  "Bulwark Line does not read the Strike's mode": (d) => wire(d, "source", "attackMode: ctx.check?.attackMode ?? ctx.attackMode, lines }", "attackMode: \"missile\", lines }"),
  "Interposing Veil's bonus is laid whatever the cast": (d) => wire(d, "source", "  if (!castWentOff(result) || result?.refunded) return result ?? null;\n", ""),
  "Interposing Veil is cast at the caster": (d) => wire(d, "source", "const doc = attack.protectedUuid ? await globalThis.fromUuid(attack.protectedUuid) : null;", "const doc = caster;"),
  "Interposing Veil is cast as an ordinary spell": (d) => wire(d, "source", "await h().castAsReaction(caster, spell, [token.id]);", "await h().castSpell(caster, spell);"),
  "Interposing Veil's bonus ignores the warp": (d) => wire(d, "source", "const bonus = veilBonus(result?.warpMods?.bonusValue);", "const bonus = veilBonus(0);"),
  "Interposing Veil's bonus is a circumstance bonus": (d) => wire(d, "source", "statBonuses: [{ target: \"defence\", type: \"status\", value: bonus, label: \"Interposing Veil\" }]", "statBonuses: [{ target: \"defence\", type: \"circumstance\", value: bonus, label: \"Interposing Veil\" }]"),
  "Interposing Veil's bonus lasts against every attack": (d) => wire(d, "source", "oneAttack: from ? { against: \"weapon\", fromUuids: [from] } : { against: \"weapon\" }", "oneAttackOff: true"),
  "Interposing Veil's bonus is spent by anyone's attack": (d) => wire(d, "source", "oneAttack: from ? { against: \"weapon\", fromUuids: [from] } : { against: \"weapon\" }", "oneAttack: { against: \"weapon\" }"),
  "Interposing Veil's bonus has no backstop": (d) => wire(d, "source", "expiry: S().untilStartOfNextTurn(caster), ", ""),
  "Interposing Veil's bonus is written without the relay": (d) => wire(d, "source", "await h().createEffectsOn(ally, [effect9(", "await ally.createEmbeddedDocuments(\"ActiveEffect\", [effect9("),
  "Siegehammer's prelude takes every spell": (d) => wire(d, "source", "if (!actor || !isSpellNamed(spell, \"Siegehammer\")) return null;", "if (!actor) return null;"),
  "Siegehammer's card follows a failed cast": (d) => wire(d, "source", "if (castWentOff(result) && !result?.refunded) await siegehammerCard(actor, result);", "await siegehammerCard(actor, result);"),
  "Siegehammer's prelude lets the core cast again": (d) => wire(d, "source", "return { handled: true, result: result ?? null };", "return null;"),
  "Siegehammer's card ignores the damage warp": (d) => wire(d, "source", "siegeDamageFormula(result?.warpMods?.damageDice)", "siegeDamageFormula(\"\")"),
  "Siegehammer's card ignores the DR warp": (d) => wire(d, "source", "siegeIgnoredDR(result?.warpMods?.bonusValue)", "siegeIgnoredDR(0)"),
  "Siegehammer's card gives no attack total": (d) => wire(d, "source", "const attack = result?.check?.outcome?.total ?? result?.check?.total ?? null;", "const attack = null;"),
  "Siegehammer's card does not leave the damage to the GM": (d) => wire(d, "source", "The GM applies the damage under the rules for objects and structures.", "The damage is applied."),
  "the offer does not ask the core whether the spell can be cast": (d) => wire(d, "source", "blocked: CORE_AVAILABILITY?.spellCastBlocked?.(item) || \"\"", "blocked: \"\"")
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
console.log(survived ? `\nmutate-block9: FAILED — ${survived} of ${total} not caught.` : `\nmutate-block9: OK — all ${total} mutations caught.`);
process.exit(survived ? 1 : 0);
