# Echoes of Steel 0.11.2 with TRG Prime 3.721.21: live testing report

5 December 2026. Test world, with Graham's approval ("Yes"). Core 3.721.21 and module 0.11.2 were installed over 3.721.20 and 0.11.1 with the world shut down; the PC's core files were compared with 3.721.20 first and were the same. Run as Gamemaster (Testing Dude) and, on a second client, as the player PC Tester. Own scene and six test characters, all deleted afterwards. ZZ SW Sweep is active again, the clock is at 122 s, the chat is at 3,240 messages and the game is paused. Dice were fixed where a result mattered and the generator restored.

No defect was found in the core or the module.

| Ruling | How | Result |
|---|---|---|
| Invoke Mindless Rage is Trained | A Mindless Rager with no rank in Mental Focus pressed Use, as GM and as the player | Pass: "Invoke Mindless Rage: a Trained action — you must be trained (at least 1 rank) in Mental Focus." Nothing rolled, 3 AP kept |
| | The same character with 1 rank | Pass: the check rolled, the rage began |
| Reactive Rage is Trained | A Furious Rager with no rank took 9 HP from a Strike | Pass: not asked |
| | The same character with 1 rank, struck again | Pass: asked |
| Silent Flow on a late DC | The player rolled a Perception check in Iron Veil, in an encounter, with "Set by the GM" (19 on the die); the GM set DC 8 on the card | Pass: the card read Critical, then Silent Flow was asked on the player's client; the Step moved 5 feet at 0 AP |
| | Asked once | Pass: the card offers no second Set DC once a DC is set, and the card records that it asked |
| | A check rolled with its DC known | Pass: asked as it was rolled, as before |
| Inspiring Tale is exempt | A Demagogue sustaining Inspiring Tale took 10 HP from a Strike | Pass: no Spell Concentration check; Inspire Courage stayed. Only Boastful Declaration was asked |
| | Control: a Bard sustaining an ordinary innate Inspire Courage took 13 HP | Pass: the Spell Concentration check was asked |

## Not run live

- Reactive Rage's own refusal when its step is reached without a rank (the offer is withheld first, so the step is not reached from the table).
- Inspiring Tale cast from the player's client (it was cast from the GM's; the exemption is read when the damage lands).
- A sustained spell held for another creature and marked uninterrupted (no content uses it).

## A note on the first try

The first late-DC roll was not asked. The cause was the test, not the build: an earlier encounter had not been deleted, so the world's current encounter was not the one the character was in, and Silent Flow needs an encounter. With that encounter removed, the next roll was asked.
