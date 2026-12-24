// Telhados da Cidade Proibida: estado e física do que se move (só apresentação; a simulação nunca lê nada daqui).
// Gongo no pórtico, bandeira imperial ao vento, andorinhas, lascas de telha que escorregam pela água do telhado,
// poeira dourada, clarão do sol no supremo e o relógio do crepúsculo. Desenho em telhados.js.
// Ficha: docs/cenarios-update/fichas/telhados.md.
'use strict';

const TEL_GONG = { x: -580, y: -196, r: 64, beam: -318, posts: [-692, -468] }; // zona `gongo` em src/palco/telhados.js
const TEL_GONG_ZONE = [-660, -500];
const TEL_GONG_REACH = { dx: 110, y0: -330, y1: -50 };   // golpe com impacto aqui toca o gongo
const TEL_GONG_FLY = 500;                               // |vx| de um corpo arremessado que toca o gongo ao passar
const TEL_GONG_CD = 0.45;                               // s entre dois toques (a vista não engasga com rajada)
const TEL_GONG_DECAY = 0.42;                            // por segundo, energia do toque
const TEL_GONG_GRAV = 1500, TEL_GONG_LEN = 120, TEL_GONG_DAMP = 1.1;
const TEL_MAST = { x: 530, top: -452, flagTop: -440, flagH: 118, flagW: 210 }; // zona `mastro`
const TEL_WIND = 1;                                     // a bandeira aponta para a direita
const TEL_FLAG_SPEED = 2.4, TEL_GUST_DECAY = 1.6;
const TEL_BIRD_N = 16, TEL_BIRD_P = 0.2, TEL_BIRD_BACK = 6;  // s até o bando voltar a circular
const TEL_CHIP_CAP = 40, TEL_MOTE_N = 26, TEL_DUST_CAP = 40;
const TEL_SLOPE_END = 300;                              // y em que a lasca some, já perto da câmera
const TEL_KO_GONG = 1.4;
const TEL_MENU_DUSK = 0.3;                              // fora da luta (seleção, carrossel): começo do entardecer

const Tel = {
  G: null, frame: 0, time: 0,
  gong: null, flag: null, birds: [], chips: [], motes: [], dust: [], rings: [],
  flare: 0, dark: 0, scare: 0,

  reset() {
    const rr = rng(1407);
    this.G = null; this.frame = 0; this.time = 0;
    this.gong = { th: 0, om: 0, ring: 0, cd: 0, deep: 0 };
    this.flag = { ph: 0, gust: 0 };
    this.birds = Array.from({ length: TEL_BIRD_N }, (_, i) => telMakeBird(rr, i));
    this.chips = []; this.dust = []; this.rings = [];
    this.motes = Array.from({ length: TEL_MOTE_N }, () => ({ x: (rr() * 2 - 1) * 1000, y: -40 - rr() * 380, vx: 0, vy: 0, ph: rr() * TAU, s: 1.5 + rr() * 2.5 }));
    this.flare = 0; this.dark = 0; this.scare = 0;
  },
  ready() { if (!this.gong) this.reset(); },
  // relógio do crepúsculo: o mesmo k do Alvorada (rounds + cronômetro, suavizado), lido só na luta desta vista
  dusk(cam) {
    if (typeof Alvorada !== 'undefined' && typeof Alvorada.fixed === 'number') return clamp(Alvorada.fixed, 0, 1);
    const G = this.G;
    if (!G || !G.M || (cam && G.cam !== cam)) return TEL_MENU_DUSK;
    if (typeof Alvorada !== 'undefined') return Alvorada.smooth(G);
    return TEL_MENU_DUSK;
  },
};

function telMakeBird(rr, i) {
  const cx = (rr() * 2 - 1) * 900, cy = -560 - rr() * 260;
  return { cx, cy, rx: 160 + rr() * 260, ry: 40 + rr() * 70, w: (0.35 + rr() * 0.35) * (rr() < 0.5 ? -1 : 1), ph: rr() * TAU, flap: rr() * TAU, x: cx, y: cy, vx: 0, vy: 0, free: 0, i };
}

