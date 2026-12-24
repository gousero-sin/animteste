// Yǒng: o supremo O EXÉRCITO ENTERRADO. Ele bate o pé e o chão abre numa cova comprida com a brasa no fundo; do pó sobem
// fileiras de soldados de terracota — os arqueiros ajoelhados de besta (atrás) e os lanceiros da falange com a alabarda
// *ge* (na frente). Três saraivadas de bestas, duas estocadas da falange, um carro de dois cavalos de barro atravessa o
// quadro; Yǒng lança as três peças e as chama de volta através do rival cinco vezes (os cordões vermelhos riscam o ar),
// remonta e dá a cabeçada. No fim o exército desmorona em pó e volta para a cova. Só apresentação: o roteiro de posições
// e danos está em moves/yong-special.js (CINE.yngExercito).
'use strict';

const yngXOn = M => M && M.cine && M.cine.id === 'yngExercito';
const yngXF = env => env.M.cine.f + (env.alpha || 0);
const YNG_X_ARCHERS = 7, YNG_X_SPEARMEN = 5;

// quanto o exército está de pé (sobe do pó entre 20 e 50; desmorona depois do golpe final)
function yngXUp(f) { return f < 20 ? 0 : f < 50 ? Ease.o((f - 20) / 30) : f < YNG_X_FINAL + 8 ? 1 : Math.max(0, 1 - (f - YNG_X_FINAL - 8) / 24); }

// a cova: uma faixa escura no chão, bordas quebradas, a brasa no fundo
function yngXPit(ctx, cx, open, t) {
  if (open <= 0.01) return;
  const W = 1100 * open, x0 = cx - W / 2, rr = rng(91), top = [], bot = [];
  for (let i = 0; i <= 20; i++) { const x = x0 + W * i / 20; top.push([x, -16 - rr() * 8]); bot.push([x, 8 + rr() * 6]); }
  ctx.save();
  poly(ctx, top.concat(bot.reverse())); ctx.closePath();
  const g = ctx.createLinearGradient(0, -4, 0, 36);
  g.addColorStop(0, '#1a0f0a'); g.addColorStop(0.6, '#3a160a'); g.addColorStop(1, `rgba(255,120,40,${0.5 + 0.2 * Math.sin(t * 0.2)})`);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 3; poly(ctx, top); ctx.stroke();
  // a luz da brasa que sobe da cova
  const lg = ctx.createLinearGradient(0, -220, 0, -10);
  lg.addColorStop(0, 'rgba(255,140,60,0)'); lg.addColorStop(1, `rgba(255,140,60,${0.22 * open})`);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.fillRect(x0, -220, W, 210);
  ctx.restore();
}
// um soldado de terracota em silhueta (k: escala; kneel: arqueiro ajoelhado; aim: ângulo da besta/lança)
function yngXSoldier(ctx, x, y, k, f, kneel, weapon, pose, up) {
  ctx.save(); ctx.translate(x, y + (1 - up) * 140 * k); ctx.scale(f * k, k);
  ctx.globalAlpha *= Math.min(1, up * 1.4);
  const clay = kneel ? '#93503a' : '#a65a3a', deep = '#6e3a26';
  // pernas
  if (kneel) yngDFill(ctx, [[-14, 0], [-16, -30], [10, -34], [26, -6], [26, 0]], deep, YNG_INK, 2);
  else { yngDFill(ctx, [[-14, 0], [-10, -52], [0, -54], [-2, 0]], deep, YNG_INK, 2); yngDFill(ctx, [[4, 0], [2, -54], [12, -52], [16, 0]], deep, YNG_INK, 2); }
  const hipY = kneel ? -34 : -54;
  // saia e colete de lamelas
  yngDFill(ctx, [[-16, hipY + 6], [16, hipY + 6], [18, hipY - 14], [-18, hipY - 14]], '#7e4430', YNG_INK, 2);
  yngDFill(ctx, [[-16, hipY - 12], [16, hipY - 12], [18, hipY - 52], [-17, hipY - 54]], clay, YNG_INK, 2.2);
  ctx.strokeStyle = 'rgba(26,15,10,0.5)'; ctx.lineWidth = 1;
  for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.moveTo(-16, hipY - 12 - r * 10); ctx.lineTo(16, hipY - 12 - r * 10); ctx.stroke(); }
  ctx.fillStyle = '#b8322a'; ctx.fillRect(-12, hipY - 56, 24, 6);
  // cabeça com coque
  ctx.fillStyle = clay; circle(ctx, 2, hipY - 70, 13); ctx.fill(); ctx.strokeStyle = YNG_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#3a2219'; circle(ctx, -8, hipY - 80, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = YNG_INK; ctx.fillRect(7, hipY - 72, 6, 2);
  // a arma: besta (arqueiro) ou a alabarda ge (lanceiro)
  ctx.save(); ctx.translate(10, hipY - 40); ctx.rotate(pose);
  if (weapon === 'besta') {
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 5; poly(ctx, [[0, 0], [40, 0]]); ctx.stroke();
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(36, -14); ctx.quadraticCurveTo(44, 0, 36, 14); ctx.stroke();
  } else {
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 5; poly(ctx, [[-30, 0], [110, 0]]); ctx.stroke();
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 3; ctx.stroke();
    yngDFill(ctx, [[110, -4], [128, 0], [110, 4]], '#4f9a86', YNG_INK, 1.5);
    yngDFill(ctx, [[104, 0], [108, -16], [114, -14], [110, 0]], '#4f9a86', YNG_INK, 1.5);
  }
  ctx.restore();
  // braço
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; poly(ctx, [[0, hipY - 46], [12, hipY - 38]]); ctx.stroke();
  ctx.strokeStyle = clay; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}
