# Echoes of Steel — Block 7b audit: the feats of the core's archetypes (Chapter 5)

4 December 2026. From the rulebook **V1.5**, Chapter 5, read against TRG Prime 3.721.15 and Echoes of Steel 0.9.3. **Built as 0.10.0 on TRG Prime 3.721.16, as Graham ruled (the Block 7 rulings, "Block 7b").** The questions are at the end, with his answers in the rulings.

## Scope: 26 class feats

| Archetype (core) | Feats |
|---|---|
| **Aegis** (5) | Shielded Interpose, Bulwark Stance, Reactive Bash, Resolute Ward, Aegis of Legend |
| **Armour Master** (7) | Plate Rebound, Evasive Layering, Ironwall Stance, Hardened by Experience, Integrated Armourist, Fortress Advance, Steelshroud Vitality |
| **Cavalier** (6) | Knight's Challenge, Defender's Bond, Hammering Charge, Valor Stance, Ride Like the Wind, Knight's Rally |
| **Vanguard** (7) | Adaptive Great Weapon, Encircled Guard, Iron Crossguard, Crushing Leverage, Sweeping Reprisal, Weight Behind the Blow, Eye of the Storm |
| **Archer** (1) | Forceful Shot |

None of the 26 is in the core's Feats pack, and none was built in 7a. All five archetypes are core feats; the core's feat picker already gates a class feat by an archetype trait ("Aegis", "Cavalier"...). Any-of across class, archetype and tier traits, as the core reads Double Shot: Forceful Shot ("Archer, Martial") opens to the Archer archetype or a Martial character.

Classes as before: **A** applied by the system, **B** a player's choice (a Use button, a stance, an offer on screen), **C** partly by hand, **D** narrative.

## What the core already gives (3.721.15)

