(()=>{
const q=s=>document.querySelector(s), h=t=>{const d=document.createElement('p');d.textContent=t??'';return d.innerHTML};
const st=document.createElement('style');
st.textContent=`.toast-region .toast{pointer-events:auto}
.toast{background:var(--panel)!important;color:var(--text)!important;border-color:var(--gold)!important}
.v080-auto{color:var(--text)!important;border-color:var(--gold)!important;background:linear-gradient(90deg,var(--ember) var(--hp),var(--panel) var(--hp))!important}
.v071-ready{background:var(--gold)!important;color:var(--bg)!important}
.v9-scene{position:fixed;inset:0;z-index:1100;display:grid;place-items:center;pointer-events:none;background:rgba(0,0,0,.48)}.v9-scene.mini{place-items:end center;padding-bottom:18px;background:transparent}
.v9-card{pointer-events:auto;cursor:pointer;position:relative;overflow:hidden;min-width:min(340px,86vw);padding:16px 28px;text-align:center;background:var(--panel);color:var(--text);border:3px solid var(--gold);box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--line),0 18px 40px #000c;opacity:1;animation:v9unfurl .45s steps(9) both}
.v9-card.lose{border-color:var(--red)}.v9-card svg{width:96px;height:72px;animation:v9drop .5s .3s both}.mini svg{display:none}
.v9-card h3{margin:6px 0;font:700 28px 'Palatino Linotype',Georgia,serif;color:var(--gold-bright)}.v9-card.lose h3{color:var(--red)}
.v9-card p{margin:3px 0;animation:v9rise .4s both}
.v9-card i{position:absolute;bottom:-6px;width:4px;height:4px;background:var(--gold-bright);animation:v9ember 1.9s linear infinite}
.v9-card.lose i{bottom:auto;top:-6px;background:var(--muted);animation-name:v9ash}.v9-out{opacity:0;transform:translateY(-14px);transition:.35s}
@keyframes v9unfurl{from{clip-path:inset(50% -9px)}to{clip-path:inset(-60px)}}@keyframes v9drop{from{opacity:0;transform:translateY(-28px) scale(1.5)}70%{transform:translateY(4px)}}
@keyframes v9rise{from{opacity:0;transform:translateY(8px)}}@keyframes v9ember{to{transform:translate(12px,-240px);opacity:0}}@keyframes v9ash{to{transform:translate(-10px,240px);opacity:0}}
.v9-fight{display:flex;justify-content:space-between;gap:8px;margin:8px 0;font-size:12px}.v9-fight b{color:var(--gold-bright);letter-spacing:3px}
.v9-warn{color:var(--red);font-weight:700;animation:v9blink .9s steps(2) infinite}@keyframes v9blink{50%{opacity:.4}}
.item-compare{display:none!important}.item-row,.v070-shop-offer{cursor:pointer}
.v9-detail img,.v9-detail svg{width:64px;height:64px;image-rendering:pixelated}.v9-detail td{padding:5px 16px 5px 0;border-bottom:1px solid var(--line)}.v9-up{color:var(--green)}.v9-down{color:var(--red)}
#page-description{display:none}
body:not([data-theme="ember"]) :is(.muted,.panel-kicker,.attribute-row small,.attribute-row p,.info-chip p,.panel-title.small){color:var(--muted)!important}
body:not([data-theme="ember"]) :is(.nav-button,.attribute-name,h2,.bar-row strong,.info-chip strong){color:var(--text)!important}
body:not([data-theme="ember"]) :is(.sidebar-section-label,.kv-label,.stat-label,.char-line,.activity-copy,.hero-copy,.currency-pill span,.notice,.quest-lock,.skill-footer span,.ledger-copy small){color:var(--muted)!important}
body:not([data-theme="ember"]) :is(.nav-icon,.attribute-number,.currency-pill strong,.stat-value,.kv-value,.side-location-name,.tag,.title-chip,.avatar-medallion,.skill-icon,.empty-icon){color:var(--gold)!important}
body:not([data-theme="ember"]) :is(.allocate-all-inline,.attribute-actions>button,.save-slot,.tag,.title-chip,.title-option,.v060-heritage-mark,.side-location-icon,.v060-map-footnote,.notice,.quest-next,.avatar-medallion,.brand-mark,.coc-forge-hero,.v060-kingdom-tab){border-color:var(--line)!important;background-color:var(--panel-2)!important;background-image:none!important}
body:not([data-theme="ember"]) :is(.progress-track,.coc-mastery-icon,.v060-map-viewport,.coc-rank-pips>i,.v060-rank-pips>i){border-color:var(--line)!important}
body:not([data-theme="ember"]) :is(.quest-meter>div){background:var(--gold)!important}`;
document.head.append(st);

// Victory, defeat and unlock scenes
const art=(rows)=>`<svg viewBox="0 0 12 ${rows.length}" shape-rendering="crispEdges">`+rows.map((r,y)=>[...r].map((c,x)=>c==='.'?'':`<rect x="${x}" y="${y}" width="1.02" height="1.02" style="fill:var(--${{g:'gold',r:'red',d:'ember',w:'text',b:'bg'}[c]})"/>`).join('')).join('')+'</svg>';
const CROWN=['.g...gg...g.','.gg..gg..gg.','.ggg.gg.ggg.','.gggggggggg.','.ggrggggrgg.','.gggggggggg.','.dddddddddd.'];
const SKULL=['...wwwwww...','..wwwwwwww..','.wwwwwwwwww.','.wbbwwwwbbw.','.wbbwwwwbbw.','.wwwwbbwwww.','..wwwwwwww..','...wbwbww...'];
const queue=[];
function scene(kind,title,lines){
  if(q('.v9-scene'))return queue.push([kind,title,lines]);
  const mini=player?.autoCombat&&kind!=='new',d=document.createElement('div');d.className='v9-scene'+(mini?' mini':'');
  const em=typeof window.v93IconMarkup==='function'?window.v93IconMarkup(kind==='lose'?'skull':'crown','v93-em-svg'):'';
  d.innerHTML=`<div class="v9-card ${kind}" role="status"><div class="v9-em" data-v93-svg="1">${em}</div><h3>${h(title)}</h3>${lines.map((l,i)=>`<p style="animation-delay:${.5+i*.15}s">${h(l)}</p>`).join('')}${Array.from({length:14},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i%7)*.25}s"></i>`).join('')}</div>`;
  document.body.append(d);
  let shut=false;const close=()=>{if(shut)return;shut=true;d.firstChild.classList.add('v9-out');setTimeout(()=>{d.remove();if(queue.length)scene(...queue.shift());},360);};
  d.firstChild.onclick=close;setTimeout(close,mini?1500:kind==='new'?4200:2800);
}
window.v9FlushScenes=()=>{if(!q('.v9-scene')&&queue.length)scene(...queue.shift());};
const od=window.defeat;window.defeat=(...a)=>{
  const e=player.combat?.enemy,gold=player.gold,r=od(...a);
  scene('lose','Defeated',[e&&`${e.name} struck you down.`,gold>player.gold&&`${gold-player.gold} gold lost`].filter(Boolean));return r;
};

// Combat: heavy blows to parry, and an Ember Strike on every fourth hit
const oe=window.enemyTurn;window.enemyTurn=(...a)=>{
  const c=player.combat;if(!c)return oe(...a);
  const heavy=c.intent==='heavy',parry=heavy&&c.guard,atk=c.enemy.atk;
  const hm=window.COC_BALANCE?.heavyMult??1.55,hc=window.COC_BALANCE?.heavyChance??0.22;
  if(heavy){c.enemy.atk=parry?0:Math.round(atk*hm);addLog(parry?`You parry the heavy blow and stagger ${c.enemy.name}.`:`${c.enemy.name} swings a heavy blow.`,parry?'log-good':'log-rare');}
  if(parry)c.stagger=true;
  const r=oe(...a);c.enemy.atk=atk;c.intent=!heavy&&Math.random()<hc?'heavy':'';return r;
};
const pd=window.playerDamage;window.playerDamage=(...a)=>{
  const hit=pd(...a),c=player.combat;if(!c)return hit;
  if((c.ember=(c.ember||0)+1)>=4){c.ember=0;hit.damage*=2;addLog('Ember Strike!','log-rare');}
  if(c.stagger){c.stagger=false;hit.damage=Math.floor(hit.damage*1.75);}
  return hit;
};
const oa=window.autoTurn;window.autoTurn=(...a)=>player?.autoCombat&&player.combat?.intent==='heavy'?guard():oa(...a);

// Tabs unlock with level
const LOCK={skills:2,quests:2,travel:3,journal:4,codex:5,records:6,heritage:7,forge:8,contracts:10,professions:12,delves:14,kingdoms:18};
const lock=document.createElement('style');document.head.append(lock);
function tabs(){
  const lv=player?player.level:0;
  const open=player?Object.keys(LOCK).filter(k=>lv>=LOCK[k]):[];
  lock.textContent=Object.keys(LOCK).filter(k=>!open.includes(k)).map(k=>`[data-tab="${k}"]{display:none!important}`).join('');
  document.querySelectorAll('.v070-nav-items').forEach(g=>{const b=[...g.querySelectorAll('[data-tab]')];if(b.length)g.parentElement.style.display=b.every(x=>lv<(LOCK[x.dataset.tab]||1))?'none':'';});
  if(!player)return;
  const seen=player.tabsSeen||=open.slice(),fresh=open.filter(k=>!seen.includes(k));
  if(!fresh.length)return;
  seen.push(...fresh);saveApp();
  setTimeout(()=>scene('new','New tab unlocked',fresh.map(k=>q(`.nav-button[data-tab="${k}"]`)?.textContent.replace(/^[^A-Za-z]+/,'').trim()||k)),60);
}
tabs();
const or=window.render;window.render=(...a)=>{
  or(...a);tabs();if(!player)return;
  const c=player.combat,stage=q('.pixel-battle-stage');
  if(activeTab==='hunt'&&c&&stage&&!q('.v9-fight'))stage.insertAdjacentHTML('afterend',`<div class="v9-fight"><span>Ember <b>${'◆'.repeat(c.ember||0)}${'◇'.repeat(3-(c.ember||0))}</b></span>${c.stagger?'<span>Enemy staggered</span>':c.intent==='heavy'?'<span class="v9-warn">Heavy blow coming. Guard to parry.</span>':''}</div>`);
};

// Item details and comparison
const LABEL={atk:'Attack',magic:'Magic',def:'Defense',hp:'Health',mana:'Mana',crit:'Crit %',dodge:'Dodge %',lifesteal:'Lifesteal %',counterChance:'Counter %',armorPen:'Pierce %',reflect:'Reflect %',manaOnHit:'Mana Leech',doubleStrike:'Echo Strike %'};
const modal=q('#modal'),back=q('#modal-backdrop');
function details(it,icon,label,action){
  const prev=back.classList.contains('hidden')?null:[...modal.childNodes],eq=player.equipment?.[it.slot];
  const keys=[...new Set([...Object.keys(it.stats||{}),...Object.keys(eq?.stats||{})])];
  const net=keys.reduce((t,k)=>t+(it.stats?.[k]||0)-(eq?.stats?.[k]||0),0);
  const cards=keys.map(k=>{const n=it.stats?.[k]||0,d=Math.round((n-(eq?.stats?.[k]||0))*10)/10;return `<div class="v9-stat ${d>0?'up':d<0?'down':''}"><small>${LABEL[k]||h(k)}</small><b>${n}</b><span>${d>0?'▲ +'+d:d<0?'▼ '+d:'same'}</span></div>`;}).join('');
  modal.innerHTML=`<div class="v9-detail" data-r="${h(it.rarity)}"><div class="v9-head">${icon}<div><h2 id="modal-title">${h(it.name)}</h2><p class="v9-sub">${h(it.rarity)}${it.level?' · Level '+it.level:''}</p></div></div>${it.type==='consumable'?`<p>${h(it.description)}</p>`:`<p class="v9-verdict ${net>0?'up':net<0?'down':''}">${!eq?'Fills an empty slot':(net>0?'Upgrade over ':net<0?'Weaker than ':'Even with ')+h(eq.name)}</p><div class="v9-stats">${cards}</div>`}<div class="modal-footer">${label?`<button class="button v9-act">${label}</button>`:''}<button class="button secondary v9-close">Close</button></div></div>`;
  back.classList.remove('hidden');
  const close=()=>prev?modal.replaceChildren(...prev):back.classList.add('hidden');
  q('.v9-close').onclick=e=>{e.stopPropagation();close();};
  if(label)q('.v9-act').onclick=e=>{e.stopPropagation();close();action();};
}
document.addEventListener('click',e=>{
  if(!player||e.target.closest('button,select,input,a'))return;
  const row=e.target.closest('.item-row[data-item-id]');
  if(row){const it=player.inventory.find(i=>String(i.id)===row.dataset.itemId);if(it)details(it,row.querySelector('.pixel-icon-wrap')?.innerHTML||'',it.type==='consumable'?'':'Equip',()=>window.equipItem(it.id));return;}
  const card=e.target.closest('.v070-shop-offer'),buy=card?.querySelector('[data-v070-shop-buy]');if(!buy)return;
  const offer=Object.values(player.regionShopStock||{}).flatMap(s=>s.vendors||[]).flatMap(v=>v.stock).find(o=>o.id===buy.dataset.v070ShopBuy);
  if(offer?.item)details(offer.item,card.querySelector('img')?.outerHTML||'',offer.sold?'':`Buy for ${offer.price} gold`,()=>buy.click());
});

window.COC_UPDATES?.unshift({version:'0.9.0',date:'December 31, 2026',tag:'Battle scenes and item details',safe:['New victory and defeat scenes.','Enemies can wind up heavy blows: guard to parry. Every fourth hit is an Ember Strike.','Click an item in your pack or a shop for details and comparison.','Tabs unlock as you level.','Notification close button fixed; popups follow your theme.'],spoilers:[]});
window.COC_VERSION='0.9.0';document.title='Crown of Cinders · v0.9.0';
const s=q('.build-stamp span');if(s)s.textContent='v0.9.0';
window.render();
})();