// um cavalo de barro a galope (perfil simples: corpo, pescoço, cabeça, pernas em tesoura)
function yngXHorse(ctx, x, y, k, f, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(f * k, k);
  const leg = (bx, a) => { ctx.strokeStyle = YNG_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; poly(ctx, [[bx, -60], [bx + Math.sin(a) * 18, -30], [bx + Math.sin(a) * 26, 0]]); ctx.stroke(); ctx.strokeStyle = '#8a4a32'; ctx.lineWidth = 6; ctx.stroke(); };
  leg(-30, ph); leg(-20, ph + 2); leg(30, ph + 1); leg(40, ph + 3);
  yngDFill(ctx, [[-48, -62], [-40, -92], [30, -96], [52, -80], [46, -58], [-40, -54]], '#a65a3a', YNG_INK, 2.4);
  yngDFill(ctx, [[34, -90], [56, -128], [70, -130], [78, -116], [60, -104], [52, -78]], '#a65a3a', YNG_INK, 2.4);
  yngDFill(ctx, [[60, -132], [72, -142], [68, -126]], '#6e3a26', YNG_INK, 1.5);
  ctx.strokeStyle = '#b8322a'; ctx.lineWidth = 3; poly(ctx, [[36, -92], [-36, -88]]); ctx.stroke();
  ctx.fillStyle = YNG_INK; circle(ctx, 70, -122, 2.4); ctx.fill();
  ctx.restore();
}
// o carro: a caixa de madeira e a roda grande raiada
function yngXChariot(ctx, x, k, f, t) {
  const rot = t * 0.5 * f;
  yngXHorse(ctx, x + f * 170 * k, 0, k, f, t * 0.6);
  yngXHorse(ctx, x + f * 110 * k, -4, k * 0.95, f, t * 0.6 + 1.3);
  ctx.save(); ctx.translate(x, 0); ctx.scale(f * k, k);
  yngDFill(ctx, [[-50, -46], [40, -46], [44, -96], [-46, -92]], '#6b4a2c', YNG_INK, 2.4);
  ctx.strokeStyle = '#b8322a'; ctx.lineWidth = 4; poly(ctx, [[-46, -70], [42, -70]]); ctx.stroke();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 3; poly(ctx, [[40, -60], [150, -66]]); ctx.stroke();
  ctx.lineWidth = 6; circle(ctx, -4, -36, 36); ctx.stroke();
  ctx.strokeStyle = '#a8803a'; ctx.lineWidth = 3; circle(ctx, -4, -36, 36); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8; ctx.strokeStyle = YNG_INK; ctx.lineWidth = 2; poly(ctx, [[-4, -36], [-4 + Math.cos(a) * 34, -36 + Math.sin(a) * 34]]); ctx.stroke(); }
  // o cocheiro de barro
  yngXSoldier(ctx, -6, -46, 0.7, 1, false, 'ge', -0.3, 1);
  ctx.restore();
}
// as peças nas cinco passadas: oscilam através do rival (cruzam o centro nos quadros dos danos)
function yngXPiecePath(pc, f, ax, cx, vy, side) {
  const orbit = 190, cross = cx + orbit * Math.cos(Math.PI * (f - 191) / 10 + pc * 0.25);
  const y = vy - 110 + [0, 30, -40][pc] + Math.sin(f * 0.3 + pc) * 16;
  const sx = ax + side * 20, sy = -130;
  const k0 = clamp((f - YNG_X_PIECES_AT) / 8, 0, 1), k1 = clamp((YNG_X_PIECES_END - f) / 8, 0, 1), k = Math.min(Ease.o(k0), Ease.o(k1));
  return [lerp(sx, cross, k), lerp(sy, y, k), k];
}
function yngXDrawPieces(ctx, M, f, e) {
  if (f < YNG_X_PIECES_AT || f >= YNG_X_PIECES_END) return;
  const A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], v = G.views[A.slot], S = v && v.S, s = 1.05;
  if (!S) return;
  for (let pc = 0; pc < 3; pc++) {
    const p = yngXPiecePath(pc, f, A.x, e.cx, D.y, e.side), q = yngXPiecePath(pc, f - 1, A.x, e.cx, D.y, e.side);
    const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const sock = pc === YNG_PC_H ? S.neck : S.sh;
    yngDCord(ctx, sock, p, 1, f * 2, s);
    if (pc === YNG_PC_H) yngDHead(ctx, p, [-ux, -uy], e.side, s, { crack: 0, ember: 1, free: 1, t: f });
    else {
      const L = 34 * s, st = [p[0] - ux * L * 2, p[1] - uy * L * 2], el = [p[0] - ux * L, p[1] - uy * L], fist = [p[0] + ux * 10, p[1] + uy * 10];
      yngDArm(ctx, st, el, p, fist, s, { back: pc === YNG_PC_B, crack: 0, ember: 1, free: 1, set: pc, t: f, f: Math.sign(ux) || 1 });
    }
    yngDGlow(ctx, p, 40, 0.6);
  }
}

