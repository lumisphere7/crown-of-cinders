# Playtest Feedback — v0.1.0 → v0.2.0

This document records the player's first live play session. The player spoke while reading UI text and playing; incidental reading-aloud commentary is not treated as a request. The list below captures the actionable observations.

## Implemented in v0.2.0

| Player observation / request | v0.2.0 response |
|---|---|
| Character creation should offer rerollable sample names. | Added a default fantasy name and a Reroll name button. |
| Add a difficult item that can change the character name later. | Added the rare Namewright's Seal (0.18% per defeated enemy at level 10+). |
| Current UI text and menus are too small. | Raised default interface scale to Large and added Standard / Large / Very Large options. |
| Add alternate visual themes. | Added five selectable themes and saved the chosen theme. |
| Add basic animations and menu / feedback sounds. | Added lightweight combat states, interface transitions, and synthesized click / travel / heal / notification sounds. No soundtrack yet. |
| Add a dedicated Travel tab and a fogged world map. | Added the Travel tab with six named regions, three unmapped hints, route connections, and level gates. |
| Region travel should take time, with mounts / teleport options later. | Added visible travel timers, a Marcher's Horse, and shortened travel on routes where both waystones are claimed. Full teleport crystals remain future content. |
| Add a guided introduction for new characters, but do not interrupt the current save. | Fresh characters see the Road Guide; migrated legacy characters are marked as having already seen it. It can be replayed from Update Log. |
| Basic attacks and enemy responses should not be instant. | Added timed action resolution and enemy response, plus a configurable combat pacing setting. |
| Make enemy defeats obvious. | Added a combat result card and clearer combat log / enemy vitality feedback. |
| Separate skills from basic combat commands and stop skill spam. | Split basic commands and class techniques into separate sections; added mana / cooldown states. |
| Explain confusing skills / items / enemies on hover or inspection. | Added skill / action titles, item comparison, and clickable enemy bestiary views. |
| Notifications should be larger and at the top-right. | Moved notifications to the upper-right and increased their size. |
| Death should matter more but not destroy the character. | Added a capped wound penalty and a draught loss on defeat while retaining the gold penalty and partial recovery. Added paid recovery at the Waystation. Balance remains subject to feedback. |
| Add a full equipment layout and many gear types. | Expanded from three legacy slots to ten; expanded item generation and migrated old equipment. |
| Show whether an item is better or worse than equipped gear. | Added side-by-side comparison and stat differences. |
| Show player stats on the Hunt screen and current character screen. | Added live combat stat panels to both. |
| Add “spend all” attribute points with confirmation. | Added a confirmation-protected quick allocation row on Character. |
| Make achievements rarer / clearer, with rarity classifications. | Added rarity labels and several higher-effort achievements. |
| Fix the first enemy achievement not unlocking. | Corrected the counter reference and rechecks achievements when an existing save loads. |
| Show how titles were earned. | Added title explanation tooltips on Character. |
| Add a proper Quest tab with current objectives and story direction. | Added the Quest Ledger, progress / reward / status display, and Overview next-step card. |
| Make the main story easier to follow without forcing all lore. | Added a clearer quest progression presentation and Road Guide; lore remains optional. |
| Record enemies, drops, and past discoveries. | Added bestiary sightings / defeats and enemy-specific recorded gear finds from this version forward. |
| Add an in-game update log with spoiler-free and spoiler sections. | Added the Update Log tab with spoiler-free bullet points and expandable spoiler details. |
| Preserve the character through updates. | Kept the original localStorage key and added a migration path rather than requiring a new character. |

## Partially addressed / still being expanded

- **Full world map:** The current map includes the six playable regions plus three fogged placeholders. The world beyond those nodes is not yet authored.
- **Travel mounts / teleportation:** A single horse mount and guardian waystones exist. Teleport crystals, multiple mounts, transport networks, and travel upgrades remain planned.
- **Enemy loot transparency:** The bestiary shows the current shared rarity probabilities and records items found from each creature going forward. Full individual named loot tables per enemy and region are not implemented yet.
- **More content:** Two regions were added, but the world is still only a small vertical slice compared to the intended campaign.
- **More human story / dialogue:** Quest and lore wording has started to become more specific, but there is not yet a full recurring NPC cast or long-form dialogue system.
- **Visual polish:** UI motion and combat animation are deliberately lightweight. There are no 3D models, complex character animations, or cinematic scenes.

## Deliberately deferred to later releases

- Nine large racial evolution trees and rare race-change mechanics.
- Four large class evolution trees / specializations.
- Deeper ascension that does not reset the character.
- Legendary artifacts, gear sets, affixes, and more meaningful item effects.
- More specialized currencies with real spending systems.
- Companions, recruitment, and companion progression.
- Vendors, crafting, broader city / hub features, and region-specific loot tables.
- More dungeons, factions, optional bosses, secret areas, and late-game challenges.
- A substantial main story and an endgame long enough to support the intended long-term play target.
- Native desktop packaging, if later justified.

## Save and playtest notes

The player's first-run v0.1.0 save was created in the browser at `http://127.0.0.1:8765/`. v0.2.0 deliberately uses the same storage key and local origin. New releases must preserve that continuity. The player should export a JSON backup before long sessions and use the same browser profile / local URL.
