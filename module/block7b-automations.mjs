/**
 * Echoes of Steel — Block 7b: the class feats of the core's archetypes
 * (Aegis, Armour Master, Cavalier, Vanguard, Archer) and Strongbow.
 *
 * AS RULED BY GRAHAM, 4 December 2026 (ECHOES_OF_STEEL_RULINGS_2026-12-04_BLOCK7.md,
 * "Block 7b"). On TRG Prime 3.721.16's openings: the mounted AP pool (D51),
 * the armour amendment (D52), the shield's rise (D53), forbidden actions
 * (D54), CR against melee (D55), defence rows by mode (D56), a one-attack
 * effect for melee (D57), the challenge's opportunity (D58), Shield Block for
 * an ally (D59), Strongbow's Strength (D60) and the moved critical (D61).
 *
 * Pure functions first (tested by tools/verify-block7b.mjs), then the
 * Foundry-facing parts.
 */
import { B6_SHARED } from "./block6-automations.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
const FLAG7B = "block7b";

const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);

/* ------------------------------------------------------------------ */
/* Pure                                                                 */
/* ------------------------------------------------------------------ */

/** The feats whose printed prerequisite the core cannot read. */
export const GATED_FEATS_7B = Object.freeze(["Strongbow"]);

/** Why a character may not take a gated feat, or null. Strongbow: Weapon Focus (Bow). */
export function eligibilityReason7b(featName, { weaponFocusGroups = [] } = {}) {
  if (lower(featName) === "strongbow") return weaponFocusGroups.map(lower).includes("bow") ? null : "it needs Weapon Focus (Bow)";
  return null;
}

/** Encircled Guard: +1 dodge with two enemies in reach, +2 with four; none while Flat-Footed. */
export function encircledBonus(enemies, flatFooted = false) {
  if (flatFooted) return 0;
  const n = whole(enemies);
  return n >= 4 ? 2 : n >= 2 ? 1 : 0;
}

/** Reactive Bash: the attack missed (below the DB) but would have hit without the shield's bonus. */
export function missedByShield(total, db, shieldDB) {
  const t = Number(total), d = Number(db), s = whole(shieldDB);
  if (!Number.isFinite(t) || !Number.isFinite(d) || s <= 0) return false;
  return t < d && t >= d - s;
}

/** Plate Rebound's damage: Strength, at least 1. */
export const plateReboundDamage = (strength) => Math.max(1, whole(strength));

/** Hardened by Experience: the Speed given back, up to 5 of the armour's penalty. */
export const hardenedSpeedBack = (armourPenalty) => Math.min(5, Math.abs(whole(armourPenalty)));

/** Eye of the Storm: the multiple attack penalty 2 less on each Strike after the first. */
export const eyeOfTheStormBonus = (index) => (whole(index) > 0 ? 2 : 0);

/** Fortress Advance's cover: Standard (+4) with a heavy or tower shield, otherwise Lesser (+2). */
export const fortressCover = (shieldCategories = []) => (shieldCategories.map(lower).some((c) => c === "heavy" || c === "tower") ? 4 : 2);

/** The physical damage types: Steelshroud Vitality's guard holds against them only. */
export const PHYSICAL_TYPES = Object.freeze(["bludgeoning", "piercing", "slashing"]);
export const NON_PHYSICAL_TYPES = Object.freeze(["acid", "cold", "electricity", "fire", "sonic", "force", "essence", "poison", "mental", "positive", "negative", "radiant", "necrotic", "bleed", "untyped"]);

/** Weight Behind the Blow and the Vanguard feats: a two-handed melee weapon (hands from the core's own rule). */
export const twoHandedMelee = (weapon, hands) => Boolean(weapon) && lower(weapon.system?.attackMode ?? "melee") !== "missile" && lower(weapon.system?.attackMode) !== "ranged" && whole(hands) === 2;

/** Crushing Leverage: does the weapon have the trait, or the Vanguard trait chosen today? */
export function hasLeverageTrait(weapon, action, vanguardTraits = []) {
  const want = lower(action) === "disarmattack" ? "disarm" : lower(action) === "shoveattack" ? "shove" : "";
  if (!want) return false;
  const own = String(weapon?.system?.traits ?? "").split(/,\s*/).map((t) => lower(t).split(/\s+/)[0]);
  return own.includes(want) || vanguardTraits.map(lower).some((t) => t.startsWith(want));
}

/** Forceful Shot: a bow weapon. */
export const isBow = (weapon) => lower(weapon?.system?.group) === "bow";

/** Knight's Challenge: the challenger's rows against the marked creature. */
export function challengerRows(targetUuid) {
  return [
    { kind: "modifier", value: 1, type: "luck", label: "Knight's Challenge", scope: "Against the creature you challenged", auto: true, when: { checkTypes: ["attack"], targetUuids: [targetUuid] } },
    { kind: "modifier", value: 1, type: "luck", label: "Knight's Challenge", scope: "Against the creature you challenged", auto: true, when: { checkTypes: ["damage"], targetUuids: [targetUuid] } }
  ];
}
/** Knight's Challenge: the marked creature's row against anyone else. */
export function markedRows(challengerUuid) {
  return [{ kind: "modifier", value: -2, type: "luck", label: "Knight's Challenge (marked)", scope: "Attacking anyone but the knight who challenged you", auto: true, when: { checkTypes: ["attack"], not: { targetUuids: [challengerUuid] } } }];
}

