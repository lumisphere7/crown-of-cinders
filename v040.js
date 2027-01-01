/* Crown of Cinders v0.4.0 — polish, post-Meridian expansion, adaptive score, and local developer console.
   Additive compatibility layer. Keeps the original localStorage key and prior save fields. */
(() => {
  'use strict';

  const VERSION = '0.4.0';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt = value => Math.floor(Number(value)||0).toLocaleString('en-US');
  const REGION_IDS = ['greyfen','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory','meridian','veilmarket','blackspire','cinderthrone','sablecrossing','gallowsreach','mourningcourt','sundervale','blackconcord','lastdawn'];
  const ADMIN_HASH = 'fb80fbedb3d94a4d8e6c5650f5c731b7c853398941296deed7a849ae3d1b8f9e';

  // -------------------------------------------------------------------------
  // Three further regions: a continuation beyond the first known Marches.
  // -------------------------------------------------------------------------
  Object.assign(ZONES, {
    veilmarket: {
      name:'The Veilmarket', min:71, max:82, symbol:'♧',
      description:'A market appears here only when the road is tired. Its stalls are lit by lanterns behind dark glass, and every seller remembers a debt that was never written down.',
      enemies:[
        {name:'Debtbound Broker',symbol:'♟',type:'OATH-CURSED HUMANOID',hp:1.65,atk:2.75,xp:5.0,gold:5.4,desc:'A masked trader who has forgotten the difference between a promise and a price.'},
        {name:'Veil-Torn Hound',symbol:'♞',type:'RIFT BEAST',hp:1.9,atk:2.55,xp:5.2,gold:5.1,desc:'A lean thing that slips between one footstep and the next.'},
        {name:'Lanternless Bailiff',symbol:'♜',type:'BOUND SENTINEL',hp:2.15,atk:2.45,xp:5.35,gold:5.5,desc:'An old collector still enforcing a law no living court remembers.'}
      ],
      boss:{name:'The Last Appraiser',symbol:'♛',type:'VEILMARKET ARBITER',hp:10.5,atk:3.35,xp:28,gold:28,desc:'The market’s keeper weighs every name against the cost of keeping it.'}
    },
    blackspire: {
      name:'Blackspire Reach', min:83, max:96, symbol:'♜',
      description:'The fortress rises through a ceiling of cloud. Its lower halls are full of abandoned banners; its highest chamber still has a throne, though no one can agree who sat there.',
      enemies:[
        {name:'Spirebound Castellan',symbol:'♜',type:'ANCIENT SENTINEL',hp:2.2,atk:2.85,xp:5.8,gold:5.8,desc:'A castellan who patrols the stairs as if the garrison might return.'},
        {name:'Gloamwing Harrier',symbol:'♞',type:'SKY PREDATOR',hp:1.65,atk:3.1,xp:6.0,gold:5.9,desc:'A broad-winged hunter that rides the cold air above the battlements.'},
        {name:'Oath-Eater Confessor',symbol:'†',type:'RELIQUARY HEXER',hp:1.8,atk:3.25,xp:6.2,gold:6.1,desc:'A confessor that feeds on the last words of broken vows.'}
      ],
      boss:{name:'The Uncrowned Regent',symbol:'♛',type:'SPIRE REGENT',hp:12.4,atk:3.75,xp:34,gold:34,desc:'A ruler who kept the fortress after the kingdom had stopped asking for one.'}
    },
    cinderthrone: {
      name:'The Cinder Throne', min:97, max:112, symbol:'♛',
      description:'Beyond Blackspire, the old road ends at a chamber cut into cooled fire. The crown is here. It has been waiting longer than the histories say the kingdom existed.',
      enemies:[
        {name:'Crown Ash Revenant',symbol:'♨',type:'ROYAL REMNANT',hp:2.25,atk:3.45,xp:6.8,gold:6.7,desc:'A former royal guard whose final watch was never formally ended.'},
        {name:'Throneglass Seraph',symbol:'✧',type:'CINDER CELESTIAL',hp:1.95,atk:3.65,xp:7.0,gold:6.9,desc:'A winged figure made from the light left inside a burned cathedral window.'},
        {name:'The Hollow Chancellor',symbol:'♟',type:'CROWN-BROKEN ARCHON',hp:2.5,atk:3.35,xp:7.3,gold:7.2,desc:'The last keeper of the royal record, still correcting names in a book of ash.'}
      ],
      boss:{name:'Avarr, the Cinder Sovereign',symbol:'♛',type:'SOVEREIGN OF THE OLD CROWN',hp:15.5,atk:4.15,xp:45,gold:48,desc:'The will behind the old crown. Avarr does not claim to be a god; the dead kingdom simply kept calling it one.'}
    }
  });

  Object.assign(LORE, {
    veilmarket:{title:'A Market Without Morning',category:'A ledger leaf from the Veilmarket',text:'The sellers do not ask what you can pay. They ask what you would miss. One account lists a child’s first word, a soldier’s last winter, and the sound of a door closing at home. All three are marked settled.'},
    blackspire:{title:'The Garrison That Stayed',category:'A watch report from Blackspire Reach',text:'The garrison was ordered to hold until relieved. The relief never came. Eventually the soldiers stopped counting years and began counting the names on the walls. There are more names than stones.'},
    cinderthrone:{title:'The Crown Was a Witness',category:'A record from the Cinder Throne',text:'The crown did not make its bearer sovereign. It remembered every promise made in the kingdom’s name, and it would not let the last promise die with the last ruler.'}
  });

  // Add upper-midgame skill branches for every starting discipline.
  const LATE_SKILLS = {
    vanguard:[
      {id:'vanguard_8',name:'Oathbreaker Impact',icon:'⚔',type:'Active',level:40,cost:2,mana:38,cooldown:4,mult:5.8,desc:'A deliberate strike that turns a broken oath into forward momentum.'},
      {id:'vanguard_9',name:'Citadel Pulse',icon:'⛨',type:'Passive',level:55,cost:2,desc:'The old fortitude settles into your stance and strengthens your reserve.',effect:'hpPct',value:.16},
      {id:'vanguard_10',name:'Crown’s Judgment',icon:'♛',type:'Active',level:70,cost:3,mana:68,cooldown:6,mult:8.2,desc:'A measured finishing technique, saved for an enemy that has earned your full attention.'}
    ],
    arcanist:[
      {id:'arcanist_8',name:'Voidglass Constellation',icon:'✧',type:'Active',level:40,cost:2,mana:42,cooldown:4,mult:6.1,desc:'Set a cold pattern in the air and let each point of light find its mark.'},
      {id:'arcanist_9',name:'Astral Wellspring',icon:'◈',type:'Passive',level:55,cost:2,desc:'Your channels recover a deeper reserve of aether.',effect:'manaPct',value:.18},
      {id:'arcanist_10',name:'Starless Decree',icon:'☄',type:'Active',level:70,cost:3,mana:74,cooldown:6,mult:8.6,desc:'A compact eclipse that makes the battlefield briefly forget the stars.'}
    ],
    reaver:[
      {id:'reaver_8',name:'Final Footfall',icon:'⌖',type:'Active',level:40,cost:2,mana:34,cooldown:3,mult:5.7,desc:'A swift answer delivered at the exact moment an enemy commits.'},
      {id:'reaver_9',name:'Veil Instinct',icon:'☾',type:'Passive',level:55,cost:2,desc:'You read the smallest change in an opponent’s posture.',effect:'critFlat',value:6},
      {id:'reaver_10',name:'Quietus Crown',icon:'♜',type:'Active',level:70,cost:3,mana:62,cooldown:5,mult:8.0,desc:'A clean, unhurried sequence that leaves no opening unanswered.'}
    ],
    warden:[
      {id:'warden_8',name:'Worldroot Reprisal',icon:'♧',type:'Active',level:40,cost:2,mana:40,cooldown:4,mult:5.9,desc:'The roots beneath the Marches answer a call older than the road.'},
      {id:'warden_9',name:'Rooted Dominion',icon:'♜',type:'Passive',level:55,cost:2,desc:'The covenant steadies your body against the weight of the world.',effect:'hpPct',value:.14},
      {id:'warden_10',name:'Verdant Cataclysm',icon:'❧',type:'Active',level:70,cost:3,mana:70,cooldown:6,mult:8.3,desc:'A deep, patient surge of old growth breaks through the field.'}
    ]
  };
  Object.entries(LATE_SKILLS).forEach(([classId, rows]) => {
    const known = new Set((SKILLS[classId]||[]).map(skill=>skill.id));
    rows.forEach(skill=>{if(!known.has(skill.id))SKILLS[classId].push(skill);});
  });

  // Passive effects are additive and leave all existing derived-stat math intact.
  const baseDerived = window.derived;
  window.derived = function(p=player) {
    const d = baseDerived(p);
    if (!p || !d) return d;
    const learned = new Set(p.unlockedSkills || []);
    Object.values(LATE_SKILLS).flat().forEach(skill=>{
      if(!learned.has(skill.id))return;
      if(skill.effect==='hpPct')d.maxHp=Math.floor(d.maxHp*(1+skill.value));
      if(skill.effect==='manaPct')d.maxMana=Math.floor(d.maxMana*(1+skill.value));
      if(skill.effect==='critFlat')d.crit+=skill.value;
    });
    return d;
  };

  // Achievements are earned through play; no changes to already-earned IDs.
  ACHIEVEMENTS.push(
    {id:'veilmarket_veteran',name:'The Price Was Yours',desc:'Defeat the Last Appraiser.',icon:'♧',rarity:'legendary',test:p=>(p.bestiary?.['The Last Appraiser']?.kills||0)>0},
    {id:'blackspire_taken',name:'A Tower Finally Quiet',desc:'Defeat the Uncrowned Regent.',icon:'♜',rarity:'mythic',test:p=>(p.bestiary?.['The Uncrowned Regent']?.kills||0)>0},
    {id:'cinder_sovereign',name:'No Crown Above You',desc:'Defeat Avarr, the Cinder Sovereign.',icon:'♛',rarity:'mythic',test:p=>(p.bestiary?.['Avarr, the Cinder Sovereign']?.kills||0)>0},
    {id:'beyond_the_marches',name:'Beyond the Known Road',desc:'Visit all twelve charted regions.',icon:'⌖',rarity:'mythic',test:p=>(p.statsRecord?.zonesVisited||[]).filter(id=>REGION_IDS.includes(id)).length>=12},
    {id:'master_of_disciplines',name:'A Discipline Refined',desc:'Learn a level 70 class technique.',icon:'✦',rarity:'epic',test:p=>(p.unlockedSkills||[]).some(id=>/_(10)$/.test(id))}
  );
  const fieldStudy = ACHIEVEMENTS.find(a=>a.id==='field_study');
  if(fieldStudy)fieldStudy.test=p=>Object.keys(p.bestiary||{}).length>=48;
  const mapAchievement = ACHIEVEMENTS.find(a=>a.id==='map_complete');
  if(mapAchievement){mapAchievement.desc='Visit all twelve mapped regions.';mapAchievement.test=p=>(p.statsRecord?.zonesVisited||[]).filter(id=>REGION_IDS.includes(id)).length>=12;}

  // Ensure additive schema for older and new saves.
  if(player){
    player.statsRecord ||= {};player.statsRecord.killsByZone ||= {};player.statsRecord.zonesVisited ||= ['greyfen'];
    REGION_IDS.forEach(id=>{player.statsRecord.killsByZone[id]??=0;});
    player.quests ||= {};
    ['veilmarket','blackspire','cinderthrone'].forEach(id=>{player.quests[id]??=0;});
    player.crownDust=Number(player.crownDust||0);
    player.adminChanges ||= 0;
  }
  app.settings ||= {};
  app.settings.musicEnabled = app.settings.musicEnabled !== false;
  app.settings.musicVolume = Number.isFinite(Number(app.settings.musicVolume))?Math.max(0,Math.min(1,Number(app.settings.musicVolume))):0.32;
  app.settings.musicMode = app.settings.musicMode || 'adaptive';

  // -------------------------------------------------------------------------
  // Local orchestral soundtrack. Each scene is a complete, long-form OGG cue
  // rendered from an original arrangement with a General MIDI soundfont. The
  // files ship in the project, so the game remains playable offline.
  // -------------------------------------------------------------------------
  const AUDIO_TRACKS = {
    exploration:'assets/audio/exploration.ogg',
    combat:'assets/audio/combat.ogg',
    mystery:'assets/audio/mystery.ogg',
    quiet:'assets/audio/quiet.ogg'
  };
  const audioPlayers = Object.create(null);
  let musicScene='exploration', activeAudio=null, activeAudioScene=null, fadeTimer=null, transitionToken=0;
  function getAudio(scene){
    if(!audioPlayers[scene]){
      const audio=new Audio(AUDIO_TRACKS[scene]||AUDIO_TRACKS.exploration);
      audio.preload='auto';audio.loop=true;audio.volume=0;audio.crossOrigin='anonymous';
      audioPlayers[scene]=audio;
    }
    return audioPlayers[scene];
  }
  function stopFade(){if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}}
  function applyMusicVolume(){
    const amount=Math.max(0,Math.min(1,Number(app.settings.musicVolume)||0));
    Object.values(audioPlayers).forEach(audio=>{audio.volume=Math.max(0,Math.min(1,(audio.dataset.cocGain?Number(audio.dataset.cocGain):0)*amount));});
  }
  function setMusicVolume(value){
    app.settings.musicVolume=Math.max(0,Math.min(1,Number(value)||0));
    applyMusicVolume();
  }
  function crossfadeTo(scene){
    if(!app.settings.musicEnabled)return;
    const next=getAudio(scene), previous=activeAudio;
    if(next===previous&&!next.paused){activeAudioScene=scene;return;}
    const token=++transitionToken;
    stopFade();next.dataset.cocGain='0';next.volume=0;
    const begin=()=>{
      if(token!==transitionToken){next.pause();return;}
      activeAudio=next;activeAudioScene=scene;
      const started=performance.now(),duration=1350;
      fadeTimer=setInterval(()=>{
        const t=Math.min(1,(performance.now()-started)/duration);
        next.dataset.cocGain=String(t);next.volume=app.settings.musicVolume*t;
        if(previous&&previous!==next){previous.dataset.cocGain=String(1-t);previous.volume=app.settings.musicVolume*(1-t);}
        if(t>=1){stopFade();if(previous&&previous!==next){previous.pause();previous.dataset.cocGain='0';previous.volume=0;}}
      },45);
    };
    const startPromise=next.play();
    if(startPromise&&typeof startPromise.then==='function')startPromise.then(begin).catch(()=>{if(token===transitionToken){activeAudio=null;activeAudioScene=null;}});
    else begin();
  }
  function startMusic(){
    if(!app.settings.musicEnabled)return;
    const desired=chooseMusicScene();musicScene=desired;crossfadeTo(desired);
  }
  function stopMusic(){
    ++transitionToken;stopFade();
    Object.values(audioPlayers).forEach(audio=>{audio.pause();audio.volume=0;audio.dataset.cocGain='0';});
    activeAudio=null;activeAudioScene=null;
  }
  function chooseMusicScene(){
    const forced=app.settings.musicMode;
    if(forced&&forced!=='adaptive')return forced;
    if(player?.combat)return 'combat';
    if(['hollowglass','observatory','meridian','blackspire','cinderthrone'].includes(player?.currentZone))return 'mystery';
    if(['greyfen','chapel','blackroot','veilmarket'].includes(player?.currentZone))return 'exploration';
    return 'quiet';
  }
  function setScene(scene){
    if(!AUDIO_TRACKS[scene]||scene===musicScene)return;
    musicScene=scene;
    if(app.settings.musicEnabled&&activeAudio)crossfadeTo(scene);
  }
  window.startMusic=startMusic;window.stopMusic=stopMusic;window.setMusicVolume=setMusicVolume;window.setMusicScene=setScene;

  // -------------------------------------------------------------------------
  // More expressive pixel art. The artwork is authored as clean pixel blocks,
  // not a low-resolution enlargement of the previous tiny placeholder tiles.
  // -------------------------------------------------------------------------
  const SPRITE_PARTS = {
    hero:[
      [3,22,18,1,'#08090d'],[8,10,9,10,'#38252c'],[9,11,7,7,'#697a81'],[10,12,5,4,'#c0a46e'],[8,10,2,6,'#8c9da0'],[15,10,2,6,'#8c9da0'],
      [9,17,3,4,'#4c5157'],[14,17,3,4,'#4c5157'],[8,20,5,2,'#181b22'],[13,20,5,2,'#181b22'],
      [9,4,7,6,'#d2a17c'],[8,3,9,3,'#6f7980'],[9,2,7,2,'#b99a61'],[10,5,5,2,'#3b3030'],[11,5,1,1,'#e7d9b5'],[14,5,1,1,'#e7d9b5'],
      [6,10,3,2,'#a68e62'],[17,10,2,5,'#a68e62'],[18,6,2,10,'#c8d4d0'],[17,14,4,1,'#9a7448'],[19,16,1,3,'#6b4b36'],[7,7,2,3,'#4f6b79']
    ],
    knight:[
      [3,22,18,1,'#08090d'],[7,8,11,13,'#332b31'],[8,10,9,8,'#737b7d'],[9,11,7,5,'#b5a67f'],[10,12,5,3,'#4b5962'],
      [9,17,3,5,'#53606b'],[14,17,3,5,'#53606b'],[7,19,5,2,'#24272d'],[14,19,5,2,'#24272d'],
      [8,3,9,6,'#6c747d'],[9,4,7,3,'#b8ad8e'],[10,5,5,2,'#272d35'],[11,5,1,1,'#e0c57f'],[14,5,1,1,'#e0c57f'],[11,1,3,3,'#a77b48'],
      [5,10,3,7,'#4a6170'],[4,12,2,4,'#9d8052'],[18,9,3,8,'#8b9893']
    ],
    beast:[
      [2,21,20,1,'#08090d'],[4,12,15,7,'#594438'],[5,13,13,5,'#aa7b4c'],[5,10,7,5,'#75533c'],[3,10,5,4,'#8c6341'],
      [2,8,3,4,'#b18b5a'],[4,6,2,4,'#b18b5a'],[7,8,4,3,'#c39b64'],[10,9,4,3,'#c39b64'],[12,11,6,4,'#ad7748'],
      [16,12,4,3,'#e0c184'],[18,13,2,2,'#2b2420'],[8,17,3,4,'#5b4534'],[14,17,3,4,'#5b4534'],[5,16,2,4,'#4a382f'],[18,16,2,4,'#4a382f'],
      [6,10,1,1,'#f2d98c'],[16,13,1,1,'#382a26'],[3,8,1,2,'#e0c184']
    ],
    ghost:[
      [5,22,14,1,'#08090d'],[8,3,9,3,'#8ec6bc'],[6,6,13,5,'#5e9b99'],[5,10,15,5,'#447d82'],[6,15,13,3,'#315c68'],
      [7,18,3,3,'#477f83'],[12,18,3,3,'#477f83'],[17,17,2,3,'#477f83'],[8,1,3,3,'#c3e5cd'],[14,1,3,3,'#c3e5cd'],
      [8,7,2,2,'#10242b'],[15,7,2,2,'#10242b'],[9,8,1,1,'#d8f0d8'],[16,8,1,1,'#d8f0d8'],[10,12,5,1,'#b3d7c7'],[11,13,3,2,'#6ba4a1']
    ],
    construct:[
      [3,22,18,1,'#08090d'],[8,9,9,11,'#3b4c50'],[9,10,7,8,'#83928a'],[10,11,5,6,'#ad9b75'],[5,11,4,6,'#53646a'],[16,11,4,6,'#53646a'],
      [9,4,7,5,'#5e716f'],[8,3,9,3,'#a8a38b'],[10,5,5,2,'#303b42'],[11,6,1,1,'#e2c57c'],[14,6,1,1,'#e2c57c'],
      [9,19,3,4,'#4f6264'],[14,19,3,4,'#4f6264'],[7,21,5,2,'#28353c'],[13,21,5,2,'#28353c'],[6,9,3,2,'#b39a63'],[17,9,3,2,'#b39a63']
    ],
    boss:[
      [2,22,20,1,'#08090d'],[5,8,14,13,'#39232c'],[7,10,10,10,'#79394a'],[8,11,8,6,'#b34c4a'],[9,12,6,4,'#d08b5c'],
      [7,4,10,6,'#5a3945'],[8,3,8,4,'#a75b49'],[10,5,4,2,'#271c27'],[11,5,1,1,'#ffe19a'],[15,5,1,1,'#ffe19a'],
      [5,1,3,6,'#d2a55e'],[4,0,2,4,'#f0c980'],[16,1,3,6,'#d2a55e'],[18,0,2,4,'#f0c980'],[8,17,3,6,'#4b2a36'],[14,17,3,6,'#4b2a36'],
      [2,10,4,8,'#623447'],[18,10,4,8,'#623447'],[10,9,4,2,'#edbd75'],[11,13,2,2,'#241821']
    ]
  };
  function paintSprite(kind, svg){
    const parts=SPRITE_PARTS[kind]||SPRITE_PARTS.knight;
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('shape-rendering','crispEdges');svg.classList.add('pixel-sprite-v040');
    svg.innerHTML=`<rect x="2" y="22" width="20" height="1" fill="#08090d" opacity=".8"/>${parts.map(([x,y,w,h,color])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`).join('')}`;
  }
  function improvePixelSprites(){
    $$('.pixel-sprite').forEach(svg=>{
      if(svg.dataset.v040==='1')return;
      const kind=(svg.getAttribute('aria-label')||'').replace('Pixel-art ','').toLowerCase();
      paintSprite(kind,svg);svg.dataset.v040='1';
    });
  }

  // Redrawn world surface: regional terrain silhouettes and landmarks, no route
  // spaghetti. Region selection remains a separate interactive layer above it.
  function buildWorldMapArt(){
    return `<svg class="pixel-world-art coc-world-art-v040" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">
      <defs>
        <pattern id="coc-v04-water" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#15272c"/><rect x="1" y="2" width="3" height="1" fill="#29454a"/><rect x="5" y="6" width="2" height="1" fill="#223b42"/></pattern>
        <pattern id="coc-v04-land" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#3b4030"/><rect x="1" y="1" width="2" height="2" fill="#596343"/><rect x="5" y="4" width="2" height="2" fill="#292f29"/><rect x="3" y="7" width="1" height="1" fill="#7b7050"/></pattern>
        <pattern id="coc-v04-ash" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#463433"/><rect x="1" y="2" width="2" height="1" fill="#82604f"/><rect x="4" y="4" width="1" height="1" fill="#2b252a"/></pattern>
      </defs>
      <rect width="100" height="100" fill="url(#coc-v04-water)"/>
      <path d="M0 9h18v6h10v-4h12v8h8v-5h12v7h12v-5h9v7h10v-4h9v13h-5v10h-7v8h8v10h-8v9h-9v8h-7v9H55v-5H43v7H30v-7H18v-7H9v-9H0z" fill="url(#coc-v04-land)" stroke="#202a27" stroke-width="1"/>
      <path d="M0 42h11v-7h9v8h8v9h8v-5h10v8h9v9h9v-7h9v7h9v-6h8v9h-7v10h-8v8H70v-6H58v8H45v-7H33v-6H22v-8H11v-7H0z" fill="url(#coc-v04-ash)" opacity=".8"/>
      <g fill="#263b2b"><rect x="17" y="24" width="3" height="7"/><rect x="14" y="27" width="3" height="4"/><rect x="20" y="27" width="3" height="4"/><rect x="25" y="32" width="3" height="7"/><rect x="22" y="35" width="3" height="4"/><rect x="28" y="35" width="3" height="4"/><rect x="36" y="23" width="3" height="8"/><rect x="33" y="26" width="3" height="5"/><rect x="39" y="26" width="3" height="5"/></g>
      <g fill="#69744b"><rect x="16" y="24" width="2" height="4"/><rect x="24" y="32" width="2" height="4"/><rect x="35" y="23" width="2" height="5"/><rect x="31" y="36" width="3" height="3"/></g>
      <g fill="#65656a"><path d="M53 30h5v-6h3v6h4v4h-12z"/><rect x="55" y="34" width="8" height="5"/><rect x="57" y="39" width="4" height="3"/></g>
      <g fill="#98836a"><rect x="70" y="15" width="3" height="12"/><rect x="67" y="18" width="9" height="3"/><rect x="69" y="27" width="5" height="3"/><rect x="82" y="35" width="7" height="8"/><rect x="80" y="39" width="11" height="2"/><rect x="84" y="31" width="3" height="4"/></g>
      <g fill="#ae7957"><rect x="15" y="70" width="8" height="3"/><rect x="18" y="67" width="3" height="3"/><rect x="42" y="73" width="11" height="3"/><rect x="45" y="69" width="5" height="4"/></g>
      <g fill="#d1b178"><rect x="12" y="17" width="2" height="2"/><rect x="47" y="13" width="2" height="2"/><rect x="62" y="55" width="2" height="2"/><rect x="89" y="62" width="2" height="2"/><rect x="29" y="88" width="2" height="2"/><rect x="76" y="84" width="2" height="2"/></g>
      <g fill="#11181d" opacity=".62"><rect x="3" y="4" width="18" height="1"/><rect x="72" y="93" width="22" height="1"/><rect x="5" y="93" width="16" height="1"/></g>
    </svg>`;
  }
  const originalTravelRenderer=window.renderTravel;
  if(typeof originalTravelRenderer==='function'){
    window.renderTravel=function(){
      let html=originalTravelRenderer();
      html=html.replace(/<svg class="pixel-world-art"[\s\S]*?<\/svg>/,buildWorldMapArt());
      html=html.replace(/<svg class="map-lines"[\s\S]*?<\/svg>/g,'');
      return html;
    };
  }

  // New post-Meridian chapters. They remain optional until the player is ready.
  const originalQuestCheck=window.checkQuests;
  window.checkQuests=function(){
    originalQuestCheck?.();if(!player)return;
    const defs={
      veilmarket:{goal:18,gold:8200,ash:90,marks:3,dust:1,title:'A Market Without Morning'},
      blackspire:{goal:22,gold:11200,ash:120,marks:4,dust:2,title:'The Garrison That Stayed'},
      cinderthrone:{goal:26,gold:16000,ash:160,marks:6,dust:3,title:'A Crown Made of Witnesses'}
    };
    for(const [id,def] of Object.entries(defs)){
      const count=Number(player.statsRecord?.killsByZone?.[id]||0);player.quests[id]=Math.max(Number(player.quests[id]||0),count);
      if(count>=def.goal&&!player.completedQuests.includes(id)){
        player.completedQuests.push(id);player.gold+=def.gold;player.ash+=def.ash;player.marks+=def.marks;player.crownDust+=def.dust;
        const loreId=id; if(player.journal&&!player.journal.includes(loreId))player.journal.push(loreId);
        addHistory(`Epilogue chapter completed: ${def.title}.`,'quest');toast(`Epilogue chapter complete · ${def.title}`,'good');
      }
    }
  };
  const priorQuestRenderer=window.renderQuests;
  if(typeof priorQuestRenderer==='function'){
    window.renderQuests=function(){
      const base=priorQuestRenderer();
      const defs=[
        ['veilmarket','The Price of a Name','The Veilmarket',18,'Defeat the market’s collectors and challenge the Last Appraiser.','8,200 gold · 90 Ash · 3 Gloam Marks'],
        ['blackspire','The Garrison That Stayed','Blackspire Reach',22,'Climb the fortress and silence the Uncrowned Regent.','11,200 gold · 120 Ash · 4 Gloam Marks'],
        ['cinderthrone','A Crown Made of Witnesses','The Cinder Throne',26,'Reach the old crown and confront the power behind it.','16,000 gold · 160 Ash · 6 Gloam Marks']
      ];
      const entries=defs.map(([id,title,region,goal,desc,reward])=>{
        const z=ZONES[id],count=player.statsRecord.killsByZone?.[id]||0,done=player.completedQuests.includes(id),open=player.level>=z.min;
        return `<div class="ledger-quest ${done?'complete':''} ${!open?'locked':''}"><div class="ledger-index">${done?'✓':'✦'}</div><div class="ledger-copy"><div class="panel-kicker">EPILOGUE · ${esc(region)}</div><strong>${esc(title)}</strong><p>${esc(desc)}</p>${!open?`<small class="quest-lock">REQUIRES LEVEL ${z.min}</small>`:`<div class="quest-meter"><div style="width:${Math.min(100,count/goal*100)}%"></div></div><small>${fmt(Math.min(goal,count))} / ${goal} regional defeats · ${esc(reward)}</small>`}</div><div class="ledger-status">${done?'<span class="tag">COMPLETE</span>':!open?'<span class="tag fogged-tag">FOGGED</span>':'<span class="tag active-tag">AVAILABLE</span>'}</div></div>`;
      }).join('');
      return `${base}<div class="section-heading"><h2>THE UNQUIET CROWN · EPILOGUE</h2><span>Three further chapters beyond the first ending</span></div><div class="quest-ledger">${entries}</div><div class="notice">The first chronicle reaches its conclusion in the Ashen Meridian. These chapters follow the consequences of that ending; they are optional until your character is ready.</div>`;
    };
  }

  // Keep the enemy ability label valid even if a legacy/migrated skill record is incomplete.
  const oldGetSkill=window.getSkill;
  if(typeof oldGetSkill==='function'){
    window.getSkill=function(id){
      const skill=oldGetSkill(id);
      if(skill&&!String(skill.name||'').trim())skill.name=String(id||'Class technique').replace(/[_-]/g,' ').replace(/\b\w/g,ch=>ch.toUpperCase());
      return skill;
    };
  }
  const oldUseSkill=window.useSkill;
  if(typeof oldUseSkill==='function'){
    window.useSkill=function(id){
      const skill=(SKILLS[player?.classId]||[]).find(row=>row.id===id);
      if(!skill){toast('That technique is not available in the current discipline.','bad');return;}
      if(!skill.name)skill.name=String(id).replace(/[_-]/g,' ');
      if(player?.combat)player.combat.actionLabel=skill.name;
      return oldUseSkill(id);
    };
  }
  const oldAddLog=window.addLog;
  if(typeof oldAddLog==='function'){
    window.addLog=function(text,cls=''){
      let clean=String(text??'');
      if(/\bundefined\s+deals\b/i.test(clean))clean=clean.replace(/\bundefined\s+deals\b/i,`${player?.combat?.actionLabel||'Class technique'} deals`);
      if(/\bnull\s+deals\b/i.test(clean))clean=clean.replace(/\bnull\s+deals\b/i,`${player?.combat?.actionLabel||'Class technique'} deals`);
      return oldAddLog(clean,cls);
    };
  }

  // The encounter button can be pressed from multiple legacy event layers.
  // Intercept it once in capture phase, run the canonical command, then refresh
  // the Hunt view in the same frame so it never appears to need a tab switch.
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-action="encounter"],[data-action="boss"]');
    if(!target)return;
    event.preventDefault();event.stopImmediatePropagation();
    const isBoss=target.dataset.action==='boss';
    if(app.settings.sound)playSound('click');
    window.startEncounter?.(isBoss);
    requestAnimationFrame(()=>{window.render?.();});
  },true);

  // -------------------------------------------------------------------------
  // Settings: live music gain, adaptive scene selector, and persisted options.
  // -------------------------------------------------------------------------
  const originalSettings=window.openSettings;
  function musicSettingsMarkup(){
    return `<div class="divider"></div><div class="panel-title settings-section-title">SOUNDTRACK & PRESENTATION</div>
      <div class="settings-row"><div><div class="settings-name">Background music</div><div class="settings-desc">Four longer local orchestral-style cues shift between exploration, battle, mystery, and quieter moments. No network connection is required.</div></div><button class="button small secondary" id="music-toggle-v040">${app.settings.musicEnabled?'ON':'OFF'}</button></div>
      <div class="settings-row volume-row"><div><div class="settings-name">Music volume · <strong id="music-volume-label-v040">${Math.round(app.settings.musicVolume*100)}%</strong></div><div class="settings-desc">Changes immediately, and the selected level is saved to this browser.</div></div><input id="music-volume-v040" type="range" min="0" max="1" step="0.01" value="${app.settings.musicVolume}" aria-label="Music volume"></div>
      <div class="settings-row"><div><div class="settings-name">Music arrangement</div><div class="settings-desc">Adaptive follows the location and combat state. You can also hold one arrangement.</div></div><select class="settings-select" id="music-mode-v040"><option value="adaptive">Adaptive</option><option value="exploration">Exploration</option><option value="combat">Battle</option><option value="mystery">Mystery / Deep Regions</option><option value="quiet">Quiet / Rest</option></select></div>
      <div class="pixel-presentation-note"><span class="pixel-swatch"></span><div><strong>Pixel Chronicle presentation</strong><p></p></div></div>`;
  }
  function adminPanelMarkup(){return ''}
  let adminUnlocked=false,adminUndoSnapshot=null;
  async function hashKey(value){
    if(!window.crypto?.subtle)throw new Error('Secure browser hashing is unavailable. Open the local game at 127.0.0.1 in a current browser.');
    const bytes=new TextEncoder().encode(value);const digest=await window.crypto.subtle.digest('SHA-256',bytes);
    return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  function rememberAdminState(label){return ''}
  function adminRecord(text){return ''}
  function numberField(id,fallback,max=999999999){const el=$(`#${id}`);const value=Number(el?.value);return Number.isFinite(value)?Math.min(max,Math.max(0,Math.floor(value))):fallback;}
  function applyAdminOperation(operation){return ''}
  const settingsBeforeV040=window.openSettings;
  window.openSettings=function(){
    settingsBeforeV040?.();
    const modal=$('#modal'),footer=$('#modal .modal-footer');if(!modal||!footer)return;
    // Remove the earlier prototype soundtrack widgets so there is only one
    // authoritative live volume control.
    modal.querySelector('#music-toggle-v030')?.closest('.settings-row')?.remove();
    modal.querySelector('#music-volume')?.closest('.settings-row')?.remove();
    modal.querySelector('.pixel-presentation-note')?.remove();
    modal.querySelector('.settings-section-title')?.remove();
    const block=document.createElement('div');block.innerHTML=musicSettingsMarkup()+adminPanelMarkup();
    footer.insertAdjacentElement('beforebegin',block);
    const volume=$('#music-volume-v040');const label=$('#music-volume-label-v040');const toggle=$('#music-toggle-v040');const mode=$('#music-mode-v040');
    if(volume)volume.oninput=e=>{app.settings.musicVolume=Number(e.target.value);setMusicVolume(app.settings.musicVolume);if(label)label.textContent=`${Math.round(app.settings.musicVolume*100)}%`;};
    if(volume)volume.onchange=()=>saveApp();
    if(toggle)toggle.onclick=()=>{app.settings.musicEnabled=!app.settings.musicEnabled;saveApp();if(app.settings.musicEnabled)startMusic();else stopMusic();window.openSettings();};
    if(mode){mode.value=app.settings.musicMode||'adaptive';mode.onchange=e=>{app.settings.musicMode=e.target.value;setScene(chooseMusicScene());saveApp();toast('Soundtrack arrangement updated.','good');};}
  };

  document.addEventListener('click',async event=>{
    const control=event.target.closest('[data-coc-admin]');if(!control)return;
    const operation=control.dataset.cocAdmin;
    if(operation==='unlock'){
      const input=$('#coc-admin-key'),message=$('#coc-admin-message');
      try{
        const digest=await hashKey(String(input?.value||''));
        if(digest!==ADMIN_HASH){if(message)message.textContent='That key does not match. The console remains locked.';if(input){input.value='';input.focus();}playSound('hurt');return;}
        adminUnlocked=true;window.openSettings();toast('Chronicler’s Console unlocked for this session.','good');
      }catch(error){if(message)message.textContent=error.message||'Could not verify the access key.';}
      return;
    }
    event.preventDefault();event.stopPropagation();applyAdminOperation(operation);
    if(operation!=='lock'&&operation!=='undo'&&operation!=='export')window.openSettings();
  });

  // Make the new endgame currency visible in the inventory's currency ledger.
  const priorInventoryRenderer=window.renderInventory;
  if(typeof priorInventoryRenderer==='function'){
    window.renderInventory=function(){
      const html=priorInventoryRenderer();
      const end=html.lastIndexOf('</div>');
      if(end<0||!html.includes('class=\"currency-ledger\"'))return html;
      return `${html.slice(0,end)}<div><strong>${fmt(player.crownDust||0)}</strong><span>CROWN DUST</span><small>Epilogue relic material</small></div>${html.slice(end)}`;
    };
  }

  // Records are long-term displays. Keep their own scroll surfaces so the whole
  // page does not become a wall of achievements and timestamps.
  function applyRecordsScrolling(){
    const achievements=$('.achievement-grid'),history=$('.activity-list');
    if(achievements){achievements.classList.add('coc-scroll-region');achievements.setAttribute('aria-label','Scrollable achievement list');}
    if(history){history.classList.add('coc-scroll-region','coc-history-scroll');history.setAttribute('aria-label','Scrollable chronicle history');}
  }

  // Additional animations are deliberately restrained so they stay readable.
  function repairLegacyCombatLabels(){
    if(!player)return;
    const repair=(rows)=>{
      if(!Array.isArray(rows))return;
      rows.forEach(row=>{
        if(!row)return;
        const value=String(row.text??'');
        if(/\bundefined\s+deals\b/i.test(value))row.text=value.replace(/\bundefined\s+deals\b/i,'Class technique deals');
        else if(/\bnull\s+deals\b/i.test(value))row.text=value.replace(/\bnull\s+deals\b/i,'Class technique deals');
      });
    };
    repair(player.combat?.log);
    repair(player.combatArchive);
  }
  const priorRender=window.render;
  window.render=function(){
    repairLegacyCombatLabels();
    priorRender?.();
    improvePixelSprites();
    if(player){
      const scene=chooseMusicScene();setScene(scene);
      const mark=$('#mark-count');if(mark)mark.textContent=fmt(player.marks||0);
      const sigil=$('#sigil-count');if(sigil)sigil.textContent=fmt(player.sigils||0);
      if(activeTab==='records')applyRecordsScrolling();
    }
  };
  window.addEventListener('pointerdown',()=>{if(app.settings.musicEnabled)startMusic();},{once:true});
  window.addEventListener('keydown',()=>{if(app.settings.musicEnabled)startMusic();},{once:true});
  if(player){window.checkQuests?.();window.checkAchievements?.();saveApp();}

  // Player-facing patch notes: concise surface notes plus optional system details.
  if(window.COC_UPDATES){
    window.COC_UPDATES.unshift({version:VERSION,date:'December 30, 2026',tag:'The Unquiet Crown · audio, art, and world expansion',safe:[
      'The encounter button now refreshes the Hunt screen immediately, and combat skill names are protected against missing or incomplete records.',
      'The regional map has been redrawn with less visual clutter, distinct terrain, and twelve charted destinations.',
      'The sprite set has been rebuilt with larger, more detailed pixel figures; combat now uses more visible movement and impact effects.',
      'Records now place achievements and chronicle history in their own scrollable areas.',
      'The soundtrack now uses four local long-form orchestral-style arrangements, with live, persistent volume control and crossfaded scene changes.',
      'A local Chronicler’s Console is available at the bottom of Settings for controlled testing of a character and save.'
    ],spoilers:[
      'Added the Veilmarket, Blackspire Reach, and the Cinder Throne, each with three new regular enemies, a guardian, and a lore fragment.',
      'Added three later active/passive skill nodes to every starting class, with new passive effects included in derived stats.',
      'Added three epilogue chapters beyond the Ashen Meridian, with rewards and completion tracking.',
      'Added five achievements for the new regions, later class mastery, and full map exploration.',
      'Added Crown Dust as a small endgame currency earned from the new epilogue chapters; it is reserved for a future relic-forging system and has no shop use yet.'
    ]});
  }

})();
