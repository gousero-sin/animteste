// Vista 2D dos obstáculos e das paredes com efeito (simulação em src/engine/obstaculos.js). Três partes:
//  - o corpo de cada obstáculo só quando o Relevo 3D não está desenhando (sem WebGL, 3D desligado): caixotes, coluna
//    (de pé, rachada, tombando, deitada) e muro baixo num traço simples no estilo do resto (src/fx/fixos.js);
//  - a cara das paredes com efeito, sempre, por cima da parede do cenário (que continua viva em src/scene/paredes.js):
//    biombo de papel que rasga, cerca elétrica, brasa, cerca de bambu que verga e o beiral/parapeito do ring out, que
//    também passa o estado de dano para a parede do cenário (Paredes.setState);
//  - os eventos da simulação viram partículas, tremor, peças 3D soltas (Kairos.debris) e som (src/audio/sfx-obstaculos.js).
// Nada daqui volta para a luta.
'use strict';

const OBS_INK = '#141418';
const OBS_FACE = 986;            // face da parede (WALL_FACE de src/engine/stage.js)
const OBS_WOOD = { 'caixotes-beco': '#8c7258', 'caixotes-mercado': '#c08a52', 'caixotes-cais': '#8e8878' };
const OBS_STONE = { 'coluna-santuario': '#e2d6c2', 'coluna-templo': '#c8d2e2', obelisco: '#c9a46a', mureta: '#8c8a90', 'rocha-baixa': '#3e3e46' };

const ObsView = {
  M: null,
  spring: [-9, -9],      // quando cada parede elástica quicou (G.time)
  sparks: [-9, -9],      // quando a cerca deu choque
  railSync: [-1, -1],    // estado do parapeito já passado para a parede do cenário
  reset() { this.spring = [-9, -9]; this.sparks = [-9, -9]; this.railSync = [-1, -1]; },
};

function obsRelevo3D() { return typeof Relevo !== 'undefined' && typeof Relevo.active === 'function' && Relevo.active(); }
function obsStrokeIt(ctx, lw = 3) { ctx.strokeStyle = OBS_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function obsGTime() { return typeof G !== 'undefined' && G && Number.isFinite(G.time) ? G.time : 0; }

// ---------- corpos (reserva sem 3D) ----------
function obsDrawCrate(ctx, x, y, w, h, col, broken) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); obsStrokeIt(ctx, 3);
  ctx.beginPath();
  for (let i = 1; i < 3; i++) { ctx.moveTo(x - w / 2 + 4, y - h * i / 3); ctx.lineTo(x + w / 2 - 4, y - h * i / 3); }
  if (broken) { ctx.moveTo(x - w / 2 + 4, y - 4); ctx.lineTo(x - 2, y - h * 0.55); ctx.moveTo(x + 6, y - h * 0.62); ctx.lineTo(x + w / 2 - 4, y - h + 4); }
  else { ctx.moveTo(x - w / 2 + 4, y - 4); ctx.lineTo(x + w / 2 - 4, y - h + 4); }
  obsStrokeIt(ctx, 2);
}

function obsDrawBarricade(ctx, f) {
  const col = OBS_WOOD[f.look] || '#9a6a3e';
  if (f.st === 1) {
    ctx.fillStyle = col;
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.translate(f.cx - 60 + i * 24, -4 - (i % 2) * 5); ctx.rotate((i % 3 - 1) * 0.5);
      ctx.beginPath(); ctx.rect(-20, -4, 40, 8); ctx.fill(); obsStrokeIt(ctx, 2); ctx.restore();
    }
    return;
  }
  const br = f.hits > 0;
  obsDrawCrate(ctx, f.cx - 2, 0, 74, 62, col, br);
  ctx.save(); ctx.translate(f.cx + 5, -62); ctx.rotate(br ? 0.12 : 0.04); obsDrawCrate(ctx, 0, 0, 56, 44, col, false); ctx.restore();
  ctx.save(); ctx.translate(f.cx + (br ? -16 : -8), br ? -100 : -106); ctx.rotate(br ? -0.4 : -0.1); obsDrawCrate(ctx, 0, 0, 36, 28, col, br); ctx.restore();
}

