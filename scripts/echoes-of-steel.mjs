/**
 * TRG Prime: Echoes of Steel — entry point.
 *
 * The module adds content and declarations to TRG Prime through its
 * companion-module API. It has no attack, damage, casting or advancement
 * code of its own.
 */
import { registerContent } from "../module/registration.mjs";
import { onItemChangedB1, onActorUpdatedB1, reconcileAllB1 } from "../module/block1-automations.mjs";
import {
  onActionAttemptB2, onActionResolvedB2, onTurnEndedB2, onCombatDeletedB2, onEffectCreatedB2, registerBlock2Socket, registerBlock2Settings, loadCoreHandCount
} from "../module/block2-automations.mjs";

const MODULE_ID = "trg-echoes-of-steel";
const REQUIRED_SYSTEM = "3.721.33";

Hooks.on("trgPrime.registerContent", (api) => {
  registerContent(api, MODULE_ID);
});

Hooks.on("createItem", (item, options, userId) => { onItemChangedB1(item, userId).catch((err) => console.warn("Echoes of Steel | keeping a character in step", err)); });
Hooks.on("updateItem", (item, changes, options, userId) => { onItemChangedB1(item, userId).catch((err) => console.warn("Echoes of Steel | keeping a character in step", err)); });
Hooks.on("deleteItem", (item, options, userId) => { onItemChangedB1(item, userId).catch((err) => console.warn("Echoes of Steel | keeping a character in step", err)); });
Hooks.on("updateActor", (actor, changes, options, userId) => { onActorUpdatedB1(actor, changes, userId).catch((err) => console.warn("Echoes of Steel | keeping a character in step", err)); });

import {
  onActionAttemptB3, onActionResolvedB3, registerB3Settings, onItemChangedB3, onActorUpdatedB3, onEffectChangedB3,
  onDailyPreparationB3, onTurnEndedB3, onCombatDeletedB3, reconcileAllB3, registerBlock3Socket
} from "../module/block3-automations.mjs";

// Block 3: the Beastwalker, the Berserker and Shifting.
const b3 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeActionAttempt", (ctx) => onActionAttemptB3(ctx));
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB3(ctx).catch(b3("Shifting")); });
Hooks.on("createItem", (item, options, userId) => { onItemChangedB3(item, userId).catch(b3("class ability")); });
Hooks.on("updateItem", (item, changes, options, userId) => { onItemChangedB3(item, userId).catch(b3("class ability")); });
Hooks.on("deleteItem", (item, options, userId) => { onItemChangedB3(item, userId).catch(b3("class ability")); });
Hooks.on("updateActor", (actor, changes, options, userId) => { onActorUpdatedB3(actor, changes, userId).catch(b3("class ability")); });
Hooks.on("createActiveEffect", (effect, options, userId) => { onEffectChangedB3(effect, userId).catch(b3("class ability")); });
Hooks.on("updateActiveEffect", (effect, changes, options, userId) => { onEffectChangedB3(effect, userId).catch(b3("class ability")); });
Hooks.on("deleteActiveEffect", (effect, options, userId) => { onEffectChangedB3(effect, userId, true).catch(b3("class ability")); });
Hooks.on("trgPrimeDailyPreparation", (ctx) => { onDailyPreparationB3(ctx).catch(b3("daily preparation")); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB3(ctx).catch(b3("Careless Strike")); });
Hooks.on("deleteCombat", (combat) => { onCombatDeletedB3(combat).catch(b3("combat end")); });

import {
  onActionAttemptB4, onActionResolvedB4, onStrikeResolvedB4, onTurnEndedB4, onCombatUpdatedB4,
  onItemChangedB4, onActorUpdatedB4, reconcileAllB4, registerBlock4Socket
} from "../module/block4-automations.mjs";

