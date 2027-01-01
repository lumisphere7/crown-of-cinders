# CROWN OF CINDERS — FULL DEVELOPMENT STATUS

**Current release:** v0.7.0 — The Waystation Update  
**Release date:** December 30, 2026  
**Project type:** Private single-player dark-fantasy active/idle RPG  
**Primary desktop target:** Arch Linux / Hyprland  
**Delivery target:** Desktop browser only; Android/PWA/LAN support was removed in v0.7.0  
**Runtime:** HTML, CSS, JavaScript, SVG/PNG assets, Python 3 standard-library server  
**Save model:** Browser `localStorage` plus JSON export/import  
**Gameplay network requirement:** None. The app shell, soundtrack, and art are bundled locally.

> **This is the canonical continuity document.** A fresh development conversation should read this file, `CHANGELOG.md`, `DESIGN DOCUMENT.md`, `TESTING NOTES.md`, and the latest development-direction/playtest note before editing anything. Preserve the project as an additive, modular build. Do not start a replacement prototype. Do not change the save key without a deliberate migration and backup plan.

---

## 1. Project vision and non-negotiable direction

Crown of Cinders is a content-rich, single-player dark-fantasy RPG presented through a dense browser-game / MMORPG-inspired interface. It is primarily an active RPG with optional auto-combat and a handful of timed systems—not an unattended idle game. The player creates one protagonist, develops a race and class identity, travels through connected regions, fights manually or with limited automation, collects equipment and materials, improves professions, explores delves, and follows a substantial optional-but-visible story.

The long-term ambition is a very large game with a 100–200-hour main campaign target, significant post-story content, and a high ceiling for power progression. That target is **not achieved in v0.7.0**. The current game has a first campaign and the beginnings of a second kingdom. Future work must keep expanding meaningful content rather than treating the current region count as the full world.

Design pillars:

1. **Power fantasy with a deliberate curve.** Begin at human-scale power and make the first campaign an accessible introduction. The next kingdoms should introduce a sharp increase in enemy durability, boss mechanics, gear value, and reward scale. Later ranks can reach god-slaying territory, but avoid arbitrary multiversal nonsense.
2. **No rebirth/reset loop.** The player explicitly dislikes prestige systems that wipe or reset their character. Add permanent vertical and horizontal progression instead.
3. **Build identity.** Nine starting races with distinct permanent evolution trees; four starting classes with specializations and larger future evolution trees; stats, skills, titles, equipment, artifacts, and hidden systems.
4. **A world made of kingdoms.** The first twelve regions are one kingdom/campaign, not the whole world. Later kingdoms are large campaign gates, not simply another row of map pins.
5. **Story is substantial but never a knowledge test.** Provide an actual plot, characters, history, faction motives, and regional lore. Keep the quest path clear. The player may read optional lore, but should not need to memorize it to play.
6. **Visual density and finish.** Dark-fantasy styling, pixel-art characters/enemies/items/regions, decorative UI framing, visible combat feedback, animation, tooltips, scrollable lists, meaningful audio, and desktop-window responsive layouts. Avoid minimalism.
7. **Developer initiative.** The player is creative director and wants the developer to choose and add useful systems without asking for approval on every feature. Ask only if an implementation would contradict an established core preference.
8. **Expandable engineering.** Use data-driven registries and additive files. Prefer modular content over duplicated special cases. Preserve current saves and old data. Every release must update this document and the changelog.
9. **Local-first and active-time simulation.** The game is single-player. No accounts, multiplayer, online economy, or offline progression. Timed actions and food buffs should pause when the app is closed.

## 2. Player direction and preferences captured so far

