/**
 * Echoes of Steel — Block 10a: Chapter 6's gear. The eight special
 * materials, and the weapon traits the chapter defines that the core does
 * not already apply: Brutal, Frostforged, Stormlash, Staggering and Adaptive.
 *
 * Through what TRG Prime already offered, and four properties of 3.721.26
 * (R-0079): a material's `armourDrByType`, `shieldHpMultiplier` and
 * `weaponArmourRending`, and an item's own typed DR and Versatile bash (those
 * two are data on the items: tools/content/block10a.mjs).
 *   materials   `registerMaterial` (level, weight, the trait a weapon gains,
 *               shield DR, armour ACP, and the rune vocabulary by item type);
 *   Brutal, Frostforged, Stormlash
 *               `registerWeaponEnhancement` (damage, a secondary packet);
 *   Staggering  `trgPrimeStrikeResolved` (the critical's severity and the HP
 *               damage taken are on it);
 *   Adaptive    a basic action, and `trgPrimeActionResolved`.
 *
 * AS RULED BY GRAHAM, 7 December 2026: Giantbone's undefined "Cleaving" is
 * AR 1 (Q6), and it "increases any AR on the weapon by 1"; Brutal never
 * doubles with Bruiser's (standing ruling, Block 8).
 *
 * THE CORE RULE FOR A RESULT A TEXT DOES NOT NAME (Graham, 7 December 2026,
 * restating the Core Rulebook): Heroic becomes Critical, Critical becomes
 * Success, Partial becomes Failure, Fumble becomes Failure, Blunder becomes
 * Fumble. Staggering names only "a failure or worse", so a Partial is a
 * Failure.
 *
 * READING, NOT YET CONFIRMED: Frostforged's and Stormlash's "1 base secondary
 * damage" is rolled as 1d1, the only way the core takes a secondary packet.
 */
import { B6_SHARED } from "./block6-automations.mjs";
import { bruiserRule, BRUTAL_DAMAGE } from "./block8-automations.mjs";

const SYSTEM_ID = "trg-prime";
const lower = (v) => String(v ?? "").trim().toLowerCase();
const h = () => B6_SHARED.helpers();
const esc = (s) => B6_SHARED.esc(s);
const card = (actor, title, lines) => B6_SHARED.card(actor, title, lines);

/* ------------------------------------------------------------------ */
/* The materials                                                        */
/* ------------------------------------------------------------------ */

const itemMod = (value, scope, when, auto = true, type = "item") => ({ kind: "modifier", value, type, label: "", scope, auto, when });
const TRADITIONS = Object.freeze(["arcane", "divinity", "ethereal", "verdant"]);
/** A save the roll can name by its traits, with a tick box for one it cannot. */
const against = (value, words, traits) => [
  itemMod(value, `Saving throws against ${words}`, { checkTypes: ["save"], traits }),
  itemMod(value, `A save against ${words} — tick if this is one`, { checkTypes: ["save"], not: { traits } }, false)
];

/**
 * Chapter 6, Special Materials. Keys carry the module's prefix: "Blackiron"
 * is also a Drazhkarin heritage. `note` is what nothing applies, shown under
 * the item's Material line.
 */
