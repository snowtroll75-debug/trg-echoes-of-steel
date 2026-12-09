# Echoes of Steel — Block 2 audit: Chapter 4, Skills & Actions

30 November 2026. Book V1.3, pages 28 to 35. Core compared: TRG Prime 3.721.2 (`main`, 971e617), unchanged since Block 1.

Chapter 4 was read line by line. Nothing is built yet. Each item gives what the book says, the problem, what I propose, and how it would be automated. Items marked **Ruling** need your answer; the rest I will build as proposed unless you say otherwise.

## Scope

**In Block 2 (25 entries):** Similar Skills; Change Grip; Defensive Stance; Offensive Stance; Dirty Trick; Social Leverage; Tactics; Diving; Quick Feet; Rolling Out; Momentum Charge; Weightlifting; Anchor Toss; Swinging; Coalition Builder; Strategic Concession; Lip Reading; Signalling; Realistic Language Learning with Guided Instruction and Immersive Adaptation; Fatigue Trance; Clarifying Insight; Rage Channeling; Tactical Awareness.

**Moved to Block 3, with their classes:** Shifting (Beastwalker) and Invoke Mindless Rage (Berserker, Mindless Rager). Neither can be used without a class ability that Block 3 builds.

## How the core holds a skill action

The core's `registerSkillActions` takes, for each action: its skills, traits, AP cost, what it rolls against (own Level DC, the target's Level DC, a fixed DC, a skill or save DC, or "the GM sets it"), a time ladder, and one text per degree (Heroic to Blunder). Inner Tempest's seventeen actions use it. The module then applies each result itself.

So every action below gets at least: a button on the Actions tab under its skill, its requirements checked, the right roll against the right DC, the AP spent, and a card with the result's text. What differs is how much of the result the system can then apply.

## Questions that affect several actions