/** Legendary Defender: the free square beside the ally nearest the defender, in grid units ({x, y} of a top-left square). */
export function squareBeside(ally, defender, occupied = []) {
  const taken = new Set(occupied.map((s) => `${s.x},${s.y}`));
  const w = Math.max(1, whole(ally.w) || 1), hgt = Math.max(1, whole(ally.h) || 1);
  let best = null;
  for (let x = ally.x - 1; x <= ally.x + w; x += 1) {
    for (let y = ally.y - 1; y <= ally.y + hgt; y += 1) {
      const inside = x >= ally.x && x < ally.x + w && y >= ally.y && y < ally.y + hgt;
      if (inside || taken.has(`${x},${y}`)) continue;
      const d = Math.max(Math.abs(x - defender.x), Math.abs(y - defender.y));
      const e = (x - defender.x) ** 2 + (y - defender.y) ** 2;
      if (!best || d < best.d || (d === best.d && e < best.e)) best = { x, y, d, e };
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

/** Knight's Rally: a save against Fear or Morale. */
export const fearOrMorale = (traits) => /\b(fear|morale)\b/i.test(String(traits ?? ""));

/** The stance effects the module reads (the core's names). */
export const DEFENSIVE_STANCES = Object.freeze({ "fight defensively": "fightDefensively", "full defence": "fullDefence" });

/* ------------------------------------------------------------------ */
/* Foundry                                                              */
/* ------------------------------------------------------------------ */

const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const featOf = (actor, name) => B6_SHARED.featOf(actor, name);
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);

function effect7b(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID][FLAG7B] = true;
  return e;
}
const targetsOf = () => Array.from(globalThis.game?.user?.targets ?? []).map((t) => t.actor).filter(Boolean);
const levelDC = (actor) => h().levelDC(whole(actor?.system?.identity?.level));
const inCombat = (actor) => Boolean(globalThis.game?.combat?.started && Array.from(globalThis.game.combat.combatants ?? []).some((c) => c.actor === actor || c.actorId === actor?.id));
const equipped = (actor, type) => Array.from(actor?.items ?? []).filter((i) => i.type === type && i.system?.equipped);
const shields = (actor) => equipped(actor, "shield");
const armourPieces = (actor) => Array.from(actor?.items ?? []).filter((i) => (i.type === "armour" || i.type === "armor") && i.system?.equipped);
const bodyArmour = (actor) => armourPieces(actor).filter((i) => ["light", "medium", "heavy"].includes(lower(i.system?.category)));
const wearsCategory = (actor, cats) => bodyArmour(actor).some((i) => cats.includes(lower(i.system?.category)));
const flatFooted = (actor) => Boolean(actor?.hasCondition?.("flatFooted"));
const prone = (actor) => Boolean(actor?.hasCondition?.("prone"));
const mine = (actor, key) => Array.from(actor?.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.[key]);
const sizeOf = (actor) => actor?.system?.identity?.size ?? "medium";

let HELD = null;
async function handsFor(actor, item) {
  HELD ??= await S().core("held-items.mjs");
  return HELD.itemRequiredHands(item, sizeOf(actor));
}
async function twoHanders(actor) {
  const out = [];
  for (const w of equipped(actor, "weapon")) if (twoHandedMelee(w, await handsFor(actor, w))) out.push(w);
  return out;
}
const vanguardTraitsToday = (actor) => Array.from(actor?.effects ?? [])
  .map((e) => /^Vanguard(?: \(Adaptive Great Weapon\))?: (.+) today$/.exec(String(e.name ?? ""))?.[1]).filter(Boolean);
async function meleeReachOf(actor, weapons) {
  const reach = Number(actor?.system?.combat?.reach ?? 5) || 5;
  const longer = weapons.some((w) => /\breach\b/i.test(String(w.system?.traits ?? "")) || vanguardTraitsToday(actor).some((t) => /reach/i.test(t)));
  return longer ? Math.max(reach, 10) : reach;
}
async function spendAP(actor, ap) {
  if (!inCombat(actor) || ap <= 0) return true;
  const have = whole(actor.system?.resources?.ap?.value);
  if (have < ap) { warn(`It costs ${ap} AP.`); return false; }
  await actor.update({ "system.resources.ap.value": have - ap });
  return true;
}

/* ---- Use buttons ---- */

async function enterB7bStance(actor, item, stance, { flags = {}, lines = [] } = {}) {
  const entered = await h().enterStance(actor, item ?? featOf(actor, stance), { name: stance, apCost: 1, description: lines.join(" "), flags: { ...flags, [MODULE_ID]: { b7bStance: stance } } });
  if (entered === false) return false;
  await card(actor, stance, lines);
  return true;
}

async function useBulwarkStance(actor, item) {
  if (!shields(actor).length) return warn("Bulwark Stance: equip a shield first.");
  const ward = Boolean(featOf(actor, "Resolute Ward"));
  const lines = ["Your shield's DB +1 and its DR +1.", `Allies ${ward ? "within 10 feet" : "beside you"}: +2 dodge DB while you are not Flat-Footed.`];
  const flags = { shieldBonus: { db: 1, dr: 1, label: "Bulwark Stance" } };
  if (ward) {
    lines.push("Resolute Ward: advantage on saves against Fear and CR 1 for you and those allies; falling Prone ends the stance only if you are still Prone at the end of your next turn.");
    flags.conditionals = [{ kind: "advantage", label: "Resolute Ward", scope: "Saves against Fear", auto: true, when: { checkTypes: ["save"], traits: ["fear"] } }];
    flags.criticalResistanceAgainst = { value: 1, label: "Resolute Ward" };
  }
  return enterB7bStance(actor, item, "Bulwark Stance", { flags, lines });
}

async function useIronwallStance(actor, item) {
  const dr = whole(actor.system?.combat?.armour?.dr);
  if (dr < 4) return warn(`Ironwall Stance: it needs base DR 4 or more from worn armour (yours is ${dr}).`);
  const flags = {
    defenceDC: [
      { dc: "fortitudeDC", value: 4, type: "untyped", label: "Ironwall Stance (Stability)", when: { actions: ["shoveAttack"] } },
      { dc: "fortitudeDC", value: 4, type: "untyped", label: "Ironwall Stance (Stability)", when: { actions: ["tripAttack"] } },
      { dc: "skillDC:acrobatics", value: 4, type: "untyped", label: "Ironwall Stance (Stability)", when: { actions: ["tripAttack"] } }
    ],
    conditionals: [{ kind: "modifier", value: 4, type: "untyped", label: "Ironwall Stance (Stability)", scope: "Checks and saves to resist being moved, shoved or tripped", auto: false, when: { checkTypes: ["save", "skill"] } }],
    forbiddenActions: { actions: ["stride", "tumble"], label: "Ironwall Stance" }
  };
  const ok = await enterB7bStance(actor, item, "Ironwall Stance", { flags, lines: ["Stability: +4 against Shove and Trip (a tick box on your own checks and saves to resist being moved).", "+2 base DR against the first melee attack made against you each round.", "Stride and Tumble are refused while the stance holds."] });
  if (ok) await layIronwallGuard(actor);
  return ok;
}

/** Ironwall's +2 base DR, spent by the next melee Strike against its bearer (D57); laid again each round. */
async function layIronwallGuard(actor) {
  await deleteMine(actor, "ironwallGuard");
  await actor.createEmbeddedDocuments("ActiveEffect", [effect7b("Ironwall Stance: +2 base DR (first melee attack)", {
    changes: [{ key: "system.combat.dr.base", mode: 2, value: "2", priority: 20 }],
    system: { oneAttack: { against: "melee" } }, module: { ironwallGuard: true }, img: "icons/svg/shield.svg"
  })]);
}

async function useValorStance(actor, item) {
  const flags = {
    conditionals: [{ kind: "modifier", value: 1, type: "luck", label: "Valor Stance", scope: "Saves against Mental effects", auto: true, when: { checkTypes: ["save"], traits: ["mental"] } }],
    forbiddenActions: { actions: ["fullDefence", "tumble"], label: "Valor Stance" }
  };
  const ok = await enterB7bStance(actor, item, "Valor Stance", { flags, lines: ["+1 DR; +1 luck to saves against Mental effects.", "Allies beside you: +1 luck DB.", "Full Defence and Tumble are refused while it holds.", "<em>By hand: it ends when you take a second Movement action in a turn.</em>"] });
  if (ok) {
    await actor.createEmbeddedDocuments("ActiveEffect", [effect7b("Valor Stance: +1 DR", { changes: [{ key: "system.combat.dr.base", mode: 2, value: "1", priority: 20 }], module: { valorDR: true }, img: "icons/svg/shield.svg" })]);
  }
  return ok;
}

async function useFortressAdvance(actor) {
  if (!wearsCategory(actor, ["medium", "heavy"])) return warn("Fortress Advance: it needs medium or heavy armour.");
  if (!(await spendAP(actor, 2))) return false;
  const cover = fortressCover(shields(actor).map((s) => s.system?.category));
  await h().armMove(actor, { maxFeet: whole(actor.system?.combat?.movement?.land?.total) || 30, speedKey: "land", provokes: true, note: "Fortress Advance: a Stride." }, "Fortress Advance");
  const until = S().untilStartOfNextTurn(actor);
  await actor.createEmbeddedDocuments("ActiveEffect", [effect7b(`Fortress Advance: ${cover === 4 ? "Standard" : "Lesser"} Cover (+${cover} DB)`, {
    system: { statBonuses: [{ target: "defence", type: "circumstance", value: cover, label: "Fortress Advance" }] }, expiry: until, img: "icons/svg/castle.svg"
  })]);
  await card(actor, "Fortress Advance", [`Stride up to your Speed (drag the token). Until the start of your next turn: ${cover === 4 ? "Standard" : "Lesser"} Cover, +${cover} DB.`, `<em>By hand: allies who follow your path gain ${cover === 4 ? "Lesser Cover (+2 DB)" : "+1 DR"} until the start of their next turn.</em>`]);
  return true;
}

async function useKnightsChallenge(actor) {
  const target = targetsOf().find((a) => a !== actor);
  if (!target) return warn("Knight's Challenge: target the creature you challenge (within 30 feet, able to see or hear you).");
  if (!(await spendAP(actor, 1))) return false;
  await endChallenge(actor);
  const expiry = { module: {}, system: { spellEffect: true, spellEffectEnd: Math.trunc(S().worldTime()) + 60 } };
  await actor.createEmbeddedDocuments("ActiveEffect", [effect7b(`Knight's Challenge: ${target.name}`, {
    conditionals: challengerRows(target.uuid),
    system: { opportunityOnMovement: { label: "Knight's Challenge", damageMode: "normal", targetUuids: [target.uuid], awayOnly: true } },
    module: { knightsChallenge: target.uuid }, expiry, img: "icons/svg/sword.svg"
  })]);
  await h().createEffectsOn(target, [effect7b(`Marked by ${actor.name} (Knight's Challenge)`, { conditionals: markedRows(actor.uuid), module: { markedBy: actor.uuid }, expiry, img: "icons/svg/target.svg" })]);
  await card(actor, "Knight's Challenge", [`${esc(target.name)} is Marked for 1 minute, or until either of you is unconscious or dead.`, "You: +1 luck to attack and damage rolls against it. It: −2 luck to attack rolls against anyone else.", "If it moves away from you willingly, it provokes an attack of opportunity."]);
  return true;
}

/** End this knight's challenge, on both sides. */
async function endChallenge(actor) {
  const old = mine(actor, "knightsChallenge");
  for (const e of old) {
    const marked = await globalThis.fromUuid(e.flags[MODULE_ID].knightsChallenge).catch(() => null);
    const ids = Array.from(marked?.effects ?? []).filter((x) => x.flags?.[MODULE_ID]?.markedBy === actor.uuid).map((x) => x.id);
    if (ids.length && marked?.isOwner) await marked.deleteEmbeddedDocuments("ActiveEffect", ids);
    else if (ids.length) globalThis.game.socket.emit(`module.${MODULE_ID}`, { type: "eosB7bEnd", payload: { uuid: marked.uuid, ids } });
  }
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old.map((e) => e.id));
}

