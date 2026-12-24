// Sibila, o Oráculo dos Hábitos: o supremo EU JÁ SABIA. A íris de uma lente se abre a partir dela e o palco vira uma
// PÁGINA DO CADERNO: papel pautado, margem magenta, o chão riscado a lápis. O tempo parou: o rival está imóvel e é o
// FANTASMA dele, recortado em papel-carbono, que tenta as ações que ele mais usou nesta partida, com as animações
// verdadeiras dele. As oito cartas ficam enfileiradas no alto, com os risquinhos da contagem; a da vez desce e, quando ele
// erra, leva o carimbo. A oitava vira e está em branco. No fim o som some, ela carimba e a página rasga ao meio, devolvendo o
// palco. Só apresentação: posições e danos estão em moves/sibila-special.js (CINE.sblEuJaSabia).
'use strict';

const sblXOn = M => !!(M && M.cine && M.cine.id === 'sblEuJaSabia');
const sblXF = env => env.M.cine.f + (env.alpha || 0);

// o quanto a página cobre o palco (0–1): abre em íris de 2 a 18 e rasga depois do golpe final
const sblXOpen = f => Ease.o(clamp((f - 2) / 16, 0, 1));
const sblXRip = f => Ease.i(clamp((f - SBL_X_FINAL) / 18, 0, 1));

