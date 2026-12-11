# Echoes of Steel 0.21.0 — Shifting & Druids, as a setting

11 December 2026. Needs TRG Prime 3.721.33 or later (built and tested on 3.721.41). No core change.

Merged to `main` and published as v0.21.0 on 11 December 2026 (Graham: "merge push and publish"). The five readings below had not been answered when it was published; they stand as built until Graham says otherwise.

## Asked

Graham, 11 December 2026, on the last row of the implementation matrix still "Not started": "Yes please resolve the druid shifting. I would like an option for this to be turned on or off however in settings (with the default being off)."

The rule (Chapter 4, a text box, left for now at Block 3 as B3-18): "You may wish to use the Shifting (Meditation) action for Druids when they use their Wildshape ability. If this is the case, then the Druid is no longer restricted to how many times per day that they can use the ability but instead adheres to the guidelines above."

## What it does

- **A new world setting, "Shifting & Druids", off by default.** It is in Configure Settings, under Echoes of Steel, and only a GM can change it.
- **With it off, nothing changes.** Wild Shape spends its daily uses as the core has always done.
- **With it on, a Druid casting a Wild Shape form makes the Shifting (Meditation) check first.** That means Shape Of The Animal, or the Humanoid, Plant, Elemental or Wyrm form unlocked by a Wild Shape feat, cast from the sheet. It follows "the guidelines above", the Beastwalker's:
  - **Critical:** the form, for 1 AP. Wild Shape can be used again 10 minutes after the form ends.
  - **Success:** the form, for 1 AP. Usable again 1 hour after it ends.
  - **Partial:** as Success, for 2 AP.
  - **Failure:** 2 AP, no form. You may try again on a later turn.
  - **Fumble:** 2 AP, no form, and Wild Shape cannot be tried again until after the next daily preparation.
- **No daily use is spent.** The Druid's uses-per-day count is left alone.
- **The form is the Druid's own spell:** its warps, the duration Wild Shape gives it and its form choices, cast at the AP the check gave.
- **One wait for every form.** All five forms are the one Wild Shape ability, so the wait after one form ends covers them all. A Druid already in a form is told to end it first.
- **In combat, 2 AP are needed to start,** since the check decides between 1 and 2, as for the Beastwalker.

## Readings to confirm

1. **Who it covers.** Any character with the **Wild Shape** ability, whatever their class, casting one of the five forms as an **innate** spell. A caster who learned Shape Of The Animal as an ordinary spell, and the Beastwalker's own forms, are not affected.
2. **The forms it covers.** All five Wild Shape forms, because the four form feats each say "use your Wild Shape ability".
3. **The AP.** The Shifting result sets the cast's AP (1 or 2), replacing the form's printed cost, as it does for the Beastwalker's Animal Shift.
4. **The duration.** Unchanged: Wild Shape's own duration and its warps still apply. The Shifting result only sets how long after the form ends it can be used again.
5. **Extra uses.** Extra Wildshape and a Wildform rune add daily uses, which mean nothing while the option is on. Nothing is refunded or converted.

## How

- `module/block3-automations.mjs`:
  - the setting (`shiftingAndDruids`), `isWildShapeCast`, `wildShapeCopy`, `inPolymorphForm`, `polymorphCastId`;
  - the cast prelude `druidShiftingPrelude`;
  - the Wild Shape branch of the Shifting result;
  - Wild Shape's wait, which begins when the form's Polymorph trait is gone.
- `module/registration.mjs` registers the prelude with the core's `registerCastPrelude`.
- `scripts/echoes-of-steel.mjs` registers the setting at init.
- **The copy is named "… (Shifting)".** The core finds Wild Shape's shared daily pool by the form spell's exact name, so a copy named "Shape Of The Plant" would still have spent a daily use. The name still begins "Shape Of The", which is how the core recognises that a creature is in a form, so Ferocious Shape, Wild Shape's natural attacks and the resistance riders work as before.

## Testing

- `tools/verify-druid-shifting.mjs`: 38 checks.
- `tools/mutate-druid-shifting.mjs`: 41 mutations.
- The version lists in 14 earlier harnesses admit 0.21.0. The lists of core versions in 16 of them now run to 3.721.41, so the module is tested against the current core.
- Live in the Test world on 11 December 2026: see `ECHOES_OF_STEEL_LIVE_TEST_0.21.0.md`. Seven tests, all passing. One fault was found and fixed during the test (the Focus trait, below).

## Found in the live test, and fixed

**The copy kept the Focus trait.** The core's Wild Shape button gives Shape Of The Animal the Focus trait. The core counts a Focus innate spell with no count of its own as one use, so the copy would have been refused as already spent. The copy now drops Focus, as the Beastwalker's Animal Shift copy always has.

## Found, not changed (core)

**A learned caster who skips their study is refused Wild Shape.** The core's "cantrips only" rule for a day without study (page 235) refuses every spell with a PP cost, innate ones included. A Druid who declines the study at Daily Preparation therefore cannot use Wild Shape that day, with or without this option: the core's own Shape Of The Animal is refused just the same. Page 235 is about the Spell Library, which an innate ability does not come from. This is a core question for Graham and has not been changed.
