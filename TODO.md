# Crown of Cinders — Master To-Do & Bug-Fix Handoff (v0.9.5)

> **Handoff note (updated for v0.9.5 — The Sovereign Atlas Update):**
> All items below come directly from the latest creative-director playtest, prioritized P0 → P4 and implemented in `v095.js` and updated core scripts.
> **After every update:** keep `TODO.md`, `HANDOFF.md`, `CHANGELOG.md`, and `README.md` current; remove stale docs when replaced.

## v0.9.5 Playtest Roadmap (Prioritized)

### P0 — Critical Bugs & Broken Flows
- [x] **Unlock Kingdom 2 (`The Veyrath Dominion`) with Chronicle Code** — set `player.kingdomFlags.veyrethOpen = true` and mark Avarr defeated so all 18 regions & both kingdoms open immediately.
- [x] **Allow removing `Wayfarer` title** — stop forcing `'Wayfarer'` fallback when `player.activeTitle === ''`; add a `None (Clear Title)` option.
- [x] **Fix Inventory sort-by-rarity order** — replace outdated 6-tier `RARITY_ORDER` with the true 10-tier descending order (`Cataclysm` at the top → `Common` at the bottom).
- [x] **Replace old icons in Enemy Drop inspection modal** — render crisp `v093.js` inline SVG sigils and rarity aura frames in `.codex-drop-list`.
- [x] **Fix Tutorial over-dimming** — remove stacked double-opacity backdrop so the screen is only lightly dimmed (`~40%`) and the target button stays 100% bright & crisp above the cutout.
- [x] **Remove outdated Travel footnote** — replace *"The world is not finished"* with accurate two-kingdom cartography lore.

### P1 — Scaling, Stacking, Sell Values & Endgame Kit
- [x] **Stack duplicate unequipped items (`×N`)** in Inventory instead of repeating identical rows.
- [x] **Show item Sell Value (and Forge Shards)** in the Item Details popup when clicking an item.
- [x] **Dramatically widen tier-to-tier gear scaling** — make each rarity tier leagues stronger than the last, scaling endgame **Cataclysm** stats into the **millions**.
- [x] **Expand Chronicle Code OP kit** — full 10-slot **Cataclysm / Immortal / Divine** loadout with million-scale endgame stats + all 6 mounts unlocked.

### P2 — Hunt Skills, Field Archive & Mount System
- [x] **Hunt Techniques & Spells overhaul** — compact scrolling list, live **search bar**, and per-skill **Pin / Unpin** button right on each skill (unlimited pins, pinned always sorted first).
- [x] **Field Archive cap `1,000 → 5,000` + `Clear All` button** inside the full Field Archive modal (in-game confirmation).
- [x] **Kingdom Mount Stable** — 6 unlockable mounts (**3 in Gloam Marches**, **3 in Veyrath Dominion**) scaling travel speed up to **65% faster**, plus **`3.5×` longer inter-kingdom crossing time**.

### P3 — Visual Overhauls (Maps, Berserk Auras, Titles & Color Variety)
- [x] **Revamp both Travel maps** with brand-new detailed dark-fantasy pixel-art illustrations matching **The Gloam Marches** and **The Veyrath Dominion**, plus clearer active-route visuals and next-destination markers.
- [x] **Insane escalating rarity auras** — dramatic multi-color spinning halos, overflowing glows, shimmer, and blazing supernova energy on **Divine**, **Immortal**, and **Cataclysm**.
- [x] **Title color variety & difficulty-scaled auras** — unique colors and progressively wilder animated auras across titles in topbar, profile, and title selector.
- [x] **Rich semantic color variety across all 9 themes** — distinct harmonious colors for NPC Shops, Shrines/Events, Skills/Arcane, Combat/Elites, Unlocks/New, and Professions while preserving every theme's identity.

### P4 — Extra Polish & Verification
- [x] **Sovereign Tier Set Bonus** banner (4+ / 6+ / 8+ Divine+ pieces equipped) & Bestiary Progress readout.
- [x] Full headless Chromium playtest, visual inspection of maps/auras/themes, and packaged `crown-of-cinders-v0.9.5.zip`.

---

