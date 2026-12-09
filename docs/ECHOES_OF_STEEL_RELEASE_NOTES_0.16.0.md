# Echoes of Steel 0.16.0 — Block 11a: Chapter 8's runes and wondrous items

8 December 2026. As ruled by Graham on 8 December 2026 (`ECHOES_OF_STEEL_RULINGS_2026-12-08_BLOCK11.md`; then "Happy with your rulings"). **Needs TRG Prime 3.721.30**, which opens two things the runes need of the core (R-0085, R-0086).

**Not yet run in Foundry.** Everything below is checked by the harness only (`verify-block11a`, 87 checks; `mutate-block11a`, 289 mutations). A live test, as GM and as a player, waits for Graham's approval.

## What it adds

Two new compendia:

| Pack | Contents |
|---|---|
| Echoes of Steel: Runes | 19 runes, 34 entries with their tiers: 13 for armour and shields, 6 for weapons |
| Echoes of Steel: Wondrous Items | 13 items, 31 entries with their tiers |

The 19 runes are also registered with the core, so they appear in an item's Customise dialog beside the core's own, at the book's levels and prices. Every level, price and sentence is the book's own, read by `tools/content/extract-book-block11.py`.

The 12 specific items (Cyclone Shield to Wolf's Claw) are Block 11b and are not in this release.

## Armour and shield runes

| Rune | What happens | Class |
|---|---|---|
| Absorption I–IV | When a spell's damage reaches the wielder they are asked (a reaction, once a minute). DR 5 / 10 / 15 / 20 then comes off that spell's first damage, in full, after their other defences | B |
| Aethiric Vision | While the armour is worn, invisible creatures are seen clearly (the core's See Invisible with its +4 PP warp) | A |
| Blocking I–IV | The shield's DR is raised by 1 to 4 (a shield's "CR" is its DR). A shield that prints no DR gains one, and can Shield Block | A |
| Celerity | Quickened for 1 minute each time the wearer rolls initiative | A |
| Iron Ward I–III | Bludgeoning, piercing and slashing damage from weapon attacks is resisted: the first such attack, the first two, or all of them, counted from the start of the wearer's turn | A |
| Mirage | Offered to the wearer when a melee attack hits them (a reaction; 1 minute before it can trigger again). One mirror image as an effect for 1 minute | B, then D |
| Mistveil | Concealed while the armour is worn | A |
| Rebounding Force | On the first melee hit each minute that deals physical damage: the wearer takes it in full and the attacker takes half of it as force | A |
| Ricochet | Shield Bash asks melee or thrown. Thrown, it is a ranged attack with the shield's bash damage at 20-foot increments (the core's R-0086) | B |
| Shadowmeld | +2 status to Stealth while worn. A Command button (1 AP, 3/day): Invisible for 1 minute | A, B |
| Stoneguard I–III | The armour's own DR is raised by 1, 2 or 3 (the core's R-0085). II adds nothing on light armour; III nothing on light or medium | A |
| Striding | +10 feet to land Speed while worn | A |
| Warding Light | An Activate button (free, 3/day): for 10 minutes each saving throw offers advantage as a tick box, for saves against the tradition it was keyed to | B |

## Weapon runes

| Rune | What happens | Class |
|---|---|---|
| Binding | When the weapon inflicts a critical injury the target makes a Fortitude save against the wielder's Attack DC, rolled where the target is owned. Its Speed is halved or removed by an effect for the printed time; a Critical makes it immune to that weapon's Binding for a minute | A |
| Echoing Strikes | +1 damage, one more for each hit in a row, to +5. A miss resets it, and so does the encounter's end | A |
| Feral Fury | Offered to the wielder when the weapon hits a Bleeding target, once a round: another Strike against it, free, at the same multiple attack penalty | B |
| Guardian | A Command button (1 AP; press again to end it, free). While on, the weapon's potency is taken off its attack rolls and lent to allies within the weapon's reach as a circumstance bonus to DB | B |
| Spellshot I–IV | Asked before each attack roll with the weapon when the wielder has the PP: 2 / 4 / 8 / 16 PP for 1 / 2 / 3 / 4 more base dice on that attack | B |
| Toxic I–III | Commanded on and off as the core's Acidic and Flaming are. Secondary poison damage 1d6 / 2d6 / 3d6, with a secondary critical at −40 (II) and −20 (III) | B |

A weapon rune's Usage line is held by the core: Binding goes on a bludgeoning weapon, Feral Fury on a slashing melee weapon, Echoing Strikes and Guardian on a melee weapon, Spellshot on a ranged one. On a weapon its Usage refuses, a rune does nothing.

## Wondrous items

