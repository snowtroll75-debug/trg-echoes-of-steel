/**
 * Echoes of Steel — Block 13: the remaining general feats of Chapter 5, in
 * Foundry. The rules are module/block13-rules.mjs; Graham's rulings of
 * 9 December 2026 are recorded there and in
 * docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK13.md.
 *
 * Through TRG Prime 3.721.33 (R-0089): Brace Against answers a push a check
 * made (`registerForcedMoveReaction`, seam C2); Quick Sheath prices the
 * Interact that puts a weapon away (`heldChange` on the action attempt, seam
 * C1). Combat Acrobat's free Stand and Subtle Body Language's 1 AP Signalling
 * set the attempt's cost as the core has allowed since 3.721.5.
 */
import { B6_SHARED } from "./block6-automations.mjs";
import {
  HERO_FEATS, heroEligibility, rerollOffer, turnKey, roundKey, INSIGHT_ROW, INSIGHT_SECONDS, movedFeet, BE_STILL_ROW, STILL_AS_STONE_ROW,
  braceHolds, braceDC, ATTITUDES, coalitionEarned, coalitionRow, acrobaticMovement, falseCentreResult, falseCentreDB, quickSheathFree, signallingCheap,
  ROLL_WITH_IT_CHOICES, ROPE_MASTERY_LINE, TACTICAL_RETREAT_LINE, retreatSkills, succeeded, critical
} from "./block13-rules.mjs";
import { UNTIL_TURN_OF_FLAG, UNTIL_TURN_END_OF_FLAG } from "./block2-automations.mjs";

const MODULE_ID = "trg-echoes-of-steel";
const SYSTEM_ID = "trg-prime";
const S = () => B6_SHARED;
const h = () => S().helpers();
const featOf = (actor, name) => S().featOf(actor, name);
const esc = (t) => S().esc(t);
const lower = (v) => String(v ?? "").trim().toLowerCase();
const now = () => Number(globalThis.game?.time?.worldTime ?? 0);
const combatOf = (actor) => {
  const c = globalThis.game?.combat;
  return c?.started && Array.from(c.combatants ?? []).some((x) => x.actor === actor || x.actorId === actor?.id) ? c : null;
};
/** The round in which `actor`'s next turn falls (the combat may already have moved on). */
function nextTurnRound(combat, actor) {
  const round = Math.max(0, Number(combat?.round ?? 0));
  const index = Array.from(combat?.turns ?? []).findIndex((c) => c.actor === actor);
  if (index < 0) return round + 1;
  return index > Number(combat?.turn ?? 0) ? round : round + 1;
}
const fire = (p) => { Promise.resolve(p).catch((err) => console.warn("Echoes of Steel | Block 13", err)); };

/* ------------------------------------------------------------------ */
/* Preloaded core modules (the attempt hook is synchronous)             */
/* ------------------------------------------------------------------ */

let ATTITUDE = null;
let CORE_ACTIONS = null;
export async function preloadBlock13() {
  if (!globalThis.game) return;
  try { ATTITUDE = await import(`/systems/${SYSTEM_ID}/module/attitude-workflow.mjs`); } catch (err) { console.warn("Echoes of Steel | attitude", err); }
  try { CORE_ACTIONS = (await import(`/systems/${SYSTEM_ID}/module/data/skill-actions.mjs`)).SKILL_ACTIONS; } catch (err) { console.warn("Echoes of Steel | core actions", err); }
}
const coreAction = (key) => (CORE_ACTIONS ?? []).find((a) => a.key === key) ?? null;

/* ------------------------------------------------------------------ */
/* The Hero feats' prerequisite (R15)                                   */
/* ------------------------------------------------------------------ */

export const GATED_FEATS_13 = Object.freeze(Object.keys(HERO_FEATS).map((n) => n.replace(/\b\w/g, (c) => c.toUpperCase())));
export const eligibilityCheck13 = (featName) => (actor) => heroEligibility(featName, actor?.system?.skills ?? {});

/* ------------------------------------------------------------------ */
/* Graceful and Powerful: the reroll (R1, R2)                           */
/* ------------------------------------------------------------------ */