function obsDrawColumnShape(ctx, f, col) {
  const w = 48, h = f.h - 70;
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.rect(-38, -22, 76, 22); ctx.fill(); obsStrokeIt(ctx, 3);
  ctx.beginPath(); ctx.rect(-w / 2, -22 - h, w, h); ctx.fill(); obsStrokeIt(ctx, 3);
  ctx.beginPath(); ctx.rect(-38, -f.h, 76, 26); ctx.fill(); obsStrokeIt(ctx, 3);
  ctx.beginPath();
  for (let k = 1; k < 4; k++) { ctx.moveTo(-w / 2, -22 - h * k / 4); ctx.lineTo(w / 2, -22 - h * k / 4); }
  obsStrokeIt(ctx, 1.5);
  if (f.hits >= f.crack) {
    ctx.beginPath(); ctx.moveTo(-4, -60); ctx.lineTo(6, -110); ctx.lineTo(-3, -150); ctx.lineTo(8, -205); ctx.lineTo(1, -250); ctx.lineTo(10, -300);
    obsStrokeIt(ctx, 2.6);
  }
}

function obsDrawColumn(ctx, f) {
  const col = OBS_STONE[f.look] || '#d8d0c0';
  ctx.save();
  if (f.st === 2) {
    const d = f.dir;
    ctx.translate(f.cx, 0); ctx.scale(d, 1);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.rect(-38, -22, 76, 22); ctx.fill(); obsStrokeIt(ctx, 3);
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.rect(60 + i * 80, -46, 72, 46); ctx.fill(); obsStrokeIt(ctx, 3); }
  } else {
    if (f.st === 1) {
      const k = Math.min(1, f.t / (typeof OBS_COLUNA === 'object' ? OBS_COLUNA.fall : 36));
      ctx.translate(f.cx + f.dir * 24, 0); ctx.rotate(f.dir * k * k * (Math.PI / 2 - 0.08)); ctx.translate(-f.dir * 24, 0);
    } else ctx.translate(f.cx, 0);
    obsDrawColumnShape(ctx, f, col);
  }
  ctx.restore();
}

function obsDrawWallLow(ctx, f) {
  const col = OBS_STONE[f.look] || '#8c8a90';
  ctx.fillStyle = col;
  ctx.beginPath();
  if (f.look === 'rocha-baixa') { ctx.ellipse(f.cx, 0, f.w / 2, f.h, 0, Math.PI, TAU); ctx.closePath(); }
  else ctx.rect(f.cx - f.w / 2, -f.h, f.w, f.h);
  ctx.fill(); obsStrokeIt(ctx, 3);
  if (f.look === 'mureta') { ctx.fillStyle = '#f2f5fb'; ctx.beginPath(); ctx.ellipse(f.cx, -f.h, f.w / 2 + 4, 7, 0, Math.PI, TAU); ctx.fill(); obsStrokeIt(ctx, 2); }
}

// a coluna tombando avisa onde vai cair (com ou sem 3D): faixa no chão que pisca
function obsDrawFallWarn(ctx, f, time) {
  if (f.type !== 'coluna' || f.st !== 1) return;
  const x0 = Math.min(f.cx + f.dir * 24, f.cx + f.dir * 364), x1 = Math.max(f.cx + f.dir * 24, f.cx + f.dir * 364);
  ctx.fillStyle = `rgba(255,120,60,${0.18 + 0.2 * (0.5 + 0.5 * Math.sin(time * 30))})`;
  ctx.fillRect(x0, -6, x1 - x0, 6);
}

// ---------- paredes com efeito (sempre: a parede do cenário fica embaixo) ----------
function obsDrawPaper(ctx, s, st, time) {
  ctx.save();
  ctx.translate(s * OBS_FACE, 0); ctx.scale(s, 1);
  // painel de papel na face: moldura de madeira, treliça kumiko e o papel (rasgos pelo estado)
  const H = 520, W = 64;
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(-6, -H, W, H);
  ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = -H + 40; y < 0; y += 40) { ctx.moveTo(-6, y); ctx.lineTo(W - 6, y); }
  for (let x = 10; x < W - 6; x += 18) { ctx.moveTo(x, -H); ctx.lineTo(x, 0); }
  ctx.stroke();
  if (st >= 1) {
    ctx.fillStyle = 'rgba(30,24,18,0.85)';
    const holes = st === 1 ? [[-150, 18, 30]] : [[-150, 26, 70], [-240, 24, 60], [-330, 22, 52]];
    for (const [y, rx, ry] of holes) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, r = 1 - 0.28 * ((i * 7) % 3) / 2; ctx.lineTo(10 + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); }
      ctx.fill();
    }
    // abas de papel penduradas, balançando
    ctx.fillStyle = '#e8dcc2';
    for (const [y, rx] of holes) {
      const sw = Math.sin(time * 3 + y) * 4;
      ctx.beginPath(); ctx.moveTo(10 - rx, y - 6); ctx.lineTo(10 - rx * 0.4 + sw, y + 28); ctx.lineTo(10, y - 2); ctx.fill();
    }
  }
  ctx.strokeStyle = '#3c2616'; ctx.lineWidth = 6;
  ctx.strokeRect(-6, -H, W, H);
  ctx.restore();
}

