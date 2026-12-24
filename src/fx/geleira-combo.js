// Geleira, o Monge Feiticeiro do Gelo: as peças dos dez combos fluidos. Cada combo é um feitiço que age no palco: o
// caminho congelado, as lanças em fila sob o rival, o bloco que cai, as estalactites, o espelho de passagem, o
// redemoinho da nevasca, a onda de gelo, as raízes, o pilar e os cacos em órbita. Só apresentação.
'use strict';

const glrRival = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const glrQuem = slot => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[slot] : null);

// o bloco de gelo que aparece no alto sobre o rival e cai nele
FXD.glrBloco = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const D = glrQuem(e.target);
    if (!D) return;
    const queda = clamp((age - (e.paira || 0.06)) / 0.05, 0, 1), x = D.x, top = -420, y = lerp(top, D.y - 220, Ease.i ? Ease.i(queda) : queda * queda);
    const s = Ease.o(Math.min(1, age / 0.05));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glrFill(ctx, [[-60, -40], [-30, -62], [44, -58], [64, -20], [56, 30], [-10, 44], [-62, 18]], 'rgba(205,240,252,0.95)', GLR_INK, 2.6);
    glrFill(ctx, [[-60, -40], [-30, -62], [44, -58], [10, -30], [-40, -14]], 'rgba(255,255,255,0.75)', null);
    ctx.strokeStyle = 'rgba(42,74,102,0.6)'; ctx.lineWidth = 1.2; poly(ctx, [[10, -30], [16, 40]]); ctx.stroke(); poly(ctx, [[10, -30], [64, -20]]); ctx.stroke();
    ctx.restore();
  },
};
// uma estalactite que despenca do alto sobre o rival suspenso (grande = a última)
FXD.glrPingenteCai = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const D = glrQuem(e.target);
    if (!D) return;
    const k = Math.min(1, age / 0.1), x = D.x + (e.dx || 0), y = lerp(-760, D.y - 150, k * k), g = e.grande ? 2.2 : 1.3;
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.06);
    ctx.save(); ctx.translate(x, y); ctx.scale(g, g);
    ctx.strokeStyle = 'rgba(234,246,255,0.6)'; ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) poly(ctx, [[dx, -60], [dx, -150]]), ctx.stroke();
    glrFill(ctx, [[-14, -40], [14, -40], [4, 10], [0, 36], [-4, 10]], 'rgba(214,244,255,0.95)', GLR_INK, 2);
    glrFill(ctx, [[-14, -40], [-2, -40], [-1, 30], [-4, 10]], 'rgba(255,255,255,0.7)', null);
    ctx.restore();
  },
};
// o espelho de passagem: uma lâmina que tremula entre os dois e engole o monge
FXD.glrPortal = {
  layer: 'mid0', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, age / 0.08)), x = e.x;
    ctx.save(); ctx.translate(x, 0); ctx.scale(1, up); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    const pts = [[-16, 0], [-15, -150], [0, -178], [15, -150], [16, 0]];
    const g = ctx.createLinearGradient(-16, 0, 16, 0);
    g.addColorStop(0, 'rgba(150,200,235,0.6)'); g.addColorStop(0.5, 'rgba(240,252,255,0.9)'); g.addColorStop(1, 'rgba(150,200,235,0.6)');
    glrFill(ctx, pts, g, GLR_INK, 2.4);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const y = -((age * 300 + i * 44) % 170); ctx.fillStyle = 'rgba(200,240,255,0.6)'; ctx.fillRect(-13, y, 26, 3); }
    ctx.restore();
  },
};
// a onda de gelo sob os pés do monge (Avalanche): cresce e acompanha o corpo
FXD.glrOnda = {
  layer: 'mid0', life: 0.5,
  draw(ctx, e, age) {
    const F = glrQuem(e.slot);
    if (!F) return;
    if (F.mv !== 'KCF') e.life = Math.min(e.life, age + 0.05);
    const k = Math.min(1, age / 0.12), f = F.face, x = F.x, h = 60 * k;
    ctx.save(); ctx.translate(x, 0);
    const pts = [[-f * 90, 0], [-f * 70, -h * 0.5], [-f * 30, -h], [f * 10, -h * 1.1], [f * 34, -h * 0.9], [f * 24, -h * 0.6], [f * 40, -h * 0.4], [f * 60, 0]];
    glrFill(ctx, pts, 'rgba(205,240,252,0.92)', GLR_INK, 2.2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; poly(ctx, pts.slice(1, 5)); ctx.stroke();
    for (let i = 0; i < 5; i++) { const px = -f * (80 - i * 18), hh = h * (0.3 + 0.12 * i); glrFill(ctx, [[px - 5, -hh * 0.4], [px, -hh - 10], [px + 5, -hh * 0.4]], 'rgba(234,248,255,0.95)', GLR_INK, 1); }
    ctx.restore();
  },
};
// as raízes de gelo subindo pelas pernas do rival
FXD.glrRaizes = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const D = glrQuem(e.target);
    if (!D) return;
    const k = Ease.o(Math.min(1, age / 0.1)), h = (e.h || 80) * k, rr = rng(e.seed);
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.08);
    for (let i = 0; i < 5; i++) {
      const x0 = D.x + (i - 2) * 12, pts = [];
      for (let j = 0; j <= 5; j++) pts.push([x0 + Math.sin(j * 1.3 + i) * 8 * (1 - j / 6) + (rr() - 0.5) * 3, -h * j / 5]);
      ctx.lineCap = 'round';
      ctx.strokeStyle = GLR_INK; ctx.lineWidth = 7; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(205,240,252,0.95)'; ctx.lineWidth = 4.4; poly(ctx, pts); ctx.stroke();
      const tip = pts[pts.length - 1];
      glrFill(ctx, [[tip[0] - 4, tip[1] + 6], [tip[0], tip[1] - 10], [tip[0] + 4, tip[1] + 6]], 'rgba(234,248,255,0.95)', GLR_INK, 1);
    }
  },
};
// o pilar de gelo sob o monge (Pilar de Gelo): do chão até os pés dele, enquanto ele estiver no golpe
FXD.glrPilarFX = {
  layer: 'mid0', life: 0.6,
  draw(ctx, e, age) {
    const F = glrQuem(e.slot);
    if (!F) return;
    if (F.mv !== 'KCU' || F.mf > 26) e.life = Math.min(e.life, age + 0.04);
    const x = e.x, top = Math.min(-10, F.y), w = 40;
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.06);
    glrFill(ctx, [[x - w, 0], [x - w * 0.8, top + 8], [x - w * 0.3, top], [x + w * 0.4, top + 4], [x + w * 0.85, top + 10], [x + w, 0]], 'rgba(205,240,252,0.94)', GLR_INK, 2.6);
    glrFill(ctx, [[x - w * 0.8, top + 8], [x - w * 0.3, top], [x - w * 0.2, -4], [x - w * 0.7, -2]], 'rgba(255,255,255,0.7)', null);
    ctx.strokeStyle = 'rgba(42,74,102,0.55)'; ctx.lineWidth = 1.2;
    for (let y = -30; y > top + 20; y -= 34) poly(ctx, [[x - w * 0.9, y], [x + w * 0.9, y - 6]]), ctx.stroke();
  },
};
// os cacos de espelho em órbita em volta do rival
FXD.glrCacosOrbita = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const D = glrQuem(e.target);
    if (!D) return;
    const k = Math.min(1, age / 0.06);
    for (let i = 0; i < 7; i++) {
      const a = age * 9 + i / 7 * TAU, x = D.x + Math.cos(a) * 80 * k, y = D.y - 100 + Math.sin(a) * 34 * k, r = 11;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * 1.5);
      glrFill(ctx, [[0, -r], [r * 0.4, r * 0.3], [0, r * 0.9], [-r * 0.35, r * 0.2]], Math.sin(a * 2) > 0.5 ? '#ffffff' : 'rgba(205,240,252,0.92)', '#2a4a66', 1.1);
      ctx.restore();
    }
  },
};

