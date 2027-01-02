/* Crown of Cinders v0.5.0 — settings wiring, atlas map, permanent mastery,
   field contracts, and the Reliquary Forge. Additive save migration only. */
(() => {
  'use strict';

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt = value => Math.floor(Number(value)||0).toLocaleString('en-US');
  const REGION_IDS = ['greyfen','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory','meridian','veilmarket','blackspire','cinderthrone','sablecrossing','gallowsreach','mourningcourt','sundervale','blackconcord','lastdawn'];
  const RARITY_YIELD = {common:1,uncommon:2,rare:4,epic:7,legendary:12,mythic:20};
  const MASTERY_NODES = [
    {id:'edge',name:'Edge of the Marches',icon:'⚔',level:10,desc:'Weapon discipline. Increases attack power by 4% per rank.',max:3},
    {id:'iron',name:'Iron Concord',icon:'⛨',level:20,desc:'A steadier guard. Adds 2 defense per rank.',max:3},
    {id:'blood',name:'Blood Memory',icon:'♥',level:30,desc:'Old endurance rises in the body. Increases maximum health by 4% per rank.',max:3},
    {id:'aether',name:'Aether Channel',icon:'✧',level:40,desc:'Widens the inner reserve. Increases maximum mana by 5% per rank.',max:3},
    {id:'eye',name:'Deadeye Study',icon:'◎',level:50,desc:'Sharper timing. Adds 1.5% critical chance and 0.5% dodge per rank.',max:3},
    {id:'fortune',name:'Fortune’s Burden',icon:'◈',level:60,desc:'You learn what the Marches are willing to leave behind. Increases gold rewards by 3% per rank.',max:3}
  ];

  function ensureSchema(p=player){
    if(!p)return;
    p.masteryNodes ||= {};
    p.contractClaims ||= {};
    p.forgeShards = Math.max(0,Number(p.forgeShards||0));
    p.forgeShardsEarned = Math.max(0,Number(p.forgeShardsEarned||0));
    p.forgeSalvaged ||= 0;
    p.inventory ||= [];
    p.equipment ||= {};
    p.statsRecord ||= {};
    p.statsRecord.killsByZone ||= {};
    REGION_IDS.forEach(id=>{p.statsRecord.killsByZone[id]??=0;});
  }
  ensureSchema();

  // -----------------------------------------------------------------------
  // Settings repair: v0.2 attached its click listener before later wrappers
  // added audio and the console. Rebind the actual header button to the final
  // function, then verify controls exist whenever Settings opens.
  // -----------------------------------------------------------------------
  const previousOpenSettings = window.openSettings;
  function ensureSettingsControls(){
    const modal=$('#modal'); if(!modal)return;
    const footer=modal.querySelector('.modal-footer');
    const anchor=footer||null;
    if(!modal.querySelector('#music-volume-v040')&&!modal.querySelector('#coc-v050-music-volume')){
      const block=document.createElement('section');block.id='coc-v050-settings-fallback';
      block.innerHTML=`<div class="divider"></div><div class="panel-title">SOUNDTRACK & PRESENTATION</div>
        <div class="settings-row"><div><div class="settings-name">Background music</div><div class="settings-desc">Play the bundled exploration, battle, mystery, and quiet arrangements.</div></div><button class="button small secondary" id="coc-v050-music-toggle">${app.settings.musicEnabled?'ON':'OFF'}</button></div>
        <div class="settings-row volume-row"><div><div class="settings-name">Music volume <strong id="coc-v050-volume-label">${Math.round((Number(app.settings.musicVolume)||0)*100)}%</strong></div><div class="settings-desc">Live master volume. Your choice is saved automatically.</div></div><input id="coc-v050-music-volume" type="range" min="0" max="1" step="0.01" value="${Number(app.settings.musicVolume)||0}" aria-label="Music volume"></div>
        <div class="settings-row"><div><div class="settings-name">Music arrangement</div><div class="settings-desc">Choose adaptive scene changes or hold one soundtrack.</div></div><select id="coc-v050-music-mode" class="settings-select"><option value="adaptive">Adaptive</option><option value="exploration">Exploration</option><option value="combat">Battle</option><option value="mystery">Mystery</option><option value="quiet">Quiet / Rest</option></select></div>`;
      if(anchor)anchor.insertAdjacentElement('beforebegin',block);else modal.appendChild(block);
      const range=$('#coc-v050-music-volume');
      range?.addEventListener('input',e=>{app.settings.musicVolume=Number(e.target.value);$('#coc-v050-volume-label').textContent=`${Math.round(app.settings.musicVolume*100)}%`;window.setMusicVolume?.(app.settings.musicVolume);});
      range?.addEventListener('change',()=>saveApp());
      $('#coc-v050-music-toggle')?.addEventListener('click',()=>{app.settings.musicEnabled=!app.settings.musicEnabled;saveApp();if(app.settings.musicEnabled)window.startMusic?.();else window.stopMusic?.();window.openSettings();});
      const mode=$('#coc-v050-music-mode');if(mode){mode.value=app.settings.musicMode||'adaptive';mode.addEventListener('change',e=>{app.settings.musicMode=e.target.value;window.setMusicScene?.(e.target.value==='adaptive'?'exploration':e.target.value);saveApp();});}
    }
    // If the original controls did render, ensure their volume control persists.
    const oldRange=$('#music-volume-v040');
    if(oldRange&&!oldRange.dataset.cocV050Bound){
      oldRange.dataset.cocV050Bound='1';
      oldRange.addEventListener('input',e=>{app.settings.musicVolume=Number(e.target.value);window.setMusicVolume?.(app.settings.musicVolume);});
      oldRange.addEventListener('change',()=>saveApp());
    }
  }
  window.openSettings=function(){
    previousOpenSettings?.();
    ensureSettingsControls();
  };
  const settingsButton=$('#settings-button');
  if(settingsButton){
    const replacement=settingsButton.cloneNode(true);
    settingsButton.replaceWith(replacement);
    replacement.addEventListener('click',()=>window.openSettings());
  }

  // -----------------------------------------------------------------------
  // Cartographic atlas: replace the cramped grid with a zoomed-out regional
  // chart. Markers remain the original interactive region selectors.
  // -----------------------------------------------------------------------
  const ATLAS_POINTS={
    greyfen:[18,28],chapel:[35,22],blackroot:[27,47],cinderwatch:[45,57],
    basilica:[56,24],crownfall:[72,36],hollowglass:[78,59],observatory:[67,79],
    meridian:[48,79],veilmarket:[31,69],blackspire:[85,24],cinderthrone:[88,81]
  };
  function atlasArt(){return `<svg class="coc-atlas-art" viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="coc-atlas-sea" width="38" height="24" patternUnits="userSpaceOnUse"><rect width="38" height="24" fill="#14252b"/><path d="M3 8q8 -4 16 0t16 0M-8 19q8 -4 16 0t16 0" fill="none" stroke="#29434a" stroke-width="2" opacity=".58"/></pattern>
      <pattern id="coc-atlas-land" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#394331"/><path d="M3 4h5v4H3zM19 17h4v4h-4zM9 25h3v2H9z" fill="#566044"/><path d="M23 3h3v3h-3z" fill="#262f2b"/></pattern>
      <pattern id="coc-atlas-ash" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#51403a"/><path d="M2 5h7v2H2zM14 15h5v2h-5z" fill="#80604e"/><path d="M7 17h2v2H7z" fill="#2d2a2b"/></pattern>
      <filter id="coc-atlas-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    <rect width="1200" height="720" fill="url(#coc-atlas-sea)"/>
    <g opacity=".22" stroke="#9eb4a7" stroke-width="1" fill="none"><path d="M0 120H1200M0 240H1200M0 360H1200M0 480H1200M0 600H1200M150 0V720M300 0V720M450 0V720M600 0V720M750 0V720M900 0V720M1050 0V720"/></g>
    <path d="M128 76L260 45 367 79 470 57 558 99 710 83 820 137 1000 160 1086 265 1043 363 1090 473 1002 592 866 644 750 621 637 671 514 622 395 661 267 606 176 514 102 401 62 264Z" fill="#080e10" opacity=".5" filter="url(#coc-atlas-shadow)" transform="translate(8 12)"/>
    <path d="M128 76L260 45 367 79 470 57 558 99 710 83 820 137 1000 160 1086 265 1043 363 1090 473 1002 592 866 644 750 621 637 671 514 622 395 661 267 606 176 514 102 401 62 264Z" fill="url(#coc-atlas-land)" stroke="#8c9470" stroke-width="8"/>
    <path d="M170 118L292 94 387 120 500 105 594 149 745 134 871 179 986 215 1024 283 965 349 1017 466 934 556 831 590 746 561 640 612 533 566 424 610 309 566 220 483 145 386 111 272Z" fill="none" stroke="#9a8b63" stroke-width="3" stroke-dasharray="7 8" opacity=".8"/>
    <path d="M132 357Q250 304 330 351T515 348T680 280T845 315T1030 270" fill="none" stroke="#638d91" stroke-width="15" opacity=".78"/>
    <path d="M132 357Q250 304 330 351T515 348T680 280T845 315T1030 270" fill="none" stroke="#a5c4b5" stroke-width="3" stroke-dasharray="8 8" opacity=".65"/>
    <g fill="#202d25" stroke="#83906a" stroke-width="4"><path d="M235 198l20-42 20 42zM270 207l22-52 22 52zM302 194l18-38 18 38zM455 250l24-54 24 54zM492 254l26-60 26 60zM526 239l18-42 18 42zM820 450l26-58 26 58zM858 460l23-50 23 50z"/></g>
    <g fill="#263b2d"><path d="M188 430h24v26h-24zM177 417h46v17h-46zM205 455h20v21h-20zM332 474h24v26h-24zM321 460h46v18h-46zM375 500h22v24h-22zM720 174h22v25h-22zM708 160h46v18h-46zM765 190h23v22h-23z"/></g>
    <g fill="#ba9462" opacity=".9"><path d="M604 420h42v10h-42zM615 407h18v13h-18zM622 392h5v15h-5zM897 270h48v12h-48zM910 252h19v18h-19zM918 237h5v15h-5z"/></g>
    <g fill="#d8c59a" opacity=".55" font-family="Georgia,serif" font-size="26" letter-spacing="7"><text x="105" y="93">THE NORTH MARCH</text><text x="780" y="630">THE ASHEN REACH</text><text x="405" y="690">THE OLD KINGDOM</text></g>
    <g fill="#d5c394" opacity=".65"><circle cx="112" cy="560" r="3"/><circle cx="1090" cy="112" r="3"/><circle cx="1124" cy="560" r="2"/><circle cx="330" cy="40" r="3"/><circle cx="700" cy="690" r="3"/><circle cx="52" cy="500" r="2"/></g>
    <g transform="translate(1090 82)" stroke="#d4bc8b" fill="none" stroke-width="4"><circle r="43"/><path d="M0-55L12-4 0 8 -12-4zM0 55L-12 4 0-8 12 4zM-55 0L-4-12 8 0-4 12zM55 0L4 12-8 0 4-12z" fill="#d4bc8b"/><circle r="7" fill="#342c25"/><text x="0" y="-68" fill="#e6d8b6" stroke="none" font-size="18" text-anchor="middle">N</text></g>
    </svg>`;}

  const previousTravelRenderer=window.renderTravel;
  window.renderTravel=function(){
    const html=previousTravelRenderer?previousTravelRenderer():'';
    const host=document.createElement('div');host.innerHTML=html;
    const map=host.querySelector('.pixel-world-map');
    if(map){
      const markers=[...map.querySelectorAll('[data-region-select]')];
      markers.forEach(node=>{const point=ATLAS_POINTS[node.dataset.regionSelect];if(point){node.style.left=`${point[0]}%`;node.style.top=`${point[1]}%`;}node.classList.add('coc-atlas-marker');});
      map.classList.add('coc-atlas-map');
      map.innerHTML=`${atlasArt()}<div class="coc-atlas-sea-label sea-west">THE GLOAM SEA</div><div class="coc-atlas-sea-label sea-east">THE WIDOW’S SOUND</div><div class="coc-atlas-ribbon">CARTOGRAPHER’S SURVEY · THE KNOWN MARCHES</div>${markers.map(n=>n.outerHTML).join('')}<div class="coc-atlas-scale"><span>0</span><i></i><span>100 LEAGUES</span></div>`;
    }
    const panel=host.querySelector('.panel:has(.coc-atlas-map)');if(panel)panel.classList.add('coc-atlas-panel');
    return host.innerHTML;
  };

  // -----------------------------------------------------------------------
  // Class mastery: permanent points at levels 10, 20, 30... No reset, no
  // rebirth, and no loss of character progression.
  // -----------------------------------------------------------------------
  const NEW_CLASS_SKILLS={
    vanguard:[
      {id:'vanguard_11',name:'Bastion Verdict',icon:'⚔',type:'Active',level:85,cost:3,mana:88,cooldown:5,mult:10.4,desc:'A heavy answer shaped by the weight of every road you held.'},
      {id:'vanguard_12',name:'Stonewall Doctrine',icon:'⛨',type:'Passive',level:100,cost:3,desc:'A disciplined guard becomes instinct. Increases defense by 10%.',effect:'coc_defense',value:.10},
      {id:'vanguard_13',name:'Thronefall',icon:'♛',type:'Active',level:115,cost:4,mana:126,cooldown:7,mult:14.5,desc:'A finishing strike made for a foe that believes itself immovable.'}
    ],
    arcanist:[
      {id:'arcanist_11',name:'Blackstar Array',icon:'✧',type:'Active',level:85,cost:3,mana:94,cooldown:5,mult:10.8,desc:'A measured constellation of cold flame folds into one impact.'},
      {id:'arcanist_12',name:'Deep Aether',icon:'◈',type:'Passive',level:100,cost:3,desc:'Your channels hold more force without losing their shape. Increases spell power by 10%.',effect:'coc_magic',value:.10},
      {id:'arcanist_13',name:'Eclipse Ordinance',icon:'☄',type:'Active',level:115,cost:4,mana:138,cooldown:7,mult:15.2,desc:'A brief eclipse leaves the battlefield with nowhere to hide.'}
    ],
    reaver:[
      {id:'reaver_11',name:'Red Horizon',icon:'☠',type:'Active',level:85,cost:3,mana:78,cooldown:4,mult:10.2,desc:'A sequence of precise cuts that closes the distance before fear can.'},
      {id:'reaver_12',name:'Predator’s Measure',icon:'◎',type:'Passive',level:100,cost:3,desc:'You stop wasting motion. Increases critical chance by 5%.',effect:'coc_crit',value:5},
      {id:'reaver_13',name:'Last Quiet Step',icon:'⌖',type:'Active',level:115,cost:4,mana:112,cooldown:6,mult:14.2,desc:'The final opening is always smaller than the enemy expects.'}
    ],
    warden:[
      {id:'warden_11',name:'Thorn-Crowned Bastion',icon:'♜',type:'Active',level:85,cost:3,mana:86,cooldown:5,mult:10.1,desc:'The covenant answers through the ground beneath both combatants.'},
      {id:'warden_12',name:'Rootdeep Reservoir',icon:'♧',type:'Passive',level:100,cost:3,desc:'The body draws strength from older places. Increases maximum health by 10%.',effect:'coc_health',value:.10},
      {id:'warden_13',name:'Worldroot Sentence',icon:'❧',type:'Active',level:115,cost:4,mana:132,cooldown:7,mult:14.8,desc:'A patient verdict from the buried roots of the Marches.'}
    ]
  };
  Object.entries(NEW_CLASS_SKILLS).forEach(([classId,rows])=>{
    const list=SKILLS[classId]||(SKILLS[classId]=[]);const known=new Set(list.map(s=>s.id));rows.forEach(s=>{if(!known.has(s.id))list.push(s);});
  });
  const previousDerived=window.derived;
  window.derived=function(p=player){
    const d=previousDerived?previousDerived(p):{};if(!p||!d)return d;
    const mastery=p.masteryNodes||{};
    const ranks=id=>Math.max(0,Math.min(3,Number(mastery[id]||0)));
    d.attack=Math.floor(d.attack*(1+.04*ranks('edge')));
    d.defense+=2*ranks('iron');
    d.maxHp=Math.floor(d.maxHp*(1+.04*ranks('blood')));
    d.maxMana=Math.floor(d.maxMana*(1+.05*ranks('aether')));
    d.crit+=1.5*ranks('eye');d.dodge=Math.min(40,d.dodge+.5*ranks('eye'));
    const learned=new Set(p.unlockedSkills||[]);const effects=Object.values(NEW_CLASS_SKILLS).flat().filter(s=>learned.has(s.id));
    effects.forEach(s=>{if(s.effect==='coc_defense')d.defense=Math.floor(d.defense*(1+s.value));if(s.effect==='coc_magic')d.magic=Math.floor(d.magic*(1+s.value));if(s.effect==='coc_crit')d.crit+=s.value;if(s.effect==='coc_health')d.maxHp=Math.floor(d.maxHp*(1+s.value));});
    return d;
  };

  // Permanent mastery panel uses the same level-gated points across all classes.
  function masteryMarkup(){
    const spent=Object.values(player.masteryNodes||{}).reduce((a,n)=>a+Math.max(0,Number(n)||0),0);
    const earned=Math.floor(player.level/10);const available=Math.max(0,earned-spent);
    return `<div class="panel coc-mastery-panel"><div class="panel-header"><div class="panel-title">DISCIPLINE MASTERY</div><span class="tag">${available} POINT${available===1?'':'S'} AVAILABLE</span></div><div class="panel-body"><p class="small-text muted">Mastery is permanent character growth, not a reset system. You earn one point at levels 10, 20, 30, and every ten levels after. Spent points are never lost if you change equipment or class.</p><div class="coc-mastery-grid">${MASTERY_NODES.map(n=>{const rank=Math.min(n.max,Number(player.masteryNodes[n.id]||0));const can=player.level>=n.level&&rank<n.max&&available>0;return `<article class="coc-mastery-card ${rank?'learned':''} ${player.level<n.level?'locked':''}"><div class="coc-mastery-icon">${n.icon}</div><div class="coc-mastery-copy"><strong>${n.name}</strong><small>UNLOCKS AT LEVEL ${n.level} · RANK ${rank}/${n.max}</small><p>${n.desc}</p><div class="coc-rank-pips">${Array.from({length:n.max},(_,i)=>`<i class="${i<rank?'filled':''}"></i>`).join('')}</div></div><button class="button small ${can?'':'secondary'}" data-coc-mastery="${n.id}" ${can?'':'disabled'}>${rank>=n.max?'MASTERED':player.level<n.level?'LOCKED':'Learn rank'}</button></article>`;}).join('')}</div></div></div>`;
  }

  // -----------------------------------------------------------------------
  // Reliquary Forge: salvage unequipped finds into shards; temper gear up to
  // +10. Higher ranks require the rare Crown Dust from later chapters.
  // -----------------------------------------------------------------------
  function itemStats(item){return Object.entries(item.stats||{}).map(([k,v])=>`${k.toUpperCase()} +${fmt(v)}`).join(' · ')||'No combat stats';}
  function forgeMarkup(){
    const salvageable=(player.inventory||[]).filter(i=>i&&i.type!=='consumable'&&i.slot);
    const slots=['weapon','helm','chest','gloves','legs','boots','amulet','ring1','ring2','relic'];
    const equipped=slots.map(slot=>({slot,item:player.equipment?.[slot]})).filter(x=>x.item);
    const salList=salvageable.map(item=>`<div class="coc-forge-item"><div class="coc-forge-icon rarity-${esc(item.rarity||'common')}">${esc(item.icon||'✦')}</div><div class="coc-forge-info"><strong class="rarity-${esc(item.rarity||'common')}">${esc(item.name)}</strong><small>${String(item.rarity||'common').toUpperCase()} · LV ${fmt(item.level||1)} · ${esc(itemStats(item))}</small></div><button class="button small secondary" data-coc-salvage="${esc(item.id)}">Salvage · +${RARITY_YIELD[item.rarity]||1}</button></div>`).join('');
    const gearList=equipped.map(({slot,item})=>{const temper=Math.max(0,Number(item.temper||0));const next=temper+1;const shards=3+next*2;const gold=(player.level*18)+(next*65);const dust=next>=6?1:0;const enough=temper<10&&player.forgeShards>=shards&&player.gold>=gold&&player.crownDust>=dust;return `<div class="coc-temper-row"><div class="coc-temper-slot"><strong>${esc(slot.toUpperCase())} · ${esc(item.name)}</strong><small>${String(item.rarity||'common').toUpperCase()} · +${temper} TEMPER · ${esc(itemStats(item))}</small><div class="coc-temper-pips">${Array.from({length:10},(_,i)=>`<i class="${i<temper?'filled':''}"></i>`).join('')}</div></div><button class="button small ${enough?'':'secondary'}" data-coc-temper="${slot}" ${enough?'':'disabled'}>${temper>=10?'MAX TEMPER':`Temper +${next} · ${shards} shards · ${fmt(gold)}g${dust?' · 1 dust':''}`}</button></div>`;}).join('');
    return `<div class="coc-forge-hero"><div class="hero-overline">THE OLD SMITHY · RECLAIM WHAT SURVIVED</div><div class="hero-title">Nothing useful is wasted twice.</div><p>Salvage spare equipment into Forge Shards, then temper your equipped gear. Tempering is permanent and improves an item’s existing properties without replacing its identity.</p><div class="coc-forge-wallet"><div><small>FORGE SHARDS</small><strong>${fmt(player.forgeShards)}</strong></div><div><small>GOLD</small><strong>${fmt(player.gold)}</strong></div><div><small>CROWN DUST</small><strong>${fmt(player.crownDust||0)}</strong></div><div><small>ITEMS SALVAGED</small><strong>${fmt(player.forgeSalvaged||0)}</strong></div></div></div>
      <div class="grid two coc-forge-grid"><div class="panel"><div class="panel-header"><div class="panel-title">SALVAGE BENCH</div><span class="panel-kicker">Unequipped equipment only</span></div><div class="panel-body"><p class="small-text muted">Rarer finds return more shards. Consumables cannot be salvaged. This operation permanently destroys the selected item.</p><div class="coc-forge-list">${salList||'<div class="empty-state">No spare equipment to salvage. Unequip an item or find more gear.</div>'}</div></div></div><div class="panel"><div class="panel-header"><div class="panel-title">TEMPERING ANVIL</div><span class="panel-kicker">Maximum rank +10</span></div><div class="panel-body"><p class="small-text muted">Each rank improves all of an item’s stats by 5.5%. Ranks +6 through +10 also require Crown Dust.</p><div class="coc-temper-list">${gearList||'<div class="empty-state">Equip a piece of gear to temper it.</div>'}</div></div></div></div>
      ${masteryMarkup()}`;
  }

  function contractRows(zoneId){
    const z=ZONES[zoneId];if(!z)return [];
    const kills=Number(player.statsRecord.killsByZone?.[zoneId]||0);const bossKills=Number(player.bestiary?.[z.boss.name]?.kills||0);
    const base=Math.max(1,Number(z.min||1));
    return [
      {id:'patrol',title:'Thin the Ranks',desc:`Defeat ${Math.max(8,8+Math.floor(base/18)*2)} threats in ${z.name}.`,progress:kills,goal:Math.max(8,8+Math.floor(base/18)*2),gold:Math.floor(180+base*24),ash:Math.max(2,Math.floor(base/18)+2),shards:3},
      {id:'guardian',title:'Bring Down the Warden',desc:`Defeat ${z.boss.name}.`,progress:bossKills,goal:1,gold:Math.floor(450+base*42),ash:Math.max(5,Math.floor(base/15)+4),shards:8,marks:1+(base>=40?1:0),dust:base>=71?1:0}
    ];
  }
  function contractsMarkup(){
    const z=ZONES[player.currentZone];const claims=player.contractClaims||{};const rows=contractRows(player.currentZone);
    const done=rows.filter(r=>claims[`${player.currentZone}:${r.id}`]).length;
    const other=REGION_IDS.filter(id=>id!==player.currentZone&&ZONES[id]&&(claims[`${id}:patrol`]||claims[`${id}:guardian`]));
    return `<div class="coc-contract-hero"><div class="hero-overline">WAYFARER’S COMMISSIONS</div><div class="hero-title">The road always has work.</div><p>Regional commissions are permanent optional goals. Each can be claimed once per region; nothing expires and none of them are required to follow the main chronicle.</p><div class="quest-banner-meta"><span class="tag">${z.name}</span><span class="tag">${done}/2 CLAIMED HERE</span><span class="tag">${other.length} OTHER REGIONS WITH CLAIMS</span></div></div>
      <div class="section-heading"><h2>ACTIVE REGIONAL COMMISSIONS</h2><span>Rewards are paid when claimed</span></div><div class="coc-contract-grid">${rows.map(r=>{const key=`${player.currentZone}:${r.id}`,claimed=!!claims[key],ready=r.progress>=r.goal;return `<article class="panel coc-contract-card ${claimed?'claimed':ready?'ready':''}"><div class="panel-header"><div class="panel-title">${r.id==='guardian'?'GUARDIAN BOUNTY':'FIELD PATROL'}</div><span class="tag">${claimed?'CLAIMED':ready?'READY':'IN PROGRESS'}</span></div><div class="panel-body"><h3>${r.title}</h3><p>${r.desc}</p><div class="quest-meter"><div style="width:${Math.min(100,r.progress/r.goal*100)}%"></div></div><div class="coc-contract-progress">${fmt(Math.min(r.goal,r.progress))} / ${fmt(r.goal)}</div><div class="coc-contract-reward"><span>◈ ${fmt(r.gold)} Gold</span><span>✦ ${fmt(r.ash)} Ash</span><span>⚒ ${r.shards} Forge Shards</span>${r.marks?`<span>♜ ${r.marks} Gloam Marks</span>`:''}${r.dust?`<span>✧ ${r.dust} Crown Dust</span>`:''}</div><button class="button ${ready&&!claimed?'':'secondary'}" data-coc-contract="${r.id}" ${ready&&!claimed?'':'disabled'}>${claimed?'Already claimed':ready?'Claim commission':'Continue the hunt'}</button></div></article>`;}).join('')}</div>
      <div class="panel" style="margin-top:16px"><div class="panel-header"><div class="panel-title">COMMISSION RECORD</div><span class="panel-kicker">Across the Marches</span></div><div class="panel-body"><div class="kv-grid"><div class="kv"><div class="kv-label">Commissions Claimed</div><div class="kv-value">${Object.keys(claims).length}</div></div><div class="kv"><div class="kv-label">Regions Worked</div><div class="kv-value">${other.length+(done?1:0)}</div></div><div class="kv"><div class="kv-label">Forge Shards Earned</div><div class="kv-value">${fmt(player.forgeShardsEarned)}</div></div><div class="kv"><div class="kv-label">Current Region</div><div class="kv-value">${esc(z.name)}</div></div></div><p class="small-text muted" style="margin-top:12px">Commissions are a side progression track. They reward repeat play without replacing story chapters, exploration, or boss milestones.</p></div></div>`;
  }

  function claimContract(id){
    ensureSchema();const rows=contractRows(player.currentZone),row=rows.find(r=>r.id===id);if(!row)return;
    const key=`${player.currentZone}:${id}`;if(player.contractClaims[key]){toast('This commission has already been claimed.');return;}
    if(row.progress<row.goal){toast('The commission is not complete yet.','bad');return;}
    player.contractClaims[key]=Date.now();player.gold+=row.gold;player.ash+=row.ash;player.forgeShards+=row.shards;player.forgeShardsEarned+=row.shards;player.marks=(player.marks||0)+(row.marks||0);player.crownDust=(player.crownDust||0)+(row.dust||0);
    const xp=Math.floor(row.gold*.45);player.xp+=xp;player.xpTotal+=xp;player.statsRecord.goldEarned=(player.statsRecord.goldEarned||0)+row.gold;
    addHistory(`Claimed ${row.title} in ${ZONES[player.currentZone].name}.`,'contract');levelUpIfReady?.();checkAchievements?.();saveApp();render();toast(`Commission claimed · +${fmt(row.gold)} gold, +${row.shards} Forge Shards, +${fmt(xp)} XP.`,'good');
  }

  function salvageItem(id){
    ensureSchema();const index=player.inventory.findIndex(i=>i.id===id);if(index<0)return;
    const item=player.inventory[index];if(!item||item.type==='consumable'||!item.slot){toast('Only unequipped equipment can be salvaged.','bad');return;}
    const shards=RARITY_YIELD[item.rarity]||1;
    const doSalvage=()=>{
      const curIdx=player.inventory.findIndex(i=>i.id===id);if(curIdx<0)return;
      const cur=player.inventory[curIdx];if(!cur||cur.type==='consumable'||!cur.slot)return;
      player.inventory.splice(curIdx,1);player.forgeShards+=shards;player.forgeShardsEarned+=shards;player.forgeSalvaged=(player.forgeSalvaged||0)+1;
      addHistory(`Salvaged ${cur.name} into ${shards} Forge Shards.`,'craft');checkAchievements?.();saveApp();render();toast(`Salvaged · +${shards} Forge Shards.`,'good');
    };
    if(window.cocConfirm)window.cocConfirm('Salvage Equipment',`Salvage “${item.name}” for ${shards} Forge Shard${shards===1?'':'s'}? This permanently destroys the item.`,doSalvage,'Salvage','Cancel',true);
    else doSalvage();
  }
  function temperItem(slot){
    ensureSchema();const item=player.equipment?.[slot];if(!item)return;
    const current=Math.max(0,Number(item.temper||0)),next=current+1;if(next>10)return;
    const shards=3+next*2,gold=player.level*18+next*65,dust=next>=6?1:0;
    if(player.forgeShards<shards||player.gold<gold||player.crownDust<dust){toast('You do not have the materials for this tempering rank.','bad');return;}
    if(!item.forgeBaseStats)item.forgeBaseStats={...(item.stats||{})};
    player.forgeShards-=shards;player.gold-=gold;player.crownDust-=dust;item.temper=next;
    const factor=1+next*.055;item.stats=Object.fromEntries(Object.entries(item.forgeBaseStats).map(([k,v])=>[k,Math.max(1,Math.floor(Number(v)*factor))]));
    const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);
    addHistory(`Tempered ${item.name} to rank +${next}.`,'craft');checkAchievements?.();saveApp();render();toast(`${item.name} tempered to +${next}.`,'good');
  }
  function buyMastery(id){
    ensureSchema();const node=MASTERY_NODES.find(n=>n.id===id);if(!node)return;
    const spent=Object.values(player.masteryNodes).reduce((a,n)=>a+Math.max(0,Number(n)||0),0),available=Math.floor(player.level/10)-spent,rank=Number(player.masteryNodes[id]||0);
    if(player.level<node.level||available<=0||rank>=node.max){toast('That mastery rank is not available.','bad');return;}
    player.masteryNodes[id]=rank+1;const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);
    addHistory(`Mastery increased: ${node.name} · rank ${rank+1}.`,'mastery');checkAchievements?.();saveApp();render();toast(`${node.name} increased to rank ${rank+1}.`,'good');
  }

  // Save the permanent mastery and contract rewards alongside all previous
  // fields. Gold mastery modifies only future reward payouts.
  const V050_ACHIEVEMENTS=[
    {id:'cinder_smith',name:'Nothing Goes to Waste',desc:'Salvage ten pieces of equipment.',icon:'⚒',rarity:'rare',test:p=>(p.forgeSalvaged||0)>=10},
    {id:'tempered_crown',name:'Tempered Resolve',desc:'Temper an equipped item to rank +10.',icon:'♛',rarity:'legendary',test:p=>Object.values(p.equipment||{}).some(i=>(i?.temper||0)>=10)},
    {id:'master_of_the_marches',name:'A Discipline of Your Own',desc:'Reach rank three in any Discipline Mastery branch.',icon:'✦',rarity:'epic',test:p=>Object.values(p.masteryNodes||{}).some(n=>Number(n)>=3)},
    {id:'commissioned_road',name:'The Marches Pay Their Debts',desc:'Claim twelve regional commissions.',icon:'⚑',rarity:'epic',test:p=>Object.keys(p.contractClaims||{}).length>=12}
  ];
  V050_ACHIEVEMENTS.forEach(a=>{if(!ACHIEVEMENTS.some(x=>x.id===a.id))ACHIEVEMENTS.push(a);});
  const previousAchievementCheck=window.checkAchievements;
  window.checkAchievements=function(){
    previousAchievementCheck?.();
    if(!player)return;
    const titles={cinder_smith:'Cinder-Smith',tempered_crown:'Tempered Resolve',master_of_the_marches:'March Adept',commissioned_road:'The Commissioned'};
    V050_ACHIEVEMENTS.forEach(a=>{if(player.achievements.includes(a.id)&&!player.titles.includes(titles[a.id]))player.titles.push(titles[a.id]);});
  };

  const previousVictory=window.victory;
  if(previousVictory){window.victory=function(){const before=player?.gold||0;previousVictory();if(player&&player.gold>before){const rank=Math.min(3,Number(player.masteryNodes?.fortune||0));const bonus=Math.floor((player.gold-before)*.03*rank);if(bonus>0){player.gold+=bonus;player.statsRecord.goldEarned=(player.statsRecord.goldEarned||0)+bonus;addHistory(`Fortune’s Burden returned ${fmt(bonus)} additional gold.`,'mastery');saveApp();}}};}

  // Add navigation buttons after all legacy scripts have created their tabs.
  function addNavigation(){
    const desktop=$('.main-nav');
    if(desktop&&!desktop.querySelector('[data-tab="forge"]'))desktop.insertAdjacentHTML('beforeend',`<button class="nav-button" data-tab="forge"><span class="nav-icon">⚒</span>Reliquary Forge</button><button class="nav-button" data-tab="contracts"><span class="nav-icon">⚑</span>Field Commissions</button>`);
  }
  addNavigation();
  const previousRender=window.render;
  window.render=function(){
    ensureSchema();
    if(activeTab==='forge'||activeTab==='contracts'){
      const meta=activeTab==='forge'?['RELICS & REFINEMENT','Reliquary Forge','Recover value from spare equipment, temper the gear you trust, and build permanent mastery.']:['WORK ORDERS OF THE MARCHES','Field Commissions','Optional regional work with lasting rewards. Nothing expires.'];
      $('#page-eyebrow').textContent=meta[0];$('#page-title').textContent=meta[1];$('#page-description').textContent=meta[2];
      $('#gold-count').textContent=fmt(player.gold);$('#shard-count').textContent=fmt(player.ash);
      $('#side-location').textContent=player.travel?`Travelling to ${ZONES[player.travel.to].name}`:ZONES[player.currentZone].name;
      $('#side-location-level').textContent=player.travel?`${Math.ceil(player.travel.remaining)} seconds on the road`:`Recommended level ${ZONES[player.currentZone].min}–${ZONES[player.currentZone].max}`;
      $$('.nav-button,.mobile-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===activeTab));
      const root=$('#view-root');root.innerHTML=activeTab==='forge'?forgeMarkup():contractsMarkup();
      if(activeTab==='forge')root.querySelectorAll('[data-coc-temper]').forEach(b=>b.addEventListener('click',()=>temperItem(b.dataset.cocTemper)));
      if(activeTab==='forge')root.querySelectorAll('[data-coc-salvage]').forEach(b=>b.addEventListener('click',()=>salvageItem(b.dataset.cocSalvage)));
      if(activeTab==='forge')root.querySelectorAll('[data-coc-mastery]').forEach(b=>b.addEventListener('click',()=>buyMastery(b.dataset.cocMastery)));
      if(activeTab==='contracts')root.querySelectorAll('[data-coc-contract]').forEach(b=>b.addEventListener('click',()=>claimContract(b.dataset.cocContract)));
      return;
    }
    addNavigation();previousRender?.();
  };

  // Small progress badges and currency ledger consistency.
  const previousInventoryRenderer=window.renderInventory;
  if(previousInventoryRenderer){window.renderInventory=function(){let html=previousInventoryRenderer();const marker='<div class="currency-ledger">';const start=html.indexOf(marker);if(start>=0&&!html.includes('FORGE SHARDS')){const add=`<div><strong>${fmt(player.forgeShards||0)}</strong><span>FORGE SHARDS</span><small>Recovered crafting material</small></div>`;const insertAt=start+marker.length;html=html.slice(0,insertAt)+add+html.slice(insertAt);}return html;};}

  // A little extra feedback for newly added actions and save migration.
  document.addEventListener('click',e=>{
    const tab=e.target.closest('[data-tab]');if(tab&&['forge','contracts'].includes(tab.dataset.tab))playSound?.('click');
  });
  ensureSchema();saveApp();

  if(window.COC_UPDATES){
    window.COC_UPDATES.unshift({version:'0.5.0',date:'December 30, 2026',tag:'The Cartographer’s Table · settings repair and progression systems',safe:[
      'Repaired the Settings button binding so the latest settings additions are now reachable from the header. Music volume, enable/disable, and soundtrack arrangement controls are visible and saved.',
      'Redrew the travel display as a zoomed-out cartographic atlas with terrain regions, a compass, subdued survey grid, and more spacious markers. Route spaghetti has been removed.',
      'Added the Reliquary Forge for salvaging spare gear into Forge Shards and tempering equipped equipment up to +10.',
      'Added Field Commissions: permanent optional regional goals with rewards that can be claimed once per region.',
      'Added permanent Discipline Mastery points at every tenth character level. Mastery never resets the character.',
      'Expanded all four class skill trees with level 85, 100, and 115 techniques.'
    ],spoilers:[
      'Tempering improves all stored item properties by 5.5% per rank. The final five ranks also consume Crown Dust.',
      'Mastery offers six long-term branches covering attack, defense, health, mana, critical chance, and gold rewards. Each branch has three ranks.',
      'The settings issue came from the header button retaining an older click-handler reference after later scripts wrapped the Settings function. The button is now rebound after the final wrapper is installed.'
    ]});
  }
  window.COC_VERSION='0.5.0';
})();
