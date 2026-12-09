/**
 * Echoes of Steel — Block 12a: Chapter 7, Mass Combat. The rules as figures.
 *
 * Pure: no Foundry. Everything the unit sheet and its buttons decide is
 * decided here, so the harness can read it.
 *
 * AS RULED BY GRAHAM, 9 December 2026
 * (docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12.md):
 *   Q1  a unit is an actor on the core's vehicle pattern: an NPC (the
 *       average member's stat block) carrying the unit block in this
 *       module's flags, with its own sheet;
 *   Q3  the casualty table's Morale penalty and the Morale table's
 *       "additional" one stack: −4 below 50%, −8 below 25%;
 *   Q6  readings R1 to R18 of the audit stand.
 */

export const MODULE_ID = "trg-echoes-of-steel";

const whole = (v) => Math.trunc(Number(v) || 0);
const lower = (v) => String(v ?? "").trim().toLowerCase();

/* ------------------------------------------------------------------ */
/* The unit block                                                       */
/* ------------------------------------------------------------------ */

/** Training (the Morale table's first four rows). */
export const TRAINING = Object.freeze({
  green: { label: "Green, unwilling, starving, badly supplied or pressed", morale: -2 },
  ordinary: { label: "Ordinary trained troops", morale: 0 },
  veteran: { label: "Veteran troops", morale: 1 },
  elite: { label: "Elite troops, fanatics, sworn guards or magically conditioned", morale: 2 }
});

/** Morale states, steadiest first. */
export const MORALE_STATES = Object.freeze(["steady", "shaken", "broken", "routing"]);
export const MORALE_STATE = Object.freeze({
  steady: { label: "Steady", ab: 0, db: 0, morale: 0 },
  shaken: { label: "Shaken", ab: -2, db: -2, morale: -2 },
  broken: { label: "Broken", ab: -4, db: -4, morale: -4 },
  routing: { label: "Routing", ab: 0, db: 0, morale: 0 }
});

/** The unit block as stored, every field present. */
export function normaliseUnit(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  const original = Math.max(1, whole(r.original) || 1);
  const soldierHP = Math.max(1, whole(r.soldierHP) || 1);
  const max = original * soldierHP;
  const hp = r.hp === undefined || r.hp === null || r.hp === "" ? max : Math.max(0, Math.min(max, whole(r.hp)));
  return {
    unitType: String(r.unitType ?? ""),
    original, soldierHP, hp,
    training: TRAINING[r.training] ? r.training : "ordinary",
    moraleOther: whole(r.moraleOther),
    moraleOtherNote: String(r.moraleOtherNote ?? ""),
    commanderUuid: String(r.commanderUuid ?? ""),
    subCommanders: Math.max(0, whole(r.subCommanders)),
    morale: MORALE_STATES.includes(r.morale) ? r.morale : "steady",
    order: ORDERS[r.order] ? r.order : "",
    orderTurn: whole(r.orderTurn),
    // The battle turn Command Aid was given (Graham, 9 December 2026: Aid is "instead of issuing a special order").
    aidTurn: whole(r.aidTurn),
    weaponId: String(r.weaponId ?? ""),
    damageFormula: String(r.damageFormula ?? ""),
    damageType: String(r.damageType ?? ""),
    rangeFeet: Math.max(0, whole(r.rangeFeet)),
    frontage: Math.max(0, whole(r.frontage)),
    mods: Array.isArray(r.mods) ? r.mods.filter((m) => m && typeof m === "object").map(normaliseMod) : [],
    phase: PHASES.includes(r.phase) ? r.phase : "command",
    attacked: Boolean(r.attacked),
    moved: Boolean(r.moved),
    lostAtBattleStart: r.lostAtBattleStart === undefined ? null : whole(r.lostAtBattleStart),
    // Block 12b: the fortification it stands in, its attached hero, the siege engine it crews.
    fortUuid: String(r.fortUuid ?? ""),
    heroUuid: String(r.heroUuid ?? ""),
    siege: normaliseSiegeState(r.siege)
  };
}

/**
 * A crew's siege engine (Block 12b): which of the unit's engines it works,
 * whether an Exotic engine's crew is trained, whether it is loaded, how many
 * Recovery Phases its reload still needs, and the turn a Siege Engineer's
 * extra attack was paid for.
 */
