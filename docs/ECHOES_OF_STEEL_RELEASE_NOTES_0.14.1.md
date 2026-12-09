# Echoes of Steel 0.14.1 — Block 10a after Graham's rulings

7 December 2026. As ruled by Graham that afternoon (`ECHOES_OF_STEEL_RULINGS_2026-12-07_BLOCK10.md`, second part). **Needs TRG Prime 3.721.26.**

**Run in Foundry as GM (7 December 2026, Test world, core 3.721.26, module 0.14.1).** Two level-20 test characters cloned for the test, placed on Caves, removed afterwards.

| Tested live | Result |
|---|---|
| Install | Core 3.721.26 and module 0.14.1 load; the four packs show 31, 15, 5 and 12 items; no registration problem reported |
| The customise dialog | Lists all eight materials for a weapon and a shield |
| Giantbone Targe | HP 10 → 20; level 1 → 3 |
| Giantbone Kragblade (AR 2) | Level 1 → 3; its Strike's card: "Armour Rending: target's DR … reduced by 3" |
| Hornstone Talion | Level 0 → 2 |
| Starbound Aegis | Initiative card carries "Starbound Aegis Untyped −10" |
| Brutal (Stonefang) | Damage "6d6 + 2" |
| Frostforged (Frostcleaver) | "Frostforged — 1 cold damage (1d1)" on the damage card |
| Forgeplate against bludgeoning | The armour's own DR read 7 against bludgeoning (5 + 2) on two critical hits; against slashing the target's DR was lower by exactly that typed amount |
| Insulated, Flame Resistant | Glacierguard DR 6: 7 against electricity, 6 against fire. Wyrmscale DR 4: 5 against fire, 4 against electricity (read from the worn items through the core) |
| Staggering (Hornstone Talion) | A Serious critical that dealt 37 HP: the target's Fortitude save "Staggering (Talion) — your Attack DC 30", a Fumble, "Stunned 1" applied, with its card |
| Adaptive (Xeraph) | "Change Damage Type (Adaptive)" cost 1 AP, asked "slashing → bludgeoning / piercing", the weapon became piercing, with its card |
| The Targe's Shield Bash | "Damage: 13 bludgeoning or slashing (5d4). Targe: choose bludgeoning or slashing damage (Versatile)." |
| Astrilion Veil | A Reflex save's card carries "Astrilion Veil Item +1" |
| Iron Wind Compass | Offered unticked at +15 on Sense Direction, and not on Subsist |
| Bloodiron armour | Intimidate 6 → 7, "(Bloodiron) item +1" in the breakdown |
| Stormheart Steel armour | The wearer's resistances read "electricity" |
| Starforged Bronze shield | DB 28 → 29 |

The world was restored afterwards: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11 tokens and 1 region, time 122, 3,240 chat messages (34 test cards removed), paused, no combat.

**Seen, not a defect of this release:** a material's weight change does not reach weapons in the core (the Hornstone Talion still weighed 3 lbs). The core applies a material's weight percentage to armour and shields only, its own Mithril included.

**Not run live:** anything from a player's screen; Steel Advance on a Partial; Stormlash; the Pavise; a Partial on Staggering's save (the save run was a Fumble); Staggering against a creature already Stunned; the armour tick boxes in a dialog (read through the core's rows instead); Graveloom, Arcanium and Blackiron in play; the goods other than the compass.

## What changed from 0.14.0

| Entry | 0.14.0 | 0.14.1 |
|---|---|---|
| Insulated (Lunaris, Skyrun Hauberk, Drakthar, Glacierguard) | A printed trait, no effect | +1 DR against electricity |
| Flame Resistant (Siroc, Ignarok, Wyrmscale) | A printed trait, no effect | +1 DR against fire |
| Forgeplate's Bludgeoning DR +2 | A note | Applied |
| Hornstone armour's +1 DR against bludgeoning | A note | Applied |
| Giantbone shields' doubled HP | A note | Applied when the material is chosen |
| Giantbone weapons | Gained the AR 1 trait; a weapon with AR kept its own | +1 to the weapon's Armour Rending, whatever it had |
| The Targe's Versatile S bash | A note | Shield Bash offers bludgeoning or slashing |
| The Ashrake | No range | Range 80 |
| Staggering's save on a Partial | Passed | Fails: a Partial is a Failure where none is printed |
| Steel Advance (Block 7) on a Partial | Nobody was pushed | Pushed 5 feet, as a Failure |

Confirmed as built: the Dartcaster's and Slingblade's ammunition; shield categories from Defence Bonus.

## The core rule applied

A result a text does not name becomes the next it does: Heroic → Critical → Success; Partial → Failure; Fumble → Failure; Blunder → Fumble. Two places in the module did not follow it for a Partial. Staggering (new in 0.14.0) and Steel Advance (since 0.9.0) are corrected.

**One place is left for Graham's word:** learning a language (Block 2). There a Partial was made "nothing happens" after a live test, under ruling B2-1 of 30 November ("a missing result row means nothing happens"). Under the core rule it would count as a Failure. It is unchanged in 0.14.1.

## Not built

- **Iron Fang in both groups** ("Both"). The core compares a weapon's one group in about forty places. It needs its own approval; the item keeps "Polearm/Spear".
- **The Starbound Aegis's −10 initiative while slung**: applied while the shield is equipped.
- **The Firestone Lantern's light**: the book prints no cap for it.

## Still by hand (said on the item or material)

Arcanium armour's −1 essence damage; Blackiron's ACP for proficient wearers only; Giantbone armour's +1 natural DR and environmental resistance; Graveloom's fatigue reduction, unsplintered shields and advantage against disarming; the Pavise's +2 DB against fire attacks; Radiant's light.

## Readings, not yet confirmed

- The Ashen Glaive's "Rigid" is kept as printed.
- "1 base secondary damage" (Frostforged, Stormlash) is rolled as 1d1.
- Stacked goods are one item with a quantity; the printed price and weight are the stack's.

## Tests

| Harness | Result |
|---|---|
| verify-block10a | 87 checks, all pass |
| mutate-block10a | 309 mutations, all caught |
| verify-block1 to 9 | 3191, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72: all pass |
| mutate-block1 to 9 | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180: all caught |

Core 3.721.26: see its release notes.
