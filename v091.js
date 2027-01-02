(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],letters=s=>(s||'').replace(/[^A-Za-z]/g,'');
const R=['common','uncommon','rare','legendary','mythical','prismatic','ancient','divine','immortal','cataclysm'];
const COL=['#e8e4da','#6fcf6a','#5aa9ff','#ffb13b','#ff4d6d','#b98bff','#45e0c0','#fff1a8','#c35cff','#ff3b1f'];
const st=document.createElement('style');
st.textContent=`#coc-tutorial-backdrop{pointer-events:none!important}
.v91-ico{display:inline-grid;place-items:center;width:40px;height:40px;font-size:25px;line-height:1;border-radius:8px;background:var(--panel-2);border:1px solid var(--line)}
.combatant .v91-ico{width:92px;height:92px;font-size:58px;border-radius:50%;border:3px solid var(--gold)}.enemy-combatant .v91-ico{border-color:var(--red)}
.v9-em{font-size:52px}.v91-new::after{content:'!';margin-left:auto;width:18px;border-radius:9px;background:var(--red);color:#fff;font-weight:700;text-align:center}
.v9-head{display:flex;gap:18px;align-items:center}.v9-head .v91-ico{width:76px;height:76px;font-size:44px}.v9-sub{text-transform:capitalize;color:var(--muted)}
.v9-verdict{font-size:18px;font-weight:700}.v9-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.v9-stat{display:grid;text-align:center;padding:10px;background:var(--panel-2);border:2px solid var(--line)}.v9-stat b{font-size:26px}.up{color:var(--green)}.down{color:var(--red)}.v9-stat.up{border-color:var(--green)}.v9-stat.down{border-color:var(--red)}
@keyframes v91p{50%{filter:brightness(1.35);transform:scale(1.06)}}@keyframes v91h{to{filter:hue-rotate(360deg)}}
`+R.map((r,i)=>`[data-r="${r}"] .v91-ico{border:${i>5?3:2}px ${i>6?'double':'solid'} ${COL[i]};box-shadow:0 0 ${5+i*3}px ${i}px ${COL[i]}${i?'aa':'66'},inset 0 0 ${6+i*2}px ${COL[i]}77${i>5?`,0 0 ${20+i*4}px ${i}px ${COL[(i+3)%10]}88`:''};${i>2?`animation:${i===5||i>8?`v91h ${i>8?1:3}s linear infinite,v91p .9s infinite`:`v91p ${2.8-i*.25}s infinite`}`:''}}[data-r="${r}"] :is(.item-name,h2){color:${COL[i]}}`).join('');
document.head.append(st);

