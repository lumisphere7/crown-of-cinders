# Development Direction — v0.7.0

**Date:** December 30, 2026  
**Release:** The Waystation Update

This document records the current creative direction and the implementation choices made for v0.7.0. The canonical continuity document remains `READ ME - FULL DEVELOPMENT STATUS.md`.

## Current platform and engineering constraints

- The project is desktop-browser-only. The creative director explicitly cancelled the Android/PWA effort; do not bring back native wrappers, phone installation, LAN exposure, or mobile navigation unless asked again.
- Primary desktop environment is Arch Linux / Hyprland. Keep the local Python launcher working and open the game automatically in the default browser.
- Preserve `crownOfCinders.local.v1`. Migration must be additive. Existing settings, character slots, gear, progress, and histories must survive version changes.
- Continue using the existing modular script sequence. Add a new extension layer rather than replacing the game or flattening its architecture.
- Keep the local-first game playable without a remote service. The user has allowed internet use where useful, but it is not a requirement for normal gameplay.
- Do not claim full browser QA or a bug-free release unless a real interactive test has been completed.

## Player feedback incorporated into v0.7

- The launcher did not open a browser reliably: `server.py` now opens the local page after the server starts.
- Music should begin at startup: v0.7 attempts the soundtrack on page load and retries on the first input if browser autoplay restrictions block it.
- The first Hunt encounter press was unreliable: a single capture-phase handler now performs the encounter-start action.
- Combat names were visually hard to read: names now wrap and explicitly remove strike-through/decorative line treatments.
- Basic attacks and class techniques need separate motion: v0.7 adds distinct action cues.
- Defeat feedback should remain visible: the defeated enemy stays in the battle panel for the animation, and the result banner is placed immediately above the Encounter heading.
- A short transition lock prevents another hunt from starting too abruptly.
- Auto-combat must continue into a new encounter and use only basic commands. Its decision order is field medicine at low health, guard under meaningful threat, retreat at critical health without medicine, otherwise basic attack.
- The Notification Center stores recent notices, tracks unread count, supports individual dismissal and clear-all, and toasts last 6.5 seconds with a close button.
- The sidebar groups tabs into collapsible categories. Quick Access and a local tab manager allow pinning, category assignment, and reordering.
- Every Waystation has a dedicated NPC Shop button. Two merchants are selected per region; daily stock is generated from regional item/material data and eligible class techniques.
- Empty equipment slots open a compatible-item picker; replacing gear returns the previously equipped item to inventory.
- Sixteen unique equipment/item icons supplement the existing sprite library.
- Main and optional quest rewards should be more valuable and clearly shown. v0.7 adds one-time chapter bounties, a commission bonus, and a Quest Ledger reward summary.
- The Travel atlas needs a more interesting silhouette and terrain. v0.7 replaces the broad land shape with irregular landmasses and terrain overlays.
- Add visual themes and more transparency/blur while preserving readable contrast.

## Important design decisions

- Regional merchant stock is saved under the relevant zone and changes once per UTC day. Purchases use the existing currency and progression objects; no second inventory system was created.
- Technique codices require the character to meet the skill level and skill-point cost. They do not bypass class identity or the current skill tree.
- Quest bonuses are one-time claims. Older saves are not retroactively paid to avoid duplicating rewards that may already have been earned under prior rules.
- Auto-combat deliberately does not use class techniques or spend mana. The player retains control of manual skill use.
- The new enemy defeat animation runs before the existing victory/reward handler clears combat. This preserves the established combat/reward system while keeping the visual result on screen.
- The five-kill guardian gate is kept consistent between the button and encounter-start logic.
- Settings migration now spreads existing `parsed.settings` into the loaded settings object before applying the legacy sound default; it no longer discards later-version settings.

## Remaining player playtest targets

1. Load the current character in the same browser profile and check name, race, class, level, equipment, quest state, resources, settings, and inventory.
2. Confirm the browser opens from `launch.sh`; verify `--no-browser` suppresses that behavior.
3. Confirm music begins on load where autoplay is allowed; click once if the browser blocks it.
4. Start one encounter with one click. Test attack, guard, potion, retreat, technique animation, enemy defeat animation, and the next-encounter delay.
5. Turn on auto-combat and check that it uses basic commands only, makes sensible health/guard/retreat decisions, and starts another encounter after victory.
6. Visit several low- and high-level Waystations. Inspect merchants, regional materials, gear, skill codices, pricing, purchases, sold-out state, and next-day stock rotation.
7. Open Inventory and test each empty slot, comparing and equipping compatible pieces.
8. Generate notices, open the Notification Center, dismiss one, clear all, then reload to confirm history persistence.
9. Pin/reorder tabs, move a tab between groups, collapse categories, then reload to confirm the arrangement is local and persistent.
10. Inspect quest rewards, complete an objective or commission, and verify the added payout occurs once.