export function normaliseSiegeState(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  return {
    engineId: String(r.engineId ?? ""),
    trained: Boolean(r.trained),
    loaded: r.loaded === undefined ? true : Boolean(r.loaded),
    reloadLeft: Math.max(0, whole(r.reloadLeft)),
    extraStamp: whole(r.extraStamp)
  };
}

/* ------------------------------------------------------------------ */
/* Unit HP, soldiers, losses                                            */
/* ------------------------------------------------------------------ */

/** "Active Soldiers = remaining Unit HP divided by Soldier HP, rounded up. Active Soldiers cannot exceed the unit's original number." */
export function activeSoldiers(hp, soldierHP, original) {
  const h = Math.max(0, whole(hp));
  const s = Math.max(1, whole(soldierHP));
  return Math.min(Math.max(0, whole(original)), Math.ceil(h / s));
}

/**
 * The casualty tier: 0 (75% or more), 1 (less than 75%), 2 (less than 50%),
 * 3 (less than 25%). Each tier's penalty replaces the one before (R1).
 */
export function casualtyTier(active, original) {
  const o = Math.max(1, whole(original));
  const ratio = Math.max(0, whole(active)) / o;
  if (ratio < 0.25) return 3;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 1;
  return 0;
}
export const CASUALTY = Object.freeze([
  { label: "75% or more", penalty: 0, moraleExtra: 0 },
  { label: "less than 75%", penalty: -1, moraleExtra: 0 },
  // Q3: the Morale table's "Unit is below 50% active soldiers: Additional −2" stacks with the casualty table's −2.
  { label: "less than 50%", penalty: -2, moraleExtra: -2 },
  { label: "less than 25%", penalty: -4, moraleExtra: -4 }
]);

/** The Morale checks a fall in strength sets off: one on crossing below 50%, one on crossing below 25%. */
export function lossTriggers(beforeTier, afterTier) {
  const out = [];
  if (beforeTier < 2 && afterTier >= 2) out.push("below50");
  if (beforeTier < 3 && afterTier >= 3) out.push("below25");
  return out;
}

/* ------------------------------------------------------------------ */
/* Commanders                                                           */
/* ------------------------------------------------------------------ */

/** "A commander can effectively command up to 50 soldiers … with the Leadership feat 100." */
export function commandCapacity(leadership) { return leadership ? 100 : 50; }
/** Sub-commanders needed: one "for every full or partial 50 soldiers beyond" the commander's capacity. */
export function subCommandersNeeded(soldiers, leadership) {
  const beyond = Math.max(0, whole(soldiers) - commandCapacity(leadership));
  return Math.ceil(beyond / 50);
}
/** Is the unit short of sub-commanders? Then "−2 Morale and … all orders except Advance, Hold Ground, Disengage, and Rally" are lost. */
export function commandShort({ soldiers = 0, leadership = false, subCommanders = 0, hasCommander = true } = {}) {
  if (!hasCommander) return false;
  return whole(subCommanders) < subCommandersNeeded(soldiers, leadership);
}

/* ------------------------------------------------------------------ */
/* Orders                                                               */
/* ------------------------------------------------------------------ */

export const PHASES = Object.freeze(["command", "movement", "attack", "morale", "recovery"]);
export const PHASE_LABEL = Object.freeze({ command: "1. Command", movement: "2. Movement", attack: "3. Attack", morale: "4. Morale", recovery: "5. Recovery" });

/**
 * The nine orders. `ab`, `db` are standing modifiers while the order holds;
 * `until` is when they end: "nextCommand" (the unit's next Command Phase,
 * the start of its next turn) or "endOfTurn" (R7).
 */