export const B13_CHECK_REACTIONS = Object.freeze({
  "eos-graceful-powerful": {
    async after(ctx = {}) {
      const actor = ctx.actor;
      if (!actor) return null;
      const nowKey = turnKey(combatOf(actor) ? globalThis.game.combat : null, now());
      const offer = rerollOffer({
        type: ctx.type, subject: ctx.subject, degree: ctx.degree, unmodified: ctx.check?.dice?.unmodified,
        has: (name) => Boolean(featOf(actor, name)), usedKey: actor.getFlag?.(MODULE_ID, "eosRerollTurn") ?? "", nowKey
      });
      if (!offer) return null;
      const die = ctx.check?.dice?.unmodified;
      const { answer } = await h().askReactor(actor, {
        title: offer.feat,
        content: `<p>${esc(ctx.label ?? "The check")}: the d20 shows <strong>${die}</strong>.</p><p><strong>${offer.feat}</strong> (once a turn): reroll it? The second roll stands.</p>`
      });
      if (answer !== "yes") return null;
      await actor.setFlag(MODULE_ID, "eosRerollTurn", nowKey);
      return { reroll: true, label: offer.feat, line: `<strong>${offer.feat}</strong>: the d20 of ${die} is rerolled; the second roll stands.` };
    }
  }
});

/* ------------------------------------------------------------------ */
/* Brace Against (C2, R6)                                               */
/* ------------------------------------------------------------------ */

/** registerForcedMoveReaction: asked before a push a check made moves its target. */
export async function braceAgainstReaction(ctx = {}) {
  const target = ctx.target;
  if (!target || !featOf(target, "Brace Against")) return null;
  if (await h().reactionRefusal(target, "")) return null;
  const { answer, result } = await h().askReactor(target, {
    title: "Brace Against",
    content: `<p>${esc(ctx.source?.name ?? "A creature")} would push you ${Number(ctx.feet) || 0} feet (its check: <strong>${ctx.total}</strong>).</p><p><strong>Brace Against</strong>: your reaction for a Weightlifting (Athletics) check? Beat ${ctx.total} and you are not moved.</p>`,
    step: "eos-b13-brace", data: { total: Number(ctx.total) }
  });
  if (answer !== "yes" || !result) return null;
  const yours = Number(result.total);
  if (braceHolds(yours, ctx.total)) return { negate: true, label: "Brace Against", line: `${esc(target.name)}'s Weightlifting <strong>${yours}</strong> beats ${ctx.total}.` };
  await S().card(target, "Brace Against", [`Weightlifting <strong>${Number.isFinite(yours) ? yours : "—"}</strong> does not beat ${ctx.total}: the push goes ahead.`]);
  return null;
}

/* ------------------------------------------------------------------ */
/* The reaction steps (each on the reactor's own client)                */
/* ------------------------------------------------------------------ */

