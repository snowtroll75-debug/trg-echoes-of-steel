/**
 * Echoes of Steel — Block 11a: Chapter 8's runes and wondrous items.
 *
 * Through TRG Prime 3.721.30:
 *   the runes     `registerRunes`, each with what the core reads off it:
 *                 `itemDR` (Blocking, Stoneguard: R-0085), `thrownBash`
 *                 (Ricochet: R-0086), `energy` (Toxic), `bonuses` (Shadowmeld's
 *                 Stealth, Striding's Speed), `action` (Shadowmeld, Guardian,
 *                 Warding Light);
 *   damage        `registerDamageReaction` (Absorption's DR, laid as the core's
 *                 `damageReduction`; Iron Ward's physical resistance);
 *   Strikes       `trgPrimeStrikeResolved` (Mirage, Rebounding Force, Echoing
 *                 Strikes, Feral Fury, Binding with `trgPrimeCriticalInjury`),
 *                 `registerWeaponEnhancement` (Echoing Strikes, Spellshot,
 *                 Guardian) and `registerCheckReaction` (Spellshot's PP);
 *   initiative    `trgPrimeInitiativeRolled` (Celerity);
 *   the items     the core's wondrous abilities (`stat`, `skillBonus`,
 *                 `spell`, `resistance`, `container`, `use`),
 *                 `registerItemAutomation` and `registerInvestPrepare`.
 *
 * AS RULED BY GRAHAM, 8 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md): Toxic's secondary
 * critical is at −40 (II) and −20 (III); Celerity answers every initiative
 * roll; Rebounding Force leaves the wearer the full damage and returns half
 * the physical damage as force; a shield's "CR" is its DR, and Blocking gives
 * DR to a shield that prints none; Absorption's DR comes off in full, from the
 * first packet of the spell. Readings R1 to R17 are confirmed.
 *
 * THE CORE RULE FOR A RESULT A TEXT DOES NOT NAME: Heroic is Critical and
 * Blunder is Fumble (Binding prints five results, Critical to Fumble).
 */
import { B6_SHARED } from "./block6-automations.mjs";
import { B4_EXT } from "./block4-automations.mjs";
import { BOOK_B11 } from "./block11-text.mjs";

const SYSTEM_ID = "trg-prime";
const MODULE_ID = "trg-echoes-of-steel";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const whole = (v) => Math.trunc(Number(v) || 0);
const S = () => B6_SHARED;
const h = () => B6_SHARED.helpers();
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);
const warn = (t) => B6_SHARED.warn(t);
const now = () => whole(globalThis.game?.time?.worldTime);

/* ------------------------------------------------------------------ */
/* The rules, as figures (pure)                                         */
/* ------------------------------------------------------------------ */

export const PHYSICAL = Object.freeze(["bludgeoning", "piercing", "slashing"]);
export const isPhysical = (type) => PHYSICAL.includes(lower(type));
const tierOf = (list, tier) => list[Math.min(Math.max(1, whole(tier) || 1), list.length) - 1];

/** Absorption: "The rune provides DR 5 / 10 / 15 / 20." */
export const ABSORPTION_DR = Object.freeze([5, 10, 15, 20]);
export const absorptionDR = (tier) => tierOf(ABSORPTION_DR, tier);
export const absorptionOffered = ({ kind = "", tier = 0, cooling = false, reaction = true } = {}) =>
  lower(kind) === "spell" && whole(tier) > 0 && !cooling && Boolean(reaction);

/** Blocking: "The rune provides CR +1 / +2 / +3 / +4" (a shield's CR is its DR). */
export const BLOCKING_DR = Object.freeze([1, 2, 3, 4]);
/** Stoneguard: "+1 … armour", "+2 … medium or heavy armour", "+3 … heavy armour". */
export const STONEGUARD = Object.freeze({ amount: [1, 2, 3], categories: [["light", "medium", "heavy"], ["medium", "heavy"], ["heavy"]] });

/** Iron Ward: the first, the first two, or all physical attacks that inflict damage each round. */
export const IRON_WARD_LIMIT = Object.freeze([1, 2, Infinity]);
export const ironWardLimit = (tier) => tierOf(IRON_WARD_LIMIT, tier);
/** Does this blow get the resistance? `count` is how many it has already answered since the wearer's turn began. */
export function ironWardApplies({ tier = 0, kind = "", types = [], count = 0 } = {}) {
  if (whole(tier) < 1 || lower(kind) !== "weapon") return false;
  if (!Array.from(types ?? []).some(isPhysical)) return false;
  return whole(count) < ironWardLimit(tier);
}
/**
 * The window the count belongs to: it "resets at the start of the wearer's
 * turn" (R3). In an encounter, the round the wearer's latest turn began in;
 * outside one, the six seconds.
 */
export function ironWardWindow({ combatId = "", round = 0, turn = 0, wearerTurn = -1, worldTime = 0 } = {}) {
  if (!combatId || whole(wearerTurn) < 0) return `t${Math.floor(whole(worldTime) / 6)}`;
  return `${combatId}:${whole(turn) >= whole(wearerTurn) ? whole(round) : whole(round) - 1}`;
}

/** Rebounding Force: "50% of this damage is reflected back upon the attacker as force damage" (the wearer takes it in full: ruled). */
export const reboundAmount = (taken) => Math.max(0, Math.floor(whole(taken) / 2));
export const reboundApplies = ({ hits = false, melee = false, damageTaken = 0, damageType = "", cooling = false } = {}) =>
  Boolean(hits) && Boolean(melee) && isPhysical(damageType) && reboundAmount(damageTaken) > 0 && !cooling;

/** Mirage: "Trigger the wearer is struck with a melee attack … cannot be activated again for 1 minute". */
export const mirageOffered = ({ hits = false, melee = false, cooling = false, reaction = true } = {}) =>
  Boolean(hits) && Boolean(melee) && !cooling && Boolean(reaction);

/**
 * Binding, by the target's Fortitude save. Heroic reads as Critical and
 * Blunder as Fumble. Speed is changed by an effect, not by Immobilised
 * (which would also fail its Reflex saves).
 * @returns {{immune?: boolean, speed?: "half"|"zero", until?: "turn"|"minute"}}
 */
export function bindingResult(degree) {
  switch (lower(degree)) {
    case "heroic": case "critical": return { immune: true };
    case "success": return {};
    case "partial": return { speed: "half", until: "turn" };
    case "failure": return { speed: "zero", until: "turn" };
    case "fumble": case "blunder": return { speed: "zero", until: "minute" };
    default: return {};
  }
}
/** The Speed penalty that halves (to the 5 feet below) or removes a land Speed. */
export const bindingPenalty = (speed, how) => (how === "zero" ? -Math.max(0, whole(speed)) : how === "half" ? -(Math.max(0, whole(speed)) - Math.floor(Math.max(0, whole(speed)) / 10) * 5) : 0);

