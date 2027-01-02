/* Crown of Cinders v0.3.0 — pixel chronicle, world expansion, and quality-of-life layer.
   This file is additive: it preserves the original local save key and adds fields only. */
(() => {
  'use strict';

  const VERSION = '0.3.0';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = value => Math.floor(Number(value)||0).toLocaleString('en-US');
  const WORLD_REGIONS = ['greyfen','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory','meridian','veilmarket','blackspire','cinderthrone'];
  const WORLD_LINKS = {
    greyfen:['chapel'], chapel:['greyfen','blackroot'], blackroot:['chapel','cinderwatch'],
    cinderwatch:['blackroot','basilica'], basilica:['cinderwatch','crownfall'],
    crownfall:['basilica','hollowglass'], hollowglass:['crownfall','observatory'],
    observatory:['hollowglass','meridian'], meridian:['observatory','veilmarket'],
    veilmarket:['meridian','blackspire'], blackspire:['veilmarket','cinderthrone'], cinderthrone:['blackspire']
  };
  const WORLD_POINTS = {
    greyfen:[8,52], chapel:[22,30], blackroot:[38,66], cinderwatch:[55,43],
    basilica:[10,50], crownfall:[35,50], hollowglass:[60,50], observatory:[85,50], meridian:[10,80],
    veilmarket:[35,80], blackspire:[60,80], cinderthrone:[85,80]
  };
  Object.assign(WORLD_POINTS,{greyfen:[10,20],chapel:[35,20],blackroot:[60,20],cinderwatch:[85,20]});
  const RARITY_ORDER = ['cataclysm','immortal','divine','ancient','prismatic','mythical','mythic','legendary','epic','rare','uncommon','common'];
  const SLOT_LABELS = {weapon:'Weapon',helm:'Head',chest:'Chest',gloves:'Hands',legs:'Legs',boots:'Feet',amulet:'Amulet',ring1:'Ring I',ring2:'Ring II',relic:'Relic',consumable:'Utility'};
  const SLOT_SYMBOLS = {weapon:'⚔',helm:'♜',chest:'⛨',gloves:'♧',legs:'▤',boots:'⌑',amulet:'◈',ring1:'◉',ring2:'◉',relic:'✧',consumable:'✒'};

  function ensureSchema(p) {
    if (!p) return;
    p.combatArchive ||= [];
    p.itemFinds ||= {};
    p.marks = Number(p.marks || 0);
    p.sigils = Number(p.sigils || 0);
    p.dropCodex ||= {};
    p.deathWounds = Number(p.deathWounds || 0);
    p.tutorialComplete = p.tutorialComplete !== undefined ? p.tutorialComplete : (p.introSeen !== false);
    p.tutorialStep = Number(p.tutorialStep || 0);
    // Interrupted fights are reset once on startup (below), not on every render/log call.
    p.statsRecord ||= {};
    p.statsRecord.zonesVisited ||= ['greyfen'];
    p.statsRecord.killsByZone ||= {};
    WORLD_REGIONS.forEach(id => { p.statsRecord.killsByZone[id] ??= 0; });
    p.quests ||= {};
    ['hollowglass','observatory','meridian'].forEach(id => { p.quests[id] ??= 0; });
    p.completedQuests ||= [];
    p.waystones ||= ['greyfen'];
  }

  // ---------------------------------------------------------------------------
  // New story regions. Their minimum levels are milestones, not a hard level cap.
  // ---------------------------------------------------------------------------
  Object.assign(ZONES, {
    hollowglass: {
      name:'Hollowglass Expanse', min:34, max:43, symbol:'◇',
      description:'A wide basin of black sand and glass ridges. The wind crosses it without sound; reflections arrive a moment late.',
      enemies:[
        {name:'Mirror Husk',symbol:'▣',type:'GLASS WRAITH',hp:1.55,atk:1.7,xp:3.1,gold:3.0,desc:'A person-shaped reflection that kept walking after its owner stopped.'},
        {name:'Shardmaw',symbol:'◆',type:'CRYSTAL BEAST',hp:1.9,atk:1.65,xp:3.25,gold:3.2,desc:'A low, many-jointed hunter with teeth like broken windows.'},
        {name:'Glassbound Cantor',symbol:'✧',type:'RESONANT HEXER',hp:1.35,atk:2.05,xp:3.35,gold:3.3,desc:'Its voice makes old wounds ring as if they were struck metal.'}
      ],
      boss:{name:'The Prism Warden',symbol:'♛',type:'GLASS SOVEREIGN',hp:7.4,atk:2.45,xp:16,gold:15,desc:'A guardian assembled from the last reflections of a city that no longer exists.'}
    },
    observatory: {
      name:'The Drowned Observatory', min:44, max:55, symbol:'☄',
      description:'A tower leans over a lightless sea. Its lenses still track stars that vanished before the kingdom had a name.',
      enemies:[
        {name:'Star-Silt Astrologer',symbol:'✧',type:'TIDAL ARCANIST',hp:1.45,atk:2.15,xp:3.8,gold:3.8,desc:'A chart-reader who measures the distance between a life and its ending.'},
        {name:'Tide-Eaten Astronomer',symbol:'♟',type:'DROWNED SCHOLAR',hp:1.8,atk:1.95,xp:3.9,gold:3.7,desc:'A patient keeper of instruments that should never have been pointed inland.'},
        {name:'Null Current',symbol:'◉',type:'ABYSSAL ENTITY',hp:1.25,atk:2.4,xp:4.1,gold:4.0,desc:'A patch of seawater that pulls at the edges of thought.'}
      ],
      boss:{name:'The Eye Below the Meridian',symbol:'◉',type:'ABYSSAL ORACLE',hp:8.2,atk:2.8,xp:19,gold:18,desc:'An oracle that watched the first dawn and has been waiting for the second.'}
    },
    meridian: {
      name:'Ashen Meridian', min:56, max:70, symbol:'☼',
      description:'Beyond the observatory lies a plain of pale ash, crossed by a red line that never moves with the sun. The air feels close to the end of a sentence.',
      enemies:[
        {name:'Cinder Apostate',symbol:'†',type:'EXILED SAINT',hp:1.8,atk:2.25,xp:4.5,gold:4.4,desc:'A former keeper of the sacred fire who now carries its ashes as a warning.'},
        {name:'Meridian Stalker',symbol:'♞',type:'HORIZON PREDATOR',hp:1.55,atk:2.55,xp:4.7,gold:4.6,desc:'It hunts along the red line and never casts a shadow in the same direction twice.'},
        {name:'Choirless Colossus',symbol:'♜',type:'ANCIENT GIANT',hp:2.35,atk:2.15,xp:4.9,gold:4.8,desc:'A giant whose chest still bears the empty niches where its choir once stood.'}
      ],
      boss:{name:'Veyr, the Last Horizon',symbol:'♛',type:'MERIDIAN SOVEREIGN',hp:9.5,atk:3.15,xp:24,gold:22,desc:'The final witness to the old kingdom. Veyr has mistaken endurance for justice.'}
    }
  });
  LORE.hollowglass = {title:'A Face Kept in Glass',category:'A reflection recovered from Hollowglass',text:'The city did not shatter in the war. It was asked to remember every face that had ever passed through its gates. The glass is still trying.'};
  LORE.observatory = {title:'The Star That Went Under',category:'A chart from the Drowned Observatory',text:'The astronomers wrote that the sea rose to meet a falling star. The last page corrects the account: the star had been there all along, looking up.'};
  LORE.meridian = {title:'The Last Line in the Ledger',category:'A sealed record from the Ashen Meridian',text:'The kingdom did not end when its crown broke. It ended when its last witness decided that no one else should be allowed to remember it differently.'};

  // Add three later progression nodes to each starting discipline.
  const EXTRA_SKILLS = {
    vanguard:[
      {id:'vanguard_5',name:'Gravesplitter',icon:'✦',type:'Active',level:12,cost:1,mana:20,cooldown:3,mult:3.35,desc:'A two-handed strike meant to break the stance of something that should not be standing.'},
      {id:'vanguard_6',name:'Ironwake',icon:'⛨',type:'Passive',level:16,cost:2,desc:'Your guard leaves less room for an enemy to find purchase.',effect:'defenseFlat',value:6},
      {id:'vanguard_7',name:'The Long Answer',icon:'⚔',type:'Active',level:28,cost:2,mana:34,cooldown:4,mult:4.6,desc:'A measured blow that turns stored momentum into a single punishing answer.'}
    ],
    arcanist:[
      {id:'arcanist_5',name:'Hollow Comet',icon:'☄',type:'Active',level:12,cost:1,mana:24,cooldown:3,mult:3.7,desc:'Call a cold fragment through the veil and let it find the enemy.'},
      {id:'arcanist_6',name:'Aether Reservoir',icon:'◈',type:'Passive',level:16,cost:2,desc:'Your channels hold a deeper reserve of spellcraft.',effect:'manaPct',value:.1},
      {id:'arcanist_7',name:'Black Sun Index',icon:'☼',type:'Active',level:28,cost:2,mana:40,cooldown:4,mult:4.9,desc:'A compressed eclipse that deals a heavy burst of spell damage.'}
    ],
    reaver:[
      {id:'reaver_5',name:'Night Dividend',icon:'☾',type:'Active',level:12,cost:1,mana:18,cooldown:2,mult:3.25,desc:'Take the opening your enemy did not know it had offered.'},
      {id:'reaver_6',name:'Quiet Anatomy',icon:'⌖',type:'Passive',level:16,cost:2,desc:'You learn to find the smallest fault in a creature’s defense.',effect:'critFlat',value:4},
      {id:'reaver_7',name:'Red Interval',icon:'⚔',type:'Active',level:28,cost:2,mana:32,cooldown:4,mult:4.75,desc:'A sudden sequence of strikes delivered in the space between heartbeats.'}
    ],
    warden:[
      {id:'warden_5',name:'Thorn Cathedral',icon:'♧',type:'Active',level:12,cost:1,mana:22,cooldown:3,mult:3.45,desc:'Call the buried roots through stone and armor alike.'},
      {id:'warden_6',name:'Deep Root',icon:'♜',type:'Passive',level:16,cost:2,desc:'The covenant makes your health harder to take away.',effect:'hpPct',value:.08},
      {id:'warden_7',name:'Old-Growth Verdict',icon:'❧',type:'Active',level:28,cost:2,mana:36,cooldown:4,mult:4.65,desc:'A slow, enormous strike backed by a forest that remembers its dead.'}
    ]
  };
  Object.entries(EXTRA_SKILLS).forEach(([classId,skills])=>{
    const existing = new Set(SKILLS[classId].map(s=>s.id));
    skills.forEach(s=>{if(!existing.has(s.id))SKILLS[classId].push(s);});
  });
  const baseDerived = window.derived;
  window.derived = function(p=player) {
    const d = baseDerived(p);
    if (!p || !d) return d;
    const learned = new Set(p.unlockedSkills || []);
    for (const list of Object.values(EXTRA_SKILLS)) for (const skill of list) {
      if (!learned.has(skill.id)) continue;
      if (skill.effect==='defenseFlat') d.defense += skill.value;
      if (skill.effect==='critFlat') d.crit += skill.value;
      if (skill.effect==='manaPct') d.maxMana = Math.floor(d.maxMana*(1+skill.value));
      if (skill.effect==='hpPct') d.maxHp = Math.floor(d.maxHp*(1+skill.value));
    }
    return d;
  };

  // More difficult, earned achievements with explicit requirements.
  ACHIEVEMENTS.push(
    {id:'glasswalker',name:'No Reflection Follows',desc:'Defeat the Prism Warden.',icon:'◇',rarity:'legendary',test:p=>(p.bestiary?.['The Prism Warden']?.kills||0)>=1},
    {id:'deep_observer',name:'The Sea Looks Back',desc:'Defeat the Eye Below the Meridian.',icon:'◉',rarity:'legendary',test:p=>(p.bestiary?.['The Eye Below the Meridian']?.kills||0)>=1},
    {id:'last_witness',name:'The Ledger Ends Here',desc:'Defeat Veyr, the Last Horizon.',icon:'☼',rarity:'mythic',test:p=>(p.bestiary?.['Veyr, the Last Horizon']?.kills||0)>=1},
    {id:'full_kit',name:'No Empty Place',desc:'Equip all ten equipment slots at once.',icon:'▣',rarity:'epic',test:p=>Object.values(p.equipment||{}).filter(Boolean).length>=10},
    {id:'field_study',name:'A Careful Hunter',desc:'Record every current enemy type in the bestiary.',icon:'⌑',rarity:'rare',test:p=>Object.keys(p.bestiary||{}).length>=36},
    {id:'marks_collected',name:'A Handful of Oaths',desc:'Earn 15 Gloam Marks.',icon:'✥',rarity:'epic',test:p=>(p.marks||0)>=15},
    {id:'level_thirty',name:'A Name With Weight',desc:'Reach character level 30.',icon:'✦',rarity:'epic',test:p=>p.level>=30},
    {id:'map_complete',name:'The Whole March',desc:'Visit all twelve mapped regions.',icon:'⌖',rarity:'mythic',test:p=>(p.statsRecord?.zonesVisited||[]).filter(id=>WORLD_REGIONS.includes(id)).length>=12}
  );

  ensureSchema(player);
  if (player?.combat) { player.combat.phase = 'ready'; delete player.combat.actionLabel; }
  app.settings ||= {};
  app.settings.uiScale = Number(app.settings.uiScale || 1.0);
  app.settings.theme ||= 'ember';
  app.settings.combatTempo ||= 'measured';
  app.settings.musicEnabled = app.settings.musicEnabled !== false;
  app.settings.musicVolume = Number.isFinite(Number(app.settings.musicVolume)) ? Number(app.settings.musicVolume) : .28;
  app.settings.pixelMode = true;
  document.body.dataset.gameArt = 'pixel';
  document.body.dataset.theme = app.settings.theme;

  // A fresh version entry; player-facing notes are spoiler-light by default.
  const updateRows = [
    {version:VERSION,date:'December 30, 2026',tag:'Pixel chronicle & world expansion',safe:[
      'The Marches now have a more complete pixel-art identity: stepped borders, pixel sprites, animated battle poses, and a hand-built world map.',
      'The world map now lets you inspect a destination before committing to a journey. Selecting a marker no longer starts travel by itself.',
      'A guided, click-through first-run tutorial now highlights the actual controls instead of presenting a wall of instructions.',
      'Inventory sorting and filtering are available, and equipment cards make it easier to compare carried pieces with what you have equipped.',
      'Combat now has visible action countdowns, health and mana bars, and a field log that persists across encounters.',
      'A new fantasy-inspired chiptune score plays locally and can be switched off or adjusted in Settings.'
    ],spoilers:[
      'Added Hollowglass Expanse, the Drowned Observatory, and Ashen Meridian, each with three regular enemies, a guardian, and lore.',
      'Added named enemy-specific loot tables. The Bestiary now shows each known drop, its actual chance, and whether it has been found on this save.',
      'Added later Vanguard, Arcanist, Reaver, and Warden techniques plus new achievements and Gloam Marks.',
      'Added animated waystation rests, stronger theme treatments, persistent combat history, and additive save migration.'
    ]}
  ];
  if (window.COC_UPDATES) window.COC_UPDATES.unshift(...updateRows);

  // ---------------------------------------------------------------------------
  // Pixel sprites: tiny crisp SVG tiles, generated locally. No remote art or fonts.
  // ---------------------------------------------------------------------------
  const SPRITES = {
    hero:[
      '0000000000000000','0000000440000000','0000004444000000','0000004334000000',
      '0000044224400000','0000044554400000','0000044444400000','0000033333300000',
      '0000033333300000','0000003333000000','0000003553000000','0000033553300000',
      '0000333003330000','0000330000330000','0000440000440000','0000000000000000'
    ],
    ghost:[
      '0000000660000000','0000066666600000','0006666666660000','0066662666266000',
      '0666666666666600','0666666666666600','0666666666666600','0666666666666600',
      '0666666666666600','0666666666666600','0666666666666600','0066666666666000',
      '0006660660660000','0000600060006000','0000000000000000','0000000000000000'
    ],
    beast:[
      '0000000000000000','0000000000000000','0000033333000000','0003333333330000',
      '0033333333333300','0333322333223300','3333333333333330','3333333333333330',
      '0333333333333300','0033333333333000','0003333333330000','0003300330033000',
      '0003300330033000','0004400440044000','0000000000000000','0000000000000000'
    ],
    knight:[
      '0000004440000000','0000044444000000','0000442224400000','0000442224400000',
      '0000044444000000','0000033333000000','0003333333330000','0033335335333000',
      '0033333333333000','0003333333330000','0000333333300000','0000330333300000',
      '0000330333300000','0000440444400000','0000000000000000','0000000000000000'
    ],
    boss:[
      '0000000440000000','0000004444000000','0000044224400000','0000442222440000',
      '0004442222244000','0044444444444400','0444433344334440','4444335335334444',
      '4444333333334444','0444333333334440','0044443333444400','0004444444440000',
      '0004400440044000','0044000440004400','0000000000000000','0000000000000000'
    ],
    construct:[
      '0000004444000000','0000044444400000','0000442222440000','0004442222244000',
      '0044444444444400','0444433333344440','4444435333344444','4444433333344444',
      '0444443333444440','0044444444444400','0004443333444000','0004400330044000',
      '0004400330044000','0004400440044000','0000000000000000','0000000000000000'
    ]
  };
  function spriteKind(enemy) {
    const type = String(enemy?.type||'').toUpperCase();
    const name = String(enemy?.name||'').toLowerCase();
    if (enemy?.boss || /SOVEREIGN|ORACLE|GUARDIAN|MARTYR|REGENT|KING|WARDEN/.test(type) || /prism|veyr|eye below|king beneath|root-crowned/.test(name)) return 'boss';
    if (/WRAITH|WISP|WRAITH|CHOIR|CURRENT|HEXER|ORACLE/.test(type) || /wisp|husk|dryad/.test(name)) return 'ghost';
    if (/BEAST|PREDATOR/.test(type) || /hound|maw|stalker|hound/.test(name)) return 'beast';
    if (/CONSTRUCT|GUARD|SENTINEL|COLOSSUS|GIANT/.test(type)) return 'construct';
    if (/KNIGHT|HUMANOID|CULTIST|ACOLYTE|SCHOLAR|ASTRONOMER|APOSTATE/.test(type)) return 'knight';
    return 'knight';
  }
  function pixelSprite(kind='hero', extraClass='') {
    const files={hero:'hooded_wayfarer',knight:'grave_knight',boss:'iron_vanguard',ghost:'lantern_wisp',beast:'mire_hound',construct:'crystal_golem'};
    const file=files[kind]||files.hero;
    return `<img class="pixel-sprite ${extraClass} v060-sprite" src="assets/sprites/${file}.png" alt="Pixel-art ${kind}" loading="lazy" decoding="async">`;
  }
  function pixelItemIcon(slot, rarity='common') {
    const palettes = {common:['#4a4a42','#9d9a82'],uncommon:['#405b45','#a4c18c'],rare:['#345477','#9cc6ed'],epic:['#5a3b73','#c8a5e6'],legendary:['#70502b','#edc46f'],mythic:['#783a3c','#f29b84']};
    const [dark,light]=palettes[rarity]||palettes.common;
    const shapes = {
      weapon:'<path d="M7 1h2v8H7zM6 8h4v2H6zM7 10h2v4H7zM5 13h6v2H5z"/>',
      helm:'<path d="M3 7V4h2V2h6v2h2v3h1v5H2V7z"/><path d="M5 6h2v2H5zm4 0h2v2H9z" fill="#151313"/>',
      chest:'<path d="M4 2h8l3 4-2 3v6H3V9L1 6z"/><path d="M7 3h2v10H7z" fill="#171616"/>',
      gloves:'<path d="M3 5h2V2h2v4h1V1h2v5h1V3h2v8l-2 4H5l-2-3z"/>',
      legs:'<path d="M3 2h10l-1 5 2 8h-4l-2-6-2 6H2l2-8z"/>',
      boots:'<path d="M4 2h4v7l2 2h4v4H2v-3l2-3z"/>',
      amulet:'<path d="M5 2h6l3 4-5 8-5-8z"/><path d="M7 6h2v4H7z" fill="#171616"/>',
      ring1:'<path d="M5 2h6l3 4-3 8H5L2 6z"/><path d="M6 5h4v5H6z" fill="#171616"/>',
      ring2:'<path d="M5 2h6l3 4-3 8H5L2 6z"/><path d="M6 5h4v5H6z" fill="#171616"/>',
      relic:'<path d="M8 1l6 6-6 8-6-8z"/><path d="M7 5h2v5H7z" fill="#171616"/>',
      consumable:'<path d="M5 1h6v2h2v11H3V3h2z"/><path d="M5 7h6v4H5z" fill="#171616"/>'
    };
    return `<svg class="pixel-item-icon" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><g fill="${dark}">${shapes[slot]||shapes.relic}</g><path d="M7 3h2v2H7zM6 7h4v2H6z" fill="${light}"/></svg>`;
  }

  // ---------------------------------------------------------------------------
  // Actual drop catalog: one deterministic catalogue per enemy, used by both
  // the drop roll and Bestiary. Regular entries total 66%; guardians total 100%.
  // ---------------------------------------------------------------------------
  const DROP_RATES = {regular:[['common',31],['uncommon',20],['rare',11],['epic',4]],guardian:[['rare',42],['epic',30],['legendary',20],['mythic',8]]};
  const DROP_PREFIX = {common:'Weathered',uncommon:'Keen',rare:'Oathforged',epic:'Griefwoven',legendary:'Godsplit',mythic:'Unwritten'};
  const SLOT_CYCLE = ['weapon','helm','chest','gloves','legs','boots','amulet','ring1','ring2','relic'];
  const dropCache = new Map();
  function hashText(text) { let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0; }
  function enemyDropTable(enemyName, boss=false) {
    const key=`${enemyName}:${boss?'boss':'regular'}`;
    if (dropCache.has(key)) return dropCache.get(key);
    const hash=hashText(enemyName);
    const enemyWords=String(enemyName).replace(/^The /,'').split(/\s+/);
    const baseNoun=(enemyWords[0]||'March').replace(/[^A-Za-z]/g,'');
    const SLOT_NOUNS={
      weapon:['Edge','Blade','Warhammer','Glaive','Longknife'],
      helm:['Helm','Mask','Coif','Visor','Crown'],
      chest:['Cuirass','Hauberk','Mantle','Brigandine','Warcoat'],
      gloves:['Gauntlets','Grips','Handguards','Wraps','Mitts'],
      legs:['Greaves','Legguards','Tassets','Leggings','Cuisses'],
      boots:['Warboots','Sabatons','Boots','Marchers','Treads'],
      amulet:['Pendant','Amulet','Torque','Charm','Reliquary'],
      ring1:['Signet','Band','Oath Ring','Seal','Loop'],
      ring2:['Signet','Band','Oath Ring','Seal','Loop'],
      relic:['Idol','Shard','Icon','Memory Stone','Effigy']
    };
    const rates=DROP_RATES[boss?'guardian':'regular'];
    const rows=rates.map(([rarity,chance],i)=>{
      const slot=SLOT_CYCLE[(hash+i*3)%SLOT_CYCLE.length];
      const pool=SLOT_NOUNS[slot]||['Relic'];
      const noun=pool[(hash+i*7)%pool.length];
      const name=`${DROP_PREFIX[rarity]} ${baseNoun} ${noun}`;
      return {name,slot,rarity,chance};
    });
    dropCache.set(key,rows);return rows;
  }
  function buildDropItem(enemy, blueprint) {
    const scale={common:1,uncommon:1.28,rare:1.72,epic:2.35,legendary:3.35,mythic:4.8}[blueprint.rarity]||1;
    const base=Math.max(2,Math.floor((Number(enemy.level||1)*1.45+3)*scale));
    const slot=blueprint.slot;const stats={};
    if(slot==='weapon'){stats.atk=base;if(blueprint.rarity!=='common')stats.crit=Math.max(1,Math.floor(base*.035));}
    if(slot==='helm'){stats.def=Math.max(1,Math.floor(base*.32));stats.hp=base*2;}
    if(slot==='chest'){stats.def=Math.max(1,Math.floor(base*.58));stats.hp=base*4;}
    if(slot==='gloves'){stats.atk=Math.max(1,Math.floor(base*.42));stats.crit=Math.max(1,Math.floor(base*.04));}
    if(slot==='legs'){stats.def=Math.max(1,Math.floor(base*.4));stats.hp=base*3;}
    if(slot==='boots'){stats.def=Math.max(1,Math.floor(base*.28));stats.dodge=Math.max(1,Math.floor(base*.025));}
    if(slot==='amulet'){stats.magic=Math.max(1,Math.floor(base*.7));stats.mana=base*3;}
    if(slot==='ring1'||slot==='ring2'){stats.atk=Math.max(1,Math.floor(base*.3));stats.magic=Math.max(1,Math.floor(base*.3));stats.crit=Math.max(1,Math.floor(base*.03));}
    if(slot==='relic'){stats.hp=base*2;stats.atk=Math.max(1,Math.floor(base*.35));stats.magic=Math.max(1,Math.floor(base*.35));}
    return {id:uid('item'),name:blueprint.name,slot,rarity:blueprint.rarity,level:enemy.level,stats,icon:SLOT_SYMBOLS[slot]||'✧',description:`A ${blueprint.rarity} find tied to ${enemy.name}. Its maker left no signature, only a mark pressed into the metal.`,type:'gear'};
  }
  const previousMaybeDrop=window.maybeDrop;
  window.maybeDrop=function(enemy,boss=false) {
    ensureSchema(player);
    const table=enemyDropTable(enemy.name,boss);
    let roll=Math.random()*100;
    let selected=null;
    for(const entry of table){if(roll<entry.chance){selected=entry;break;}roll-=entry.chance;}
    if(selected){
      const item=buildDropItem(enemy,selected);
      player.inventory.push(item);player.statsRecord.gearFound=(player.statsRecord.gearFound||0)+1;
      player.itemFinds[item.name]=(player.itemFinds[item.name]||0)+1;
      player.dropCodex[enemy.name] ||= {};
      player.dropCodex[enemy.name][item.name]=true;
      player.bestiary[enemy.name] ||= {seen:1,kills:0,discoveredDrops:{}};
      player.bestiary[enemy.name].discoveredDrops ||= {};
      player.bestiary[enemy.name].discoveredDrops[item.name] ||= {rarity:item.rarity,count:0};
      player.bestiary[enemy.name].discoveredDrops[item.name].count++;
      addLog(`Found ${item.name} [${item.rarity.toUpperCase()}].`,'log-rare');
      addHistory(`Found ${item.name} (${item.rarity}) from ${enemy.name}.`,'loot');
      toast(`Loot found · ${item.name}`,'good');playSound('loot');
    } else {
      addLog(`${enemy.name} left no equipment behind.`,'');
    }
    // The rare name-changing seal remains a separate, very low-probability find.
    if(Number(enemy.level)>=10 && Math.random()<.0018){
      const seal={id:uid('item'),name:'Namewright’s Seal',slot:'consumable',type:'consumable',rarity:'legendary',level:enemy.level,icon:'✒',stats:{},description:'A scarce seal that can rewrite the name held in a chronicle.'};
      player.inventory.push(seal);player.statsRecord.gearFound++;player.itemFinds[seal.name]=(player.itemFinds[seal.name]||0)+1;
      addHistory('Found a Namewright’s Seal.','loot');toast('LEGENDARY UTILITY ITEM · Namewright’s Seal','good');playSound('loot');
    }
  };

  // Retain battle records beyond the currently active encounter.
  const oldAddLog=window.addLog;
  if (typeof oldAddLog==='function') {
    window.addLog=function(text,cls=''){
      oldAddLog(text,cls);
      if(player){ensureSchema(player);const c=player.combat;player.combatArchive.unshift({text:String(text),cls,enemy:c?.enemy?.name||'Field record',zone:c?.enemy?.zoneId||player.currentZone,at:Date.now()});player.combatArchive=player.combatArchive.slice(0,5000);}
    };
  }
  const oldStartEncounter=window.startEncounter;
  window.startEncounter=function(boss=false){
    oldStartEncounter(boss);
    if(player?.combat){ensureSchema(player);const e=player.combat.enemy;player.combatArchive.unshift({text:`Encounter began: ${e.name}${boss?' (guardian)':''}.`,cls:'log-rare',enemy:e.name,zone:e.zoneId||player.currentZone,at:Date.now()});player.combatArchive=player.combatArchive.slice(0,5000);}
  };
  const oldVictory=window.victory;
  window.victory=function(){
    const e=player?.combat?.enemy;
    if(e){ensureSchema(player);player.combatArchive.unshift({text:`Victory: ${e.name} defeated.`,cls:'log-good',enemy:e.name,zone:e.zoneId||player.currentZone,at:Date.now()});if(e.boss){player.marks+=3;if(['hollowglass','observatory','meridian'].includes(e.zoneId||player.currentZone))player.sigils+=1;addHistory(`Earned 3 Gloam Marks${['hollowglass','observatory','meridian'].includes(e.zoneId||player.currentZone)?' and 1 Cinder Sigil':''}.`,'currency');}}
    oldVictory();
  };
  const oldDefeat=window.defeat;
  window.defeat=function(){
    const e=player?.combat?.enemy;
    if(e){ensureSchema(player);player.combatArchive.unshift({text:`Defeat: ${e.name} drove you from the field.`,cls:'log-bad',enemy:e.name,zone:e.zoneId||player.currentZone,at:Date.now()});}
    oldDefeat();
  };

  // New chapter quest tracking; old quest progression remains untouched.
  const oldQuestCheck=window.checkQuests;
  window.checkQuests=function(){
    oldQuestCheck();
    if(!player)return;
    const defs={
      hollowglass:{goal:12,reward:2200,ash:28,marks:0,title:'The Face in the Basin'},
      observatory:{goal:14,reward:3600,ash:42,marks:1,title:'What the Sea Was Watching'},
      meridian:{goal:16,reward:5200,ash:60,marks:2,title:'The Last Line'}
    };
    for(const [id,d] of Object.entries(defs)){
      const count=player.statsRecord.killsByZone?.[id]||0;
      player.quests[id]=Math.max(player.quests[id]||0,count);
      if(count>=d.goal&&!player.completedQuests.includes(id)){
        player.completedQuests.push(id);player.gold+=d.reward;player.ash+=d.ash;player.marks+=d.marks;
        addHistory(`Quest completed: ${d.title}.`,'quest');toast(`Quest complete · ${d.title}`,'good');
        if(id==='hollowglass')unlockLore('hollowglass');if(id==='observatory')unlockLore('observatory');if(id==='meridian')unlockLore('meridian');
      }
    }
  };

  // Skill UI explicitly distinguishes learned, locked, and ready-to-learn nodes.
  window.renderSkills=function(){
    const skills=window.allSkills?window.allSkills():[];
    const learnable=skills.filter(s=>!player.unlockedSkills.includes(s.id)&&player.level>=s.level&&player.skillPoints>=s.cost);
    const learned=player.unlockedSkills.length;
    const cards=skills.map(s=>{
      const known=player.unlockedSkills.includes(s.id),can=!known&&player.level>=s.level&&player.skillPoints>=s.cost;
      const state=known?'LEARNED':can?'READY TO LEARN':player.level<s.level?`REQUIRES LEVEL ${s.level}`:`NEEDS ${s.cost} SP`;
      return `<div class="skill-card ${known?'learned':''} ${can?'available':''} ${!known&&!can?'locked':''}" title="${escapeText(s.desc)}"><div class="skill-icon">${s.icon}</div><div class="skill-name">${escapeText(s.name)}</div><div class="skill-description">${escapeText(s.desc)}</div><div class="skill-requirements">${escapeText((s.schoolLabel||'').toUpperCase())} · ${s.type.toUpperCase()} · LV ${s.level} · ${s.cost} SP${s.mana?` · ${s.mana} MANA`:''}${s.cooldown?` · ${s.cooldown}T CD`:''}</div><div class="skill-footer"><span class="${can?'learnable-label':''}">${state}</span>${known?'<span class="tag">KNOWN</span>':`<button class="button small ${can?'learn-button':'secondary'}" data-buy-skill="${s.id}" ${can?'':'disabled'}>${can?'Learn now':'Locked'}</button>`}</div></div>`;
    }).join('');
    return `<div class="skill-overview"><div class="skill-overview-copy"><div class="eyebrow">UNBOUND GRIMOIRE</div><h2>Techniques &amp; Spells</h2><p>No class binds your build. Mix martial strikes, arcane spells, shadow finishers, and covenant rites freely. Staffs and wands scale with Magic.</p></div><div class="skill-overview-stats"><div><strong>${learned}</strong><span>LEARNED</span></div><div><strong>${player.skillPoints}</strong><span>SKILL POINTS</span></div><div><strong>${learnable.length}</strong><span>READY NOW</span></div></div></div>
      ${learnable.length?`<div class="learn-alert"><span class="learn-alert-icon">✦</span><div><strong>${learnable.length} skill${learnable.length===1?'':'s'} ready to learn</strong><p>Choose any unlocked node below to add it to your build.</p></div></div>`:'<div class="notice">Level up and earn skill points to unlock additional techniques.</div>'}
      <div class="section-heading"><h2>ALL SKILLS</h2><span>${skills.length} total nodes across all four traditions</span></div><div class="skill-grid">${cards}</div>`;
  };

  // Attribute quick-spend controls now sit inline beside each normal + button.
  const baseCharacterRenderer=window.renderCharacter;
  if(typeof baseCharacterRenderer==='function'){
    window.renderCharacter=function(){
      let html=baseCharacterRenderer();
      html=html.replace(/<div class="attribute-actions"><button data-stat="(str|int|vit|agi)"([^>]*)>\+<\/button><\/div>/g,
        (_m,stat,attrs)=>`<div class="attribute-actions"><button data-stat="${stat}"${attrs} title="Spend one point">+</button><button class="allocate-all-inline" data-allocate-all="${stat}" ${player.statPoints?'':'disabled'} title="Spend every unallocated point on ${stat.toUpperCase()}">ALL</button></div>`);
      return html;
    };
  }

  // Inventory: stable layout, item sorting, type filters, quick search and direct comparisons.
  let inventorySort='rarity';
  let inventoryFilter='all';
  let inventorySearch='';
  function inventoryCompare(item){
    if(item.type==='consumable')return 'Utility item · no equipment slot';
    const current=player.equipment?.[item.slot];if(!current)return 'Empty slot · equipping adds these bonuses';
    const keys={atk:'ATK',magic:'MAG',def:'DEF',hp:'HP',mana:'MP',crit:'CRIT',dodge:'DODGE'};
    const all=new Set([...Object.keys(item.stats||{}),...Object.keys(current.stats||{})]);
    const diffs=[...all].map(k=>{const delta=(item.stats?.[k]||0)-(current.stats?.[k]||0);return `${keys[k]||k.toUpperCase()} ${delta>0?'+':''}${delta}`;});
    return `vs equipped: ${diffs.join(' · ')}`;
  }
  function inventoryRows(){
    let items=[...(player.inventory||[])];
    if(inventorySort==='rarity')items.sort((a,b)=>RARITY_ORDER.indexOf(a.rarity)-RARITY_ORDER.indexOf(b.rarity));
    if(inventorySort==='level')items.sort((a,b)=>(b.level||0)-(a.level||0));
    if(inventorySort==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
    if(inventorySort==='slot')items.sort((a,b)=>(SLOT_LABELS[a.slot]||'').localeCompare(SLOT_LABELS[b.slot]||''));
    if(inventorySort==='power')items.sort((a,b)=>Object.values(b.stats||{}).reduce((s,n)=>s+n,0)-Object.values(a.stats||{}).reduce((s,n)=>s+n,0));
    if(inventoryFilter==='gear')items=items.filter(i=>i.type!=='consumable');
    if(inventoryFilter==='utility')items=items.filter(i=>i.type==='consumable');
    if(inventoryFilter==='weapons')items=items.filter(i=>i.slot==='weapon');
    if(inventoryFilter==='armor')items=items.filter(i=>['helm','chest','gloves','legs','boots'].includes(i.slot));
    if(inventoryFilter==='relics')items=items.filter(i=>['amulet','ring1','ring2','relic'].includes(i.slot));
    return items;
  }
  window.renderInventory=function(){
    const slots=[['weapon','Weapon'],['helm','Head'],['chest','Chest'],['gloves','Hands'],['legs','Legs'],['boots','Feet'],['amulet','Amulet'],['ring1','Ring I'],['ring2','Ring II'],['relic','Relic']];
    const equipped=slots.map(([key,label])=>{const item=player.equipment?.[key];return `<div class="equipped-tile"><div class="equipped-icon">${pixelItemIcon(key,item?.rarity||'common')}</div><div class="equipped-label">${label}</div><div class="equipped-name ${item?`rarity-${item.rarity}`:''}" title="${escapeText(item?.name||'Empty slot')}">${item?escapeText(item.name):'Empty'}</div>${item?`<div class="equipped-stats">${escapeText(itemStatsText(item))}</div><button class="button tiny secondary" data-unequip="${key}">Unequip</button>`:'<span class="empty-slot-label">VACANT</span>'}</div>`;}).join('');
    const items=inventoryRows();
    const cards=items.map(it=>`<div class="item-row pixel-item-row" data-item-id="${it.id}" data-item-name="${escapeText(it.name.toLowerCase())}" data-item-rarity="${it.rarity}" data-item-slot="${it.slot}" data-item-type="${it.type||'gear'}"><div class="item-icon pixel-icon-wrap">${pixelItemIcon(it.slot,it.rarity)}</div><div class="item-main"><div class="item-name rarity-${it.rarity}">${escapeText(it.name)}</div><div class="item-meta">${String(it.rarity).toUpperCase()} · ${it.type==='consumable'?'UTILITY':`LV ${it.level} · ${escapeText(SLOT_LABELS[it.slot]||it.slot)}`}</div><div class="item-stats">${escapeText(it.type==='consumable'?it.description:itemStatsText(it))}</div><div class="item-compare">${escapeText(inventoryCompare(it))}</div></div><div class="button-row item-actions">${it.type==='consumable'?`<button class="button small" data-use-item="${it.id}">Use</button>`:`<button class="button small secondary" data-compare-item="${it.id}">Compare</button><button class="button small" data-equip="${it.id}">Equip</button>`}<button class="button small ghost" data-sell="${it.id}">Sell</button></div></div>`).join('');
    return `<div class="inventory-topline"><div><div class="eyebrow">A SURVIVOR’S PACK</div><h2>Equipment & Inventory</h2><p>Ten equipped slots, a growing collection, and a record of every piece you have found.</p></div><div class="inventory-count"><strong>${player.inventory.length}</strong><span>ITEMS CARRIED</span></div></div>
      <div class="panel"><div class="panel-header"><div class="panel-title">EQUIPPED LOADOUT</div><span class="panel-kicker">${slots.filter(([key])=>player.equipment?.[key]).length} / 10 slots filled</span></div><div class="panel-body"><div class="equipment-grid">${equipped}</div></div></div>
      <div class="inventory-toolbar"><div class="inventory-search-wrap"><span>⌕</span><input id="inventory-search" type="search" placeholder="Search by item name…" value="${escapeText(inventorySearch)}"></div><select id="inventory-filter" aria-label="Filter inventory"><option value="all" ${inventoryFilter==='all'?'selected':''}>All items</option><option value="gear" ${inventoryFilter==='gear'?'selected':''}>Equipment</option><option value="weapons" ${inventoryFilter==='weapons'?'selected':''}>Weapons</option><option value="armor" ${inventoryFilter==='armor'?'selected':''}>Armor</option><option value="relics" ${inventoryFilter==='relics'?'selected':''}>Jewelry & relics</option><option value="utility" ${inventoryFilter==='utility'?'selected':''}>Utility items</option></select><select id="inventory-sort" aria-label="Sort inventory"><option value="rarity" ${inventorySort==='rarity'?'selected':''}>Sort: Rarity</option><option value="level" ${inventorySort==='level'?'selected':''}>Sort: Item level</option><option value="power" ${inventorySort==='power'?'selected':''}>Sort: Total stats</option><option value="name" ${inventorySort==='name'?'selected':''}>Sort: Name</option><option value="slot" ${inventorySort==='slot'?'selected':''}>Sort: Slot</option></select></div>
      <div class="panel"><div class="panel-header"><div class="panel-title">CARRIED ITEMS</div><span class="panel-kicker" id="inventory-result-count">${items.length} shown · ${player.inventory.length} total</span></div><div class="panel-body"><div class="item-list inventory-list">${cards||'<div class="empty-state"><div class="empty-icon">▣</div>No items match this view. Try another filter or search term.</div>'}</div></div></div>
      <div class="currency-ledger"><div><strong>${fmt(player.gold)}</strong><span>GOLD</span><small>Trade and services</small></div><div><strong>${fmt(player.ash)}</strong><span>ASH</span><small>Crafting material</small></div><div><strong>${fmt(player.marks||0)}</strong><span>GLOAM MARKS</span><small>Guardian currency</small></div><div><strong>${fmt(player.sigils||0)}</strong><span>CINDER SIGILS</span><small>Late-region proof</small></div></div>`;
  };

  function applyInventorySearch(){
    const q=inventorySearch.trim().toLowerCase();let shown=0;
    $$('.inventory-list .item-row').forEach(row=>{const yes=!q||row.dataset.itemName.includes(q);row.hidden=!yes;if(yes)shown++;});
    const count=$('#inventory-result-count');if(count)count.textContent=`${shown} shown · ${player.inventory.length} total`;
  }
  document.addEventListener('input',e=>{if(e.target?.id==='inventory-search'){inventorySearch=e.target.value;applyInventorySearch();}});
  document.addEventListener('change',e=>{
    if(e.target?.id==='inventory-filter'){inventoryFilter=e.target.value;render();}
    if(e.target?.id==='inventory-sort'){inventorySort=e.target.value;render();}
    if(e.target?.id==='music-volume'){app.settings.musicVolume=Number(e.target.value);setMusicVolume(app.settings.musicVolume);saveApp();}
  });

  // ---------------------------------------------------------------------------
  // A map that reveals details before travel. Selection is not confirmation.
  // ---------------------------------------------------------------------------
  let selectedTravelRegion = player?.currentZone || 'greyfen';
  function regionOpen(id){const z=ZONES[id];const i=WORLD_REGIONS.indexOf(id);return !!z&&player.level>=z.min&&i<=Math.max(1,Math.floor(player.level/5)+1);}
  function travelDuration(from,to){const dist=Math.max(1,Math.abs(WORLD_REGIONS.indexOf(from)-WORLD_REGIONS.indexOf(to)));let s=6+dist*5;if(player.mountTier)s=Math.ceil(s*.62);if((player.waystones||[]).includes(from)&&(player.waystones||[]).includes(to))s=3;return Math.max(3,s);}
  function pixelMapArt(){
    return `<svg class="pixel-world-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">
      <defs><pattern id="coc-pixel-water" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#17252a"/><rect width="2" height="1" x="1" y="2" fill="#2c4142"/></pattern><pattern id="coc-pixel-moor" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#34382a"/><rect width="2" height="2" x="1" y="1" fill="#596044"/><rect width="1" height="2" x="4" y="3" fill="#202b27"/></pattern><pattern id="coc-pixel-ash" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#39302e"/><rect width="2" height="1" x="2" y="3" fill="#756157"/></pattern></defs>
      <rect width="100" height="100" fill="url(#coc-pixel-water)"/>
      <path d="M0 32h7v-8h8v-5h11v6h8v-4h11v7h8v-5h9v8h9v-6h10v8h8v-6h10v12h-6v7h-9v7h8v8h-9v8h-8v8h-9v-8h-9v7h-9v-6h-9v9h-9v-8h-9v-6h-9v-9H0z" fill="url(#coc-pixel-moor)"/>
      <path d="M3 51h7v-5h6v-7h6v5h7v8h5v7h7v-5h5v-7h8v6h7v7h7v-5h6v-8h9v8h7v8h-8v6h-8v7h-8v-4h-8v5h-8v-7h-7v-4h-7v-8h-8v4h-7v-8h-8z" fill="url(#coc-pixel-ash)" opacity=".68"/>
      <path d="M7 52h5v-5h6v-5h5v7h6v6h6v7h6v-5h5v-7h6v5h6v8h7v-5h5v-8h6v7h6v7h-7v6h-7v5h-6v-4h-7v5h-7v-6h-6v-4h-7v-7h-6v3h-6v-6h-6z" fill="#4a4c36" opacity=".45"/>
      <path d="M8 52h7l8-22 15 36 17-23 11-6 14-19 13 45" fill="none" stroke="#b58b57" stroke-width="1.2" stroke-dasharray="2 1"/>
      <g fill="#c4a271" opacity=".85"><rect x="13" y="45" width="2" height="2"/><rect x="31" y="59" width="2" height="2"/><rect x="58" y="37" width="2" height="2"/><rect x="76" y="19" width="2" height="2"/><rect x="87" y="62" width="2" height="2"/><rect x="67" y="78" width="2" height="2"/><rect x="44" y="15" width="2" height="2"/></g>
      <g fill="#d2c4a4" opacity=".55"><rect x="4" y="10" width="1" height="1"/><rect x="23" y="11" width="1" height="1"/><rect x="61" y="11" width="1" height="1"/><rect x="96" y="14" width="1" height="1"/><rect x="94" y="89" width="1" height="1"/><rect x="20" y="92" width="1" height="1"/><rect x="55" y="89" width="1" height="1"/></g>
    </svg>`;
  }
  window.renderTravel=function(){
    const t=player.travel;const visited=new Set(player.statsRecord.zonesVisited||[]);const current=ZONES[player.currentZone];
    if(!WORLD_POINTS[selectedTravelRegion])selectedTravelRegion=player.currentZone;
    const nodes=WORLD_REGIONS.map(id=>{
      const [x,y]=WORLD_POINTS[id],z=ZONES[id],open=regionOpen(id),seen=visited.has(id),now=id===player.currentZone;
      const selected=id===selectedTravelRegion;
      return `<button class="map-node pixel-map-node ${open?'revealed':'fogged'} ${seen?'visited':''} ${now?'current':''} ${selected?'selected':''}" style="left:${x}%;top:${y}%" data-region-select="${id}" aria-label="${open?z.name:'Unmapped region'}"><span class="map-node-symbol">${open?z.symbol:'?'}</span><strong>${open?escapeText(z.name):'Unmapped Reach'}</strong><small>${open?`LV ${z.min}–${z.max}`:'FOG'}</small></button>`;
    }).join('');
    const map=`<div class="panel"><div class="panel-header"><div class="panel-title">THE MARCHES · WORLD SURVEY</div><span class="panel-kicker">${visited.size} / ${WORLD_REGIONS.length} regions visited</span></div><div class="panel-body"><div class="pixel-world-map">${pixelMapArt()}<svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M8 52L22 30L38 66L55 43L70 18L84 63L65 79L42 15L92 34"/></svg>${nodes}<div class="map-coord-label map-north">NORTH · THE OLD STAR ROAD</div><div class="map-coord-label map-south">SOUTH · THE ASHEN LINE</div></div><div class="map-legend"><span><i class="legend-dot current"></i> Current</span><span><i class="legend-dot visited"></i> Visited</span><span><i class="legend-dot fog"></i> Uncharted</span></div></div></div>`;
    const z=ZONES[selectedTravelRegion];
    const open=regionOpen(selectedTravelRegion);const connected=(WORLD_LINKS[player.currentZone]||[]).includes(selectedTravelRegion);const same=selectedTravelRegion===player.currentZone;
    const canStart=open&&connected&&!same&&!t&&!player.combat;
    const preview=open?`<div class="region-preview-art">${pixelSprite(z.enemies[0]?.type?.includes('BEAST')?'beast':z.boss?'knight':'ghost','region-preview-sprite')}<div><div class="eyebrow">REGION FIELD DOSSIER</div><h2>${escapeText(z.name)}</h2><p>${escapeText(z.description)}</p></div></div><div class="region-preview-stats"><div><strong>LEVEL ${z.min}–${z.max}</strong><span>RECOMMENDED</span></div><div><strong>${z.enemies.length+1}</strong><span>KNOWN THREATS</span></div><div><strong>${visited.has(selectedTravelRegion)?'VISITED':'UNDISCOVERED'}</strong><span>CHRONICLE</span></div><div><strong>${travelDuration(player.currentZone,selectedTravelRegion)}s</strong><span>ESTIMATED ROAD</span></div></div><div class="region-threat-preview"><div class="panel-kicker">KNOWN THREATS</div>${z.enemies.map(e=>`<div><span>${escapeText(e.name)}</span><small>${escapeText(e.type)}</small></div>`).join('')}<div class="guardian-preview"><span>♛ ${escapeText(z.boss.name)}</span><small>REGIONAL GUARDIAN</small></div></div>`:
      `<div class="fog-preview"><div class="fog-preview-mark">?</div><div><div class="eyebrow">UNMAPPED REACH</div><h2>The fog has not lifted.</h2><p>This place is still beyond the reach of your current chronicle. Continue along the known road and grow stronger; its name and dangers will become clear in time.</p><strong>REQUIRES LEVEL ${z?.min||'?'}</strong></div></div>`;
    const button=t?`<div class="journey-state"><strong>Journey underway</strong><p>Travelling to ${escapeText(ZONES[t.to].name)}. The countdown continues while the game is open.</p><div class="travel-progress"><div id="travel-progress-fill" style="width:${100-t.remaining/t.total*100}%"></div></div><div id="travel-countdown">${Math.ceil(t.remaining)} seconds remaining</div></div>`:
      `<div class="button-row journey-actions"><span class="small-text muted">${same?'You are already here.':!open?`Reach level ${z?.min||'?'} to reveal this route.`:!connected?'Travel through an adjacent region first.':player.combat?'Retreat from combat before travelling.':`Journey time: ${travelDuration(player.currentZone,selectedTravelRegion)} seconds.`}</span><button class="button" data-travel="${escapeText(selectedTravelRegion)}" ${canStart?'':'disabled'}>${same?'Current Region':canStart?'Begin Journey':'Route Unavailable'}</button></div>`;
    const detail=`<div class="panel region-detail-panel"><div class="panel-header"><div class="panel-title">DESTINATION DETAILS</div><span class="panel-kicker">Select a map marker to inspect</span></div><div class="panel-body">${preview}${button}</div></div>`;
    const currentPanel=`<div class="current-route-strip"><span class="current-route-icon">⌖</span><div><strong>Current location · ${escapeText(current.name)}</strong><small>Recommended level ${current.min}–${current.max} · ${visited.size} known regions visited</small></div><button class="button small secondary" data-region-select="${player.currentZone}">View current region</button></div>`;
    return `<div class="travel-intro"><div class="eyebrow">A MAP IS NOT A PROMISE</div><h2>Choose the next road.</h2><p>Inspect a region first. A journey begins only when you press <b>Begin Journey</b>.</p></div><div class="travel-layout">${map}${detail}</div>${currentPanel}<div class="mount-progress-panel"><div><strong>${player.mountTier?'Marcher’s Horse':'On foot'}</strong><p>${player.mountTier?'Your mount shortens ordinary journeys by 38%.':'A mount can be purchased at a waystation. Waystones make familiar routes nearly instant.'}</p></div>${player.mountTier?'<span class="tag">MOUNT OWNED</span>':`<button class="button small secondary" data-action="buy-mount" ${player.gold<150?'disabled':''}>Buy Marcher’s Horse · 150 gold</button>`}</div>`;
  };

  // Bestiary now lists the actual, enemy-specific gear the roll can award.
  window.inspectEnemy=function(name){
    const match=Object.entries(ZONES).flatMap(([zoneId,z])=>[...z.enemies,{...z.boss,boss:true}].map(e=>({...e,zoneId}))).find(e=>e.name===name);
    if(!match)return;
    const boss=!!match.boss;const table=enemyDropTable(match.name,boss);const record=player.bestiary?.[match.name]||{seen:0,kills:0};
    const isK2=/sablecrossing|gallowsreach|mourningcourt|sundervale|blackconcord|lastdawn/.test(match.zoneId);
    const icoHtml=(slot,rarity,label)=>typeof window.v93IconMarkup==='function'?`<span class="v91-ico" data-v93-svg="1">${window.v93IconMarkup(window.v93KeyForItem({slot,rarity,name:label},label,''))}</span>`:pixelItemIcon(slot,rarity);
    const items=table.map(entry=>{
      const found=!!player.itemFinds?.[entry.name];
      const shownRarity=isK2?({epic:'legendary',mythic:'mythical'}[entry.rarity]||entry.rarity):({epic:'rare',legendary:'rare',mythic:'rare',mythical:'rare'}[entry.rarity]||entry.rarity);
      return `<div class="codex-drop-row ${found?'found':'unfound'}" data-r="${shownRarity}"><div class="codex-drop-icon">${icoHtml(entry.slot,shownRarity,entry.name)}</div><div class="codex-drop-copy"><strong class="rarity-${shownRarity}">${escapeText(entry.name)}</strong><small>${escapeText(SLOT_LABELS[entry.slot])} · ${shownRarity.toUpperCase()}</small></div><div class="codex-drop-rate">${entry.chance.toFixed(1)}%<small>${found?`FOUND ×${player.itemFinds[entry.name]}`:'NOT FOUND'}</small></div></div>`;
    }).join('');
    const sealFound=!!player.itemFinds?.['Namewright’s Seal'];
    const specialDrop=`<div class="codex-drop-row ${sealFound?'found':'unfound'}" data-r="legendary"><div class="codex-drop-icon">${icoHtml('consumable','legendary','Namewright’s Seal')}</div><div class="codex-drop-copy"><strong class="rarity-legendary">Namewright’s Seal</strong><small>Utility · LEGENDARY · only rolls when enemy level is 10+</small></div><div class="codex-drop-rate">0.18%<small>${sealFound?`FOUND ×${player.itemFinds['Namewright’s Seal']}`:'NOT FOUND'}</small></div></div>`;
    const chance=boss?'100% total equipment chance':'66% total equipment chance';
    const foeIco=typeof window.v93IconMarkup==='function'?`<span class="v91-ico" style="width:68px;height:68px;border:2px solid var(--red)" data-v93-svg="1">${window.v93IconMarkup(window.v93KeyForCombatant(true,match.name))}</span>`:pixelSprite(spriteKind(match),'codex-enemy-sprite');
    $('#modal').innerHTML=`<div class="eyebrow">FIELD BESTIARY · ${escapeText(match.type)}</div><div class="codex-enemy-head">${foeIco}<div><h2>${escapeText(match.name)}</h2><p class="modal-intro">${escapeText(match.desc)}</p></div></div><div class="kv-grid"><div class="kv"><div class="kv-label">Sighted</div><div class="kv-value">${record.seen||0}</div></div><div class="kv"><div class="kv-label">Defeated</div><div class="kv-value">${record.kills||0}</div></div><div class="kv"><div class="kv-label">Region</div><div class="kv-value">${escapeText(ZONES[match.zoneId].name)}</div></div><div class="kv"><div class="kv-label">Threat</div><div class="kv-value">${ZONES[match.zoneId].min}–${ZONES[match.zoneId].max}</div></div></div><div class="divider"></div><div class="codex-loot-heading"><div class="panel-kicker">KNOWN EQUIPMENT DROPS</div><span class="tag">${chance}</span></div><p class="small-text muted">Each listed percentage is the chance of that specific item dropping from one victory. Items not yet found remain recorded here, so you can decide whether a hunt is worth repeating.</p><div class="codex-drop-list">${items}${specialDrop}</div><div class="notice">The catalogue is enemy-specific. Guardian tables always award one listed equipment piece; ordinary enemies have a 34% chance to leave none. The Namewright’s Seal is a separate, additional 0.18% roll when the enemy is level 10 or higher.</div><div class="modal-footer"><button class="button" id="close-bestiary-v030">Close</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');$('#close-bestiary-v030').onclick=()=>$('#modal-backdrop').classList.add('hidden');
  };

  // Combat layout: one set of encounter controls, visible bars, battle history, and action clock.
  function healthBar(label,value,max,kind){const pct=Math.max(0,Math.min(100,(max?value/max*100:0)));return `<div class="vital-bar-row"><div><span>${label}</span><strong>${fmt(value)} / ${fmt(max)}</strong></div><div class="vital-track ${kind}"><i style="width:${pct}%"></i></div></div>`;}
  function recentCombatHtml(){
    const rows=(player.combatArchive||[]).slice(0,18);
    return `<details class="combat-archive"><summary>Field log archive · ${player.combatArchive?.length||0} recorded entries</summary><div class="archive-lines">${rows.map(r=>`<p class="${escapeText(r.cls||'')}"><time>${new Date(r.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time><strong>${escapeText(r.enemy||'Field')}</strong> ${escapeText(r.text)}</p>`).join('')||'<p>No previous field records yet.</p>'}</div><button class="button small secondary" data-open-combat-archive>Open full field archive</button></details>`;
  }
  window.renderHuntExpanded=function(){
    const z=ZONES[player.currentZone],c=player.combat,d=derived();
    const threats=z.enemies.map(e=>{const seen=player.bestiary?.[e.name];return `<button class="enemy-list-item enemy-inspect" data-inspect-enemy="${escapeText(e.name)}"><span>${escapeText(e.name)}</span><span>${seen?`${seen.kills||0} defeated`:'Undiscovered drop table'}</span></button>`;}).join('');
    const bossRecord=player.bestiary?.[z.boss.name];
    const skills=(window.allSkills?window.allSkills():[]).filter(s=>s.type==='Active'&&player.unlockedSkills.includes(s.id)).map(s=>{const cd=c?.cooldowns?.[s.id]||0;const disabled=!c||c.phase!=='ready'||cd>0||player.mana<(s.mana||0);return `<button class="button skill-combat-button" data-skill="${s.id}" ${disabled?'disabled':''} title="${escapeText(s.desc)}"><strong>${s.icon} ${escapeText(s.name)}</strong><small>${s.mana||0} MANA · ${cd?`RECOVERY ${cd}`:'READY'}</small></button>`;}).join('');
    const result=player.lastCombatResult?`<div class="combat-result ${player.lastCombatResult.type}"><strong>${escapeText(player.lastCombatResult.title)}</strong><span>${escapeText(player.lastCombatResult.text)}</span><button class="text-link" data-action="dismiss-result">Dismiss</button></div>`:'';
    const combat=c?`<div class="combat-layout"><div class="panel battle-scene ${c.phase==='player'?'action-player':c.phase==='enemy'?'action-enemy':''}"><div class="battle-topline"><span>${escapeText(z.name)}</span><span>${c.enemy.boss?'REGIONAL GUARDIAN':'HOSTILE CONTACT'} · ROUND ${c.round+1}</span></div><div class="pixel-battle-stage"><div class="combatant hero-combatant ${c.phase==='player'?'sprite-swing':''}">${pixelSprite('hero','battle-sprite')}<span>${escapeText(player.name)}</span><small>YOU</small></div><div class="battle-divider-mark">VS</div><div class="combatant enemy-combatant ${c.phase==='player'?'sprite-hit':c.phase==='enemy'?'sprite-lunge':''}">${pixelSprite(spriteKind(c.enemy),'battle-sprite')}<span>${escapeText(c.enemy.name)}</span><small>${escapeText(c.enemy.type)}</small></div><div class="battle-impact">${c.phase==='player'?'STRIKE IN MOTION':c.phase==='enemy'?'INCOMING ATTACK':'AWAITING COMMAND'}</div></div><div class="enemy-subtitle">LEVEL ${c.enemy.level} · <button class="text-link" data-inspect-enemy="${escapeText(c.enemy.name)}">Inspect enemy & exact drops</button></div>${healthBar('ENEMY VITALITY',c.enemy.hp,c.enemy.maxHp,'hp')}<div id="combat-action-clock" class="combat-action-clock"><div class="clock-label"><span id="combat-clock-label">${c.phase==='enemy'?'Enemy action':'Action ready'}</span><strong id="combat-clock-seconds"></strong></div><div class="clock-track"><i id="combat-clock-fill" style="width:0%"></i></div></div><div class="divider"></div><div class="player-vitals">${healthBar('YOUR HEALTH',player.hp,d.maxHp,'hp')}${healthBar('YOUR MANA',player.mana,d.maxMana,'mana')}</div><div class="combat-command-heading">BASIC COMMANDS</div><div class="combat-actions"><button class="button" data-action="attack" ${c.phase!=='ready'?'disabled':''}>Basic attack</button><button class="button secondary" data-action="guard" ${c.phase!=='ready'?'disabled':''}>Guard</button><button class="button secondary" data-action="potion" ${c.phase!=='ready'||!player.potions?'disabled':''}>Draught (${player.potions})</button><button class="button ghost" data-action="retreat">Retreat</button></div><div class="combat-command-heading">TECHNIQUES &amp; SPELLS</div><div class="combat-skill-grid">${skills||'<p class="small-text muted">No active techniques learned.</p>'}</div><div class="auto-row"><div class="toggle-label"><span class="toggle ${player.autoCombat?'on':''}" data-action="toggle-auto" role="switch" aria-checked="${!!player.autoCombat}"></span>Optional auto-combat</div><span class="tag">${!c.phase||c.phase==='ready'?'YOUR TURN':c.phase.toUpperCase()}</span></div></div><div class="panel"><div class="panel-header"><div class="panel-title">CURRENT ENCOUNTER</div><span class="panel-kicker">Live field record</span></div><div class="panel-body"><div class="battle-log">${(c.log||[]).map(l=>`<p class="${escapeText(l.cls||'')}">${escapeText(l.text)}</p>`).join('')}</div><div class="small-text muted" style="margin-top:9px">Commands resolve over time. Your action is shown before the enemy responds.</div></div></div></div>`:
      `<div class="panel encounter-ready"><div class="panel-body"><div class="encounter-ready-art">${pixelSprite(spriteKind(z.enemies[0]),'idle-sprite')}</div><div class="eyebrow">FIELD QUIET</div><h2>No one has stepped onto the road yet.</h2><p>Choose when to make contact. Study the regional threats first, then begin an encounter or challenge the guardian once it has been drawn out.</p><div class="button-row"><button class="button" data-action="encounter" ${player.travel?'disabled':''}>Seek an encounter</button><button class="button secondary" data-action="boss" ${(player.statsRecord.killsByZone?.[player.currentZone]||0)<5||player.travel?'disabled':''}>Challenge guardian</button></div></div></div>`;
    const restCost=Math.max(10,player.level*8);const resting=window.__cocResting===true;
    const restPanel=`<div class="panel waystation-panel"><div class="panel-header"><div class="panel-title">WAYSTATION</div><span class="panel-kicker">Rest and resupply</span></div><div class="panel-body"><p>A clean fire, a roof without holes, and two hours without watching the treeline. The Marches rarely offer more.</p><div class="button-row"><button class="button secondary" data-action="rest" ${c||player.travel||player.gold<restCost||resting?'disabled':''}>${resting?'Resting…':`Rest · ${restCost} gold`}</button><button class="button secondary" data-action="buy-potion" ${c||player.travel||resting||player.gold<25?'disabled':''}>Buy Draught · 25 gold</button></div>${resting?'<div class="rest-progress-track"><i id="rest-progress-fill"></i></div><small id="rest-progress-copy">Taking a moment to recover…</small>':''}<div class="small-text muted">Supplies: ${player.potions} draught(s) · A rest restores health, mana, and one death wound.</div></div></div>`;
    const enemyRows=`${threats}<button class="enemy-list-item enemy-inspect boss-entry" data-inspect-enemy="${escapeText(z.boss.name)}"><span>♛ ${escapeText(z.boss.name)}</span><span>${bossRecord?`${bossRecord.kills||0} defeated`:'Guardian'}</span></button>`;
    return `${result}<div class="hunt-header-strip"><div><div class="eyebrow">THE GLOAM MARCHES</div><h2>${escapeText(z.name)}</h2><p>${escapeText(z.description)}</p></div><div class="hunt-level-tag">LEVEL ${player.level}<small>YOUR CHRONICLE</small></div></div><div class="hunt-vital-strip">${healthBar('HEALTH',player.hp,d.maxHp,'hp')}${healthBar('MANA',player.mana,d.maxMana,'mana')}<div class="hunt-stat-mini"><span>ATK <b>${fmt(d.attack)}</b></span><span>DEF <b>${fmt(d.defense)}</b></span><span>CRIT <b>${d.crit.toFixed(1)}%</b></span></div></div><div class="grid two hunt-upper-grid">${restPanel}<div class="panel region-field-panel"><div class="panel-header"><div class="panel-title">REGIONAL FIELD NOTES</div><span class="panel-kicker">${player.statsRecord.killsByZone?.[player.currentZone]||0} kills recorded</span></div><div class="panel-body"><div class="enemy-list">${enemyRows}</div><p class="small-text muted">Select a threat to inspect its full enemy-specific drop catalogue.</p></div></div></div><div class="section-heading"><h2>ENCOUNTER</h2><span>${c?'Combat in progress':'Choose your next action'}</span></div>${combat}${recentCombatHtml()}`;
  };

  // Quests: keep all original chapters and make the expanded route visible.
  window.renderQuests=function(){
    const quests=[
      ['road','Roadside Silence','Greyfen Road',5,player.quests.road||0,'Thin the scavengers along the old trade road.'],
      ['bell','The Bell at Greyfen','Greyfen Road',1,player.quests.bell?1:0,'Draw out and defeat the Bell-Riven Knight.'],
      ['chapel','A Choir Beneath the Water','Drowned Chapel',7,player.statsRecord.killsByZone.chapel||0,'Find out why the chapel congregation never stopped singing.'],
      ['blackroot','The Thing Under the Trees','Blackroot Hollow',8,player.statsRecord.killsByZone.blackroot||0,'Follow the roots down to the shape the forest is holding.'],
      ['cinderwatch','Orders Written in Glass','Cinderwatch Ruins',8,player.statsRecord.killsByZone.cinderwatch||0,'Find the officer who ordered the fortress burned from within.'],
      ['basilica','The Saint Who Would Not Burn','Ashen Basilica',10,player.statsRecord.killsByZone.basilica||0,'Recover the record the first martyr was asked to protect.'],
      ['crownfall','A Throne With No Kingdom','Crownfall Keep',11,player.statsRecord.killsByZone.crownfall||0,'Find what still issues orders from the royal seat.'],
      ['hollowglass','A Face in the Basin','Hollowglass Expanse',10,player.statsRecord.killsByZone.hollowglass||0,'Trace the reflections that outlived the city.'],
      ['observatory','What the Sea Was Watching','The Drowned Observatory',11,player.statsRecord.killsByZone.observatory||0,'Follow the star charts below the old observatory.'],
      ['meridian','The Last Line','Ashen Meridian',12,player.statsRecord.killsByZone.meridian||0,'Reach the red line and confront the last witness.']
    ];
    const entries=quests.map(([id,title,zone,goal,progress,desc],i)=>{
      const z=Object.values(ZONES).find(v=>v.name===zone);const zoneId=Object.keys(ZONES).find(k=>ZONES[k]===z);const open=regionOpen(zoneId);const done=player.completedQuests.includes(id);const active=!done&&open&&player.currentZone===zoneId;
      return `<div class="ledger-quest ${done?'complete':''} ${active?'active':''} ${!open?'locked':''}"><div class="ledger-index">${done?'✓':String(i+1).padStart(2,'0')}</div><div class="ledger-copy"><div class="panel-kicker">MAIN CHRONICLE · ${escapeText(zone)}</div><strong>${escapeText(title)}</strong><p>${escapeText(desc)}</p>${!open?`<small class="quest-lock">REQUIRES LEVEL ${z?.min||'?'}</small>`:`<div class="quest-meter"><div style="width:${Math.min(100,progress/goal*100)}%"></div></div><small>${progress} / ${goal} ${id==='bell'?'milestone':'regional defeats'}</small>`}</div><div class="ledger-status">${done?'<span class="tag">COMPLETE</span>':!open?'<span class="tag fogged-tag">FOGGED</span>':active?'<span class="tag active-tag">ACTIVE HERE</span>':'<span class="tag">PENDING</span>'}</div></div>`;
    }).join('');
    const done=quests.filter(q=>player.completedQuests.includes(q[0])).length;
    return `<div class="quest-banner"><div class="hero-overline">THE MAIN CHRONICLE</div><div class="hero-title">A road made of unfinished business.</div><p>The story does not demand your attention, but the ledger remembers where you left it. Each region has a chapter, and each chapter has a reason to keep going.</p><div class="quest-banner-meta"><span class="tag">${done} / ${quests.length} CHAPTERS COMPLETE</span><span class="tag">CURRENT · ${escapeText(ZONES[player.currentZone].name)}</span></div></div><div class="section-heading"><h2>MAIN STORYLINE</h2><span>Ten regional chapters mapped</span></div><div class="quest-ledger">${entries}</div><div class="panel" style="margin-top:16px"><div class="panel-header"><div class="panel-title">FIELD CONTRACTS</div><span class="panel-kicker">Repeatable goals</span></div><div class="panel-body"><div class="quest-row"><div><div class="quest-name">The Long Hunt</div><div class="quest-desc">Defeat 100 enemies across the Marches.</div></div><span class="quest-progress">${Math.min(100,player.statsRecord.enemiesSlain)}/100</span></div><div class="quest-row"><div><div class="quest-name">The Warden’s Due</div><div class="quest-desc">Claim Gloam Marks by defeating regional guardians.</div></div><span class="quest-progress">${fmt(player.marks)} marks</span></div><div class="quest-row"><div><div class="quest-name">A Collector’s Eye</div><div class="quest-desc">Find equipment from as many enemy tables as you can.</div></div><span class="quest-progress">${Object.keys(player.itemFinds||{}).length} unique items</span></div></div></div>`;
  };

  // Settings: palette, scaling, synthesized score toggle, and music volume.
  const priorOpenSettings=window.openSettings;
  window.openSettings=function(){
    priorOpenSettings();
    const modal=$('#modal');const footer=$('#modal .modal-footer');if(!modal||!footer)return;
    const musicBlock=`<div class="divider"></div><div class="panel-title settings-section-title">SOUNDTRACK & PRESENTATION</div>
      <div class="settings-row"><div><div class="settings-name">Background score</div><div class="settings-desc">Four local orchestral-style arrangements; no network audio is loaded.</div></div><button class="button small secondary" id="music-toggle-v030">${app.settings.musicEnabled?'ON':'OFF'}</button></div>
      <div class="settings-row volume-row"><div><div class="settings-name">Music volume</div><div class="settings-desc">Adjust the soundtrack independently of combat effects.</div></div><input id="music-volume" type="range" min="0" max="1" step="0.01" value="${app.settings.musicVolume}"><strong id="music-volume-label">${Math.round(app.settings.musicVolume*100)}%</strong></div>
      <div class="pixel-presentation-note"><span class="pixel-swatch"></span><div><strong>Pixel Chronicle presentation</strong><p>Pixel sprites, stepped panels, tile-like map art, and combat motion are enabled for this release.</p></div></div>`;
    footer.insertAdjacentHTML('beforebegin',musicBlock);
    $('#music-toggle-v030').onclick=()=>{app.settings.musicEnabled=!app.settings.musicEnabled;saveApp();if(app.settings.musicEnabled)startMusic();else stopMusic();window.openSettings();};
    $('#music-volume').oninput=e=>{$('#music-volume-label').textContent=`${Math.round(Number(e.target.value)*100)}%`;};
    $('#music-volume').onchange=e=>{app.settings.musicVolume=Number(e.target.value);setMusicVolume(app.settings.musicVolume);saveApp();};
  };

  // ---------------------------------------------------------------------------
  // Original, generated fantasy/chiptune score. Starts only after user gesture.
  // ---------------------------------------------------------------------------
  let musicContext=null,musicMaster=null,musicTimer=null,musicStep=0;
  const melody=[62,65,69,72,69,65,67,65,62,65,70,74,72,69,65,67,62,65,69,77,74,69,67,65,60,64,67,72,69,67,64,62];
  const bass=[38,38,41,41,34,34,36,36];
  function midiFreq(m){return 440*Math.pow(2,(m-69)/12);}
  function getMusic(){
    if(musicContext)return musicContext;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    musicContext=new AC();musicMaster=musicContext.createGain();musicMaster.gain.value=0;musicMaster.connect(musicContext.destination);window.__cocMusicContext=musicContext;
    return musicContext;
  }
  function note(freq,duration,type='triangle',gain=.035,delay=0){
    if(!musicContext||!musicMaster)return;
    const t=musicContext.currentTime+delay;const osc=musicContext.createOscillator(),amp=musicContext.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,t);amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(gain,t+.018);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(amp);amp.connect(musicMaster);osc.start(t);osc.stop(t+duration+.03);
  }
  function musicTick(){
    if(!musicContext||musicContext.state!=='running')return;
    const step=musicStep%32;const m=melody[step];
    if(step%2===0)note(midiFreq(m),.32,'triangle',.035);
    if(step%4===0)note(midiFreq(bass[Math.floor(step/4)%bass.length]),.65,'square',.018);
    if(step%8===0){const chords=[[50,53,57],[46,50,53],[48,52,55],[45,48,52]];const ch=chords[Math.floor(step/8)%4];ch.forEach((n,i)=>note(midiFreq(n+12),1.7,'sine',.009,i*.018));}
    if(step%8===4)note(midiFreq(m+12),.42,'sine',.016);
    musicStep++;
  }
  function setMusicVolume(v){if(musicMaster&&musicContext){musicMaster.gain.cancelScheduledValues(musicContext.currentTime);musicMaster.gain.setTargetAtTime(Math.max(0,Math.min(1,Number(v)||0))*.72,musicContext.currentTime,.08);}}
  function startMusic(){
    if(!app.settings.musicEnabled)return;
    const ctx=getMusic();if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    setMusicVolume(app.settings.musicVolume);
    if(!musicTimer){musicStep=0;musicTimer=setInterval(musicTick,245);}
  }
  function stopMusic(){
    if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
    if(musicMaster&&musicContext){musicMaster.gain.setTargetAtTime(0,musicContext.currentTime,.18);}
  }
  // v0.4.0 replaces this short prototype cue with local scene-based OGG tracks.

  // ---------------------------------------------------------------------------
  // Timed resting: the player sees recovery happening instead of an instant heal.
  // ---------------------------------------------------------------------------
  let restBusy=false,restStarted=0,restDuration=2500,restInterval=null;
  window.startTimedRest=function(){
    if(restBusy||player.combat||player.travel)return;
    const cost=Math.max(10,player.level*8);if(player.gold<cost){toast(`A proper rest costs ${cost} gold.`,'bad');return;}
    restBusy=true;window.__cocResting=true;restStarted=Date.now();render();
    if(restInterval)clearInterval(restInterval);
    restInterval=setInterval(()=>{
      const elapsed=Date.now()-restStarted;const pct=Math.min(100,elapsed/restDuration*100);
      const fill=$('#rest-progress-fill');if(fill)fill.style.width=`${pct}%`;
      const copy=$('#rest-progress-copy');if(copy)copy.textContent=`Resting · ${Math.ceil((restDuration-elapsed)/1000)} second(s) remaining`;
      if(pct>=100){clearInterval(restInterval);restInterval=null;restBusy=false;window.__cocResting=false;window.completeRestNow?.();}
    },80);
  };

  // Combat action countdown follows the actual player/enemy phase changes.
  let combatClockTimer=null,combatClockPhase='',combatClockStart=0,combatClockLength=0;
  function combatDuration(phase){
    const setting=app.settings.combatTempo||'measured';
    const d={quick:{player:850,enemy:700},measured:{player:2200,enemy:1800},cinematic:{player:3000,enemy:2400}}[setting]||{player:2200,enemy:1800};
    return d[phase]||2000;
  }
  function startCombatClock(phase){
    if(!['player','enemy'].includes(phase)||phase===combatClockPhase)return;
    combatClockPhase=phase;combatClockStart=Date.now();combatClockLength=combatDuration(phase);
    const label=$('#combat-clock-label');if(label)label.textContent=phase==='player'?'Your action is resolving':'Enemy response';
    const fill=$('#combat-clock-fill');if(fill)fill.style.width='0%';
    if(combatClockTimer)clearInterval(combatClockTimer);
    combatClockTimer=setInterval(()=>{
      const elapsed=Date.now()-combatClockStart;const pct=Math.min(100,elapsed/combatClockLength*100);
      const f=$('#combat-clock-fill');if(f)f.style.width=`${pct}%`;
      const s=$('#combat-clock-seconds');if(s)s.textContent=`${Math.max(0,Math.ceil((combatClockLength-elapsed)/1000))}s`;
      if(pct>=100){clearInterval(combatClockTimer);combatClockTimer=null;}
    },50);
  }
  const battleObserver=new MutationObserver(()=>{
    const scene=$('.battle-scene');if(!scene){combatClockPhase='';if(combatClockTimer)clearInterval(combatClockTimer);combatClockTimer=null;return;}
    if(scene.classList.contains('action-player'))startCombatClock('player');
    else if(scene.classList.contains('action-enemy'))startCombatClock('enemy');
    else {combatClockPhase='';if(combatClockTimer)clearInterval(combatClockTimer);combatClockTimer=null;}
  });
  const viewRoot=$('#view-root');if(viewRoot)battleObserver.observe(viewRoot,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

  // ---------------------------------------------------------------------------
  // First-run guided tutorial: actual controls, a dimmed world, and a spotlight.
  // ---------------------------------------------------------------------------
  const TUTORIAL_STEPS=[
    {selector:'.nav-button[data-tab="hunt"]',title:'First stop: the Hunt',body:'The Hunt is where encounters begin. Click the highlighted tab to open the field and see the threats in your current region.',tip:'Open Hunt'},
    {selector:'#view-root [data-action="encounter"]',title:'Choose when to engage',body:'The road does not start a fight on its own. Click Seek an encounter to bring a hostile into the field.',tip:'Seek an encounter'},
    {selector:'#view-root [data-action="attack"]',title:'Take your first turn',body:'Basic attacks cost no mana. Class techniques are separate commands and have their own costs and cooldowns. Click Basic attack to resolve a turn.',tip:'Use Basic attack'},
    {selector:'.nav-button[data-tab="character"]',title:'Shape your character',body:'Your Character page holds your attributes and derived combat profile. Attribute points arrive as you level; spend them beside the stat they improve.',tip:'Open Character'},
    {selector:'.nav-button[data-tab="inventory"]',title:'Keep what the road gives you',body:'Inventory compares equipment, shows every slot, and lets you sort a growing collection. An item can be useful even before you can equip it.',tip:'Open Inventory'},
    {selector:'.nav-button[data-tab="skills"]',title:'Learn the discipline',body:'The Grimoire separates active techniques from passives. When a node glows and says READY TO LEARN, you have both the level and points required.',tip:'Open Skill Grimoire'},
    {selector:'.nav-button[data-tab="travel"]',title:'Choose the next region',body:'Travel is a map, not a teleport menu. Select a marker to inspect the destination, then choose Begin Journey when you are ready.',tip:'Open Travel'},
    {selector:'.nav-button[data-tab="quests"]',title:'Keep the story in view',body:'The Quest Ledger records the main chapters and what each region asks of you. The lore is optional, but the objectives remain here.',tip:'Open Quest Ledger'},
    {selector:'.nav-button[data-tab="records"]',title:'Your deeds are kept',body:'Records tracks the things that make this chronicle yours: achievements, lifetime statistics, and the history of your time in the Marches.',tip:'Open Records'}
  ].filter(s=>!/data-tab="(quests|records|skills|travel)"/.test(s.selector));
  let tutorialIndex=0,tutorialTarget=null,tutorialLastScrolled=-1;
  function buildTutorialOverlay(){
    if($('#coc-tutorial-backdrop'))return;
    document.body.insertAdjacentHTML('beforeend',`<div id="coc-tutorial-backdrop" class="coc-tutorial-backdrop"></div><div id="coc-tutorial-spotlight" class="coc-tutorial-spotlight"></div><section id="coc-tutorial-card" class="coc-tutorial-card" role="dialog" aria-live="polite"><div class="tutorial-card-top"><span id="coc-tutorial-counter">ROAD GUIDE</span><button id="coc-tutorial-close" aria-label="Close guide">×</button></div><h2 id="coc-tutorial-title"></h2><p id="coc-tutorial-body"></p><div class="tutorial-card-bottom"><span id="coc-tutorial-tip"></span><button id="coc-tutorial-skip" class="button small secondary">Skip guide</button></div></section>`);
    $('#coc-tutorial-close').onclick=finishTutorial;$('#coc-tutorial-skip').onclick=finishTutorial;
  }
  function clearTutorialTarget(){if(tutorialTarget)tutorialTarget.classList.remove('tutorial-target-raised');tutorialTarget=null;}
  function positionTutorialSpotlight(target){
    const spot=$('#coc-tutorial-spotlight');
    if(!spot||!target)return;
    const zoom=parseFloat(getComputedStyle(document.body).zoom)||1;
    const r=target.getBoundingClientRect();
    if(r.width===0&&r.height===0){spot.style.display='none';return;}
    spot.style.display='block';
    spot.style.left=`${Math.max(4,r.left/zoom-6)}px`;
    spot.style.top=`${Math.max(4,r.top/zoom-6)}px`;
    spot.style.width=`${r.width/zoom+12}px`;
    spot.style.height=`${r.height/zoom+12}px`;
  }
  function advanceTutorial(){
    if(!player||player.tutorialComplete)return;
    tutorialIndex=Math.min(TUTORIAL_STEPS.length,tutorialIndex+1);
    player.tutorialStep=tutorialIndex;
    saveApp();
    paintTutorial();
  }
  function paintTutorial(){
    if(!player||player.tutorialComplete)return;
    buildTutorialOverlay();clearTutorialTarget();
    const cur=TUTORIAL_STEPS[tutorialIndex];
    if(cur&&cur.selector.includes('data-action="encounter"')&&player.combat){tutorialIndex++;player.tutorialStep=tutorialIndex;saveApp();}
    if(tutorialIndex>=TUTORIAL_STEPS.length){
      $('#coc-tutorial-counter').textContent='GUIDE COMPLETE';$('#coc-tutorial-title').textContent='You know the road markers.';$('#coc-tutorial-body').textContent='That is enough to get moving. The rest of the Marches can be learned as you meet it.';$('#coc-tutorial-tip').textContent='';$('#coc-tutorial-skip').textContent='Finish';$('#coc-tutorial-skip').onclick=finishTutorial;
      $('#coc-tutorial-spotlight').style.display='none';return;
    }
    const step=TUTORIAL_STEPS[tutorialIndex];let target=$(step.selector);
    if(!target){$('#coc-tutorial-counter').textContent=`STEP ${tutorialIndex+1} / ${TUTORIAL_STEPS.length}`;$('#coc-tutorial-title').textContent=step.title;$('#coc-tutorial-body').textContent=step.body;$('#coc-tutorial-tip').textContent='Use the highlighted control when it appears, or skip the guide.';$('#coc-tutorial-spotlight').style.display='none';return;}
    if(tutorialLastScrolled!==tutorialIndex){
      tutorialLastScrolled=tutorialIndex;
      const rect=target.getBoundingClientRect();
      if(rect.top<60||rect.bottom>window.innerHeight-60){target.scrollIntoView({block:'center',behavior:'auto'});}
    }
    tutorialTarget=target;target.classList.add('tutorial-target-raised');
    positionTutorialSpotlight(target);
    requestAnimationFrame(()=>{if(tutorialTarget===target)positionTutorialSpotlight(target);});
    $('#coc-tutorial-counter').textContent=`STEP ${tutorialIndex+1} / ${TUTORIAL_STEPS.length}`;$('#coc-tutorial-title').textContent=step.title;$('#coc-tutorial-body').textContent=step.body;$('#coc-tutorial-tip').textContent=`CLICK TO CONTINUE · ${step.tip.toUpperCase()}`;
  }
  function finishTutorial(){
    if(!player)return;clearTutorialTarget();player.tutorialComplete=true;player.introSeen=true;player.tutorialStep=TUTORIAL_STEPS.length;
    ['#coc-tutorial-backdrop','#coc-tutorial-spotlight','#coc-tutorial-card'].forEach(s=>$(s)?.remove());
    addHistory('Completed the guided first walk through the Marches.','story');saveApp();toast('The chronicle is yours.','good');
  }
  window.startGuidedTutorial=function(){
    if(!player||player.tutorialComplete)return;
    ensureSchema(player);tutorialIndex=Math.max(0,Math.min(TUTORIAL_STEPS.length,player.tutorialStep||0));
    tutorialLastScrolled=-1;
    player.introSeen=false;buildTutorialOverlay();paintTutorial();
  };
  document.addEventListener('click',e=>{
    if(!player||player.tutorialComplete)return;
    const step=TUTORIAL_STEPS[tutorialIndex];if(!step)return;
    const hit=e.target.closest?.(step.selector);
    if(hit){setTimeout(()=>advanceTutorial(),140);}
  },true);
  window.addEventListener('resize',()=>{if($('#coc-tutorial-card')&&!player?.tutorialComplete&&tutorialTarget)positionTutorialSpotlight(tutorialTarget);});
  window.addEventListener('scroll',()=>{if($('#coc-tutorial-card')&&!player?.tutorialComplete&&tutorialTarget)positionTutorialSpotlight(tutorialTarget);},true);

  function openCombatArchive(){
    const rows=player.combatArchive||[];
    const lines=rows.map((r,i)=>`<p class="archive-full-row ${escapeText(r.cls||'')}" data-archive-search="${escapeText(`${r.enemy||'Field'} ${r.text}`.toLowerCase())}"><time>${new Date(r.at).toLocaleString([], {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</time><strong>${escapeText(r.enemy||'Field')}</strong><span>${escapeText(r.text)}</span></p>`).join('');
    $('#modal').innerHTML=`<div class="eyebrow">CHRONICLE RECORDS</div><h2>Field Archive</h2><p class="modal-intro">Combat events are kept across encounters on this save. The newest 5,000 entries are retained.</p><div class="archive-search-wrap"><input id="archive-search" type="search" placeholder="Filter by enemy or event…" aria-label="Filter field archive"><span>${rows.length} / 5,000 entries</span></div><div class="archive-full-list">${lines||'<p class="small-text muted">No field events have been recorded yet.</p>'}</div><div class="modal-footer"><button class="button secondary" id="clear-combat-archive" ${rows.length?'':'disabled'}>Clear All</button><button class="button" id="close-combat-archive">Close archive</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');
    $('#close-combat-archive').onclick=()=>$('#modal-backdrop').classList.add('hidden');
    $('#clear-combat-archive').onclick=()=>{
      const go=()=>{player.combatArchive=[];saveApp();openCombatArchive();render();toast('Field archive cleared.','');};
      if(window.cocConfirm)window.cocConfirm('Clear Field Archive',`Permanently remove all ${rows.length} recorded archive entries? Your character, kills, and loot records stay safe.`,go,'Clear All','Cancel',true);
      else go();
    };
    $('#archive-search').oninput=e=>{const q=e.target.value.trim().toLowerCase();$$('[data-archive-search]').forEach(row=>row.hidden=!!q&&!row.dataset.archiveSearch.includes(q));};
  }

  // Add a persistent currency strip to the top bar without disturbing old saves.
  const currencyHeader=$('.header-actions');
  if(currencyHeader&&!$('#mark-count'))currencyHeader.insertAdjacentHTML('beforeend','<div class="currency-pill mark-pill" title="Gloam Marks"><span>✥</span><strong id="mark-count">0</strong><small>MARKS</small></div><div class="currency-pill sigil-pill" title="Cinder Sigils"><span>✧</span><strong id="sigil-count">0</strong><small>C. SIGILS</small></div>');
  const priorRender=window.render;
  window.render=function(){
    priorRender();
    if(player){ensureSchema(player);const mark=$('#mark-count');const sigil=$('#sigil-count');if(mark)mark.textContent=fmt(player.marks);if(sigil)sigil.textContent=fmt(player.sigils);}
  };

  // New full-surface palette treatments: the selected theme changes surfaces,
  // typography, map atmosphere, panel depth, and accents rather than one border.
  const priorApplySettings=window.applyVisualSettings;
  function applyV030Theme(){
    document.body.dataset.theme=app.settings.theme||'ember';document.body.dataset.gameArt='pixel';
    const scale=Number(app.settings.uiScale||1.0);document.body.style.setProperty('--ui-zoom',String(Math.max(0.9,Math.min(1.3,scale))));
  }
  applyV030Theme();
  const originalThemeChange=window.applyVisualSettings;
  if(typeof originalThemeChange==='function')window.applyVisualSettings=function(){originalThemeChange();applyV030Theme();};

  // UI-level click feedback for new buttons; preserve the old sound setting.
  document.addEventListener('click',e=>{
    const clickTarget=e.target.closest('button,select,[data-action],[data-tab]');
    if(clickTarget && app.settings.sound)playSound('click');
    const region=e.target.closest('[data-region-select]');
    if(region){selectedTravelRegion=region.dataset.regionSelect;window.render();return;}
    const archive=e.target.closest('[data-open-combat-archive]');
    if(archive){openCombatArchive();return;}
  });

  // The current update page is the authoritative player-facing release note.
  // Keep its spoiler toggle consistent with the older update records.
  if(player){ensureSchema(player);window.checkAchievements?.();window.checkQuests?.();saveApp();}

})();
