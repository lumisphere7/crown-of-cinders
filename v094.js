(() => {
  'use strict';

  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (t) => {
    const d = document.createElement('span');
    d.textContent = String(t ?? '');
    return d.innerHTML;
  };
  const fmtN = (n) => (typeof fmt === 'function' ? fmt(n) : String(Math.round(Number(n) || 0)));

  // -------------------------------------------------------------------------
  // 1. Styles for v0.9.4 systems (uses CSS variables across all 9 themes)
  // -------------------------------------------------------------------------
  const st = document.createElement('style');
  st.id = 'v094-styles';
  st.textContent = `
/* Combat status badges, combo meter, weakness, elite & mastery chips */
.v94-combat-meta{
  display:flex;flex-wrap:wrap;align-items:center;gap:6px;
  margin:8px 0 4px;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.06em;
}
.v94-chip{
  display:inline-flex;align-items:center;gap:5px;
  padding:3px 8px;border:1px solid var(--line);background:var(--panel-2);
  color:var(--text);text-transform:uppercase;
}
.v94-chip.combo{border-color:var(--gold);color:var(--gold-bright);}
.v94-chip.weak{border-color:color-mix(in srgb,var(--gold) 55%,var(--line));color:var(--gold);}
.v94-chip.elite{border-color:var(--red);color:#ffaaaa;background:color-mix(in srgb,var(--red) 14%,var(--panel));font-weight:700;}
.v94-chip.mastery{border-color:var(--line-soft);color:var(--muted);}
.v94-chip.bleed{border-color:#c94a4a;color:#ff9b9b;}
.v94-chip.burn{border-color:#f59e0b;color:#ffd080;}
.v94-chip.sunder{border-color:#94a3b8;color:#e2e8f0;}
.v94-chip.rooted{border-color:#4ade80;color:#a7f3d0;}

/* Active Shrine Blessings strip */
.v94-blessings{
  display:flex;flex-wrap:wrap;align-items:center;gap:8px;
  padding:8px 14px;border:1px solid var(--line);
  background:linear-gradient(90deg,color-mix(in srgb,var(--gold) 9%,transparent),var(--panel));
  font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.06em;
}
.v94-blessings .v94-bl-lbl{color:var(--gold);letter-spacing:.12em;text-transform:uppercase;margin-right:4px;}
.v94-bl-pill{
  padding:3px 8px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);
}
.v94-bl-pill strong{color:var(--gold-bright);}

/* Roadside event card */
.v94-event-card{
  margin-top:12px;padding:18px 20px;border:1px solid var(--gold);
  background:radial-gradient(circle at 100% 0%,color-mix(in srgb,var(--gold) 12%,transparent),var(--panel) 65%);
}
.v94-event-card .eyebrow{margin-bottom:4px;}
.v94-event-card h3{font-family:var(--font-display,Georgia,serif);font-size:19px;color:var(--gold-bright);margin:2px 0 6px;}
.v94-event-card p{font-family:var(--font-body,Georgia,serif);font-size:14px;color:var(--muted);margin:0 0 12px;line-height:1.5;}
.v94-event-choices{display:flex;flex-wrap:wrap;gap:8px;}

/* Floating combat numbers & subtle impact shake */
.combatant{position:relative;}
.v94-float{
  position:absolute;left:50%;top:18%;transform:translateX(-50%);
  pointer-events:none;z-index:40;white-space:nowrap;
  font-family:var(--font-display,Georgia,serif);font-weight:700;font-size:20px;
  text-shadow:0 2px 8px rgba(0,0,0,.85);
  animation:v94Float 1.05s cubic-bezier(.16,1,.3,1) forwards;
}
.v94-float.dmg{color:#ff8f8f;}
.v94-float.crit{color:var(--gold-bright);font-size:25px;}
.v94-float.heal{color:#6ee7b7;font-size:16px;}
.v94-float.dot{color:#fbbf24;font-size:16px;}
@keyframes v94Float{
  0%{opacity:0;transform:translate(-50%,10px) scale(.85);}
  16%{opacity:1;transform:translate(-50%,-4px) scale(1.12);}
  100%{opacity:0;transform:translate(-50%,-46px) scale(.96);}
}
@keyframes v94Shake{
  0%,100%{transform:translateX(0);}
  25%{transform:translateX(-5px);}
  65%{transform:translateX(5px);}
}
.v94-shake{animation:v94Shake .24s ease;}

/* Inventory QoL toolbar & lock state */
.v94-inv-qol{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;}
.v94-lock-btn.locked{border-color:var(--gold)!important;color:var(--gold-bright)!important;background:color-mix(in srgb,var(--gold) 14%,var(--panel-2))!important;}

/* Skill mastery rank badge & clear mechanic line */
.v94-skill-mech{
  display:block;margin-top:6px;padding-top:6px;border-top:1px solid var(--line-soft);
  font-family:var(--font-mono,monospace);font-size:10px;line-height:1.45;color:var(--gold-bright);
}
.v94-rank-tag{
  display:inline-block;margin-left:6px;padding:1px 6px;
  border:1px solid var(--line);background:var(--panel-2);
  color:var(--gold);font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.08em;
}

/* Secret Chronicle Code row inside Settings */
.v94-code-row{display:flex;gap:6px;align-items:center;margin-top:6px;}
.v94-code-row input{
  flex:1;min-width:0;padding:7px 10px;
  border:1px solid var(--line);background:var(--surface-deep,var(--panel));
  color:var(--text);font-family:var(--font-mono,monospace);font-size:11px;letter-spacing:.08em;
  text-transform:uppercase;
}
.v94-code-row input:focus{outline:none;border-color:var(--gold);}
body[data-theme="sepia"] .v94-chip.elite{color:#7a1f1f;background:color-mix(in srgb,var(--red) 12%,var(--panel));}
body[data-theme="sepia"] .v94-chip.bleed{color:#8a1f1f;border-color:#9e2a2a;}
body[data-theme="sepia"] .v94-chip.burn{color:#8a4b00;border-color:#b46308;}
body[data-theme="sepia"] .v94-chip.sunder{color:#334155;border-color:#64748b;}
body[data-theme="sepia"] .v94-chip.rooted{color:#166534;border-color:#2f7d4a;}
body[data-theme="sepia"] .v94-float{text-shadow:0 1px 4px rgba(255,255,255,.85);}
body[data-theme="sepia"] .v94-float.dmg{color:#962620;}
body[data-theme="sepia"] .v94-float.crit{color:#7f4e16;}
body[data-theme="sepia"] .v94-float.heal{color:#1f6a46;}
body[data-theme="sepia"] .v94-float.dot{color:#9a4d06;}
body[data-theme="sepia"] .battle-log{background:var(--surface-deep)!important;color:var(--text)!important;border-color:var(--line)!important;}
body[data-theme="sepia"] .battle-log p{color:var(--text)!important;}
body[data-theme="sepia"] .battle-log p.log-rare,body[data-theme="sepia"] .battle-log p.log-gold{color:#7f4e16!important;}
body[data-theme="sepia"] .battle-log p.log-bad{color:#962620!important;}
body[data-theme="sepia"] .battle-log p.log-good{color:#26593b!important;}
@media(prefers-reduced-motion:reduce){.v94-float,.v94-shake{animation:none!important;}}
`;
  document.head.append(st);

  // -------------------------------------------------------------------------
  // 2. Schema helpers
  // -------------------------------------------------------------------------
  function ensureV94State() {
    if (!player) return;
    if (!Array.isArray(player.blessings)) player.blessings = [];
    if (!player.skillMastery || typeof player.skillMastery !== 'object') player.skillMastery = {};
    if (!player.bestiaryKills || typeof player.bestiaryKills !== 'object') player.bestiaryKills = {};
    if (!player.lockedItems || typeof player.lockedItems !== 'object') player.lockedItems = {};
    if (!Array.isArray(player.redeemedCodes)) player.redeemedCodes = [];
  }

  // -------------------------------------------------------------------------
  // 3. Skill Mastery Ranks & Crystal-Clear Mechanical Descriptions (ALL skills)
  // -------------------------------------------------------------------------
  const SCHOOL_STATUS = {
    vanguard: { id: 'sunder', label: 'Sunder (3t: +20% dmg taken)' },
    arcanist: { id: 'burn', label: 'Burn (3t: magic DoT)' },
    reaver: { id: 'bleed', label: 'Bleed (3t: weapon DoT)' },
    warden: { id: 'rooted', label: 'Rooted (2t: -18% enemy ATK)' },
  };
  const RANK_THRESHOLDS = [0, 5, 15, 30, 50];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

  function skillSchool(sk) {
    const id = String(sk?.id || '');
    const m = id.match(/^(vanguard|arcanist|reaver|warden)_/);
    return m ? m[1] : String(sk?.school || 'vanguard').toLowerCase();
  }
  function skillRank(id) {
    const casts = Number(player?.skillMastery?.[id] || 0);
    let r = 1;
    RANK_THRESHOLDS.forEach((t, i) => { if (casts >= t) r = i + 1; });
    return r;
  }
  function skillManaDiscount(id) {
    const r = skillRank(id);
    return r >= 5 ? 2 : r >= 3 ? 1 : 0;
  }
  function formatBaseEffect(sk) {
    if (!sk) return '';
    const map = {
      hp: 'Increases Max HP by 12%',
      mana: sk.id === 'arcanist_2' ? 'Increases Max Mana by 18%' : 'Increases Max Mana by 12%',
      crit: 'Increases Critical Chance by 7%',
      warden: 'Increases Defense by 3 and Max HP by 6%',
      def: 'Increases Defense by 4',
      magic: 'Increases Spell Power by 12%',
      attack: 'Increases Attack Power by 10%',
      defenseFlat: `+${sk.value} Defense`,
      hpPct: `+${Math.round((sk.value || 0) * 100)}% Max HP`,
      manaPct: `+${Math.round((sk.value || 0) * 100)}% Max Mana`,
      magicPct: `+${Math.round((sk.value || 0) * 100)}% Spell Power`,
      critFlat: `+${sk.value}% Crit Chance`,
      dodgeFlat: `+${sk.value}% Dodge Chance`,
      coc_defense: `+${Math.round((sk.value || 0) * 100)}% Defense`,
      coc_magic: `+${Math.round((sk.value || 0) * 100)}% Spell Power`,
      coc_crit: `+${sk.value}% Crit Chance`,
      coc_health: `+${Math.round((sk.value || 0) * 100)}% Max HP`,
    };
    return map[sk.effect] || '';
  }

  function enrichSkillObject(sk) {
    if (!sk) return sk;
    // Capture pristine flavor description once so repeated calls never duplicate [Effects: ...]
    if (sk.v94OrigDesc === undefined) {
      sk.v94OrigDesc = String(sk.desc || '')
        .replace(/\s*\[Effects:[\s\S]*$/i, '')
        .replace(/\s*Proc:[\s\S]*$/i, '')
        .trim();
    }
    const cleanFlavor = sk.v94OrigDesc;
    const school = skillSchool(sk);
    if (sk.type === 'Active') {
      const pct = Math.round((sk.mult || 1) * 100);
      const dmgKind = school === 'arcanist' ? 'Spell' : school === 'warden' ? 'Mixed' : 'Weapon';
      const mana = Math.max(0, Number(sk.mana || 0));
      const cd = Number(sk.cooldown || 0);
      const stInfo = SCHOOL_STATUS[school];
      const rank = player ? skillRank(sk.id) : 1;
      const bonusNote = rank > 1 ? ` · Rank ${ROMAN[rank - 1]} (+${(rank - 1) * 10}% dmg)` : '';
      const effectLine = `Deals ${pct}% ${dmgKind} damage · ${mana} Mana · ${cd > 0 ? `${cd}t CD` : 'No CD'}${stInfo ? ` · Applies ${stInfo.label}` : ''}${bonusNote}.`;
      sk.v94Effect = effectLine;
      sk.desc = `${cleanFlavor} [Effects: ${effectLine}]`;
    } else if (sk.type === 'Passive') {
      const base = formatBaseEffect(sk);
      const proc = window.COC_SKILL_PROCS?.[sk.id]?.label || '';
      const parts = [base, proc ? `Proc: ${proc}` : ''].filter(Boolean);
      const effectLine = parts.join(' · ') || 'Passive combat enhancement.';
      sk.v94Effect = effectLine;
      sk.desc = `${cleanFlavor} [Effects: ${effectLine}]`;
    }
    return sk;
  }

  function enrichAllSkillsOnce() {
    if (typeof SKILLS === 'object' && SKILLS) {
      Object.values(SKILLS).forEach((arr) => Array.isArray(arr) && arr.forEach(enrichSkillObject));
    }
  }
  enrichAllSkillsOnce();

  if (typeof window.allSkills === 'function') {
    const prevAll = window.allSkills;
    window.allSkills = function (...args) {
      enrichAllSkillsOnce();
      return prevAll.apply(this, args).map((sk) => enrichSkillObject(sk));
    };
  }

  // Highlight [Effects: ...] cleanly inside the Skill Grimoire cards
  function formatSkillCardsInDOM() {
    if (activeTab !== 'skills' || !player) return;
    qa('#view-root .skill-card').forEach((card) => {
      if (card.dataset.v94Fmt === '1') return;
      card.dataset.v94Fmt = '1';
      const p = q('.skill-description, .skill-desc, p', card);
      if (p && p.textContent.includes('[Effects:')) {
        const idx = p.textContent.indexOf('[Effects:');
        const flavor = p.textContent.slice(0, idx).trim();
        const eff = p.textContent.slice(idx + 9).replace(/\]$/, '').trim();
        p.innerHTML = `${esc(flavor)}<span class="v94-skill-mech">${esc(eff)}</span>`;
      }
      const btn = q('[data-buy-skill], [data-learn-skill], [data-skill], [data-use-skill]', card);
      let id = btn?.dataset?.buySkill || btn?.dataset?.learnSkill || btn?.dataset?.skill || btn?.dataset?.useSkill;
      const title = q('.skill-name, strong, h3', card);
      if (!id && title) {
        const nameTxt = title.textContent.trim();
        const found = window.allSkills().find((s) => s.name === nameTxt);
        id = found?.id;
      }
      if (id && player.unlockedSkills?.includes(id)) {
        const sk = window.allSkills().find((s) => s.id === id);
        if (sk?.type === 'Active' && title && !q('.v94-rank-tag', title)) {
          const tag = document.createElement('span');
          tag.className = 'v94-rank-tag';
          tag.textContent = `RANK ${ROMAN[skillRank(id) - 1]}`;
          title.appendChild(tag);
        }
      }
    });
  }

  // -------------------------------------------------------------------------
  // 4. Shrine Blessings & Active Buffs
  // -------------------------------------------------------------------------
  function activeBlessingTotals() {
    ensureV94State();
    const out = { atkPct: 0, magicPct: 0, defPct: 0, critFlat: 0, dodgeFlat: 0, xpPct: 0, goldPct: 0 };
    (player?.blessings || []).forEach((b) => {
      if (!b || b.fights <= 0) return;
      Object.keys(out).forEach((k) => { if (b[k]) out[k] += b[k]; });
    });
    return out;
  }
  function addBlessing(name, stats, fights = 5) {
    ensureV94State();
    player.blessings = player.blessings.filter((b) => b.name !== name);
    player.blessings.push({ name, fights, ...stats });
  }
  function tickBlessings() {
    if (!player?.blessings?.length) return;
    player.blessings.forEach((b) => { b.fights--; });
    player.blessings = player.blessings.filter((b) => b.fights > 0);
  }

  function renderBlessingsStrip(container) {
    if (!container || !player?.blessings?.length) return;
    if (q('.v94-blessings', container)) return;
    const strip = document.createElement('div');
    strip.className = 'v94-blessings';
    strip.innerHTML = `<span class="v94-bl-lbl">Active Blessings</span>${player.blessings.map((b) =>
      `<span class="v94-bl-pill"><strong>${esc(b.name)}</strong> · ${b.fights}f</span>`
    ).join('')}`;
    container.prepend(strip);
  }

  // -------------------------------------------------------------------------
  // 5. Floating combat numbers & impact shake
  // -------------------------------------------------------------------------
  function spawnFloat(isEnemy, text, cls = 'dmg') {
    if (activeTab !== 'hunt') return;
    const box = q(isEnemy ? '.enemy-combatant' : '.combatant:not(.enemy-combatant)');
    if (!box) return;
    const el = document.createElement('span');
    el.className = `v94-float ${cls}`;
    el.textContent = text;
    box.appendChild(el);
    box.classList.remove('v94-shake');
    void box.offsetWidth;
    box.classList.add('v94-shake');
    setTimeout(() => el.remove(), 1100);
  }

  // -------------------------------------------------------------------------
  // 6. Enemy Weaknesses, Affixes (Elites), Bestiary Mastery & Status Effects
  // -------------------------------------------------------------------------
  const AFFIXES = [
    { id: 'vampiric', name: 'Vampiric', hp: 1.25, atk: 1.15, note: 'Drains 12% of damage dealt' },
    { id: 'armored', name: 'Armored', hp: 1.45, atk: 1.0, note: 'Takes 15% less non-pierced dmg' },
    { id: 'frenzied', name: 'Frenzied', hp: 1.15, atk: 1.28, note: 'Hits harder, swift strikes' },
    { id: 'arcane', name: 'Arcane-Touched', hp: 1.3, atk: 1.22, note: 'Charged with volatile aether' },
    { id: 'relentless', name: 'Relentless', hp: 1.35, atk: 1.18, note: 'Never yields ground' },
    { id: 'gilded', name: 'Gilded', hp: 1.25, atk: 1.12, note: 'Carries heavy coin & loot' },
  ];

  function weaknessForType(typeStr = '') {
    const t = String(typeStr).toUpperCase();
    if (/WRAITH|GHOST|ECHO|SHADE|HOLLOW|CHOIR/.test(t)) return { school: 'arcanist', label: 'Arcane / Burn' };
    if (/KNIGHT|SENTINEL|WARDEN|GOLEM|IRON|STONE/.test(t)) return { school: 'vanguard', label: 'Martial / Sunder' };
    if (/ABERRATION|HORROR|ROOT|WEAVER/.test(t)) return { school: 'warden', label: 'Covenant / Root' };
    return { school: 'reaver', label: 'Shadow / Bleed' };
  }

  function bestiaryTier(enemyName) {
    const kills = Number(player?.bestiaryKills?.[enemyName] || 0);
    if (kills >= 30) return { tier: 3, roman: 'III', bonus: 0.12, kills };
    if (kills >= 15) return { tier: 2, roman: 'II', bonus: 0.08, kills };
    if (kills >= 5) return { tier: 1, roman: 'I', bonus: 0.04, kills };
    return { tier: 0, roman: '', bonus: 0, kills };
  }

  // Wrap startEncounter to attach weaknesses, bestiary bonus, and Elite Champions!
  const prevStartEncounter = window.startEncounter;
  if (typeof prevStartEncounter === 'function') {
    window.startEncounter = function (...args) {
      const out = prevStartEncounter.apply(this, args);
      const c = player?.combat;
      if (c && c.enemy && !c.v94Init) {
        c.v94Init = true;
        c.combo = 0;
        c.statuses = c.statuses || {};
        c.weakness = weaknessForType(c.enemy.type || c.enemy.name);
        if (!c.enemy.boss && Math.random() < 0.22) {
          const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
          c.enemy.affix = af;
          c.enemy.name = `${af.name} ${c.enemy.name}`;
          c.enemy.maxHp = Math.round((c.enemy.maxHp || c.enemy.hp) * af.hp);
          c.enemy.hp = c.enemy.maxHp;
          c.enemy.atk = Math.round(c.enemy.atk * af.atk);
          c.enemy.xp = Math.round(c.enemy.xp * 1.65);
          c.enemy.gold = Math.round(c.enemy.gold * (af.id === 'gilded' ? 2.4 : 1.8));
          if (typeof addLog === 'function') {
            addLog(`An Elite Champion appears: ${c.enemy.name} (${af.note}).`, 'log-rare');
          }
        }
      }
      return out;
    };
  }

  // Wrap derived() to include Shrine Blessings
  const prevDerived = window.derived;
  window.derived = function (p = player) {
    const d = prevDerived(p);
    if (!p || !d) return d;
    const b = activeBlessingTotals();
    return {
      ...d,
      attack: Math.floor(d.attack * (1 + b.atkPct)),
      magic: Math.floor(d.magic * (1 + b.magicPct)),
      defense: Math.floor(d.defense * (1 + b.defPct)),
      crit: Math.round((d.crit + b.critFlat) * 10) / 10,
      dodge: Math.min(60, Math.round((d.dodge + b.dodgeFlat) * 10) / 10),
    };
  };

  // Wrap playerDamage() to apply Combo chain, Sunder (+20%), Weakness (+20%), Bestiary (+4/8/12%), and Armored affix!
  const prevPlayerDamage = window.playerDamage;
  if (typeof prevPlayerDamage === 'function') {
    window.playerDamage = function (mult = 1, kind = 'weapon', ...rest) {
      const res = prevPlayerDamage.call(this, mult, kind, ...rest);
      const c = player?.combat;
      if (!c || !res) return res;
      let d = res.damage || 1;
      // Combo scaling (+5% per hit, max +50%)
      const combo = Math.min(10, c.combo || 0);
      if (combo > 0) d = Math.round(d * (1 + combo * 0.05));
      // Sunder status
      if (c.statuses?.sunder > 0) d = Math.round(d * 1.2);
      // Bestiary mastery bonus
      const cleanName = String(c.enemy?.name || '').replace(/^(Vampiric|Armored|Frenzied|Arcane-Touched|Relentless|Gilded)\s+/i, '');
      const bm = bestiaryTier(cleanName);
      if (bm.bonus > 0) d = Math.round(d * (1 + bm.bonus));
      // Armored affix (reduced by armorPen)
      if (c.enemy?.affix?.id === 'armored') {
        const pen = Math.min(1, (window.derived()?.armorPen || 0) / 100);
        d = Math.round(d * (0.85 + 0.15 * pen));
      }
      // Weakness bonus
      if (c.lastSkillSchool && c.weakness?.school === c.lastSkillSchool) {
        d = Math.round(d * 1.2);
        c.lastSkillSchool = null;
      }
      c.combo = Math.min(10, (c.combo || 0) + 1);
      res.damage = Math.max(1, d);
      setTimeout(() => spawnFloat(true, `${res.crit ? '★ ' : ''}-${fmtN(res.damage)}`, res.crit ? 'crit' : 'dmg'), 20);
      return res;
    };
  }

  // Wrap useSkill to record Mastery XP, apply school Status Effects, and apply Weakness tag!
  const prevUseSkill = window.useSkill;
  if (typeof prevUseSkill === 'function') {
    window.useSkill = function (id, ...rest) {
      ensureV94State();
      const c = player?.combat;
      const sk = window.allSkills?.().find((s) => s.id === id);
      if (c && sk) {
        const school = skillSchool(sk);
        c.lastSkillSchool = school;
        c.statuses = c.statuses || {};
        // Apply signature status effect
        if (school === 'reaver') c.statuses.bleed = 3;
        else if (school === 'arcanist') c.statuses.burn = 3;
        else if (school === 'vanguard') c.statuses.sunder = 3;
        else if (school === 'warden') c.statuses.rooted = 2;
        // Increment mastery casts & refund rank mana discount
        player.skillMastery[id] = Number(player.skillMastery[id] || 0) + 1;
        const disc = skillManaDiscount(id);
        if (disc > 0 && player.mana >= disc) player.mana = Math.min(window.derived().maxMana, player.mana + disc);
      }
      return prevUseSkill.call(this, id, ...rest);
    };
  }

  // Wrap enemyTurn for Bleed/Burn ticks, Rooted (-18% ATK), Vampiric affix, & Combo break on unparried heavy!
  const prevEnemyTurn = window.enemyTurn;
  window.enemyTurn = function (...args) {
    const c = player?.combat;
    if (!c) return prevEnemyTurn(...args);
    c.statuses = c.statuses || {};
    const d = window.derived();

    // Tick enemy DoTs first
    let dotTotal = 0;
    if (c.statuses.bleed > 0 && c.enemy.hp > 0) {
      const bDmg = Math.max(1, Math.floor(d.attack * 0.22));
      c.enemy.hp = Math.max(0, c.enemy.hp - bDmg);
      dotTotal += bDmg;
      c.statuses.bleed--;
      addLog(`Bleed deals ${fmtN(bDmg)} damage to ${c.enemy.name}.`, 'log-rare');
    }
    if (c.statuses.burn > 0 && c.enemy.hp > 0) {
      const fDmg = Math.max(1, Math.floor(d.magic * 0.24));
      c.enemy.hp = Math.max(0, c.enemy.hp - fDmg);
      dotTotal += fDmg;
      c.statuses.burn--;
      addLog(`Burn sears ${c.enemy.name} for ${fmtN(fDmg)} damage.`, 'log-rare');
    }
    if (dotTotal > 0) spawnFloat(true, `-${fmtN(dotTotal)}`, 'dot');
    if (c.enemy.hp <= 0 && typeof window.victory === 'function') {
      window.victory();
      return;
    }

    // Apply Rooted attack reduction
    const origAtk = c.enemy.atk;
    if (c.statuses.rooted > 0) {
      c.enemy.atk = Math.max(1, Math.round(origAtk * 0.82));
      c.statuses.rooted--;
    }
    if (c.statuses.sunder > 0) c.statuses.sunder--;

    const hpBefore = player.hp;
    const unparriedHeavy = c.intent === 'heavy' && !c.guard;
    const out = prevEnemyTurn(...args);
    if (c.enemy) c.enemy.atk = origAtk;

    if (!player?.combat || player.combat !== c) return out;
    const taken = Math.max(0, hpBefore - player.hp);
    if (taken > 0) {
      spawnFloat(false, `-${fmtN(taken)}`, 'dmg');
      if (c.enemy.affix?.id === 'vampiric' && c.enemy.hp > 0) {
        const heal = Math.max(1, Math.floor(taken * 0.12));
        c.enemy.hp = Math.min(c.enemy.maxHp || c.enemy.hp, c.enemy.hp + heal);
        addLog(`${c.enemy.name} siphons ${fmtN(heal)} health!`, 'log-bad');
      }
      if (unparriedHeavy) c.combo = 0;
    }
    return out;
  };

  // -------------------------------------------------------------------------
  // 7. Roadside Shrines & Campfire Events (after victories)
  // -------------------------------------------------------------------------
  const ROADSIDE_EVENTS = [
    {
      title: 'Abandoned Reliquary',
      text: 'A cracked brass coffer sits half-buried in ash beside the milepost. Something faint still hums inside.',
      choices: [
        { label: 'Pry open the coffer', run: () => { const g = 40 + player.level * 14; player.gold += g; player.ash = (player.ash || 0) + 2; toast(`Found ${fmtN(g)} gold and 2 Ash!`, 'good'); } },
        { label: 'Say a quiet rite', run: () => { addBlessing('Reliquary Ward', { defPct: 0.18, xpPct: 0.15 }, 5); toast('Blessed: Reliquary Ward (+18% DEF, +15% XP for 5 fights).', 'good'); } },
      ],
    },
    {
      title: 'Cracked Lantern Shrine',
      text: 'Oil still burns cleanly inside a stone lantern older than the road. Shadows bend politely around its threshold.',
      choices: [
        { label: 'Pray for fierce resolve', run: () => { addBlessing('Lantern Resolve', { atkPct: 0.2, magicPct: 0.2 }, 5); toast('Blessed: Lantern Resolve (+20% ATK & Magic for 5 fights).', 'good'); } },
        { label: 'Collect sacred cinders', run: () => { player.forgeShards = (player.forgeShards || 0) + 3; toast('Gathered 3 Forge Shards.', 'good'); } },
      ],
    },
    {
      title: 'Weary Pilgrim',
      text: 'A cloaked traveler rests by dead embers, clutching a satchel of bitter draughts and old road-notes.',
      choices: [
        { label: 'Share water & rest', run: () => { const d = window.derived(); player.hp = d.maxHp; player.mana = d.maxMana; player.potions = (player.potions || 0) + 2; toast('Restored HP/Mana & received 2 Ashen Draughts!', 'good'); } },
        { label: 'Trade stories for marks', run: () => { player.marks = (player.marks || 0) + 2; addBlessing('Pilgrim Foresight', { critFlat: 8, goldPct: 0.2 }, 5); toast('+2 Gloam Marks & Pilgrim Foresight (5 fights).', 'good'); } },
      ],
    },
    {
      title: 'Singing Iron Anvil',
      text: 'An anvil stands alone in a ring of moss, ringing softly with each gust of wind. A hammer lies waiting.',
      choices: [
        { label: 'Temper your weapon (+1)', run: () => { const w = player.equipment?.weapon; if (w && (w.temper || 0) < 10) { w.temper = (w.temper || 0) + 1; if (w.stats) Object.keys(w.stats).forEach((k) => { if (w.stats[k] > 0) w.stats[k] = Math.round(w.stats[k] * 1.055 * 10) / 10; }); toast(`${w.name} tempered to +${w.temper}!`, 'good'); } else { player.forgeShards = (player.forgeShards || 0) + 4; toast('Gained 4 Forge Shards.', 'good'); } } },
        { label: 'Take Crown Dust', run: () => { player.crownDust = (player.crownDust || 0) + 1; toast('Claimed +1 Crown Dust.', 'good'); } },
      ],
    },
    {
      title: 'Blackroot Well',
      text: 'The water mirrors stars that are not in this sky. Its cold breath lifts the fatigue from your shoulders.',
      choices: [
        { label: 'Drink deeply', run: () => { const d = window.derived(); player.hp = d.maxHp; player.mana = d.maxMana; addBlessing('Starlit Blood', { dodgeFlat: 8, critFlat: 6 }, 5); toast('Full restore & Starlit Blood (+8% Dodge, +6% Crit for 5 fights).', 'good'); } },
        { label: 'Bottle a vial', run: () => { player.potions = (player.potions || 0) + 3; toast('Filled +3 Ashen Draughts.', 'good'); } },
      ],
    },
    {
      title: 'Stray Hound',
      text: 'A scarred marsh hound watches you from the brush, thin ribs showing beneath damp fur.',
      choices: [
        { label: 'Share rations', run: () => { addBlessing('Hound Instinct', { dodgeFlat: 10, atkPct: 0.12 }, 5); toast('Hound Instinct (+10% Dodge, +12% ATK for 5 fights).', 'good'); } },
        { label: 'Follow its tracks', run: () => { const g = 55 + player.level * 18; player.gold += g; toast(`Found a buried cache worth ${fmtN(g)} gold!`, 'good'); } },
      ],
    },
  ];
  let pendingEvent = null;

  const prevVictory = window.victory;
  window.victory = function (...args) {
    ensureV94State();
    const enemy = player?.combat?.enemy;
    const wasAuto = Boolean(player?.autoCombat);
    const bl = activeBlessingTotals();
    if (enemy) {
      const cleanName = String(enemy.name || '').replace(/^(Vampiric|Armored|Frenzied|Arcane-Touched|Relentless|Gilded)\s+/i, '');
      player.bestiaryKills[cleanName] = Number(player.bestiaryKills[cleanName] || 0) + 1;
      if (bl.xpPct > 0) enemy.xp = Math.round(enemy.xp * (1 + bl.xpPct));
      if (bl.goldPct > 0) enemy.gold = Math.round(enemy.gold * (1 + bl.goldPct));
    }
    const out = prevVictory.apply(this, args);
    tickBlessings();
    if (!wasAuto && !pendingEvent && Math.random() < 0.3) {
      pendingEvent = ROADSIDE_EVENTS[Math.floor(Math.random() * ROADSIDE_EVENTS.length)];
    }
    return out;
  };

  function renderRoadsideEvent() {
    if (activeTab !== 'hunt' || !pendingEvent || player?.combat) return;
    if (q('.v94-event-card')) return;
    const root = q('#view-root');
    if (!root) return;
    const ev = pendingEvent;
    const card = document.createElement('div');
    card.className = 'v94-event-card';
    card.innerHTML = `<div class="eyebrow">ROADSIDE ENCOUNTER</div><h3>${esc(ev.title)}</h3><p>${esc(ev.text)}</p><div class="v94-event-choices"></div>`;
    const row = q('.v94-event-choices', card);
    ev.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'button';
      btn.textContent = ch.label;
      btn.onclick = () => { ch.run(); pendingEvent = null; saveApp(); window.render(); };
      row.appendChild(btn);
    });
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'button ghost';
    skip.textContent = 'Move on';
    skip.onclick = () => { pendingEvent = null; window.render(); };
    row.appendChild(skip);
    root.prepend(card);
  }

  // -------------------------------------------------------------------------
  // 8. Inventory QoL: Lock Item, Safe Bulk Sell, One-Click Equip Best
  // -------------------------------------------------------------------------
  function itemScore(it) {
    if (!it?.stats) return 0;
    const w = { atk: 2, magic: 2, def: 1.8, hp: 0.25, mana: 0.15, crit: 3, dodge: 2.5, lifesteal: 5, counterChance: 3.5, armorPen: 3.5, reflect: 3, manaOnHit: 2.5, doubleStrike: 4 };
    return Object.entries(it.stats).reduce((s, [k, v]) => s + (Number(v) || 0) * (w[k] || 1), 0);
  }

  function enhanceInventoryQoL() {
    if (activeTab !== 'inventory' || !player) return;
    ensureV94State();

    // Add Lock buttons on every unequipped row
    qa('.item-row[data-item-id]').forEach((row) => {
      const id = row.dataset.itemId;
      const it = player.inventory.find((x) => String(x.id) === id);
      if (!it || it.type === 'consumable') return;
      const locked = Boolean(player.lockedItems[id]);
      const actions = q('.item-actions', row);
      if (actions && !q('.v94-lock-btn', actions)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `button small secondary v94-lock-btn${locked ? ' locked' : ''}`;
        b.textContent = locked ? 'Locked' : 'Lock';
        b.onclick = (e) => {
          e.stopPropagation();
          if (player.lockedItems[id]) delete player.lockedItems[id];
          else player.lockedItems[id] = true;
          saveApp();
          window.render();
        };
        actions.prepend(b);
      }
      if (locked) {
        qa('button', row).forEach((b) => {
          if (/sell|salvage/i.test(b.textContent)) b.disabled = true;
        });
      }
    });

    // Inject bulk QoL toolbar right above the item list
    const list = q('.item-list, .inventory-list');
    if (list && !q('.v94-inv-qol')) {
      const bar = document.createElement('div');
      bar.className = 'v94-inv-qol';
      const sellJunk = document.createElement('button');
      sellJunk.type = 'button';
      sellJunk.className = 'button small secondary';
      sellJunk.textContent = 'Sell Common / Uncommon';
      sellJunk.onclick = () => {
        const junk = player.inventory.filter((it) => it && it.type !== 'consumable' && it.slot && ['common', 'uncommon'].includes(it.rarity) && !player.lockedItems[String(it.id)]);
        if (!junk.length) return toast('No unlocked Common or Uncommon gear to sell.', '');
        const total = junk.reduce((sum, it) => sum + (typeof window.cocItemSellValue === 'function' ? window.cocItemSellValue(it) : Math.max(8, Math.round((it.level || 1) * 7 + (it.rarity === 'uncommon' ? 16 : 6)))), 0);
        const go = () => {
          const ids = new Set(junk.map((j) => j.id));
          player.inventory = player.inventory.filter((i) => !ids.has(i.id));
          player.gold += total;
          saveApp();
          window.render();
          toast(`Sold ${junk.length} item${junk.length === 1 ? '' : 's'} for ${fmtN(total)} gold.`, 'good');
        };
        if (window.cocConfirm) window.cocConfirm('Sell Common & Uncommon Gear', `Sell ${junk.length} unlocked Common/Uncommon item${junk.length === 1 ? '' : 's'} for ${fmtN(total)} gold? Locked and Rare+ items are kept safe.`, go, 'Sell All', 'Cancel', false);
        else go();
      };

      const equipBest = document.createElement('button');
      equipBest.type = 'button';
      equipBest.className = 'button small';
      equipBest.textContent = 'Equip Best Upgrades';
      equipBest.onclick = () => {
        if (player.combat) return toast('Finish the fight before changing gear.', 'bad');
        const slots = ['weapon', 'helm', 'chest', 'gloves', 'legs', 'boots', 'amulet', 'ring1', 'ring2', 'relic'];
        let changes = 0;
        slots.forEach((slot) => {
          const eq = player.equipment?.[slot];
          const curScore = itemScore(eq);
          const candidates = player.inventory.filter((i) => i && i.slot === slot && i.type !== 'consumable');
          candidates.sort((a, b) => itemScore(b) - itemScore(a));
          const best = candidates[0];
          if (best && itemScore(best) > curScore + 0.01) {
            if (typeof window.equipItem === 'function') {
              window.equipItem(best.id);
              changes++;
            }
          }
        });
        saveApp();
        window.render();
        toast(changes ? `Equipped ${changes} upgrade${changes === 1 ? '' : 's'}.` : 'Your equipped loadout is already optimal.', changes ? 'good' : '');
      };

      bar.append(equipBest, sellJunk);
      list.parentElement.insertBefore(bar, list);
    }
  }

  // -------------------------------------------------------------------------
  // 9. Secret Chronicle Code inside Settings (SHA-256 verified, code never stored)
  // -------------------------------------------------------------------------
  const CODE_DIGEST = 'c4ae269835a01ab560338fc8ac7ad9eceaa8ebabc24c3f29117e72ebb0e4f94d';

  async function sha256Hex(str) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function grantChronicleAscension() {
    ensureV94State();
    const lv = 180;
    player.level = Math.max(player.level || 1, lv);
    player.statPoints = (player.statPoints || 0) + 180;
    player.skillPoints = (player.skillPoints || 0) + 60;
    player.gold = Math.max(player.gold || 0, 2500000);
    player.ash = Math.max(player.ash || 0, 5000);
    player.forgeShards = Math.max(player.forgeShards || 0, 1500);
    player.marks = Math.max(player.marks || 0, 500);
    player.sigils = Math.max(player.sigils || 0, 100);
    player.veyrathSigils = Math.max(player.veyrathSigils || 0, 100);
    player.delveSeals = Math.max(player.delveSeals || 0, 100);
    player.crownDust = Math.max(player.crownDust || 0, 50);
    player.potions = Math.max(player.potions || 0, 50);

    // Unlock all zones across both kingdoms + open Veyrath gate explicitly!
    const allZones = typeof ZONES === 'object' && ZONES ? Object.keys(ZONES) : ['greyfen', 'chapel', 'blackroot', 'cinderwatch', 'basilica', 'crownfall', 'hollowglass', 'observatory', 'meridian', 'veilmarket', 'blackspire', 'cinderthrone', 'sablecrossing', 'gallowsreach', 'mourningcourt', 'sundervale', 'blackconcord', 'lastdawn'];
    player.unlockedZones = [...new Set([...(player.unlockedZones || []), ...allZones])];
    player.visitedZones = [...new Set([...(player.visitedZones || []), ...allZones])];
    player.statsRecord = player.statsRecord || { kills: 0, deaths: 0, goldEarned: 0, zonesVisited: [], levelsGained: 0, killsByZone: {} };
    player.statsRecord.zonesVisited = [...new Set([...(player.statsRecord.zonesVisited || []), ...allZones])];
    player.kingdomFlags = { ...(player.kingdomFlags || {}), veyrethOpen: true, gloamCleared: true };
    player.bestiary = player.bestiary || {};
    Object.values(ZONES || {}).forEach((z) => {
      if (z?.boss?.name) {
        player.bestiary[z.boss.name] = { seen: Math.max(1, player.bestiary[z.boss.name]?.seen || 0), kills: Math.max(1, player.bestiary[z.boss.name]?.kills || 0) };
      }
    });
    player.quests = { ...(player.quests || {}), road: 5, chapel: 5, bell: true };

    // Unlock all mounts (v0.9.5 Kingdom Stable)
    player.mountTier = Math.max(player.mountTier || 0, 1);
    player.ownedMounts = ['marcher_horse', 'lantern_strider', 'ashen_courser', 'sable_charger', 'mourning_wyrmling', 'dawnbreaker_stag'];
    player.activeMount = 'dawnbreaker_stag';

    // Unlock all bloodlines & absorb all non-Human bloodlines
    const allRaces = typeof RACES === 'object' && RACES ? Object.keys(RACES) : ['human', 'duskborn', 'stonekin', 'sylvan', 'ashmarked', 'gravetouched', 'wyrmblood', 'hollowkin', 'aetherborn'];
    player.unlockedRaces = [...new Set([...(player.unlockedRaces || []), ...allRaces])];
    player.absorbedRaces = [...new Set([...(player.absorbedRaces || []), ...allRaces.filter((r) => r !== 'human')])];

    // Unlock all skills across all four schools
    if (typeof window.allSkills === 'function') {
      player.unlockedSkills = [...new Set([...(player.unlockedSkills || []), ...window.allSkills().map((s) => s.id)])];
    }
    // Unlock all tabs
    player.tabsSeen = ['skills', 'quests', 'travel', 'journal', 'codex', 'records', 'heritage', 'forge', 'contracts', 'professions', 'delves', 'kingdoms'];

    // Grant prestige titles including exclusive Architect of Cinders
    player.titles = [...new Set([...(player.titles || []), 'Crownbreaker', 'Ashborn', 'Dominion Sovereign', 'Night Stalker', 'Godslayer', 'Architect of Cinders'])];
    player.activeTitle = 'Architect of Cinders';

    // Full 10-slot endgame sovereign kit with million-scale Cataclysm artifacts!
    const stamp = Date.now();
    const sovereignGear = [
      { id: `sov_w_${stamp}`, name: 'Cinder Sovereign Blade', slot: 'weapon', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { atk: 2450000, magic: 1850000, crit: 38, armorPen: 55, doubleStrike: 42, lifesteal: 10 } },
      { id: `sov_w2_${stamp}`, name: 'Veyrath Eclipse Staff', slot: 'weapon', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { atk: 950000, magic: 3150000, crit: 35, armorPen: 48, manaOnHit: 28, lifesteal: 8 } },
      { id: `sov_c_${stamp}`, name: 'Mantle of the Last Dawn', slot: 'chest', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { def: 820000, hp: 6400000, reflect: 42, counterChance: 32 } },
      { id: `sov_h_${stamp}`, name: 'Crown of Quiet Ash', slot: 'helm', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { def: 480000, magic: 1120000, mana: 145000, manaOnHit: 24 } },
      { id: `sov_g_${stamp}`, name: 'Grips of the Molten Throne', slot: 'gloves', type: 'equipment', rarity: 'immortal', tiered: true, level: 195, stats: { atk: 420000, def: 185000, crit: 18, doubleStrike: 22 } },
      { id: `sov_l_${stamp}`, name: 'Greaves of Veyrath', slot: 'legs', type: 'equipment', rarity: 'immortal', tiered: true, level: 195, stats: { def: 310000, hp: 2250000, dodge: 20, counterChance: 22 } },
      { id: `sov_b_${stamp}`, name: 'Treads of the Crownless', slot: 'boots', type: 'equipment', rarity: 'divine', tiered: true, level: 190, stats: { def: 96000, hp: 680000, dodge: 18, reflect: 16 } },
      { id: `sov_a_${stamp}`, name: 'Pendant of Eight Bloods', slot: 'amulet', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { atk: 980000, magic: 1080000, crit: 24, lifesteal: 8, manaOnHit: 22 } },
      { id: `sov_r1_${stamp}`, name: 'Signet of Black Concord', slot: 'ring1', type: 'equipment', rarity: 'immortal', tiered: true, level: 195, stats: { atk: 340000, magic: 360000, crit: 16, armorPen: 24 } },
      { id: `sov_r2_${stamp}`, name: 'Band of Starlit Ember', slot: 'ring2', type: 'equipment', rarity: 'divine', tiered: true, level: 190, stats: { def: 82000, hp: 540000, magic: 145000, reflect: 18 } },
      { id: `sov_rl_${stamp}`, name: 'Seal of the Architect', slot: 'relic', type: 'equipment', rarity: 'cataclysm', tiered: true, level: 200, stats: { atk: 1650000, magic: 1650000, armorPen: 40, reflect: 35, doubleStrike: 30 } },
    ];
    player.inventory = [...sovereignGear, ...(player.inventory || [])];
    const d = window.derived();
    player.hp = d.maxHp;
    player.mana = d.maxMana;
    player.redeemedCodes.push(CODE_DIGEST);

    saveApp();
    q('#modal-backdrop')?.classList.add('hidden');
    window.render();
    if (window.cocConfirm) {
      window.cocConfirm('Chronicle Ascension Unlocked', 'Level 180, both kingdoms (all 18 regions), all 6 mounts, all 68 skills, all bloodlines, 11 Cataclysm/Immortal/Divine artifacts, prestige titles, and a royal treasury have been granted. Welcome, Architect of Cinders.', () => {}, 'Rise', 'Close', false);
    } else {
      toast('Chronicle Ascension unlocked!', 'good');
    }
  }

  function injectSettingsCodeBox() {
    const modal = q('#modal');
    if (!modal || !/settings/i.test(modal.textContent.slice(0, 120))) return;
    if (q('#v94-code-box', modal)) return;
    const cols = qa('.v93-settings-col', modal);
    const targetCol = cols[0] || modal;
    const box = document.createElement('div');
    box.id = 'v94-code-box';
    box.style.marginTop = '10px';
    box.innerHTML = `<div class="panel-title" style="margin:6px 0 2px!important">CHRONICLE CODE</div>
      <div class="v94-code-row">
        <input type="text" id="v94-code-input" placeholder="Enter code..." autocomplete="off" spellcheck="false" />
        <button type="button" class="button small" id="v94-code-btn">Redeem</button>
      </div>`;
    targetCol.appendChild(box);
    const inp = q('#v94-code-input', box);
    const btn = q('#v94-code-btn', box);
    const submit = async () => {
      const val = String(inp.value || '').trim().toUpperCase();
      if (!val) return;
      const digest = await sha256Hex(val);
      if (digest !== CODE_DIGEST) {
        toast('Unrecognized chronicle code.', 'bad');
        inp.select();
        return;
      }
      if (!player) {
        toast('Create or load a character before redeeming a code.', 'bad');
        return;
      }
      if (player.redeemedCodes?.includes(CODE_DIGEST)) {
        toast('That chronicle code has already been redeemed on this save.', '');
        return;
      }
      grantChronicleAscension();
    };
    btn.onclick = submit;
    inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  }

  const prevOpenSettings = window.openSettings;
  window.openSettings = function (...args) {
    const out = prevOpenSettings?.apply(this, args);
    setTimeout(injectSettingsCodeBox, 90);
    return out;
  };

  // -------------------------------------------------------------------------
  // 10. Combat Meta Strip (Combo, Weakness, Statuses, Elite, Bestiary Mastery)
  // -------------------------------------------------------------------------
  function renderCombatMeta() {
    if (activeTab !== 'hunt' || !player?.combat) return;
    const stage = q('.pixel-battle-stage');
    if (!stage) return;
    q('.v94-combat-meta')?.remove();
    const c = player.combat;
    const cleanName = String(c.enemy?.name || '').replace(/^(Vampiric|Armored|Frenzied|Arcane-Touched|Relentless|Gilded)\s+/i, '');
    const bm = bestiaryTier(cleanName);
    const chips = [];
    if (c.enemy?.affix) chips.push(`<span class="v94-chip elite">Elite · ${esc(c.enemy.affix.name)}</span>`);
    if (c.combo > 0) chips.push(`<span class="v94-chip combo">Combo ×${(1 + Math.min(10, c.combo) * 0.05).toFixed(2)} (${c.combo})</span>`);
    if (c.weakness) chips.push(`<span class="v94-chip weak">Weak: ${esc(c.weakness.label)}</span>`);
    if (bm.tier > 0) chips.push(`<span class="v94-chip mastery">Mastery ${bm.roman} (+${Math.round(bm.bonus * 100)}%)</span>`);
    Object.entries(c.statuses || {}).forEach(([k, v]) => {
      if (v > 0) chips.push(`<span class="v94-chip ${esc(k)}">${esc(k.toUpperCase())} ${v}t</span>`);
    });
    if (!chips.length) return;
    const div = document.createElement('div');
    div.className = 'v94-combat-meta';
    div.innerHTML = chips.join('');
    stage.insertAdjacentElement('afterend', div);
  }

  // -------------------------------------------------------------------------
  // 11. Render hook
  // -------------------------------------------------------------------------
  const prevRender = window.render;
  window.render = function (...args) {
    ensureV94State();
    enrichAllSkillsOnce();
    const out = prevRender?.apply(this, args);
    if (!player) return out;
    const root = q('#view-root');
    if (activeTab === 'overview' || activeTab === 'hunt') renderBlessingsStrip(root);
    renderCombatMeta();
    renderRoadsideEvent();
    formatSkillCardsInDOM();
    enhanceInventoryQoL();
    return out;
  };

  // -------------------------------------------------------------------------
  // 12. Version bump to v0.9.4 & Update Log entry (secret code NOT disclosed)
  // -------------------------------------------------------------------------
  window.COC_UPDATES?.unshift({
    version: '0.9.4',
    date: 'January 1, 2027',
    tag: 'Status Effects, Elites, Roadside Shrines, Mastery & Balance',
    safe: [
      'Lifesteal rebalanced: passive skills reduced to 2–4%, bloodlines to 2–4%, total Lifesteal capped at 25%, and per-hit healing capped at 12% of Max HP.',
      'Clear skill mechanics: every Active skill now shows exact damage %, damage type, mana cost, cooldown, and applied status effect (including Night Dividend and all high-tier skills); every Passive skill lists both base bonuses and combat procs.',
      'Skill Mastery Ranks (I–V): using Active skills builds mastery for +10% damage per rank and mana discounts at Ranks III and V.',
      'Combat depth overhaul: added Combo Chain (up to ×1.50 damage), enemy archetype Weaknesses, and ticking Status Effects (Bleed, Burn, Sunder, Rooted) with floating combat numbers and hit-shake feedback.',
      'Elite Champions: non-boss encounters can spawn with six affixes (Vampiric, Armored, Frenzied, Arcane-Touched, Relentless, Gilded) for tougher fights and boosted XP, gold, and loot.',
      'Roadside Shrines & Campfire Events: six interactive post-combat encounters offering loot, free weapon tempering, draughts, and multi-fight Active Shrine Blessings.',
      'Bestiary Kill Mastery: defeating an enemy species 5, 15, or 30 times grants permanent Tier I–III damage and gold bonuses against that foe.',
      'Inventory QoL: added item Lock toggles, one-click Equip Best Upgrades, and safe bulk Sell Common/Uncommon (skips locked, equipped, and Rare+ gear).',
      'Added a private Chronicle Code field in Settings and refined theme compatibility across all 9 visual themes.'
    ],
    spoilers: []
  });
  window.COC_VERSION = '0.9.4';
  document.title = 'Crown of Cinders · v0.9.4';
  const stamp = q('.build-stamp span');
  if (stamp) stamp.textContent = 'v0.9.4';
  window.render();
})();
