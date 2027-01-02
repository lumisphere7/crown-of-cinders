# Playtest Feedback — v0.9.2 (Fresh Save Review)

**Tester:** Creative Director  
**Date:** January 1, 2027  
**Build tested:** v0.9.2 (fresh save file)

## Summary of Issues & Requested Changes

### Priority 1 — Interface Regressions, Clarity & Core Controls
1. **Default interface size is too large** — Default UI scale should be **Standard (1.0)** instead of Large (1.15).
2. **Tutorial spotlight box is broken** — The highlight box misses the Hunt tab, Seek Encounter button, and Basic Attack button. Needs exact positioning at all UI scales and after scrolling/resizing.
3. **Top-right toast notifications regressed** — Notifications moved to the bottom-right in v0.9.2. Restore them to the **top-right**, below open modals so they never cover dialogs.
4. **Wide two-column Settings menu regressed** — Restore the wide two-column layout where settings are visible at a glance without scrolling, and remove unnecessary divider lines.
5. **Topbar icon centering & player identity strip** — Center the Settings gear and Notification bell icons precisely inside their buttons, and add a centered topbar readout showing **Player Name · Level · Active Title**.
6. **Auto-combat trap during resolving actions** — Provide an instant **Exit Auto-Combat** / **Retreat** option that cancels pending combat timers immediately, even while an action is mid-resolution.
7. **Browser `confirm()` popup on Forge Salvage** — Replace browser confirmation dialogs (Salvage, Delete Save Slot) with clean in-game popups matching the Character "Spend all" confirmation.

### Priority 2 — Visual Craft & Inventory Usability
8. **Remove all emojis** — Replace emojis used for equipment items, the player, and enemies with a cohesive dark-fantasy alternative (**inline SVG heraldic/line-art sigils** styled with theme variables).
9. **Upgrade rarity auras** — Make each of the 10 rarities feel genuinely distinct and special with layered ambient halos, refined metallic/spectral borders, and restrained motion on higher tiers rather than harsh neon outlines.
10. **Carried items icon alignment & scrolling list** — Center/align item icons properly inside `.item-row`, and ensure Carried Items scrolls cleanly inside its own panel container rather than stretching the whole page.

### Priority 3 — Combat Depth, Stats, Passives & Bloodlines
11. **Expand combat stats** — Add **Lifesteal**, **Counter Chance** (riposte), **Armor Pierce**, **Reflect (Thorns)**, **Mana Leech**, and **Double Strike** across equipment items, item details/comparison, Character/Inventory stat strips, and skills.
12. **Proc-based passive skills & stronger skill value** — Upgrade passive skills so many trigger exciting percentage-chance combat events (e.g., countering an incoming hit back for **1.5× damage**, siphoning HP, striking twice, shredding armor), and boost skill value so investing in skills matters deeply—especially late game.
13. **Stronger, higher-impact Bloodlines** — Make unlocking and absorbing bloodlines significantly stronger and more rewarding, granting both higher core multipliers and unique combat procs (lifesteal, counter, double strike, armor pierce, reflect, mana leech).

## Target Version
All 13 items above are prioritized and implemented in **v0.9.3**.