// a página: papel pautado, margem e o chão a lápis, dentro do recorte corrente
function sblXPage(ctx, cx, t) {
  ctx.fillStyle = '#efe5cd'; ctx.fillRect(cx - 1700, -1300, 3400, 1800);
  ctx.strokeStyle = 'rgba(18,52,59,0.16)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let y = -1280; y < -10; y += 40) { ctx.moveTo(cx - 1700, y); ctx.lineTo(cx + 1700, y); } ctx.stroke();
  ctx.strokeStyle = 'rgba(196,62,123,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 420, -1300); ctx.lineTo(cx - 420, 400); ctx.moveTo(cx - 412, -1300); ctx.lineTo(cx - 412, 400); ctx.stroke();
  // as anotações: frases de rabisco nas margens
  ctx.strokeStyle = 'rgba(52,44,36,0.4)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) {
    const x = cx + s * (s < 0 ? 760 : 470), y = -1000 + i * 40 - 10; let px = x;
    for (let w = 0; w < 5; w++) { const l = 18 + SBL_D_SCRIBE[(i * 3 + w * 5 + (s > 0 ? 2 : 0)) % 8] * 42; ctx.moveTo(px, y); ctx.quadraticCurveTo(px + l * 0.3, y - 9, px + l * 0.5, y); ctx.quadraticCurveTo(px + l * 0.8, y + 7, px + l, y - 2); px += l + 12; }
  }
  ctx.stroke();
  // o chão: três traços de lápis e a hachura embaixo
  ctx.fillStyle = 'rgba(18,52,59,0.1)'; ctx.fillRect(cx - 1700, 2, 3400, 500);
  const jit = Math.floor(t / 7) % 3;
  for (let i = 0; i < 3; i++) sblDLine(ctx, [[cx - 1700, 2 + i * 3 + (jit === i ? 1.5 : 0)], [cx - 300, 1 + i * 2], [cx + 500, 4 + i * 2], [cx + 1700, 2 + i * 3]], 'rgba(11,20,23,0.75)', 2.2);
  ctx.strokeStyle = 'rgba(11,20,23,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -1700; x < 1700; x += 26) { ctx.moveTo(cx + x, 14); ctx.lineTo(cx + x - 60, 90); } ctx.stroke();
}
FXD.sblXPaper = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sblXOn(M) || !Number.isFinite(e.vx)) { e.life = age; return; }
    const f = sblXF(env), rip = sblXRip(f), open = sblXOpen(f);
    if (rip >= 1) return;
    if (rip <= 0) {
      ctx.save(); circle(ctx, e.ax, -150, 30 + open * 1900); ctx.clip(); sblXPage(ctx, e.vx, f); sblXDiagram(ctx, e, f); ctx.restore();
      if (open < 1) { ctx.strokeStyle = SBL_INK; ctx.lineWidth = 26; circle(ctx, e.ax, -150, 30 + open * 1900); ctx.stroke(); ctx.strokeStyle = SBL_C.copper; ctx.lineWidth = 14; ctx.stroke(); }
      return;
    }
    // a página rasga na diagonal e as metades vão embora
    const jag = []; for (let i = 0; i <= 26; i++) jag.push([e.vx + (i / 26 - 0.5) * 900 * e.side + (i % 2 ? 22 : -22), -1300 + i * 70]);
    for (const q of [-1, 1]) {
      ctx.save(); ctx.translate(q * rip * 1100, rip * rip * 260); ctx.rotate(q * rip * 0.16);
      ctx.beginPath(); jag.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(e.vx + q * 2400, 600); ctx.lineTo(e.vx + q * 2400, -1300); ctx.closePath(); ctx.clip();
      sblXPage(ctx, e.vx, f); sblDLine(ctx, jag, '#ffffff', 26); sblDLine(ctx, jag, SBL_INK, 5); ctx.restore();
    }
  },
};
// o diagrama em volta do rival: o círculo medido, as marcas de grau e a mira que acompanha a batida
function sblXDiagram(ctx, e, f) {
  const a = clamp((f - 18) / 16, 0, 1);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a * 0.75; ctx.translate(e.vx, -112); ctx.strokeStyle = 'rgba(18,52,59,0.7)'; ctx.lineWidth = 2.4;
  circle(ctx, 0, 0, 178 * Ease.o(a)); ctx.stroke(); ctx.setLineDash([9, 8]); circle(ctx, 0, 0, 226); ctx.stroke(); ctx.setLineDash([]);
  const turn = f * 0.006;
  for (let i = 0; i < 48; i++) { const q = i * TAU / 48 + turn, r = i % 4 ? 186 : 200; ctx.beginPath(); ctx.moveTo(Math.cos(q) * 178, Math.sin(q) * 178); ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(196,62,123,0.55)'; ctx.beginPath(); ctx.moveTo(-250, 0); ctx.lineTo(250, 0); ctx.moveTo(0, -250); ctx.lineTo(0, 112); ctx.stroke(); ctx.restore();
}

// ---------- o fantasma ----------
// a animação verdadeira do rival para cada símbolo, com o quadro em que o gesto é mais claro
function sblXGhostAnim(D, sym) {
  const C = CHARS[D.char], mv = sym < 4 ? C.moves[['L1', 'H', 'K', 'SN'][sym]] : null;
  if (mv) { const A = C.anims[mv.animId]; if (A) return { A, at: (mv.s || 8) + 1 }; }
  const id = sym === 4 ? 'jump' : sym === 5 ? 'block' : sym === 6 ? 'dash' : sym === 7 ? 'backdash' : 'idle';
  return { A: C.anims[id] || C.anims.idle, at: sym === 4 ? 12 : 8 };
}
// a pose do fantasma no instante u (0–1; 1 = a batida): { S } já no mundo
function sblXGhostPose(e, D, view, sym, u) {
  const g = sblXGhostAnim(D, sym);
  if (!g.A || !view || !view.R) return null;
  const P = sampleAnim(g.A, g.at * u, new Float32Array(NP)), f = -e.side, w = Ease.o(u);
  const dx = sym === 6 ? 120 * w : sym === 7 ? -120 * w : sym < 4 ? 20 * w : 0, dy = sym === 4 ? -150 * w : 0;
  if (PX.vis !== undefined) P[PX.vis] = 1;
  return solvePose(P, view.R, e.vx + f * dx, dy, f);
}
function sblXGhost(ctx, S, a, fill) {
  const s = S.R ? S.R.s : 1, hr = S.R ? S.R.hr : 18, legs = [[S.hip, S.kB, S.fB], [S.hip, S.kF, S.fF]], arms = [[S.sh, S.eB, S.hB], [S.sh, S.eF, S.hF]], fin = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
  if (![S.hip, S.neck, S.head, ...legs.flat(), ...arms.flat()].every(fin)) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col] of [[7, SBL_INK], [2.4, `rgba(${SBL_FX_PAPER},0.9)`], [-1.6, fill]]) {
    ctx.strokeStyle = col; ctx.fillStyle = col;
    const bone = (p, k) => { ctx.lineWidth = k * s + w; poly(ctx, p); ctx.stroke(); };
    if (fin(S.tip) && Math.hypot(S.tip[0] - S.hF[0], S.tip[1] - S.hF[1]) > 30) bone([S.hF, S.tip], 5);
    for (const l of legs) bone(l, 15); bone([S.hip, S.neck], 24); for (const l of arms) bone(l, 11);
    circle(ctx, S.head[0], S.head[1], hr + w / 2); ctx.fill();
  }
  ctx.restore();
}
FXD.sblXGhosts = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sblXOn(M) || !Number.isFinite(e.vx) || !e.order) { e.life = age; return; }
    const f = sblXF(env), D = M.fighters[1 - M.cine.a], view = typeof G !== 'undefined' && G.views ? G.views[D.slot] : null;
    SBL_X_AT.forEach((t, k) => {
      const q = f - t;
      if (q < 0 || q > SBL_X_GAP + 8) return;
      const sym = e.order[k], u = clamp(q / SBL_X_HIT, 0, 1), gone = clamp((q - SBL_X_HIT - 2) / 14, 0, 1);
      ctx.save(); ctx.translate(0, gone * 26);
      for (const [d, a] of [[0.34, 0.22], [0.17, 0.4], [0, 0.9]]) {
        const S = sblXGhostPose(e, D, view, sym, Math.max(0, u - d));
        if (S) sblXGhost(ctx, S, a * (1 - gone) * Math.min(1, q / 3), d ? 'rgba(43,113,120,0.55)' : 'rgba(63,143,150,0.86)');
      }
      ctx.restore();
    });
  },
};

