# Echoes of Steel 0.16.0 / 0.16.1 and TRG Prime 3.721.30 — live test, Block 11a

8 December 2026, the Test world, approved by Graham ("Okay install and test please"). Run as GM (Testing Dude) and then as a player (PC Tester) with the GM connected. Clones of ZZ SW Crusader on the Caves scene; the ZZ SW creatures and the ZZ SW Sweep scene were not used. Afterwards: 19 actors, Caves 7 tokens, ZZ SW Sweep active with 11 tokens, world time 122, 3,240 chat messages, paused, no combat.

Three faults were found in the module and corrected as 0.16.1, which was installed and re-tested in the same session. **One fault is left open: Spellshot's extra dice are not added.** It needs a small core repair, which is put to Graham and not built.

## Seen working, as GM

| Entry | What was seen |
|---|---|
| Customise | A Tower Shield's Customise dialog lists Absorption, Blocking, Iron Ward, Rebounding Force, Ricochet and Warding Light, and no armour or weapon rune |
| Stoneguard I | Leather's DR 1 became 2 |
| Blocking II | Tower Shield's DR 2 became 4 |
| Striding | Speed 30 became 40 |
| Shadowmeld | Stealth shows "+2 status". The button made the wearer Invisible, spent one of three uses, and pressing it again ended the invisibility |
| Aethiric Vision, Mistveil | Their effects appeared when the runes were put on the armour (See Invisible, clearly; Concealed) and went when they were taken off |
| Celerity | Rolling initiative posted its card and made the wearer Quickened |
| Iron Ward I | The first melee hit of the round was halved, 24 to 12, with "attack 1 of 1"; the second was not |
| Rebounding Force | On that first hit the attacker took 6 force, half of the 12 the wearer took. The second hit returned nothing |
| Mirage | The wearer was asked; Yes spent the reaction and laid the one-minute image. The second hit did not ask again |
| Toxic II | Commanded on. A hit dealt 2d6 poison and, on a critical, a second injury roll at −40 on the Poison table |
| Echoing Strikes | +1 on the first hit, +2 on the next. A natural 1 reset it. Deleting the encounter reset it from 4 to 0 |
| Feral Fury | Asked when the weapon hit a Bleeding target; the extra Strike cost no AP; not asked again that round, nor by its own Strike |
| Binding | A critical that inflicted an injury rolled the target's Fortitude save against the wielder's Attack DC. Critical and Heroic: unaffected and immune for a minute. Blunder: Speed 0 for a minute (Speed read 0). Partial, as a player: Speed halved (30 to 15) |
| Guardian | Switched on: the adjacent ally's DB went 30 to 31, the enemy got nothing, and the sword's attack showed "Guardian (potency lent to allies) −1" against its item +1. With the ally moved away, the bonus was gone at the start of the wielder's next turn and was not laid again |
| Absorption I | Asked when a spell's damage was about to land; Yes laid DR 5; 20 fire became 15; the effect was spent; not offered again within the minute. Not offered while the wielder was Flat-Footed (no reactions) |
| Ricochet (core R-0086) | Shield Bash asked melee or thrown. Thrown at 30 feet: the roll carried "Range (30 ft, increment 20 ft) −4", the card said the shield returns, and it counted as a ranged attack for attacks of opportunity |
| Warding Light | The button posted its card; a Will save from the sheet offered "Advantage — Warding Light", unticked |
| Diadem II, Titan Gauntlets I | Charisma +2 status, Strength +1 |
| Feathered Cap | Acrobatics and Perform each show "Feathered Cap +2 item" |
| Conviction Cloak III | Conviction maximum 6 became 9, and went back to 6 when it was uninvested |
| Defender's Charm | Asked once on investing; slashing chosen; 20 slashing then did 10 |
| Rage Amulet II | Its four +2 item rows appeared when a rage began and went when it ended |
| Goblet of Health | Asked Anti-Plague or Antitoxin; a level 9 Antitoxin was put on the sheet |
| Revealing Lamp | Its one-hour effect and card |
| Steed Ring II | Phantom Steed was granted as an innate spell, once a day, named with its +4 PP warp |
| Sawbones Satchel | Its Medicine tick-box effect, and 10 uses on the item |
| Panache Pendant | Refused, with a message, on a character with no Signature Act; its daily use was not spent |
| Investment | Nine slots filled; the tenth item was refused by the core with its usual message |