export const ORDERS = Object.freeze({
  advance: { label: "Advance", mp: 1, attack: true, text: "The unit moves up to its MP and may attack normally." },
  charge: { label: "Charge", mp: 2, attack: true, attackAB: 2, db: -2, until: "nextCommand", text: "The unit moves up to double MP toward an enemy and attacks with +2 AB. It suffers -2 DB until the beginning of its next Command Phase. The movement must be reasonably direct." },
  holdGround: { label: "Hold Ground", mp: 0, attack: true, db: 4, until: "nextCommand", text: "The unit does not move. It gains +4 DB and +2 Morale against fear, forced movement, and rout checks until its next Command Phase." },
  flanking: { label: "Flanking Manoeuvre", mp: 1, attack: true, until: "endOfTurn", text: "The unit attempts to strike from an exposed side. If it can reach a flank or rear position, it gains +2 AB for its attack this turn. If both opposing units use this order against each other, neither gains the bonus." },
  disengage: { label: "Disengage", mp: 1, attack: true, db: -2, until: "nextCommand", text: "The unit withdraws from adjacency without provoking opportunity attacks or immediate free attacks. It suffers -2 DB until its next Command Phase." },
  reposition: { label: "Reposition", mp: 1, attack: false, text: "The unit moves up to its MP, changes facing, passes through friendly lines where space allows, or takes a better battlefield position. It cannot attack unless a feat, commander ability, or scenario rule allows it." },
  brace: { label: "Brace", mp: 0, attack: true, until: "nextCommand", text: "The unit holds weapons ready against an incoming charge. Until its next Command Phase, it gains +2 DB against Charge attacks and +2 AB on its first attack against a Charging unit." },
  volley: { label: "Volley / Focus Fire", mp: 0, attack: true, until: "endOfTurn", text: "A ranged unit that does not move gains +2 AB with ranged attacks this turn. It loses this benefit if a hostile unit becomes adjacent before it attacks." },
  rally: { label: "Rally", mp: 0, attack: true, text: "A commander with the Leadership feat attempts to improve the unit's morale state. See Rallying." }
});
/** Orders a unit with no commander (or one that cannot understand orders) may take. */
export const UNCOMMANDED_ORDERS = Object.freeze(["advance", "holdGround"]);
/** Orders left to a unit short of sub-commanders. */
export const SHORT_COMMAND_ORDERS = Object.freeze(["advance", "holdGround", "disengage", "rally"]);

/**
 * Which orders may the unit be given now, and why not the rest.
 * @returns {{allowed: string[], refused: Object<string,string>}}
 */
/**
 * COMMAND AID IS INSTEAD OF A SPECIAL ORDER. "A commander may aid the unit
 * instead of issuing a special order, or as part of a class feature that
 * allows both." Graham, 9 December 2026: Command Aid is refused once the unit
 * has been given an order other than Advance or Hold Ground this Command
 * Phase, and such an order is refused once Command Aid has been given. Only
 * in an encounter: outside one there is no Command Phase to share.
 */
export const PLAIN_ORDERS = Object.freeze(["advance", "holdGround"]);
export const AID_INSTEAD = "Command Aid was given this Command Phase, instead of a special order";
export function aidRefusal({ order = "", orderTurn = 0, now = 0 } = {}) {
  if (!now || !order || orderTurn !== now || PLAIN_ORDERS.includes(order)) return "";
  return `${ORDERS[order]?.label ?? order} was given this Command Phase: a commander may Aid instead of issuing a special order`;
}
export const aidGivenNow = ({ aidTurn = 0, now = 0 } = {}) => Boolean(now) && aidTurn === now;

export function ordersOpen({ hasCommander = true, short = false, morale = "steady", leadership = false, ranged = false, aidGiven = false } = {}) {
  const refused = {};
  for (const key of Object.keys(ORDERS)) {
    if (aidGiven && !PLAIN_ORDERS.includes(key)) { refused[key] = AID_INSTEAD; continue; }
    if (!hasCommander && !UNCOMMANDED_ORDERS.includes(key)) refused[key] = "no commander: only Advance or Hold Ground";
    else if (short && !SHORT_COMMAND_ORDERS.includes(key)) refused[key] = "too few sub-commanders: only Advance, Hold Ground, Disengage or Rally";
    else if (morale === "routing" && key !== "rally") refused[key] = "Routing: the unit flees";
    else if (key === "charge" && (morale === "shaken" || morale === "broken")) refused[key] = `${MORALE_STATE[morale].label}: cannot Charge`;
    else if ((key === "flanking" || key === "advance") && morale === "broken") refused[key] = "Broken: cannot Advance toward an enemy or Flank";
    else if (key === "rally" && !leadership) refused[key] = "only a commander with the Leadership feat can Rally";
    else if (key === "rally" && morale === "steady") refused[key] = "the unit is steady";
    else if (key === "volley" && !ranged) refused[key] = "a ranged unit's order";
  }
  return { allowed: Object.keys(ORDERS).filter((k) => !refused[k]), refused };
}

