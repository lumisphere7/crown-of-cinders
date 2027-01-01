# Changelog — Crown of Cinders

## 0.9.1
- Emblems instead of art, ten rarities with auras, healing after wins, faster victory popup, new item details, 10 starting draughts, tutorial and tab fixes.

## 0.9.0
- Victory and defeat scenes, heavy-blow parry and Ember Strike, item details with comparison, tabs unlock by level, notification close button, theme fixes, less filler text.

## 0.8.0
- Pixel maps, Seek fix, auto-combat bar, attribute reset, inventory stats and scroll, animations, wider settings, developer panel removed.

## 0.7.1
- Notification dropdown, Spend all confirmation, inventory alignment, ready counts, weapon art.

## v0.7.0 — The Waystation Update

**Date:** December 30, 2026

### Combat and encounter flow
- Made Hunt encounter-start buttons use a single capture-phase action path so the first click starts the encounter once, without relying on a second press.
- Added a 2.5-second enemy-defeat animation and a short 2.7-second transition lock before another manual encounter can begin.
- Moved the combat result banner to sit immediately above the Encounter heading.
- Added separate visual treatments for basic weapon attacks, class techniques, guarding, and potion use.
- Reworked auto-combat to use basic commands only. It can make basic attacks, guard against meaningful incoming damage, use an Ashen Draught when health is low, retreat when a fight becomes unsafe, and automatically seek another encounter after a victory.
- Aligned the guardian encounter gate with the five regional defeats shown in the interface.

### Waystation and equipment
- Added a regional NPC shop button to each Waystation. Two merchants are selected per region and offer randomized, region-appropriate equipment, materials, field supplies, and available class technique codices.
- Shop stock is saved by region and rotates daily. Purchases use gold and are added to the existing inventory/material/skill systems.
- Made vacant equipment slots clickable; their picker lists compatible owned gear and returns replaced equipment to the inventory.
- Added sixteen original, transparent equipment/item icons and replaced the generic slot glyphs in the loadout and carried-item list.

### Interface and rewards
- Added a Notification Center with recent history, unread counts, individual dismissal, and clear-all.
- Increased toast lifetime to 6.5 seconds and added a close button.
- Grouped navigation tabs into collapsible categories and added a local manager for pinning, category assignment, and reordering.
- Added additional one-time chapter bounties, a Field Commission bonus, and a dedicated Quest Ledger reward summary.
- Expanded the Travel atlas with irregular landmasses, islands, forest, marsh, ashland, mountain, road, landmark, and compass detail.
- Added four themes: Abyssal Teal, Witchlight Violet, Old Royalty, and Forgotten Parchment.
- Added subtle transparency and blur to surfaces while retaining readable contrast.

### Desktop delivery and maintenance
- Changed the launcher to open the local game in the default browser automatically; `--no-browser` remains available for terminal-only starts.
- Removed the mobile/PWA/LAN delivery path, its service worker, manifest, icons, guide, and launcher. The local server binds to loopback only.
- Preserved the `crownOfCinders.local.v1` key and fixed the base loader so all existing saved settings survive reloads.
- Changed the Chronicler's Console access code to `lumi`.
- Kept existing scripts and extension load order additive by introducing `v070.js`.

### Known limitations
- Browser autoplay restrictions still apply: the game attempts to start music at page load and retries on the first user input if the browser blocks audible autoplay.
- A real interactive browser playtest on the player's Arch Linux desktop is still required. Static checks and source-level harnesses do not prove the game is bug-free.
- Merchant pricing, bonus reward values, and the new auto-combat decision thresholds are first-pass values and need playtest feedback.

---

## v0.6.0 — The Kingdoms Update

**Date:** December 30, 2026

### Campaign and world
- Formalized the first twelve regions as **The Gloam Marches**, Kingdom I, the introductory campaign.
- Added **The Veyrath Dominion**, Kingdom II, with six regions (Sable Crossing, Gallowsreach, The Mourning Court, Sundervale, The Black Concord, and The Last Dawn).
- Added a campaign gate to Veyrath: level 112 plus defeat of Avarr, the Cinder Sovereign.
- Added six regional guardians, eighteen standard enemy templates, six lore fragments, regional descriptions, and new territory materials.
- Added a third-kingdom entry, The Crownless Expanse, as an explicitly future-only chart note with no playable content yet.
- Rebuilt the Travel presentation as a cartographic atlas with kingdom tabs, fogged markers, selected-region dossiers, enemy/guardian previews, connected-route validation, travel durations, and no immediate travel on map selection.
- Added a Kingdoms campaign page with campaign state, region visit count, power rank, and the next gate.

### Early-game balance and power scaling
- Reduced the XP threshold curve for the Gloam Marches to make the first kingdom a more efficient introduction.
- Increased first-kingdom enemy XP slightly.
- - Reduced guardian warmup requirement from five regional kills to four.
- Introduced a player-relative Kingdom II durability/damage model with more durable guardians and higher reward scale.
- Added named power ranks from Roadworn through Godslayer. Ranks are descriptive milestones, not a completed endgame ceiling.

### New progression systems
- Added Mining, Woodcutting, Foraging, and Cooking professions with separate levels and XP.
- Added three resource types per region (ore, wood, herb), material storage, tool upgrade ranks, and active timed gathering.
- Added eight cooking recipes, ingredient consumption, food storage, eating, and temporary combat buffs. Buffs tick only while the game is open.
- Added 27 racial Heritage branches: three permanent branches for each of the nine races, with three ranks and level-based unlock thresholds.
- Added two permanent level-60 specializations for each of the four classes.
- Added sixteen new high-tier class skill nodes (four per class, level 125/140/160/180).
- Added six multi-wave Delves across both kingdoms, entry seals, guardian finales, clear rewards, and equipment drops.
- Added Veyrath Sigils and Delve Seals, plus new profession-material/meal progression.
- Added eight achievements tied to kingdom completion, delves, professions, Heritage, cooking, and field tools.
- Added the Field Codex for region/enemy/guardian discovery records.

