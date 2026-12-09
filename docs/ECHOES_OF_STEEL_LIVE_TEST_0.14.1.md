# Echoes of Steel 0.14.1 — live test, 7 December 2026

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