| Item | What happens | Class |
|---|---|---|
| Battle Tabard | The first Commanding Presence each day that would cost your own conviction costs none. Its range reads 50 feet | A |
| Conviction Cloak I–IV | Conviction maximum +1 to +4 while worn and invested | A |
| Defender's Charm | Asked once, as it is first invested: bludgeoning, piercing or slashing. That resistance is then applied while it is worn and invested | B, then A |
| Diadem of Presence I–IV | Status bonus to Charisma +1 to +4, with the 24-hour removal penalty | A |
| Feathered Cap | +2 item bonus to Acrobatics and Perform. Text as rewritten by Graham | A |
| Goblet of Health | A Use button (Engage, 1 AP): choose Anti-Plague or Antitoxin, and a level 9 one is put on the sheet | B, then D |
| Ironheart Torc I–IV | Status bonus to Constitution +1 to +4, with the removal penalty | A |
| Never Ending Sawbones Satchel | +3 circumstance on Medicine as a tick box. A counter of 10 uses on the item | B, D |
| Panache Pendant | A Use button (free, 1/day): the Signature Act is refocused | B |
| Rage Amulet I–IV | While raging: a further +1 to +4 item bonus on the checks the rage itself raises (Athletics, Fortitude and Will saves, melee attack rolls) | A |
| Revealing Lamp | A Use button (Engage, 1 AP): an effect for one hour that says what the light reveals | B, then D |
| Steed Ring I–IV | Phantom Steed as the ring's own innate spell: Engage (1 AP), once a day | B |
| Titan Gauntlets I–IV | Status bonus to Strength +1 to +4, with the removal penalty | A |

## What is left to the table

- **Mirage**: the d100 each time the wearer is attacked (51 or more strikes the image and destroys it), and deleting the effect then. The core does not count Mirror Image's images either.
- **Shadowmeld**: ending the invisibility when the wearer uses a hostile action (press the button again). The core does not end the Invisibility spell that way either.
- **Mistveil**: that its concealment cannot be used to hide.
- **Ricochet**: the shield's return at the end of the turn, or its fall if the hands are full. The card says so.
- **Warding Light**: pressing it when a spell targets you, and saying which tradition. The tick box is offered on every save while it runs.
- **Guardian**: allies are measured when it is switched on and again at the start of each of the wielder's turns. An ally who moves in or out between those moments is adjusted by hand. Outside an encounter the bonus lasts a minute at a time.
- **Iron Ward** on metal armour only, and **Striding** on armour that covers the legs: where they are inscribed is not checked.
- **Rebounding Force**: the half is taken of everything the blow dealt the wearer when the weapon's own damage is physical, secondary damage included.
- **Goblet of Health**: deleting the elixir if it is not drunk within a minute.
- **Revealing Lamp**: the pint of oil, and revealing creatures on the map.
- **Sawbones Satchel**: setting its 10 uses back each day, what is kept in the Elixir Cache, and the Mystery Concoction.
- **Steed Ring**: choosing only the warp the ring names when the spell is cast.
- **Battle Tabard**: range is not measured for Commanding Presence, with or without the Tabard.

## Changed from the audit

- **Warding Light** was to be "offered before the save". It is a button the wearer presses instead: the core's save does not tell a module the tradition of the spell behind it.
- **Spellshot** needed nothing new of the core. The audit's build note feared it would; the core's weapon rules already take extra base dice, and its check reactions ask before the roll.
- **Guardian** measures its allies at set moments, not continuously.

## Readings to confirm

Built on, and easily changed:

1. **Iron Ward** counts weapon attacks that reach the damage step, whether or not any damage got past DR. R3 said "attacks that got damage through".
2. **Rage Amulet**'s "Strength and Constitution based checks" are the four checks the rage itself raises.
3. **Battle Tabard**'s free use is spent after Tactical Commander's bonus point (which is lost with the encounter) and before your own conviction.
4. **Guardian** lasts until switched off, up to a day.
5. **Warding Light** runs for 10 minutes once pressed.
6. **Conviction Cloak** raises the maximum only; it grants no points when put on.
7. **Binding** fires on a critical hit that inflicted a critical injury, and "speed reduced by half" rounds down to 5 feet.
8. **Absorption** and **Mirage** spend the wearer's reaction. **Rebounding Force** and **Celerity** are free and are not asked.

## Harness

| Tool | Result |
|---|---|
| verify-block11a | 87 checks, all pass |
| mutate-block11a | 289 mutations, all caught (6 by a check that could not be evaluated on the broken data) |
| verify-block1 to 10b | all pass (version, required-core and pack-list pins re-seated; 10b's check 6.1 re-seated for the new packs after it) |
| mutate-block1 to 10b | all caught |

The harness reads the reactions, the Strike answers, the timers and the worn effects as source. It does not run them: that is what the live test is for.