/* ------------------------------------------------------------------ */
/* Modifiers                                                            */
/* ------------------------------------------------------------------ */

/**
 * A temporary modifier on the unit: an order's, an Aid's, a Morale result's.
 * `until`: "nextCommand" | "endOfTurn" | "endOfNextTurn". `vs`: a condition
 * the modifier only meets ("charge" for Brace).
 */
export function normaliseMod(m = {}) {
  return {
    key: String(m.key ?? ""), label: String(m.label ?? ""),
    ab: whole(m.ab), db: whole(m.db), morale: whole(m.morale), saves: whole(m.saves), dmg: whole(m.dmg),
    until: ["nextCommand", "endOfTurn", "endOfNextTurn"].includes(m.until) ? m.until : "nextCommand",
    vs: String(m.vs ?? ""), turnsSeen: whole(m.turnsSeen)
  };
}

/** The modifiers an order lays when it is given. */
export function orderMods(key, { shieldWall = false } = {}) {
  const o = ORDERS[key];
  if (!o) return [];
  const out = [];
  if (key === "charge") out.push({ key: "order:charge", label: "Charge", db: -2, until: "nextCommand" });
  if (key === "holdGround") {
    out.push({ key: "order:holdGround", label: "Hold Ground", db: 4, until: "nextCommand" });
    // Shield Wall Doctrine: "This increases the unit's DB by +2 until the beginning of their next turn."
    if (shieldWall) out.push({ key: "order:shieldWall", label: "Shield wall (Shield Wall Doctrine)", db: 2, until: "nextCommand" });
  }
  if (key === "disengage") out.push({ key: "order:disengage", label: "Disengage", db: -2, until: "nextCommand" });
  if (key === "brace") out.push({ key: "order:brace", label: "Brace (against a Charge)", db: 2, until: "nextCommand", vs: "charge" });
  return out.map(normaliseMod);
}

/** Which modifiers end now: at the start of the unit's turn, or at its end. */
/**
 * New modifiers, stamped for the turn they arise in (R7). One lasting "until
 * the end of its next turn" that arises outside the unit's own turn ends with
 * the unit's next turn; one that arises in its own turn outlasts this turn
 * and ends with the next.
 */
export function stampMods(mods = [], ownTurn = true) {
  return mods.map((raw) => {
    const m = normaliseMod(raw);
    return m.until === "endOfNextTurn" && !ownTurn ? { ...m, turnsSeen: 1 } : m;
  });
}

export function expireMods(mods = [], when) {
  const keep = [];
  for (const raw of mods) {
    const m = normaliseMod(raw);
    if (when === "turnStart" && m.until === "nextCommand") continue;
    if (when === "turnEnd" && m.until === "endOfTurn") continue;
    if (when === "turnEnd" && m.until === "endOfNextTurn") {
      if (m.turnsSeen >= 1) continue;
      keep.push({ ...m, turnsSeen: m.turnsSeen + 1 });
      continue;
    }
    keep.push(m);
  }
  return keep;
}

/* ------------------------------------------------------------------ */
/* The unit's numbers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Morale Bonus: average Will + training + commander + losses + state + GM
 * (R5, Q3). `vsFear` adds Hold Ground's +2 (R8).
 * @returns {{total:number, rows:{label:string,value:number}[]}}
 */
export function moraleBonus({ will = 0, training = "ordinary", hasCommander = false, leadership = false, tier = 0, morale = "steady", short = false, other = 0, otherNote = "", mods = [], vsFear = false, order = "" } = {}) {
  const rows = [{ label: "Average Will", value: whole(will) }];
  const t = TRAINING[training] ?? TRAINING.ordinary;
  if (t.morale) rows.push({ label: t.label, value: t.morale });
  if (hasCommander) rows.push({ label: leadership ? "Commander with Leadership" : "Commander attached", value: leadership ? 2 : 1 });
  const c = CASUALTY[tier] ?? CASUALTY[0];
  if (c.penalty) rows.push({ label: `Losses: ${c.label}`, value: c.penalty });
  if (c.moraleExtra) rows.push({ label: `Below ${tier === 3 ? "25" : "50"}% active soldiers (additional)`, value: c.moraleExtra });
  const s = MORALE_STATE[morale] ?? MORALE_STATE.steady;
  if (s.morale) rows.push({ label: s.label, value: s.morale });
  if (short) rows.push({ label: "Too few sub-commanders", value: -2 });
  for (const m of mods) if (m.morale) rows.push({ label: m.label, value: m.morale });
  if (vsFear && order === "holdGround") rows.push({ label: "Hold Ground (fear, forced movement or rout)", value: 2 });
  if (whole(other)) rows.push({ label: otherNote || "GM adjustment", value: whole(other) });
  return { total: rows.reduce((a, r) => a + r.value, 0), rows };
}

