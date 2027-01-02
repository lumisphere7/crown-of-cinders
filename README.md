# Crown of Cinders

A private, single-player dark-fantasy RPG in active development.

**Current release:** v0.9.5 — The Sovereign Atlas (Custom Pixel Maps, Berserk Auras, Mounts & Skill Pinning)  
**Runtime:** HTML, CSS, JavaScript, SVG/PNG/OGG assets, Node.js + Express local server (`server.js`)

## Local PC launch

1. Extract the ZIP into a folder on your PC.
2. Install **Node.js 18 or newer** from https://nodejs.org/ if you do not already have it.
3. Launch the game:
   - **Windows:** double-click `launch.bat`
   - **Linux / macOS:** run `./launch.sh` in a terminal
4. On first launch, the launcher installs the single server dependency (`express`). It then starts the server and opens `http://127.0.0.1:3000/` in your browser.
5. Keep the terminal window open while playing. Stop the server with `Ctrl+C`.

## Save safety

- Progress is written atomically to **`data/save.json`** on your machine when running through `server.js`, with `localStorage` (`crownOfCinders.local.v1`) kept in sync as a fallback.
- JSON export and import remain available inside **Settings**.
- **Save migration note for v0.9.5:** Existing saves remain compatible and carry forward automatically. Mounts and pinned skills initialize lazily on load.

## v0.9.5 highlights

- **Custom pixel-art kingdom maps & 6-mount Stables:** Brand-new detailed pixel-art maps for **The Gloam Marches** and **The Veyrath Dominion**, 3 unlockable mounts per kingdom (up to **65% faster** travel), and **`3.5×` longer** inter-kingdom crossings.
- **Berserk rarity auras & million-scale Cataclysm scaling:** Wild animated multi-color halos and gradient names on **Divine**, **Immortal**, and **Cataclysm** items, exponentially widened tier scaling, plus **Sovereign Set** bonuses at 4 / 6 / 8 equipped high-tier pieces.
- **Title auras & color variety:** Every title now carries its own color and difficulty-scaled aura (with a **None** option to clear *Wayfarer*), and all 9 themes now include distinct semantic accents for Shops, Shrines, Skills, Elites, Forge/Professions, and Unlocks.
- **Inventory, Hunt skills, Archive & Tutorial:** Fixed 10-tier rarity sorting (**Cataclysm → Common**), stacked duplicate items (**`×N`**), added **Sell Value** inside Item Details, made Hunt Techniques & Spells **scrollable with live search & unlimited Pin-to-Top**, raised Field Archive cap to **5,000** with **Clear All**, replaced old icons in Enemy Drop modals, and lightened the Tutorial dim so target buttons stay bright.

## v0.9.4 highlights

- **Lifesteal rebalance & clear skill mechanics:** Lifesteal is capped at **25%** total and **12% max HP** per hit, with passive/bloodline values tuned to **2%–4%**. All 68 skills (including *Night Dividend*) now show exact damage, scaling, mana, cooldown, status, and proc details.
- **Expanded combat feel:** Added **Combo Chains** (`×1.00`–`×1.50`), **Status Effects** (`Bleed`, `Burn`, `Sunder`, `Rooted`), **Enemy Weaknesses** (`+20%`), **Elite Champions** (6 affixes with bonus XP/gold), floating combat numbers, and subtle hit shake.
- **Progression & world events:** Added **Skill Mastery Ranks (`I`–`V`)**, **Bestiary Kill Mastery (`I`–`III`)**, and 6 **Roadside Shrines & Campfire Events** that grant temporary blessings shown on Overview and Hunt.
- **Inventory QoL & Settings:** Added **Lock / Locked** toggles, **Equip Best Upgrades**, safe bulk **Sell Common / Uncommon**, a **Chronicle Code** entry in Settings, and verified all **9 visual themes** under the updated design.

## v0.9.3 highlights

- **Inline SVG sigils & 10-tier rarity auras:** All emojis removed from equipment, player, enemies, combat buttons, and popups—replaced with crisp dark-fantasy inline SVG sigils and layered rarity halos with subtle sheen on higher tiers.
- **Wide 2-column Settings & polished UI:** Restored the wide two-column Settings grid without scrolling or redundant dividers, moved toast notifications back to top-right below modals, centered Settings/Notification icons, added a centered topbar **Player Name · Level · Title** badge, and kept Carried Items as a self-contained scrolling list.
- **Tutorial & controls:** Fixed tutorial spotlight alignment at all UI scales, replaced browser `confirm()` dialogs on Forge Salvage and Save Slot Delete with in-game popups, and added instant **Stop Auto** and **Retreat** controls to the auto-combat bar.
- **New combat stats, proc passives & empowered bloodlines:** Added **Lifesteal**, **Counter (1.5× riposte)**, **Armor Pierce**, **Reflect (thorns)**, **Mana Leech**, and **Echo Strike** across gear, skills, Character, and Inventory. Passive skills grant real combat procs, active skills scale harder, and absorbed bloodlines are substantially stronger.

## v0.9.2 highlights

- **Classless Wayfarer:** Starting class selection is removed. Every weapon, Combat Doctrine (Lv 60), and skill across all four schools is open to everyone. Staffs and wands scale with Magic.
- **Bloodline Evolution Tree:** Begin Human, unlock the eight remaining bloodlines through level/boss/resource milestones, and absorb them for permanent stacking bonuses while evolving ancestral branches.
- **Rebalanced K1 & K2 scaling:** Shared deterministic curves (`COC_BALANCE`) remove Veyrath player-relative rubber-banding, fix the K1→K2 XP cliff, smooth the Greyfen→Drowned Chapel damage spike, and scaffold K3–K10.
- **Local file saves:** `GET /api/save` and `POST /api/save` persist progress atomically to `data/save.json` with same-origin checks and path confinement.
- **P0 visual & UI fixes:** Deduplicated header Sigils pills (`C. SIGILS` / `V. SIGILS`), constrained Settings modal & Notification Center popover, capped toast stacking, true light `Forgotten Parchment` (`sepia`) theme, pre-creation sidebar lock, `Customize Tabs` polish, Update Log version sync, Travel map labels, Journal region names, `a/an` grammar, and updated combat emblems.
- **Cleanup:** Removed dead developer panel hooks and styles, aligned delve rarity caps, and refreshed `tools/check_release.sh`.

## Technical note

This is a browser RPG served locally by Node.js + Express (`server.js`), not a compiled Windows `.exe`. The `1.0` label is reserved for the future Windows `.exe` build.