/** Echoing Strikes: +1, and +1 more for each hit in a row, to +5; a miss resets it (R5: a flat figure). */
export const ECHO_MAX = 5;
export const echoingDamage = (hitsInARow) => Math.min(ECHO_MAX, Math.max(0, whole(hitsInARow)) + 1);
export const echoingNext = (hitsInARow, { hits = false, missed = false } = {}) =>
  (missed ? 0 : hits ? Math.min(ECHO_MAX - 1, Math.max(0, whole(hitsInARow)) + 1) : Math.max(0, whole(hitsInARow)));

/** Feral Fury: "Trigger the weapon strikes a bleeding target; Frequency 1/round". */
export const feralFuryOffered = ({ hits = false, melee = false, bleeding = false, usedThisRound = false, own = false } = {}) =>
  Boolean(hits) && Boolean(melee) && Boolean(bleeding) && !usedThisRound && !own;

/** Spellshot: 2 / 4 / 8 / 16 PP for one / two / three / four base dice. */
export const SPELLSHOT = Object.freeze([{ pp: 2, dice: 1 }, { pp: 4, dice: 2 }, { pp: 8, dice: 3 }, { pp: 16, dice: 4 }]);
export const spellshotOf = (tier) => tierOf(SPELLSHOT, tier);
/** Asked only of a wielder who has the PP (R7). */
export const spellshotOffered = ({ tier = 0, pp = 0, ranged = false } = {}) => whole(tier) > 0 && Boolean(ranged) && whole(pp) >= spellshotOf(tier).pp;

/** Toxic: 1d6; 2d6 and a secondary critical at −40; 3d6 and one at −20 (ruled 8 December 2026). */
export const TOXIC_TIERS = Object.freeze([{ dice: "1d6", secondaryCritical: null }, { dice: "2d6", secondaryCritical: -40 }, { dice: "3d6", secondaryCritical: -20 }]);

/** Rage Amulet: the rage's own four rows, as an item bonus (R12: any rage). */
export function rageAmuletRows(bonus, label = "Rage Amulet") {
  const row = (scope, when) => ({ kind: "modifier", value: whole(bonus), type: "item", label, scope, auto: true, when });
  return whole(bonus) > 0 ? [
    row("Athletics", { checkTypes: ["skill"], subjects: ["athletics"] }),
    row("Fortitude saves", { checkTypes: ["save"], subjects: ["fortitude"] }),
    row("Will saves", { checkTypes: ["save"], subjects: ["will"] }),
    row("Melee attack rolls", { checkTypes: ["attack"], attackModes: ["melee"] })
  ] : [];
}

/** Steed Ring: no warp, then the +4, +6 and +8 PP warping options. */
export const STEED_WARP_PP = Object.freeze([0, 4, 6, 8]);
/** Battle Tabard: "extends the radius of influence from 30 feet to 50 feet". */
export const TABARD_RANGE = 50;
/** Goblet of Health: "a level 9 Anti-Plague or Antitoxin". */
export const GOBLET = Object.freeze({ level: 9, choices: ["Anti-Plague", "Antitoxin"], seconds: 60 });
/** Revealing Lamp: "burns for one hour … within a 20-foot radius". */
export const LAMP = Object.freeze({ seconds: 3600, radius: 20 });

/* ------------------------------------------------------------------ */
/* The nineteen runes, as the core registers them                       */
/* ------------------------------------------------------------------ */

const title = (name) => String(name ?? "").split(" ").map((w, i) => (/^(I|II|III|IV|V)$/.test(w) ? w : /^(OF|THE)$/.test(w) && i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase())).join(" ");
const traitsOf = (line) => String(line ?? "").split(" ").filter(Boolean).map(title).join(", ");
const plain = (lines) => (lines ?? []).filter((l) => typeof l === "string");

/**
 * What each rune is to the core. `on` is where it may be inscribed; `usage`
 * a weapon rune's Usage line in the core's shape; `declares` what the core
 * reads; `note` what is applied for you and what is left to the table.
 */
