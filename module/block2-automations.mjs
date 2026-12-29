/**
 * Echoes of Steel Block 2 — what Chapter 4's skill actions DO once the
 * system has rolled them (module/skill-actions.mjs holds the actions).
 *
 * Two hooks of the system's carry it, as they carry Inner Tempest's:
 *
 *   trgPrimeActionAttempt   synchronous, before anything is spent: a
 *                           target the action needs, a lockout, "you are
 *                           raging", the Realistic Language Learning switch.
 *   trgPrimeActionResolved  after the card, with the degree. Where the GM
 *                           sets the DC ("against: none") it fires once
 *                           without a degree and again with it.
 *
 * A bonus is an ActiveEffect carrying the system's own declarations
 * (`conditionals`, `defenceDC`, `strikeDamageRider`, `oneAttack`), so the
 * system's roll dialog and damage roll do the work.
 *
 * WHAT THE GM ALONE SEES goes through the acting GM's client: Diagnose's
 * findings and its Fumble (Graham, 30 November 2026: "Keep in on the GM
 * card"), and the language methods' weeks. A card a player's client made
 * would be readable by that player.
 *
 * Imports nothing from the system: helpers come from
 * game.trgPrime.modules.helpers at call time, so the harness loads this
 * file without Foundry and drives the pure parts.
 */
import { SKILL_ACTIONS, SKILL_ACTION_KEYS, TREAT_ACTIONS, MOMENTUM_DICE, MOMENTUM_CHOICES, TACTICS_MAX_ALLIES, NO_EFFECT } from "./skill-actions.mjs";
import { BOOK_CH4 } from "./block2-text.mjs";
import { BASIC_ACTION_KEYS, STANCES, DIRTY_TRICK_CONDITIONS, OFF_TARGET } from "./basic-actions.mjs";

export const SYSTEM_ID = "trg-prime";
export const MODULE_ID = "trg-echoes-of-steel";
export const SOCKET = `module.${MODULE_ID}`;
/** On every effect this file makes: which action made it. */
export const SOURCE_FLAG = "skillAction";
/** On an effect: removed as this actor's turn begins ({uuid, combatId, round}). */
export const UNTIL_TURN_OF_FLAG = "untilTurnStartOf";
/** On the actor: lockouts ({key: worldTime it ends}). */
export const LOCKOUT_FLAG = "lockouts";
/** On the actor: failures so far at a language method ({key: count}). */
export const LANGUAGE_FAILURES_FLAG = "languageFailures";
/** World setting: Realistic Language Learning in use. */
export const SETTING_LANGUAGE = "realisticLanguageLearning";
/**
 * CLIENT setting (hidden), written and read on the acting GM's client only:
 * Diagnose Fumbles waiting on the next treatment. Graham, 30 November 2026:
 * "fumble record should be kept somewhere only the GM client holds". A world
 * setting is sent to every client, so a player could read it from the
 * browser's console; a client setting lives in the GM's own browser. The cost:
 * a record made on one GM's browser is not seen by another GM's.
 */
export const SETTING_DIAGNOSES = "diagnoseRecords";
export const RAGE_EFFECT_NAME = "Raging";
/** On an effect: removed as this actor's turn ENDS ({uuid, combatId, round}). */
export const UNTIL_TURN_END_OF_FLAG = "untilTurnEndOf";
/** On the actor: the combat and round Change Grip was last used in. */
/** On the core's scope (0.22.4): its grip button and this action share the round's one free change. */
export const GRIP_USED_FLAG = "gripChanged";
/** The core's marks on a stance effect. */
export const FEAT_STANCE_FLAG = "featStance";
export const FEAT_SOURCE_FLAG = "featSource";

const ACTION_BY_KEY = new Map(SKILL_ACTIONS.map((a) => [a.key, a]));

/* ------------------------------------------------------------------ */
/* Pure decisions                                                       */
/* ------------------------------------------------------------------ */

const FALLBACK = Object.freeze({
  heroic: ["heroic", "critical", "success"],
  critical: ["critical", "success"],
  success: ["success"],
  partial: ["partial", "failure"],
  failure: ["failure"],
  fumble: ["fumble", "failure"],
  blunder: ["blunder", "fumble", "failure"]
});

/** The row of the action's own table a degree answers to (ruling B2-1). */
export function tableDegree(action, degree) {
  for (const d of FALLBACK[degree] ?? []) {
    const row = action?.outcomes?.[d];
    if (row && row !== NO_EFFECT) return d;
    if (row === NO_EFFECT) return d;
  }
  return degree;
}

/** Ruling B2-2: a Bonus Check result below zero counts as 0. */
export function positiveBonus(value) {
  return Math.max(0, Math.trunc(Number(value) || 0));
}

/** Diagnose: "+2 for every 10 feet of distance (or part thereof), beyond the first 5 feet". */
export function diagnoseDistanceModifier(feet) {
  const f = Number(feet);
  if (!Number.isFinite(f) || f <= 5) return 0;
  return 2 * Math.ceil((f - 5) / 10);
}

/** Diagnose, Success: "remaining HP to the nearest 10%". */
export function hpToNearestTenPercent(value, max) {
  const m = Number(max);
  if (!(m > 0)) return null;
  return Math.max(0, Math.min(100, Math.round((Number(value) / m) * 10) * 10));
}

/** What the GM's Diagnose card says of the target, by row. */
export function diagnoseFindings(row, { hp, hpMax, conditions = [] } = {}) {
  const list = conditions.length ? conditions.join(", ") : "none recorded on the sheet";
  if (row === "critical") return [`HP <strong>${hp} of ${hpMax}</strong>.`, `Conditions and injuries: ${list}.`, "Any physical symptoms of disease or poisoning are yours to describe."];
  if (row === "success") {
    const pct = hpToNearestTenPercent(hp, hpMax);
    return [pct === null ? "Remaining HP: not recorded." : `Remaining HP: about <strong>${pct}%</strong>.`, `Conditions and injuries: ${list}.`, "The appropriate course of treatment is established."];
  }
  if (row === "partial") return [`The most serious physical injury or condition, and its treatment, of: ${list}.`];
  if (row === "fumble") return ["<strong>Misdiagnosis.</strong> Give one or more wrong injuries or ailments."];
  return ["Nothing beyond what is readily apparent."];
}

/** The key a Diagnose record is held under. */
export function diagnoseKey(examinerUuid, patientUuid) {
  return `${String(examinerUuid).replace(/\./g, "_")}|${String(patientUuid).replace(/\./g, "_")}`;
}

