# PLAYTEST FEEDBACK — v0.2.0

**Feedback source:** Player's spoken playtest while using a fresh save and the v0.2.0 build.  
**Disposition:** Actions implemented in v0.3.0 unless otherwise noted.

The player's mic briefly disconnected during part of the session, so the notes below reflect the observations that were actually received. Do not infer missing comments from this file.

## Confirmed feedback and implementation

| Player observation / request | v0.3 disposition |
|---|---|
| Theme choices only changed a few borders / colors; wanted the whole theme to feel different. | Expanded theme identity: surfaces, panel depth, text, borders, background textures, map treatment, and accents now shift much more noticeably. Five palettes remain available. |
| Tutorial should walk the player through real controls, with highlighted targets and dimmed surroundings. | Replaced first-run wall-of-text intro with a click-through spotlight guide: Hunt, encounter, attack, Character, Inventory, Skills, Travel, Quests, and Records. |
| Bestiary should reveal what the enemy can drop, exact named items, individual odds, and whether each has been found. | Added deterministic enemy-specific catalogues and exact per-item percentages, with FOUND / NOT FOUND state and counts. The Namewright's Seal is listed as a conditional special drop. |
| Remove the duplicate encounter controls on Hunt. | Removed duplicated encounter start section; the field notes and encounter-ready state no longer repeat the same controls. |
| During a timed attack, show the time visibly counting down. | Added a matching action countdown, seconds, and progress bar for the player and enemy phase. |
| Keep encounter logs beyond the current fight. | Added persistent combat archive; it now retains up to 1,000 newest entries and can be searched in a full archive modal. |
| Consider a full pivot to pixel art if it can be done well. | Started a pixel-forward art direction using local inline SVG pixel sprites, equipment icons, patterned pixel map, crisp stepped panels, and simple animations. Unique bespoke sprite art per enemy remains future work. |
| Selecting a region should display information first; travel should require a separate confirmation. | Map markers now select and show a destination dossier. Travel starts only after pressing Begin Journey. |
| Put spend-all attribute action beside the stat plus button. | Inline ALL controls were moved into the attribute action row with a confirmation prompt. |
| Inventory should work better with lots of items, sorting, filtering, and search. | Redesigned the 10-slot loadout and inventory list; added search, rarity/level/power/name/slot sorting, filters, visual icons, and equipped-stat comparisons. |
| Make learnable skills obvious. | Added READY TO LEARN styling, learn-now button labels, and a visible count of learnable nodes. |
| Show health and mana as bars, especially in combat. | Added clear HP and MP bars for both player and enemy, alongside numeric values. |
| Rest should take 2–3 seconds instead of healing instantly. | Waystation rest now shows a 2.5-second progress bar and countdown before recovery is applied. |
| Add more animations and decorative polish. | Added sprite motion, map marker glints, idle motion, loot glints, rest progress, button motion, and additional theme decoration. More animation variety remains planned. |
| Add fantasy background music with adjustable volume. | Added an original locally synthesized Web Audio fantasy/chiptune motif, on/off and volume setting. The sound is prototype-level and can be replaced with better original/licensed assets later. |
| Keep expanding the world and systems; don't only implement the feedback list. | Added three complete region data sets with enemies, guardians, lore, named loot catalogues, additional skill nodes, achievements, currencies, and expanded quests. |

## Notes for future development

- The player prefers to narrate live while playing. They do not need formal issue reports; treat spoken comments as raw observation and separate actionable asks from reading aloud or incidental commentary.
- Continue preserving the original save. The player explicitly wants the primary character to persist across versions and plans to use new save slots for early-game testing.
- Do not force the player to replay the tutorial on their existing save.
- Keep all changes modular and expand the game's content beyond the exact feature requests when doing so improves completeness and consistency.
- Do not call the project bug-free. Test each build and clearly list anything that was not verified.
