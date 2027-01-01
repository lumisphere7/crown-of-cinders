# CROWN OF CINDERS — DESIGN DOCUMENT

**Version:** 0.4.0 implementation baseline + living long-range design  
**Status:** Living design document. Update alongside implementation.

## Current implementation snapshot — v0.6.0

The current playable build is a locally hosted browser game with a pixel-forward dark-fantasy interface. It includes twelve named regions, nine starting races, four starting classes, later skill nodes through level 70, ten equipment slots, enemy-specific named drop catalogues, a Bestiary, a selectable/fogged world map with confirmed travel, timed turn-based combat, persistent searchable field records, a main/epilogue quest ledger, inventory search/sort/filter, a click-through first-run tutorial, five visual themes, UI scaling, four bundled local OGG soundtrack cues, local sound effects, autosave, and the Chronicler's Console developer panel. Three new v0.4 regions extend the current level curve through 112.

The v0.4 map has had connector lines removed to reduce visual clutter. Its four-track soundtrack is a sample-rendered original arrangement set, not a commissioned studio score. It includes a real persistent music-volume control and adaptive / fixed track selection. Pixel character/enemy figures are still archetype-based compositions rather than a bespoke sprite for every creature.

This remains a growing early-development foundation, not the full scope target. The full racial evolution trees, class specializations, companion systems, ascension, extensive handcrafted quests, crafting, town services, and the 100–200-hour main-story aspiration remain future work unless a release note explicitly marks them implemented.

## 1. High concept

A single-player dark-fantasy RPG with an MMORPG-style interface, deliberate build-crafting, active-first combat, optional combat automation, deep character progression, rare equipment, optional story lore, and a long endgame. The player begins as a relatively ordinary adventurer in a hostile borderland and eventually grows into a force capable of challenging gods.

The central design tension is **fast-feeling growth inside a long progression ladder**. Early rewards should arrive often enough to create momentum. Later milestones should become increasingly meaningful, with endgame power requiring deliberate preparation rather than simply waiting.

## 2. Core pillars

1. **Build identity:** Race, class, attributes, skills, equipment, titles, and future evolutions should make the character feel distinct.
2. **Power with texture:** Larger numbers are satisfying, but named ranks, boss mechanics, and gear identity give those numbers context.
3. **Active-first idle RPG:** Manual decisions should matter. Automation is a convenience option in selected loops, not a substitute for the game.
4. **Content density:** Regions, quests, enemies, equipment, achievements, secrets, and optional lore should create multiple simultaneous goals.
5. **Expandable systems:** New races, enemies, items, zones, and skill branches should be data-driven where possible.
6. **Local ownership:** Offline, local saves, unlimited slots, backup/export, no service dependency.

## 3. Player experience loop

**Prepare → Explore → Encounter → Make tactical choices → Win / retreat / fall → Earn rewards → Improve build → Unlock a new challenge.**

Longer loops layer over this: quest lines provide short- and medium-term goals; levels and attributes create steady growth; gear drops provide spikes and build direction; skill trees create strategic progression; race / class evolutions and ascension provide long-term identity; achievements and titles record dedication; optional lore creates narrative cohesion; endgame content gives reasons to continue after the main plot.

The game should not require offline accumulation or waiting for a timer. Idle-like automation is an optional play aid while the player is actively running the game.

## 4. World and tone

### The Gloam Marches

The current setting is a border region where old roads, half-drowned settlements, ruined chapels, and unnatural forests remain after the collapse of an older kingdom. Local people have inherited rituals whose original purpose is no longer understood. The world is dangerous, but not every inhabitant is a villain and not every mystery needs a cosmic explanation.

### Current narrative hook

The bells of Greyfen stopped ringing after a winter when the river flowed uphill. The first region contains a silent road and an oath-bound guardian. The guardian was not simply a monster; it was keeping something beyond the road from noticing that the bell had fallen silent.

### Tone rules