FXD.yngXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!yngXOn(M)) { e.life = age; return; }
    const f = yngXF(env), up = yngXUp(f), t = f;
    yngXPit(ctx, e.cx, Math.min(1, f / 18) * (f < YNG_X_FINAL + 20 ? 1 : Math.max(0, 1 - (f - YNG_X_FINAL - 20) / 20)), t);
    // os arqueiros ajoelhados (atrás, do lado do Yǒng) apontam as bestas para o rival
    for (let i = 0; i < YNG_X_ARCHERS; i++) {
      const x = e.ax - e.side * (40 + i * 82), k = 0.95 - (i % 2) * 0.1;
      const recoil = YNG_X_VOLLEY.some(([g]) => f >= g - 6 && f < g - 2) ? 0.15 : 0;
      yngXSoldier(ctx, x, -4 - (i % 2) * 22, k, e.side, true, 'besta', -0.35 - recoil, clamp(up * 1.2 - i * 0.04, 0, 1));
    }
    // a falange: os lanceiros entre o Yǒng e o rival avançam nas estocadas
    for (let i = 0; i < YNG_X_SPEARMEN; i++) {
      const thrust = YNG_X_SPEARS.reduce((m, [g]) => Math.max(m, f >= g - 8 && f < g + 6 ? Ease.o(clamp((f - g + 8) / 8, 0, 1)) * (f < g + 2 ? 1 : 1 - (f - g - 2) / 4) : 0), 0);
      const x = e.cx - e.side * (300 - i * 34) + e.side * thrust * 60, k = 1.02 - i * 0.04;
      yngXSoldier(ctx, x, -2 - i * 6, k, e.side, false, 'ge', -0.08 + thrust * 0.05, clamp(up * 1.15 - i * 0.05, 0, 1));
    }
    // o carro atravessa o quadro
    const c0 = YNG_X_CHARIOT[0][0];
    if (f > c0 - 24 && f < c0 + 18) {
      const u = (f - (c0 - 24)) / 42, x = lerp(e.cx - e.side * 900, e.cx + e.side * 900, u);
      yngXChariot(ctx, x, 0.95, e.side, t);
      Particles.burst(PT.DUST, x - e.side * 60, -6, 1, { dir: -90, spread: 90, speed: 120, size: 16, life: 0.5, alpha: 0.4, grow: 1.6, drag: 3, rgb: [168, 150, 128] });
    }
  },
};
// por cima: as saraivadas de bestas e as peças com os cordões
FXD.yngXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!yngXOn(M)) { e.life = age; return; }
    const f = yngXF(env), D = M.fighters[1 - M.cine.a];
    for (const [g] of YNG_X_VOLLEY) {
      if (f < g - 6 || f > g + 1) continue;
      const u = clamp((f - (g - 6)) / 6, 0, 1);
      for (let i = 0; i < YNG_X_ARCHERS; i++) {
        const sx = e.ax - e.side * (40 + i * 82) + e.side * 50, sy = -70 - (i % 2) * 22;
        const tx = D.x + (i - 3) * 8, ty = D.y - 110 + (i % 3 - 1) * 20, x = lerp(sx, tx, u), y = lerp(sy, ty, u) - Math.sin(u * Math.PI) * 60;
        const a = Math.atan2(ty - sy, tx - sx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.strokeStyle = YNG_INK; ctx.lineWidth = 3; poly(ctx, [[-30, 0], [6, 0]]); ctx.stroke();
        ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1.4; ctx.stroke();
        yngDFill(ctx, [[6, -3], [14, 0], [6, 3]], '#4f9a86', YNG_INK, 1);
        ctx.restore();
      }
    }
    yngXDrawPieces(ctx, M, f, e);
  },
};

