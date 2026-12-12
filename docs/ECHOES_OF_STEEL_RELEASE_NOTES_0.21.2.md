# Echoes of Steel 0.21.2 — firearm actions hidden until chosen

12 December 2026. Branch `fix/firearm-actions-hidden-by-default` from `main` f588e01 (0.21.1). No pack change, no migration.

Graham, 12 December 2026: "any basic action that involves firearms should be hidden by default and only show if the character selects it to."

- The four firearm basic actions are registered with `hiddenByDefault: true`: **Clear Jam**, **Cycle the Action**, **Scatter Shot** and **Firearm Repaired**.
- With TRG Prime 3.721.45 or later, each is off a character's Actions tab until that character shows it: **Choose actions** on the Basic Actions heading, click the faded action, **Done**. The choice is that character's own.
- Hidden is display only: a firearm's own cards and prompts still offer the action.
- **Change Damage Type (Adaptive)** is for Adaptive weapons, not firearms, and stays shown.
- With an older core the field is ignored and the actions show, as in 0.21.1. The manifest's minimum stays 3.721.33.

## Tests

- `tools/verify-firearm-defaults.mjs` (new): the four are marked, nothing else is.
- `verify-block1`, `verify-block12a` and `verify-block13` (the suites that run without the book) pass on core 3.721.45. The book-dependent suites need the book text (`../eos_src/`), which is not in this workspace.
