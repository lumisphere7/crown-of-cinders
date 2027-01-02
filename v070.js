/* Crown of Cinders v0.7.0 — combat pacing, quality-of-life systems, regional trade,
   desktop-only presentation, and additive compatibility with the v0.1 save key. */
(() => {
  'use strict';

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
  const fmt = value => Math.floor(Number(value)||0).toLocaleString('en-US');
  const STORAGE_KEY_V070 = 'crownOfCinders.local.v1';

  // Additive save migration. Existing character slots and equipment are never replaced.
  app.notifications ||= [];
  app.settings ||= {};
  app.settings.navAssignments ||= {};
  app.settings.navCollapsed ||= {};
  app.settings.navOrder ||= [];
  if (player) {
    player.regionShopStock ||= {};
    player.questRewardClaims ||= [];
    player.contractBonusClaims ||= [];
    player.encounterCooldownUntil ||= 0;
  }
  const previousCreatePlayer = window.createPlayer;
  if (typeof previousCreatePlayer === 'function') {
    window.createPlayer = function(...args) {
      const created = previousCreatePlayer.apply(this,args);
      if (created) {
        created.regionShopStock ||= {};
        created.questRewardClaims ||= [];
        created.contractBonusClaims ||= [];
        created.encounterCooldownUntil ||= 0;
      }
      return created;
    };
  }

  // -------------------------------------------------------------------------
  // Notifications: persistent history plus dismissible, longer-lived toasts.
  // -------------------------------------------------------------------------
  function persistNotificationList() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_V070) || '{}');
      stored.notifications = app.notifications.slice(0, 80);
      localStorage.setItem(STORAGE_KEY_V070, JSON.stringify(stored));
    } catch (error) {
      console.debug('Notification history could not be persisted:', error);
    }
  }

  function updateNotificationButton() {
    const button = $('#notifications-button');
    if (!button) return;
    const unread = (app.notifications || []).filter(item => !item.read).length;
    const count = button.querySelector('.v070-notification-count');
    if (count) {
      count.textContent = unread > 99 ? '99+' : String(unread);
      count.hidden = unread === 0;
    }
    button.setAttribute('aria-label', unread ? `Notifications, ${unread} unread` : 'Notifications');
  }

  function makeNotification(message, type='') {
    const record = {
      id: `notice_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`,
      message: String(message ?? ''),
      type: String(type || ''),
      at: Date.now(),
      read: false
    };
    app.notifications.unshift(record);
    app.notifications = app.notifications.slice(0, 80);
    persistNotificationList();
    updateNotificationButton();
    return record;
  }

  const previousToast = window.toast;
  window.toast = function(message, type='') {
    if (message === undefined || message === null || String(message).trim() === '') return;
    makeNotification(message, type);
    const region = $('#toast-region');
    if (!region) {
      previousToast?.(message, type);
      return;
    }
    const node = document.createElement('div');
    node.className = `toast v070-toast ${type || ''}`.trim();
    node.setAttribute('role', 'status');
    const copy = document.createElement('span');
    copy.className = 'v070-toast-copy';
    copy.textContent = String(message);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'v070-toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', event => {
      event.stopPropagation();
      if (node._v070Timer) clearTimeout(node._v070Timer);
      node.remove();
    });
    node.append(copy, close);
    region.appendChild(node);
    node._v070Timer = setTimeout(() => node.remove(), 5500);
    while (region.children.length > 3) region.firstElementChild?.remove();
  };

  function renderNotifications() {
    const records = app.notifications || [];
    const list = records.length ? records.slice(0, 60).map(item => `
      <article class="v070-notification-row ${item.read ? 'read' : 'unread'}">
        <div class="v070-notification-mark">${item.type === 'bad' ? '!' : item.type === 'good' ? '✦' : '◈'}</div>
        <div class="v070-notification-copy">
          <p>${esc(item.message)}</p>
          <time>${new Date(item.at).toLocaleString()}</time>
        </div>
        <button type="button" class="v070-notification-dismiss" data-v070-dismiss-notification="${esc(item.id)}" aria-label="Dismiss notification">×</button>
      </article>`).join('') : '<div class="empty-state">Your recent notifications will appear here.</div>';
    const modal = $('#modal');
    modal.innerHTML = `
      <div class="eyebrow">CHRONICLE INBOX</div>
      <div class="v070-modal-heading"><h2 id="modal-title">Notification Center</h2><span>${records.length} saved</span></div>
      <p class="modal-intro">Recent discoveries, rewards, and expedition notices from this chronicle.</p>
      <div class="v070-notification-list">${list}</div>
      <div class="modal-footer">
        <button class="button secondary" type="button" data-v070-clear-notifications ${records.length ? '' : 'disabled'}>Clear all</button>
        <button class="button" type="button" data-v070-close-modal>Close</button>
      </div>`;
    $('#modal-backdrop').classList.remove('hidden');
    app.notifications.forEach(item => { item.read = true; });
    persistNotificationList();
    updateNotificationButton();
  }

  function ensureNotificationControl() {
    const settings = $('#settings-button');
    if (!settings || $('#notifications-button')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-button v070-notifications-button';
    button.id = 'notifications-button';
    button.title = 'Notification Center';
    button.setAttribute('aria-label', 'Notifications');
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg><span class="v070-notification-count" hidden>0</span>`;
    button.addEventListener('click', renderNotifications);
    settings.insertAdjacentElement('beforebegin', button);
    updateNotificationButton();
  }

  // -------------------------------------------------------------------------
  // Sidebar navigation: pinned favourites, collapsible groups, and local order.
  // -------------------------------------------------------------------------
  const NAV_GROUPS = [
    {id:'journey',name:'JOURNEY & WORLD',tabs:['overview','hunt','travel','quests','kingdoms']},
    {id:'character',name:'CHARACTER & GROWTH',tabs:['character','inventory','skills','heritage']},
    {id:'fieldcraft',name:'FIELDCRAFT & EXPEDITIONS',tabs:['professions','delves','forge','contracts']},
    {id:'archive',name:'CHRONICLE & ARCHIVE',tabs:['journal','records','codex','updates']}
  ];
  const TAB_DEFAULT_GROUP = Object.fromEntries(NAV_GROUPS.flatMap(group => group.tabs.map(id => [id,group.id])));
  function navigationButtons() {
    const nav = $('.main-nav');
    return nav ? $$('.nav-button', nav) : [];
  }
  function ensureNavigationPrefs(buttons) {
    const ids = buttons.map(button => button.dataset.tab).filter(Boolean);
    const existing = new Set(app.settings.navOrder || []);
    app.settings.navOrder = [...(app.settings.navOrder || []).filter(id => ids.includes(id)), ...ids.filter(id => !existing.has(id))];
    ids.forEach(id => {
      if (!app.settings.navAssignments[id]) app.settings.navAssignments[id] = TAB_DEFAULT_GROUP[id] || 'archive';
    });
    // A useful opening layout; the player can change every assignment later.
    if (!app.settings.navDefaultsApplied) {
      ['overview','hunt','travel','quests'].forEach(id => { if (ids.includes(id)) app.settings.navAssignments[id] = 'pinned'; });
      app.settings.navDefaultsApplied = true;
    }
  }
  function renderNavigation() {
    const nav = $('.main-nav');
    if (!nav) return;
    const buttons = $$('.nav-button', nav);
    if (!buttons.length) return;
    ensureNavigationPrefs(buttons);
    const byId = new Map(buttons.map(button => [button.dataset.tab, button]));
    nav.innerHTML = '';

    const ordered = (app.settings.navOrder || []).filter(id => byId.has(id));
    const pinned = ordered.filter(id => app.settings.navAssignments[id] === 'pinned');
    if (pinned.length) {
      const section = document.createElement('section');
      section.className = 'v070-pinned-section';
      const heading = document.createElement('div');
      heading.className = 'v070-nav-section-label';
      heading.textContent = 'QUICK ACCESS';
      section.appendChild(heading);
      const items = document.createElement('div');
      items.className = 'v070-nav-items';
      pinned.forEach(id => { const button=byId.get(id);button.classList.add('v070-pinned-button');items.appendChild(button); });
      section.appendChild(items);
      nav.appendChild(section);
    }

    NAV_GROUPS.forEach(group => {
      const groupIds = ordered.filter(id => app.settings.navAssignments[id] === group.id);
      if (!groupIds.length) return;
      const collapsed = !!app.settings.navCollapsed[group.id];
      const section = document.createElement('section');
      section.className = `v070-nav-group ${collapsed ? 'collapsed' : ''}`;
      const heading = document.createElement('button');
      heading.type = 'button';
      heading.className = 'v070-nav-group-toggle';
      heading.dataset.v070Collapse = group.id;
      heading.setAttribute('aria-expanded', String(!collapsed));
      heading.innerHTML = `<span>${group.name}</span><span class="v070-nav-chevron">${collapsed ? '+' : '−'}</span>`;
      const items = document.createElement('div');
      items.className = 'v070-nav-items';
      items.hidden = collapsed;
      groupIds.forEach(id => items.appendChild(byId.get(id)));
      section.append(heading, items);
      nav.appendChild(section);
    });

    // Anything not recognized by a category remains accessible in the archive group.
    const assigned = new Set([...pinned, ...NAV_GROUPS.flatMap(group => ordered.filter(id => app.settings.navAssignments[id] === group.id))]);
    const extras = ordered.filter(id => !assigned.has(id));
    if (extras.length) extras.forEach(id => nav.appendChild(byId.get(id)));

    const manage = document.createElement('button');
    manage.type = 'button';
    manage.className = 'v070-nav-manage';
    manage.dataset.v070ManageNav = '1';
    manage.innerHTML = '<span aria-hidden="true">☷</span> Customize tabs';
    nav.appendChild(manage);
  }

  function openNavigationManager() {
    const buttons = navigationButtons();
    ensureNavigationPrefs(buttons);
    const byId = new Map(buttons.map(button => [button.dataset.tab, button]));
    const ordered = app.settings.navOrder.filter(id => byId.has(id));
    const visibleIds = ordered.filter(id => {
      const btn = byId.get(id);
      return btn && getComputedStyle(btn).display !== 'none';
    });
    const rows = ordered.map((id,index) => {
      const label = (byId.get(id)?.textContent || id).replace(/\s+/g,' ').trim();
      const assignment = app.settings.navAssignments[id] || 'archive';
      const vIdx = visibleIds.indexOf(id);
      const isFirst = vIdx >= 0 ? vIdx === 0 : index === 0;
      const isLast = vIdx >= 0 ? vIdx === visibleIds.length - 1 : index === ordered.length - 1;
      const options = [
        ['pinned','Keep in Quick Access'],
        ...NAV_GROUPS.map(group => [group.id, group.name.replaceAll('  ',' ')])
      ].map(([value,name]) => `<option value="${value}" ${assignment===value?'selected':''}>${esc(name)}</option>`).join('');
      return `<div class="v070-nav-manager-row">
        <div class="v070-nav-manager-label"><span>${String(vIdx>=0?vIdx+1:index+1).padStart(2,'0')}</span><strong>${esc(label)}</strong></div>
        <select class="settings-select" data-v070-nav-assignment="${esc(id)}" aria-label="Location for ${esc(label)}">${options}</select>
        <div class="v070-nav-order">
          <button type="button" class="button tiny secondary" data-v070-nav-move="up" data-v070-nav-id="${esc(id)}" ${isFirst?'disabled':''}>↑</button>
          <button type="button" class="button tiny secondary" data-v070-nav-move="down" data-v070-nav-id="${esc(id)}" ${isLast?'disabled':''}>↓</button>
        </div>
      </div>`;
    }).join('');
    $('#modal').innerHTML = `
      <div class="eyebrow">LOCAL INTERFACE SETTINGS</div>
      <div class="v070-modal-heading"><h2 id="modal-title">Customize Tabs</h2><span>Saved to this device</span></div>
      <p class="modal-intro">Keep your most-used pages in Quick Access, move the rest into a category, and set the order they appear.</p>
      <div class="v070-nav-manager">${rows}</div>
      <div class="modal-footer"><button class="button" type="button" data-v070-close-modal>Done</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');
  }

  function installNavigationManagerButton() {
    const nav = $('.main-nav');
    if (!nav) return;
    renderNavigation();
  }

  // -------------------------------------------------------------------------
  // Regional cartography: separated landmasses, biomes, landmarks, and roads.
  // -------------------------------------------------------------------------
  function detailedAtlas(kind='gloam') {
    const veyreth = kind === 'veyreth';
    const land = veyreth
      ? `<path d="M80 130L190 76 292 104 357 70 445 100 510 88 606 132 690 106 777 143 834 204 810 270 866 324 833 388 884 458 820 528 746 552 682 527 620 583 541 548 465 593 386 558 306 583 232 533 171 469 117 406 88 328 50 246Z" fill="url(#v070-land)"/>
         <path d="M910 100l86-34 68 46 20 72-43 58-75-5-57-55zM42 555l72-34 63 38 6 73-69 43-70-45zM930 520l90-40 85 65-22 92-89 38-76-51z" fill="url(#v070-land2)"/>`
      : `<path d="M90 105L182 64 267 87 332 55 417 86 480 71 545 110 595 92 671 133 695 198 666 246 717 293 682 345 712 399 675 452 719 511 668 569 594 550 533 595 457 557 396 602 329 565 257 582 207 526 139 493 110 425 66 373 83 307 45 241Z" fill="url(#v070-land)"/>
         <path d="M790 116l71-44 76 22 38 66-31 63-79 13-62-42zM785 510l85-47 77 26 34 75-47 67-83-8-67-56zM25 570l66-40 58 37-4 68-67 41-62-39z" fill="url(#v070-land2)"/>`;
    const biome = veyreth
      ? `<path d="M430 110Q530 155 598 138T750 182L785 263 700 309 595 285 520 324 451 261Z" fill="url(#v070-forest)" opacity=".85"/>
         <path d="M620 350Q710 340 775 394L820 465 755 518 660 496 600 430Z" fill="url(#v070-ash)" opacity=".88"/>
         <path d="M175 365Q245 310 326 356L390 420 335 486 240 462 175 421Z" fill="url(#v070-marsh)" opacity=".84"/>
         <path d="M462 500l70-77 88 8 48 74-63 62-96-15z" fill="url(#v070-mountain)"/>`
      : `<path d="M125 165Q210 100 305 147L365 210 332 295 238 313 150 269Z" fill="url(#v070-forest)" opacity=".9"/>
         <path d="M385 315Q480 266 568 307L620 365 566 431 460 428 386 374Z" fill="url(#v070-marsh)" opacity=".84"/>
         <path d="M515 444Q600 402 676 451L691 524 612 563 536 535Z" fill="url(#v070-ash)" opacity=".9"/>
         <path d="M340 88l75-42 69 57-25 77-76 8-67-44z" fill="url(#v070-mountain)"/>`;
    const roads = veyreth
      ? `<path d="M128 321Q247 250 334 298T507 277T674 334T804 285M308 493Q410 430 501 470T700 455" fill="none" stroke="#b99665" stroke-width="8" stroke-dasharray="15 9" opacity=".8"/>
         <path d="M128 321Q247 250 334 298T507 277T674 334T804 285M308 493Q410 430 501 470T700 455" fill="none" stroke="#ead3a2" stroke-width="2" stroke-dasharray="7 12" opacity=".65"/>`
      : `<path d="M122 340Q206 265 291 300T455 270T600 340T684 286M216 484Q311 429 394 466T570 460" fill="none" stroke="#b99665" stroke-width="8" stroke-dasharray="15 9" opacity=".8"/>
         <path d="M122 340Q206 265 291 300T455 270T600 340T684 286M216 484Q311 429 394 466T570 460" fill="none" stroke="#ead3a2" stroke-width="2" stroke-dasharray="7 12" opacity=".65"/>`;
    return `<svg class="v060-atlas-art v070-detailed-atlas" viewBox="0 0 1200 760" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="v070-sea" width="42" height="30" patternUnits="userSpaceOnUse"><rect width="42" height="30" fill="#14272e"/><path d="M0 9q10-5 21 0t21 0M-10 24q10-5 20 0t20 0" fill="none" stroke="#34545b" stroke-width="2" opacity=".8"/></pattern>
        <pattern id="v070-land" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#49523b"/><path d="M4 5h6v4H4zM18 17h4v4h-4zM8 23h3v2H8z" fill="#68734e"/><path d="M22 4h3v3h-3z" fill="#303a30"/></pattern>
        <pattern id="v070-land2" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#55483b"/><path d="M2 5h7v3H2zM15 15h5v3h-5z" fill="#806550"/></pattern>
        <pattern id="v070-forest" width="32" height="30" patternUnits="userSpaceOnUse"><rect width="32" height="30" fill="#344c38"/><path d="M8 24L14 8 20 24zM21 25l5-12 5 12z" fill="#718351"/><path d="M13 25h2v3h-2zM25 25h2v3h-2z" fill="#26372d"/></pattern>
        <pattern id="v070-marsh" width="30" height="24" patternUnits="userSpaceOnUse"><rect width="30" height="24" fill="#3e5148"/><path d="M0 8q8-5 15 0t15 0M0 19q8-5 15 0t15 0" fill="none" stroke="#87a29a" stroke-width="2"/><path d="M7 2v8m16 2v8" stroke="#b2a76d" stroke-width="2"/></pattern>
        <pattern id="v070-ash" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#59443b"/><path d="M2 4h5v2H2zM14 14h7v2h-7zM7 20h3v2H7z" fill="#aa795e"/></pattern>
        <pattern id="v070-mountain" width="36" height="32" patternUnits="userSpaceOnUse"><rect width="36" height="32" fill="#47515a"/><path d="M0 30L11 4l9 18L26 9l10 21z" fill="#89949a"/><path d="M8 12l3-8 4 8-3-2zM24 15l2-6 4 6-3-2z" fill="#e0d8c2"/></pattern>
      </defs>
      <rect width="1200" height="760" fill="url(#v070-sea)"/>
      <g fill="none" stroke="#6b9290" stroke-width="2" opacity=".18"><path d="M0 130Q240 85 480 130T960 110T1200 145M0 620Q260 575 500 620T1000 610T1200 640M220 0Q175 190 230 380T195 760M1000 0Q930 180 1005 380T970 760"/></g>
      <g stroke="#9d9a73" stroke-width="7" stroke-linejoin="round">${land}</g>
      ${biome}
      ${roads}
      <g fill="#d2bb8e" opacity=".85"><path d="M190 210l16-35 16 35zM217 213l14-29 14 29zM244 210l13-27 13 27zM585 204l18-43 18 43zM615 210l16-38 16 38zM645 207l13-30 13 30zM820 420l14-31 14 31zM845 425l15-35 15 35z"/></g>
      <g fill="#243b30" stroke="#9cab7d" stroke-width="3"><path d="M270 350h34v25h-34zM260 337h55v14h-55zM295 375h19v22h-19zM540 380h33v23h-33zM531 367h50v14h-50zM755 200h35v24h-35zM746 187h54v14h-54z"/></g>
      <g fill="#c58d58" stroke="#e2c48c" stroke-width="3"><path d="M430 412h40v10h-40zM445 393h10v19h-10zM452 375h5v18h-5zM650 517h42v11h-42zM663 496h16v21h-16zM670 475h4v21h-4z"/></g>
      <g fill="none" stroke="#b9d3c2" stroke-width="3" opacity=".7"><path d="M125 285q45 18 72 4t65 7M330 470q34-18 60-5t57-6M735 310q33-19 62 0t52 1"/></g>
      <g fill="#e2d3ad" opacity=".75" font-family="Georgia,serif" font-size="25" letter-spacing="5">
        <text x="110" y="90">${veyreth?'THE CROWNLESS COAST':'THE NORTH MOORS'}</text>
        <text x="745" y="675">${veyreth?'THE DOMINION ASHFIELDS':'THE OLD KING’S REACH'}</text>
        <text x="440" y="720">${veyreth?'VEYRATH DOMINION':'THE GLOAM MARCHES'}</text>
      </g>
      <g transform="translate(1080 104)" stroke="#e1cfaa" fill="none" stroke-width="4"><circle r="39"/><path d="M0-51L10-5 0 6 -10-5zM0 51L-10 5 0-6 10 5zM-51 0L-5-10 6 0-5 10zM51 0L5 10-6 0 5-10z" fill="#d8c69b"/><circle r="6" fill="#243a40"/><text x="0" y="-63" fill="#e5d6b9" stroke="none" font-size="18" text-anchor="middle">N</text></g>
      <g fill="#ddcfaa" opacity=".5"><circle cx="95" cy="560" r="3"/><circle cx="1090" cy="560" r="3"/><circle cx="1040" cy="190" r="2"/><circle cx="335" cy="38" r="2"/><circle cx="690" cy="735" r="2"/></g>
    </svg>`;
  }

  const previousTravelRenderer = window.renderTravel;
  if (typeof previousTravelRenderer === 'function') {
    window.renderTravel = function() {
      let html = previousTravelRenderer();
      const kingdom = /class="v060-kingdom-tab active" data-v060-kingdom="veyreth"/.test(html) ? 'veyreth' : 'gloam';
      return html.replace(/<svg class="v060-atlas-art"[\s\S]*?<\/svg>/, detailedAtlas(kingdom));
    };
  }

  // -------------------------------------------------------------------------
  // Regional NPC shops: stock belongs to the region and persists until restock.
  // -------------------------------------------------------------------------
  const REGION_MATERIALS = {
    greyfen:[['bog_iron','Bog Iron'],['peatwood','Peatwood'],['fen_moss','Fen Moss']],
    chapel:[['grave_silver','Grave Silver'],['hollowwood','Hollowwood'],['grave_mint','Grave Mint']],
    blackroot:[['root_iron','Root-Iron'],['blackroot_bark','Blackroot Bark'],['nightcap','Nightcap']],
    cinderwatch:[['ember_ore','Ember Ore'],['ashwood','Ashwood'],['cinder_pepper','Cinder Pepper']],
    basilica:[['saint_silver','Saint-Silver'],['saintwood','Saintwood'],['pale_sage','Pale Sage']],
    crownfall:[['crown_ore','Crown Ore'],['royal_oak','Royal Oak'],['kingsleaf','Kingsleaf']],
    hollowglass:[['prism_shard','Prism Shard'],['glasswood','Glasswood'],['mirror_thyme','Mirror Thyme']],
    observatory:[['star_iron','Star-Iron'],['tidewood','Tidewood'],['star_anise','Star Anise']],
    meridian:[['cinderite','Cinderite'],['meridian_bark','Meridian Bark'],['ash_saffron','Ash Saffron']],
    veilmarket:[['debtstone','Debtstone'],['duskwood','Duskwood'],['veil_mint','Veil Mint']],
    blackspire:[['bastion_iron','Bastion Iron'],['blackoak','Blackoak'],['spire_bloom','Spire Bloom']],
    cinderthrone:[['sovereign_ore','Sovereign Ore'],['thronewood','Thronewood'],['crown_basil','Crown Basil']],
    sablecrossing:[['voidsilver','Voidsilver'],['gallows_ashwood','Gallows Ashwood'],['black_sorrel','Black Sorrel']],
    gallowsreach:[['chainsteel','Chainsteel'],['rookwood','Rookwood'],['widow_bloom','Widow Bloom']],
    mourningcourt:[['moon_silver','Moon-Silver'],['mourning_yew','Mourning Yew'],['pallor_leaf','Pallor Leaf']],
    sundervale:[['scar_iron','Scar-Iron'],['sunderroot','Sunderroot'],['sunscar_chive','Sunscar Chive']],
    blackconcord:[['concordium','Concordium'],['inkwood','Inkwood'],['charter_rose','Charter Rose']],
    lastdawn:[['dawnsteel','Dawnsteel'],['firstwood','Firstwood'],['oathflower','Oathflower']]
  };
  const SHOPKEEPERS = [
    {id:'armorer',title:'Roadside Armorer',names:['Mara Vell','Orren Pike','Tomas Rook'],portrait:'iron_vanguard',line:'Good steel is quieter than a boast.'},
    {id:'herbalist',title:'Field Chirurgeon',names:['Sella Fen','Iven Moss','Nera Vale'],portrait:'lantern_bearer',line:'Take only what you can carry, and use it before it turns.'},
    {id:'scribe',title:'Itinerant Scribe',names:['Edrin Quill','Veyra Bell','Caro Wren'],portrait:'chapel_confessor',line:'Every region writes its history on different paper.'},
    {id:'broker',title:'Relic Broker',names:['Maelin Crowe','Darian Voss','Isolde Thorn'],portrait:'hooded_wayfarer',line:'The road returns things. It does not promise they are kind.'},
    {id:'quartermaster',title:'March Quartermaster',names:['Kael Fenwick','Rhydan Vale','Seren Ashford'],portrait:'grave_knight',line:'A prepared traveler gets to choose how the story ends.'},
    {id:'lanternwright',title:'Lanternwright',names:['Nyra Duskryn','Corven Rook','Elira Graves'],portrait:'lantern_bearer',line:'Light is a tool. Spend it like one.'}
  ];
  const GEAR_ICON_FILES = {
    weapon:'weapon-sword',helm:'helm',chest:'chest',gloves:'gloves',legs:'legs',boots:'boots',
    amulet:'amulet',ring1:'ring',ring2:'ring',relic:'relic',consumable:'potion'
  };
  const RARITY_PRICE = {common:1,uncommon:1.45,rare:2.35,epic:4.1,legendary:7.25,mythic:12.5};
  function shopDayKey() {
    const now = new Date();
    return `${now.getUTCFullYear()}-${String(now.getUTCMonth()+1).padStart(2,'0')}-${String(now.getUTCDate()).padStart(2,'0')}`;
  }
  function makeShopOffer(type, zoneId, level, material=null) {
    const id = `shop_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;
    if (type === 'gear') {
      const roll = Math.random();
      const rarity = roll < .02 ? 'epic' : roll < .15 ? 'rare' : roll < .5 ? 'uncommon' : 'common';
      const item = window.generateItem(Math.max(1,level),rarity);
      item.id = id;
      item.name = `${item.name} · ${ZONES[zoneId]?.name || 'Regional'} Stock`;
      const price = Math.max(35,Math.floor((26+level*13)*RARITY_PRICE[rarity]));
      return {id,type:'gear',item,price,label:item.name,subtitle:`${rarity.toUpperCase()} · ${item.slot.toUpperCase()} · LV ${item.level}`};
    }
    if (type === 'material' && material) {
      const amount = 2 + Math.floor(Math.random()*3);
      const tier = Math.max(1,Math.ceil(level/6));
      return {id,type:'material',materialId:material[0],amount,price:Math.max(20,Math.floor((tier*14+10)*amount)),label:material[1],subtitle:`Regional material · ${amount} units`};
    }
    if (type === 'skill') {
      const known = new Set(player.unlockedSkills || []);
      const candidates = (window.allSkills ? window.allSkills() : []).filter(skill => skill.type==='Active' && !known.has(skill.id) && skill.level<=player.level && player.skillPoints>=skill.cost);
      if (candidates.length) {
        const skill = candidates[Math.floor(Math.random()*candidates.length)];
        return {id,type:'skill',skillId:skill.id,price:Math.max(150,Math.floor(skill.level*52+skill.cost*65)),label:`Technique Codex · ${skill.name}`,subtitle:`${skill.level} · ${skill.cost} SP · ${skill.mana||0} mana`};
      }
    }
    const amount=1+Math.floor(Math.random()*2);
    return {id,type:'supply',supply:'potion',amount,price:Math.max(20,Math.floor((20+level*.4)*amount)),label:'Ashen Draught',subtitle:`Field medicine · ${amount} draught(s), restores 38% max health in combat`};
  }
  function createRegionalShop(zoneId) {
    const zone = ZONES[zoneId] || ZONES.greyfen;
    const level = Math.max(1,Math.floor((zone.min+zone.max)/2));
    const materialPool = REGION_MATERIALS[zoneId] || REGION_MATERIALS.greyfen;
    const keepers = [...SHOPKEEPERS].sort(()=>Math.random()-.5).slice(0,2);
    const vendors = keepers.map((keeper,index) => {
      const materials = [...materialPool].sort(()=>Math.random()-.5);
      const stock = [
        makeShopOffer('gear',zoneId,level),
        index === 0 && Math.random() < .72 ? makeShopOffer('skill',zoneId,level) : makeShopOffer('material',zoneId,level,materials[0]),
        Math.random() < .5 ? makeShopOffer('material',zoneId,level,materials[1] || materials[0]) : makeShopOffer('supply',zoneId,level)
      ];
      return {keeperId:keeper.id,name:keeper.names[Math.floor(Math.random()*keeper.names.length)],role:keeper.title,portrait:keeper.portrait,line:keeper.line,stock};
    });
    return {day:shopDayKey(),vendors};
  }
  function regionalShop(zoneId=player?.currentZone) {
    if (!player || !zoneId) return null;
    player.regionShopStock ||= {};
    const existing = player.regionShopStock[zoneId];
    if (!existing || existing.day !== shopDayKey() || !Array.isArray(existing.vendors)) {
      player.regionShopStock[zoneId] = createRegionalShop(zoneId);
      saveApp();
    }
    return player.regionShopStock[zoneId];
  }
  function renderRegionalShopMarkup() {
    const zone = ZONES[player.currentZone];
    const shop = regionalShop(player.currentZone);
    if (!zone || !shop) return '';
    const vendors = shop.vendors.map((vendor,index) => {
      const offers = vendor.stock.map(offer => {
        const icon = offer.type === 'gear' ? (GEAR_ICON_FILES[offer.item.slot] || 'relic') :
          offer.type === 'material' ? 'pickaxe' : offer.type === 'skill' ? 'grimoire' : 'potion';
        const description = offer.type === 'gear' ? Object.entries(offer.item.stats||{}).map(([key,value])=>`+${value} ${key.toUpperCase()}`).join(' · ') :
          offer.type === 'material' ? `${offer.amount} × ${offer.label}` :
          offer.type === 'skill' ? 'Permanent class technique' : `+${offer.amount} Ashen Draught(s)`;
        return `<div class="v070-shop-offer ${offer.sold?'sold':''}">
          <img src="assets/equipment-icons/${icon}.png" alt="" loading="lazy"/>
          <div class="v070-shop-offer-copy"><strong>${esc(offer.label)}</strong><small>${esc(offer.subtitle)}</small><span>${esc(description)}</span></div>
          <div class="v070-shop-offer-buy"><strong>${fmt(offer.price)}g</strong><button type="button" class="button small" data-v070-shop-buy="${esc(offer.id)}" ${offer.sold?'disabled':''}>${offer.sold?'Sold':'Buy'}</button></div>
        </div>`;
      }).join('');
      return `<article class="v070-shopkeeper">
        <div class="v070-shopkeeper-head"><img src="assets/sprites/${esc(vendor.portrait)}.png" alt=""/><div><div class="eyebrow">${esc(vendor.role)}</div><strong>${esc(vendor.name)}</strong><p>“${esc(vendor.line)}”</p></div></div>
        <div class="v070-shop-stock">${offers}</div>
      </article>`;
    }).join('');
    return `<section class="panel v070-regional-shop"><div class="panel-header"><div><div class="panel-title">REGIONAL NPC SHOP</div><span class="panel-kicker">${esc(zone.name)} · two travelling merchants · stock rotates daily</span></div><span class="tag">GOLD ONLY</span></div><div class="panel-body"><p class="small-text muted">The people at this waystation change with the road. Their gear, supplies, materials, and technique codices are drawn from the region you are visiting.</p><div class="v070-shopkeepers">${vendors}</div></div></section>`;
  }
  function renderRegionalShop() {
    const zone = ZONES[player.currentZone];
    if (!zone) return '';
    const unavailable = player.combat || player.travel;
    return `<button type="button" class="button secondary v070-shop-launch" data-v070-open-shop ${unavailable?'disabled':''}>♜ Visit regional NPC shop</button>`;
  }
  function openRegionalShop() {
    const zone = ZONES[player.currentZone];
    const markup = renderRegionalShopMarkup();
    $('#modal').innerHTML = `<div class="eyebrow">WAYSTATION · ${esc(zone?.name||'CURRENT REGION')}</div><div class="v070-modal-heading"><h2 id="modal-title">Regional NPC Shop</h2><span>Two merchants</span></div>${markup}<div class="modal-footer"><button type="button" class="button secondary" data-v070-close-modal>Close shop</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');
  }

  function buyRegionalOffer(offerId) {
    if (!player || player.combat || player.travel) {
      toast('The shop is only available while you are safe at the waystation.','bad');
      return;
    }
    const shop = regionalShop(player.currentZone);
    const vendor = shop?.vendors.find(entry => entry.stock.some(item => item.id === offerId));
    const offer = vendor?.stock.find(item => item.id === offerId);
    if (!offer || offer.sold) return;
    if (player.gold < offer.price) {
      toast(`You need ${fmt(offer.price-player.gold)} more gold for that purchase.`,'bad');
      return;
    }
    if (offer.type === 'skill') {
      const skill = (window.allSkills ? window.allSkills() : []).find(entry => entry.id === offer.skillId);
      if (!skill || player.unlockedSkills.includes(skill.id) || player.level < skill.level || player.skillPoints < skill.cost) {
        toast('That technique is no longer available to this character.','bad');
        offer.sold = true;
        saveApp();render();return;
      }
      player.skillPoints -= skill.cost;
      player.unlockedSkills.push(skill.id);
      player.gold -= offer.price;
      addHistory(`Purchased the ${skill.name} technique codex at ${ZONES[player.currentZone].name}.`,'purchase');
      toast(`Learned ${skill.name} from a regional codex.`,'good');
    } else if (offer.type === 'gear') {
      player.gold -= offer.price;
      player.inventory.push({...offer.item,id:`${offer.item.id}_owned_${Date.now().toString(36)}`});
      player.statsRecord.gearFound=(player.statsRecord.gearFound||0)+1;
      addHistory(`Purchased ${offer.item.name} for ${fmt(offer.price)} gold.`,'purchase');
      toast(`Added ${offer.item.name} to your inventory.`,'good');
    } else if (offer.type === 'material') {
      player.gold -= offer.price;
      player.materials ||= {};
      player.materials[offer.materialId]=(player.materials[offer.materialId]||0)+offer.amount;
      addHistory(`Purchased ${offer.amount} ${offer.label} at ${ZONES[player.currentZone].name}.`,'purchase');
      toast(`${offer.amount} × ${offer.label} added to your materials.`,'good');
    } else {
      player.gold -= offer.price;
      player.potions=(player.potions||0)+offer.amount;
      addHistory(`Bought ${offer.amount} Ashen Draught(s) from a regional merchant.`,'purchase');
      toast(`${offer.amount} Ashen Draught(s) added to supplies.`,'good');
    }
    offer.sold = true;
    saveApp();render();openRegionalShop();
  }

  const priorHuntRenderer = window.renderHuntExpanded;
  if (typeof priorHuntRenderer === 'function') {
    window.renderHuntExpanded = function() {
      let html = priorHuntRenderer();
      const shopButton = renderRegionalShop();
      if (shopButton) {
        html = html.replace(/(<button class="button secondary" data-action="buy-potion"[\s\S]*?<\/button>)/, `$1${shopButton}`);
      }
      // Put victory / defeat feedback immediately above the Encounter heading.
      const resultMatch = html.match(/<div class="combat-result [\s\S]*?<\/div>/);
      if (resultMatch) {
        html = html.replace(resultMatch[0], '');
        const anchor = '<div class="section-heading"><h2>ENCOUNTER';
        if (html.includes(anchor)) html = html.replace(anchor, `${resultMatch[0]}${anchor}`);
        else html = resultMatch[0] + html;
      }
      const c = player?.combat;
      if (c?.phase === 'enemy-defeated') {
        html = html.replace('class="panel battle-scene ', 'class="panel battle-scene v070-enemy-defeated ');
      } else if (c?.phase === 'player') {
        const actionClass = c.visualAction === 'technique' ? 'v070-technique-action' :
          c.visualAction === 'guard' ? 'v070-guard-action' :
          c.visualAction === 'potion' ? 'v070-item-action' : 'v070-basic-action';
        html = html.replace('class="panel battle-scene ', `class="panel battle-scene ${actionClass} `);
      }
      if (c && Date.now() < Number(player.encounterCooldownUntil || 0) && c.phase !== 'enemy-defeated') {
        // Keep the active encounter controls intact; the cooldown governs the next fight only.
      }
      return html;
    };
  }

  // -------------------------------------------------------------------------
  // Clickable equipment vacancies and unique equipment art.
  // -------------------------------------------------------------------------
  const SLOT_BY_LABEL = {
    'Weapon':'weapon','Head':'helm','Chest':'chest','Hands':'gloves','Legs':'legs','Feet':'boots',
    'Amulet':'amulet','Ring I':'ring1','Ring II':'ring2','Relic':'relic'
  };
  function iconMarkup(slot) {
    const file = GEAR_ICON_FILES[slot] || 'relic';
    return `<img class="v070-equipment-art" src="assets/equipment-icons/${file}.png" alt="" loading="lazy" decoding="async"/>`;
  }
  function decorateInventory() {
    const root = $('#view-root');
    if (!root) return;
    root.querySelectorAll('.equipped-tile').forEach(tile => {
      const label = tile.querySelector('.equipped-label')?.textContent?.trim();
      const slot = SLOT_BY_LABEL[label];
      if (!slot) return;
      tile.dataset.v070Slot = slot;
      const icon = tile.querySelector('.equipped-icon');
      const isEmpty = !!tile.querySelector('.empty-slot-label');
      if (icon) {
        if (isEmpty) {
          icon.innerHTML = `<button type="button" class="v070-slot-plus" data-v070-open-slot="${slot}" aria-label="Choose ${esc(label)} equipment">+</button>`;
          tile.classList.add('v070-empty-equipment');
        } else {
          icon.innerHTML = iconMarkup(slot);
          tile.classList.remove('v070-empty-equipment');
        }
      }
    });
    root.querySelectorAll('.item-row[data-item-slot]').forEach(row => {
      const slot = row.dataset.itemSlot;
      const icon = row.querySelector('.pixel-icon-wrap');
      if (icon) icon.innerHTML = iconMarkup(slot);
    });
  }
  function itemStatSummary(item) {
    const labels = {atk:'ATK',magic:'MAGIC',def:'DEF',hp:'HP',mana:'MANA',crit:'CRIT',dodge:'DODGE'};
    return Object.entries(item.stats||{}).map(([key,value])=>`+${fmt(value)} ${labels[key]||key.toUpperCase()}`).join(' · ');
  }
  function openSlotPicker(slot) {
    const label = Object.entries(SLOT_BY_LABEL).find(([,key])=>key===slot)?.[0] || slot;
    const options = (player.inventory||[]).filter(item => item.type!=='consumable' && item.slot===slot);
    const equipped = player.equipment?.[slot];
    const rows = options.length ? options.map(item => `
      <article class="v070-slot-choice">
        <img src="assets/equipment-icons/${GEAR_ICON_FILES[slot]||'relic'}.png" alt=""/>
        <div><strong class="rarity-${esc(item.rarity)}">${esc(item.name)}</strong><small>${String(item.rarity||'common').toUpperCase()} · LV ${fmt(item.level||1)}</small><p>${esc(itemStatSummary(item))}</p>${equipped?`<small class="v070-comparison">${esc(equipped.name)} is currently equipped · compare before replacing.</small>`:''}</div>
        <button type="button" class="button small" data-v070-equip="${esc(item.id)}" data-v070-slot="${slot}">Equip</button>
      </article>`).join('') : `<div class="empty-state">No ${esc(label.toLowerCase())} equipment is in your inventory yet. Regional merchants may have something suitable.</div>`;
    $('#modal').innerHTML = `
      <div class="eyebrow">EQUIPMENT LOADOUT</div>
      <div class="v070-modal-heading"><h2 id="modal-title">${esc(label)} Slot</h2><span>${options.length} available</span></div>
      <p class="modal-intro">Choose a piece already in your inventory. Your currently equipped item will be returned to your pack when replaced.</p>
      <div class="v070-slot-choices">${rows}</div>
      <div class="modal-footer"><button type="button" class="button secondary" data-v070-close-modal>Close</button></div>`;
    $('#modal-backdrop').classList.remove('hidden');
  }
  function equipFromPicker(itemId, slot) {
    const index = player.inventory.findIndex(item => item.id === itemId && item.slot === slot);
    if (index < 0) return;
    const item = player.inventory[index];
    const old = player.equipment[slot] || null;
    player.equipment[slot] = item;
    player.inventory.splice(index,1);
    if (old) player.inventory.push(old);
    const d = derived();
    player.hp = Math.min(player.hp,d.maxHp);
    player.mana = Math.min(player.mana,d.maxMana);
    addHistory(`Equipped ${item.name}.`,'loot');
    saveApp();
    $('#modal-backdrop').classList.add('hidden');
    render();
    toast(`Equipped ${item.name}.`,'good');
  }

  // -------------------------------------------------------------------------
  // Quests: preserve the original reward and add a once-only chapter bounty.
  // -------------------------------------------------------------------------
  const QUEST_REGION_IDS = [
    'road','bell','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory',
    'meridian','veilmarket','blackspire','cinderthrone','sablecrossing','gallowsreach','mourningcourt',
    'sundervale','blackconcord','lastdawn'
  ];
  const ORIGINAL_QUEST_REWARDS = {
    road:'100 gold · 2 Ash',
    bell:'250 gold · 5 Ash · Bell-Breaker title',
    chapel:'300 gold · 4 Ash',
    blackroot:'450 gold · 6 Ash',
    cinderwatch:'650 gold · 8 Ash',
    basilica:'900 gold · 12 Ash',
    crownfall:'1,400 gold · 18 Ash',
    hollowglass:'2,200 gold · 28 Ash',
    observatory:'3,600 gold · 42 Ash · 1 Gloam Mark',
    meridian:'5,200 gold · 60 Ash · 2 Gloam Marks',
    veilmarket:'8,200 gold · 90 Ash · 3 Gloam Marks',
    blackspire:'11,200 gold · 120 Ash · 4 Gloam Marks',
    cinderthrone:'16,000 gold · 160 Ash · 6 Gloam Marks'
  };
  function questBounty(zoneId, guardian=false) {
    const z = ZONES[zoneId] || ZONES.greyfen;
    const tier = Math.max(1,Number(z.min)||1);
    const scale = guardian ? 1.6 : 1;
    return {
      gold:Math.floor((130+tier*22)*scale),
      xp:Math.floor((250+tier*45)*scale),
      ash:Math.max(1,Math.ceil(tier/15)),
      text:`+${fmt(Math.floor((130+tier*22)*scale))} gold · +${fmt(Math.floor((250+tier*45)*scale))} XP · +${Math.max(1,Math.ceil(tier/15))} Ash`
    };
  }
  function grantQuestBounty(zoneId, claimKey, guardian=false) {
    player.questRewardClaims ||= [];
    if (player.questRewardClaims.includes(claimKey)) return false;
    const bounty = questBounty(zoneId,guardian);
    player.questRewardClaims.push(claimKey);
    player.gold += bounty.gold;
    player.xp += bounty.xp;
    player.xpTotal += bounty.xp;
    player.ash += bounty.ash;
    player.statsRecord.goldEarned = (player.statsRecord.goldEarned||0)+bounty.gold;
    addHistory(`Chapter bounty claimed in ${ZONES[zoneId]?.name||zoneId}: ${bounty.text}.`,'quest');
    toast(`Chapter bounty · ${ZONES[zoneId]?.name||zoneId} · ${bounty.text}.`,'good');
    return true;
  }
  const previousQuestCheck = window.checkQuests;
  window.checkQuests = function(...args) {
    if (!player) return previousQuestCheck?.(...args);
    const before = new Set(player.completedQuests || []);
    const result = previousQuestCheck?.(...args);
    const justCompleted = (player.completedQuests||[]).filter(id => !before.has(id) && QUEST_REGION_IDS.includes(id));
    justCompleted.forEach(id => grantQuestBounty((id==='road'||id==='bell')?'greyfen':id,id,false));
    if (justCompleted.length) {
      window.levelUpIfReady?.();
      saveApp();
    }
    return result;
  };

  const previousQuestRenderer = window.renderQuests;
  window.renderQuests = function() {
    const html = previousQuestRenderer ? previousQuestRenderer() : '';
    const rewardRows = [
      {id:'road',zone:'greyfen',title:'Roadside Silence'},
      {id:'bell',zone:'greyfen',title:'The Bell at Greyfen'},
      ...QUEST_REGION_IDS.filter(id=>id!=='road'&&id!=='bell'&&id!=='greyfen').map(id=>({id,zone:id,title:ZONES[id]?.name||id}))
    ];
    const rows = rewardRows.map(row => {
      const z = ZONES[row.zone];
      if (!z) return '';
      const mainline = questBounty(row.zone,false);
      const guardian = questBounty(row.zone,true);
      const kingdom = ['sablecrossing','gallowsreach','mourningcourt','sundervale','blackconcord','lastdawn'].includes(row.zone);
      if (kingdom && !player.kingdomFlags?.veyrethOpen) {
        return `<div class="v070-reward-line">
          <div><strong>Sealed Territory</strong><small>Dominion chapter · sealed</small></div>
          <div class="v070-reward-values"><span class="v070-original-reward">Reward hidden until unlocked</span></div>
          <small>Unlocks in the second kingdom</small>
        </div>`;
      }
      const completed = (player.questRewardClaims||[]).includes(row.id) || (kingdom && (player.questRewardClaims||[]).includes(`${row.zone}-guardian`));
      const original = ORIGINAL_QUEST_REWARDS[row.id];
      const bountyText = kingdom ? guardian.text : mainline.text;
      const baseLine = original ? `<span class="v070-original-reward">Chapter reward: ${esc(original)}</span>` : '';
      const bountyLine = `<span class="v070-bonus-reward">${kingdom?'Guardian bounty: ':'Bonus bounty: '}${esc(bountyText)}</span>`;
      const completionState = completed ? 'Bounty claimed' : (player.completedQuests||[]).includes(row.id) ? 'Completed earlier' : kingdom ? 'Paid when the regional guardian falls' : 'Paid when the quest first completes';
      return `<div class="v070-reward-line">
        <div><strong>${esc(row.title)}</strong><small>${kingdom?'Dominion chapter':'Chapter completion bounty'}</small></div>
        <div class="v070-reward-values">${baseLine}${bountyLine}</div>
        <small>${esc(completionState)}${kingdom?' · Guardian clear also unlocks campaign progress':''}</small>
      </div>`;
    }).join('');
    const currentRegion = ZONES[player.currentZone] || ZONES.greyfen;
    const patrolBonus = Math.max(50,Math.floor(currentRegion.min*8));
    const guardianBonus = Math.max(50,Math.floor(currentRegion.min*12));
    const commissionSummary = `<div class="v070-commission-summary">
      <div><strong>Field Commission · Patrol</strong><span>+${fmt(patrolBonus)} gold · +${fmt(Math.max(100,Math.floor(patrolBonus*.65)))} XP · 1 Forge Shard</span></div>
      <div><strong>Field Commission · Guardian</strong><span>+${fmt(guardianBonus)} gold · +${fmt(Math.max(100,Math.floor(guardianBonus*.65)))} XP · 1 Forge Shard</span></div>
    </div>`;
    return `${html}<section class="panel v070-quest-rewards"><div class="panel-header"><div class="panel-title">CHAPTER REWARDS & BOUNTIES</div><span class="panel-kicker">Current and bonus payouts</span></div><div class="panel-body"><p class="small-text muted">Completing chapters grants both the listed chapter reward and a scaled bonus bounty of gold, experience, and Ash.</p><div class="v070-reward-list">${rows}</div><div class="divider"></div><div class="panel-title">OPTIONAL FIELD COMMISSIONS · ${esc(currentRegion.name.toUpperCase())}</div><p class="small-text muted">Added to the commission reward when claimed.</p>${commissionSummary}</div></section>`;
  };

  // Optional regional commissions receive a small one-time top-up after the
  // established v0.5 claim transaction succeeds; the original payout stays intact.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-coc-contract]');
    if (!button || button.disabled || !player) return;
    const zoneId = player.currentZone;
    const claimId = button.dataset.cocContract;
    const key = `${zoneId}:${claimId}`;
    const wasClaimed = !!player.contractClaims?.[key];
    if (wasClaimed) return;
    setTimeout(() => {
      if (!player?.contractClaims?.[key]) return;
      player.contractBonusClaims ||= [];
      if (player.contractBonusClaims.includes(key)) return;
      const z = ZONES[zoneId] || ZONES.greyfen;
      const bonusGold = Math.max(50,Math.floor(z.min*8+(claimId==='guardian'?z.min*4:0)));
      const bonusXp = Math.max(100,Math.floor(bonusGold*.65));
      player.contractBonusClaims.push(key);
      player.gold += bonusGold;
      player.xp += bonusXp;
      player.xpTotal += bonusXp;
      player.forgeShards = (player.forgeShards||0)+1;
      player.forgeShardsEarned = (player.forgeShardsEarned||0)+1;
      player.statsRecord.goldEarned = (player.statsRecord.goldEarned||0)+bonusGold;
      addHistory(`Commission bonus: +${fmt(bonusGold)} gold, +${fmt(bonusXp)} XP, and 1 Forge Shard.`,'contract');
      saveApp();render();
      toast(`Commission bonus · +${fmt(bonusGold)} gold · +${fmt(bonusXp)} XP · 1 Forge Shard.`,'good');
    },0);
  }, true);

  // -------------------------------------------------------------------------
  // Combat: one-click encounter start, separate attack language, readable death,
  // 2.7-second transition lock, and basic-command-only autonomous decisions.
  // -------------------------------------------------------------------------
  const previousStartEncounter = window.startEncounter;
  window.startEncounter = function(boss=false) {
    if (!player) return;
    const wait = Number(player.encounterCooldownUntil||0)-Date.now();
    if (wait > 0) {
      if (!window.cocQ) window.cocQ=setTimeout(()=>{window.cocQ=0;window.startEncounter(boss)},wait);
      return;
    }
    if (player.combat) return;
    player.lastCombatResult = null;
    return previousStartEncounter?.(boss);
  };

  // Run this in the capture phase so the first press cannot be swallowed by
  // overlapping legacy delegates or a stale render cycle.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action="encounter"],[data-action="boss"]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (button.disabled || !player || player.combat) return;
    const boss = button.dataset.action === 'boss';
    window.startEncounter?.(boss);
    if (player.combat) {
      player.combat.phase = 'ready';
      player.combat.visualAction = '';
      player.lastCombatResult = null;
      render();saveApp();
    }
  }, true);

  function wrapVisualAction(name, action) {
    const prior = window[name];
    if (typeof prior !== 'function') return;
    window[name] = function(...args) {
      if (player?.combat) player.combat.visualAction = action;
      return prior.apply(this,args);
    };
  }
  wrapVisualAction('basicAttack','basic');
  wrapVisualAction('useSkill','technique');
  wrapVisualAction('guard','guard');
  wrapVisualAction('usePotion','potion');

  const previousVictory = window.victory;
  window.victory = function(...args) {
    const combat = player?.combat;
    if (!combat) return previousVictory?.(...args);
    if (combat.phase === 'enemy-defeated') return;
    const enemy = combat.enemy;
    combat.enemy.hp = 0;
    combat.phase = 'enemy-defeated';
    combat.visualAction = 'defeat';
    combat.actionLabel = 'Enemy defeated';
    player.encounterCooldownUntil = Date.now()+1200;
    render();saveApp();
    const expectedCombat = combat;
    setTimeout(() => {
      if (!player || player.combat !== expectedCombat) return;
      const keepAutoCombat = !!player.autoCombat;
      previousVictory?.(...args);
      // v0.6 clears automation in its victory handler; preserve the player's latest choice.
      player.autoCombat = keepAutoCombat;
      player.encounterCooldownUntil = Math.max(Number(player.encounterCooldownUntil||0),Date.now()+150);
      if (enemy?.boss && ['sablecrossing','gallowsreach','mourningcourt','sundervale','blackconcord','lastdawn'].includes(enemy.zoneId||player.currentZone)) {
        const id = enemy.zoneId||player.currentZone;
        grantQuestBounty(id,`${id}-guardian`,true);
        window.levelUpIfReady?.();
      }
      render();saveApp();
    },1200);
    setTimeout(() => { if (player && !player.combat) { render();saveApp(); } },2800);
  };

  window.autoTurn = function() {
    if (!player?.combat || !player.autoCombat) return;
    const c = player.combat;
    if (c.phase && c.phase !== 'ready') return;
    const d = derived();
    const maxHp = Math.max(1,d.maxHp);
    const hpRatio = player.hp/maxHp;
    const rawThreat = Math.max(1,(Number(c.enemy?.atk)||1)+1-(Number(d.defense)||0));
    const incoming = Math.max(1,Math.floor(rawThreat*(c.guard ? 0.42 : 1)));
    if (player.potions <= 0 && (hpRatio <= .16 || incoming >= player.hp)) {
      addHistory(`Auto-combat withdrew from ${c.enemy.name} to preserve the chronicle.`,'travel');
      player.combat = null;
      player.autoCombat = false;
      toast('Auto-combat retreated to prevent a defeat.','bad');
      render();saveApp();
      return;
    }
    if (player.potions > 0 && hpRatio <= .42) {
      c.v070GuardedLastTurn = false;
      window.usePotion?.();
      return;
    }
    if (!c.guard && !c.v070GuardedLastTurn && hpRatio <= .52 && incoming >= maxHp*.18) {
      c.v070GuardedLastTurn = true;
      window.guard?.();
      return;
    }
    // Alternate out of guard rather than spending every turn defending:
    // the next safe decision becomes an attack or a potion.
    c.v070GuardedLastTurn = false;
    // Automation deliberately uses no class techniques: only attack, guard,
    // field medicine, and a safety retreat are part of its command set.
    window.basicAttack?.();
  };
  const previousAutoToggle = window.setAutoCombat;
  window.setAutoCombat = function() {
    if (!player) return;
    player.autoCombat = !player.autoCombat;
    if (player.autoCombat) {
      toast(player.combat ? 'Auto-combat engaged · basic commands only.' : 'Auto-combat engaged · seeking the next encounter.','good');
    } else {
      toast('Auto-combat paused.');
    }
    saveApp();render();
  };

  // Keep auto-combat running across victories and let it choose the next enemy
  // only after the visible defeat sequence and transition lock have finished.
  setInterval(() => {
    if (!player?.autoCombat || player.combat || player.travel || player.delveRun) return;
    if (Date.now() < Number(player.encounterCooldownUntil||0)) return;
    window.startEncounter?.(false);
    if (player.combat) { player.combat.phase='ready';render();saveApp(); }
  },250);

  // Combat-name rules prevent decorative dividers/overflow from striking through
  // long player or enemy names.
  function fixNamesAndCooldown() {
    const root = $('#view-root');
    root?.querySelectorAll('.enemy-name,.enemy-subtitle,.battle-topline span,.char-name,.v060-region-head h2').forEach(node => {
      node.style.textDecoration = 'none';
      node.style.textDecorationLine = 'none';
      node.style.overflowWrap = 'anywhere';
      node.style.wordBreak = 'normal';
      node.style.maxWidth = '100%';
    });
    const encounterButtons = root?.querySelectorAll('[data-action="encounter"],[data-action="boss"]') || [];
    const remaining = Number(player?.encounterCooldownUntil||0)-Date.now();
    encounterButtons.forEach(button => {
      if (remaining > 0) {
        
        button.title = `Available in ${Math.ceil(remaining/1000)} second(s)`;
      }
    });
  }

  // -------------------------------------------------------------------------
  // Additional themes, translucent surfaces, and browser-compatible music start.
  // -------------------------------------------------------------------------
  const ADDITIONAL_THEMES = [
    ['abyss','Abyssal Teal'],['witchlight','Witchlight Violet'],['royal','Old Royalty'],['sepia','Forgotten Parchment']
  ];
  const previousOpenSettings = window.openSettings;
  window.openSettings = function(...args) {
    previousOpenSettings?.(...args);
    setTimeout(() => {
      const select = $('#theme-select');
      if (select) {
        ADDITIONAL_THEMES.forEach(([id,label]) => {
          if (!select.querySelector(`option[value="${id}"]`)) select.insertAdjacentHTML('beforeend',`<option value="${id}">${label}</option>`);
        });
        select.value = app.settings.theme || 'ember';
      }
    }, 45);
  };

  function tryStartMusic() {
    if (!app.settings.musicEnabled || typeof window.startMusic !== 'function') return;
    try { window.startMusic(); } catch (error) { console.debug('Background score could not start yet:',error); }
  }
  // Attempt at boot; Chromium may block audible autoplay until the first input.
  setTimeout(tryStartMusic,180);
  window.addEventListener('DOMContentLoaded',()=>setTimeout(tryStartMusic,80),{once:true});
  window.addEventListener('pointerdown',tryStartMusic,{once:true});
  window.addEventListener('keydown',tryStartMusic,{once:true});

  // -------------------------------------------------------------------------
  // Final render pass: decorate the new UI without disturbing earlier layers.
  // -------------------------------------------------------------------------
  const previousRender = window.render;
  window.render = function(...args) {
    const result = previousRender?.(...args);
    renderNavigation();
    ensureNotificationControl();
    decorateInventory();
    fixNamesAndCooldown();
    updateNotificationButton();
    return result;
  };

  // Shop launch is handled in capture phase so earlier page delegates cannot consume it.
  document.addEventListener('click', event => {
    const launch = event.target.closest('[data-v070-open-shop]');
    if (!launch || launch.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openRegionalShop();
  }, true);

  // Event routing for v0.7 additions.
  document.addEventListener('click', event => {
    const collapse = event.target.closest('[data-v070-collapse]');
    if (collapse) {
      const id = collapse.dataset.v070Collapse;
      app.settings.navCollapsed[id] = !app.settings.navCollapsed[id];
      saveApp();renderNavigation();
      return;
    }
    if (event.target.closest('[data-v070-manage-nav]')) { openNavigationManager();return; }
    if (event.target.closest('[data-v070-open-notifications]')) { renderNotifications();return; }
    const dismiss = event.target.closest('[data-v070-dismiss-notification]');
    if (dismiss) {
      const id = dismiss.dataset.v070DismissNotification;
      app.notifications = (app.notifications||[]).filter(item => item.id !== id);
      persistNotificationList();saveApp();renderNotifications();return;
    }
    if (event.target.closest('[data-v070-clear-notifications]')) {
      app.notifications = [];
      persistNotificationList();saveApp();renderNotifications();return;
    }
    if (event.target.closest('[data-v070-close-modal]')) {
      $('#modal-backdrop').classList.add('hidden');return;
    }
    const openSlot = event.target.closest('[data-v070-open-slot]');
    if (openSlot) { openSlotPicker(openSlot.dataset.v070OpenSlot);return; }
    const emptyTile = event.target.closest('.equipped-tile.v070-empty-equipment');
    if (emptyTile && !event.target.closest('button')) { openSlotPicker(emptyTile.dataset.v070Slot);return; }
    const equip = event.target.closest('[data-v070-equip]');
    if (equip) { equipFromPicker(equip.dataset.v070Equip,equip.dataset.v070Slot);return; }
    if (event.target.closest('[data-v070-open-shop]')) { openRegionalShop();return; }
    const offer = event.target.closest('[data-v070-shop-buy]');
    if (offer) { buyRegionalOffer(offer.dataset.v070ShopBuy);return; }
    const move = event.target.closest('[data-v070-nav-move]');
    if (move) {
      const id = move.dataset.v070NavId;
      const order = app.settings.navOrder || [];
      const index = order.indexOf(id);
      const next = move.dataset.v070NavMove === 'up' ? index-1 : index+1;
      if (index >= 0 && next >= 0 && next < order.length) [order[index],order[next]]=[order[next],order[index]];
      app.settings.navOrder = order;
      saveApp();renderNavigation();openNavigationManager();return;
    }
  });

  document.addEventListener('change', event => {
    const assignment = event.target.closest('[data-v070-nav-assignment]');
    if (!assignment) return;
    app.settings.navAssignments[assignment.dataset.v070NavAssignment] = assignment.value;
    saveApp();renderNavigation();openNavigationManager();
  });

  if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
    navigator.serviceWorker.getRegistrations().then(registrations => registrations.forEach(registration => registration.unregister())).catch(() => {});
  }
  ensureNotificationControl();
  installNavigationManagerButton();
  if (player) {
    player.regionShopStock ||= {};
    player.questRewardClaims ||= [];
    player.contractBonusClaims ||= [];
    player.encounterCooldownUntil ||= 0;
  }
  window.COC_VERSION = '0.7.0';
  const build = $('.build-stamp span');
  if (build) build.textContent = 'v0.7.0';
  document.title = 'Crown of Cinders · v0.7.0';
  if (window.COC_UPDATES) {
    window.COC_UPDATES.unshift({
      version:'0.7.0',date:'December 30, 2026',tag:'The Waystation Update · combat, trade, and desktop polish',
      safe:[
        'Combat now opens from one press, distinguishes basic attacks from class techniques, and keeps the defeated enemy visible through a short defeat animation.',
        'Auto-combat can continue into the next encounter and makes its own basic-command decisions: attack, guard, use an Ashen Draught, or retreat. It never spends mana on class techniques.',
        'The Waystation now hosts two regional merchants with rotating equipment, supplies, materials, and class technique codices.',
        'Every empty equipment slot is clickable, and the loadout and inventory now use a larger set of distinct original equipment icons.',
        'A Notification Center keeps recent notices, supports individual or bulk clearing, and toasts stay visible longer with a close button.',
        'The sidebar is organized into collapsible categories; tabs can be pinned, moved, and reordered locally.',
        'Quest and commission completions provide additional rewards, and reward details have a dedicated view in the Quest Ledger.',
        'The travel atlas now shows more detailed terrain and separated landforms; four more visual themes and translucent panels have been added.',
        'The launcher now opens the local game in the default browser automatically.'
      ],
      spoilers:[
        'The existing local save key and character data are retained. New shop stock, notification history, tab layout, and bounty claims are additive fields.',
        'The mobile/PWA delivery path has been removed. The game is now a local desktop-browser build.'
      ]
    });
  }
  saveApp?.();
  window.render?.();
})();