### Visual, audio, and platform
- Added sixteen original generated pixel-art PNG assets (character/enemy archetypes, landmarks, resource nodes, and forge art).
- Replaced the earlier small combat SVG silhouettes with pixel-art images for supported enemy/character archetypes.
- Added mobile-responsive UI refinements, Android safe-area support, touch-friendly controls, scrollable region cards, and compact mobile navigation.
- Added PWA manifest, app icons, service worker app-shell cache, and install prompt when the browser exposes it.
- Added `launch-mobile.sh` and LAN mode in `server.py` so a phone on the same trusted Wi-Fi can open the game served by the desktop.
- Rebound the Settings header button to the final Settings handler after all extension scripts load, preserving the live music volume slider, music arrangements, and Chronicler's Console. Added v0.6 admin controls for new currencies, materials, profession levels, Heritage ranks, and Dominion test unlocking.

### Save, documentation, and known limitations
- Retained the existing `crownOfCinders.local.v1` save key; added schema fields instead of replacing the player save.
- Added full project status, mobile guide, and current development-direction documentation.
- Added a detailed spoiler-free / spoiler-separated in-game update log entry.
- The mobile release is a responsive web/PWA app shell, **not** a native APK and not a hosted URL. HTTPS hosting is required for installable/offline PWA behavior; LAN HTTP works only while the desktop server is available on the same trusted network.
- The new combat/kingdom balance is a first pass. The build environment did not permit a full Chromium UI test and no real Samsung device test has been performed.

---

# Crown of Cinders — Changelog

## v0.5.0 — The Cartographer's Table (2026-12-30)

### Added
- Reliquary Forge: salvage spare unequipped equipment into Forge Shards, then permanently temper equipped items up to +10. Higher ranks require Crown Dust.
- Six permanent Discipline Mastery branches. Earn one point per ten character levels; Mastery improves combat and reward stats without resetting progression.
- Two Field Commissions per region: a kill-quota patrol and a guardian bounty, with once-per-region rewards.
- Three additional class-skill nodes for each of the four classes at levels 85, 100, and 115.
- Four achievements tied to the new Forge, Mastery, and Commission systems.

### Changed and fixed
- Rebound the Settings header button after all update scripts load, correcting the stale-function listener that kept later Settings additions from appearing.
- Added a Settings safeguard for music enable/disable, live volume, arrangement selection, and the Chronicler's Console entry.
- Rebuilt the travel view as a zoomed-out cartographic atlas with landmass, terrain, river, compass rose, sea labels, and more spacious region markers. Removed route-spaghetti connector presentation.
- Preserved existing region-selector hooks and the destination-preview / travel-confirmation flow.
- Preserved the original `crownOfCinders.local.v1` save key and added `masteryNodes`, `contractClaims`, `forgeShards`, `forgeShardsEarned`, and `forgeSalvaged` additively.
- Updated project documentation and the in-game update ledger.

### Known limitations
- The atlas is an SVG cartographic illustration with pixel-oriented rendering, not a fully hand-painted or tile-based pixel-art world map.
- Mastery, commissions, and Forge costs are first-pass balance values and need real-play feedback.
- The Chronicler's Console key is a convenience gate, not security against source inspection.
- Full racial evolution trees, class specializations, companions, artifact systems, deep crafting, and the intended long-form endgame remain in development.
- Static/source checks do not replace a real browser test on the player's Arch Linux system.

## v0.4.0 — The Unquiet Crown (2026-12-30)

- Added The Veilmarket (levels 71–82), Blackspire Reach (83–96), and The Cinder Throne (97–112), each with three enemies, a guardian, lore, and an epilogue chapter.
- Added three later skill nodes for each starting class at levels 40, 55, and 70.
- Added five achievements and Crown Dust as an epilogue reward currency.
- Added four local OGG soundtrack cues: exploration, combat, mystery, and quiet/rest. Adaptive/fixed arrangement modes, crossfade, live master volume, and saved volume setting.
- Added the session-keyed Chronicler's Console for character/resource/record edits, test gear, one-step undo, and save export.
- Improved pixel-block sprites and battle movement/impact animations.
- Added encounter refresh and malformed combat-log repair passes; retained save compatibility.

## v0.3.0 — The Pixel Chronicle (2026-12-30)

- Added Hollowglass Expanse, Drowned Observatory, and Ashen Meridian.
- Added pixel-forward UI, character/enemy sprites, equipment icons, map artwork, combat motion, five themes, and three interface scales.
- Added click-through tutorial, Bestiary drop catalogues, ten-slot inventory, search/sort/filter, gear comparison, and scrollable field archive.
- Added timed combat feedback, HP/mana bars, timed rest, travel destination preview/confirmation, and further class skills.

## v0.2.0 — The Roads Between (2026-12-30)

- Added dedicated travel, map fog, travel time, mounts, waystones, quest ledger, expanded gear slots, item comparison, combat pacing, UI scaling, five themes, and improved sound effects.
- Added title/achievement explanations, enemy inspection, first-kill achievement migration fix, and additional regions/content.

## v0.1.0 — Foundation (2026-12-30)

- Established the local browser RPG foundation, character creation, first combat loop, starter regions, equipment/skills, quest/lore records, save slots, and status documentation.