export const MATERIALS_10A = Object.freeze({
  eosArcanium: {
    label: "Arcanium", rarity: "Rare", levelDelta: 3, appliesTo: ["weapon", "armour", "shield"],
    weightPercent: -25, weaponGrantsTrait: "Adaptive",
    declaresByType: {
      weapon: {}, shield: {},
      armour: { conditionals: [
        itemMod(1, "Saving throws against spells", { checkTypes: ["save"], traditions: [...TRADITIONS] }),
        itemMod(1, "A save against a spell — tick if this is one", { checkTypes: ["save"], not: { traditions: [...TRADITIONS] } }, false)
      ] }
    },
    note: "Armour: reduce damage from essence-based attacks by 1 (by hand)."
  },
  eosBlackiron: {
    label: "Blackiron", rarity: "Uncommon", levelDelta: 2, appliesTo: ["weapon", "armour", "shield"],
    weaponGrantsTrait: "Brutal", armourAcpReduction: 1, shieldDrBonus: 1,
    note: "Armour: the ACP reduction is for a wearer proficient with the armour."
  },
  eosBloodiron: {
    label: "Bloodiron", rarity: "Uncommon", levelDelta: 2, appliesTo: ["weapon", "armour", "shield"],
    weaponGrantsTrait: "Serrated",
    declaresByType: {
      weapon: {},
      armour: { bonuses: [{ target: "system.skills.intimidate", type: "item", value: 1 }] },
      shield: { conditionals: against(2, "fear effects", ["fear"]) }
    }
  },
  eosGiantbone: {
    label: "Giantbone", rarity: "Uncommon", levelDelta: 2, appliesTo: ["weapon", "armour", "shield"],
    // "Cleaving" is AR 1, and it "increases any AR on the weapon by 1" (Graham): added to the weapon's own.
    weaponArmourRending: 1, shieldHpMultiplier: 2,
    note: "Armour: +1 natural DR, and it resists environmental damage (heat, cold, storms), by hand."
  },
  eosGraveloom: {
    label: "Graveloom", rarity: "Rare", levelDelta: 4, appliesTo: ["weapon", "armour", "shield"],
    declaresByType: {
      weapon: {}, shield: {},
      armour: { conditionals: [itemMod(2, "Saves against exhaustion or forced marches — tick if this is one", { checkTypes: ["save"] }, false, "untyped")] }
    },
    note: "Armour: reduce every Fatigue condition by 1. Shields: cannot be splintered by critical hits (half damage after DR). Weapons bound in Graveloom: advantage on attempts to resist disarming. All by hand."
  },
  eosHornstone: {
    label: "Hornstone", rarity: "Uncommon", levelDelta: 2, appliesTo: ["weapon", "armour", "shield"],
    weaponGrantsTrait: "Staggering", weightPercent: 25, armourDrByType: { bludgeoning: 1 }
  },
  eosStarforgedBronze: {
    label: "Starforged Bronze", rarity: "Uncommon", levelDelta: 2, appliesTo: ["weapon", "armour", "shield"],
    weaponGrantsTrait: "Radiant",
    declaresByType: {
      weapon: {},
      armour: { conditionals: against(1, "fear and emotion effects", ["fear", "emotion"]) },
      shield: { bonuses: [{ target: "system.combat.defence", type: "item", value: 1 }] }
    }
  },
  eosStormheartSteel: {
    label: "Stormheart Steel", rarity: "Uncommon", levelDelta: 4, appliesTo: ["weapon", "armour", "shield"],
    weaponGrantsTrait: "Stormlash",
    declaresByType: {
      shield: {},
      armour: { resistances: ["electricity"] },
      weapon: { conditionals: [{ kind: "advantage", label: "", scope: "This weapon's next attack, within a minute of an electricity spell or effect striking it — tick if so", auto: false, when: { checkTypes: ["attack"] } }] }
    }
  }
});

/** The trait each material gives a weapon made of it. */
export const MATERIAL_TRAITS = Object.freeze(Object.fromEntries(Object.entries(MATERIALS_10A).filter(([, m]) => m.weaponGrantsTrait).map(([k, m]) => [k, m.weaponGrantsTrait])));

/** The book's level increase for each, by its heading in the book. */
export const MATERIAL_HEADINGS = Object.freeze({
  eosArcanium: "ARCANIUM", eosBlackiron: "BLACKIRON", eosBloodiron: "BLOODIRON", eosGiantbone: "GIANTBONE",
  eosGraveloom: "GRAVELOOM", eosHornstone: "HORNSTONE", eosStarforgedBronze: "STARFORGED BRONZE", eosStormheartSteel: "STORMHEART STEEL"
});