// Emblems replace all artwork outside the travel map
const SLOT_ICO={weapon:'⚔️',helm:'🪖',chest:'🛡️',gloves:'🧤',legs:'👖',boots:'🥾',amulet:'📿',ring1:'💍',ring2:'💍',relic:'🔮',consumable:'🧪',food:'🍲',material:'📦'};
const MAT_ICO={ore:'⛏️',wood:'🪵',herb:'🌿'};
const ICON=[[/brigandine|cuirass|hauberk|mantle|warcoat|chest|armor|mail|robe|vest|plate|coat|jerkin/i,'🛡️'],[/axe|hatchet|cleaver/i,'🪓'],[/\bbow|longbow|shortbow/i,'🏹'],[/staff|wand|\brod\b|tome|scepter/i,'🪄'],[/dagger|knife|fang|shiv|edge/i,'🗡️'],[/hammer|mace|maul|club/i,'🔨'],[/spear|lance|pike|halberd|glaive/i,'🔱'],[/sword|blade|saber/i,'⚔️'],[/helm|hood|\bcap\b|mask|circlet|coif|visor|crown/i,'🪖'],[/glove|gauntlet|grip|handguard/i,'🧤'],[/warboot|boot|sabaton|tread|marcher/i,'🥾'],[/greave|legging|trouser|tasset|cuisse|\blegs?\b/i,'👖'],[/\bring|signet|\bband\b|\bseal\b/i,'💍'],[/amulet|pendant|charm|talisman|torque|reliquary/i,'📿'],[/relic|\borb\b|idol|shard|effigy/i,'🔮'],[/potion|draught|tonic|elixir|flask/i,'🧪'],[/\biron\b|\bore\b|silver|copper|gold|stone/i,'⛏️'],[/\bmoss\b|\bmint\b|herb|pepper|nightcap|flower|leaf/i,'🌿'],[/wood|bark|timber|log/i,'🪵']];
const FOE=[[/hound|wolf/i,'🐺'],[/wisp|wraith|shade|ghost|spirit|echo/i,'🕯️'],[/knight|warden|sentinel/i,'🛡️'],[/spider|weaver/i,'🕷️'],[/\brat/i,'🐀'],[/serpent|wyrm|drake|dragon/i,'🐉'],[/bone|grave|revenant|dead|husk/i,'💀'],[/scavenger|\bbandit\b|thief|\bbrigand\b/i,'🥷'],[/golem|stone|colossus/i,'🗿'],[/witch|cantor|priest|mage|seer|acolyte/i,'🧙'],[/boar/i,'🐗'],[/crow|raven/i,'🦅']];
const pick=(l,s)=>l.find(x=>x[0].test(s||''))?.[1];
function itemObjFor(box){
  const eqSlot=box?.dataset?.v070Slot;
  if(eqSlot&&player?.equipment?.[eqSlot])return player.equipment[eqSlot];
  const itemId=box?.dataset?.itemId;
  if(itemId)return player?.inventory?.find(i=>String(i.id)===itemId)||null;
  const buyBtn=box?.querySelector?.('[data-v070-shop-buy]');
  if(buyBtn){const offer=Object.values(player?.regionShopStock||{}).flatMap(s=>s.vendors||[]).flatMap(v=>v.stock||[]).find(o=>o.id===buyBtn.dataset.v070ShopBuy);return offer?.item||null;}
  return null;
}
function art(){
  qa('img').forEach(img=>{
    if(img.closest('.v060-map-viewport')||(activeTab==='travel'&&img.closest('#view-root')))return;
    const box=img.closest('.combatant,.equipped-tile,.item-row,.v070-shop-offer,article,li,button')||img.parentElement;
    const name=box.querySelector('.equipped-name,.item-name,strong,h2,h3,span')?.textContent||img.alt;
    const s=document.createElement('span');s.className='v91-ico';s.title=name||'';
    if(typeof window.v93IconMarkup==='function'){
      const key=img.closest('.combatant')
        ?window.v93KeyForCombatant(!!img.closest('.enemy-combatant'),name)
        :window.v93KeyForItem(itemObjFor(box),name,img.src);
      s.innerHTML=window.v93IconMarkup(key);
      s.dataset.v93Svg='1';
      s.dataset.v93Key=key;
    } else {
      const it=itemObjFor(box);
      const isWeapon=it?.slot==='weapon';
      s.textContent=img.closest('.combatant')
        ?(img.closest('.enemy-combatant')?pick(FOE,name)||'!':'+')
        :((isWeapon?pick(ICON,it.name):null)||(it?.kind&&MAT_ICO[it.kind])||(it?.slot&&SLOT_ICO[it.slot])||(it?.type&&SLOT_ICO[it.type])||pick(ICON,name)||pick(FOE,name)||pick(ICON,img.src)||'+');
    }
    img.replaceWith(s);
  });
}

// Rarity tiers. Kingdom 1 stops at Rare, Kingdom 2 at Mythical.
function cap(it){
  if(!it?.rarity||it.tiered)return;
  const two=/sablecrossing|gallowsreach|mourningcourt|sundervale|blackconcord|lastdawn/.test(player.currentZone);
  const r={epic:two?'legendary':'rare',mythic:'mythical'}[it.rarity]||it.rarity;
  it.rarity=R[Math.min(R.indexOf(r),two?4:2)]||'common';it.tiered=true;
}
function tag(){
  [...player.inventory,...Object.values(player.equipment||{}),...Object.values(player.regionShopStock||{}).flatMap(s=>s.vendors||[]).flatMap(v=>v.stock.map(o=>o.item))].forEach(cap);
  qa('.item-row[data-item-id]').forEach(el=>{const it=player.inventory.find(i=>String(i.id)===el.dataset.itemId);if(it)el.dataset.r=it.rarity;});
  qa('.equipped-tile[data-v070-slot]').forEach(el=>{const it=player.equipment?.[el.dataset.v070Slot];if(it)el.dataset.r=it.rarity;});
}

// Locked tabs stay out of the sidebar and Customize Tabs
const off=b=>getComputedStyle(b).display==='none';
function tabs(){
  qa('.v070-nav-items').forEach(g=>{const b=[...g.querySelectorAll('[data-tab]')],d=b.length&&b.every(off)?'none':'';if(g.parentElement.style.display!==d)g.parentElement.style.display=d;});
  const locked=new Set(qa('.nav-button[data-tab]').filter(off).map(b=>letters(b.textContent)));
  qa('.v070-nav-manager-row').forEach(r=>{if(locked.has(letters(r.querySelector('strong')?.textContent)))r.style.display='none';});
}
function log(){
  if(activeTab!=='updates')return;
  qa('#view-root details').forEach(d=>{d.open=true;const s=d.querySelector('summary');if(s)s.style.display='none';});
  qa('#view-root p,#view-root small,#view-root span,#page-description').forEach(e=>{if(!e.children.length&&/spoiler/i.test(e.textContent))e.remove();});
}
function badge(){
  const ids=player.inventory.map(i=>i.id);player.seenItems||=ids;
  if(activeTab==='inventory')player.seenItems=ids;
  q('.nav-button[data-tab=inventory]')?.classList.toggle('v91-new',ids.some(i=>!player.seenItems.includes(i)));
}
const sweep=()=>{tabs();if(!player)return;tag();art();log();badge();};
const or=window.render;window.render=(...a)=>{or(...a);sweep();};
new MutationObserver(sweep).observe(document.body,{childList:true,subtree:true});

