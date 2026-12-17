# Echoes of Steel 0.22.0: rulebook V1.8

17 December 2026. Branch `v18-book`. Needs TRG Prime 3.721.33 or later. No migration: the changes are to item text only. Full audit: `docs/ECHOES_OF_STEEL_V18_AUDIT.md`.

Graham, 17 December 2026: "V1.8 is authoritative", for the whole book.

- The module now reads rulebook V1.8 instead of V1.5. `tools/content/prepare-book-v18.py` prepares the book text from the .docx.
- V1.8 prints the rulings Graham had already made. 29 items now carry the printed text, with notes saying V1.8 prints the ruling. The rules data is unchanged.
- Text the module supplied or rewrote is replaced by the book's own wording, which says the same thing: the Skyrun Hauberk and Scytharis descriptions, Formation Fighter, Fortunate One, Furious Resilience, Steel Advance, Bulwark Stance, Perfect Hunter and Order of Celerity.
- The Ashrake gets its Range 80 from the book, so it is listed only once.
- Tests: every suite runs against V1.8; checks on the old printed text were re-scoped. Two Block 1 mutations that had failed to run since 0.21.1 are fixed.
