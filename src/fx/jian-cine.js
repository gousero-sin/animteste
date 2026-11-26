// Lótus das Dez Mil Lâminas: o supremo da Cultivadora. O céu vira entardecer frio de montanha, com a lua grande e faixas de nuvem;
// as cinco espadas sobem em halo; ela pisa numa e sobe; as cinco viram mil, num anel que gira em volta do oponente; o anel se
// dobra em pétalas e o lótus de lâminas abre (três voltas de pétalas, cada pétala um leque de espadas sobre uma pétala de qi);
// a cada gesto dela o lótus fecha e corta; no fim vira botão, ela ergue as mãos e a espada do céu (do tamanho da tela) desce no
// botão; as pétalas explodem, as espadas chovem e cravam no palco, e as cinco voltam para a órbita.
// Tudo é apresentação, dirigido pelo quadro da cinemática (M.cine.f); o roteiro e o dano estão em CINE.feiLotus (jian-special.js).
'use strict';

const feiCineF = env => { const c = env.M && env.M.cine; return c && c.id === 'feiLotus' ? c.f : -1; };
const FEI_X_THOUSAND = 64;

// abertura do lótus no quadro f: 0 fechado (botão) a 1 aberto, com o fechar-e-cortar de cada gesto
function feiLotusOpen(f) {
  if (f < 100) return 0;
  let o = Ease.o(clamp((f - 100) / 36, 0, 1));
  for (const [hf] of FEI_X_DMG) { const d = f - (hf - 3); if (d >= 0 && d < 12) o *= 1 - 0.55 * Math.sin(d / 12 * Math.PI); }
  if (f >= 232) o *= 1 - 0.85 * Ease.io(clamp((f - 232) / 12, 0, 1));
  return o;
}
function feiVictim(env) { const c = env.M.cine; return c ? env.M.fighters[1 - c.a] : null; }

// ---------- o céu ----------
FXD.feiXSkyFx = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = feiCineF(env), V = env.V, t = env.time;
    if (f < 0) { e.life = Math.min(e.life, age); return; }
    const a = f < 24 ? f / 24 : f > 300 ? clamp(1 - (f - 300) / 30, 0, 1) : 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
    g.addColorStop(0, '#1b2a55'); g.addColorStop(0.45, '#4a6fa8'); g.addColorStop(0.78, '#a9c8e6'); g.addColorStop(1, '#dde9f4');
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // a lua grande, com contorno
    const mx = V.x + V.w * 0.72, my = V.y + V.h * 0.26, mr = V.h * 0.17;
    ctx.fillStyle = '#f4f1e2'; circle(ctx, mx, my, mr); ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,90,0.7)'; ctx.lineWidth = V.h * 0.004; ctx.stroke();
    ctx.fillStyle = 'rgba(200,210,220,0.5)';
    for (const [dx, dy, r] of [[-0.3, -0.2, 0.18], [0.25, 0.1, 0.12], [-0.05, 0.35, 0.1]]) { circle(ctx, mx + dx * mr, my + dy * mr, r * mr); ctx.fill(); }
    // montanhas em silhueta e faixas de nuvem que correm
    ctx.fillStyle = '#26365f';
    ctx.beginPath(); ctx.moveTo(V.x, V.y + V.h);
    for (let i = 0; i <= 12; i++) ctx.lineTo(V.x + V.w * i / 12, V.y + V.h * (0.66 + 0.12 * Math.abs(Math.sin(i * 1.9 + 0.4))));
    ctx.lineTo(V.x + V.w, V.y + V.h); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const y = V.y + V.h * (0.32 + i * 0.12), x0 = V.x + ((t * (18 + i * 8) + i * 300) % (V.w + 600)) - 300;
      ctx.fillStyle = i % 2 ? 'rgba(232,242,252,0.85)' : 'rgba(200,220,242,0.8)';
      ctx.strokeStyle = 'rgba(30,50,90,0.6)'; ctx.lineWidth = V.h * 0.003;
      ctx.beginPath(); ctx.ellipse(x0, y, V.w * 0.2, V.h * 0.022, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x0 + V.w * 0.42, y + V.h * 0.03, V.w * 0.14, V.h * 0.018, 0, 0, TAU); ctx.fill(); ctx.stroke();
    }
    // a faixa clara onde estão os lutadores (eles precisam de fundo claro)
    const b = ctx.createLinearGradient(0, V.y + V.h * 0.55, 0, V.y + V.h);
    b.addColorStop(0, 'rgba(226,238,250,0)'); b.addColorStop(1, 'rgba(226,238,250,0.85)');
    ctx.fillStyle = b; ctx.fillRect(V.x, V.y + V.h * 0.55, V.w, V.h * 0.45);
    ctx.restore();
  },
};

