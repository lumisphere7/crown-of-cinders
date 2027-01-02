# Changelog — Crown of Cinders

## 0.9.5 — The Sovereign Atlas Update
- **Brand-new custom pixel-art travel maps:** Replaced both world maps with richly detailed, custom dark-fantasy pixel-art illustrations matching **The Gloam Marches** (fenlands, drowned chapel spire, blackroot woods, lantern roads, mossy watchtower, ash peaks) and **The Veyrath Dominion** (iron-chain docks, monolith plateau, mourning citadel, molten magma canyon, obsidian fortress, dawn ridge). Replaced the outdated *"The world is not finished"* Travel footnote.
- **Kingdom Mount Stable (6 unlockable mounts):** Added 3 mounts in **The Gloam Marches** (*Marcher's Horse*, *Lantern Strider*, *Ashen Courser*) and 3 in **The Veyrath Dominion** (*Sable Charger*, *Mourning Wyrmling*, *Dawnbreaker Stag*), scaling travel speed up to **65% faster**. Inter-kingdom sea crossings now take **3.5× longer** than regional roads.
- **Berserk escalating rarity auras:** Upgraded higher tiers dramatically with spinning multi-color conic borders, pulsing halos, shimmer, and blazing animated names on **Prismatic**, **Ancient**, **Divine**, **Immortal**, and overflowing supernova **Cataclysm** artifacts.
- **Title color variety & clearing Wayfarer:** Added distinct colors and difficulty-scaled animated auras for every title (culminating in *Godslayer* and *Architect of Cinders*), plus a **`None (Clear Title)`** option so *Wayfarer* can be removed cleanly from the profile and topbar badge.
- **Rich semantic color variety across all 9 themes:** Added harmonious per-system accent tokens (Shops, Shrines/Events, Skills/Delves, Elites/Danger, Unlocks/New, Professions/Forge) so important actions and tabs pop visually without breaking any theme.
- **Massive tier-to-tier scaling & Sovereign Set Bonus:** Exponentially widened `COC_BALANCE.rarityScale` so every rarity tier leaps ahead of the previous one (**Cataclysm** stats reach the **millions** at endgame). Equipping **4 / 6 / 8** Divine+ pieces grants stacking **Sovereign Set** bonuses (up to `+55% ATK/MAG`, `+25% HP`).
- **Inventory overhaul:** Fixed rarity sorting to true 10-tier descending order (**Cataclysm → Common**), stacked identical unequipped items into one row with a **`×N`** badge, and added exact **Sell Value** and **Salvage Shards** inside Item Details.
- **Hunt Techniques & Spells revamp:** Converted the skill buttons into a compact scrolling list with a **live search bar** and unlimited **Pin / Unpin** buttons right inside each skill (pinned skills always stay at the top).
- **Field Archive, Enemy Drops & Tutorial fixes:** Raised the Field Archive cap from **1,000 → 5,000** entries with a confirmed **Clear All** button; replaced old icons in Enemy Drop inspection modals with crisp inline SVG sigils and rarity aura frames; reduced Tutorial backdrop dimming from stacked ~94% to a gentle ~38% while keeping the target button bright and clickable.
- **Chronicle Code expansion:** Now properly unlocks **The Veyrath Dominion** (`veyrethOpen` + guardian flags), all **6 mounts**, prestige titles, and an expanded **11-piece Cataclysm/Immortal/Divine endgame kit** with million-scale stats.

## 0.9.4
- **Lifesteal rebalance:** Lowered base and extended Lifesteal caps to **25%**, capped per-hit lifesteal healing at **12% of max HP**, and tuned passive/bloodline lifesteal bonuses (**2%–4%**) so sustain complements defense and healing instead of trivializing encounters.
- **Clear mechanical descriptions on all 68 skills:** Every Active and Passive skill (including previously flavor-only skills such as *Night Dividend*) now displays exact damage scaling, damage type, mana cost, cooldown, status effects, passive stat bonuses, and proc triggers inside a highlighted mechanical readout.
- **Theme compatibility under Design Variation 1:** Scoped the obsidian ambient backdrop strictly to the default **Ember** theme and switched accent borders/highlights to CSS variables (`color-mix(in srgb, var(--gold) ...)`) so all **9 themes** (`ember`, `midnight`, `verdant`, `bloodmoon`, `frost`, `abyss`, `witchlight`, `royal`, `sepia`) render their true palettes cleanly.
- **Combo Chain & Floating Combat Numbers:** Consecutive offensive actions build a **Combo Chain** (`×1.00` up to `×1.50` at 10 hits; breaks on an unparried heavy blow), accompanied by crisp floating damage/heal/crit/status numbers and subtle impact shake (respecting `prefers-reduced-motion`).
- **Status Effects & Enemy Weaknesses:** Added **Bleed**, **Burn**, **Sunder**, and **Rooted** combat statuses along with **Enemy Archetype Weaknesses** (`+20%` damage) surfaced clearly on encounter cards.
- **Elite Champions:** 22% chance on regular encounters to face an Elite Champion bearing one of 6 affixes (**Vampiric**, **Armored**, **Frenzied**, **Arcane-Touched**, **Relentless**, **Gilded**), rewarding **+65% XP** and **+80%–140% Gold**.
- **Skill Mastery Ranks (`I`–`V`) & Bestiary Kill Mastery (`I`–`III`):** Repeated skill casts advance mastery (`+10%` damage per rank, mana cost reductions at Ranks III/V). Defeating `5 / 15 / 30` of an enemy unlocks permanent Bestiary damage bonuses (`+4% / +8% / +12%`).
- **Roadside Shrines & Campfire Events:** Non-auto victories have a 30% chance to trigger one of 6 interactive roadside encounters granting temporary **Shrine Blessings** tracked in an active buffs strip on Overview and Hunt.
- **Inventory QoL:** Added per-item **Lock / Locked** toggles (blocking Sell/Salvage), **Equip Best Upgrades**, and safe bulk **Sell Common / Uncommon** confirmed via an in-game modal.
- **Settings & Documentation Cleanup:** Added a **Chronicle Code** redemption input inside Settings and removed 9 obsolete historical playtest/status/direction markdown files from the repository root.

## 0.9.3
- **Default UI scale & tutorial spotlight:** Default interface size is now **Standard (`1.0`)**. Fixed tutorial spotlight coordinate math under `body { zoom }` so Hunt, Seek Encounter, and Basic Attack highlight accurately at all UI scales.
- **Inline SVG dark-fantasy sigils:** Removed all emojis from equipment items, player, enemies, combat buttons, and victory/defeat/unlock emblems and replaced them with crisp geometric inline SVG sigils using theme colors.
- **Upgraded 10-tier rarity auras:** Layered radial halos, refined borders, subtle shimmer/sheen on Legendary+ tiers, and color-matched item headers across Carried Items, Equipped Tiles, and Item Details.
- **Carried Items & Currency Ledger:** Centered item icons cleanly inside `.pixel-icon-wrap`, kept Carried Items as a self-contained scrolling list, hid zero-value stats with clean labels, and fixed `FORGE SHARDS` rendering as its own card in `.currency-ledger`.
- **Wide 2-column Settings menu:** Restored a clean, responsive two-column CSS Grid layout with the header above both columns, minimal dividers, wrapped action buttons, and no overflow at `1280×712`.
- **Header, toasts & popups:** Restored top-right toast notifications (`z-index: 45`, below modals), centered the Settings gear and Notification bell icons, added a centered topbar identity badge (`Name · Lv · Title`), and replaced browser `confirm()` dialogs on Forge Salvage and Save Slot Delete with in-game confirmation modals (`window.cocConfirm`).
- **Instant Exit Auto-Combat & Retreat:** Upgraded the floating auto-combat bar (positioned cleanly below the topbar) with **Stop Auto** and **Retreat** controls, cancelled pending combat timers on disengage, and kept Hunt Retreat always enabled.
- **New combat stats, proc passives & bloodlines:** Added **Lifesteal**, **Counter (1.5× riposte)**, **Armor Pierce**, **Reflect (thorns)**, **Mana Leech**, and **Echo Strike** across gear, item details, Character, and Inventory. Passive skills now grant real combat procs, active skills scale harder (`×1.2`–`×1.6`), and bloodline absorption bonuses are significantly stronger.

## 0.9.2
- **Classless Wayfarer:** Removed starting class choice and class locks; all techniques/spells, weapons, and Combat Doctrines (Lv 60) are available to every character, and staffs/wands scale with Magic. Legacy saves migrate automatically to Wayfarer.
- **Bloodline Evolution Tree:** Everyone starts Human; unlock then absorb the eight non-Human bloodlines for permanent stacking bonuses while evolving ancestral branches across unlocked bloodlines.
- **Scaling & Balance (P1):** Added shared `COC_BALANCE` curves in `game.js` for K1, K2, and scaffolded K3–K10. Removed Veyrath player-relative rubber-banding, fixed the K1→K2 XP cliff, softened the Greyfen→Drowned Chapel damage spike, and unified heavy-blow/post-win healing parameters.
- **Local file saves:** Added `GET/POST /api/save` in `server.js` writing atomically to `data/save.json`, with `localStorage` fallback and JSON export/import preserved.
- **P0 UI & Visual fixes:** Deduplicated header Sigils (`C. SIGILS` / `V. SIGILS`), fixed Settings modal horizontal overflow, fixed Notification Center right-edge clipping, capped stacked toasts below modals, rebuilt `Forgotten Parchment` (`sepia`) as a true high-contrast light parchment theme, fixed pre-creation sidebar leak, fixed `Customize Tabs` labels/arrows, synced `Update Log` versioning to `0.9.2`, adjusted Travel map pin/label offsets, fixed Journal undiscovered region names, fixed `a/an` grammar, hid sealed Dominion spoilers in Quest Ledger, and swapped jarring combat emojis (`🕯️`, `⚔️`).
- **Cleanup:** Removed remaining dead Chronicler Console hooks and styles, aligned delve rarity caps, removed dead SVG code after `atlasSvg()` return, and updated `launch.bat`, `launch.sh`, and `tools/check_release.sh` for Node.js `server.js` and `v0.9.2`.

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
