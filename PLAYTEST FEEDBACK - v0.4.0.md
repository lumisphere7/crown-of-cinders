# Playtest Feedback — v0.4.0

**Captured:** December 30, 2026  
**Implemented in:** v0.5.0 — The Cartographer's Table

## Confirmed issues and requests

1. **Settings did not show the new controls.** The player could not find music volume or the Chronicler's Console. Root cause found in script/listener order: the Settings header button retained an older function reference after later scripts wrapped the Settings renderer. v0.5.0 replaces and rebinds the button after all scripts load, then verifies the controls exist and adds fallbacks if they do not.
2. **Map should be zoomed out and feel like a proper fantasy map.** Replaced the cramped map view with a wider atlas illustration, terrain detail, coast, river, compass rose, sea labels, and less visual connector clutter. Existing marker selection and travel flow are retained.
3. **More progression and balance.** Added permanent mastery, an equipment salvage/tempering loop, and regional commissions. Added more high-level class-skill nodes as groundwork for the next world tiers.
4. **Keep growing the game.** Continue treating the current twelve regions as early campaign content, not the full game. Continue expanding visual and gameplay systems while preserving the no-reset progression philosophy.

## General playtest observations

- The player liked the v0.4 visual themes, inventory, and combat presentation.
- The four-track soundtrack was considered a meaningful improvement over the earlier synth loop; the new request focused on making the volume controls actually reachable in Settings.
- User asked for the map to support substantial future expansion.

## v0.5.0 verification focus

- Open Settings from the header and confirm live music controls and Chronicler's Console gate are visible.
- Change music volume while a track is playing, close/reopen Settings, and restart to confirm the value persists.
- Unlock the Console using the existing v0.4 key. It remains session-unlocked.
- Open Travel and inspect the zoomed-out atlas at multiple interface sizes; verify each marker still selects the correct region and travel remains a separate confirmation.
- Open the Reliquary Forge, salvage one spare item, and confirm Forge Shards are added.
- Temper an equipped item only after reading its irreversible cost and stat change.
- Open Discipline Mastery at level 10 or higher and check the available point count.
- Complete a Field Commission and verify the same claim cannot be repeated.

## Interpretation notes

The player's request to "go crazy" means take initiative on content, polish, and quality-of-life. It does not mean every passing thought should become a feature. Reading dialogue aloud and incidental narration are not automatically change requests. The user values honest status reports and expects clear separation between implemented features, planned features, and unverified behaviour.