/** A Fumble's record: −2 on the next treatment of that patient within the hour. */
export function diagnoseRecord(worldTime) {
  return { value: -2, until: Math.trunc(Number(worldTime) || 0) + 3600 };
}

/** The records still running, and the one this treatment answers (removed). */
export function takeDiagnoseRecord(records, key, worldTime) {
  const now = Number(worldTime) || 0;
  const live = Object.fromEntries(Object.entries(records ?? {}).filter(([, r]) => Number(r?.until) > now));
  const found = live[key] ?? null;
  if (found) delete live[key];
  return { found, records: live };
}

/** Language methods: weeks to learn, by row. */
export const LANGUAGE_WEEKS = Object.freeze({
  guidedInstruction: { heroic: 12, critical: 24, success: 48 },
  immersiveAdaptation: { heroic: 4, critical: 12, success: 24 }
});

/**
 * Failures so far, after this result: a Failure adds one, a Fumble none, a
 * learnt language clears them. A PARTIAL IS NOT A FAILURE (found live): the
 * methods print no Partial row, and by ruling B2-1 a row the book does not
 * print means nothing happens, so it earns no +2 and loses none.
 */
export function languageFailuresAfter(count, degree) {
  const n = Math.max(0, Math.trunc(Number(count) || 0));
  if (degree === "failure") return n + 1;
  if (degree === "fumble" || degree === "blunder" || degree === "partial") return n;
  return 0;
}

/**
 * Tactics: the allies the chosen rung allows, read from the roll's card.
 * The system prints the rung's row only when it changes the check, so a
 * card without the row is the first rung: one ally.
 */
export function alliesFromCard(text) {
  const m = /Allies commanded[^0-9]{0,12}(\d+)\s+all/i.exec(String(text ?? ""));
  if (!m) return 1;
  const n = Number(m[1]);
  return n >= 1 && n <= TACTICS_MAX_ALLIES ? n : 1;
}

/** Momentum Charge: the dice a distance gives. */
export function momentumDice(choiceKey) {
  return MOMENTUM_DICE[choiceKey] ?? 1;
}

/**
 * Dirty Trick: "You have at least one hand free" (enforced on Graham's word,
 * 30 November 2026). `handsOccupied` is the core's own count, so a light
 * shield's hand carrying a torch is counted as the core counts it.
 * Null when the core's count could not be loaded: the requirement is then
 * left to the table, as the core leaves its own.
 */
export function hasFreeHand(items, size, handsOccupied) {
  if (typeof handsOccupied !== "function") return null;
  const equipped = Array.from(items ?? []).filter((i) => Boolean(i?.system?.equipped));
  return handsOccupied(equipped, size ?? "medium") < 2;
}

/** The held weapons whose grip can be changed (the core's own test, without Foundry). */
export function heldHandAndAHalf(items) {
  return Array.from(items ?? []).filter((i) => i?.type === "weapon" && Boolean(i.system?.equipped) && /(^|[,;])\s*hand\s*(&|and)\s*a\s*half\s*([,;]|$)/i.test(String(i.system?.traits ?? "")));
}

/**
 * Change Grip: "a free action the first time you do it each round.
 * Subsequent changes of grip cost 1 AP." Null is the action's own cost
 * (Free). Outside an encounter there are no rounds, so it is always free.
 */
export function changeGripCost(record, now) {
  if (!now?.combatId || !record) return null;
  return String(record.combatId) === String(now.combatId) && Number(record.round) === Number(now.round) ? "1" : null;
}

/** Tactics: the allies the chosen rung allows ("allies3" is three). */
export function alliesFromOption(option) {
  const m = /^allies(\d+)$/.exec(String(option?.key ?? ""));
  const n = m ? Number(m[1]) : null;
  return n && n >= 1 && n <= TACTICS_MAX_ALLIES ? n : null;
}

/** Dirty Trick: when the condition ends. A Critical: the end of the target's next turn. A Success: its beginning. */
export function dirtyTrickExpiry(row, { uuid, combatId = "", nextRound = 0 } = {}) {
  if (!combatId || !["critical", "success"].includes(row)) return null;
  const flag = row === "critical" ? UNTIL_TURN_END_OF_FLAG : UNTIL_TURN_OF_FLAG;
  return { [flag]: { uuid: String(uuid), combatId: String(combatId), round: Number(nextRound) } };
}

/** Off-Target as an effect: the −2 on attack rolls, and when it ends. */
export function offTargetEffect(when, expiry) {
  return {
    name: OFF_TARGET.name,
    img: OFF_TARGET.img,
    description: `${OFF_TARGET.description}${when ? ` It lasts ${when}.` : ""}`,
    changes: [],
    // THE KEY THE CORE'S DECLARED EFFECT USES (0.7.1): Sundering Pulse's "declare" row lays Off-Target under the same
    // key, `noStack`, so a creature is Off-Target once whichever laid it (Graham, 4 December 2026).
    flags: { [SYSTEM_ID]: { ...OFF_TARGET.flags, declaredKey: OFF_TARGET_KEY }, [MODULE_ID]: { [SOURCE_FLAG]: "offTarget", ...(expiry ?? {}) } }
  };
}

/** The declared key Off-Target is laid under, by Dirty Trick and by Sundering Pulse. */
export const OFF_TARGET_KEY = "off-target";

/** Is the creature Off-Target already, from any source? "The condition counts once." */
export function alreadyOffTarget(effects = []) {
  return Array.from(effects ?? []).some((e) => !e?.disabled && (e?.flags?.[SYSTEM_ID]?.declaredKey === OFF_TARGET_KEY || e?.flags?.[MODULE_ID]?.[SOURCE_FLAG] === "offTarget"));
}

/** The stance effects of this module's that a Stunned creature loses. */
export function stancesEndedByStun(effects) {
  return Array.from(effects ?? []).filter((e) => Object.keys(STANCES).includes(String(e?.flags?.[SYSTEM_ID]?.[FEAT_SOURCE_FLAG] ?? ""))).map((e) => e.id);
}

/* ------------------------------------------------------------------ */
/* The effects (pure)                                                   */
/* ------------------------------------------------------------------ */

const ICONS = Object.freeze({
  socialLeverage: "icons/svg/eye.svg", tactics: "icons/svg/target.svg", momentumCharge: "icons/svg/wingfoot.svg",
  clarifyingInsight: "icons/svg/light.svg", diagnose: "icons/svg/heal.svg", guidedInstruction: "icons/svg/book.svg", immersiveAdaptation: "icons/svg/book.svg"
});