export const B13_REACTION_STEPS = Object.freeze({
  /** Brace Against: the reaction spent, Weightlifting rolled; the total is the answer. */
  async "eos-b13-brace"(actor, answer, data = {}) {
    if (answer !== "yes") return null;
    if (!(await h().spendReaction(actor, "Brace Against"))) return null;
    // AGAINST A DC (0.20.1): the attacker's total + 1, so the card reads
    // Success exactly when the result exceeds it. braceHolds still decides.
    const dc = braceDC(data.total);
    const check = await h().rollCheck({ actor, label: `${actor.name} — Weightlifting (Athletics)`, subtitle: `Brace Against — beat ${data.total}`, type: "skill", subject: "athletics", ...(dc !== null ? { dc } : {}) });
    return { total: Number(check?.outcome?.total) };
  },
  /** False Centre: a creature that can see you, and Deception or Stealth against its Will DC. */
  async "eos-b13-false-centre"(actor, answer, data = {}) {
    if (answer !== "yes") return null;
    const combat = globalThis.game?.combats?.get?.(data.combatId) ?? globalThis.game?.combat;
    const foes = Array.from(combat?.combatants ?? []).filter((c) => c.actor && c.actor !== actor && c.token?.disposition !== (actor.getActiveTokens?.()?.[0]?.document?.disposition ?? 1));
    if (!foes.length) return S().warn("False Centre: no other creature in the encounter.");
    const targetId = foes.length === 1 ? foes[0].id : await h().chooseFromList("False Centre", "A creature that can see you:", foes.map((c) => [c.id, c.name]));
    const chosen = foes.find((c) => c.id === targetId);
    if (!chosen) return null;
    const skill = await h().chooseFromList("False Centre", "Roll with…", [["deception", "Deception"], ["stealth", "Stealth"]]);
    if (!skill) return null;
    const target = chosen.actor;
    const dc = Number(target.system?.combat?.saves?.will?.dc) || null;
    const check = await h().rollCheck({ actor, label: `${actor.name} — ${skill === "deception" ? "Deception" : "Stealth"}`, subtitle: `False Centre — ${target.name}'s Will DC ${dc ?? "?"}`, type: "skill", subject: skill, dc });
    const degree = String(check?.outcome?.degree?.key ?? "");
    const r = falseCentreResult(degree);
    const lines = [];
    if (r.flatFooted) {
      await h().applyConditionTagsTo(target, [{ key: "flatFooted", label: "Flat-Footed" }]);
      await actor.setFlag(MODULE_ID, "eosFalseCentre", { combatId: String(combat?.id ?? ""), targetUuid: target.uuid });
      lines.push(`<strong>${esc(target.name)}</strong> is Flat-Footed to you until the end of your first turn (removed then).`);
      if (r.noReactions) lines.push(`${esc(target.name)} cannot use reactions triggered by your movement until then.`);
    } else if (r.dbPenalty) {
      const fx = S().effect(`False Centre: −1 DB against ${target.name}`, { system: { defenceDC: [falseCentreDB(target.uuid)] }, module: { [UNTIL_TURN_END_OF_FLAG]: { uuid: String(target.uuid), combatId: String(combat?.id ?? ""), round: nextTurnRound(combat, target) } } });
      await actor.createEmbeddedDocuments("ActiveEffect", [fx]);
      lines.push(`Fumble: <strong>−1 DB</strong> against ${esc(target.name)}'s attacks until the end of its next turn, applied.`);
    } else {
      lines.push("No effect.");
    }
    await S().card(actor, "False Centre", lines);
    return degree;
  }
});

/** trgPrimeInitiativeRolled: False Centre is offered. */
export async function onInitiativeRolledB13(ctx = {}) {
  const actor = ctx.actor ?? ctx.combatant?.actor;
  if (!actor || !featOf(actor, "False Centre")) return;
  if (ctx.combat?.id && actor.getFlag(MODULE_ID, "eosFalseCentreAsked") === ctx.combat.id) return;
  if (ctx.combat?.id) await actor.setFlag(MODULE_ID, "eosFalseCentreAsked", ctx.combat.id);
  await h().askReactor(actor, {
    title: "False Centre",
    content: "<p><strong>False Centre</strong>: choose a creature that can see you, and roll Deception or Stealth against its Will DC?</p>",
    step: "eos-b13-false-centre", data: { combatId: ctx.combat?.id ?? "" }
  });
}

/* ------------------------------------------------------------------ */
/* The action attempt: costs (C1; 3.721.5)                              */
/* ------------------------------------------------------------------ */

/** trgPrimeActionAttempt (synchronous): Quick Sheath, Subtle Body Language, Combat Acrobat; Coalition Master's "before". */
export function onActionAttemptB13(ctx = {}) {
  const actor = ctx.actor;
  const key = ctx.action?.key ?? "";
  if (!actor || !key) return;
  const combat = combatOf(actor);
  const rk = roundKey(combat);
  // Quick Sheath: the first weapon put away each round is free.
  if (featOf(actor, "Quick Sheath") && quickSheathFree({ actionKey: key, heldChange: ctx.heldChange, used: actor.getFlag(MODULE_ID, "eosQuickSheath") ?? "", now: rk })) {
    ctx.apCost = "0";
    fire(actor.setFlag(MODULE_ID, "eosQuickSheath", rk));
  }
  // Subtle Body Language: the first Signalling each round is 1 AP.
  if (featOf(actor, "Subtle Body Language") && signallingCheap({ actionKey: key, used: actor.getFlag(MODULE_ID, "eosSubtleSignal") ?? "", now: rk })) {
    ctx.apCost = "1";
    fire(actor.setFlag(MODULE_ID, "eosSubtleSignal", rk));
  }
  // Combat Acrobat: Stand as the next action after a successful Acrobatics movement this turn (R8).
  const ready = actor.getFlag(MODULE_ID, "eosCombatAcrobat");
  if (ready) {
    if (key === "stand" && featOf(actor, "Combat Acrobat") && ready === turnKey(combat, now())) ctx.apCost = "0";
    fire(actor.unsetFlag(MODULE_ID, "eosCombatAcrobat"));
  }
  // Coalition Master: the attitude before a Diplomacy action (R7).
  if (key === "makeAnImpression" && ctx.targetActor && featOf(actor, "Coalition Master") && ATTITUDE?.attitudeOf) {
    BEFORE.set(actor.uuid, { target: ctx.targetActor.uuid, before: String(ATTITUDE.attitudeOf(ctx.targetActor, actor.uuid) ?? "") });
  }
}
const BEFORE = new Map();