- Start grounded: mud, iron, hunger, small communities, local threats, old history.
- Become increasingly uncanny and powerful through earned discoveries.
- Make antagonists understandable even when they are cruel or inhuman.
- Avoid random escalation. New threats must connect to the world's history and rules.
- Treat story as optional lore. Provide summaries / recaps for major arcs.

## 5. Races — design target of nine

The first build includes nine origins. The future evolution system should make each race meaningfully different and grant several paths, not just a linear stat upgrade. Each tree should have thematic branches that alter how a build works. Race switching, if added, should be rare, explicit, and tied to an item / ritual rather than a free menu toggle.

| Race | Current identity | Future evolution direction (draft) |
|---|---|---|
| Human | Adaptive, balanced | Versatility, oathbound discipline, adaptive mastery |
| Duskborn | Night senses, agility | Umbral hunter, moonless sentinel, veil-dancer |
| Stonekin | Durability, defense | Deep-forged bastion, mountain heart, rune-carapace |
| Sylvan | Growth, intellect, balance | Ancient grove, thorn sovereign, star-root sage |
| Ashmarked | Cinder power, raw offense | Ember ascendant, ash wraith, furnace-blood |
| Gravetouched | Death-adjacent, execution pressure | Grave judge, soul ferryman, deathless oath |
| Wyrmblood | Strength, draconic heritage | Drake heir, scale tyrant, ember wyrm |
| Hollowkin | Evasion, strange absence | Empty vessel, unseen blade, hollow oracle |
| Aetherborn | Arcane affinity, fragile frame | Astral conduit, veil architect, aether sovereign |

These are working names and concepts, not final locked content. Each evolution should include a thematic identity; at least two or three meaningful branches; active and passive effects that can change a build; trade-offs or opportunity costs; a powerful but not universally best capstone; and visible proof of the evolution (title, profile mark, visual accent, or lore entry).

## 6. Classes — four primary disciplines

| Class | Starting identity | Future class-evolution direction (draft) |
|---|---|---|
| Vanguard | Durable martial pressure | Bulwark, Warlord, Oathbreaker |
| Arcanist | High-impact spellcraft | Cinder Sage, Rift Scholar, Spell-Eater |
| Reaver | Precision, critical strikes | Nightstalker, Bloodless Blade, Executioner |
| Warden | Sustain, pact magic, control | Thornkeeper, Gravewarden, Covenant Saint |

Classes should share the same foundational combat engine. Their distinction comes from stat scaling, active skills, passives, resource use, skill synergies, and evolution choices. Each class tree should be broad but navigable; avoid an unreadable wall of hundreds of nodes.

## 7. Character attributes and derived stats

Current attributes:

- **Strength:** main source of weapon damage and physical power.
- **Intellect:** spell power and maximum mana.
- **Vitality:** maximum health and some defense.
- **Agility:** critical chance, evasion, and future speed / initiative systems.

Current derived values include Attack, Spell Power, Max Health, Max Mana, Defense, Critical Chance, and Dodge Chance. Future additions might include attack speed, penetration, resistance, lifesteal, cooldown recovery, status potency, and resource efficiency. Add a stat only when it has clear uses and visible explanations.

Attribute allocation should be simple to understand. The current prototype gives two points per level. Future high-tier progression can add specialized points, ascension attributes, or bonuses from race and class evolutions.

## 8. Combat model

### Current prototype

Turn-based combat. A player action is followed by the enemy's response unless the enemy is defeated. Actions include Basic Attack, active skill, Guard, and Ashen Draught. Dodge is checked before enemy damage. Defense reduces incoming damage. Mana recovers slightly after a turn. Skills have mana costs and cooldowns.

Auto-combat performs a timed attack / skill action every 2.4 seconds while a fight is active. It must stop when a battle ends or the player retreats / falls. It must not progress while the game is closed.

### Future combat additions

