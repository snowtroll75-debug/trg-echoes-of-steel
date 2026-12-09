/**
 * Echoes of Steel — Block 11b: Chapter 8's twelve specific items.
 *
 * Most of what they do is the core's and Block 11a's, read off the item as
 * built (tools/content/block11b.mjs): a quality, a material, a rune line and
 * the page's own figures. Through TRG Prime 3.721.32:
 *   innate spells    the core's Spell Effect rune, every one a specific item
 *                    prints and a specific shield's too (R-0088);
 *   the runes        the core's (Potency, Shadow, Ghost Touch, Life Stealing)
 *                    and Block 11a's (Striding, Stoneguard, Toxic, Binding,
 *                    Echoing Strikes, Guardian, Spellshot, Feral Fury).
 *
 * What is left is here:
 *   Grounded Greaves  "Activate Command (1 AP); Frequency 3/day. Whilst you
 *                     are stood on a solid surface, all attempts to knock you
 *                     prone are made at disadvantage for 10 minutes." A granted
 *                     ability with a Use button, and the core's defender's
 *                     disadvantage row (`defenceDC`, kind "disadvantage")
 *                     against a Trip;
 *   Luminous Aegis    "Activate Reaction; Trigger The wearer is the target of
 *                     an unwelcome spell; Frequency 1/minute. The armour grants
 *                     the wearer the effects of a Spell Turning spell." The
 *                     core's `spellTurning` ward, standing while the armour is
 *                     worn and resting for a minute once its reaction is spent;
 *   Echo Edge         "Spell Adder +1 (special)": the core's rating on the
 *                     item (`flags.trg-prime.spellAdder`), kept while it is held;
 *   Cyclone Shield    Shape of the Elemental "(air)": the granted spell keeps
 *                     its air form only (Graham, 8 December 2026).
 *
 * READINGS (said in the release notes): the Aegis's ward is cast at the
 * spell's own PP 14; "attempts to knock you prone" are Trips; the Greaves'
 * ability and the items' spells come and go with the item being worn, as the
 * core's own rune-granted spells do.
 */
import { B6_SHARED } from "./block6-automations.mjs";

const SYSTEM_ID = "trg-prime";
const MODULE_ID = "trg-echoes-of-steel";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);
const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const now = () => whole(globalThis.game?.time?.worldTime);
const itemsOf = (actor) => Array.from(actor?.items ?? []);

/* ------------------------------------------------------------------ */
/* The rules, as figures (pure)                                         */
/* ------------------------------------------------------------------ */

export const b11bOf = (item) => item?.flags?.[MODULE_ID]?.b11b ?? null;
/** The creature's item of this kind while it is worn or held, or null. */
export const wornSpecific = (items, kind) => Array.from(items ?? []).find((i) => b11bOf(i)?.kind === kind && i.system?.equipped === true) ?? null;

/** Grounded Greaves: "Command (1 AP); Frequency 3/day … for 10 minutes." */
export const GREAVES = Object.freeze({ name: "Grounded Greaves (Command)", effect: "Grounded Greaves: grounded", ap: 1, uses: 3, seconds: 600 });
/** "All attempts to knock you prone are made at disadvantage": the core's defender's row, against a Trip. */
export const greavesRows = () => [{ kind: "disadvantage", label: "Grounded Greaves", scope: "an attempt to knock you Prone, whilst you stand on a solid surface", when: { actions: ["tripAttack"] } }];
/** May the Command be given? "" or why not. */
export function greavesRefusal({ worn = false, usesLeft = 0, inCombat = false, ap = 0 } = {}) {
  if (!worn) return "Grounded Greaves: the greaves must be worn.";
  if (!(usesLeft > 0)) return "Grounded Greaves: no use left today (3/day).";
  if (inCombat && whole(ap) < GREAVES.ap) return "Grounded Greaves: the Command costs 1 AP.";
  return "";
}
/** The ability the greaves lend their wearer. */
export function greavesAbility(img = "icons/svg/anchor.svg") {
  return {
    name: GREAVES.name, type: "ability", img,
    system: {
      description: "<p><strong>Activate</strong> Command (1 AP); <strong>Frequency</strong> 3/day.</p><p>Whilst you are stood on a solid surface, all attempts to knock you prone are made at disadvantage for 10 minutes.</p><p><em>Lent by the Grounded Greaves while you wear them. Press Use: for 10 minutes a Trip against you is rolled at disadvantage.</em></p>",
      category: "Racial", traits: "Alteration, Invested", usesPerDay: String(GREAVES.uses), bonusUses: 0, usesValue: GREAVES.uses, sourceRace: "", sourceClass: ""
    },
    flags: { [MODULE_ID]: { b11bGrant: "groundedGreaves" } }
  };
}

