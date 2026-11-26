// Mãe-d'Água: o supremo da Iara. Toda a água do palco corre de volta para ela; atrás dela sobe uma onda que cresce até encher a tela
// e engole os dois. Debaixo d'água: raios de luz, cáusticas, bolhas subindo, o oponente se debatendo numa esfera de pressão. Do escuro
// abre-se a Mãe-d'Água, uma mulher do tamanho do palco com o cabelo solto em cordas; as mãos dela fecham em volta da esfera e apertam
// quatro vezes. A pressão esmaga, a esfera implode e tudo desaba num tsunami que varre a tela. Depois, o palco fica alagado.
// Tudo é apresentação; o roteiro e o dano estão em CINE.tdeMae (moves/tide-special.js).
'use strict';

const TDE_WAVE_H = 860;            // altura da crista antes de a onda fechar sobre a tela
const TDE_MOTHER_H = 900;          // altura da Mãe-d'Água, do queixo ao ventre
const TDE_MOTHER_HAIR = 14, TDE_MOTHER_HAIR_N = 10;
const TDE_ABYSS = '#04283c', TDE_ABYSS_B = '#031a2a', TDE_SEA_TOP = '#14768f';

// onde a cinemática está; -1 quando já acabou
const tdeCineF = env => { const c = env.M.cine; return c && c.id === 'tdeMae' ? c.f : -1; };
const tdeScreenRect = (ctx, env, fill) => { const V = env.V; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = fill; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore(); };

// ---------- toda a água corre de volta ----------
// a água que estava no chão (foto de antes) encolhe em direção a ela, e sobe conforme chega
FXD.tdeXDrainFx = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const u = Ease.i2(Math.min(1, age / 0.62)), t = env.time, top = [], ax = e.ax;
    let sum = 0;
    for (let i = 0; i < TDE_CELLS; i++) {
      const d = e.floor[i];
      sum += d;
      const x = tdeCellX(i);
      top.push([ax + (x - ax) * (1 - u), -d * TDE_PX * (1 + u * 2.4) + Math.sin(t * 11 + i) * 1.6]);
    }
    if (sum > 0.5) {
      const pts = catmullPts([[top[0][0] - 8, 4]].concat(top, [[top[top.length - 1][0] + 8, 4]]), 1);
      tdeInkFill(ctx, pts, TDE_BASE, 3);
      ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round';
      poly(ctx, pts.slice(1, -1)); ctx.stroke();
    }
    // setas de corrente: mesmo quando o chão estava seco, a água vem das paredes
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3.4;
    const n = 14;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, r = ((t * 1.6 + i / n) % 1), x = ax + side * (1 - r) * 1200;
      poly(ctx, [[x + side * 30, -6 - (i % 3) * 6], [x, -6 - (i % 3) * 6]]); ctx.stroke();
    }
  },
};
// a água junta nos pés dela: monte baixo e largo, com o borbulhar por cima
FXD.tdeXFeetFlow = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const u = Math.min(1, age / 0.7), H = 10 + u * 34, W = 170 + u * 60;
    tdeInkFill(ctx, catmullPts([[e.x - W, 4], [e.x - W * 0.5, -H * 0.5], [e.x - W * 0.16, -H], [e.x + W * 0.16, -H], [e.x + W * 0.5, -H * 0.5], [e.x + W, 4]], 3), TDE_BASE, 3.4);
    const rr = rng(e.seed + (env.frame >> 1)), blobs = [];
    for (let i = 0; i < 7; i++) blobs.push([e.x + (rr() - 0.5) * W * 1.1, -H * (0.8 + rr() * 0.5) - rr() * 12, 2.6 + rr() * 4]);
    tdeBlobs(ctx, blobs, 1.6);
  },
};

