# Echoes of Steel 0.20.1 — 10 December 2026: Brace Against's card

Needs TRG Prime 3.721.33 or later (unchanged). TRG Prime 3.721.34, released beside it, fixes Healing Channel in the core; this module does not need it.

## Brace Against

- The Weightlifting (Athletics) check is now rolled against **DC = the attacker's total + 1**. Its card reads Success exactly when the result exceeds the Shove's total, which is when the push is negated.
- Before, it was rolled with no DC, and the card read "Awaiting Difficulty" while the reaction's own line said whether the push was stopped (found in 0.20.0's live test).
- What negates the push is unchanged: the result must exceed the attacker's total (`braceHolds`).

## Install links

`module.json` carries `url`, `manifest` and `download` (added on 10 December 2026 with the repository's release workflow), so Foundry can install and update the module from:

```
https://raw.githubusercontent.com/snowtroll75-debug/trg-echoes-of-steel/main/module.json
```

## Tests

- verify-block13: 74 checks (2 new: 2.9b and 4.2b). mutate-block13: 146 mutations, all caught (3 new).
- The version pins of Blocks 1 to 12b accept 0.20.1 and a core of 3.721.34.
- Blocks 1 to 13: all 36 entries pass against core 3.721.34. Live in the Test world, 10 December 2026: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.20.1.md`.