export function effectData(actionKey, { name, description, system = {}, module = {}, expiry }) {
  return {
    name,
    img: ICONS[actionKey] ?? "icons/svg/aura.svg",
    description,
    changes: [],
    flags: {
      [SYSTEM_ID]: { ...system, ...(expiry?.system ?? {}) },
      [MODULE_ID]: { [SOURCE_FLAG]: actionKey, ...module, ...(expiry?.module ?? {}) }
    }
  };
}

/** A clock in world seconds. */
export function secondsExpiry(seconds, worldTime) {
  return { system: { spellEffect: true, spellEffectEnd: Math.trunc(Number(worldTime) || 0) + Math.max(1, Math.trunc(Number(seconds) || 0)) }, module: {} };
}

/** "Until the start of your next turn", on somebody else's effect: `whose` is the one whose turn ends it. */
export function untilTurnOfExpiry({ uuid, combatId = "", nextRound = 0, worldTime = 0 }) {
  if (combatId) return { system: {}, module: { [UNTIL_TURN_OF_FLAG]: { uuid: String(uuid), combatId: String(combatId), round: Number(nextRound) } } };
  return secondsExpiry(6, worldTime);
}

/** Whether a turn-bounded effect ends as `startingUuid`'s turn begins. */
export function endsAtTurnOf(flag, startingUuid, combat) {
  if (!flag || !combat) return false;
  return String(flag.uuid) === String(startingUuid) && String(flag.combatId) === String(combat.id) && Number(combat.round ?? 0) >= Number(flag.round);
}

export function socialLeverageEffect(target) {
  const name = target?.name ?? "the observed";
  const row = (extra) => ({ kind: "modifier", value: 2, type: "circumstance", label: "Social Leverage", ...extra });
  const when = { checkTypes: ["skill"], subjects: ["diplomacy", "deception"] };
  const conditionals = target?.uuid
    ? [
        row({ scope: `Diplomacy and Deception checks made with ${name}`, auto: true, when: { ...when, targetUuids: [target.uuid] } }),
        row({ scope: `Diplomacy and Deception checks made with members of the observed — tick if this check is one`, auto: false, when: { ...when, not: { targetUuids: [target.uuid] } } })
      ]
    : [row({ scope: "Diplomacy and Deception checks made with members of the observed — tick if this check is one", auto: false, when })];
  return effectData("socialLeverage", {
    name: `Social Leverage (+2 with ${name})`,
    description: `Social Leverage: +2 circumstance bonus to all Diplomacy and Deception checks made with members of the observed, for the duration of the interaction. Remove it when the interaction ends.`,
    system: { conditionals }
  });
}

export function tacticsEffect(n, target, kind, expiry) {
  const name = target?.name ?? "the targeted creature";
  const system = kind === "db"
    ? { defenceDC: [{ dc: "defence", value: n, label: "Tactics", scope: `against ${name}`, when: { sourceUuids: [target.uuid] } }] }
    : { conditionals: [{ kind: "modifier", value: n, type: "circumstance", label: "Tactics", scope: `Attack checks against ${name}`, auto: true, when: { checkTypes: ["attack"], targetUuids: [target.uuid] } }] };
  return effectData("tactics", {
    name: `Tactics (+${n} ${kind === "db" ? "DB" : "Attack"} vs ${name})`,
    description: `Tactics: +${n} circumstance bonus to ${kind === "db" ? "DB" : "Attack checks"} against ${name} only, until the start of the commander's next turn.`,
    system,
    expiry
  });
}

export function momentumChargeEffect(n, dice, expiry) {
  const system = { oneAttack: true, strikeDamageRider: { dice: `${dice}d6`, label: "Momentum Charge", damageType: "bludgeoning" } };
  if (n > 0) system.conditionals = [{ kind: "modifier", value: n, type: "circumstance", label: "Momentum Charge", scope: "The melee Strike this action makes", auto: true, oneShot: true, when: { checkTypes: ["attack"] } }];
  return effectData("momentumCharge", {
    name: `Momentum Charge (${n > 0 ? `+${n}, ` : ""}+${dice}d6)`,
    description: `Momentum Charge: ${n > 0 ? `+${n} circumstance bonus to the melee Strike, and ` : ""}${dice}d6 secondary bludgeoning damage on it. That Strike removes it.`,
    system,
    expiry
  });
}

export function clarifyingInsightEffect(n, expiry) {
  return effectData("clarifyingInsight", {
    name: `Clarifying Insight (+${n})`,
    description: `Clarifying Insight: +${n} circumstance bonus to your next Recall Knowledge check, made within 1 minute.`,
    system: { conditionals: [{ kind: "modifier", value: n, type: "circumstance", label: "Clarifying Insight", scope: "Your next Recall Knowledge check", auto: true, oneShot: true, when: { checkTypes: ["skill"], actions: ["recallKnowledge"] } }] },
    expiry
  });
}

/** Diagnose, Critical: +2 on the next treatment of that patient within the hour. Shown openly. */
export function diagnoseBonusEffect(target, expiry) {
  const name = target?.name ?? "the patient";
  const when = { checkTypes: ["skill"], subjects: ["medicine"], actions: [...TREAT_ACTIONS] };
  const row = (extra) => ({ kind: "modifier", value: 2, type: "circumstance", label: "Diagnose", oneShot: true, ...extra });
  return effectData("diagnose", {
    name: `Diagnose (+2 to treat ${name})`,
    description: `Diagnose: +2 circumstance bonus to your next Medicine check to treat ${name} within 1 hour.`,
    system: {
      conditionals: [
        row({ scope: `Your next Medicine check to treat ${name}`, auto: true, when: { ...when, targetUuids: [target.uuid] } }),
        row({ scope: `Your next Medicine check to treat ${name} — tick if this check is it`, auto: false, when: { ...when, not: { targetUuids: [target.uuid] } } })
      ]
    },
    module: { patient: target?.uuid ?? "" },
    expiry
  });
}

/** "Each time you get this result you gain a +2 bonus (cumulative) to any further checks to learn it." */
export function languageBonusEffect(actionKey, failures) {
  const own = ACTION_BY_KEY.get(actionKey);
  const n = 2 * failures;
  return effectData(actionKey, {
    name: `${own?.name}: earlier attempts (+${n})`,
    description: `${own?.name}: +${n} to further checks to learn this language (${failures} earlier Failure${failures === 1 ? "" : "s"}). Remove it if you start on a different language.`,
    system: { conditionals: [{ kind: "modifier", value: n, type: "untyped", label: own?.name, scope: "Further checks to learn the same language", auto: true, when: { checkTypes: ["skill"], actions: [actionKey] } }] }
  });
}