/* ------------------------------------------------------------------ */
/* The action resolved                                                  */
/* ------------------------------------------------------------------ */

/** trgPrimeActionResolved: Battlefield Intuition, Combat Acrobat, Coalition Master, Cunning Observer, Roll With It, Rope Mastery, Stage Presence, Subtle Body Language, Tactical Retreat. */
export async function onActionResolvedB13(ctx = {}) {
  const actor = ctx.actor;
  const key = ctx.action?.key ?? "";
  if (!actor || !key) return;
  const degree = String(ctx.resolvedDegree ?? ctx.degree ?? "");
  const lines = [];
  let title = ctx.action?.name ?? "";

  if (featOf(actor, "Combat Acrobat") && acrobaticMovement({ action: ctx.action, skill: ctx.invokedSkillKey, degree })) {
    await actor.setFlag(MODULE_ID, "eosCombatAcrobat", turnKey(combatOf(actor), now()));
    lines.push("<strong>Combat Acrobat</strong>: if your next action this turn is Stand, it costs 0 AP.");
  }
  if (key === "tacticalAwareness" && critical(degree) && featOf(actor, "Battlefield Intuition")) await battlefieldInsight(actor);
  if (key === "makeAnImpression" && featOf(actor, "Coalition Master")) await coalitionAfter(actor, ctx, degree);
  if (key === "socialLeverage" && succeeded(degree) && featOf(actor, "Cunning Observer")) lines.push("<strong>Cunning Observer</strong>: ask the GM one question about the NPC dynamics in the room; it is answered honestly.");
  if (key === "socialLeverage" && succeeded(degree) && lower(ctx.invokedSkillKey) === "perform" && featOf(actor, "Stage Presence")) await stagePresence(actor, ctx.targetActor);
  if (key === "rollingOut" && succeeded(degree) && featOf(actor, "Roll With It")) await rollWithIt(actor, critical(degree));
  if (key === "anchorToss" && critical(degree) && featOf(actor, "Rope Mastery")) lines.push(ROPE_MASTERY_LINE);
  if (key === "signalling" && featOf(actor, "Subtle Body Language")) lines.push("<strong>Subtle Body Language</strong>: 1 AP once a round for a message of 3 words or fewer. An ally you signal who is flat-footed or surprised may attempt a Perception check (DC set by the GM) to act.");
  if (key === "tumble" && featOf(actor, "Tactical Retreat") && lower(ctx.invokedSkillKey) && lower(ctx.invokedSkillKey) !== "acrobatics") lines.push(TACTICAL_RETREAT_LINE);
  if (lines.length) await S().card(actor, title, lines);
}

async function battlefieldInsight(actor) {
  const allies = await S().alliesWithin(actor, 5);
  if (!allies.length) return S().card(actor, "Battlefield Intuition", ["A Critical: no adjacent ally to share the insight with."]);
  const id = allies.length === 1 ? allies[0].id : await h().chooseFromList("Battlefield Intuition", "Share the insight with:", allies.map((a) => [a.id, a.name]));
  const ally = allies.find((a) => a.id === id);
  if (!ally) return null;
  const fx = S().effect(`Battlefield Intuition (from ${actor.name})`, {
    conditionals: [{ ...INSIGHT_ROW, when: { checkTypes: ["attack", "save"] } }],
    system: { spellEffect: true, spellEffectEnd: Math.trunc(now()) + INSIGHT_SECONDS }
  });
  await h().createEffectsOn(ally, [fx]);
  return S().card(actor, "Battlefield Intuition", [`<strong>${esc(ally.name)}</strong>: +1 circumstance on their next attack or saving throw (within 1 minute), applied.`]);
}

