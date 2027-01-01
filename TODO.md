# Crown of Cinders — Master To-Do & Bug-Fix Handoff (after v0.9.1)

> **Handoff note (updated after v0.9.1 live playtest + source math audit):**
> Work **top down** (P0 → P1 → P2 → P3 → P4). The creative director may reorder at any time.
> **After every update:** keep `TODO.md`, `HANDOFF.md`, `CHANGELOG.md`, and `README.md` current; remove stale docs when replaced; commit and push to GitHub (`lumisphere7/crown-of-cinders`).

## Director's Long-Term Vision
- **Kingdom 1 (The Gloam Marches):** Introductory kingdom teaching core mechanics smoothly. Fast, welcoming, clear progression.
- **Kingdom 2 (The Veyrath Dominion):** True expansion and ramp-up—harder, stronger power scaling, new systems, still player-friendly.
- **Kingdom 3 → Kingdom 10:** Power scaling really takes off. **Kingdom 10 is endgame.**
- **Target Playthrough Length:** **50–150 hours** for a human player across the full 10-kingdom game.
- **Feel:** Huge variety of items/equipment, meaningful upgrades that make you feel noticeably stronger, strong visual consistency, good music, and crisp animations.
- **Rules reminder:** No new image generation or pixel art outside travel maps (`assets/map-gloam.png`, `assets/map-veyreth.png`). Use theme CSS variables (`--panel`, `--line`, `--gold`, `--text`, `--muted`)—never hard-code new colors. Plain in-game popups, no redundant/filler text, developer panel stays removed. Breaking saves is allowed, **but always state it clearly**. Do **not** call anything `1.0` until the Windows `.exe` for a friend is ready.

---

## P0: Quick Bug & Visual Sweep (Fix First — High Impact, Low Risk)

