// Qiu: o piso das Duas Liberdades, o aviso e o pulso do cerco (só apresentação). Lê os mesmos centros da simulação
// (F.wqiStones, F.wqiIntent) e desenha no plano do chão, depois dos objetos de fundo e antes das sombras.
//  - cada pedra: a pedra de porcelana com o recorte da base do dono (primeiro jogador: quatro dentes retos; segundo:
//    três cortes redondos), o anel de disputa de 24 u e os 12 tiques que se apagam enquanto o rival ocupa a ponta;
//  - a pedra mais velha do par leva o entalhe (é ela que sai quando uma terceira entra);
//  - pedras dos dois jogadores no mesmo ponto viram duas meias-luas, cada uma do seu lado;
//  - com o rival entre as duas: a linha do intervalo e as setas das saídas fechadas;
//  - enquanto SN/SF preparam: a cruz tracejada no ponto onde a pedra vai cair (vermelha se a distância não vale).
// Contorno de tinta e halo claro em tudo: lê na neve, na lava e a 30% do tamanho.
'use strict';

// o recorte da base: dentes retos (slot 0) ou cortes redondos (slot 1)
function wqiFloorBase(ctx, x, slot, r) {
  ctx.fillStyle = slot === 1 ? '#3a342c' : '#cfc6b4';
  if (slot === 1) for (const d of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.ellipse(x + d * r, 1.5, 2.6, 1.6, 0, 0, TAU); ctx.fill(); }
  else for (const d of [-0.75, -0.25, 0.25, 0.75]) ctx.fillRect(x + d * r - 1.6, 0, 3.2, 3);
}
// uma pedra no piso, inteira ou só a meia-lua de um lado (half: -1 esquerda, 1 direita)
function wqiFloorStone(ctx, x, slot, alpha, half = 0) {
  const r = 12;
  ctx.save(); ctx.globalAlpha *= alpha;
  if (half) { ctx.beginPath(); ctx.rect(half < 0 ? x - 40 : x, -40, 40, 50); ctx.clip(); }
  // halo claro de leitura e a sombra no piso
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, 0, r + 6, 4.5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, -7, r + 2, (r + 2) * 0.62, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#111923'; ctx.lineWidth = 2.4; ctx.stroke();
  wqiStone(ctx, x, -7, r, slot, 0.6);
  wqiFloorBase(ctx, x, slot, r);
  ctx.restore();
}
// o anel de disputa e os 12 tiques (os que o rival já tomou ficam apagados)
function wqiFloorRing(ctx, stone, slot, old) {
  const R = WQI_RADIUS, x = stone.x, taken = stone.contest || 0, rim = slot === 1 ? '17,25,35' : '243,227,196';
  ctx.save();
  ctx.strokeStyle = `rgba(${rim},0.55)`; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(x, -1, R, R * 0.2, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < WQI_CONTEST; i++) {
    const a = -Math.PI / 2 + i / WQI_CONTEST * TAU, gone = i < taken;
    const px = x + Math.cos(a) * R, py = -1 + Math.sin(a) * R * 0.2;
    ctx.fillStyle = gone ? 'rgba(185,76,63,0.9)' : `rgba(${rim},0.95)`;
    ctx.strokeStyle = '#111923'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(px, py, gone ? 1.4 : 2.3, gone ? 1 : 1.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // o entalhe da pedra mais velha: um corte em V no anel, do lado de cima
  if (old) {
    ctx.fillStyle = '#b94c3f'; ctx.strokeStyle = '#111923'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 4, -26); ctx.lineTo(x + 4, -26); ctx.lineTo(x, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
// a linha do intervalo e as duas setas fechadas, com o rival dentro
function wqiFloorSiege(ctx, a, b, aim) {
  const min = Math.min(a.x, b.x), max = Math.max(a.x, b.x);
  ctx.save();
  ctx.strokeStyle = aim ? 'rgba(213,144,83,0.95)' : 'rgba(17,25,35,0.55)'; ctx.lineWidth = aim ? 3 : 2;
  ctx.beginPath(); ctx.moveTo(min + 14, -2); ctx.lineTo(max - 14, -2); ctx.stroke();
  for (const [x, d] of [[min + 16, 1], [max - 16, -1]]) {
    ctx.fillStyle = aim ? '#d59053' : 'rgba(17,25,35,0.7)';
    ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + d * 10, -7); ctx.lineTo(x + d * 10, 3); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// a cruz de previsão: onde a pedra do SN/SF vai cair
// Duas passadas, como o halo das pedras: um traço de tinta largo e contínuo por baixo (lê na neve do templo) e a
// cor do dono tracejada por cima; no slot 1 (pedra clara) a ordem inverte, com halo creme e tinta por cima.
function wqiFloorPreview(ctx, x, valid, slot) {
  const cross = () => {
    ctx.beginPath(); ctx.moveTo(x - 16, -2); ctx.lineTo(x + 16, -2); ctx.moveTo(x, -18); ctx.lineTo(x, 6);
    if (!valid) { ctx.moveTo(x - 7, -9); ctx.lineTo(x + 7, 5); ctx.moveTo(x + 7, -9); ctx.lineTo(x - 7, 5); }
    ctx.stroke();
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = slot === 1 && valid ? 'rgba(243,227,196,0.95)' : 'rgba(17,25,35,0.92)';
  ctx.lineWidth = 5; cross();
  ctx.strokeStyle = !valid ? '#e0604f' : slot === 1 ? '#111923' : '#f9e7c6';
  ctx.lineWidth = 2.2; ctx.setLineDash([4, 3]); cross();
  ctx.setLineDash([]);
  // o ponto exato onde a pedra assenta
  ctx.fillStyle = valid ? '#d59053' : '#e0604f'; ctx.strokeStyle = 'rgba(17,25,35,0.92)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, -2, 3.2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// fora da luta (nocaute ou tempo esgotado) a regra não roda mais; na vista as pedras afundam no piso e somem
// em 0,4 s, sem anel, linha de cerco ou mira. A simulação continua com elas até o próximo round começar limpo.
const WQI_KO_FADE = 24;
function wqiArenaFade(M) {
  if (M.phase === 'fight' || M.phase === 'intro') return 1;
  return clamp(1 - (M.phaseT || 0) / WQI_KO_FADE, 0, 1);
}

// o gancho do render (src/engine/render.js): coordenadas do mundo, depois do fundo e antes das sombras
function wqiDrawArena(ctx, M) {
  if (!M || !M.fighters) return;
  const all = [];
  for (const F of M.fighters) if (F.char === 'weiqi' && Array.isArray(F.wqiStones)) for (const s of F.wqiStones) all.push({ s, F });
  const fade = wqiArenaFade(M);
  if (fade <= 0) return;
  if (fade < 1) {
    // o nocaute: as pedras perdem a cor, afundam e deixam só o recorte da base
    for (const { s, F } of all) {
      ctx.save(); ctx.globalAlpha *= fade; ctx.translate(0, (1 - fade) * 6);
      wqiFloorStone(ctx, s.x, F.slot, fade);
      ctx.restore();
    }
    return;
  }
  for (const F of M.fighters) {
    if (F.char !== 'weiqi' || !Array.isArray(F.wqiStones)) continue;
    const O = M.fighters[1 - F.slot], stones = F.wqiStones, aim = F.mv === 'SD~C';
    if (stones.length === 2 && wqiLiberties(F, O.x).closed && O.y > -1) wqiFloorSiege(ctx, stones[0], stones[1], aim);
    stones.forEach((s, i) => {
      // pisca nos últimos 60 quadros de vida
      const alpha = s.life < 60 ? 0.45 + 0.55 * (Math.floor(s.life / 6) % 2) : 1;
      const twin = all.find(o => o.F !== F && Math.abs(o.s.x - s.x) < 24);
      wqiFloorRing(ctx, s, F.slot, stones.length === 2 && i === 0);
      wqiFloorStone(ctx, s.x, F.slot, alpha, twin ? (F.slot === 0 ? -1 : 1) : 0);
    });
    const it = F.wqiIntent;
    if (it && it.kind === 'place' && F.st === 'attack') wqiFloorPreview(ctx, it.x, it.valid, F.slot);
  }
}

// o aviso: dois traços que correm do centro de cada pedra até o meio do intervalo, no tempo exato do pulso
FXD.wqiAimLine = {
  layer: 'back', life: 0.3,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), mid = (e.min + e.max) / 2;
    ctx.save();
    ctx.lineCap = 'round';
    for (const x0 of [e.min, e.max]) {
      const x1 = lerp(x0, mid, k);
      ctx.strokeStyle = 'rgba(17,25,35,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, -3); ctx.lineTo(x1, -3); ctx.stroke();
      ctx.strokeStyle = 'rgba(213,144,83,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    }
    // as bordas do intervalo levantam um pouco: o rival vê onde é a saída
    ctx.strokeStyle = `rgba(185,76,63,${0.4 + 0.5 * k})`; ctx.lineWidth = 2;
    for (const x of [e.min, e.max]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x, -18 - 18 * k); ctx.stroke(); }
    ctx.restore();
  },
};
// o pulso: uma parede rasa de grade de tinta que sobe do intervalo e apaga
FXD.wqiPulseWall = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, h = 158 * Ease.o(Math.min(1, k * 4)) * (1 - Ease.i(Math.max(0, (k - 0.5) / 0.5)));
    if (h < 1) return;
    const w = e.max - e.min;
    ctx.save();
    ctx.globalAlpha = 0.85 * (1 - k * 0.6);
    ctx.fillStyle = 'rgba(243,227,196,0.22)'; ctx.fillRect(e.min, -h, w, h);
    ctx.strokeStyle = 'rgba(17,25,35,0.8)'; ctx.lineWidth = 1.4;
    const cell = 22;
    for (let x = e.min; x <= e.max + 0.1; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, -h); ctx.stroke(); }
    for (let y = 0; y <= h; y += cell) { ctx.beginPath(); ctx.moveTo(e.min, -y); ctx.lineTo(e.max, -y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(213,144,83,1)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(e.min, -h); ctx.lineTo(e.max, -h); ctx.stroke();
    ctx.restore();
  },
};

// o pulso como projétil vive um quadro só; o desenho é a mesma parede, no tempo dele
PROJ.wqiCerco.draw = function (ctx, P) {
  if (!P || !P.o) return;
  const w = P.o.max - P.o.min;
  ctx.save();
  ctx.fillStyle = 'rgba(213,144,83,0.25)'; ctx.fillRect(P.o.min, -158, w, 158);
  ctx.strokeStyle = 'rgba(17,25,35,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(P.o.min, -158, w, 158);
  ctx.restore();
};

// ---------- apresentação do Qiu: entrada, vitória, nocaute, passos, defesa e paredes ----------
// A entrada risca a primeira linha do tabuleiro no piso (o polegar no quadro 66 da animação) e assenta uma pedra no
// fim dela; a vitória devolve as pedras à tigela e carimba o selo 围; o nocaute vira a tigela e espalha as pedras.
const WQI_SHOW = { introLine: 66, introStone: 94, bow: 51, victoryBow: 41, victoryGather: 58, victorySeal: 90, spill: 6 };

// a primeira linha: cobre pintado que nasce do pé e cresce para a frente, com as marcas das interseções
FXD.wqiIntroLine = {
  layer: 'back', life: 2.6,
  draw(ctx, e, age) {
    const grow = Ease.o(Math.min(1, age / 0.55)), fade = age > e.life - 0.6 ? (e.life - age) / 0.6 : 1;
    const dir = e.dir || 1, len = e.len || 200, x0 = e.x || 0, x1 = x0 + dir * len * grow;
    ctx.globalAlpha = 0.85 * fade;
    ctx.strokeStyle = 'rgba(213,144,83,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, -2); ctx.lineTo(x1, -2); ctx.stroke();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(249,210,151,0.8)';
    for (let i = 1; i * 48 <= len * grow; i++) {
      const x = x0 + dir * i * 48;
      ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x, 4); ctx.stroke();
    }
    // o brilho da ponta enquanto o risco corre
    if (grow < 1) {
      ctx.globalAlpha = 0.7 * (1 - grow);
      ctx.fillStyle = '#f9d297';
      ctx.beginPath(); ctx.ellipse(x1, -2, 10, 4, 0, 0, TAU); ctx.fill();
    }
  },
};

// as pedras da tigela virada: cada uma sai com um impulso, quica duas vezes com perda e rola até parar
function wqiSpillStone(e, i, age) {
  const rr = rng((e.seed || 1) + i * 13), vx = (e.dir || 1) * (60 + rr() * 260) * (rr() < 0.25 ? -0.6 : 1), vy = -(180 + rr() * 320);
  const g = 1700, rest = 0.42, roll = 3.2;
  let t = age, x = e.x || 0, y = Math.min(-1, e.y || -60), v = vy, bounces = 0, spin = 0;
  // voo até o piso, depois quiques analíticos
  while (bounces < 3) {
    const tHit = (-v + Math.sqrt(v * v - 2 * g * y)) / g;
    if (t <= tHit) { y += v * t + 0.5 * g * t * t; x += vx * t * Math.pow(0.8, bounces); spin += t * 9; return { x, y: Math.min(-3, y - 3), spin, rest: false }; }
    t -= tHit; x += vx * tHit * Math.pow(0.8, bounces); spin += tHit * 9; y = 0;
    v = -Math.abs(v + g * tHit) * rest; bounces++;
    if (Math.abs(v) < 60) break;
  }
  // rolando no piso: desacelera até parar
  const vr = vx * Math.pow(0.8, bounces) * 0.6, d = vr * (1 - Math.exp(-roll * t)) / roll;
  return { x: x + d, y: -3, spin: spin + d / 7, rest: t > 1.2 };
}
FXD.wqiSpill = {
  layer: 'front', life: 3.4,
  draw(ctx, e, age) {
    const fade = age > e.life - 0.8 ? (e.life - age) / 0.8 : 1;
    ctx.globalAlpha = fade;
    for (let i = 0; i < (e.n || 9); i++) {
      const s = wqiSpillStone(e, i, age);
      // a sombra no piso aproxima quando a pedra desce
      ctx.fillStyle = 'rgba(14,19,33,0.25)';
      ctx.beginPath(); ctx.ellipse(s.x, -1, 7 + Math.min(4, -s.y / 30), 2.2, 0, 0, TAU); ctx.fill();
      wqiStone(ctx, s.x, s.y, 7, i % 3 === 0 ? 1 - e.slot : e.slot, s.rest ? 0.62 : 0.75 + Math.abs(Math.sin(s.spin)) * 0.2);
    }
  },
};

// o selo vermelho do fim de partida: o carimbo desce, prensa e fica com a borda irregular de tinta
FXD.wqiSeal = {
  layer: 'front', life: 2.2,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = Math.min(1, age / 0.16), press = age < 0.16 ? 1.6 - 0.6 * Ease.i(k) : 1 + Math.max(0, 0.05 - (age - 0.16)) * 2;
    const fade = age > e.life - 0.5 ? (e.life - age) / 0.5 : 1, s = 26 * press, rr = rng(e.seed || 7);
    ctx.globalAlpha = (age < 0.16 ? k : 1) * fade;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
    ctx.fillStyle = '#b94c3f';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const side = Math.floor(i / 4), f = (i % 4) / 4, j = (rr() - 0.5) * 2.4;
      const px = side === 0 ? -s + 2 * s * f : side === 1 ? s + j : side === 2 ? s - 2 * s * f : -s + j;
      const py = side === 0 ? -s + j : side === 1 ? -s + 2 * s * f : side === 2 ? s + j : s - 2 * s * f;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 2; ctx.strokeRect(-s * 0.78, -s * 0.78, s * 1.56, s * 1.56);
    ctx.fillStyle = '#fff1d6';
    ctx.font = `bold ${Math.round(s * 1.2)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'serif'}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('围', 0, 2);
    ctx.restore();
  },
};

// a pegada de cedro: um retângulo curto de tinta que some no piso (só na corrida e nas aterrissagens fortes)
FXD.wqiPrintStep = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    ctx.globalAlpha = 0.22 * (1 - age / e.life);
    ctx.fillStyle = WQI_FX_INK;
    ctx.beginPath(); ctx.ellipse(e.x || 0, -1, 9, 2.4, 0, 0, TAU); ctx.fill();
  },
};

// muda de estado ou de animação: um disparo por transição, guardado na própria vista
function wqiShowEdge(view, key, value) {
  const ex = view.extra;
  if (!ex) return false;
  const was = ex[key];
  ex[key] = value;
  return was !== value;
}
function wqiShowIntro(F, view) {
  if (F.af === WQI_SHOW.bow) Sound.sfx('wqiBow', 0.5);
  if (F.af === WQI_SHOW.introLine) {
    Effects.spawn('wqiIntroLine', { x: F.x + F.face * 18, dir: F.face, len: 200, life: 2.6 });
    Sound.sfx('wqiIntroLine', 0.7);
  }
  if (F.af === WQI_SHOW.introStone) {
    const x = F.x + F.face * 218;
    Effects.spawn('wqiStonePop', { p: [x, -60], vx: 0, vy: 120, slot: F.slot, r: 8, life: 0.45 });
    Effects.spawn('ring', { p: [x, -2], r0: 6, r1: 46, w: 2.5, squash: 0.3, color: '249,210,151', life: 0.4, delay: 0.12 });
    Sound.sfx('wqiIntroStone', 0.8);
  }
}
function wqiShowVictory(F, view) {
  if (F.af === WQI_SHOW.victoryBow) Sound.sfx('wqiBow', 0.6);
  if (F.af === WQI_SHOW.victoryGather) {
    const to = view.extra && view.extra.bowl ? () => view.extra.bowl[2] : null;
    for (let i = 0; i < 5; i++) {
      const x = F.x + F.face * (90 + i * 46);
      Effects.spawn('wqiFlyHome', { x, to: [F.x, -90], follow: to, slot: i === 4 ? 1 - F.slot : F.slot, life: 0.42 + i * 0.07 });
    }
    Sound.sfx('wqiGatherHome', 0.8);
  }
  if (F.af === WQI_SHOW.victorySeal) {
    Effects.spawn('wqiSeal', { p: [F.x + F.face * 74, -178], life: 2.2, seed: F.slot + 3 });
    Sound.sfx('wqiLidKnock', 0.7);
  }
}
function wqiShowKo(F, view) {
  const ex = view.extra;
  if (F.af !== WQI_SHOW.spill || !ex || ex.wqiSpilled) return;
  ex.wqiSpilled = true;
  const p = ex.bowl ? ex.bowl[2] : [F.x - F.face * 20, -60];
  Effects.spawn('wqiSpill', { x: p[0], y: p[1], dir: -F.face, n: 9, slot: F.slot, seed: 11 + F.slot, life: 3.4 });
  Sound.sfx('wqiSpill', 0.9);
  if (ex.sleeveHang) ex.sleeveHang.velocity -= F.face * 0.6;
}
Object.assign(FXP.moves, {
  'frame.weiqi'(F, view) {
    if (!view || !view.extra) return;
    const ex = view.extra;
    if (wqiShowEdge(view, 'wqiAnim', F.anim) && F.st !== 'ko' && F.st !== 'koDown') ex.wqiSpilled = false;
    if (F.anim === 'intro') wqiShowIntro(F, view);
    else if (F.anim === 'victory') wqiShowVictory(F, view);
    else if (F.st === 'ko') wqiShowKo(F, view);
    // a manga larga como biombo: ao defender, o pano recebe o golpe e balança para trás
    if (wqiShowEdge(view, 'wqiGuard', F.st === 'blockstun') && F.st === 'blockstun') {
      if (ex.sleeveHang) ex.sleeveHang.velocity -= F.face * 0.5;
      Sound.sfx('wqiSleeveGuard', 0.45);
    }
    // levantar e rolar: o velho apoia a mão no piso; o linho arrasta e levanta um pouco de pó claro
    if (wqiShowEdge(view, 'wqiRise', F.st === 'getup' || F.st === 'tech') && (F.st === 'getup' || F.st === 'tech')) {
      Particles.burst(PT.DUST, F.x, -4, F.st === 'tech' ? 6 : 4, { dir: -90, spread: 150, speed: 140, size: 10, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3.5, rgb: [236, 228, 210] });
      Sound.sfx('wqiBow', F.st === 'tech' ? 0.45 : 0.3);
      if (ex.sleeveHang) ex.sleeveHang.velocity += F.face * (F.st === 'tech' ? -0.5 : 0.3);
    }
    // freada: as duas sandálias riscam o piso e a túnica continua para a frente
    if (wqiShowEdge(view, 'wqiBrake', F.st === 'brake') && F.st === 'brake') {
      Effects.spawn('wqiPrintStep', { x: F.x + F.face * 8, life: 1 });
      Sound.sfx('wqiSandal', 0.35, { pitch: 0.8 });
      for (const p of ex.robe) p.springs[0].velocity += F.face * 0.3;
    }
    // correndo: a sandália marca o piso a cada passada
    if (F.st === 'run' && F.sf % 14 === 7) {
      Effects.spawn('wqiPrintStep', { x: F.x - F.face * 6, life: 1.1 });
      Sound.sfx('wqiSandal', 0.25, { pitch: 0.9 });
    }
  },
  'land.weiqi'(F, view, e) {
    const v = (e && e.v) || 600;
    if (view && view.extra) { for (const p of view.extra.robe) p.springs[0].velocity -= 0.2; view.extra.sleeveHang.velocity += 0.25; }
    Sound.sfx('wqiLand', clamp(v / 2000, 0.2, 0.6));
    if (v > 1000) { Effects.spawn('wqiPrintStep', { x: F.x - 10, life: 1.2 }); Effects.spawn('wqiPrintStep', { x: F.x + 10, life: 1.2 }); }
  },
  'wallGrab.weiqi'(F, view) { if (view && view.extra) view.extra.sleeveHang.velocity += F.face * 0.4; Sound.sfx('wqiWallPalm', 0.5); },
  'wallJump.weiqi'(F, view) {
    if (view && view.extra) { view.extra.sleeveHang.velocity -= F.face * 0.6; view.extra.swing.velocity += 0.3; }
    Sound.sfx('wqiWallPalm', 0.6); Sound.sfx('wqiAirStep', 0.4);
  },
});
