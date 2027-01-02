/* Crown of Cinders — offline single-player RPG prototype. No external libraries. */
'use strict';

const GAME_VERSION = '0.5.0';
const STORAGE_KEY = 'crownOfCinders.local.v1';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const RACES = {
  human: { name: 'Human', symbol: '♟', motto: 'Adaptability is its own kind of power.', mods: { str: 1, int: 1, vit: 1, agi: 1 }, trait: 'Versatile — a small bonus to every attribute.', weakness: 'No exceptional starting strength.' },
  duskborn: { name: 'Duskborn', symbol: '☾', motto: 'Born where the last light goes to die.', mods: { str: 0, int: 1, vit: 0, agi: 3 }, trait: 'Keen Night — increased critical chance and evasion.', weakness: 'Less resilient when struck.' },
  stonekin: { name: 'Stonekin', symbol: '⬟', motto: 'The mountain does not yield.', mods: { str: 1, int: -1, vit: 3, agi: 0 }, trait: 'Granite Blood — high vitality and natural defense.', weakness: 'Slower, with reduced magical aptitude.' },
  sylvan: { name: 'Sylvan', symbol: '❧', motto: 'The old roots remember every name.', mods: { str: 0, int: 2, vit: 1, agi: 1 }, trait: 'Verdant Pulse — strong intellect and balanced recovery.', weakness: 'Less forceful physical attacks.' },
  ashmarked: { name: 'Ashmarked', symbol: '♨', motto: 'The flame took something. It left something else.', mods: { str: 2, int: 2, vit: -1, agi: 0 }, trait: 'Cinderblood — strong damage potential.', weakness: 'Reduced vitality.' },
  gravetouched: { name: 'Gravetouched', symbol: '✝', motto: 'Death has already learned your face.', mods: { str: 1, int: 1, vit: 1, agi: 1 }, trait: 'Last Rites — bonus damage against weakened enemies.', weakness: 'A life spent near the grave is never entirely whole.' },
  wyrmblood: { name: 'Wyrmblood', symbol: '❖', motto: 'A sleeping furnace behind mortal skin.', mods: { str: 3, int: 0, vit: 1, agi: -1 }, trait: 'Drake Muscle — exceptional strength and sturdy health.', weakness: 'Less agile.' },
  hollowkin: { name: 'Hollowkin', symbol: '◌', motto: 'There is a silence where a soul should be.', mods: { str: 0, int: 1, vit: 0, agi: 3 }, trait: 'Unmoored — excellent evasion and quick reactions.', weakness: 'Fragile when an enemy finds its mark.' },
  aetherborn: { name: 'Aetherborn', symbol: '✧', motto: 'A fragment of elsewhere, wearing a human shape.', mods: { str: -1, int: 3, vit: 0, agi: 1 }, trait: 'Thin Veil — high magical power and mana reserves.', weakness: 'Low physical strength.' }
};

const CLASSES = {
  vanguard: { name: 'Vanguard', symbol: '⚔', subtitle: 'The Iron Path', desc: 'A disciplined front-line fighter. Reliable damage, sturdy defenses, and decisive strikes.', mods: { str: 2, int: 0, vit: 2, agi: 0 }, defense: 2, primary: 'STR / VIT', playstyle: 'Durable melee pressure' },
  arcanist: { name: 'Arcanist', symbol: '✧', subtitle: 'The Ashen Art', desc: 'A scholar of forbidden forces. Converts intellect and mana into devastating spellcraft.', mods: { str: -1, int: 3, vit: 0, agi: 1 }, defense: 0, primary: 'INT', playstyle: 'High-impact abilities' },
  reaver: { name: 'Reaver', symbol: '☠', subtitle: 'The Red Vow', desc: 'A relentless hunter who wins through speed, precision, and punishing openings.', mods: { str: 1, int: 0, vit: 0, agi: 3 }, defense: 0, primary: 'AGI / STR', playstyle: 'Critical strikes and tempo' },
  warden: { name: 'Warden', symbol: '♜', subtitle: 'The Thorn Covenant', desc: 'A keeper of old pacts. Blends measured weapon work with resilient, nature-bound power.', mods: { str: 1, int: 1, vit: 2, agi: 0 }, defense: 1, primary: 'VIT / INT', playstyle: 'Sustain and control' }
};

const ZONES = {
  greyfen: {
    name: 'Greyfen Road', min: 1, max: 4, symbol: '☾', description: 'A drowned trade road where the old mile-markers lean toward the marsh. Something has been following the lanterns.',
    enemies: [
      { name: 'Fenland Scavenger', symbol: '♟', type: 'HUMANOID', hp: 1, atk: 1, xp: 1, gold: 1, desc: 'A starving deserter with a rusted blade.' },
      { name: 'Mire Hound', symbol: '♞', type: 'BEAST', hp: 1.1, atk: 1.15, xp: 1.1, gold: 1.1, desc: 'A lean predator with pale, watchful eyes.' },
      { name: 'Lantern Wisp', symbol: '✧', type: 'WRAITH', hp: .8, atk: 1.25, xp: 1.15, gold: 1.2, desc: 'A wandering light that burns cold.' }
    ],
    boss: { name: 'The Bell-Riven Knight', symbol: '♜', type: 'ELITE / OATH-BROKEN', hp: 3.5, atk: 1.55, xp: 5, gold: 5, desc: 'An oath-bound sentinel whose bell has not rung in a century.' }
  },
  chapel: {
    name: 'Drowned Chapel', min: 4, max: 8, symbol: '†', description: 'A chapel sunk to its nave in black water. The congregation still answers the evening bell.',
    enemies: [
      { name: 'Siltbound Acolyte', symbol: '†', type: 'HOLLOWED', hp: 1.15, atk: 1.15, xp: 1.25, gold: 1.2, desc: 'A drowned devotee wrapped in rotted vestments.' },
      { name: 'Mournwater Leech', symbol: '◉', type: 'ABERRATION', hp: .85, atk: 1.35, xp: 1.2, gold: 1.15, desc: 'A pale thing drawn to warmth and motion.' },
      { name: 'Chapel Confessor', symbol: '♟', type: 'CULTIST', hp: 1.25, atk: 1.2, xp: 1.35, gold: 1.35, desc: 'A keeper of confessions that should have stayed buried.' }
    ],
    boss: { name: 'Prior Veyr, the Unshriven', symbol: '♛', type: 'CHAPEL WARDEN', hp: 4.1, atk: 1.7, xp: 6, gold: 6, desc: "The chapel's last prior, still waiting for absolution." }
  },
  blackroot: {
    name: 'Blackroot Hollow', min: 8, max: 13, symbol: '♣', description: 'A forest grown around a buried giant. Its roots move when no wind is blowing.',
    enemies: [
      { name: 'Briarbound Stalker', symbol: '♧', type: 'BEAST', hp: 1.15, atk: 1.35, xp: 1.4, gold: 1.3, desc: 'A hunter stitched together from thorn and sinew.' },
      { name: 'Root-Eater', symbol: '◉', type: 'ABERRATION', hp: 1.45, atk: 1.2, xp: 1.4, gold: 1.4, desc: 'A burrowing horror with a taste for old bones.' },
      { name: 'Hollow Dryad', symbol: '♧', type: 'WRAITH', hp: 1.1, atk: 1.5, xp: 1.5, gold: 1.5, desc: 'A forest spirit whose name was carved away.' }
    ],
    boss: { name: 'The Root-Crowned', symbol: '♛', type: 'ANCIENT REMNANT', hp: 4.5, atk: 1.8, xp: 7, gold: 7, desc: "A thing that grew from the giant's last unspoken thought." }
  },
  cinderwatch: {
    name: 'Cinderwatch Ruins', min: 13, max: 20, symbol: '♨', description: 'A fortress vitrified by a war no chronicle admits happened. Heat still pulses beneath the stone.',
    enemies: [
      { name: 'Glassbound Sentinel', symbol: '♜', type: 'CONSTRUCT', hp: 1.5, atk: 1.45, xp: 1.7, gold: 1.6, desc: 'A war-machine fused into black glass.' },
      { name: 'Cinder Revenant', symbol: '♨', type: 'UNDEAD', hp: 1.25, atk: 1.6, xp: 1.75, gold: 1.65, desc: 'A soldier whose final order never arrived.' },
      { name: 'Ashen Cantor', symbol: '✧', type: 'HEXER', hp: 1.1, atk: 1.75, xp: 1.8, gold: 1.8, desc: 'A voice that can make stone remember fire.' }
    ],
    boss: { name: 'Marshal of the Last Ember', symbol: '♛', type: 'WAR-SOVEREIGN', hp: 5, atk: 2, xp: 8, gold: 8, desc: 'The commander who ordered the fortress burned from within.' }
  }
};

const SKILLS = {
  vanguard: [
    { id: 'vanguard_1', name: 'Shieldbreaker', icon: '⚔', type: 'Active', level: 1, cost: 0, mana: 7, cooldown: 0, mult: 1.85, desc: 'A committed blow that deals 185% weapon damage.', start: true },
    { id: 'vanguard_2', name: 'Iron Oath', icon: '⛨', type: 'Passive', level: 3, cost: 1, desc: 'The discipline of the old guard. Increases maximum health by 12%.', effect: 'hp' },
    { id: 'vanguard_3', name: 'Cleave of the Bell', icon: '✦', type: 'Active', level: 5, cost: 1, mana: 14, cooldown: 2, mult: 2.6, desc: 'A wide, ringing strike that deals 260% weapon damage.' },
    { id: 'vanguard_4', name: 'Unbroken Advance', icon: '♜', type: 'Passive', level: 8, cost: 2, desc: "A veteran's refusal to yield. Increases defense by 4.", effect: 'def' }
  ],
  arcanist: [
    { id: 'arcanist_1', name: 'Ember Lance', icon: '✧', type: 'Active', level: 1, cost: 0, mana: 8, cooldown: 0, mult: 2.0, desc: 'A narrow spear of cinderlight that deals 200% spell damage.', start: true },
    { id: 'arcanist_2', name: 'Deep Reservoir', icon: '◈', type: 'Passive', level: 3, cost: 1, desc: 'A widened channel for aether. Increases maximum mana by 18%.', effect: 'mana' },
    { id: 'arcanist_3', name: 'Cinderstorm', icon: '♨', type: 'Active', level: 5, cost: 1, mana: 16, cooldown: 2, mult: 2.75, desc: 'A storm of burning fragments that deals 275% spell damage.' },
    { id: 'arcanist_4', name: 'Fractured Focus', icon: '✦', type: 'Passive', level: 8, cost: 2, desc: 'The mind learns to split the veil. Increases spell power by 12%.', effect: 'magic' }
  ],
  reaver: [
    { id: 'reaver_1', name: 'Lacerating Feint', icon: '⚔', type: 'Active', level: 1, cost: 0, mana: 6, cooldown: 0, mult: 1.75, desc: 'A fast cut through an opening. Deals 175% weapon damage.', start: true },
    { id: 'reaver_2', name: 'Cruel Precision', icon: '⌖', type: 'Passive', level: 3, cost: 1, desc: 'Every weakness is an invitation. Increases critical chance by 7%.', effect: 'crit' },
    { id: 'reaver_3', name: 'Umbral Rend', icon: '☾', type: 'Active', level: 5, cost: 1, mana: 13, cooldown: 2, mult: 2.55, desc: 'A strike from the edge of sight. Deals 255% weapon damage.', },
    { id: 'reaver_4', name: "Predator's Patience", icon: '◉', type: 'Passive', level: 8, cost: 2, desc: 'A hunter waits for the exact moment. Increases attack by 10%.', effect: 'attack' }
  ],
  warden: [
    { id: 'warden_1', name: 'Briar Lash', icon: '♧', type: 'Active', level: 1, cost: 0, mana: 7, cooldown: 0, mult: 1.8, desc: 'A thorned lash of covenant power. Deals 180% mixed damage.', start: true },
    { id: 'warden_2', name: 'Rooted Vitality', icon: '♜', type: 'Passive', level: 3, cost: 1, desc: 'The old roots lend their patience. Increases defense by 3 and health by 6%.', effect: 'warden' },
    { id: 'warden_3', name: 'Thornwake', icon: '✦', type: 'Active', level: 5, cost: 1, mana: 15, cooldown: 2, mult: 2.5, desc: 'The ground answers with a surge of thorns. Deals 250% mixed damage.' },
    { id: 'warden_4', name: 'Verdant Covenant', icon: '❧', type: 'Passive', level: 8, cost: 2, desc: 'An old pact stirs beneath the skin. Increases maximum mana by 12%.', effect: 'mana' }
  ]
};