// ---------- a onda ----------
// atrás dela, o palco inteiro: sobe, lança a crista para a frente e fecha sobre a tela
FXD.tdeXWall = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const f = tdeCineF(env);
    if (f < 0 || f >= 122) { e.life = Math.min(e.life, age); return; }
    const t = env.time, u = clamp((f - 34) / 60, 0, 1), rise = Ease.io(u), dir = e.dir, ax = e.ax, A = env.M.fighters[e.slot];
    const lean = clamp((f - 80) / 26, 0, 1), H = rise * TDE_WAVE_H * 0.74 + lean * lean * TDE_WAVE_H * 0.6;
    // a borda da onda vem de longe atrás dela e passa da posição dela conforme avança
    const front = ax - dir * 260 + dir * Ease.i2(lean) * 900;
    const bx = front + dir * 300, back = ax - dir * 2600;
    const pts = [[back, 6], [back, -H * 0.98]];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, x = lerp(back, front, v), y = -H * (0.98 + Math.sin(v * 3 + t) * 0.012) - Math.sin(t * 3 + i) * 10;
      pts.push([x, y]);
    }
    // a parede cai da crista ao pé, com a curva do lábio para a frente
    const lip = lerp(40, 340, lean);
    pts.push([front + dir * lip, -H * 1.02], [front + dir * lip * 1.5, -H * 0.9], [front + dir * lip * 1.2, -H * 0.78], [front + dir * lip * 0.4, -H * 0.72], [front + dir * 80, -H * 0.4], [bx, 6]);
    const body = catmullPts(pts, 2);
    const g = ctx.createLinearGradient(0, -H, 0, 10);
    g.addColorStop(0, TDE_HI); g.addColorStop(0.16, TDE_BASE); g.addColorStop(0.62, TDE_SHADE); g.addColorStop(1, TDE_ABYSS);
    poly(ctx, body); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    // estrias que escorrem pela parede
    ctx.lineCap = 'round';
    const rr = rng(5);
    for (let i = 0; i < 26; i++) {
      const x = lerp(back * 0.4 + front * 0.6, front - dir * 30, rr()), y0 = -H * rr() * 0.8 - ((t * 200 + i * 80) % 120), L = 40 + rr() * 90;
      ctx.strokeStyle = i % 3 ? 'rgba(57,191,208,0.55)' : 'rgba(230,251,255,0.5)'; ctx.lineWidth = 2 + rr() * 3;
      poly(ctx, [[x, y0], [x + dir * 6, y0 + L]]); ctx.stroke();
    }
    // espuma na crista
    const foam = [];
    for (let i = 0; i < 16; i++) { const v = i / 15; foam.push([lerp(front - dir * 900, front + dir * lip * 1.4, v), -H * lerp(0.99, 0.9, Math.max(0, v - 0.75) * 4) - Math.sin(t * 8 + i * 1.3) * 12]); }
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 20; poly(ctx, foam); ctx.stroke();
    const rf = rng(e.seed + (env.frame >> 2)), blobs = [];
    for (let i = 0; i < 26; i++) { const v = rf(); blobs.push([lerp(front - dir * 900, front + dir * lip * 1.4, v), -H * 0.98 - rf() * 110 + (v > 0.8 ? H * 0.06 : 0), 5 + rf() * 13]); }
    tdeBlobs(ctx, blobs, 2);
    // o pé da onda ferve; e a coluna que a sustenta no ar
    const foot = [];
    for (let i = 0; i < 14; i++) { const v = rf(); foot.push([lerp(front - dir * 200, bx + dir * 30, v), -rf() * 34 - 2, 6 + rf() * 13]); }
    tdeBlobs(ctx, foot, 2);
    ctx.fillStyle = TDE_FOAM;
    for (const b of foot) { circle(ctx, b[0], b[1] - b[2] * 0.2, b[2] * 0.55); ctx.fill(); }
    if (A.y < -20) tdeColumn(ctx, A.x, A.y + 2, 30 + rise * 26, t, 3, false);
  },
};
// a parede fecha: uma cortina de água varre a tela de um lado a outro, com a borda de espuma
FXD.tdeXSwallow = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const V = env.V, k = clamp(age / e.life, 0, 1), dir = e.dir, ww = V.w * 1.3, u = Ease.i2(k);
    const x = dir > 0 ? V.x - ww * 0.15 + (ww + 40) * u : V.x + V.w + ww * 0.15 - (ww + 40) * u;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x0 = dir > 0 ? V.x - 40 : x, x1 = dir > 0 ? x : V.x + V.w + 40;
    ctx.fillStyle = TDE_BASE; ctx.fillRect(x0, V.y, x1 - x0, V.h);
    const rr = rng(e.seed + (env.frame >> 1)), n = 12;
    ctx.fillStyle = TDE_FOAM;
    for (let i = 0; i <= n; i++) { const y = V.y + V.h * i / n; circle(ctx, x + (rr() - 0.5) * 60, y, V.h * (0.05 + rr() * 0.05)); ctx.fill(); }
    ctx.strokeStyle = TDE_SHADE; ctx.lineWidth = V.h * 0.012; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      for (let j = 0; j <= 10; j++) { const px = lerp(x0, x1, j / 10), py = V.y + V.h * (0.18 + i * 0.22) + Math.sin(env.time * 9 + j * 1.4 + i) * V.h * 0.025; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------- debaixo d'água ----------
FXD.tdeXDeep = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = tdeCineF(env), V = env.V, t = env.time;
    if (f < 0 || f >= TDE_X_FINAL + 14) { e.life = Math.min(e.life, age); return; }
    const a = f >= TDE_X_FINAL ? 1 - (f - TDE_X_FINAL) / 14 : 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
    g.addColorStop(0, TDE_SEA_TOP); g.addColorStop(0.3, '#0c5470'); g.addColorStop(0.7, TDE_ABYSS); g.addColorStop(1, TDE_ABYSS_B);
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // raios de luz vindos da superfície
    for (let i = 0; i < 7; i++) {
      const x = V.x + V.w * (0.08 + i * 0.14) + Math.sin(t * 0.5 + i) * V.w * 0.03, w = V.w * (0.03 + 0.012 * Math.sin(i * 2 + t * 0.8));
      const r = ctx.createLinearGradient(0, V.y, 0, V.y + V.h * 0.86);
      r.addColorStop(0, `rgba(190,246,250,${0.28 + 0.08 * Math.sin(t * 1.3 + i)})`); r.addColorStop(1, 'rgba(120,220,240,0)');
      ctx.fillStyle = r;
      ctx.beginPath(); ctx.moveTo(x - w * 0.4, V.y); ctx.lineTo(x + w * 0.4, V.y); ctx.lineTo(x + w * 1.8 - V.w * 0.07, V.y + V.h * 0.86); ctx.lineTo(x - w * 1.8 - V.w * 0.07, V.y + V.h * 0.86); ctx.closePath(); ctx.fill();
    }
    // a superfície vista por baixo: faixa de luz ondulante no alto
    ctx.strokeStyle = 'rgba(222,250,252,0.65)'; ctx.lineWidth = V.h * 0.012;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const x = V.x + V.w * i / 16, y = V.y + V.h * 0.03 + Math.sin(t * 2 + i * 0.8) * V.h * 0.014; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    // plantas do fundo do rio, silhueta
    ctx.strokeStyle = '#021520'; ctx.lineCap = 'round';
    const rr = rng(23);
    for (let i = 0; i < 16; i++) {
      const x = V.x + V.w * rr(), H = V.h * (0.12 + rr() * 0.26), ph = rr() * 6;
      ctx.lineWidth = V.h * 0.006 * (1 + rr());
      ctx.beginPath(); ctx.moveTo(x, V.y + V.h);
      for (let j = 1; j <= 5; j++) ctx.lineTo(x + Math.sin(t * 1.2 + ph + j) * V.h * 0.012 * j, V.y + V.h - H * j / 5);
      ctx.stroke();
    }
    ctx.restore();
  },
};
// por cima de tudo: cáusticas correndo e bolhas subindo. É o que faz a cena estar DENTRO da água
FXD.tdeXVeil = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const f = tdeCineF(env), V = env.V, t = env.time;
    if (f < 0 || f >= TDE_X_FINAL + 14) { e.life = Math.min(e.life, age); return; }
    const a = f >= TDE_X_FINAL ? 1 - (f - TDE_X_FINAL) / 14 : clamp(age / 0.4, 0, 1);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(14,92,120,0.22)'; ctx.fillRect(V.x, V.y, V.w, V.h);
    // cáusticas: rede de linhas claras que se mexe devagar
    ctx.strokeStyle = 'rgba(190,246,250,0.2)'; ctx.lineWidth = V.h * 0.0045;
    for (let j = 0; j < 8; j++) {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const x = V.x + V.w * i / 12, y = V.y + V.h * (j + 0.5) / 8 + Math.sin(t * 1.1 + i * 1.3 + j * 2.1) * V.h * 0.05 + Math.sin(t * 0.7 + i * 0.6 - j) * V.h * 0.03;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // bolhas: contorno de tinta e brilho
    const rr = rng(31);
    for (let i = 0; i < 40; i++) {
      const x0 = rr(), sp = 0.06 + rr() * 0.16, r = V.h * (0.004 + rr() * 0.012), ph = rr();
      const y = V.y + V.h * (1.05 - ((t * sp + ph) % 1) * 1.15), x = V.x + V.w * x0 + Math.sin(t * 2 + i) * V.w * 0.01;
      ctx.fillStyle = 'rgba(57,191,208,0.5)'; ctx.strokeStyle = 'rgba(230,251,255,0.9)'; ctx.lineWidth = Math.max(1, r * 0.3);
      circle(ctx, x, y, r); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------- a esfera de pressão ----------
// pulse sobe a cada aperto (decai sozinho); o raio encolhe do começo ao fim
function tdeXSphereR(e, f) { return lerp(150, 92, clamp((f - 134) / (TDE_X_FINAL - 134), 0, 1)) * (1 - (e.pulse || 0) * 0.14); }
FXD.tdeXSphere = {
  layer: 'mid0', life: 5,
  step(e) { e.pulse = (e.pulse || 0) * 0.86; },
  draw(ctx, e, age, env) {
    const f = tdeCineF(env), D = env.M.fighters[e.target], t = env.time;
    if (f < 0 || f >= TDE_X_FINAL) { e.life = Math.min(e.life, age); return; }
    const up = Ease.back(Math.min(1, age / 0.4)), R = tdeXSphereR(e, f) * up, x = D.x, y = D.y - 106;
    if (e.back) {
      ctx.fillStyle = 'rgba(20,118,143,0.62)'; circle(ctx, x, y, R); ctx.fill();
      return;
    }
    // fissuras de pressão: a água vibra e a borda não é mais redonda
    const pts = [];
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; pts.push([x + Math.cos(a) * (R + Math.sin(a * 7 + t * 16) * R * 0.018 * (1 + (e.pulse || 0) * 4)), y + Math.sin(a) * (R + Math.cos(a * 5 + t * 13) * R * 0.018 * (1 + (e.pulse || 0) * 4))]); }
    ctx.lineJoin = 'round';
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = 'rgba(57,191,208,0.14)'; ctx.fill();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = TDE_HI; ctx.lineWidth = 4; ctx.stroke();
    ctx.lineCap = 'round';
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, R * 0.82, -2.5, -1.7); ctx.stroke();
    ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(x, y, R * 0.8, -1.5, -1.3); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, R * 0.84, 0.6, 1.2); ctx.stroke();
    // bolhas saindo da boca de quem se afoga
    const rr = rng(44);
    for (let i = 0; i < 9; i++) {
      const ph = rr(), v = (t * 0.9 + ph) % 1, bx = x + Math.sin(t * 3 + i) * R * 0.3 + (rr() - 0.5) * R * 0.4, by = y - 40 - v * R * 0.8;
      tdeBlobs(ctx, [[bx, by, 2 + rr() * 3.6]], 1.3);
    }
  },
};