async function useKnightsRally(actor) {
  if (!(await spendAP(actor, 1))) return false;
  const allies = await S().alliesWithin(actor, 30);
  const until = S().untilStartOfNextTurn(actor);
  const rally = (name, speed) => effect7b(name, {
    conditionals: [{ kind: "modifier", value: 1, type: "luck", label: "Knight's Rally", scope: "Attack rolls", auto: true, when: { checkTypes: ["attack"] } }],
    system: { statBonuses: [{ target: "defence", type: "luck", value: 1, label: "Knight's Rally" }, ...(speed ? [{ target: "speed", type: "untyped", value: 10, label: "Knight's Rally" }] : [])] },
    module: { knightsRally: actor.uuid }, expiry: until, img: "icons/svg/upgrade.svg"
  });
  const named = [];
  for (const ally of allies) {
    await h().createEffectsOn(ally, [rally(`Knight's Rally (${actor.name})`, false)]);
    named.push(ally.name);
    const steed = await mountOf(ally);
    if (steed) { await h().createEffectsOn(steed, [rally(`Knight's Rally (${actor.name}): mount`, true)]); named.push(`${steed.name} (mount, +10 feet)`); }
  }
  await card(actor, "Knight's Rally", [allies.length ? `${named.map(esc).join(", ")}: +1 luck to DB and attack rolls until the start of your next turn.` : "No ally is within 30 feet.", "Until then, an ally who fails a save against Fear or Morale is offered its reroll."]);
  return true;
}
/** The steed's handle the core's Mount / Dismount records ({ actorId, tokenId, actorUuid }), or null. */
export const steedHandleOf = (actor) => {
  const steed = actor?.flags?.[SYSTEM_ID]?.mounted?.steed;
  return steed && typeof steed === "object" && (steed.tokenId || steed.actorUuid || steed.actorId) ? steed : null;
};
async function mountOf(actor) {
  // THE CORE'S OWN RESOLVER (0.10.1; found live): the handle has no `uuid`, so the mount was never found.
  const handle = steedHandleOf(actor);
  if (!handle) return null;
  const { resolveActorHandle } = await S().core("actor-handle.mjs");
  return (await resolveActorHandle(handle)) ?? null;
}

async function useAdaptiveGreatWeapon(actor, item) {
  const trait = await h().chooseFromList("Adaptive Great Weapon", "Today's second Vanguard trait", [["Backswing", "Backswing"], ["Disarm", "Disarm"], ["Reach", "Reach"], ["Shove", "Shove"], ["Thrown (10')", "Thrown (10')"], ["Versatile", "Versatile"]]);
  if (!trait) return false;
  if (vanguardTraitsToday(actor).includes(trait)) return warn(`Adaptive Great Weapon: ${trait} is already today's Vanguard trait; choose another.`);
  await h().replaceFeatEffect(actor, item, { name: `Vanguard (Adaptive Great Weapon): ${trait} today`, img: item.img, description: `Until the next daily preparation, two-handed weapons you use carry the ${trait} trait as well (apply its rules at the table).` }, { dailyPrep: true });
  await card(actor, "Adaptive Great Weapon", [`Today's second Vanguard trait: <strong>${esc(trait)}</strong> — resets at daily preparation.`]);
  return true;
}

async function useEyeOfTheStorm(actor) {
  const weapons = await twoHanders(actor);
  if (!weapons.length) return warn("Eye of the Storm: wield a two-handed melee weapon.");
  const pickedId = weapons.length === 1 ? weapons[0].id : await h().chooseFromList("Eye of the Storm", "Weapon", weapons.map((w) => [w.id, w.name]));
  const weapon = weapons.find((w) => w.id === pickedId);
  if (!weapon) return false;
  const reach = await meleeReachOf(actor, [weapon]);
  let foes = (await S().tokensNear(actor, reach, (t) => t.actor && !S().sameSide(t, S().tokenOf(actor)) && Number(t.document.disposition) !== 0 && !h().isDead?.(t.actor)));
  if (!foes.length) return warn("Eye of the Storm: no enemy is within your reach.");
  if (foes.length > 4) {
    const chosen = [];
    while (chosen.length < 4) {
      const left = foes.filter((f) => !chosen.includes(f));
      const id = await h().chooseFromList("Eye of the Storm", `Enemy ${chosen.length + 1} of 4`, left.map((f) => [f.token.id, f.token.name]));
      const pick = left.find((f) => f.token.id === id);
      if (!pick) break;
      chosen.push(pick);
    }
    if (!chosen.length) return false;
    foes = chosen;
  }
  if (!(await spendAP(actor, 3))) return false;
  const before = Array.from(globalThis.game.user.targets ?? []);
  let i = 0;
  for (const f of foes) {
    f.token.setTarget(true, { releaseOthers: true, groupSelection: false });
    const bonus = eyeOfTheStormBonus(i);
    await h().rollWeaponAttack(actor, weapon, { apPaid: true, skipTargetPrompt: true, optionLabel: "Eye of the Storm", ...(bonus ? { extraModifiers: [{ label: "Eye of the Storm (multiple attack penalty −2)", value: bonus, type: "untyped" }] } : {}) });
    i += 1;
  }
  for (const f of foes) f.token.setTarget(false, { releaseOthers: false, groupSelection: false });
  for (const t of before) t.setTarget?.(true, { releaseOthers: false, groupSelection: false });
  await card(actor, "Eye of the Storm", [`One Strike at each of ${foes.map((f) => esc(f.token.name)).join(", ")}, the multiple attack penalty 2 less after the first.`, "<em>Not with Cleave, Great Cleave, Power Attack or another ability that adds Strikes to this action.</em>"]);
  return true;
}

const stanceUse = (stance, fn, hint) => ({ hint, use: (actor, item) => fn(actor, item ?? featOf(actor, stance)) });

export const BLOCK7B_AUTOMATIONS = Object.freeze({
  "Bulwark Stance": stanceUse("Bulwark Stance", useBulwarkStance, "Enter Bulwark Stance: shield DB and DR +1, allies beside you +2 dodge DB."),
  "Ironwall Stance": stanceUse("Ironwall Stance", useIronwallStance, "Enter Ironwall Stance: Stability, +2 base DR against the first melee attack each round; no Stride or Tumble."),
  "Valor Stance": stanceUse("Valor Stance", useValorStance, "Enter Valor Stance: +1 DR, +1 luck to saves against Mental; allies beside you +1 luck DB."),
  "Fortress Advance": { hint: "2 AP: Stride, then cover until your next turn.", use: (actor) => useFortressAdvance(actor) },
  "Knight's Challenge": { hint: "1 AP: target the creature you challenge.", use: (actor) => useKnightsChallenge(actor) },
  "Knight's Rally": { hint: "1 AP: rally your allies within 30 feet.", use: (actor) => useKnightsRally(actor) },
  "Adaptive Great Weapon": { hint: "Daily preparation: a second Vanguard trait.", use: (actor, item) => useAdaptiveGreatWeapon(actor, item) },
  "Eye of the Storm": { hint: "3 AP: a Strike at each of up to four enemies in reach.", use: (actor) => useEyeOfTheStorm(actor) }
});

/* ---- weapon rules ---- */

