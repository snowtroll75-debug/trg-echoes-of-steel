/**
 * Echoes of Steel — Chapter 4, Basic Actions (V1.3): Change Grip, the two
 * default stances and Dirty Trick, registered through
 * `api.registerBasicActions` (TRG Prime 3.721.5).
 *
 * "Basic actions … are universally available to all creatures." They belong
 * to no skill, so they are not skill actions. Text from
 * module/block2-text.mjs, cut from the book.
 *
 * AS RULED BY GRAHAM ON 30 NOVEMBER 2026:
 *   - Change Grip "should replace core when installed": it registers a grip
 *     rule, so the core's Release stops offering the change of grip.
 *   - B2-9: the default stances are Stance actions. One stance at a time,
 *     the core's one-round wait, no prerequisites; they end the normal ways
 *     or when you are Stunned.
 *   - B2-10: Dirty Trick is an Attack check against Reflex DC; on a Critical
 *     or Success the GM chooses the condition.
 *
 * BUILT ON CLAUDE'S RECOMMENDATION, NOT YET CONFIRMED: Change Grip does not
 * provoke, as the core's Release does not (`provokeExempt`).
 */
import { BOOK_CH4 } from "./block2-text.mjs";

const text = (key) => (BOOK_CH4[key]?.description ?? []).join("\n\n");
const meta = (key, label) => {
  const line = (BOOK_CH4[key]?.meta ?? []).find((m) => m.startsWith(`${label} `));
  return line ? line.slice(label.length + 1) : "";
};
const rung = (key, label, modifier, apCost) => ({ key, label, modifier, apCost });

/** "−4 … 2 size categories larger than you. For each additional size category beyond that … an additional cumulative −4." */
export const DIRTY_TRICK_SIZE_LADDER = Object.freeze({
  options: [
    rung("size0", "Up to one size larger", 0, "1"),
    rung("size2", "Two sizes larger", -4, "1"),
    rung("size3", "Three sizes larger", -8, "1"),
    rung("size4", "Four sizes larger", -12, "1"),
    rung("size5", "Five sizes larger", -16, "1")
  ],
  defaultKey: "size0",
  rowLabel: "Target's size",
  title: "Dirty Trick — the target's size",
  hint: "How much larger than you is the target? The penalty applies to the check."
});

/**
 * OFF-TARGET (Echoes of Steel, text box on page 54; supplied by Graham on
 * 30 November 2026): "While you are Off-Target, you suffer a –2 penalty to
 * all attack rolls. This condition usually lasts until the end of your next
 * turn, unless otherwise specified." Not one of the core's conditions, so it
 * is an effect carrying the penalty.
 */
export const OFF_TARGET = Object.freeze({
  name: "Off-Target",
  img: "icons/svg/target.svg",
  description: "Off-Target: you suffer a –2 penalty to all attack rolls.",
  flags: { conditionals: [{ kind: "modifier", value: -2, type: "untyped", label: "Off-Target", scope: "All attack rolls", auto: true, when: { checkTypes: ["attack"] } }] }
});

/** The conditions the GM chooses from. */
export const DIRTY_TRICK_CONDITIONS = Object.freeze([
  { key: "blinded", label: "Blinded" },
  { key: "deafened", label: "Deafened" },
  { key: "sickened", label: "Sickened 1", value: 1 },
  { key: "offTarget", label: "Off-Target", effect: true }
]);

export const BASIC_ACTIONS = Object.freeze([
  {
    key: "eosChangeGrip",
    name: "Change Grip",
    traits: "Manipulate",
    apCost: "Free",
    checkType: "none",
    provokeExempt: true,
    requirements: "You hold a weapon with the Hand & a Half trait.",
    description: text("changeGrip")
  },
  {
    key: "eosDefensiveStance",
    name: "Defensive Stance",
    traits: "Stance",
    apCost: "1",
    checkType: "none",
    description: `${BOOK_CH4.defensiveStance.italic}\n\n${text("defensiveStance")}`
  },
  {
    key: "eosOffensiveStance",
    name: "Offensive Stance",
    traits: "Stance",
    apCost: "1",
    checkType: "none",
    description: `${BOOK_CH4.offensiveStance.italic}\n\n${text("offensiveStance")}`
  },
  {
    key: "eosDirtyTrick",
    name: "Dirty Trick",
    traits: "Attack",
    apCost: "1",
    checkType: "attack",
    against: "reflexDC",
    outcomesApplied: true,
    requirements: meta("dirtyTrick", "Requirements"),
    timeLadder: DIRTY_TRICK_SIZE_LADDER,
    outcomes: {
      heroic: "",
      critical: BOOK_CH4.dirtyTrick.outcomes.critical,
      success: BOOK_CH4.dirtyTrick.outcomes.success,
      partial: "No effect.",
      failure: "No effect.",
      fumble: BOOK_CH4.dirtyTrick.outcomes.fumble,
      blunder: ""
    },
    description: text("dirtyTrick")
  }
]);

export const BASIC_ACTION_KEYS = Object.freeze(BASIC_ACTIONS.map((a) => a.key));

/** The stances' bonuses: "+1-circumstance bonus to your DB" and "to your AB". */
export const STANCES = Object.freeze({
  eosDefensiveStance: {
    name: "Defensive Stance",
    img: "icons/svg/shield.svg",
    description: "Defensive Stance: +1 circumstance bonus to your DB. It ends as any stance does, or when you are Stunned.",
    flags: { statBonuses: [{ target: "defence", type: "circumstance", value: 1, label: "Defensive Stance" }] }
  },
  eosOffensiveStance: {
    name: "Offensive Stance",
    img: "icons/svg/sword.svg",
    description: "Offensive Stance: +1 circumstance bonus to your AB. It ends as any stance does, or when you are Stunned.",
    flags: { conditionals: [{ kind: "modifier", value: 1, type: "circumstance", label: "Offensive Stance", scope: "Attack checks", auto: true, when: { checkTypes: ["attack"] } }] }
  }
});