/** The unit's battlefield AB and DB beyond the member's own: losses, state, standing modifiers. */
export function battlefieldMods({ tier = 0, morale = "steady", mods = [], vs = "" } = {}) {
  const ab = [], db = [];
  const c = CASUALTY[tier] ?? CASUALTY[0];
  if (c.penalty) { ab.push({ label: `Losses: ${c.label}`, value: c.penalty }); db.push({ label: `Losses: ${c.label}`, value: c.penalty }); }
  const s = MORALE_STATE[morale] ?? MORALE_STATE.steady;
  if (s.ab) ab.push({ label: s.label, value: s.ab });
  if (s.db) db.push({ label: s.label, value: s.db });
  for (const m of mods) {
    if (m.vs && m.vs !== vs) continue;
    if (m.ab) ab.push({ label: m.label, value: m.ab });
    if (m.db) db.push({ label: m.label, value: m.db });
  }
  return { ab, db };
}

/** Saves: the member's, plus Aid Saves and like modifiers. */
/** Damage added to the one soldier's damage (an attached hero's Champion's Strike, Block 12b). */
export function damageMods({ mods = [] } = {}) {
  return mods.filter((m) => m.dmg).map((m) => ({ label: m.label, value: m.dmg }));
}

export function saveMods({ mods = [] } = {}) {
  return mods.filter((m) => m.saves).map((m) => ({ label: m.label, value: m.saves }));
}

/** "A unit's MP equals the slowest member's Speed divided by 5, rounded down." */
export const movementPoints = (speedFeet) => Math.max(0, Math.floor(whole(speedFeet) / 5));

/* ------------------------------------------------------------------ */
/* Attacking                                                            */
/* ------------------------------------------------------------------ */

/** R3: a weapon's Range ÷ 50 feet is one increment in hexes; six increments at most; −4 for each beyond the first. */
export function battlefieldRange(rangeFeet) {
  const f = whole(rangeFeet);
  if (f <= 0) return null;
  const increment = Math.max(1, Math.floor(f / 50));
  return { increment, max: increment * 6 };
}
export function rangePenalty(hexes, rangeFeet) {
  const r = battlefieldRange(rangeFeet);
  if (!r) return { allowed: whole(hexes) <= 1, penalty: 0 };
  const h = Math.max(1, whole(hexes));
  if (h > r.max) return { allowed: false, penalty: 0 };
  return { allowed: true, penalty: -4 * Math.max(0, Math.ceil(h / r.increment) - 1) };
}

/** The multiple attack penalty: −5 / −10, or −4 / −8 with Agile. */
export const multipleAttackPenalty = (n, agile = false) => (whole(n) <= 1 ? 0 : (agile ? -4 : -5) * Math.min(2, whole(n) - 1));

/**
 * The situational rows of a unit's attack.
 * @param {object} o
 * @param {string} o.order the attacker's order
 * @param {"front"|"flank"|"rear"} o.side
 * @param {boolean} o.flankReached Flanking Manoeuvre reached a flank or rear
 * @param {boolean} o.bothFlanking both units used Flanking Manoeuvre against each other
 * @param {boolean} o.targetCharging the target is a Charging unit
 * @param {boolean} o.braceFirst the attacker Braced and this is its first attack
 * @param {boolean} o.ranged
 * @param {boolean} o.moved the attacker moved this turn
 * @param {boolean} o.adjacentHostile a hostile unit is adjacent
 * @param {number} o.attackNumber 1, 2, 3
 */
