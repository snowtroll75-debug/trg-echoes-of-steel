#!/usr/bin/env node
/**
 * mutate-block12b — breaks Block 12b one way at a time (a rule, a table, the
 * siege pack, a feat, a line of the Foundry side, the wiring) and requires
 * verify-block12b to notice each.
 */
import { loadData, runChecks } from "./verify-block12b.mjs";

const base = await loadData();
const clean = await runChecks(base);
if (clean.failures.length) { console.log(`mutate-block12b: the unmutated data already fails ${clean.failures.length} check(s); run verify-block12b first.\n  ${clean.failures.join("\n  ")}`); process.exit(1); }

const MOD = "trg-echoes-of-steel";
const I = (d, n) => d.siege.find((x) => x.name === n);
const SF = (d, n) => I(d, n).flags[MOD].siege;
const fn = (d, name, wrap) => { const orig = d.R[name]; d.R[name] = wrap(orig); };
const fn12 = (d, name, wrap) => { const orig = d.R12[name]; d.R12[name] = wrap(orig); };
const val = (d, name, v) => { d.R[name] = v; };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const U = (d, from, to) => wire(d, "units12b", from, to);
const W = (d, from, to) => wire(d, "units", from, to);
const S = (d, from, to) => wire(d, "script", from, to);
const line = (d, part, from, to) => { const i = d.book[part].findIndex((l) => l.includes(from)); if (i < 0) throw new Error(`anchor missing: ${from}`); d.book[part][i] = d.book[part][i].replace(from, to); };
const fort = (d, k, patch) => val(d, "FORTIFICATIONS", { ...d.R.FORTIFICATIONS, [k]: { ...d.R.FORTIFICATIONS[k], ...patch } });