const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'The First Mark', desc: 'Defeat your first enemy.', icon: '⚔', test: p => p.stats.enemiesSlain >= 1 },
  { id: 'road_clear', name: 'Roadwarden', desc: 'Defeat the Bell-Riven Knight.', icon: '♜', test: p => p.stats.bossesSlain >= 1 },
  { id: 'level_five', name: 'A Name Taking Shape', desc: 'Reach character level 5.', icon: '✦', test: p => p.level >= 5 },
  { id: 'collector', name: 'A Keen Eye', desc: 'Find 10 pieces of equipment.', icon: '▣', test: p => p.stats.gearFound >= 10 },
  { id: 'hundred', name: 'No Road Behind', desc: 'Defeat 100 enemies.', icon: '☠', test: p => p.stats.enemiesSlain >= 100 },
  { id: 'deep_pockets', name: 'The Marcher’s Purse', desc: 'Carry 1,000 gold at once.', icon: '◈', test: p => p.gold >= 1000 },
  { id: 'scholar', name: 'Marginalia', desc: 'Discover three lore entries.', icon: '⌑', test: p => p.journal.length >= 3 }
];

const LORE = {
  opening: { title: 'The Quiet Bell', category: 'A fragment from the Greyfen register', text: 'The bells of Greyfen have not rung since the winter the river flowed uphill. The villagers still leave a place at supper for the bell-keeper. Nobody remembers his face. The road remembers his footsteps.' },
  bell_knight: { title: 'An Oath Without a Witness', category: 'Recovered after the Bell-Riven Knight', text: 'The knight was not guarding the road. He was keeping something on the far side of it from learning that the bell had gone silent. His oath outlived the kingdom that demanded it.' },
  drowned: { title: 'The Congregation Below', category: 'A page found near the Drowned Chapel', text: 'The chapel was built above a spring said to grant absolution. The spring did not cleanse the faithful. It taught them to keep singing after they had forgotten why.' },
  root: { title: 'A Giant Beneath the Roots', category: 'A field note from Blackroot Hollow', text: 'The oldest trees do not grow toward the sun. Their roots descend, converging around a shape too large to bury. The forest is not growing over the dead giant. It is holding it down.' }
};

let app = { slots: [], activeId: null, settings: { sound: true } };
let player = null;
let activeTab = 'overview';
let autoAccumulator = 0;
let lastTick = Date.now();
let audioContext = null;