export const RUNE_SPECS = Object.freeze({
  eosAbsorption: { book: "ABSORPTION", on: ["shield"], note: "Applied for you: when a spell's damage reaches the wielder they are asked (a reaction, once a minute); the DR comes off that spell's first damage, in full, after their other defences." },
  eosAethiricVision: { book: "AETHIRIC VISION", on: ["armour"], note: "Applied for you while the armour is worn: invisible creatures are seen clearly (See Invisible with its +4 PP warp)." },
  eosBlocking: { book: "BLOCKING", on: ["shield"], declares: { itemDR: [...BLOCKING_DR] }, note: "Applied for you: the shield's DR is raised (a shield's CR is its DR; ruled 4 December 2026), a shield that prints no DR included." },
  eosCelerity: { book: "CELERITY", on: ["armour"], note: "Applied for you: Quickened for 1 minute each time the wearer rolls initiative (ruled 8 December 2026)." },
  eosIronWard: { book: "IRON WARD", on: ["armour", "shield"], note: "Applied for you: bludgeoning, piercing and slashing damage from weapon attacks is resisted, for the first, the first two, or every such attack since the wearer's turn began. Inscribe it only on metal armour or a shield: that is not checked." },
  eosMirage: { book: "MIRAGE", on: ["armour"], note: "Offered to the wearer when a melee attack hits them (a reaction; a minute before it can trigger again). The image is an effect for 1 minute; the d100 (51 or more strikes the image and destroys it) is rolled by hand, as Mirror Image's is." },
  eosMistveil: { book: "MISTVEIL", on: ["armour"], note: "Applied for you while the armour is worn: Concealed. It cannot be used to hide (the spell's own words): that is the table's to hold." },
  eosReboundingForce: { book: "REBOUNDING FORCE", on: ["armour", "shield"], note: "Applied for you on the first melee hit each minute that deals physical damage: the wearer takes the damage in full, and the attacker takes half of what the wearer took as force (ruled 8 December 2026)." },
  eosRicochet: { book: "RICOCHET", on: ["shield"], declares: { thrownBash: { range: 20, returns: true } }, note: "Applied for you: Shield Bash asks melee or thrown; thrown, it is a ranged attack with the shield's bash damage at 20-foot increments. Its return at the end of the turn is said on the card and is the table's to do." },
  eosShadowmeld: {
    book: "SHADOWMELD", on: ["armour"],
    declares: {
      bonuses: [{ target: "system.skills.stealth", type: "status", value: 2 }],
      action: { verb: "Command", apCost: 1, frequency: "3", durationSeconds: 60, describe: "Invisible, as the Invisibility spell, for 1 minute. If you use a hostile action it ends: press the button again to end it.", effect: {} }
    },
    note: "Applied for you: +2 status to Stealth while worn, and a Command button (1 AP, 3/day) that makes the wearer Invisible for 1 minute. Ending it on a hostile action is by hand, as the spell's is."
  },
  eosStoneguard: { book: "STONEGUARD", on: ["armour"], declares: { itemDR: { amount: [...STONEGUARD.amount], categories: STONEGUARD.categories.map((c) => [...c]) } }, note: "Applied for you: the armour's own DR is raised. Stoneguard II on light armour, and III on light or medium, adds nothing." },
  eosStriding: { book: "STRIDING", on: ["armour"], declares: { bonuses: [{ target: "system.combat.movement.land", type: "untyped", value: 10 }] }, note: "Applied for you: +10 feet to land Speed while worn. Inscribe it only on armour that covers the legs: that is not checked." },
  eosWardingLight: {
    book: "WARDING LIGHT", on: ["shield"],
    declares: { action: { verb: "Activate", apCost: 0, frequency: "3", durationSeconds: 600, describe: "Cancel Magic, keyed to the tradition of the spell that targeted you: advantage on saving throws against that tradition while it runs. Say which tradition.", effect: { conditionals: [{ kind: "advantage", label: "Warding Light", scope: "Saving throws against the tradition it was keyed to — tick if so", auto: false, when: { checkTypes: ["save"] } }] } } },
    note: "An Activate button (free, 3/day): for 10 minutes, advantage on saving throws against the tradition named, offered on each save as a tick box. Press it when a spell targets you, before the save."
  },
  eosBinding: { book: "BINDING", on: ["weapon"], usage: { damage: ["bludgeoning"], text: "a bludgeoning weapon" }, note: "Applied for you when the weapon inflicts a critical injury: the target's Fortitude save against the wielder's Attack DC, and its Speed halved or removed by an effect. Heroic reads as Critical and Blunder as Fumble." },
  eosEchoingStrikes: { book: "ECHOING STRIKES", on: ["weapon"], usage: { melee: true, text: "a melee weapon" }, note: "Applied for you: +1 damage, one more for each hit in a row to +5; a miss, or the encounter's end, resets it." },
  eosFeralFury: { book: "FERAL FURY", on: ["weapon"], usage: { melee: true, damage: ["slashing"], text: "a slashing melee weapon" }, note: "Offered to the wielder when the weapon hits a Bleeding target, once a round: another Strike against it at the same multiple attack penalty." },
  eosGuardian: {
    book: "GUARDIAN", on: ["weapon"], usage: { melee: true, text: "any melee weapon" },
    declares: { action: { verb: "Command", apCost: 1, frequency: "atWill", durationSeconds: 86400, describe: "The weapon's potency bonus becomes a circumstance bonus to DB for your allies within its reach, and is not added to its attack rolls. Press again to end it (free).", effect: {} } },
    note: "A Command button (1 AP; press again to end it, free). While on, the weapon's potency is taken off its attack rolls, and allies within its reach when it is switched on, and again at the start of each of your turns, carry the bonus to DB. Allies who move in or out between those moments are the table's to adjust."
  },
  eosSpellshot: { book: "SPELLSHOT", on: ["weapon"], usage: { ranged: true, text: "any ranged weapon" }, note: "Asked before each attack roll with the weapon when the wielder has the PP: spend them for the extra base dice on that attack." },
  eosToxic: { book: "TOXIC", on: ["weapon"], declares: { energy: { type: "poison", tiers: TOXIC_TIERS.map((t) => ({ ...t })) } }, note: "Commanded on and off as the core's energy runes are (1 AP on, free off). Its secondary critical at −40 and −20, as V1.8 prints it (Graham, 8 December 2026)." }
});

/** The book's entry for a rune. */
export function bookRune(name, book = BOOK_B11) {
  return [...(book.armourRunes ?? []), ...(book.weaponRunes ?? [])].find((e) => e.name === name) ?? null;
}

/** A tier's own lines, its Usage among them (Stoneguard's differ by tier), as printed. V1.5 printed Toxic's "a severity of -2" and "-1", rewritten to the ruled −40 and −20; V1.8 prints those (the rewrite then finds nothing to change). */
export function tierText(key, tier, index) {
  const printed = plain(tier.lines).map((l) => (/^Usage /i.test(l) ? `${l.replace(/\.$/, "")}.` : l)).join(" ");
  if (key !== "eosToxic" || index === 0) return printed;
  return printed.replace(/a severity of -\d/, `a severity of ${TOXIC_TIERS[index].secondaryCritical}`.replace("-", "−"));
}

/** The registrations `registerRunes` takes, built from the book's text. */
export function runeRegistrations(book = BOOK_B11) {
  return Object.entries(RUNE_SPECS).map(([key, spec]) => {
    const entry = bookRune(spec.book, book);
    if (!entry) throw new Error(`Echoes of Steel: the book has no rune "${spec.book}"`);
    const lines = plain(entry.lines);
    const activate = lines.filter((l) => /^Activate /.test(l)).map((l) => l.replace(/^Activate /, "")).join(" ");
    const tiers = entry.tiers.map((t, i) => `${title(t.name)}. ${tierText(key, t, i)}`);
    const usage = lines.find((l) => /^Usage /i.test(l)) ?? "";
    const effect = [...lines.filter((l) => !/^(Usage|Activate) /.test(l)), ...tiers, usage ? `${usage.replace(/\.$/, "")}.` : ""].filter(Boolean).join("\n\n");
    return {
      key, name: title(entry.name), on: [...spec.on], traits: traitsOf(entry.traits),
      ...(entry.tiers.length ? { tiers: entry.tiers.map((t) => ({ level: t.level, price: t.price })) } : { level: entry.level, price: entry.price }),
      activate, effect, note: spec.note,
      declares: structuredClone(spec.declares ?? {}),
      ...(spec.usage ? { usage: { ...spec.usage } } : {})
    };
  });
}

/* ------------------------------------------------------------------ */
/* Reading runes and items off a creature                               */
/* ------------------------------------------------------------------ */

