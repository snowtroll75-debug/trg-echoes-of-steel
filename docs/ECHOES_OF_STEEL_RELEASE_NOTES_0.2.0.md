# Echoes of Steel 0.2.0: Chapter 4, skill actions

30 November 2026. Needs TRG Prime 3.721.4 (the change-grip repair), which is installed in the Test world and not yet merged or published.

Block 2: Chapter 4's skill actions. Needs TRG Prime 3.721.4.

- **Twenty skill actions**, under their skills in the "Choose an Action" list: Social Leverage, Tactics, Diving, Quick Feet, Rolling Out, Momentum Charge, Weightlifting, Anchor Toss, Swinging, Coalition Builder, Strategic Concession, Lip Reading, Signalling, Guided Instruction, Immersive Adaptation, Diagnose, Fatigue Trance, Clarifying Insight, Rage Channeling, Tactical Awareness.
- **Diagnose** (supplied 30 November): rolled blind; the GM is whispered the DC to set (distance worked out) and then the findings. A Critical's +2 shows on the examiner; a Fumble's -2 is kept on the GM's side and reported when the next treatment is rolled.
- **Applied for you:** Tactics' bonus on the allies you choose, Momentum Charge's bonus and dice on the Strike, Clarifying Insight's bonus on the next Recall Knowledge, Social Leverage's +2, Fatigue Trance's change of Fatigued and its hour's wait, Quick Feet's move, Fatigued 2 or Prone on the fumbles that give them.
- **Realistic Language Learning** is a world setting, off by default. The core still gives languages from Linguistics ranks.
- **Not in this build:** Change Grip, Defensive Stance, Offensive Stance and Dirty Trick (the core has no register for a basic action yet), and the Similar Skills reference entry.

## Testing

- `verify-block2`: 381 checks. `mutate-block2`: 116 mutations, all caught. Block 1's harness still passes (1240 checks, 75 of 75 mutations).
- Live in the Test world as Gamemaster: Diagnose (failure, critical, fumble, and the next treatment after each), Tactics, Momentum Charge, Clarifying Insight, Fatigue Trance, Weightlifting, Quick Feet, and the refusals. Details in `ECHOES_OF_STEEL_TEST_REPORT.md`.
- **Not tested live:** a player's roll (the GM-only cards then travel through the module's socket), anything inside an encounter, the Strike after Momentum Charge, Battle Medic's time options, and the eleven card-only actions.

## Waiting on the core

- **D15, a register for basic actions:** Change Grip, Defensive Stance, Offensive Stance and Dirty Trick cannot be registered as skill actions, since they belong to no skill.
- **D14, the chosen ladder rung on the action hook:** Tactics reads the number of allies from the roll's chat card until then.
- **D12, a switch for languages from Linguistics ranks.**