async function coalitionAfter(actor, ctx, degree) {
  const was = BEFORE.get(actor.uuid);
  BEFORE.delete(actor.uuid);
  const target = ctx.targetActor;
  if (!was || !target || was.target !== target.uuid) return;
  const skill = lower(ctx.invokedSkillKey) || "diplomacy";
  const steps = critical(degree) ? 2 : 1;
  const b = ATTITUDES.indexOf(lower(was.before));
  const after = b < 0 ? "" : ATTITUDES[Math.min(ATTITUDES.length - 1, b + steps)];
  if (!coalitionEarned({ skill, degree, before: was.before, after })) return;
  const list = [...new Set([...(actor.getFlag(MODULE_ID, "eosCoalition") ?? []), target.uuid])];
  await actor.setFlag(MODULE_ID, "eosCoalition", list);
  const row = coalitionRow(list);
  const old = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "eosCoalitionMaster")).map((e) => e.id);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
  await actor.createEmbeddedDocuments("ActiveEffect", [S().effect("Coalition Master", { conditionals: [row], module: { eosCoalitionMaster: true } })]);
  await S().card(actor, "Coalition Master", [`${esc(target.name)}'s attitude improved: your further Diplomacy checks with them add your class bonus.`]);
}

async function stagePresence(actor, targetActor) {
  let target = targetActor;
  if (!target) {
    const near = (globalThis.canvas?.tokens?.placeables ?? []).filter((t) => t.actor && t.actor !== actor);
    const id = near.length ? await h().chooseFromList("Stage Presence", "Which creature that observed you is Fixated?", near.map((t) => [t.id, t.name])) : null;
    target = near.find((t) => t.id === id)?.actor ?? null;
  }
  if (!target) return S().card(actor, "Stage Presence", ["One creature that observed your performance is Fixated for 1 round: apply it by hand."]);
  const combat = combatOf(target);
  await h().applyConditionTagsTo(target, [{ key: "fixated", label: "Fixated" }], combat ? { expiresRound: Number(combat.round ?? 0) + 1 } : {});
  return S().card(actor, "Stage Presence", [`<strong>${esc(target.name)}</strong> is Fixated for 1 round${combat ? " (removed then)" : "; outside an encounter, remove it after a round"}.`]);
}

async function rollWithIt(actor, crit) {
  const choices = crit ? ROLL_WITH_IT_CHOICES : ROLL_WITH_IT_CHOICES.slice(0, 1);
  const pick = await h().chooseFromList("Roll With It", crit ? "A Critical: move 10 feet, or a free Jump or Tumble instead." : "A Success: move 10 feet, provoking nothing?", [...choices, ["", "Nothing"]]);
  if (!pick) return null;
  if (pick === "move") {
    await h().armMove(actor, { maxFeet: 10, speedKey: "", provokes: false, note: "Roll With It: provokes no reactions." }, "Roll With It");
    return S().card(actor, "Roll With It", ["<strong>Move:</strong> drag your token up to <strong>10 ft</strong>, no AP, provoking nothing."]);
  }
  const action = coreAction(pick);
  if (!action) return S().warn(`Roll With It: the core's ${pick} action was not found.`);
  return h().resolveAction(actor, { ...action, apCost: "0" });
}

/* ------------------------------------------------------------------ */
/* The end of a turn: Be Still and Still As Stone (R5); False Centre     */
/* ------------------------------------------------------------------ */

/** trgPrimeTurnEnded (acting GM). */
export async function onTurnEndedB13({ actor, combat } = {}) {
  if (!actor || !combat || !globalThis.game?.users?.activeGM?.isSelf) return;
  // False Centre: "until the end of your first turn".
  const fc = actor.getFlag(MODULE_ID, "eosFalseCentre");
  if (fc && fc.combatId === combat.id) {
    const target = fc.targetUuid ? await fromUuid(fc.targetUuid) : null;
    const ids = Array.from(target?.effects ?? []).filter((e) => e.statuses?.has?.("flatFooted")).map((e) => e.id);
    if (ids.length) await target.deleteEmbeddedDocuments("ActiveEffect", ids.slice(-1));
    await actor.unsetFlag(MODULE_ID, "eosFalseCentre");
  }
  if (!featOf(actor, "Be Still")) return;
  if (movedFeet(actor.getFlag(SYSTEM_ID, "movementPools") ?? {}) > 0) return;
  const stone = Boolean(featOf(actor, "Still As Stone"));
  const old = Array.from(actor.effects ?? []).filter((e) => e.getFlag?.(MODULE_ID, "eosBeStill")).map((e) => e.id);
  if (old.length) await actor.deleteEmbeddedDocuments("ActiveEffect", old);
  const fx = S().effect(stone ? "Be Still and Still As Stone" : "Be Still", {
    conditionals: stone ? [{ ...BE_STILL_ROW }, { ...STILL_AS_STONE_ROW }] : [{ ...BE_STILL_ROW }],
    changes: stone ? [{ key: "system.combat.resistances", mode: 2, value: ", mental", priority: 20 }] : [],
    module: { eosBeStill: true, [UNTIL_TURN_OF_FLAG]: { uuid: String(actor.uuid), combatId: String(combat.id), round: nextTurnRound(combat, actor) } }
  });
  await actor.createEmbeddedDocuments("ActiveEffect", [fx]);
  await S().card(actor, stone ? "Be Still · Still As Stone" : "Be Still", [`${esc(actor.name)} did not move: <strong>+1 circumstance to Will saves</strong>${stone ? ", <strong>advantage on saves against mental effects</strong> and <strong>resistance to mental damage</strong>" : ""} until the start of their next turn.`]);
}