function yngXHit(x, y, dir, dmg) {
  yngHitCore(x, y, dir, dmg, 2.4, 2);
  if (yngK4()) { Kairos.impactFrame(3, { ink: [26, 15, 10], paper: [243, 210, 180] }); Kairos.shot('final', { dir }); Kairos.bloom(0.7, 0.5); Kairos.debris('yngShard', x, y, 10, { speed: 900, size: 9, spread: 260, color: 0xa65a3a, life: 1.6 }); }
  ScreenFX.doFlash(0.35, '255,214,170');
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: '255,179,71', life: 0.45 });
  Effects.spawn('yngEmbers', { p: [x, y], n: 30, spread: 360, speed: 600, life: 0.9 });
  yngDustAt(x, 24, 0);
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, {
  yngXFinal: (x, y, dir, big, dmg) => yngXHit(x, y, dir, dmg),
  // a saraivada: os virotes cravam (lascas pequenas e o tinido)
  yngBolt: (x, y, dir, big, dmg) => { Effects.spawn('yngCrackStar', { p: [x, y], r: 22, n: 6, life: 0.14 }); yngChips(x, y, 4, -90, 260, 4); },
  // a estocada da falange: o anel achatado e as lascas
  yngSpear: (x, y, dir, big, dmg) => { yngHitCore(x, y, dir, dmg, 1.3, 1); Effects.spawn('ring', { p: [x, y], r0: 20, r1: 140, w: 6, squash: 0.4, color: '79,154,134', life: 0.25 }); },
});

Object.assign(FXP.moves, {
  // chama o supremo: o tambor de guerra
  yngXCall(F) { Effects.spawn('yngDrumBeat', { x: F.x, life: 0.4 }); Camera.shake(4, 0.2); },
  yngXQuake(F) { Effects.spawn('yngGroundCrack', { x: F.x + F.face * 120, n: 8, w: 260, life: 1.8 }); yngDustAt(F.x + F.face * 120, 20, 0); Camera.shake(14, 0.4); },
});
Object.assign(FXP.events, {
  // a cena nasce aqui
  yngXSetup(e) {
    Effects.spawn('yngXScene', { life: 7, cx: e.cx, side: e.side, ax: e.ax });
    Effects.spawn('yngXFront', { life: 7, cx: e.cx, side: e.side, ax: e.ax });
  },
});
Object.assign(Supreme.extra, {
  // o chão abre: o pisão, o tambor e o sino de bronze
  yngXPit(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('yngStomp', 1); Sound.sfx('yngBell', 0.9);
    if (yngK4()) { Kairos.grade({ sat: 0.9, tint: [1.08, 0.96, 0.86], contrast: 1.1 }, 5, 0.7); Kairos.wave(A.x, -20, { amp: 30, r: 500, life: 0.5 }); }
    Camera.shake(12, 0.4);
  },
  // o exército sobe do pó
  yngXRise(e, G, A) { Sound.sfx('yngDrum', 1); Sound.sfx('yngRise', 1); yngDustAt(A.x + A.face * 200, 30, 0); },
  yngXVolley(e) { Sound.sfx('yngBolt', 1, { pitch: 1 + (e.o && e.o.k || 0) * 0.06 }); },
  yngXSpears(e) { Sound.sfx('yngSpear', 1); Sound.sfx('yngDrum', 0.7); },
  yngXChariot(e, G, A, D) { Sound.sfx('yngChariot', 1); if (yngK4()) Kairos.shot('bump', { dir: A.face }); void D; },
  yngXPieces(e, G, A) { Sound.sfx('yngCord', 1); const v = G.views[A.slot]; if (v && v.S) Effects.spawn('yngEmbers', { p: v.S.sh.slice(), n: 20, spread: 200, speed: 400, life: 0.6 }); },
  yngXRejoin(e, G, A) { Sound.sfx('yngJoin', 1); Sound.sfx('yngBell', 0.6); void A; },
  // o exército desmorona e a música volta
  yngXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (yngK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('yngCrumble', 1);
    yngDustAt(A.x + A.face * 200, 30, 0);
  },
});