## Director's Long-Term Vision
- **Kingdom 1 (The Gloam Marches):** Introductory kingdom teaching core mechanics smoothly. Fast, welcoming, clear progression.
- **Kingdom 2 (The Veyrath Dominion):** True expansion and ramp-up—harder, stronger power scaling, new systems, still player-friendly.
- **Kingdom 3 → Kingdom 10:** Power scaling really takes off. **Kingdom 10 is endgame.**
- **Target Playthrough Length:** **50–150 hours** for a human player across the full 10-kingdom game.
- **Feel:** Huge variety of items/equipment, meaningful upgrades that make you feel noticeably stronger, strong visual consistency, good music, and crisp animations.
- **Rules reminder:** Use theme CSS variables (`--panel`, `--line`, `--gold`, `--text`, `--muted`) plus harmonious semantic accents. Plain in-game popups, no redundant/filler text, developer panel stays removed. Breaking saves is allowed, **but always state it clearly**. Do **not** call anything `1.0` until the Windows `.exe` for a friend is ready.

---

## v0.9.4 Completed (Balance, Clarity, Combat Expansion & QoL)
- [x] **Nerf Lifesteal:** Cap reduced to **25%** across `game.js`, `v060.js`, and `v093.js`; per-hit heal capped at **12% of max HP** in `expansion.js`; passive/bloodline lifesteal tuned to **2%–4%**.
- [x] **Clear mechanical descriptions on all 68 skills** (including *Night Dividend*), surfaced inside highlighted `.v94-skill-mech` readouts.
- [x] **Verify & fix all 9 themes under Design Variation 1:** Scoped obsidian backdrop to `ember` and replaced hardcoded accent colors with theme CSS variables (`color-mix`).
- [x] **Chronicle Code input in Settings** (SHA-256 hash-verified; plaintext code withheld from codebase and docs).
- [x] **Combo Chain** (`×1.00` → `×1.50`), **Status Effects** (`Bleed`, `Burn`, `Sunder`, `Rooted`), **Enemy Archetype Weaknesses** (`+20%` damage), and **Elite Champions** (6 affixes).
- [x] **Floating Combat Numbers & Hit Shake** (respects `prefers-reduced-motion`).
- [x] **Skill Mastery Ranks (`I`–`V`)** & **Bestiary Kill Mastery (`I`–`III`)**.
- [x] **Roadside Shrines & Campfire Events** (6 post-combat events + active Shrine Blessings strip on Overview/Hunt).
- [x] **Inventory QoL:** `Lock` / `Locked` toggle, `Equip Best Upgrades`, safe bulk `Sell Common / Uncommon` modal.
- [x] **Docs cleanup:** Removed 9 obsolete historical markdown files from root and updated `CHANGELOG.md`, `HANDOFF.md`, `TODO.md`, and `README.md`.

---

## v0.9.3 Completed (from v0.9.2 Fresh-Save Playtest)

### Priority 1 — Regressions, Clarity & Core Controls
- [x] **Default UI scale → Standard (1.0)** instead of Large (1.15).
- [x] **Fix tutorial spotlight box** (divide coords by body zoom; accurately track Hunt tab, Seek Encounter, and Basic Attack across scroll/resize/step transitions).
- [x] **Restore top-right toast notifications** (`top: 76px; right: 18px; bottom: auto; z-index: 45;`, kept below modal z-index).
- [x] **Restore wide 2-column Settings menu** using responsive CSS Grid (no horizontal overflow, no unnecessary divider lines, everything visible at a glance).
- [x] **Center Settings & Notification bell icons** inside their buttons and add a **centered topbar identity badge** (`Player Name · Level · Active Title`).
- [x] **Instant Exit Auto-Combat & Retreat** — allow exiting auto-combat and retreating at any time, cancelling pending combat timers cleanly even mid-action.
- [x] **Replace browser `confirm()` popups** on Forge Salvage and Save Slot Delete with clean in-game modal confirmations (`window.cocConfirm`).

### Priority 2 — Visual Craft & Inventory Usability
- [x] **Replace all emojis** on equipment items, player, and enemies with crisp inline SVG dark-fantasy line-art sigils.
- [x] **Upgrade all 10 rarity auras** with layered radial halos, refined frames, corner accents, and subtle animated sheen on higher tiers.
- [x] **Fix carried item icon alignment** and make **Carried Items** a self-contained scrollable list inside its panel. Also fixed the `FORGE SHARDS` card layout in `.currency-ledger`.

### Priority 3 — Combat Stats, Proc Passives & Bloodlines
- [x] **Add new unique combat stats:** `lifesteal`, `counterChance` (riposte for 1.5× incoming attack), `armorPen`, `reflect` (thorns), `manaOnHit`, and `doubleStrike` across gear, tooltips, comparisons, and Character/Inventory summaries (hiding `+0` stats).
- [x] **Upgrade passive skills to combat procs & boost skill value** (counter-attack, lifesteal, double strike, armor pierce, mana surge, etc.; stronger active skill scaling at mid/high levels).
- [x] **Empower Bloodlines** — make unlocking and absorbing bloodlines significantly stronger with permanent stat multipliers and unique combat procs.

