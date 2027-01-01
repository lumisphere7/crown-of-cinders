# Playtest Feedback — v0.3.0 → v0.4.0

**Source:** Player's live microphone narration while testing v0.3.0.  
**Purpose:** Record actionable feedback separately from incidental read-aloud commentary.  
**Implementation target:** v0.4.0 — The Unquiet Crown.

## Positive feedback to preserve

- The player liked the new visual themes and described the larger theme differences as a strong improvement.
- The new inventory layout and buttons were well received.
- The Bestiary/drop visibility was appreciated.
- The combat UI redesign and overall interface treatment were liked.
- The game should keep automatic saving for character state, supplies, settings, and progression.

## Actionable feedback and implementation map

| Player observation / request | v0.4.0 response | Status / caveat |
|---|---|---|
| Music is too repetitive; wants a better fantasy soundtrack. | Replaced the short repeating Web Audio motif with four longer local OGG cues for exploration, battle, mystery, and quiet moments. | Added. Soundfont-rendered prototype arrangements, not studio recordings. |
| Music volume setting did not change volume. | Added a live master-volume slider; the setting is saved on change. | Added; player should verify in browser. |
| A truly professionally produced track would be ideal; internet is acceptable. | Current build remains self-contained/offline and bundles new longer OGG arrangements. | Partially addressed. No professionally commissioned or downloaded commercial track is included. Keep offline functionality; later replace only with a compatible licensed pack if desired. |
| Map became crowded and connector lines were visually glitchy. | Redrew the base map art and removed connector lines. | Added; player should verify different themes and UI scales. |
| Achievement and chronicle-history lists need scrolling. | Added independent constrained scrolling surfaces for those lists. | Added. |
| Wants a key-gated personal admin panel at the bottom of Settings. | Added Chronicler's Console with character/stat/resource editor, unlock helpers, test item creator, restore, undo, and save export. | Added. The access gate is only a convenience lock because client-side code is inspectable. |
| Pixel art is currently underwhelming; asks for much more. | Enlarged and repainted pixel sprite archetypes to 24×24 block compositions, expanded map art, and added more battle movement / impact states. | Partially addressed; individual enemy/race sprites and bespoke frame sheets remain a future art phase. |
| Encounter button starts a fight but screen doesn't update until switching tabs. | Capture-phase handler calls the canonical encounter function and refreshes the UI in the next frame. | Fixed by source. Must be confirmed in player browser. |
| Combat log prints `undefined deals`. | Skill action gets a safe action label; missing names are replaced; old saved log/archive entries are repaired on render. | Fixed by source. |
| Keep expanding content and improve combat. | Added three regions, twelve combatants, epilogue quests, achievements, and class skill nodes through level 70; strengthened combat animations and added later-region music switching. | Added in this release; long-form class/race trees remain future work. |

## Non-actionable / incidental commentary

- The player browsed map, inventory, and settings pages and read labels aloud. These are treated as exploratory playtest observations, not separate change requests unless recorded above.
- No other specific reproducible bug was reported in this recording.

## Player verification still needed

1. Confirm the four soundtrack cues switch in the expected scenes.
2. Adjust the music volume while audio is playing and verify the change is immediate and survives reopening Settings / restarting the game.
3. Check that map connector lines no longer clutter the map and that all 12 nodes remain selectable/visible according to unlock rules.
4. Confirm achievement and history lists scroll inside their own panels.
5. Unlock the Chronicler's Console with the key from the v0.4.0 release response; test one harmless edit, Undo, and Export Backup.
6. Start an encounter and confirm the enemy appears immediately without changing tabs.
7. Use a class skill and confirm its log line has a real skill name rather than `undefined`.
8. Close/reopen the game and confirm character, gear, supplies, settings, and currency persist.
9. Check pixel sprite readability at Large and Very Large UI scale.
