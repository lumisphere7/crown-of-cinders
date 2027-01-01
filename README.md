# Crown of Cinders

A private, single-player dark-fantasy RPG in active development.

**Current release:** v0.9.1 — The Waystation Update  
**Primary target:** Desktop browser on Arch Linux / Hyprland  
**Runtime:** HTML, CSS, JavaScript, SVG/PNG assets, Python 3 standard-library server

## Desktop launch

1. Extract the ZIP.
2. Open a terminal inside the `CrownOfCinders` folder.
3. Run:

```bash
./launch.sh
```

4. The server opens the game in your default browser at `http://127.0.0.1:8765/`.
5. Keep the terminal open while playing. Stop the server with `Ctrl+C`.

Python 3 is required. No game engine, npm install, or external service is needed for normal gameplay. Use `./launch.sh --no-browser` to start the server without opening a browser window.

## Save safety

The existing browser key remains `crownOfCinders.local.v1`. Saves are not inside the ZIP. Keep using the same browser profile and address across desktop releases. Export a JSON backup from Settings before major updates or developer-console experiments.

The v0.7 loader now retains all previously saved app settings instead of rebuilding the settings object with only the legacy sound toggle. Existing character slots, equipment, progression, and the save key are preserved. New navigation preferences, shop stock, notifications, and reward claims are additive.

## Chronicler's Console

Open Settings using the gear in the game header. The Chronicler's Console is at the bottom. The local access code is `lumi`. This is a client-side convenience lock, not strong security.

## v0.9.1 highlights

- One-press encounter start and a visible 2.5-second enemy-defeat animation, followed by a short encounter cooldown.
- Auto-combat can seek the next encounter and uses basic attack, guard, Ashen Draughts, and retreat decisions. It never spends class techniques.
- Distinct visual cues for weapon attacks and class techniques.
- Two randomized regional merchants at each waystation, with persistent daily stock: equipment, materials, supplies, and class technique codices.
- Clickable empty loadout slots and a larger set of sixteen original, distinct equipment/item icons.
- Notification Center with recent-notice history, individual dismissal, clear-all, and 6.5-second dismissible toasts.
- Collapsible sidebar categories and a local tab manager for pinning, moving, and reordering pages.
- Additional chapter and Field Commission rewards, with a visible Quest Ledger reward panel.
- More detailed, irregular world-map landforms and terrain, four additional themes, and translucent menu surfaces.
- The launch scripts open the game automatically in the default browser.
- The Android/PWA/LAN delivery path has been removed; this is a desktop-browser project.

## Soundtrack note

The game attempts to start the soundtrack when the page opens. Some browsers block audible autoplay until the first user interaction; in that case it retries on the first click or key press. The existing Settings volume and arrangement controls remain available.

## Project documents

- `READ ME - FULL DEVELOPMENT STATUS.md` — canonical project state and future-chat handoff.
- `CHANGELOG.md` — release history.
- `DESIGN DOCUMENT.md` — game vision and design.
- `TESTING NOTES.md` — checks and unverified areas.
- `DEVELOPMENT DIRECTION - v0.9.1.md` — latest creative direction and implementation notes.
- `PLAYTEST FEEDBACK - v0.1.0.md` through `v0.4.0.md` — historical playtest notes.
- `assets/audio/README.md` and `THIRD-PARTY NOTICES.md` — soundtrack and asset provenance.

## Technical note

This is a browser application served by Python's standard-library HTTP server, not a compiled `.exe`, native Linux binary, or Android APK. The local server binds to `127.0.0.1` only.
