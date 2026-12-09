# Echoes of Steel 0.13.2 — 6 December 2026

One change, as ruled by Graham on 6 December 2026 ("Yes please"). **Needs TRG Prime 3.721.25.** Run in Foundry as GM.

- **Armour Lock is checked again once its targets are final.** In 0.13.1 the armour check read the targets marked when the cast began; a target changed in the cast's own target picker was not checked. Through TRG Prime 3.721.25 the check is also made after the picker, before anything is spent. The first check stays, so a cast aimed at an unarmoured target is still refused at once.

Unchanged by ruling ("leave them as they are"): on a Partial save, Concussive Wave and Rending Shockwave deal their damage and do not push.

## Tested

verify-block9: 72 checks. mutate-block9: 180 mutations, all caught. Blocks 1 to 8b re-run: all pass.

**Run live on 6 December 2026** (Test world, core 3.721.25, as GM): begun at an armoured creature and changed to an unarmoured one in the picker, the cast was refused after the picker with the reason, no warp dialog and no PP spent. Begun at the unarmoured creature, it was refused before the picker. Begun and kept at the armoured one, it was cast.
