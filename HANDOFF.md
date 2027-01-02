# Crown of Cinders: handoff (v0.9.5, Jan 1 2027)
Run with `launch.bat` / `launch.sh` (`node server.js` on port 3000). Plain HTML/JS, no build step. Player = creative director; developer decides details.
## Code layout
Scripts load in order and wrap each other's globals (`render`, `startEncounter`, `victory`, `toast`): `game`, `expansion`, `v030`, `v040`, `v050`, `v060`, `v070`, `v071`, `v080`, `v090`, `v091`, `v093`, `v094`, `v095`.
- `game.js`: core state, `COC_BALANCE` (exponential `rarityScale` up to `68000` for Cataclysm), `cocItemSellValue()`, clearable `currentTitle()`, `None (Clear Title)` chip, 10-tier rarity sort, `cocConfirm()`, atomic `/api/save`.
- `v030.js`: true 10-tier `RARITY_ORDER`, `combatArchive` cap `5,000` + confirmed `Clear All`, SVG sigil icons & rarity frames inside `inspectEnemy()` drop modal.
- `v060.js`: Kingdoms, Travel maps (`assets/map-gloam.png`, `assets/map-veyreth.png`), `3.5×` inter-kingdom crossing time using `cocMountSpeedMult()`, updated two-kingdom Travel footnote.
- `v093.js`: inline SVG sigils, wide 2-col Settings CSS Grid, top-right toasts, topbar hero badge (respects cleared title + `data-v95-title`), instant Stop Auto & Retreat, combat procs.
- `v094.js`: skill mechanical readouts, Skill Mastery (`I–V`), Combo Chain, Status Effects, Weaknesses, Elites, Bestiary Mastery, Roadside Events, Inventory QoL, Chronicle Code (unlocks K2 `veyrethOpen`, all 6 mounts, prestige titles, 11-piece million-scale Cataclysm/Immortal/Divine kit).
- `v095.js`: rich semantic color variety across all 9 themes, berserk animated rarity auras (Prismatic → Cataclysm supernova), difficulty-scaled title auras, duplicate item stacking (`×N`), Sell Value / Salvage strip in Item Details, Hunt skill scrolling + search + unlimited pin-to-top, 6-mount Kingdom Stable, Sovereign Set Bonus (`4/6/8`), `COC_VERSION = '0.9.5'`.
- `server.js`: Express static server with atomic `data/save.json` endpoints (`GET/POST /api/save`) and release archive route (`GET /download`).
## Director's rules
Use theme CSS variables plus harmonious semantic accents. Plain in-game pop-ups, no redundant text, keep update log and docs current. Developer panel stays removed. Breaking saves is allowed when stated clearly. Do not call anything `1.0` until the Windows `.exe` is ready.
## Save migration note (v0.9.5)
Existing saves carry forward automatically; `ownedMounts`, `activeMount`, and `pinnedSkills` initialize lazily on load.
## Still to do
See `TODO.md` for P3 (script consolidation before adding Kingdoms 3–10) and P4 (Windows `.exe` later).
