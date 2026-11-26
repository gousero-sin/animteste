// Cenário Cobertura Lux — pintura Art-Deco noturna: horizonte urbano de Los Angeles, lua prateada,
// holofotes, janelas panorâmicas com arcos dourados, piano de cauda, lustre de cristal e mármore polido.
'use strict';

const LUX_INK = '#0f0c14';

function luxDrawSkyline(ctx, W) {
  ctx.save();
  // Grande lua prateada-dourada acima da metrópole
  const mx = 360, my = -520;
  const mg = ctx.createRadialGradient(mx, my, 20, mx, my, 220);
  mg.addColorStop(0, 'rgba(255,244,214,0.92)');
  mg.addColorStop(0.28, 'rgba(246,216,158,0.34)');
  mg.addColorStop(1, 'rgba(180,120,200,0)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 220, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff5dc';
  ctx.beginPath(); ctx.arc(mx, my, 52, 0, TAU); ctx.fill();

  // Holofotes noturnos cruzando o céu
  for (let i = 0; i < 3; i++) {
    const bx = -580 + i * 560;
    const ang = -Math.PI / 2 + Math.sin(W.t * (0.35 + i * 0.14) + i * 2.1) * 0.32;
    ctx.save();
    ctx.translate(bx, -60);
    ctx.rotate(ang + Math.PI / 2);
    const bg = ctx.createLinearGradient(0, 0, 0, -780);
    bg.addColorStop(0, `rgba(255,216,138,${0.16 + W.pulse * 0.08})`);
    bg.addColorStop(1, 'rgba(255,216,138,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-92, -780); ctx.lineTo(92, -780); ctx.lineTo(18, 0); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Silhueta dos arranha-céus com janelas acesas
  for (const tw of W.towers) {
    ctx.fillStyle = '#151226';
    ctx.fillRect(tw.x, -tw.h, tw.w, tw.h + 40);
    ctx.strokeStyle = 'rgba(218,176,94,0.22)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(tw.x, -tw.h, tw.w, tw.h + 40);
    if (tw.spire) {
      ctx.beginPath(); ctx.moveTo(tw.x + tw.w / 2, -tw.h); ctx.lineTo(tw.x + tw.w / 2, -tw.h - 46); ctx.stroke();
      ctx.fillStyle = `rgba(255,70,70,${0.6 + 0.4 * Math.sin(W.t * 3 + tw.x)})`;
      ctx.beginPath(); ctx.arc(tw.x + tw.w / 2, -tw.h - 46, 3, 0, TAU); ctx.fill();
    }
    const cw = (tw.w - 14) / tw.cols, ch = (tw.h - 24) / tw.rows;
    for (let r = 0; r < tw.rows; r++) {
      for (let c = 0; c < tw.cols; c++) {
        const v = tw.lit[r * tw.cols + c];
        if (!v) continue;
        ctx.fillStyle = v === 1 ? 'rgba(255,212,130,0.68)' : 'rgba(255,126,112,0.52)';
        ctx.fillRect(tw.x + 8 + c * cw, -tw.h + 12 + r * ch, Math.max(4, cw * 0.52), Math.max(4, ch * 0.42));
      }
    }
  }

  // Brilho urbano dourado-carmesim no horizonte baixo
  const hg = ctx.createLinearGradient(0, -240, 0, 20);
  hg.addColorStop(0, 'rgba(255,160,80,0)');
  hg.addColorStop(1, `rgba(${Math.round(lerp(235, 255, W.crimson))},${Math.round(lerp(150, 56, W.crimson))},${Math.round(lerp(80, 72, W.crimson))},${0.26 + W.pulse * 0.14})`);
  ctx.fillStyle = hg;
  ctx.fillRect(-1700, -240, 3400, 260);
  ctx.restore();
}

function luxDrawPenthouse(ctx, W) {
  ctx.save();
  // Molduras panorâmicas Art-Deco de latão dourado e vidro
  ctx.strokeStyle = '#c89e48';
  ctx.lineWidth = 4;
  for (let x = -1120; x <= 1120; x += 280) {
    ctx.fillStyle = '#18131f';
    ctx.fillRect(x - 16, -740, 32, 740);
    ctx.strokeRect(x - 16, -740, 32, 740);
    // Leque Art-Deco dourado no topo de cada vão
    if (x < 1120) {
      const mx = x + 140;
      ctx.strokeStyle = 'rgba(214,172,82,0.55)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(mx, -580, 124, Math.PI, 0); ctx.stroke();
      for (let k = 1; k < 6; k++) {
        const a = Math.PI + (k / 6) * Math.PI;
        ctx.beginPath(); ctx.moveTo(mx, -580); ctx.lineTo(mx + Math.cos(a) * 124, -580 + Math.sin(a) * 124); ctx.stroke();
      }
      ctx.strokeStyle = '#c89e48'; ctx.lineWidth = 4;
    }
  }

  // Varanda VIP e balaustrada de vidro & ouro
  ctx.fillStyle = 'rgba(20,14,28,0.62)';
  ctx.fillRect(-1300, -110, 2600, 110);
  ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-1300, -110); ctx.lineTo(1300, -110); ctx.stroke();

  // Piano de cauda preto laqueado à esquerda (ícone do Lux!)
  ctx.save();
  ctx.translate(-390, 0);
  ctx.fillStyle = '#0e0c14';
  ctx.beginPath();
  ctx.moveTo(-98, -74); ctx.lineTo(86, -74);
  ctx.quadraticCurveTo(106, -74, 102, -52);
  ctx.lineTo(-98, -52); ctx.closePath(); ctx.fill();
  // Tampa aberta em ângulo
  ctx.beginPath();
  ctx.moveTo(-94, -74); ctx.lineTo(68, -148); ctx.lineTo(78, -140); ctx.lineTo(-82, -74); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 2.2; ctx.stroke();
  // Haste dourada segurando a tampa e pernas
  ctx.beginPath(); ctx.moveTo(32, -74); ctx.lineTo(48, -132); ctx.stroke();
  ctx.fillStyle = '#120f18';
  ctx.fillRect(-88, -52, 10, 52); ctx.fillRect(68, -52, 10, 52); ctx.fillRect(-16, -52, 9, 52);
  // Teclado branco sutil
  ctx.fillStyle = '#f2ede0';
  ctx.fillRect(-86, -64, 72, 7);
  ctx.restore();

  // Bar de luxo iluminado em âmbar à direita
  ctx.save();
  ctx.translate(410, 0);
  ctx.fillStyle = '#1d1422';
  ctx.fillRect(-110, -82, 220, 82);
  ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 2.8;
  ctx.strokeRect(-110, -82, 220, 82);
  const bg = ctx.createLinearGradient(-90, -150, 90, -82);
  bg.addColorStop(0, `rgba(255,184,82,${0.32 + W.pulse * 0.14})`);
  bg.addColorStop(1, 'rgba(180,36,56,0.22)');
  ctx.fillStyle = bg;
  ctx.fillRect(-96, -146, 192, 62);
  // Garrafas douradas e rubi na prateleira
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d89b38' : '#a82238';
    ctx.fillRect(-82 + i * 22, -112 - (i % 3) * 6, 10, 28 + (i % 3) * 6);
  }
  ctx.restore();

  // Emblema Art-Deco "LUX" ao alto no centro
  ctx.save();
  ctx.translate(0, -560);
  ctx.fillStyle = 'rgba(16,12,24,0.88)';
  ctx.beginPath(); ctx.moveTo(-78, -28); ctx.lineTo(78, -28); ctx.lineTo(94, 0); ctx.lineTo(78, 28); ctx.lineTo(-78, 28); ctx.lineTo(-94, 0); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = W.crimson > 0.3 ? '#ff5268' : '#f2c866';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = W.crimson > 0.3 ? '#ff8292' : '#ffe394';
  ctx.fillText('L U X', 0, 2);
  ctx.restore();

  // Grande lustre de cristal Art-Deco balançando suavemente
  ctx.save();
  ctx.translate(0, -760);
  ctx.rotate(W.chandAng);
  ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 175); ctx.stroke();
  const cg = ctx.createRadialGradient(0, 220, 14, 0, 220, 175);
  cg.addColorStop(0, `rgba(255,226,144,${0.48 + W.pulse * 0.25})`);
  cg.addColorStop(0.5, `rgba(${Math.round(lerp(240, 255, W.crimson))},${Math.round(lerp(170, 62, W.crimson))},90,0.18)`);
  cg.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(0, 220, 175, 0, TAU); ctx.fill();
  for (const [ry, rw] of [[182, 118], [216, 86], [248, 52]]) {
    ctx.strokeStyle = '#f2cc6e'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, ry, rw, 12, 0, 0, TAU); ctx.stroke();
    for (let x = -rw + 12; x <= rw - 12; x += 18) {
      ctx.fillStyle = 'rgba(255,248,224,0.88)';
      ctx.fillRect(x - 2, ry + 4, 4, 22);
    }
  }
  ctx.restore();
  ctx.restore();
}

