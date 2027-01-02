/* Crown of Cinders — shared expansion layer (current release v0.4.0).
   Keeps the original v0.1 save key and migrates existing character data in place. */
(() => {
  'use strict';

  const VERSION = '0.5.0';
  const OLD = {
    render: window.render,
    showCharacterCreation: window.showCharacterCreation,
    openSettings: window.openSettings,
    generateItem: window.generateItem,
    maybeDrop: window.maybeDrop,
    basicAttack: window.basicAttack,
    useSkill: window.useSkill,
    guard: window.guard,
    usePotion: window.usePotion,
    enemyTurn: window.enemyTurn,
    autoTurn: window.autoTurn,
    allocateStat: window.allocateStat,
    renderInventory: window.renderInventory,
    renderCharacter: window.renderCharacter,
    renderSkills: window.renderSkills
  };

  const NAME_FIRST = ['Aldren','Veyra','Morcant','Seren','Kael','Ilyra','Thorne','Maelin','Rhydan','Isolde','Corven','Elira','Darian','Nyra','Orren','Sylva','Cassian','Mirelle','Edrik','Vaela'];
  const NAME_LAST = ['Ashford','Blackmere','Voss','Holloway','Duskryn','Graves','Thorn','Vale','Cinderfell','Wyrmwood','Rook','Mourn','Fenwick','Crowe','Dreadmoor','Bellweather','Storme','Vey'];
  const RARITY_RANK = ['mythic','legendary','epic','rare','uncommon','common'];
  const GEAR_SLOTS = [
    ['weapon','⚔','Weapon'],['helm','♜','Head'],['chest','⛨','Chest'],['gloves','♧','Hands'],['legs','▤','Legs'],['boots','⌑','Feet'],
    ['amulet','◈','Amulet'],['ring1','◉','Ring I'],['ring2','◉','Ring II'],['relic','✧','Relic']
  ];
  const TRAVEL_POINTS = {
    greyfen:{x:10,y:20},chapel:{x:35,y:20},blackroot:{x:60,y:20},cinderwatch:{x:85,y:20},
    basilica:{x:10,y:50},crownfall:{x:35,y:50},hollowglass:{x:60,y:50},observatory:{x:85,y:50},
    meridian:{x:10,y:80},veilmarket:{x:35,y:80},blackspire:{x:60,y:80},cinderthrone:{x:85,y:80},
    unknown1:{x:18,y:36},unknown2:{x:50,y:64},unknown3:{x:80,y:36}
  };
  const NEW_UPDATES = [
    {version:'0.2.0',date:'December 30, 2026',tag:'Major systems update',safe:[
      'A dedicated world-travel screen with a fogged map, travel timers, route unlocks, and mount support.',
      'A separate quest ledger, clearer next objectives, and a new introductory walkthrough for fresh characters.',
      'Larger text and interface scaling, five selectable visual themes, and more readable combat / item information.',
      'A ten-slot equipment layout, side-by-side gear comparisons, rest stops, and an expanded bestiary.'
    ],spoilers:[
      'Added Ashen Basilica and Crownfall Keep as new playable regions with new guardians and lore.',
      'Added a rare Namewright’s Seal consumable that can rename a character.',
      'Combat skills now have real cooldowns, action pacing, animation states, and clearer turn resolution.',
      'Fixed first-kill and other achievement checks that were reading the wrong statistics object.'
    ]},
    {version:'0.1.0',date:'December 30, 2026',tag:'First playable foundation',safe:[
      'Established character creation, four starting classes, nine races, local saves, early combat, loot, and progression.',
      'Introduced the first four regions, starter skills, lore fragments, titles, achievements, and player records.'
    ],spoilers:['Prototype systems and balance are expected to change as the game grows.']}
  ];
  window.COC_UPDATES = NEW_UPDATES;

  function escape(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function number(n) { return Math.floor(Number(n)||0).toLocaleString('en-US'); }
  function nameRoll() { return `${NAME_FIRST[Math.floor(Math.random()*NAME_FIRST.length)]} ${NAME_LAST[Math.floor(Math.random()*NAME_LAST.length)]}`; }
  function applyVisualSettings() {
    const scale = Number(app.settings.uiScale || 1.0);
    document.body.style.setProperty('--ui-zoom', String(Math.max(0.9, Math.min(1.3, scale))));
    document.body.dataset.theme = app.settings.theme || 'ember';
  }
  function ensurePlayerSchema(p) {
    if (!p) return;
    p.introSeen = p.introSeen !== undefined ? p.introSeen : true;
    p.bestiary ||= {};
    p.travel ||= null;
    p.mountTier ||= 0;
    p.waystones ||= ['greyfen'];
    p.lastCombatResult ||= null;
    p.deathWounds ||= 0;
    p.quests ||= {};
    p.quests.road ??= 0; p.quests.bell ??= false; p.quests.chapel ??= 0;
    p.quests.blackroot ??= 0; p.quests.cinderwatch ??= 0; p.quests.basilica ??= 0; p.quests.crownfall ??= 0;
    p.completedQuests ||= [];
    p.equipment ||= {};
    if (p.equipment.armor && !p.equipment.chest) p.equipment.chest = p.equipment.armor;
    if (p.equipment.ring && !p.equipment.ring1) p.equipment.ring1 = p.equipment.ring;
    for (const [slot] of GEAR_SLOTS) p.equipment[slot] ||= null;
    delete p.equipment.armor; delete p.equipment.ring;
    p.inventory ||= [];
    p.inventory.forEach(it => {
      if (it.slot === 'armor') it.slot = 'chest';
      if (it.slot === 'ring') it.slot = 'ring1';
      it.type ||= 'gear';
    });
    p.achievements ||= [];
    p.history ||= [];
    p.statsRecord ||= {enemiesSlain:0,bossesSlain:0,gearFound:0,levelsGained:0,skillsUsed:0,deaths:0,goldEarned:0,highestDamage:0,timePlayed:0,startedAt:Date.now(),zonesVisited:['greyfen'],killsByZone:{}};
    p.statsRecord.killsByZone ||= {};
    Object.keys(ZONES).forEach(id => { p.statsRecord.killsByZone[id] ??= 0; });
    p.statsRecord.zonesVisited ||= ['greyfen'];
  }

  // New regional content extends the current world rather than replacing it.
  LORE.basilica = {title:'The Saint’s Other Name',category:'A private note beneath the Ashen Basilica',text:'The saint was not asked to die. She was asked to keep a door shut, and the prayers were written to make the request sound holy.'};
  LORE.crownfall = {title:'The King Who Stayed',category:'A record recovered from Crownfall Keep',text:'The court left in the night. The king remained because he believed a kingdom was a thing that could be held in place by refusing to stand up.'};
  Object.assign(ZONES, {
    basilica: {
      name:'Ashen Basilica',min:18,max:25,symbol:'♜',
      description:'A cathedral of soot-white stone stands above a field of cold pyres. Its doors open only when the wind blows inward.',
      enemies:[
        {name:'Censer Wretch',symbol:'†',type:'ASHEN CULT',hp:1.25,atk:1.55,xp:2.05,gold:2.0,desc:'A penitent carrying a censer that burns without flame.'},
        {name:'Reliquary Hound',symbol:'♞',type:'BOUND BEAST',hp:1.55,atk:1.42,xp:2.15,gold:2.1,desc:'A guardian animal plated in the relics of dead saints.'},
        {name:'Choir of Cinders',symbol:'✧',type:'HEXED CHOIR',hp:1.1,atk:1.85,xp:2.3,gold:2.25,desc:'A cluster of voices sharing one scorched body.'}
      ],
      boss:{name:'Saint Orra, the Unburning',symbol:'♛',type:'RELIQUARY SAINT',hp:5.4,atk:2.1,xp:10,gold:10,desc:'The basilica remembers her as its first martyr. She remembers it as a prison.'}
    },
    crownfall: {
      name:'Crownfall Keep',min:25,max:34,symbol:'♛',
      description:'The old royal seat is split open along its highest tower. No banners remain, but something still issues orders from the throne room.',
      enemies:[
        {name:'Thronebound Guard',symbol:'♜',type:'OATHBOUND',hp:1.65,atk:1.7,xp:2.6,gold:2.5,desc:'A royal sentinel whose oath outlived the crown.'},
        {name:'Crown-Eater',symbol:'◉',type:'ABERRANT',hp:1.4,atk:1.95,xp:2.8,gold:2.7,desc:'A pale parasite that feeds on inherited authority.'},
        {name:'Hollow Regent',symbol:'♛',type:'WRAITH NOBILITY',hp:1.85,atk:1.75,xp:2.9,gold:2.8,desc:'A courtier whose face was removed from every portrait.'}
      ],
      boss:{name:'The King Beneath the Crown',symbol:'♛',type:'CROWN-BEARER',hp:6.2,atk:2.25,xp:12,gold:12,desc:'The last king never left his throne. The kingdom simply grew around him.'}
    }
  });
  // Starting active techniques are no longer repeatable on every turn.
  Object.values(SKILLS).forEach(list => list.forEach(s => { if (s.type === 'Active' && s.start && !s.cooldown) s.cooldown = 2; }));

  // Correct achievement predicates: the prototype accidentally read p.stats for counters.
  ACHIEVEMENTS.forEach(a => {
    if (a.id === 'first_blood') a.test = p => (p.statsRecord?.enemiesSlain || 0) >= 1;
    if (a.id === 'road_clear') a.test = p => (p.statsRecord?.bossesSlain || 0) >= 1;
    if (a.id === 'collector') a.test = p => (p.statsRecord?.gearFound || 0) >= 10;
    if (a.id === 'hundred') a.test = p => (p.statsRecord?.enemiesSlain || 0) >= 100;
    if (a.id === 'scholar') a.test = p => (p.journal || []).length >= 3;
    a.rarity ||= ({first_blood:'common',road_clear:'rare',level_five:'uncommon',collector:'rare',hundred:'epic',deep_pockets:'uncommon',scholar:'rare'}[a.id] || 'common');
  });
  ACHIEVEMENTS.push(
    {id:'five_regions',name:'No Fixed Address',desc:'Visit five different regions.',icon:'⌖',rarity:'epic',test:p=>(p.statsRecord?.zonesVisited||[]).length>=5},
    {id:'guardian_pair',name:'A Habit of Defiance',desc:'Defeat two regional guardians.',icon:'♛',rarity:'epic',test:p=>(p.statsRecord?.bossesSlain||0)>=2},
    {id:'deep_archive',name:'The Margins Run Deep',desc:'Discover every lore fragment currently available.',icon:'⌑',rarity:'mythic',test:p=>(p.journal||[]).length>=Object.keys(LORE).length},
    {id:'ten_thousand',name:'A Purse With No Bottom',desc:'Earn 10,000 gold across this chronicle.',icon:'◈',rarity:'rare',test:p=>(p.statsRecord?.goldEarned||0)>=10000}
  );

  const SAVE_NAMES = {greyfen:'Greyfen Road',chapel:'Drowned Chapel',blackroot:'Blackroot Hollow',cinderwatch:'Cinderwatch Ruins',basilica:'Ashen Basilica',crownfall:'Crownfall Keep',hollowglass:'Hollowglass Expanse',observatory:'The Drowned Observatory',meridian:'Ashen Meridian',veilmarket:'The Veilmarket',blackspire:'Blackspire Reach',cinderthrone:'The Cinder Throne'};
  const REGION_ORDER = ['greyfen','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory','meridian','veilmarket','blackspire','cinderthrone'];
  const REGION_LINKS = {greyfen:['chapel'],chapel:['greyfen','blackroot'],blackroot:['chapel','cinderwatch'],cinderwatch:['blackroot','basilica'],basilica:['cinderwatch','crownfall'],crownfall:['basilica','hollowglass'],hollowglass:['crownfall','observatory'],observatory:['hollowglass','meridian'],meridian:['observatory','veilmarket'],veilmarket:['meridian','blackspire'],blackspire:['veilmarket','cinderthrone'],cinderthrone:['blackspire']};

  // Preserve the original save blob once before applying the v0.2 schema migration.
  // This private local backup is never overwritten by later releases.
  try {
    const originalBlob = localStorage.getItem(STORAGE_KEY);
    const backupKey = 'crownOfCinders.backup.pre-v0.2.0';
    if (originalBlob && !localStorage.getItem(backupKey)) localStorage.setItem(backupKey, originalBlob);
  } catch (err) { console.warn('Pre-migration backup could not be written:', err); }
  // Preserve the currently active v0.1 save, apply only additive migrations.
  if (player) ensurePlayerSchema(player);
  app.settings ||= {};
  try { const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); app.settings = { ...app.settings, ...(persisted.settings || {}) }; } catch (err) { console.warn('Appearance settings could not be restored:', err); }
  app.settings.uiScale ||= 1.0;
  app.settings.theme ||= 'ember';
  app.settings.combatTempo ||= 'measured';
  app.settings.sound ??= true;
  applyVisualSettings();
  if (activeSlot() && player) saveApp();

  const BASE_TITLES = {first_blood:'Road-Blooded',road_clear:'Bell-Breaker',level_five:'Rising Name',collector:'Relic-Seeker',hundred:'March-Worn',scholar:'Lorekeeper'};
  const oldCheckAchievements = window.checkAchievements;
  window.checkAchievements = function() {
    if (!player) return;
    for (const ach of ACHIEVEMENTS) {
      if (!player.achievements.includes(ach.id) && ach.test(player)) {
        player.achievements.push(ach.id);
        addHistory(`Achievement unlocked: ${ach.name} [${ach.rarity.toUpperCase()}]`, 'achievement');
        toast(`Achievement unlocked · ${ach.name}`, 'good');
        playSound('loot');
        const title = BASE_TITLES[ach.id] || ({five_regions:'Road-Atlas',guardian_pair:'Oathbreaker',deep_archive:'Ashen Scholar',ten_thousand:'Gilt-Handed'}[ach.id]);
        if (title && !player.titles.includes(title)) player.titles.push(title);
      }
    }
  };

  // Equipment secondary stats now contribute to the derived profile.
  const originalDerived = window.derived;
  window.derived = function(p=player) {
    const d = originalDerived(p);
    if (!d || !d.gear) return d;
    d.crit = (d.crit || 0) + (d.gear.crit || 0);
    d.dodge = Math.min(45, (d.dodge || 0) + (d.gear.dodge || 0));
    const wounds = Math.min(6, Number(p?.deathWounds || 0));
    if (wounds) { d.attack = Math.max(1, Math.floor(d.attack * (1 - wounds * 0.025))); d.defense = Math.max(0, d.defense - Math.ceil(wounds / 2)); }
    return d;
  };

  // Name suggestions are conveniences only; no name is reserved or sent online.
  const originalCreation = OLD.showCharacterCreation;
  window.showCharacterCreation = function(newSlot=false) {
    originalCreation(newSlot);
    const input = $('#hero-name');
    if (!input) return;
    if (!input.value) input.value = nameRoll();
    input.insertAdjacentHTML('afterend', '<div class="name-roll-row"><span class="small-text muted">Need a name? Try another from the Marches.</span><button class="button small secondary" type="button" id="reroll-name">↻ Reroll name</button></div>');
    $('#reroll-name')?.addEventListener('click', () => { input.value = nameRoll(); input.focus(); playSound('click'); });
  };

  function introScreen(force=false) {
    if (window.startGuidedTutorial && !force && player && player.tutorialComplete !== true) { window.startGuidedTutorial(); return; }
    if (!player || (player.introSeen && !force)) return;
    $('#modal').innerHTML = `<div class="eyebrow">A FIRST WALK THROUGH THE MARCHES</div><h2>The road does not explain itself.</h2>
      <p class="modal-intro">Nobody in Greyfen agrees on what happened to the old kingdom. They agree on smaller things: the bell stopped, the road grew longer, and the dead began coming home with mud on their boots.</p>
      <div class="intro-steps">
        <div class="intro-step"><span>01</span><div><strong>Find your footing</strong><p>Hunt opens encounters. Basic attacks and class techniques are separate choices; guard when an enemy is preparing to press you.</p></div></div>
        <div class="intro-step"><span>02</span><div><strong>Build a capable survivor</strong><p>Character holds your attributes and derived combat values. Spend points when you level, then learn skills in the Grimoire.</p></div></div>
        <div class="intro-step"><span>03</span><div><strong>Follow the road markers</strong><p>Quest Ledger keeps the next useful objective in view. Travel reveals regions as you meet their requirements.</p></div></div>
        <div class="intro-step"><span>04</span><div><strong>Keep what you earn</strong><p>Your chronicle autosaves locally. There is no offline progress; leaving the game closed pauses the world.</p></div></div>
      </div>
      <div class="modal-footer"><span class="muted small-text">A quick guide to the core systems.</span><button class="button" id="finish-intro">Take the road</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');
    $('#finish-intro').onclick = () => { player.introSeen=true; addHistory('Learned the first road markers.','story'); saveApp(); $('#modal-backdrop').classList.add('hidden'); activeTab='overview'; render(); toast('The chronicle is yours.'); };
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('#begin-game')) setTimeout(() => introScreen(), 80);
  }, true);
  document.addEventListener('click', (e) => {
    if (e.target.closest('#begin-game')) setTimeout(() => { if (player) { ensurePlayerSchema(player); player.introSeen=false; player.tutorialComplete=false; player.tutorialStep=0; saveApp(); } }, 10);
  });

  // Expanded gear generation supports a full ten-slot character sheet.
  const ITEM_NAMES = {
    weapon:['Sword','Glaive','Warhammer','Longknife','Greatsword','Spear','Hookblade'],helm:['Helm','Mask','Crown','Coif','Visor'],chest:['Cuirass','Hauberk','Mantle','Brigandine','Warcoat'],
    gloves:['Gauntlets','Grips','War Gloves','Handguards'],legs:['Greaves','Legguards','Tassets','Leggings'],boots:['Sabatons','Boots','Marchers','Treads'],
    amulet:['Amulet','Torque','Pendant','Reliquary'],ring1:['Signet','Band','Oath Ring','Seal'],ring2:['Signet','Band','Oath Ring','Seal'],relic:['Idol','Shard','Icon','Memory Stone']
  };
  const ITEM_PREFIX = {
    common:['Worn','Weathered','Ironbound','Plain'],uncommon:['Stalwart','Runed','Keen','Honed'],rare:['Oathforged','Dreadmarked','Gloam-Touched','Wyrm-Etched'],
    epic:['Griefwoven','Starless','Black-Iron','Saintsunder'],legendary:['Crownless','Worldscarred','Last-Light','Godsplit'],mythic:['Eclipse-Born','Thronebreaker','Unwritten','First-Cinder']
  };
  window.generateItem = function(level, rarity='common') {
    const slot = GEAR_SLOTS[Math.floor(Math.random()*GEAR_SLOTS.length)][0];
    const scale=window.COC_BALANCE?.rarityScale?.[rarity]||({common:1,uncommon:1.25,rare:1.65,epic:2.2,legendary:3.1,mythic:4.4,mythical:4.4,prismatic:6.2,ancient:9.5,divine:15,immortal:24,cataclysm:40}[rarity]||1);
    const val=Math.max(1,Math.floor((level*1.25+rand(1,4))*scale));
    const stats={};
    if(slot==='weapon') {stats.atk=val; if(Math.random()<.2)stats.crit=1+Math.floor(level*.08);}
    if(slot==='helm') {stats.def=Math.max(1,Math.floor(val*.42));stats.hp=val*2; if(Math.random()<.25)stats.mana=val;}
    if(slot==='chest') {stats.def=Math.max(1,Math.floor(val*.65));stats.hp=val*4;}
    if(slot==='gloves') {stats.atk=Math.max(1,Math.floor(val*.45));stats.crit=1+Math.floor(val*.08);}
    if(slot==='legs') {stats.def=Math.max(1,Math.floor(val*.48));stats.hp=val*3;}
    if(slot==='boots') {stats.def=Math.max(1,Math.floor(val*.3));stats.dodge=1+Math.floor(val*.04);}
    if(slot==='amulet') {stats.magic=Math.max(1,Math.floor(val*.7));stats.mana=val*3;}
    if(slot==='ring1'||slot==='ring2') {stats.atk=Math.max(1,Math.floor(val*.35));stats.magic=Math.max(1,Math.floor(val*.25));stats.crit=1+Math.floor(val*.05);}
    if(slot==='relic') {stats.hp=val*2;stats.atk=Math.max(1,Math.floor(val*.3));stats.magic=Math.max(1,Math.floor(val*.3));}
    // Roll unique secondary combat stats (lifesteal, counter, armor pierce, reflect, mana leech, double strike)
    const tierIdx=Math.max(0,(window.COC_BALANCE?.rarityOrder||[]).indexOf(rarity));
    const bonusRollChance=Math.min(0.95, 0.22 + tierIdx * 0.14);
    const rollBonus=()=>{
      const pool={
        weapon:['lifesteal','armorPen','doubleStrike'],
        gloves:['doubleStrike','armorPen','crit'],
        chest:['reflect','counterChance'],
        helm:['manaOnHit','counterChance'],
        legs:['reflect','counterChance'],
        boots:['counterChance','doubleStrike'],
        amulet:['manaOnHit','lifesteal'],
        ring1:['lifesteal','armorPen','manaOnHit'],
        ring2:['doubleStrike','counterChance','lifesteal'],
        relic:['lifesteal','reflect','doubleStrike','armorPen','manaOnHit','counterChance']
      }[slot]||['lifesteal','armorPen'];
      const key=pool[Math.floor(Math.random()*pool.length)];
      if(key==='crit')stats.crit=(stats.crit||0)+Math.max(1,Math.min(18,1+tierIdx+Math.floor(level*.02)));
      else if(key==='manaOnHit')stats.manaOnHit=(stats.manaOnHit||0)+Math.max(1,Math.floor(1+tierIdx*1.5+level*.04));
      else stats[key]=(stats[key]||0)+Math.max(1,Math.min(18,2+tierIdx*2+Math.floor(level*.03)));
    };
    if(Math.random()<bonusRollChance)rollBonus();
    if(tierIdx>=3&&Math.random()<0.55)rollBonus();
    if(tierIdx>=6&&Math.random()<0.65)rollBonus();
    const name=`${ITEM_PREFIX[rarity]?.[Math.floor(Math.random()*ITEM_PREFIX[rarity].length)]||'Worn'} ${ITEM_NAMES[slot][Math.floor(Math.random()*ITEM_NAMES[slot].length)]}`;
    const art=typeof articleFor==='function'?articleFor(rarity):(/^[aeiou]/i.test(rarity)?'an':'a');
    return {id:uid('item'),name,slot,rarity,level,stats,icon:GEAR_SLOTS.find(s=>s[0]===slot)?.[1]||'✧',description:`${art[0].toUpperCase()+art.slice(1)} ${rarity} ${slot} recovered from the Marches. Its workmanship suggests a life before yours.`,type:'gear'};
  };
  const oldMaybeDrop = OLD.maybeDrop;
  window.maybeDrop = function(enemy,boss=false) {
    const before = new Set((player.inventory||[]).map(item=>item.id));
    oldMaybeDrop(enemy,boss);
    // A truly scarce utility item: useful, never required, and not purchasable.
    if (enemy.level >= 10 && Math.random() < 0.0018) {
      const seal={id:uid('item'),name:'Namewright’s Seal',slot:'consumable',type:'consumable',rarity:'legendary',level:enemy.level,icon:'✒',stats:{},description:'A rare seal that rewrites the name held in a chronicle. Use it from your inventory.'};
      player.inventory.push(seal);player.statsRecord.gearFound++;addHistory('Found a Namewright’s Seal.','loot');toast('LEGENDARY UTILITY ITEM · Namewright’s Seal','good');playSound('loot');
    }
    const record = player.bestiary[enemy.name] ||= {seen:1,kills:0};
    record.discoveredDrops ||= {};
    (player.inventory||[]).filter(item=>!before.has(item.id)).forEach(item=>{
      const key=item.name;record.discoveredDrops[key] ||= {rarity:item.rarity||'common',count:0};record.discoveredDrops[key].count++;
    });
  };

  function gearSlotLabel(slot) { return GEAR_SLOTS.find(s=>s[0]===slot)?.[2] || slot; }
  function gearCompare(item) {
    if (item.type==='consumable') return 'A utility item. No equipment comparison.';
    const old=player.equipment[item.slot];
    if (!old) return 'Empty slot — equipping this item adds its listed bonuses.';
    const keys={atk:'ATK',magic:'MAGIC',def:'DEF',hp:'HP',mana:'MANA',crit:'CRIT %',dodge:'DODGE %',lifesteal:'LIFESTEAL %',counterChance:'COUNTER %',armorPen:'PIERCE %',reflect:'REFLECT %',manaOnHit:'MANA LEECH',doubleStrike:'ECHO %'};
    const all=new Set([...Object.keys(item.stats||{}),...Object.keys(old.stats||{})]);
    const diffs=[...all].map(k=>{const d=(item.stats?.[k]||0)-(old.stats?.[k]||0);return `${keys[k]||k.toUpperCase()} ${d>0?'+':''}${d}`;});
    return `Compared with ${old.name}: ${diffs.join(' · ')}`;
  }
  function showItemCompare(id) {
    const item=player.inventory.find(i=>i.id===id);if(!item)return;
    const old=player.equipment[item.slot];
    $('#modal').innerHTML=`<div class="eyebrow">ITEM APPRAISAL</div><h2>${escape(item.name)}</h2><p class="modal-intro">${escape(item.description||'An item from the Marches.')}</p>
      <div class="compare-grid"><div class="compare-card"><div class="panel-kicker">CARRIED ITEM · ${String(item.rarity).toUpperCase()}</div><strong>${escape(item.name)}</strong><p>${escape(itemStatsText(item))}</p></div><div class="compare-card"><div class="panel-kicker">CURRENTLY EQUIPPED</div><strong>${escape(old?.name||'Nothing equipped')}</strong><p>${old?escape(itemStatsText(old)):'This slot is empty.'}</p></div></div>
      <div class="notice" style="margin-top:14px">${escape(gearCompare(item))}</div><div class="modal-footer"><button class="button secondary" id="close-item-compare">Close</button>${item.type==='gear'?`<button class="button" id="compare-equip" data-equip="${item.id}">Equip item</button>`:''}</div>`;
    $('#modal-backdrop').classList.remove('hidden');
    $('#close-item-compare').onclick=()=>$('#modal-backdrop').classList.add('hidden');
    $('#compare-equip')?.addEventListener('click',()=>$('#modal-backdrop').classList.add('hidden'));
  }
  window.renderInventory = function() {
    const inventory=[...player.inventory].sort((a,b)=>(RARITY_RANK.indexOf(a.rarity)-RARITY_RANK.indexOf(b.rarity)));
    const equipped=GEAR_SLOTS.map(([key,icon,label])=>{const it=player.equipment[key];return `<div class="equipment-slot"><div class="slot-left"><div class="slot-icon">${icon}</div><div><div class="slot-label">${label}</div><div class="slot-item ${it?`rarity-${it.rarity}`:''}">${it?escape(it.name):'Empty slot'}</div>${it?`<div class="item-meta">${String(it.rarity).toUpperCase()} · ${escape(itemStatsText(it))}</div>`:''}</div></div>${it?`<button class="button small secondary" data-unequip="${key}">Unequip</button>`:'<span class="dim small-text">—</span>'}</div>`;}).join('');
    return `<div class="inventory-grid"><div class="panel"><div class="panel-header"><div class="panel-title">EQUIPPED RELICS</div><span class="panel-kicker">Ten equipment slots</span></div><div class="panel-body">${equipped}<div class="divider"></div><div class="panel-kicker" style="margin-bottom:8px">CARRIED SUPPLIES</div><div class="kv-grid"><div class="kv"><div class="kv-label">Ashen Draughts</div><div class="kv-value">${player.potions}</div></div><div class="kv"><div class="kv-label">Ash Fragments</div><div class="kv-value">${number(player.ash)}</div></div><div class="kv"><div class="kv-label">Gold</div><div class="kv-value">${number(player.gold)}</div></div><div class="kv"><div class="kv-label">Mount</div><div class="kv-value">${player.mountTier?'Marcher’s Horse':'None'}</div></div></div><div class="small-text muted" style="margin-top:10px">Equipment is compared against the item currently occupying the same slot. Special utility items appear here too.</div></div></div>
      <div class="panel"><div class="panel-header"><div class="panel-title">INVENTORY</div><span class="panel-kicker">${inventory.length} item(s)</span></div><div class="panel-body">${inventory.length?`<div class="item-list">${inventory.map(it=>`<div class="item-row"><div class="item-icon">${it.icon||'▣'}</div><div class="item-main"><div class="item-name rarity-${it.rarity}" title="${escape(it.description||'')} ">${escape(it.name)}</div><div class="item-meta">${String(it.rarity).toUpperCase()} · ${it.type==='consumable'?'UTILITY ITEM':`LEVEL ${it.level} · ${escape(gearSlotLabel(it.slot).toUpperCase())}`}</div><div class="item-stats">${it.type==='consumable'?escape(it.description):escape(itemStatsText(it))}</div><div class="item-compare">${escape(gearCompare(it))}</div></div><div class="button-row">${it.type==='consumable'?`<button class="button small" data-use-item="${it.id}">Use</button>`:`<button class="button small secondary" data-compare-item="${it.id}">Compare</button><button class="button small" data-equip="${it.id}">Equip</button>`}<button class="button small ghost" data-sell="${it.id}">Sell</button></div></div>`).join('')}</div>`:'<div class="empty-state"><div class="empty-icon">▣</div>Your pack is empty. The Marches are not generous, but they are not empty-handed.</div>'}</div></div></div>`;
  };

  window.useInventoryItem = function(itemId) {
    const index=player.inventory.findIndex(i=>i.id===itemId);if(index<0)return;
    const item=player.inventory[index];
    if(item.name==='Namewright’s Seal') {
      const next=prompt('The seal will change your character name. Enter the new name:',player.name);
      if(!next?.trim())return;
      player.name=next.trim().slice(0,24);player.inventory.splice(index,1);addHistory(`Used a Namewright’s Seal. The name is now ${player.name}.`,'story');
      toast(`Your chronicle now knows you as ${player.name}.`,'good');render();saveApp();return;
    }
    toast('This item has no use in the current build.','bad');
  };

  // Full character profile with live combat values, plus an all-points safeguard.
  window.allocateStat = function(stat) {
    if (player.statPoints<=0 || !['str','int','vit','agi'].includes(stat)) return;
    player.stats[stat]++;player.statPoints--;
    const d=derived();player.hp=Math.min(d.maxHp,player.hp+(stat==='vit'?12:0));player.mana=Math.min(d.maxMana,player.mana+(stat==='int'?8:0));
    render();saveApp();playSound('click');
  };
  function allocateAllStat(stat) {
    if (!player.statPoints || !['str','int','vit','agi'].includes(stat)) return;
    const count=player.statPoints;
    if (!confirm(`Spend all ${count} available attribute points on ${stat.toUpperCase()}? This cannot currently be undone.`)) return;
    player.stats[stat]+=count;player.statPoints=0;const d=derived();player.hp=Math.min(d.maxHp,player.hp+(stat==='vit'?count*12:0));player.mana=Math.min(d.maxMana,player.mana+(stat==='int'?count*8:0));
    addHistory(`Allocated ${count} attribute points to ${stat.toUpperCase()}.`,'level');render();saveApp();
  }


  // Combat is now a readable sequence. Actions lock while resolving; no more instant kill confusion.
  let turnBusy=false;
  let combatClock=0;
  window.__cocCombatTimers = [];
  window.__cocCancelCombatTimers = function() {
    while (window.__cocCombatTimers.length) clearTimeout(window.__cocCombatTimers.pop());
    turnBusy = false;
    if (player?.combat && player.combat.phase !== 'enemy-defeated') {
      player.combat.phase = 'ready';
    }
  };
  function tempo() { return ({quick:{player:850,enemy:700,label:'Quick'},measured:{player:2200,enemy:1800,label:'Measured'},cinematic:{player:3000,enemy:2400,label:'Cinematic'}}[app.settings.combatTempo] || {player:2200,enemy:1800,label:'Measured'}); }
  function actionAllowed() { if (!player?.combat) return false; if (turnBusy) { toast('Your action is still resolving.',''); return false; } return true; }
  function doPlayerAction(type,skillId) {
    if (!actionAllowed()) return;
    let chosen=null;
    if(type==='skill') {
      chosen=getSkill(skillId);if(!chosen||chosen.type!=='Active'||!player.unlockedSkills.includes(skillId))return;
      const cd=player.combat.cooldowns[skillId]||0;
      if(player.mana<(chosen.mana||0)||cd>0){toast(cd>0?`${chosen.name} recovers in ${cd} more turn(s).`:'Not enough mana.','bad');return;}
      player.mana-=chosen.mana||0;player.statsRecord.skillsUsed++;
      player.combat.cooldowns[skillId]=Math.max(1,chosen.cooldown||2);
    }
    if(type==='potion') {
      const d=derived();if(player.potions<=0){toast('No Ashen Draughts remain.','bad');return;}if(player.hp>=d.maxHp){toast('Your health is already full.','');return;}
      player.potions--;const heal=Math.floor(d.maxHp*.38);player.hp=Math.min(d.maxHp,player.hp+heal);addLog(`You drink an Ashen Draught and recover ${number(heal)} health.`,'log-good');
    }
    if(type==='guard') { player.combat.guard=true;addLog('You set your feet and brace for the next blow.',''); }
    turnBusy=true;player.combat.phase='player';player.combat.actionLabel=type==='attack'?'Basic attack':type==='skill'?chosen.name:type==='guard'?'Guard':'Ashen Draught';
    render();playSound('click');saveApp();
    const timings=tempo();
    const t1 = setTimeout(()=>{
      if(!player?.combat){turnBusy=false;return;}
      if(type==='attack'||type==='skill') {
        const kind=type==='skill'?(window.skillDamageKind?window.skillDamageKind(chosen):'weapon'):(window.isMagicWeapon?.()?'magic':'weapon');
        const mult=type==='skill'?(chosen.mult||1.5):1;
        const d=derived();
        const hit=playerDamage(mult,kind);const enemy=player.combat.enemy;
        // Armor Pierce amplifies damage cleanly
        let dmg=d.armorPen?Math.floor(hit.damage*(1+d.armorPen/100)):hit.damage;
        let totalDmg=dmg;
        let echoMsg='';
        if(d.doubleStrike>0&&Math.random()*100<d.doubleStrike){
          const echo=Math.max(1,Math.floor(dmg*0.65));
          totalDmg+=echo;
          echoMsg=` + Echo strike (${number(echo)})`;
        }
        enemy.hp=Math.max(0,enemy.hp-totalDmg);player.statsRecord.highestDamage=Math.max(player.statsRecord.highestDamage,totalDmg);
        let extra=[];
        if(d.lifesteal>0){const rawLeech=Math.max(1,Math.floor(totalDmg*d.lifesteal/100));const leech=Math.min(Math.max(1,Math.floor(d.maxHp*0.12)),rawLeech);player.hp=Math.min(d.maxHp,player.hp+leech);extra.push(`+${number(leech)} HP`);}
        if(d.manaOnHit>0){const mLeech=Math.max(1,Math.floor(d.manaOnHit));player.mana=Math.min(d.maxMana,player.mana+mLeech);extra.push(`+${number(mLeech)} Mana`);}
        addLog(`${player.combat.actionLabel} deals ${number(dmg)} damage${hit.crit?' — critical hit':''}${echoMsg}${extra.length?` (${extra.join(', ')})`:''}.`,hit.crit||echoMsg?'log-rare':'log-good');
        playSound(kind==='magic'?'skill':'hit');
        if(enemy.hp<=0){turnBusy=false;victory();player.lastCombatResult={type:'victory',title:'Enemy defeated',text:`${enemy.name} is down. Rewards have been added to your chronicle.`};render();saveApp();return;}
      }
      player.combat.phase='enemy';render();
      const t2 = setTimeout(()=>{
        if(!player?.combat){turnBusy=false;return;}
        window.enemyTurn();turnBusy=false;
        if(player?.combat){player.combat.phase='ready';}
        render();saveApp();
      },timings.enemy);
      window.__cocCombatTimers.push(t2);
    },timings.player);
    window.__cocCombatTimers.push(t1);
  }
  window.basicAttack = function(){doPlayerAction('attack');};
  window.useSkill = function(id){doPlayerAction('skill',id);};
  window.guard = function(){doPlayerAction('guard');};
  window.usePotion = function(){doPlayerAction('potion');};
  window.autoTurn = function(){
    if(!player?.combat||!player.autoCombat||turnBusy)return;
    const pool=window.allSkills?window.allSkills():[];
    const usable=pool.filter(s=>s.type==='Active'&&player.unlockedSkills.includes(s.id)&&player.mana>=(s.mana||0)&&(player.combat.cooldowns[s.id]||0)<=0);
    const higher=usable.sort((a,b)=>(b.mult||0)-(a.mult||0))[0];
    if(higher&&Math.random()<.4)doPlayerAction('skill',higher.id);else doPlayerAction('attack');
  };
  window.setAutoCombat = function(){player.autoCombat=!player.autoCombat;autoAccumulator=0;if(player.autoCombat&&!player.combat)startEncounter(false);toast(player.autoCombat?'Auto-combat engaged. It will wait for each action to finish.':'Auto-combat paused.');render();saveApp();};

  // More controlled early encounter pacing: normal foes take a little effort, and the combat screen explains itself.
  const oldCreateEnemy = window.createEnemy;
  window.createEnemy = function(zoneId,boss=false) {
    const e=oldCreateEnemy(zoneId,boss);
    if(zoneId==='greyfen'&&!boss)e.maxHp=e.hp=Math.max(e.hp,70+e.level*8);
    return e;
  };
  const oldStartEncounter = window.startEncounter;
  window.startEncounter = function(boss=false) {
    if(player.travel){toast('You are already on the road.','bad');return;}
    oldStartEncounter(boss);
    if(player.combat){player.combat.phase='ready';player.combat.dropsKnown=true;player.bestiary[player.combat.enemy.name] ||= {seen:0,kills:0};player.bestiary[player.combat.enemy.name].seen++;saveApp();}
  };
  const oldVictory = window.victory;
  window.victory = function() {
    const enemy=player?.combat?.enemy;
    oldVictory();
    if(!player)return;
    if(enemy?.boss){player.waystones ||= ['greyfen'];if(!player.waystones.includes(enemy.zoneId))player.waystones.push(enemy.zoneId);if(enemy.zoneId==='basilica')unlockLore('basilica');if(enemy.zoneId==='crownfall')unlockLore('crownfall');}
    if(enemy){player.bestiary[enemy.name] ||= {seen:1,kills:0};player.bestiary[enemy.name].kills++;}
    player.lastCombatResult={type:'victory',title:enemy?.boss?'Guardian defeated':'Victory',text:`${enemy?.name||'Your opponent'} has been defeated. Check your inventory and chronicle for the rewards.`};
    saveApp();
  };
  const oldDefeat = window.defeat;
  window.defeat = function() {
    const enemy=player?.combat?.enemy;
    oldDefeat();
    if(!player)return;
    player.deathWounds=(player.deathWounds||0)+1;
    player.lastCombatResult={type:'defeat',title:'Defeated',text:`You were driven from the field by ${enemy?.name||'your opponent'}. You lost gold and returned weakened; rest before trying again.`};
    if(player.potions>0)player.potions--;
    saveApp();
  };

  // Travel is a visible journey, not an instant dropdown. Progress pauses with the game closed.
  function isRegionOpen(id) { return player.level>=ZONES[id].min && REGION_ORDER.indexOf(id)<=Math.max(1,Math.floor(player.level/5)+1); }
  function routeDistance(from,to) { const a=REGION_ORDER.indexOf(from),b=REGION_ORDER.indexOf(to);return Math.max(1,Math.abs(a-b)); }
  function travelSeconds(from,to) {
    const distance=routeDistance(from,to);let seconds=6+distance*5;
    if(player.mountTier>0)seconds=Math.ceil(seconds*.62);
    if((player.waystones||[]).includes(from)&&(player.waystones||[]).includes(to))seconds=3;
    return Math.max(3,seconds);
  }
  let lastTravelTick = Date.now();
  function startTravel(target) {
    lastTravelTick = Date.now();
    if(!ZONES[target]||!isRegionOpen(target)){toast('That route is still beyond your reach.','bad');return;}
    if(player.combat){toast('You cannot leave while an enemy is engaged. Retreat first.','bad');return;}
    if(player.travel){toast('You are already travelling.','');return;}
    if(target===player.currentZone){toast('You are already in this region.');return;}
    if(!(REGION_LINKS[player.currentZone]||[]).includes(target)){toast('That route is not connected to your current road. Find an adjacent route first.','bad');return;}
    const seconds=travelSeconds(player.currentZone,target);
    player.travel={from:player.currentZone,to:target,remaining:seconds,total:seconds,startedAt:Date.now()};
    addHistory(`Set out for ${ZONES[target].name}.`,'travel');toast(`Journey started · ${ZONES[target].name}`,'good');activeTab='travel';render();saveApp();playSound('travel');
  }
  function finishTravel() {
    if(!player?.travel)return;
    const {to}=player.travel;player.travel=null;player.currentZone=to;
    if(!player.statsRecord.zonesVisited.includes(to))player.statsRecord.zonesVisited.push(to);
    addHistory(`Arrived in ${ZONES[to].name}.`,'travel');
    if(to==='chapel')unlockLore('drowned');if(to==='blackroot')unlockLore('root');
    toast(`Arrived · ${ZONES[to].name}`,'good');playSound('travel');render();saveApp();
  }
  window.setZone = function(id){startTravel(id);};
  function tickTravel() {
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(90, (now - lastTravelTick) / 1000));
    lastTravelTick = now;
    if(!player?.travel)return;
    player.travel.remaining=Math.max(0,player.travel.remaining-elapsed);
    const el=$('#travel-countdown');if(el)el.textContent=`${Math.ceil(player.travel.remaining)} seconds remaining`;
    const fill=$('#travel-progress-fill');if(fill)fill.style.width=`${100-(player.travel.remaining/player.travel.total*100)}%`;
    if(player.travel.remaining<=0)finishTravel();
  }
  setInterval(tickTravel,500);

  function renderTravel() {
    const t=player.travel;const locations=REGION_ORDER.map(id=>{
      const z=ZONES[id],open=isRegionOpen(id),visited=player.statsRecord.zonesVisited.includes(id),pt=TRAVEL_POINTS[id];
      const canReach=(REGION_LINKS[player.currentZone]||[]).includes(id);const current=player.currentZone===id;
      return `<button class="map-node ${open?'':'fogged'} ${visited?'visited':''} ${current?'current':''}" style="left:${pt.x}%;top:${pt.y}%" data-travel="${id}" ${(!open||current||t||!canReach||player.combat)?'disabled':''} title="${open?`${z.name} · Recommended level ${z.min}–${z.max}`:'The fog has not lifted here.'}"><span class="map-node-symbol">${open?z.symbol:'?'}</span><strong>${open?z.name:'Uncharted Reach'}</strong><small>${open?`Lv ${z.min}–${z.max}`:'Unknown'}</small></button>`;
    }).join('');
    const unknowns=[['unknown1',TRAVEL_POINTS.unknown1],['unknown2',TRAVEL_POINTS.unknown2],['unknown3',TRAVEL_POINTS.unknown3]].map(([id,pt])=>`<div class="map-shadow" style="left:${pt.x}%;top:${pt.y}%"><span>?</span><small>UNMAPPED</small></div>`).join('');
    const current=ZONES[player.currentZone];const routeHint= t?`You are travelling from ${ZONES[t.from].name} to ${ZONES[t.to].name}.`:`Current region: ${current.name}. Only connected, discovered routes can be selected.`;
    const mapPanel=`<div class="panel"><div class="panel-header"><div class="panel-title">THE MARCHES · SURVEY MAP</div><span class="panel-kicker">Unseen lands remain under fog</span></div><div class="panel-body"><div class="world-map"><svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M10 51 L27 28 L45 62 L65 37 L80 17 L88 70"/><path d="M10 51 L16 83 M45 62 L51 12 M65 37 L96 37"/></svg>${unknowns}${locations}</div><div class="map-legend"><span><i class="legend-dot current"></i> Current</span><span><i class="legend-dot visited"></i> Visited</span><span><i class="legend-dot fog"></i> Unmapped</span></div></div></div>`;
    const travelPanel=t?`<div class="panel travel-active"><div class="panel-header"><div class="panel-title">ON THE ROAD</div><span class="tag">JOURNEY IN PROGRESS</span></div><div class="panel-body"><div class="hero-title" style="font-size:20px">${ZONES[t.to].name}</div><p class="small-text muted">${routeHint}</p><div class="travel-progress"><div id="travel-progress-fill" style="width:${100-t.remaining/t.total*100}%"></div></div><div id="travel-countdown" class="travel-countdown">${Math.ceil(t.remaining)} seconds remaining</div><p class="small-text muted">The world only moves while the game is open. You can continue managing your character, but you cannot begin a hunt until you arrive.</p></div></div>`:`<div class="panel"><div class="panel-header"><div class="panel-title">THE CURRENT ROAD</div><span class="panel-kicker">${current.name}</span></div><div class="panel-body"><div class="hero-title" style="font-size:18px">${current.name}</div><p class="small-text muted">${current.description}</p><div class="kv-grid"><div class="kv"><div class="kv-label">Region Visits</div><div class="kv-value">${player.statsRecord.zonesVisited.length}</div></div><div class="kv"><div class="kv-label">Waystones</div><div class="kv-value">${player.waystones.length}</div></div></div><div class="divider"></div><div class="button-row">${player.mountTier?'<span class="tag">MARCHER’S HORSE · ROUTES 35% FASTER</span>':`<button class="button secondary" data-action="buy-mount" ${player.gold<150?'disabled':''}>Buy a Marcher’s Horse · 150 gold</button>`}<span class="small-text muted">Waystones activate after regional guardian victories.</span></div></div></div>`;
    return `<div class="grid two">${mapPanel}${travelPanel}</div><div class="section-heading"><h2>ROUTE NOTES</h2><span>Travel between adjacent regions</span></div><div class="notice">${routeHint} A Marcher’s Horse shortens journeys. Once you have claimed both ends of a waystone route, travel between them takes only a few seconds.</div>`;
  }

  function questData() {
    return [
      {id:'road',title:'Roadside Silence',type:'Main Chronicle',desc:'Thin the scavengers along Greyfen Road. The bell-keeper’s lantern is still burning.',progress:Math.min(5,player.quests.road),goal:5,done:player.completedQuests.includes('road'),zone:'greyfen',reward:'100 gold · 2 Ash'},
      {id:'bell',title:'The Bell at Greyfen',type:'Main Chronicle',desc:'The Bell-Riven Knight has kept the old road closed. Defeat five threats here to draw it out, then challenge it.',progress:player.statsRecord.killsByZone.greyfen||0,goal:5,done:player.quests.bell,zone:'greyfen',reward:'250 gold · 5 Ash · Bell-Breaker title'},
      {id:'chapel',title:'A Choir Beneath the Water',type:'Main Chronicle',desc:player.currentZone==='chapel'?'Thin the chapel’s remaining threats, then face the prior who kept the congregation singing.':'Reach the Drowned Chapel and learn why the congregation never stopped singing.',progress:Math.max(player.quests.chapel||0,player.statsRecord.killsByZone.chapel||0),goal:8,done:player.completedQuests.includes('chapel'),zone:'chapel',reward:'300 gold · 4 Ash'},
      {id:'blackroot',title:'The Thing Under the Trees',type:'Main Chronicle',desc:player.currentZone==='blackroot'?'Hunt the root-eaters and follow the signs beneath the oldest trees.':'Travel to Blackroot Hollow and find what the forest is holding beneath its roots.',progress:Math.max(player.quests.blackroot||0,player.statsRecord.killsByZone.blackroot||0),goal:10,done:player.completedQuests.includes('blackroot'),zone:'blackroot',reward:'450 gold · 6 Ash'},
      {id:'cinderwatch',title:'Orders Written in Glass',type:'Main Chronicle',desc:player.currentZone==='cinderwatch'?'Search the vitrified fortress for the officer who gave the order to burn it.':'Travel to Cinderwatch Ruins and search for the officer who gave the order to burn it.',progress:Math.max(player.quests.cinderwatch||0,player.statsRecord.killsByZone.cinderwatch||0),goal:10,done:player.completedQuests.includes('cinderwatch'),zone:'cinderwatch',reward:'650 gold · 8 Ash'},
      {id:'basilica',title:'The Saint Who Would Not Burn',type:'Main Chronicle',desc:player.currentZone==='basilica'?'Find the first martyr’s hidden record and learn what she was protecting.':'Enter the Ashen Basilica and learn what its first martyr was protecting.',progress:Math.max(player.quests.basilica||0,player.statsRecord.killsByZone.basilica||0),goal:12,done:player.completedQuests.includes('basilica'),zone:'basilica',reward:'900 gold · 12 Ash'},
      {id:'crownfall',title:'A Throne With No Kingdom',type:'Main Chronicle',desc:player.currentZone==='crownfall'?'Find the thing issuing orders from the throne room.':'Reach Crownfall Keep. Whatever still rules there has outlasted its subjects.',progress:Math.max(player.quests.crownfall||0,player.statsRecord.killsByZone.crownfall||0),goal:14,done:player.completedQuests.includes('crownfall'),zone:'crownfall',reward:'1,400 gold · 18 Ash'}
    ];
  }
  function renderQuests() {
    const quests=questData();
    const nextQuest=quests.find(q=>!q.done);
    return `<div class="quest-banner"><div class="hero-overline">THE MAIN CHRONICLE</div><div class="hero-title">The Marches are not waiting for you.</div><p>Follow the road from one region to the next. The story will keep its place here whether you read every page or not.</p><div class="quest-banner-meta"><span class="tag">${quests.filter(q=>q.done).length} / ${quests.length} milestones resolved</span><span class="tag">Current region · ${ZONES[player.currentZone].name}</span></div></div>
      <div class="section-heading"><h2>MAIN STORY OBJECTIVES</h2><span>Next step stays visible</span></div><div class="quest-ledger">${quests.map((q,i)=>{const open=isRegionOpen(q.zone);const active=q===nextQuest&&open;return `<div class="ledger-quest ${q.done?'complete':''} ${active?'active':''} ${!open?'locked':''}"><div class="ledger-index">${q.done?'✓':String(i+1).padStart(2,'0')}</div><div class="ledger-copy"><div class="panel-kicker">${q.type} · ${escape(ZONES[q.zone].name)}</div><strong>${q.title}</strong><p>${q.desc}</p><div class="quest-reward">Reward: ${q.reward}</div>${open&&!q.done?`<div class="quest-meter"><div style="width:${Math.min(100,q.progress/q.goal*100)}%"></div></div><small>${q.id==='bell'?`${q.progress} / ${q.goal} regional kills before guardian appears`:`${q.progress} / ${q.goal} regional encounters`}</small>`:''}</div><div class="ledger-status">${q.done?'<span class="tag">COMPLETE</span>':!open?'<span class="tag fogged-tag">FOGGED</span>':active?'<span class="tag active-tag">NEXT</span>':'<span class="tag">PENDING</span>'}</div></div>`;}).join('')}</div>
      <div class="panel" style="margin-top:16px"><div class="panel-header"><div class="panel-title">FIELD OBJECTIVES</div><span class="panel-kicker">Optional, future-proofed</span></div><div class="panel-body"><div class="quest-row"><div><div class="quest-name">A Collector’s Eye</div><div class="quest-desc">Find 10 pieces of equipment. There are ten slots to fill, and not all pieces are made for the same build.</div></div><span class="quest-progress">${Math.min(10,player.statsRecord.gearFound)}/10</span></div><div class="quest-row"><div><div class="quest-name">A Map in the Making</div><div class="quest-desc">Visit as many distinct regions as the road allows.</div></div><span class="quest-progress">${player.statsRecord.zonesVisited.length}/6</span></div><div class="quest-row"><div><div class="quest-name">Study the Quarry</div><div class="quest-desc">Click known threats in Hunt to inspect their habits and likely rewards.</div></div><span class="quest-progress">${Object.keys(player.bestiary).length} seen</span></div></div></div>`;
  }

  function renderUpdates() {
    const curVer = window.COC_VERSION || VERSION;
    return `<div class="update-intro"><div class="hero-overline">DEVELOPMENT JOURNAL</div><div class="hero-title">The work continues.</div><p>Release notes are written for the player first: clear about what changed, honest about what is unfinished, and careful about story spoilers.</p></div>
      ${NEW_UPDATES.map(u=>`<div class="panel update-panel"><div class="panel-header"><div><div class="panel-title">VERSION ${u.version}</div><div class="panel-kicker">${u.date} · ${u.tag}</div></div>${u.version===curVer?'<span class="tag">CURRENT BUILD</span>':''}</div><div class="panel-body"><h3>What you can notice</h3><ul>${u.safe.map(x=>`<li>${x}</li>`).join('')}</ul>${u.spoilers?.length?`<details open><summary style="display:none">Details</summary><ul>${u.spoilers.map(x=>`<li>${x}</li>`).join('')}</ul></details>`:''}</div></div>`).join('')}
      <div class="notice"><button class="button small secondary" data-action="road-guide">Read the Road Guide again</button></div><div class="notice">The game is still in active development. Features listed in the long-term status document are plans unless this update log explicitly says they are implemented.</div>`;
  }

  function renderHuntExpanded() {
    const z=ZONES[player.currentZone],c=player.combat,d=derived();
    const threats=z.enemies.map(e=>{const seen=player.bestiary[e.name];return `<button class="enemy-list-item enemy-inspect" data-inspect-enemy="${escape(e.name)}" title="Inspect ${escape(e.name)}"><span>${e.symbol} ${e.name}</span><span>${seen?`${seen.kills||0} defeated · ${seen.seen||0} sighted`:e.type+' · ?'}</span></button>`;}).join('');
    const bossSeen=player.bestiary[z.boss.name];
    const busy=turnBusy||Boolean(c&&c.phase&&c.phase!=='ready');
    const skillButtons=(window.allSkills?window.allSkills():[]).filter(s=>s.type==='Active'&&player.unlockedSkills.includes(s.id)).map(s=>{const cd=c?.cooldowns?.[s.id]||0;const disabled=!c||busy||player.mana<(s.mana||0)||cd>0;return `<button class="button skill-combat-button" data-skill="${s.id}" ${disabled?'disabled':''} title="${escape(s.desc)} · Cost ${s.mana||0} mana · Cooldown ${s.cooldown||2} turn(s)"><strong>${s.icon} ${s.name}</strong><small>${s.mana||0} MANA · ${cd>0?`RECOVERY ${cd}`:'READY'}</small></button>`;}).join('');
    const combatStats=`<div class="hunt-stat-strip"><div><small>YOUR HEALTH</small><strong>${number(player.hp)} / ${number(d.maxHp)}</strong></div><div><small>ATTACK</small><strong>${number(d.attack)}</strong></div><div><small>DEFENSE</small><strong>${number(d.defense)}</strong></div><div><small>CRIT</small><strong>${d.crit.toFixed(1)}%</strong></div></div>`;
    const battle=c?`<div class="combat-layout"><div class="panel battle-scene ${c.phase==='player'?'action-player':c.phase==='enemy'?'action-enemy':''}"><div class="battle-topline"><span>${z.name}</span><span>${c.enemy.boss?'GUARDIAN':'HOSTILE CONTACT'} · ROUND ${c.round+1}</span></div><div class="battle-art"><div class="enemy-glyph" title="${escape(c.enemy.description)}">${c.enemy.symbol}</div><div class="battle-impact">${c.phase==='player'?'STRIKE IN MOTION':c.phase==='enemy'?'INCOMING ATTACK':'AWAITING COMMAND'}</div></div><div class="enemy-name">${escape(c.enemy.name)}</div><div class="enemy-subtitle">${escape(c.enemy.type)} · LEVEL ${c.enemy.level} · <button class="text-link" data-inspect-enemy="${escape(c.enemy.name)}">Inspect enemy & drops</button></div><div class="enemy-bars">${bar('ENEMY VITALITY',c.enemy.hp,c.enemy.maxHp,'hp')}</div><div class="divider"></div>${combatStats}
      <div class="combat-command-heading">BASIC COMMANDS</div><div class="combat-actions"><button class="button" data-action="attack" ${busy?'disabled':''} title="A reliable strike. Staffs and wands scale with Magic.">⚔ Basic attack</button><button class="button secondary" data-action="guard" ${busy?'disabled':''} title="Reduce the next incoming hit.">⛨ Guard</button><button class="button secondary" data-action="potion" ${busy||!player.potions?'disabled':''} title="Restore 38% of maximum health.">✚ Ashen Draught (${player.potions})</button><button class="button ghost" data-action="retreat" ${busy?'disabled':''}>Retreat</button></div>
      <div class="combat-command-heading">TECHNIQUES &amp; SPELLS</div><div class="combat-skill-grid">${skillButtons||'<div class="small-text muted">No active techniques learned.</div>'}</div><div class="auto-row"><div class="toggle-label"><span class="toggle ${player.autoCombat?'on':''}" data-action="toggle-auto" role="switch" aria-checked="${player.autoCombat}" title="Toggle optional automatic combat"></span>Auto-combat <span class="dim">· one deliberate turn at a time</span></div><span class="tag">${busy?`RESOLVING ${c.actionLabel||'ACTION'}`:'YOUR TURN'}</span></div></div>
      <div class="panel"><div class="panel-header"><div class="panel-title">ENCOUNTER LOG</div><span class="panel-kicker">Most recent first</span></div><div class="panel-body"><div class="battle-log">${c.log.map(l=>`<p class="${l.cls}">${escape(l.text)}</p>`).join('')}</div><div class="divider"></div>${bar('MANA',player.mana,d.maxMana,'mana')}<div class="small-text muted" style="margin-top:9px">Skills have individual cooldowns. Their descriptions, costs, and recovery are shown before use.</div></div></div></div>`:
      `<div class="panel"><div class="empty-state"><div class="empty-icon">${z.symbol}</div><div class="panel-title" style="margin-bottom:8px">THE ROAD IS QUIET — FOR NOW</div><p>Choose an encounter when you are ready. Each command takes time to play out; the enemy gets a response after your action resolves.</p><div class="button-row" style="justify-content:center;margin-top:12px"><button class="button" data-action="encounter" ${player.travel?'disabled':''}>Seek an encounter</button><button class="button secondary" data-action="boss" ${(player.statsRecord.killsByZone?.[player.currentZone]||0)<5||player.travel?'disabled':''}>Challenge guardian</button></div></div></div>`;
    const result=player.lastCombatResult?`<div class="combat-result ${player.lastCombatResult.type}"><strong>${escape(player.lastCombatResult.title)}</strong><span>${escape(player.lastCombatResult.text)}</span><button class="text-link" data-action="dismiss-result">Dismiss</button></div>`:'';
    const restCost=Math.max(10,player.level*8);const restPanel=`<div class="panel"><div class="panel-header"><div class="panel-title">WAYSTATION</div><span class="panel-kicker">Rest and resupply</span></div><div class="panel-body"><p class="small-text muted">The roadside shelters are plain, but the fire is kept lit. A short rest restores your health and mana; an Ashen Draught can be bought for the next fight.</p><div class="button-row"><button class="button secondary" data-action="rest" ${c||player.travel||player.gold<restCost?'disabled':''}>Rest · ${restCost} gold</button><button class="button secondary" data-action="buy-potion" ${c||player.travel||player.gold<25?'disabled':''}>Buy Draught · 25 gold</button></div><div class="small-text muted" style="margin-top:8px">Current supplies: ${player.potions} draught(s) · Rest and resupply are unavailable during combat or travel.</div></div></div>`;
    return `${result}<div class="grid two"><div class="panel"><div class="panel-header"><div class="panel-title">FIELD STATUS</div><span class="panel-kicker">Live character values</span></div><div class="panel-body">${combatStats}<div class="kv-grid"><div class="kv"><div class="kv-label">Mana</div><div class="kv-value">${number(player.mana)} / ${number(d.maxMana)}</div></div><div class="kv"><div class="kv-label">XP to next level</div><div class="kv-value">${number(xpNeeded(player.level)-player.xp)}</div></div><div class="kv"><div class="kv-label">Attribute points</div><div class="kv-value">${player.statPoints}</div></div><div class="kv"><div class="kv-label">Skill points</div><div class="kv-value">${player.skillPoints}</div></div></div></div></div>${restPanel}</div>
      <div class="section-heading"><h2>REGION FIELD NOTES</h2><span>${z.name} · Recommended ${z.min}–${z.max}</span></div><div class="panel"><div class="panel-header"><div class="panel-title">${z.name}</div><span class="panel-kicker">${(player.statsRecord.killsByZone?.[player.currentZone]||0)} regional kills</span></div><div class="panel-body"><p class="small-text muted">${z.description}</p><div class="enemy-list">${threats}<button class="enemy-list-item enemy-inspect boss-entry" data-inspect-enemy="${escape(z.boss.name)}"><span>${z.boss.symbol} ${z.boss.name}</span><span>${bossSeen?`${bossSeen.kills||0} defeated · ${bossSeen.seen||0} sighted`:'Guardian · undiscovered'}</span></button></div><div class="button-row" style="margin-top:10px"><button class="button" data-action="encounter" ${c||player.travel?'disabled':''}>Seek an encounter</button><button class="button secondary" data-action="boss" ${c||player.travel||(player.statsRecord.killsByZone?.[player.currentZone]||0)<5?'disabled':''}>Challenge guardian</button><button class="button ghost" data-tab="travel">Open world map</button></div></div></div>
      <div class="section-heading"><h2>ENCOUNTER</h2><span>${c?'Combat in progress':'Ready when you are'}</span></div>${battle}`;
  }

  // Enemy inspection provides useful drop odds, and tracks what has actually been seen.
  function inspectEnemy(name) {
    const found=Object.entries(ZONES).flatMap(([zoneId,z])=>[...z.enemies,z.boss].map(e=>({...e,zoneId}))).find(e=>e.name===name);
    if(!found)return;
    const record=player.bestiary[name]||{seen:0,kills:0};
    const foundDrops=Object.entries(record.discoveredDrops||{});
    const foundDropHtml=foundDrops.length?foundDrops.map(([item,data])=>`<div class="drop-found-row"><span>${escape(item)}</span><strong>${String(data.rarity).toUpperCase()} · ×${data.count}</strong></div>`).join(''):'<p class="small-text muted">No equipment finds from this creature have been recorded on this save yet.</p>';
    const isK2=/sablecrossing|gallowsreach|mourningcourt|sundervale|blackconcord|lastdawn/.test(found.zoneId);
    const odds=isK2?[['Common','52%'],['Uncommon','30%'],['Rare','13.5%'],['Legendary','3.9%'],['Mythical','0.6%']]:[['Common','52%'],['Uncommon','30%'],['Rare','18%']];
    $('#modal').innerHTML=`<div class="eyebrow">FIELD BESTIARY · ${escape(found.type)}</div><h2>${found.symbol} ${escape(found.name)}</h2><p class="modal-intro">${escape(found.desc)}</p><div class="kv-grid"><div class="kv"><div class="kv-label">Observed</div><div class="kv-value">${record.seen||0}</div></div><div class="kv"><div class="kv-label">Defeated</div><div class="kv-value">${record.kills||0}</div></div><div class="kv"><div class="kv-label">Region</div><div class="kv-value">${escape(ZONES[found.zoneId].name)}</div></div><div class="kv"><div class="kv-label">Threat Level</div><div class="kv-value">${ZONES[found.zoneId].min}–${ZONES[found.zoneId].max}</div></div></div><div class="divider"></div><div class="panel-kicker">RECORDED FINDS</div><div class="enemy-drop-record">${foundDropHtml}</div><div class="divider"></div><div class="panel-kicker">FIELD REWARDS · CURRENT DROP TABLE</div><p class="small-text muted">Regular threats have a 66% chance to leave equipment; guardians always leave an item. This build uses a shared gear pool, with each enemy’s finds recorded below. ${isK2?'Kingdom 2 drops up to Mythical.':'Kingdom 1 drops up to Rare.'}</p><div class="drop-chances">${odds.map(([r,v])=>`<div><span>${r}</span><strong>${v}</strong></div>`).join('')}</div><div class="notice" style="margin-top:14px">The bestiary records sightings, defeats, and the equipment found from each enemy. The Namewright’s Seal is exceptionally scarce and only begins appearing from level 10 onward.</div><div class="modal-footer"><button class="button" id="close-bestiary">Close</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');$('#close-bestiary').onclick=()=>$('#modal-backdrop').classList.add('hidden');
  }

  function restAtWaystation() {
    if(player.combat||player.travel)return;
    const cost=Math.max(10,player.level*8);if(player.gold<cost){toast(`A proper rest costs ${cost} gold.`,'bad');return;}
    player.gold-=cost;const d=derived();const hp=Math.max(0,d.maxHp-player.hp),mana=Math.max(0,d.maxMana-player.mana);player.hp=d.maxHp;player.mana=d.maxMana;player.deathWounds=Math.max(0,(player.deathWounds||0)-1);
    addHistory(`Rested at a waystation. Restored ${number(hp)} health and ${number(mana)} mana.`,'rest');toast('Rested. Health and mana fully restored.','good');playSound('heal');render();saveApp();
  }
  window.completeRestNow = restAtWaystation;
  function buyDraught() { if(player.combat||player.travel){toast('Wait until you are out of combat and travel to buy supplies.','bad');return;}if(player.gold<25){toast('You need 25 gold for an Ashen Draught.','bad');return;}player.gold-=25;player.potions++;addHistory('Bought an Ashen Draught for 25 gold.','purchase');toast('Ashen Draught added to supplies.','good');render();saveApp(); }
  function buyMount() { if(player.mountTier||player.gold<150)return;player.gold-=150;player.mountTier=1;addHistory('Bought a Marcher’s Horse. Travel time is reduced.','purchase');toast('A Marcher’s Horse is now yours.','good');render();saveApp(); }

  // Quest tracking progresses alongside existing rewards; never resets an existing save.
  const oldCheckQuests=window.checkQuests;
  window.checkQuests=function(){
    oldCheckQuests();
    const z=player.currentZone;const count=player.statsRecord.killsByZone?.[z]||0;
    const defs={chapel:{goal:8,reward:300,ash:4,title:'The Chapel’s Last Verse'},blackroot:{goal:10,reward:450,ash:6,title:'Root and Remnant'},cinderwatch:{goal:10,reward:650,ash:8,title:'Glass Orders'},basilica:{goal:12,reward:900,ash:12,title:'The First Martyr'},crownfall:{goal:14,reward:1400,ash:18,title:'The Uncrowned'} };
    const def=defs[z];if(def){player.quests[z]=Math.max(player.quests[z]||0,count);}
    if(def&&!player.completedQuests.includes(z)&&count>=def.goal){player.completedQuests.push(z);player.gold+=def.reward;player.ash+=def.ash;addHistory(`Quest completed: ${def.title}.`,'quest');toast(`Quest complete · ${def.title}`,'good');}
  };
  const oldUnlockLore=window.unlockLore;
  window.unlockLore=function(id){
    oldUnlockLore(id);
  };

  // A separate ledger and travel page, plus the new build changelog.
  const PAGE = {
    overview:['THE ROAD BEGINS','Chronicle Overview','A living account of what you have survived and what the road is asking of you next.'],
    hunt:['THE GLOAM MARCHES','Hunt & Expeditions','Study the field, prepare properly, then choose what you are willing to risk.'],
    travel:['ROUTES & WAYSTONES','Travel the Marches','The map is larger than the roads you know. Fog lifts as your chronicle advances.'],
    quests:['MAIN CHRONICLE','Quest Ledger','A clear record of the next steps, completed milestones, and the rewards still ahead.'],
    character:['THE SELF THAT ENDURES','Character Profile','Your origin, attributes, and hard-won growth.'],
    inventory:['RELICS & REMNANTS','Inventory & Equipment','Ten slots, careful comparisons, and objects worth keeping.'],
    skills:['DISCIPLINES OF POWER','Skill Grimoire','Choose your techniques carefully; their power comes with a rhythm and a cost.'],
    journal:['FRAGMENTS OF THE MARCHES','Journal & Lore','The story is here when you want it. The road never requires you to read every page.'],
    records:['A LIFE MEASURED IN DEEDS','Records & Achievements','A living account of your accomplishments, discoveries, and time in the Marches.'],
    updates:['DEVELOPMENT JOURNAL',`Update Log · v${VERSION}`,'Changes, fixes, new features, and the work still ahead.']
  };
  const BASE_RENDER=OLD.render;
  window.render=function(){
    if(!player){window.showCharacterCreation(false);return;}
    ensurePlayerSchema(player);
    const meta=PAGE[activeTab]||PAGE.overview;
    $('#page-eyebrow').textContent=meta[0];$('#page-title').textContent=activeTab==='updates'?`Update Log · v${window.COC_VERSION||VERSION}`:meta[1];$('#page-description').textContent=meta[2];
    $('#gold-count').textContent=number(player.gold);$('#shard-count').textContent=number(player.ash);
    $('#side-location').textContent=player.travel?`Travelling to ${ZONES[player.travel.to].name}`:ZONES[player.currentZone].name;
    $('#side-location-level').textContent=player.travel?`${Math.ceil(player.travel.remaining)} seconds on the road`:`Recommended level ${ZONES[player.currentZone].min}–${ZONES[player.currentZone].max}`;
    $$('.nav-button,.mobile-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===activeTab));
    const root=$('#view-root');
    const pages={travel:window.renderTravel||renderTravel,quests:window.renderQuests||renderQuests,updates:window.renderUpdates||renderUpdates,hunt:window.renderHuntExpanded||renderHuntExpanded};
    if(pages[activeTab])root.innerHTML=pages[activeTab]();
    else BASE_RENDER();
    if(activeTab==='character')root.insertAdjacentHTML('beforeend',`<div class="panel live-derived-panel"><div class="panel-header"><div class="panel-title">LIVE COMBAT PROFILE</div><span class="panel-kicker">Including equipped gear</span></div><div class="panel-body"><div class="kv-grid">${[['Attack',derived().attack],['Spell Power',derived().magic],['Defense',derived().defense],['Max Health',derived().maxHp],['Max Mana',derived().maxMana],['Critical Chance',derived().crit.toFixed(1)+'%'],['Dodge Chance',derived().dodge.toFixed(1)+'%']].map(([k,v])=>`<div class="kv"><div class="kv-label">${k}</div><div class="kv-value">${v}</div></div>`).join('')}</div></div></div>`);

    if(activeTab==='records') {
      root.querySelectorAll('.achievement').forEach((el,i)=>{
        const a=ACHIEVEMENTS[i];if(!a)return;el.dataset.rarity=a.rarity;
        const desc=el.querySelector('.achievement-desc');if(desc&&!desc.nextElementSibling)desc.insertAdjacentHTML('afterend',`<small class="achievement-rarity">${a.rarity.toUpperCase()}</small>`);
      });
    }
    if(activeTab==='character') {
      const sources={Wayfarer:'Granted when a chronicle begins.', 'Road-Blooded':'Defeat your first enemy.','Bell-Breaker':'Defeat the Bell-Riven Knight.','Rising Name':'Reach character level 5.','Relic-Seeker':'Find ten pieces of equipment.','March-Worn':'Defeat one hundred enemies.','Lorekeeper':'Discover three lore fragments.','Road-Atlas':'Visit five regions.','Oathbreaker':'Defeat two regional guardians.','Ashen Scholar':'Discover every currently available lore fragment.','Gilt-Handed':'Earn ten thousand gold across this chronicle.'};
      root.querySelectorAll('[data-title]').forEach(el=>el.title=sources[el.dataset.title]||'Earned through a deed recorded in the chronicle.');
    }
    applyVisualSettings();
  };

  // Add a compact next step to the overview without turning the story into a wall of text.
  const originalOverview=window.renderOverview;
  window.renderOverview=function(){
    const html=originalOverview();
    const next=questData().find(q=>!q.done);
    const open=next?isRegionOpen(next.zone):false;
    const alreadyThere=next&&player.currentZone===next.zone;
    const title=next?next.title:'The known road has been walked';
    const description=!next?'The known story milestones are complete. The next territories and endgame chapters will arrive in future releases.':!open?`The next chapter lies in ${ZONES[next.zone].name}. Reach level ${ZONES[next.zone].min} to open that route.`:alreadyThere?next.desc:`Travel to ${ZONES[next.zone].name} to continue: ${next.desc}`;
    const targetTab=next&&open&&!alreadyThere?'travel':next?'quests':'travel';
    const buttonLabel=next&&open&&!alreadyThere?'Open Travel Map':next?'Open Quest Ledger':'Review the World Map';
    const card=`<div class="quest-next"><div class="eyebrow">SUGGESTED NEXT STEP</div><strong>${escape(title)}</strong><p>${escape(description)}</p><button class="button small secondary" data-tab="${targetTab}">${buttonLabel}</button></div>`;
    return html.replace('<div class="grid two">',`${card}<div class="grid two">`);
  };

  // Menu settings are additive: retain all original save archive / import / export actions.
  const baseSettings=OLD.openSettings;
  window.openSettings=function(){
    baseSettings();
    const footer=$('#modal .modal-footer');
    if(!footer)return;
    const settingsBlock=`<div class="divider"></div><div class="panel-title">APPEARANCE & COMBAT FEEL</div>
      <div class="settings-row"><div><div class="settings-name">Interface size</div><div class="settings-desc"></div></div><select class="settings-select" id="ui-scale"><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Very Large</option></select></div>
      <div class="settings-row"><div><div class="settings-name">Visual theme</div><div class="settings-desc"></div></div><select class="settings-select" id="theme-select"><option value="ember">Ember & Brass</option><option value="midnight">Midnight Blue</option><option value="verdant">Rotwood Green</option><option value="bloodmoon">Blood Moon</option><option value="frost">Pale Frost</option></select></div>
      <div class="settings-row"><div><div class="settings-name">Combat pacing</div><div class="settings-desc">How long each action takes before its result appears.</div></div><select class="settings-select" id="combat-tempo"><option value="quick">Quick</option><option value="measured">Measured</option><option value="cinematic">Cinematic</option></select></div>`;
    footer.insertAdjacentHTML('beforebegin',settingsBlock);
    $('#ui-scale').value=String(app.settings.uiScale||1.0);$('#theme-select').value=app.settings.theme||'ember';$('#combat-tempo').value=app.settings.combatTempo||'measured';
    $('#ui-scale').onchange=e=>{app.settings.uiScale=Number(e.target.value);applyVisualSettings();saveApp();};
    $('#theme-select').onchange=e=>{app.settings.theme=e.target.value;applyVisualSettings();saveApp();playSound('click');};
    $('#combat-tempo').onchange=e=>{app.settings.combatTempo=e.target.value;saveApp();toast(`Combat pacing set to ${e.target.options[e.target.selectedIndex].text}.`);};
  };

  const settingsButton=$('#settings-button');
  if(settingsButton){const replacement=settingsButton.cloneNode(true);settingsButton.replaceWith(replacement);replacement.addEventListener('click',window.openSettings);}

  const originalPlaySound = window.playSound;
  window.playSound = function(kind='hit') {
    if (!app.settings.sound) return;
    if (!['click','travel','heal','notify'].includes(kind)) return originalPlaySound(kind);
    try {
      const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
      const ctx=window.__cocAudio||(window.__cocAudio=new AudioCtx());if(ctx.state==='suspended')ctx.resume();
      const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
      const preset={click:[620,430,.045,'sine'],travel:[280,520,.24,'triangle'],heal:[420,680,.2,'sine'],notify:[500,720,.12,'triangle']}[kind];
      osc.type=preset[3];osc.frequency.setValueAtTime(preset[0],now);osc.frequency.exponentialRampToValueAtTime(preset[1],now+preset[2]);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(kind==='click'?.018:.035,now+.01);gain.gain.exponentialRampToValueAtTime(.0001,now+preset[2]);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+preset[2]+.02);
    } catch(err) { console.debug('Optional sound effect unavailable:',err); }
  };

  // Event handling extensions; original listener remains responsible for its original actions.
  document.addEventListener('click',e=>{
    const tab=e.target.closest('[data-tab]');if(tab){playSound('click');return;}
    const generic=e.target.closest('[data-skill],[data-stat],[data-equip],[data-buy-skill],[data-unequip],[data-title]');if(generic)playSound('click');
    const inspect=e.target.closest('[data-inspect-enemy]');if(inspect){(window.inspectEnemy||inspectEnemy)(inspect.dataset.inspectEnemy);return;}
    const compare=e.target.closest('[data-compare-item]');if(compare){showItemCompare(compare.dataset.compareItem);return;}
    const use=e.target.closest('[data-use-item]');if(use){window.useInventoryItem(use.dataset.useItem);return;}
    const travel=e.target.closest('[data-travel]');if(travel){startTravel(travel.dataset.travel);return;}
    const bulk=e.target.closest('[data-allocate-all]');if(bulk){allocateAllStat(bulk.dataset.allocateAll);return;}
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(action==='road-guide'){introScreen(true);return;}
    if(action==='rest'){(window.startTimedRest||restAtWaystation)();return;}
    if(action==='buy-potion'){buyDraught();return;}
    if(action==='buy-mount'){buyMount();return;}
    if(action==='dismiss-result'){player.lastCombatResult=null;render();saveApp();return;}
    if(action==='encounter'||action==='boss'||action==='attack'||action==='guard'||action==='potion'||action==='toggle-auto'){playSound('click');return;}
  });

  // Travel is elapsed-time based while this page is open; a fresh load resets its clock, so closed-game time never counts.
  let lastTravelSave=Date.now();
  setInterval(()=>{
    if(!player||document.visibilityState!=='visible')return;
    const now=Date.now();
    if(player.travel&&now-lastTravelSave>2500){lastTravelSave=now;saveApp();}
  },500);

  // Fresh character creation should start with the tutorial; an existing character never gets interrupted.
  if (player) { window.checkAchievements(); window.checkQuests(); saveApp(); render(); }
  else { window.showCharacterCreation(false); }

})();
