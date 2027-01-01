# Testing Notes — v0.7.0

**Build date:** 2026-12-30  
**Test scope:** JavaScript syntax checks, Python compilation, script ordering, static asset checks, local HTTP response, source-level save/migration review, and ZIP integrity. Full interactive Chromium testing was attempted but blocked by the build environment's browser restrictions.

## Automated / static checks

| Check | Result | Notes |
|---|---|---|
| `node --check game.js` | PASS | No JavaScript syntax errors. |
| `node --check expansion.js` | PASS | No JavaScript syntax errors. |
| `node --check v030.js` | PASS | No JavaScript syntax errors. |
| `node --check v040.js` | PASS | No JavaScript syntax errors. |
| `node --check v050.js` | PASS | No JavaScript syntax errors. |
| Python launcher compilation | PASS | `python3 -m py_compile server.py` completed. |
| Script load order | PASS | `index.html` loads base game and previous expansions before `v050.js`. |
| Settings rebind present | PASS by source inspection | Final script replaces the Settings button and binds it to final `window.openSettings`. |
| Settings safeguard present | PASS by source inspection | Music and admin fallback markup is checked after prior renderer executes. |
| Map region key coverage | PASS by source inspection | All twelve region IDs have atlas positions; original selectors are retained. |
| Save schema continuity | PASS by source inspection | Uses `crownOfCinders.local.v1`; v0.5 fields are additive. |
| Mastery / Forge / Commission hooks | PASS by source inspection | UI event hooks, action functions, and player schema fields are present. |
| Python local server | PASS | Local app shell and static files were returned by the standard-library server during build checks. |
| ZIP archive integrity | PASS | `unzip -t` completed with no archive errors. |
| Full browser interaction | BLOCKED | The build environment blocks Chromium navigation to local URLs. This is not evidence of a game defect, but the player's Arch session is needed for end-to-end verification. |

## Code-level review

- The Settings button was wired before later update scripts wrapped the Settings renderer. v0.5.0 rebinds it at the end of the load sequence.
- The v0.5 Settings wrapper calls the v0.4 Settings renderer, then checks the modal for soundtrack controls and the admin gate. It reuses the previous volume controller and delegated admin unlock action when they exist.
- The new map renderer takes existing `[data-region-select]` marker nodes from the previous travel renderer, repositions them on the atlas, and preserves their data attributes.
- New player fields are initialized using defaults and do not intentionally reset prior progress.
- Forge tempering stores `forgeBaseStats` once, then recalculates upgrades from that baseline to prevent repeated compounding.
- Commission claims use a key made from region ID and objective ID; each objective can be claimed once per region.
- Mastery points are calculated from character level; no prestige/rebirth reset is introduced.

## Required player-side test checklist

1. Update using the new folder but keep the same browser profile and `http://127.0.0.1:8765/` address. Confirm name, race, class, equipment, supplies, progress, and settings remain intact.
2. Click Settings from the header. Verify the music toggle, volume slider, arrangement select, and Chronicler's Console gate appear.
3. Move the volume slider while music plays. Test 0%, a middle level, and a high level. Close/reopen Settings and restart the local game to confirm persistence.
4. Unlock the Chronicler's Console with the same key supplied in the v0.4.0 handoff. Confirm it unlocks for that session and offers the expected testing controls.
5. Open Travel at Normal, Large, and Very Large interface sizes. Verify the atlas is readable, no connector spaghetti is present, and selecting a region opens its detail/confirmation state rather than instantly travelling.
6. Visit the Reliquary Forge. Salvage only a clearly spare item and confirm Forge Shards update. Check tempering cost and stat change before committing.
7. Open Discipline Mastery. At level 10 or above, check that earned/spent/available point counts are coherent and that selected bonuses appear on character stats.
8. Open Field Commissions. Complete/claim a patrol or guardian bounty; revisit the page and verify the claim cannot be repeated.
9. Use class skills and verify their names/effects appear in combat logs.
10. Export a save backup before using high-impact developer actions or experimenting with a main character.

## Known limitations / honest caveats

- No end-to-end visual/browser interaction test could be run in the build environment. Do not label the game bug-free.
- The atlas is an SVG cartographic illustration with pixel-oriented rendering; it is not yet a hand-painted tile map or fully handcrafted pixel-art world map.
- The Forge, Mastery, and Commission reward curves are first-pass values and need actual player balance feedback.
- The current twelve regions are still the early campaign/initial world foundation, not the intended midgame/endgame.
- The Chronicler's Console is client-side and its key gate is not strong security.
- Full racial evolution trees, class specializations, companions, artifact systems, crafting recipes, extensive dungeon content, and the intended 100–200-hour main story/endgame remain planned.


