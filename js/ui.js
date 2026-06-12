/* ============================================================
   DEEP SEA EMPIRE — UI
   Tab rendering, dynamic updates, toasts, click feedback
   ============================================================ */
'use strict';

const UI = {
  activeTab: 'base',

  TABS: [
    { id: 'base',        icon: '🏠', name: 'Habitat',     locked: () => false },
    { id: 'upgrades',    icon: '⬆️', name: 'Upgrades',    locked: () => false },
    { id: 'research',    icon: '🧪', name: 'Research',    locked: () => false },
    { id: 'creatures',   icon: '🐙', name: 'Bestiary',    locked: () => !Game.tech('biology'), lockHint: 'Research Marine Biology' },
    { id: 'expeditions', icon: '⚓', name: 'Expeditions', locked: () => !Game.tech('salvage'), lockHint: 'Research Salvage Operations' },
    { id: 'abyss',       icon: '🔮', name: 'The Abyss',   locked: () => !Game.prestigeUnlocked(), lockHint: 'Research Abyssal Attunement' }
  ],

  init() {
    // delegated actions
    document.getElementById('tab-content').addEventListener('click', e => {
      const el = e.target.closest('[data-action]');
      if (el && !el.classList.contains('disabled')) this.handleAction(el.dataset.action, el.dataset.id);
    });
    document.getElementById('tabs').addEventListener('click', e => {
      const el = e.target.closest('[data-tab]');
      if (!el) return;
      const tab = this.TABS.find(t => t.id === el.dataset.tab);
      if (tab.locked()) { this.toast(`🔒 ${tab.lockHint}`, 'tech', 3000); return; }
      this.activeTab = tab.id;
      Game.dirty = true;
      this.rebuild();
    });

    // habitat clicker
    const hab = document.getElementById('habitat');
    hab.addEventListener('pointerdown', e => {
      const g = Game.clickHarvest();
      Sound.click();
      hab.classList.remove('pulse'); void hab.offsetWidth; hab.classList.add('pulse');
      this.floatText(e, `+${Game.fmt(g)} 🫧`);
      FX.burst(e.clientX, e.clientY);
    });

    document.getElementById('save-btn').addEventListener('click', () => {
      Game.save(); this.toast('💾 Game saved', 'tech', 2000);
    });
    document.getElementById('mute-btn').addEventListener('click', () => {
      Game.state.muted = !Game.state.muted;
      document.getElementById('mute-btn').textContent = Game.state.muted ? '🔇' : '🔊';
    });
    document.getElementById('wipe-btn').addEventListener('click', () => {
      if (confirm('Hard reset? This wipes EVERYTHING — including Essence and artifacts.') &&
          confirm('Really? The trench will forget you entirely.')) {
        Game.hardReset(); this.rebuild();
      }
    });

    document.getElementById('mute-btn').textContent = Game.state.muted ? '🔇' : '🔊';
    this.rebuild();
  },

  handleAction(action, id) {
    switch (action) {
      case 'selectZone':
        Game.state.selectedZone = id; FX.setZone(id); Game.dirty = true; this.rebuild(); break;
      case 'unlockZone':  Game.unlockZone(id); this.rebuild(); break;
      case 'buyBuilding': if (Game.buyBuilding(id)) { Sound.buy(); this.rebuild(); } break;
      case 'buyAmount':
        Game.state.buyAmount = id === 'max' ? 'max' : parseInt(id, 10); this.rebuild(); break;
      case 'buyUpgrade':  if (Game.buyUpgrade(id)) this.rebuild(); break;
      case 'tech':        if (Game.researchTech(id)) this.rebuild(); break;
      case 'study':       if (Game.studyCreature(id)) this.rebuild(); break;
      case 'domesticate': if (Game.domesticateCreature(id)) this.rebuild(); break;
      case 'expedition':  if (Game.startExpedition(id)) this.rebuild(); break;
      case 'artifact':    if (Game.buyArtifact(id)) this.rebuild(); break;
      case 'essenceUp':   if (Game.buyEssenceUpgrade(id)) this.rebuild(); break;
      case 'prestige': {
        const gain = Game.essenceGain();
        if (gain < 1) { this.toast('🔮 Not enough lifetime bubbles for any Essence yet.', 'prestige', 3500); break; }
        if (confirm(`Abyssal Rebirth: gain ${gain} Essence (+${gain * 3}% production each, forever)?\n\nYour habitat, upgrades and currencies sink back into the sea.`)) {
          Game.prestige(); this.rebuild();
        }
        break;
      }
    }
  },

  /* ---------- click feedback ---------- */
  floatText(e, text) {
    const wrap = document.getElementById('click-float');
    const el = document.createElement('span');
    el.className = 'float-num';
    el.textContent = text;
    const r = wrap.getBoundingClientRect();
    el.style.left = (e.clientX - r.left + (Math.random() * 30 - 15)) + 'px';
    el.style.top = (e.clientY - r.top) + 'px';
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  },

  /* ---------- toasts ---------- */
  toast(html, type = 'tech', dur = 5000) {
    const box = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = html;
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, dur);
    while (box.children.length > 4) box.firstChild.remove();
  },

  /* ---------- rendering ---------- */
  rebuild() {
    Game.dirty = false;
    this.renderTabs();
    const fn = {
      base: this.renderBase, upgrades: this.renderUpgrades, research: this.renderResearch,
      creatures: this.renderCreatures, expeditions: this.renderExpeditions, abyss: this.renderAbyss
    }[this.activeTab];
    document.getElementById('tab-content').innerHTML = fn.call(this);
    this.update();
  },

  renderTabs() {
    document.getElementById('tabs').innerHTML = this.TABS.map(t => {
      const locked = t.locked();
      return `<button class="tab ${this.activeTab === t.id ? 'active' : ''} ${locked ? 'locked' : ''}"
        data-tab="${t.id}" title="${locked ? t.lockHint : t.name}">
        ${locked ? '🔒' : t.icon} <span>${t.name}</span></button>`;
    }).join('');
  },

  costSpan(amount, icon, currency) {
    const ok = Game.state[currency] >= amount;
    return `<span class="cost ${ok ? 'ok' : 'no'}">${icon} ${Game.fmt(amount)}</span>`;
  },

  /* ----- Habitat tab ----- */
  renderBase() {
    const s = Game.state;
    const zoneBtns = DATA.zones.map(z => {
      if (Game.zoneUnlocked(z.id)) {
        return `<button class="zone-btn ${s.selectedZone === z.id ? 'active' : ''}" data-action="selectZone" data-id="${z.id}">
          ${z.icon} ${z.name}<small>${z.depth}</small></button>`;
      }
      const techOk = !z.tech || Game.tech(z.tech);
      return `<button class="zone-btn locked ${techOk ? '' : 'tech-locked'}" data-action="unlockZone" data-id="${z.id}"
        title="${techOk ? '' : 'Requires tech: ' + DATA.techById[z.tech].name}">
        🔒 ${z.name}<small>${techOk ? `Unlock: 🫧 ${Game.fmt(z.unlockCost)}` : `Needs ${DATA.techById[z.tech].name}`}</small></button>`;
    }).join('');

    const zone = DATA.zoneById[s.selectedZone];
    const amounts = [1, 10, 25, 'max'].map(a =>
      `<button class="amt-btn ${s.buyAmount === a ? 'active' : ''}" data-action="buyAmount" data-id="${a}">${a === 'max' ? 'Max' : '×' + a}</button>`
    ).join('');

    const buildings = DATA.buildings.filter(b => b.zone === s.selectedZone).map(b => {
      const n = s.buildings[b.id] || 0;
      const count = Game.buyCount(b.id);
      const cost = Game.buildingCost(b.id, count);
      const prod = [];
      const m = (Game.calc.buildingMult[b.id] || 1) * Game.calc.globalMult;
      if (b.prod.b) prod.push(`🫧 ${Game.fmt(b.prod.b * m * Game.calc.zoneMult[b.zone])}/s`);
      if (b.prod.p) prod.push(`⚪ ${Game.fmt(b.prod.p * m * Game.calc.pearlMult)}/s`);
      if (b.prod.r) prod.push(`🧪 ${Game.fmt(b.prod.r * m * Game.calc.researchMult)}/s`);
      return `<div class="card building">
        <div class="card-icon">${b.icon}</div>
        <div class="card-body">
          <div class="card-title">${b.name} <span class="count">${n}</span></div>
          <div class="card-desc">${b.desc}</div>
          <div class="card-prod">${prod.join(' · ')} each</div>
        </div>
        <button class="buy-btn" data-action="buyBuilding" data-id="${b.id}" data-cost="${cost}">
          Buy ${count > 1 ? '×' + count : ''}<br>${this.costSpan(cost, '🫧', 'bubbles')}
        </button>
      </div>`;
    }).join('');

    return `
      <div class="zone-select">${zoneBtns}</div>
      <div class="zone-header">
        <h2>${zone.icon} ${zone.name} <small>${zone.sci} · ${zone.depth}</small></h2>
        <p class="blurb">${zone.blurb}</p>
        <div class="amt-row">Buy amount: ${amounts}</div>
      </div>
      <div class="cards">${buildings}</div>`;
  },

  /* ----- Upgrades tab ----- */
  renderUpgrades() {
    const s = Game.state;
    const card = (u, currency, icon) => `
      <div class="card upgrade">
        <div class="card-icon">${u.icon}</div>
        <div class="card-body">
          <div class="card-title">${u.name}</div>
          <div class="card-desc">${u.desc}</div>
        </div>
        <button class="buy-btn" data-action="buyUpgrade" data-id="${u.id}" data-cost="${u.cost}" data-cur="${currency}">
          ${this.costSpan(u.cost, icon, currency)}
        </button>
      </div>`;

    const clicks  = DATA.clickUpgrades.filter(u => Game.upgradeVisible(u));
    const tiers   = DATA.buildingUpgrades.filter(u => Game.upgradeVisible(u));
    const pearls  = DATA.pearlUpgrades.filter(u => Game.upgradeVisible(u));
    const owned = Object.keys(s.upgrades).length;

    let html = `<div class="zone-header"><h2>⬆️ Upgrades <small>${owned} owned</small></h2>
      <p class="blurb">Refit your empire. Upgrades appear as your operation grows.</p></div>`;

    if (!clicks.length && !tiers.length && !pearls.length) {
      html += `<p class="empty">Nothing on the drawing board right now — keep collecting and building.</p>`;
    }
    if (clicks.length) html += `<h3 class="sect">🖐️ Harvesting</h3><div class="cards">${clicks.map(u => card(u, 'bubbles', '🫧')).join('')}</div>`;
    if (tiers.length)  html += `<h3 class="sect">🏗️ Infrastructure</h3><div class="cards">${tiers.map(u => card(u, 'bubbles', '🫧')).join('')}</div>`;
    if (pearls.length) html += `<h3 class="sect">⚪ Pearlwork</h3><div class="cards">${pearls.map(u => card(u, 'pearls', '⚪')).join('')}</div>`;
    return html;
  },

  /* ----- Research tab ----- */
  renderResearch() {
    const cards = DATA.techs.map(t => {
      const owned = Game.tech(t.id);
      const avail = Game.techAvailable(t);
      const reqs = t.req.map(r => `<span class="req ${Game.tech(r) ? 'met' : ''}">${DATA.techById[r].name}</span>`).join(' ');
      return `<div class="card tech ${owned ? 'owned' : avail ? '' : 'unavailable'}">
        <div class="card-icon">${t.icon}</div>
        <div class="card-body">
          <div class="card-title">${t.name} ${owned ? '<span class="done">✓</span>' : ''}</div>
          <div class="card-desc">${t.desc}</div>
          ${t.req.length ? `<div class="card-req">Requires: ${reqs}</div>` : ''}
        </div>
        ${owned ? '' : `<button class="buy-btn ${avail ? '' : 'disabled'}" data-action="tech" data-id="${t.id}" data-cost="${t.cost}" data-cur="research">
          ${this.costSpan(t.cost, '🧪', 'research')}</button>`}
      </div>`;
    }).join('');
    return `<div class="zone-header"><h2>🧪 Research <small>${Object.keys(Game.state.techs).length}/${DATA.techs.length} technologies</small></h2>
      <p class="blurb">Build Research Outposts and laboratories to generate 🧪 Research. Science is the only light down here.</p></div>
      <div class="cards">${cards}</div>`;
  },

  /* ----- Bestiary tab ----- */
  renderCreatures() {
    const s = Game.state;
    let html = `<div class="zone-header"><h2>🐙 Bestiary
      <small>${DATA.creatures.filter(c => Game.creatureState(c.id) === 2).length}/${DATA.creatures.length} domesticated</small></h2>
      <p class="blurb">Study creatures with 🧪 Research, then domesticate them with ⚪ Pearls for permanent bonuses. Some of them are even real.</p></div>`;

    DATA.zones.filter(z => Game.zoneUnlocked(z.id)).forEach(z => {
      const list = DATA.creatures.filter(c => c.zone === z.id).map(c => {
        const st = Game.creatureState(c.id);
        const eff = this.effectText(c.effect);
        if (st === 0) {
          return `<div class="card creature unknown">
            <div class="card-icon mystery">❓</div>
            <div class="card-body">
              <div class="card-title">Unknown lifeform</div>
              <div class="card-desc">Something moves in the ${z.name.toLowerCase()}…</div>
            </div>
            <button class="buy-btn" data-action="study" data-id="${c.id}" data-cost="${c.study}" data-cur="research">
              Study<br>${this.costSpan(c.study, '🧪', 'research')}</button>
          </div>`;
        }
        return `<div class="card creature ${st === 2 ? 'domesticated' : ''}">
          <div class="card-icon">${c.icon}</div>
          <div class="card-body">
            <div class="card-title">${c.name}
              <span class="tag ${c.real ? 'real' : 'myth'}">${c.real ? 'documented' : 'anomalous'}</span></div>
            <div class="card-desc">${c.desc}</div>
            <div class="card-prod">${eff}${st === 2 ? ' — active' : ''}</div>
          </div>
          ${st === 2 ? '<div class="done big">✓</div>'
            : `<button class="buy-btn" data-action="domesticate" data-id="${c.id}" data-cost="${c.dom}" data-cur="pearls">
                Domesticate<br>${this.costSpan(c.dom, '⚪', 'pearls')}</button>`}
        </div>`;
      }).join('');
      html += `<h3 class="sect">${z.icon} ${z.name}</h3><div class="cards">${list}</div>`;
    });
    return html;
  },

  effectText(e) {
    const symb = Game.tech('symbiosis') ? 1.5 : 1;
    const pct = m => `+${Math.round((1 + (m - 1) * symb - 1) * 100)}%`;
    switch (e.type) {
      case 'global':   return `${pct(e.mult)} all production`;
      case 'zone':     return `${pct(e.mult)} ${DATA.zoneById[e.zone].name} production`;
      case 'click':    return `${pct(e.mult)} click power`;
      case 'pearls':   return `${pct(e.mult)} pearl gain`;
      case 'research': return `${pct(e.mult)} research`;
      case 'cost':     return `−${Math.round((1 - (1 - (1 - e.mult) * symb)) * 100)}% building costs`;
    }
    return '';
  },

  /* ----- Expeditions tab ----- */
  renderExpeditions() {
    const s = Game.state;
    let html = `<div class="zone-header"><h2>⚓ Expeditions
      <small>${DATA.wrecks.filter(w => s.wrecks[w.id] === 2).length}/${DATA.wrecks.length} sites explored</small></h2>
      <p class="blurb">Send salvage crews to wrecks and stranger things. Each grants 🏺 Relics, ⚪ Pearls, and a permanent production bonus.</p></div>`;

    if (s.expedition) {
      const w = DATA.wreckById[s.expedition.wreck];
      html += `<div class="exp-active">
        <div>⏳ Crews exploring <b>${w.name}</b> — <span id="exp-time"></span></div>
        <div class="bar"><div class="bar-fill" id="exp-bar"></div></div>
      </div>`;
    }

    DATA.zones.filter(z => Game.zoneUnlocked(z.id)).forEach(z => {
      const list = DATA.wrecks.filter(w => w.zone === z.id).map(w => {
        const done = s.wrecks[w.id] === 2;
        const busy = !!s.expedition;
        const relics = w.relics * (s.essenceUpgrades.charts ? 2 : 1);
        const dur = Game.expeditionDur(w) / 1000;
        return `<div class="card wreck ${done ? 'explored' : ''}">
          <div class="card-icon">${done ? '🏴‍☠️' : '🚢'}</div>
          <div class="card-body">
            <div class="card-title">${w.name}
              <span class="tag ${w.real ? 'real' : 'myth'}">${w.real ? 'historical' : 'legend'}</span>
              <span class="depth-tag">${w.depth}</span></div>
            ${done ? `<div class="card-desc lore">${w.lore}</div>`
                   : `<div class="card-desc">Rewards: 🏺 ${relics} · ⚪ ${Game.fmt(w.pearls)} · +${Math.round(w.bonus * 100)}% production. Duration: ${Game.fmtTime(dur)}.</div>`}
          </div>
          ${done ? '<div class="done big">✓</div>'
            : `<button class="buy-btn ${busy ? 'disabled' : ''}" data-action="expedition" data-id="${w.id}" data-cost="${w.cost}" data-cur="bubbles">
                ${busy ? 'Crews busy' : 'Explore'}<br>${this.costSpan(w.cost, '🫧', 'bubbles')}</button>`}
        </div>`;
      }).join('');
      html += `<h3 class="sect">${z.icon} ${z.name}</h3><div class="cards">${list}</div>`;
    });

    // artifacts
    const arts = DATA.artifacts.map(a => {
      const owned = s.artifacts[a.id];
      return `<div class="card artifact ${owned ? 'owned' : ''}">
        <div class="card-icon">${a.icon}</div>
        <div class="card-body">
          <div class="card-title">${a.name} ${owned ? '<span class="done">✓</span>' : ''}</div>
          <div class="card-desc">${a.desc}</div>
        </div>
        ${owned ? '' : `<button class="buy-btn" data-action="artifact" data-id="${a.id}" data-cost="${a.cost}" data-cur="relics">
          ${this.costSpan(a.cost, '🏺', 'relics')}</button>`}
      </div>`;
    }).join('');
    html += `<h3 class="sect">🏺 Recovered Artifacts</h3><div class="cards">${arts}</div>`;
    return html;
  },

  /* ----- Abyss (prestige) tab ----- */
  renderAbyss() {
    const s = Game.state;
    const gain = Game.essenceGain();
    const ups = DATA.essenceUpgrades.map(e => {
      const owned = s.essenceUpgrades[e.id];
      return `<div class="card essence ${owned ? 'owned' : ''}">
        <div class="card-icon">${e.icon}</div>
        <div class="card-body">
          <div class="card-title">${e.name} ${owned ? '<span class="done">✓</span>' : ''}</div>
          <div class="card-desc">${e.desc}</div>
        </div>
        ${owned ? '' : `<button class="buy-btn" data-action="essenceUp" data-id="${e.id}" data-cost="${e.cost}" data-cur="essence">
          ${this.costSpan(e.cost, '🔮', 'essence')}</button>`}
      </div>`;
    }).join('');

    return `<div class="zone-header"><h2>🔮 The Abyss <small>${s.prestiges} rebirth${s.prestiges === 1 ? '' : 's'}</small></h2>
      <p class="blurb">Let the trench take everything back. In exchange: <b>Essence</b> — each grants <b>+3% to all production, forever</b>.
      Discovered creatures, artifacts and Essence upgrades survive the rebirth.</p></div>
      <div class="prestige-box">
        <div class="prestige-stat">Current Essence: <b>🔮 ${Game.fmt(s.essence)}</b> <small>(+${Math.round(s.essence * 3)}% production)</small></div>
        <div class="prestige-stat">Lifetime bubbles this run: <b>🫧 ${Game.fmt(s.lifetimeBubbles)}</b></div>
        <div class="prestige-stat">Rebirth now for: <b class="${gain >= 1 ? 'glow-text' : ''}">🔮 ${Game.fmt(gain)} Essence</b></div>
        <button class="prestige-btn ${gain >= 1 ? '' : 'disabled'}" data-action="prestige">🌀 Abyssal Rebirth</button>
        <small class="hint">Essence scales with lifetime bubbles — first Essence at ~500B lifetime.</small>
      </div>
      <h3 class="sect">🔮 Essence Upgrades</h3><div class="cards">${ups}</div>`;
  },

  /* ---------- frequent light updates ---------- */
  update() {
    const s = Game.state, c = Game.calc;

    // currencies
    const show = {
      bubbles: true,
      pearls: s.lifetimePearls > 0,
      research: s.research > 0 || c.rps > 0 || Object.keys(s.techs).length > 0,
      relics: s.relics > 0 || Game.tech('salvage'),
      essence: s.essence > 0 || s.prestiges > 0
    };
    const rates = { bubbles: c.bps, pearls: c.pps, research: c.rps };
    document.getElementById('currencies').innerHTML = DATA.currencies.filter(cu => show[cu.id]).map(cu => `
      <div class="currency" title="${cu.name}">
        <span class="cur-icon">${cu.icon}</span>
        <span class="cur-val">${Game.fmt(s[cu.id])}</span>
        ${rates[cu.id] ? `<span class="cur-rate">+${Game.fmt(rates[cu.id])}/s</span>` : ''}
      </div>`).join('');

    // depth meter
    const deepest = Game.deepestZone();
    document.getElementById('depth-meter').textContent = `⚓ ${deepest.depthM.toLocaleString()} m · ${deepest.name}`;

    // click info + stats
    document.getElementById('click-info').innerHTML =
      `<b>+${Game.fmt(Game.clickGain())}</b> 🫧 per harvest${Game.tech('autoharvest') ? ' <small>(auto ×1/s)</small>' : ''}`;
    const domCount = DATA.creatures.filter(cr => s.creatures[cr.id] === 2).length;
    document.getElementById('stats').innerHTML = `
      <div class="stat"><span>Production</span><b>${Game.fmt(c.bps)} 🫧/s</b></div>
      ${c.pps ? `<div class="stat"><span>Pearls</span><b>${Game.fmt(c.pps)} ⚪/s</b></div>` : ''}
      ${c.rps ? `<div class="stat"><span>Research</span><b>${Game.fmt(c.rps)} 🧪/s</b></div>` : ''}
      <div class="stat"><span>Lifetime bubbles</span><b>${Game.fmt(s.lifetimeBubbles)}</b></div>
      <div class="stat"><span>Total clicks</span><b>${Game.fmt(s.totalClicks)}</b></div>
      ${domCount ? `<div class="stat"><span>Creatures tamed</span><b>${domCount}</b></div>` : ''}
      ${s.prestiges ? `<div class="stat"><span>Rebirths</span><b>${s.prestiges}</b></div>` : ''}
      ${s.essence ? `<div class="stat"><span>Essence bonus</span><b>+${Math.round(s.essence * 3)}%</b></div>` : ''}`;

    // affordability on visible buy buttons
    document.querySelectorAll('#tab-content [data-cost]').forEach(btn => {
      const cost = parseFloat(btn.dataset.cost);
      const cur = btn.dataset.cur || 'bubbles';
      const ok = s[cur] >= cost;
      btn.classList.toggle('cant-afford', !ok && !btn.classList.contains('disabled'));
      const span = btn.querySelector('.cost');
      if (span) { span.classList.toggle('ok', ok); span.classList.toggle('no', !ok); }
    });

    // expedition progress
    if (s.expedition) {
      const w = DATA.wreckById[s.expedition.wreck];
      const total = Game.expeditionDur(w);
      const left = s.expedition.endsAt - Date.now();
      const bar = document.getElementById('exp-bar');
      const time = document.getElementById('exp-time');
      if (bar) bar.style.width = `${Math.min(100, 100 * (1 - left / total))}%`;
      if (time) time.textContent = Game.fmtTime(left / 1000) + ' remaining';
    }
  }
};