let CORE11 = null;
let CORE11_LOADING = null;
/** The core's rune readers, loaded once for the synchronous weapon rules. */
export function preloadBlock11() {
  if (CORE11) return Promise.resolve(CORE11);
  CORE11_LOADING ??= Promise.all([S().core("rune-declarations.mjs"), S().core("runes.mjs"), S().core("infused-runes.mjs")])
    .then(([decl, runes, inf]) => (CORE11 = { decl, runes, inf }))
    .catch(() => { CORE11_LOADING = null; return null; });
  return CORE11_LOADING;
}
const itemsOf = (actor) => Array.from(actor?.items ?? []);
/** The rune's entry on this item while the item counts (worn, invested where it must be), or null. */
function runeOn(item, key, items = itemsOf(item?.parent)) {
  if (!CORE11 || !item) return null;
  return CORE11.decl.activeDeclaredRunesOn(item, items).find((e) => e.key === key) ?? null;
}
/** The first item of the creature's that carries the rune: `{ item, tier }` or null. */
function carrier(actor, key, types = ["armour", "shield", "weapon"]) {
  const items = itemsOf(actor);
  for (const item of items) {
    if (!types.includes(item.type)) continue;
    const entry = runeOn(item, key, items);
    if (entry) return { item, tier: whole(entry.tier) || 1, label: entry.label };
  }
  return null;
}
/**
 * The bonus the weapon's potency rune gives its attacks: the tier its quality
 * lets it reach, not the tier written (the core's own reading; a Normal sword
 * marked Potency II gives +1).
 */
function potencyOf(weapon) {
  if (!CORE11 || !weapon) return 0;
  return Math.max(0, whole(CORE11.runes.computeRuneModifiers({ kind: "weapon", runes: CORE11.inf.runeFieldOf(weapon), quality: weapon.system?.quality }).attack));
}
const runeState = (item, state) => Boolean(item?.flags?.[SYSTEM_ID]?.runeState?.[state]);
const wondrousOn = (item) => Boolean(item?.system?.invested && item?.system?.equipped);
/** The module's record on a Block 11 item: `{ kind, value }`. */
const b11Of = (item) => item?.flags?.[MODULE_ID]?.b11 ?? null;
const wornItem = (actor, kind) => itemsOf(actor).find((i) => b11Of(i)?.kind === kind && wondrousOn(i)) ?? null;

/** A clock on a creature, kept by the core and written through the GM: is it still running? Keys take no full stop (a flag path would split there). */
const cooling = async (actor, key) => Boolean(await h().temporaryImmunityRefusal(actor, key));
const cool = (actor, key, seconds) => h().grantTemporaryImmunity(actor, key, seconds);
const hasReaction = async (actor) => !(await h().reactionRefusal(actor, ""));

/** An effect that lasts this many seconds: by the world's clock, and by the round in an encounter. */
function timed(seconds) {
  const combat = globalThis.game?.combat;
  return { module: {}, system: { spellEffect: true, spellEffectEnd: now() + seconds, ...(combat?.started ? { conditionExpiresRound: whole(combat.round) + Math.max(1, Math.ceil(seconds / 6)) } : {}) } };
}
function effect11(name, opts = {}) {
  const e = S().effect(name, opts);
  delete e.flags[MODULE_ID].block6;
  e.flags[MODULE_ID].block11 = true;
  return e;
}

/* ------------------------------------------------------------------ */
/* Absorption and Iron Ward: before damage meets the defences           */
/* ------------------------------------------------------------------ */

