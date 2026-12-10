# Echoes of Steel 0.20.1 — live test, 10 December 2026

The Test world, as GM (Testing Dude), with TRG Prime 3.721.34 (branch `fix/healing-channel-at-check`). Installed: `module.json`, `module/block13-rules.mjs`, `module/block13-automations.mjs`.

## Brace Against

The test used a temporary actor (a copy of Valmorius) given Brace Against from the compendium. It was asked through the core's forced-move path, with Kharon as the attacker, the way a Shove's Push button asks.

| # | Attacker's total | Weightlifting | The check's card | Outcome |
|---|---|---|---|---|
| 1 | 20 | 19 | **DC 21**, Partial, fails by 2 | "does not beat 20: the push goes ahead" |
| 2 | 15 | 19 | **DC 16**, Success, exceeds by 3 | negated: "Weightlifting 19 beats 15" |

The card no longer reads "Awaiting Difficulty", and it agrees with the outcome both ways.

## Battery

- verify-block13: 74 checks. mutate-block13: 146 mutations, all caught (3 new).
- Blocks 1 to 12b: all 36 entries pass against core 3.721.34.

## Afterwards

The temporary actor and its chat cards were removed. The world is back at its baseline:
- chat 3,240, 19 actors, 0 world items;
- ZZ SW Sweep active with 11 tokens, Caves with 7;
- time 122, paused, no combat.
