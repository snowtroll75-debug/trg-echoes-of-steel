#!/usr/bin/env node
/** verify-worn-armour — Pain Resistance and Unhindered Motion go by the penalty as worn (0.22.12). Needs no book text. */
import fs from "node:fs";
import { hinderedByArmour } from "../module/block3-automations.mjs";
const armour = { type: "armour", system: { equipped: true, penalty: -1 } };
const who = (acp) => ({ items: [armour], system: { combat: { acp } } });
const bad = [];
const is = (label, got, want) => { if (got !== want) bad.push(label); };
is("Lightweight Full Leather: printed -1, worn 0", hinderedByArmour(who({ total: 0, armour: 0 })), false);
is("a shield's penalty is not armour's", hinderedByArmour(who({ total: 2, armour: 0 })), false);
is("armour that hinders", hinderedByArmour(who({ total: 1, armour: 1 })), true);
is("an older core: the printed figure", hinderedByArmour(who({ total: 0 })), true);
is("nobody", hinderedByArmour(null), false);
if (!/const acp = hinderedByArmour\(actor\);/.test(fs.readFileSync(new URL("../module/block3-automations.mjs", import.meta.url), "utf8"))) bad.push("reconcileB3 does not ask it");
if (bad.length) { console.log(`verify-worn-armour: FAILED: ${bad.join("; ")}`); process.exit(1); }
console.log("verify-worn-armour: 6 checks — all green.");