/** Luminous Aegis: Spell Turning (PP 14, the spell's own cost), "Frequency 1/minute". */
export const AEGIS = Object.freeze({ label: "Luminous Aegis", pp: 14, restSeconds: 60, clock: "eos:luminous-aegis", effect: "Luminous Aegis: Spell Turning (a reaction, when a spell targets you)" });
/** The ward as the core's casting reads it. */
export const aegisWard = () => ({ label: AEGIS.label, pp: AEGIS.pp });
/** Was this check the Aegis's counteract? The core labels it "<ward> — counteract <spell>". */
export const aegisCounteract = (check = {}) => lower(check?.type) === "spellcraft" && String(check?.label ?? "").startsWith(`${AEGIS.label} — counteract `);

/** The effects a creature's worn specific items stand on it, by key. */
export function wornEffects11b({ aegis = false, aegisResting = false } = {}) {
  const out = {};
  if (aegis && !aegisResting) out.aegis = { name: AEGIS.effect, system: { spellTurning: aegisWard() }, img: "icons/svg/mage-shield.svg" };
  return out;
}

/** Echo Edge: the Spell Adder the item should be rated at now (0 for none). */
export const spellAdderWanted = (item) => (item?.system?.equipped === true ? Math.max(0, whole(b11bOf(item)?.spellAdder)) : 0);

/** Shape of the Elemental "(air)": the air form alone. Null when there is nothing to trim. */
export function airFormOnly(apOptions) {
  const list = Array.isArray(apOptions) ? apOptions : [];
  const air = list.filter((o) => /^air\b/i.test(String(o?.label ?? "").trim()));
  return air.length && air.length < list.length ? air : null;
}
/** Is this a spell the Cyclone Shield lent, whose forms are to be trimmed? */
export function cycloneElemental(spell, items) {
  if (spell?.type !== "spell" || lower(spell.name) !== "shape of the elemental") return false;
  const from = spell.flags?.[SYSTEM_ID]?.spellEffectRune?.itemId;
  return Boolean(from) && Array.from(items ?? []).some((i) => (i.id ?? i._id) === from && b11bOf(i)?.kind === "cycloneShield");
}

/* ------------------------------------------------------------------ */
/* Foundry                                                              */
/* ------------------------------------------------------------------ */

const inCombat = (actor) => { const c = globalThis.game?.combat; return Boolean(c?.started && Array.from(c.combatants ?? []).some((x) => x.actor === actor || x.actorId === actor?.id)); };
function timed(seconds) {
  const combat = globalThis.game?.combat;
  return { module: {}, system: { spellEffect: true, spellEffectEnd: now() + seconds, ...(combat?.started ? { conditionExpiresRound: whole(combat.round) + Math.max(1, Math.ceil(seconds / 6)) } : {}) } };
}
function effect11b(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID].block11b = true;
  return e;
}

/** Grounded Greaves' Command. */
async function useGroundedGreaves(actor, item) {
  const greaves = wornSpecific(itemsOf(actor), "groundedGreaves");
  const fighting = inCombat(actor);
  const ap = whole(actor.system?.resources?.ap?.value);
  const refused = greavesRefusal({ worn: Boolean(greaves), usesLeft: S().usesLeft(item), inCombat: fighting, ap });
  if (refused) return warn(refused);
  if (fighting) await actor.update({ "system.resources.ap.value": ap - GREAVES.ap });
  await S().spendUse(item);
  const old = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.groundedGreaves);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old.map((e) => e.id));
  await actor.createEmbeddedDocuments("ActiveEffect", [effect11b(GREAVES.effect, { system: { defenceDC: greavesRows() }, module: { groundedGreaves: true }, expiry: timed(GREAVES.seconds), img: greaves.img || "icons/svg/anchor.svg" })]);
  await card(actor, "Grounded Greaves", ["Command (1 AP): for 10 minutes, whilst you stand on a solid surface, all attempts to knock you prone are made at disadvantage.", "<em>A Trip against you is rolled at disadvantage. 3/day.</em>"]);
  return true;
}

export const BLOCK11B_AUTOMATIONS = Object.freeze({
  [GREAVES.name]: { hint: "Grounded Greaves: for 10 minutes, attempts to knock you prone are at disadvantage (1 AP, 3/day).", use: useGroundedGreaves }
});