- More enemy behaviors, telegraphed heavy attacks, interruptible casts, and status effects.
- Boss phases with readable, learnable mechanics.
- More tactical actions (interrupt, cleanse, stance, burst window) where needed.
- A configurable auto-combat policy (basic attacks only, skill usage, potion threshold, guard conditions).
- Loadouts for skill choices and gear.
- Resistances and damage types only when content supports them.

Avoid building a complex real-time action engine unless player testing strongly suggests that turn-based combat is insufficient. The current framework is designed for deliberate hybrid control.

## 9. Gear and rarity

Current slots: Weapon, Head, Chest, Hands, Legs, Feet, Amulet, Ring I, Ring II, and Relic. Current rarity model: Common → Uncommon → Rare → Epic → Legendary → Mythic. Additional named tiers may be introduced later for god-tier artifacts, but do not add redundant tiers just to inflate loot text.

Future item goals: unique items with names, lore, and special effects; legendary artifacts that change builds or grant unique mechanics; set bonuses; sockets / upgrades / enchantments if they add decisions; item comparison, sorting, filtering, favorites, lock / protect, and quick equip; meaningful salvage / crafting using rare fragments; loot tables by zone, boss, activity, and challenge tier.

Rare and legendary drops should feel rare. Bosses and difficult optional content can have guaranteed reward pools or targeted materials to prevent pure RNG frustration.

## 10. Progression, ascension, and power ranks

Do not add prestige / rebirth that resets the character. The desired ascension should expand the character's ceiling and unlock new systems without deleting earned levels, gear, or core progression.

Power rank framework (draft; names subject to change): Mortal → Hardened → Veteran → Paragon → Mythic → Exalted → Divine → Godbound → Godslayer.

Ranks should map to meaningful story / world thresholds and not merely be a label every ten levels. Endgame opponents should force players to use build synergy, upgraded gear, and mechanical knowledge. The current design direction stops around god-slaying-scale power rather than multiversal / limitless escalation.

Number display: use readable integers for early values; switch to scientific notation when digit length becomes unwieldy; include named rank context on profiles / enemy sheets / item tiers; do not make displayed numbers grow so fast that earlier content becomes meaningless or balancing becomes impossible.

## 11. Quests, lore, and story delivery

The main story should be substantial and coherent, with side quests, optional lore, factions, named characters, regional histories, and hidden discoveries. The player should be able to skip, skim, or read everything.

Narrative delivery should use short scene intros for major chapters; journal entries / recovered texts for optional lore; dialogue for important named characters; boss descriptions / post-fight fragments; a quest tracker with objective state and rewards; and a story recap / codex to help returning players.

Do not force players to read lore to understand combat systems. Do not let the plot become random escalation. Keep the rules and history internally consistent.

## 12. Companions

Planned, not implemented. Companions should serve as characters, not just passive stat sticks. Potential roles include frontline, support, control, and specialist. Each should have a recruitment condition or questline, personality and optional story, combat role and progression path, equipment / skill synergies within controlled scope, and a reason to care about their presence in the world.

Because the game is single-player, companion behavior should be readable and configurable, with an option for simple automation.

## 13. Endgame and replay depth

The post-story game should not be a single endless-number button. It should provide distinct modes and goals: hidden zones and optional dungeons; difficult named bosses and rematches with new mechanics; challenge tiers and gauntlets; god-tier artifact hunts; rare materials and crafting goals; race / class evolution capstones; ascension milestones; collection records, titles, achievements, and lore completion; optional endless challenges with separate records, if they remain fun.

The main story target of 100–200 hours is aspirational. Do not reach it by padding travel / kill counts. Content should be varied, and repeated activities should gain modifiers, choices, or escalating mechanics.

## 14. Interface / quality of life

The interface should feel like a richly featured RPG dashboard, not a minimal web app. As content grows, add search / filter / sort in inventory and codex; gear comparison and upgrade preview; build loadouts and skill presets; full journal quest tracking with pinning; clear unlock requirements and preview cards; tooltips explaining stat formulas and effects; character profile timeline and milestone summaries; settings for sound, text scale, combat automation behavior, and accessibility; save backup reminders and version migration notices.