export const B11_DAMAGE_REACTIONS = Object.freeze({
  /** Absorption: "Reaction; Trigger the wielder takes damage from a spell; Frequency 1/minute". */
  "eos-absorption": async (ctx = {}) => {
    const target = ctx.target;
    await preloadBlock11();
    const found = target ? carrier(target, "eosAbsorption", ["shield"]) : null;
    if (!found) return null;
    const key = `eos-absorption:${found.item.id}`;
    if (!absorptionOffered({ kind: ctx.kind, tier: found.tier, cooling: await cooling(target, key), reaction: await hasReaction(target) })) return null;
    const dr = absorptionDR(found.tier);
    await h().askReactor(target, {
      title: `${found.item.name} — ${found.label}`,
      content: `<p>${esc(ctx.spellName || "A spell")}${ctx.sourceName ? ` (${esc(ctx.sourceName)})` : ""} is about to damage you.</p><p><strong>${esc(found.label)}</strong>: spend your reaction for DR ${dr} against it (once a minute)?</p>`,
      step: "eos-b11-absorption", data: { itemId: found.item.id, dr, label: found.label, spell: String(ctx.spellName ?? "") }
    });
    return null;
  },
  /** Iron Ward: physical resistance against the first, the first two, or all physical attacks each round. */
  "eos-iron-ward": async (ctx = {}) => {
    const target = ctx.target;
    await preloadBlock11();
    const found = target ? carrier(target, "eosIronWard", ["armour", "shield"]) : null;
    if (!found) return null;
    const combat = globalThis.game?.combat;
    const wearerTurn = combat?.started ? Array.from(combat.turns ?? []).findIndex((c) => c.actor?.id === target.id) : -1;
    const window = ironWardWindow({ combatId: combat?.started ? combat.id : "", round: combat?.round, turn: combat?.turn, wearerTurn, worldTime: now() });
    const limit = ironWardLimit(found.tier);
    let count = 0;
    if (Number.isFinite(limit)) while (count < limit && await cooling(target, `eos-iron-ward:${window}:${count + 1}`)) count += 1;
    if (!ironWardApplies({ tier: found.tier, kind: ctx.kind, types: ctx.types, count })) return null;
    if (Number.isFinite(limit)) await cool(target, `eos-iron-ward:${window}:${count + 1}`, 12);
    return { resist: [...PHYSICAL], scope: "instance", line: `<strong>${esc(found.item.name)} (${esc(found.label)})</strong>: physical resistance${Number.isFinite(limit) ? ` (attack ${count + 1} of ${limit} since ${esc(target.name)}'s turn began)` : ""}.` };
  }
});

/* ------------------------------------------------------------------ */
/* The reactions, run on the reactor's own client                       */
/* ------------------------------------------------------------------ */

export const B11_REACTION_STEPS = Object.freeze({
  "eos-b11-absorption": async (actor, answer, data = {}) => {
    const item = actor.items.get(data.itemId);
    if (!item || !(await h().spendReaction(actor, `${item.name} — ${data.label}`))) return false;
    const dr = whole(data.dr);
    await h().createEffectsOn(actor, [effect11(`${data.label}: DR ${dr} against ${data.spell || "the spell"}`, { system: { damageReduction: { amount: dr, label: `${item.name} (${data.label})` } }, expiry: timed(6), img: item.img || "icons/svg/shield.svg" })]);
    await cool(actor, `eos-absorption:${item.id}`, 60);
    await card(actor, `${item.name} — ${data.label}`, [`DR ${dr} against ${esc(data.spell || "the spell")}: it comes off the spell's first damage, in full, after your other defences.`, "<em>Reaction spent. The rune cannot answer again for 1 minute.</em>"]);
    return true;
  },
  "eos-b11-mirage": async (actor, answer, data = {}) => {
    const item = actor.items.get(data.itemId);
    if (!item || !(await h().spendReaction(actor, `${item.name} — Mirage`))) return false;
    await h().createEffectsOn(actor, [effect11("Mirage: one mirror image", { system: { spellBuff: true }, module: { mirage: true }, expiry: timed(60), img: "icons/svg/mystery-man.svg" })]);
    await cool(actor, `eos-mirage:${item.id}`, 60);
    await card(actor, `${item.name} — Mirage`, ["An illusory duplicate appears: Mirror Image with one image, for 1 minute or until it is destroyed.", "Each time a creature targets you with an attack, roll a d100: on 51 or more the attack strikes the image and destroys it. Delete the effect then.", "<em>Reaction spent. The rune cannot trigger again for 1 minute.</em>"]);
    return true;
  }
});

/* ------------------------------------------------------------------ */
/* After a Strike                                                       */
/* ------------------------------------------------------------------ */

const bleedingOf = (actor) => Array.from(actor?.effects ?? []).some((e) => !e.disabled && e.statuses?.has?.("bleeding")) || whole(actor?.system?.conditions?.bleeding?.value) > 0;
/** Feral Fury's own Strike, so it is not answered by another. */
const FERAL_LABEL = "Feral Fury";
/** Spellshot's dice for the attack being made now, by weapon uuid (this client's own Strike). */
const SPELLSHOT_ARMED = new Map();
/** Strikes and critical injuries waiting for each other (Binding): attacker uuid + target uuid → what is known. */
const BINDING_PAIRS = new Map();
const pairKey = (attacker, target) => `${attacker?.uuid}|${target?.uuid}`;

async function binding(attacker, target, weapon) {
  const items = itemsOf(attacker);
  const entry = runeOn(weapon, "eosBinding", items);
  if (!entry) return;
  const immune = `eos-binding:${weapon.id}`;
  if (await cooling(target, immune)) return void (await card(attacker, `${weapon.name} — Binding`, [`${esc(target.name)} is immune to this weapon's Binding for now.`]));
  const dc = whole(attacker.system?.combat?.attack?.dc);
  const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Binding (${weapon.name}) — Attack DC ${dc}`, type: "save", save: "fortitude", dc });
  const degree = save?.outcome?.degree;
  if (!degree) return void (await card(attacker, `${weapon.name} — Binding`, [`${esc(target.name)}: a Fortitude save against your Attack DC (${dc}), by hand. Partial: Speed halved to the end of its next turn. Failure: Speed 0 to the end of its next turn. Fumble: Speed 0 for 1 minute.`]));
  const result = bindingResult(degree.key);
  const said = esc(degree.label ?? degree.key);
  if (result.immune) {
    await cool(target, immune, 60);
    return void (await card(attacker, `${weapon.name} — Binding`, [`${esc(target.name)}: ${said}. Unaffected, and immune to this weapon's Binding for the next minute.`]));
  }
  if (!result.speed) return void (await card(attacker, `${weapon.name} — Binding`, [`${esc(target.name)}: ${said}. Unaffected.`]));
  const penalty = bindingPenalty(target.system?.combat?.movement?.land?.total ?? target.system?.combat?.movement?.land, result.speed);
  const name = result.speed === "zero" ? "Binding: Speed 0" : "Binding: Speed halved";
  await h().createEffectsOn(target, [effect11(name, { system: { statBonuses: [{ target: "speed", type: "untyped", value: penalty, label: "Binding" }] }, expiry: result.until === "minute" ? timed(60) : S().untilEndOfNextTurn(target), img: "icons/svg/net.svg" })]);
  await card(attacker, `${weapon.name} — Binding`, [`${esc(target.name)}: ${said}. Its Speed is ${result.speed === "zero" ? "reduced to 0" : "halved"} ${result.until === "minute" ? "for 1 minute" : "until the end of its next turn"}.`]);
}

/** trgPrimeCriticalInjury: Binding's trigger. The hook names no weapon, so it is paired with the Strike's own. */
export async function onCriticalInjuryB11(ctx = {}) {
  const { attacker, target } = ctx;
  if (!attacker || !target) return;
  await preloadBlock11();
  const key = pairKey(attacker, target);
  const known = BINDING_PAIRS.get(key);
  if (known?.weapon && Date.now() - known.at < 5000) { BINDING_PAIRS.delete(key); return binding(attacker, target, known.weapon); }
  BINDING_PAIRS.set(key, { injury: true, at: Date.now() });
}

/** trgPrimeStrikeResolved, on the attacker's client. */
export async function onStrikeResolvedB11(ctx = {}) {
  const { attacker, target, weapon } = ctx;
  if (!attacker || !target) return;
  await preloadBlock11();
  const items = itemsOf(attacker);

  if (weapon) {
    SPELLSHOT_ARMED.delete(weapon.uuid);
    // Echoing Strikes: the run of hits, kept on the weapon.
    if (runeOn(weapon, "eosEchoingStrikes", items) && (ctx.hits || ctx.missed)) {
      const have = whole(weapon.getFlag(MODULE_ID, "echoing"));
      const next = echoingNext(have, { hits: ctx.hits, missed: ctx.missed });
      if (next !== have) await weapon.setFlag(MODULE_ID, "echoing", next);
    }
    // Binding: with the critical injury the same blow inflicted.
    if (ctx.hits && ctx.critical && runeOn(weapon, "eosBinding", items)) {
      const key = pairKey(attacker, target);
      const known = BINDING_PAIRS.get(key);
      if (known?.injury && Date.now() - known.at < 5000) { BINDING_PAIRS.delete(key); await binding(attacker, target, weapon); }
      else BINDING_PAIRS.set(key, { weapon, at: Date.now() });
    }
    // Feral Fury: another Strike at the same penalty, once a round.
    if (runeOn(weapon, "eosFeralFury", items)) {
      const combat = globalThis.game?.combat;
      const stamp = combat?.started ? `${combat.id}.${combat.round}` : `t${Math.floor(now() / 6)}`;
      if (feralFuryOffered({ hits: ctx.hits, melee: ctx.melee, bleeding: bleedingOf(target), usedThisRound: weapon.getFlag(MODULE_ID, "feralFury") === stamp, own: ctx.optionLabel === FERAL_LABEL })) {
        const yes = await foundry.applications.api.DialogV2.confirm({ window: { title: `${weapon.name} — Feral Fury` }, content: `<p>${esc(target.name)} is Bleeding.</p><p><strong>Feral Fury</strong>: another Strike against it now, at the same multiple attack penalty (once a round)?</p>`, rejectClose: false }).catch(() => false);
        if (yes) {
          await weapon.setFlag(MODULE_ID, "feralFury", stamp);
          // "At the same multiple attack penalty" is the triggering Strike's own. That Strike has already raised the
          // count, so it is put back one for this Strike, which does not raise it, and restored after.
          const { sharedMapCount, setSharedMapCount } = await S().core("combat/mounted-workflow.mjs");
          const count = whole(await sharedMapCount(attacker));
          const rewind = !ctx.isReaction && !ctx.mapFrozen && count > 0;
          if (rewind) await setSharedMapCount(attacker, count - 1);
          try { await h().rollWeaponAttack(attacker, weapon, { apPaid: true, skipTargetPrompt: true, mapFrozen: true, optionLabel: FERAL_LABEL }); }
          finally { if (rewind) await setSharedMapCount(attacker, count); }
        }
      }
    }
  }

  // What the struck creature's own runes answer with.
  if (!ctx.hits || !ctx.melee) return;
  const rebound = carrier(target, "eosReboundingForce", ["armour", "shield"]);
  if (rebound) {
    const key = `eos-rebounding-force:${rebound.item.id}`;
    const type = lower(weapon?.system?.damageType);
    if (reboundApplies({ hits: ctx.hits, melee: ctx.melee, damageTaken: ctx.damageTaken, damageType: type, cooling: await cooling(target, key) })) {
      const amount = reboundAmount(ctx.damageTaken);
      await cool(target, key, 60);
      await h().applyTypedDamage(attacker, { amount, type: "force", sourceName: `${rebound.item.name} (Rebounding Force)` });
      await card(target, `${rebound.item.name} — Rebounding Force`, [`${esc(target.name)} takes the blow in full; ${esc(attacker.name)} takes ${amount} force damage, half of it.`, "<em>The rune cannot answer again for 1 minute.</em>"]);
    }
  }
  const mirage = carrier(target, "eosMirage", ["armour"]);
  if (mirage && mirageOffered({ hits: ctx.hits, melee: ctx.melee, cooling: await cooling(target, `eos-mirage:${mirage.item.id}`), reaction: await hasReaction(target) })) {
    await h().askReactor(target, {
      title: `${mirage.item.name} — Mirage`,
      content: `<p>${esc(attacker.name)} has struck you in melee.</p><p><strong>Mirage</strong>: spend your reaction for one mirror image, for 1 minute?</p>`,
      step: "eos-b11-mirage", data: { itemId: mirage.item.id }
    });
  }
}

/* ------------------------------------------------------------------ */
/* What a runed weapon changes about its own Strike                     */
/* ------------------------------------------------------------------ */

/** Echoing Strikes: +1 to +5 on the weapon's damage. */
export function echoingStrikesRule(weapon, actor) {
  if (!runeOn(weapon, "eosEchoingStrikes", itemsOf(actor))) return null;
  return { label: "Echoing Strikes", damage: echoingDamage(weapon.getFlag?.(MODULE_ID, "echoing")), damageType: "untyped" };
}
/** Spellshot: the base dice paid for on this attack. */
export function spellshotRule(weapon) {
  const dice = whole(SPELLSHOT_ARMED.get(weapon?.uuid));
  return dice > 0 ? { label: "Spellshot", baseDice: dice } : null;
}
/** Guardian: "The weapon cannot add its bonus to attack rolls whilst it is being used in this manner." */
export function guardianRule(weapon, actor) {
  if (!runeState(weapon, "eosGuardian") || !runeOn(weapon, "eosGuardian", itemsOf(actor))) return null;
  const potency = potencyOf(weapon);
  return potency > 0 ? { label: "Guardian (potency lent to allies)", attack: -potency, attackType: "untyped" } : null;
}

export const B11_CHECK_REACTIONS = Object.freeze({
  /** Spellshot: "Trigger you make an attack action with the weapon. You may expend PP…" */
  "eos-spellshot": {
    async before(ctx = {}) {
      if (lower(ctx.type) !== "attack" || !ctx.actor || !ctx.weaponUuid) return null;
      await preloadBlock11();
      const weapon = itemsOf(ctx.actor).find((i) => i.uuid === ctx.weaponUuid);
      const entry = weapon ? runeOn(weapon, "eosSpellshot", itemsOf(ctx.actor)) : null;
      if (!entry) return null;
      const pp = whole(ctx.actor.system?.resources?.pp?.value);
      const ranged = lower(ctx.check?.attackMode ?? ctx.attackMode) !== "melee";
      if (!spellshotOffered({ tier: entry.tier, pp, ranged })) return null;
      const { pp: cost, dice } = spellshotOf(entry.tier);
      const yes = await foundry.applications.api.DialogV2.confirm({ window: { title: `${weapon.name} — ${entry.label}` }, content: `<p><strong>${esc(entry.label)}</strong>: spend ${cost} PP (you have ${pp}) for ${dice} more base ${dice === 1 ? "die" : "dice"} of damage on this attack?</p>`, rejectClose: false }).catch(() => false);
      if (!yes) return null;
      await ctx.actor.update({ "system.resources.pp.value": pp - cost });
      SPELLSHOT_ARMED.set(weapon.uuid, dice);
      return { line: `<strong>${esc(entry.label)}</strong>: ${cost} PP spent for ${dice} more base ${dice === 1 ? "die" : "dice"} of damage on this attack.` };
    }
  }
});

/* ------------------------------------------------------------------ */
/* Celerity, Shadowmeld and Guardian                                    */
/* ------------------------------------------------------------------ */

/** trgPrimeInitiativeRolled: "Trigger the wearer rolls initiative … Quickened for 1 minute". */
export async function onInitiativeRolledB11(ctx = {}) {
  const actor = ctx.actor ?? ctx.combatant?.actor;
  if (!actor || !S().forMe(actor)) return;
  await preloadBlock11();
  const found = carrier(actor, "eosCelerity", ["armour"]);
  if (!found) return;
  const mine = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.celerity);
  if (mine.length) await actor.deleteEmbeddedDocuments("ActiveEffect", mine.map((e) => e.id));
  await actor.createEmbeddedDocuments("ActiveEffect", [effect11("Celerity: Quickened", { statuses: ["quickened"], module: { celerity: true }, expiry: timed(60), img: "icons/svg/wingfoot.svg" })]);
  await card(actor, `${found.item.name} — Celerity`, [`${esc(actor.name)} rolls initiative: Quickened for 1 minute.`]);
}