// ---------- as mil lâminas e o lótus ----------
// uma pétala de qi (forma opaca com contorno), apontada para o ângulo th, com comprimento r
function feiPetal(ctx, cx, cy, th, r, w, fill) {
  const tip = [cx + Math.cos(th) * r, cy + Math.sin(th) * r], nx = -Math.sin(th), ny = Math.cos(th);
  const m = [cx + Math.cos(th) * r * 0.5, cy + Math.sin(th) * r * 0.5];
  feiInkFill(ctx, catmullPts([[cx, cy], [m[0] + nx * w, m[1] + ny * w], tip, [m[0] - nx * w, m[1] - ny * w], [cx, cy]], 3), fill, 3.2);
  ctx.strokeStyle = 'rgba(40,90,150,0.5)'; ctx.lineWidth = 1.6;
  poly(ctx, [[cx + Math.cos(th) * r * 0.15, cy + Math.sin(th) * r * 0.15], [cx + Math.cos(th) * r * 0.85, cy + Math.sin(th) * r * 0.85]]); ctx.stroke();
}
FXD.feiXLotusFx = {
  life: 7,
  draw(ctx, e, age, env) {
    const f = feiCineF(env), D = feiVictim(env), t = env.time, B = feiB();
    if (f < 0 || !D || f > 300) { e.life = Math.min(e.life, age); return; }
    const c = [D.x, D.y - 104], back = e.back;
    // o anel das mil: aparece de f 70 a 100, gira, e de 100 em diante se dobra no lótus
    if (f >= 66 && f < 128) {
      const n = Math.round(FEI_X_THOUSAND * clamp((f - 66) / 30, 0, 1)), shrink = Ease.io(clamp((f - 100) / 28, 0, 1));
      const R = lerp(460, 200, shrink);
      for (let i = 0; i < n; i++) {
        const th = i / FEI_X_THOUSAND * TAU + t * 0.6, depth = Math.sin(th);
        if ((depth < 0) !== back) continue;
        const x = c[0] + Math.cos(th) * R, y = c[1] + Math.sin(th) * R * 0.42;
        const a = Math.atan2(c[1] - y, c[0] - x), L = FEI_SW_L * (0.7 + 0.25 * (depth + 1) / 2);
        ctx.save(); ctx.globalAlpha = 1 - shrink * 0.6;
        feiSword(ctx, x - Math.cos(a) * L * 0.5, y - Math.sin(a) * L * 0.5, a, L, B, { glow: 0.4 });
        ctx.restore();
      }
    }
    if (f < 100) return;
    // o lótus: três voltas de pétalas, cada pétala com três espadas em leque
    const open = feiLotusOpen(f), boom = f >= FEI_X_FINAL ? Ease.o(clamp((f - FEI_X_FINAL) / 20, 0, 1)) : 0;
    const rings = [[8, 250, 0.0, '#eaf6ff'], [10, 190, 0.3, '#bfe4fb'], [12, 130, 0.15, '#ffffff']];
    for (const [n, R0, ph, fill] of rings) {
      for (let i = 0; i < n; i++) {
        const th = -Math.PI / 2 + (i + ph) / n * TAU, depth = Math.sin(th + Math.PI / 2) * -1;
        const front = Math.cos(th) * (D.face || 1) > 0.2;
        if (front === back) continue;
        // aberto: a pétala deita para fora; fechado: aponta para o alto, sobre o oponente
        const lean = lerp(-Math.PI / 2 + (th + Math.PI / 2) * 0.12, th, open);
        const R = R0 * (0.55 + 0.45 * open) + boom * 500;
        ctx.save(); ctx.globalAlpha = 1 - boom;
        const base = [c[0] + Math.cos(th) * 30 * open, c[1] + 120 * (1 - open) * 0.3];
        feiPetal(ctx, base[0], base[1], lean, R, R * 0.2, fill);
        for (let k = -1; k <= 1; k++) {
          const a = lean + k * 0.12, L = FEI_SW_L * 0.82;
          const p = [base[0] + Math.cos(a) * R * 0.86, base[1] + Math.sin(a) * R * 0.86];
          feiSword(ctx, p[0] - Math.cos(a) * L, p[1] - Math.sin(a) * L, a, L, B, { glow: 0.5 });
        }
        ctx.restore();
        void depth;
      }
    }
  },
};
// a espada do céu: do tamanho da tela, desce de ponta no botão
FXD.feiXGiant = {
  life: 4,
  draw(ctx, e, age, env) {
    const f = feiCineF(env), D = feiVictim(env);
    if (f < 0 || !D || f > 300) { e.life = Math.min(e.life, age); return; }
    const L = 1100, tx = D.x, ty0 = D.y - 1900, ty1 = D.y - 70;
    const u = f < 262 ? 0.56 * Ease.o(clamp((f - 246) / 16, 0, 1)) : 0.56 + Ease.i2(clamp((f - 262) / 10, 0, 1)) * 0.44;
    const tipY = lerp(ty0, ty1, u), a = Math.PI / 2;
    ctx.save();
    ctx.globalAlpha = f > FEI_X_FINAL + 8 ? clamp(1 - (f - FEI_X_FINAL - 8) / 20, 0, 1) : 1;
    // halo de qi em volta da lâmina gigante: forma opaca, contorno
    feiInkFill(ctx, [[tx - 70, tipY - L], [tx + 70, tipY - L], [tx + 34, tipY - 60], [tx, tipY + 40], [tx - 34, tipY - 60]], 'rgba(168,226,255,0.55)', 4);
    feiSword(ctx, tx, tipY - L, a, L, feiB(), { glow: 1 });
    ctx.restore();
  },
};
// a chuva de depois: as espadas do lótus caem e cravam no palco
FXD.feiXRain = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age) {
    const rr = rng(e.seed), B = feiB(), L = FEI_SW_L * 0.85;
    ctx.globalAlpha = age > e.life - 0.4 ? (e.life - age) / 0.4 : 1;
    for (let i = 0; i < 18; i++) {
      const x = e.x + (rr() - 0.5) * 1100, t0 = rr() * 0.3, tilt = (rr() - 0.5) * 0.5, u = Ease.i2(clamp((age - t0) / 0.18, 0, 1));
      if (u <= 0) continue;
      const a = Math.PI / 2 + tilt, tip = [x, lerp(-900, 18, u)], pom = [tip[0] - Math.cos(a) * L, tip[1] - Math.sin(a) * L];
      ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + 2); ctx.clip();
      if (u < 1) feiFlightTrail(ctx, pom[0], pom[1], a, 120, 5);
      feiSword(ctx, pom[0], pom[1], a, L, B, { glow: 0.3 });
      ctx.restore();
    }
  },
};