/* ------------------------------------------------------------------ */
/* Foundry-facing                                                       */
/* ------------------------------------------------------------------ */

function helpers() {
  const h = globalThis.game?.trgPrime?.modules?.helpers;
  if (!h) throw new Error("Echoes of Steel: TRG Prime's module helpers are not available.");
  return h;
}
const isActingGM = () => Boolean(globalThis.game?.users?.activeGM?.isSelf);
const worldTime = () => Number(globalThis.game?.time?.worldTime ?? 0);
const warn = (text) => { globalThis.ui?.notifications?.warn(text); return false; };
const tokenOf = (actor) => actor?.getActiveTokens?.()?.[0] ?? null;
const ownEffects = (actor, key) => Array.from(actor?.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, SOURCE_FLAG) === key);

function combatFor(actor) {
  const combat = globalThis.game?.combat;
  if (!combat?.started) return null;
  return Array.from(combat.combatants ?? []).some((c) => c.actor === actor || c.actorId === actor?.id) ? combat : null;
}

function nextTurnRound(combat, actor) {
  const round = Math.max(0, Number(combat?.round ?? 0));
  const index = Array.from(combat?.turns ?? []).findIndex((c) => c.actor === actor);
  if (index < 0) return round + 1;
  return index > Number(combat?.turn ?? 0) ? round : round + 1;
}

function landSpeed(actor) {
  const v = actor?.system?.combat?.movement?.land;
  return Math.max(0, Number(typeof v === "object" ? v?.total ?? v?.base : v) || 0);
}

function feetBetween(a, b) {
  try {
    const grid = Number(canvas?.dimensions?.distance ?? 5);
    const measured = canvas.grid.measurePath([{ x: a.center.x, y: a.center.y }, { x: b.center.x, y: b.center.y }]).distance;
    const reach = ((Math.max(1, Number(a.document?.width ?? 1)) - 1) + (Math.max(1, Number(b.document?.width ?? 1)) - 1)) / 2 * grid;
    return Math.max(0, Math.round(measured - reach));
  } catch {
    return null;
  }
}

async function replaceOwn(actor, key, data) {
  const old = ownEffects(actor, key).map((e) => e.id);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
  return helpers().createEffectsOn(actor, [data]);
}

/** The text of the system's cards for the action just rolled: this actor's last two (the roll, then its outcome). */
function lastCardText(actor) {
  const mine = Array.from(globalThis.game?.messages?.contents ?? []).filter((m) => m.speaker?.actor === actor?.id).slice(-2);
  return mine.map((m) => {
    const div = document.createElement("div");
    div.innerHTML = String(m.content ?? "");
    return div.textContent.replace(/\s+/g, " ");
  }).join(" ");
}

/** Momentum Charge: how far did you move? */
async function chooseMomentumDistance() {
  const DialogV2 = foundry.applications.api.DialogV2;
  const picked = await DialogV2.wait({
    window: { title: "Momentum Charge — distance moved" },
    content: "<p>How far did you move towards the target before this Strike?</p>",
    buttons: MOMENTUM_CHOICES.map((c, i) => ({ action: c.key, label: c.label, default: i === 0 })),
    rejectClose: false
  });
  return picked ?? MOMENTUM_CHOICES[0].key;
}

/** Run on the acting GM's client: here if that is us, otherwise asked for over the module's socket. */
function onGM(type, payload) {
  if (isActingGM()) return gmHandlers[type]?.(payload);
  globalThis.game?.socket?.emit(SOCKET, { type, payload });
  return null;
}

async function gmCard(title, lines) {
  const gmIds = globalThis.game.users.filter((u) => u.isGM).map((u) => u.id);
  await ChatMessage.create({
    whisper: gmIds,
    speaker: { alias: "Echoes of Steel" },
    content: `<div class="trg-prime trg-check-card"><h3 style="margin:0 0 4px 0">${title}</h3>${lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("")}</div>`
  });
}

const conditionsOf = (actor) => Array.from(actor?.statuses ?? []).map((s) => String(s)).sort();