const timerOf = (effect) => effect?.flags?.[SYSTEM_ID]?.runeTimer ?? null;
/** The weapon's reach in feet: its printed reach, else 10 with the Reach trait, else 5. */
const reachOf = (weapon) => whole(weapon?.system?.reachFeet) || (/(^|,)\s*reach\b/i.test(String(weapon?.system?.traits ?? "")) ? 10 : 5);

/**
 * Lay Guardian's bonus on the allies within the weapon's reach now. Each
 * lasts to the start of the wielder's next turn and is laid again there while
 * the rune is on, so an ally who has left the reach loses it then. What this
 * client may delete it deletes at once.
 */
async function guardianSync(actor, weapon, on) {
  const carried = Array.from(globalThis.canvas?.scene?.tokens ?? []).map((t) => t.actor).filter(Boolean)
    .flatMap((a) => Array.from(a.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.guardianOf === weapon.uuid).map((e) => ({ actor: a, effect: e })));
  for (const c of carried) if (c.actor.isOwner) await c.effect.delete().catch(() => {});
  const potency = potencyOf(weapon);
  if (!on || potency <= 0) return [];
  const want = await S().alliesWithin(actor, reachOf(weapon));
  const expiry = globalThis.game?.combat?.started ? S().untilStartOfNextTurn(actor) : timed(60);
  for (const ally of want) {
    await h().createEffectsOn(ally, [effect11(`Guardian (${actor.name}): +${potency} DB`, { system: { statBonuses: [{ target: "defence", type: "circumstance", value: potency, label: `Guardian (${weapon.name})` }] }, module: { guardianOf: weapon.uuid }, expiry, img: weapon.img || "icons/svg/shield.svg" })]);
  }
  return want;
}