export function attackRows({ order = "", side = "front", flankReached = false, bothFlanking = false, targetCharging = false, braceFirst = false, ranged = false, moved = false, adjacentHostile = false, attackNumber = 1, agile = false, rangePenaltyValue = 0, untrainedExotic = false, underCrewed = false } = {}) {
  const rows = [];
  if (order === "charge") rows.push({ label: "Charge", value: 2 });
  if (side === "flank") rows.push({ label: "Against a flank", value: 1 });
  if (side === "rear") rows.push({ label: "Against the rear", value: 2 });
  if (order === "flanking" && flankReached && !bothFlanking) rows.push({ label: "Flanking Manoeuvre", value: 2 });
  if (order === "brace" && braceFirst && targetCharging) rows.push({ label: "Brace (first attack against a Charging unit)", value: 2 });
  if (order === "volley" && ranged && !moved && !adjacentHostile) rows.push({ label: "Volley / Focus Fire", value: 2 });
  const map = multipleAttackPenalty(attackNumber, agile);
  if (map) rows.push({ label: `Multiple attack penalty (attack ${whole(attackNumber)})`, value: map });
  if (rangePenaltyValue) rows.push({ label: "Range", value: whole(rangePenaltyValue) });
  return rows;
}

/** Why a unit may not attack now, or "". */
export function attackRefusal({ morale = "steady", order = "", ranged = false, adjacentHostile = false, attacked = false, extraAttack = false } = {}) {
  if (morale === "routing") return "a Routing unit cannot attack";
  if (order && ORDERS[order] && !ORDERS[order].attack) return `the ${ORDERS[order].label} order does not attack`;
  if (ranged && adjacentHostile) return "a ranged unit cannot make ranged attacks while a hostile unit is adjacent";
  if (attacked && !extraAttack) return "the unit has already attacked this turn";
  return "";
}

/**
 * The unit's damage: one soldier's damage, after the target soldier's
 * defences, times the attackers (R4: a critical's extra dice are rolled into
 * the one soldier's damage before this).
 */
export function unitDamage({ individual = 0, attackers = 0, frontage = 0 } = {}) {
  const n = Math.max(0, whole(attackers));
  const cap = whole(frontage) > 0 ? Math.min(n, whole(frontage)) : n;
  return { each: Math.max(0, whole(individual)), attackers: cap, total: Math.max(0, whole(individual)) * cap };
}

/** A soldier's damage formula with a critical's extra dice of the weapon's own die. */
export function withCriticalDice(formula, bonusDice) {
  const f = String(formula ?? "").trim();
  const n = whole(bonusDice);
  if (!n) return f;
  const m = /^(\d*)d(\d+)(.*)$/i.exec(f);
  if (!m) return f;
  return `${whole(m[1] || 1) + n}d${m[2]}${m[3]}`;
}

/** Applying damage to a unit: its new HP, active soldiers, tier, and the Morale checks set off. */
export function damageUnit(unit, amount) {
  const u = normaliseUnit(unit);
  const beforeActive = activeSoldiers(u.hp, u.soldierHP, u.original);
  const beforeTier = casualtyTier(beforeActive, u.original);
  const hp = Math.max(0, u.hp - Math.max(0, whole(amount)));
  const active = activeSoldiers(hp, u.soldierHP, u.original);
  const tier = casualtyTier(active, u.original);
  return { hp, active, lost: beforeActive - active, beforeTier, tier, triggers: hp > 0 ? lossTriggers(beforeTier, tier) : [], destroyed: hp <= 0 };
}

/** Healing a unit's HP: "It cannot restore dead soldiers during battle" is the GM's; Unit HP is capped at full. */
export function healUnit(unit, amount) {
  const u = normaliseUnit(unit);
  const max = u.original * u.soldierHP;
  const hp = Math.min(max, u.hp + Math.max(0, whole(amount)));
  return { hp, active: activeSoldiers(hp, u.soldierHP, u.original) };
}

/* ------------------------------------------------------------------ */
/* Morale checks, Rally, Aid, Regroup                                   */
/* ------------------------------------------------------------------ */