---

## P0: Quick Bug & Visual Sweep (Fix First — High Impact, Low Risk)

### Gameplay & Logic Bugs
1. ~~**Combat log mislabels every attack as `"Class technique deals X damage."`**~~ *(Fixed)*
   - **Root cause:** `v030.js` `ensureSchema()` cleared `player.combat.actionLabel` and reset `phase='ready'` on every `render()`/`addLog()` call, turning live labels into `undefined` which `v040.js` replaced with `"Class technique"`.
   - **Fix:** Moved the interrupted-fight reset out of `ensureSchema()` so it runs only once at startup.

2. ~~**Inventory item name / slot / icon mismatches**~~ *(Fixed)*
   - **Root cause:** `v030.js` `enemyDropTable()` cycled `extraNouns` independently from `SLOT_CYCLE`, so any noun could land in any slot; `v091.js` matched icons by regex on `name`/`src` (so `Brigandine` matched `FOE` `/brigand/i` and materials fell back to `src`).
   - **Fix:** Added `SLOT_NOUNS` in `v030.js` so dropped item names always match their slot. Updated `v091.js` to resolve icons by item `kind`/`slot`/`type` first, tightened regex word boundaries (`\bbrigand\b`), and added material icons.

3. ~~**Shop economy contradiction & mid-fight purchase inconsistency**~~ *(Fixed)*
   - **Fix:** Aligned Waystation `Buy Draught` to **25g** and disabled it during combat/travel; scaled Regional NPC Shop draught bundles per unit (**20g** base + slight level scaling) so merchants offer a modest discount instead of charging 14.5g each.

4. ~~**Interactive tutorial spotlight misaligned & stuck on Step 2 / 5**~~ *(Fixed)*
   - **Root cause:** `v070.js` capture-phase click listener stopped propagation before the bubble-phase tutorial listener could advance Step 2, and `paintTutorial()` never scrolled off-screen targets into view.
   - **Fix:** Switched the tutorial click listener to capture phase, auto-advances Step 2 when `player.combat` is active, scrolls off-screen targets into view once per step, and updates spotlight coordinates via `requestAnimationFrame`/scroll/resize.

5. ~~**Skill button stays clickable during enemy response phase**~~ *(Fixed)*
   - **Fix:** Added `c.phase !== 'ready'` to the skill button `disabled` check in `v030.js` (and combined `turnBusy` + `phase !== 'ready'` in `expansion.js`). Also synced the live `v030.js` Waystation `Buy Draught` button to 25g and disabled during combat/travel/resting.

6. ~~**"New tab unlocked" popup queues late & is semi-transparent**~~ *(Fixed)*
   - **Root cause:** `v091.js` removed its Victory `.v9-scene` directly without draining `v090.js`'s `queue`, leaving tab-unlock popups stuck until a future Defeat closed and flushed the queue.
   - **Fix:** Exported `window.v9FlushScenes()` in `v090.js`, called it when `v091.js` closes the victory scene, raised `.v9-scene` z-index to `1100`, and added a dimmed backdrop so underlying buttons don't visually bleed through.

7. ~~**Bestiary drop-table display contradicts `v091.js` rarity cap**~~ *(Fixed)*
   - **Fix:** Updated both `v030.js` (live enemy-specific drop rows) and `expansion.js` (fallback odds) to display rarities capped to the active kingdom (up to Rare in K1, up to Mythical in K2).

### Visual, Layout & Copy Bugs
8. ~~**Duplicate `SIGILS` pill in the top currency bar**~~ *(Fixed in v0.9.2: `C. SIGILS` and `V. SIGILS` with tooltips.)*
9. ~~**Settings modal overflows horizontally at `1280×712`**~~ *(Fixed in v0.9.2: removed `column-count: 2`, constrained width & sticky footer.)*
10. ~~**Notification Center dropdown clips off the right viewport edge**~~ *(Fixed in v0.9.2: responsive max-width and scrollbar-safe positioning.)*
11. ~~**Stacked toasts overlap active UI & modals**~~ *(Fixed in v0.9.2: capped at 3 compact toasts below modal z-index.)*
12. ~~**`Forgotten Parchment` (`sepia`) theme appears broken at runtime**~~ *(Fixed in v0.9.2: true light parchment palette with contrast overrides.)*
13. ~~**Pre-creation sidebar leak**~~ *(Fixed in v0.9.2: locked tabs hidden when `!player`.)*
14. ~~**Update Log versioning drift**~~ *(Fixed in v0.9.2: synced to `window.COC_VERSION`, fixed `v0.3.0` label, single `CURRENT BUILD` badge.)*
15. ~~**Copy, typos, truncation & minor map/UI polish**~~ *(Fixed in v0.9.2: `a/an` helper, `Customize Tabs` labels/arrows, Journal region names, Travel map offsets/overflow, `wyrmblood` symbol, sealed Quest Ledger spoilers, and combat emblems `🕯️`/`⚔️`.)*

