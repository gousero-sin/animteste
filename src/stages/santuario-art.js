// Cenário Santuário Arcano — pintura: janela circular dos mundos, Dimensão Espelhada ao fundo,
// escadarias de mogno, estantes góticas, candelabros de latão, grimórios levitando e piso com selo dourado.
'use strict';

const SNT_INK = '#120e18';

function sntDrawMirrorSky(ctx, W) {
  // Facetas sutis da Dimensão Espelhada no céu atrás da janela
  ctx.save();
  const pulse = 0.14 + W.fracture * 0.34;
  const facets = [
    [[-620, -680], [-180, -760], [-280, -340]],
    [[180, -740], [640, -640], [320, -300]],
    [[-460, -280], [-80, -520], [160, -240]],
    [[80, -520], [480, -280], [210, -110]],
  ];
  facets.forEach((pts, i) => {
    ctx.fillStyle = i % 2 === 0 ? `rgba(116,74,198,${pulse * 0.55})` : `rgba(240,178,76,${pulse * 0.42})`;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(255,224,142,${pulse * 0.65})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
  ctx.restore();
}

function sntDrawWindow(ctx, W) {
  const cx = 0, cy = -355, R = 215;
  ctx.save();
  // Halo atrás da janela circular dos mundos
  const halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.48);
  halo.addColorStop(0, `rgba(255,216,120,${0.48 + W.pulse * 0.22})`);
  halo.addColorStop(0.55, `rgba(176,96,232,${0.24 + W.fracture * 0.22})`);
  halo.addColorStop(1, 'rgba(30,18,52,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.48, 0, TAU); ctx.fill();

  // Vidro da janela: pôr do sol místico dourado-violeta
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  const wg = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
  wg.addColorStop(0, '#2a1d54');
  wg.addColorStop(0.42, '#6c3c82');
  wg.addColorStop(0.76, '#d98a4a');
  wg.addColorStop(1, '#f7d17c');
  ctx.fillStyle = wg;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Anéis giratórios de astrolábio de latão dentro da janela
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(W.ringA);
  ctx.strokeStyle = `rgba(255,222,130,${0.42 + W.pulse * 0.25})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.82, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76);
    ctx.lineTo(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88);
    ctx.stroke();
  }
  ctx.rotate(W.ringB - W.ringA);
  ctx.strokeStyle = `rgba(255,240,188,${0.32 + W.pulse * 0.2})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    const x = Math.cos(a) * R * 0.62, y = Math.sin(a) * R * 0.62;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.stroke();
  ctx.restore();

  // Trincas brilhantes da Dimensão Espelhada quando há impacto forte
  if (W.fracture > 0.03) {
    ctx.strokeStyle = `rgba(255,244,210,${W.fracture * 0.82})`;
    ctx.lineWidth = 2;
    for (const c of W.cracks) {
      const mx = cx + Math.cos(c.ang + c.bend * 0.4) * c.len * 0.52;
      const my = cy + Math.sin(c.ang + c.bend * 0.4) * c.len * 0.52;
      const ex = cx + Math.cos(c.ang) * c.len * W.fracture;
      const ey = cy + Math.sin(c.ang) * c.len * W.fracture;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
    }
  }
  ctx.restore();

  // Moldura icônica da Janela dos Mundos (arcos geométricos curvos entrelaçados)
  ctx.strokeStyle = '#1b1322';
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#c89b44';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, TAU); ctx.stroke();

  // Grade curva central característica do Santuário
  ctx.strokeStyle = '#1b1322';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
  ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
  ctx.stroke();

  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + s * R * 0.72, cy, R * 0.85, s > 0 ? Math.PI * 0.66 : -Math.PI * 0.34, s > 0 ? Math.PI * 1.34 : Math.PI * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + s * R * 0.72, R * 0.85, s > 0 ? Math.PI * 1.16 : Math.PI * 0.16, s > 0 ? Math.PI * 1.84 : Math.PI * 0.84);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d8ae58';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.24, 0, TAU); ctx.stroke();
  ctx.restore();
}

function sntDrawHall(ctx, W) {
  // Parede de madeira escura e arcos góticos do salão
  ctx.fillStyle = '#241826';
  ctx.fillRect(-1650, -900, 3300, 920);

  // Recorte luminoso no centro para mostrar a janela dos mundos
  ctx.save();
  ctx.fillStyle = '#1a111e';
  for (const s of [-1, 1]) {
    // Colunas de carvalho e estantes laterais
    for (let k = 0; k < 4; k++) {
      const x = s * (320 + k * 250);
      ctx.fillStyle = '#2c1c28';
      ctx.fillRect(x - 86, -680, 172, 680);
      ctx.strokeStyle = SNT_INK; ctx.lineWidth = 3;
      ctx.strokeRect(x - 86, -680, 172, 680);
      // Prateleiras com lombadas de grimórios
      for (let r = 0; r < 6; r++) {
        const sy = -110 - r * 88;
        ctx.fillStyle = '#472c24';
        ctx.fillRect(x - 76, sy, 152, 9);
        for (let b = 0; b < 7; b++) {
          const bh = 38 + ((k * 7 + r * 5 + b * 11) % 24);
          ctx.fillStyle = (b + r) % 3 === 0 ? '#6e2330' : (b + k) % 2 === 0 ? '#2b3e5c' : '#584030';
          ctx.fillRect(x - 70 + b * 20, sy - bh, 15, bh);
        }
      }
      // Arco superior
      ctx.strokeStyle = '#b48a3e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, -680, 86, Math.PI, 0); ctx.stroke();
    }

    // Estandartes carmesim suspensos nas colunas internas
    const bx = s * 310;
    ctx.fillStyle = '#6f1422';
    ctx.beginPath();
    ctx.moveTo(bx - 30, -560); ctx.lineTo(bx + 30, -560);
    ctx.lineTo(bx + 26, -240); ctx.lineTo(bx, -205); ctx.lineTo(bx - 26, -240);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d4a644'; ctx.lineWidth = 2.6; ctx.stroke();

    // Escadaria curva de mogno subindo pelos dois lados
    ctx.fillStyle = '#38221d';
    ctx.beginPath();
    ctx.moveTo(s * 240, 0); ctx.lineTo(s * 540, 0);
    ctx.lineTo(s * 680, -210); ctx.lineTo(s * 420, -210);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SNT_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = '#9e7434'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(s * 240, -56); ctx.lineTo(s * 420, -264); ctx.stroke();
  }

  // Janela circular desenhada sobre o nicho central
  sntDrawWindow(ctx, W);

  // Candelabros suspensos oscilando com os golpes
  for (const cx of [-470, 470]) {
    ctx.save();
    ctx.translate(cx, -700);
    ctx.rotate(W.candAng);
    ctx.strokeStyle = '#b48a3e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-48, 210); ctx.lineTo(48, 210); ctx.stroke();
    for (const dx of [-42, 0, 42]) {
      ctx.fillStyle = '#f2e6c8'; ctx.fillRect(dx - 4, 188, 8, 22);
      const fl = 0.72 + 0.25 * Math.sin(W.t * 8 + dx);
      ctx.fillStyle = `rgba(255,204,96,${fl})`;
      ctx.beginPath(); ctx.arc(dx, 182, 7 + W.pulse * 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // Grimórios levitando no salão
  for (const b of W.books) {
    const by = b.y + Math.sin(W.t * b.sp + b.ph) * 14 + b.dy;
    ctx.save();
    ctx.translate(b.x, by);
    ctx.rotate(Math.sin(W.t * 0.9 + b.ph) * 0.14);
    ctx.fillStyle = b.col;
    ctx.fillRect(-b.w / 2, -6, b.w, 12);
    ctx.fillStyle = '#efe3c6';
    ctx.fillRect(-b.w / 2 + 2, -9, b.w - 4, 4);
    ctx.strokeStyle = '#d8ae58'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-b.w / 2, -6, b.w, 12);
    ctx.restore();
  }
  ctx.restore();
}

function sntDrawBack(ctx, cam, V, W) {
  parallaxLayer(ctx, cam, V, 0.12, () => sntDrawMirrorSky(ctx, W));
  parallaxLayer(ctx, cam, V, 0.34, () => sntDrawHall(ctx, W));
}

function sntDrawFloor(ctx, time) {
  const W = SantuarioWorld;
  // Piso de tábuas de mogno escuro com selo circular de latão embutido
  const g = ctx.createLinearGradient(0, -14, 0, 220);
  g.addColorStop(0, '#3b2420');
  g.addColorStop(0.25, '#291718');
  g.addColorStop(1, '#140c10');
  ctx.fillStyle = g;
  ctx.fillRect(-1500, -4, 3000, 260);

  // Linha de luz dourada refletida da janela
  const glow = ctx.createRadialGradient(0, 6, 12, 0, 12, 420);
  glow.addColorStop(0, `rgba(255,204,104,${0.26 + W.pulse * 0.14})`);
  glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-460, -4, 920, 80);

  // Selo geométrico de latão embutido no centro do chão
  ctx.save();
  ctx.strokeStyle = `rgba(218,174,82,${0.48 + 0.12 * Math.sin(time * 2)})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(0, 14, 190, 24, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 14, 125, 15, 0, 0, TAU); ctx.stroke();
  ctx.restore();

  // Juntas das tábuas
  ctx.strokeStyle = 'rgba(14,8,12,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-1500, 0); ctx.lineTo(1500, 0); ctx.stroke();
  for (let x = -1200; x <= 1200; x += 150) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (x * 0.08), 160); ctx.stroke();
  }
}

function sntDrawWall(ctx, s, x0) {
  const w = 680, x = s > 0 ? x0 : x0 - w;
  const g = ctx.createLinearGradient(0, -960, 0, 40);
  g.addColorStop(0, 'rgba(26,15,24,0.15)');
  g.addColorStop(0.35, 'rgba(34,20,28,0.88)');
  g.addColorStop(1, 'rgba(24,14,20,0.98)');
  ctx.fillStyle = g;
  ctx.fillRect(x, -960, w, 1000);

  // Coluna de mogno talhado com filete dourado na face da arena
  ctx.fillStyle = '#422624';
  ctx.fillRect(s > 0 ? x0 : x0 - 46, -720, 46, 750);
  ctx.strokeStyle = '#c99c46'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x0 + s * 8, 30); ctx.lineTo(x0 + s * 8, -680); ctx.stroke();
  ctx.strokeStyle = SNT_INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, 30); ctx.lineTo(x0, -720); ctx.stroke();
}

function sntDrawFront(ctx) {
  const W = SantuarioWorld;
  // Poeira dourada mágica e páginas iluminadas esvoaçando
  for (const m of W.motes) {
    const a = 0.28 + 0.35 * Math.abs(Math.sin(W.t * 2.2 + m.ph));
    ctx.fillStyle = m.gold ? `rgba(255,216,120,${a})` : `rgba(196,142,255,${a})`;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.sz, 0, TAU); ctx.fill();
  }
  for (const p of W.pages) {
    const a = clamp(1 - p.age / p.life, 0, 1);
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = '#f2e5c4';
    ctx.fillRect(-9, -12, 18, 24);
    ctx.strokeStyle = '#8a6830'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-9, -12, 18, 24);
    ctx.restore();
  }
}