- Dark fantasy; can become very grim, morally complicated, and unsettling, but the opening should remain readable and not relentlessly bleak.
- UI style: a rich browser/desktop RPG interface with classic fantasy/MMORPG presentation. Not minimalist.
- Pixel art is the selected art direction. The project now includes a first generated set of transparent pixel-art PNG sprites. The asset library is a starter set and still needs more unique character/enemy/item/terrain sprites over time.
- The player uses Arch Linux with Hyprland. Do not require a Windows-only `.exe`. Keep the Python launcher functioning. Native packaging can be considered later.
- Platform: the player explicitly cancelled the mobile/PWA work. Keep the project desktop-browser-only; do not restore phone navigation, PWA installation, LAN hosting, or native-app work unless asked.
- Gameplay: mostly active, with optional auto-combat and some short timed systems. No offline progress after closing the app.
- Save: autosave, unlimited/large number of local save slots through the current system, JSON export/import, preserve the existing active save.
- Audio: music and interface/combat sounds are desired. The four-track local score and saved volume/arrangement controls remain. v0.7 attempts music at page startup and retries on first input if browser autoplay policy blocks it.
- Race and class: nine starting races, four starting classes. Race evolution branches should be broad. Class specialization should lead to larger future class evolution trees.
- Power: large numbers, scientific notation when needed, named tiers, rare items, high-end bosses, and permanent progression. Early numbers remain controlled; the power curve should ramp in Kingdom II.
- The user provides live spoken commentary when able. Some speech is reading UI text or incidental thoughts. Convert actionable points into changes; do not treat every spoken sentence as a required feature.

## 3. Release status at a glance

### v0.7.0 now includes

- **Combat pacing:** single-press encounter start, visible enemy defeat animation, a 2.7-second transition lock, result-banner relocation, and separate animation cues for basic attacks and class techniques.
- **Auto-combat:** automatically seeks the next encounter after victory; decision logic uses basic attack, guard, Ashen Draughts, and a low-health retreat. It does not use class techniques.
- **Regional shops:** two randomized NPC merchants at the Waystation in each region. Daily stock includes region-level equipment, correct local materials, supplies, and eligible class technique codices. Stock and sales persist.
- **Equipment handling:** every empty loadout tile has a plus button that opens a compatible-item picker. A sixteen-icon transparent PNG set replaces shared/generic equipment glyphs in the loadout and inventory rows.
- **Notifications:** recent notification history, unread count, individual dismissal, clear-all, and 6.5-second dismissible toasts.
- **Navigation:** collapsible Journey, Character, Fieldcraft, and Archive categories. A local tab manager supports pinning to Quick Access, category assignment, and custom order.
- **Quest incentives:** newly completed chapter quests and Field Commissions receive additional one-time bounties. The Quest Ledger shows the additional gold/XP/Ash reward schedule.
- **Travel visuals:** more irregular landforms, island groups, roads, ridges, forest, marsh, ashland, landmarks, and compass details.
- **Presentation:** four new themes (Abyssal Teal, Witchlight Violet, Old Royalty, Forgotten Parchment), translucent glass surfaces, and separate combat-action motion.
- **Desktop launcher:** starts a local loopback-only server and opens the game automatically. `--no-browser` is available for manual starts.
- **Save compatibility:** the original save key is retained and the loader now preserves all existing saved app settings, not only the legacy sound flag.
- **Mobile scope:** Android/PWA/LAN features, install prompt, app manifest, service worker, mobile launcher, guide, and app icons have been removed as requested.

### v0.6.0 now includes

