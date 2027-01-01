# Development Direction — v0.6.0

Date: December 30, 2026

This note records the newest high-level direction from the creative director.

## Current constraints and priorities

- The player is temporarily using a Samsung phone and cannot currently provide desktop playtest commentary. Do not assume that the next release has been manually tested by the player.
- Mobile support is worth pursuing only through a clean responsive/PWA path. Do not create a fragile APK workaround or sacrifice the desktop build. v0.6.0 adds a responsive shell and PWA files but no public hosting.
- The developer retains broad control and should proactively add systems, content, QoL, balance, and polish. Do not ask permission for every individual feature.
- Updates should feel much larger and more content-rich than the previous incremental patches. Do not only implement the literal bullet list in the last message.
- The first twelve regions are Kingdom I, the Gloam Marches. They are the introductory campaign and should become more efficient to progress through.
- Kingdom II should be a real campaign gate with a major increase in power scaling, enemy durability, boss difficulty, item value, and progression. A kingdom is a broad geographic/political region containing several subregions.
- Continue building toward several kingdoms and later extraordinary power levels. Avoid multiversal escalation; god-slaying is the intended upper fantasy.
- Increase UI decoration, animation, and pixel art. Add actual resource/item systems, not only new equipment.
- Mining, Woodcutting, and Cooking were specifically suggested as possible depth systems; v0.6 implements those plus Foraging.
- The story should become more substantial and feel human-written. Quest objectives should remain clear; reading all optional lore must not be mandatory.
- Maintain the existing save, local-first behavior, autosave, and the comprehensive development-status document.

## v0.6 implementation response

- Grouped the original twelve regions under Kingdom I, the Gloam Marches.
- Added Kingdom II, the Veyrath Dominion, with six regions and a gate requiring Avarr's defeat plus level 112.
- Added region-specific resources, four professions, field tools, food crafting/buffs, nine racial Heritage trees, four class specializations, higher-tier class skills, six Delves, a Field Codex, campaign pages, new currencies, and mobile/PWA files.
- Added a larger pixel-art starter asset library and wired those sprites into combat and system pages.
- Reduced early XP requirements and several early/late Gloam quest quotas; lowered regional guardian warmup from five to four enemies.
- Updated the Settings button binding to use the final settings handler after all extension scripts load.

## Open design work

The next updates should continue with companions, artifact/relic loadouts, more complete class evolution trees, expanded race evolution, alchemy, fishing, crafting depth, boss phase mechanics, more regional storytelling, more pixel art, and a much larger second-kingdom/endgame content pool. The third kingdom must not be treated as released until the actual content exists.