/** Forceful Shot: a bow has the Shove trait. */
export function forcefulShotRule(weapon, actor) {
  if (!featOf(actor, "Forceful Shot") || !isBow(weapon)) return null;
  return { label: "Forceful Shot", traits: ["Shove"] };
}
/** Weight Behind the Blow: +2 damage with a two-handed melee weapon (hands read synchronously from the core once loaded). */
export function weightBehindTheBlowRule(weapon, actor) {
  if (!featOf(actor, "Weight Behind the Blow") || !HELD) return null;
  if (!twoHandedMelee(weapon, HELD.itemRequiredHands(weapon, sizeOf(actor)))) return null;
  return { label: "Weight Behind the Blow", damage: 2 };
}
export async function preloadB7b() { HELD ??= await S().core("held-items.mjs"); }

/* ---- check reactions ---- */

const isMelee = (ctx) => lower(ctx.check?.attackMode ?? ctx.attackMode) === "melee";
const fumbled = (ctx) => ["fumble", "blunder"].includes(lower(ctx.degree));
const ATTACK_TOTALS = new Map();

export const B7B_CHECK_REACTIONS = Object.freeze({
  /** Shielded Interpose: an attack at an ally beside the shield-bearer; the ally gains the shield's DB against it. */
  "eos-shielded-interpose": {
    async before(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.actor) return null;
      const ally = await S().targetOfCheck(ctx);
      if (!ally || ally === ctx.actor) return null;
      for (const near of await S().tokensNear(ally, 5, (t) => featOf(t.actor, "Shielded Interpose"))) {
        if (near.actor === ctx.actor || !S().sameSide(near.token, S().tokenOf(ally))) continue;
        const db = whole(near.actor.system?.combat?.shield?.db);
        if (db <= 0) continue;
        const { answer, result } = await h().askReactor(near.actor, {
          title: "Shielded Interpose", content: `<p>${esc(ctx.actor.name)} attacks ${esc(ally.name)}, beside you.</p><p><strong>Shielded Interpose</strong>: your reaction to give ${esc(ally.name)} your shield's +${db} DB against it? If it hits regardless, Shield Block from your sheet blocks for ${esc(ally.name)}.</p>`,
          step: "eos-b7b-interpose", data: { allyUuid: ally.uuid, allyName: ally.name }
        });
        if (answer && answer !== "no" && result === true) return { modifiers: [{ label: `Shielded Interpose (${near.actor.name}'s shield)`, value: -db, type: "untyped" }], line: `<strong>Shielded Interpose</strong>: ${esc(near.actor.name)}'s shield gives ${esc(ally.name)} +${db} DB against this attack.` };
      }
      return null;
    }
  },
  /** Defender's Bond: an attack at the mount; the rider's reaction gives it +2 dodge DB. */
  "eos-defenders-bond": {
    async before(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.actor) return null;
      const mount = await S().targetOfCheck(ctx);
      const riderHandle = mount?.flags?.[SYSTEM_ID]?.riddenBy;
      if (!riderHandle?.uuid) return null;
      const riderDoc = await globalThis.fromUuid(riderHandle.uuid).catch(() => null);
      const rider = riderDoc?.actor ?? riderDoc;
      if (!rider || rider === ctx.actor || !featOf(rider, "Defender's Bond")) return null;
      const { answer, result } = await h().askReactor(rider, {
        title: "Defender's Bond", content: `<p>${esc(ctx.actor.name)} attacks ${esc(mount.name)}, your mount.</p><p><strong>Defender's Bond</strong>: your reaction for +2 dodge DB to it against this attack?</p>`,
        step: "eos-b7-reaction", data: { name: "Defender's Bond" }
      });
      return answer && answer !== "no" && result === true ? { modifiers: [{ label: `Defender's Bond (${rider.name})`, value: -2, type: "untyped" }], line: `<strong>Defender's Bond</strong>: ${esc(mount.name)} +2 dodge DB against this attack.` } : null;
    }
  },
  /** Hammering Charge: the Strike's attack roll, kept for its Trip. */
  "eos-hammering-charge-total": {
    async after(ctx = {}) {
      if (ctx.type === "attack" && ctx.actor && featOf(ctx.actor, "Hammering Charge")) ATTACK_TOTALS.set(ctx.actor.uuid, Number(ctx.total));
      return null;
    }
  },
  /** Reactive Bash: an attack that missed by no more than the shield's DB. */
  "eos-reactive-bash": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.failed || !ctx.actor) return null;
      const aegis = await S().targetOfCheck(ctx);
      if (!aegis || aegis === ctx.actor || !featOf(aegis, "Reactive Bash")) return null;
      const db = whole(aegis.system?.combat?.defence?.total);
      const shieldDB = whole(aegis.system?.combat?.shield?.db);
      if (!missedByShield(ctx.total, db, shieldDB)) return null;
      await h().askReactor(aegis, {
        title: "Reactive Bash", content: `<p>${esc(ctx.actor.name)}'s attack missed you by your shield (${ctx.total} against DB ${db}).</p><p><strong>Reactive Bash</strong>: your reaction for a Shield Bash at it${String(ctx.actor.system?.identity?.size ?? "medium") && ["fine", "diminutive", "tiny", "small", "medium"].includes(lower(ctx.actor.system?.identity?.size ?? "medium")) ? ", which is also a Shove" : ""}? It costs your shield's DB until your next turn, as a Shield Bash does.</p>`,
        step: "eos-b7b-reactive-bash", data: { foeUuid: ctx.actor.uuid }
      });
      return null;
    }
  },
  /** Plate Rebound: a melee attack that missed the Armour Master in medium or heavy Rigid armour. */
  "eos-plate-rebound": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.failed || !isMelee(ctx) || !ctx.actor) return null;
      const master = await S().targetOfCheck(ctx);
      if (!master || master === ctx.actor || !featOf(master, "Plate Rebound")) return null;
      const rigid = bodyArmour(master).some((i) => ["medium", "heavy"].includes(lower(i.system?.category)) && /\brigid\b/i.test(String(i.system?.traits ?? "")));
      if (!rigid) return null;
      const dmg = plateReboundDamage(master.system?.attributes?.strength?.total);
      await h().askReactor(master, {
        title: "Plate Rebound", content: `<p>${esc(ctx.actor.name)}'s melee attack rebounds off your plate.</p><p><strong>Plate Rebound</strong>: your reaction to deal it ${dmg} bludgeoning damage (DR not applied)${fumbled(ctx) ? "; it fumbled, so it is also Flat-Footed until the end of its next turn" : ""}?</p>`,
        step: "eos-b7b-plate-rebound", data: { foeUuid: ctx.actor.uuid, damage: dmg, fumbled: fumbled(ctx) }
      });
      return null;
    }
  },
  /** Sweeping Reprisal: a creature in the Vanguard's reach misses them with a melee attack. */
  "eos-sweeping-reprisal": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.failed || !isMelee(ctx) || !ctx.actor) return null;
      const vanguard = await S().targetOfCheck(ctx);
      if (!vanguard || vanguard === ctx.actor || !featOf(vanguard, "Sweeping Reprisal")) return null;
      const weapons = await twoHanders(vanguard);
      if (!weapons.length) return null;
      await h().askReactor(vanguard, {
        title: "Sweeping Reprisal", content: `<p>${esc(ctx.actor.name)} misses you in melee${fumbled(ctx) ? " (a fumble: +2 circumstance)" : ""}.</p><p><strong>Sweeping Reprisal</strong>: your reaction for a Strike with your two-handed weapon at it or another enemy within your reach?</p>`,
        step: "eos-b7b-sweep", data: { foeUuid: ctx.actor.uuid, fumbled: fumbled(ctx) }
      });
      return null;
    }
  },
  /** Legendary Defender (Aegis of Legend): a critical hit on an ally within the Aegis's base Speed; the attack moves to the Aegis (D61). */
  "eos-legendary-defender": {
    async after(ctx = {}) {
      if (ctx.type !== "attack" || !ctx.succeeded || !ctx.critical || !ctx.actor) return null;
      const ally = await S().targetOfCheck(ctx);
      if (!ally || ally === ctx.actor) return null;
      const allyToken = S().tokenOf(ally);
      for (const near of await S().tokensNear(ally, 1000, (t) => featOf(t.actor, "Aegis of Legend"))) {
        if (near.actor === ctx.actor || !S().sameSide(near.token, allyToken)) continue;
        const speed = whole(near.actor.system?.combat?.movement?.land?.base ?? near.actor.system?.combat?.movement?.land?.total);
        if (near.feet > speed) continue;
        const { answer, result } = await h().askReactor(near.actor, {
          title: "Legendary Defender", content: `<p>${esc(ctx.actor.name)} scores a ${esc(ctx.critical)} critical hit on ${esc(ally.name)}.</p><p><strong>Legendary Defender</strong>: your reaction to move beside ${esc(ally.name)} and take the attack instead? (The move provokes: by hand.)</p>`,
          step: "eos-b7b-legendary", data: { allyUuid: ally.uuid }
        });
        if (answer && answer !== "no" && result === true) {
          const me = S().tokenOf(near.actor);
          return { miss: true, redirect: me?.document?.uuid ?? "", label: `Legendary Defender (${near.actor.name})` };
        }
      }
      return null;
    }
  },
  /** Knight's Rally: a failed save against Fear or Morale, while the Rally holds. */
  "eos-knights-rally": {
    async after(ctx = {}) {
      if (ctx.type !== "save" || !ctx.failed || !ctx.actor) return null;
      if (!fearOrMorale(ctx.traits ?? ctx.check?.traits)) return null;
      const rally = Array.from(ctx.actor.effects ?? []).find((e) => !e.disabled && e.flags?.[MODULE_ID]?.knightsRally && !e.flags[MODULE_ID].rallyRerolled);
      if (!rally) return null;
      const { answer } = await h().askReactor(ctx.actor, {
        title: "Knight's Rally", content: `<p>${esc(ctx.label || "Your save")} against Fear or Morale failed.</p><p><strong>Knight's Rally</strong>: reroll it (the second result stands)?</p>`
      });
      if (!answer || answer === "no") return null;
      if (rally.isOwner) await rally.setFlag(MODULE_ID, "rallyRerolled", true);
      return { reroll: true, label: "Knight's Rally" };
    }
  }
});