- **Kingdom framework:** the twelve original regions are grouped into the Gloam Marches (Kingdom I). The Veyrath Dominion is Kingdom II with six new regions, each with three regular enemies and one guardian. A third kingdom is named as a future chart entry but has no playable regions yet.
- **Kingdom gate:** Veyrath requires level 112 and defeat of Avarr, the Cinder Sovereign, at the Cinder Throne. The Dominion regions then progress by level and previous guardian completion.
- **Early-campaign pacing pass:** reduced the XP requirement curve through the first kingdom, increased first-kingdom enemy XP slightly, reduced the regional guardian warmup requirement from five defeats to four.
- **Kingdoms page:** campaign overview, region completion, current power rank, and gate requirements.
- **Redesigned Travel atlas:** larger cartographic map surfaces, region selection before travel, destination dossier, threats/guardian preview, fog-of-war states, connected travel routes, travel duration, mount discount, and waystone discount. Selecting a region does not immediately travel.
- **Four professions:** Mining, Woodcutting, Foraging, and Cooking. Each has independent levels and XP. Gathering is a short active channel that resolves while the game is open, not offline production.
- **Regional materials:** three region-specific material families per current region (ore, wood, herb). Materials are stored separately from gear inventory.
- **Field tools:** Mining/woodcutting/foraging tool ranks 0–5, improved by gold and current-region materials.
- **Cooking:** eight recipes, ingredient requirements, meal inventory, eating, temporary buffs, and an active-time buff timer.
- **Racial Heritage:** three permanent evolution branches for each of the nine races (27 branches). Heritage points are earned every twelve character levels; branch rank thresholds are levels 12, 36, and 72. No race transformation or forced race change.
- **Class specializations:** two specializations per starting class, unlocked at level 60. The choice is permanent in this release. Eight specialization choices total.
- **Higher-tier class skills:** four additional class skill nodes per class at levels 125, 140, 160, and 180 (sixteen nodes total). Passive effects are applied in derived stats.
- **Six Delves:** three to six combat waves, a guardian finale, Delve Seal costs, completion records, reward bundles, and equipment rewards. Delves exist across both kingdoms.
- **Field Codex:** region, enemy, guardian, and discovery overview.
- **New currencies:** Delve Seals and Veyrath Sigils, in addition to previous gold/Ash/marks/shards/Crown Dust.
- **Additional achievements:** kingdom entry, Dominion guardian/ending, delve completions, cooking, professions, heritage, and tool progression.
- **Pixel-art integration:** sixteen original generated transparent PNG assets for character/enemy archetypes, landmarks, resource nodes, and the Reliquary Forge. Combat sprites now use image assets where an archetype matches.
- **Desktop-only delivery:** the local server binds to loopback and the launch scripts open the game in the default desktop browser. Mobile/PWA/LAN support files were removed in v0.7.0.
- **Settings binding repair:** v0.6 rebinds the header Settings button after the final Settings wrapper is installed, keeping the music controls and Chronicler's Console accessible through the final menu.
- **Documentation:** canonical status, changelog, testing notes, design document, and versioned direction handoff.

### Systems already implemented in earlier releases and retained

- Character creator: nine races and four classes.
- Character profile, stats, Strength/Intellect/Vitality/Agility, derived stats, level/XP/attribute points/skill points.
- Class skill trees with active and passive abilities, mana costs, cooldowns, and optional auto-combat.
- Ten gear slots, six rarity tiers (common through mythic), compare/equip/sell/salvage, sorting, filtering, and inventory history.
- Regional hunting, encounter selection, guardians, enemy-specific drop catalogs, Bestiary records, and loot finds.
- Main quest ledger, regional epilogue chapters, optional Journal/Lore, titles, achievements, history, records, and combat archive.
- Rest/consumables, gold loss after defeat, wounds/recovery, retreat, visible health/mana, timed combat actions and sound effects.
- Local soundtrack with four OGG tracks: exploration, battle, mystery, and quiet/rest. Volume, enable/disable, and arrangement settings.
- UI themes, size settings, combat pacing, persistent settings, local save slots, import/export, and autosave.
- Reliquary Forge, equipment tempering, Forge Shards, Crown Dust, permanent Discipline Mastery, and Field Commissions.
- Chronicler's Console / local developer panel with key, character/resource editing, skills/regions/records unlock, test gear, and backup export.

## 4. Campaign structure and region registry

### Kingdom I — The Gloam Marches (introductory campaign, levels 1–112)

These twelve existing regions are the first kingdom, not the complete game world:

1. Greyfen Road
2. The Drowned Chapel
3. Blackroot Hollow
4. Cinderwatch Ruins
5. Ashen Basilica
6. Crownfall Keep
7. Hollowglass Expanse
8. The Drowned Observatory
9. Ashen Meridian
10. The Veilmarket
11. Blackspire Reach
12. The Cinder Throne

The first kingdom introduces combat, equipment, rarity, travel, class abilities, quests, guardian fights, death penalties, the Forge, and the other general systems. v0.6 reduces some early progression friction, but the entire Gloam story and level curve is still a work in progress. Do not claim the first kingdom is perfectly balanced.

### Kingdom II — The Veyrath Dominion (levels 112–200)

The Dominion is a distinct higher-power campaign. Gate: level 112 and the Cinder Throne guardian Avarr defeated.

