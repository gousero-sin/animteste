// Mei: o espetáculo da troca de rosto e as cenas fora da luta. O truque do biàn liǎn de verdade é a máscara velha que
// sai voando de lado (fina como papel encerado, gira e some) enquanto a nova já está no rosto; aqui ela sai do lado de
// trás da cabeça na revelação do quadro 9 e na volta do sorriso quando a troca recarrega. O leque que se abre sobre a
// mão quando a troca volta é o mesmo leque do HUD, em quatro varetas. A entrada é um foco de luz que desce do alto com
// as duas mangas cruzadas na frente do rosto; a vitória é o cartão de cena com o nome dela (变脸) e as máscaras subindo
// como pétalas; no nocaute, a ponta da pluma toca o tablado: uma linha de pó e um sino pequeno.
// Só apresentação: nada aqui é lido pela simulação.
'use strict';

const BLN_PEEL_RGB = { red: '207,52,63', blue: '40,124,194', jade: '49,143,139', ivory: '246,232,214', gold: '244,195,90' };
const BLN_KO_TOUCH = 34, BLN_VICTORY_CARD = 30, BLN_INTRO_SPOT = 2;

// a máscara que sai voando: a forma do rosto (oval com queixo) em perspectiva, girando e encolhendo para trás
FXD.blnPeel = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, rgb = BLN_PEEL_RGB[e.mask] || BLN_PEEL_RGB.red;
    const x = e.p[0] - f * (20 + 150 * Ease.o(k)), y = e.p[1] - 60 * Ease.o(k) + 140 * k * k;
    const turn = Math.cos(k * Math.PI * 2.4), sz = (e.r || 22) * (1 - k * 0.35);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-f * k * 3.2); ctx.scale(Math.max(0.08, Math.abs(turn)), 1);
    ctx.globalAlpha = 1 - k * k;
    // o papel da máscara: o oval, o queixo e a borda clara
    ctx.beginPath();
    ctx.moveTo(0, -sz); ctx.bezierCurveTo(sz * 0.95, -sz, sz * 0.95, sz * 0.55, 0, sz * 1.1); ctx.bezierCurveTo(-sz * 0.95, sz * 0.55, -sz * 0.95, -sz, 0, -sz);
    ctx.fillStyle = turn > 0 ? `rgb(${rgb})` : 'rgb(240,226,200)'; ctx.fill();
    ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 2; ctx.stroke();
    if (turn > 0) {
      // a frente pintada: os dois olhos e a boca na cor de traço
      ctx.fillStyle = '#130d1c';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * sz * 0.36, -sz * 0.1, sz * 0.2, sz * 0.09, s * 0.3, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, sz * 0.42, sz * 0.28, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      // o avesso do papel: as fibras
      ctx.strokeStyle = 'rgba(171,107,54,0.5)'; ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * sz * 0.25, -sz * 0.8); ctx.lineTo(i * sz * 0.22, sz * 0.8); ctx.stroke(); }
    }
    ctx.restore();
  },
};
// o leque que se abre sobre a mão: quatro varetas que nascem uma a uma e o papel entre elas
FXD.blnFanBloom = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, open = Ease.back(Math.min(1, k * 2.2)), f = e.face || 1, R = 46 * (e.s || 1);
    const [x, y] = e.p, a0 = -Math.PI / 2 - f * 1.1, span = 2.2 * open;
    ctx.save(); ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
    for (let i = 0; i < 4; i++) {
      const lo = a0 + f * span * i / 4, hi = a0 + f * span * (i + 1) / 4;
      if (open * 4 < i + 0.2) break;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, Math.min(lo, hi), Math.max(lo, hi)); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#cf343f' : '#f4c35a'; ctx.fill(); ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.6; ctx.stroke();
      // a nuvem pintada em cada gomo
      const m = (lo + hi) / 2; ctx.strokeStyle = 'rgba(19,13,28,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x + Math.cos(m) * R * 0.66, y + Math.sin(m) * R * 0.66, R * 0.1, 0, Math.PI); ctx.stroke();
    }
    ctx.strokeStyle = '#ab6b36'; ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { const a = a0 + f * span * i / 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R * 1.04, y + Math.sin(a) * R * 1.04); ctx.stroke(); }
    ctx.fillStyle = '#ab6b36'; circle(ctx, x, y, 3); ctx.fill();
    ctx.restore();
  },
};
// o foco de palco da entrada: o cone de luz que desce do alto e o círculo no tablado
FXD.blnSpot = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age) {
    const k = age / e.life, a = Math.min(1, age * 4) * (1 - Math.max(0, k - 0.6) / 0.4), x = e.x;
    const g = ctx.createLinearGradient(x, -720, x, 0);
    g.addColorStop(0, `rgba(255,236,190,${0.05 * a})`); g.addColorStop(1, `rgba(255,214,140,${0.3 * a})`);
    ctx.fillStyle = g; poly(ctx, [[x - 30, -720], [x + 30, -720], [x + 150, 0], [x - 150, 0]]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,226,160,${0.35 * a})`; ctx.beginPath(); ctx.ellipse(x, -2, 150, 16, 0, 0, TAU); ctx.fill();
  },
};
// o cartão de cena da vitória: a moldura vermelha, o nome e o ideograma
FXD.blnCard = {
  layer: 'front', life: 2.4,
  draw(ctx, e, age) {
    const k = age / e.life, inn = Ease.back(Math.min(1, age * 3)), out = k > 0.8 ? (1 - k) / 0.2 : 1;
    const [x, y] = e.p, w = 190, h = 64;
    ctx.save(); ctx.translate(x, y - 20 * inn); ctx.rotate(-0.05 * (e.face || 1)); ctx.scale(inn, inn); ctx.globalAlpha = out;
    ctx.fillStyle = '#751731'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#f4c35a'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 2.4; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#fff0dc'; ctx.font = 'bold 26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('变脸', -w / 2 + 40, 2);
    ctx.fillStyle = '#f4c35a'; ctx.font = 'bold 15px sans-serif'; ctx.fillText('MEI', 30, -10);
    ctx.fillStyle = '#fff0dc'; ctx.font = '11px sans-serif'; ctx.fillText('CEM FACES', 30, 12);
    ctx.restore();
  },
};
// as máscaras que sobem como pétalas na vitória (cada uma um rosto da companhia)
FXD.blnPetals = {
  layer: 'front', life: 2.2,
  draw(ctx, e, age) {
    const rr = rng(e.seed || 7), faces = ['red', 'blue', 'jade', 'ivory', 'gold'];
    for (let i = 0; i < (e.n || 10); i++) {
      const t = age - i * 0.08;
      if (t <= 0) continue;
      const x = e.x + (rr() - 0.5) * 260 + Math.sin(t * 3 + i) * 18, y = e.y - t * (120 + rr() * 80), s = 7 + rr() * 4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.5); ctx.globalAlpha = Math.max(0, 1 - t / (e.life - i * 0.08));
      ctx.fillStyle = `rgb(${BLN_PEEL_RGB[faces[i % faces.length]]})`;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#130d1c'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * s * 0.32, -s * 0.12, s * 0.16, s * 0.08, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  },
};
// a pluma no chão: a linha de pó que corre pelo tablado onde a ponta tocou
FXD.blnSweep = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, len = 40 + 120 * Ease.o(k);
    ctx.save(); ctx.globalAlpha = 1 - k;
    const g = ctx.createLinearGradient(e.x, 0, e.x + f * len, 0);
    g.addColorStop(0, 'rgba(234,214,180,0)'); g.addColorStop(1, 'rgba(234,214,180,0.75)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(e.x + f * len / 2, -3, len / 2, 5 + 6 * k, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(244,195,90,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(e.x, -1); ctx.quadraticCurveTo(e.x + f * len * 0.5, -10 - 10 * k, e.x + f * len, -2); ctx.stroke();
    ctx.restore();
  },
};

// a máscara velha sai voando do lado de trás da cabeça
function blnPeelAt(view, F, mask) {
  const h = view && view.S ? view.S.head.slice() : [F.x, F.y - 170];
  const r = view && view.S && view.S.R ? view.S.R.hr * 1.1 : 22;
  Effects.spawn('blnPeel', { p: h, face: F.face, mask, r, life: 0.5 });
}
// o leque da troca pronta sobre a mão da frente
function blnFanAt(view, F) {
  const p = view && view.S ? view.S.hF.slice() : [F.x, F.y - 100];
  Effects.spawn('blnFanBloom', { p: [p[0], p[1] - 10], face: F.face, life: 0.6 });
}

// as cenas fora da luta, chamadas a cada quadro pelo frame.bianlian
function blnStageFrame(F, view) {
  const S = view.S, ex = view.extra;
  if (F.anim === 'intro') {
    if (F.af === BLN_INTRO_SPOT) { Effects.spawn('blnSpot', { x: F.x, life: 1.6 }); Sound.sfx('blnDrum', 0.6); }
    if (F.af === 40) blnPeelAt(view, F, 'ivory');
  } else if (F.anim === 'victory') {
    if (F.af === BLN_VICTORY_CARD) { Effects.spawn('blnCard', { p: [F.x, F.y - 330], face: F.face, life: 2.4 }); Sound.sfx('blnChord', 0.6); }
    if (F.af === 50) Effects.spawn('blnPetals', { x: F.x, y: F.y - 200, n: 10, seed: F.slot + 3, life: 2.2 });
    // a cada subida da cabeça a máscara anterior voa embora (o rosto novo já está no lugar)
    if (F.af % 42 === 1 && F.af > 1) blnPeelAt(view, F, blnViewFace({ anim: 'victory', af: F.af - 42, blnMask: F.blnMask }));
  } else if (F.anim === 'ko' || F.st === 'koDown') {
    // a ponta da pluma toca o tablado
    if (F.af === BLN_KO_TOUCH) {
      const tip = ex && ex.plumes && ex.plumes[0] && ex.plumes[0].pts ? ex.plumes[0].pts[ex.plumes[0].pts.length - 1] : [F.x - F.face * 120, 0];
      Effects.spawn('blnSweep', { x: tip[0], face: -F.face, life: 0.7 });
      Sound.sfx('blnBell', 0.5, { pitch: 0.8 });
      blnPaper(tip[0], -10, 6, -90, 120, 160, 3);
    }
  }
  if (S && F.st === 'block' && ex && ex.t % 30 === 0) ex.flick(0.15, true);
}

// ---------- a assinatura de cada especial ----------
// a cortina rente ao chão (Cortina Baixa): um pano vermelho que corre pelo tablado na direção do calcanhar
FXD.blnCurtainSweep = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, len = 60 + 170 * Ease.o(k), x0 = e.x, h = 26 * (1 - k * 0.6);
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10, x = x0 + f * len * t, wav = Math.sin(t * 9 - age * 30) * 4 * (1 - t);
      top.push([x, -h * (1 - t * 0.7) + wav]); bot.push([x, -1]);
    }
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    poly(ctx, top.concat(bot.reverse())); ctx.closePath();
    ctx.fillStyle = 'rgba(117,23,49,0.85)'; ctx.fill();
    ctx.strokeStyle = 'rgba(244,195,90,0.9)'; ctx.lineWidth = 2; poly(ctx, top); ctx.stroke();
    ctx.restore();
  },
};
// a espiral dourada que sobe (Pluma ao Céu): duas fitas em hélice em volta do braço que sobe
FXD.blnSpiral = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = e.p, H = 150 * Ease.o(k);
    ctx.save(); ctx.globalAlpha = 1 - k;
    for (const ph of [0, Math.PI]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([x + Math.sin(t * 10 + ph + age * 20) * (24 - t * 14), y - H * t]); }
      ctx.strokeStyle = ph ? 'rgba(255,240,220,0.85)' : 'rgba(244,195,90,0.95)'; ctx.lineWidth = 3 * (1 - k) + 1; poly(ctx, pts); ctx.stroke();
    }
    ctx.restore();
  },
};
// o rastro de palco (Entrada em Cena e Saída de Lado): as silhuetas da atriz ficando para trás em papel translúcido
FXD.blnEcho = {
  layer: 'back', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const x = e.x - f * (i + 1) * 26 * (e.dir || 1), a = (0.35 - i * 0.1) * (1 - k);
      if (a <= 0) continue;
      ctx.fillStyle = `rgba(${i ? '207,52,63' : '244,195,90'},${a})`;
      ctx.beginPath(); ctx.ellipse(x, e.y - 170, 15, 18, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 24, e.y - 150); ctx.lineTo(x + 24, e.y - 150); ctx.lineTo(x + 34, e.y - 40); ctx.lineTo(x - 34, e.y - 40); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
};
// as asas de seda (Seda ao Vento): as duas mangas abertas deixam dois arcos largos no ar
FXD.blnWings = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = e.p, R = 60 + 40 * Ease.o(k);
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.strokeStyle = 'rgba(255,240,220,0.9)'; ctx.lineWidth = 9 * (1 - k) + 2;
      ctx.beginPath(); ctx.arc(x, y, R, s < 0 ? Math.PI * 1.05 : -0.6, s < 0 ? Math.PI * 1.6 : -0.05); ctx.stroke();
      ctx.strokeStyle = 'rgba(244,195,90,0.8)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x, y, R - 5, s < 0 ? Math.PI * 1.05 : -0.6, s < 0 ? Math.PI * 1.6 : -0.05); ctx.stroke();
    }
    ctx.restore();
  },
};
// as gotas de ouro da vênia (Última Vênia): duas lágrimas douradas que descem das palmas e estalam no chão
FXD.blnDrops = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.globalAlpha = 1 - k * 0.6;
    for (const [i, p] of e.pts.entries()) {
      const y = Math.min(-3, p[1] + 900 * age * age), x = p[0] + (i ? 6 : -6) * k;
      if (y > -4) { ctx.strokeStyle = 'rgba(244,195,90,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, -3, 10 + 30 * k, 3 + 3 * k, 0, 0, TAU); ctx.stroke(); continue; }
      ctx.fillStyle = 'rgba(244,195,90,0.95)'; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.quadraticCurveTo(x + 5, y + 2, x, y + 5); ctx.quadraticCurveTo(x - 5, y + 2, x, y - 8); ctx.fill();
      ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  // cada especial tem um gesto de palco próprio, que o golpe dispara no quadro antes do ativo
  blnSignature(F, view) {
    const S = view && view.S, ex = view && view.extra;
    if (!S) return;
    switch (F.mv) {
      case 'SF':
        Effects.spawn('blnEcho', { x: F.x, y: F.y, face: F.face, dir: 1, life: 0.32 }); Sound.sfx('blnSlide', 0.6); break;
      case 'SB':
        Effects.spawn('blnEcho', { x: F.x, y: F.y, face: F.face, dir: -1, life: 0.32 }); Sound.sfx('blnSlide', 0.5, { pitch: 0.85 }); break;
      case 'SD':
        Effects.spawn('blnCurtainSweep', { x: S.fF[0], face: F.face, life: 0.42 }); Sound.sfx('blnCurtain', 0.7); break;
      case 'SU':
        Effects.spawn('blnSpiral', { p: S.eF.slice(), life: 0.4 }); Sound.sfx('blnRise', 0.7); break;
      case 'HD':
        Effects.spawn('blnDrops', { pts: [S.hF.slice(), S.hB.slice()], life: 0.45 }); Sound.sfx('blnGong', 0.4, { pitch: 1.5 }); break;
      case 'HB':
        blnRibbonAt(S.hB[0], S.hB[1], -F.face, 70, -100, 100, 16, 0.3, BLN_GOLD); Sound.sfx('blnSilk', 0.6, { pitch: 0.8 }); break;
      case 'JS':
        Effects.spawn('blnWings', { p: S.sh.slice(), life: 0.3 }); Sound.sfx('blnSilk', 0.7, { pitch: 1.15 }); break;
      case 'JSD':
        Effects.spawn('blnCurtainSweep', { x: F.x, face: F.face, life: 0.3 }); Sound.sfx('blnCurtain', 0.5, { pitch: 1.2 }); break;
      default:
        Effects.spawn('blnFaceFlash', { p: S.head.slice(), face: 'gold', life: 0.3 }); Sound.sfx('blnFan', 0.5);
    }
    if (ex) ex.flick(0.5, F.mv === 'HB' || F.mv === 'SB');
  },
});