function telSound(name, vol, o) { if (typeof Sound !== 'undefined') Sound.sfx(name, vol, o); }

// ---------- gongo ----------
// power 0..1,5; deep = nocaute (o tom mais grave, toca de onde for o golpe)
function telStrikeGong(power, dir, deep) {
  const g = Tel.gong;
  if (g.cd > 0 && !deep) return false;
  g.cd = TEL_GONG_CD;
  g.ring = Math.min(1.6, Math.max(g.ring, power));
  g.deep = deep ? 1 : 0;
  g.om += (dir || 1) * (0.9 + power * 1.6);
  Tel.rings.push({ age: 0, life: 1.4 + power, power });
  if (Tel.rings.length > 6) Tel.rings.shift();
  for (let i = 0; i < 6 + power * 10; i++) telDust(TEL_GONG.x + (Math.random() - 0.5) * 220, TEL_GONG.beam + 6);
  telScare(TEL_GONG.x, power);
  Tel.flag.gust = Math.max(Tel.flag.gust, 0.6 * power);
  telSound('telGongo', clamp(0.45 + power * 0.4, 0.3, 1), { deep: !!deep });
  if (typeof Kairos !== 'undefined') {
    Kairos.wave(TEL_GONG.x, TEL_GONG.y, { amp: 14 + power * 18, r: 260 + power * 160, life: 0.8 });
    Kairos.light(TEL_GONG.x, TEL_GONG.y, [255, 206, 110], 360 + power * 200, 0.9, 0.5);
  }
  return true;
}

function telStepGong(dt, live) {
  const g = Tel.gong;
  g.cd = Math.max(0, g.cd - dt);
  if (live) {
    g.om += (-(TEL_GONG_GRAV / TEL_GONG_LEN) * Math.sin(g.th) - TEL_GONG_DAMP * g.om) * dt;
    g.th += g.om * dt;
  }
  g.ring = Math.max(0, g.ring - TEL_GONG_DECAY * dt * (g.deep ? 0.6 : 1));
  for (let i = Tel.rings.length - 1; i >= 0; i--) { Tel.rings[i].age += dt; if (Tel.rings[i].age >= Tel.rings[i].life) Tel.rings.splice(i, 1); }
}

function telGongHit(x, y) {
  return Math.abs(x - TEL_GONG.x) < TEL_GONG_REACH.dx && y > TEL_GONG_REACH.y0 && y < TEL_GONG_REACH.y1;
}

// corpo arremessado que atravessa a faixa do gongo também toca (só vista; a zona da simulação vem na F6)
function telFlyThrough(F) {
  for (const f of F) {
    if (Math.abs(f.vx) < TEL_GONG_FLY || f.y > -40 || f.y < -340) continue;
    if (f.x < TEL_GONG_ZONE[0] || f.x > TEL_GONG_ZONE[1]) continue;
    if (f.st !== 'juggle' && f.st !== 'hitstun' && f.st !== 'launch') continue;
    telStrikeGong(0.9, Math.sign(f.vx), false);
  }
}

// ---------- andorinhas ----------
function telScare(x, power) {
  Tel.scare = Math.max(Tel.scare, power);
  for (const b of Tel.birds) {
    if (b.free > 0 && power < 1) continue;
    const dx = b.x - x * TEL_BIRD_P || (b.i % 2 ? 1 : -1);
    b.free = TEL_BIRD_BACK * (0.7 + Math.random() * 0.6);
    b.vx = Math.sign(dx) * (260 + Math.random() * 380) * (0.6 + power * 0.5);
    b.vy = -(220 + Math.random() * 300) * (0.6 + power * 0.5);
  }
  if (power >= 0.6) telSound('telRevoada', clamp(power * 0.6, 0.2, 0.7));
}

