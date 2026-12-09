/**
 * Three racial feats grant a core spell with a change (Graham, 4 December 2026, R6-Q6: "Yes" to module copies):
 * Celestial Resonance's Cure (the 3 AP option only, verbal only), Rockbinder's Entangle (creatures touching the
 * ground, grasping stones and earth) and Sand Veil's Concealing Terrain (yourself only, in a desert). The core
 * spells' data are copied here, never retyped; block6.mjs makes each copy from them, and tools/verify-block6.mjs
 * checks the copy against the core on every run.
 *
 *   TRG_PRIME_ROOT=<core clone> node tools/content/extract-core-block6.mjs
 */
import { writeFileSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ClassicLevel } from "classic-level";

const here = dirname(fileURLToPath(import.meta.url));
export const BLOCK6_CORE_SPELLS = Object.freeze(["Cure", "Entangle", "Concealing Terrain"]);

/** The named spells as the core's spells pack holds them (read from a copy, so the core's LevelDB is never opened). */
export async function coreSpells(root, names = BLOCK6_CORE_SPELLS) {
  const scratch = mkdtempSync(join(tmpdir(), "eos-b6-"));
  const copy = join(scratch, "spells");
  cpSync(resolve(root, "packs/spells"), copy, { recursive: true });
  const db = new ClassicLevel(copy, { valueEncoding: "json" });
  const out = {};
  try {
    for await (const [key, value] of db.iterator()) {
      if (!key.startsWith("!items!") || !names.includes(value?.name)) continue;
      out[value.name] = { name: value.name, img: value.img, system: value.system };
    }
  } finally {
    await db.close();
    rmSync(scratch, { recursive: true, force: true });
  }
  for (const n of names) if (!out[n]) throw new Error(`The core has no spell "${n}".`);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.env.TRG_PRIME_ROOT;
  if (!root) { console.error("Set TRG_PRIME_ROOT to the TRG Prime clone."); process.exit(2); }
  const spells = await coreSpells(root);
  const out = resolve(here, "core-spells-block6.json");
  writeFileSync(out, JSON.stringify(spells, null, 1) + "\n");
  console.log(`wrote ${out}`);
}