1. Sable Crossing — levels 112–124; Guardian: Gatewarden Rhun.
2. Gallowsreach — levels 125–139; Guardian: The Bailiff of Nine Chains.
3. The Mourning Court — levels 140–153; Guardian: Duchess Maereth, the Unmourned.
4. Sundervale — levels 154–167; Guardian: The Valley That Walks.
5. The Black Concord — levels 168–183; Guardian: The Concordant Marshal.
6. The Last Dawn — levels 184–200; Guardian: Caer Vey, Keeper of the First Oath.

Every Dominion region currently contains three standard enemy templates, a unique regional guardian, a narrative description, a lore fragment, and its own ore/wood/herb material set. Enemy HP and damage are scaled relative to the player's derived attack/HP/defense plus regional template values. This is the first pass at the higher-tier power curve and requires future live balance checks.

### Kingdom III — The Crownless Expanse (future)

The kingdom name and broad concept are intentionally present in the Kingdoms page, but there are no playable regions, encounters, or rewards yet. Do not fabricate content or display it as released until implemented.

## 5. Core systems and design details

### Combat

- Turn-based encounters with basic attack, active class technique, guard, consumables, retreat, and optional auto-combat.
- Timed action sequence and combat progress display from earlier releases.
- Standard enemies, regional guardians, and Delve guardian finales.
- New Kingdom II combat uses player-relative HP/damage formulas; boss durability is significantly above normal enemy durability.
- Preserve the action-name repair from v0.4 that prevents `undefined deals`/`null deals` messages.
- Future: more distinct boss phases, telegraphed attacks, status effects, enemy skills, and different enemy behaviors rather than only larger numbers.

### Equipment and item economy

- Ten gear slots: weapon, helm, chest, gloves, legs, boots, amulet, ring1, ring2, relic.
- Rarity: common, uncommon, rare, epic, legendary, mythic.
- Item stats are data-driven; drops are enemy-specific through deterministic catalog entries. The Bestiary can show possible drops and discovered finds.
- Forge Shards, tempering ranks, and Crown Dust already exist.
- New professions add materials and food items, rather than making all drops equipment.
- Future: named unique artifacts, item set bonuses, affixes, sockets, runes, crafting equipment, transmutation, and more visually distinct item art.

### Professions

- Mining: ores and mineral materials.
- Woodcutting: woods, roots, and timber.
- Foraging: herbs and unusual regional plants.
- Cooking: crafts meals from region materials; meals provide short, active-time stat buffs.
- Every region has three resource node families. Materials are kept in `player.materials`.
- Professions have levels/XP and field tools have ranks 0–5.
- The channel timer only runs while the page is open. It is cleared on load so an interrupted gather does not complete while the app is closed.
- Future: fishing, potion alchemy, crafting specializations, resource processing, rare nodes, gathering events, marketless solo economy sinks, and profession mastery trees.

### Racial Heritage

- Each of the nine races has three unique branches (27 total) with up to three ranks each.
- Points are computed as `floor(characterLevel / 12) - pointsSpent`.
- Branch rank requirements: 12, 36, and 72.
- Heritage is permanent, additive, and does not change the chosen race.
- Future: deeper race evolutions, advanced racial forms as permanent lineage unlocks (not temporary transformations), race-specific quests, and rare name/race-changing items where appropriate.

### Class specialization and skill trees

- Four classes: Vanguard, Arcanist, Reaver, Warden.
- Two permanent specialization paths per class, offered at level 60.
- Four added Kingdom II class skill nodes per class at levels 125, 140, 160, 180.
- Future: larger class evolution trees, capstone branches, build-defining passives, alternate skill interactions, and advanced techniques.

### Delves

- Six current Delves: Bell-Vault, Root-Hollow, Glass Archive, Underkeep of Names, Dominion Crucible, Sixfold Sanctum.
- Each is a short run with multiple waves, a final guardian, and a reward bundle.
- Delve Seal currency is earned from guardian victories and Delve completion.
- Defeat ends the run; abandoning the Delve returns to the entry zone and does not refund the seal.
- Future: deeper floors, rotating modifiers, hidden challenge rooms, optional difficulty tiers, boss rematches, and unique relic collections.

### Story and lore