## 15. Technical principles

- Keep the game offline and dependency-light.
- Keep the app locally served via loopback until native packaging is worthwhile.
- Use data-driven arrays / objects for content.
- Keep save schema versioned and add migrations when fields change.
- Save after meaningful state changes and at safe intervals.
- Provide export / import backups.
- Do not claim bug-free code. Test core flows after every update.
- Add content in coherent slices: systems first, then content using those systems.


---

## 16. v0.2.0 historical implementation record

This section distinguishes implemented systems from the larger design targets described above. See `READ ME - FULL DEVELOPMENT STATUS.md` for the canonical release and save details.

### Implemented in the current build

- Dedicated Travel tab with a six-region route map, fogged / locked locations, connected routes, travel timers, a Marcher's Horse, and guardian waystones.
- A Quest Ledger for the first seven main-story milestones, with objective progress, rewards, and one highlighted next step. The Overview points the player toward the next accessible story objective or explains its level gate.
- A replayable Road Guide for fresh characters. Existing migrated saves do not get interrupted.
- UI scaling, five themes, larger upper-right notifications, lightweight motion, and synthesized interaction / action sounds.
- Timed combat with action locking, separate basic commands and skills, cooldown state, and visible combat outcomes.
- Ten gear slots and same-slot side-by-side item comparisons. Legacy armor and ring slots migrate to their new equivalents.
- Bestiary inspection, enemy sighting / kill counts, rarity probability display, and recorded enemy-specific gear finds.
- Two additional regions, Ashen Basilica and Crownfall Keep, with enemy / guardian / lore content.
- Achievement rarity, repaired first-kill checks, load-time achievement re-evaluation, title explanations, and a two-part Update Log.
- Local save compatibility maintained with the v0.1 key, with additive player data migration.

### Current combat pacing values

| Setting | Player action | Enemy response |
|---|---:|---:|
| Quick | ~0.85 sec | ~0.70 sec |
| Measured | ~2.20 sec | ~1.80 sec |
| Cinematic | ~3.00 sec | ~2.40 sec |

The values are animation / readability delays, not full real-time action combat. Combat remains turn-based.

### Current travel model

The present route graph is linear across the six implemented regions. Adjacent routes take about 11 seconds before modifiers. A Marcher's Horse reduces duration by approximately 38%; if the player has claimed waystones at both ends, the trip is reduced to about 3 seconds. A region's waystone is earned by defeating that region's guardian. The future design can expand the network, but should avoid making the map a single instant-travel menu.

### Equipment and bestiary rules

The player has ten slots. Regular enemies have a 66% chance to drop equipment; guardians guarantee an item. Conditional rarity odds currently are Common 52%, Uncommon 30%, Rare 13.5%, Epic 3.9%, and Legendary 0.6%. The generator can name Mythic gear, but normal drops do not yet award Mythic. Individual monsters currently share the general generation pool; named unique drop tables remain future work.

### Early death / recovery rule

Defeat currently removes 8% of carried gold, leaves the player at 55% health / 40% mana, adds one wound, and may consume one draught. A wound lowers attack by 2.5% and can reduce defense; the effect caps at six wounds. A Waystation costs `max(10, level × 8)` gold to restore health / mana and remove one wound. This is a first attempt at making defeat matter; it must be checked against the player's experience and adjusted if it feels punitive.

### Still only a roadmap

The large race-specific evolution trees, deep class specialization paths, companions, full NPC story, artifacts, advanced ascension, crafted / set equipment, specialized currencies, most of the world map, and the intended long main story / endgame are not implemented yet. Keep these as modular future systems rather than pretending the current foundation already contains them.


---

## 17. v0.3.0 implementation record — The Pixel Chronicle (historical)

The current implementation record is v0.3.0. It extends the six-region v0.2 world to nine regions, adding Hollowglass Expanse, the Drowned Observatory, and Ashen Meridian. Each new region has three regular enemies, one guardian, a lore fragment, and a dedicated enemy loot catalogue.

