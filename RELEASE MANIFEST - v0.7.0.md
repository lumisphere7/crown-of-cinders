# Release Manifest — Crown of Cinders v0.7.0

**Release name:** The Waystation Update  
**Date:** December 30, 2026  
**Target:** Desktop browser, local loopback server

## Included

- Additive v0.7 systems in `v070.js`.
- Updated settings migration in `game.js`.
- Admin-console access hash for the requested local code.
- Desktop-only launcher and loopback-only server.
- New equipment icon assets under `assets/equipment-icons/`.
- Updated release notes, development direction, canonical status, and test notes.

## Compatibility

- Keeps the existing `crownOfCinders.local.v1` browser save key.
- Keeps existing character slots, inventory, equipment, progression, and prior app settings.
- Adds only new optional app/player properties for notifications, nav preferences, merchant stock, encounter cooldown, and one-time rewards.

## Validation

- JavaScript syntax checks and Python compilation pass.
- Release checker passes, including local HTTP delivery and archive-content checks.
- ZIP integrity check passes.
- Interactive browser testing in this build environment was attempted, but the browser's local-page navigation policy restricted a normal localhost/file URL session. A limited in-memory DOM smoke test was used instead; full player playtesting on the target desktop is still required.