// Block 4: the Bravo and the Warlord.
const b4 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeActionAttempt", (ctx) => onActionAttemptB4(ctx));
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB4(ctx).catch(b4("Signature Act")); });
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB4(ctx).catch(b4("Signature Act")); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB4(ctx).catch(b4("turn relay")); });
Hooks.on("updateCombat", (combat, changes) => { onCombatUpdatedB4(combat, changes).catch(b4("Warlord's Resolve")); });
Hooks.on("createItem", (item, options, userId) => { onItemChangedB4(item, userId).catch(b4("class ability")); });
Hooks.on("updateItem", (item, changes, options, userId) => { onItemChangedB4(item, userId).catch(b4("class ability")); });
Hooks.on("deleteItem", (item, options, userId) => { onItemChangedB4(item, userId).catch(b4("class ability")); });
Hooks.on("updateActor", (actor, changes, options, userId) => { onActorUpdatedB4(actor, changes, userId).catch(b4("class ability")); });

import { onItemChangedB5, onDailyPreparationB5, onStrikeResolvedB5, onSpellCastB5 } from "../module/block5-automations.mjs";

// Block 5: the Warmage and its specialist spells.
const b5 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("createItem", (item) => { onItemChangedB5(item).catch(b5("Arcane Armament")); });
Hooks.on("updateItem", (item) => { onItemChangedB5(item).catch(b5("Arcane Armament")); });
Hooks.on("deleteItem", (item) => { onItemChangedB5(item).catch(b5("Arcane Armament")); });
Hooks.on("trgPrimeDailyPreparation", (ctx) => { onDailyPreparationB5(ctx).catch(b5("Arcane Armament")); });
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB5(ctx).catch(b5("Arcane Momentum")); });
Hooks.on("trgPrimeSpellCast", (ctx) => { onSpellCastB5(ctx).catch(b5("Warmage spell")); });

import {
  onItemCreatedB6, onDailyPreparationB6, onActorUpdatedB6, onActorPreUpdateB6, onDamageAppliedB6, onStrikeResolvedB6, onSpellCastB6,
  onEffectCreatedB6, onEffectDeletedB6, onCombatUpdatedB6, onTokenMovedB6, reconcileFormation, reconcileAllB6, registerBlock6Socket
} from "../module/block6-automations.mjs";

// Block 6: the racial feats.
const b6 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("createItem", (item, options, userId) => { onItemCreatedB6(item, userId).catch(b6("racial feat")); });
Hooks.on("trgPrimeDailyPreparation", (ctx) => { onDailyPreparationB6(ctx).catch(b6("Luminous Recovery")); });
Hooks.on("preUpdateActor", (actor, changes) => { try { onActorPreUpdateB6(actor, changes); } catch (err) { b6("Stone's Embrace")(err); } });
Hooks.on("updateActor", (actor, changes, options) => { onActorUpdatedB6(actor, changes, options).catch(b6("Stone's Embrace")); });
Hooks.on("trgPrimeDamageApplied", (ctx) => { onDamageAppliedB6(ctx).catch(b6("damage taken")); });
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB6(ctx).catch(b6("Strike")); });
Hooks.on("trgPrimeSpellCast", (ctx) => { onSpellCastB6(ctx).catch(b6("racial spell")); });
Hooks.on("createActiveEffect", (effect) => { onEffectCreatedB6(effect).catch(b6("Oathlocked Protocol")); });
Hooks.on("deleteActiveEffect", (effect) => { onEffectDeletedB6(effect).catch(b6("Overcrank")); });
Hooks.on("updateCombat", (combat, changes) => { onCombatUpdatedB6(combat, changes).catch(b6("Martial Architect")); });
Hooks.on("updateToken", (doc, changed) => { if ("x" in changed || "y" in changed || "disposition" in changed) onTokenMovedB6().catch(b6("Formation Fighter")); });
Hooks.on("createToken", () => reconcileFormation());
Hooks.on("deleteToken", () => reconcileFormation());
Hooks.on("canvasReady", () => reconcileFormation());
for (const hook of ["createItem", "deleteItem"]) Hooks.on(hook, (item) => { if (/formation fighter/i.test(item?.name ?? "")) reconcileFormation(); });

import {
  onStrikeResolvedB7, onDamageAppliedB7, onInitiativeRolledB7, onSpellCastB7, onItemCreatedB7, reconcileSoonB7, registerBlock7Socket
} from "../module/block7-automations.mjs";