/** The triggers, and whether Hold Ground's +2 Morale meets them (R8). */
export const MORALE_TRIGGERS = Object.freeze({
  below50: { label: "It falls below 50% of its original soldiers", fear: false },
  below25: { label: "It falls below 25% of its original soldiers", fear: false },
  engaged25: { label: "Below 25% and still engaged at the end of its turn", fear: false },
  commander: { label: "Its commander is slain, captured, routed or visibly defeated", fear: false },
  terror: { label: "Charged by a terrifying enemy, monster, cavalry force or war engine", fear: true },
  allyRout: { label: "An adjacent allied unit routs or is destroyed", fear: true },
  flankRear: { label: "Attacked from the flank or rear", fear: true },
  devastation: { label: "A devastating spell, breath weapon or siege strike", fear: true },
  forced: { label: "Forced movement", fear: true },
  gm: { label: "The battle situation tests ordinary discipline", fear: false },
  regroup: { label: "Regroup and Reform", fear: false }
});
export const MORALE_DC = 10;

/** The outcome ladder, best first (as the core's degrees). */
export const DEGREES = Object.freeze(["heroic", "critical", "success", "partial", "failure", "fumble", "blunder"]);
/** The standing core rule for a result a table does not name (R2). */
export const STANDING = Object.freeze({ heroic: "critical", critical: "success", partial: "failure", fumble: "failure", blunder: "fumble" });
/** The table's own row for a degree, walking the standing rule where it names none. */
export function named(degree, table) {
  let d = degree;
  for (let i = 0; i < 6 && !(d in table); i += 1) d = STANDING[d];
  return d in table ? d : null;
}
/** One step up the ladder (Indomitable Leader). */
export function stepUp(degree) {
  const i = DEGREES.indexOf(degree);
  return i > 0 ? DEGREES[i - 1] : degree;
}

const worsen = (state, steps = 1) => MORALE_STATES[Math.min(MORALE_STATES.length - 1, MORALE_STATES.indexOf(state) + steps)];
const improve = (state, steps = 1) => MORALE_STATES[Math.max(0, MORALE_STATES.indexOf(state) - steps)];

/**
 * A Morale check's result: the new state and any temporary modifier.
 * "Shaken" on a Shaken unit makes it Broken; "Broken" on a Broken unit makes it Routing.
 */
export function moraleResult(state, degree) {
  const s = MORALE_STATES.includes(state) ? state : "steady";
  const becomeShaken = s === "steady" ? "shaken" : s === "shaken" ? "broken" : "routing";
  const becomeBroken = s === "broken" || s === "routing" ? "routing" : "broken";
  switch (degree) {
    case "heroic": return { state: s === "shaken" ? "steady" : s, mods: [{ key: "morale:heroic", label: "Morale check (Heroic)", ab: 1, morale: 1, until: "endOfNextTurn" }], line: "The unit holds firm and gains +1 AB and +1 Morale until the end of its next turn." + (s === "shaken" ? " Shaken is removed." : "") };
    case "critical": return { state: s === "shaken" ? "steady" : s, mods: [], line: "The unit holds firm." + (s === "shaken" ? " Shaken is removed." : "") };
    case "success": return { state: s, mods: [], line: "The unit holds firm." };
    case "partial": return { state: s, mods: [{ key: "morale:partial", label: "Wavering (Morale check, Partial)", ab: -1, until: "endOfNextTurn" }], line: "The unit wavers: −1 AB until the end of its next turn." };
    case "failure": return { state: becomeShaken, mods: [], line: `The unit becomes Shaken${becomeShaken !== "shaken" ? `, and as it already was, ${MORALE_STATE[becomeShaken].label}` : ""}.` };
    case "fumble": return { state: becomeBroken, mods: [], line: s === "broken" || s === "routing" ? "The unit was already Broken: it begins Routing." : "The unit becomes Broken." };
    default: return { state: "routing", mods: [], line: "The unit immediately begins Routing." };
  }
}

/** Rally: DC 15, +2 if Broken, +4 if Routing; Morale Booster +2 on the check. */
export function rallyDC(state) { return 15 + (state === "broken" ? 2 : state === "routing" ? 4 : 0); }
export const RALLY_TABLE = Object.freeze({ heroic: 2, critical: 2, success: 1, failure: 0, fumble: -1, blunder: "rout" });
export function rallyResult(state, degree) {
  const row = named(degree, RALLY_TABLE);
  const v = RALLY_TABLE[row];
  if (v === "rout") return { state: "routing", dispersed: state === "routing", mods: [], line: state === "routing" ? "The unit disperses." : "The unit immediately routes." };
  const next = v > 0 ? improve(state, v) : v < 0 ? worsen(state, -v) : state;
  const mods = row === "heroic" ? [{ key: "rally:heroic", label: "Rallied (Heroic)", morale: 1, until: "endOfNextTurn" }] : [];
  const line = v > 0 ? `The unit's morale improves by ${v === 2 ? "two steps" : "one step"}: ${MORALE_STATE[next].label}.${row === "heroic" ? " +1 Morale until the end of its next turn." : ""}`
    : v < 0 ? `The unit worsens by one step: ${MORALE_STATE[next].label}.` : "No improvement.";
  return { state: next, dispersed: false, mods, line, row };
}