- **The five archetypes:** Aegis's +2 dodge and Vanguard's +1 dodge in Fight Defensively and Full Defence (`basic-action-stances.mjs`, by feat name); Vanguard's +1 class attack with a two-hander and its daily trait (chosen on a Use button and recorded as an effect, "apply its rules at the table"); Armour Master's ACP −1 and CR 1 in armour; Cavalier's Handle Animal +2; Archer's bow bonuses.
- **Mounted combat** (`combat/mounted.mjs`): Mount/Dismount, the rider's `mounted` flag and the mount's `riddenBy`; **one AP pool, the lower of the two**; one MAP; Stay in Saddle; Charge (`rollWeaponAttack({ charge })`).
- **Shields:** the shield's DB (highest wins; Shield Focus and Shield Ally raise it, by name in actor preparation); Shield Block; Shield Bash (the shield's own die; the shield bonus lost until your next turn).
- **Defence offers** (`registerDefenceOffer`), including **`forAlly`** (offered to an ally within reach of the creature attacked): Shielded Interpose and Defender's Bond fit it.
- **Check reactions** after an attack (Mocking Counter's shape, 7a): a reaction when a melee attack misses you.
- **The defence channel** (`flags.trg-prime.defenceDC`): rows raising your DC or giving the attacker **disadvantage**, scoped by action (Shove Attack, Trip Attack), attacker, or attack kind (`["spell"]`) — but **not by melee or ranged**.
- **Conditionals** on your own rolls: by check type, action, trait, target (`targetUuids`, and `not.targetUuids`), attack mode.
- **Ally auras** (7a's Inspiring Stance): modifier rows to allies within a radius, switched by the emitter's state.
- **Death guards** (`deathGuard`: auto, daily, `exceptDamageTypes`) and the `trgPrimeDeathGuardHeld` hook; **`damageReduction`** (the next blow after defences); **weapon enhancements** (`traits`, `damage`, `baseDice`); `rollWeaponAttack`'s `extraModifiers`, `mapOverride`, `isReaction`; `armMove`; `runStrikeSeries`.
- **Stances** through `enterStance` (one at a time, the one-round wait). Nothing in the core refuses another action while a stance is up, or ends a stance on Prone.

## The feats

### Aegis (5)

| Feat | Plan | Class |
|---|---|---|
| Shielded Interpose | A defence offer `forAlly` (5 ft): the ally gains your shield's DB against that attack (one attack). The Shield Block "if the attack hits regardless" is the question in **Q9** | B (C for the Block) |
| Bulwark Stance | Stance, 1 AP: Shield DB +1 (**seam S3**), "Shield CR" +1 (**Q5**), an ally aura (adjacent: +2 dodge DB while you are not Flat-Footed). Ends when you drop the shield or fall Prone (the module ends it) | B |
| Reactive Bash | A reaction offered when a melee or ranged attack misses you by no more than your shield's DB (the attack total against your DB with and without the shield). The bash and its Shove are **Q8** | B |
| Resolute Ward | While in Bulwark Stance: advantage on saves against Fear for you and the allies, CR 1, the aura's radius 10 ft, Prone does not end it if you stand before the end of your next turn | A |
| Aegis of Legend | With a shield: Base DR +1, CR +1; the attacker's Shove and Trip at disadvantage against you (the defence channel). **Legendary Defender is not printed (Q3)** | A |

### Armour Master (7)

| Feat | Plan | Class |
|---|---|---|
| Plate Rebound | A reaction offered when a melee attack misses you (medium or heavy **Rigid** armour): the attacker takes damage equal to your Strength (min 1), Flat-Footed on a fumble. Damage type **Q7** | B |
| Evasive Layering | In light armour: +1 item DB against ranged and spell attacks (the spell half fits the defence channel; **the ranged half needs seam S6**). Advantage on Reflex saves against traps, hazards and area spells: offered on your Reflex saves | A (B for the saves) |
| Ironwall Stance | Stance (**AP cost Q4**), Base DR 4+ from worn armour: +4 against Shove and Trip (the defence channel; "Stability"); +2 Base DR against the first melee attack each round (**S7**); no Stride or Tumble (**S4**) | B |
| Hardened by Experience | In medium or heavy armour: the armour's Speed penalty 5 less (the module adds back up to 5 ft); +2 item to Fortitude saves against fatigue, poison and environmental effects (offered; ticked for a poison); the armour's damage for reducing a critical 25% less (**S2**) | A |
| Integrated Armourist | One alchemical item or tool embedded (two at BAB +12, three at +16), activated as a 1 AP Manipulate action. A note; the embedding is by hand | C |
| Fortress Advance | Use, 2 AP, medium or heavy armour: Stride (the core's armed move), then Lesser Cover (+2 DB) until your next turn, Standard (+4) with a heavy or tower shield. Allies who follow your path: a card line, by hand | B (C for the allies) |
| Steelshroud Vitality | In medium or heavy armour: Fast Healing 1 at the start of your turn (not while Flat-Footed); armour DR +2; CR 2 (raised to, not +2). Once per rest, a death guard against physical damage (bludgeoning, piercing, slashing): 1 HP, then Immobilized for 1 round | A |

### Cavalier (6)

| Feat | Plan | Class |
|---|---|---|
| Knight's Challenge | Use, 1 AP, one target within 30 ft: Marked for 1 minute or until either is unconscious or dead. You: +1 luck to attack and damage against it (conditionals by `targetUuids`). It: −2 luck to attacks against anyone else (`not.targetUuids`). One challenge at a time. Its attack of opportunity when it moves away from you willingly, even when it would not provoke: **S8** | B |
| Defender's Bond | Mounted: Fight Defensively gives your mount the same DB (the module copies the stance's dodge to the mount and removes it with the stance); a reaction when the mount is attacked (a defence offer `forAlly`): +2 dodge DB for that attack; your Aid Defensive on the mount +2 | B |
| Hammering Charge | After a mounted Charge or Ride By Attack, a target you damaged is subject to a Trip "using your AV as the check": **Q6** | B |
| Valor Stance | Stance (**AP cost Q4**): DR +1, +1 luck to saves against Mental; an ally aura (adjacent: +1 luck DB). No Full Defence or Tumble (**S4**). Ends on Prone or a second Movement action in your turn (the module ends it) | B |
| Ride Like the Wind | Mounted: your mount +10 ft Speed; advantage on Stay in Saddle when moving more than 30 ft in the turn (offered). **The shared pool of 4 AP, neither of you above 3, needs seam S1** | A (B for Stay in Saddle) |
| Knight's Rally | Use, 1 AP, Concentrate: allies within 30 ft who can see or hear you: +1 luck DB and AB until the start of your next turn; their mounts too, and +10 ft Speed. The reroll of a failed save against Fear or Morale: **Q10** | B |

### Vanguard (7)

| Feat | Plan | Class |
|---|---|---|
| Adaptive Great Weapon | Vanguard's daily Use asks for two traits instead of one (recorded as the core records one; applied at the table, as the core's Vanguard is) | B |
| Encircled Guard | With a two-hander: +1 dodge DB with two enemies within your reach, +2 with four; none while Flat-Footed. Recounted when tokens move | A |
| Iron Crossguard | With a two-hander, Vanguard's +1 dodge in Fight Defensively and Full Defence becomes +2 (the module adds 1 to the stance's effect); in Full Defence, CR 1 against melee attacks (**S5**) | A |
| Crushing Leverage | +2 class to Disarm Attack and Shove Attack with a two-handed melee weapon that has the trait (its own, or the Vanguard trait chosen today); a critical leaves the target Flat-Footed until its next turn | A |
| Sweeping Reprisal | A reaction when a creature in your reach misses you with a melee attack (two-hander, an enemy in reach): a Strike with the two-hander at it or another enemy in reach, at your current MAP; +2 circumstance if it fumbled | B |
| Weight Behind the Blow | +2 damage with a two-handed melee weapon (a weapon enhancement). On a critical, push the target 5 ft, Fortitude negates (**Q7**) | A (B for the push) |
| Eye of the Storm | Use, 3 AP: a Strike at each of up to four enemies in reach, once each, the MAP reduced by 2 (0, −3, −8, −8), counting afterwards as normal. Not with Cleave, Great Cleave or Power Attack (a card line) | B |