addEventListener('click',e=>{if(player?.combat&&e.target.closest?.('[data-equip],[data-unequip],[data-v070-equip]')){e.preventDefault();e.stopImmediatePropagation();toast('Finish the fight before changing gear.','bad');}},true);
const eq=window.equipItem;window.equipItem=(...a)=>player.combat?toast('Finish the fight before changing gear.','bad'):eq(...a);

// Victory shows at the killing blow and leaves with the encounter. Healing follows each win.
const ov=window.victory;window.victory=(...a)=>{
  const f=player.combat;if(!f||f.phase==='enemy-defeated')return ov(...a);
  const name=f.enemy.name,gold=player.gold,xp=player.xp,lv=player.level,had=new Set(player.inventory.map(i=>i.id));
  ov(...a);
  qa('.v9-scene').forEach(n=>n.remove());
  const d=document.createElement('div');d.className='v9-scene'+(player.autoCombat?' mini':'');
  d.innerHTML=`<div class="v9-card"><div class="v9-em" data-v93-svg="1">${typeof window.v93IconMarkup==='function'?window.v93IconMarkup('crown','v93-em-svg'):''}</div><h3>Victory</h3><p></p></div>`;
  d.querySelector('p').textContent=`${name} has fallen.`;document.body.append(d);
  let n=0;const t=setInterval(()=>{
    if(player.combat===f&&++n<60)return;clearInterval(t);
    const max=derived().maxHp,healPct=window.COC_BALANCE?.postWinHealPct?window.COC_BALANCE.postWinHealPct(player.level):(12+38*Math.min(player.level,1000)/1000)/100;const heal=Math.max(0,Math.min(max-player.hp,Math.round(max*healPct)));player.hp+=heal;
    const p=document.createElement('p');p.textContent=[player.gold>gold&&`+${player.gold-gold} gold`,player.level>lv?`Level ${player.level}`:player.xp>xp&&`+${player.xp-xp} XP`,heal&&`+${heal} HP`,...player.inventory.filter(i=>!had.has(i.id)).map(i=>i.name)].filter(Boolean).join(' · ');
    d.firstChild.append(p);saveApp();window.render();setTimeout(()=>{d.remove();window.v9FlushScenes?.();},900);
  },80);
};

window.COC_UPDATES?.unshift({version:'0.9.2',date:'January 1, 2027',tag:'Balance, Bloodlines, Wayfarer & Local Saves',safe:[
  'Classless Wayfarer: starting class choice removed; all weapons, Combat Doctrines (Lv 60), and techniques/spells across all four schools are open to everyone. Staffs and wands now scale with Magic. Existing saves migrate automatically to Wayfarer while keeping your level, stats, skills, and gear.',
  'Bloodline Evolution Tree: every traveler starts Human and can unlock then absorb the eight remaining bloodlines for permanent, stacking bonuses while evolving ancestral branches.',
  'Deterministic K1/K2 scaling: removed Veyrath player-relative rubber-banding, smoothed the K1→K2 XP cliff, softened the Greyfen→Drowned Chapel damage spike, and added shared balance curves ready for K3–K10.',
  'Local file saves: progress now writes atomically to data/save.json on your machine (when run with node server.js) with localStorage fallback and JSON export/import preserved.',
  'Visual & UI fixes: fixed duplicate Sigils pills (now C. SIGILS / V. SIGILS), Settings modal overflow, Notification Center clipping, toast stacking, Forgotten Parchment (sepia) light theme, pre-creation sidebar leak, Customize Tabs labels/arrows, Update Log versioning, Travel map pins/labels, Journal region names, a/an grammar, and combat emblems.',
  'Cleanup: removed dead Chronicler Console hooks and styles, aligned delve rarity caps, and refreshed release checks.'
],spoilers:[]});
window.COC_VERSION='0.9.2';document.title='Crown of Cinders · v0.9.2';
const s=q('.build-stamp span');if(s)s.textContent='v0.9.2';
window.render();
})();
