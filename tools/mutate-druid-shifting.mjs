#!/usr/bin/env node
/**
 * mutate-druid-shifting — breaks the Shifting & Druids option one way at a
 * time (a rule, a line of the Foundry side, the wiring) and requires
 * verify-druid-shifting to notice each.
 */
import { loadData, runChecks } from "./verify-druid-shifting.mjs";

const base = await loadData();
const clean = await runChecks(base);
if (clean.failures.length) { console.log(`mutate-druid-shifting: the unmutated data already fails ${clean.failures.length} check(s); run verify-druid-shifting first.\n  ${clean.failures.join("\n  ")}`); process.exit(1); }

const fn = (d, name, wrap) => { const orig = d.R[name]; d.R[name] = wrap(orig); };
const wire = (d, part, from, to) => { if (!d.wiring[part].includes(from)) throw new Error(`anchor missing: ${from}`); d.wiring[part] = d.wiring[part].replace(from, to); };
const A = (d, from, to) => wire(d, "auto", from, to);

const MUTATIONS = {
  /* the rules */
  "the option is always on": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig({ ...ctx, enabled: true })),
  "only Shape Of The Animal is taken over": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig(ctx) && String(ctx.spell?.name).toLowerCase() === "shape of the animal"),
  "any caster is taken over": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig({ ...ctx, itemNames: [...(ctx.itemNames ?? []), "Wild Shape"] })),
  "a learned spell is taken over": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig({ ...ctx, spell: ctx.spell ? { ...ctx.spell, system: { ...ctx.spell.system, innate: true } } : ctx.spell })),
  "its own copy is taken over again": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig({ ...ctx, spell: ctx.spell ? { ...ctx.spell, flags: {}, name: String(ctx.spell.name).replace(" (Shifting)", "") } : ctx.spell })),
  "Shape Of The Beast is taken over": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig(ctx) || (ctx.enabled === true && /shape of the beast/i.test(ctx.spell?.name ?? ""))),
  "a truthy setting counts as on": (d) => fn(d, "isWildShapeCast", (orig) => (ctx = {}) => orig({ ...ctx, enabled: Boolean(ctx.enabled) })),
  "the copy keeps the printed AP": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => orig(data, data?.system?.castAP ?? ap)),
  "the copy keeps the form's name (spends the pool)": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => ({ ...orig(data, ap), name: data.name })),
  "the copy is named twice": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => ({ ...orig(data, ap), name: `${data.name} (Shifting)` })),
  "the copy keeps Focus": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => ({ ...orig(data, ap), system: { ...orig(data, ap).system, traits: data?.system?.traits ?? "" } })),
  "the copy loses every trait": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => ({ ...orig(data, ap), system: { ...orig(data, ap).system, traits: "" } })),
  "the copy loses its warps": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => { const c = orig(data, ap); c.system.warps = []; return c; }),
  "the copy changes the original": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => { const c = orig(data, ap); data.system.castAP = c.system.castAP; return c; }),
  "the option list turns into an array": (d) => fn(d, "wildShapeCopy", (orig) => (data, ap) => { const c = orig(data, ap); if (typeof c.system.apOptions === "string") c.system.apOptions = JSON.parse(c.system.apOptions); return c; }),
  "any granted trait is a form": (d) => fn(d, "inPolymorphForm", () => (traits) => Array.from(traits ?? []).length > 0),
  "a disabled effect is the form": (d) => fn(d, "polymorphCastId", () => (effects) => { for (const e of Array.from(effects ?? [])) { const f = e?.flags?.["trg-prime"] ?? {}; if (Array.from(f.grantedTraits ?? []).some((t) => String(t).trim().toLowerCase() === "polymorph") && f.castId) return String(f.castId); } return null; }),
  "a Critical waits an hour": (d) => fn(d, "shiftingResult", (orig) => (g) => (g === "critical" ? { ...orig(g), wait: 3600 } : orig(g))),
  "a Fumble does not lock": (d) => fn(d, "shiftingResult", (orig) => (g) => (g === "fumble" ? { ...orig(g), prepLock: false } : orig(g))),
  "preparation keeps a Fumble's lock": (d) => fn(d, "locksAfterPreparation", () => (locks) => ({ ...(locks ?? {}) })),
  "each form has its own wait": (d) => { d.R.WILD_SHAPE_KEY = "shapeOfTheAnimal"; },

  /* the Foundry side */
  "the setting is on by default": (d) => A(d, 'scope: "world", config: true, type: Boolean, default: false\n  });\n}', 'scope: "world", config: true, type: Boolean, default: true\n  });\n}'),
  "the setting is hidden": (d) => A(d, 'scope: "world", config: true, type: Boolean, default: false\n  });\n}', 'scope: "world", config: false, type: Boolean, default: false\n  });\n}'),
  "the setting is per player": (d) => A(d, 'scope: "world", config: true, type: Boolean, default: false\n  });\n}', 'scope: "client", config: true, type: Boolean, default: false\n  });\n}'),
  "the setting is read loosely": (d) => A(d, "return globalThis.game?.settings?.get(MODULE_ID, SETTING_DRUID_SHIFTING) === true;", "return Boolean(globalThis.game?.settings?.get(MODULE_ID, SETTING_DRUID_SHIFTING));"),
  "the prelude ignores the setting": (d) => A(d, "if (!isWildShapeCast({ enabled: druidShiftingOn(), spell, itemNames })) return null;", "if (!isWildShapeCast({ enabled: true, spell, itemNames })) return null;"),
  "a lock lets the core cast it anyway": (d) => A(d, "  if (refusal) { warn(`${label}: ${refusal}.`); return { handled: true, result: null }; }", "  if (refusal) { warn(`${label}: ${refusal}.`); return null; }"),
  "a running form is not refused": (d) => A(d, "  if ((actor.getFlag(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[WILD_SHAPE_KEY]) { warn(`${label}: you are already in a form. End it from your Effects first.`); return { handled: true, result: null }; }\n", ""),
  "no AP is kept in combat": (d) => A(d, "  if (combatFor(actor) && Number(actor.system.resources?.ap?.value ?? 0) < 2) { warn(`${label}: keep 2 AP", "  if (false) { warn(`${label}: keep 2 AP"),
  "the check is not rolled": (d) => A(d, "  PENDING.set(actor.uuid, { key: WILD_SHAPE_KEY, spellId: spell.id, label });\n  try {\n    await helpers().resolveAction(actor, SHIFTING_ACTION, { invokedSkillKey: \"meditation\" });", "  PENDING.set(actor.uuid, { key: WILD_SHAPE_KEY, spellId: spell.id, label });\n  try {\n    void 0;"),
  "the core casts the form as well": (d) => A(d, "  return { handled: true, result: true };\n}", "  return null;\n}"),
  "the form is cast at full price from the pool": (d) => A(d, "  const data = wildShapeCopy(spell.toObject(), result.ap);\n  const cast = await h.castInnateOnce(actor, data, {});", "  const data = spell.toObject();\n  const cast = await h.castInnateOnce(actor, data, {});"),
  "the wait is set before the form stands": (d) => A(d, "  if (!inPolymorphForm(grantedTraits(actor))) return [h.line(\"The form was not taken (the cast was cancelled or refused). Nothing is spent.\")];\n  await setWait(actor, WILD_SHAPE_KEY", "  await setWait(actor, WILD_SHAPE_KEY"),
  "a Druid's form spends a Focus use": (d) => A(d, "      if (done.taken) lines.push(h.line(`<em>${result.ap} AP. You may use Wild Shape again", "      if (done.taken) await spendUse(actor.items.get(pending.spellId)); if (done.taken) lines.push(h.line(`<em>${result.ap} AP. You may use Wild Shape again"),
  "a Druid's form goes to the Beastwalker's cast": (d) => A(d, "    if (pending.key === WILD_SHAPE_KEY) {\n      const done = await castWildShape(actor, pending.spellId, result);", "    if (false) {\n      const done = await castWildShape(actor, pending.spellId, result);"),
  "the wait never begins": (d) => A(d, "  if ((actor.getFlag?.(MODULE_ID, SHIFT_WAIT_FLAG) ?? {})[WILD_SHAPE_KEY] && !inPolymorphForm(grantedTraits(actor))) await shiftEnded(actor, WILD_SHAPE_KEY);", ""),
  "the failure line says Focus": (d) => A(d, '"<em>You may try again on a later turn. No daily use is spent.</em>"', '"<em>You may try again on a later turn.</em>"'),

  /* the wiring */
  "the prelude is not registered": (d) => wire(d, "reg", "  api.registerCastPrelude(\"eos-shifting-druids\", druidShiftingPrelude, moduleId);", ""),
  "the setting is not registered": (d) => wire(d, "script", "registerBlock2Settings(); registerB3Settings(); });", "registerBlock2Settings(); });"),
  "the manifest is 0.20.1": (d) => { d.wiring.manifest.version = "0.20.1"; },
  "the book's box is lost": (d) => { d.book = ""; },
  "the core's prelude register is gone": (d) => { d.core.api = d.core.api.replace("export function registerCastPrelude(", "export function registerCastPreludeOld("); },
  "the core's copy keeps a daily count": (d) => { d.core.apiWorkflow = d.core.apiWorkflow.replace("delete data.system.usesPerDay;", ""); }
};

let survived = 0, broken = 0, threw = 0;
for (const [name, mutate] of Object.entries(MUTATIONS)) {
  const d = { ...structuredClone({ book: base.book, wiring: base.wiring, core: base.core }), R: { ...base.R } };
  try { mutate(d); } catch (err) { console.log(`  ANCHOR   ${name}: ${err.message.slice(0, 140)}`); broken += 1; continue; }
  let failures = ["threw"];
  try { ({ failures } = await runChecks(d)); } catch { threw += 1; }
  if (!failures.length) { console.log(`  SURVIVED ${name}`); survived += 1; }
}
const total = Object.keys(MUTATIONS).length;
if (survived || broken) { console.log(`mutate-druid-shifting: FAILED — ${survived} survived, ${broken} could not be applied, of ${total}.`); process.exit(1); }
console.log(`mutate-druid-shifting: OK — all ${total} mutations caught${threw ? ` (${threw} by a check that could not be evaluated)` : ""}.`);