function telStepBirds(dt) {
  for (const b of Tel.birds) {
    b.ph += b.w * dt; b.flap += dt * (b.free > 0 ? 22 : 9);
    const hx = b.cx + Math.cos(b.ph) * b.rx, hy = b.cy + Math.sin(b.ph) * b.ry;
    if (b.free > 0) {
      b.free -= dt;
      b.vy += 60 * dt; b.vx *= 1 - 0.3 * dt; b.vy *= 1 - 0.3 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
    } else {
      const k = 1 - Math.pow(0.25, dt);
      b.x += (hx - b.x) * k; b.y += (hy - b.y) * k;
    }
  }
  Tel.scare = Math.max(0, Tel.scare - dt * 0.4);
}

// ---------- lascas de telha e poeira ----------
function telChip(x, y, vx, vy) {
  if (Tel.chips.length >= TEL_CHIP_CAP) Tel.chips.shift();
  Tel.chips.push({ x, y, vx, vy, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 14, s: 0.7 + Math.random() * 0.6, slide: false, age: 0 });
}

function telChips(x, n, power) {
  for (let i = 0; i < n; i++) telChip(x + (Math.random() - 0.5) * 60, -4, (Math.random() - 0.5) * 420 * power, -(260 + Math.random() * 420) * power);
  telSound('telTelha', clamp(0.3 + power * 0.3, 0.2, 0.8));
}

function telStepChips(dt) {
  const W = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  for (let i = Tel.chips.length - 1; i >= 0; i--) {
    const c = Tel.chips[i];
    c.age += dt;
    if (!c.slide) {
      c.vy += 1700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
      // caiu atrás da cumeeira (y < 0 e descendo passado o meio) some; caiu na frente escorrega pela água do telhado
      if (c.y > 10) { c.slide = true; c.vy = 60 + Math.random() * 80; c.vx *= 0.4; c.vr *= 0.3; }
    } else {
      c.vy += 520 * dt; c.vx *= 1 - 1.5 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
    }
    if (c.y > TEL_SLOPE_END || Math.abs(c.x) > W + 200 || c.age > 4) Tel.chips.splice(i, 1);
  }
}

function telDust(x, y) {
  if (Tel.dust.length >= TEL_DUST_CAP) Tel.dust.shift();
  Tel.dust.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: 20 + Math.random() * 60, age: 0, life: 1.2 + Math.random() * 0.8, s: 2 + Math.random() * 3 });
}

function telStepDust(dt) {
  for (let i = Tel.dust.length - 1; i >= 0; i--) {
    const d = Tel.dust[i];
    d.age += dt; d.vy += 160 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.age >= d.life || d.y > 0) Tel.dust.splice(i, 1);
  }
}

// poeira dourada no ar contra o sol: deriva devagar, foge do baque
function telStepMotes(F, dt) {
  for (const m of Tel.motes) {
    m.ph += dt * 0.7;
    m.vx += (Math.sin(m.ph) * 8 + 10 * TEL_WIND - m.vx) * 0.8 * dt;
    m.vy += (Math.cos(m.ph * 1.3) * 6 - 4 - m.vy) * 0.8 * dt;
    for (const f of F) {
      const dx = m.x - f.x, dy = m.y - (f.y - 90), d = Math.hypot(dx, dy) || 1;
      if (d < 140) { m.vx += (dx / d) * 260 * dt + f.vx * 0.3 * dt; m.vy += (dy / d) * 200 * dt; }
    }
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.x > 1100) m.x -= 2200; if (m.x < -1100) m.x += 2200;
    if (m.y < -460) m.y = -40; if (m.y > -20) m.y = -440;
  }
}

function telPushMotes(x, y, power) {
  for (const m of Tel.motes) {
    const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 1, w = clamp(1 - d / 520, 0, 1);
    m.vx += (dx / d) * power * w; m.vy += (dy / d) * power * w;
  }
}

