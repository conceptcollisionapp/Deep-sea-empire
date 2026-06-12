/* ============================================================
   DEEP SEA EMPIRE — core engine
   State, economy recompute, tick, actions, prestige, save/load
   ============================================================ */
'use strict';

const SAVE_KEY = 'dse_save_v1';

const Game = {
  state: null,
  calc: null,      // derived numbers, rebuilt by recompute()
  dirty: true,     // UI structure needs rebuild

  /* ---------- state ---------- */
  defaultState() {
    return {
      version: 1,
      bubbles: 0, pearls: 0, research: 0, relics: 0, essence: 0,
      lifetimeBubbles: 0, lifetimePearls: 0, totalClicks: 0, prestiges: 0,
      buildings: {},          // id -> count
      upgrades: {},           // id -> true
      techs: {},              // id -> true
      creatures: {},          // id -> 0|1|2
      wrecks: {},             // id -> 0|2
      artifacts: {},          // id -> true
      essenceUpgrades: {},    // id -> true
      zones: { sunlight: true },
      expedition: null,       // { wreck, endsAt }
      selectedZone: 'sunlight',
      buyAmount: 1,           // 1 | 10 | 25 | 'max'
      muted: false,
      lastSeen: Date.now()
    };
  },

  has(map, id) { return !!this.state[map][id]; },
  tech(id)     { return !!this.state.techs[id]; },

  /* ---------- number formatting ---------- */
  SUFFIXES: ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'],
  fmt(n) {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + this.fmt(-n);
    if (n < 1000) {
      if (n === 0) return '0';
      if (n < 10 && n % 1 !== 0) return n.toFixed(2).replace(/\.?0+$/, '');
      if (n < 100 && n % 1 !== 0) return n.toFixed(1).replace(/\.0$/, '');
      return String(Math.floor(n));
    }
    const tier = Math.floor(Math.log10(n) / 3);
    if (tier >= this.SUFFIXES.length) return n.toExponential(2).replace('+', '');
    const v = n / Math.pow(10, tier * 3);
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + this.SUFFIXES[tier];
  },
  fmtTime(s) {
    s = Math.max(0, Math.ceil(s));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (h) return `${h}h ${m}m`;
    if (m) return `${m}m ${sec}s`;
    return `${sec}s`;
  },

  /* ---------- economy ---------- */
  recompute() {
    const s = this.state;
    const c = {
      globalMult: 1,                     // applies to all production
      zoneMult: {},                      // zone -> extra bubble mult
      buildingMult: {},                  // building -> mult from tier upgrades
      pearlMult: 1, researchMult: 1,
      clickMult: 1, clickBpsPct: 0,
      costMult: 1,
      bps: 0, pps: 0, rps: 0,
      clickPower: 1,
      offlineRate: 0.5, offlineCap: 8 * 3600,
      essenceMult: 1
    };
    DATA.zones.forEach(z => c.zoneMult[z.id] = 1);

    // Techs
    if (this.tech('filtration')) c.globalMult *= 1.25;
    if (this.tech('thermal'))    c.globalMult *= 1.5;
    if (this.tech('whisper'))    c.globalMult *= 3;
    if (this.tech('hydraulics')) c.clickMult *= 3;
    if (this.tech('resonance'))  c.clickBpsPct = 0.01;
    if (this.tech('pearlcraft')) c.pearlMult *= 2;
    if (this.tech('cryo')) { c.offlineRate = 1; c.offlineCap = 24 * 3600; }

    // Click upgrades
    DATA.clickUpgrades.forEach(u => { if (s.upgrades[u.id]) c.clickMult *= u.mult; });

    // Pearl upgrades
    if (s.upgrades.irid)      c.globalMult *= 1.10;
    if (s.upgrades.siren)     c.clickMult  *= 2;
    if (s.upgrades.moonpool)  c.globalMult *= 1.25;
    if (s.upgrades.nacre)     { c.zoneMult.sunlight *= 2; c.zoneMult.twilight *= 2; }
    if (s.upgrades.abyssglow) { c.zoneMult.midnight *= 2; c.zoneMult.abyssal  *= 2; }
    if (s.upgrades.hadalchant)  c.zoneMult.hadal    *= 3;

    // Building tier upgrades
    DATA.buildingUpgrades.forEach(u => {
      if (s.upgrades[u.id]) c.buildingMult[u.building] = (c.buildingMult[u.building] || 1) * u.mult;
    });

    // Artifacts
    if (s.artifacts.bell)      c.globalMult   *= 1.15;
    if (s.artifacts.astrolabe) c.researchMult *= 1.5;
    if (s.artifacts.crown)     c.clickMult    *= 5;
    if (s.artifacts.idol)      c.pearlMult    *= 3;
    if (s.artifacts.starchart) c.essenceMult  *= 1.5;
    if (s.artifacts.heart)     c.globalMult   *= 2;

    // Wreck bonuses (permanent while explored)
    DATA.wrecks.forEach(w => { if (s.wrecks[w.id] === 2) c.globalMult *= 1 + w.bonus; });

    // Creatures (domesticated)
    const symb = this.tech('symbiosis') ? 1.5 : 1; // bonuses 50% stronger
    const boost = m => 1 + (m - 1) * symb;
    DATA.creatures.forEach(cr => {
      if (s.creatures[cr.id] !== 2) return;
      const e = cr.effect;
      if (e.type === 'global')   c.globalMult *= boost(e.mult);
      if (e.type === 'zone')     c.zoneMult[e.zone] *= boost(e.mult);
      if (e.type === 'click')    c.clickMult *= boost(e.mult);
      if (e.type === 'pearls')   c.pearlMult *= boost(e.mult);
      if (e.type === 'research') c.researchMult *= boost(e.mult);
      if (e.type === 'cost')     c.costMult *= 1 - (1 - e.mult) * symb;
    });

    // Essence: passive +3% per essence, plus upgrades
    c.globalMult *= 1 + 0.03 * s.essence;
    if (s.essenceUpgrades.glow)     c.globalMult *= 1.3;
    if (s.essenceUpgrades.levheart) c.globalMult *= 3;
    if (s.essenceUpgrades.dream)    c.researchMult *= 3;

    // Production from buildings
    DATA.buildings.forEach(b => {
      const n = s.buildings[b.id] || 0;
      if (!n) return;
      const m = (c.buildingMult[b.id] || 1) * c.globalMult;
      if (b.prod.b) c.bps += b.prod.b * n * m * c.zoneMult[b.zone];
      if (b.prod.p) c.pps += b.prod.p * n * m * c.pearlMult;
      if (b.prod.r) c.rps += b.prod.r * n * m * c.researchMult;
    });

    c.clickPower = 1 * c.clickMult;
    this.calc = c;
    return c;
  },

  clickGain() {
    return this.calc.clickPower + this.calc.clickBpsPct * this.calc.bps;
  },

  /* ---------- tick ---------- */
  tick(dt) {
    const s = this.state, c = this.calc;
    this.gain(c.bps * dt, c.pps * dt, c.rps * dt);

    // Auto-harvester drones: 1 click/sec
    if (this.tech('autoharvest')) {
      s.bubbles += this.clickGain() * dt;
      s.lifetimeBubbles += this.clickGain() * dt;
    }

    // Expedition completion
    if (s.expedition && Date.now() >= s.expedition.endsAt) this.completeExpedition();
  },

  gain(b, p, r) {
    const s = this.state;
    s.bubbles += b; s.lifetimeBubbles += b;
    s.pearls += p;  s.lifetimePearls += p;
    s.research += r;
  },

  /* ---------- clicking ---------- */
  clickHarvest() {
    const g = this.clickGain();
    this.state.bubbles += g;
    this.state.lifetimeBubbles += g;
    this.state.totalClicks++;
    return g;
  },

  /* ---------- buildings ---------- */
  buildingCost(id, n = 1) {
    const b = DATA.buildingById[id];
    const owned = this.state.buildings[id] || 0;
    const g = DATA.COST_GROWTH;
    // total geometric cost for n purchases starting at `owned`
    return b.cost * Math.pow(g, owned) * (Math.pow(g, n) - 1) / (g - 1) * this.calc.costMult;
  },
  maxAffordable(id) {
    const b = DATA.buildingById[id];
    const owned = this.state.buildings[id] || 0;
    const g = DATA.COST_GROWTH;
    const base = b.cost * Math.pow(g, owned) * this.calc.costMult;
    const n = Math.floor(Math.log(this.state.bubbles * (g - 1) / base + 1) / Math.log(g));
    return Math.max(0, n);
  },
  buyCount(id) {
    return this.state.buyAmount === 'max' ? Math.max(1, this.maxAffordable(id)) : this.state.buyAmount;
  },
  buyBuilding(id) {
    const n = this.buyCount(id);
    const cost = this.buildingCost(id, n);
    if (this.state.bubbles < cost) return false;
    this.state.bubbles -= cost;
    this.state.buildings[id] = (this.state.buildings[id] || 0) + n;
    this.recompute(); this.dirty = true;
    return true;
  },

  /* ---------- zones ---------- */
  zoneUnlocked(id) { return !!this.state.zones[id]; },
  canUnlockZone(z) {
    return !this.zoneUnlocked(z.id) && (!z.tech || this.tech(z.tech)) && this.state.bubbles >= z.unlockCost;
  },
  unlockZone(id) {
    const z = DATA.zoneById[id];
    if (!this.canUnlockZone(z)) return false;
    this.state.bubbles -= z.unlockCost;
    this.state.zones[id] = true;
    this.state.selectedZone = id;
    this.recompute(); this.dirty = true;
    UI.toast(`${z.icon} Descended to the <b>${z.name}</b> (${z.depth})`, 'zone');
    FX.setZone(id);
    Sound.chime();
    return true;
  },
  deepestZone() {
    let deepest = DATA.zones[0];
    DATA.zones.forEach(z => { if (this.zoneUnlocked(z.id)) deepest = z; });
    return deepest;
  },

  /* ---------- upgrades ---------- */
  upgradeCurrency(u) { return DATA.pearlUpgrades.some(p => p.id === u.id) ? 'pearls' : 'bubbles'; },
  upgradeVisible(u) {
    const s = this.state;
    if (s.upgrades[u.id]) return false;
    if (u.building) return (s.buildings[u.building] || 0) >= u.need;
    if (this.upgradeCurrency(u) === 'pearls') return s.lifetimePearls >= u.cost * 0.1;
    return s.lifetimeBubbles >= u.cost * 0.4;
  },
  buyUpgrade(id) {
    const u = DATA.upgradeById[id];
    const cur = this.upgradeCurrency(u);
    if (this.state.upgrades[id] || this.state[cur] < u.cost) return false;
    if (u.building && (this.state.buildings[u.building] || 0) < u.need) return false;
    this.state[cur] -= u.cost;
    this.state.upgrades[id] = true;
    this.recompute(); this.dirty = true;
    Sound.buy();
    return true;
  },

  /* ---------- tech ---------- */
  techAvailable(t) {
    return !this.tech(t.id) && t.req.every(r => this.tech(r));
  },
  researchTech(id) {
    const t = DATA.techById[id];
    if (!this.techAvailable(t) || this.state.research < t.cost) return false;
    this.state.research -= t.cost;
    this.state.techs[id] = true;
    this.recompute(); this.dirty = true;
    UI.toast(`${t.icon} Researched <b>${t.name}</b>`, 'tech');
    Sound.chime();
    return true;
  },

  /* ---------- creatures ---------- */
  creatureState(id) { return this.state.creatures[id] || 0; },
  studyCreature(id) {
    const cr = DATA.creatureById[id];
    if (this.creatureState(id) !== 0 || this.state.research < cr.study) return false;
    this.state.research -= cr.study;
    this.state.creatures[id] = 1;
    this.dirty = true;
    UI.toast(`${cr.icon} Discovered the <b>${cr.name}</b>${cr.real ? '' : ' …which should not exist'}`, 'creature');
    Sound.chime();
    return true;
  },
  domesticateCreature(id) {
    const cr = DATA.creatureById[id];
    if (this.creatureState(id) !== 1 || this.state.pearls < cr.dom) return false;
    this.state.pearls -= cr.dom;
    this.state.creatures[id] = 2;
    this.recompute(); this.dirty = true;
    UI.toast(`${cr.icon} <b>${cr.name}</b> joined your empire!`, 'creature');
    Sound.chime();
    return true;
  },

  /* ---------- expeditions ---------- */
  expeditionDur(w) { return w.dur * (this.state.essenceUpgrades.charts ? 0.5 : 1) * 1000; },
  startExpedition(id) {
    const w = DATA.wreckById[id];
    const s = this.state;
    if (s.expedition || s.wrecks[id] === 2 || !this.zoneUnlocked(w.zone) || s.bubbles < w.cost) return false;
    s.bubbles -= w.cost;
    s.expedition = { wreck: id, endsAt: Date.now() + this.expeditionDur(w) };
    this.dirty = true;
    UI.toast(`⚓ Expedition launched to <b>${w.name}</b>`, 'wreck');
    return true;
  },
  completeExpedition() {
    const s = this.state;
    const w = DATA.wreckById[s.expedition.wreck];
    const relics = w.relics * (s.essenceUpgrades.charts ? 2 : 1);
    s.relics += relics;
    s.pearls += w.pearls; s.lifetimePearls += w.pearls;
    s.wrecks[w.id] = 2;
    s.expedition = null;
    this.recompute(); this.dirty = true;
    UI.toast(`🏺 Explored <b>${w.name}</b>! +${relics} relics, +${this.fmt(w.pearls)} pearls<br><i class="lore">${w.lore}</i>`, 'wreck', 12000);
    Sound.chime();
  },
  buyArtifact(id) {
    const a = DATA.artifactById[id];
    if (this.state.artifacts[id] || this.state.relics < a.cost) return false;
    this.state.relics -= a.cost;
    this.state.artifacts[id] = true;
    this.recompute(); this.dirty = true;
    UI.toast(`${a.icon} Recovered artifact: <b>${a.name}</b>`, 'wreck');
    Sound.chime();
    return true;
  },

  /* ---------- prestige ---------- */
  prestigeUnlocked() { return this.tech('attunement') || this.state.prestiges > 0; },
  essenceGain() {
    const base = Math.pow(this.state.lifetimeBubbles / 5e11, 0.55);
    return Math.floor(base * this.calc.essenceMult);
  },
  prestige() {
    const gain = this.essenceGain();
    if (!this.prestigeUnlocked() || gain < 1) return false;
    const s = this.state;
    const keep = {
      essence: s.essence + gain,
      essenceUpgrades: s.essenceUpgrades,
      artifacts: s.artifacts,
      creatures: s.creatures,          // discoveries are forever
      prestiges: s.prestiges + 1,
      totalClicks: s.totalClicks,
      muted: s.muted,
      pearls: s.essenceUpgrades.hoard ? s.pearls : 0,
      lifetimePearls: s.essenceUpgrades.hoard ? s.lifetimePearls : 0,
      techs: s.essenceUpgrades.memory ? s.techs : {},
      relics: s.relics                 // unspent relics persist; wrecks reset for re-exploration
    };
    this.state = Object.assign(this.defaultState(), keep);
    if (this.state.essenceUpgrades.tide) {
      this.state.bubbles = 1e5;
      this.state.lifetimeBubbles = 1e5;
    }
    this.recompute(); this.dirty = true;
    UI.toast(`🔮 <b>Abyssal Rebirth!</b> +${gain} Essence. The sea remembers you.`, 'prestige', 9000);
    FX.setZone('sunlight');
    Sound.chime();
    this.save();
    return true;
  },
  buyEssenceUpgrade(id) {
    const e = DATA.essenceUpgradeById[id];
    if (this.state.essenceUpgrades[id] || this.state.essence < e.cost) return false;
    this.state.essence -= e.cost;
    this.state.essenceUpgrades[id] = true;
    this.recompute(); this.dirty = true;
    Sound.buy();
    return true;
  },

  /* ---------- save / load ---------- */
  save() {
    this.state.lastSeen = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) { /* storage unavailable */ }
  },
  load() {
    let loaded = null;
    try { loaded = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* corrupt save */ }
    this.state = Object.assign(this.defaultState(), loaded || {});
    this.recompute();
    // Offline progress
    if (loaded && loaded.lastSeen) {
      const c = this.calc;
      const dt = Math.min(Math.max(0, (Date.now() - loaded.lastSeen) / 1000), c.offlineCap);
      if (dt > 60 && (c.bps || c.pps || c.rps)) {
        const r = c.offlineRate;
        this.gain(c.bps * dt * r, c.pps * dt * r, c.rps * dt * r);
        setTimeout(() => UI.toast(
          `🌙 While you were away (${this.fmtTime(dt)}): +${this.fmt(c.bps * dt * r)} 🫧` +
          (c.pps ? `, +${this.fmt(c.pps * dt * r)} ⚪` : '') +
          (c.rps ? `, +${this.fmt(c.rps * dt * r)} 🧪` : ''), 'zone', 9000), 600);
      }
    }
  },
  hardReset() {
    localStorage.removeItem(SAVE_KEY);
    this.state = this.defaultState();
    this.recompute(); this.dirty = true;
    FX.setZone('sunlight');
  }
};

/* ---------- tiny synth for satisfying feedback ---------- */
const Sound = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ }
    }
    return this.ctx;
  },
  play(freq, dur, type = 'sine', vol = 0.08) {
    if (Game.state.muted || !this.ensure()) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  },
  click() { this.play(280 + Math.random() * 120, 0.12, 'sine', 0.05); },
  buy()   { this.play(440, 0.15, 'triangle', 0.06); this.play(660, 0.2, 'sine', 0.04); },
  chime() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.play(f, 0.4, 'sine', 0.05), i * 90));
  }
};