/* ---- reaction steps (run on the reactor's own client) ---- */

const foeFrom = async (uuid) => { const doc = await globalThis.fromUuid(uuid).catch(() => null); return doc?.actor ?? doc ?? null; };
const aimAt = (actor) => { const t = actor?.token?.object ?? actor?.getActiveTokens?.()?.[0]; t?.setTarget?.(true, { releaseOthers: true, groupSelection: false }); return t; };

export const B7B_REACTION_STEPS = Object.freeze({
  async "eos-b7b-interpose"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, "Shielded Interpose"))) return false;
    await deleteMine(actor, "shieldBlockFor");
    await actor.createEmbeddedDocuments("ActiveEffect", [effect7b(`Shielded Interpose: Shield Block for ${data?.allyName ?? "the ally"}`, {
      system: { shieldBlockFor: { allyUuid: data?.allyUuid ?? "", allyName: data?.allyName ?? "the ally", label: "Shielded Interpose" } },
      module: { shieldBlockFor: data?.allyUuid ?? true }, expiry: S().untilStartOfNextTurn(actor), img: "icons/svg/shield.svg"
    })]);
    return true;
  },
  async "eos-b7b-reactive-bash"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, "Reactive Bash", { traits: "Attack" }))) return false;
    const foe = await foeFrom(data?.foeUuid);
    if (!foe) return true;
    aimAt(foe);
    const { BASIC_ACTIONS } = await S().core("data/basic-actions.mjs");
    const bash = BASIC_ACTIONS.find((a) => a.key === "shieldBash");
    if (!bash) { warn("Reactive Bash: the core's Shield Bash could not be found."); return true; }
    const result = await h().resolveAction(actor, { ...bash, apCost: "0", name: "Shield Bash (Reactive Bash)" }, {});
    const total = Number(result?.outcome?.total ?? result?.total);
    if (["fine", "diminutive", "tiny", "small", "medium"].includes(lower(foe.system?.identity?.size ?? "medium")) && Number.isFinite(total)) {
      const shove = await h().resolveBasicActionAtTotal(actor, foe, "shoveAttack", { total, label: "Reactive Bash (Shove)" });
      await card(actor, "Reactive Bash", [`The bash is also a Shove at ${total}.`, ...(shove?.lines ?? [])]);
    }
    return true;
  },
  async "eos-b7b-plate-rebound"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, "Plate Rebound"))) return false;
    const foe = await foeFrom(data?.foeUuid);
    if (!foe) return true;
    // DR not applied (Graham, 4 December 2026): the pipeline's DR is the caller's, and none is passed.
    await h().applyTypedDamage(foe, { amount: whole(data?.damage), type: "bludgeoning", dr: 0 });
    const lines = [`${esc(foe.name)} takes ${whole(data?.damage)} bludgeoning damage (DR not applied).`];
    if (data?.fumbled) {
      const e = S().untilEndOfNextTurn(foe);
      await h().createEffectsOn(foe, [effect7b("Flat-Footed (Plate Rebound)", { statuses: ["flatFooted"], expiry: e, img: "icons/svg/falling.svg" })]);
      lines.push(`${esc(foe.name)} is Flat-Footed until the end of its next turn.`);
    }
    await card(actor, "Plate Rebound", lines);
    return true;
  },
  async "eos-b7b-sweep"(actor, _answer, data) {
    const weapons = await twoHanders(actor);
    if (!weapons.length) return false;
    if (!(await h().spendReaction(actor, "Sweeping Reprisal", { traits: "Attack" }))) return false;
    const foe = await foeFrom(data?.foeUuid);
    const reach = await meleeReachOf(actor, weapons);
    const others = (await S().tokensNear(actor, reach, (t) => t.actor && !S().sameSide(t, S().tokenOf(actor)) && Number(t.document.disposition) !== 0));
    let target = foe;
    if (others.length > 1) {
      const id = await h().chooseFromList("Sweeping Reprisal", "Strike", others.map((o) => [o.actor.uuid, `${o.token.name}${o.actor === foe ? " (missed you)" : ""}`]));
      target = others.find((o) => o.actor.uuid === id)?.actor ?? foe;
    }
    aimAt(target);
    const weapon = weapons[0];
    const bonus = data?.fumbled && target === foe ? [{ label: "Sweeping Reprisal (it fumbled)", value: 2, type: "circumstance" }] : [];
    await h().rollWeaponAttack(actor, weapon, { isReaction: true, skipTargetPrompt: true, optionLabel: "Sweeping Reprisal", ...(bonus.length ? { extraModifiers: bonus } : {}) });
    return true;
  },
  async "eos-b7b-legendary"(actor, _answer, data) {
    if (!(await h().spendReaction(actor, "Legendary Defender"))) return false;
    const ally = await foeFrom(data?.allyUuid);
    const at = S().tokenOf(ally), me = S().tokenOf(actor);
    const grid = globalThis.canvas?.grid?.size || 100;
    if (at && me) {
      const occupied = (globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t !== me).flatMap((t) => {
        const out = []; const x0 = Math.round(t.document.x / grid), y0 = Math.round(t.document.y / grid);
        for (let dx = 0; dx < (t.document.width || 1); dx += 1) for (let dy = 0; dy < (t.document.height || 1); dy += 1) out.push({ x: x0 + dx, y: y0 + dy });
        return out;
      });
      const sq = squareBeside({ x: Math.round(at.document.x / grid), y: Math.round(at.document.y / grid), w: at.document.width, h: at.document.height }, { x: Math.round(me.document.x / grid), y: Math.round(me.document.y / grid) }, occupied);
      if (sq) await me.document.update({ x: sq.x * grid, y: sq.y * grid }, { trgPrimeForcedMove: true });
    }
    await card(actor, "Legendary Defender", [`${esc(actor.name)} moves beside ${esc(ally?.name ?? "the ally")}; the attack is resolved against ${esc(actor.name)} instead.`, "<em>By hand: the move provokes attacks of opportunity.</em>"]);
    return true;
  }
});

/* ---- hooks ---- */

