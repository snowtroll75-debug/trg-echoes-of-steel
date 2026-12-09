# Echoes of Steel 0.14.2 — the Iron Fang in both groups

7 December 2026. As ruled by Graham that afternoon. **Needs TRG Prime 3.721.27.**

**Run in Foundry as GM (7 December 2026, Test world, core 3.721.27, module 0.14.2):**

| Tested live | Result |
|---|---|
| Install | Core 3.721.27 and module 0.14.2 load |
| Iron Fang, group "Polearm/Spear" | A Weapon Focus recorded for Spear put "Class +1" on its attack card; so did one for Polearm; one for Sword did not |
| A Hornstone Talion | Weight 3 → 3.75 in the customise dialog |
| A Mithril Sabre | Weight 2 → 1 |

World restored: 19 actors, 3,240 chat messages, time 122, paused, ZZ SW Sweep active.

**Not run live:** group proficiency from a class that grants only one of the two groups (the test character was proficient with martial weapons); Weapon Specialisation, Exemplar and Improved Critical on the Iron Fang (read through the core's functions).

## What changed

- **Iron Fang** is in both its printed groups. Its item is unchanged: the group still reads "Polearm/Spear", which TRG Prime 3.721.27 reads as a Polearm and a Spear, for proficiency, Weapon Focus, Mastery, Specialisation, Improved Critical, Weapon Exemplar and any feat or conditional keyed to either.
- **Hornstone weapons weigh 25% more and Arcanium weapons 25% less**, now that the core carries a material's weight to weapons. Nothing in the module changed for this.
- The fourth core property of 3.721.26 (`weaponArmourRending`) is approved: "Yes to the fourth core property".
- Learning a language on a Partial is left as it is: "Leave that one".

The packs are byte for byte those of 0.14.1.

## Tests

| Harness | Result |
|---|---|
| verify-block10a | 89 checks, all pass |
| mutate-block10a | 313 mutations, all caught |
| verify-block1 to 9 | 3191, 422, 94, 181, 123, 119, 76, 58, 111, 65, 72: all pass |
| mutate-block1 to 9 | 75, 194, 169, 351, 187, 115, 122, 110, 220, 98, 180: all caught |