function uid(prefix='id') { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`; }
function rand(min,max) { return Math.floor(Math.random()*(max-min+1))+min; }
function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }
function clamp(v,min,max) { return Math.max(min,Math.min(max,v)); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function articleFor(word) { return /^[aeiou]/i.test(String(word || '').trim()) ? 'an' : 'a'; }
function fmt(n) {
  n = Math.floor(Number(n) || 0);
  if (Math.abs(n) >= 1e9) return n.toExponential(2).replace('e+','e');
  return n.toLocaleString('en-US');
}
function shortDate(ts) { try { return new Date(ts).toLocaleString(); } catch { return 'Unknown'; } }
function activeSlot() { return app.slots.find(s => s.id === app.activeId); }
let __cocSaveTimer = null;
function syncServerSave(immediate=false) {
  if (typeof fetch !== 'function') return;
  const run = () => {
    try {
      const payload = JSON.stringify(app);
      fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CrownOfCinders' },
        body: payload,
        keepalive: payload.length < 60000
      }).then(res => {
        if (res.ok && $('#save-status')) $('#save-status').textContent = 'SAVED TO DISK';
      }).catch(() => {});
    } catch {}
  };
  if (immediate) { clearTimeout(__cocSaveTimer); __cocSaveTimer = null; run(); return; }
  clearTimeout(__cocSaveTimer);
  __cocSaveTimer = setTimeout(run, 400);
}
function saveApp() {
  if (player && activeSlot()) {
    const slot = activeSlot();
    slot.data = structuredClone(player);
    slot.updatedAt = Date.now();
    slot.level = player.level;
    slot.characterName = player.name;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(app));
    $('#save-status').textContent = 'AUTOSAVED LOCALLY';
    $('#save-status').previousElementSibling.style.background = 'var(--green)';
    syncServerSave(false);
  } catch (err) {
    $('#save-status').textContent = 'SAVE ERROR';
    console.error('Could not write save data:', err);
    toast('Could not write local save data. Check browser storage permissions.', 'bad');
  }
}
function loadApp() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.slots)) {
        app = { ...parsed, slots: parsed.slots, activeId: parsed.activeId || null, settings: { ...(parsed.settings || {}), sound: parsed.settings?.sound !== false }, notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [] };
      }
    }
  } catch (err) { console.warn('Save data could not be read:', err); }
  const slot = activeSlot();
  if (slot?.data) player = slot.data;
}
function pullServerSave() {
  if (typeof fetch !== 'function') return;
  fetch('/api/save', { headers: { 'X-Requested-With': 'CrownOfCinders' } })
    .then(r => r.ok ? r.json() : null)
    .then(json => {
      const serverData = json?.data;
      if (!serverData || !Array.isArray(serverData.slots) || !serverData.slots.length) return;
      const localMax = (app.slots || []).reduce((m, s) => Math.max(m, Number(s.updatedAt) || 0), 0);
      const serverMax = serverData.slots.reduce((m, s) => Math.max(m, Number(s.updatedAt) || 0), 0);
      if (!player || serverMax > localMax) {
        app = { ...serverData, settings: { ...(serverData.settings || {}), sound: serverData.settings?.sound !== false }, notifications: Array.isArray(serverData.notifications) ? serverData.notifications : [] };
        player = activeSlot()?.data || app.slots[0]?.data || null;
        if (player) {
          app.activeId = activeSlot()?.id || app.slots[0].id;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(app)); } catch {}
          $('#modal-backdrop')?.classList.add('hidden');
          window.render?.();
          if ($('#save-status')) $('#save-status').textContent = 'LOADED FROM DISK';
        }
      }
    }).catch(() => {});
}
function allSkills() {
  const seen = new Set();
  const list = [];
  const schoolLabels = { vanguard: 'Martial', arcanist: 'Arcane', reaver: 'Shadow', warden: 'Covenant' };
  for (const [school, rows] of Object.entries(SKILLS || {})) {
    for (const s of rows || []) {
      if (!s || seen.has(s.id)) continue;
      seen.add(s.id);
      list.push({ ...s, school, schoolLabel: schoolLabels[school] || school });
    }
  }
  return list.sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name));
}
window.allSkills = allSkills;
function isMagicWeapon(p = player) {
  const w = p?.equipment?.weapon;
  return Boolean(w && /staff|wand|rod|scepter|grimoire|tome/i.test(w.name || ''));
}
window.isMagicWeapon = isMagicWeapon;
function skillDamageKind(skill, p = player) {
  if (!skill) return isMagicWeapon(p) ? 'magic' : 'weapon';
  if (skill.id?.startsWith('arcanist_')) return 'magic';
  if (skill.id?.startsWith('warden_')) return 'mixed';
  if (isMagicWeapon(p)) return 'magic';
  return 'weapon';
}
window.skillDamageKind = skillDamageKind;
function toast(message, type='') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('#toast-region').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
function addHistory(text, kind='event') {
  if (!player) return;
  player.history.unshift({ text, kind, at: Date.now() });
  player.history = player.history.slice(0,60);
}
function addLog(text, cls='') {
  if (!player?.combat) return;
  player.combat.log.unshift({ text, cls });
  player.combat.log = player.combat.log.slice(0,24);
}
function playSound(kind='hit') {
  if (!app.settings.sound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext ||= new AudioCtx();
    if (audioContext.state === 'suspended') audioContext.resume();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    const presets = { hit: [120,70,.08,'sawtooth'], skill: [260,90,.16,'triangle'], level: [420,760,.38,'sine'], loot: [540,860,.22,'sine'], hurt: [105,48,.12,'square'] };
    const [start,end,duration,wave] = presets[kind] || presets.hit;
    osc.type = wave; osc.frequency.setValueAtTime(start,now); osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),now+duration);
    gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(.06,now+.012); gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now+duration+.02);
  } catch (err) { console.debug('Audio unavailable:', err); }
}

function createPlayer(name, raceId='human') {
  const safeRace = RACES[raceId] ? raceId : 'human';
  const base = { str: 5, int: 5, vit: 5, agi: 5 };
  const p = {
    name: name.trim() || 'Wayfarer', race: safeRace, classId: 'wayfarer', level: 1, xp: 0, xpTotal: 0,
    stats: base, statPoints: 0, skillPoints: 0, gold: 35, ash: 0,
    hp: 0, mana: 0, potions: 10,
    unlockedRaces: [safeRace], absorbedRaces: [],
    equipment: { weapon: null, armor: null, ring: null }, inventory: [],
    unlockedSkills: ['vanguard_1', 'arcanist_1'],
    currentZone: 'greyfen', activeTitle: 'Wayfarer', titles: ['Wayfarer'],
    combat: null, autoCombat: false,
    quests: { road: 0, bell: false, chapel: 0 }, completedQuests: [],
    journal: ['opening'], achievements: [],
    statsRecord: { enemiesSlain: 0, bossesSlain: 0, gearFound: 0, levelsGained: 0, skillsUsed: 0, deaths: 0, goldEarned: 0, highestDamage: 0, timePlayed: 0, startedAt: Date.now(), zonesVisited: ['greyfen'], killsByZone: { greyfen: 0, chapel: 0, blackroot: 0, cinderwatch: 0 } },
    history: [], createdAt: Date.now()
  };
  const d = derived(p);
  p.hp = d.maxHp; p.mana = d.maxMana;
  return p;
}
function xpNeeded(level) { return window.COC_BALANCE ? window.COC_BALANCE.xpNeeded(level) : Math.floor(70 + level*34 + level*level*7); }
function derived(p=player) {
  if (!p) return {};
  const race = RACES[p.race] || RACES.human;
  const s = {};
  for (const k of ['str','int','vit','agi']) s[k] = (p.stats[k] || 0) + (race.mods[k] || 0);
  const passive = p.unlockedSkills || [];
  const gear = Object.values(p.equipment || {}).filter(Boolean).reduce((a,item) => {
    for (const [k,v] of Object.entries(item.stats || {})) a[k] = (a[k] || 0) + v;
    return a;
  }, {});
  const ironOath = passive.includes('vanguard_2');
  const deepReservoir = passive.includes('arcanist_2') || passive.includes('warden_4');
  const roots = passive.includes('warden_2');
  const attack = Math.floor(7 + s.str*2.2 + p.level*1.7 + (gear.atk||0)) * (passive.includes('reaver_4') ? 1.1 : 1);
  const magic = Math.floor(7 + s.int*2.3 + p.level*1.5 + (gear.magic||0)) * (passive.includes('arcanist_4') ? 1.12 : 1);
  const maxHp = Math.floor((72 + s.vit*12 + p.level*8 + (gear.hp||0)) * (ironOath ? 1.12 : 1) * (roots ? 1.06 : 1));
  const maxMana = Math.floor((32 + s.int*8 + p.level*3 + (gear.mana||0)) * (deepReservoir ? (passive.includes('arcanist_2') ? 1.18 : 1.12) : 1));
  const defense = Math.floor(s.vit*.75 + 1 + (gear.def||0) + (roots ? 3 : 0) + (passive.includes('vanguard_4') ? 4 : 0));
  const crit = 4 + s.agi*.55 + (p.race==='duskborn'?5:0) + (p.race==='gravetouched'?1:0) + (passive.includes('reaver_2')?7:0);
  const dodge = Math.min(28, 2 + s.agi*.45 + (['duskborn','hollowkin'].includes(p.race)?5:0));
  const lifesteal = Math.min(25, (gear.lifesteal||0));
  const counterChance = Math.min(55, (gear.counterChance||0));
  const armorPen = Math.min(60, (gear.armorPen||0));
  const reflect = Math.min(60, (gear.reflect||0));
  const manaOnHit = Math.max(0, (gear.manaOnHit||0));
  const doubleStrike = Math.min(55, (gear.doubleStrike||0));
  return { ...s, attack: Math.floor(attack), magic: Math.floor(magic), maxHp, maxMana, defense, crit, dodge, lifesteal, counterChance, armorPen, reflect, manaOnHit, doubleStrike, gear };
}
function currentTitle() { return player?.activeTitle ?? ''; }
function getSkill(id) { return allSkills().find(s => s.id === id); }
function unlockLore(id) {
  if (!player.journal.includes(id) && LORE[id]) {
    player.journal.push(id); addHistory(`Discovered lore: ${LORE[id].title}`, 'lore');
    toast(`Lore discovered: ${LORE[id].title}`, 'good');
  }
}
function checkAchievements() {
  for (const ach of ACHIEVEMENTS) {
    if (!player.achievements.includes(ach.id) && ach.test(player)) {
      player.achievements.push(ach.id);
      addHistory(`Achievement unlocked: ${ach.name}`, 'achievement');
      toast(`Achievement unlocked: ${ach.name}`, 'good');
      playSound('loot');
      const rewardTitle = { first_blood: 'Road-Blooded', road_clear: 'Bell-Breaker', level_five: 'Rising Name', collector: 'Relic-Seeker', hundred: 'March-Worn', scholar: 'Lorekeeper' }[ach.id];
      if (rewardTitle && !player.titles.includes(rewardTitle)) player.titles.push(rewardTitle);
    }
  }
}
function showCharacterCreation(newSlot=false) {
  const modal = $('#modal');
  modal.innerHTML = `
    <div class="eyebrow">A NAME ENTERS THE CHRONICLE</div>
    <h2>${newSlot ? 'Begin Another Chronicle' : 'Forge Your Character'}</h2>
    <p class="modal-intro">Every traveler steps onto Greyfen Road as a Human Wayfarer. No class binds you—wield any blade, staff, or spell you master, and unlock and absorb older bloodlines later as your chronicle deepens.</p>
    <label class="form-label" for="hero-name">Character name</label>
    <input class="text-input" id="hero-name" maxlength="24" placeholder="Enter a name" value="" autocomplete="off">
    <div class="notice" id="origin-note"><strong>◈ Human Wayfarer</strong> — ${RACES.human.motto} Staffs and wands scale with Magic. Eight additional bloodlines can be unlocked and absorbed on the Bloodline tab.</div>
    <div class="modal-footer"><span class="muted small-text">Single-player · Autosaves locally</span><button class="button" id="begin-game">Enter the Marches</button></div>`;
  $('#modal-backdrop').classList.remove('hidden');
  $('#begin-game').addEventListener('click',()=>{
    const name=$('#hero-name').value.trim() || 'Wayfarer';
    player=createPlayer(name,'human');
    player.history=[{text:'You step onto Greyfen Road. The last bell has been silent for a hundred years.',kind:'story',at:Date.now()}];
    if (newSlot) {
      const slot={id:uid('save'),label:`Chronicle ${app.slots.length+1}`,updatedAt:Date.now(),level:1,characterName:player.name,data:structuredClone(player)};
      app.slots.push(slot); app.activeId=slot.id;
    } else if (!activeSlot()) {
      const slot={id:uid('save'),label:'Main Chronicle',updatedAt:Date.now(),level:1,characterName:player.name,data:structuredClone(player)};
      app.slots.push(slot); app.activeId=slot.id;
    } else {
      const slot=activeSlot(); slot.data=structuredClone(player); slot.characterName=player.name; slot.level=1;
    }
    $('#modal-backdrop').classList.add('hidden');
    addHistory(`Created ${player.name}, a Human Wayfarer.`,'story');
    saveApp(); render(); toast('Your chronicle has begun.', 'good');
  });
  setTimeout(()=>$('#hero-name')?.focus(),80);
}

function openSettings() {
  if (!player) return;
  const modal=$('#modal');
  modal.innerHTML=`<div class="eyebrow">CHRONICLE MANAGEMENT</div><h2>Settings & Save Archives</h2>
    <p class="modal-intro"></p>
    <div class="settings-row"><div><div class="settings-name">Combat and level-up sounds</div><div class="settings-desc"></div></div><button class="button small secondary" id="sound-toggle">${app.settings.sound?'ON':'OFF'}</button></div>
    <div class="settings-row"><div><div class="settings-name">Autosave</div><div class="settings-desc"></div></div><span class="tag">ACTIVE</span></div>
    <div class="divider"></div><div class="panel-title" style="margin-bottom:10px">SAVE SLOTS · ${app.slots.length}</div>
    <div id="save-slot-list">${app.slots.map(s=>`<div class="save-slot ${s.id===app.activeId?'active':''}"><div><div class="save-slot-name">${escapeHtml(s.label)} ${s.id===app.activeId?'· ACTIVE':''}</div><div class="save-slot-meta">${escapeHtml(s.characterName||'Unknown')} · Level ${s.level||1} · Updated ${shortDate(s.updatedAt)}</div></div><div class="button-row">${s.id===app.activeId?'<span class="tag">ACTIVE</span>':`<button class="button small secondary" data-switch-slot="${s.id}">Load</button>`}<button class="button small ghost" data-rename-slot="${s.id}">Rename</button>${app.slots.length>1?`<button class="button small danger" data-delete-slot="${s.id}">Delete</button>`:''}</div></div>`).join('')}</div>
    <div class="button-row" style="margin-top:12px"><button class="button secondary" id="new-save-slot">New character / save</button><button class="button secondary" id="duplicate-save">Duplicate active save</button></div>
    <div class="divider"></div><div class="button-row"><button class="button secondary" id="export-save">Export backup JSON</button><button class="button secondary" id="import-save">Import backup JSON</button></div>
    <div class="modal-footer"><span class="muted small-text">Save data never leaves this device.</span><button class="button" id="close-settings">Close</button></div>`;
  $('#modal-backdrop').classList.remove('hidden');
  $('#sound-toggle').onclick=()=>{app.settings.sound=!app.settings.sound;saveApp();openSettings();};
  $('#close-settings').onclick=()=>$('#modal-backdrop').classList.add('hidden');
  $('#new-save-slot').onclick=()=>showCharacterCreation(true);
  $('#duplicate-save').onclick=()=>{
    const copy=structuredClone(player); const slot={id:uid('save'),label:`Chronicle ${app.slots.length+1} (Copy)`,updatedAt:Date.now(),level:copy.level,characterName:copy.name,data:copy};
    app.slots.push(slot); app.activeId=slot.id; player=copy; saveApp(); openSettings(); toast('Save slot duplicated.');
  };
  $('#export-save').onclick=exportSave;
  $('#import-save').onclick=()=>$('#import-save-input').click();
  $('#save-slot-list').onclick=e=>{
    const sw=e.target.closest('[data-switch-slot]'); const rn=e.target.closest('[data-rename-slot]'); const del=e.target.closest('[data-delete-slot]');
    if(sw){saveApp();app.activeId=sw.dataset.switchSlot;player=activeSlot()?.data||null;$('#modal-backdrop').classList.add('hidden');render();toast('Chronicle loaded.','good');}
    if(rn){const slot=app.slots.find(s=>s.id===rn.dataset.renameSlot);const name=prompt('Name this save slot:',slot?.label||'Chronicle');if(name?.trim()){slot.label=name.trim().slice(0,32);saveApp();openSettings();}}
    if(del){const slot=app.slots.find(s=>s.id===del.dataset.deleteSlot);if(slot){window.cocConfirm('Delete Save Slot',`Delete save slot “${slot.label}”? This cannot be undone unless you exported a backup.`,()=>{app.slots=app.slots.filter(s=>s.id!==slot.id);if(app.activeId===slot.id){app.activeId=app.slots[0].id;player=activeSlot().data;}saveApp();openSettings();},'Delete');}}
  };
}
window.cocConfirm = function(title, message, onConfirm, confirmLabel='Confirm', cancelLabel='Cancel', danger=true) {
  const existing = document.querySelector('#coc-confirm-overlay');
  if (existing) existing.remove();
  const wrap = document.createElement('div');
  wrap.id = 'coc-confirm-overlay';
  wrap.className = 'modal-backdrop';
  wrap.style.zIndex = '1200';
  const box = document.createElement('div');
  box.className = 'modal';
  box.style.maxWidth = '420px';
  const ey = document.createElement('div');
  ey.className = 'eyebrow';
  ey.textContent = 'CONFIRM ACTION';
  const h = document.createElement('h2');
  h.textContent = String(title || 'Confirm');
  const p = document.createElement('p');
  p.className = 'modal-intro';
  p.textContent = String(message || '');
  const foot = document.createElement('div');
  foot.className = 'modal-footer';
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'button secondary';
  cancelBtn.type = 'button';
  cancelBtn.textContent = cancelLabel;
  const okBtn = document.createElement('button');
  okBtn.className = danger ? 'button' : 'button';
  okBtn.type = 'button';
  okBtn.textContent = confirmLabel;
  if (danger) { okBtn.style.borderColor = 'var(--red)'; okBtn.style.color = 'var(--red)'; }
  cancelBtn.onclick = () => wrap.remove();
  okBtn.onclick = () => { wrap.remove(); onConfirm?.(); };
  wrap.onclick = e => { if (e.target === wrap) wrap.remove(); };
  foot.append(cancelBtn, okBtn);
  box.append(ey, h, p, foot);
  wrap.append(box);
  document.body.append(wrap);
  okBtn.focus();
};
function exportSave() {
  saveApp();
  const payload={game:'Crown of Cinders',version:GAME_VERSION,exportedAt:new Date().toISOString(),slot:activeSlot()};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=`crown-of-cinders-${(player.name||'chronicle').toLowerCase().replace(/[^a-z0-9]+/g,'-')}.json`;a.click();URL.revokeObjectURL(url);toast('Save backup exported.','good');
}
function importSaveFile(file) {
  const reader=new FileReader();reader.onload=()=>{
    try{const payload=JSON.parse(reader.result);const slot=payload.slot;if(!slot?.data||!slot.data.name)throw new Error('This file does not contain a valid Crown of Cinders save.');slot.id=uid('save');slot.label=`Imported: ${String(slot.label||slot.data.name).slice(0,24)}`;slot.updatedAt=Date.now();app.slots.push(slot);app.activeId=slot.id;player=slot.data;saveApp();$('#modal-backdrop').classList.add('hidden');render();toast('Save imported successfully.','good');}
    catch(err){toast(err.message||'Could not import that save file.','bad');}
  };reader.readAsText(file);
}

const COC_BALANCE = window.COC_BALANCE = {
  kingdomOrder: ['gloam','veyreth','k3','k4','k5','k6','k7','k8','k9','k10'],
  kingdoms: {
    gloam:   { hpMult: 1.0,  atkMult: 1.0,  xpMult: 1.0,  goldMult: 1.0,  maxRarityIdx: 2, label: 'K1' },
    veyreth: { hpMult: 2.05, atkMult: 1.45, xpMult: 0.85, goldMult: 1.55, maxRarityIdx: 4, label: 'K2' },
    k3:      { hpMult: 3.6,  atkMult: 2.1,  xpMult: 1.1,  goldMult: 2.3,  maxRarityIdx: 5, label: 'K3' },
    k4:      { hpMult: 6.2,  atkMult: 2.95, xpMult: 1.4,  goldMult: 3.3,  maxRarityIdx: 6, label: 'K4' },
    k5:      { hpMult: 10.8, atkMult: 4.1,  xpMult: 1.75, goldMult: 4.8,  maxRarityIdx: 6, label: 'K5' },
    k6:      { hpMult: 18.5, atkMult: 5.7,  xpMult: 2.2,  goldMult: 7.0,  maxRarityIdx: 7, label: 'K6' },
    k7:      { hpMult: 32.0, atkMult: 8.0,  xpMult: 2.75, goldMult: 10.2, maxRarityIdx: 8, label: 'K7' },
    k8:      { hpMult: 55.0, atkMult: 11.2, xpMult: 3.45, goldMult: 14.8, maxRarityIdx: 8, label: 'K8' },
    k9:      { hpMult: 95.0, atkMult: 15.5, xpMult: 4.3,  goldMult: 21.5, maxRarityIdx: 9, label: 'K9' },
    k10:     { hpMult: 165,  atkMult: 21.5, xpMult: 5.4,  goldMult: 31.0, maxRarityIdx: 9, label: 'K10' }
  },
  rarityOrder: ['common','uncommon','rare','legendary','mythical','prismatic','ancient','divine','immortal','cataclysm'],
  rarityScale: { common:1, uncommon:1.8, rare:3.8, epic:8.5, legendary:22, mythic:65, mythical:65, prismatic:210, ancient:750, divine:3200, immortal:14500, cataclysm:68000 },
  heavyChance: 0.22,
  heavyMult: 1.55,
  dropChance: 0.66,
  postWinHealPct(level) {
    return (12 + 38 * Math.min(Math.max(1, Number(level) || 1), 1000) / 1000) / 100;
  },
  xpNeeded(level) {
    const l = Math.max(1, Number(level) || 1);
    return Math.floor(55 + l * 22 + l * l * 4.2 + Math.pow(Math.max(0, l - 111), 2) * 18);
  },
  enemyStats(level, kingdomId, template, boss = false) {
    const l = Math.max(1, Number(level) || 1);
    const k = this.kingdoms[kingdomId] || this.kingdoms.gloam;
    const rawHp = Number(template?.hp) || 1;
    const rawAtk = Number(template?.atk) || 1;
    const rawXp = Number(template?.xp) || 1;
    const rawGold = Number(template?.gold) || 1;
    // Compress extreme K1 template multipliers so Greyfen -> Drowned Chapel feels fair, not 5x.
    const tHp = boss ? (2.2 + Math.min(rawHp, 8) * 0.18) : (1 + (rawHp - 1) * 0.55);
    const tAtk = boss ? (1.28 + Math.min(rawAtk, 3) * 0.08) : (1 + (rawAtk - 1) * 0.30);
    const tXp = boss ? Math.max(2.1, Math.min(rawXp, 4.0)) : (0.9 + Math.min(rawXp, 15) * 0.08);
    const tGold = boss ? Math.max(2.0, Math.min(rawGold, 4.0)) : (0.9 + Math.min(rawGold, 15) * 0.09);
    const hpBase = 38 + l * 19 + Math.pow(l, 1.52) * 2.2;
    const atkBase = 5 + l * 2.15 + Math.pow(l, 1.24) * 0.55;
    const hp = Math.max(1, Math.floor(hpBase * tHp * k.hpMult));
    const atk = Math.max(1, Math.floor(atkBase * tAtk * k.atkMult));
    // Smooth XP curve so kills/level climbs steadily from K1 into K2 instead of dropping 7x.
    const xpBase = 24 + l * 15 + l * l * 0.06;
    const xp = Math.max(5, Math.floor(xpBase * tXp * k.xpMult));
    const gold = Math.max(2, Math.floor((8 + l * 4.5 + l * l * 0.03) * tGold * k.goldMult));
    return { hp, atk, xp, gold };
  }
};
function createEnemy(zoneId,boss=false) {
  const z=ZONES[zoneId];const template=boss?z.boss:pick(z.enemies);const level=Math.max(z.min,Math.min(player.level+rand(-1,1),z.max));
  const s=COC_BALANCE.enemyStats(level,'gloam',template,boss);
  return {name:template.name,symbol:template.symbol,type:template.type,description:template.desc,level,hp:s.hp,maxHp:s.hp,atk:s.atk,xp:s.xp,gold:s.gold,boss,zoneId};
}
function startEncounter(boss=false) {
  if (player.combat) return;
  const z=ZONES[player.currentZone];
  if(player.level<z.min){toast(`You need level ${z.min} to enter this region.`,'bad');return;}
  if(boss){const kills=player.statsRecord.killsByZone?.[player.currentZone] || 0; if(kills<5){toast('The region’s guardian has not revealed itself. Defeat five enemies here first.','bad');return;}}
  const enemy=createEnemy(player.currentZone,boss);
  player.combat={enemy,log:[{text:`${boss?'A guardian steps from the gloom.':`${enemy.name} blocks your path.`} The encounter begins.`,cls:'log-rare'}],guard:false,cooldowns:{},round:0};
  addHistory(`${boss?'Challenged':'Encountered'} ${enemy.name} in ${z.name}.`,'combat');
  render();saveApp();
}
function playerDamage(mult=1, kind='weapon') {
  const d=derived();
  const effectiveKind=(kind==='weapon'&&isMagicWeapon())?'magic':kind;
  let base=effectiveKind==='magic'?d.magic:(effectiveKind==='mixed'?Math.floor((d.attack+d.magic)/2):d.attack);
  let damage=Math.floor((base*mult)+rand(0,Math.max(2,Math.floor(base*.18))));
  let crit=Math.random()*100<d.crit;
  if(crit)damage=Math.floor(damage*1.65);
  const absorbed=player.absorbedRaces||[];
  if((player.race==='gravetouched'||absorbed.includes('gravetouched')) && player.combat.enemy.hp/player.combat.enemy.maxHp<.35)damage=Math.floor(damage*(absorbed.includes('gravetouched')?1.25:1.18));
  return {damage:Math.max(1,damage),crit};
}
function executePlayerHit(mult=1,kind='weapon',label='Attack') {
  if(!player?.combat)return;
  const hit=playerDamage(mult,kind);const enemy=player.combat.enemy;
  enemy.hp=Math.max(0,enemy.hp-hit.damage);player.statsRecord.highestDamage=Math.max(player.statsRecord.highestDamage,hit.damage);
  addLog(`${label} deals ${fmt(hit.damage)} damage${hit.crit?' — CRITICAL!':''}.`,hit.crit?'log-rare':'log-good');
  playSound(kind==='magic'?'skill':'hit');
  if(enemy.hp<=0){victory();return false;}
  enemyTurn();return true;
}
function basicAttack() { if(!player?.combat)return;executePlayerHit(1,isMagicWeapon()?'magic':'weapon','Basic attack');render();saveApp(); }
function useSkill(skillId) {
  if(!player?.combat)return;
  const skill=getSkill(skillId);if(!skill||!player.unlockedSkills.includes(skillId))return;
  const cd=player.combat.cooldowns[skillId]||0;
  if((player.mana < (skill.mana||0))||cd>0){toast(cd>0?`That skill is recovering for ${cd} more turn(s).`:'Not enough mana.','bad');return;}
  player.mana-=skill.mana||0;player.statsRecord.skillsUsed++;
  player.combat.cooldowns[skillId]=skill.cooldown||0;
  executePlayerHit(skill.mult||1.5,skillDamageKind(skill),skill.name);render();saveApp();
}
function guard() {
  if(!player?.combat)return;
  player.combat.guard=true;addLog('You brace for the next blow.','');enemyTurn();render();saveApp();
}
function usePotion() {
  if(!player?.combat)return;
  if(player.potions<=0){toast('No Ashen Draughts remain.','bad');return;}
  const d=derived();if(player.hp>=d.maxHp){toast('Your health is already full.','');return;}
  player.potions--;const heal=Math.floor(d.maxHp*.38);player.hp=Math.min(d.maxHp,player.hp+heal);addLog(`You drink an Ashen Draught and recover ${fmt(heal)} health.`,'log-good');playSound('skill');enemyTurn();render();saveApp();
}
function enemyTurn() {
  if(!player?.combat)return;
  const enemy=player.combat.enemy;const d=derived();
  Object.keys(player.combat.cooldowns).forEach(k=>{if(player.combat.cooldowns[k]>0)player.combat.cooldowns[k]--;});
  if(Math.random()*100<d.dodge){addLog(`${enemy.name} misses as you slip aside.`,'log-good');}
  else {
    let raw=Math.max(1,enemy.atk+rand(-2,3)-d.defense);if(player.combat.guard){raw=Math.max(1,Math.floor(raw*.42));player.combat.guard=false;addLog('Your guard absorbs part of the impact.','');}
    player.hp=Math.max(0,player.hp-raw);addLog(`${enemy.name} hits you for ${fmt(raw)} damage.`, 'log-bad');playSound('hurt');
  }
  player.mana=Math.min(d.maxMana,player.mana+2);
  player.combat.round++;
  if(player.hp<=0)defeat();
}
function autoTurn() {
  if(!player?.combat||!player.autoCombat)return;
  const usable=allSkills().filter(s=>s.type==='Active'&&player.unlockedSkills.includes(s.id)&&player.mana>=(s.mana||0)&&(player.combat.cooldowns[s.id]||0)<=0);
  const chosen=usable.sort((a,b)=>(b.mult||0)-(a.mult||0))[0];
  if(chosen && Math.random()<.32)useSkill(chosen.id);else basicAttack();
}
function victory() {
  if(!player?.combat)return;
  const enemy=player.combat.enemy;const wasBoss=enemy.boss;
  player.statsRecord.enemiesSlain++;player.statsRecord.killsByZone ||= {};player.statsRecord.killsByZone[player.currentZone]=(player.statsRecord.killsByZone[player.currentZone]||0)+1;if(wasBoss)player.statsRecord.bossesSlain++;
  const xp=enemy.xp;player.xp+=xp;player.xpTotal+=xp;const gold=enemy.gold;player.gold+=gold;player.statsRecord.goldEarned+=gold;
  addLog(`${enemy.name} falls. +${fmt(xp)} XP · +${fmt(gold)} gold.`,'log-good');
  addHistory(`Defeated ${enemy.name} · ${fmt(xp)} XP · ${fmt(gold)} gold.`,'combat');
  if(player.currentZone==='greyfen'){player.quests.road++;}
  if(player.currentZone==='chapel'){player.quests.chapel++;}
  if(wasBoss){if(player.currentZone==='greyfen'){player.quests.bell=true;unlockLore('bell_knight');}if(player.currentZone==='chapel')unlockLore('drowned');if(player.currentZone==='blackroot')unlockLore('root');}
  maybeDrop(enemy,wasBoss);
  player.combat=null;player.autoCombat=false;
  checkQuests();checkAchievements();levelUpIfReady();checkAchievements();
  const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);
  if(player.statsRecord.enemiesSlain%5===0)toast(`Milestone: ${fmt(player.statsRecord.enemiesSlain)} enemies defeated.`,'good');
  if(wasBoss)toast(`${enemy.name} has been defeated. A new fragment of the Marches is revealed.`, 'good');
  render();saveApp();
}
function defeat() {
  if(!player?.combat)return;
  const enemy=player.combat.enemy;player.statsRecord.deaths++;player.combat=null;player.autoCombat=false;
  const lost=Math.floor(player.gold*.08);player.gold-=lost;
  const d=derived();player.hp=Math.max(1,Math.floor(d.maxHp*.55));player.mana=Math.floor(d.maxMana*.4);
  addHistory(`Fell to ${enemy.name}. Recovered at the roadside, lighter by ${fmt(lost)} gold.`,'defeat');
  toast(`You were defeated. You recover with some gold lost (${fmt(lost)}).`, 'bad');render();saveApp();
}
function maybeDrop(enemy,boss=false) {
  const chance=boss?1:(Math.random()<.66?1:0);if(!chance)return;
  let roll=Math.random();let rarity=roll<.006?'legendary':roll<.045?'epic':roll<.18?'rare':roll<.48?'uncommon':'common';
  if(!boss && player.level<5 && ['legendary','epic'].includes(rarity))rarity='rare';
  const item=generateItem(enemy.level,rarity);player.inventory.push(item);player.statsRecord.gearFound++;
  addLog(`Found ${item.name} [${item.rarity.toUpperCase()}].`,'log-rare');addHistory(`Found ${item.name} (${item.rarity}).`,'loot');playSound('loot');toast(`Loot found: ${item.name}`, 'good');
}
function generateItem(level,rarity='common') {
  const slots=['weapon','armor','ring'];const slot=pick(slots);const scale={common:1,uncommon:1.25,rare:1.65,epic:2.2,legendary:3.1,mythic:4.4,mythical:4.4,prismatic:7,ancient:11,divine:18,immortal:30,cataclysm:50}[rarity]||1;
  const prefixes={common:['Worn','Ironbound','Weathered','Plain'],uncommon:['Stalwart','Runed','Keen','Honed'],rare:['Oathforged','Dreadmarked','Gloam-touched','Wyrm-etched'],epic:['Griefwoven','Starless','Black-Iron','Saintsunder'],legendary:['Crownless','Worldscarred','Last-Light','Godsplit'],mythic:['Eclipse-born','Thronebreaker','Unwritten','First-Cinder']};
  const nouns={weapon:['Longsword','Glaive','Hand-axe','War staff','Hunting blade'],armor:['Hauberk','Mantle','Cuirass','Wayfarer coat','Greaves'],ring:['Signet','Band','Oath-ring','Loop','Seal']};
  const val=Math.max(1,Math.floor((level*1.35+rand(1,4))*scale));
  const stats=slot==='weapon'?{atk:val}:slot==='armor'?{def:Math.max(1,Math.floor(val*.48)),hp:val*3}:{magic:Math.floor(val*.45),mana:val*2};
  if(slot==='weapon'&&Math.random()<.25)stats.magic=Math.max(1,Math.floor(val*.25));
  if(slot==='armor'&&Math.random()<.3)stats.atk=Math.max(1,Math.floor(val*.2));
  const item={id:uid('item'),name:`${pick(prefixes[rarity])} ${pick(nouns[slot])}`,slot,rarity,level,stats,icon:slot==='weapon'?'⚔':slot==='armor'?'⛨':'◈',description:`${articleFor(rarity)[0].toUpperCase()+articleFor(rarity).slice(1)} ${rarity} ${slot} recovered from the Gloam Marches.`};
  return item;
}
function equipItem(itemId) {
  const index=player.inventory.findIndex(i=>i.id===itemId);if(index<0)return;
  const item=player.inventory[index];const old=player.equipment[item.slot];player.equipment[item.slot]=item;player.inventory.splice(index,1);if(old)player.inventory.push(old);
  const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);
  addHistory(`Equipped ${item.name}.`,'loot');toast(`Equipped ${item.name}.`,'good');render();saveApp();
}
window.cocItemSellValue = function cocItemSellValue(item) {
  if (!item) return 0;
  const mult = { common:1, uncommon:2, rare:5, epic:12, legendary:30, mythic:85, mythical:85, prismatic:240, ancient:700, divine:2200, immortal:7500, cataclysm:28000 }[item.rarity] || 1;
  return Math.max(4, Math.floor((Math.max(1, item.level || 1) * 5) * mult));
};
function sellItem(itemId) {
  const i=player.inventory.findIndex(x=>x.id===itemId);if(i<0)return;const [item]=player.inventory.splice(i,1);const value=window.cocItemSellValue(item);player.gold+=value;player.statsRecord.goldEarned+=value;toast(`Sold ${item.name} for ${fmt(value)} gold.`);render();saveApp();
}
function levelUpIfReady() {
  let gained=0;
  while(player.xp>=xpNeeded(player.level)){
    player.xp-=xpNeeded(player.level);player.level++;player.statPoints+=2;if(player.level%2===0)player.skillPoints++;
    gained++;player.statsRecord.levelsGained++;
  }
  if(gained){const d=derived();player.hp=d.maxHp;player.mana=d.maxMana;addHistory(`Reached level ${player.level}. +${gained*2} attribute points${player.level%2===0?' and a skill point':''}.`,'level');toast(`LEVEL UP · Level ${player.level}`, 'good');playSound('level');}
}
function allocateStat(stat) {
  if(player.statPoints<=0||!['str','int','vit','agi'].includes(stat))return;
  player.stats[stat]++;player.statPoints--;const d=derived();player.hp=Math.min(d.maxHp,player.hp+Math.floor(stat==='vit'?12:0));player.mana=Math.min(d.maxMana,player.mana+Math.floor(stat==='int'?8:0));render();saveApp();
}
function buySkill(id) {
  const skill=getSkill(id);if(!skill||player.unlockedSkills.includes(id))return;
  if(player.level<skill.level||player.skillPoints<skill.cost){toast('You do not meet the requirements for this discipline.','bad');return;}
  player.skillPoints-=skill.cost;player.unlockedSkills.push(id);const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);addHistory(`Learned ${skill.name}.`,'skill');toast(`Skill learned: ${skill.name}`,'good');render();saveApp();
}
function checkQuests() {
  if(player.quests.road>=5&&!player.completedQuests.includes('road')){
    player.completedQuests.push('road');player.gold+=100;player.ash+=2;addHistory('Quest completed: Roadside Silence.','quest');toast('Quest complete: Roadside Silence · 100 gold · 2 Ash','good');
  }
  if(player.quests.bell&&!player.completedQuests.includes('bell')){
    player.completedQuests.push('bell');player.gold+=250;player.ash+=5;if(!player.titles.includes('Bell-Breaker'))player.titles.push('Bell-Breaker');addHistory('Quest completed: The Bell at Greyfen.','quest');toast('Quest complete: The Bell at Greyfen · 250 gold · 5 Ash','good');
  }
}
function setZone(zoneId) {
  if(!ZONES[zoneId]||player.level<ZONES[zoneId].min){toast(`This region requires level ${ZONES[zoneId]?.min||'?'}.`,'bad');return;}
  if(player.currentZone!==zoneId){player.currentZone=zoneId;if(!player.statsRecord.zonesVisited.includes(zoneId))player.statsRecord.zonesVisited.push(zoneId);addHistory(`Entered ${ZONES[zoneId].name}.`,'travel');}
  if(zoneId==='chapel')unlockLore('drowned');if(zoneId==='blackroot')unlockLore('root');render();saveApp();
}
function setAutoCombat() { player.autoCombat=!player.autoCombat;if(player.autoCombat&&!player.combat){startEncounter(false);}toast(player.autoCombat?'Auto-combat engaged.':'Auto-combat paused.');render();saveApp(); }

const PAGE_META = {
  overview:['THE ROAD BEGINS','Chronicle Overview','Your name is not yet written in the old histories. That can change.'],
  hunt:['THE GLOAM MARCHES','Hunt & Expeditions','Choose a road, study your quarry, and decide how much of yourself to risk.'],
  character:['THE SELF THAT ENDURES','Character Profile','Your origin, attributes, and hard-won growth. No path is permanent; every point is yours to shape.'],
  inventory:['RELICS & REMNANTS','Inventory & Equipment','The things you carry will tell the story of what you survived.'],
  skills:['DISCIPLINES OF POWER','Skill Grimoire','Learn techniques, cultivate passives, and eventually choose an evolution worthy of your name.'],
  journal:['FRAGMENTS OF THE MARCHES','Journal & Lore','The story is here when you want it. The road never requires you to read it.'],
  records:['A LIFE MEASURED IN DEEDS','Records & Achievements','A living account of your accomplishments, discoveries, and time in the Marches.']
};
function render() {
  if(!player){showCharacterCreation(false);return;}
  $('#page-eyebrow').textContent=PAGE_META[activeTab][0];$('#page-title').textContent=PAGE_META[activeTab][1];$('#page-description').textContent=PAGE_META[activeTab][2];
  $('#gold-count').textContent=fmt(player.gold);$('#shard-count').textContent=fmt(player.ash);
  $('#side-location').textContent=ZONES[player.currentZone].name;$('#side-location-level').textContent=`Recommended level ${ZONES[player.currentZone].min}–${ZONES[player.currentZone].max}`;
  $$('.nav-button,.mobile-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===activeTab));
  const root=$('#view-root');
  root.innerHTML=({overview:renderOverview,hunt:renderHunt,character:renderCharacter,inventory:renderInventory,skills:renderSkills,journal:renderJournal,records:renderRecords}[activeTab])();
}
function bar(label,value,max,cls='') {const pct=clamp(max?value/max*100:0,0,100);return `<div class="bar-row"><span>${label}</span><strong>${fmt(value)} / ${fmt(max)}</strong></div><div class="progress-track"><div class="progress-fill ${cls}" style="width:${pct}%"></div></div>`;}
function renderOverview() {
  const d=derived();const xp=xpNeeded(player.level);const z=ZONES[player.currentZone];const activeQuest=player.completedQuests.includes('road')?null:{name:'Roadside Silence',desc:'Thin out the scavengers and strange lights stalking Greyfen Road.',progress:Math.min(5,player.quests.road),goal:5};
  return `<div class="grid two">
    <div class="panel hero-panel"><div class="hero-content"><div class="hero-overline">THE GLOAM MARCHES · CHRONICLE ${String(player.level).padStart(2,'0')}</div><div class="hero-title">The old road has noticed you.</div><div class="hero-copy">Beyond the last lantern, the Marches fold into marsh, ruin, and old promises. You are ${articleFor(RACES[player.race].name)} ${RACES[player.race].name} Wayfarer, free to wield any blade, staff, or spell you master. There is no prophecy here. Only consequence.</div><div class="hero-meta"><span class="tag">${RACES[player.race].name.toUpperCase()}</span><span class="tag">${(player.absorbedRaces||[]).length} / 8 ABSORBED</span><span class="tag">LEVEL ${player.level}</span></div></div></div>
    <div class="panel"><div class="panel-header"><div class="panel-title">CHARACTER PROFILE</div><span class="panel-kicker">${escapeHtml(currentTitle())}</span></div><div class="panel-body"><div class="character-summary"><div class="avatar-medallion">${RACES[player.race].symbol}</div><div><div class="char-name">${escapeHtml(player.name)}</div><div class="char-line">Level ${player.level} ${RACES[player.race].name} · Wayfarer</div>${currentTitle()?`<div class="title-chip" data-v95-title="${escapeHtml(currentTitle())}">✦ ${escapeHtml(currentTitle())}</div>`:''}</div></div><div class="divider"></div>${bar('HEALTH',player.hp,d.maxHp,'hp')}${bar('MANA',player.mana,d.maxMana,'mana')}${bar('EXPERIENCE',player.xp,xp,'xp')}<div class="small-text muted" style="margin-top:12px">${player.statPoints} attribute point(s) · ${player.skillPoints} skill point(s) available</div></div></div>
  </div>
  <div class="section-heading"><h2>FIELD STATUS</h2><span>Live character data</span></div>
  <div class="stat-grid">
    <div class="stat-card"><div class="stat-label">Attack Power</div><div class="stat-value">${fmt(d.attack)}</div><div class="stat-sub">Weapon damage</div></div>
    <div class="stat-card"><div class="stat-label">Spell Power</div><div class="stat-value">${fmt(d.magic)}</div><div class="stat-sub">Staffs &amp; spell scaling</div></div>
    <div class="stat-card"><div class="stat-label">Defense</div><div class="stat-value">${fmt(d.defense)}</div><div class="stat-sub">Damage mitigation</div></div>
    <div class="stat-card"><div class="stat-label">Critical Chance</div><div class="stat-value">${d.crit.toFixed(1)}%</div><div class="stat-sub">Dodge ${d.dodge.toFixed(1)}%</div></div>
  </div>
  <div class="grid two" style="margin-top:15px">
    <div class="panel"><div class="panel-header"><div class="panel-title">CURRENT OBJECTIVES</div><span class="panel-kicker">Optional lore · useful rewards</span></div><div class="panel-body">
      ${activeQuest?`<div class="quest-row"><div><div class="quest-name">${activeQuest.name}</div><div class="quest-desc">${activeQuest.desc}</div><div style="margin-top:9px">${bar('PROGRESS',activeQuest.progress,activeQuest.goal,'xp')}</div></div><div class="quest-progress">${activeQuest.progress}/${activeQuest.goal}</div></div>`:''}
      ${player.completedQuests.includes('road')?`<div class="quest-row"><div><div class="quest-name">✓ Roadside Silence</div><div class="quest-desc">Greyfen's road is quieter. The reward has been claimed.</div></div><span class="tag">COMPLETE</span></div>`:''}
      ${player.completedQuests.includes('bell')?`<div class="quest-row"><div><div class="quest-name">✓ The Bell at Greyfen</div><div class="quest-desc">The knight's oath has finally found its ending.</div></div><span class="tag">COMPLETE</span></div>`:''}
      ${!activeQuest&&!player.completedQuests.includes('bell')?`<div class="empty-state">No active objective. Explore the Marches and see what answers.</div>`:''}
      <div class="button-row" style="margin-top:12px"><button class="button secondary" data-tab="hunt">Open expedition map</button><button class="button ghost" data-tab="journal">Read discovered lore</button></div>
    </div></div>
    <div class="panel"><div class="panel-header"><div class="panel-title">RECENT CHRONICLE</div><span class="panel-kicker">Last ${Math.min(4,player.history.length)} events</span></div><div class="panel-body"><div class="activity-list">${player.history.slice(0,4).map(h=>`<div class="activity-item"><div class="activity-icon">${h.kind==='loot'?'▣':h.kind==='level'?'✦':h.kind==='achievement'?'♜':h.kind==='combat'?'⚔':'◈'}</div><div><div class="activity-copy">${escapeHtml(h.text)}</div><div class="activity-time">${shortDate(h.at)}</div></div></div>`).join('')||'<div class="empty-state">Your chronicle is waiting for its first entry.</div>'}</div></div></div>
  </div>`;
}
function renderHunt() {
  const z=ZONES[player.currentZone];const c=player.combat;const d=derived();
  return `<div class="grid two">
    <div class="panel"><div class="panel-header"><div class="panel-title">REGION SELECT</div><span class="panel-kicker">The known Marches</span></div><div class="panel-body">${Object.entries(ZONES).map(([id,zone])=>`<div class="zone-card ${player.currentZone===id?'selected':''} ${player.level<zone.min?'locked':''}"><div class="zone-symbol">${zone.symbol}</div><div class="zone-info"><div class="zone-name">${zone.name}</div><div class="zone-meta">Level ${zone.min}–${zone.max} · ${player.level<zone.min?`Requires level ${zone.min}`:'Accessible'}</div></div>${player.level>=zone.min?`<button class="button small ${player.currentZone===id?'':'secondary'}" data-zone="${id}">${player.currentZone===id?'HERE':'TRAVEL'}</button>`:'<span class="tag">LOCKED</span>'}</div>`).join('')}<div class="small-text muted" style="margin-top:10px">Regions unlock as your character grows. Later expeditions, hidden routes, and endgame territories are planned for future builds.</div></div></div>
    <div class="panel"><div class="panel-header"><div class="panel-title">FIELD NOTES</div><span class="panel-kicker">${z.name.toUpperCase()}</span></div><div class="panel-body"><div class="hero-overline">RECOMMENDED LEVEL ${z.min}–${z.max}</div><div class="hero-title" style="font-size:17px;margin-top:7px">${z.name}</div><p class="small-text muted" style="line-height:1.7">${z.description}</p><div class="divider"></div><div class="panel-kicker" style="margin-bottom:8px">KNOWN THREATS</div><div class="enemy-list">${z.enemies.map(e=>`<div class="enemy-list-item"><span>${e.symbol} ${e.name}</span><span>${e.type}</span></div>`).join('')}</div><div class="divider"></div><div class="button-row"><button class="button" data-action="encounter" ${c?'disabled':''}>Seek an encounter</button><button class="button secondary" data-action="boss" ${c||(player.statsRecord.killsByZone?.[player.currentZone]||0)<5?'disabled':''}>Challenge guardian</button></div><div class="small-text muted" style="margin-top:9px">Guardian condition: defeat at least five enemies in the current region. Bosses are substantially tougher and guarantee equipment.</div></div></div>
  </div>
  <div class="section-heading"><h2>ENCOUNTER</h2><span>${c?'Combat in progress':'No active combat'}</span></div>
  ${c?`<div class="combat-layout"><div class="panel battle-scene"><div class="battle-topline"><span>${z.name}</span><span>${c.enemy.boss?'ELITE ENCOUNTER':'HOSTILE CONTACT'} · ROUND ${c.round+1}</span></div><div class="battle-art"><div class="enemy-glyph">${c.enemy.symbol}</div></div><div class="enemy-name">${c.enemy.name}</div><div class="enemy-subtitle">${c.enemy.type} · LEVEL ${c.enemy.level}</div><div class="enemy-bars">${bar('ENEMY VITALITY',c.enemy.hp,c.enemy.maxHp,'hp')}</div><div class="divider"></div><div class="bar-row"><span>YOUR HEALTH</span><strong>${fmt(player.hp)} / ${fmt(d.maxHp)}</strong></div><div class="progress-track"><div class="progress-fill hp" style="width:${clamp(player.hp/d.maxHp*100,0,100)}%"></div></div><div class="combat-actions"><button class="button" data-action="attack">⚔ Basic attack</button>${allSkills().filter(s=>s.type==='Active'&&player.unlockedSkills.includes(s.id)).map(s=>`<button class="button secondary" data-skill="${s.id}">${s.icon} ${s.name}</button>`).join('')}<button class="button secondary" data-action="guard">⛨ Guard</button><button class="button secondary" data-action="potion">✚ Ashen Draught (${player.potions})</button></div><div class="auto-row"><div class="toggle-label"><span class="toggle ${player.autoCombat?'on':''}" data-action="toggle-auto" role="switch" aria-checked="${player.autoCombat}"></span>Auto-combat <span class="dim">· attacks every 2.4s</span></div><button class="button small ghost" data-action="retreat">Retreat</button></div></div><div class="panel"><div class="panel-header"><div class="panel-title">ENCOUNTER LOG</div><span class="panel-kicker">Most recent first</span></div><div class="panel-body"><div class="battle-log">${c.log.map(l=>`<p class="${l.cls}">${escapeHtml(l.text)}</p>`).join('')}</div><div class="divider"></div>${bar('MANA',player.mana,d.maxMana,'mana')}<div class="small-text muted" style="margin-top:9px">Mana regenerates slightly after each turn. Skills have individual cooldowns. Guard reduces the next incoming hit.</div></div></div></div>`:`<div class="panel"><div class="empty-state"><div class="empty-icon">${z.symbol}</div><div class="panel-title" style="margin-bottom:8px">THE ROAD IS QUIET — FOR NOW</div>Choose <strong>Seek an encounter</strong> to begin a fight. Combat is turn-based by default: attack, use a skill, guard, or drink a draught. Enable auto-combat during an encounter to let your character fight on a timer. The game only progresses while open.</div></div>`}
  <div class="section-heading"><h2>EXPEDITION RULES</h2><span>Prototype combat model</span></div><div class="grid three"><div class="stat-card"><div class="stat-label">Manual Control</div><div class="stat-value">100%</div><div class="stat-sub">Every action can be chosen by you.</div></div><div class="stat-card"><div class="stat-label">Optional Automation</div><div class="stat-value">2.4s</div><div class="stat-sub">Auto attacks while a fight is active.</div></div><div class="stat-card"><div class="stat-label">Offline Progress</div><div class="stat-value">NONE</div><div class="stat-sub">Closing the game pauses all progression.</div></div></div>`;
}
function renderCharacter() {
  const d=derived();const attrs=[['str','Strength','Weapon damage and physical force.'],['int','Intellect','Spell, staff, and wand damage, plus mana reserves.'],['vit','Vitality','Maximum health and durability.'],['agi','Agility','Critical chance and evasion.']];
  const absorbed=(player.absorbedRaces||[]).length;
  return `<div class="character-sheet"><div class="panel"><div class="panel-header"><div class="panel-title">CHARACTER ATTRIBUTES</div><span class="tag">${player.statPoints} POINTS TO SPEND</span></div><div class="panel-body">${attrs.map(([key,label,desc])=>`<div class="attribute-row"><div><div class="attribute-name">${label}</div><div class="attribute-desc">${desc}</div></div><div class="attribute-number">${d[key]}</div><div class="attribute-actions"><button data-stat="${key}" ${player.statPoints<=0?'disabled':''} title="Allocate ${label}">+</button></div></div>`).join('')}</div></div>
    <div class="panel"><div class="panel-header"><div class="panel-title">IDENTITY & PROFILE</div><span class="panel-kicker">Origin record</span></div><div class="panel-body"><div class="character-summary"><div class="avatar-medallion">${RACES[player.race].symbol}</div><div><div class="char-name">${escapeHtml(player.name)}</div><div class="char-line">Level ${player.level} · ${RACES[player.race].name} Wayfarer</div>${currentTitle()?`<div class="title-chip" data-v95-title="${escapeHtml(currentTitle())}">✦ ${escapeHtml(currentTitle())}</div>`:''}</div></div><div class="divider"></div><div class="race-class-grid"><div class="info-chip"><strong>${RACES[player.race].name}</strong><span>${RACES[player.race].motto}<br>${RACES[player.race].trait}</span></div><div class="info-chip"><strong>Bloodline Mastery</strong><span>${absorbed} / 8 bloodlines absorbed.<br>All weapons and spells are usable without class limits.</span></div></div><div class="divider"></div><div class="kv-grid"><div class="kv"><div class="kv-label">Total Experience</div><div class="kv-value">${fmt(player.xpTotal)}</div></div><div class="kv"><div class="kv-label">Enemies Defeated</div><div class="kv-value">${fmt(player.statsRecord.enemiesSlain)}</div></div><div class="kv"><div class="kv-label">Bosses Defeated</div><div class="kv-value">${fmt(player.statsRecord.bossesSlain)}</div></div><div class="kv"><div class="kv-label">Highest Damage</div><div class="kv-value">${fmt(player.statsRecord.highestDamage)}</div></div></div><div class="divider"></div><div class="panel-kicker" style="margin-bottom:8px">COMBAT PROFILE</div><div class="kv-grid"><div class="kv"><div class="kv-label">Attack Power</div><div class="kv-value">${fmt(d.attack)}</div></div><div class="kv"><div class="kv-label">Spell Power</div><div class="kv-value">${fmt(d.magic)}</div></div><div class="kv"><div class="kv-label">Defense</div><div class="kv-value">${fmt(d.defense)}</div></div><div class="kv"><div class="kv-label">Critical / Dodge</div><div class="kv-value">${d.crit.toFixed(1)}% / ${d.dodge.toFixed(1)}%</div></div></div></div></div></div>
    <div class="panel" style="margin-top:14px"><div class="panel-header"><div class="panel-title">TITLES & EPITHETS</div><span class="panel-kicker">Earned, not purchased</span></div><div class="panel-body"><div class="title-row"><button class="title-option ${!player.activeTitle?'active':''}" data-title="">None (Clear Title)</button>${player.titles.map(t=>`<button class="title-option ${player.activeTitle===t?'active':''}" data-title="${escapeHtml(t)}" data-v95-title="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}</div><div class="small-text muted" style="margin-top:10px">Titles are earned through milestones and story achievements. Select one to display across your profile, or clear it.</div></div></div>`;
}
function itemStatsText(item) {const L={atk:'ATK',def:'DEF',hp:'HP',mana:'MANA',magic:'MAGIC',crit:'CRIT%',dodge:'DODGE%',lifesteal:'LIFESTEAL%',counterChance:'COUNTER%',armorPen:'PIERCE%',reflect:'REFLECT%',manaOnHit:'MANA LEECH',doubleStrike:'ECHO%'};return Object.entries(item.stats||{}).filter(([,v])=>Number(v)>0).map(([k,v])=>`+${v} ${L[k]||k.toUpperCase()}`).join(' · ');}
function renderInventory() {
  const slots=[['weapon','⚔','Weapon'],['armor','⛨','Armor'],['ring','◈','Relic / Ring']];
  const rRank=['cataclysm','immortal','divine','ancient','prismatic','mythical','mythic','legendary','epic','rare','uncommon','common'];
  const items=[...player.inventory].sort((a,b)=>rRank.indexOf(a.rarity)-rRank.indexOf(b.rarity));
  return `<div class="inventory-grid"><div class="panel"><div class="panel-header"><div class="panel-title">EQUIPPED RELICS</div><span class="panel-kicker">Three equipment slots</span></div><div class="panel-body">${slots.map(([key,icon,label])=>{const item=player.equipment[key];return `<div class="equipment-slot"><div class="slot-left"><div class="slot-icon">${icon}</div><div><div class="slot-label">${label}</div><div class="slot-item ${item?`rarity-${item.rarity}`:''}">${item?escapeHtml(item.name):'Empty slot'}</div>${item?`<div class="item-meta">${item.rarity.toUpperCase()} · ${itemStatsText(item)}</div>`:''}</div></div>${item?`<button class="button small secondary" data-unequip="${key}">Unequip</button>`:'<span class="dim small-text">—</span>'}</div>`}).join('')}<div class="divider"></div><div class="panel-kicker" style="margin-bottom:8px">CARRIED SUPPLIES</div><div class="kv-grid"><div class="kv"><div class="kv-label">Ashen Draughts</div><div class="kv-value">${player.potions}</div></div><div class="kv"><div class="kv-label">Ash Fragments</div><div class="kv-value">${fmt(player.ash)}</div></div></div><div class="small-text muted" style="margin-top:10px">Ash fragments are a rare crafting currency. A full crafting and relic enhancement system is planned; fragments are tracked now but not yet spendable.</div></div></div>
  <div class="panel"><div class="panel-header"><div class="panel-title">INVENTORY</div><span class="panel-kicker">${player.inventory.length} item(s)</span></div><div class="panel-body">${items.length?`<div class="item-list">${items.map(item=>`<div class="item-row"><div class="item-icon">${item.icon}</div><div class="item-main"><div class="item-name rarity-${item.rarity}">${escapeHtml(item.name)}</div><div class="item-meta">${item.rarity.toUpperCase()} · LEVEL ${item.level} · ${item.slot.toUpperCase()}</div><div class="item-stats">${itemStatsText(item)}</div></div><div class="button-row"><button class="button small" data-equip="${item.id}">Equip</button><button class="button small ghost" data-sell="${item.id}">Sell</button></div></div>`).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">▣</div>Your pack is empty. Defeated enemies may drop equipment; guardians always leave something behind.</div>`}</div></div></div>`;
}
function renderSkills() {
  const skills=allSkills();
  return `<div class="grid two"><div class="panel"><div class="panel-header"><div class="panel-title">WAYFARER GRIMOIRE</div><span class="tag">${player.skillPoints} SKILL POINTS</span></div><div class="panel-body"><div class="hero-overline">UNBOUND DISCIPLINES</div><div class="hero-title" style="font-size:17px">Every path is yours.</div><p class="small-text muted" style="line-height:1.7">No class locks your growth. Combine martial strikes, arcane spells, shadow finishers, and covenant rites freely.</p><div class="kv-grid"><div class="kv"><div class="kv-label">Learned Skills</div><div class="kv-value">${player.unlockedSkills.length} / ${skills.length}</div></div><div class="kv"><div class="kv-label">Skill Points</div><div class="kv-value">${player.skillPoints}</div></div></div></div></div><div class="panel"><div class="panel-header"><div class="panel-title">ACTIVE SKILLS</div><span class="panel-kicker">Available in combat</span></div><div class="panel-body">${skills.filter(s=>s.type==='Active').slice(0,8).map(s=>`<div class="quest-row"><div><div class="quest-name">${s.icon} ${s.name}</div><div class="quest-desc">${s.desc}</div></div><span class="tag">${player.unlockedSkills.includes(s.id)?'LEARNED':`LV ${s.level}`}</span></div>`).join('')}</div></div></div>
  <div class="section-heading"><h2>ALL TECHNIQUES &amp; PASSIVES</h2><span>Usable by any character</span></div><div class="skill-grid">${skills.map(s=>{const learned=player.unlockedSkills.includes(s.id);const can=player.level>=s.level&&player.skillPoints>=s.cost;return `<div class="skill-card ${learned?'':'locked'}"><div class="skill-icon">${s.icon}</div><div class="skill-name">${s.name}</div><div class="skill-description">${s.desc}</div><div class="skill-footer"><span>${s.type.toUpperCase()} · ${learned?'LEARNED':`LV ${s.level} · ${s.cost} SP`}</span>${learned?'<span class="tag">KNOWN</span>':`<button class="button small ${can?'':'secondary'}" data-buy-skill="${s.id}" ${can?'':'disabled'}>Learn</button>`}</div></div>`}).join('')}</div>
  <div class="notice" style="margin-top:14px">Reset attributes anytime with the Mirror of Unmaking on the Character page to shift between physical and arcane builds.</div>`;
}
function renderJournal() {
  const loreRegion = id => {
    const alias = { opening:'greyfen', bell_knight:'greyfen', drowned:'chapel', root:'blackroot' };
    const zId = alias[id] || id;
    return ZONES[zId]?.name || (LORE[id]?.category ? 'Uncharted Region' : 'Unknown Region');
  };
  return `<div class="grid two"><div class="panel"><div class="panel-header"><div class="panel-title">DISCOVERED FRAGMENTS</div><span class="panel-kicker">${player.journal.length} / ${Object.keys(LORE).length} in this build</span></div><div class="panel-body">${player.journal.map(id=>{const entry=LORE[id];return entry?`<div class="lore-card"><div class="lore-title">${entry.title}</div><div class="lore-meta">${entry.category}</div><div class="lore-text">“${entry.text}”</div></div>`:''}).join('')}${Object.keys(LORE).filter(id=>!player.journal.includes(id)).map(id=>`<div class="lore-card" style="opacity:.45"><div class="lore-title">Undiscovered Fragment</div><div class="lore-meta">${escapeHtml(loreRegion(id))}</div><div class="lore-text">The details remain beyond your current discoveries.</div></div>`).join('')}</div></div><div class="panel"><div class="panel-header"><div class="panel-title">QUESTS & RUMORS</div><span class="panel-kicker">Story is optional</span></div><div class="panel-body"><div class="quest-row"><div><div class="quest-name">Roadside Silence</div><div class="quest-desc">Defeat five enemies along Greyfen Road. A local rumor says the bell-keeper's lantern is still lit.</div></div><span class="quest-progress">${Math.min(5,player.quests.road)}/5</span></div><div class="quest-row"><div><div class="quest-name">The Bell at Greyfen</div><div class="quest-desc">Find and defeat the Bell-Riven Knight, the guardian of the old road.</div></div><span class="quest-progress">${player.quests.bell?'COMPLETE':'PENDING'}</span></div><div class="quest-row"><div><div class="quest-name">A Choir Beneath the Water</div><div class="quest-desc">Reach the Drowned Chapel and discover what remains of its congregation.</div></div><span class="quest-progress">${player.journal.includes('drowned')?'DISCOVERED':'UNKNOWN'}</span></div><div class="quest-row"><div><div class="quest-name">The Thing Under the Trees</div><div class="quest-desc">Investigate Blackroot Hollow and the buried shape beneath its roots.</div></div><span class="quest-progress">${player.journal.includes('root')?'DISCOVERED':'UNKNOWN'}</span></div><div class="divider"></div><div class="small-text muted">The story is delivered through optional records, environmental notes, and character fragments. The main progression does not require memorizing lore.</div></div></div></div>`;
}
function renderRecords() {
  const hours=Math.floor(player.statsRecord.timePlayed/3600);const mins=Math.floor((player.statsRecord.timePlayed%3600)/60);const unlocked=ACHIEVEMENTS.filter(a=>player.achievements.includes(a.id)).length;
  return `<div class="grid two"><div class="panel"><div class="panel-header"><div class="panel-title">LIFETIME STATISTICS</div><span class="panel-kicker">This save slot</span></div><div class="panel-body"><div class="kv-grid"><div class="kv"><div class="kv-label">Time Played</div><div class="kv-value">${hours}h ${mins}m</div></div><div class="kv"><div class="kv-label">Enemies Slain</div><div class="kv-value">${fmt(player.statsRecord.enemiesSlain)}</div></div><div class="kv"><div class="kv-label">Bosses Slain</div><div class="kv-value">${fmt(player.statsRecord.bossesSlain)}</div></div><div class="kv"><div class="kv-label">Equipment Found</div><div class="kv-value">${fmt(player.statsRecord.gearFound)}</div></div><div class="kv"><div class="kv-label">Total XP Earned</div><div class="kv-value">${fmt(player.xpTotal)}</div></div><div class="kv"><div class="kv-label">Gold Earned</div><div class="kv-value">${fmt(player.statsRecord.goldEarned)}</div></div><div class="kv"><div class="kv-label">Skills Used</div><div class="kv-value">${fmt(player.statsRecord.skillsUsed)}</div></div><div class="kv"><div class="kv-label">Highest Damage</div><div class="kv-value">${fmt(player.statsRecord.highestDamage)}</div></div></div><div class="divider"></div><div class="panel-kicker">Regions visited</div><div class="title-row" style="margin-top:8px">${player.statsRecord.zonesVisited.map(id=>`<span class="tag">${ZONES[id].name}</span>`).join('')}</div><div class="small-text muted" style="margin-top:13px">Chronicle started ${shortDate(player.statsRecord.startedAt)} · Character created ${shortDate(player.createdAt)}</div></div></div>
  <div class="panel"><div class="panel-header"><div class="panel-title">ACHIEVEMENTS</div><span class="tag">${unlocked} / ${ACHIEVEMENTS.length}</span></div><div class="panel-body"><div class="achievement-grid">${ACHIEVEMENTS.map(a=>{const on=player.achievements.includes(a.id);return `<div class="achievement ${on?'unlocked':''}"><div class="achievement-icon">${a.icon}</div><div><div class="achievement-name">${a.name}</div><div class="achievement-desc">${a.desc}</div></div></div>`}).join('')}</div></div></div></div>
  <div class="section-heading"><h2>CHRONICLE HISTORY</h2><span>Most recent first · up to 60 entries</span></div><div class="panel"><div class="panel-body"><div class="activity-list">${player.history.slice(0,20).map(h=>`<div class="activity-item"><div class="activity-icon">${h.kind==='loot'?'▣':h.kind==='level'?'✦':h.kind==='achievement'?'♜':h.kind==='combat'?'⚔':h.kind==='story'?'⌑':'◈'}</div><div><div class="activity-copy">${escapeHtml(h.text)}</div><div class="activity-time">${shortDate(h.at)}</div></div></div>`).join('')||'<div class="empty-state">Nothing recorded yet.</div>'}</div></div></div>`;
}

// Global interaction routing — all dynamic controls are delegated here.
document.addEventListener('click',e=>{
  const tab=e.target.closest('[data-tab]');if(tab){activeTab=tab.dataset.tab;render();return;}
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action){
    if(action==='encounter')startEncounter(false);
    if(action==='boss')startEncounter(true);
    if(action==='attack')basicAttack();
    if(action==='guard')guard();
    if(action==='potion')usePotion();
    if(action==='toggle-auto')setAutoCombat();
    if(action==='retreat'){if(player.combat){player.combat=null;player.autoCombat=false;addHistory('Retreated from combat.','travel');toast('You withdrew from the encounter.');render();saveApp();}}
    return;
  }
  const zone=e.target.closest('[data-zone]');if(zone){setZone(zone.dataset.zone);return;}
  const skill=e.target.closest('[data-skill]');if(skill){useSkill(skill.dataset.skill);return;}
  const stat=e.target.closest('[data-stat]');if(stat){allocateStat(stat.dataset.stat);return;}
  const title=e.target.closest('[data-title]');if(title){const next=title.dataset.title||'';if(!next||player.titles.includes(next)){player.activeTitle=next;render();saveApp();}return;}
  const equip=e.target.closest('[data-equip]');if(equip){equipItem(equip.dataset.equip);return;}
  const sell=e.target.closest('[data-sell]');if(sell){sellItem(sell.dataset.sell);return;}
  const unequip=e.target.closest('[data-unequip]');if(unequip){const slot=unequip.dataset.unequip;const item=player.equipment[slot];if(item){player.inventory.push(item);player.equipment[slot]=null;const d=derived();player.hp=Math.min(player.hp,d.maxHp);player.mana=Math.min(player.mana,d.maxMana);render();saveApp();}return;}
  const buy=e.target.closest('[data-buy-skill]');if(buy){buySkill(buy.dataset.buySkill);return;}
});

$('#settings-button').addEventListener('click',openSettings);
$('#import-save-input').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)importSaveFile(file);e.target.value='';});
$('#modal-backdrop').addEventListener('click',e=>{if(e.target.id==='modal-backdrop'&&player)$('#modal-backdrop').classList.add('hidden');});