// Block 7a: the class feats.
const b7 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB7(ctx).catch(b7("class feat after a Strike")); });
Hooks.on("trgPrimeDamageApplied", (ctx) => { onDamageAppliedB7(ctx).catch(b7("Frenzied Endurance")); });
Hooks.on("trgPrimeInitiativeRolled", (ctx) => { onInitiativeRolledB7(ctx).catch(b7("Tactical Presence")); });
Hooks.on("trgPrimeSpellCast", (ctx) => { onSpellCastB7(ctx).catch(b7("Warmage feat")); });
Hooks.on("createItem", (item, options, userId) => { onItemCreatedB7(item, options, userId).catch(b7("class feat")); });
for (const hook of ["createItem", "updateItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) {
  Hooks.on(hook, (doc) => { reconcileSoonB7(doc?.parent); });
}
Hooks.on("updateActor", (actor) => { reconcileSoonB7(actor); });

import {
  onStrikeResolvedB7b, onActionResolvedB7b, onDeathGuardHeldB7b, onDamageAppliedB7b, onCombatUpdatedB7b, onEffectCreatedB7b,
  onEffectDeletedB7b, reconcileSoonB7b, reconcileAurasSoon, registerBlock7bSocket
} from "../module/block7b-automations.mjs";

// Block 7b: the feats of the core's archetypes.
const b7b = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB7b(ctx).catch(b7b("archetype feat after a Strike")); });
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB7b(ctx).catch(b7b("archetype feat after an action")); });
Hooks.on("trgPrimeDeathGuardHeld", (ctx) => { onDeathGuardHeldB7b(ctx).catch(b7b("Steelshroud Vitality")); });
Hooks.on("trgPrimeDamageApplied", (ctx) => { onDamageAppliedB7b(ctx).catch(b7b("Knight's Challenge")); });
Hooks.on("updateCombat", (combat, changes) => { onCombatUpdatedB7b(combat, changes).catch(b7b("archetype feat at a turn")); });
Hooks.on("createActiveEffect", (effect) => { onEffectCreatedB7b(effect).catch(b7b("archetype stance")); reconcileAurasSoon(); });
Hooks.on("deleteActiveEffect", (effect) => { onEffectDeletedB7b(effect).catch(b7b("archetype stance")); });
for (const hook of ["createItem", "updateItem", "deleteItem", "updateActiveEffect"]) {
  Hooks.on(hook, (doc) => { reconcileSoonB7b(doc?.parent); });
}
Hooks.on("updateActor", (actor) => { reconcileSoonB7b(actor); });
Hooks.on("updateToken", (doc, changed) => { if ("x" in changed || "y" in changed || "disposition" in changed) reconcileAurasSoon(); });
Hooks.on("createToken", () => reconcileAurasSoon());
Hooks.on("deleteToken", () => reconcileAurasSoon());
Hooks.on("canvasReady", () => reconcileAurasSoon());

import {
  onStrikeResolvedB8, onSpellCastB8, onTurnEndedB8, onInitiativeRolledB8, onEffectCreatedB8, onEffectDeletedB8, onCombatDeletedB8,
  onItemCreatedB8, reconcileSoonB8, reconcileKnightAurasSoon
} from "../module/block8-automations.mjs";

// Block 8a: the archetypes.
const b8 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB8(ctx).catch(b8("archetype after a Strike")); });
Hooks.on("trgPrimeSpellCast", (ctx) => { onSpellCastB8(ctx).catch(b8("archetype after a cast")); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB8(ctx).catch(b8("Carnivaleur")); });
Hooks.on("trgPrimeInitiativeRolled", (ctx) => { onInitiativeRolledB8(ctx).catch(b8("Tactical Commander")); });
Hooks.on("createActiveEffect", (effect) => { onEffectCreatedB8(effect).catch(b8("Primal Rager")); });
Hooks.on("deleteActiveEffect", (effect) => { onEffectDeletedB8(effect).catch(b8("rage's end")); });
Hooks.on("deleteCombat", (combat) => { onCombatDeletedB8(combat).catch(b8("encounter's end")); });
Hooks.on("createItem", (item) => { onItemCreatedB8(item).catch(b8("Arcane Juggernaut")); });