// ---------- as oito cartas ----------
// a fila é presa à tela (embaixo das barras), não ao mundo: a câmera da cena não a corta
const SBL_X_TALL = 0.15, SBL_X_FROM_TOP = 0.245;
function sblXRow(env) {
  const V = env.V, cam = env.cam;
  if (!V || !cam || !(cam.s > 0)) return { x: 0, y: -318, H: 84 };
  return { x: cam.x, y: cam.y + (SBL_X_FROM_TOP - 0.5) * V.h / cam.s, H: Math.min(SBL_X_TALL * V.h, V.w * 0.115) / cam.s };
}
// lugar de cada carta na fila
const sblXSlot = (e, R, i) => [R.x + e.side * (i - 3.5) * R.H * 0.9, R.y - Math.sin(i / 7 * Math.PI) * R.H * 0.16];
// a mão que mostra a carta em branco
const sblXHand = (e, S) => [S.hF[0] + e.side * 30, S.hF[1] - 16];
function sblXBlankCard(ctx, H, sx) {
  ctx.scale(Math.max(0.06, Math.abs(sx)), 1); sblCardPath(ctx, H * SBL_OV_ASPECT, H, H * 0.12); ctx.strokeStyle = SBL_INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#fffaf0'; ctx.fill();
}
// a carta em branco na mão, até o carimbo
FXD.sblXHeld = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sblXOn(M) || !Number.isFinite(e.vx)) { e.life = age; return; }
    const f = sblXF(env), A = G.views && G.views[M.cine.a];
    if (f < SBL_X_BLANK + 12 || f >= SBL_X_FINAL || !A || !A.S) return;
    const p = sblXHand(e, A.S);
    ctx.translate(p[0], p[1]); ctx.rotate(0.08 * e.side); sblXBlankCard(ctx, sblXRow(env).H * 0.8, 1);
  },
};
// a contagem em risquinhos, de cinco em cinco
function sblXTally(ctx, x, y, n) {
  const m = Math.min(15, Math.round(n));
  for (let i = 0; i < m; i++) { const g = Math.floor(i / 5), c = i % 5, x0 = x + (g - (Math.ceil(m / 5) - 1) / 2) * 24 - 9; sblDLine(ctx, c === 4 ? [[x0 - 3, y + 8], [x0 + 16, y - 6]] : [[x0 + c * 4.6, y - 6], [x0 + c * 4.6 - 1, y + 7]], SBL_INK, 2.4); }
}
FXD.sblXCards = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sblXOn(M) || !Number.isFinite(e.vx) || !e.order) { e.life = age; return; }
    const f = sblXF(env), R = sblXRow(env), out = clamp((f - SBL_X_FINAL) / 14, 0, 1), A = G.views && G.views[M.cine.a];
    if (out >= 1) return;
    for (let i = 7; i >= 0; i--) {
      const q = clamp((f - SBL_X_DEAL - i * 3) / 13, 0, 1);
      if (q <= 0) continue;
      const home = sblXSlot(e, R, i), from = [e.ax, -170], u = Ease.o(q), last = i === 7, at = SBL_X_AT[i];
      let x = lerp(from[0], home[0], u), y = lerp(from[1], home[1], u) - Math.sin(Math.PI * q) * 60, H = R.H, flip = (1 - u) * Math.PI * 3, sym = e.order[i], rot = (i - 3.5) * 0.035 * e.side;
      const mine = i < SBL_X_BEATS ? clamp((f - at) / 6, 0, 1) * (1 - clamp((f - at - SBL_X_GAP + 3) / 6, 0, 1)) : 0;
      // a da vez cresce e desce um palmo; depois volta carimbada
      if (mine > 0) { H *= 1 + 0.42 * Ease.io(mine); y += 18 * Ease.io(mine); rot *= 1 - mine; }
      // a oitava: desce até a mão dela, vira e está em branco
      if (last && f >= SBL_X_BLANK) {
        if (f >= SBL_X_BLANK + 12) continue;             // daqui em diante ela está na mão (sblXHeld, na frente)
        const w = Ease.io(clamp((f - SBL_X_BLANK) / 12, 0, 1)), to = A && A.S ? sblXHand(e, A.S) : home;
        x = lerp(home[0], to[0], w); y = lerp(home[1], to[1], w); flip = w * TAU; H = R.H * lerp(1, 0.8, w);
        if (w > 0.5) sym = -1;
      }
      ctx.save(); ctx.globalAlpha *= (1 - out) * (i >= SBL_X_BEATS && !last && f > SBL_X_BLANK ? 0.45 : 1); ctx.translate(x + e.side * out * (i - 3.5) * 90, y - out * 160); ctx.rotate(rot + out * (i - 3) * 0.5);
      const sx = Math.cos(flip);
      if (sym >= 0) sblOverCard(ctx, { sym, H, dir: -e.side, marks: 0, seal: -1, close: 0, sx, t: 0 });
      else sblXBlankCard(ctx, H, sx);
      if (sym >= 0 && u >= 1 && !(last && f >= SBL_X_BLANK) && Math.abs(sx) > 0.9) sblXTally(ctx, 0, H * 0.72, e.tally ? e.tally[i] : 0);
      ctx.restore();
      if (i < SBL_X_BEATS && f >= at + SBL_X_HIT) {
        const k = clamp((f - at - SBL_X_HIT) / 5, 0, 1);
        ctx.save(); ctx.globalAlpha *= (1 - out) * k; ctx.translate(x, y - H * 0.1); ctx.rotate(-0.25); const r = H * 0.42 * lerp(1.8, 1, Ease.o(k));
        ctx.lineCap = 'round'; for (const [w, c] of [[13, SBL_INK], [7, SBL_C.magenta]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(-r * 0.15, r * 0.55); ctx.lineTo(r * 0.8, -r * 0.65); ctx.stroke(); }
        ctx.restore();
      }
    }
  },
};