### Archer (1)

| Feat | Plan | Class |
|---|---|---|
| Forceful Shot | Your bows have the Shove trait (a weapon enhancement's `traits`). **Its prerequisite Strongbow is not built (Q2)** | A |

## What it needs from the core

Each is a new opening and needs your approval. The numbers continue from D50.

| # | For | What |
|---|---|---|
| **S1 → D51** | Ride Like the Wind | Mounted AP: a declaration on the rider that the pair share **4 AP**, neither spending more than **3**, in place of the lower of the two |
| **S2 → D52** | Hardened by Experience | The armour's damage for reducing a critical lowered by a declared fraction (25%) |
| **S3 → D53** | Bulwark Stance | A declared rise of the shield's DB (+1), read where Shield Focus and Shield Ally are, so it is lost with the shield's bonus (Flat-Footed, a Shield Bash) |
| **S4 → D54** | Ironwall and Valor Stance | A declaration naming actions its bearer cannot take (Stride, Tumble; Full Defence, Tumble): refused with the stance named |
| **S5 → D55** | Iron Crossguard | Critical Resistance against melee attacks only (in Full Defence): a critical reaction's `before` answer may add CR to that one critical |
| **S6 → D56** | Evasive Layering | The defence channel's rows scoped to ranged attacks (`attackModes: ["ranged"]`) |
| **S7 → D57** | Ironwall Stance | +2 Base DR against the first melee attack each round (a declaration, renewed each round, met before damage) |
| **S8 → D58** | Knight's Challenge | D41's movement opportunity for one named creature, on a move that takes it away from you |

Without a seam the module can only put a reminder on a card for that piece (C).

## Text

- "ARMOUR MASTER" is one trait (two words); 7a's trait reader splits on spaces, so it is joined before reading. "CONCCENTRATE" is read as **Concentrate**.
- Valor Stance prints "BAB +6," with a stray comma.
- Hammering Charge's prerequisite "Ride by Attack" is the built "Ride By Attack" (7a).

## Questions for Graham

1. **Q1 Scope.** The 26 feats above as Block 7b, with the trait and typo readings under "Text". Agreed?
2. **Q2 Forceful Shot.** Its prerequisite **Strongbow** is a general feat (V1.5, not built; prerequisites "Strength 15, Bow proficiency, Weapon Focus (Bow)"). Build Forceful Shot now (the picker will hold it back until Strongbow exists), or both together with the general feats? And is "Strength 15" left from the d100 version?
3. **Q3 Aegis of Legend** gives "the Legendary Defender action (see below)", but V1.5 prints no Legendary Defender. What does it do?
4. **Q4 Ironwall Stance and Valor Stance** print no Action line. 1 AP, as Bulwark Stance?
5. **Q5 "Shield CR"** (Bulwark Stance: "Your Shield CR increases by +1"). The core's shields give no CR. Read it as CR +1 while in the stance with a shield?
6. **Q6 Hammering Charge**: "subject to a Trip attack using your AV as the check". Is AV the Strike's attack roll, used again as the Trip's check against the target's DC (Acrobatics or Fortitude), at no extra AP?
7. **Q7 Two numbers.** Weight Behind the Blow's push, "Fort negates": against your Level DC? Plate Rebound's damage equal to your Strength: of what type (the attacker's weapon's, or bludgeoning), and does DR apply?
8. **Q8 Reactive Bash**: is the bash rolled as the core's Shield Bash (your shield's attack, with 1d6 + Strength bludgeoning instead of the shield's die)? Does it cost your shield bonus until your next turn, as a Shield Bash does? And for a Medium or smaller target, is the Shove automatic on a hit (pushed 5 ft, 10 on a critical) or its own check?
9. **Q9 Shielded Interpose**: "you may use your Shield Block as part of this reaction". The core's Shield Block protects only the blocker. A card line to apply it by hand, or a seam (S9) so your shield takes the ally's damage?
10. **Q10 Knight's Rally**: "reroll a failed saving throw vs Fear or Morale effects". Is that a save failed earlier and still in force (the ally rerolls it now and loses the effect on a success)? A card listing each ally's fear effects, with a reroll button, is how I would do it.
11. **Q11 Seams.** S1 to S8 as D51 to D58, as core 3.721.16? Any you would rather leave as a card reminder?
