#!/usr/bin/env node
/**
 * verify-druid-shifting — the Shifting & Druids optional rule (0.21.0).
 *
 * The book (Chapter 4, a text box): "You may wish to use the Shifting
 * (Meditation) action for Druids when they use their Wildshape ability. If
 * this is the case, then the Druid is no longer restricted to how many times
 * per day that they can use the ability but instead adheres to the guidelines
 * above."
 * Graham, 11 December 2026: "Yes please resolve the druid shifting. I would
 * like an option for this to be turned on or off however in settings (with
 * the default being off)."
 *
 *   TRG_PRIME_ROOT=<core> node tools/verify-druid-shifting.mjs
 *
 *   1  the book
 *   2  the rules, pure: when the option takes a cast over, the copy cast, form detection
 *   3  the core it leans on: the prelude register, castInnateOnce, the pool found by name
 *   4  the Foundry side, as source: the setting, the prelude, the result, the wait
 *   5  the wiring
 *
 * HARNESS ONLY. Nothing here drives Foundry.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.resolve(process.env.TRG_PRIME_ROOT ?? path.join(ROOT, "..", "trpg-prime"));
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const readCore = (...p) => fs.readFileSync(path.join(CORE, ...p), "utf8");
const strip = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");

export async function loadData() {
  const R = await import(pathToFileURL(path.join(ROOT, "module", "block3-automations.mjs")).href);
  const box = fs.readFileSync(path.join(ROOT, "..", "eos_src", "textboxes_v15.txt"), "utf8");
  return {
    R: { ...R },
    book: box.slice(box.indexOf("SHIFTING & DRUIDS"), box.indexOf("=====", box.indexOf("SHIFTING & DRUIDS"))),
    wiring: {
      auto: read("module", "block3-automations.mjs"),
      reg: read("module", "registration.mjs"),
      script: read("scripts", "echoes-of-steel.mjs"),
      manifest: JSON.parse(read("module.json"))
    },
    core: {
      api: readCore("module", "module-api.mjs"),
      apiWorkflow: readCore("module", "module-api-workflow.mjs"),
      uses: readCore("module", "uses-workflow.mjs"),
      pool: readCore("module", "magic", "wildshape-feats.mjs"),
      feats: readCore("module", "feats-workflow.mjs")
    }
  };
}

export async function runChecks(d) {
  let checks = 0;
  const failures = [];
  const ok = (label, cond, detail = "") => { checks += 1; if (!cond) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };
  const R = d.R;
  const SYS = "trg-prime";

  /* 1. the book */
  ok("1.1 the text box is the book's", /You may wish to use the Shifting \(Meditation\) action for Druids when they use their Wildshape ability\./.test(d.book)
    && /no longer restricted to how many times per day/.test(d.book));

  /* 2. the rules */
  const spell = (name, extra = {}) => ({ type: "spell", name, system: { innate: true }, flags: {}, ...extra });
  const druid = ["Wild Shape", "Shape Of The Animal"];
  ok("2.1 off by default: nothing is taken over", !R.isWildShapeCast({ spell: spell("Shape Of The Animal"), itemNames: druid }));
  ok("2.2 on: a Druid's Shape Of The Animal is", R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Animal"), itemNames: druid }));
  ok("2.3 …and each form a Wild Shape feat unlocks",
    ["Shape Of The Humanoid", "Shape Of The Plant", "Shape Of The Elemental", "Shape Of The Wyrm"].every((n) => R.isWildShapeCast({ enabled: true, spell: spell(n), itemNames: druid })));
  ok("2.4 not without the Wild Shape ability (a Beastwalker or a caster who learned the spell)", !R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Animal"), itemNames: ["Animal Shift"] }));
  ok("2.5 not the spell cast as a learned spell", !R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Animal", { system: { innate: false } }), itemNames: druid }));
  ok("2.6 not this module's own copy, cast once the check is made", !R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Animal (Shifting)", { flags: { [SYS]: { innateOnce: true } } }), itemNames: druid })
    && !R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Animal", { flags: { [SYS]: { innateOnce: true } } }), itemNames: druid }));
  ok("2.7 not another shape (Shape Of The Beast, the Beastwalker's)", !R.isWildShapeCast({ enabled: true, spell: spell("Shape Of The Beast"), itemNames: druid }));
  ok("2.8 the option must be on exactly", !R.isWildShapeCast({ enabled: "true", spell: spell("Shape Of The Animal"), itemNames: druid }));
  const source = { _id: "abc", name: "Shape Of The Plant", type: "spell", system: { innate: true, castAP: 2, apOptions: [{ label: "Plant", ap: 2 }, { label: "Tree", ap: 3 }], usesPerDay: "4", warps: [{ label: "10 minutes" }] }, flags: { [SYS]: { grantedBy: { sourceName: "Plant Shape" } } } };
  const copy = R.wildShapeCopy(source, 1);
  ok("2.9 the copy costs what the check gave, every option alike", copy.system.castAP === 1 && copy.system.apOptions.every((o) => o.ap === 1));
  ok("2.10 its name keeps it out of Wild Shape's daily pool, and still reads as a form",
    copy.name === "Shape Of The Plant (Shifting)" && /^shape of the\b/i.test(copy.name) && copy.name.toLowerCase() !== "shape of the plant");
  ok("2.11 the rest of the Druid's spell is kept (warps, what granted it), and the original is untouched",
    JSON.stringify(copy.system.warps) === JSON.stringify(source.system.warps) && copy.flags[SYS].grantedBy.sourceName === "Plant Shape" && !("_id" in copy)
    && source.system.castAP === 2 && source.name === "Shape Of The Plant");
  ok("2.12 a copy of a copy is not named twice", R.wildShapeCopy(copy, 2).name === "Shape Of The Plant (Shifting)");
  const focused = R.wildShapeCopy({ ...source, system: { ...source.system, traits: "Polymorph, Concentrate, focus" } }, 1);
  ok("2.12b the copy drops the Focus trait Wild Shape gave the spell (else the core reads the unsaved copy as spent), and keeps the rest",
    focused.system.traits === "Polymorph, Concentrate" && R.wildShapeCopy({ ...source, system: { ...source.system, traits: "" } }, 1).system.traits === "");
  ok("2.13 an option list kept as text stays text", typeof R.wildShapeCopy({ ...source, system: { ...source.system, apOptions: JSON.stringify(source.system.apOptions) } }, 2).system.apOptions === "string");
  ok("2.14 in a form: a granted Polymorph trait", R.inPolymorphForm(["Plant", "Polymorph"]) && R.inPolymorphForm([" polymorph "]) && !R.inPolymorphForm(["Animal"]) && !R.inPolymorphForm([]));
  const effects = [{ disabled: false, flags: { [SYS]: { grantedTraits: ["Fire"], castId: "x" } } }, { disabled: true, flags: { [SYS]: { grantedTraits: ["Polymorph"], castId: "off" } } }, { disabled: false, flags: { [SYS]: { grantedTraits: ["Polymorph", "Plant"], castId: "c1" } } }];
  ok("2.15 the form's cast is the live effect that grants Polymorph", R.polymorphCastId(effects) === "c1" && R.polymorphCastId([]) === null);
  ok("2.16 the guidelines: 1 AP and 10 minutes on a Critical, 1 AP and 1 hour on a Success, 2 AP on a Partial, no form on a Failure, locked until preparation on a Fumble",
    JSON.stringify(["critical", "success", "partial", "failure", "fumble"].map((g) => { const r = R.shiftingResult(g); return [r.ap, r.transforms, r.wait, r.prepLock]; }))
    === JSON.stringify([[1, true, 600, false], [1, true, 3600, false], [2, true, 3600, false], [2, false, 0, false], [2, false, 0, true]]));
  ok("2.17 one Wild Shape wait for every form", R.WILD_SHAPE_KEY === "wildShape" && R.SETTING_DRUID_SHIFTING === "shiftingAndDruids");

  /* 3. the core it leans on */
  ok("3.1 the core's cast prelude takes a cast over before anything is spent", /export function registerCastPrelude\(key, prelude, moduleId = null\)/.test(d.core.api)
    && /before\s*\*\s*anything is asked, spent or rolled/.test(d.core.api));
  ok("3.2 castInnateOnce casts a copy with no daily count of its own, marked innateOnce",
    /castInnateOnce: async \(actor, spellData,/.test(d.core.apiWorkflow) && /delete data\.system\.usesPerDay;/.test(d.core.apiWorkflow) && /flags\.\$\{SYSTEM_ID\}\.innateOnce`, true\)/.test(d.core.apiWorkflow));
  ok("3.3 the core finds Wild Shape's pool by the form's exact name (why the copy is renamed)",
    /const poolName = usesPoolNameFor\(item\?\.name\);/.test(d.core.uses) && /return USES_POOL\[normalise\(itemName\)\] \?\? null;/.test(d.core.pool));
  ok("3.4 the core's Wild Shape is Shape Of The Animal's daily count", /"wild shape": \{/.test(d.core.feats) && /"system\.usesPerDay": String\(uses\),/.test(d.core.feats));

  /* 4. the Foundry side */
  const auto = strip(d.wiring.auto);
  ok("4.1 a world setting, shown in the settings, off by default",
    /register\(MODULE_ID, SETTING_DRUID_SHIFTING, \{\s*name: "Shifting & Druids",[\s\S]*?scope: "world", config: true, type: Boolean, default: false\s*\}\);/.test(auto));
  ok("4.2 read as on only when it is true", /return globalThis\.game\?\.settings\?\.get\(MODULE_ID, SETTING_DRUID_SHIFTING\) === true;/.test(auto));
  const pre = auto.slice(auto.indexOf("export async function druidShiftingPrelude("), auto.indexOf("async function castWildShape("));
  ok("4.3 the prelude asks isWildShapeCast with the setting and the actor's items, and leaves any other cast alone",
    /if \(!isWildShapeCast\(\{ enabled: druidShiftingOn\(\), spell, itemNames \}\)\) return null;/.test(pre));
  ok("4.4 a lock or a running form refuses, and the cast is still taken over (nothing cast, no daily use spent)",
    /const refusal = shiftLockRefusal\(\(actor\.getFlag\(MODULE_ID, SHIFT_LOCK_FLAG\) \?\? \{\}\)\[WILD_SHAPE_KEY\], worldTime\(\)\);\s*if \(refusal\) \{ warn\([^;]+;\s*return \{ handled: true, result: null \}; \}/.test(pre)
    && /\[WILD_SHAPE_KEY\]\) \{ warn\([^;]+;\s*return \{ handled: true, result: null \}; \}/.test(pre));
  ok("4.5 2 AP kept in combat, as for the Beastwalker", /if \(combatFor\(actor\) && Number\(actor\.system\.resources\?\.ap\?\.value \?\? 0\) < 2\)/.test(pre));
  ok("4.6 then the Shifting check, with the spell remembered", /PENDING\.set\(actor\.uuid, \{ key: WILD_SHAPE_KEY, spellId: spell\.id, label \}\);\s*try \{\s*await helpers\(\)\.resolveAction\(actor, SHIFTING_ACTION, \{ invokedSkillKey: "meditation" \}\);/.test(pre)
    && /return \{ handled: true, result: true \};/.test(pre));
  const cast = auto.slice(auto.indexOf("async function castWildShape("), auto.indexOf("export async function onActionResolvedB3("));
  ok("4.7 the form is the Druid's own spell, copied at the check's AP and cast once", /const data = wildShapeCopy\(spell\.toObject\(\), result\.ap\);\s*const cast = await h\.castInnateOnce\(actor, data, \{\}\);/.test(cast));
  ok("4.8 the wait is set only once the form stands, from that cast", /if \(!inPolymorphForm\(grantedTraits\(actor\)\)\) return \[h\.line\(/.test(cast)
    && /await setWait\(actor, WILD_SHAPE_KEY, result\.wait, polymorphCastId\(actor\.effects\)\);/.test(cast));
  const res = auto.slice(auto.indexOf("export async function onActionResolvedB3("), auto.indexOf("const ENDING = new Set();"));
  ok("4.9 the result: a Failure or Fumble spends its 2 AP and no daily use; a Fumble locks until preparation",
    /if \(!result\.transforms\) \{\s*await spendAP\(actor, result\.ap\);/.test(res) && /if \(result\.prepLock\) \{\s*await setLock\(actor, pending\.key, \{ prep: true \}\);/.test(res)
    && /"<em>You may try again on a later turn\. No daily use is spent\.<\/em>"/.test(res));
  ok("4.10 …a form taken is cast by castWildShape, spending no Focus use and no daily use",
    /if \(pending\.key === WILD_SHAPE_KEY\) \{\s*const done = await castWildShape\(actor, pending\.spellId, result\);[\s\S]*?return;\s*\}/.test(res)
    && !/spendUse/.test(res.slice(res.indexOf("if (pending.key === WILD_SHAPE_KEY) {"), res.indexOf("const done = pending.key === \"animalShift\""))));
  ok("4.11 the wait begins when the form is gone", /if \(\(actor\.getFlag\?\.\(MODULE_ID, SHIFT_WAIT_FLAG\) \?\? \{\}\)\[WILD_SHAPE_KEY\] && !inPolymorphForm\(grantedTraits\(actor\)\)\) await shiftEnded\(actor, WILD_SHAPE_KEY\);/.test(auto));
  ok("4.12 daily preparation lifts a Fumble's lock (shared with the Beastwalker)", JSON.stringify(R.locksAfterPreparation({ wildShape: { prep: true }, animalShift: { until: 9 } })) === JSON.stringify({ animalShift: { until: 9 } }));
  ok("4.13 the Shifting action says it serves Wild Shape too", /or casting a Wild Shape form with the Shifting & Druids option on/.test(R.SHIFTING_ACTION.requirements));

  /* 5. the wiring */
  ok("5.1 the prelude is registered", /api\.registerCastPrelude\("eos-shifting-druids", druidShiftingPrelude, moduleId\);/.test(d.wiring.reg)
    && /import \{ SHIFTING_ACTION, BLOCK3_AUTOMATIONS, druidShiftingPrelude \} from "\.\/block3-automations\.mjs";/.test(d.wiring.reg));
  ok("5.2 the setting is registered at init", /Hooks\.once\("init", \(\) => \{ registerBlock2Settings\(\); registerB3Settings\(\); \}\);/.test(d.wiring.script));
  const v = String(d.wiring.manifest.version).split(".").map(Number);
  ok("5.3 the module is 0.21.0 or later", v[0] > 0 || v[1] > 21 || (v[1] === 21 && v[2] >= 0), d.wiring.manifest.version);

  return { checks, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, failures } = await runChecks(await loadData());
  if (failures.length) { console.log(`verify-druid-shifting: FAILED ${failures.length} of ${checks}\n  ${failures.join("\n  ")}`); process.exit(1); }
  console.log(`verify-druid-shifting: OK — ${checks} checks.`);
}
