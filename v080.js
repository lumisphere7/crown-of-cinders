(()=>{
const q=s=>document.querySelector(s), st=document.createElement('style');
st.textContent=`.pixel-battle-stage::after{content:none!important}
.item-list{max-height:56vh;overflow-y:auto;overscroll-behavior:contain;padding-right:6px}
.v060-map-pin{background:none!important;border:0!important;box-shadow:none!important}
.v060-map-pin *{background:#e9d6a6!important;color:#2b1b0d!important;border:2px solid #4b321b;padding:1px 6px;box-shadow:2px 2px 0 #0007}
.v060-map-pin.selected *,.v060-map-pin.current *{background:#ffd36b!important}.v060-map-pin.fogged{filter:grayscale(1) brightness(.75)}
.v060-map-canvas{width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;aspect-ratio:30/19}.v060-map-pin{margin-top:22px!important;width:auto!important;min-width:0!important;max-width:none!important}.v060-map-pin small,.v060-map-pin.revealed i,.v060-map-pin.fogged strong{display:none!important}.v060-map-pin strong{white-space:nowrap;overflow:visible!important}
.v060-map-pin strong{display:inline-block!important;width:max-content!important;max-width:none!important}
.v080-wide{width:min(860px,94vw)!important;max-width:min(860px,94vw)!important;max-height:min(88vh,860px)!important;overflow-x:hidden!important;overflow-y:auto!important;box-sizing:border-box!important;line-height:1.55}.v080-wide .settings-row{flex-wrap:wrap}.v080-wide .modal-footer{position:sticky;bottom:0;background:var(--panel);padding-bottom:6px;z-index:2}
@media(max-width:760px){.v080-wide{width:100%!important;max-width:100%!important}}
.v080-auto{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:900;width:min(420px,90vw);padding:7px 12px;text-align:center;cursor:pointer;color:#f7ead0;border:2px solid #c9a45c;font-size:13px;background:linear-gradient(90deg,#7a2c25 var(--hp),#1d1712 var(--hp))}
.v080-stats{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.v080-stats span,.v080-mirror{border:1px solid var(--line);background:var(--panel-2);padding:6px 10px}.v080-mirror{margin-top:12px}
.v080-end{position:fixed;inset:0;z-index:950;display:grid;place-items:center;pointer-events:none;font:700 clamp(40px,9vw,96px) Georgia,serif;text-shadow:4px 4px 0 #000;animation:v8end 1.5s forwards}
@keyframes v8end{0%{opacity:0;transform:scale(2.4)}20%{opacity:1;transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
@keyframes v8in{from{opacity:0;transform:translateY(12px)}}@keyframes v8pop{from{opacity:0;transform:scale(.94)}}
.v080-enter>*{animation:v8in .35s ease both}.modal,.v071-pop{animation:v8pop .2s ease}.toast{animation:v8in .3s ease}
button:not(.v060-map-pin){transition:transform .12s,filter .12s}button:not(:disabled):not(.v060-map-pin):hover{filter:brightness(1.15)}button:not(:disabled):not(.v060-map-pin):active{transform:scale(.95)}
.progress-track>*{transition:width .4s ease}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.append(st);

let last;const prior=window.render;
window.render=(...a)=>{
  const top=q('.item-list')?.scrollTop||0,changed=last!==activeTab;
  prior(...a);last=activeTab;
  const root=q('#view-root');if(!player||!root)return;
  if(changed){root.classList.remove('v080-enter');void root.offsetWidth;root.classList.add('v080-enter');setTimeout(()=>root.classList.remove('v080-enter'),450);}
  else{const l=q('.item-list');if(l)l.scrollTop=top;}
  if(activeTab==='inventory'&&!q('.v080-stats')){
    const d=derived(),names={maxHp:'Max HP',maxMana:'Max mana',attack:'Attack',magic:'Magic',defense:'Defense',def:'Defense',crit:'Crit %',dodge:'Dodge %'};
    root.insertAdjacentHTML('afterbegin','<div class="v080-stats">'+[...Object.entries(names).filter(([k])=>d[k]!==undefined).map(([k,n])=>[n,d[k]]),...Object.entries(player.stats).map(([k,v])=>[k.toUpperCase(),v])].map(([n,v])=>`<span>${n} <b>${Math.round(v*10)/10}</b></span>`).join('')+'</div>');
  }
  if(activeTab==='character'&&!q('.v080-mirror')){
    const base=()=>5,keys=['str','int','vit','agi'];
    const spent=keys.reduce((n,k)=>n+Math.max(0,(player.stats[k]||5)-base(k)),0),cost=player.mirrorUsed?100*player.level:0;
    root.insertAdjacentHTML('beforeend',`<div class="v080-mirror"><b>Mirror of Unmaking</b> returns all spent attribute points. <button class="button small" ${spent>0&&player.gold>=cost&&!player.combat?'':'disabled'}>Reset for ${cost?cost+' gold':'free'}</button></div>`);
    q('.v080-mirror button').onclick=()=>{player.gold-=cost;player.mirrorUsed=true;player.statPoints+=spent;keys.forEach(k=>player.stats[k]=base(k));const d=derived();player.hp=Math.min(player.hp,d.maxHp);player.mana=Math.min(player.mana,d.maxMana);saveApp();window.render();toast('Attribute points returned.','good');};
  }
};

const bar=document.createElement('div');bar.className='v080-auto';bar.hidden=true;document.body.append(bar);
bar.onclick=()=>q('[data-tab="hunt"]')?.click();
setInterval(()=>{
  if(bar.dataset.v93)return;
  bar.hidden=!player?.autoCombat;if(bar.hidden)return;
  const e=player.combat?.enemy,max=e&&(e.maxHp||e.hpMax);
  bar.style.setProperty('--hp',e?Math.max(0,e.hp/max*100)+'%':'0%');
  bar.textContent=e?`Auto-combat: ${e.name}, ${Math.max(0,Math.ceil(e.hp))} / ${max} HP`:'Auto-combat: looking for the next foe';
},250);

const modal=q('#modal');
new MutationObserver(()=>modal.classList.toggle('v080-wide',/settings/i.test(modal.textContent.slice(0,120)))).observe(modal,{childList:true,subtree:true});

window.COC_UPDATES?.unshift({version:'0.8.0',date:'December 31, 2026',tag:'Pixel atlas and quality of life',safe:['New pixel maps for both kingdoms with name plates.','Seek encounter works on one press.','Auto-combat status bar on every tab.','Mirror of Unmaking resets attributes.','Inventory shows stats and scrolls inside the item list.','New animations, including victory and defeat.','Wider settings; developer panel removed.'],spoilers:[]},{version:'0.7.1',date:'December 31, 2026',tag:'Small fixes',safe:['Notification dropdown, in-game Spend all confirmation, icon alignment, ready-to-equip counts, weapon art by type.'],spoilers:[]});
window.COC_VERSION='0.8.0';document.title='Crown of Cinders · v0.8.0';
const s=q('.build-stamp span');if(s)s.textContent='v0.8.0';
window.render();
})();