Object.assign(FXP.events, {
  // o dano das espadas que estavam em órbita aparece em cima de quem vai pagar
  feiLotusCall(e, G) {
    const D = G.M.fighters[e.target];
    if (e.extra > 0) Effects.spawn('feiTag', { p: [D.x, D.y - 260], text: `${e.n} ESPADAS: +${e.extra}`, color: '#dff4ff', size: 34, life: 1.6 });
  },
});

let feiXRefs = { lotusB: null, lotusF: null, giant: null };
Object.assign(Supreme.extra, {
  feiXSky(e, G, A) {
    Effects.spawn('feiXSkyFx', { life: 7 });
    if (typeof Music !== 'undefined') Music.duck(0.12, 0.6);
    Kairos.grade({ sat: 0.82, tint: [0.88, 0.96, 1.12], contrast: 1.08 }, 5.4, 0.8);
    Sound.sfx('feiWind', 1); Sound.sfx('feiBell', 0.7);
    Kairos.gust(A.x, -A.face * 400, 600);
  },
  feiXRise(e, G, A, D, av) {
    if (av && av.extra) for (const q of av.extra.swarm.items) q.vy -= 500;
    Sound.sfx('feiChord', 1);
    Kairos.shot({ dur: 1.0, zoom: [[0, 0], [1, 0.05]], panY: [[0, 0], [1, -40]] }, { dir: A.face });
  },
  feiXStep(e, G, A) {
    Effects.spawn('feiRipple', { x: A.x, r1: 220, w: 8, life: 0.6 });
    Sound.sfx('feiRise', 1);
  },
  // as cinco viram mil
  feiXMultiply(e, G, A) {
    feiXRefs.lotusB = Effects.spawn('feiXLotusFx', { back: true, layer: 'back', life: 7 });
    feiXRefs.lotusF = Effects.spawn('feiXLotusFx', { back: false, layer: 'front', life: 7 });
    Sound.sfx('feiThousand', 1);
    Kairos.impactFrame(2, { ink: FEI_INK_RGB, paper: FEI_PAPER_RGB });
    Kairos.chroma(0.4, 0.5);
    Kairos.shot({ dur: 1.3, zoom: [[0, 0], [1.3, -0.08]] }, { dir: A.face });
  },
  feiXLotus(e, G, A, D) {
    Sound.sfx('feiFanOpen', 1); Sound.sfx('feiChord', 0.7);
    Kairos.light(D.x, D.y - 120, [160, 220, 255], 520, 2.4, 0.6);
  },
  feiXBloom(e, G, A, D) {
    Kairos.bloom(0.6, 0.6);
    Kairos.wave(D.x, D.y - 104, { amp: 18, r: 520, life: 0.5 });
    Kairos.shot({ dur: 0.8, dutch: [[0, 0], [0.4, 1.4], [0.8, 0]] }, { dir: A.face });
  },
  // fecha e corta: o lótus aperta, a câmera bate
  feiXClose(e, G, A, D) {
    Sound.sfx('feiLotusClose', 1);
    Kairos.wave(D.x, D.y - 104, { amp: 24, r: 460, life: 0.32 });
    Kairos.shot('bump', { dir: A.face });
    Camera.shake(10, 0.24);
  },
  feiXBud(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.02, 0.3);
    Sound.sfx('feiBell', 0.5);
    Kairos.grade({ sat: 0.6, tint: [0.84, 0.92, 1.16], contrast: 1.16 }, 1.4, 0.9);
    void D;
  },
  feiXHeaven(e, G, A, D) {
    feiXRefs.giant = Effects.spawn('feiXGiant', { life: 4 });
    Sound.sfx('feiChord', 1);
    Kairos.shot({ dur: 0.7, panY: [[0, 0], [0.4, -220], [0.7, -160]], zoom: [[0, 0], [0.7, -0.1]] }, { dir: A.face });
    void D;
  },
  feiXDescend(e, G, A) { Sound.sfx('feiDescend', 1); Kairos.blur(A.x, -600, 0.6, 0.3); },
  feiXStrike(e, G, A, D) {
    Sound.sfx('feiHeaven', 1);
    Kairos.debris('feiPetal', D.x, D.y - 110, 26, { spread: 360, speed: 1100, size: 14, life: 2.2, colors: [0xeaf6ff, 0xbfe4fb, 0xffffff], z: 120, vz: 260, floats: 1 });
    Kairos.debris('feiShard', D.x, D.y - 110, 20, { spread: 360, speed: 1300, size: 9, life: 1.6, colors: [0xeef4f8, 0xa8e2ff], z: 80, vz: 200 });
    Kairos.shot('final', { dir: A.face });
    Decals.crack(D.x, 160, 12, 6);
  },
  feiXScatter(e, G, A, D) {
    Effects.spawn('feiXRain', { x: D.x, life: 1.6 });
    Camera.shake(12, 0.6);
    Sound.sfx('feiStakeBig', 0.8);
  },
  feiXReturn(e, G, A) {
    Sound.sfx('feiHome', 1);
    Effects.spawn('feiGlint', { p: [A.x, A.y - 140], size: 40 });
    if (typeof Music !== 'undefined') Music.duck(1, 0.8);
  },
});