Object.assign(FXP.moves, {
  // caminho de gelo: o chão congela à frente e o deslize risca
  glrCaminhoFx(F) { Effects.spawn('glrGeadaChao', { x0: F.x, x1: F.x + F.face * 440, life: 1.6, tempo: 0.36 }); if (glrK4()) Kairos.shot('push', { dir: F.face }); },
  // lanças em fila: uma lança nasce sob o rival a cada toque, mais alta que a anterior
  glrLancaFilaFx(F) {
    const D = glrRival(F);
    if (!D) return;
    const i = F.mf < 12 ? 0 : F.mf < 17 ? 1 : 2;
    Effects.spawn('glrPicos', { x: D.x, h: 130 + i * 40, n: 3, gap: 18, face: F.face, life: 0.4, layer: 'mid' + D.slot });
    glrLascas(D.x, -40, 5, { dir: -90, spread: 60, speed: 400, size: 0.7 });
  },
  glrBlocoSobeFx(F) { const D = glrRival(F); if (D) Effects.spawn('glrBloco', { target: D.slot, life: 0.12, paira: 0.04 }); },
  glrBlocoCaiFx(F) { const D = glrRival(F); if (D) { Effects.spawn('glrPicos', { x: D.x, h: 70, n: 5, gap: 24, leque: 2, face: F.face, life: 0.4, layer: 'front' }); Decals.frost(D.x, 120); } },
  glrEstalactiteFx(F) { const D = glrRival(F); if (D) Effects.spawn('glrPingenteCai', { target: D.slot, dx: ((F.mf % 3) - 1) * 26, life: 0.18 }); },
  glrGrandeEstalactiteFx(F) { const D = glrRival(F); if (D) { Effects.spawn('glrPingenteCai', { target: D.slot, grande: 1, life: 0.2 }); if (glrK4()) Kairos.shot('slam', { dir: F.face }); } },
  // passo pelo espelho
  glrPassagemSobeFx(F) { Effects.spawn('glrPortal', { x: F.x + F.face * 46, life: 0.42, layer: 'mid' + F.slot }); Sound.sfx('glrEspelho', 0.6, { pitch: 1.3 }); },
  glrPassagemFx(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 80); glrFlocos(F.x, -100, 12, { spread: 360, speed: 260, size: 3 }); },
  glrPassagemQuebraFx(F) {
    glrLascas(F.x + F.face * 90, -110, 20, { dir: F.face > 0 ? -10 : -170, spread: 70, speed: 820, size: 1.1 });
    if (glrK4()) Kairos.debris('glrCaco', F.x + F.face * 90, -110, 8, { speed: 760, size: 8, spread: 90, color: 0xe6f8ff, life: 1.1, dir: F.face > 0 ? 0 : 180 });
    Sound.sfx('glrEstilhaca', 0.7);
  },
  // nevasca de chutes: o redemoinho segue o rival
  glrRedemoinhoFx(F) { const D = glrRival(F); if (D) Effects.spawn('glrRedemoinho', { follow: () => [D.x, D.y - 100], r: 120, life: 0.55, n: 18, dir: F.face }); },
  glrDeslizeFx(F) { Effects.spawn('glrGeadaChao', { x0: F.x, x1: F.x + F.face * 200, life: 1, tempo: 0.2 }); },
  glrOndaFx(F) { Effects.spawn('glrOnda', { slot: F.slot, life: 0.5 }); },
  glrOndaQuebraFx(F) {
    glrFlocos(F.x + F.face * 60, -40, 30, { dir: F.face > 0 ? -40 : -140, spread: 80, speed: 760, size: 4.5, grav: 900 });
    glrLascas(F.x + F.face * 60, -40, 12, { dir: F.face > 0 ? -30 : -150, spread: 70, speed: 640, size: 1 });
  },
  glrRaizFx(F) { const D = glrRival(F); if (D) Effects.spawn('glrRaizes', { target: D.slot, h: F.mf < 11 ? 70 : 110, life: 0.6 }); },
  glrRaizQuebraFx(F) { const D = glrRival(F); if (D) glrLascas(D.x, -60, 16, { dir: -90, spread: 200, speed: 520, size: 0.9 }); },
  glrPilarFx(F) { Effects.spawn('glrPilarFX', { slot: F.slot, x: F.x, life: 0.6 }); glrPo(F.x, -4, 6, 260); },
  glrPilarQuebraFx(F) { glrLascas(F.x, -60, 18, { spread: 300, speed: 520, size: 1.1 }); glrPo(F.x, -4, 8, 320); },
  glrCacosOrbitaFx(F) { const D = glrRival(F); if (D) Effects.spawn('glrCacosOrbita', { target: D.slot, life: 0.4 }); },
  glrCacosEstouraFx(F) {
    const D = glrRival(F);
    if (!D) return;
    glrLascas(D.x, D.y - 100, 24, { dir: F.face > 0 ? -20 : -160, spread: 140, speed: 780, size: 1.1 });
    if (glrK4()) Kairos.debris('glrCaco', D.x, D.y - 100, 10, { speed: 760, size: 8, spread: 200, color: 0xe6f8ff, life: 1.2 });
  },
});