## Seen working, as a player

The player owned the hero; the GM owned the enemy and the ally.

| What | Seen |
|---|---|
| The player's Strike against an enemy with Iron Ward I and Rebounding Force | The enemy's resistance was applied and counted; the player's hero took 9 force. The second Strike got neither |
| Binding from the player | The enemy's save was rolled, and its Speed effect was laid on the GM's creature |
| Mirage, when the GM's creature hit the player's hero | The question came up on the player's screen, not the GM's. Yes laid the image |
| Guardian from the player | The GM's ally got the DB effect |
| Shadowmeld from the player | Invisible |
| Uninvesting and investing the Conviction Cloak | One effect, removed and laid once, maximum 9, 6, 9 |

## Faults found and corrected in 0.16.1

1. **Feral Fury** rolled its extra Strike one step further down the multiple attack penalty than the Strike that triggered it. It now puts the count back one for that Strike and restores it. Seen after the fix: a first Strike with no penalty, the Feral Fury Strike with no penalty, and the next ordinary Strike at "attack 2".
2. **Guardian** lent the potency tier written on the weapon. The core gives only the tier the weapon's quality lets it reach (a Normal sword marked Potency II gives +1), so Guardian now lends that. Seen after the fix: +1 lent, −1 on the attack.
3. **Defender's Charm**, if its question was cancelled, would have said "Defender's Charm: true." It now says what is needed.

## Spellshot's dice: repaired in the core (TRG Prime 3.721.31) and seen working

First run: Spellshot II took 4 PP and said so, but the damage was the same 7d6 as without it. The core read a weapon rule's base dice as the Strike began, before the attack roll's question where the PP are spent.

Graham: "Please fix spellshot." TRG Prime 3.721.31 (R-0087) asks the weapon rules for their base dice again when the Strike hits. Installed in the Test world, 8 December 2026, and run with an Expert longbow carrying Potency II and Spellshot II, against the same target, all three Strikes Deadly criticals:

| Strike | Spellshot | PP | Damage |
|---|---|---|---|
| 1 | declined | 40 → 40 | 7d8+7 + 2 = 42 |
| 2 | taken | 40 → 36 | **9d8+9 + 2 = 48**, "Spellshot: +2 dice of the weapon's base damage" |
| 3 | declined | 36 → 36 | 7d8+7 + 2 = 44 |

The two extra dice appear only when the PP are spent; the formula goes back to normal afterwards. A Short Sword with no weapon rules rolled its usual 7d6 on the same core.

## Second round, 8 December 2026 ("Please finish testing")

Each was run in the Test world on core 3.721.30 and module 0.16.1:

- **Battle Tabard** on a real Commanding Presence: the free use was marked as spent, and a second free use the same day was refused.
- **Panache Pendant** gave back a spent Signature Act.
- **Shadowmeld** ended on its own at 61 seconds and **Warding Light** at 601.
- **Blocking I to IV** on a Tower Shield gave DR 3, 4, 5 and 6. A shield of DR 0 (Madu, steel) gained DR 1.
- **Stoneguard** gave DR by armour category.
- **Iron Ward III** counted three hits.
- **Ricochet's fumble** was read on the thrown table (at function level).
- **Binding's Failure**: Speed 0. The hooks were raised by hand on a lowered save, because the dice would not fail.
- **Absorption III** was asked on the player's screen for a Scorching Ray cast in play, and took it from 8 to 0.
- **Toxic III** did 3d6 and −20; **Toxic I** did 1d6 with no secondary effect.

## Not seen

- Stoneguard II and III, Spellshot I, III and IV, Absorption II and IV, and other tiers of the wondrous items. In each case one tier, or several, of the same code was run.
- Ricochet's fumble on a thrown bash in play: it was read at function level only.

## Noted

- The Goblet of Health and the Revealing Lamp carry the Invested trait in the book, so the core asks for them to be invested before their Use button works.
- Feral Fury is offered on the hit that causes the bleeding, as well as on a hit against a creature already bleeding.
- A killing blow that should also have triggered Binding posted no Binding card. Nothing was lost by it.
- When a player switches Guardian off, an ally the player does not own keeps the bonus until the start of the wielder's next turn.
- Block 4's Rallying Cry card still says "1 conviction spent." when the Battle Tabard makes the use free. Nothing is spent; only the card's wording is wrong. Not changed.