function obsDrawFence(ctx, s, time, hot) {
  ctx.save();
  ctx.translate(s * OBS_FACE, 0); ctx.scale(s, 1);
  ctx.strokeStyle = '#2a2c32'; ctx.lineWidth = 8; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-10, -430); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const y = -60 - i * 66;
    ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.ellipse(-10, y, 6, 8, 0, 0, TAU); ctx.fill(); obsStrokeIt(ctx, 1.5);
    const glow = hot ? 0.6 + 0.4 * Math.sin(time * 60 + i) : 0.25 + 0.15 * Math.sin(time * 9 + i * 1.7);
    ctx.strokeStyle = `rgba(150,200,255,${glow})`; ctx.lineWidth = hot ? 3 : 1.6;
    ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(60, y - 6); ctx.stroke();
  }
  // placa de perigo
  ctx.fillStyle = '#e8c23a';
  ctx.beginPath(); ctx.moveTo(-34, -236); ctx.lineTo(-10, -278); ctx.lineTo(14, -236); ctx.closePath(); ctx.fill(); obsStrokeIt(ctx, 2);
  ctx.beginPath(); ctx.moveTo(-8, -270); ctx.lineTo(-16, -252); ctx.lineTo(-7, -252); ctx.lineTo(-13, -240); obsStrokeIt(ctx, 2);
  ctx.restore();
}

function obsDrawEmber(ctx, s, time, hot) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const x = s * OBS_FACE, g = ctx.createLinearGradient(x, 0, x - s * 46, 0);
  const a = (hot ? 0.75 : 0.32) + 0.12 * Math.sin(time * 4.3);
  g.addColorStop(0, `rgba(255,120,40,${a})`); g.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x, x - s * 46), -560, 46, 560);
  ctx.restore();
}

function obsDrawBamboo(ctx, s, time, t0) {
  const age = time - t0, k = age >= 0 && age < 0.8 ? Math.exp(-age * 5) * Math.sin(age * 34) : 0;
  ctx.save();
  ctx.translate(s * OBS_FACE, 0); ctx.scale(s, 1);
  for (let i = 0; i < 3; i++) {
    const x = -8 + i * 12, bend = k * (26 - i * 6);
    ctx.strokeStyle = i === 1 ? '#5f8a3e' : '#4e7632'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x - bend, -260, x, -540); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,24,0.5)'; ctx.lineWidth = 2;
    for (let y = -90; y > -540; y -= 90) { const u = -y / 540, bx = x - bend * 4 * u * (1 - u); ctx.beginPath(); ctx.moveTo(bx - 5, y); ctx.lineTo(bx + 5, y); ctx.stroke(); }
  }
  ctx.restore();
}

