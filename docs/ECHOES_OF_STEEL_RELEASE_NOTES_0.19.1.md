# Echoes of Steel 0.19.1 — 9 December 2026: Graham's Block 12b rulings

Needs TRG Prime 3.721.32 (unchanged). Rulings: `docs/ECHOES_OF_STEEL_RULINGS_2026-12-09_BLOCK12B.md`.

## Ballista Bolts

- **Ballista Bolts (5)** is in the **Echoes of Steel: Siege Weapons** compendium: ammunition, 5 gp, 10 lb, a bundle of 5, level 0 (Graham's choice; the book prints none). It is shaped as the core's Bolts (10).
- The **Ballista** now fires Ballista Bolts only (its ammunition family is "Ballista"), and they fit no other weapon. A Ballista that had crossbow bolts loaded keeps them in the inventory, but the core will no longer offer them to it.
- The Ballista's description says so.

## Command Aid instead of a special order

- In combat, Command Aid is refused (with the reason) once the unit has been given Charge, Disengage, Flanking, Volley, Brace, Rally or Guerrilla Strike this Command Phase.
- Once Command Aid has been given this Command Phase, the sheet's orders other than Advance and Hold Ground are refused, with the reason. Advanced Manoeuvres cannot change to a special order after Aid either.
- An order or Aid from an earlier turn does not count. Out of combat nothing is refused.

## Readings confirmed

R19 to R32 (0.19.0's release notes) stand as built ("keep all"); the code now says so.

## Tests

- verify-block12a 85 checks (2 new), mutate-block12a 195 mutations (13 new).
- verify-block12b 76 checks (3 new: 3.14–3.16), mutate-block12b 172 mutations (11 new).
- Blocks 1 to 11b re-run: all 34 entries pass.
- Run live in the Test world on 9 December 2026, all passing: `docs/ECHOES_OF_STEEL_LIVE_TEST_0.19.1.md`.