// ---------- a Mãe-d'Água ----------
class TdeMother {
  constructor(x, y, dir) {
    this.x = x; this.y = y; this.dir = dir;
    this.rise = 0; this.eyes = 0; this.eyesT = 0; this.grip = 0; this.gripT = 0; this.sq = 0; this.t = 0;
    this.hair = Array.from({ length: TDE_MOTHER_HAIR }, (_, i) => new PhysRope(TDE_MOTHER_HAIR_N, 520 + (i % 4) * 150, { grav: 90, damp: 0.965, floor: 400 }));
  }
  head() { return [this.x + this.dir * 40, this.y - 300 + (1 - this.rise) * 900]; }
  step(live) {
    if (!live) return;
    this.t++;
    this.rise += (1 - this.rise) * 0.085;
    this.eyes += (this.eyesT - this.eyes) * 0.14;
    this.grip += (this.gripT - this.grip) * 0.1;
    this.sq *= 0.86;
    const H = this.head(), tm = this.t / 60;
    this.hair.forEach((r, i) => {
      const a = -Math.PI * 0.98 + i / (TDE_MOTHER_HAIR - 1) * Math.PI * 0.96, root = [H[0] + Math.cos(a) * 165, H[1] + Math.sin(a) * 175];
      r.step(root, null, true);
      const P = r.pts, n = P.length;
      for (let k = 2; k < n; k++) {
        const v = k / n, side = i / (TDE_MOTHER_HAIR - 1) - 0.5;
        P[k][0] += (Math.sin(tm * 1.1 + k * 0.32 + i) * 0.34 + side * 1.1) * v;
        P[k][1] += Math.cos(tm * 0.9 + k * 0.3 + i * 1.7) * 0.2 * v;
      }
      for (let k = 2; k < n - 1; k++) {
        const dx = ((P[k - 1][0] + P[k + 1][0]) / 2 - P[k][0]) * 0.3, dy = ((P[k - 1][1] + P[k + 1][1]) / 2 - P[k][1]) * 0.3;
        P[k][0] += dx; P[k][1] += dy; r.old[k][0] += dx; r.old[k][1] += dy;
      }
    });
  }
  draw(ctx, env) {
    const t = env.time, H = this.head(), dir = this.dir, off = (1 - this.rise) * 900;
    ctx.save();
    ctx.globalAlpha = clamp(this.rise * 1.5, 0, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // cabelo: cordas enormes, silhueta opaca com um fio de luz
    this.hair.forEach((r, i) => {
      if (!r.ready) return;
      const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
      ctx.fillStyle = '#021a28'; taper(ctx, pts, 54 - (i % 3) * 8, 8); ctx.fill();
      ctx.fillStyle = i % 2 ? '#07425a' : '#0a5068'; taper(ctx, pts, 44 - (i % 3) * 8, 3); ctx.fill();
      ctx.fillStyle = 'rgba(57,191,208,0.6)'; taper(ctx, pts.slice(0, Math.floor(pts.length * 0.7)), 7, 1); ctx.fill();
    });
    // torso: ombros que somem na água, seios de onda sugeridos, colar de conchas enormes
    const cx = this.x, top = this.y - 90 + off;
    const body = catmullPts([[cx - 560, top + TDE_MOTHER_H], [cx - 430, top + 240], [cx - 300, top + 66], [cx - 100, top + 20], [cx + 100, top + 20], [cx + 300, top + 66], [cx + 430, top + 240], [cx + 560, top + TDE_MOTHER_H]], 3);
    poly(ctx, body); ctx.closePath();
    const g = ctx.createLinearGradient(0, top, 0, top + TDE_MOTHER_H);
    g.addColorStop(0, '#1b87a0'); g.addColorStop(0.5, '#0b5a76'); g.addColorStop(1, '#043148');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#021a28'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = 'rgba(57,191,208,0.55)'; ctx.lineWidth = 4;
    poly(ctx, body.slice(2, -2)); ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, x = cx + u * 200, y = top + 96 + (1 - u * u) * 74;
      tdeShell(ctx, x, y, 36 - Math.abs(i) * 3, u * 0.4, CHAR_DEFS.tide.look);
    }
    // pescoço e rosto de perfil três quartos: sem traço, só água; olhos fechados até a hora
    const nk = [[H[0] - 90, H[1] + 150], [H[0] - 66, H[1] + 300], [H[0] + 70, H[1] + 300], [H[0] + 96, H[1] + 150]];
    tdeInkFillDark(ctx, nk);
    const R = 170, s = 1;
    ctx.save(); ctx.translate(H[0], H[1]); ctx.scale(dir * s, s);
    const face = catmullPts([[-R * 0.92, -R * 0.2], [-R * 0.7, -R * 0.84], [0, -R * 1.04], [R * 0.68, -R * 0.78], [R * 0.86, -R * 0.26], [R * 0.84, R * 0.2], [R * 0.66, R * 0.66], [R * 0.32, R * 1.02], [R * 0.04, R * 1.08], [-R * 0.36, R * 0.84], [-R * 0.78, R * 0.34]], 3);
    poly(ctx, face); ctx.closePath();
    const gf = ctx.createLinearGradient(-R, 0, R, 0);
    gf.addColorStop(0, '#0d6480'); gf.addColorStop(0.55, '#2aa3b8'); gf.addColorStop(1, '#8fe3ec');
    ctx.fillStyle = gf; ctx.fill();
    ctx.strokeStyle = '#021a28'; ctx.lineWidth = 7; ctx.stroke();
    // sombra do lado da nuca e reflexos correndo na pele de água
    poly(ctx, catmullPts([[-R * 0.92, -R * 0.1], [-R * 0.3, -R * 0.1], [-R * 0.1, R * 0.5], [-R * 0.02, R * 1.06], [-R * 0.4, R * 0.84], [-R * 0.78, R * 0.34]], 2)); ctx.closePath();
    ctx.fillStyle = 'rgba(4,50,72,0.4)'; ctx.fill();
    ctx.strokeStyle = 'rgba(230,251,255,0.3)'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { const y = R * 0.1 + i * R * 0.26 + Math.sin(t * 1.6 + i) * 8; poly(ctx, catmullPts([[-R * 0.06, y], [R * 0.3, y + 8], [R * 0.68, y - 6]], 2)); ctx.stroke(); }
    // boca: lábios cheios, fechados; abrem um fio quando ela canta
    const sing = this.eyes * (0.3 + 0.2 * Math.sin(t * 2));
    poly(ctx, catmullPts([[R * 0.16, R * 0.68], [R * 0.34, R * 0.58], [R * 0.44, R * 0.62], [R * 0.54, R * 0.58], [R * 0.68, R * 0.66]], 2)); ctx.lineTo(R * 0.42, R * (0.78 + sing * 0.2)); ctx.closePath();
    ctx.fillStyle = '#06455e'; ctx.fill(); ctx.strokeStyle = '#021a28'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.lineWidth = 3.4; poly(ctx, [[R * 0.2, R * 0.68], [R * 0.42, R * (0.67 + sing * 0.2)], [R * 0.66, R * 0.66]]); ctx.stroke();
    // nariz: só a sombra da asa
    ctx.strokeStyle = '#084a62'; ctx.lineWidth = 5;
    poly(ctx, catmullPts([[R * 0.44, -R * 0.1], [R * 0.56, R * 0.22], [R * 0.44, R * 0.32], [R * 0.32, R * 0.28]], 2)); ctx.stroke();
    // pintura de jenipapo nas maçãs
    ctx.strokeStyle = '#043148'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    poly(ctx, [[R * 0.04, R * 0.2], [R * 0.26, R * 0.26]]); ctx.stroke();
    poly(ctx, [[R * 0.04, R * 0.36], [R * 0.24, R * 0.4]]); ctx.stroke();
    poly(ctx, [[R * 0.7, R * 0.2], [R * 0.78, R * 0.22]]); ctx.stroke();
    // olhos amendoados: fechados, a linha da pálpebra; abertos, brancos, com a íris acesa e sem piedade
    for (const [ex, ey, w, ang] of [[R * 0.16, -R * 0.1, R * 0.27, 0.06], [R * 0.68, -R * 0.12, R * 0.15, -0.05]]) {
      const open = this.eyes;
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
      if (open > 0.03) {
        const up = w * 0.56 * open, dn = w * 0.36 * open;
        ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -up * 1.5, w, -w * 0.08); ctx.quadraticCurveTo(0, dn * 1.5, -w, 0); ctx.closePath();
        ctx.fillStyle = '#f2feff'; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#39bfd0'; circle(ctx, w * 0.14, 0, w * 0.46); ctx.fill();
        ctx.fillStyle = '#04283c'; circle(ctx, w * 0.16, 0, w * 0.22); ctx.fill();
        ctx.fillStyle = '#ffffff'; circle(ctx, w * 0.02, -w * 0.14, w * 0.09); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#021a28'; ctx.lineWidth = 3; ctx.stroke();
      }
      // pálpebra de cima: grossa, com cílios
      const lid = lerp(w * 0.22, -w * 0.62, open);
      ctx.strokeStyle = '#021a28'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w * 1.04, 0); ctx.quadraticCurveTo(0, lid, w * 1.04, -w * 0.08); ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, x = lerp(-w * 0.9, w * 0.96, u), y = lid * 0.5 * (1 - (2 * u - 1) * (2 * u - 1)) * 1.9 - 0; poly(ctx, [[x, y], [x + w * 0.1, y - w * 0.16]]); ctx.stroke(); }
      // sobrancelha
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-w * 1.02, -w * 0.62); ctx.quadraticCurveTo(0, -w * 1.14 - open * w * 0.1, w * 1.08, -w * 0.62); ctx.stroke();
      ctx.restore();
    }
    // o cabelo sobre a testa, repartido, e a tiara de conchas
    const cap = catmullPts([[-R * 0.98, R * 0.08], [-R * 0.86, -R * 0.74], [-R * 0.14, -R * 1.14], [R * 0.56, -R * 1.02], [R * 0.9, -R * 0.56], [R * 0.72, -R * 0.56], [R * 0.32, -R * 0.74], [-R * 0.08, -R * 0.56], [-R * 0.34, -R * 0.16], [-R * 0.56, R * 0.3]], 3);
    poly(ctx, cap); ctx.closePath();
    ctx.fillStyle = '#06455e'; ctx.fill(); ctx.strokeStyle = '#021a28'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(57,191,208,0.7)'; ctx.lineWidth = 8;
    poly(ctx, catmullPts([[R * 0.5, -R * 0.92], [-R * 0.1, -R * 1.0], [-R * 0.66, -R * 0.56]], 2)); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,251,255,0.5)'; ctx.lineWidth = 3;
    poly(ctx, catmullPts([[R * 0.34, -R * 0.94], [-R * 0.1, -R * 0.98], [-R * 0.44, -R * 0.74]], 2)); ctx.stroke();
    for (let i = 0; i < 5; i++) { const u = i / 4, a = lerp(-2.44, -0.72, u); tdeShell(ctx, Math.cos(a) * R * 0.9, Math.sin(a) * R * 1.0, 14 - Math.abs(u - 0.5) * 6, a + Math.PI / 2, CHAR_DEFS.tide.look); }
    ctx.restore();
    ctx.restore();
  }
  // braços e mãos sobre a esfera, por cima dos lutadores: os dedos seguem a curva dela, o polegar por cima
  drawHands(ctx, env, D, R) {
    if (this.grip < 0.04) return;
    const sx = this.x, sy = this.y + 120 + (1 - this.rise) * 900, x = D.x, y = D.y - 106, g = Ease.io(this.grip);
    const rad = R + 16 - this.sq * 18;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      const hx = lerp(sx + side * 760, x + side * (rad + 26), g), hy = lerp(sy + 420, y + 14, g);
      const arm = catmullPts([[sx + side * 480, sy + 300], [lerp(sx + side * 560, hx, 0.5), lerp(sy + 240, hy, 0.5) + 60], [hx + side * 24, hy + 16]], 4);
      ctx.fillStyle = '#021a28'; taper(ctx, arm, 92, 64); ctx.fill();
      ctx.fillStyle = '#0a5068'; taper(ctx, arm, 82, 54); ctx.fill();
      ctx.fillStyle = 'rgba(57,191,208,0.55)'; taper(ctx, arm, 14, 10); ctx.fill();
      // a palma primeiro; os dedos abrem em leque e descansam na curva da esfera, cada um no seu lugar
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(side > 0 ? 0.2 : -0.2);
      ctx.fillStyle = '#021a28'; ctx.beginPath(); ctx.ellipse(side * 10, 0, 40, 54, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#17809a'; ctx.beginPath(); ctx.ellipse(side * 10, 0, 34, 48, 0, 0, TAU); ctx.fill();
      ctx.restore();
      // cinco dedos saem da palma sobre a esfera, em leque e curvando para dentro; apertar os alonga
      const inward = side > 0 ? Math.PI : 0;
      for (let i = 0; i < 5; i++) {
        const u = i - 2, a = inward + u * 0.36 * (side > 0 ? 1 : -1), L = rad * (0.52 + (i === 0 ? -0.14 : 0.1) + g * 0.12 + this.sq * 0.14);
        const bx = hx + Math.cos(a) * 26, by = hy + Math.sin(a) * 34;
        const kx = bx + Math.cos(a) * L * 0.55, ky = by + Math.sin(a) * L * 0.55, b2 = a + (u === 0 ? 0 : -u * 0.14) * (side > 0 ? 1 : -1);
        const c = catmullPts([[bx, by], [kx, ky], [kx + Math.cos(b2) * L * 0.5, ky + Math.sin(b2) * L * 0.5]], 3);
        ctx.fillStyle = '#021a28'; taper(ctx, c, 28, 15); ctx.fill();
        ctx.fillStyle = '#1b8fa8'; taper(ctx, c, 22, 10); ctx.fill();
        ctx.fillStyle = 'rgba(230,251,255,0.7)'; taper(ctx, c.slice(Math.floor(c.length * 0.4)), 5, 2); ctx.fill();
        const tip = c[c.length - 1];
        ctx.fillStyle = TDE_FOAM; circle(ctx, tip[0], tip[1], 4); ctx.fill();
      }
    }
  }
}
function tdeInkFillDark(ctx, pts) {
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = '#063a52'; ctx.fill();
  ctx.strokeStyle = '#021a28'; ctx.lineWidth = 7; ctx.stroke();
}
FXD.tdeXMother = {
  layer: 'back', life: 5,
  step(e, age, env) {
    const f = tdeCineF(env);
    if (!e.C || f < 0) return;
    e.C.eyesT = f >= 166 ? 1 : 0;
    e.C.gripT = f >= 170 ? 1 : 0;
    e.C.step(true);
  },
  draw(ctx, e, age, env) {
    const f = tdeCineF(env);
    if (f < 0 || f >= TDE_X_FINAL + 4) { e.life = Math.min(e.life, age); return; }
    if (e.C) e.C.draw(ctx, env);
  },
};
FXD.tdeXHands = {
  layer: 'front', life: 5,
  draw(ctx, e, age, env) {
    const f = tdeCineF(env);
    if (f < 0 || f >= TDE_X_FINAL) { e.life = Math.min(e.life, age); return; }
    const C = e.owner && e.owner.C, D = env.M.fighters[e.target];
    if (C) C.drawHands(ctx, env, D, tdeXSphereR(e.sphere || {}, f));
  },
};