### Current systems added or revised

- Pixel-forward user interface, reusable pixel-style SVG character / enemy sprites, rarity-aware equipment icons, pixel map art, and motion states. This is a first asset set, not a complete handcrafted sprite pack.
- More distinctive five-way palette styling, with full surface/background/accent treatments and Standard / Large / Very Large interface scaling.
- First-run spotlight tutorial that dims other controls and walks the player through real navigation and gameplay actions.
- Exact enemy-specific drops visible in the Bestiary, with per-item probabilities and found state. Regular equipment drops total 66%; guardians guarantee one catalogue item.
- Ten-slot equipment view, inventory search / filter / sort, direct stat comparisons, and inline attribute bulk allocation.
- Region marker selection and destination preview separated from the Begin Journey action.
- Timed combat action progress, HP / MP bars, persistent searchable field archive, and interrupted-turn recovery.
- Timed Waystation rest and a local Web Audio fantasy / chiptune motif with music volume settings. The audio is a procedural prototype, not a finished multi-track score.
- New skills for each starting class, eight achievements, Gloam Marks, Cinder Sigils, and ten main-story ledger chapters.

### Current limits

The full nine-race evolution trees, deep class evolution branches, companions, crafting / merchants, full NPC dialogue, complete main-story campaign, ascension, and endgame systems remain future work. The current chapter ledger gives direction, but it is not yet the complete 100–200-hour main story aspiration. See `READ ME - FULL DEVELOPMENT STATUS.md` for the canonical current scope and known limitations.


---

## 18. v0.4.0 implementation record — The Unquiet Crown

The v0.4.0 release expands the world from nine to twelve regions: The Veilmarket (71–82), Blackspire Reach (83–96), and The Cinder Throne (97–112). Each has three normal enemies, one guardian, a lore fragment, and an epilogue chapter. Five new achievements track high-end milestones and all-region exploration. Each of the four starting disciplines receives three additional skill nodes at levels 40, 55, and 70.

### v0.4.0 polish and fixes

- Hunt encounter controls now route through one capture-phase command handler and explicitly refresh the view immediately after encounter creation, intended to fix the reported stale Hunt display.
- Missing combat skill names use a readable fallback; existing `undefined deals` / `null deals` entries in the current combat log and archive are repaired on render.
- Four local OGG music cues (exploration, combat, mystery, quiet) replace the previous short Web Audio melody. The cues crossfade by scene or fixed player selection; the volume control applies live and persists after change. Music still waits for a first user interaction due to browser autoplay policy.
- The world-map base art is redrawn and route connector lines are removed. Selection remains separate from confirmed travel.
- Achievement and chronicle history areas now have independent scroll containers.
- Sprite compositions use a larger 24×24 pixel-block design and combat CSS adds clearer lunge, stagger, guard, and impact motion. Art is still shared by archetype in several places.
- Settings includes a session-unlocked Chronicler's Console. It can edit core character values, grant testing resources, unlock content and records, create test gear, undo the last console change during the current page session, and export a save. It is a convenience lock only, not robust security; client-side code is inspectable.
- The original `crownOfCinders.local.v1` storage key remains unchanged. New v0.4 schema fields are additive.

### v0.4.0 limits

The new currency Crown Dust currently has no spend sink. The soundtrack is a soundfont-rendered prototype, not studio-produced music. Unique enemy art and complete environment tiles remain future work. No full racial evolution, class evolution, companion, ascension, artifact-forging, crafting, or 100–200-hour narrative system is implemented yet. See the status document for exact current content, technical notes, and test caveats.

---

## 19. v0.5.0 implementation record — The Cartographer's Table

### Settings repair

The Settings button is now rebound after all version scripts have been evaluated. This corrects a listener-order problem: an earlier script had attached a click handler to the then-current `openSettings` implementation, while later releases wrapped that function with music and admin controls. Cloning/replacing the button at the end of the script load sequence removes the stale listener and attaches the final handler. The Settings wrapper also checks that the music controls and Chronicler's Console gate exist, inserting a fallback block if required. The existing v0.4 music controller and admin unlock handler are reused rather than replaced.