/** createActiveEffect / deleteActiveEffect: the core's rune timer starting and ending (Shadowmeld, Guardian). */
export async function onRuneTimerB11(effect, created, userId) {
  const timer = timerOf(effect);
  const actor = effect?.parent;
  if (!timer || !actor || userId !== globalThis.game?.user?.id) return;
  const item = actor.items?.get?.(timer.itemId);
  if (timer.key === "eosShadowmeld") {
    const mine = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.shadowmeld);
    if (mine.length) await actor.deleteEmbeddedDocuments("ActiveEffect", mine.map((e) => e.id));
    if (created) await actor.createEmbeddedDocuments("ActiveEffect", [effect11("Shadowmeld: Invisible", { statuses: ["invisible"], module: { shadowmeld: true }, expiry: timed(60), img: "icons/svg/invisible.svg" })]);
  }
  if (timer.key === "eosGuardian" && item) {
    await preloadBlock11();
    const allies = await guardianSync(actor, item, created);
    if (created) await card(actor, `${item.name} — Guardian`, [allies.length ? `${allies.map((a) => esc(a.name)).join(", ")}: +${potencyOf(item)} circumstance bonus to DB while within the weapon's reach.` : (potencyOf(item) > 0 ? "No ally is within the weapon's reach now." : "The weapon has no potency rune: there is no bonus to lend."), "Measured again at the start of each of your turns; an ally who leaves the reach keeps it until then."]);
  }
}

/** trgPrimeTurnEnded: as the wielder's own turn begins, Guardian's allies are measured again. */
export async function onTurnEndedB11(ctx = {}) {
  const actor = ctx.combat?.combatant?.actor;
  if (!actor || !S().forMe(actor)) return;
  await preloadBlock11();
  for (const weapon of itemsOf(actor)) if (weapon.type === "weapon" && runeState(weapon, "eosGuardian") && runeOn(weapon, "eosGuardian")) await guardianSync(actor, weapon, true);
}

/** deleteCombat: Echoing Strikes "resets when the encounter ends" (R5). */
export async function onCombatDeletedB11(combat) {
  for (const c of Array.from(combat?.combatants ?? [])) {
    const actor = c.actor;
    if (!actor || !S().forMe(actor)) continue;
    for (const weapon of itemsOf(actor)) if (whole(weapon.getFlag?.(MODULE_ID, "echoing")) > 0) await weapon.setFlag(MODULE_ID, "echoing", 0);
  }
}

/* ------------------------------------------------------------------ */
/* What is worn, kept as effects                                        */
/* ------------------------------------------------------------------ */

/**
 * The effects a creature's worn runes and items keep on it, by key. Pure:
 * `facts` is what was read off the creature.
 */
export function wornEffects({ aethiric = false, mistveil = false, conviction = 0, rageAmulet = 0, raging = false, satchel = false } = {}) {
  const out = {};
  if (aethiric) out.aethiric = { name: "Aethiric Vision: See Invisible (clearly)", system: { seeInvisible: "clear" }, img: "icons/svg/eye.svg" };
  if (mistveil) out.mistveil = { name: "Mistveil: Blur (Concealed; cannot be used to hide)", statuses: ["concealed"], img: "icons/svg/blind.svg" };
  if (whole(conviction) > 0) out.conviction = { name: `Conviction Cloak: +${whole(conviction)} conviction maximum`, changes: [{ key: "system.resources.conviction.max", type: "add", value: String(whole(conviction)), priority: 20 }], img: "icons/svg/upgrade.svg" };
  if (whole(rageAmulet) > 0 && raging) out.rageAmulet = { name: `Rage Amulet: +${whole(rageAmulet)} item bonus while raging`, conditionals: rageAmuletRows(rageAmulet), img: "icons/svg/terror.svg" };
  if (satchel) out.satchel = { name: "Never Ending Sawbones Satchel: Healer's Bounty", conditionals: [{ kind: "modifier", value: 3, type: "circumstance", label: "Healer's Bounty", scope: "Medicine checks made with the satchel's supplies — tick if so", auto: false, when: { checkTypes: ["skill"], subjects: ["medicine"] } }], img: "icons/svg/heal.svg" };
  return out;
}

const SYNCING = new Set();
/** Keep a creature's worn effects in step with what it wears. Run for whoever answers for the creature. */
export async function syncWornB11(actor) {
  if (!actor || !S().forMe(actor) || SYNCING.has(actor.uuid)) return;
  SYNCING.add(actor.uuid);
  try {
    await preloadBlock11();
    const amulet = wornItem(actor, "rageAmulet");
    const want = wornEffects({
      aethiric: Boolean(carrier(actor, "eosAethiricVision", ["armour"])),
      mistveil: Boolean(carrier(actor, "eosMistveil", ["armour"])),
      conviction: whole(b11Of(wornItem(actor, "convictionCloak"))?.value),
      rageAmulet: whole(b11Of(amulet)?.value),
      raging: amulet ? Boolean(await h().isRaging(actor)) : false,
      satchel: Boolean(wornItem(actor, "satchel"))
    });
    const have = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.b11Worn);
    const drop = have.filter((e) => want[e.flags[MODULE_ID].b11Worn]?.name !== e.name).map((e) => e.id);
    const kept = new Set(have.filter((e) => !drop.includes(e.id)).map((e) => e.flags[MODULE_ID].b11Worn));
    const make = Object.entries(want).filter(([key]) => !kept.has(key)).map(([key, spec]) => effect11(spec.name, { ...spec, module: { b11Worn: key } }));
    if (drop.length) await actor.deleteEmbeddedDocuments("ActiveEffect", drop);
    if (make.length) await actor.createEmbeddedDocuments("ActiveEffect", make);
  } finally { SYNCING.delete(actor.uuid); }
}
/** createItem / updateItem / deleteItem. */
export async function onItemChangedB11(item) {
  if (item?.parent?.documentName === "Actor" && ["armour", "shield", "gear"].includes(item.type)) await syncWornB11(item.parent);
}
/** createActiveEffect / deleteActiveEffect: a rage beginning or ending (the Rage Amulet). */
export async function onEffectChangedB11(effect) {
  const actor = effect?.parent;
  if (actor?.documentName !== "Actor" || effect.flags?.[MODULE_ID]?.b11Worn || !itemsOf(actor).some((i) => b11Of(i)?.kind === "rageAmulet")) return;
  await syncWornB11(actor);
}