- The original Gloam Marches story and lore remains retained.
- Veyrath includes six chapter hooks, six lore fragments, regional story objectives, and a kingdom gate. The written material is intentionally optional; the quest ledger surfaces practical objectives.
- Avoid generic AI-sounding prose. Use concrete sensory details, specific motives, subtext, human-scale stakes, consistent character voices, and cause/effect between chapters.
- Future: named recurring NPCs, companions with personal arcs, faction relationships, optional story branches, and more dialogue.

## 6. Desktop-only delivery

The project is intentionally desktop-browser-only from v0.7.0 onward. The Android/PWA/LAN path was removed at the creative director's request. Do not add phone-specific navigation, install prompts, app manifests, service workers, LAN binding, or native mobile packaging unless explicitly requested again.

Run `./launch.sh` from the project directory. The launcher starts a local Python server bound to `127.0.0.1` and opens the game at `http://127.0.0.1:8765/`. Use `./launch.sh --no-browser` to suppress automatic browser opening. Keep the terminal open while playing and stop the process with Ctrl+C.

The game remains a local single-player browser app. No remote server or internet connection is required for normal play. A browser may still block audible autoplay; v0.7 attempts the soundtrack at page load and retries after the first pointer or keyboard input.

## 7. Runtime architecture and file guide

The game is a static client-side web application served by `server.py` using Python's standard library. No npm build, game engine, cloud API, or database is required.

### Script load order

1. `game.js` — base player model, combat, inventory, save/load, UI, base regions.
2. `expansion.js` — travel/quest extensions, expanded item generation, timed actions, persistence migrations.
3. `v030.js` — pixel UI, Bestiary, drop catalog, combat archive, quest updates, intro tutorial and map-related UI.
4. `v040.js` — sound/music controls, admin console, later region improvements and settings.
5. `v050.js` — Cartographer map, Forge, mastery, field commissions, final Settings controls.
6. `v060.js` — Kingdoms, Veyrath data, professions, recipes, Heritage, specializations, Delves, Codex, and final Settings handler binding.
7. `v070.js` — combat pacing/automation, regional shops, inventory UI, Notification Center, navigation manager, quest rewards, themes, and map refinements.

### Important files

- `index.html` — shell and script order.
- `styles.css` — visual styling, desktop-window responsive breakpoints, themes, and the new translucent interface surfaces.
- `game.js` — base state, combat, save/load, items, regions.
- `expansion.js` — travel, quests, item-generation and legacy migration layers.
- `v030.js` / `v040.js` / `v050.js` — incremental extension layers.
- `v060.js` — current Kingdom and system expansion layer.
- `server.py` — loopback-only local static server with automatic browser opening.
- `launch.sh` — private desktop local launcher.
- `assets/audio/` — four local OGG tracks and provenance.
- `assets/sprites/` — sixteen generated pixel-art PNG sprites.
- `READ ME - FULL DEVELOPMENT STATUS.md` — this canonical handoff.
- `CHANGELOG.md`, `DESIGN DOCUMENT.md`, `TESTING NOTES.md`, and the v0.7.0 direction note — support docs.

### Save and settings

The existing storage key is unchanged:

`crownOfCinders.local.v1`

`saveApp()` stores the app object and active player in browser localStorage. New systems add fields to the existing player object. v0.7.0 retains the `crownOfCinders.local.v1` key, preserves all existing settings during `loadApp()`, and adds fields for notification history, navigation preferences, regional shop stock, and one-time quest/commission bounties.

Always export a JSON backup before a release update, developer-console experiment, browser cleanup, or device transfer. ZIP files do not contain localStorage saves.

## 8. Chronicler's Console / developer panel

The panel is intended for private local testing and remains in Settings. It can edit character values and progression, grant resources/points, unlock regions/skills/records, create test equipment, restore, undo the most recent console action in the current session, and export a save backup.

The v0.6.0 extension adds currency grants, material grants, profession-level controls, Heritage-rank controls, and a one-click Veyrath unlock/test mode. The v0.7.0 local access code is `lumi`. This is a client-side convenience lock, not strong security; anyone with the source can inspect the browser code.

## 9. How to launch

### Desktop (Arch Linux / Hyprland)

```bash
./launch.sh
```

The local server opens `http://127.0.0.1:8765/` in the default browser. Keep the terminal open during play and stop the server with `Ctrl+C`. Use `./launch.sh --no-browser` to start without opening a browser.