## v0.6.0 test pass — The Kingdoms Update

### Checks performed
- Added reusable `./tools/check_release.sh` to run JavaScript syntax, Python compile, webmanifest, script order, save-key, app-shell asset, and PWA icon checks.
- `node --check` passed for `game.js`, `expansion.js`, `v030.js`, `v040.js`, `v050.js`, and `v060.js` after the release edits.
- A lightweight Node VM harness with a stub DOM loaded `v060.js` and successfully rendered the Kingdoms, Professions, Heritage, Delves, and Codex pages; rendered the Kingdom II atlas and kingdom story ledger; generated a Veyrath enemy; and verified the update-log record.
- The same runtime harness verified all four class skill arrays receive their four new nodes and that the new achievement definitions are registered.
- Python syntax compilation passed for `server.py`.
- HTML parse and webmanifest JSON parse passed.
- Local HTTP checks returned successful responses for the app shell, styles, new script, service worker, manifest, generated sprites, PWA icons, and bundled soundtrack.
- ZIP integrity test passed after packaging.

### Explicitly not tested
- Full interactive browser automation was not completed because the available Chromium environment blocked local page navigation. The VM harness validates JavaScript rendering strings and selected state logic but is not a real browser regression run.
- No real Arch/Hyprland desktop launch was performed by the player after v0.6.
- No Samsung Android handset was available for actual touch, viewport, PWA install, audio, or save-transfer validation.
- Multi-hour economy/balance tests have not been run. Kingdom II stat formulas should be considered first-pass tuning.

### Important manual verification targets for a future play session
1. Open Settings and confirm music toggle, music volume, arrangement selector, and Chronicler's Console are visible from the header Settings button.
2. Create a test character and verify the Kingdoms, Professions, Heritage, Delves, and Codex tabs.
3. On a high-level save, verify Avarr/level-112 gate behavior, travel route selection, region dossier, and actual travel timer.
4. Gather materials, upgrade tools, cook a meal, eat it, and confirm the buff expires while the game is open but does not tick offline.
5. Choose a class specialization at level 60 and inspect derived stats. Learn higher-tier class passives and verify their stats.
6. Complete the Bell-Vault Delve and a Dominion Delve, then verify rewards, seal counts, and return location.
7. Export a save before updating and confirm the same player loads after update.
8. On Android, test portrait/landscape, scroll, combat action buttons, settings sliders, PWA install, offline reload, and JSON save import/export.


## v0.7.0 test pass — The Waystation Update

### Checks recorded
- All seven JavaScript files (`game.js`, `expansion.js`, `v030.js`, `v040.js`, `v050.js`, `v060.js`, `v070.js`) pass `node --check`.
- `server.py` compiles with Python's `py_compile`.
- Release checks verify script order, the original save key, equipment/sprite asset counts, desktop-only references, and local HTTP delivery.
- The desktop server is checked as loopback-only and can be started without browser opening using `--no-browser`.
- The new equipment PNGs are checked for existence and dimensions, and the source sprite-sheet is cropped into sixteen separate icon files.
- Source review confirms the settings loader retains saved settings, and new application/player fields use additive defaults.
- ZIP integrity is checked after packaging.

### Not completed
- No end-to-end browser automation or manual Arch/Hyprland play session has been performed inside this build environment.
- Audio autoplay behavior cannot be guaranteed across browsers; the runtime attempts on load and retries on first user input.
- Auto-combat, merchant balance, daily restock, chapter reward tuning, and all click flows need player playtesting.
- These checks are not a claim that the game is bug-free.

### v0.7.0 player test checklist
1. Load the existing save; verify all settings (theme, UI scale, music volume, music mode), character values, and gear are intact.
2. Test one-click encounter start and ensure the first click shows combat.
3. Use a basic command, then a class technique; confirm the visual cues are different.
4. Defeat an enemy; watch the defeat animation and result placement. Confirm the next encounter is locked briefly.
5. Enable auto-combat. Confirm basic attack, guard, potion, retreat, and automatic next-encounter behavior. Confirm no techniques are used.
6. Open the NPC Shop from the Waystation in at least two regions; purchase and equip one item and one supply/material if affordable.
7. Click empty equipment slots and equip compatible inventory items.
8. Test Notification Center dismissal, clear-all, unread count, and persistence across reload.
9. Customize navigation: pin pages, move a tab to another category, reorder tabs, collapse groups, reload, and confirm persistence.
10. Inspect quest and commission reward panels and verify one-time bonus payouts.