/** Command Aid: DC 15; Heroic +3, Critical +2, Success +1, Partial and Failure nothing, Fumble or Blunder −1. */
export const AID_DC = 15;
export const AID_KINDS = Object.freeze({ offensive: { label: "Aid Offensive", field: "ab" }, defensive: { label: "Aid Defensive", field: "db" }, morale: { label: "Aid Morale", field: "morale" }, saves: { label: "Aid Saves", field: "saves", leadership: true } });
export const AID_TABLE = Object.freeze({ heroic: 3, critical: 2, success: 1, partial: 0, failure: 0, fumble: -1, blunder: -1 });
export function aidResult(kind, degree) {
  const k = AID_KINDS[kind];
  if (!k) return null;
  const v = AID_TABLE[degree] ?? 0;
  if (!v) return { value: 0, mods: [], line: degree === "partial" ? "No bonus, but no penalty." : "No bonus." };
  return { value: v, mods: [{ key: `aid:${kind}`, label: `${k.label} (${degree})`, [k.field]: v, until: "nextCommand" }], line: `${v > 0 ? "+" : ""}${v} to ${k.field === "ab" ? "AB" : k.field === "db" ? "DB" : k.field === "morale" ? "Morale" : "saves"} until the unit's next Command Phase${v < 0 ? ", as orders become confused" : ""}.` };
}

/** Regroup and Reform: DC 10 Morale; Success removes the Partial penalty or one −1 of disorder; Critical or Heroic may also remove Shaken (R2: nothing below Success). */
export function regroupResult(state, mods = [], degree) {
  const ok = ["heroic", "critical", "success"].includes(degree);
  if (!ok) return { state, mods, line: "The unit does not reform." };
  const i = mods.findIndex((m) => m.key === "morale:partial" || (m.key?.startsWith?.("aid:") && (m.ab === -1 || m.db === -1 || m.morale === -1 || m.saves === -1)));
  const kept = i >= 0 ? mods.filter((_, j) => j !== i) : mods;
  const unshaken = (degree === "heroic" || degree === "critical") && state === "shaken";
  return { state: unshaken ? "steady" : state, mods: kept, line: [i >= 0 ? `Removed: ${mods[i].label}.` : "Nothing of disorder to remove.", unshaken ? "Shaken is removed." : ""].filter(Boolean).join(" ") };
}
/** May the unit Regroup and Reform? "not adjacent to a hostile unit and did not attack this turn"; never from Broken or Routing. */
export function regroupRefusal({ adjacentHostile = false, attacked = false, morale = "steady" } = {}) {
  if (adjacentHostile) return "a hostile unit is adjacent";
  if (attacked) return "the unit attacked this turn";
  if (morale === "broken" || morale === "routing") return "Broken and Routing units need Rallying";
  return "";
}

/* ------------------------------------------------------------------ */
/* After the battle                                                     */
/* ------------------------------------------------------------------ */

/** "As a default, half of the soldiers lost … are dead, captured, or missing, while the other half are wounded or scattered and may return." */
export function afterBattle(original, active) {
  const lost = Math.max(0, whole(original) - whole(active));
  const dead = Math.ceil(lost / 2);
  return { lost, dead, recoverable: lost - dead };
}

/* ------------------------------------------------------------------ */
/* Turn order                                                           */
/* ------------------------------------------------------------------ */

/** "Act from highest Morale Bonus to lowest. If two units have the same Morale Bonus, the unit with the better commander acts first." The commander's own Morale contribution breaks the tie, then the GM. */
export function initiativeValue(morale, commanderBonus = 0) {
  return whole(morale) + Math.max(0, Math.min(9, whole(commanderBonus))) / 10;
}