/* ------------------------------------------------------------------ */
/* Weapon traits                                                        */
/* ------------------------------------------------------------------ */

/** The traits Chapter 6 defines, for the core's trait list. */
export const TRAITS_10A = Object.freeze(["adaptive", "ballistic", "brutal", "frostforged", "radiant", "staggering", "stormlash"]);

/** A weapon's traits, lower-case: its own and the one its material gives. */
export function weaponTraits(weapon) {
  const own = String(weapon?.system?.traits ?? "").split(/[,;]/).map(lower).filter(Boolean);
  const granted = lower(MATERIAL_TRAITS[String(weapon?.system?.material ?? "").trim()]);
  return granted && !own.includes(granted) ? [...own, granted] : own;
}
export const hasWeaponTrait = (weapon, trait) => weaponTraits(weapon).includes(lower(trait));

/**
 * Brutal: "deals +2 base damage on a successful hit. This applies to normal
 * and critical hits." Bruiser grants the trait to Brawling weapons and its
 * own rule already adds the +2, so a weapon that is Brutal twice over is
 * Brutal once.
 */
export function brutalRule(weapon, actor) {
  if (!hasWeaponTrait(weapon, "Brutal")) return null;
  if (bruiserRule(weapon, actor)) return null;
  return { label: "Brutal", damage: BRUTAL_DAMAGE, damageType: "untyped" };
}

/** Frostforged: "1 base secondary cold damage". Stormlash: "1 base secondary electricity damage on a successful hit". */
export const ELEMENTAL_TRAITS = Object.freeze({ frostforged: { label: "Frostforged", type: "cold" }, stormlash: { label: "Stormlash", type: "electricity" } });
export function elementalTraitRule(weapon) {
  const packets = Object.entries(ELEMENTAL_TRAITS).filter(([trait]) => hasWeaponTrait(weapon, trait)).map(([, t]) => ({ label: t.label, dice: "1d1", type: t.type }));
  return packets.length ? { label: packets.map((p) => p.label).join(", "), packets } : null;
}

/**
 * Staggering: "When you inflict a critical injury of Serious severity or
 * higher with such a weapon and deal HP damage, the target must make a
 * Fortitude saving throw against your Attack DC. On a failure or worse, the
 * target is Stunned 1. If the critical injury also inflicts the Stunned
 * condition, apply only the higher value."
 */
export const STAGGERING_SEVERITIES = Object.freeze(["serious", "deadly"]);
export function staggeringApplies({ traits = [], critical = "", damageTaken = 0, hits = false } = {}) {
  return Boolean(hits) && traits.map(lower).includes("staggering") && STAGGERING_SEVERITIES.includes(lower(critical)) && Number(damageTaken) > 0;
}
/**
 * "On a failure or worse". The text names no Partial, and a result a text does not name falls to the next it does:
 * a Partial is a Failure (the core rule, as Graham restated it on 7 December 2026).
 */
export const staggeringSaveFailed = (degreeKey) => ["partial", "failure", "fumble", "blunder"].includes(lower(degreeKey));
/** "Apply only the higher value": Stunned 1 adds nothing to a creature already Stunned. */
export const staggeringStuns = (currentStunned) => Number(currentStunned) < 1;

const stunnedOf = (actor) => Number(actor?.system?.conditions?.stunned?.value
  ?? Array.from(actor?.effects ?? []).find((e) => e.statuses?.has?.("stunned"))?.flags?.[SYSTEM_ID]?.conditionValue ?? 0) || 0;