// Block 8b: the archetype feats.
import { onStrikeResolvedB8b, onInitiativeRolledB8b } from "../module/block8b-automations.mjs";
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB8b(ctx).catch(b8("archetype feat after a Strike")); });
Hooks.on("trgPrimeInitiativeRolled", (ctx) => { onInitiativeRolledB8b(ctx).catch(b8("archetype feat at initiative")); });
for (const hook of ["createItem", "updateItem", "deleteItem"]) {
  Hooks.on(hook, (doc) => { reconcileSoonB8(doc?.parent); if (/knight of the sacred order/i.test(doc?.name ?? "")) reconcileKnightAurasSoon(); });
}
Hooks.on("updateActor", (actor) => { reconcileSoonB8(actor); });
Hooks.on("updateToken", (doc, changed) => { if ("x" in changed || "y" in changed || "disposition" in changed) reconcileKnightAurasSoon(); });
Hooks.on("createToken", () => reconcileKnightAurasSoon());
Hooks.on("deleteToken", () => reconcileKnightAurasSoon());
Hooks.on("canvasReady", () => reconcileKnightAurasSoon());

// Block 2: Chapter 4's skill actions.
Hooks.once("init", () => { registerBlock2Settings(); registerB3Settings(); });

// Block 12a: Chapter 7, Mass Combat. A unit is an NPC actor carrying the unit block, with its own sheet (chosen for it when
// it is made from a stat block; the TRG Prime sheet stays the default). Units take their turns in the combat tracker at their
// Morale Bonus; the acting GM keeps their turns, their initiative and their losses.
Hooks.once("init", () => {
  foundry.documents.collections.Actors.registerSheet("trg-echoes-of-steel", unitSheetClass(), { types: ["npc"], makeDefault: false, label: "Echoes of Steel: Mass Combat Unit" });
  // Block 12b: a fortification is an NPC actor carrying the fortification block, on its own sheet.
  foundry.documents.collections.Actors.registerSheet("trg-echoes-of-steel", fortSheetClass(), { types: ["npc"], makeDefault: false, label: "Echoes of Steel: Fortification" });
});
const b12 = (what) => (err) => console.warn(`Echoes of Steel | mass combat: ${what}`, err);
Hooks.on("updateCombat", (combat, changed) => { onCombatTurnB12(combat, changed).catch(b12("turn")); });
Hooks.on("preUpdateCombatant", (combatant, changes) => { onPreUpdateCombatantB12(combatant, changes); });
Hooks.on("createCombatant", (combatant) => { onCreateCombatantB12(combatant).catch(b12("initiative")); });
Hooks.on("createActiveEffect", (effect) => { onCreateEffectB12(effect).catch(b12("flat-footed")); });
// The core stamps its start-of-combat Flat-Footed after creating it, so the stamp arrives as an update.
Hooks.on("updateActiveEffect", (effect) => { onCreateEffectB12(effect).catch(b12("flat-footed")); });
Hooks.on("updateActor", (actor) => { onUpdateActorB12(actor); });
Hooks.on("updateActor", (actor) => { onUpdateActorB12b(actor); });
Hooks.on("preCreateItem", (item) => { onPreCreateItemB12b(item); });
Hooks.on("preUpdateActor", (actor, changes) => { onPreUpdateActorB12b(actor, changes); });
Hooks.on("updateToken", (doc, changed) => { onUpdateTokenB12(doc, changed).catch(b12("movement")); });
// No Attack of Opportunity between units (Chapter 7 has none): the core's card is not posted for a unit.
Hooks.on("preCreateChatMessage", (message) => onPreCreateChatMessageB12(message));
Hooks.on("getActorContextOptions", (app, options) => { onActorContextB12(app, options); });
Hooks.on("getActorDirectoryEntryContext", (app, options) => { onActorContextB12(app, options); });

