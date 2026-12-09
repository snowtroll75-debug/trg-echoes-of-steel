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
export async function reconcileAllB1() {
  const both = async (actor) => { await reconcileCombatHardened(actor); await reconcileRacialHitPoints(actor); };
  for (const actor of game.actors ?? []) await both(actor);
  for (const scene of game.scenes ?? []) for (const token of scene.tokens ?? []) if (!token.actorLink && token.actor) await both(token.actor);
}