Python 3 is required. No game engine or npm install is required.

## 10. Testing status for v0.7.0

Checks performed for this release:
- JavaScript syntax checks for all seven script layers (`game.js` through `v070.js`).
- Python syntax compilation for `server.py`.
- Static release checks for script order, existing save key, icon counts, and removed PWA/mobile deliverables.
- Local HTTP checks for the app shell, styles, versioned scripts, equipment art, sprite art, and soundtrack.
- Save-loader source review confirming that all prior settings are preserved alongside existing slots.
- Source-level review of encounter flow, guardian unlock count, auto-combat commands, shop inventory transactions, reward claims, notification persistence, and navigation preferences.
- ZIP archive integrity test.

Not completed:
- Full interactive browser playtest in Chromium on the player's Arch Linux desktop.
- Multi-hour gameplay and economy balancing.
- Automated browser click-through for every page, combat, shop, and inventory interaction. Static checks do not prove that the project is bug-free.

## 11. Known limitations and unverified areas

1. **Browser autoplay:** audible autoplay can be blocked until a user gesture; v0.7 attempts startup and retries on first input.
2. **Save portability:** localStorage is browser-profile-specific. Use JSON export/import when moving the save to another browser profile.
4. **Balance:** Kingdom II's player-relative HP/damage and reward curves are first-pass values. Real playtests and controlled simulations are still needed.
5. **Content scope:** Kingdom II exists, but Kingdom III and the large endgame do not. The 100–200-hour target remains future work.
6. **Pixel art:** sixteen generated sprite assets improve combat and system pages. This is a starter library, not a fully hand-animated art set. More original frames, equipment icons, map tiles, and unique enemy silhouettes are needed.
7. **Animations:** actions have visual feedback, but a complete frame-by-frame animation system is still planned.
8. **Sound:** the current four bundled tracks are soundfont-rendered original arrangements; they are not commissioned studio tracks. Existing UI/combat audio remains simple and should be expanded carefully.
9. **Admin console:** local-only convenience gate, not secure authentication.
10. **Automated UI:** no full real-browser regression suite is bundled. Use the documented checks and add repeatable browser tests in future development if the environment permits.

## 12. Next development priorities

Suggested next major milestones (order may change as systems expand):

- Make the campaign/chapter quest system more cohesive and add recurring NPCs and companion introductions.
- Add companion recruitment, roles, equipment, abilities, loyalty, and personal quests.
- Add a relic/artifact collection and multi-slot build system with unique effects and set interactions.
- Expand the four class specializations into substantial class evolution trees.
- Deepen all nine racial trees beyond the first 3×3 starter branches.
- Add potion brewing, fishing, material refining, higher-tier crafting, and resource events.
- Add more boss phases, attack telegraphs, ailments, debuffs, and counterplay.
- Add additional Kingdom II optional regions, dungeons, rare hunting targets, and late-game systems.
- Add Kingdom III only when its identity, gate, and progression loop are developed.
- Increase art coverage: unique regional tiles, monsters, equipment, UI ornaments, animations, icons, and map details.
- Rebalance the full level curve, item inflation, gold/shard/sigil sinks, and skill point cadence with logged test builds.

## 13. Instructions for the next development conversation

1. Read this file first. Then read the changelog, design document, testing notes, and latest development-direction/feedback file.
2. Start from the latest ZIP source, not an older project snapshot.
3. Preserve `crownOfCinders.local.v1` and keep save migration additive.
4. Do not remove the original twelve regions; they are Kingdom I, the Gloam Marches.
5. Keep Veyrath as a separate Kingdom II campaign behind Avarr plus level 112.
6. Preserve no-rebirth/no-offline-progress design.
7. Continue the pixel-art direction and desktop interface polish; do not restore mobile packaging unless requested.
8. Keep the Settings volume control and Chronicler's Console visible and bound to the final settings handler.
9. Every release must include the entire project folder in a ZIP, update this exact file, add a changelog section, add testing notes, and list known limitations honestly.
10. Take initiative. The player wants broad, high-quality, content-rich updates and does not want to approve every small feature.

---

**End of canonical status — v0.7.0.**