// a cada quadro dos combos: o rastro de geada do deslize, a neve da onda e do redemoinho
function glrComboFrame(F, view) {
  if (F.st !== 'attack' || !view.extra) return;
  const t = view.extra.t;
  if (F.mv === 'LCF' && F.mf >= 4 && F.mf <= 24 && t % 3 === 0) { glrPo(F.x - F.face * 10, -6, 2, 200, F.face > 0 ? 180 : 0, 40); glrFlocos(F.x, -10, 2, { dir: F.face > 0 ? -150 : -30, spread: 40, speed: 260, size: 3 }); }
  if (F.mv === 'KCF' && F.mf >= 4 && F.mf <= 24 && t % 2 === 0) glrFlocos(F.x + F.face * 30, -30, 3, { dir: F.face > 0 ? -60 : -120, spread: 50, speed: 420, size: 3.6 });
  if (F.mv === 'KC' && F.mf >= 2 && F.mf <= 30 && t % 4 === 0) glrFlocos(F.x, -120, 3, { spread: 360, speed: 260, size: 3 });
  if (F.mv === 'X' && F.mf < 40 && t % 3 === 0) { const c = glrDiscoOf(view); glrFlocos(c[0], c[1], 2, { spread: 360, speed: 160, size: 3, grav: 0 }); }
}

Object.assign(FXP.events, {
  // passou pelo espelho: some de um lado, reaparece do outro
  glrPassagem(e) {
    glrEstrela(e.x0, -100, 70); glrEstrela(e.x1, -100, 70);
    glrLascas(e.x1, -100, 8, { spread: 360, speed: 300, size: 0.6 });
    Sound.sfx('glrReflexo', 0.8, { pitch: 0.8 });
  },
});
