/* ============================================================
   DEEP SEA EMPIRE — atmosphere
   Animated ocean: depth gradient, light rays, bubbles, marine
   snow, bioluminescent motes, drifting creature silhouettes
   ============================================================ */
'use strict';

const FX = {
  canvas: null, ctx: null, w: 0, h: 0,
  bubbles: [], snow: [], motes: [], fish: [],
  cur: null, target: null,   // palettes for smooth zone transitions
  lerpT: 1,

  init() {
    this.canvas = document.getElementById('ocean');
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());

    const z = DATA.zoneById[Game.state.selectedZone] || DATA.zones[0];
    this.cur = Object.assign({}, z.palette);
    this.target = Object.assign({}, z.palette);

    for (let i = 0; i < 40; i++) this.bubbles.push(this.newBubble(true));
    for (let i = 0; i < 90; i++) this.snow.push(this.newSnow(true));
    for (let i = 0; i < 26; i++) this.motes.push(this.newMote());

    requestAnimationFrame(t => this.frame(t));
  },

  resize() {
    this.w = this.canvas.width = window.innerWidth;
    this.h = this.canvas.height = window.innerHeight;
  },

  setZone(id) {
    const z = DATA.zoneById[id];
    if (!z) return;
    // freeze mid-transition palette so a new target never snaps backwards
    if (this.cur && this.target && this.lerpT < 1) {
      const k = this.lerpT;
      this.cur = {
        top: this.mix(this.cur.top, this.target.top, k),
        bottom: this.mix(this.cur.bottom, this.target.bottom, k),
        rays: this.cur.rays + (this.target.rays - this.cur.rays) * k,
        snow: this.cur.snow + (this.target.snow - this.cur.snow) * k,
        glow: this.cur.glow + (this.target.glow - this.cur.glow) * k
      };
    }
    this.target = Object.assign({}, z.palette);
    this.lerpT = 0;
  },

  /* ---- particle factories ---- */
  newBubble(anywhere) {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : this.h + 10,
      r: 1 + Math.random() * 4,
      vy: 18 + Math.random() * 40,
      wob: Math.random() * Math.PI * 2,
      wobSpd: 0.5 + Math.random() * 2
    };
  },
  newSnow(anywhere) {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -5,
      r: 0.4 + Math.random() * 1.4,
      vy: 6 + Math.random() * 14,
      vx: -4 + Math.random() * 8
    };
  },
  newMote() {
    return {
      x: Math.random() * this.w, y: Math.random() * this.h,
      r: 1 + Math.random() * 2.2,
      ph: Math.random() * Math.PI * 2,
      spd: 0.3 + Math.random() * 0.8,
      hue: Math.random() < 0.7 ? 185 + Math.random() * 40 : 280 + Math.random() * 40
    };
  },
  newFish() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const big = Math.random() < 0.12;
    return {
      x: dir === 1 ? -80 : this.w + 80,
      y: this.h * (0.15 + Math.random() * 0.7),
      vx: dir * (big ? 12 : 25 + Math.random() * 35),
      len: big ? 120 + Math.random() * 160 : 18 + Math.random() * 30,
      wob: Math.random() * Math.PI * 2,
      big
    };
  },

  /* ---- color helpers (hex in, hex out — mix results stay mixable) ---- */
  hex2rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },
  mix(a, b, t) {
    const A = this.hex2rgb(a), B = this.hex2rgb(b);
    const n = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return '#' + ((1 << 24) | (n[0] << 16) | (n[1] << 8) | n[2]).toString(16).slice(1);
  },

  last: 0,
  frame(t) {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016);
    this.last = t;
    const ctx = this.ctx, w = this.w, h = this.h;

    // ease palette toward target
    if (this.lerpT < 1) this.lerpT = Math.min(1, this.lerpT + dt * 0.5);
    const k = this.lerpT;
    const top = this.mix(this.cur.top, this.target.top, k);
    const bot = this.mix(this.cur.bottom, this.target.bottom, k);
    const rays = this.cur.rays + (this.target.rays - this.cur.rays) * k;
    const snowD = this.cur.snow + (this.target.snow - this.cur.snow) * k;
    const glow = this.cur.glow + (this.target.glow - this.cur.glow) * k;
    if (k >= 1) this.cur = Object.assign({}, this.target);

    // depth gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // god rays
    if (rays > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2) + Math.sin(t / 4000 + i * 1.7) * 60;
        const g = ctx.createLinearGradient(x, 0, x + 60, h);
        g.addColorStop(0, `rgba(180,230,255,${rays * 0.16})`);
        g.addColorStop(1, 'rgba(180,230,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 30, 0); ctx.lineTo(x + 90, 0);
        ctx.lineTo(x + 280, h); ctx.lineTo(x - 160, h);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // fish silhouettes
    if (Math.random() < dt * 0.25 && this.fish.length < 7) this.fish.push(this.newFish());
    ctx.save();
    this.fish.forEach(f => {
      f.x += f.vx * dt;
      f.wob += dt * 4;
      const y = f.y + Math.sin(f.wob) * 4;
      const dir = Math.sign(f.vx);
      ctx.fillStyle = f.big ? 'rgba(0,5,15,0.35)' : 'rgba(2,12,28,0.45)';
      ctx.beginPath();
      ctx.ellipse(f.x, y, f.len / 2, f.len / 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // tail
      ctx.beginPath();
      ctx.moveTo(f.x - dir * f.len / 2, y);
      ctx.lineTo(f.x - dir * (f.len / 2 + f.len / 3.5), y - f.len / 6);
      ctx.lineTo(f.x - dir * (f.len / 2 + f.len / 3.5), y + f.len / 6);
      ctx.closePath(); ctx.fill();
    });
    this.fish = this.fish.filter(f => f.x > -300 && f.x < w + 300);
    ctx.restore();

    // marine snow
    if (snowD > 0.02) {
      ctx.fillStyle = 'rgba(220,235,245,0.45)';
      const count = Math.floor(this.snow.length * snowD);
      for (let i = 0; i < count; i++) {
        const p = this.snow[i];
        p.y += p.vy * dt; p.x += p.vx * dt;
        if (p.y > h + 5) Object.assign(p, this.newSnow(false));
        ctx.globalAlpha = 0.25 + (p.r / 1.8) * 0.35;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // bioluminescent motes
    if (glow > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this.motes.forEach(m => {
        m.ph += dt * m.spd;
        m.x += Math.sin(m.ph * 0.6) * 8 * dt;
        m.y += Math.cos(m.ph * 0.4) * 6 * dt;
        const a = (0.3 + 0.7 * Math.abs(Math.sin(m.ph))) * glow * 0.6;
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 6);
        g.addColorStop(0, `hsla(${m.hue},100%,70%,${a})`);
        g.addColorStop(1, `hsla(${m.hue},100%,70%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // rising bubbles
    ctx.strokeStyle = 'rgba(200,235,255,0.35)';
    ctx.lineWidth = 1;
    this.bubbles.forEach(b => {
      b.y -= b.vy * dt;
      b.wob += b.wobSpd * dt;
      b.x += Math.sin(b.wob) * 12 * dt;
      if (b.y < -10) Object.assign(b, this.newBubble(false));
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    });

    requestAnimationFrame(tt => this.frame(tt));
  },

  /* burst of bubbles at click point (DOM coordinates) */
  burst(x, y) {
    for (let i = 0; i < 6; i++) {
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 20,
        r: 1.5 + Math.random() * 3,
        vy: 50 + Math.random() * 60,
        wob: Math.random() * Math.PI * 2,
        wobSpd: 2 + Math.random() * 3
      });
    }
    if (this.bubbles.length > 120) this.bubbles.splice(0, this.bubbles.length - 120);
  }
};