// ---------- o tsunami ----------
// a água toda desaba: uma frente enorme varre o palco, depois a chuva, depois o nível do chão sobe até virar a poça de verdade
FXD.tdeXTsunami = {
  layer: 'front', life: 2.2,
  draw(ctx, e, age, env) {
    const u = clamp(age / 0.95, 0, 1), t = env.time, dir = e.dir, x = e.x0 + dir * Ease.io(u) * 4600, H = 1100 * (1 - u * 0.72);
    if (u >= 1) return;
    // atrás da frente a água já vai baixando até o nível do chão
    const back = x - dir * 2400, pts = [[back, 40], [back, -20]];
    for (let i = 1; i <= 12; i++) { const v = i / 12; pts.push([lerp(back, x, v), -20 - H * 0.9 * Math.pow(v, 2.2) * (1 + Math.sin(v * 6 + t * 3) * 0.04) - Math.sin(t * 5 + i) * 10]); }
    pts.push([x + dir * 260, -H * 0.98], [x + dir * 420, -H * 0.76], [x + dir * 300, -H * 0.62], [x + dir * 170, -H * 0.36], [x + dir * 300, 40]);
    const body = catmullPts(pts, 2);
    const g = ctx.createLinearGradient(0, -H, 0, 40);
    g.addColorStop(0, TDE_HI); g.addColorStop(0.3, TDE_BASE); g.addColorStop(1, TDE_SHADE);
    poly(ctx, body); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    poly(ctx, body.slice(Math.floor(body.length * 0.42), Math.floor(body.length * 0.86))); ctx.stroke();
    const rr = rng(e.seed + (env.frame >> 1)), blobs = [];
    for (let i = 0; i < 26; i++) blobs.push([x + dir * (rr() * 480 - 40), -H * (rr() * 1.1), 4 + rr() * 14]);
    tdeBlobs(ctx, blobs, 2);
  },
};
// o nível sobe até o tanto que o palco vai ficar: emenda com a superfície de verdade quando ela nasce
FXD.tdeXRisingFloor = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age, env) {
    const u = clamp(age / 1, 0, 1), H = Ease.o(u) * (TDE_TOTAL / TDE_CELLS) * TDE_PX, t = env.time, pts = [];
    for (let i = 0; i <= 48; i++) { const x = -TDE_HALF + i * TDE_CW; pts.push([x, -H - Math.sin(t * 3.1 + x * 0.021) * 2 - Math.sin(t * 7 + i) * (1 - u) * 16]); }
    if (H < 1) return;
    tdeInkFill(ctx, [[-TDE_HALF, 6]].concat(pts, [[TDE_HALF, 6]]), TDE_BASE, 3.2);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round'; poly(ctx, pts); ctx.stroke();
  },
};