const SYNCING = new Set();
/** Keep what a creature's specific items lend it in step with what it wears. Run for whoever answers for the creature. */
export async function syncWornB11b(actor) {
  if (!actor || actor.documentName !== "Actor" || !S().forMe(actor) || SYNCING.has(actor.uuid)) return;
  const items = itemsOf(actor);
  const mine = items.some((i) => b11bOf(i)) || items.some((i) => i.flags?.[MODULE_ID]?.b11bGrant) || Array.from(actor.effects ?? []).some((e) => e.flags?.[MODULE_ID]?.b11bWorn);
  if (!mine) return;
  SYNCING.add(actor.uuid);
  try {
    // The Aegis's ward.
    const aegis = wornSpecific(items, "luminousAegis");
    const resting = aegis ? Boolean(await h().temporaryImmunityRefusal(actor, AEGIS.clock)) : false;
    const want = wornEffects11b({ aegis: Boolean(aegis), aegisResting: resting });
    const have = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.b11bWorn);
    const drop = have.filter((e) => want[e.flags[MODULE_ID].b11bWorn]?.name !== e.name).map((e) => e.id);
    const kept = new Set(have.filter((e) => !drop.includes(e.id)).map((e) => e.flags[MODULE_ID].b11bWorn));
    const make = Object.entries(want).filter(([key]) => !kept.has(key)).map(([key, spec]) => effect11b(spec.name, { ...spec, module: { b11bWorn: key } }));
    if (drop.length) await actor.deleteEmbeddedDocuments("ActiveEffect", drop);
    if (make.length) await actor.createEmbeddedDocuments("ActiveEffect", make);
    // The Greaves' ability.
    const greaves = wornSpecific(items, "groundedGreaves");
    const lent = items.filter((i) => i.flags?.[MODULE_ID]?.b11bGrant === "groundedGreaves");
    if (greaves && !lent.length) await actor.createEmbeddedDocuments("Item", [greavesAbility(greaves.img)]);
    if (!greaves && lent.length) await actor.deleteEmbeddedDocuments("Item", lent.map((i) => i.id));
    if (greaves && lent.length > 1) await actor.deleteEmbeddedDocuments("Item", lent.slice(1).map((i) => i.id));
    // Echo Edge's Spell Adder.
    for (const item of items) {
      if (!b11bOf(item)?.spellAdder) continue;
      const wanted = spellAdderWanted(item);
      const rated = whole(item.flags?.[SYSTEM_ID]?.spellAdder);
      if (wanted === rated) continue;
      if (wanted > 0) await item.update({ [`flags.${SYSTEM_ID}.spellAdder`]: wanted });
      else await item.update({ [`flags.${SYSTEM_ID}.-=spellAdder`]: null });
    }
  } finally { SYNCING.delete(actor.uuid); }
}

/** createItem / updateItem / deleteItem. */
export async function onItemChangedB11b(item) {
  const actor = item?.parent;
  if (actor?.documentName !== "Actor") return;
  // The Cyclone Shield's Shape of the Elemental arrives with four forms: it keeps the air form.
  if (item.type === "spell" && S().forMe(actor) && cycloneElemental(item, itemsOf(actor)) && actor.items?.get?.(item.id)) {
    const air = airFormOnly(item.system?.apOptions);
    if (air) await item.update({ "system.apOptions": air });
    return;
  }
  if (["armour", "shield", "weapon"].includes(item.type) && b11bOf(item)) await syncWornB11b(actor);
}

/** createChatMessage: the Aegis's counteract check was rolled, so its reaction is spent and the ward rests for a minute. */
export async function onChatMessageB11b(message) {
  const check = message?.flags?.[SYSTEM_ID]?.check;
  if (!aegisCounteract(check)) return;
  const actor = globalThis.ChatMessage?.getSpeakerActor?.(message.speaker) ?? null;
  if (!actor || !S().forMe(actor) || !wornSpecific(itemsOf(actor), "luminousAegis")) return;
  await h().grantTemporaryImmunity(actor, AEGIS.clock, AEGIS.restSeconds);
  await syncWornB11b(actor);
  await card(actor, AEGIS.label, ["The armour's Spell Turning has answered. <em>It may answer again in 1 minute.</em>"]);
}

/** updateWorldTime: a resting ward comes back when its minute is up. */
export async function onWorldTimeB11b() {
  const seen = new Set();
  const actors = [...Array.from(globalThis.canvas?.tokens?.placeables ?? []).map((t) => t.actor), ...Array.from(globalThis.game?.actors ?? [])];
  for (const actor of actors) {
    if (!actor || seen.has(actor.uuid)) continue;
    seen.add(actor.uuid);
    if (!wornSpecific(itemsOf(actor), "luminousAegis")) continue;
    if (Array.from(actor.effects ?? []).some((e) => e.flags?.[MODULE_ID]?.b11bWorn === "aegis")) continue;
    await syncWornB11b(actor);
  }
}