### Cartographic atlas

The travel map now uses a zoomed-out illustrated atlas composition with a large landmass, coastal shape, terrain patterns, river, mountain and forest silhouettes, compass rose, subdued survey grid, and named sea areas. Existing map marker elements are repositioned over the new art, preserving their region-selection hooks and the existing destination-preview/travel confirmation logic. The previous busy connector-line presentation is intentionally omitted. The current chart contains twelve known locations, but the map is meant to be extended with additional territories and future campaign continents/regions.

### Permanent progression systems

**Discipline Mastery** grants one point for every ten character levels. Six branches offer permanent attack, defense, health, mana, critical/dodge, and gold-reward bonuses. Each branch has three ranks. This is not prestige: neither character level nor equipment is reset. The points are shared across the character and remain spent.

**Reliquary Forge** converts unequipped gear into Forge Shards based on rarity. Equipped items can be tempered to +10. Tempering stores the unmodified base-stat snapshot on the item, then recalculates from that snapshot at the chosen rank to avoid compounding the same bonus every time the item is upgraded. The top five ranks additionally consume Crown Dust. This first pass permanently modifies the item and needs long-term balance testing before adding more upgrade layers.

**Field Commissions** add a regional patrol quota and a guardian bounty to each currently charted region. Claims are stored per region and objective, so a reward cannot be claimed repeatedly by reopening the page. Commission rewards scale from the region's recommended starting level and include resources used by the new Forge and existing game systems.

### Class progression

Each class receives a level-85 active skill, level-100 passive, and level-115 active skill. The skills extend the existing class skill arrays rather than replacing starter skills. Their levels deliberately sit beyond the first twelve-region progression bands, providing a bridge for future higher-level content rather than implying that the current campaign already reaches the true endgame.

### Important scope note

The first twelve regions are still treated as early campaign / initial world content, even though the numerical recommended-level bands rise. The long-term design needs additional world tiers, race-specific evolution, class specializations, companions, artifacts, crafting, advanced currencies, boss mechanics, and a complete long-form story/endgame. Do not confuse a high level number with complete midgame or endgame depth.

---

## 19. v0.5.0 implementation record — The Cartographer's Table

### Settings repair

The Settings button is now rebound after all version scripts have been evaluated. This corrects a listener-order problem: an earlier script had attached a click handler to the then-current `openSettings` implementation, while later releases wrapped that function with music and admin controls. Cloning/replacing the button at the end of the script load sequence removes the stale listener and attaches the final handler. The Settings wrapper also checks that the music controls and Chronicler's Console gate exist, inserting a fallback block if required. The existing v0.4 music controller and admin unlock handler are reused.

### Cartographic atlas

The travel map now uses a zoomed-out illustrated atlas composition with a large landmass, coastal shape, terrain patterns, river, mountain and forest silhouettes, compass rose, subdued survey grid, and named sea areas. Existing map marker elements are repositioned over the new art, preserving their region-selection hooks and the existing destination-preview/travel confirmation logic. The previous busy connector-line presentation is intentionally omitted. The current chart contains twelve known locations, but the map is meant to be extended with additional territories and future campaign regions.

### Permanent progression systems

**Discipline Mastery** grants one point for every ten character levels. Six branches offer permanent attack, defense, health, mana, critical/dodge, and gold-reward bonuses. Each branch has three ranks. This is not prestige: neither character level nor equipment is reset. The points are shared across the character and remain spent.

**Reliquary Forge** converts unequipped gear into Forge Shards based on rarity. Equipped items can be tempered to +10. Tempering stores the unmodified base-stat snapshot on the item, then recalculates upgrades from that snapshot to prevent repeated compounding. The top five ranks additionally consume Crown Dust. This first pass permanently modifies the item and needs long-term balance testing before adding more upgrade layers.