Object.assign(FXP.events, {
  // a entrada da cinemática: guarda a ordem das cartas e abre as quatro camadas
  sblXSetup(e, G) {
    const A = G.M && G.M.fighters[e.slot], o = { vx: e.vx, ax: A ? A.x : e.vx, side: e.side, order: e.order, tally: e.tally };
    for (const t of ['sblXPaper', 'sblXCards', 'sblXGhosts', 'sblXHeld']) Effects.spawn(t, Object.assign({ life: 6 }, o));
    if (typeof Music !== 'undefined' && Music.duck) Music.duck(0.15, 3.2);
  },
});
Object.assign(Supreme.extra, {
  sblXInk(e, G, A) { sfxAt('sblXStop', 1, A.x); if (sblK4()) Kairos.wave(A.x, A.y - 150, { amp: 22, r: 700, life: 0.5 }); },
  sblXDeal(e, G, A) { sfxAt('sblXDeal', 0.9, A.x); const v = G.views[A.slot]; if (v && v.extra) v.extra.flip(0.8); },
  // cada tentativa: a carta desce, o papel vira, um ponto do acorde
  sblXTry(e, G, A) { const v = G.views[A.slot]; sfxAt('sblTurn', 0.7, A.x); if (v && v.S) Effects.spawn('sblPassage', { x0: v.S.hip[0], x1: v.S.hip[0] + (v.S.face < 0 ? -1 : 1) * 60, peak: 0, life: 0.4 }); if (v && v.extra) v.extra.gear = (v.extra.gear || 0) + 1; },
  sblXBlank(e, G, A) { sfxAt('sblEmpty', 1, A.x); },
  sblXHush(e, G, A) { if (sblK4()) Kairos.impactFrame(3, { ink: [11, 20, 23], paper: [239, 229, 205] }); },
});