function tick() {
  if(!player)return;
  const now=Date.now();const delta=Math.min(5,(now-lastTick)/1000);lastTick=now;
  // While this page remains open, play time and auto-combat continue even in a background tab.
  // Closing the browser stops the timers; no offline progress is granted.
  player.statsRecord.timePlayed+=delta;
  if(player.autoCombat&&player.combat){autoAccumulator+=delta;if(autoAccumulator>=4.5){autoAccumulator=0;autoTurn();}}
  if(now%10000<1000){saveApp();}
}

loadApp();
if(player){
  // Defensive migration for saves created by an earlier prototype revision.
  player.statsRecord ||= { enemiesSlain:0,bossesSlain:0,gearFound:0,levelsGained:0,skillsUsed:0,deaths:0,goldEarned:0,highestDamage:0,timePlayed:0,startedAt:Date.now(),zonesVisited:['greyfen'],killsByZone:{greyfen:0,chapel:0,blackroot:0,cinderwatch:0} };
  player.inventory ||= [];player.equipment ||= {weapon:null,armor:null,ring:null};player.unlockedSkills ||= [];player.titles ||= ['Wayfarer'];player.journal ||= ['opening'];player.quests ||= {road:0,bell:false,chapel:0};player.completedQuests ||= [];player.achievements ||= [];player.history ||= [];player.potions ??= 3;player.autoCombat=false;
  if(!ZONES[player.currentZone])player.currentZone='greyfen';
  if(!player.statsRecord.zonesVisited)player.statsRecord.zonesVisited=['greyfen'];
  player.statsRecord.killsByZone ||= { greyfen:0, chapel:0, blackroot:0, cinderwatch:0 };
  checkAchievements();render();
}else{
  showCharacterCreation(false);
}
setInterval(tick,500);
window.addEventListener('beforeunload',()=>{saveApp();syncServerSave(true);});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){saveApp();syncServerSave(true);}else lastTick=Date.now();});
pullServerSave();