// ---------- momentos ----------
function telFinale(x, y, dir, ko) {
  telStrikeGong(TEL_KO_GONG, dir, ko);
  telScare(x, 1.5);
  telChips(x, 10, 1.4);
  telPushMotes(x, y, 400);
  Tel.flag.gust = 1.4;
  if (typeof Kairos === 'undefined') return;
  Kairos.grade('gold', 1.6, 0.7);
  Kairos.light(x, -160, [255, 190, 100], 720, 1.2, 0.6);
  Kairos.debris('telhaVidrada', x, -6, 14, { dir: -90, spread: 120, speed: 900, size: 15, colors: TEL_TILE_COLORS, life: 2.2, z: 120, vz: 480 });
}

const TEL_TILE_COLORS = [0xe2a428, 0xfcd660, 0x96601a, 0xd89430];

if (typeof Kairos !== 'undefined') {
  // telha-canal vitrificada: meio cano curvo, lê como telha girando
  Kairos.defineKind('telhaVidrada', T => {
    const s = new T.Shape();
    s.absarc(0, 0, 0.7, Math.PI * 0.05, Math.PI * 0.95, false);
    s.absarc(0, 0, 0.42, Math.PI * 0.95, Math.PI * 0.05, true);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
  });
}

function telOnEvent(e, G) {
  Tel.ready();
  Tel.G = G || Tel.G;
  const x = Number.isFinite(e.px) ? e.px : Number.isFinite(e.x) ? e.x : 0;
  const y = Number.isFinite(e.py) ? e.py : Number.isFinite(e.y) ? e.y : -100;
  switch (e.type) {
    case 'hit': {
      if (e.ko) { telFinale(x, y, e.dir, true); break; }
      const big = e.big || 0;
      if (big >= 1 && telGongHit(x, y)) telStrikeGong(big >= 2 ? 1 : 0.7, e.dir, false);
      Tel.flag.gust = Math.max(Tel.flag.gust, 0.15 + big * 0.25);
      telPushMotes(x, y, 120 + big * 120);
      break;
    }
    case 'guardBreak': telPushMotes(x, y, 260); Tel.flag.gust = Math.max(Tel.flag.gust, 0.5); break;
    case 'land': if ((e.v || 0) > 1100) telChips(x, 2, 0.6); break;
    case 'knockdown': case 'groundBounce': telChips(x, 4, clamp((e.v || 900) / 1200, 0.6, 1.2)); break;
    case 'koLand': telChips(x, 7, 1.2); break;
    case 'wallBounce': {
      const side = e.side || 1, wx = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * side;
      for (let i = 0; i < 10; i++) telDust(wx - side * (20 + Math.random() * 60), -120 - Math.random() * 60);
      telChips(wx - side * 40, 3, 0.8);
      break;
    }
    case 'superFlash': Tel.flare = 1; Tel.dark = 1; Tel.flag.gust = 1.2; telScare(x, 0.7); break;
    case 'cineHit': telPushMotes(x, y, 200); break;
    case 'cineFinal': telFinale(x, y, e.dir, !!e.ko); break;
    case 'roundStart': Tel.chips = []; Tel.dust = []; break;
    // simulação (src/engine/fixos.js): o gongo tocado empurra quem está perto; telha solta faz escorregar
    case 'fixGong': telStrikeGong(e.power || 1, e.dir || 1, false); break;
    case 'fixSlip': telChips(x, 3, 0.8); break;
    default: break;
  }
}

function telStep(dt, G) {
  Tel.ready();
  Tel.G = G;
  Tel.frame++; Tel.time += dt;
  const live = !(G && G.M && G.M.hitstop > 0);
  const F = G && G.M ? G.M.fighters : [];
  telFlyThrough(F);
  telStepGong(dt, live);
  Tel.flag.gust = Math.max(0, Tel.flag.gust - TEL_GUST_DECAY * dt * 0.5);
  Tel.flag.ph += dt * TEL_FLAG_SPEED * (1 + Tel.flag.gust * 1.6);
  telStepBirds(dt);
  telStepChips(dt);
  telStepDust(dt);
  telStepMotes(F, dt);
  Tel.flare = Math.max(0, Tel.flare - dt * 0.8);
  Tel.dark = Math.max(0, Tel.dark - dt * 1.2);
}