const MUTATIONS = {
  /* 1. the rules against the book and the core */
  "a strong fortification is +3 DB": (d) => fort(d, "strong", { db: 3, dbMax: 3 }),
  "a major fortress tops out at +8": (d) => fort(d, "major", { dbMax: 8 }),
  "a wall's sections are 150 HP": (d) => fort(d, "permanent", { perSection: 150, perSectionMax: 150 }),
  "a fortification's notes are reworded": (d) => fort(d, "light", { notes: "Stakes and wagons." }),
  "a fortification is lost": (d) => { const { light, ...rest } = d.R.FORTIFICATIONS; val(d, "FORTIFICATIONS", rest); },
  "the book's fortification row changes": (d) => line(d, "chapter7", "200 HP per 10-foot section", "250 HP per 10-foot section"),
  "stone's Hardness is 8": (d) => val(d, "MATERIALS", { ...d.R.MATERIALS, stone: { ...d.R.MATERIALS.stone, hardness: 8 } }),
  "a material is lost": (d) => { const { glass, ...rest } = d.R.MATERIALS; val(d, "MATERIALS", rest); },
  "the core's table is read short": (d) => { d.materials = d.materials.slice(1); },
  "Hardness is taken after multiplying": (d) => fn(d, "unitVsFortDamage", () => ({ individual = 0, hardness = 0, attackers = 0 } = {}) => ({ each: individual, attackers, total: Math.max(0, individual * attackers - hardness) })),
  "Hardness is ignored": (d) => fn(d, "unitVsFortDamage", (o) => (x) => o({ ...x, hardness: 0 })),
  "a fortification is DB 10 + nothing": (d) => fn(d, "fortTargetDB", () => (f, c = 0) => 10 + c),
  "siege Hardness is taken twice": (d) => fn(d, "siegeVsFortDamage", () => (dmg, h) => Math.max(0, dmg - 2 * h)),
  "under-crewed is −1": (d) => fn(d, "siegeAttackRows", (o) => (x) => o(x).map((r) => (r.label === "Under-crewed" ? { ...r, value: -1 } : r))),
  "an untrained Exotic crew keeps Volley": (d) => fn(d, "siegeAttackRows", (o) => (x) => { const r = o({ ...x, trained: true }); return x.exotic && !x.trained ? [...(x.underCrewed ? [{ label: "Under-crewed", value: -2 }] : []), { label: "Untrained Exotic crew", value: -4 }, ...r.filter((y) => y.label !== "Under-crewed")] : r; }),
  "Volley after moving": (d) => fn(d, "siegeAttackRows", (o) => (x) => o({ ...x, moved: false })),
  "the range penalty is dropped": (d) => fn(d, "siegeAttackRows", (o) => (x) => o({ ...x, rangePenaltyValue: 0 })),
  "the Golem's Fist costs 20 PP": (d) => val(d, "GOLEM_FIST_PP", 20),
  "a Partial breaches": (d) => fn(d, "golemFistBreaches", () => (g) => ["heroic", "critical", "success", "partial"].includes(g)),
  "a spell category's words change": (d) => val(d, "SPELL_CATEGORIES", { ...d.R.SPELL_CATEGORIES, healing: { ...d.R.SPELL_CATEGORIES.healing, text: "Roll the healing once." } }),
  "the moderate area is 15": (d) => val(d, "AREA_LIMITS", { ...d.R.AREA_LIMITS, moderate: { ...d.R.AREA_LIMITS.moderate, limit: 15 } }),
  "the limit is not × the casters": (d) => fn(d, "soldiersAffected", (o) => (x) => o({ ...x, casters: 1 })),
  "the limit may pass the target's soldiers": (d) => fn(d, "soldiersAffected", () => ({ area = "single", casters = 1 } = {}) => (d.R.AREA_LIMITS[area]?.limit ?? 1) * casters),
  "Concentration is never called for": (d) => fn(d, "concentrationCalledFor", () => () => false),
  "a hero action's words change": (d) => val(d, "HERO_ACTIONS", { ...d.R.HERO_ACTIONS, inspire: { ...d.R.HERO_ACTIONS.inspire, text: "The hero inspires." } }),
  "the book's reload line is lost": (d) => line(d, "chapter7", "-   Reload siege weapons if their reload time is measured in battle turns.", "-   Reload."),

  /* 2. behaviour and rulings */
  "a fortification's DB is not clamped": (d) => fn(d, "normaliseFort", (o) => (r = {}) => ({ ...o(r), dbBonus: Number(r.dbBonus) || o(r).dbBonus })),
  "a fortification arrives damaged": (d) => fn(d, "normaliseFort", (o) => (r = {}) => ({ ...o(r), hp: r.hp ?? 1 })),
  "Hardness by hand is ignored": (d) => fn(d, "fortHardness", () => (f) => d.R.MATERIALS[f.material].hardness),
  "a damaged section has fallen": (d) => fn(d, "sectionsStanding", () => (f) => Math.floor(Math.max(0, f.hp) / f.perSection)),
  "a ruin still shelters": (d) => fn(d, "fortDefence", () => (f) => f.dbBonus),
  "the Fist pulls two sections": (d) => fn(d, "breachFort", (o) => (f) => o({ ...f, hp: Math.max(0, f.hp - f.perSection) })),
  "a ram fires from range": (d) => fn(d, "siegeKind", (o) => (n) => (o(n) === "ram" ? "missile" : o(n))),
  "the Tower shoots": (d) => fn(d, "siegeKind", (o) => (n) => (o(n) === "tower" ? "missile" : o(n))),
  "a Routing crew fires": (d) => fn(d, "siegeRefusal", (o) => (x) => o({ ...x, morale: "steady" })),
  "an unloaded engine fires": (d) => fn(d, "siegeRefusal", (o) => (x) => o({ ...x, loaded: true })),
  "a ranged engine fires while adjacent": (d) => fn(d, "siegeRefusal", (o) => (x) => o({ ...x, adjacentHostile: false })),
  "the extra attack is refused": (d) => fn(d, "siegeRefusal", (o) => (x) => o({ ...x, extra: false })),
  "R24: an under-crewed engine reloads in one": (d) => fn(d, "afterFiring", () => () => ({ loaded: false, reloadLeft: 1 })),
  "a reload never completes": (d) => fn(d, "reloadTick", () => (s) => ({ ...s, loaded: false })),
  "setup is not halved": (d) => fn(d, "setupTime", () => (m) => m),
  "hours are read as minutes": (d) => fn(d, "setupMinutes", (o) => (p) => (/hour/.test(p) ? o(p) / 60 : o(p))),
  "a full crew is under-crewed": (d) => fn(d, "underCrewed", () => (a, c) => a <= c),
  "Q5: the Tower is +2": (d) => val(d, "SIEGE_TOWER_DB", 2),
  "R30: a 20-foot radius is large": (d) => fn(d, "areaFromSpell", (o) => (t) => (o(t) === "moderate" ? "large" : o(t))),
  "a healing spell is read as damage": (d) => fn(d, "spellCategoryOf", (o) => (x) => (o(x) === "healing" ? "damage" : o(x))),
  "Bless is read as fear": (d) => fn(d, "spellCategoryOf", (o) => (x) => (/mental/i.test(x.traits ?? "") ? "fear" : o(x))),
  "R13: PP once, not per caster": (d) => fn(d, "magicPP", () => (pp) => pp),
  "R27: Champion's Strike reaches +5": (d) => fn(d, "championMod", (o) => (v, dmg) => ({ ...o(v, dmg), ...(dmg ? { dmg: Math.min(5, v) } : { ab: Math.min(5, v) }) })),
  "R27: it lasts to the next Command Phase": (d) => fn(d, "championMod", (o) => (v, dmg) => ({ ...o(v, dmg), until: "nextCommand" })),
  "R26: Inspire is DC 10": (d) => val(d, "INSPIRE_DC", 10),
  "R26: a Partial removes Shaken": (d) => fn(d, "inspireResult", (o) => (aim, g, st) => o(aim, g === "partial" ? "success" : g, st)),
  "R26: Inspire's Heroic is +2": (d) => fn(d, "inspireResult", (o) => (aim, g, st) => { const r = o(aim, g, st); return g === "heroic" && aim === "morale" ? { ...r, value: 2 } : r; }),
  "the unit forgets its fortification": (d) => fn12(d, "normaliseUnit", (o) => (x) => ({ ...o(x), fortUuid: "" })),
  "the siege state starts unloaded": (d) => fn12(d, "normaliseSiegeState", () => () => ({ engineId: "", trained: false, loaded: false, reloadLeft: 0, extraStamp: 0 })),
  "a damage modifier is dropped": (d) => fn12(d, "normaliseMod", (o) => (m) => ({ ...o(m), dmg: 0 })),

  /* 3. the siege pack and the feats */
  "the book's table changes": (d) => line(d, "siege", "Catapult            750 gp", "Catapult            700 gp"),
  "an engine is lost": (d) => { d.siege = d.siege.filter((x) => x.name !== "Wallsplitter"); },
  "an engine is not compiled": (d) => { d.compiled = d.compiled.filter((n) => n !== "Ram"); },
  "an engine's price is wrong": (d) => { I(d, "Catapult").system.price = 700; },
  "an engine's level is wrong": (d) => { I(d, "Golem's Fist").system.itemLevel = 10; },
  "an engine's weight is wrong": (d) => { I(d, "Siege Tower").system.weight = 1200; },
  "an engine's damage is wrong": (d) => { SF(d, "Dragon Trebuchet").damage = "6d10"; },
  "an engine's crew is wrong": (d) => { SF(d, "Ram").crew = 5; },
  "an engine's range is wrong": (d) => { SF(d, "Wallsplitter").rangeFeet = 200; },
  "an engine's setup is wrong": (d) => { SF(d, "Giant's Onager").setupMinutes = 60; },
  "an engine loses Exotic": (d) => { SF(d, "Dragon Trebuchet").exotic = false; },
  "the Fist loses Magical": (d) => { SF(d, "Golem's Fist").magical = false; },
  "the Ballista bludgeons in battle": (d) => { SF(d, "Ballista").damageType = "bludgeoning"; },
  "the Tower has a damage type": (d) => { SF(d, "Siege Tower").damageType = "bludgeoning"; },
  "the Ballista loses Powerful": (d) => { I(d, "Ballista").system.traits = "AR 4, Load 10, Mechanical, Range 100"; },
  "the Ballista is AR 2": (d) => { I(d, "Ballista").system.armourRending = 2; },
  "the Ballista is melee": (d) => { I(d, "Ballista").system.attackMode = "melee"; },
  "the Ballista fires arrows": (d) => { I(d, "Ballista").system.ammunitionFamily = ""; },
  "the Ballista fires crossbow bolts again": (d) => { I(d, "Ballista").system.ammunitionFamily = "Crossbow"; },
  "the Ballista Bolts are gone": (d) => { d.siege = d.siege.filter((x) => x.name !== "Ballista Bolts (5)"); },
  "the Ballista Bolts cost 10 gp": (d) => { I(d, "Ballista Bolts (5)").system.price = 10; },
  "the Ballista Bolts weigh 5 lb": (d) => { I(d, "Ballista Bolts (5)").system.weight = 5; },
  "the Ballista Bolts come in tens": (d) => { I(d, "Ballista Bolts (5)").system.quantity = 10; I(d, "Ballista Bolts (5)").system.batchSize = 10; },
  "the Ballista Bolts are level 1": (d) => { I(d, "Ballista Bolts (5)").system.itemLevel = 1; },
  "the Ballista Bolts fit crossbows": (d) => { I(d, "Ballista Bolts (5)").system.compatibleWeaponGroup = "Crossbow"; },
  "the Ballista Bolts are gear": (d) => { I(d, "Ballista Bolts (5)").type = "gear"; },
  "the Ballista Bolts lose a core field": (d) => { delete I(d, "Ballista Bolts (5)").system.splashDamage; },
  "the Ballista Bolts forget the ruling": (d) => { I(d, "Ballista Bolts (5)").system.description = "<p>Bolts.</p>"; },
  "the Ballista Bolts are not compiled": (d) => { d.compiled = d.compiled.filter((n) => n !== "Ballista Bolts (5)"); },
  "the Ballista is Simple": (d) => { I(d, "Ballista").system.category = "Simple"; },
  "a siege engine is filed as goods": (d) => { I(d, "Ram").system.gearCategory = "Goods"; },
  "an engine's size is wrong": (d) => { I(d, "Catapult").system.itemSize = "H"; },
  "an engine's description is lost": (d) => { I(d, "Catapult").system.description = "<p>A catapult.</p>"; },
  "the Fist does not say Q4": (d) => { I(d, "Golem's Fist").system.description = I(d, "Golem's Fist").system.description.replace("(Graham, 9 December 2026)", ""); },
  "Siege Engineer is lost": (d) => { d.feats = d.feats.filter((f) => f.name !== "Siege Engineer"); },
  "Siege Engineer's text is lost": (d) => { const f = d.feats.find((x) => x.name === "Siege Engineer"); f.system.description = f.system.description.replace("halve the setup time", "reduce the setup time"); },
  "Siege Engineer is not marked 12b": (d) => { d.feats.find((x) => x.name === "Siege Engineer").flags["trg-prime"].eosBlock = ""; },
  "Siege Savant does not say the unit sheet": (d) => { const f = d.feats.find((x) => x.name === "Siege Savant"); f.system.description = f.system.description.replace("In mass combat", "In battle"); },

  /* 4. the Foundry side */
  "12b has no way into the unit": (d) => W(d, "export const B12_EXT = { sections: [], actions: {}, dbRows: [], turnEnd: [], attackTargets: [] };", "export const B12_EXT = { sections: [], actions: {}, turnEnd: [], attackTargets: [] };"),
  "12b's Defence rows are not shown": (d) => W(d, "  bf.db.push(...extraDB);\n", ""),
  "a target's fortification does not defend it": (d) => W(d, "...tbf.db, ...tv.extraDB,", "...tbf.db,"),
  "a fortification cannot be attacked": (d) => W(d, "if (alt) return alt.attack(actor, picked[0]); }", "}"),
  "turn-end work is not run": (d) => W(d, "  for (const f of B12_EXT.turnEnd) await f(actor);\n", ""),
  "12b's sections are not drawn": (d) => W(d, "${B12_EXT.sections.map(", "${[].map("),
  "12b's buttons are not wired": (d) => W(d, "        ...B12_EXT.actions\n", "\n"),
  "Champion's Strike's damage is lost": (d) => W(d, "    if (dmgBonus) formula = `${formula} + ${dmgBonus}`;", ""),
  "a fortification is a character": (d) => U(d, 'type: "npc", img: "icons/svg/castle.svg",', 'type: "character", img: "icons/svg/castle.svg",'),
  "a player may make a fortification": (d) => U(d, 'if (!globalThis.game?.user?.isGM) return warn("Only the GM makes fortifications.");', ""),
  "a ruined fortification still shelters": (d) => U(d, "const b = fortDefence(f); if (b) rows.push", "const b = f.dbBonus; if (b) rows.push"),
  "the Tower gives nothing": (d) => U(d, 'siegeKind(i.name) === "tower")) rows.push({ label: "Siege Tower (mobile Strong field fortification)", value: SIEGE_TOWER_DB });', 'siegeKind(i.name) === "tower")) rows.push({ label: "Siege Tower (mobile Strong field fortification)", value: 0 });'),
  "fortification and tower stack": (d) => U(d, "  return [rows.reduce((a, b) => (b.value > a.value ? b : a))];", "  return rows;"),
  "a unit against a fortification uses its DB as a unit's": (d) => U(d, "const dc = fortTargetDB(f, pick.circ);", "const dc = f.dbBonus + pick.circ;"),
  "a structure takes a critical": (d) => U(d, 'const roll = await new Roll(formula).evaluate();\n  const dmg = unitVsFortDamage(', 'const roll = await new Roll(withCriticalDice(formula, 1)).evaluate();\n  const dmg = unitVsFortDamage('),
  "Champion's Strike misses a wall": (d) => U(d, "const formula = dmgBonus ? `${v.formula || \"1d6\"} + ${dmgBonus}` : (v.formula || \"1d6\");", "const formula = v.formula || \"1d6\";"),
  "an unskilled operator cannot grip": (d) => U(d, "extraOptions: bare, prefer: /siegecraft/i });", "prefer: /siegecraft/i });"),
  "every soldier strikes a wall": (d) => U(d, "attackers: Math.min(v.active, pick.frontage || v.active), canHarm: pick.canHarm", "attackers: v.active, canHarm: pick.canHarm"),
  "fortification damage is never sent": (d) => U(d, 'if (dmg.total > 0) await onUnit(fortActor, "fortDamage", { amount: dmg.total, source: actor.name });', ""),
  "a unit attacks a fortification twice": (d) => U(d, "if (pick.n === 1 && v.unit.attacked) return warn(`${actor.name} has already made its attack this turn.`);\n  const agile", "const agile"),
  "a melee unit strikes a wall from afar": (d) => U(d, "if (!v.ranged && hexes > 1) return warn(`${fortActor.name} is ${hexes} hexes away", "if (false) return warn(`${fortActor.name} is ${hexes} hexes away"),
  "the engine's refusal is ignored": (d) => U(d, "  if (refused) return warn(`${engine.name}: ${refused}.`);\n", ""),
  "siege range is not penalised": (d) => U(d, "const range = kind === \"missile\" ? rangePenalty(hexes, whole(sd.rangeFeet)) : { allowed: true, penalty: 0 };", "const range = { allowed: true, penalty: 0 };"),
  "Siege Savant is not read": (d) => U(d, 'const savant = featOf(leader, "Siege Savant") ? [{ label: "Siege Savant", value: 2, type: "circumstance" }] : [];', "const savant = [];"),
  "the crew's state is not applied": (d) => U(d, "siegeAttackRows({ underCrewed: short, exotic: Boolean(sd.exotic), trained: s.trained,", "siegeAttackRows({ underCrewed: false, exotic: false, trained: s.trained,"),
  "the crew leader cannot use Siegecraft": (d) => U(d, 'dc, extra: rows, skills: ["crafting"], specialists: /warfare|siegecraft/i, extraOptions', 'dc, extra: rows, skills: ["crafting"], specialists: /warfare/i, extraOptions'),
  "with no commander there is no crew leader": (d) => U(d, "const crewLeaderOf = (actor) => commanderOf(actor) ?? actor;", "const crewLeaderOf = (actor) => commanderOf(actor);"),
  "a target unit's DB is its member's only": (d) => U(d, "if (isTargetUnit) { const tv = unitView(tt.actor); dc = tv.db;", "if (isTargetUnit) { const tv = unitView(tt.actor); dc = tv.memberDB;"),
  "R20: siege damage is multiplied": (d) => U(d, 'await onUnit(tt.actor, "damage", { amount: roll.total, source: engine.name });', 'await onUnit(tt.actor, "damage", { amount: roll.total * unitView(actor).active, source: engine.name });'),
  "a devastating strike tests nothing": (d) => U(d, '    if (devastating) await onUnit(tt.actor, "morale", { trigger: "devastation" });\n', ""),
  "siege Hardness is not taken": (d) => U(d, "const total = siegeVsFortDamage(roll.total, hardness);", "const total = roll.total;"),
  "a siege critical adds nothing": (d) => U(d, "    formula = withCriticalDice(formula, crit?.bonusDice ?? 0);\n", ""),
  "firing does not unload": (d) => U(d, "const state = extra ? { ...s, extraStamp: 0 } : { ...s, ...afterFiring({ underCrewed: short }) };", "const state = { ...s };"),
  "firing is not the unit's attack": (d) => U(d, "await writeUnit(actor, { attacked: true, siege: state });", "await writeUnit(actor, { siege: state });"),
  "the Recovery Phase does not reload": (d) => U(d, "const next = { ...reloadTick(u.siege), extraStamp: 0 };", "const next = { ...u.siege, extraStamp: 0 };"),
  "Siege Engineer needs no feat": (d) => U(d, 'if (!commander || !featOf(commander, "Siege Engineer")) return warn', "if (!commander) return warn"),
  "Siege Engineer costs nothing": (d) => U(d, "if (!await helpers().spendConviction(commander)) return warn", "if (false) return warn"),
  "the extra attack is never laid": (d) => U(d, "await writeUnit(actor, { siege: { ...u.siege, extraStamp: turnStamp() } });", "await writeUnit(actor, { siege: { ...u.siege } });"),
  "setup is never shown halved": (d) => U(d, "setupTime(sd.setupMinutes, true)", "setupTime(sd.setupMinutes, false)"),
  "the Fist reaches from afar": (d) => U(d, "if (hexes > 1) return warn(\"The Golem's Fist must reach the wall", "if (false) return warn(\"The Golem's Fist must reach the wall"),
  "the Fist's DC is 10": (d) => U(d, "subtitle: `Against its Hardness, DC ${hardness}`, dc: hardness,", "subtitle: `Against its Hardness, DC ${hardness}`, dc: 10,"),
  "the Fist never breaches": (d) => U(d, 'await onUnit(tt.actor, "fortBreach",', 'await onUnit(tt.actor, "fortNothing",'),
  "a Routing magic unit casts": (d) => U(d, 'if (v.unit.morale === "routing") return warn("A Routing unit cannot cast.");', ""),
  "a magic unit casts while adjacent": (d) => U(d, "  if (adjacent) return warn(`${actor.name} is adjacent to a hostile unit: a magic unit cannot cast until it Disengages or is protected.`);\n", ""),
  "a cast is not the unit's attack": (d) => U(d, "const cat = SPELL_CATEGORIES[pick.category] ?? SPELL_CATEGORIES.control;\n  await writeUnit(actor, { attacked: true });", "const cat = SPELL_CATEGORIES[pick.category] ?? SPELL_CATEGORIES.control;"),
  "R28: the spell attack is the unit's AB": (d) => U(d, "const attack = whole(sys.magic?.spellcraft?.total);", "const attack = whole(sys.combat?.attack?.total);"),
  "R28: the DC forgets the PP": (d) => U(d, "const dc = 10 + pp + ability;", "const dc = 10 + ability;"),
  "a spell's damage skips the soldiers' defences": (d) => U(d, "const each = await soldierTakes(target, roll.total, pick.type, { magical: true });\n      const total = each.taken * affected;", "const each = { taken: roll.total, line: \"\" };\n      const total = each.taken * affected;"),
  "a basic save is not halved": (d) => U(d, "mult = b.damageMultiplier; extraDice = b.bonusBaseDamage;", "mult = 1; extraDice = 0;"),
  "a save spell's damage is never applied": (d) => U(d, "if (total > 0) await unitOps().damage(actor, { amount: total, source });", ""),
  "R29: a failed fear save tests nothing": (d) => U(d, 'if (failed) await rollMorale(actor, { trigger: "devastation" });', ""),
  "healing is not × the casters": (d) => U(d, "const amount = roll.total * casters;", "const amount = roll.total;"),
  "protection stacks with itself": (d) => U(d, "mods: [...u.mods.filter((x) => x.key !== m.key), ...stampMods([m], ownTurn(actor))]", "mods: [...u.mods, ...stampMods([m], ownTurn(actor))]"),
  "Champion's Strike lays nothing": (d) => U(d, "const m = championMod(pick.v, pick.dmg);", "const m = championMod(pick.v, pick.dmg); m.ab = 0; m.dmg = 0;"),
  "Inspire's DC is 10": (d) => U(d, "dc: INSPIRE_DC, skills:", "dc: 10, skills:"),
  "Inspire's result is not applied": (d) => U(d, "const r = inspireResult(aim, degree, unitOf(actor).morale);", "const r = { state: unitOf(actor).morale, mods: [], line: \"\" };"),
  "the cast form is not refilled": (d) => U(d, "], refill);", "]);"),
  "the refill keeps the old DC": (d) => U(d, "x.dc.value = dd.dc; x.formula.value = dd.formula;", "x.formula.value = dd.formula;"),
  "a 12b op is not registered": (d) => U(d, 'registerUnitOp("fortBreach",', 'void ("fortBreach",'),
  "a fortification field writes elsewhere": (d) => U(d, 'name="${FF("hardnessOverride")}"', 'name="hardnessOverride"'),
  "a 12b button is lost": (d) => U(d, "eosSiegeEngineer: async function", "eosSiegeEngineerOff: async function"),

  /* 5. wiring */
  "the manifest is the last release's": (d) => { d.wiring.manifest.version = "0.18.0"; },
  "the siege pack is not declared": (d) => { d.wiring.manifest.packs = d.wiring.manifest.packs.filter((p) => p.name !== "eos-siege-weapons"); },
  "the siege pack extends weapons": (d) => { d.wiring.manifest.packs.find((p) => p.name === "eos-siege-weapons").flags["trg-prime"].extends = "weapons"; },
  "the siege pack is not built": (d) => wire(d, "foundation", "  ...PACKS_11B,\n  // Block 12b (0.19.0): Chapter 7's nine siege weapons; 0.19.1, Graham's Ballista Bolts.\n  ...PACKS_12B\n];", "  ...PACKS_11B\n];"),
  "Siege Engineer is not built": (d) => wire(d, "foundation", "...FEATS_B12A, ...FEATS_B12B, ...FEATS_B13] }", "...FEATS_B12A, ...FEATS_B13] }"),
  "the fortification sheet is not registered": (d) => S(d, 'registerSheet("trg-echoes-of-steel", fortSheetClass(), { types: ["npc"], makeDefault: false, label: "Echoes of Steel: Fortification" });', ""),
  "the fortification sheet becomes the default": (d) => S(d, 'fortSheetClass(), { types: ["npc"], makeDefault: false,', 'fortSheetClass(), { types: ["npc"], makeDefault: true,'),
  "a fortification's change redraws nothing": (d) => S(d, 'Hooks.on("updateActor", (actor) => { onUpdateActorB12b(actor); });', ""),
  "12b is not imported": (d) => S(d, 'import { fortSheetClass, onUpdateActorB12b, onPreCreateItemB12b, onPreUpdateActorB12b, createFortification } from "../module/block12b-units.mjs";', ""),
  "an engine joins a unit at full weight": (d) => U(d, 'if (Number(item.system?.weight ?? 0) !== 0) item.updateSource({ "system.weight": 0 });', ""),
  "every item on a unit weighs nothing": (d) => U(d, "if (!isUnit(item?.parent) || !item?.flags?.[MODULE_ID]?.[SIEGE_FLAG]) return;", "if (!isUnit(item?.parent)) return;"),
  "a re-sized fortification loses its HP": (d) => { d.resize = d.resize.map((r) => { const { hp, ...rest } = r; return rest; }); },
  "a chosen material is replaced": (d) => { d.resize[2] = { hp: 200, material: "stoneStructure" }; },
  "the re-size is not read": (d) => U(d, "const patch = fortResize(actor.flags[MODULE_ID][FORT_FLAG], raw);", "const patch = {};"),
  "the re-size hook is not registered": (d) => S(d, 'Hooks.on("preUpdateActor", (actor, changes) => { onPreUpdateActorB12b(actor, changes); });', ""),
  "the weight hook is not registered": (d) => S(d, 'Hooks.on("preCreateItem", (item) => { onPreCreateItemB12b(item); });', ""),
  "the API lacks createFortification": (d) => S(d, "mod.api = { ...(mod.api ?? {}), createFortification };", "mod.api = { ...(mod.api ?? {}) };")
};

let survived = 0, broken = 0, threw = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = { ...structuredClone({ resize: base.resize, book: base.book, materials: base.materials, siege: base.siege, compiled: base.compiled, feats: base.feats, wiring: base.wiring }), R: { ...base.R }, R12: { ...base.R12 }, core: base.core };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR   ${name}: ${err.message.slice(0, 140)}`); broken += 1; continue; }
  let failures = ["threw"];
  try { ({ failures } = await runChecks(d)); } catch { threw += 1; }
  if (!failures.length) { console.log(`  SURVIVED ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
if (survived || broken) { console.log(`mutate-block12b: FAILED — ${survived} survived, ${broken} could not be applied, of ${total}.`); process.exit(1); }
console.log(`mutate-block12b: OK — all ${total} mutations caught${threw ? ` (${threw} by a check that could not be evaluated)` : ""}.`);