/* ------------------------------------------------------------------ */
/* The wondrous items' own uses                                         */
/* ------------------------------------------------------------------ */

/** Defender's Charm: "one specific physical damage type (chosen when the item is first created)" — asked as it is first invested. */
export async function defendersCharmPrepare(item) {
  if (b11Of(item)?.kind !== "defendersCharm" || PHYSICAL.includes(lower(b11Of(item)?.value))) return null;
  const picked = await h().chooseFromList("Defender's Charm", "Which physical damage type was this charm made against? It is fixed from now on.", PHYSICAL.map((t) => [t, t.charAt(0).toUpperCase() + t.slice(1)]));
  if (!PHYSICAL.includes(lower(picked))) return { refused: "choose the damage type it was made against to invest it" };
  await item.update({
    [`flags.${MODULE_ID}.b11.value`]: lower(picked),
    [`flags.${SYSTEM_ID}.wondrous.abilities`]: [{ kind: "resistance", damageType: lower(picked), label: "Defender's Charm" }]
  });
  return null;
}

async function useGoblet(actor, item) {
  const picked = await h().chooseFromList("Goblet of Health", "The liquid becomes a level 9…", GOBLET.choices.map((n) => [n, n]));
  if (!GOBLET.choices.includes(picked)) return false;
  const pack = globalThis.game?.packs?.get(`${SYSTEM_ID}.alchemical`);
  const entry = pack ? Array.from(pack.index ?? []).find((e) => e.name === picked) : null;
  const doc = entry ? await pack.getDocument(entry._id) : null;
  if (!doc) return warn(`Goblet of Health: the core's ${picked} was not found.`);
  const data = doc.toObject();
  delete data._id;
  data.name = `${picked} (Goblet of Health)`;
  data.system = { ...data.system, quantity: 1, itemLevel: GOBLET.level, price: 0 };
  foundry.utils.setProperty(data, `flags.${MODULE_ID}.gobletUntil`, now() + GOBLET.seconds);
  await actor.createEmbeddedDocuments("Item", [data]);
  await card(actor, "Goblet of Health", [`The liquid becomes a level ${GOBLET.level} <strong>${esc(picked)}</strong>, now on ${esc(actor.name)}'s sheet.`, "If it is not drunk within 1 minute it evaporates: delete it then."]);
  return true;
}
async function usePanachePendant(actor) {
  if (B4_EXT.signatureReady?.(actor)) return warn("Panache Pendant: your Signature Act is not spent.");
  if (!(await B4_EXT.restoreSignature?.(actor))) return warn("Panache Pendant: you have no Signature Act to refocus.");
  await card(actor, "Panache Pendant", ["Your Signature Act is refocused.", "<em>Once a day.</em>"]);
  return true;
}
async function useRevealingLamp(actor, item) {
  const lit = Array.from(actor.effects ?? []).filter((e) => e.flags?.[MODULE_ID]?.revealingLamp);
  if (lit.length) await actor.deleteEmbeddedDocuments("ActiveEffect", lit.map((e) => e.id));
  await actor.createEmbeddedDocuments("ActiveEffect", [effect11("Revealing Lamp: lit (invisible and ethereal creatures within 20 feet are revealed)", { module: { revealingLamp: true }, expiry: timed(LAMP.seconds), img: item?.img || "icons/svg/light.svg" })]);
  await card(actor, "Revealing Lamp", [`Lit: for one hour its soft blue light reveals all that is hidden from the naked eye within ${LAMP.radius} feet, invisible and ethereal creatures included.`, "It consumes 1 pint of oil: take it off the sheet. Revealing the creatures on the map is the GM's."]);
  return true;
}

export const B11_ITEM_AUTOMATIONS = Object.freeze({
  "eos-goblet-of-health": { hint: "Goblet of Health: turn a non-magical liquid into a level 9 Anti-Plague or Antitoxin.", use: useGoblet },
  "eos-panache-pendant": { hint: "Panache Pendant: refocus your Signature Act, once a day.", use: usePanachePendant },
  "eos-revealing-lamp": { hint: "Revealing Lamp: light it for one hour (1 pint of oil).", use: useRevealingLamp }
});

/* ------------------------------------------------------------------ */
/* Battle Tabard, through Block 4's Commanding Presence                 */
/* ------------------------------------------------------------------ */

const USED_TODAY = "wondrousUsedToday";
/** The Tabard's one Commanding Presence a day at no conviction cost (R11): is it still to be used? */
export const tabardReady = (actor) => { const t = wornItem(actor, "battleTabard"); return Boolean(t && !t.flags?.[SYSTEM_ID]?.[USED_TODAY]); };

/**
 * Block 4 spends a "command bonus" before the Warlord's own conviction
 * (Tactical Commander's, Block 8). The Tabard's free use joins it: the
 * encounter's bonus point first (it is lost with the encounter), then the
 * Tabard's, which the core's daily preparation restores.
 */
export function installBlock11Extensions(ext = B4_EXT) {
  const bonus = ext.commandBonus;
  const spend = ext.spendCommandBonus;
  ext.commandBonus = (actor) => whole(bonus?.(actor)) + (tabardReady(actor) ? 1 : 0);
  ext.spendCommandBonus = async (actor) => {
    if (await spend?.(actor)) return true;
    const tabard = tabardReady(actor) ? wornItem(actor, "battleTabard") : null;
    if (!tabard) return false;
    await tabard.setFlag(SYSTEM_ID, USED_TODAY, true);
    await card(actor, "Battle Tabard", ["This Commanding Presence costs no conviction: the Tabard's one a day."]);
    return true;
  };
  ext.commandRange = (actor) => (wornItem(actor, "battleTabard") ? TABARD_RANGE : 30);
  return ext;
}
