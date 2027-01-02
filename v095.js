(() => {
  'use strict';

  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (t) => {
    const d = document.createElement('span');
    d.textContent = String(t ?? '');
    return d.innerHTML;
  };
  const fmtN = (n) => (typeof fmt === 'function' ? fmt(n) : String(Math.round(Number(n) || 0)));
  const fmtCompact = (n) => {
    const v = Math.abs(Number(n) || 0);
    if (v >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
    if (v >= 1e4) return `${(n / 1e3).toFixed(1)}K`;
    return fmtN(n);
  };

  const RARITY_ORDER = ['cataclysm', 'immortal', 'divine', 'ancient', 'prismatic', 'mythical', 'mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common'];

  // -------------------------------------------------------------------------
  // 1. Styles: Semantic Color Variety, Berserk Rarity Auras, Title Auras,
  //    Mount Stable, Hunt Skill Search/Pin, Stacked Inventory, Sell Value
  // -------------------------------------------------------------------------
  const st = document.createElement('style');
  st.id = 'v095-styles';
  st.textContent = `
/* Rich semantic color variety across ALL 9 themes while preserving theme identity */
:root {
  --v95-shop: #2dd4bf;
  --v95-shop-bg: rgba(45, 212, 191, .11);
  --v95-event: #f59e0b;
  --v95-event-bg: rgba(245, 158, 11, .12);
  --v95-skill: #a78bfa;
  --v95-skill-bg: rgba(167, 139, 250, .11);
  --v95-danger: #f87171;
  --v95-danger-bg: rgba(248, 113, 113, .12);
  --v95-new: #38bdf8;
  --v95-new-bg: rgba(56, 189, 248, .12);
  --v95-craft: #fb923c;
  --v95-craft-bg: rgba(251, 146, 60, .11);
}
body[data-theme="sepia"] {
  --v95-shop: #0f766e;
  --v95-shop-bg: rgba(15, 118, 110, .10);
  --v95-event: #b45309;
  --v95-event-bg: rgba(180, 83, 9, .10);
  --v95-skill: #6d28d9;
  --v95-skill-bg: rgba(109, 40, 217, .09);
  --v95-danger: #b91c1c;
  --v95-danger-bg: rgba(185, 28, 28, .10);
  --v95-new: #0369a1;
  --v95-new-bg: rgba(3, 105, 161, .10);
  --v95-craft: #c2410c;
  --v95-craft-bg: rgba(194, 65, 12, .10);
}

/* Distinct surface/tab accents for immediate visual scanning */
.v070-shop-button, [data-v070-open-shop], .v070-shopkeeper {
  border-color: var(--v95-shop) !important;
  box-shadow: inset 0 0 18px var(--v95-shop-bg) !important;
}
.v070-shop-button, [data-v070-open-shop] {
  background: linear-gradient(90deg, var(--v95-shop-bg), var(--panel-2)) !important;
  color: var(--v95-shop) !important;
  font-weight: 700 !important;
}
.nav-button[data-tab="shop"], .nav-button[data-tab="forge"] { --tab-accent: var(--v95-craft); }
.nav-button[data-tab="skills"], .nav-button[data-tab="delves"] { --tab-accent: var(--v95-skill); }
.nav-button[data-tab="hunt"] { --tab-accent: var(--v95-danger); }
.nav-button[data-tab="travel"], .nav-button[data-tab="kingdoms"] { --tab-accent: var(--v95-shop); }
.nav-button[data-tab="quests"], .nav-button[data-tab="contracts"] { --tab-accent: var(--v95-event); }
.nav-button[data-tab="professions"] { --tab-accent: var(--v95-craft); }
.nav-button[data-tab="inventory"] { --tab-accent: var(--v95-new); }
.nav-button[data-tab].active {
  border-left: 3px solid var(--tab-accent, var(--gold)) !important;
  box-shadow: inset 6px 0 18px -10px var(--tab-accent, var(--gold)) !important;
}
.nav-button[data-tab].active .nav-icon, .nav-button[data-tab]:hover .nav-icon {
  color: var(--tab-accent, var(--gold)) !important;
}
.v94-event-card {
  border-color: var(--v95-event) !important;
  background: linear-gradient(135deg, var(--v95-event-bg), var(--panel) 60%) !important;
  box-shadow: 0 0 28px -8px var(--v95-event-bg) !important;
}
.v94-event-card .eyebrow { color: var(--v95-event) !important; }
.v94-blessings {
  border-color: color-mix(in srgb, var(--v95-event) 55%, var(--line)) !important;
  background: linear-gradient(90deg, var(--v95-event-bg), var(--panel)) !important;
}
.v94-bl-lbl { color: var(--v95-event) !important; }
.v91-new::after {
  background: var(--v95-new) !important;
  color: #06121a !important;
  box-shadow: 0 0 12px var(--v95-new) !important;
  animation: v95PulseDot 1.6s ease-in-out infinite;
}
@keyframes v95PulseDot { 50% { transform: scale(1.18); filter: brightness(1.3); } }
.v060-delve-hero, .v060-delve-card { border-color: color-mix(in srgb, var(--v95-skill) 55%, var(--line)) !important; }
.coc-forge-hero, .v060-profession-hero { border-color: color-mix(in srgb, var(--v95-craft) 55%, var(--line)) !important; }
.v94-chip.elite { border-color: var(--v95-danger) !important; box-shadow: 0 0 14px var(--v95-danger-bg); }
.v94-chip.combo { border-color: var(--v95-event) !important; }

/* =========================================================================
   INSANE ESCALATING RARITY AURAS — DIVINE, IMMORTAL & BERSERK CATACLYSM
   ========================================================================= */
.equipment-grid { overflow: visible !important; position: relative; }
.equipped-tile[data-r], .item-row[data-r] { position: relative; transition: transform .18s ease, z-index .18s; }
.equipped-tile[data-r="divine"], .equipped-tile[data-r="immortal"], .equipped-tile[data-r="cataclysm"] { overflow: visible !important; }

@keyframes v95Spin { to { transform: rotate(360deg); } }
@keyframes v95Angle { to { --v95-ang: 360deg; } }
@property --v95-ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }

@keyframes v95Prism {
  0% { filter: hue-rotate(0deg) saturate(1.25) brightness(1.08); }
  50% { filter: hue-rotate(180deg) saturate(1.45) brightness(1.25); }
  100% { filter: hue-rotate(360deg) saturate(1.25) brightness(1.08); }
}
@keyframes v95DivinePulse {
  0%, 100% {
    box-shadow: 0 0 18px 2px rgba(255,244,180,.55), 0 0 42px 6px rgba(255,214,92,.38), 0 0 68px 10px rgba(255,255,255,.18), inset 0 0 22px rgba(255,240,160,.32);
  }
  50% {
    box-shadow: 0 0 26px 5px rgba(255,250,205,.82), 0 0 62px 12px rgba(255,204,64,.55), 0 0 96px 18px rgba(255,255,255,.30), inset 0 0 34px rgba(255,244,180,.48);
  }
}
@keyframes v95ImmortalPulse {
  0%, 100% {
    box-shadow: 0 0 22px 4px rgba(196,92,255,.72), 0 0 54px 10px rgba(120,60,255,.52), 0 0 88px 16px rgba(56,189,248,.30), inset 0 0 28px rgba(216,130,255,.40);
  }
  50% {
    box-shadow: 0 0 34px 8px rgba(240,120,255,.95), 0 0 78px 18px rgba(139,92,246,.70), 0 0 120px 26px rgba(56,189,248,.48), inset 0 0 42px rgba(245,180,255,.58);
  }
}
@keyframes v95CataclysmBerserk {
  0% {
    box-shadow:
      0 0 22px 5px rgba(255,52,24,.95),
      0 0 54px 14px rgba(255,154,28,.78),
      0 0 92px 24px rgba(220,38,168,.55),
      0 0 135px 32px rgba(255,40,0,.35),
      inset 0 0 34px rgba(255,190,60,.52);
    transform: translateY(0) scale(1);
  }
  33% {
    box-shadow:
      0 0 32px 8px rgba(255,190,28,1),
      0 0 72px 20px rgba(255,32,64,.90),
      0 0 118px 30px rgba(168,85,247,.68),
      0 0 165px 40px rgba(255,110,0,.45),
      inset 0 0 48px rgba(255,70,40,.65);
    transform: translateY(-1px) scale(1.014);
  }
  66% {
    box-shadow:
      0 0 28px 7px rgba(244,63,94,1),
      0 0 68px 18px rgba(255,215,90,.85),
      0 0 108px 28px rgba(56,189,248,.58),
      0 0 150px 36px rgba(220,38,38,.48),
      inset 0 0 40px rgba(255,235,140,.58);
    transform: translateY(0) scale(1.008);
  }
  100% {
    box-shadow:
      0 0 22px 5px rgba(255,52,24,.95),
      0 0 54px 14px rgba(255,154,28,.78),
      0 0 92px 24px rgba(220,38,168,.55),
      0 0 135px 32px rgba(255,40,0,.35),
      inset 0 0 34px rgba(255,190,60,.52);
    transform: translateY(0) scale(1);
  }
}
@keyframes v95TextFlame {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

/* Prismatic */
[data-r="prismatic"] .v91-ico { animation: v95Prism 3.6s linear infinite !important; }
.equipped-tile[data-r="prismatic"], .item-row[data-r="prismatic"] {
  border: 2px solid transparent !important;
  background-image: linear-gradient(var(--panel), var(--panel)), conic-gradient(from var(--v95-ang), #ff4d6d, #ffb13b, #6fcf6a, #38bdf8, #a855f7, #ff4d6d) !important;
  background-origin: border-box !important;
  background-clip: padding-box, border-box !important;
  animation: v95Angle 4.2s linear infinite !important;
  box-shadow: 0 0 18px rgba(185,139,255,.35), inset 0 0 14px rgba(120,210,255,.16) !important;
}
/* Ancient */
.equipped-tile[data-r="ancient"], .item-row[data-r="ancient"] {
  border: 2px solid #2dd4bf !important;
  box-shadow: 0 0 22px rgba(45,212,191,.45), 0 0 42px rgba(245,158,11,.22), inset 0 0 18px rgba(45,212,191,.22) !important;
}
/* Divine */
.equipped-tile[data-r="divine"], .item-row[data-r="divine"], .codex-drop-row[data-r="divine"] {
  border: 2px solid transparent !important;
  background-image: linear-gradient(var(--panel), var(--panel)), conic-gradient(from var(--v95-ang), #fff7c2, #fbbf24, #ffffff, #fde047, #f59e0b, #fff7c2) !important;
  background-origin: border-box !important;
  background-clip: padding-box, border-box !important;
  animation: v95Angle 2.8s linear infinite, v95DivinePulse 2.2s ease-in-out infinite !important;
  z-index: 2;
}
[data-r="divine"] .equipped-name, [data-r="divine"] .item-name {
  background: linear-gradient(90deg, #fffbe0, #facc15, #ffffff, #f59e0b, #fffbe0);
  background-size: 200% auto;
  -webkit-background-clip: text; background-clip: text; color: transparent !important;
  animation: v95TextFlame 2.6s linear infinite;
  text-shadow: 0 0 12px rgba(255,220,90,.45);
  font-weight: 900 !important;
}
/* Immortal */
.equipped-tile[data-r="immortal"], .item-row[data-r="immortal"], .codex-drop-row[data-r="immortal"] {
  border: 3px solid transparent !important;
  background-image: linear-gradient(color-mix(in srgb, #140822 72%, var(--panel)), var(--panel)), conic-gradient(from var(--v95-ang), #e879f9, #7c3aed, #38bdf8, #f472b6, #a855f7, #e879f9) !important;
  background-origin: border-box !important;
  background-clip: padding-box, border-box !important;
  animation: v95Angle 1.9s linear infinite, v95ImmortalPulse 1.8s ease-in-out infinite !important;
  z-index: 3;
}
[data-r="immortal"] .equipped-name, [data-r="immortal"] .item-name {
  background: linear-gradient(90deg, #f5d0fe, #c084fc, #38bdf8, #f472b6, #f5d0fe);
  background-size: 200% auto;
  -webkit-background-clip: text; background-clip: text; color: transparent !important;
  animation: v95TextFlame 1.8s linear infinite;
  text-shadow: 0 0 16px rgba(196,92,255,.55);
  font-weight: 900 !important;
}
/* Cataclysm — BERSERK OVERWHELMING SUPERNOVA */
.equipped-tile[data-r="cataclysm"], .item-row[data-r="cataclysm"], .codex-drop-row[data-r="cataclysm"] {
  border: 3px solid transparent !important;
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255,60,20,.30), transparent 65%),
    linear-gradient(color-mix(in srgb, #1f060a 82%, var(--panel)), var(--panel)),
    conic-gradient(from var(--v95-ang), #ff1a1a, #ffd700, #ff00aa, #00e5ff, #ff6a00, #ffffff, #ff1a1a) !important;
  background-origin: border-box !important;
  background-clip: padding-box, padding-box, border-box !important;
  animation: v95Angle 1.15s linear infinite, v95CataclysmBerserk 1.5s ease-in-out infinite !important;
  z-index: 4;
}
.equipped-tile[data-r="cataclysm"]:hover, .item-row[data-r="cataclysm"]:hover { z-index: 12 !important; }
.equipped-tile[data-r="cataclysm"]::after, .item-row[data-r="cataclysm"]::after {
  content: '';
  position: absolute; inset: -6px; border-radius: inherit; pointer-events: none; z-index: -1;
  background: conic-gradient(from var(--v95-ang), rgba(255,26,26,.45), rgba(255,215,0,.38), rgba(217,70,239,.38), rgba(56,189,248,.30), rgba(255,26,26,.45));
  filter: blur(14px);
  animation: v95Angle 1.8s linear infinite reverse;
}
[data-r="cataclysm"] .v91-ico {
  transform: scale(1.1);
  box-shadow: 0 0 26px 6px rgba(255,70,20,.95), 0 0 48px 10px rgba(255,215,0,.65), inset 0 0 18px rgba(255,255,255,.55) !important;
  animation: v95Prism 1.3s linear infinite !important;
}
[data-r="cataclysm"] .equipped-name, [data-r="cataclysm"] .item-name, [data-r="cataclysm"] h2 {
  background: linear-gradient(90deg, #ff3b1f, #ffd700, #ffffff, #ff0080, #ff6a00, #ff3b1f);
  background-size: 200% auto;
  -webkit-background-clip: text; background-clip: text; color: transparent !important;
  animation: v95TextFlame 1.1s linear infinite;
  text-shadow: 0 0 18px rgba(255,90,20,.65);
  font-weight: 900 !important;
}
/* Ensure sepia theme keeps Cataclysm/Immortal/Divine text and stats crisp & legible */
body[data-theme="sepia"] [data-r="divine"] .equipped-name, body[data-theme="sepia"] [data-r="divine"] .item-name {
  background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #78350f !important; text-shadow: none !important;
}
body[data-theme="sepia"] [data-r="immortal"] .equipped-name, body[data-theme="sepia"] [data-r="immortal"] .item-name {
  background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #581c87 !important; text-shadow: none !important;
}
body[data-theme="sepia"] [data-r="cataclysm"] .equipped-name, body[data-theme="sepia"] [data-r="cataclysm"] .item-name, body[data-theme="sepia"] [data-r="cataclysm"] h2 {
  background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #7f1d1d !important; text-shadow: none !important;
}
body[data-theme="sepia"] .equipped-tile[data-r="cataclysm"] .equipped-stats,
body[data-theme="sepia"] .equipped-tile[data-r="immortal"] .equipped-stats,
body[data-theme="sepia"] .equipped-tile[data-r="divine"] .equipped-stats {
  color: #1f1a14 !important; font-weight: 600;
}
body[data-theme="sepia"] .equipped-tile[data-r="cataclysm"],
body[data-theme="sepia"] .item-row[data-r="cataclysm"] {
  background-image:
    radial-gradient(circle at 50% 0%, rgba(220,38,38,.18), transparent 65%),
    linear-gradient(#f5e6d8, #efe2d0),
    conic-gradient(from var(--v95-ang), #b91c1c, #d97706, #a21caf, #0369a1, #ea580c, #b91c1c) !important;
}
body[data-theme="sepia"] .equipped-tile[data-r="immortal"],
body[data-theme="sepia"] .item-row[data-r="immortal"] {
  background-image:
    linear-gradient(#efe4f5, #ebe0f0),
    conic-gradient(from var(--v95-ang), #9333ea, #6d28d9, #0284c7, #db2777, #9333ea) !important;
}
body[data-theme="sepia"] .equipped-tile[data-r="divine"],
body[data-theme="sepia"] .item-row[data-r="divine"] {
  background-image:
    linear-gradient(#f7eed2, #efe5c8),
    conic-gradient(from var(--v95-ang), #b45309, #eab308, #0f766e, #b45309) !important;
}

/* =========================================================================
   TITLE COLOR VARIETY & DIFFICULTY-SCALED AURAS
   ========================================================================= */
[data-v95-title="Wayfarer"] { color: #cbd5e1 !important; border-color: rgba(148,163,184,.45) !important; }
[data-v95-title="Ashborn"] { color: #fdba74 !important; border-color: rgba(249,115,22,.65) !important; text-shadow: 0 0 10px rgba(249,115,22,.55); }
[data-v95-title="Night Stalker"] { color: #93c5fd !important; border-color: rgba(96,165,250,.65) !important; text-shadow: 0 0 10px rgba(56,189,248,.55); }
[data-v95-title="Crownbreaker"] { color: #fda4af !important; border-color: rgba(244,63,94,.75) !important; text-shadow: 0 0 12px rgba(244,63,94,.65); box-shadow: 0 0 14px rgba(244,63,94,.28); }
[data-v95-title="Dominion Sovereign"] {
  color: #e9d5ff !important; border-color: #a855f7 !important;
  text-shadow: 0 0 14px rgba(168,85,247,.82);
  box-shadow: 0 0 18px rgba(168,85,247,.38), inset 0 0 10px rgba(168,85,247,.22);
}
[data-v95-title="Godslayer"] {
  background: linear-gradient(90deg, #fff7c2, #fbbf24, #ffffff, #fbbf24);
  background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent !important;
  border-color: #fbbf24 !important;
  animation: v95TextFlame 2.2s linear infinite;
  box-shadow: 0 0 22px rgba(251,191,36,.42);
}
[data-v95-title="Architect of Cinders"] {
  background: linear-gradient(90deg, #ff3b1f, #ffd700, #ffffff, #e879f9, #38bdf8, #ff3b1f);
  background-size: 220% auto; -webkit-background-clip: text; background-clip: text; color: transparent !important;
  border-color: #ffd700 !important;
  animation: v95TextFlame 1.5s linear infinite !important;
  font-weight: 800 !important;
  text-shadow: 0 0 14px rgba(255,140,20,.6);
}
/* Keep pill chips & buttons readable (no background-clip hiding text behind pill background) */
.title-chip[data-v95-title="Godslayer"], .title-option[data-v95-title="Godslayer"] {
  background: linear-gradient(135deg, rgba(60,36,8,.92), rgba(32,20,6,.96)) !important;
  -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #fde68a !important;
  border-color: #fbbf24 !important;
  text-shadow: 0 0 12px rgba(251,191,36,.75);
  box-shadow: 0 0 18px rgba(251,191,36,.4), inset 0 0 10px rgba(251,191,36,.2) !important;
}
.title-chip[data-v95-title="Architect of Cinders"], .title-option[data-v95-title="Architect of Cinders"] {
  background: linear-gradient(135deg, rgba(68,14,18,.94), rgba(36,12,48,.95), rgba(52,26,6,.94)) !important;
  -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #fff2b2 !important;
  border-color: #ffd700 !important;
  text-shadow: 0 0 10px rgba(255,95,25,.95), 0 0 20px rgba(232,121,249,.65);
  box-shadow: 0 0 18px rgba(255,110,20,.55), 0 0 34px rgba(232,121,249,.35), inset 0 0 12px rgba(255,215,0,.25) !important;
  animation: none !important;
}
body[data-theme="sepia"] [data-v95-title="Wayfarer"] { color: #475569 !important; }
body[data-theme="sepia"] [data-v95-title="Ashborn"] { color: #9a3412 !important; }
body[data-theme="sepia"] [data-v95-title="Night Stalker"] { color: #1e40af !important; }
body[data-theme="sepia"] [data-v95-title="Crownbreaker"] { color: #9f1239 !important; }
body[data-theme="sepia"] [data-v95-title="Dominion Sovereign"] { color: #6b21a8 !important; }
body[data-theme="sepia"] [data-v95-title="Godslayer"] {
  background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #92400e !important; text-shadow: none !important;
}
body[data-theme="sepia"] [data-v95-title="Architect of Cinders"] {
  background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important;
  color: #7f1d1d !important; text-shadow: none !important;
}
body[data-theme="sepia"] .title-chip[data-v95-title="Godslayer"], body[data-theme="sepia"] .title-option[data-v95-title="Godslayer"] {
  background: #f5ebd1 !important; color: #78350f !important; border-color: #b45309 !important; box-shadow: none !important;
}
body[data-theme="sepia"] .title-chip[data-v95-title="Architect of Cinders"], body[data-theme="sepia"] .title-option[data-v95-title="Architect of Cinders"] {
  background: linear-gradient(135deg, #f8e4dc, #efe0f5) !important; color: #7f1d1d !important; border-color: #991b1b !important; box-shadow: none !important;
}
/* General fallback colors for any other earned title */
[data-v95-title-tier="1"] { color: #7dd3fc !important; border-color: rgba(56,189,248,.5) !important; }
[data-v95-title-tier="2"] { color: #6ee7b7 !important; border-color: rgba(52,211,153,.55) !important; }
[data-v95-title-tier="3"] { color: #fcd34d !important; border-color: rgba(251,191,36,.6) !important; text-shadow: 0 0 8px rgba(251,191,36,.35); }
body[data-theme="sepia"] [data-v95-title-tier="1"] { color: #0369a1 !important; }
body[data-theme="sepia"] [data-v95-title-tier="2"] { color: #0f766e !important; }
body[data-theme="sepia"] [data-v95-title-tier="3"] { color: #92400e !important; }

/* Inventory stack count badge */
.v95-stack-badge {
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: 7px; padding: 1px 7px; border-radius: 999px;
  background: var(--v95-new-bg); border: 1px solid var(--v95-new);
  color: var(--v95-new); font-family: var(--font-mono, monospace); font-size: 10px; font-weight: 800;
}

/* Item details Sell Value / Salvage box */
.v95-value-bar {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
  margin: 12px 0 4px; padding: 10px 14px; border: 1px solid var(--v95-event);
  background: var(--v95-event-bg); font-family: var(--font-mono, monospace); font-size: 12px;
}
.v95-value-bar strong { color: var(--v95-event); font-size: 14px; }

/* Hunt Techniques & Spells scrollable + search + pin */
.v95-skill-tools {
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 6px 0 8px;
}
.v95-skill-tools input {
  flex: 1; min-width: 160px; padding: 7px 11px;
  border: 1px solid var(--v95-skill); background: var(--surface-deep, var(--panel));
  color: var(--text); font-family: var(--font-mono, monospace); font-size: 11px;
}
.v95-skill-tools input:focus { outline: none; box-shadow: 0 0 0 2px var(--v95-skill-bg); }
.v95-pin-count {
  padding: 5px 10px; border: 1px solid var(--v95-event); background: var(--v95-event-bg);
  color: var(--v95-event); font-family: var(--font-mono, monospace); font-size: 10px; letter-spacing: .06em;
}
.combat-skill-grid.v95-scrollable {
  max-height: 265px !important; overflow-y: auto !important; padding: 4px 6px 4px 2px;
  scrollbar-width: thin; scrollbar-color: var(--v95-skill) transparent;
}
.v95-skill-wrap {
  position: relative; display: flex; align-items: stretch; gap: 0;
}
.v95-skill-wrap > button:first-child { flex: 1; padding-right: 36px !important; text-align: left; }
.v95-skill-wrap.pinned > button:first-child {
  border-color: var(--v95-event) !important;
  background: linear-gradient(90deg, var(--v95-event-bg), var(--panel-2)) !important;
}
.v95-pin-btn {
  position: absolute; right: 5px; top: 50%; transform: translateY(-50%);
  width: 26px; height: 26px; padding: 0; display: grid; place-items: center;
  border: 1px solid var(--line); background: var(--panel); color: var(--muted);
  cursor: pointer; font-size: 12px; z-index: 2; border-radius: 4px;
}
.v95-pin-btn:hover { border-color: var(--v95-event); color: var(--v95-event); }
.v95-pin-btn.active { border-color: var(--v95-event); background: var(--v95-event-bg); color: var(--v95-event); }

/* Kingdom Stables (Mount System) */
.v95-stables-panel {
  margin-top: 14px; border: 1px solid var(--v95-craft) !important;
  background: linear-gradient(180deg, var(--v95-craft-bg), var(--panel) 45%) !important;
}
.v95-mount-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
.v95-mount-card {
  padding: 12px 14px; border: 1px solid var(--line); background: var(--panel-2);
  display: flex; flex-direction: column; gap: 6px;
}
.v95-mount-card.active { border-color: var(--v95-event); box-shadow: 0 0 18px var(--v95-event-bg); }
.v95-mount-card.owned:not(.active) { border-color: var(--v95-shop); }
.v95-mount-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
.v95-mount-head strong { font-family: var(--font-display, Georgia, serif); font-size: 14px; color: var(--text); }
.v95-mount-spd {
  padding: 2px 7px; font-family: var(--font-mono, monospace); font-size: 10px; font-weight: 700;
  color: var(--v95-shop); border: 1px solid var(--v95-shop); background: var(--v95-shop-bg);
}
.v95-mount-k { font-family: var(--font-mono, monospace); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
.v95-mount-card p { font-size: 12px; color: var(--muted); margin: 0; line-height: 1.4; }
.v95-mount-foot { margin-top: auto; padding-top: 6px; display: flex; justify-content: space-between; align-items: center; gap: 6px; }

/* Sovereign Set Bonus banner */
.v95-set-banner {
  margin: 10px 0 12px; padding: 10px 14px; border: 1px solid var(--gold);
  background: linear-gradient(90deg, rgba(255,140,20,.14), rgba(168,85,247,.12), var(--panel));
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
  font-family: var(--font-mono, monospace); font-size: 11px;
}
.v95-set-banner strong { color: var(--gold-bright); letter-spacing: .06em; }

/* Travel map crisp vignette + enhanced pin glow */
.v060-map-canvas { box-shadow: inset 0 0 60px rgba(0,0,0,.48); }
.v060-map-pin.current {
  border-color: var(--v95-event) !important;
  box-shadow: 0 0 18px var(--v95-event), 0 0 34px var(--v95-event-bg) !important;
}
.v060-map-pin.revealed:not(.visited):not(.fogged) {
  border-color: var(--v95-new) !important;
  box-shadow: 0 0 14px var(--v95-new-bg) !important;
}

/* Enemy drop rows inside Bestiary modal */
.codex-drop-row { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border: 1px solid var(--line); background: var(--panel-2); border-radius: 6px; }
.codex-drop-icon .v91-ico { width: 42px; height: 42px; }

/* Compact stat formatting inside equipped tiles when values hit millions */
.equipped-stats { font-size: 10px !important; line-height: 1.35 !important; }

@media (prefers-reduced-motion: reduce) {
  .equipped-tile[data-r], .item-row[data-r], .v91-ico, [data-v95-title], .v91-new::after {
    animation: none !important;
  }
}
`;
  document.head.append(st);

  // -------------------------------------------------------------------------
  // 2. Mount System (6 unlockable mounts across both kingdoms)
  // -------------------------------------------------------------------------
  const MOUNTS = [
    { id: 'marcher_horse', name: "Marcher's Horse", kingdom: 'gloam', mult: 0.80, cost: 150, desc: 'Dependable greyfen road horse bred for wet miles and long watches.', req: () => true, reqLabel: 'Available immediately' },
    { id: 'lantern_strider', name: 'Lantern Strider', kingdom: 'gloam', mult: 0.68, cost: 1200, desc: 'A marsh-bred steed fitted with cold-burning guide lanterns that cut fog delays.', req: (p) => (p.level || 1) >= 20, reqLabel: 'Level 20+' },
    { id: 'ashen_courser', name: 'Ashen Courser', kingdom: 'gloam', mult: 0.58, cost: 8000, desc: 'Outruns ember winds across Blackspire and the Cinder Throne.', req: (p) => (p.level || 1) >= 55 || !!p.kingdomFlags?.gloamCleared, reqLabel: 'Level 55+ or clear Gloam' },
    { id: 'sable_charger', name: 'Sable Charger', kingdom: 'veyreth', mult: 0.52, cost: 45000, desc: 'Iron-barded Dominion warhorse built for the Crownless Strait crossings.', req: (p) => !!p.kingdomFlags?.veyrethOpen, reqLabel: 'Unlock Veyrath Dominion' },
    { id: 'mourning_wyrmling', name: 'Mourning Wyrmling', kingdom: 'veyreth', mult: 0.44, cost: 200000, desc: 'A gaunt obsidian drake that glides above magma fissures and gallows winds.', req: (p) => !!p.kingdomFlags?.veyrethOpen && (p.level || 1) >= 135, reqLabel: 'Veyrath + Level 135+' },
    { id: 'dawnbreaker_stag', name: 'Dawnbreaker Stag', kingdom: 'veyreth', mult: 0.35, cost: 750000, desc: 'Mythic pale-gold hart crowned with solar antlers. Fastest mount in the chronicle.', req: (p) => !!p.kingdomFlags?.veyrethOpen && (p.level || 1) >= 165, reqLabel: 'Veyrath + Level 165+' },
  ];

  function ensureV95State() {
    if (!player) return;
    if (!Array.isArray(player.ownedMounts)) {
      player.ownedMounts = player.mountTier > 0 ? ['marcher_horse'] : [];
    }
    if (player.ownedMounts.length && !player.activeMount) {
      player.activeMount = player.ownedMounts[player.ownedMounts.length - 1];
    }
    if (!Array.isArray(player.pinnedSkills)) player.pinnedSkills = [];
  }

  window.cocMountSpeedMult = function () {
    if (!player) return 1;
    ensureV95State();
    const active = MOUNTS.find((m) => m.id === player.activeMount && player.ownedMounts.includes(m.id));
    if (active) return active.mult;
    return player.mountTier > 0 ? 0.80 : 1;
  };

  function renderStables() {
    if (activeTab !== 'travel' || !player) return;
    const slot = q('#v95-stables-slot');
    if (!slot || q('.v95-stables-panel', slot)) return;
    ensureV95State();
    const activeM = MOUNTS.find((m) => m.id === player.activeMount);
    const speedPct = activeM ? Math.round((1 - activeM.mult) * 100) : 0;
    const panel = document.createElement('div');
    panel.className = 'panel v95-stables-panel';
    panel.innerHTML = `<div class="panel-header"><div><div class="panel-title">KINGDOM STABLES · MOUNTS</div><span class="panel-kicker">${activeM ? `Active: ${esc(activeM.name)} (${speedPct}% faster travel)` : 'Travelling on foot — unlock a mount to speed up routes & strait crossings'}</span></div><span class="tag">${player.ownedMounts.length} / ${MOUNTS.length} OWNED</span></div>
      <div class="panel-body"><div class="v95-mount-grid">${MOUNTS.map((m) => {
        const owned = player.ownedMounts.includes(m.id);
        const active = player.activeMount === m.id && owned;
        const canBuy = !owned && m.req(player) && player.gold >= m.cost;
        const pct = Math.round((1 - m.mult) * 100);
        return `<div class="v95-mount-card ${active ? 'active' : owned ? 'owned' : ''}">
          <div class="v95-mount-k">${m.kingdom === 'veyreth' ? 'Veyrath Dominion' : 'Gloam Marches'}</div>
          <div class="v95-mount-head"><strong>${esc(m.name)}</strong><span class="v95-mount-spd">-${pct}% TIME</span></div>
          <p>${esc(m.desc)}</p>
          <div class="v95-mount-foot">
            <small class="muted">${owned ? 'Unlocked' : esc(m.reqLabel)}</small>
            ${active ? '<span class="tag">RIDING</span>' : owned ? `<button class="button small secondary" data-v95-ride="${m.id}">Ride</button>` : `<button class="button small" data-v95-buy-mount="${m.id}" ${canBuy ? '' : 'disabled'}>Buy · ${fmtN(m.cost)}g</button>`}
          </div>
        </div>`;
      }).join('')}</div></div>`;
    slot.appendChild(panel);
    qa('[data-v95-buy-mount]', panel).forEach((btn) => {
      btn.onclick = () => {
        const m = MOUNTS.find((x) => x.id === btn.dataset.v95BuyMount);
        if (!m || !m.req(player) || player.gold < m.cost) return;
        player.gold -= m.cost;
        player.ownedMounts = [...new Set([...player.ownedMounts, m.id])];
        player.activeMount = m.id;
        player.mountTier = Math.max(player.mountTier || 0, 1);
        toast(`Unlocked & mounted ${m.name}! (${Math.round((1 - m.mult) * 100)}% faster travel)`, 'good');
        saveApp();
        window.render();
      };
    });
    qa('[data-v95-ride]', panel).forEach((btn) => {
      btn.onclick = () => {
        const m = MOUNTS.find((x) => x.id === btn.dataset.v95Ride);
        if (!m || !player.ownedMounts.includes(m.id)) return;
        player.activeMount = m.id;
        toast(`Now riding ${m.name} (-${Math.round((1 - m.mult) * 100)}% travel time).`, 'good');
        saveApp();
        window.render();
      };
    });
  }

  // -------------------------------------------------------------------------
  // 3. Sovereign Tier Set Bonus (4+ / 6+ / 8+ Divine/Immortal/Cataclysm gear)
  // -------------------------------------------------------------------------
  function sovereignCount(p = player) {
    if (!p?.equipment) return 0;
    return Object.values(p.equipment).filter((it) => it && ['divine', 'immortal', 'cataclysm'].includes(it.rarity)).length;
  }
  const prevDerived = window.derived;
  window.derived = function (p = player) {
    const d = prevDerived(p);
    if (!p || !d) return d;
    const cnt = sovereignCount(p);
    if (cnt >= 8) return { ...d, attack: Math.floor(d.attack * 1.55), magic: Math.floor(d.magic * 1.55), maxHp: Math.floor(d.maxHp * 1.25) };
    if (cnt >= 6) return { ...d, attack: Math.floor(d.attack * 1.30), magic: Math.floor(d.magic * 1.30), maxHp: Math.floor(d.maxHp * 1.15) };
    if (cnt >= 4) return { ...d, attack: Math.floor(d.attack * 1.15), magic: Math.floor(d.magic * 1.15) };
    return d;
  };

  function injectSovereignBanner() {
    if (!player || (activeTab !== 'inventory' && activeTab !== 'character')) return;
    if (q('.v95-set-banner')) return;
    const cnt = sovereignCount();
    if (cnt < 2) return;
    const tier = cnt >= 8 ? '8/8 SOVEREIGN ASCENDANCE (+55% ATK/MAG · +25% HP)' : cnt >= 6 ? '6/8 ECLIPSE VESTMENTS (+30% ATK/MAG · +15% HP)' : cnt >= 4 ? '4/8 DIVINE REGALIA (+15% ATK/MAG)' : `${cnt}/4 towards Divine Regalia (+15% ATK/MAG)`;
    const banner = document.createElement('div');
    banner.className = 'v95-set-banner';
    banner.innerHTML = `<strong>✦ SOVEREIGN SET · ${cnt} HIGH-TIER EQUIPPED</strong><span>${esc(tier)}</span>`;
    q('#view-root')?.prepend(banner);
  }

  // -------------------------------------------------------------------------
  // 4. Duplicate Item Stacking (×N) in Inventory + Accurate Compact Stat Labels
  // -------------------------------------------------------------------------
  function itemStackKey(it) {
    if (!it || it.type === 'consumable') return `u:${it?.id}`;
    if (player?.lockedItems?.[String(it.id)]) return `lock:${it.id}`;
    const stSorted = Object.entries(it.stats || {}).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `${k}:${v}`).join(',');
    return `${it.name}|${it.slot}|${it.rarity}|${it.level || 1}|${it.temper || 0}|${stSorted}`;
  }

  function applyInventoryStacking() {
    if (activeTab !== 'inventory' || !player) return;
    const list = q('.inventory-list, .item-list');
    if (!list) return;
    const rows = qa('.item-row[data-item-id]', list);
    const groups = new Map();
    rows.forEach((row) => {
      const it = player.inventory.find((x) => String(x.id) === row.dataset.itemId);
      if (!it) return;
      const k = itemStackKey(it);
      if (!groups.has(k)) {
        groups.set(k, { primary: row, count: 1, item: it });
      } else {
        const g = groups.get(k);
        g.count++;
        row.remove();
      }
    });
    groups.forEach(({ primary, count }) => {
      q('.v95-stack-badge', primary)?.remove();
      if (count > 1) {
        const nameEl = q('.item-name', primary);
        if (nameEl) {
          const badge = document.createElement('span');
          badge.className = 'v95-stack-badge';
          badge.textContent = `×${count}`;
          nameEl.appendChild(badge);
        }
      }
    });
  }

  // Format giant million+ stats compactly inside equipped tiles & Inventory stat strip
  function compactBigEquippedStats() {
    qa('.equipped-stats, .v080-stats b').forEach((el) => {
      if (el.dataset.v95Cmp) return;
      el.dataset.v95Cmp = '1';
      el.textContent = el.textContent.replace(/\b(\d{6,})\b/g, (m) => fmtCompact(Number(m)));
    });
  }

  // -------------------------------------------------------------------------
  // 5. Show Sell Value & Salvage Shards inside Item Details popup
  // -------------------------------------------------------------------------
  function enrichItemDetailsModal() {
    const modal = q('.v9-modal, #modal');
    if (!modal || modal.classList.contains('hidden')) return;
    const h2 = q('h2', modal);
    if (!h2) return;
    const itemName = h2.textContent.trim();
    const it = [...(player?.inventory || []), ...Object.values(player?.equipment || {})].find((x) => x && x.name === itemName);
    if (!it || !modal.querySelector('.v9-stats') || q('.v95-value-bar', modal)) return;
    const sellVal = typeof window.cocItemSellValue === 'function' ? window.cocItemSellValue(it) : Math.max(4, (it.level || 1) * 5);
    const shards = Math.max(1, RARITY_ORDER.indexOf(it.rarity) >= 0 ? (10 - RARITY_ORDER.indexOf(it.rarity)) * 2 : 1);
    const bar = document.createElement('div');
    bar.className = 'v95-value-bar';
    bar.innerHTML = `<span>Sell value: <strong>${fmtN(sellVal)} gold</strong></span><span>Salvage: <strong>${Math.max(1, shards)} Forge Shard${shards === 1 ? '' : 's'}</strong></span>`;
    modal.querySelector('.v9-stats').insertAdjacentElement('afterend', bar);
  }
  const modalObs = new MutationObserver(() => {
    setTimeout(enrichItemDetailsModal, 20);
  });
  modalObs.observe(document.body, { childList: true, subtree: true });

  // -------------------------------------------------------------------------
  // 6. Hunt Techniques & Spells: Scrollable + Live Search + Pin to Top
  // -------------------------------------------------------------------------
  let huntSkillSearch = '';

  function enhanceHuntSkills() {
    if (activeTab !== 'hunt' || !player?.combat) return;
    const grid = q('.combat-skill-grid');
    if (!grid) return;
    ensureV95State();
    grid.classList.add('v95-scrollable');

    // Inject search + pinned counter right before the grid
    if (!q('.v95-skill-tools')) {
      const tools = document.createElement('div');
      tools.className = 'v95-skill-tools';
      tools.innerHTML = `<input type="search" id="v95-skill-search" placeholder="Search techniques & spells…" value="${esc(huntSkillSearch)}" autocomplete="off" />
        <span class="v95-pin-count" id="v95-pin-count">★ ${player.pinnedSkills.length} PINNED</span>`;
      grid.parentElement.insertBefore(tools, grid);
      const inp = q('#v95-skill-search', tools);
      inp.oninput = (e) => {
        huntSkillSearch = e.target.value;
        filterAndSortHuntSkills();
      };
    }

    // Wrap every skill button with a Pin button
    qa('[data-skill]', grid).forEach((btn) => {
      if (btn.parentElement?.classList?.contains('v95-skill-wrap')) return;
      const id = btn.dataset.skill;
      const pinned = player.pinnedSkills.includes(id);
      const wrap = document.createElement('div');
      wrap.className = `v95-skill-wrap${pinned ? ' pinned' : ''}`;
      wrap.dataset.v95SkillId = id;
      wrap.dataset.v95SkillName = (btn.textContent || '').toLowerCase();
      btn.parentNode.insertBefore(wrap, btn);
      wrap.appendChild(btn);

      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `v95-pin-btn${pinned ? ' active' : ''}`;
      pin.title = pinned ? 'Unpin skill' : 'Pin skill to top';
      pin.setAttribute('aria-label', pinned ? 'Unpin skill' : 'Pin skill to top');
      pin.textContent = pinned ? '★' : '☆';
      pin.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (player.pinnedSkills.includes(id)) {
          player.pinnedSkills = player.pinnedSkills.filter((x) => x !== id);
        } else {
          player.pinnedSkills.push(id);
        }
        saveApp();
        filterAndSortHuntSkills();
      };
      wrap.appendChild(pin);
    });

    filterAndSortHuntSkills();
  }

  function filterAndSortHuntSkills() {
    const grid = q('.combat-skill-grid');
    if (!grid) return;
    const term = huntSkillSearch.trim().toLowerCase();
    const wraps = qa('.v95-skill-wrap', grid);
    const pinSet = new Set(player?.pinnedSkills || []);

    wraps.sort((a, b) => {
      const ap = pinSet.has(a.dataset.v95SkillId) ? 0 : 1;
      const bp = pinSet.has(b.dataset.v95SkillId) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return a.dataset.v95SkillName.localeCompare(b.dataset.v95SkillName);
    });
    wraps.forEach((w) => {
      const id = w.dataset.v95SkillId;
      const pinned = pinSet.has(id);
      w.classList.toggle('pinned', pinned);
      const pinBtn = q('.v95-pin-btn', w);
      if (pinBtn) {
        pinBtn.classList.toggle('active', pinned);
        pinBtn.textContent = pinned ? '★' : '☆';
        pinBtn.title = pinned ? 'Unpin skill' : 'Pin skill to top';
      }
      w.style.display = !term || w.dataset.v95SkillName.includes(term) ? '' : 'none';
      grid.appendChild(w);
    });
    const cnt = q('#v95-pin-count');
    if (cnt) cnt.textContent = `★ ${pinSet.size} PINNED`;
  }

  // -------------------------------------------------------------------------
  // 7. Apply Title Aura Tiers cleanly across any title chip/option/badge
  // -------------------------------------------------------------------------
  const KNOWN_TITLES = new Set(['Wayfarer', 'Ashborn', 'Night Stalker', 'Crownbreaker', 'Dominion Sovereign', 'Godslayer', 'Architect of Cinders']);
  function decorateTitleAuras() {
    qa('[data-v95-title], .title-chip, .title-option').forEach((el) => {
      const raw = (el.dataset.v95Title || el.dataset.title || el.textContent || '').replace(/^✦\s*/, '').trim();
      if (!raw || /none/i.test(raw)) return;
      if (KNOWN_TITLES.has(raw)) {
        el.dataset.v95Title = raw;
      } else {
        const tier = ((raw.length % 3) + 1);
        el.dataset.v95TitleTier = String(tier);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 8. Render hook
  // -------------------------------------------------------------------------
  const prevRender = window.render;
  window.render = function (...args) {
    ensureV95State();
    const out = prevRender?.apply(this, args);
    if (!player) return out;
    injectSovereignBanner();
    applyInventoryStacking();
    compactBigEquippedStats();
    enhanceHuntSkills();
    renderStables();
    decorateTitleAuras();
    return out;
  };

  // -------------------------------------------------------------------------
  // 9. Version bump to v0.9.5 & Update Log (secret code NOT disclosed)
  // -------------------------------------------------------------------------
  window.COC_UPDATES?.unshift({
    version: '0.9.5',
    date: 'January 1, 2027',
    tag: 'The Sovereign Atlas — Pixel Maps, Berserk Auras, Mounts & Skill Pinning',
    safe: [
      'Brand-new custom dark-fantasy pixel-art world maps for both The Gloam Marches and The Veyrath Dominion, plus replaced the outdated Travel footnote.',
      'Full Kingdom Stables (6 unlockable mounts: 3 in Gloam Marches, 3 in Veyrath Dominion) cutting travel time by up to 65%, while inter-kingdom crossings take 3.5× longer.',
      'Massive rarity scaling overhaul: each tier leaps far ahead of the last, with endgame Cataclysm artifacts reaching millions in stats, plus Sovereign Set bonuses at 4 / 6 / 8 high-tier pieces.',
      'Overwhelming multi-color animated auras on Prismatic, Ancient, Divine, Immortal, and Cataclysm items — plus difficulty-scaled color & aura variety on every Title (and a None option to clear Wayfarer).',
      'Rich semantic color variety added across all 9 themes so Shops, Shrines, Skills, Combat Elites, Professions, and Unlocks stand out effortlessly.',
      'Inventory upgrade: duplicate unequipped items stack into one row with a ×N badge, rarity sorting fixed to true 10-tier order (Cataclysm first), and Item Details now displays exact Sell Value and Salvage Shards.',
      'Hunt Techniques & Spells revamped into a compact scrolling list with live search and unlimited Pin-to-Top buttons right on each skill.',
      'Field Archive cap raised from 1,000 to 5,000 entries with a confirmed Clear All button; Enemy Drop modals now use crisp SVG sigils and rarity frames.',
      'Tutorial spotlight fixed so the screen is only lightly dimmed and the target button stays bright and clickable.'
    ],
    spoilers: []
  });
  window.COC_VERSION = '0.9.5';
  document.title = 'Crown of Cinders · v0.9.5';
  const stamp = q('.build-stamp span');
  if (stamp) stamp.textContent = 'v0.9.5';
  window.render();
})();
