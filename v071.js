(()=>{
const q=s=>document.querySelector(s), qa=s=>document.querySelectorAll(s);
const css=document.createElement('style');
css.textContent=`.equipped-icon{display:grid!important;place-items:center;width:52px!important;height:52px!important;margin:0 auto;padding:3px;box-sizing:border-box;overflow:hidden;flex:0 0 52px}
.equipped-icon img,.pixel-icon-wrap img{width:100%!important;height:100%!important;object-fit:contain;image-rendering:pixelated}
.equipped-tile{position:relative}.v071-ready{position:absolute;top:4px;right:4px;min-width:18px;border-radius:9px;background:#d9a441;color:#1b140c;font:700 11px/18px sans-serif}
.v071-pop{position:fixed;z-index:9999;width:min(340px,calc(100vw - 24px));max-width:min(360px,calc(100vw - 24px));max-height:60vh;overflow:auto;padding:10px;box-sizing:border-box;overflow-wrap:anywhere;background:var(--panel,#221d18);color:var(--text,#eee);border:2px solid var(--gold,#c9a45c);box-shadow:4px 4px 0 #0008;font-size:12px}
.v071-pop p{margin:0;padding:7px 0;border-bottom:1px solid var(--line,#555);overflow-wrap:anywhere}.v071-pop button{margin:8px 6px 0 0}`;
document.head.append(css);
function pop(anchor,html){
  q('.v071-pop')?.remove();
  const d=document.createElement('div');d.className='v071-pop';d.innerHTML=html;document.body.append(d);
  const zoom=parseFloat(getComputedStyle(document.body).zoom)||1;
  const r=anchor.getBoundingClientRect();
  const vw=(document.documentElement.clientWidth||innerWidth)/zoom;
  const vh=(document.documentElement.clientHeight||innerHeight)/zoom;
  d.style.maxWidth=Math.max(180,vw-24)+'px';
  const dw=d.offsetWidth,dh=d.offsetHeight;
  d.style.left=Math.max(12,Math.min(r.right/zoom-dw,vw-dw-12))+'px';
  d.style.top=(r.bottom/zoom+6+dh<vh-8?r.bottom/zoom+6:Math.max(12,r.top/zoom-dh-6))+'px';
  return d;
}
const important=m=>!/level|sound|music|equip|still resolving|settles/i.test(m)&&/unlock|complet|guardian|legendary|mythic|achievement|title|quest|contract|fallen|new /i.test(m);
const prune=()=>{app.notifications=(app.notifications||[]).filter(n=>important(n.message));
  const c=q('.v070-notification-count'),u=app.notifications.filter(n=>!n.read).length;if(c){c.textContent=u;c.hidden=!u;}};
const oldToast=window.toast;window.toast=(m,t)=>{oldToast(m,t);prune();};

addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  const halt=()=>{e.preventDefault();e.stopImmediatePropagation();};
  const bell=t.closest('#notifications-button,[data-v070-open-notifications]');
  if(bell){halt();if(q('.v071-pop'))return q('.v071-pop').remove();prune();
    const p=document.createElement('p');
    pop(bell,'<strong>Recent notices</strong>'+(app.notifications.slice(0,8).map(n=>{p.textContent=n.message;return p.outerHTML}).join('')||'<p>Nothing important yet.</p>'));
    app.notifications.forEach(n=>n.read=true);prune();saveApp();return;}
  const all=t.closest('[data-allocate-all]');
  if(all&&!all.dataset.ok){halt();
    const d=pop(all,`Spend all ${player.statPoints} points on ${all.dataset.allocateAll.toUpperCase()}? A Mirror of Unmaking on the Character page can reset them.<br><button class="button small">Spend all</button><button class="button small secondary">Cancel</button>`);
    const [yes,no]=d.querySelectorAll('button');no.onclick=()=>d.remove();
    yes.onclick=()=>{d.remove();const c=window.confirm;window.confirm=()=>true;all.dataset.ok=1;all.click();window.confirm=c;delete all.dataset.ok;};return;}
  if(!t.closest('.v071-pop'))q('.v071-pop')?.remove();
  // Seek: redraw if a fight started but the page did not update
  if(t.closest('[data-action="encounter"],[data-action="boss"]'))setTimeout(()=>{if(player?.combat&&!q('#view-root .combat-layout'))window.render();},80);
},true);

// Weapon art that matches the weapon's name
const W={axe:['M9 2h3v1h2v6h-2V8H9z','M7 2h2v13H7z'],bow:['M5 3h1v10H5z','M5 1h2v2h2v2h1v6H9v2H7v2H5v-2h2v-2h1V5H7V3H5z'],
staff:['M6 1h4v1h1v3h-1v1H6V5H5V2h1z','M7 6h2v9H7z'],dagger:['M7 4h2v6H7z','M5 10h6v1H5zM7 11h2v3H7z'],
hammer:['M3 2h10v5H3z','M7 7h2v8H7z'],spear:['M7 0h2v2h1v3H9v1H7V5H6V2h1z','M7 6h2v10H7z'],sword:['M7 1h2v9H7z','M4 10h8v1H4zM7 11h2v4H7z']};
const K={axe:/axe|hatchet|cleaver/,bow:/bow/,staff:/staff|rod|wand|scepter|grimoire|tome/,dagger:/dagger|knife|fang|shiv|dirk/,hammer:/hammer|maul|mace|club|flail/,spear:/spear|lance|pike|halberd|glaive/};
const hash=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const art=(type,h)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 18 18" shape-rendering="crispEdges" stroke="#17110d" stroke-width="1" paint-order="stroke"><path fill="hsl(${h%360},28%,70%)" d="${W[type][0]}"/><path fill="hsl(${22+h%20},45%,34%)" d="${W[type][1]}"/><path stroke="none" fill="hsl(${(h>>8)%360},70%,60%)" d="M7 ${type==='hammer'?4:10}h2v1H7z"/></svg>`);

function decorate(){
  qa('img[src*="equipment-icons/"]').forEach(img=>{
    const box=img.closest('.equipped-tile,.item-row,article');if(!box)return;
    const name=(box.querySelector('.equipped-name,strong,.item-name')||box).textContent.trim(),h=hash(name);
    if(img.src.includes('weapon-sword')){const n=name.toLowerCase();img.src=art(Object.keys(K).find(k=>K[k].test(n))||'sword',h);}
    else if(!img.dataset.tint){img.dataset.tint=1;img.style.filter=`hue-rotate(${h%90-45}deg)`;}
  });
  qa('.equipped-tile.v070-empty-equipment').forEach(tile=>{
    const n=(player?.inventory||[]).filter(i=>i.type!=='consumable'&&i.slot===tile.dataset.v070Slot).length;
    if(n&&!tile.querySelector('.v071-ready'))tile.insertAdjacentHTML('beforeend',`<span class="v071-ready" title="${n} ready to equip">${n}</span>`);
  });
}
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
prune();decorate();
const stamp=q('.build-stamp span');if(stamp)stamp.textContent='v0.7.1';
})();
