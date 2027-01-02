(() => {
  'use strict';

  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => [...root.querySelectorAll(s)];

  // -------------------------------------------------------------------------
  // 1. Inline SVG dark-fantasy sigil library (replaces all emojis)
  // -------------------------------------------------------------------------
  const SVG_PATHS = {
    // Weapons
    sword: '<path d="M19 5l-9.5 9.5"/><path d="M19 5l-4 .5L6.5 14l3 3 8.5-8.5.5-3.5z"/><path d="M5 19l4-4"/><path d="M7.5 13l3.5 3.5"/><path d="M4.5 17.5l2 2"/>',
    axe: '<path d="M5 19L15 9"/><path d="M12 6c2.5-1.5 6-1 7 2 .8 2.4-.5 5.3-3 6.2L11 9.2 12 6z"/><path d="M5 19l1.5-1.5"/>',
    bow: '<path d="M6 19C6 11 11 6 19 6"/><path d="M6 19l13-13"/><path d="M10 15l8-8"/><path d="M15 6h4v4"/><path d="M6 15l3 3"/>',
    staff: '<path d="M5 19L15.5 8.5"/><circle cx="17.2" cy="6.8" r="2.6"/><path d="M17.2 2.8v1.2M21.2 6.8h-1.2M17.2 10.8V9.6M13.2 6.8h1.2"/>',
    dagger: '<path d="M18.5 5.5l-7 7"/><path d="M18.5 5.5l-3.2.8L9 12.6l2.4 2.4 6.3-6.3.8-3.2z"/><path d="M8.5 12l3.5 3.5"/><path d="M5.5 18.5l4-4"/>',
    hammer: '<path d="M5.5 18.5l8-8"/><path d="M11 6.5l6.5 6.5 2.5-2.5-6.5-6.5L11 6.5z"/><path d="M9.5 8l-2 2M16 14.5l-2 2"/>',
    spear: '<path d="M5 19L17 7"/><path d="M19.5 4.5l-1.8 5.2-3.4-3.4 5.2-1.8z"/><path d="M12.5 9.5l2 2"/>',
    // Armor & gear
    helm: '<path d="M6 14v-2a6 6 0 1112 0v2"/><path d="M4.5 14h15l-1.2 4.5H5.7L4.5 14z"/><path d="M12 10v8.5"/><path d="M9 14.5h6"/><path d="M12 4.2V6"/>',
    chest: '<path d="M8 4.5l4 2.5 4-2.5 3.5 3-2 3.5-1.5-1v9.5H8V10l-1.5 1-2-3.5 3.5-3z"/><path d="M12 7v12.5"/><path d="M8 12.5h8"/>',
    gloves: '<path d="M7 13V7.5a1.5 1.5 0 013 0V11"/><path d="M10 10V6a1.5 1.5 0 013 0v4"/><path d="M13 10.5V7a1.5 1.5 0 013 0v6.5"/><path d="M16 12l2-1.2a1.4 1.4 0 011.5 2.3L16 17v2.5H8V15l-1-2"/>',
    legs: '<path d="M7 4.5h10l1 15h-4.3L12 11l-1.7 8.5H6l1-15z"/><path d="M7 8h10"/>',
    boots: '<path d="M8 5h6v7l4.8 3.2c.8.5 1.2 1.3 1.2 2.3V19H5v-3.5L8 12V5z"/><path d="M5 17h15"/><path d="M8 9h6"/>',
    amulet: '<path d="M8 4.5C8 8 10 9.5 12 9.5S16 8 16 4.5"/><path d="M12 9.5v2"/><polygon points="12,11.5 16.5,15.5 12,19.8 7.5,15.5"/><circle cx="12" cy="15.5" r="1.3"/>',
    ring: '<circle cx="12" cy="14" r="5.5"/><path d="M9.5 8.8L12 4.5l2.5 4.3-2.5 1.7-2.5-1.7z"/>',
    relic: '<polygon points="12,3.5 18.5,8.5 16.2,17.5 12,20.5 7.8,17.5 5.5,8.5"/><polygon points="12,7.5 15.2,11.5 12,16.5 8.8,11.5"/><path d="M12 3.5v4M12 16.5v4"/>',
    consumable: '<path d="M9.5 4.5h5"/><path d="M10.5 4.5v4L6 16a2.8 2.8 0 002.4 4h7.2a2.8 2.8 0 002.4-4l-4.5-7.5v-4"/><path d="M8 14.5h8"/>',
    food: '<path d="M4.5 12h15c0 4.2-3.4 7-7.5 7s-7.5-2.8-7.5-7z"/><path d="M7.5 19h9"/><path d="M9 9c0-1.5 1.2-1.5 1.2-3M12.5 9c0-1.5 1.2-1.5 1.2-3M16 9c0-1.5 1.2-1.5 1.2-3"/>',
    material: '<path d="M12 4l7.5 4.2v7.6L12 20l-7.5-4.2V8.2L12 4z"/><path d="M12 12l7.5-3.8M12 12v8M12 12L4.5 8.2"/>',
    ore: '<polygon points="6,17 4.5,11 9.5,5.5 16.5,6.5 19.5,13 15,18.5"/><path d="M9.5 5.5l2.5 6.5 7.5 1"/><path d="M12 12l-6 5M12 12l3 6.5"/>',
    wood: '<ellipse cx="8" cy="12" rx="3" ry="5"/><path d="M8 7h9.5c1.7 0 3 2.2 3 5s-1.3 5-3 5H8"/><path d="M12 10.5h5M13 13.5h4"/>',
    herb: '<path d="M12 20V9"/><path d="M12 14c-4.5 0-6.5-2.8-6.5-6.5 3.7 0 6.5 2 6.5 6.5z"/><path d="M12 12c4.5 0 6.5-2.8 6.5-6.5-3.7 0-6.5 2-6.5 6.5z"/><path d="M9 19.5h6"/>',
    // Hero & Enemies
    hero: '<path d="M12 3.5l6.5 3.2v5.4c0 4.4-2.8 7.5-6.5 8.9-3.7-1.4-6.5-4.5-6.5-8.9V6.7L12 3.5z"/><path d="M12 7v10M9 10.5h6"/><path d="M9.5 15.5l2.5 1.5 2.5-1.5"/>',
    hound: '<path d="M5 17l2.5-7L6 5.5l4.2 2.2h3.6L18 5.5 16.5 10 19 17l-3.5-2-3.5 3-3.5-3L5 17z"/><circle cx="9.8" cy="11.2" r=".9" fill="currentColor"/><circle cx="14.2" cy="11.2" r=".9" fill="currentColor"/><path d="M11 14h2"/>',
    wisp: '<path d="M12 3.5c3.2 3 5.5 6.2 5.5 9.8a5.5 5.5 0 01-11 0c0-3.6 2.3-6.8 5.5-9.8z"/><path d="M12 9.5c1.5 1.5 2.4 3 2.4 4.5a2.4 2.4 0 01-4.8 0c0-1.5.9-3 2.4-4.5z"/><path d="M6 20h12"/>',
    knight: '<path d="M7 10.5V8a5 5 0 0110 0v2.5L19 15l-7 5-7-5 2-4.5z"/><path d="M8.5 11.5h7M12 8v12"/><path d="M9 15l3 1.5 3-1.5"/>',
    spider: '<circle cx="12" cy="11" r="2.8"/><circle cx="12" cy="16" r="3.4"/><path d="M9.5 10L4.5 7M9 12.5L4 12M9 15l-4.5 3M14.5 10l5-3M15 12.5l5-.5M15 15l4.5 3M8 7.5L5.5 4M16 7.5L18.5 4"/>',
    rat: '<path d="M6 15.5c0-3.8 3.2-6 7.2-6 2.5 0 4.6 1 5.8 3.2L20 15l-2.5.8c-.6 1.5-2.2 2.2-4.3 2.2H8.5C7 18 6 17 6 15.5z"/><path d="M6 15.5C4 15.5 3 14 3.5 12.5M14.5 10.2l1-2.7"/><circle cx="16.2" cy="13" r=".8" fill="currentColor"/>',
    serpent: '<path d="M16.5 6.5c1.5-1.5 3.5-.5 3.2 1.2-.3 1.8-2.2 2.3-4.2 2.3H9.5c-2.5 0-4.2 1.6-4.2 3.8 0 2 1.6 3.5 3.7 3.5h5.5c2 0 3.3 1.2 3.3 2.7"/><path d="M19.5 5.5l1.5-1.5M17.2 7.2h.01"/>',
    skull: '<path d="M12 4a6.5 6.5 0 00-6.5 6.5c0 2.5 1.3 4.6 3.2 5.7V19h6.6v-2.8c1.9-1.1 3.2-3.2 3.2-5.7A6.5 6.5 0 0012 4z"/><circle cx="9.5" cy="11" r="1.4" fill="currentColor"/><circle cx="14.5" cy="11" r="1.4" fill="currentColor"/><path d="M11 14.2h2M10.5 19v-1.8M13.5 19v-1.8"/>',
    rogue: '<path d="M5 19c1.2-4 3.8-6 7-6s5.8 2 7 6"/><path d="M7.5 12c0-4.2 2-7.5 4.5-7.5s4.5 3.3 4.5 7.5"/><path d="M8.2 11.2h7.6M10 11.2l1 .8M14 11.2l-1 .8"/>',
    golem: '<polygon points="7,4.5 17,4.5 20,9.5 18,18.5 6,18.5 4,9.5"/><path d="M8 9.5h2.5M13.5 9.5H16M9 14h6M12 4.5v4M9 18.5v-2M15 18.5v-2"/>',
    mage: '<path d="M12 3.5l5.5 8.5H6.5L12 3.5z"/><path d="M4.5 12.5h15"/><path d="M7 15.5l5 5 5-5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/>',
    boar: '<ellipse cx="12" cy="12.5" rx="6.5" ry="5"/><path d="M5.5 13L3.5 10M18.5 13l2-3M9.5 15l1-1.5M14.5 15l-1-1.5"/><circle cx="9.5" cy="11.2" r=".9" fill="currentColor"/><circle cx="14.5" cy="11.2" r=".9" fill="currentColor"/>',
    crow: '<path d="M4 17l5-5 3.5-5.5 3.5 2 4-.5-2.5 3-2 4.5L9 19l-5-2z"/><path d="M10.5 12.5L5 9.5"/><circle cx="14.8" cy="8.5" r=".7" fill="currentColor"/>',
    horror: '<path d="M12 3.8l7 4.2-2.2 11-4.8-2.5L7.2 19 5 8l7-4.2z"/><path d="M8.5 10l2.2 1.2M15.5 10l-2.2 1.2M10 14.5h4"/><path d="M5 8L3 5.5M19 8l2-2.5"/>',
    // Emblems
    crown: '<path d="M4 17.5L5.5 7l4.2 4.2L12 5.5l2.3 5.7L18.5 7 20 17.5H4z"/><path d="M4 20h16"/>',
    star: '<polygon points="12,3.5 14.4,9.6 20.5,12 14.4,14.4 12,20.5 9.6,14.4 3.5,12 9.6,9.6"/>',
  };

  const SLOT_KEY = {
    weapon: 'sword', helm: 'helm', chest: 'chest', gloves: 'gloves',
    legs: 'legs', boots: 'boots', amulet: 'amulet', ring1: 'ring',
    ring2: 'ring', relic: 'relic', consumable: 'consumable', food: 'food',
    material: 'material',
  };
  const MAT_KEY = { ore: 'ore', wood: 'wood', herb: 'herb' };
  const ITEM_PATTERNS = [
    [/brigandine|cuirass|hauberk|mantle|warcoat|chest|armor|mail|robe|vest|plate|coat|jerkin/i, 'chest'],
    [/axe|hatchet|cleaver/i, 'axe'],
    [/\bbow|longbow|shortbow/i, 'bow'],
    [/staff|wand|\brod\b|tome|scepter/i, 'staff'],
    [/dagger|knife|fang|shiv|edge/i, 'dagger'],
    [/hammer|mace|maul|club/i, 'hammer'],
    [/spear|lance|pike|halberd|glaive/i, 'spear'],
    [/sword|blade|saber/i, 'sword'],
    [/helm|hood|\bcap\b|mask|circlet|coif|visor|crown/i, 'helm'],
    [/glove|gauntlet|grip|handguard/i, 'gloves'],
    [/warboot|boot|sabaton|tread|marcher/i, 'boots'],
    [/greave|legging|trouser|tasset|cuisse|\blegs?\b/i, 'legs'],
    [/\bring|signet|\bband\b|\bseal\b/i, 'ring'],
    [/amulet|pendant|charm|talisman|torque|reliquary/i, 'amulet'],
    [/relic|\borb\b|idol|shard|effigy/i, 'relic'],
    [/potion|draught|tonic|elixir|flask/i, 'consumable'],
    [/\biron\b|\bore\b|silver|copper|gold|stone/i, 'ore'],
    [/\bmoss\b|\bmint\b|herb|pepper|nightcap|flower|leaf/i, 'herb'],
    [/wood|bark|timber|log/i, 'wood'],
  ];
  const FOE_PATTERNS = [
    [/hound|wolf/i, 'hound'],
    [/wisp|wraith|shade|ghost|spirit|echo/i, 'wisp'],
    [/knight|warden|sentinel/i, 'knight'],
    [/spider|weaver/i, 'spider'],
    [/\brat/i, 'rat'],
    [/serpent|wyrm|drake|dragon/i, 'serpent'],
    [/bone|grave|revenant|dead|husk/i, 'skull'],
    [/scavenger|\bbandit\b|thief|\bbrigand\b/i, 'rogue'],
    [/golem|stone|colossus/i, 'golem'],
    [/witch|cantor|priest|mage|seer|acolyte/i, 'mage'],
    [/boar/i, 'boar'],
    [/crow|raven/i, 'crow'],
  ];
  const matchKey = (list, text) => list.find(([re]) => re.test(text || ''))?.[1];

  window.v93IconMarkup = function (key = 'star', cls = 'v93-svg') {
    const body = SVG_PATHS[key] || SVG_PATHS.star;
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  window.v93KeyForItem = function (it, name = '', src = '') {
    const isWeapon = it?.slot === 'weapon';
    return (isWeapon ? matchKey(ITEM_PATTERNS, it.name) : null)
      || (it?.kind && MAT_KEY[it.kind])
      || (it?.slot && SLOT_KEY[it.slot])
      || (it?.type && SLOT_KEY[it.type])
      || matchKey(ITEM_PATTERNS, name)
      || matchKey(FOE_PATTERNS, name)
      || matchKey(ITEM_PATTERNS, src)
      || 'star';
  };

  window.v93KeyForCombatant = function (isEnemy, name = '') {
    return isEnemy ? (matchKey(FOE_PATTERNS, name) || 'horror') : 'hero';
  };

  // Replace any lingering emoji inside .v91-ico / .v9-em elements
  function replaceEmojiElements() {
    qa('.v91-ico').forEach((el) => {
      if (el.dataset.v93Svg === '1' && el.querySelector('svg')) return;
      const box = el.closest('.combatant,.equipped-tile,.item-row,.v070-shop-offer,.v9-detail,article,li,button') || el.parentElement;
      const name = el.title || box?.querySelector?.('.equipped-name,.item-name,strong,h2,h3,span')?.textContent || '';
      let key;
      if (el.closest('.combatant')) {
        key = window.v93KeyForCombatant(!!el.closest('.enemy-combatant'), name);
      } else {
        const eqSlot = box?.dataset?.v070Slot;
        const itemId = box?.dataset?.itemId;
        let it = eqSlot ? player?.equipment?.[eqSlot] : null;
        if (!it && itemId) it = player?.inventory?.find((i) => String(i.id) === itemId) || null;
        if (!it) {
          const buyBtn = box?.querySelector?.('[data-v070-shop-buy]');
          if (buyBtn) {
            const offer = Object.values(player?.regionShopStock || {})
              .flatMap((s) => s.vendors || [])
              .flatMap((v) => v.stock || [])
              .find((o) => o.id === buyBtn.dataset.v070ShopBuy);
            it = offer?.item || null;
          }
        }
        key = window.v93KeyForItem(it, name, '');
      }
      el.innerHTML = window.v93IconMarkup(key);
      el.dataset.v93Svg = '1';
      el.dataset.v93Key = key;
    });
    qa('.v9-em').forEach((el) => {
      if (el.dataset.v93Svg === '1' && el.querySelector('svg')) return;
      const card = el.closest('.v9-card');
      const isLose = card?.classList.contains('lose');
      const key = isLose ? 'skull' : 'crown';
      el.innerHTML = window.v93IconMarkup(key, 'v93-em-svg');
      el.dataset.v93Svg = '1';
    });
  }

  // -------------------------------------------------------------------------
  // 2. Refined v0.9.3 styles: 10 rarity auras, centered icons, topbar badge,
  //    top-right toasts, scrolling carried items, wide 2-col Settings grid
  // -------------------------------------------------------------------------
  const RARITIES = ['common', 'uncommon', 'rare', 'legendary', 'mythical', 'prismatic', 'ancient', 'divine', 'immortal', 'cataclysm'];
  const AURA = [
    { c: '#b8b2a6', s: '#7d786d', t: '#e6e1d6', bw: 1, style: 'solid', glow: 0, anim: '' },
    { c: '#5cc471', s: '#2b7040', t: '#8fe09c', bw: 1.5, style: 'solid', glow: 1, anim: '' },
    { c: '#57a6ff', s: '#2957a8', t: '#8fc5ff', bw: 1.5, style: 'solid', glow: 2, anim: '' },
    { c: '#f5a638', s: '#a65c12', t: '#ffd07d', bw: 2, style: 'solid', glow: 3, anim: 'v93breathe 3.6s ease-in-out infinite' },
    { c: '#ee4c6d', s: '#8e1b3b', t: '#ff8da3', bw: 2, style: 'solid', glow: 4, anim: 'v93breathe 3.0s ease-in-out infinite' },
    { c: '#b98cff', s: '#5cd1e6', t: '#dec6ff', bw: 2, style: 'solid', glow: 5, anim: 'v93prism 5.5s linear infinite' },
    { c: '#42d9bd', s: '#1c6d63', t: '#90f2df', bw: 2.5, style: 'double', glow: 6, anim: 'v93breathe 2.6s ease-in-out infinite' },
    { c: '#ffe896', s: '#c48f2c', t: '#fff4c7', bw: 2.5, style: 'double', glow: 7, anim: 'v93divine 3.2s ease-in-out infinite' },
    { c: '#c464ff', s: '#ff70c8', t: '#e4b3ff', bw: 3, style: 'double', glow: 8, anim: 'v93prism 4.0s linear infinite' },
    { c: '#ff4824', s: '#ffaa28', t: '#ff9070', bw: 3, style: 'double', glow: 9, anim: 'v93cataclysm 2.4s ease-in-out infinite' },
  ];

  const rarityCSS = RARITIES.map((r, i) => {
    const a = AURA[i];
    const outer = i === 0 ? '0 0 0 1px rgba(184,178,166,.18)'
      : i <= 2 ? `0 0 ${8 + i * 4}px ${a.c}55, inset 0 0 ${8 + i * 3}px ${a.c}33`
      : i <= 4 ? `0 0 ${12 + i * 3}px ${a.c}66, 0 0 ${24 + i * 3}px ${a.s}33, inset 0 0 ${12 + i * 2}px ${a.c}44`
      : `0 0 ${14 + i * 2}px ${a.c}88, 0 0 ${28 + i * 2}px ${a.s}55, inset 0 0 16px ${a.c}55`;
    const bg = i === 0
      ? 'radial-gradient(circle at 50% 42%, rgba(230,225,214,.09), var(--panel-2) 72%)'
      : `radial-gradient(circle at 50% 38%, ${a.c}30 0%, ${a.s}18 46%, var(--panel-2) 82%)`;
    const rowBorder = i === 0 ? 'var(--line)' : `${a.c}66`;
    const rowBg = i === 0
      ? 'var(--panel-2)'
      : `linear-gradient(90deg, ${a.c}16 0%, var(--panel-2) 34%, var(--panel-2) 100%)`;
    const sheen = i >= 3
      ? `[data-r="${r}"] .v91-ico::after{content:'';position:absolute;inset:-2px;border-radius:inherit;pointer-events:none;background:linear-gradient(125deg,transparent 28%,${a.t}45 50%,transparent 72%);opacity:${i >= 6 ? '.68' : '.42'};animation:v93sheen ${Math.max(2.6, 5.4 - i * 0.28).toFixed(1)}s ease-in-out infinite;}`
      : '';
    return `
[data-r="${r}"] .v91-ico{
  color:${a.t}!important;
  border:${a.bw}px ${a.style} ${a.c}!important;
  background:${bg}!important;
  box-shadow:${outer}!important;
  ${a.anim ? `animation:${a.anim}!important;` : 'animation:none!important;'}
}
${sheen}
.item-row[data-r="${r}"]{border-color:${rowBorder}!important;background:${rowBg}!important;box-shadow:inset 3px 0 0 ${i === 0 ? 'transparent' : a.c}${i >= 4 ? `,0 0 14px ${a.c}1f` : ''}!important;}
.equipped-tile[data-r="${r}"]{border-color:${rowBorder}!important;background:radial-gradient(circle at 50% 24%,${a.c}1f,var(--panel-2) 70%)!important;${i >= 4 ? `box-shadow:0 0 16px ${a.c}22!important;` : ''}}
[data-r="${r}"] :is(.item-name,h2,.v9-sub){color:${a.t}!important;}`;
  }).join('\n');

  const st = document.createElement('style');
  st.id = 'v093-styles';
  st.textContent = `
@keyframes v93breathe{0%,100%{filter:brightness(1)}50%{filter:brightness(1.22)}}
@keyframes v93prism{0%{filter:hue-rotate(0deg) brightness(1.06)}50%{filter:hue-rotate(42deg) brightness(1.24)}100%{filter:hue-rotate(0deg) brightness(1.06)}}
@keyframes v93divine{0%,100%{filter:brightness(1.05)}50%{filter:brightness(1.32) saturate(1.18)}}
@keyframes v93cataclysm{0%,100%{filter:brightness(1.05)}50%{filter:brightness(1.35) contrast(1.1)}}
@keyframes v93sheen{0%,100%{transform:translateX(-115%)}55%{transform:translateX(115%)}}

/* SVG sigils */
.v91-ico{
  position:relative;overflow:hidden;display:inline-grid!important;place-items:center!important;
  width:42px!important;height:42px!important;margin:0!important;padding:0!important;
  border-radius:9px!important;font-size:0!important;line-height:0!important;
  color:var(--gold);vertical-align:middle;box-sizing:border-box;
}
.v91-ico .v93-svg{width:64%;height:64%;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55));}
.combatant .v91-ico{width:96px!important;height:96px!important;border-radius:50%!important;border:2px solid var(--gold)!important;color:var(--gold)!important;background:radial-gradient(circle at 50% 38%, rgba(212,167,92,.18), var(--panel-2) 72%)!important;box-shadow:0 0 22px rgba(212,167,92,.24), inset 0 0 18px rgba(0,0,0,.45)!important;}
.enemy-combatant .v91-ico{border-color:var(--red)!important;color:var(--red)!important;background:radial-gradient(circle at 50% 38%, rgba(196,75,75,.2), var(--panel-2) 72%)!important;box-shadow:0 0 22px rgba(196,75,75,.28), inset 0 0 18px rgba(0,0,0,.45)!important;}
.combatant .v91-ico .v93-svg{width:56%;height:56%;}
.v9-head .v91-ico{width:76px!important;height:76px!important;flex:0 0 76px;}
.v9-head .v91-ico .v93-svg{width:60%;height:60%;}
.v9-em{display:grid!important;place-items:center!important;margin:0 auto 4px;color:var(--gold);}
.v9-card.lose .v9-em{color:var(--red);}
.v93-em-svg{width:56px;height:56px;display:block;filter:drop-shadow(0 3px 10px rgba(0,0,0,.55));}
.v9-detail .v91-ico{width:76px!important;height:76px!important;}

/* Carried Items icon centering & self-contained scrolling list */
.pixel-icon-wrap{
  display:grid!important;place-items:center!important;
  width:48px!important;height:48px!important;flex:0 0 48px!important;
  padding:0!important;margin:0!important;border:0!important;background:transparent!important;
}
.item-row{align-items:center!important;gap:12px!important;}
.item-list,.inventory-list{
  max-height:min(58vh,500px)!important;
  overflow-y:auto!important;
  overflow-x:hidden!important;
  overscroll-behavior:contain!important;
  padding-right:6px!important;
  display:flex;
  flex-direction:column;
  gap:8px;
}
.item-list::-webkit-scrollbar,.inventory-list::-webkit-scrollbar{width:7px;}
.item-list::-webkit-scrollbar-thumb,.inventory-list::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px;}
.item-list::-webkit-scrollbar-thumb:hover,.inventory-list::-webkit-scrollbar-thumb:hover{background:var(--gold);}

/* Top-right toast notifications (below modals at z-index 50) */
.toast-region{
  top:76px!important;
  right:18px!important;
  bottom:auto!important;
  left:auto!important;
  z-index:45!important;
  max-width:min(340px,calc(100vw - 28px))!important;
  align-items:flex-end!important;
}

/* Centered header buttons (Settings gear & Notification bell) */
.topbar{
  display:grid!important;
  grid-template-columns:1fr auto 1fr!important;
  align-items:center!important;
  gap:14px!important;
}
.brand-lockup{justify-self:start;min-width:0;}
.topbar-right{justify-self:end;display:flex;align-items:center;gap:8px;}
.icon-button,.v070-notifications-button{
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  padding:0!important;
  line-height:1!important;
  width:36px!important;
  height:36px!important;
  min-width:36px!important;
  text-align:center!important;
}
.icon-button svg,.v070-notifications-button svg{display:block;width:17px;height:17px;margin:0;}
.v93-gear-svg{width:17px;height:17px;display:block;}
.topbar-hero-badge{
  justify-self:center;
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:6px 14px;
  border:1px solid var(--line);
  border-radius:8px;
  background:var(--panel-2);
  color:var(--text);
  font-size:12px;
  letter-spacing:.02em;
  white-space:nowrap;
  max-width:min(420px,42vw);
  overflow:hidden;
  text-overflow:ellipsis;
}
.topbar-hero-badge strong{color:var(--gold);font-weight:700;font-family:'Palatino Linotype',Georgia,serif;letter-spacing:.04em;}
.topbar-hero-badge .hero-sep{color:var(--muted);opacity:.7;}
.topbar-hero-badge .hero-lv{color:var(--text);font-weight:700;}
.topbar-hero-badge .hero-title{color:var(--muted);overflow:hidden;text-overflow:ellipsis;}
.topbar-hero-badge[hidden]{display:none!important;}
@media(max-width:900px){
  .topbar{grid-template-columns:1fr auto!important;}
  .topbar-hero-badge{display:none!important;}
}

/* Wide two-column Settings modal (no scrolling at 1280x712, minimal dividers) */
#modal.v080-wide{
  width:min(1060px,95vw)!important;
  max-width:min(1060px,95vw)!important;
  max-height:94vh!important;
  overflow-x:hidden!important;
  overflow-y:auto!important;
  padding:16px 22px 12px!important;
  line-height:1.35!important;
}
#modal.v080-wide .divider{display:none!important;}
#modal.v080-wide .v93-settings-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:18px 26px;
  margin-top:10px;
  align-items:start;
}
#modal.v080-wide .v93-settings-col{
  display:flex;
  flex-direction:column;
  gap:8px;
  min-width:0;
  padding:14px 16px;
  border:1px solid var(--line);
  border-radius:10px;
  background:var(--panel-2);
}
#modal.v080-wide .v93-settings-col .panel-title{
  margin:0 0 4px!important;
  padding:0!important;
  border:0!important;
  font-size:11px!important;
  letter-spacing:.14em!important;
  color:var(--gold)!important;
}
#modal.v080-wide .settings-row{
  border:0!important;
  border-bottom:0!important;
  padding:5px 0!important;
  margin:0!important;
  gap:10px!important;
  align-items:center!important;
  justify-content:space-between!important;
  flex-wrap:nowrap!important;
}
#modal.v080-wide .settings-desc{font-size:11px!important;opacity:.75;}
#modal.v080-wide .settings-row:has(.settings-desc:empty) .settings-desc{display:none;}
#modal.v080-wide .save-slot-list,#modal.v080-wide .save-slots{margin:2px 0!important;gap:6px!important;}
#modal.v080-wide .save-slot{padding:7px 10px!important;border-radius:7px!important;}
#modal.v080-wide .v93-settings-col .button-row{display:flex!important;flex-wrap:wrap!important;gap:6px!important;}
#modal.v080-wide .v93-settings-col .button{padding:7px 10px!important;font-size:10px!important;}
#modal.v080-wide .v93-settings-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:4px;}
#modal.v080-wide .v93-settings-head h2{margin:2px 0 0!important;font-size:20px!important;}
#modal.v080-wide .modal-footer{
  margin-top:12px!important;
  padding-top:8px!important;
  border-top:0!important;
  position:static!important;
  background:transparent!important;
  justify-content:flex-end!important;
}
.currency-ledger{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))!important;}
@media(max-width:780px){
  #modal.v080-wide .v93-settings-grid{grid-template-columns:1fr!important;}
}

/* Auto-combat bar with instant Stop Auto & Retreat controls */
.v080-auto{
  top:72px!important;
  display:flex!important;
  align-items:center!important;
  justify-content:space-between!important;
  gap:10px!important;
  width:min(560px,94vw)!important;
  padding:6px 10px 6px 14px!important;
  border-radius:8px!important;
  border-width:1.5px!important;
  box-shadow:0 8px 24px rgba(0,0,0,.45)!important;
}
.v080-auto[hidden]{display:none!important;}
.v93-auto-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;cursor:pointer;font-size:12px;font-weight:600;}
.v93-auto-actions{display:flex;align-items:center;gap:6px;flex:0 0 auto;}
.v93-auto-btn{
  padding:4px 9px;font-size:11px;font-weight:700;border-radius:5px;cursor:pointer;
  border:1px solid var(--gold);background:var(--panel);color:var(--text);
  white-space:nowrap;letter-spacing:.03em;
}
.v93-auto-btn.danger{border-color:var(--red);color:#ffb0b0;}
.v93-auto-btn:hover{filter:brightness(1.18);}

/* Extended stat strip & confirmation polish */
.v080-stats{gap:6px!important;}
.v080-stats span{font-size:11.5px!important;padding:5px 8px!important;border-radius:6px!important;}
.v080-stats span.v93-new-stat{border-color:color-mix(in srgb, var(--gold) 45%, var(--line));}

${rarityCSS}
`;
  document.head.append(st);

  // Replace the Settings gear glyph with a crisp centered SVG gear
  function upgradeHeaderIcons() {
    const sb = q('#settings-button');
    if (sb && !sb.querySelector('svg')) {
      sb.innerHTML = '<svg class="v93-gear-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>';
    }
  }

  // Centered topbar player identity badge (Name · Lv X · Title)
  function updateHeroBadge() {
    const topbar = q('.topbar');
    const right = q('.topbar-right');
    if (!topbar || !right) return;
    let badge = q('#topbar-hero-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'topbar-hero-badge';
      badge.className = 'topbar-hero-badge';
      topbar.insertBefore(badge, right);
    }
    if (!player || !player.name) {
      badge.hidden = true;
      return;
    }
    const rawTitle = player.activeTitle !== undefined ? String(player.activeTitle) : '';
    const titleLabel = rawTitle ? rawTitle.replace(/^the\s+/i, 'The ') : '';
    badge.hidden = false;
    badge.textContent = '';
    const nameEl = document.createElement('strong');
    nameEl.textContent = player.name;
    const sep1 = document.createElement('span');
    sep1.className = 'hero-sep';
    sep1.textContent = '·';
    const lvEl = document.createElement('span');
    lvEl.className = 'hero-lv';
    lvEl.textContent = `Lv ${player.level || 1}`;
    badge.append(nameEl, sep1, lvEl);
    if (titleLabel) {
      const sep2 = document.createElement('span');
      sep2.className = 'hero-sep';
      sep2.textContent = '·';
      const tEl = document.createElement('span');
      tEl.className = 'hero-title';
      tEl.dataset.v95Title = rawTitle;
      tEl.textContent = titleLabel;
      badge.append(sep2, tEl);
    }
  }

  // -------------------------------------------------------------------------
  // 3. Wide two-column Settings modal organizer (zero overflow, minimal lines)
  // -------------------------------------------------------------------------
  function organizeSettingsModal() {
    const modal = q('#modal');
    if (!modal || !/settings/i.test(modal.textContent.slice(0, 120))) return;
    if (q('.v93-settings-grid', modal)) return;
    const footer = q('.modal-footer', modal);
    const title = q('#modal-title, h2', modal);
    const intro = q('.modal-intro', modal);
    const eyebrow = q('.eyebrow', modal);
    const nodes = [...modal.childNodes].filter((n) => {
      if (n === footer || n === title || n === intro || n === eyebrow) return false;
      if (n.nodeType === 1 && (n.classList.contains('divider') || n.classList.contains('modal-kicker'))) return false;
      return true;
    });

    const left = document.createElement('div');
    left.className = 'v93-settings-col';
    const leftTitle = document.createElement('div');
    leftTitle.className = 'panel-title';
    leftTitle.textContent = 'AUDIO & SAVE ARCHIVES';
    left.appendChild(leftTitle);
    const right = document.createElement('div');
    right.className = 'v93-settings-col';

    let target = left;
    nodes.forEach((node) => {
      if (node.nodeType === 1 && node.classList.contains('panel-title')) {
        const label = node.textContent.trim().toUpperCase();
        target = /APPEARANCE|VISUAL|COMBAT FEEL|MUSIC|PRESENTATION/.test(label) ? right : left;
      }
      target.appendChild(node);
    });

    // If appearance/audio rows ended up without a right header, group them cleanly
    if (!right.children.length) {
      const rightTitle = document.createElement('div');
      rightTitle.className = 'panel-title';
      rightTitle.textContent = 'APPEARANCE & AUDIO';
      right.appendChild(rightTitle);
      qa('.settings-row', left).forEach((row) => {
        if (/theme|interface|size|pacing|sound|music|audio|font|motion|scale/i.test(row.textContent)) {
          right.appendChild(row);
        }
      });
    }

    const head = document.createElement('div');
    head.className = 'v93-settings-head';
    const headLeft = document.createElement('div');
    if (eyebrow) headLeft.appendChild(eyebrow);
    if (title) headLeft.appendChild(title);
    head.appendChild(headLeft);
    if (intro) intro.remove();

    const grid = document.createElement('div');
    grid.className = 'v93-settings-grid';
    grid.append(left, right);
    modal.prepend(head);
    if (footer) modal.insertBefore(grid, footer);
    else modal.appendChild(grid);
  }

  const prevOpenSettings = window.openSettings;
  window.openSettings = function (...args) {
    const out = prevOpenSettings?.apply(this, args);
    // Allow earlier layers (like v070's 45ms theme append) to run cleanly
    requestAnimationFrame(() => organizeSettingsModal());
    setTimeout(() => {
      organizeSettingsModal();
      const sel = q('#ui-scale');
      if (sel) sel.value = String(app.settings.uiScale || 1);
    }, 60);
    return out;
  };
  const settingsBtn = q('#settings-button');
  if (settingsBtn) {
    const clone = settingsBtn.cloneNode(true);
    settingsBtn.replaceWith(clone);
    clone.addEventListener('click', () => window.openSettings());
  }

  // -------------------------------------------------------------------------
  // 4. Instant Exit Auto-Combat & Retreat
  // -------------------------------------------------------------------------
  function cancelTimers() {
    if (typeof window.__cocCancelCombatTimers === 'function') {
      window.__cocCancelCombatTimers();
    } else if (Array.isArray(window.__cocCombatTimers)) {
      window.__cocCombatTimers.forEach((id) => clearTimeout(id));
      window.__cocCombatTimers.length = 0;
    }
  }

  window.cocStopAutoCombat = function () {
    if (!player) return;
    cancelTimers();
    player.autoCombat = false;
    if (player.combat) player.combat.phase = 'ready';
    if (typeof addLog === 'function') addLog('Auto-combat stopped. You have manual control.', '');
    saveApp();
    window.render();
    toast('Auto-combat stopped.', '');
  };

  window.cocInstantRetreat = function () {
    if (!player) return;
    cancelTimers();
    const enemyName = player.combat?.enemy?.name || 'the encounter';
    player.autoCombat = false;
    player.combat = null;
    if (typeof addLog === 'function') addLog(`You disengage from ${enemyName} and withdraw safely.`, '');
    saveApp();
    window.render();
    toast(`Retreated from ${enemyName}.`, '');
  };

  // Capture-phase intercept so Retreat always works immediately, even mid-animation
  document.addEventListener('click', (e) => {
    const retreatBtn = e.target.closest?.('[data-action="retreat"]');
    if (!retreatBtn || !player?.combat) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    window.cocInstantRetreat();
  }, true);

  // Upgrade the floating .v080-auto bar with inline Stop Auto & Retreat buttons
  function upgradeAutoBar() {
    const bar = q('.v080-auto');
    if (!bar || bar.dataset.v93 === '1') return;
    bar.dataset.v93 = '1';
    bar.onclick = null;
    bar.innerHTML = `<span class="v93-auto-label" title="Go to Hunt">Auto-combat active</span><span class="v93-auto-actions"><button type="button" class="v93-auto-btn" data-v93-stop-auto>Stop Auto</button><button type="button" class="v93-auto-btn danger" data-v93-retreat>Retreat</button></span>`;
    q('.v93-auto-label', bar).onclick = () => q('[data-tab="hunt"]')?.click();
    q('[data-v93-stop-auto]', bar).onclick = (e) => { e.stopPropagation(); window.cocStopAutoCombat(); };
    q('[data-v93-retreat]', bar).onclick = (e) => { e.stopPropagation(); window.cocInstantRetreat(); };
  }
  setInterval(() => {
    const bar = q('.v080-auto');
    if (!bar) return;
    upgradeAutoBar();
    if (!player?.autoCombat) { bar.hidden = true; return; }
    bar.hidden = false;
    const e = player.combat?.enemy;
    const max = e && (e.maxHp || e.hpMax);
    bar.style.setProperty('--hp', e && max ? Math.max(0, (e.hp / max) * 100) + '%' : '0%');
    const lbl = q('.v93-auto-label', bar);
    if (lbl) lbl.textContent = e ? `Auto-combat: ${e.name} (${Math.max(0, Math.ceil(e.hp))} / ${max} HP)` : 'Auto-combat: seeking next foe';
  }, 220);

  // -------------------------------------------------------------------------
  // 5. Passive Skill Procs & Stronger Active Skill Scaling
  // -------------------------------------------------------------------------
  const SKILL_PROCS = {
    // Vanguard — Counter, Reflect, Armor Pierce
    vanguard_2: { stats: { counterChance: 10 }, label: '10% chance to counter enemy attacks for 1.5x damage.' },
    vanguard_4: { stats: { reflect: 10, armorPen: 5 }, label: 'Reflects 10% damage taken and adds 5% armor pierce.' },
    vanguard_6: { stats: { counterChance: 12, reflect: 8 }, label: '12% chance to riposte for 1.5x damage and reflects 8% damage.' },
    vanguard_9: { stats: { counterChance: 14, lifesteal: 2 }, label: '14% chance to counter for 1.5x damage and 2% lifesteal.' },
    vanguard_12: { stats: { armorPen: 14, reflect: 12 }, label: '14% armor pierce and reflects 12% incoming damage.' },
    vanguard_15: { stats: { counterChance: 15, reflect: 14 }, label: '15% riposte chance (1.5x) and 14% damage reflection.' },
    vanguard_17: { stats: { armorPen: 16, counterChance: 12 }, label: '16% armor pierce and 12% counter chance (1.5x).' },
    // Arcanist — Mana Leech, Armor Pierce, Double Strike
    arcanist_2: { stats: { manaOnHit: 5, armorPen: 6 }, label: 'Restores 5 mana per hit and grants 6% armor pierce.' },
    arcanist_4: { stats: { doubleStrike: 10, manaOnHit: 4 }, label: '10% chance to echo-strike for 65% damage; +4 mana on hit.' },
    arcanist_6: { stats: { manaOnHit: 8, armorPen: 10 }, label: 'Restores 8 mana per hit and adds 10% armor pierce.' },
    arcanist_9: { stats: { doubleStrike: 12, manaOnHit: 10 }, label: '12% echo strike chance and +10 mana on hit.' },
    arcanist_12: { stats: { armorPen: 16, doubleStrike: 10 }, label: '16% armor pierce and 10% echo strike chance.' },
    arcanist_15: { stats: { manaOnHit: 14, lifesteal: 2 }, label: 'Restores 14 mana per hit and grants 2% lifesteal.' },
    arcanist_17: { stats: { armorPen: 20, doubleStrike: 14 }, label: '20% armor pierce and 14% echo strike chance.' },
    // Reaver — Lifesteal, Double Strike, Counter
    reaver_2: { stats: { doubleStrike: 10, lifesteal: 2 }, label: '10% chance to echo-strike for 65% damage and 2% lifesteal.' },
    reaver_4: { stats: { lifesteal: 3, armorPen: 8 }, label: 'Grants 3% lifesteal and 8% armor pierce.' },
    reaver_6: { stats: { doubleStrike: 12, armorPen: 10 }, label: '12% echo strike chance and 10% armor pierce.' },
    reaver_9: { stats: { counterChance: 14, lifesteal: 3 }, label: '14% chance to riposte for 1.5x damage and 3% lifesteal.' },
    reaver_12: { stats: { doubleStrike: 16, armorPen: 14 }, label: '16% echo strike chance and 14% armor pierce.' },
    reaver_15: { stats: { lifesteal: 4, doubleStrike: 12 }, label: 'Grants 4% lifesteal and 12% echo strike chance.' },
    reaver_17: { stats: { counterChance: 15, armorPen: 16 }, label: '15% riposte chance (1.5x) and 16% armor pierce.' },
    // Warden — Lifesteal, Reflect, Mana Leech
    warden_2: { stats: { lifesteal: 2, reflect: 8 }, label: 'Grants 2% lifesteal and reflects 8% damage taken.' },
    warden_4: { stats: { manaOnHit: 6, lifesteal: 2 }, label: 'Restores 6 mana per hit and grants 2% lifesteal.' },
    warden_6: { stats: { reflect: 12, counterChance: 8 }, label: 'Reflects 12% damage taken and 8% counter chance (1.5x).' },
    warden_9: { stats: { lifesteal: 3, reflect: 14 }, label: 'Grants 3% lifesteal and reflects 14% incoming damage.' },
    warden_12: { stats: { manaOnHit: 10, lifesteal: 3 }, label: 'Restores 10 mana per hit and grants 3% lifesteal.' },
    warden_15: { stats: { reflect: 16, counterChance: 12 }, label: 'Reflects 16% damage and 12% counter chance (1.5x).' },
    warden_17: { stats: { lifesteal: 4, armorPen: 12 }, label: 'Grants 4% lifesteal and 12% armor pierce.' },
  };
  window.COC_SKILL_PROCS = SKILL_PROCS;

  function upgradeSkillObj(sk) {
    if (!sk || sk.v93Upgraded) return sk;
    sk.v93Upgraded = true;
    const proc = SKILL_PROCS[sk.id];
    if (proc && sk.type === 'Passive') {
      if (!/Proc:/i.test(sk.desc || '')) sk.desc = `${sk.desc} Proc: ${proc.label}`;
    }
    if (sk.type === 'Active' && typeof sk.mult === 'number') {
      const lv = sk.level || 1;
      const boost = lv >= 120 ? 1.6 : lv >= 60 ? 1.42 : lv >= 20 ? 1.3 : 1.2;
      sk.mult = Math.round(sk.mult * boost * 100) / 100;
      sk.desc = String(sk.desc || '').replace(/\d{3,4}%/, `${Math.round(sk.mult * 100)}%`);
    }
    return sk;
  }

  function applySkillUpgrades() {
    if (typeof SKILLS === 'object' && SKILLS) {
      Object.values(SKILLS).forEach((rows) => Array.isArray(rows) && rows.forEach(upgradeSkillObj));
    }
  }
  applySkillUpgrades();

  if (typeof window.allSkills === 'function') {
    const prevAllSkills = window.allSkills;
    window.allSkills = function (...args) {
      applySkillUpgrades();
      return prevAllSkills.apply(this, args).map((sk) => upgradeSkillObj(sk));
    };
  }

  // Wrap derived() to include passive skill combat procs
  const prevDerived = window.derived;
  window.derived = function (p = player) {
    const d = prevDerived(p);
    if (!p || !Array.isArray(p.unlockedSkills)) return d;
    let ls = d.lifesteal || 0;
    let cc = d.counterChance || 0;
    let ap = d.armorPen || 0;
    let rf = d.reflect || 0;
    let moh = d.manaOnHit || 0;
    let ds = d.doubleStrike || 0;
    p.unlockedSkills.forEach((id) => {
      const s = SKILL_PROCS[id]?.stats;
      if (!s) return;
      ls += s.lifesteal || 0;
      cc += s.counterChance || 0;
      ap += s.armorPen || 0;
      rf += s.reflect || 0;
      moh += s.manaOnHit || 0;
      ds += s.doubleStrike || 0;
    });
    return {
      ...d,
      lifesteal: Math.min(25, Math.round(ls * 10) / 10),
      counterChance: Math.min(65, Math.round(cc * 10) / 10),
      armorPen: Math.min(80, Math.round(ap * 10) / 10),
      reflect: Math.min(80, Math.round(rf * 10) / 10),
      manaOnHit: Math.round(moh),
      doubleStrike: Math.min(65, Math.round(ds * 10) / 10),
    };
  };

  // Wrap enemyTurn() to fire Reflect (thorns) and Counter (1.5x enemy attack!)
  const prevEnemyTurn = window.enemyTurn;
  window.enemyTurn = function (...args) {
    const c = player?.combat;
    if (!c) return prevEnemyTurn(...args);
    const hpBefore = player.hp;
    const incomingBase = c.enemy.atk || 0;
    const result = prevEnemyTurn(...args);
    // If fight ended or player died, nothing left to proc
    if (!player?.combat || player.combat !== c || player.hp <= 0) return result;
    const taken = Math.max(0, hpBefore - player.hp);
    const d = window.derived();

    // Reflect (thorns)
    if (taken > 0 && d.reflect > 0 && c.enemy.hp > 0) {
      const refDmg = Math.max(1, Math.floor((taken * d.reflect) / 100));
      c.enemy.hp = Math.max(0, c.enemy.hp - refDmg);
      addLog(`Thorns reflect ${fmt(refDmg)} damage back at ${c.enemy.name}.`, 'log-rare');
    }

    // Counter (riposte) for 1.5x incoming attack!
    if (taken > 0 && d.counterChance > 0 && c.enemy.hp > 0 && Math.random() * 100 < d.counterChance) {
      const counterDmg = Math.max(1, Math.floor(Math.max(incomingBase, taken) * 1.5));
      c.enemy.hp = Math.max(0, c.enemy.hp - counterDmg);
      addLog(`Counter! You riposte ${c.enemy.name} for ${fmt(counterDmg)} damage (1.5x)!`, 'log-good');
    }

    if (c.enemy.hp <= 0 && typeof window.victory === 'function') {
      window.victory();
    }
    return result;
  };

  // -------------------------------------------------------------------------
  // 6. Enrich Inventory stat strip with the 6 new combat stats
  // -------------------------------------------------------------------------
  function enrichInventoryStats() {
    if (activeTab !== 'inventory' || !player) return;
    const strip = q('.v080-stats');
    if (!strip || strip.dataset.v93 === '1') return;
    strip.dataset.v93 = '1';
    const d = window.derived();
    const extras = [
      ['Lifesteal %', d.lifesteal || 0],
      ['Counter %', d.counterChance || 0],
      ['Pierce %', d.armorPen || 0],
      ['Reflect %', d.reflect || 0],
      ['Mana Leech', d.manaOnHit || 0],
      ['Echo %', d.doubleStrike || 0],
    ];
    extras.forEach(([label, val]) => {
      const span = document.createElement('span');
      span.className = 'v93-new-stat';
      span.innerHTML = `${label} <b>${Math.round(val * 10) / 10}</b>`;
      strip.appendChild(span);
    });
  }

  // Also enrich Character view with new combat stats card
  function enrichCharacterStats() {
    if (activeTab !== 'character' || !player) return;
    if (q('.v93-char-combat-stats')) return;
    const root = q('#view-root');
    if (!root) return;
    const d = window.derived();
    const card = document.createElement('div');
    card.className = 'panel v93-char-combat-stats';
    card.style.marginTop = '12px';
    card.innerHTML = `<div class="panel-title">COMBAT PROCS &amp; TRAITS</div>
      <div class="v080-stats" style="margin:6px 0 0">
        <span class="v93-new-stat">Lifesteal <b>${d.lifesteal || 0}%</b></span>
        <span class="v93-new-stat">Counter (1.5x) <b>${d.counterChance || 0}%</b></span>
        <span class="v93-new-stat">Armor Pierce <b>${d.armorPen || 0}%</b></span>
        <span class="v93-new-stat">Reflect <b>${d.reflect || 0}%</b></span>
        <span class="v93-new-stat">Mana Leech <b>${d.manaOnHit || 0}</b></span>
        <span class="v93-new-stat">Echo Strike <b>${d.doubleStrike || 0}%</b></span>
      </div>`;
    root.appendChild(card);
  }

  // -------------------------------------------------------------------------
  // 7. Sweep + render hook + MutationObserver
  // -------------------------------------------------------------------------
  function sweepV093() {
    upgradeHeaderIcons();
    updateHeroBadge();
    if (!player) return;
    replaceEmojiElements();
    enrichInventoryStats();
    enrichCharacterStats();
  }

  const prevRender = window.render;
  window.render = function (...args) {
    applySkillUpgrades();
    const out = prevRender?.apply(this, args);
    sweepV093();
    return out;
  };
  new MutationObserver(() => {
    replaceEmojiElements();
    upgradeHeaderIcons();
  }).observe(document.body, { childList: true, subtree: true });

  // -------------------------------------------------------------------------
  // 8. Version bump to v0.9.3
  // -------------------------------------------------------------------------
  window.COC_UPDATES?.unshift({
    version: '0.9.3',
    date: 'January 1, 2027',
    tag: 'SVG Sigils, Rarity Auras, Procs, Bloodlines & Polish',
    safe: [
      'Default interface size is now Standard; tutorial spotlight aligns cleanly at all UI scales and screen sizes.',
      'All emojis removed from equipment, player, and enemies and replaced with crisp dark-fantasy inline SVG sigils.',
      'Upgraded all 10 rarity auras with layered radial halos, refined borders, and subtle shimmer on higher tiers.',
      'Carried Items is now a self-contained scrolling list with properly centered item icons.',
      'Wide two-column Settings menu (visible at a glance without scrolling or unnecessary dividers).',
      'Toast notifications restored to the top-right below modals; centered Settings/Notification icons plus a new topbar Player Name · Level · Title badge.',
      'Forge Salvage and Save Slot Delete now use in-game confirmation popups instead of browser alerts.',
      'Instant Exit Auto-Combat & Retreat: disengage or stop auto-combat at any moment, even mid-animation.',
      'Added 6 new combat stats: Lifesteal, Counter (1.5x riposte), Armor Pierce, Reflect, Mana Leech, and Echo Strike across gear, skills, Character, and Inventory.',
      'Passive skills now grant real combat procs and active skills scale harder; bloodline absorption bonuses are significantly stronger.'
    ],
    spoilers: []
  });
  window.COC_VERSION = '0.9.3';
  document.title = 'Crown of Cinders · v0.9.3';
  const stamp = q('.build-stamp span');
  if (stamp) stamp.textContent = 'v0.9.3';
  // -------------------------------------------------------------------------
  // 9. Design Variation 1 — Obsidian, Brass & Fine Editorial Typography
  //    (Applied as default palette & shared typography; other themes retain
  //     their own color overrides when chosen in Settings.)
  // -------------------------------------------------------------------------
  const var1 = document.createElement('style');
  var1.id = 'v093-variation1';
  var1.textContent = `
:root {
  --font-display: 'Cinzel', 'Palatino Linotype', Georgia, serif;
  --font-body: 'Newsreader', Georgia, serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}

body,
body[data-theme="ember"],
body:not([data-theme]) {
  --bg: #0b0c10;
  --bg-soft: #0e1117;
  --panel: #11141a;
  --panel-2: #161b22;
  --panel-3: #1c222b;
  --surface-deep: #06080a;
  --text: #e6edf3;
  --muted: #8b949e;
  --dim: #626b75;
  --gold: #d4a359;
  --gold-bright: #f2cb80;
  --red: #c94a4a;
  --ember: #c94a4a;
  --green: #4ade80;
  --line: rgba(212, 163, 89, 0.18);
  --line-soft: rgba(255, 255, 255, 0.08);
  --pixel-edge: rgba(212, 163, 89, 0.24);
  --pixel-glow: rgba(212, 163, 89, 0.18);
  --ui-font: var(--font-body);
}

/* Global typography & theme-safe obsidian ledger ambiance */
body {
  font-family: var(--font-body) !important;
  background-color: var(--bg) !important;
  color: var(--text) !important;
  -webkit-font-smoothing: antialiased;
}
body[data-theme="ember"],
body:not([data-theme]) {
  background-image:
    radial-gradient(ellipse 80% 50% at 50% -18%, rgba(212, 163, 89, 0.11), transparent),
    radial-gradient(circle at 92% 88%, rgba(201, 74, 74, 0.05), transparent 42%),
    repeating-linear-gradient(0deg, transparent, transparent 31px, rgba(255, 255, 255, 0.014) 31px, rgba(255, 255, 255, 0.014) 32px) !important;
}
body[data-theme="sepia"] {
  background-image:
    radial-gradient(ellipse 80% 50% at 50% -18%, rgba(155, 114, 52, 0.12), transparent),
    repeating-linear-gradient(0deg, transparent, transparent 31px, rgba(43, 27, 13, 0.03) 31px, rgba(43, 27, 13, 0.03) 32px) !important;
}
::selection { background: var(--gold); color: var(--bg); }

/* Keep crisp hairline architecture even with pixel data attribute active */
body[data-game-art="pixel"] :is(.panel, .stat-card, .button, .icon-button, .item-row:not([data-r]), .equipped-tile:not([data-r]), .save-slot, .currency-pill, .quest-next, .side-expedition, .v070-pinned-section, .v070-nav-manage, .modal, .toast) {
  border-width: 1px !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
body[data-game-art="pixel"] :is(.item-row[data-r], .equipped-tile[data-r]) {
  border-width: 1px !important;
  border-radius: 0 !important;
}
body[data-game-art="pixel"] .button,
body[data-game-art="pixel"] .icon-button {
  letter-spacing: 0.08em !important;
}

/* Top bar */
.topbar {
  min-height: 74px !important;
  height: auto !important;
  padding: 10px 28px !important;
  background: color-mix(in srgb, var(--bg) 94%, transparent) !important;
  border-bottom: 1px solid var(--line) !important;
  backdrop-filter: blur(8px);
}
.brand-mark {
  width: 42px !important;
  height: 42px !important;
  border-radius: 0 !important;
  border: 1px solid var(--gold) !important;
  background: radial-gradient(circle, color-mix(in srgb, var(--gold) 18%, transparent) 0%, var(--bg) 100%) !important;
  color: var(--gold-bright) !important;
  box-shadow: 0 0 16px color-mix(in srgb, var(--gold) 20%, transparent) !important;
}
.brand-title {
  font-family: var(--font-display) !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  letter-spacing: 0.14em !important;
  color: var(--text) !important;
}
.brand-title span { color: var(--gold) !important; }
.brand-subtitle {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.12em !important;
  text-transform: uppercase !important;
  color: var(--muted) !important;
}
.topbar-hero-badge {
  border-radius: 0 !important;
  border: 1px solid var(--line-soft) !important;
  background: var(--panel) !important;
  padding: 7px 16px !important;
  font-family: var(--font-mono) !important;
  font-size: 11px !important;
  letter-spacing: 0.08em !important;
}
.topbar-hero-badge strong {
  font-family: var(--font-display) !important;
  color: var(--gold-bright) !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em !important;
}
.topbar-hero-badge .hero-sep { color: var(--line) !important; opacity: 1 !important; }
.topbar-hero-badge .hero-lv { color: var(--text) !important; font-weight: 500 !important; }
.topbar-hero-badge .hero-title {
  font-family: var(--font-body) !important;
  font-style: italic !important;
  font-size: 13px !important;
  color: var(--muted) !important;
}
.save-indicator {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.12em !important;
  color: var(--muted) !important;
  border: 0 !important;
  background: transparent !important;
}
.save-dot {
  width: 6px !important;
  height: 6px !important;
  background: #4ade80 !important;
  box-shadow: 0 0 8px #4ade80 !important;
}
.icon-button,
.v070-notifications-button {
  background: var(--panel) !important;
  border: 1px solid var(--line) !important;
  color: var(--gold) !important;
  border-radius: 0 !important;
}
.icon-button:hover,
.v070-notifications-button:hover {
  border-color: var(--gold-bright) !important;
  color: var(--gold-bright) !important;
  background: var(--panel-2) !important;
}

/* Sidebar */
.sidebar {
  background: color-mix(in srgb, var(--bg-soft) 78%, transparent) !important;
  border-right: 1px solid var(--line-soft) !important;
  padding: 24px 16px 20px !important;
}
.sidebar-section-label {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.16em !important;
  color: var(--gold) !important;
  text-transform: uppercase !important;
}
.v070-pinned-section {
  border: 1px solid var(--line) !important;
  background: color-mix(in srgb, var(--gold) 3%, transparent) !important;
  padding: 8px !important;
  border-radius: 0 !important;
}
.v070-nav-section-label {
  font-family: var(--font-mono) !important;
  font-size: 8px !important;
  letter-spacing: 0.12em !important;
  color: var(--muted) !important;
}
.v070-nav-group-toggle {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.1em !important;
  color: var(--muted) !important;
}
.nav-button {
  font-family: var(--font-mono) !important;
  font-size: 11px !important;
  letter-spacing: 0.04em !important;
  color: var(--muted) !important;
  border: 1px solid transparent !important;
  border-radius: 0 !important;
  padding: 9px 12px !important;
  background: transparent !important;
  text-transform: none !important;
}
.nav-button:hover {
  color: var(--text) !important;
  background: rgba(255, 255, 255, 0.03) !important;
}
.nav-button.active {
  background: var(--panel-2) !important;
  border-color: var(--line) !important;
  border-left: 2px solid var(--gold) !important;
  color: var(--gold-bright) !important;
}
.nav-icon { color: var(--gold) !important; }
.v070-nav-manage {
  font-family: var(--font-mono) !important;
  font-size: 10px !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  background: var(--panel) !important;
  border: 1px solid var(--line-soft) !important;
  color: var(--muted) !important;
  border-radius: 0 !important;
}
.side-expedition {
  border: 1px solid var(--line) !important;
  background: var(--panel) !important;
  border-radius: 0 !important;
}
.side-location-icon {
  border: 1px solid var(--line) !important;
  background: var(--bg) !important;
  color: var(--gold) !important;
  border-radius: 0 !important;
}
.side-location-name {
  font-family: var(--font-display) !important;
  font-size: 13px !important;
  color: var(--text) !important;
}
.side-location-level {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  color: var(--muted) !important;
}
.sidebar-bottom {
  border-top: 1px solid var(--line-soft) !important;
}
.sidebar-quote {
  font-family: var(--font-body) !important;
  font-style: italic !important;
  color: var(--muted) !important;
  font-size: 12.5px !important;
  border-left: 2px solid var(--gold) !important;
  padding-left: 10px !important;
  text-align: left !important;
}
.build-stamp {
  font-family: var(--font-mono) !important;
  font-size: 8px !important;
  letter-spacing: 0.15em !important;
  color: var(--muted) !important;
}
.build-stamp span { color: var(--gold) !important; }

/* Main content header & currency pills */
.content-header {
  border-bottom: 1px solid var(--line) !important;
  padding-bottom: 16px !important;
  margin-bottom: 18px !important;
}
.eyebrow, .hero-overline, .panel-kicker {
  font-family: var(--font-mono) !important;
  font-size: 9.5px !important;
  letter-spacing: 0.16em !important;
  color: var(--gold) !important;
  text-transform: uppercase !important;
}
.content-header h1 {
  font-family: var(--font-display) !important;
  font-size: clamp(24px, 2.6vw, 32px) !important;
  font-weight: 700 !important;
  line-height: 1.1 !important;
  letter-spacing: 0.05em !important;
  color: var(--text) !important;
  margin-top: 4px !important;
}
.header-actions { justify-content: flex-end !important; }
.currency-pill {
  background: var(--panel) !important;
  border: 1px solid var(--line-soft) !important;
  font-family: var(--font-mono) !important;
  border-radius: 0 !important;
}
.currency-pill span { color: var(--gold) !important; }
.currency-pill strong { color: var(--text) !important; }
.currency-pill small { color: var(--muted) !important; letter-spacing: 0.1em !important; }

/* Overview campaign strip & next step card */
.v060-overview-strip {
  background: linear-gradient(90deg, color-mix(in srgb, var(--gold) 8%, transparent), transparent) !important;
  border: 1px solid var(--line-soft) !important;
  border-left: 3px solid var(--gold) !important;
  border-radius: 0 !important;
  font-family: var(--font-mono) !important;
}
.v060-overview-strip span { color: var(--gold) !important; letter-spacing: 0.14em !important; font-size: 9px !important; }
.v060-overview-strip strong { font-family: var(--font-display) !important; color: var(--text) !important; font-size: 14px !important; }
.v060-overview-strip small { font-family: var(--font-body) !important; font-style: italic !important; color: var(--muted) !important; font-size: 12px !important; }

.quest-next {
  background: var(--panel) !important;
  border: 1px solid var(--line) !important;
  border-radius: 0 !important;
}
.quest-next strong {
  font-family: var(--font-display) !important;
  font-size: 18px !important;
  color: var(--gold-bright) !important;
}
.quest-next p {
  font-family: var(--font-body) !important;
  font-size: 13.5px !important;
  color: var(--muted) !important;
}

/* Panels & Hero Panel */
.panel {
  background: var(--panel) !important;
  border: 1px solid var(--line-soft) !important;
  border-radius: 0 !important;
}
.panel-header {
  background: rgba(255, 255, 255, 0.015) !important;
  border-bottom: 1px solid var(--line-soft) !important;
}
.panel-title {
  font-family: var(--font-display) !important;
  font-size: 12px !important;
  letter-spacing: 0.11em !important;
  color: var(--text) !important;
}
.hero-panel {
  border: 1px solid var(--line) !important;
  background: radial-gradient(circle at 100% 0%, color-mix(in srgb, var(--gold) 9%, transparent) 0%, var(--panel) 62%) !important;
}
.hero-title {
  font-family: var(--font-display) !important;
  font-size: clamp(21px, 2.2vw, 26px) !important;
  color: var(--text) !important;
  line-height: 1.2 !important;
}
.hero-copy {
  font-family: var(--font-body) !important;
  font-size: 14.5px !important;
  color: var(--muted) !important;
  line-height: 1.6 !important;
}
.tag, .title-chip {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.1em !important;
  background: color-mix(in srgb, var(--gold) 6%, transparent) !important;
  border: 1px solid var(--line) !important;
  color: var(--gold) !important;
  border-radius: 0 !important;
}

/* Character medallion, names & bars */
.avatar-medallion {
  border-radius: 0 !important;
  border: 1px solid var(--gold) !important;
  background: radial-gradient(circle, color-mix(in srgb, var(--gold) 16%, transparent), var(--bg-soft)) !important;
  color: var(--gold) !important;
}
.char-name, .quest-name {
  font-family: var(--font-display) !important;
  color: var(--gold-bright) !important;
}
.char-line, .bar-row, .activity-time, .quest-progress, .stat-label, .stat-sub {
  font-family: var(--font-mono) !important;
}
.progress-track {
  height: 5px !important;
  background: var(--surface-deep) !important;
  border: 1px solid var(--line-soft) !important;
  border-radius: 0 !important;
}
.progress-fill.hp { background: #c94a4a !important; }
.progress-fill.mana { background: #4a7ec9 !important; }
.progress-fill.xp { background: var(--gold) !important; }

/* Headings & Stat Cards */
.section-heading {
  border-bottom: 1px solid var(--line-soft) !important;
  padding-bottom: 5px !important;
}
.section-heading h2 {
  font-family: var(--font-display) !important;
  font-size: 14px !important;
  letter-spacing: 0.12em !important;
  color: var(--gold) !important;
}
.section-heading span {
  font-family: var(--font-mono) !important;
  font-size: 9px !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  color: var(--muted) !important;
}
.stat-card {
  position: relative;
  background: var(--panel) !important;
  border: 1px solid var(--line-soft) !important;
  border-radius: 0 !important;
}
.stat-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 14px;
  height: 1px;
  background: var(--gold);
}
.stat-value {
  font-family: var(--font-display) !important;
  font-size: 26px !important;
  color: var(--text) !important;
}

/* Buttons & inputs */
.button {
  font-family: var(--font-mono) !important;
  font-size: 10px !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  border-radius: 0 !important;
  background: color-mix(in srgb, var(--gold) 15%, transparent) !important;
  border: 1px solid var(--gold) !important;
  color: var(--gold-bright) !important;
}
.button.secondary {
  background: var(--panel-2) !important;
  border-color: var(--line-soft) !important;
  color: var(--text) !important;
}
.button.secondary:hover {
  border-color: var(--line) !important;
  color: var(--gold-bright) !important;
}
.button.ghost {
  background: transparent !important;
  border-color: transparent !important;
  color: var(--muted) !important;
}
.button.danger {
  background: rgba(201, 74, 74, 0.16) !important;
  border-color: var(--red) !important;
  color: #ffb0b0 !important;
}

/* Activity list & modals */
.activity-item {
  border-bottom: 1px solid var(--line-soft) !important;
  padding-bottom: 8px !important;
}
.activity-item:last-child { border-bottom: 0 !important; }
.activity-icon { color: var(--gold) !important; }
.activity-copy { font-family: var(--font-body) !important; font-size: 13px !important; color: var(--text) !important; }

.modal {
  background: var(--panel) !important;
  border: 1px solid var(--line) !important;
  border-radius: 0 !important;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65) !important;
}
.modal h2, #modal-title {
  font-family: var(--font-display) !important;
  color: var(--gold-bright) !important;
  letter-spacing: 0.04em !important;
}
#modal.v080-wide .v93-settings-col {
  border: 1px solid var(--line-soft) !important;
  border-radius: 0 !important;
  background: var(--panel-2) !important;
}
.toast {
  background: var(--panel) !important;
  border: 1px solid var(--line) !important;
  border-left: 3px solid var(--gold) !important;
  border-radius: 0 !important;
  font-family: var(--font-mono) !important;
  font-size: 11px !important;
  color: var(--text) !important;
}
.toast.good { border-left-color: #4ade80 !important; }
.toast.bad { border-left-color: var(--red) !important; }

/* Inventory stats & combat typography harmony */
.v080-stats span {
  font-family: var(--font-mono) !important;
  border-radius: 0 !important;
  background: var(--panel) !important;
  border: 1px solid var(--line-soft) !important;
}
.v080-stats span.v93-new-stat {
  border-color: var(--line) !important;
}
.item-name {
  font-family: var(--font-display) !important;
  letter-spacing: 0.02em !important;
}
.item-meta {
  font-family: var(--font-mono) !important;
  font-size: 9.5px !important;
}
.v9-card h3 {
  font-family: var(--font-display) !important;
}
.settings-select, .inventory-toolbar select, .inventory-search-wrap {
  border-radius: 0 !important;
  font-family: var(--font-mono) !important;
}
`;
  document.head.append(var1);

  sweepV093();
  window.render();
})();
