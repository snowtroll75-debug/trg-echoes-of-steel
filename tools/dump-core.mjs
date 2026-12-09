#!/usr/bin/env node
/**
 * Dump the core's item packs to JSON arrays for the harness (the TRG_PRIME_DUMP folder the verify tools read).
 *
 *   node tools/dump-core.mjs <core root> <out dir>
 *
 * The dump is not part of the module: it is rebuilt from the core's own packs whenever a fresh workspace needs it.
 */
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { createRequire } from "node:module";
const [, , coreRoot, outDir] = process.argv;
if (!coreRoot || !outDir) { console.error("usage: node tools/dump-core.mjs <core root> <out dir>"); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const require = createRequire(import.meta.url);
const { ClassicLevel } = require("classic-level");
for (const name of fs.readdirSync(path.join(coreRoot, "packs")).filter((n) => fs.statSync(path.join(coreRoot, "packs", n)).isDirectory()).sort()) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "coredump-"));
  fs.cpSync(path.join(coreRoot, "packs", name), tmp, { recursive: true });
  const db = new ClassicLevel(tmp, { valueEncoding: "json" });
  const docs = [];
  for await (const [key, value] of db.iterator()) if (key.startsWith("!items!") && !key.includes(".")) docs.push(value);
  await db.close();
  docs.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(docs));
  console.log(name, docs.length);
}
