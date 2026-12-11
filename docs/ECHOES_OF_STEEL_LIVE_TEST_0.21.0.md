# Echoes of Steel 0.21.0 — live test, 11 December 2026

Installed in the Test world on TRG Prime 3.721.40 (the same code as 3.721.41), as GM "Testing Dude". The four changed files were copied in (`module/block3-automations.mjs`, `module/registration.mjs`, `scripts/echoes-of-steel.mjs`, `module.json`) and the world relaunched: module 0.21.0.

The test Druid is "ZZ Shift Druid", a copy of ZZ SW Druid (level 20, Meditation +6). The ZZ SW creatures were left alone. Wild Shape's Use button set Shape Of The Animal up as the innate form, 9 uses a day.

## The setting

"Shifting & Druids" is registered as a world setting shown in Configure Settings (`scope: world`, `config: true`), default **off**.

## Tests

1. **Off: nothing changes.** Shape Of The Animal was cast as the core casts it: form chooser, Warp?, the Agile form. The daily uses went 9 → 8.
2. **On, a Fumble.** The cast opened the Shifting (Meditation) check (DC 34, level + 14), not the core's cast. Result: Fumble.
   - The card read "2 AP spent; you fail to transform. Wild Shape cannot be attempted again until after your next daily preparation."
   - The uses stayed at 8, and the lock was recorded.
   - A second attempt was refused: "Wild Shape: you cannot attempt it again until after your next daily preparation."
   - After Daily Preparation, the lock was gone.
3. **On, a Success** (DC set to 22, die forced to 19, total 25). The Agile form was cast from a copy named "Shape Of The Animal (Shifting)", at 20 PP.
   - The card read "Shifting & Druids: no daily use of Wild Shape is spent. 1 AP. You may use Wild Shape again 1 hour after the form ends."
   - The uses stayed at 9, and a 3,600-second wait was recorded against the cast.
   - The form's duration matched the core's own cast (both "1 minute (D)" without the duration warp).
4. **The wait.**
   - In the form, another attempt was refused: "Wild Shape: you are already in a form. End it from your Effects first."
   - Once the form's effects were removed, the lock was set to world time + 3,600, and an attempt was refused: "Wild Shape: you may use it again in 60 minutes."
5. **A form feat, Plant Shape.** Added from the core's feats and its Use pressed: Shape Of The Plant became innate, spending "your Wild Shape uses — 9 / 9".
   - Cast with the option on: a Critical (DC 15), the Plant form taken, a 600-second wait.
   - **The shared pool stayed at 9.** The "(Shifting)" name keeps the copy out of the pool.
6. **In combat** (a temporary combat with the test Druid's token):
   - A Failure took 2 AP (3 → 1).
   - With 1 AP left, the attempt was refused: "keep 2 AP for it".
   - A second Shifting in the same turn was refused by the core's Flourish rule.
   - In the next round, a Success took 1 AP (3 → 2) and the form was taken. The pool stayed at 9.
7. **Cleanup.** The combat, the token on Caves and the test Druid were removed, along with 33 cards. The setting was put back **off**, and the clock back to 122 (the extra round had moved it to 128). Reloaded.

## Found and fixed during the test

**The Focus trait.** The first Success was refused silently. I traced it to the core's cantrips-only rule, below, which my own test had triggered by skipping the study at Daily Preparation. Along the way I found that `wildShapeCopy` kept any Focus trait on the form spell. The core reads a Focus innate copy as already spent, so the copy now drops Focus, as Animal Shift's does. Check 2.12b and two mutations were added.

## Found, not changed (core)

The core's page 235 rule ("cantrips only" after a day without study) also refuses innate spells. A Druid who declines the study cannot use Wild Shape at all that day: the core's own Shape Of The Animal was refused the same way. This is reported to Graham.

## Baseline

19 actors, 0 world items, chat 3,243, time 122, paused, no combat, Caves 7 tokens, ZZ SW Sweep active with 11. The setting is off. Module 0.21.0 stays installed in Test.