Hooks.on("trgPrimeActionAttempt", (ctx) => onActionAttemptB2(ctx));
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB2(ctx).catch((err) => console.warn("Echoes of Steel | skill action", err)); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB2(ctx).catch((err) => console.warn("Echoes of Steel | turn start", err)); });
Hooks.on("createActiveEffect", (effect) => { onEffectCreatedB2(effect).catch((err) => console.warn("Echoes of Steel | stance", err)); });
Hooks.on("deleteCombat", (combat) => { onCombatDeletedB2(combat).catch((err) => console.warn("Echoes of Steel | combat end", err)); });

import { onStrikeResolvedB10a, onActionResolvedB10a } from "../module/block10a-automations.mjs";

// Block 10a: Chapter 6's gear. Staggering's save after a critical; Adaptive's change of damage type.
const b10a = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB10a(ctx).catch(b10a("Staggering")); });
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB10a(ctx).catch(b10a("Adaptive")); });

import { onStrikeResolvedB10b, onActionResolvedB10b, onAmmunitionSpentB10b, onWeaponFumbleB10b } from "../module/block10b-automations.mjs";

// Block 10b: Chapter 6's firearms. The charge spent with each round; the misfire rows the module settles; Clear Jam,
// Cycle the Action, Scatter Shot and Firearm Repaired; Trick Shot and the Incendiary Rounds' fire after a Strike.
const b10b = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeAmmunitionSpent", (ctx) => { onAmmunitionSpentB10b(ctx).catch(b10b("propellant")); });
Hooks.on("trgPrimeWeaponFumble", (ctx) => { onWeaponFumbleB10b(ctx).catch(b10b("misfire")); });
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB10b(ctx).catch(b10b("firearm action")); });
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB10b(ctx).catch(b10b("Trick Shot")); });

import {
  onStrikeResolvedB11, onCriticalInjuryB11, onInitiativeRolledB11, onRuneTimerB11, onTurnEndedB11, onCombatDeletedB11,
  onItemChangedB11, onEffectChangedB11
} from "../module/block11-automations.mjs";

// Block 11a: Chapter 8's runes and wondrous items. What a rune answers a Strike with (Mirage, Rebounding Force, Echoing
// Strikes, Feral Fury, Binding); Celerity at initiative; Shadowmeld and Guardian as the core's rune timer starts and
// ends; and the effects a worn rune or item keeps on its wearer (Aethiric Vision, Mistveil, Conviction Cloak, Rage
// Amulet, the Satchel).
const b11 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeStrikeResolved", (ctx) => { onStrikeResolvedB11(ctx).catch(b11("a rune after a Strike")); });
Hooks.on("trgPrimeCriticalInjury", (ctx) => { onCriticalInjuryB11(ctx).catch(b11("Binding")); });
Hooks.on("trgPrimeInitiativeRolled", (ctx) => { onInitiativeRolledB11(ctx).catch(b11("Celerity")); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB11(ctx).catch(b11("Guardian")); });
Hooks.on("deleteCombat", (combat) => { onCombatDeletedB11(combat).catch(b11("Echoing Strikes")); });
Hooks.on("createItem", (item) => { onItemChangedB11(item).catch(b11("worn rune or item")); });
Hooks.on("updateItem", (item) => { onItemChangedB11(item).catch(b11("worn rune or item")); });
Hooks.on("deleteItem", (item) => { onItemChangedB11(item).catch(b11("worn rune or item")); });
Hooks.on("createActiveEffect", (effect, options, userId) => { onRuneTimerB11(effect, true, userId).catch(b11("rune timer")); onEffectChangedB11(effect).catch(b11("Rage Amulet")); });
Hooks.on("deleteActiveEffect", (effect, options, userId) => { onRuneTimerB11(effect, false, userId).catch(b11("rune timer")); onEffectChangedB11(effect).catch(b11("Rage Amulet")); });