// ---------- a chamada e a palma ----------
Object.assign(FXP.moves, {
  tdeXCallFx(F, view) {
    if (view.extra) view.extra.gather = 1;
    Kairos.grade({ sat: 0.82, tint: [0.84, 1, 1.1], contrast: 1.1 }, 1.2, 0.8);
    Effects.spawn('tdeRecallLines', { slot: F.slot, life: 0.7 });
    Effects.spawn('tdeXFeetFlow', { x: F.x, life: 0.9 });
  },
  tdeXPalmFx(F, view) {
    const p = view.S.hF;
    Kairos.wave(p[0], p[1], { amp: 22, r: 420, life: 0.4 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 16, alpha: 0.5 });
  },
});

Object.assign(FXP.events, {
  // o dano extra aparece em cima de quem vai pagar
  tdeMaePull(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('tdeXDrainFx', { floor: e.floor, ax: e.ax, life: 0.9 });
    if (e.extra > 0) Effects.spawn('tdeTag', { p: [D.x, D.y - 260], text: `A ÁGUA TODA: ${e.extra}`, color: '#bdf2f8', size: 34, life: 1.6 });
  },
});

let tdeXRefs = { mother: null, sphere: null, sphereB: null };
Object.assign(Supreme.extra, {
  // a água corre para ela e o ar para
  tdeXDrain(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.1, 0.5);
    Sound.sfx('tdeDrain', 1);
    Effects.spawn('tdeXFeetFlow', { x: A.x, life: 1.1 });
    Kairos.grade({ sat: 0.7, tint: [0.84, 0.98, 1.1], contrast: 1.12 }, 2, 0.9);
    Kairos.ramp(0.8, 0.6);
    Kairos.gust(A.x, -A.face * 500, 500);
  },
  tdeXHum() { Sound.sfx('tdeSing', 1); Kairos.shot({ dur: 0.8, zoom: [[0, 0], [0.8, 0.04]], dutch: [[0, 0], [0.8, -1]] }); },
  // a onda sobe atrás dela
  tdeXWave(e, G, A) {
    Effects.spawn('tdeXWall', { dir: A.face, ax: A.x, slot: A.slot, life: 3 });
    Sound.sfx('tdeRumble', 1);
    Camera.shake(10, 1.2);
    Kairos.wave(A.x, -80, { amp: 22, r: 700, life: 1 });
    Kairos.shot({ dur: 1.3, zoom: [[0, 0], [1.3, -0.06]], panY: [[0, 0], [1.3, -180]] }, { dir: A.face });
  },
  tdeXRoar(e, G, A) {
    Sound.sfx('tdeWaveBig', 1); Sound.sfx('tdeTsunami', 0.7);
    Camera.shake(16, 1);
    Kairos.debris('drop', A.x, -520, 30, { spread: 360, speed: 900, size: 12, life: 1.8, colors: TDE_COLORS, z: 120, vz: 200 });
    Kairos.chroma(0.5, 0.7);
  },
  tdeXCurl(e, G, A) { Kairos.shot({ dur: 0.34, zoom: [[0, 0], [0.34, 0.1]], dutch: [[0, 0], [0.34, 2.4]] }, { dir: A.face }); },
  // engole: a cortina varre a tela e a câmera afunda
  tdeXSwallow(e, G, A) {
    Effects.spawn('tdeXSwallow', { dir: A.face, life: 0.34 });
    Kairos.impactFrame(2, { ink: [4, 24, 34], paper: [190, 240, 248] });
    Kairos.wave(A.x, -300, { amp: 45, r: 1200, life: 0.7 });
    Camera.shake(26, 0.5);
    Sound.sfx('tdeCrush', 0.7); Sound.sfx('tdeSplashBig', 1);
  },
  // debaixo d'água: o som abafa, a cor esfria, a câmera boia
  tdeXDeep(e, G, A, D) {
    Effects.spawn('tdeXDeep', { life: 6 });
    Effects.spawn('tdeXVeil', { life: 6 });
    // entra na lista antes da esfera, para ficar atrás dela; o corpo só nasce quando ela sobe
    tdeXRefs.mother = Effects.spawn('tdeXMother', { life: 5 });
    Kairos.grade({ sat: 0.72, tint: [0.66, 0.94, 1.16], contrast: 1.12 }, 2.7, 1);
    Kairos.light(D.x, -520, [120, 220, 255], 640, 2.6, 0.7);
    Kairos.shot({ dur: 2.5, dutch: [[0, 0], [0.8, 1.2], [1.6, -1.2], [2.5, 0]], panY: [[0, 0], [0.9, -14], [1.8, 10], [2.5, 0]] }, { dir: A.face });
    Sound.sfx('tdeUnder', 1);
    if (typeof Music !== 'undefined') Music.duck(0.05, 0.2);
  },
  // a esfera se fecha em quem se debate
  tdeXSphere(e, G, A, D) {
    tdeXRefs.sphereB = Effects.spawn('tdeXSphere', { target: D.slot, back: true, life: 5, layer: 'back' });
    tdeXRefs.sphere = Effects.spawn('tdeXSphere', { target: D.slot, life: 5, layer: 'front' });
    Sound.sfx('tdeBubble', 1);
  },
  // do escuro, ela
  tdeXMother(e, G, A, D) {
    const owner = tdeXRefs.mother;
    if (!owner) return;
    owner.C = new TdeMother(D.x + A.face * 40, -260, -A.face);
    Effects.spawn('tdeXHands', { owner, target: D.slot, sphere: tdeXRefs.sphere, life: 5 });
    Kairos.shot({ dur: 1.5, panY: [[0, 0], [0.5, -150], [1.1, -150], [1.5, -40]], zoom: [[0, 0], [1.5, -0.06]] }, { dir: A.face });
    Sound.sfx('tdeRumble', 0.8); Sound.sfx('tdeSing', 0.9, { pitch: 0.5 });
  },
  tdeXEyes(e, G) {
    Kairos.impactFrame(2, { ink: [2, 18, 28], paper: [200, 250, 255] });
    Kairos.bloom(1, 0.7); Kairos.chroma(0.7, 0.4);
    Sound.sfx('tdeEyes', 1);
    Camera.shake(8, 0.3);
    void G;
  },
  // aperto: a mão fecha, a esfera encolhe e o som range
  tdeXSqueeze(e, G, A, D) {
    if (tdeXRefs.sphere) { tdeXRefs.sphere.pulse = 1; tdeXRefs.sphereB.pulse = 1; }
    if (tdeXRefs.mother && tdeXRefs.mother.C) tdeXRefs.mother.C.sq = 1;
    Kairos.wave(D.x, D.y - 106, { amp: 26, r: 520, life: 0.35 });
    Kairos.shot('bump', { dir: A.face });
    Camera.shake(11, 0.26);
    Particles.burst(PT.SPARK, D.x, D.y - 106, 14, { spread: 360, speed: 420, size: 3, life: 0.4, drag: 3, rgb: TDE_FOAM_RGB });
    Sound.sfx('tdeCreak', 1);
  },
  // a pressão no máximo: a tela treme e fica surda um instante
  tdeXPress(e, G, A, D) {
    if (tdeXRefs.sphere) { tdeXRefs.sphere.pulse = 1.6; tdeXRefs.sphereB.pulse = 1.6; }
    Kairos.blur(D.x, D.y - 106, 0.6, 0.4);
    Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.4, 0.12]], dutch: [[0, 0], [0.4, -2]] }, { dir: A.face });
    Camera.shake(18, 0.42);
    Kairos.ramp(0.5, 0.36);
    Sound.sfx('tdeCreak', 1, { pitch: 0.7 });
  },
  // implode e explode
  tdeXBurst(e, G, A, D) {
    const x = D.x, y = D.y - 106;
    Kairos.impactFrame(4, { ink: [3, 28, 40], paper: [224, 250, 252] });
    Kairos.wave(x, y, { amp: 45, r: 1400, life: 1 });
    Kairos.blur(x, y, 1, 0.6);
    Kairos.chroma(1, 0.7);
    Kairos.debris('drop', x, y, 60, { spread: 360, speed: 1500, size: 13, life: 2.2, colors: TDE_COLORS, z: 120, vz: 400 });
    Kairos.debris('tdeShellBit', x, y, 14, { spread: 360, speed: 1100, size: 11, color: 0xf0e2c4, life: 2, z: 80, vz: 300 });
    Kairos.shot({ dur: 1.2, zoom: [[0, 0], [0.05, 0.14], [0.5, 0.05], [1.2, 0]], dutch: [[0, 0], [0.05, -4], [0.5, 1.2], [1.2, 0]] }, { dir: A.face });
    Effects.spawn('tdeStar', { p: [x, y], size: 280, spikes: 18, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 900, w: 14, color: '230,251,255', life: 0.5 });
    Camera.shake(30, 0.8);
    Sound.sfx('tdeCrush', 1);
  },
  // e tudo desaba
  tdeXTsunami(e, G, A) {
    Effects.spawn('tdeXTsunami', { dir: A.face, x0: A.x - A.face * 800, life: 1 });
    Effects.spawn('tdeXRisingFloor', { life: 1.6 });
    Kairos.shot('final', { dir: A.face });
    Camera.shake(22, 1.2);
    Sound.sfx('tdeTsunami', 1);
    Kairos.grade({ sat: 0.86, tint: [0.84, 1, 1.08], contrast: 1.06 }, 1.3, 0.7);
  },
  tdeXSettle(e, G, A) {
    Sound.sfx('tdeDrip', 1); Sound.sfx('tdeSing', 0.5);
    Kairos.debris('drop', A.x, -700, 22, { spread: 80, dir: 90, speed: 600, size: 8, life: 1.6, colors: TDE_COLORS, z: 40, vz: 0 });
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
  },
});
