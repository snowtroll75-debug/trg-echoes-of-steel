/**
 * Echoes of Steel — Block 1 automation the packs cannot declare.
 *
 * COMBAT HARDENED (Drazhkarin): "+1 racial bonus to DB when wearing medium
 * or heavy armour." The core's statBonuses rows know "unarmoured" but not
 * "in medium or heavy armour", so the ability's row sits on an effect that
 * this file switches on and off as armour is equipped. No core change.
 *
 * RACIAL HIT POINTS PER LEVEL (Mithgarim; Graham's ruling of 30 November
 * 2026). The core has racial Power Points per level but no Hit Point
 * equivalent: `hp.other` is a flat figure. The race's effect carries the
 * figure, and this file keeps it at 1 x level as the level changes.
 */
const SYSTEM_ID = "trg-prime";
const HEAVY_ENOUGH = new Set(["medium", "heavy"]);

/** PURE: does this list of items include equipped Medium or Heavy armour? */
export function wearsMediumOrHeavy(items = []) {
  return Array.from(items ?? []).some((i) => i?.type === "armour" && i.system?.equipped
    && HEAVY_ENOUGH.has(String(i.system?.category ?? "").trim().toLowerCase()));
}

/** PURE: what the Combat Hardened effect's `disabled` should be, or null when the actor has none. */
export function combatHardenedState(items = []) {
  const ability = Array.from(items ?? []).find((i) => i?.type === "ability" && i.flags?.[SYSTEM_ID]?.eosCombatHardened);
  if (!ability) return null;
  const effect = Array.from(ability.effects ?? []).find((e) => e?.flags?.[SYSTEM_ID]?.eosCombatHardenedRow);
  if (!effect) return null;
  return { ability, effect, disabled: !wearsMediumOrHeavy(items) };
}

export async function reconcileCombatHardened(actor) {
  if (!actor?.items) return false;
  const state = combatHardenedState(actor.items);
  if (!state || Boolean(state.effect.disabled) === state.disabled) return false;
  await state.effect.update({ disabled: state.disabled });
  return true;
}

/* ------------------------------------------------------------------ */
/* Racial Hit Points per level (Mithgarim: "Hit Points: +1")            */
/* ------------------------------------------------------------------ */

/** PURE: the Hit Points a per-level racial line gives at a level (never less than 1st). */
export function racialHitPoints(perLevel, level) {
  const per = Number(perLevel) || 0;
  const lvl = Math.max(1, Math.floor(Number(level) || 0));
  return per * lvl;
}

/**
 * PURE: the effect updates needed so every `eosHpPerLevel` effect among
 * these items gives per x level. Each entry is { item, effect, changes }.
 */
export function racialHitPointUpdates(items = [], level = 1) {
  const out = [];
  for (const item of Array.from(items ?? [])) {
    for (const effect of Array.from(item?.effects ?? [])) {
      const per = Number(effect?.flags?.[SYSTEM_ID]?.eosHpPerLevel);
      if (!Number.isFinite(per) || !per) continue;
      const want = String(racialHitPoints(per, level));
      const changes = (typeof effect.toObject === "function" ? effect.toObject().changes : effect.changes) ?? [];
      if (changes.every((c) => c.key !== "system.resources.hp.other" || String(c.value) === want)) continue;
      out.push({ item, effect, changes: changes.map((c) => (c.key === "system.resources.hp.other" ? { ...c, value: want } : c)) });
    }
  }
  return out;
}

export async function reconcileRacialHitPoints(actor) {
  if (!actor?.items) return false;
  const updates = racialHitPointUpdates(actor.items, actor.system?.identity?.level ?? 1);
  for (const u of updates) await u.effect.update({ changes: u.changes });
  return updates.length > 0;
}

const concernsLevel = (item) => item?.parent?.documentName === "Actor" && (item.type === "class" || item.type === "race");

const concerns = (item) => item?.parent?.documentName === "Actor"
  && (item.type === "armour" || Boolean(item.flags?.[SYSTEM_ID]?.eosCombatHardened));