/** trgPrimeStrikeResolved: Hammering Charge's Trip, Weight Behind the Blow's push, a spent interpose. */
export async function onStrikeResolvedB7b(ctx = {}) {
  const attacker = ctx.attacker, target = ctx.target;
  if (!attacker || !target) return;
  // Shielded Interpose: the attack missed the ally, so the block is not needed.
  if (!ctx.hits && S().isActingGM()) {
    for (const t of await S().tokensNear(target, 5, (tk) => mine(tk.actor, "shieldBlockFor").some((e) => e.flags[MODULE_ID].shieldBlockFor === target.uuid))) {
      await t.actor.deleteEmbeddedDocuments("ActiveEffect", mine(t.actor, "shieldBlockFor").filter((e) => e.flags[MODULE_ID].shieldBlockFor === target.uuid).map((e) => e.id));
    }
  }
  if (!S().forMe(attacker)) return;
  const mounted = Boolean(attacker.flags?.[SYSTEM_ID]?.mounted);
  if (featOf(attacker, "Hammering Charge") && ctx.hits && Number(ctx.damageTaken) > 0 && ((ctx.charge && mounted) || /ride by attack/i.test(ctx.optionLabel ?? ""))) {
    const total = ATTACK_TOTALS.get(attacker.uuid);
    if (Number.isFinite(total)) {
      const trip = await h().resolveBasicActionAtTotal(attacker, target, "tripAttack", { total, label: "Hammering Charge (Trip)" });
      await card(attacker, "Hammering Charge", [`${esc(target.name)} took HP damage: a Trip at the Strike's ${total}.`, ...(trip?.lines ?? [])]);
    }
  }
  if (featOf(attacker, "Weight Behind the Blow") && ctx.critical && ctx.melee && ctx.weapon && twoHandedMelee(ctx.weapon, await handsFor(attacker, ctx.weapon))) {
    const dc = levelDC(attacker);
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Weight Behind the Blow" }, content: `<p>A critical with a two-handed weapon: push ${esc(target.name)} 5 feet? It makes a Fortitude save against your Level DC (${dc}) to negate it.</p>`, rejectClose: false });
    if (ok) {
      const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Weight Behind the Blow — DC ${dc}`, type: "save", save: "fortitude", dc });
      const failed = save && !["heroic", "critical", "success"].includes(lower(save?.outcome?.degree?.key));
      await card(attacker, "Weight Behind the Blow", [save ? (failed ? `${esc(target.name)} fails its Fortitude save: pushed 5 feet (move its token).` : `${esc(target.name)} resists the push.`) : `${esc(target.name)}: Fortitude save against DC ${dc}; on a failure it is pushed 5 feet (by hand).`]);
    }
  }
}

/** trgPrimeActionResolved: Crushing Leverage's critical; Defender's Bond's Aid Defensive. */
export async function onActionResolvedB7b(ctx = {}) {
  const actor = ctx.actor, key = ctx.action?.key, target = ctx.targetActor;
  if (!actor || !key || !S().forMe(actor)) return;
  const deg = lower(ctx.resolvedDegree ?? ctx.degree);
  if (["disarmAttack", "shoveAttack"].includes(key) && ["critical", "heroic"].includes(deg) && target && mine(actor, "crushingLeverage").length) {
    const e = S().untilStartOfNextTurn(target);
    await h().createEffectsOn(target, [effect7b("Flat-Footed (Crushing Leverage)", { statuses: ["flatFooted"], expiry: e, img: "icons/svg/falling.svg" })]);
    await card(actor, "Crushing Leverage", [`A critical ${key === "disarmAttack" ? "Disarm" : "Shove"}: ${esc(target.name)} is Flat-Footed until the start of its next turn.`]);
  }
  if (key === "aidDefensive" && target && featOf(actor, "Defender's Bond") && ["heroic", "critical", "success"].includes(deg)) {
    const steed = await mountOf(actor);
    if (steed && steed === target) await card(actor, "Defender's Bond", [`Aid Defensive on your mount: its bonus is 2 higher. <em>By hand: add +2 to ${esc(steed.name)}'s DB against that attack.</em>`]);
  }
}

/** trgPrimeDeathGuardHeld: Steelshroud Vitality leaves its bearer Immobilized for 1 round. */
export async function onDeathGuardHeldB7b(ctx = {}) {
  if (ctx.label !== "Steelshroud Vitality" || !ctx.actor || !S().forMe(ctx.actor)) return;
  const until = S().untilEndOfNextTurn(ctx.actor);
  await ctx.actor.createEmbeddedDocuments("ActiveEffect", [effect7b("Immobilized (Steelshroud Vitality)", { statuses: ["immobilised"], expiry: until, img: "icons/svg/net.svg" })]);
  await card(ctx.actor, "Steelshroud Vitality", ["Your armour takes the final blow: 1 HP, and Immobilized for 1 round."]);
}

/** trgPrimeDamageApplied: a knight's challenge ends when either side is unconscious or dead. */
export async function onDamageAppliedB7b(ctx = {}) {
  const hit = ctx.target ?? ctx.actor;
  if (!hit || !S().isActingGM()) return;
  const down = Number(hit.system?.resources?.hp?.value ?? 1) <= 0;
  if (!down) return;
  if (mine(hit, "knightsChallenge").length) await endChallenge(hit);
  for (const e of mine(hit, "markedBy")) {
    const knight = await foeFrom(e.flags[MODULE_ID].markedBy);
    if (knight) await endChallenge(knight);
  }
}

/** updateCombat: at a turn's start, Steelshroud's Fast Healing and Ironwall's renewed guard; at its end, Resolute Ward's Prone. */
export async function onCombatUpdatedB7b(combat, changes = {}) {
  if (!S().isActingGM() || !combat?.started || !("turn" in changes || "round" in changes)) return;
  const now = combat.combatant?.actor;
  const before = combat.previous?.combatantId ? combat.combatants.get(combat.previous.combatantId)?.actor : null;
  if (before && mine(before, "b7bResoluteProne").length) {
    if (prone(before)) await endStance(before, "Bulwark Stance");
    await deleteMine(before, "b7bResoluteProne");
  }
  if ("round" in changes) {
    for (const c of combat.combatants) {
      const a = c.actor;
      if (a && activeStance(a, "Ironwall Stance") && !mine(a, "ironwallGuard").length) await layIronwallGuard(a);
    }
  }
  if (now && featOf(now, "Steelshroud Vitality") && wearsCategory(now, ["medium", "heavy"]) && !flatFooted(now)) {
    const hp = now.system?.resources?.hp;
    if (hp && whole(hp.value) > 0 && whole(hp.value) < whole(hp.max)) {
      await h().healActor(now, 1, { magical: false });
      await card(now, "Steelshroud Vitality", ["Fast Healing 1."]);
    }
  }
}

/**
 * Which Block 7b stance an effect is (0.10.1; found live). The core's `enterStance` files the flags it is given under
 * `flags.trg-prime`, so the marker passed as `{ [MODULE_ID]: { b7bStance } }` lands at
 * `flags.trg-prime.trg-echoes-of-steel.b7bStance`. Read there, or on the module's own flags.
 */
export const stanceMarkerOf = (effect) => effect?.flags?.[SYSTEM_ID]?.[MODULE_ID]?.b7bStance ?? effect?.flags?.[MODULE_ID]?.b7bStance ?? null;
const activeStance = (actor, stance) => Array.from(actor?.effects ?? []).find((e) => !e.disabled && stanceMarkerOf(e) === stance) ?? null;
async function endStance(actor, stance) {
  const e = activeStance(actor, stance);
  if (!e) return;
  await actor.deleteEmbeddedDocuments("ActiveEffect", [e.id]);
  await card(actor, stance, ["The stance ends."]);
}
async function deleteMine(actor, key) {
  const ids = mine(actor, key).map((e) => e.id);
  if (ids.length) await actor.deleteEmbeddedDocuments("ActiveEffect", ids);
}

/** createActiveEffect: Prone ends Bulwark (unless Resolute Ward) and Valor Stance; Iron Crossguard and Defender's Bond follow the defensive stances. */
export async function onEffectCreatedB7b(effect) {
  const actor = effect?.parent;
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  if (Array.from(effect.statuses ?? []).includes("prone") || /^prone$/i.test(effect.name ?? "")) {
    if (activeStance(actor, "Valor Stance")) { await endStance(actor, "Valor Stance"); await deleteMine(actor, "valorDR"); }
    if (activeStance(actor, "Bulwark Stance")) {
      if (featOf(actor, "Resolute Ward")) await actor.createEmbeddedDocuments("ActiveEffect", [effect7b("Resolute Ward: stand before your next turn ends", { module: { b7bResoluteProne: true }, img: "icons/svg/falling.svg" })]);
      else await endStance(actor, "Bulwark Stance");
    }
  }
  reconcileSoonB7b(actor);
}
/** deleteActiveEffect: a stance's own rows go with it. */
export async function onEffectDeletedB7b(effect) {
  const actor = effect?.parent;
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  const stance = stanceMarkerOf(effect);
  if (stance === "Ironwall Stance") await deleteMine(actor, "ironwallGuard");
  if (stance === "Valor Stance") await deleteMine(actor, "valorDR");
  if (stance === "Bulwark Stance") await deleteMine(actor, "b7bResoluteProne");
  reconcileSoonB7b(actor);
  reconcileAurasSoon();
}

/* ---- the acting GM keeps what follows from the sheet and the board ---- */

async function setMine(actor, key, want) {
  // want: null (none) or an effect source; replaced when its name differs.
  const have = mine(actor, key);
  if (!want) { if (have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id)); return; }
  if (have.length === 1 && have[0].name === want.name) return;
  if (have.length) await actor.deleteEmbeddedDocuments("ActiveEffect", have.map((e) => e.id));
  await actor.createEmbeddedDocuments("ActiveEffect", [want]);
}