*(Note for next agent: During the cloud browser subagent playtest, `/assets/` requests returned `403` inside the remote sandbox browser. Direct `curl` against `server.py` confirmed HTTP `200` for `/assets/map-gloam.png` and `/assets/audio/exploration.ogg`. Do NOT waste time debugging `server.py` permissions for that—it was a sandbox browser restriction.)*

---

## P1: Balance & Scaling Overhaul (Critical for the 10-Kingdom Vision)

### Exact Findings from v0.9.1 Playtest + Math Audit
- **Current K1 (Lv 1 → 112):** ~1,977,539 total XP (~1,660 regular kills) → **~4.6 hrs (auto)** to **~8.3 hrs (manual)**.
- **Current K2 (Lv 112 → 200):** ~23,530,716 total XP (~1,314 regular kills) → **~3.6 hrs (auto)** to **~6.6 hrs (manual)**. **K2 currently takes FEWER kills than K1!**
- **Total across both kingdoms right now:** only **~8–15 hours** (even faster with quests/commissions/delves)—far short of a 50–150 hr 10-kingdom target unless K3–K10 scale substantially.

### Specific Scaling Bugs to Fix
16. ~~**Remove K2 player-relative rubber-banding (`v060.js`)**~~ *(Fixed in v0.9.2 via deterministic `COC_BALANCE` curves.)*
17. ~~**Fix the massive K1 → K2 XP cliff (`v060.js`)**~~ *(Fixed in v0.9.2: smooth Lv 111→112 transition.)*
18. ~~**Smooth the Region 1 → Region 2 damage spike (`Greyfen Road` → `Drowned Chapel`)**~~ *(Fixed in v0.9.2: softened early K1 curve.)*
19. ~~**Tune combat pacing, healing & drop rates**~~ *(Fixed in v0.9.2: centralized heavy blow, post-win heal 12%→50%, and drop chance in `COC_BALANCE`.)*

---

## P2: Core System Changes (From Earlier Roadmap)
20. ~~**Remove the class system**~~ *(Done in v0.9.2: classless Wayfarer, unified skill pool, Magic scaling for staffs/wands, open Lv 60 Combat Doctrines.)*
21. ~~**Store saves in a local file, not the browser**~~ *(Done in v0.9.2: `GET/POST /api/save` atomic writes to `data/save.json`, preserving `localStorage` fallback & JSON export/import.)*
22. ~~**Race evolution tree**~~ *(Done in v0.9.2: Human origin, unlock & absorb 8 bloodlines for permanent stacking bonuses + switchable branch focus.)*

---

## P3: Architecture & Long-Term Content (Before Building Kingdoms 3–10)
23. **Consolidate the 11-script override stack** (`game.js` → `v091.js`, where `window.victory` is wrapped **7 times**) into clean modular files (e.g., data/content, balance/formulas, combat, UI/views, persistence) *before* adding Kingdoms 3–10 so future updates stay fast and bug-free.
24. **Rarities & drop tables beyond Kingdom 2:**
    - K1: up to Rare | K2: up to Mythical
    - K3: Mythical + rare Prismatic | K4: tiny Ancient chance | K5: Ancient/Prismatic/Mythical common
    - K6: Divine | K7: Immortal | K9: Cataclysm
    - (Build drop tables as each kingdom is added; plan power scaling for K3–K10 toward 50–150 hr human playthrough.)

---

## P4: Polish, Cleanup & Verification
25. **Matching icons** for tabs, notification bell, and settings.
26. **Finish removing filler text** across all tabs/modals.
27. ~~**Delete dead developer-panel code and update `tools/check_release.sh`**~~ *(Done in v0.9.2; `assets/sprites/` retained because Travel dossiers display them.)*
28. **Long playtests** including full Kingdom 1 → Kingdom 2 transition and late-game scaling verification.

---

## Later (Only When the Director Says)
29. **Version 1.0: Windows `.exe`** for a friend to test (e.g., Electron or Tauri / PyInstaller). Do **not** call anything `1.0` before then.