/* ------------------------------------------------------------------ */
/* Use buttons                                                          */
/* ------------------------------------------------------------------ */

async function useCulturalAdaptation(actor) {
  const DialogV2 = foundry.applications.api.DialogV2;
  const name = await DialogV2.prompt({
    window: { title: "Cultural Adaptation" },
    content: "<p>After 10 minutes observing it: which culture or society?</p><input type=\"text\" name=\"culture\" autofocus>",
    ok: { label: "Observe", callback: (event, button) => button.form.elements.culture.value },
    rejectClose: false
  });
  const culture = String(name ?? "").trim();
  if (!culture) return null;
  const rows = ["deception", "diplomacy", "intimidate", "perform"].map((subject) => ({ kind: "modifier", value: 2, type: "circumstance", label: `Cultural Adaptation (${culture})`, scope: `interacting with members of ${culture}`, auto: false, when: { checkTypes: ["skill"], subjects: [subject] } }));
  await actor.createEmbeddedDocuments("ActiveEffect", [S().effect(`Cultural Adaptation: ${culture}`, { conditionals: rows, module: { eosCulturalAdaptation: culture } })]);
  return S().card(actor, "Cultural Adaptation", [`Ten minutes observing <strong>${esc(culture)}</strong>: +2 circumstance on Deception, Diplomacy, Intimidate and Perform with its members (tick it on the check). Remove the effect when it no longer applies.`]);
}

async function useTacticalRetreat(actor) {
  const tumble = coreAction("tumble");
  if (!tumble) return S().warn("Tactical Retreat: the core's Tumble was not found.");
  const options = retreatSkills(actor.system?.specialistSkills ?? {});
  const key = options.length === 1 ? options[0][0] : await h().chooseFromList("Tactical Retreat", "Tumble away with…", options);
  if (!key) return null;
  return h().resolveAction(actor, tumble, { invokedSkillKey: key });
}

const onScreen = (text) => () => S().warn(text);
export const BLOCK13_AUTOMATIONS = Object.freeze({
  "cultural adaptation": { hint: "Cultural Adaptation: after 10 minutes observing a culture, name it for +2 on social checks with its members.", use: useCulturalAdaptation },
  "tactical retreat": { hint: "Tactical Retreat: Tumble away from an enemy with Culture or your Warfare Lore.", use: useTacticalRetreat },
  "brace against": { hint: "Brace Against: offered on screen when a check would push you.", use: onScreen("Brace Against: it is offered on screen when a Shove, or a push like it, would move you.") },
  "false centre": { hint: "False Centre: offered on screen as you roll initiative.", use: onScreen("False Centre: it is offered on screen as you roll initiative.") },
  graceful: { hint: "Graceful: offered on screen after an Acrobatics check whose d20 shows 10 or less.", use: onScreen("Graceful: it is offered on screen after an Acrobatics check with a DC whose d20 shows 10 or less.") },
  powerful: { hint: "Powerful: offered on screen after an Athletics check whose d20 shows 10 or less.", use: onScreen("Powerful: it is offered on screen after an Athletics check with a DC whose d20 shows 10 or less.") },
  "be still": { hint: "Be Still: applied at the end of a turn in which you did not move.", use: onScreen("Be Still: it is applied for you at the end of a turn in which you did not move.") }
});