export async function reconcileB7b(actor) {
  if (!S().isActingGM() || !actor) return;
  const heldShield = shields(actor).length > 0;
  // Aegis of Legend.
  await setMine(actor, "aegisOfLegend", featOf(actor, "Aegis of Legend") && heldShield ? effect7b("Aegis of Legend", {
    changes: [{ key: "system.combat.dr.base", mode: 2, value: "1", priority: 20 }],
    conditionals: [{ kind: "advantage", label: "Aegis of Legend", scope: "Checks to resist being moved against your will", auto: false, when: { checkTypes: ["save", "skill"] } }],
    system: { criticalResistanceAgainst: { value: 1, label: "Aegis of Legend" }, defenceDC: [
      { kind: "disadvantage", dc: "any", label: "Aegis of Legend", when: { actions: ["shoveAttack"] } },
      { kind: "disadvantage", dc: "any", label: "Aegis of Legend", when: { actions: ["tripAttack"] } }
    ] }, module: { aegisOfLegend: true }, img: "icons/svg/shield.svg"
  }) : null);
  // Evasive Layering.
  await setMine(actor, "evasiveLayering", featOf(actor, "Evasive Layering") && wearsCategory(actor, ["light"]) && !wearsCategory(actor, ["medium", "heavy"]) ? effect7b("Evasive Layering", {
    conditionals: [{ kind: "advantage", label: "Evasive Layering", scope: "Reflex saves against traps, hazards and area spells", auto: false, when: { checkTypes: ["save"], subjects: ["reflex"] } }],
    system: { defenceDC: [
      { dc: "defence", value: 1, type: "item", label: "Evasive Layering", when: { attackModes: ["ranged"] } },
      { dc: "defence", value: 1, type: "item", label: "Evasive Layering", when: { attackKinds: ["spell"], anyAttacker: true } }
    ] }, module: { evasiveLayering: true }, img: "icons/svg/wing.svg"
  }) : null);
  // Hardened by Experience.
  const heavy = wearsCategory(actor, ["medium", "heavy"]);
  const penalty = bodyArmour(actor).reduce((sum, i) => sum + Math.abs(whole(i.system?.speedPenalty ?? i.system?.speed)), 0);
  const back = hardenedSpeedBack(penalty);
  await setMine(actor, "hardened", featOf(actor, "Hardened by Experience") && heavy ? effect7b(`Hardened by Experience${back ? `: +${back} feet Speed` : ""}`, {
    conditionals: [
      { kind: "modifier", value: 2, type: "item", label: "Hardened by Experience", scope: "Fortitude saves against poison", auto: true, when: { checkTypes: ["save"], subjects: ["fortitude"], traits: ["poison"] } },
      { kind: "modifier", value: 2, type: "item", label: "Hardened by Experience", scope: "Fortitude saves against fatigue and environmental effects", auto: false, when: { checkTypes: ["save"], subjects: ["fortitude"], not: { traits: ["poison"] } } }
    ],
    system: { armourAmendment: { reduction: 0.25, label: "Hardened by Experience" }, ...(back ? { statBonuses: [{ target: "speed", type: "untyped", value: back, label: "Hardened by Experience" }] } : {}) },
    module: { hardened: true }, img: "icons/svg/shield.svg"
  }) : null);
  // Steelshroud Vitality.
  await setMine(actor, "steelshroud", featOf(actor, "Steelshroud Vitality") && heavy ? effect7b("Steelshroud Vitality", {
    changes: [{ key: "system.combat.dr.base", mode: 2, value: "2", priority: 20 }],
    system: { criticalResistanceAgainst: { value: 1, label: "Steelshroud Vitality" }, deathGuard: { label: "Steelshroud Vitality", auto: true, frequency: "daily", exceptDamageTypes: [...NON_PHYSICAL_TYPES] } },
    module: { steelshroud: true }, img: "icons/svg/shield.svg"
  }) : null);
  // Crushing Leverage.
  const twos = await twoHanders(actor);
  const today = vanguardTraitsToday(actor);
  const leverActions = ["disarmAttack", "shoveAttack"].filter((a) => twos.some((w) => hasLeverageTrait(w, a, today)));
  await setMine(actor, "crushingLeverage", featOf(actor, "Crushing Leverage") && leverActions.length ? effect7b(`Crushing Leverage: ${leverActions.map((a) => (a === "disarmAttack" ? "Disarm" : "Shove")).join(" and ")}`, {
    conditionals: [{ kind: "modifier", value: 2, type: "class", label: "Crushing Leverage", scope: "With your two-handed melee weapon", auto: true, when: { actions: leverActions } }],
    module: { crushingLeverage: true }, img: "icons/svg/sword.svg"
  }) : null);
  // Iron Crossguard, and Defender's Bond's mount, follow the defensive stances.
  const stanceFx = Array.from(actor.effects ?? []).filter((e) => !e.disabled && DEFENSIVE_STANCES[lower(e.name)]);
  const fullDefence = stanceFx.some((e) => DEFENSIVE_STANCES[lower(e.name)] === "fullDefence");
  await setMine(actor, "ironCrossguard", featOf(actor, "Iron Crossguard") && featOf(actor, "Vanguard") && twos.length && stanceFx.length ? effect7b(`Iron Crossguard${fullDefence ? ": +1 dodge DB, CR 1 against melee" : ": +1 dodge DB"}`, {
    system: { statBonuses: [{ target: "defence", type: "dodge", value: 1, label: "Iron Crossguard" }], ...(fullDefence ? { criticalResistanceAgainst: { value: 1, attackModes: ["melee"], label: "Iron Crossguard" } } : {}) },
    module: { ironCrossguard: true }, img: "icons/svg/sword.svg"
  }) : null);
  // WHAT THIS RIDER LAID ON A CREATURE IT NO LONGER RIDES (0.10.1; found live): dismounted, or the feat gone.
  await clearStaleMountEffects(actor, await mountOf(actor));
  if (featOf(actor, "Defender's Bond")) {
    const steed = await mountOf(actor);
    const dodge = stanceFx.filter((e) => DEFENSIVE_STANCES[lower(e.name)] === "fightDefensively").flatMap((e) => Array.from(e.changes ?? [])).filter((c) => c.key === "system.combat.defence.dodge").reduce((s, c) => s + whole(c.value), 0);
    if (steed) await setMine(steed, "defendersBond", dodge > 0 ? effect7b(`Defender's Bond: +${dodge} dodge DB`, { system: { statBonuses: [{ target: "defence", type: "dodge", value: dodge, label: "Defender's Bond" }] }, module: { defendersBond: actor.uuid }, img: "icons/svg/shield.svg" }) : null);
  }
  // Ride Like the Wind: the mount +10 feet while ridden.
  if (featOf(actor, "Ride Like the Wind")) {
    const steed = await mountOf(actor);
    if (steed) await setMine(steed, "rideLikeTheWind", effect7b("Ride Like the Wind: +10 feet Speed", { system: { statBonuses: [{ target: "speed", type: "untyped", value: 10, label: "Ride Like the Wind" }] }, module: { rideLikeTheWind: actor.uuid }, img: "icons/svg/wingfoot.svg" }));
  }
  // Bulwark Stance ends when the shield is dropped.
  if (activeStance(actor, "Bulwark Stance") && !heldShield) await endStance(actor, "Bulwark Stance");
  await reconcileEncircled(actor);
}