**Field Commissions** add a regional patrol quota and a guardian bounty to each currently charted region. Claims are stored per region and objective, so a reward cannot be claimed repeatedly by reopening the page. Commission rewards scale from the region's recommended starting level and include resources used by the Forge and existing game systems.

### Class progression

Each class receives a level-85 active skill, level-100 passive, and level-115 active skill. The skills extend the existing class skill arrays rather than replacing starter skills. Their levels deliberately sit beyond the first twelve-region progression bands, providing a bridge for future higher-level content rather than implying that the current campaign already reaches the true endgame.

### Important scope note

The first twelve regions are still treated as early campaign / initial world content, even though the numerical recommended-level bands rise. The long-term design needs additional world tiers, race-specific evolution, class specializations, companions, artifacts, crafting, advanced currencies, boss mechanics, and a complete long-form story/endgame. Do not confuse a high level number with complete midgame or endgame depth.


## 20. v0.6.0 design record — The Kingdoms Update

### Campaign architecture
The twelve original zones now form Kingdom I, the Gloam Marches. It is explicitly the introductory campaign. Kingdom II, the Veyrath Dominion, is a distinct higher-power campaign with six territories and a level/story gate. Avarr's defeat and level 112 are required to enter. The Crownless Expanse is a future-only placeholder and must not be presented as playable.

The regional atlas now supports selecting a kingdom, selecting a region marker, previewing the region dossier, and explicitly starting travel. Travel routes must respect connected adjacency, level requirements, kingdom gates, and active combat/delve restrictions. Region selection alone must never teleport the player.

### Kingdom II combat scale
Kingdom II regular enemy health is calculated relative to current derived attack and max health, then adjusted by regional enemy templates and region level delta. Guardians use a separate durability multiplier and increased attack model. This is intended to keep the second campaign difficult without fixed arbitrary numbers that ignore the active character build. It is a first-pass formula and needs logged playtesting.

### Professions and materials
Mining, Woodcutting, and Foraging gather current-region-specific ore, wood, and herb materials. Each action is a short active channel and does not finish while the game is closed. Field tools increase resource yield. Cooking consumes gathered ingredients to produce stored meals; eating grants a temporary buff whose duration ticks only while the game remains open. All materials and profession XP persist in the existing player save.

### Permanent identity progression
Racial Heritage adds three unique permanent branches for each of the nine races. Heritage points are earned on a predictable character-level cadence and rank requirements increase by branch rank. Class specialization opens at level 60 with two choices per class. Specializations and Heritage are intentionally permanent; there is no rebirth or prestige reset. Additional class skill nodes create a higher-level bridge into Kingdom II.

### Delves
Delves are compact multi-wave instances. The player enters from a Delves page, fights the waves using the existing combat system, and faces the regional guardian on the final wave. They cost Delve Seals except for the first introductory delve. Completion rewards include gold, XP, Forge Shards, and equipment; failure ends the run.

### Mobile/PWA
The application remains a web game served by Python, but the layout now responds to Android screen widths and uses safe-area/touch affordances. The manifest and service worker support PWA installation and offline app-shell caching from HTTPS or localhost. A LAN launcher provides a temporary same-Wi-Fi browser route. No APK or hosted game URL is included. Saves remain local to each browser profile and need JSON export/import for device transfer.

### Pixel art asset pipeline
A generated 4×4 pixel-art sheet was split into sixteen transparent, nearest-neighbor PNG assets and added under `assets/sprites/`. The assets now appear in combat sprite rendering, kingdom cards, region dossiers, profession nodes, delve cards, and the Codex. This is the first cohesive asset family, not the final art library. Future content should add original region tiles, unique enemy silhouettes, item sprites, and more animation frames.

### Balance and accessibility adjustments
The first kingdom XP curve and the guardian reveal threshold was reduced by one kill. The first kingdom should teach the systems at a brisker pace. Kingdom II's enemy model intentionally introduces a much sharper difficulty and reward scale. Continue balancing after actual playtests rather than assuming the first formulas are final.