import { onItemChangedB11b, onChatMessageB11b, onWorldTimeB11b } from "../module/block11b-automations.mjs";
// Block 12b (fortifications, siege engines, magic units, attached heroes) adds to the unit sheet when it is imported.
import { fortSheetClass, onUpdateActorB12b, onPreCreateItemB12b, onPreUpdateActorB12b, createFortification } from "../module/block12b-units.mjs";
import { unitSheetClass, preloadBlock12, onCombatTurnB12, onPreUpdateCombatantB12, onCreateCombatantB12, onCreateEffectB12, onSocketB12, onActorContextB12, onUpdateActorB12, onUpdateTokenB12, onPreCreateChatMessageB12 } from "../module/block12-units.mjs";

// Block 11b: Chapter 8's specific items. What a worn item lends its wearer (the Luminous Aegis's Spell Turning ward, the
// Grounded Greaves' Command, Echo Edge's Spell Adder), the Cyclone Shield's Shape of the Elemental kept to its air form,
// and the Aegis's ward resting for a minute once its counteract check has been rolled.
const b11b = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("createItem", (item) => { onItemChangedB11b(item).catch(b11b("specific item")); });
Hooks.on("updateItem", (item) => { onItemChangedB11b(item).catch(b11b("specific item")); });
Hooks.on("deleteItem", (item) => { onItemChangedB11b(item).catch(b11b("specific item")); });
Hooks.on("createChatMessage", (message) => { onChatMessageB11b(message).catch(b11b("Luminous Aegis")); });
Hooks.on("updateWorldTime", () => { onWorldTimeB11b().catch(b11b("Luminous Aegis")); });

// Block 13: the remaining general feats. The attempt's cost (Quick Sheath, Subtle Body Language, Combat Acrobat's Stand),
// what follows an action, the end of a turn (Be Still, Still As Stone, False Centre's Flat-Footed) and False Centre at
// initiative.
import { onActionAttemptB13, onActionResolvedB13, onTurnEndedB13, onInitiativeRolledB13 } from "../module/block13-automations.mjs";
const b13 = (what) => (err) => console.warn(`Echoes of Steel | ${what}`, err);
Hooks.on("trgPrimeActionAttempt", (ctx) => { try { onActionAttemptB13(ctx); } catch (err) { b13("action cost")(err); } });
Hooks.on("trgPrimeActionResolved", (ctx) => { onActionResolvedB13(ctx).catch(b13("general feat after an action")); });
Hooks.on("trgPrimeTurnEnded", (ctx) => { onTurnEndedB13(ctx).catch(b13("Be Still")); });
Hooks.on("trgPrimeInitiativeRolled", (ctx) => { onInitiativeRolledB13(ctx).catch(b13("False Centre")); });

Hooks.once("ready", () => {
  if (game.system?.id !== "trg-prime") {
    ui.notifications?.error("Echoes of Steel requires the TRG Prime system.");
    return;
  }
  if (!game.trgPrime?.modules) {
    ui.notifications?.error("Echoes of Steel needs the TRG Prime companion-module API (TRG Prime 3.560.0 or later).");
    return;
  }
  if (foundry.utils.isNewerVersion(REQUIRED_SYSTEM, game.system.version)) {
    ui.notifications?.warn(`Echoes of Steel is built for TRG Prime ${REQUIRED_SYSTEM} or later; this world runs ${game.system.version}.`);
  }
  registerBlock2Socket();
  loadCoreHandCount();
  registerBlock3Socket();
  registerBlock4Socket();
  registerBlock6Socket();
  registerBlock7Socket();
  registerBlock7bSocket();
  preloadBlock12().catch(b12("loading"));
  game.socket.on("module.trg-echoes-of-steel", onSocketB12);
  { const mod = game.modules.get("trg-echoes-of-steel"); if (mod) mod.api = { ...(mod.api ?? {}), createFortification }; }
  reconcileAllB6().catch((err) => console.warn("Echoes of Steel | racial feats", err));
  if (game.user === game.users?.activeGM) {
    reconcileAllB1().catch((err) => console.warn("Echoes of Steel | bringing characters into step", err));
    reconcileAllB3();
    reconcileAllB4();
  }
});
