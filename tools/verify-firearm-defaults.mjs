#!/usr/bin/env node
/**
 * verify-firearm-defaults (0.21.2) — Graham, 12 December 2026: "any basic
 * action that involves firearms should be hidden by default and only show if
 * the character selects it to."
 *
 * The four firearm basic actions carry `hiddenByDefault: true`; every other
 * basic action this module registers does not. Runs without the book.
 */
import { ACTIONS_10B } from "../module/block10b-automations.mjs";
import { ADAPTIVE_ACTION } from "../module/block10a-automations.mjs";
import { BASIC_ACTIONS as B6 } from "../module/basic-actions.mjs";

let checks = 0;
const failures = [];
const ok = (label, cond, detail = "") => { checks += 1; if (!cond) failures.push(`${label}${detail ? ` — ${detail}` : ""}`); };

const FIREARM = ["eosClearJam", "eosCycleAction", "eosScatterShot", "eosFirearmRepaired"];
for (const key of FIREARM) {
  const a = ACTIONS_10B.find((x) => x.key === key);
  ok(`F1 ${key} is registered`, Boolean(a));
  ok(`F2 ${key} is hidden by default`, a?.hiddenByDefault === true);
}
ok("F3 the four are all of Block 10b's actions", ACTIONS_10B.length === FIREARM.length);
ok("F4 Change Damage Type (Adaptive) is not a firearm action: shown", ADAPTIVE_ACTION.hiddenByDefault !== true);
for (const a of B6 ?? []) ok(`F5 ${a.key} (not a firearm action) is shown`, a.hiddenByDefault !== true);

if (failures.length) {
  process.stdout.write(`verify-firearm-defaults: ${failures.length} of ${checks} FAILED\n${failures.map((f) => `  ✗ ${f}`).join("\n")}\n`);
  process.exit(1);
}
process.stdout.write(`verify-firearm-defaults: OK — ${checks} checks.\n`);
