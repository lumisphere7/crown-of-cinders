# Crown of Cinders: handoff (v0.9.1, Dec 31 2026)
Run with launch.bat / launch.sh (server.py). Plain HTML/JS, no build step. Player = creative director; developer decides details.
## Code layout
Scripts load in order and wrap each other's globals (render, startEncounter, victory, toast): game, expansion, v030, v040, v050, v060, v070, v071, v080, v090, v091. v090 holds victory/defeat scenes, heavy blow and Ember Strike, item details, tab unlock levels (LOCK) and theme overrides. Change the LAST override or nothing happens. State: globals `app`, `player`.
Maps: assets/map-gloam.png, map-veyreth.png (pixel art painted by script around MAP_POINTS in v060.js; repaint if points move).
## Director's rules
Visual consistency, no repeated item art, plain in-game pop-ups, no redundant text, keep update log and docs current. Breaking saves is allowed, but say so. Developer panel stays removed.
## 0.9.1
v091.js: emblems replace all art except the travel map (no image generation, no new pixel art), rarity tiers/auras/caps (R, cap), locked-tab hiding, new-item mark, no gear changes mid-fight, victory popup and healing, update log spoilers shown openly. Saves may be broken freely; say so when they are.
## Still to do
See `TODO.md` (updated after the v0.9.1 live playtest + balance math audit, ordered P0 → P4: quick bug/visual fixes first, then K1/K2 scaling overhaul, class removal + file saves, script consolidation, and K3–K10 expansion toward a 50–150 hr playthrough).
## Testing
Use hard-coded colors nowhere new: use theme variables (--panel, --line, --gold, --text, --muted). Combat actions resolve on timers, and rewards are paid about 3 s after the killing blow. Note: `window.victory` is wrapped 7 times across scripts; edit carefully and check `v091.js` first.
Older documents in this folder predate 0.8.0.