/**
 * Is this effect one a rider laid on a mount it no longer rides? `rideLikeTheWind` and `defendersBond` name the
 * rider's uuid; each holds only on the rider's current steed, and only while the rider has the feat.
 */
export function staleMountEffect(flags, riderUuid, { onCurrentSteed = false, ride = false, bond = false } = {}) {
  const f = flags ?? {};
  if (f.rideLikeTheWind === riderUuid && !(onCurrentSteed && ride)) return true;
  if (f.defendersBond === riderUuid && !(onCurrentSteed && bond)) return true;
  return false;
}
async function clearStaleMountEffects(actor, steed) {
  const ride = Boolean(featOf(actor, "Ride Like the Wind")), bond = Boolean(featOf(actor, "Defender's Bond"));
  const actors = new Set([...Array.from(globalThis.game?.actors ?? []), ...Array.from(globalThis.canvas?.tokens?.placeables ?? []).map((t) => t.actor).filter(Boolean)]);
  for (const a of actors) {
    if (a === actor) continue;
    const onCurrentSteed = Boolean(steed) && a.uuid === steed.uuid;
    const stale = Array.from(a.effects ?? []).filter((e) => staleMountEffect(e.flags?.[MODULE_ID], actor.uuid, { onCurrentSteed, ride, bond }));
    if (stale.length) await a.deleteEmbeddedDocuments("ActiveEffect", stale.map((e) => e.id));
  }
}

async function reconcileEncircled(actor) {
  if (!featOf(actor, "Encircled Guard")) { await setMine(actor, "encircled", null); return; }
  const twos = await twoHanders(actor);
  let n = 0;
  if (twos.length && S().tokenOf(actor)) {
    const reach = await meleeReachOf(actor, twos);
    n = (await S().tokensNear(actor, reach, (t) => t.actor && !S().sameSide(t, S().tokenOf(actor)) && Number(t.document.disposition) !== 0 && Number(t.actor.system?.resources?.hp?.value ?? 1) > 0)).length;
  }
  const bonus = twos.length ? encircledBonus(n, flatFooted(actor)) : 0;
  await setMine(actor, "encircled", bonus ? effect7b(`Encircled Guard: +${bonus} dodge DB`, { system: { statBonuses: [{ target: "defence", type: "dodge", value: bonus, label: "Encircled Guard" }] }, module: { encircled: true }, img: "icons/svg/shield.svg" }) : null);
}

/** The stances' allies: Bulwark's +2 dodge (10 feet with Resolute Ward, and its Fear and CR), Valor's +1 luck DB, beside the holder. */
export async function reconcileAuras() {
  if (!S().isActingGM() || !globalThis.canvas?.tokens) return;
  await S().tokensSettled();
  const want = new Map();
  for (const t of globalThis.canvas.tokens.placeables) {
    const a = t.actor;
    if (!a) continue;
    for (const [stance, radius, build] of [
      ["Bulwark Stance", featOf(a, "Resolute Ward") ? 10 : 5, (holder) => effect7b(`Bulwark Stance (${holder.name})${featOf(holder, "Resolute Ward") ? " and Resolute Ward" : ""}`, {
        system: { statBonuses: [{ target: "defence", type: "dodge", value: 2, label: "Bulwark Stance" }], ...(featOf(holder, "Resolute Ward") ? { criticalResistanceAgainst: { value: 1, label: "Resolute Ward" } } : {}) },
        ...(featOf(holder, "Resolute Ward") ? { conditionals: [{ kind: "advantage", label: "Resolute Ward", scope: "Saves against Fear", auto: true, when: { checkTypes: ["save"], traits: ["fear"] } }] } : {}),
        module: { b7bAura: `${holder.uuid}:bulwark` }, img: "icons/svg/shield.svg" })],
      ["Valor Stance", 5, (holder) => effect7b(`Valor Stance (${holder.name})`, { system: { statBonuses: [{ target: "defence", type: "luck", value: 1, label: "Valor Stance" }] }, module: { b7bAura: `${holder.uuid}:valor` }, img: "icons/svg/upgrade.svg" })]
    ]) {
      if (!activeStance(a, stance) || (stance === "Bulwark Stance" && flatFooted(a))) continue;
      for (const near of await S().tokensNear(a, radius, (x) => x.actor && S().sameSide(x, t))) {
        const fx = build(a);
        const key = fx.flags[MODULE_ID].b7bAura;
        if (!want.has(near.actor)) want.set(near.actor, new Map());
        want.get(near.actor).set(key, fx);
      }
    }
  }
  const seen = new Set();
  for (const t of globalThis.canvas.tokens.placeables) {
    const a = t.actor;
    if (!a || seen.has(a)) continue;
    seen.add(a);
    const have = Array.from(a.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.b7bAura);
    const wanted = want.get(a) ?? new Map();
    const stale = have.filter((e) => !wanted.has(e.flags[MODULE_ID].b7bAura) || wanted.get(e.flags[MODULE_ID].b7bAura).name !== e.name);
    if (stale.length) await a.deleteEmbeddedDocuments("ActiveEffect", stale.map((e) => e.id));
    const keep = new Set(have.filter((e) => !stale.includes(e)).map((e) => e.flags[MODULE_ID].b7bAura));
    const add = [...wanted.entries()].filter(([k]) => !keep.has(k)).map(([, fx]) => fx);
    if (add.length) await a.createEmbeddedDocuments("ActiveEffect", add);
  }
}

const SOON = new Map();
const RELEVANT = ["Aegis of Legend", "Evasive Layering", "Hardened by Experience", "Steelshroud Vitality", "Crushing Leverage", "Iron Crossguard", "Defender's Bond", "Ride Like the Wind", "Encircled Guard", "Bulwark Stance"];
export function reconcileSoonB7b(actor) {
  if (!actor || actor.documentName !== "Actor" || !S().isActingGM()) return;
  if (!RELEVANT.some((n) => featOf(actor, n)) && !Array.from(actor.effects ?? []).some((e) => e.flags?.[MODULE_ID]?.[FLAG7B])) return;
  clearTimeout(SOON.get(actor.uuid));
  SOON.set(actor.uuid, setTimeout(() => { SOON.delete(actor.uuid); reconcileB7b(actor).catch((err) => console.warn("Echoes of Steel | Block 7b reconcile", err)); }, 150));
}
let AURA_SOON = null;
export function reconcileAurasSoon() {
  if (!S().isActingGM()) return;
  clearTimeout(AURA_SOON);
  AURA_SOON = setTimeout(() => {
    AURA_SOON = null;
    reconcileAuras().catch((err) => console.warn("Echoes of Steel | Block 7b stances", err));
    for (const t of globalThis.canvas?.tokens?.placeables ?? []) if (t.actor && featOf(t.actor, "Encircled Guard")) reconcileEncircled(t.actor).catch(() => {});
  }, 200);
}

/** The challenge's end, written by the GM where the knight's client may not. */
export function registerBlock7bSocket() {
  globalThis.game.socket.on(`module.${MODULE_ID}`, async (msg) => {
    if (msg?.type !== "eosB7bEnd" || !S().isActingGM()) return;
    const doc = await globalThis.fromUuid(msg.payload?.uuid).catch(() => null);
    const actor = doc?.actor ?? doc;
    const ids = (msg.payload?.ids ?? []).filter((id) => actor?.effects?.get(id));
    if (actor && ids.length) await actor.deleteEmbeddedDocuments("ActiveEffect", ids);
  });
}

/** Strongbow's gate: the Weapon Focus groups an actor has chosen. */
export function weaponFocusGroupsOf(actor) {
  // THE CORE'S RECORD (0.10.1; found live): Weapon Focus's Use lays "Weapon Focus: Bow +1" on the ACTOR, flagged
  // `weaponFocusGroup` — read the flag wherever it is, as the core's own attack does, not the parent's name.
  const seen = [...Array.from(actor?.effects ?? []), ...Array.from(actor?.appliedEffects ?? [])];
  return [...new Set(seen.map((e) => String(e?.flags?.[SYSTEM_ID]?.weaponFocusGroup ?? "").trim()).filter(Boolean))];
}