/** createItem / updateItem / deleteItem: the client that made the change brings the effect into step. */
export async function onItemChangedB1(item, userId) {
  if (userId !== game.user?.id) return;
  if (concerns(item)) await reconcileCombatHardened(item.parent);
  if (concernsLevel(item)) await reconcileRacialHitPoints(item.parent);
}

/**
 * updateActor: a character's level is derived from its XP (found live,
 * 0.1.1: the class item carries no level), so a change of XP is when a
 * per-level racial Hit Point line may need to move.
 */
export async function onActorUpdatedB1(actor, changes, userId) {
  if (userId !== game.user?.id) return;
  if (changes?.system?.identity?.xp === undefined) return;
  await reconcileRacialHitPoints(actor);
}

/** At ready, the active GM brings every character into step once. */
/* ------------------------------------------------------------------ */
/* The pooled Speed key (0.21.1; Graham, 11 December 2026)              */
/* ------------------------------------------------------------------ */

/**
 * Until 0.21.1 the five races and the Aelori heritage wrote Speed to the
 * bare `system.combat.movement.land`. Since TRG Prime 3.412.0 a Speed is a
 * pool at `…land.base`, and an override of the bare node replaces the whole
 * pool, discarding its status, item, circumstance and other bonuses. The
 * core moves bare keys only when Migrate World runs, so a character given
 * one of these items since keeps it. PURE: the corrected changes of one
 * effect, or null when it has none to move.
 */
const BARE_SPEED = /^system\.combat\.movement\.(land|fly|swim|climb|burrow)$/;
export function pooledSpeedChanges(changes = []) {
  const list = Array.from(changes ?? []);
  if (!list.some((c) => BARE_SPEED.test(String(c?.key ?? "")))) return null;
  return list.map((c) => (BARE_SPEED.test(String(c?.key ?? "")) ? { ...c, key: `${c.key}.base` } : c));
}

/** This module's own items only: an item whose source is Echoes of Steel. */
export async function repairSpeedKeys(actor) {
  let moved = 0;
  for (const item of actor?.items ?? []) {
    if (String(item.system?.source ?? "") !== "Echoes of Steel") continue;
    const updates = [];
    for (const effect of item.effects ?? []) {
      const next = pooledSpeedChanges(effect._source?.changes ?? effect.changes);
      if (next) updates.push({ _id: effect.id, changes: next });
    }
    if (updates.length) { await item.updateEmbeddedDocuments("ActiveEffect", updates, { diff: false }); moved += updates.length; }
  }
  return moved;
}

/* ------------------------------------------------------------------ */
/* The specialist skill's pick list (0.22.3; Graham, 28 December 2026)  */
/* ------------------------------------------------------------------ */

/** The skills the book lets each heritage choose from, as the pack's heritages carry them. */
export const HERITAGE_SPECIALISTS = Object.freeze({
  Numari: Object.freeze(["Legal Lore", "Theology", "Warfare"]),
  Undgar: Object.freeze(["Theology", "Warfare"])
});

/** PURE: the list a character's heritage was made without, or null when it has one or needs none. */
export function missingSpecialistList(item) {
  if (item?.type !== "heritage" || String(item.system?.source ?? "") !== "Echoes of Steel") return null;
  const choice = item.flags?.[SYSTEM_ID]?.specialistChoice;
  const names = HERITAGE_SPECIALISTS[item.name];
  if (!names || !choice || Array.isArray(choice.from)) return null;
  return [...names];
}

export async function repairSpecialistLists(actor) {
  for (const item of actor?.items ?? []) {
    const from = missingSpecialistList(item);
    if (from) await item.update({ [`flags.${SYSTEM_ID}.specialistChoice.from`]: from });
  }
}

export async function reconcileAllB1() {
  const both = async (actor) => { await repairSpeedKeys(actor); await repairSpecialistLists(actor); await reconcileCombatHardened(actor); await reconcileRacialHitPoints(actor); };
  for (const actor of game.actors ?? []) await both(actor);
  for (const scene of game.scenes ?? []) for (const token of scene.tokens ?? []) if (!token.actorLink && token.actor) await both(token.actor);
}
