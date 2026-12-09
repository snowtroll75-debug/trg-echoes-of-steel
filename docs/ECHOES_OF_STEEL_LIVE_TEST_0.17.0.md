# Echoes of Steel 0.17.0 and TRG Prime 3.721.32 — live test, Block 11b

9 December 2026, the Test world, approved by Graham ("Yes" to installing 3.721.32 with 0.17.0). Run as GM (Testing Dude) and then as a player (PC Tester) with the GM connected. A clone of ZZ SW Crusader as the hero and another as the foe, on the Caves scene; the ZZ SW creatures and the ZZ SW Sweep scene were left alone. The world was restored afterwards: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11, world time 122, 3,240 messages, paused, no combat.

Installed: core `system.json`, `package.json`, `module/rune-spell-effect.mjs`; module `module.json`, `module/registration.mjs`, `module/block11b-automations.mjs`, `scripts/echoes-of-steel.mjs`, the new `packs/eos-specific-items`, and the docs. Every file replaced was first checked to be the version expected. Both loaded with no warning.

## Seen working, as GM

- **The compendium and the picker.** "Echoes of Steel: Specific Armour & Weapons" holds the twelve. The core's specific-items list reads it beside its own seven and the other modules'. Adding all twelve to a hero opened no Customise dialog.
- **Innate spells.** With the Luminous Aegis and the Cyclone Shield worn: Light (constant) and Sunburst (1/day) from the Aegis; Air Walk and Misty Step (3/day), Shape of the Elemental (1/day) and Gust (at will) from the Shield; each at 2 AP. Silent Shadow gave Invisibility 3/3, Storm Scale Line of Lightning 3/3, the Verdant Vestments Speak with Plants 1/1, Whisperwind Breeze Strike 3/3 at 1 AP. Taking an item off removed its spells; putting it on gave them back.
- **Casting them.** Misty Step was cast "at 14 PP (Cyclone Shield's level 14), none of your own spent", leaving 2/3. Breeze Strike was cast at Whisperwind's level 11, leaving 2/3.
- **The Cyclone Shield's air form.** Shape of the Elemental offered only "Air — Str +1, Dex +4, Fly 60 ft., DR 1". Cast, it gave Fly 60 and spent its one use.
- **Grounded Greaves.** Worn: Speed 30 + Striding's 10 = 40, and the lent ability Grounded Greaves (Command), 3/3. Its Use button laid "Grounded Greaves: grounded" for 600 seconds; out of an encounter no AP was spent. Three uses replaced one effect rather than stacking, and the fourth was refused ("no use left today (3/day)"). In an encounter it cost 1 AP (3 to 2) and was set to end after round 101.
- **A Trip against the Greaves' wearer.** Rolled with two dice, taking the lower ("Disadvantage"; 20 + 9, then 12), and the card said "Grounded Greaves — this check is rolled at disadvantage". With the effect removed, the same Trip rolled one die.
- **Luminous Aegis.** Worn, it laid its Spell Turning ward (PP 14). A Scorching Ray cast at the hero asked "Turn it (reaction) / Let it land". Turned: a counteract check of PP 14 against the ray's 4, a critical. The ray was turned back on its caster, and the ward came off with "It may answer again in 1 minute." A second ray inside the minute was not asked about and resolved normally. At 61 seconds the ward was back.
- **Echo Edge.** The core's Spell Adder list read "Echo Edge +1" while it was held, nothing when it was put away, and +1 again when taken up.
- **Armour, as the core reads it.** DR: Aegis 6, Silent Shadow 4, Storm Scale 4, Verdant Vestments 1 (their Stoneguard I), Cyclone Shield 3. Stealth: Silent Shadow and the Vestments +3 each (Shadow III, ACP 0); Storm Scale 3 lower (ACP −3), with electricity resistance from its hide. Each armour's potency to Defence is an item bonus, so it does not stack with the Greaves' +1: the Aegis's +2 adds 1, and the Vestments' +1 is suppressed.
- **Weapons**, one Strike each against a foe whose Defence was lowered (every hit was a critical):
  - Dark Reaver: Item +3, 8d6+18 + 3; Life Stealing asked its save.
  - The Protector: Item +4, 8d10+14 + 4, with Eaog's extra die.
  - Wolf's Claw: Item +3; Feral Fury asked.
  - Earthgrasp: Item +2; Binding asked its Fortitude save.
  - Echo Edge: Item +4; Echoing Strikes' +1 on the damage.
  - Whisperwind: Item +2, Volley's −2 within 20 feet, Spellshot II asked, PP 40 to 36, **9d8**+9 + 2 ("Spellshot: +2 dice of the weapon's base damage").

## Seen working, as a player

- The Greaves' Use button pressed on the player's sheet: 3 to 2, the effect laid, the card posted.
- Air Walk cast from the Cyclone Shield on the player's own screen: none of the hero's PP spent, 2/3 left.
- When the Aegis's ward answered with the player connected, there was one "has answered" card. The player's client did not post a second.

## Found: the Spell Turning question is asked on the caster's screen (a core matter)

When the GM's foe cast at the player's hero, the "Turn it (reaction) / Let it land" question appeared on the **GM's** screen, not the player's. Answered there, the turning worked.

The cause is in the core, not the module. The core's Spell Turning (3.608.0) asks with a plain dialog on whoever is casting. It does not use the core's own `askReactor`, which sends a reaction's question to the creature's player. The core's Spell Turning spell, cast by a player on their own hero, is asked the same way. Graham, 9 December 2026: "leave those decisions as GM for now". Not built.

## Not seen

- Light, Sunburst, Invisibility, Line of Lightning, Speak with Plants, Gust and Shape of the Elemental's attack, cast as spells. Their grants and uses were read; Misty Step, Air Walk, Breeze Strike and the air form were cast.
- Toxic I on the Dark Reaver and Guardian on The Protector switched on. Both are Block 11a's runes, run in 0.16.0's live test.
- The Aegis answering a spell from another player's caster, and a ward resting across a turn in an encounter.

## Noted

- Air Walk asks for a target first, and goes ahead on "Continue anyway". That is the core's spell, not the Shield.
- A hero carrying all twelve items (133 lbs) was immobilised by its load, and the core then gave a Trip against it advantage. The run used a hero carrying only what was worn.