| ID | Question | Proposal |
|---|---|---|
| **B2-1 Ruling** | **Missing result rows.** Most actions print no Partial or no Failure row (Dirty Trick has neither; Lip Reading has only Critical, Success and Fumble). | A missing row means nothing happens, and the card says "No effect". Heroic reads as Critical and Blunder as Fumble where they are not printed. |
| **B2-2 Ruling** | **Bonus Check results below zero.** Tactics, Momentum Charge and Clarifying Insight apply "any modifier" from the Bonus Check table. On a Fumble that table gives −1, on a Blunder −2. | Negative results count as 0, as Inner Tempest's Bonus Check actions do. |
| **B2-3 Ruling** | **"Make a check" with no DC.** Fatigue Trance and Clarifying Insight name no DC. Momentum Charge says "a level-based Athletics check" without saying whose level. | Your own Level DC for all three (the core's Fatigue Recovery is against your own level). |
| B2-4 | **"Rank 1" and "Ranks 5".** Some actions print the rank on the Action line, some under Requirements. | One meaning: the action needs that many ranks in the skill. Refused below it. |
| B2-5 | **"MOVE" trait** on Diving, Quick Feet, Rolling Out, Weightlifting, Swinging. The core's trait is Movement. | Movement. |
| B2-6 | **"(TRAINED)"** on Social Leverage and Tactics. | At least 1 rank in the skill used. |

## Action by action

| ID | Action | What the book leaves open | Proposal | Automation |
|---|---|---|---|---|
| B2-7 | **Similar Skills** | A table rule: the GM allows another skill at +2, +4 to +6 or +8 to +10 DC. The core's roll dialog has a Difficulty ladder (+2, +5, +10) and a Situational modifier, but no +4, +6 or +8 step and no "rolled with another skill" note. | A rules-reference entry, and the Situational modifier used by hand. A "Similar skill" selector in the roll dialog would be a core change; say if you want it. | D (reference) |
| **B2-8 Ruling** | **Change Grip** | Free the first time each round, 1 AP after. In the core, changing grip is one of the things an Interact (1 AP) covers, and a Hand & a Half weapon's grip is chosen when it is equipped. | A Change Grip action on the Actions tab that flips the held weapon's two-handed grip: free the first time each round, 1 AP after. It keeps the Manipulate trait, so the free one still provokes. Confirm that this replaces the Interact for grip changes. | A |
| **B2-9 Ruling** | **Defensive Stance, Offensive Stance** | "As long as they meet the prerequisites": none are printed. No Stance trait on their lines. No duration. | They are Stance actions: one stance at a time, the core's one-round wait between stances, ended the normal ways or when you are Stunned. +1 circumstance to DB, or to all your Attack checks, while in the stance. No prerequisites. | A |
| **B2-10 Ruling** | **Dirty Trick** | "Attack check against the target's Reflex DC." No Partial or Failure row. The Fumble says "attack of opportunity", which the core calls a reaction Strike. The GM picks one of four conditions. | An Attack-trait action (so the multiple attack penalty applies) rolled against Reflex DC, with −4 per size category from two larger. On a Critical or Success the GM is asked which of Blinded, Deafened, Off-Target or Sickened 1 applies, and it is laid for the printed time. On a Fumble the target is offered its reaction Strike. | B |
| B2-11 | **Social Leverage** | "Opposed level-based check": read as against the target's Level DC. No Failure row. "1 round −5, 1 minute −2, 1 hour +2" are modifiers to the check. The skill is the one Recall Knowledge would use for the creature. | Rolled against the target's Level DC with the time ladder. On a Partial or better, a "+2 circumstance to Diplomacy and Deception with the observed" tick box until the GM ends it. The faux pas and the alliance are the GM's to tell. | B |
| **B2-12 Ruling** | **Tactics** | No duration for the bonus. "A check based upon the creature's DC": read as its Level DC. | Rolled against the target's Level DC, +2 per extra ally chosen before the roll. Each chosen ally gets the Bonus Check result as a circumstance bonus to Attack checks or to DB (your choice per ally) against that creature only, **until the start of your next turn**. Please confirm the duration. | B |
| B2-13 | **Diving** | The GM sets the DC. The Fumble's damage is "appropriate to the material (minimum 1d6), treated as a failed basic saving throw", so the full amount. | Rolled against a DC the GM enters. The card gives the result; movement and the damage roll are by hand. | C |
| B2-14 | **Quick Feet** | DC 20. It does not say it includes movement. | A 1 AP Flourish that is itself a Stride. The card says how much difficult terrain is ignored; on a Fumble you are laid Prone. | B |
| B2-15 | **Rolling Out** | The GM sets the DC. | The card gives the damage ignored (20, 10 or 5) or "double damage". Falling damage is applied by hand, as the system does not know the vehicle. | C |
| **B2-16 Ruling** | **Momentum Charge** | 1 AP, Attack, 5 ranks, after moving 20 feet towards the target. It does not say whether the 1 AP includes the Strike, or how it sits with the core's Charge. | The 1 AP **is** a melee Strike. You enter the distance moved (20, 40 or 60 feet or more). The Athletics result is added to that Strike as a circumstance bonus, and a hit deals +1d6, +2d6 or +3d6 secondary bludgeoning. It cannot be combined with Charge. | B |
| B2-17 | **Weightlifting** | The GM sets the DC. Thrown-object damage is not defined. | Rolled against a DC the GM enters; on a Fumble, Fatigued 2 is laid. The lift and the throw are narrative. | C |
| B2-18 | **Anchor Toss** | Attack trait on a Climbing check, with no DC. Three example uses with saves "against your Climbing DC". | Rolled against a DC the GM enters, with the multiple attack penalty. The card lists the three uses with your Climbing DC worked out. Saves are called for by the GM. | C |
| B2-19 | **Swinging** | The GM sets the DC. | Card only; on a Fumble, Prone is laid and your remaining AP are spent. | C |
| B2-20 | **Coalition Builder, Strategic Concession** | Narrative results; time and DC "far too many to list". Strategic Concession has no Fumble row. | Rolled against a DC the GM enters; the card gives the result. Coalition Builder's +4 or +2 "on collaborative efforts" becomes a tick box for the parties the GM names. | C |
| B2-21 | **Lip Reading, Signalling** | DC 20 (Signalling "begins at 20"). Lip Reading needs a language you speak. | Rolled against 20, adjustable by the GM. Card only. | C |
| **B2-22 Ruling** | **Realistic Language Learning** | An optional rule that stops Linguistics ranks giving languages. "Regional −2" has no base DC. Neither method has a Partial row. The Secret trait means the GM rolls. | A world setting, off by default. When on: languages from Linguistics ranks stop, and Guided Instruction and Immersive Adaptation appear. Their check is rolled blind to the player; the card gives the weeks (12, 24, 48 or 4, 12, 24) and tracks the +2 for each Failure. Regional is a Common language at 16 − 2 = 14. **Turning off the languages from ranks needs a small core seam**, as that count is inside the core's language code. | B, with core seam D12 |
| B2-23 | **Fatigue Trance** | No DC (B2-3). "Cannot make another for at least an hour"; not alongside a Fatigue Recovery check. | 30 minutes, own Level DC. Fatigued goes down by 2 or 1, or up by 1. The hour is tracked on the character; using it beside a rest's Fatigue Recovery is left to the GM. | A |
| B2-24 | **Clarifying Insight** | No DC (B2-3). | 3 AP, own Level DC. The result waits as a one-use circumstance bonus on your next Recall Knowledge within 1 minute. | A |
| **B2-25 Ruling** | **Rage Channeling** | Trait line reads "CONCENTRATE MENTALRAGE". It does not say you must be raging. The free Strike says nothing of the multiple attack penalty. | Traits Concentrate, Mental, Rage, and so usable only while raging. Offered as a reaction when you are hit and lose HP. DC 20. The free Strike is made at your current multiple attack penalty and counts towards it. On a Critical, Stunned 1 if it deals HP damage. On a Fumble, the core's fumble roll for the weapon you hold. | B |
| B2-26 | **Tactical Awareness** | The GM sets the DC. "1 AP −5, 2 AP −2, 1 minute +2." No Failure row. | Rolled against a DC the GM enters with the time ladder (which also sets the AP spent). The card gives the result; what is learned is the GM's to tell. | C |

## Editorial

- "Skrag is hang onto a rope … and but suggests" (Similar Skills example).
- Social Leverage: "social faux pass of strategic mishap".
- Guided Instruction and Immersive Adaptation: "add the language to your list of known".
- Lip Reading, Success: "The get the general idea".
- Mental Focus: "the Berserker and the Commander" (the Warlord).
- Fatigue Trance cites "Fatigue Recovery check (CRB 404)".

## Core dependencies this block would add

| # | Seam | For | Without it |
|---|---|---|---|
| D12 | A switch for "languages from Linguistics ranks" | Realistic Language Learning | The two methods still work; the GM removes the rank-given slots by hand |
| D13 (only if you want it) | A "Similar skill" step in the roll dialog | Similar Skills | The Situational modifier, by hand |

To be confirmed when I read the core's action code: whether a module can register an action that rolls an **Attack check** (Dirty Trick) and a **basic action with no check** (Change Grip, the stances) through `registerSkillActions`, or whether those need the module's own buttons.

## Expected result

Of the 25 entries (Realistic Language Learning counted as the rule and its two methods): 5 fully automated, 9 automated with a choice, 10 partly by hand, 1 reference only. The ten "partly by hand" actions are ones where the book itself hands the DC and the outcome to the GM.

## Addition: Diagnose (Medicine), supplied 30 November 2026

Graham supplied a 26th entry for this block. The text is in `supplied/diagnose-medicine-2026-11-30.md`, copied as sent.

**What the core already has that it touches**

- **Medicine actions:** First Aid, Resuscitation, Treat Disease, Treat Injury, Treat Toxin, Treat Wounds.
- **Battle Medic** (general feat, Medicine 2 ranks): runs Treat Wounds as a 3 AP action.
- **Secret:** a skill action with the Secret trait is rolled blind; the card goes to the GM.
- **`minRank`** on a skill action covers "Ranks 1"; **`fixedDC`** covers the base DC of 20.

**Planned build**

| Part | How | Class |
|---|---|---|
| The check: Medicine, DC 20, Concentrate, Secret, 1 rank, 1 minute | Registered skill action | A |
| Time taken: 1 minute; 3 AP at +4 | A choice before the roll | B |
| Battle Medic: 3 AP at +0, or 1 AP at +4 | The same choice, with these two options added when the feat is held | B |
| Distance: +2 per 10 ft or part beyond the first 5 ft | Worked out from the two tokens and pre-filled; editable | A |
| Fixed +2 rows (cannot examine physically; unwilling) | Tick boxes | B |
| Ranged rows (+2 to +5, +2 to +5, +2 to +10) | A number the GM or player enters within the printed range | B |
| What is learned | The GM's card carries the findings read from the target: HP exact (critical) or to the nearest 10% (success), its conditions and injuries, the most serious one (partial) | A for the reading, B for the GM passing it on |
| +2 to the next Medicine check to treat that target within 1 hour (critical) | A one-hour effect on the examiner naming the patient, spent by the next treatment check on that patient | A if the core's check can match the target; otherwise a tick-box bonus (C) |
| -2 on a fumble | See question 1 | |

**Findings**

| # | Finding | Proposed |
|---|---|---|
| Dg1 | **A fumble is secret, but its penalty is not.** The roll is blind so that the examiner cannot tell a wrong diagnosis from a right one. A -2 effect appearing on their sheet tells them. | Question 1 below |
| Dg2 | **"To treat the target" is not defined.** | Read as the core's six Medicine actions above, and Battle Medic's Treat Wounds. Not Diagnose itself, and not Recall Knowledge |
| Dg3 | **"Unable to physically examine" and distance overlap.** A target 15 ft away cannot be touched, so both rows apply: +2 and +2. | Built as printed (cumulative); the first row stays a tick box |
| Dg4 | **Degrees.** The entry prints five; the core has seven. | Heroic reads as Critical and Blunder as Fumble, as for every other entry in the block |
| Dg5 | **Rapid diagnosis and Battle Medic.** Without the feat: 1 minute, or 3 AP at +4. With it: 3 AP at +0, or 1 AP at +4. | As printed. The 1-minute option stays available to a Battle Medic |
| Dg6 | **Battle Medic needs healer's tools for its own action; Diagnose names none.** | No tools asked for |
| Dg7 | **The DC table needs a place in the roll.** The core's skill actions have no declared list of DC adjustments. | Built first with the module's own dialog before the roll. If that cannot feed the DC into the core's check cleanly, a small core seam (D14: DC adjustments on a registered skill action) will be proposed, not made |

**Questions**

1. **Fumble.** Should the examiner be told about the -2? My suggestion: no. The GM's card records it and offers a button that applies it to that character's next treatment of the patient; the player's sheet shows nothing. The +2 on a critical shows openly.
2. **"Treat".** Is Dg2's list right?