const gmHandlers = {
  /** Diagnose is about to be rolled: the DC, for the GM to set. */
  async diagnoseDC({ actorUuid, targetUuid, feet }) {
    const [actor, target] = [await fromUuid(actorUuid), await fromUuid(targetUuid)];
    const distance = diagnoseDistanceModifier(feet);
    const rows = (BOOK_CH4.diagnose.table ?? []).filter((r) => !/distance|Rapid/i.test(r[0])).map((r) => `${r[0]}: <strong>${r[1]}</strong>`);
    await gmCard(`Diagnose — DC for ${actor?.name ?? "the examiner"}`, [
      `Patient: <strong>${target?.name ?? "?"}</strong>.`,
      `Base DC <strong>20</strong>${feet === null || feet === undefined ? "; distance not measured (no tokens on the scene)" : `; ${feet} ft away: <strong>+${distance}</strong>`}. Suggested DC so far: <strong>${20 + distance}</strong>.`,
      "Add whichever of these apply, then set the DC on the roll's card:",
      ...rows,
      "<em>The time taken (rapid diagnosis, Battle Medic) is already on the roll.</em>"
    ]);
  },
  /** Diagnose has a result: the findings, and what a Critical or Fumble leaves. */
  async diagnoseResult({ actorUuid, targetUuid, row }) {
    const [actor, target] = [await fromUuid(actorUuid), await fromUuid(targetUuid)];
    const hp = target?.system?.resources?.hp;
    const lines = diagnoseFindings(row, { hp: hp?.value, hpMax: hp?.max, conditions: conditionsOf(target) });
    if (row === "critical" && actor && target) {
      const old = ownEffects(actor, "diagnose").filter((e) => e.getFlag(MODULE_ID, "patient") === target.uuid).map((e) => e.id);
      if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
      await helpers().createEffectsOn(actor, [diagnoseBonusEffect(target, secondsExpiry(3600, worldTime()))]);
      lines.push(`<em>${actor.name} has +2 on their next Medicine check to treat ${target.name} within 1 hour (shown on their sheet).</em>`);
    }
    if (row === "fumble" && actor && target) {
      const records = { ...(game.settings.get(MODULE_ID, SETTING_DIAGNOSES) ?? {}) };
      records[diagnoseKey(actor.uuid, target.uuid)] = diagnoseRecord(worldTime());
      await game.settings.set(MODULE_ID, SETTING_DIAGNOSES, records);
      lines.push(`<em>Recorded here only: −2 on ${actor.name}'s next Medicine check to treat ${target.name} within 1 hour. You will be told when that check is made; nothing shows on their sheet.</em>`);
    }
    lines.push(`<em>Tell ${actor?.name ?? "the examiner"} what they learn.</em>`);
    await gmCard(`Diagnose — ${target?.name ?? "the patient"} (${row})`, lines);
  },
  /** A treatment was rolled: does a misdiagnosis bear on it? */
  async treatment({ actorUuid, targetUuid, total, actionName }) {
    const all = game.settings.get(MODULE_ID, SETTING_DIAGNOSES) ?? {};
    const { found, records } = takeDiagnoseRecord(all, diagnoseKey(actorUuid, targetUuid), worldTime());
    if (JSON.stringify(records) !== JSON.stringify(all)) await game.settings.set(MODULE_ID, SETTING_DIAGNOSES, records);
    if (!found) return;
    const [actor, target] = [await fromUuid(actorUuid), await fromUuid(targetUuid)];
    const n = Number(total);
    await gmCard(`Misdiagnosis — ${actionName}`, [
      `${actor?.name ?? "The examiner"} misdiagnosed ${target?.name ?? "the patient"}: this check is at <strong>−2</strong>.`,
      Number.isFinite(n) ? `Rolled total <strong>${n}</strong>; it counts as <strong>${n - 2}</strong>. Change the result if that crosses a line.` : "Take 2 from the total and change the result if that crosses a line.",
      "<em>The record is now spent.</em>"
    ]);
  },
  /** Dirty Trick landed: the GM chooses the condition ("GM discretion base upon your action"). */
  async dirtyTrick({ actorUuid, targetUuid, row }) {
    const [actor, target] = [await fromUuid(actorUuid), await fromUuid(targetUuid)];
    if (!target) return;
    const DialogV2 = foundry.applications.api.DialogV2;
    const key = await DialogV2.wait({
      window: { title: `Dirty Trick — ${actor?.name ?? "?"} on ${target.name}` },
      content: `<p>${row === "critical" ? "Critical" : "Success"}. Which condition suits the trick? It lasts until the ${row === "critical" ? "end" : "beginning"} of ${target.name}'s next turn.</p>`,
      buttons: DIRTY_TRICK_CONDITIONS.map((c, i) => ({ action: c.key, label: c.label, default: i === 0 })),
      rejectClose: false
    });
    const chosen = DIRTY_TRICK_CONDITIONS.find((c) => c.key === key);
    if (!chosen) { await gmCard("Dirty Trick", [`No condition was chosen for ${target.name}. Apply one by hand.`]); return; }
    const combat = combatFor(target);
    const expiry = dirtyTrickExpiry(row, { uuid: target.uuid, combatId: combat?.id ?? "", nextRound: combat ? nextTurnRound(combat, target) : 0 });
    const when = `until the ${row === "critical" ? "end" : "beginning"} of their next turn`;
    if (chosen.effect && alreadyOffTarget(target.effects)) {
      await gmCard("Dirty Trick", [`${target.name} is already Off-Target; it counts once.`]);
    } else if (chosen.effect) {
      await target.createEmbeddedDocuments("ActiveEffect", [offTargetEffect(when, expiry)]);
    } else {
      await helpers().applyConditionTags(target, [{ key: chosen.key, label: chosen.label, ...(chosen.value ? { value: chosen.value } : {}) }]);
      const laid = Array.from(target.effects ?? []).filter((e) => e.statuses?.has?.(chosen.key)).at(-1);
      if (laid && expiry) await laid.update({ [`flags.${MODULE_ID}`]: { [SOURCE_FLAG]: "eosDirtyTrick", ...expiry } });
    }
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="trg-prime trg-check-card"><h3 style="margin:0 0 4px 0">Dirty Trick</h3><p style="margin:2px 0"><strong>${target.name}</strong> is <strong>${chosen.label}</strong> ${when}.${expiry ? " Removed for you." : " Outside an encounter: remove it by hand."}</p></div>` });
  },
  /** A language method has a result: the weeks, for the GM. */
  async language({ actorUuid, key, degree, failures }) {
    const actor = await fromUuid(actorUuid);
    const own = ACTION_BY_KEY.get(key);
    const weeks = LANGUAGE_WEEKS[key]?.[degree === "heroic" && !LANGUAGE_WEEKS[key].heroic ? "critical" : degree];
    const lines = weeks
      ? [`${actor?.name} can add the language to their list of known. It takes <strong>${weeks} weeks</strong>${key === "guidedInstruction" ? " of daily lessons" : ""}.`, "<em>Add the language on their sheet when the time has passed.</em>"]
      : degree === "partial"
        ? [`Partial: the book prints no such row, so nothing happens. ${actor?.name} has not learnt the language and gains no bonus; they may check again.${failures ? ` Earlier Failures still give +${2 * failures}.` : ""}`]
      : degree === "fumble" || degree === "blunder"
        ? [`${actor?.name} has made little progress, and it takes <strong>four weeks</strong> before they can check again. No bonus is gained.`]
        : [`${actor?.name} has made little progress after the first week and may check again${key === "guidedInstruction" ? " or find another teacher" : ""}. Further checks to learn it are at <strong>+${2 * failures}</strong> (on their sheet).`];
    await gmCard(`${own?.name} — ${actor?.name ?? ""} (${degree})`, lines);
  }
};

/** The core's own hand count, loaded once at ready (the attempt hook is synchronous). */
let coreHandsOccupied = null;
export async function loadCoreHandCount() {
  try {
    const route = globalThis.foundry?.utils?.getRoute?.("systems/trg-prime/module/held-items.mjs") ?? "/systems/trg-prime/module/held-items.mjs";
    coreHandsOccupied = (await import(route.startsWith("/") ? route : `/${route}`)).handsOccupied ?? null;
  } catch (err) {
    console.warn("Echoes of Steel | the core's hand count could not be loaded; Dirty Trick's free hand is not enforced", err);
  }
  return typeof coreHandsOccupied === "function";
}

export function registerBlock2Socket() {
  globalThis.game?.socket?.on(SOCKET, (message) => {
    if (!isActingGM()) return;
    Promise.resolve(gmHandlers[message?.type]?.(message?.payload)).catch((err) => console.warn("Echoes of Steel | GM step", err));
  });
}

export function registerBlock2Settings() {
  game.settings.register(MODULE_ID, SETTING_LANGUAGE, {
    name: "Realistic Language Learning",
    hint: "Echoes of Steel, Chapter 4 (optional rule). Languages are learnt through Guided Instruction and Immersive Adaptation, which appear under Linguistics. A character no longer gains languages from Linguistics ranks: until the core has a switch for that, do not hand those out.",
    scope: "world", config: true, type: Boolean, default: false
  });
  game.settings.register(MODULE_ID, SETTING_DIAGNOSES, { scope: "client", config: false, type: Object, default: {} });
}

/* ------------------------------------------------------------------ */
/* trgPrimeActionAttempt — synchronous                                  */
/* ------------------------------------------------------------------ */

const NEEDS_TARGET = Object.freeze(["tactics", "diagnose"]);
const LANGUAGE_METHODS = Object.freeze(["guidedInstruction", "immersiveAdaptation"]);

export function onActionAttemptB2(ctx = {}) {
  const { actor, action, targetActor } = ctx;
  const key = String(action?.key ?? "");
  if (BASIC_ACTION_KEYS.includes(key) && actor) {
    if (key === "eosChangeGrip") {
      if (!heldHandAndAHalf(actor.items).length) return warn("Change Grip: you hold no weapon with the Hand & a Half trait.");
      const combat = combatFor(actor);
      const cost = changeGripCost(actor.getFlag?.("trg-prime", GRIP_USED_FLAG), combat ? { combatId: combat.id, round: combat.round } : null);
      if (cost) ctx.apCost = cost;
    }
    if (key === "eosDirtyTrick" && !targetActor) return warn("Dirty Trick: target the creature first.");
    if (key === "eosDirtyTrick" && hasFreeHand(actor.items, actor.system?.identity?.size, coreHandsOccupied) === false) return warn("Dirty Trick: you need at least one hand free.");
    return true;
  }
  if (!SKILL_ACTION_KEYS.includes(key) || !actor) return true;
  const own = ACTION_BY_KEY.get(key);
  // Momentum Charge's 1 AP is its Strike's (ruling B2-16): the check costs nothing more.
  if (key === "momentumCharge") ctx.apCost = "Free";
  if (NEEDS_TARGET.includes(key) && !targetActor) return warn(`${own.name}: target the creature first.`);
  if (LANGUAGE_METHODS.includes(key) && !game.settings.get(MODULE_ID, SETTING_LANGUAGE)) return warn(`${own.name}: the Realistic Language Learning rules are not in use in this world (the GM turns them on in the module's settings).`);
  if (key === "rageChanneling" && !Array.from(actor.effects ?? []).some((e) => e.name === RAGE_EFFECT_NAME && !e.disabled)) return warn("Rage Channeling: you are not raging.");
  const until = Number((actor.getFlag?.(MODULE_ID, LOCKOUT_FLAG) ?? {})[key] ?? 0);
  if (until > worldTime()) {
    const minutes = Math.ceil((until - worldTime()) / 60);
    return warn(key === "fatigueTrance"
      ? `Fatigue Trance: you cannot make another check for at least an hour (${minutes} minute${minutes === 1 ? "" : "s"} to go).`
      : `${own.name}: you cannot check again yet (${Math.ceil(minutes / (60 * 24))} day${minutes > 60 * 24 ? "s" : ""} to go).`);
  }
  if (key === "diagnose") {
    const feet = feetBetween(tokenOf(actor), tokenOf(targetActor));
    onGM("diagnoseDC", { actorUuid: actor.uuid, targetUuid: targetActor.uuid, feet });
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* trgPrimeActionResolved                                               */
/* ------------------------------------------------------------------ */

async function lockFor(actor, key, seconds) {
  const all = { ...(actor.getFlag?.(MODULE_ID, LOCKOUT_FLAG) ?? {}) };
  all[key] = worldTime() + seconds;
  await actor.setFlag(MODULE_ID, LOCKOUT_FLAG, all);
}

/** Tactics: which allies, and Attack checks or DB for each. */
async function chooseTacticsAllies(actor, target, n, limit) {
  const mine = tokenOf(actor);
  const allies = Array.from(globalThis.canvas?.tokens?.placeables ?? [])
    .filter((t) => t.actor && t !== mine && t.actor !== target && (!mine || t.document.disposition === mine.document.disposition));
  if (!allies.length) return [];
  const rows = allies.map((t) => `<div class="form-group"><label>${t.name}</label><select name="ally.${t.id}"><option value="">—</option><option value="attack">Attack checks (+${n})</option><option value="db">DB (+${n})</option></select></div>`).join("");
  const DialogV2 = foundry.applications.api.DialogV2;
  const picked = await DialogV2.prompt({
    window: { title: "Tactics — your allies" },
    content: `<p>Give <strong>+${n}</strong> against ${target.name} to up to <strong>${limit}</strong> all${limit === 1 ? "y" : "ies"}, as a bonus to Attack checks or to DB. Only the first ${limit} chosen count.</p>${rows}`,
    ok: {
      label: "Give the Orders",
      callback: (event, button) => {
        const FDE = foundry.applications?.ux?.FormDataExtended ?? globalThis.FormDataExtended;
        return new FDE(button.form).object;
      }
    },
    rejectClose: false
  });
  const chosen = Object.entries(picked ?? {}).filter(([k, v]) => k.startsWith("ally.") && v).map(([k, v]) => ({ token: allies.find((t) => t.id === k.slice(5)), kind: v })).filter((c) => c.token);
  return chosen.slice(0, limit);
}

/** Change Grip: which weapon, when more than one is held. */
async function chooseGripWeapon(weapons) {
  if (weapons.length <= 1) return weapons[0] ?? null;
  const DialogV2 = foundry.applications.api.DialogV2;
  const id = await DialogV2.wait({
    window: { title: "Change Grip — which weapon?" },
    content: "<p>Which weapon's grip do you change?</p>",
    buttons: weapons.map((w, i) => ({ action: w.id, label: `${w.name}: ${w.system?.twoHandedGrip ? "two-handed → one-handed" : "one-handed → two-handed"}`, default: i === 0 })),
    rejectClose: false
  });
  return weapons.find((w) => w.id === id) ?? null;
}

async function onBasicActionUsed({ actor, action, degree, targetActor }) {
  const key = String(action?.key ?? "");
  const h = helpers();
  if (key === "eosChangeGrip") {
    const weapon = await chooseGripWeapon(await h.gripChangeCandidates(actor));
    if (!weapon) { await h.postCard(actor, "Change Grip", [h.line("No weapon was chosen: the grip is unchanged.")]); return; }
    const result = await h.changeWeaponGrip(actor, weapon);
    const combat = combatFor(actor);
    if (result.changed && combat) await actor.setFlag("trg-prime", GRIP_USED_FLAG, { combatId: combat.id, round: combat.round });
    await h.postCard(actor, "Change Grip", [h.line(result.changed
      ? `<em>${weapon.name} is now held <strong>${result.grip}</strong>${result.twoHanded ? " (die one size larger, ×1.5 Strength to melee damage)" : ""}.</em>${combat ? " A further change this round costs 1 AP." : ""}`
      : `<em>The grip is not changed: ${result.reason}</em>`)]);
    return;
  }
  if (STANCES[key]) {
    const stance = STANCES[key];
    // THE ACTION HAS ALREADY PAID AND WAITED (found live, 0.3.0). The core
    // gates an action with the Stance trait on the one-round wait, charges
    // its 1 AP and stamps the round before this runs. Entering the stance
    // then costs nothing more, and must not be refused by that same stamp.
    await h.enterStance(actor, { id: key, img: stance.img }, { name: stance.name, apCost: 0, waiveWait: true, description: stance.description, flags: stance.flags });
    return;
  }
  if (key === "eosDirtyTrick" && degree) {
    const row = tableDegree(action, degree);
    if ((row === "critical" || row === "success") && targetActor) onGM("dirtyTrick", { actorUuid: actor.uuid, targetUuid: targetActor.uuid, row });
    else if (row === "fumble") await h.postCard(actor, "Dirty Trick", [h.line(`Your trick goes wrong: <strong>${targetActor?.name ?? "the target"}</strong> may make a reaction Strike against you (an attack of opportunity).`)]);
  }
}

export async function onActionResolvedB2({ actor, action, degree, targetActor, total, timeOption = null, noCheck = false } = {}) {
  const key = String(action?.key ?? "");
  if (!actor) return;
  if (BASIC_ACTION_KEYS.includes(key)) {
    if (noCheck || degree) await onBasicActionUsed({ actor, action, degree, targetActor });
    return;
  }
  // A TREATMENT, the core's own action: does a Diagnose Fumble bear on it?
  if (TREAT_ACTIONS.includes(key) && degree && targetActor) {
    onGM("treatment", { actorUuid: actor.uuid, targetUuid: targetActor.uuid, total, actionName: action?.name ?? key });
    return;
  }
  if (!SKILL_ACTION_KEYS.includes(key) || !degree) return;
  const own = ACTION_BY_KEY.get(key);
  const h = helpers();
  const row = tableDegree(own, degree);
  const bonus = positiveBonus(h.bonusCheckModifier(degree));
  const lines = [];
  const say = (text) => lines.push(h.line(text));

  switch (key) {
    case "socialLeverage": {
      if (["critical", "success", "partial"].includes(row)) {
        await replaceOwn(actor, key, socialLeverageEffect(targetActor));
        say(`<strong>+2 circumstance</strong> to Diplomacy and Deception checks made with ${targetActor?.name ?? "members of the observed"}${targetActor ? ", applied for you" : " — tick <em>Social Leverage</em> on the check"}. Remove the effect when the interaction ends.`);
        if (row !== "partial") say("<em>The GM tells you the faux pas you can avoid" + (row === "critical" ? ", and the alliance or enmity you have uncovered" : "") + ".</em>");
      } else if (row === "fumble") say("<em>You get something very badly wrong: the GM decides what.</em>");
      break;
    }
    case "tactics": {
      if (!bonus || !targetActor) { say("No bonus — nothing to apply."); break; }
      // The rung chosen, from the hook (TRG Prime 3.721.5); the card is the fallback on an older core.
      const limit = alliesFromOption(timeOption) ?? alliesFromCard(lastCardText(actor));
      const chosen = await chooseTacticsAllies(actor, targetActor, bonus, limit);
      if (!chosen.length) { say(`<strong>+${bonus}</strong> to give, and no ally chosen. Apply it by hand.`); break; }
      const combat = combatFor(actor);
      const expiry = untilTurnOfExpiry({ uuid: actor.uuid, combatId: combat?.id ?? "", nextRound: combat ? nextTurnRound(combat, actor) : 0, worldTime: worldTime() });
      for (const { token, kind } of chosen) {
        await h.createEffectsOn(token.actor, [tacticsEffect(bonus, targetActor, kind, expiry)]);
        say(`${token.name}: <strong>+${bonus} circumstance to ${kind === "db" ? "DB" : "Attack checks"}</strong> against ${targetActor.name}.`);
      }
      say("<em>Until the start of your next turn; applied for them.</em>");
      break;
    }
    case "quickFeet": {
      if (row === "fumble") {
        await h.applyConditionTags(actor, [{ key: "prone", label: "Prone" }]);
        say(`<strong>${actor.name} falls prone.</strong>`);
        break;
      }
      const speed = landSpeed(actor);
      if (speed > 0) await h.armMove(actor, { maxFeet: speed, speedKey: "", provokes: true, note: row === "critical" ? "Difficult terrain is ignored." : row === "success" ? "The first 10 feet of difficult terrain are ignored." : "Difficult terrain is not ignored." }, "Quick Feet");
      say(`<strong>Move:</strong> drag your token up to <strong>${speed} ft</strong>, no further AP. ${row === "critical" ? "Ignore difficult terrain for this action." : row === "success" ? "Ignore the first 10 feet of difficult terrain." : "The difficult terrain counts as normal."}`);
      break;
    }
    case "rollingOut": {
      const ignored = { critical: 20, success: 10, partial: 5 }[row];
      if (ignored) say(`Ignore the first <strong>${ignored}</strong> points of falling damage. If that leaves none, there is no critical.`);
      else if (row === "fumble") say("<strong>Double damage</strong> for the fall.");
      break;
    }
    case "diving": {
      if (row === "fumble") say("<em>The GM rolls the damage for what you hit (at least 1d6), taken in full.</em>");
      break;
    }
    case "weightlifting": {
      if (row === "fumble") {
        await h.applyConditionTags(actor, [{ key: "fatigued", value: 2, label: "Fatigued 2" }]);
        say("<strong>Fatigued 2</strong> until you rest for at least 10 minutes.");
      }
      break;
    }
    case "swinging": {
      if (row === "fumble") {
        await h.applyConditionTags(actor, [{ key: "prone", label: "Prone" }]);
        say(`<strong>${actor.name} falls</strong> (Prone) and loses any remaining actions this turn.`);
      }
      break;
    }
    case "anchorToss": {
      say(`Your Climbing DC, for the saves it calls for: <strong>${Number(actor.system?.skills?.climbing?.dc) || "see your sheet"}</strong>. Create Barrier: Reflex save, Slowed 1 on a failure and Prone as well on a fumble. Prepare Trap (1 minute): Reflex save or Grappled.`);
      break;
    }
    case "momentumCharge": {
      const dice = momentumDice(await chooseMomentumDistance());
      const combat = combatFor(actor);
      await replaceOwn(actor, key, momentumChargeEffect(bonus, dice, combat ? { system: { conditionExpiresRound: Number(combat.round) + 1 }, module: {} } : secondsExpiry(6, worldTime())));
      say(`<strong>Now make the melee Strike</strong>: it is this action's 1 AP and its attack. ${bonus ? `<strong>+${bonus} circumstance</strong> to it, and ` : ""}<strong>+${dice}d6 secondary bludgeoning</strong> on a hit, applied for you.`);
      say("<em>Not combinable with Charge.</em>");
      break;
    }
    case "fatigueTrance": {
      await lockFor(actor, key, 3600);
      if (row === "critical" || row === "success") {
        const r = await h.reduceCondition(actor, "fatigued", row === "critical" ? 2 : 1);
        say(r?.from ? `Fatigued <strong>${r.from} → ${r.to}</strong>.` : "You are not fatigued: nothing to reduce.");
      } else if (row === "fumble") {
        const current = Number(actor.system?.conditions?.fatigued?.value ?? Array.from(actor.effects ?? []).find((e) => e.statuses?.has?.("fatigued"))?.flags?.[SYSTEM_ID]?.conditionValue ?? 0) || 0;
        await h.applyConditionTags(actor, [{ key: "fatigued", value: current + 1, label: `Fatigued ${current + 1}` }]);
        say(`Fatigued <strong>${current} → ${current + 1}</strong>.`);
      }
      say("<em>No further Fatigue Trance for an hour, and not alongside a Fatigue Recovery check.</em>");
      break;
    }
    case "clarifyingInsight": {
      if (bonus) await replaceOwn(actor, key, clarifyingInsightEffect(bonus, secondsExpiry(60, worldTime())));
      say(bonus ? `<strong>+${bonus} circumstance</strong> on your next Recall Knowledge check within 1 minute, applied for you.` : "No bonus — nothing to apply.");
      break;
    }
    case "rageChanneling": {
      if (row === "critical" || row === "success") {
        say("<strong>Make a melee Strike as a Free action</strong> against the creature that hit you, at your current multiple attack penalty (it counts towards it).");
        if (row === "critical") say("If it deals HP damage, the target is also <strong>Stunned 1</strong>: apply it from the damage card.");
      } else if (row === "fumble") say("<strong>Make a fumble check</strong> with your current weapon now.");
      break;
    }
    case "guidedInstruction":
    case "immersiveAdaptation": {
      const all = { ...(actor.getFlag?.(MODULE_ID, LANGUAGE_FAILURES_FLAG) ?? {}) };
      const failures = languageFailuresAfter(all[key], degree);
      all[key] = failures;
      await actor.setFlag(MODULE_ID, LANGUAGE_FAILURES_FLAG, all);
      const old = ownEffects(actor, key).map((e) => e.id);
      if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
      if (failures > 0) await h.createEffectsOn(actor, [languageBonusEffect(key, failures)]);
      if (degree === "fumble" || degree === "blunder") await lockFor(actor, key, 4 * 7 * 86400);
      onGM("language", { actorUuid: actor.uuid, key, degree, failures });
      break;
    }
    case "diagnose": {
      if (targetActor) onGM("diagnoseResult", { actorUuid: actor.uuid, targetUuid: targetActor.uuid, row });
      break;
    }
    default:
      break;
  }
  if (lines.length) await h.postCard(actor, own.name, lines);
}

/** trgPrimeTurnEnded (acting GM): Tactics ends as the commander's turn begins. */
/** Deleted already (two turn changes in quick succession, or another sweep) is done, not an error (0.6.2). */
async function deleteEffects(actor, ids) {
  const present = ids.filter((id) => actor?.effects?.has?.(id));
  if (!present.length) return;
  try { await actor.deleteEmbeddedDocuments("ActiveEffect", present); } catch (err) { if (!/does not exist/i.test(String(err?.message ?? err))) throw err; }
}

export async function onTurnEndedB2({ actor, combat } = {}) {
  if (!combat || !isActingGM()) return;
  // "Until the end of their next turn" (Dirty Trick, Critical): the turn that has just ended.
  if (actor) {
    const done = Array.from(actor.effects ?? []).filter((e) => endsAtTurnOf(e.getFlag?.(MODULE_ID, UNTIL_TURN_END_OF_FLAG), actor.uuid, combat)).map((e) => e.id);
    if (done.length) await deleteEffects(actor, done);
  }
  const starting = combat.combatant?.actor;
  if (!starting) return;
  for (const c of combat.combatants ?? []) {
    const bearer = c.actor;
    const ids = Array.from(bearer?.effects ?? []).filter((e) => endsAtTurnOf(e.getFlag?.(MODULE_ID, UNTIL_TURN_OF_FLAG), starting.uuid, combat)).map((e) => e.id);
    if (ids.length) await deleteEffects(bearer, ids);
  }
}

/** deleteCombat (acting GM): what was bounded by a turn of that combat goes with it. */
export async function onCombatDeletedB2(combat) {
  if (!combat || !isActingGM()) return;
  for (const c of combat.combatants ?? []) {
    const bearer = c.actor;
    const ids = Array.from(bearer?.effects ?? []).filter((e) => [UNTIL_TURN_OF_FLAG, UNTIL_TURN_END_OF_FLAG].some((f) => String(e.getFlag?.(MODULE_ID, f)?.combatId ?? "") === String(combat.id))).map((e) => e.id);
    if (ids.length) await bearer.deleteEmbeddedDocuments("ActiveEffect", ids);
  }
}

/** createActiveEffect (acting GM): "each of these stances also end if you gain the Stunned condition." */
export async function onEffectCreatedB2(effect) {
  if (!isActingGM() || !effect?.statuses?.has?.("stunned")) return;
  const actor = effect.parent;
  const ids = stancesEndedByStun(Array.from(actor?.effects ?? []).map((e) => ({ id: e.id, flags: e.flags })));
  if (!ids.length) return;
  await actor.deleteEmbeddedDocuments("ActiveEffect", ids);
  await helpers().postCard(actor, "Stance ended", [helpers().line(`${actor.name} is Stunned: the stance ends.`)]);
}