function luxDrawBack(ctx, cam, V, W) {
  parallaxLayer(ctx, cam, V, 0.1, () => luxDrawSkyline(ctx, W));
  parallaxLayer(ctx, cam, V, 0.34, () => luxDrawPenthouse(ctx, W));
}

function luxDrawFloor(ctx, time) {
  const W = LuxWorld;
  // Mármore preto espelhado com veios dourados e reflexo quente do lustre
  const g = ctx.createLinearGradient(0, -6, 0, 240);
  g.addColorStop(0, '#1e1926');
  g.addColorStop(0.32, '#13101a');
  g.addColorStop(1, '#08070c');
  ctx.fillStyle = g;
  ctx.fillRect(-1500, -4, 3000, 260);

  // Reflexo central âmbar/carmesim no mármore polido
  const rg = ctx.createRadialGradient(0, 18, 20, 0, 18, 480);
  rg.addColorStop(0, `rgba(${Math.round(lerp(255, 255, W.crimson))},${Math.round(lerp(202, 72, W.crimson))},${Math.round(lerp(116, 88, W.crimson))},${0.26 + W.pulse * 0.16})`);
  rg.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(-520, -4, 1040, 120);

  // Frisos Art-Deco dourados embutidos no mármore
  ctx.strokeStyle = `rgba(216,174,84,${0.46 + 0.1 * Math.sin(time * 2.2)})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-1400, 2); ctx.lineTo(1400, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1400, 24); ctx.lineTo(1400, 24); ctx.stroke();
  for (let x = -1100; x <= 1100; x += 220) {
    ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x + 28, 24); ctx.lineTo(x, 46); ctx.lineTo(x - 28, 24); ctx.closePath();
    ctx.stroke();
  }
}

function luxDrawWall(ctx, s, x0) {
  const w = 680, x = s > 0 ? x0 : x0 - w;
  const g = ctx.createLinearGradient(0, -960, 0, 40);
  g.addColorStop(0, 'rgba(18,14,26,0.18)');
  g.addColorStop(0.35, 'rgba(22,18,30,0.92)');
  g.addColorStop(1, 'rgba(12,10,18,0.99)');
  ctx.fillStyle = g;
  ctx.fillRect(x, -960, w, 1000);

  // Coluna Art-Deco de mármore preto com caneluras douradas
  ctx.fillStyle = '#1c1724';
  ctx.fillRect(s > 0 ? x0 : x0 - 52, -740, 52, 770);
  ctx.strokeStyle = '#d4aa52'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + s * 10, 30); ctx.lineTo(x0 + s * 10, -700);
  ctx.moveTo(x0 + s * 26, 30); ctx.lineTo(x0 + s * 26, -700);
  ctx.stroke();
  ctx.strokeStyle = LUX_INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, 30); ctx.lineTo(x0, -740); ctx.stroke();
}

function luxDrawFront(ctx) {
  const W = LuxWorld;
  for (const s of W.sparks) {
    const a = 0.22 + 0.28 * Math.abs(Math.sin(W.t * 2 + s.ph));
    ctx.fillStyle = W.crimson > 0.35 ? `rgba(255,110,96,${a})` : `rgba(255,222,140,${a})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.sz, 0, TAU); ctx.fill();
  }
  for (const b of W.bursts) {
    const a = clamp(1 - b.age / b.life, 0, 1);
    ctx.fillStyle = b.red ? `rgba(255,90,76,${a})` : `rgba(255,226,142,${a})`;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.sz, 0, TAU); ctx.fill();
  }
}