### Gameplay & Logic Bugs
1. **Combat log mislabels every attack as `"Class technique deals X damage."`**
   - **What happens:** Basic attacks, `Shieldbreaker`, and `Ember Strike!` all print `"Class technique deals X damage."` in the encounter log.
   - **Where to look:** `v070.js` (combat log / attack wrapper) and `v090.js` (Ember Strike hook).
   - **How to fix:** Pass or preserve the actual action type/name (`"Basic attack"`, `"Ember Strike"`, or the skill's name) instead of hard-coding `"Class technique"` in the log wrapper.

2. **Inventory item name / slot / icon mismatches**
   - **What happens:**
     - `Keen Lantern Cuirass` dropped assigned to slot **`ring1`** with a `💍` icon (a cuirass is chest armor).
     - `Keen Fenland Charm` dropped in **`ring2`** with a `📿` icon.
     - `Keen Brigandine` (`chest`) showed a `🥷` icon.
     - `Bog Iron` and `Fen Moss` both showed a `🪓` woodcutter axe icon.
   - **Where to look:** `expansion.js` (`ITEM_NAMES` / `generateItem`, ~line 234–250) and `v091.js` (`ICON` regex + `art()`, ~line 18–28).
   - **How to fix:** Audit `ITEM_NAMES` so every noun belongs to its actual slot. In `v091.js`, match item emblems by **`item.slot` / `item.type` first** (and material subtype for ore/wood/herb), only falling back to regex on `item.name` when slot is missing.

3. **Shop economy contradiction & mid-fight purchase inconsistency**
   - **What happens:** The Waystation `Buy Draught` button charges **35 gold for 1**, while the Regional NPC Shop right beside it sells **2 Ashen Draughts for 29 gold (14.5g each)**. Also `Buy Draught` stays enabled during combat while `Rest` and `Visit regional NPC shop` disable.
   - **Where to look:** `v070.js` (regional shop pricing ~line 380–420) and `game.js` / `expansion.js` (Waystation `Buy Draught` button).
   - **How to fix:** Align prices so Waystation and NPC merchants agree (or make merchants slightly cheaper as a deliberate perk, e.g., 25g vs 20g, not 35g vs 14.5g). Disable `Buy Draught` during active combat to match `Rest` and the NPC shop.

4. **Interactive tutorial spotlight misaligned & stuck on Step 2 / 5**
   - **What happens:**
     - Step 1 spotlight (`First stop: the Hunt`) renders shifted downward below the `Hunt` sidebar button while dimming the real button.
     - Step 2 (`Seek an encounter`) sits below the fold on `1280×712`, doesn't auto-scroll into view, and stays stuck on Step 2 even after clicking `Seek an encounter` and starting combat until `Skip guide` is clicked.
   - **Where to look:** `v030.js` / `v091.js` (`#coc-tutorial-backdrop`, tutorial step target selector, scroll/position calculation).
   - **How to fix:** Call `el.scrollIntoView({ block: 'center' })` before measuring `getBoundingClientRect()`, recalculate spotlight on scroll/resize, and ensure Step 2 advances automatically when `player.combat` becomes active.

5. **Skill button stays clickable during enemy response phase**
   - **What happens:** `Basic Commands` disable during `Enemy response`, but `Shieldbreaker` remained marked clickable in the DOM.
   - **Where to look:** `game.js` / `expansion.js` / `v070.js` (combat action button rendering).
   - **How to fix:** Apply the same `disabled` condition (phase guard / action lock) to all skill buttons as `Basic Commands`.

6. **"New tab unlocked" popup queues late & is semi-transparent**
   - **What happens:** Lv2 (`Quest Ledger`, `Skill Grimoire`) and Lv3 (`Travel`) unlock popups did not fire immediately; they surfaced much later (after a defeat at Lv5) with a translucent background letting underlying buttons bleed through.
   - **Where to look:** `v090.js` (`scene()`, `tabs()` ~line 36–76).
   - **How to fix:** Give `.v9-card` a solid opaque `background: var(--panel)` (or higher opacity + `backdrop-filter`). Flush `tabs()` immediately after `levelUpIfReady()` / victory reward resolution instead of waiting for a later unrelated render, and avoid blocking unlock notices behind defeat queues unnecessarily.

7. **Bestiary drop-table display contradicts `v091.js` rarity cap**
   - **What happens:** `v091.js` (`cap()`, lines 32–37) caps Kingdom 1 drops at `rare` (downgrading rolled `epic`/`legendary` items to `rare`), while Bestiary (`expansion.js`, ~line 516) still lists `Epic 3.9%` and `Legendary 0.6%`.
   - **How to fix:** Either reflect the active kingdom's capped rarity odds in the Bestiary UI, or roll directly from the active kingdom's rarity table.

### Visual, Layout & Copy Bugs
8. **Duplicate `SIGILS` pill in the top currency bar**
   - **What happens:** Header displays `0 GOLD | 0 ASH | 0 MARKS | 0 SIGILS | 0 SEALS | 0 SIGILS`.
   - **Where to look:** `v060.js:382` (`updateV060Wallet()` appends a `SIGILS` pill alongside an existing one).
   - **How to fix:** Inspect where the first `SIGILS` pill is added (`v050.js` / `v060.js` / `v070.js`) and deduplicate so each currency appears once.

9. **Settings modal overflows horizontally at `1280×712`**
   - **What happens:** `Settings & Save Archives` is wider than 1280px, causing a horizontal scrollbar, clipping the left column, and pushing `Close` to a far-right column.
   - **Where to look:** `v080.js` / `styles.css` (Settings modal width / grid columns).
   - **How to fix:** Constrain modal width with `max-width: min(980px, 94vw)` and `overflow-x: hidden`, using a clean 1–2 column responsive grid.

10. **Notification Center dropdown clips off the right viewport edge**
    - **What happens:** Clicking the bell icon opens `Recent notices` flush right, clipping notice titles off-screen.
    - **Where to look:** `v070.js` / `styles.css` (`.v070-notif-popover` or bell dropdown CSS).
    - **How to fix:** Anchor with `right: 0; max-width: min(360px, calc(100vw - 24px));` and wrap long notice text.

11. **Stacked toasts overlap active UI & modals**
    - **What happens:** Up to 5 stacked toasts cover `Current Encounter` and the `Item Appraisal` modal header.
    - **How to fix:** Cap visible toasts (e.g., max 2–3), make them slightly more compact, and move `.toast-region` to `bottom-right` or keep its `z-index` below open modals while tightening spacing.

12. **`Forgotten Parchment` (`sepia`) theme appears broken at runtime**
    - **What happens:** Selecting `Forgotten Parchment` visually fell back to the dark brown default (`Ember & Brass`), even though `body[data-theme="sepia"]` exists at `styles.css:843`. `Abyssal Teal` and `Pale Frost` work properly.
    - **Where to look:** `styles.css:843`, `v070.js:908`, and `v090.js:22-28` (theme override selectors).
    - **How to fix:** Verify the `<select>` value matches `sepia`, confirm CSS custom properties are defined for `body[data-theme="sepia"]` with proper contrast, and ensure no later CSS rule overrides them.

13. **Pre-creation sidebar leak**
    - **What happens:** Behind the initial `Forge Your Character` modal, all locked tabs are briefly visible until character creation finishes.
    - **How to fix:** Hide locked tabs via CSS/state whenever `!player` as well as when `player.level < LOCK[tab]`.

14. **Update Log versioning drift**
    - **What happens:** Heading says `Update Log · v0.5.0` with `CURRENT BUILD` tag, two separate `VERSION 0.4.0` sections, and no `v0.3.0`. (No leftover `"spoiler"` text was found.)
    - **Where to look:** `index.html:54`, `v050.js`, `v090.js`, `v091.js` (`COC_UPDATES`).
    - **How to fix:** Make `Update Log` title read `window.COC_VERSION` dynamically, tag only the newest entry (`0.9.1`) as `CURRENT BUILD`, and clean up duplicate `v0.4.0` entries.

15. **Copy, typos, truncation & minor map/UI polish**
    - Grammar: `"a Ashmarked"` → `"an Ashmarked"`, `"A uncommon find"` → `"An uncommon find"` (use an `a/an` helper).
    - `Customize tabs`: fix truncated `<select>` labels, replace `and` with `&`, and disable `↓` on the last item (and `↑` on the first).
    - `Journal & Lore`: 15 of 17 undiscovered fragments all list `Blackroot Hollow` — pull each fragment's actual region name (or `"Unknown Region"`).
    - Travel map: adjust label offsets for `Greyfen Road` / `Drowned Chapel` and bottom `?` over `"THE GLOAM SEA"`; prevent `"Unchallenged"` from overflowing its `GUARDIAN` box.
    - Character creation: 4 class cards in a 3-column grid leave `Warden` orphaned (switch to 2×2 or remove classes in P2); `Ashmarked` and `Wyrmblood` share `♨`.
    - `Quest Ledger`: shows full payouts/boss names (`Avarr at the Cinder Throne`) for sealed chapters and references `"the new v0.7 bonus"`.
    - Combat emblems: `🧝` (player) and `👻` (Lantern Wisp) clash slightly with the dark-fantasy tone; pick moodier glyphs if keeping emoji emblems.

*(Note for next agent: During the cloud browser subagent playtest, `/assets/` requests returned `403` inside the remote sandbox browser. Direct `curl` against `server.py` confirmed HTTP `200` for `/assets/map-gloam.png` and `/assets/audio/exploration.ogg`. Do NOT waste time debugging `server.py` permissions for that—it was a sandbox browser restriction.)*

---

## P1: Balance & Scaling Overhaul (Critical for the 10-Kingdom Vision)

### Exact Findings from v0.9.1 Playtest + Math Audit
- **Current K1 (Lv 1 → 112):** ~1,977,539 total XP (~1,660 regular kills) → **~4.6 hrs (auto)** to **~8.3 hrs (manual)**.
- **Current K2 (Lv 112 → 200):** ~23,530,716 total XP (~1,314 regular kills) → **~3.6 hrs (auto)** to **~6.6 hrs (manual)**. **K2 currently takes FEWER kills than K1!**
- **Total across both kingdoms right now:** only **~8–15 hours** (even faster with quests/commissions/delves)—far short of a 50–150 hr 10-kingdom target unless K3–K10 scale substantially.

### Specific Scaling Bugs to Fix
16. **Remove K2 player-relative rubber-banding (`v060.js:187–189`)**
    - **Problem:** In Veyrath, enemy HP scales off `d.attack` & `d.maxHp`, and enemy ATK scales off `d.maxHp` & `d.defense`. Getting a stronger Legendary/Mythical weapon literally makes enemies bulkier and harder-hitting to match you—**killing the power-scaling fantasy**.
    - **Fix:** Replace with deterministic **zone/level-based scaling curves** (per kingdom multiplier + region tier + boss multiplier) so upgrading gear genuinely makes you faster and stronger against that zone, while higher zones/kingdoms demand stronger gear.

17. **Fix the massive K1 → K2 XP cliff (`v060.js:178, 182, 190`)**
    - **Problem:** At Lv 111 (end of K1), enemies give `~1,790 XP` (**28.8 kills/level**). One level later at Lv 112 (start of K2), enemies jump **7×** to `~12,440 XP` (**4.2 kills/level**). Starting K2 feels way *faster* than ending K1.
    - **Fix:** Smooth the XP-needed curve and enemy XP curve across Lv 1 → 200 so kills/level gradually **rises** from K1 into K2 rather than falling off a cliff.

18. **Smooth the Region 1 → Region 2 damage spike (`Greyfen Road` → `Drowned Chapel`)**
    - **Problem:** At Lv 5 with 3 items and `Iron Oath`, Greyfen mobs hit for `8–11`, while Drowned Chapel mobs immediately hit for **`41–45` normal / `81` heavy** (a 4×–5× jump).
    - **Fix:** Soften early K1 `scale` growth in `game.js:349–351` (currently quadratic: `(29+lv*15)*(1+(lv-1)*0.22)` makes a naked Lv 111 enemy have **42,688 HP / 7,653 ATK**).

19. **Tune combat pacing, healing & drop rates**
    - Tune heavy-blow frequency/multiplier, post-win healing (`8%` scaling up to `50%` at level 1000 — currently implemented in `v091.js:79`), and encounter drop rates alongside the new curves.
    - Keep Kingdom 1 quick and welcoming; K2 noticeably harder with stronger rewards; prepare clean curve parameters for K3–K10.

---

## P2: Core System Changes (From Earlier Roadmap)
20. **Remove the class system** (class choice, class names, class-only skills, and everything tied to them; keep races). Any weapon or spell usable by anyone. Staffs/wands scale with Magic so players can freely switch builds using the Mirror of Unmaking.
21. **Store saves in a local file, not the browser** (`server.py` read/write endpoint), ahead of the Windows `.exe`. Preserve export/import JSON backups.
22. **Race evolution tree:** Everyone starts Human; unlock, then absorb; very hard, very rewarding (approved; a Bloodline tab already exists).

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
27. **Delete unused art files, dead developer-panel code, and stale pre-v0.8.0 docs** (update `tools/check_release.sh` so it checks all active scripts/version instead of stopping at `v070.js`).
28. **Long playtests** including full Kingdom 1 → Kingdom 2 transition and late-game scaling verification.

---

## Later (Only When the Director Says)
29. **Version 1.0: Windows `.exe`** for a friend to test (e.g., Electron or Tauri / PyInstaller). Do **not** call anything `1.0` before then.