function obsDrawRail(ctx, s, W, M, time) {
  const st = obsWallState(M, s);
  ctx.save();
  ctx.translate(s * OBS_FACE, 0); ctx.scale(s, 1);
  if (W.mode === 'telhado') {
    // beiral: fileira de telhas na borda; rachado solta algumas, vencido fica o vão
    for (let i = 0; i < 6; i++) {
      if ((st === 1 && i % 3 === 1) || (st === 2 && i % 2 === 0)) continue;
      ctx.fillStyle = '#5a5e6a';
      ctx.beginPath(); ctx.ellipse(-20 + i * 2, -6 - i * 2, 18, 7, 0, 0, TAU); ctx.fill(); obsStrokeIt(ctx, 1.5);
    }
  } else {
    // parapeito do cais: mureta de pedra na borda; quando a onda está perto, a espuma passa por cima
    ctx.fillStyle = '#9c968c';
    const h = st === 2 ? 14 : 34;
    ctx.beginPath(); ctx.rect(-24, -h, 30, h); ctx.fill(); obsStrokeIt(ctx, 2);
    if (st >= 1) { ctx.beginPath(); ctx.moveTo(-18, -h); ctx.lineTo(-10, -h + 12); ctx.lineTo(-14, -h + 22); obsStrokeIt(ctx, 1.6); }
    if (obsWaveNear(M)) {
      ctx.fillStyle = `rgba(230,244,255,${0.35 + 0.25 * Math.sin(time * 12)})`;
      ctx.beginPath(); ctx.ellipse(-10, -h - 8, 30, 12, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

function obsDrawWalls(ctx, M, time) {
  const S = M.obsS;
  S.wall.forEach((W, k) => {
    const s = k ? 1 : -1;
    if (W.kind === 'papel') obsDrawPaper(ctx, s, W.st, time);
    else if (W.kind === 'perigosa') {
      const hot = time - ObsView.sparks[k] < 0.4;
      if (W.look === 'brasa') obsDrawEmber(ctx, s, time, hot); else obsDrawFence(ctx, s, time, hot);
    } else if (W.kind === 'elastica') obsDrawBamboo(ctx, s, time, ObsView.spring[k]);
    else if (W.kind === 'ringout') {
      obsDrawRail(ctx, s, W, M, time);
      // a parede do cenário racha junto com o beiral/parapeito
      const n = obsWallState(M, s);
      if (ObsView.railSync[k] !== n && typeof Paredes !== 'undefined' && Paredes.setState) { Paredes.setState(s, n); ObsView.railSync[k] = n; }
    }
  });
}

// embrulha o desenho dos elementos fixos: mesma assinatura, chamado pelo render.js nas duas camadas
{
  const obsBaseDraw = typeof drawFixtures === 'function' ? drawFixtures : null;
  drawFixtures = function (ctx, G, env, layer) {
    if (obsBaseDraw) obsBaseDraw(ctx, G, env, layer);
    const M = G && G.M, S = M && M.obsS;
    if (!S || layer !== 'back') return;
    const time = G.time;
    if (ObsView.M !== M) { ObsView.reset(); ObsView.M = M; }
    const in3D = obsRelevo3D();
    ctx.save();
    for (const f of S.list) {
      if (!in3D) {
        if (f.type === 'barricada') obsDrawBarricade(ctx, f);
        else if (f.type === 'coluna') obsDrawColumn(ctx, f);
        else obsDrawWallLow(ctx, f);
      }
      obsDrawFallWarn(ctx, f, time);
    }
    obsDrawWalls(ctx, M, time);
    ctx.restore();
  };
}

// ---------- eventos da simulação → partículas, tremor, peças soltas e som ----------
function obsDebris(kind, x, y, n, o, ptKind, rgb) {
  if (obsRelevo3D() && typeof Kairos !== 'undefined' && Kairos.debris) Kairos.debris(kind, x, y, n, o);
  else Particles.burst(ptKind, x, y, n, { dir: -90, spread: 160, speed: o.speed || 420, size: 6, life: 0.8, grav: 1400, spin: 14, rgb });
}
const OBS_WOOD_RGB = [150, 104, 62];
const OBS_STONE_RGB = [214, 204, 186];

Object.assign(FXP.events, {
  obsCrack(e) {
    obsDebris('plank', e.x, e.y, 3, { speed: 300, spread: 120, dir: e.slot === 0 ? 0 : 180, size: 8 }, PT.DEBRIS, OBS_WOOD_RGB);
    Particles.burst(PT.DUST, e.x, e.y, 5, { dir: -90, spread: 140, speed: 160, size: 16, life: 0.5, alpha: 0.3, grow: 1.5, drag: 2, rgb: [170, 150, 120] });
    Sound.sfx('obsWoodCrack', 0.75);
  },
  obsBreak(e) {
    obsDebris('plank', e.x, e.y, 12, { speed: 620, spread: 150, dir: -90, size: 12 }, PT.DEBRIS, OBS_WOOD_RGB);
    Particles.burst(PT.DUST, e.x, -20, 12, { dir: -90, spread: 170, speed: 260, size: 26, life: 0.8, alpha: 0.35, grow: 1.7, drag: 2, rgb: [170, 150, 120] });
    Camera.shake(7, 0.3);
    Sound.sfx('obsWoodBreak', 0.95);
  },
  obsDrop() {},
  obsRebuild(e) {
    Particles.burst(PT.DUST, e.x, -10, 8, { dir: -90, spread: 150, speed: 140, size: 20, life: 0.6, alpha: 0.3, grow: 1.5, drag: 2, rgb: [190, 180, 160] });
    Sound.sfx('obsRebuild', 0.5);
  },
  obsBlock(e) {
    const stone = e.otype !== 'barricada';
    Particles.burst(PT.SPARK, e.x, e.y, 8, { dir: -90, spread: 200, speed: 260, size: 2.4, life: 0.25, rgb: stone ? [235, 225, 205] : [255, 220, 160] });
    Sound.sfx(stone ? 'obsStoneCrack' : 'obsThud', stone ? 0.35 : 0.6);
  },
  obsColumnHit(e) {
    obsDebris('rock', e.x, e.y, e.cracked ? 6 : 3, { speed: 360, spread: 140, dir: -90, size: 7 }, PT.DEBRIS, OBS_STONE_RGB);
    Sound.sfx('obsStoneCrack', e.cracked ? 0.9 : 0.6);
  },
  obsColumnFall(e) { Camera.shake(3, 0.6); Sound.sfx('obsColumnCreak', 0.85); },
  obsColumnLand(e) {
    const mid = e.x + e.dir * 200;
    obsDebris('rock', mid, -30, 14, { speed: 560, spread: 160, dir: -90, size: 12 }, PT.DEBRIS, OBS_STONE_RGB);
    Particles.burst(PT.DUST, mid, -10, 16, { dir: -90, spread: 170, speed: 360, size: 34, life: 1.1, alpha: 0.4, grow: 1.9, drag: 2, rgb: [200, 190, 172] });
    Camera.shake(13, 0.45);
    Sound.sfx('obsColumnLand', 1);
  },
  obsCrush(e) {
    Particles.burst(PT.DEBRIS, e.x, -60, 6, { dir: -90, spread: 140, speed: 300, size: 6, life: 0.6, grav: 1400, rgb: OBS_STONE_RGB });
  },
  obsSpring(e) {
    ObsView.spring[e.side < 0 ? 0 : 1] = obsGTime();
    Particles.burst(PT.DUST, e.side * OBS_FACE, e.y - 100, 6, { dir: e.side > 0 ? 180 : 0, spread: 60, speed: 240, size: 10, life: 0.5, alpha: 0.3, grow: 1.3, drag: 2, rgb: [140, 180, 110] });
    Sound.sfx('obsSpring', e.jump ? 0.5 : 0.85);
  },
  obsTear(e) {
    Particles.burst(PT.SHARD, e.side * OBS_FACE, e.y - 110, e.st >= 2 ? 16 : 8, { dir: e.side > 0 ? 180 : 0, spread: 90, speed: 300, size: 7, life: 1.2, grav: 220, spin: 6, drag: 1.4, rgb: [242, 234, 216] });
    Sound.sfx('obsTear', e.stop ? 0.5 : 0.85);
  },
  obsBurn(e, Gx) {
    const k = e.side < 0 ? 0 : 1, W = Gx && Gx.M && Gx.M.obsS ? Gx.M.obsS.wall[k] : null;
    ObsView.sparks[k] = obsGTime();
    const fence = W && W.look !== 'brasa';
    Particles.burst(fence ? PT.SPARK : PT.EMBER, e.side * OBS_FACE, e.y - 100, 18, { dir: e.side > 0 ? 180 : 0, spread: 120, speed: 420, size: 2.6, life: 0.45, grav: fence ? 200 : -120, rgb: fence ? [190, 220, 255] : [255, 150, 60] });
    if (!fence) Particles.burst(PT.SMOKE, e.x, e.y - 100, 4, { dir: -90, spread: 40, speed: 80, size: 24, life: 0.9, alpha: 0.3, grow: 1.6, drag: 1, rgb: [90, 80, 76] });
    Camera.shake(4, 0.2);
    Sound.sfx(fence ? 'obsShock' : 'obsSear', 0.8);
  },
  obsRailCrack(e) {
    obsDebris(e.look === 'beiral' ? 'tile' : 'rock', e.side * OBS_FACE, -20, 5, { speed: 320, spread: 80, dir: -90, size: 9 }, PT.DEBRIS, [120, 124, 136]);
    Sound.sfx('obsRailCrack', 0.8);
  },
  obsRingOut(e) {
    Camera.shake(9, 0.4);
    if (e.mode === 'mar') Particles.burst(PT.SHARD, e.side * 1040, -10, 28, { dir: -90, spread: 50, speed: 820, size: 4, life: 0.9, grav: 1500, rgb: [200, 230, 250] });
    else obsDebris('tile', e.side * OBS_FACE, -10, 8, { speed: 460, spread: 90, dir: -90, size: 10 }, PT.DEBRIS, [90, 94, 106]);
    Sound.sfx(e.mode === 'mar' ? 'obsFallSea' : 'obsFallRoof', 0.95);
  },
  obsBack(e) {
    Particles.burst(PT.DUST, e.x, -6, 8, { dir: -90, spread: 150, speed: 160, size: 18, life: 0.6, alpha: 0.3, grow: 1.4, drag: 2, rgb: [190, 190, 196] });
  },
});