/** trgPrimeStrikeResolved: Staggering. Run for whoever made the Strike. */
export async function onStrikeResolvedB10a(ctx = {}) {
  const { attacker, target, weapon } = ctx;
  if (!attacker || !target || !weapon || !B6_SHARED.forMe(attacker)) return;
  if (!staggeringApplies({ traits: weaponTraits(weapon), critical: ctx.critical, damageTaken: ctx.damageTaken, hits: ctx.hits })) return;
  const dc = Math.trunc(Number(attacker.system?.combat?.attack?.dc) || 0);
  const save = await h().rollCheck({ actor: target, label: `${target.name} — Fortitude Save`, subtitle: `Staggering (${weapon.name}) — your Attack DC ${dc}`, type: "save", save: "fortitude", dc });
  const degree = save?.outcome?.degree;
  if (!degree) return void (await card(attacker, "Staggering", [`${esc(target.name)}: a Fortitude save against your Attack DC (${dc}), by hand. On a failure or worse it is Stunned 1 (only the higher value, if the injury also stuns).`]));
  if (!staggeringSaveFailed(degree.key)) return void (await card(attacker, "Staggering", [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. It is not staggered.`]));
  if (!staggeringStuns(stunnedOf(target))) return void (await card(attacker, "Staggering", [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. It is already Stunned; only the higher value applies.`]));
  await h().applyConditionTagsTo(target, [{ key: "stunned", label: "Stunned", value: 1 }]);
  await card(attacker, "Staggering", [`${esc(target.name)}: ${esc(degree.label ?? degree.key)}. Stunned 1.`]);
}

/* ------------------------------------------------------------------ */
/* Adaptive                                                             */
/* ------------------------------------------------------------------ */

export const ADAPTIVE_TYPES = Object.freeze(["bludgeoning", "piercing", "slashing"]);
/** The types an Adaptive weapon may change to: the other two. */
export const adaptiveChoices = (current) => ADAPTIVE_TYPES.filter((t) => t !== lower(current));
/** The Adaptive weapons a creature holds ready. */
export const adaptiveWeapons = (items = []) => Array.from(items ?? []).filter((i) => i?.type === "weapon" && i.system?.equipped && hasWeaponTrait(i, "Adaptive"));

/**
 * "A weapon with this trait can inflict either bludgeoning, piercing or
 * slashing damage. To change the damage type, the wielder must take a 1 AP
 * manipulate action."
 */
export const ADAPTIVE_ACTION = Object.freeze({
  key: "eosAdaptiveShift",
  name: "Change Damage Type (Adaptive)",
  traits: "Manipulate",
  apCost: "1",
  checkType: "none",
  requirements: "You are wielding a weapon with the Adaptive trait.",
  description: "Adaptive weapons are forged with shifting edges, alloyed cores, or crystalline structures that subtly alter their form in response to the wielder's intent. A weapon with this trait can inflict either bludgeoning, piercing or slashing damage. To change the damage type, the wielder must take a 1 AP manipulate action."
});

/** trgPrimeActionResolved: the change itself, once the action is paid for. */
export async function onActionResolvedB10a(ctx = {}) {
  const actor = ctx.actor;
  if (!actor || ctx.action?.key !== ADAPTIVE_ACTION.key || !B6_SHARED.forMe(actor)) return;
  const weapons = adaptiveWeapons(actor.items);
  if (!weapons.length) return void B6_SHARED.warn(`${actor.name} holds no weapon with the Adaptive trait.`);
  const options = weapons.flatMap((w) => adaptiveChoices(w.system?.damageType).map((t) => ({ id: w.id, type: t, label: `${w.name}: ${lower(w.system?.damageType)} → ${t}` })));
  const picked = await foundry.applications.api.DialogV2.wait({
    window: { title: "Adaptive — change damage type" },
    content: "<p>Which damage type does the weapon deal from now on?</p>",
    buttons: options.map((o, i) => ({ action: `o${i}`, label: o.label, default: i === 0 })),
    rejectClose: false
  });
  const choice = options[Number(String(picked ?? "").slice(1))];
  if (!picked || !choice) return;
  const weapon = actor.items.get(choice.id);
  await weapon.update({ "system.damageType": choice.type });
  await card(actor, "Adaptive", [`${esc(weapon.name)} now deals ${choice.type} damage.`]);
}
