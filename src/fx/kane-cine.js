// The Ember Crucible — Kane, o Fundidor de Sinos: supremo em 3 atos MEIA-NOITE NA FUNDIÇÃO (CINE.knbBell).
//   Fundo 100% de câmera (ctx.getTransform): Santuário-Fundição Noturno nas Montanhas, lua cheia dourada, andaimes
//     monumentais de madeira e cadinhos despejando rios de bronze incandescente.
//   Ato 1: Correntes gigantes descem do céu e o Colossal Sino Bonshō Ancestral (85% da tela) prende o rival — mostrando
//     em raio-X a silhueta do rival estremecendo lá dentro a cada batida!
//   Ato 2: Duas toras suspensas gigantes (Shumoku) entram das bordas da tela golpeando da esquerda (f84) e da direita (f136)
//     com Dutch tilt e mandalas cimáticas que cruzam a tela inteira!
//   Ato 3 (A 108ª Badalada): Kane salta acima das nuvens sobre o topo (ryūzu) do sino colossal e crava de cima para baixo —
//     impactFrame verdigris/ouro/nanquim de 3 quadros — explodindo o sino inteiro em placas sólidas de bronze!
'use strict';

const knbCineOn = M => M && M.cine && M.cine.id === 'knbBell';
const knbCineF = env => env.M.cine.f + (env.alpha || 0);

// Enquadramento real da câmera em coordenadas de mundo (cobre 100% da tela em qualquer zoom/pan/tilt)
function knbCineView(ctx) {
  const T = ctx.getTransform ? ctx.getTransform() : { a: 1, d: 1, e: 640, f: 520 };
  const W = ctx.canvas ? ctx.canvas.width : 1280, H = ctx.canvas ? ctx.canvas.height : 720;
  const a = T.a || 1, d = T.d || 1;
  const x0 = -T.e / a - 340, x1 = (W - T.e) / a + 340;
  const top = Math.min(-340, (H * 0.08 - T.f) / d);
  const bot = Math.max(90, (H - T.f) / d + 120);
  return {
    top, bot, x0, x1, w: x1 - x0,
    x: u => (u * W - T.e) / a,
    visH: Math.max(320, -top),
  };
}

// ============================================================================
// FUNDO 100% DE CÂMERA: Santuário-Fundição Noturno nas Montanhas + Cadinhos
// ============================================================================
FXD.knbXScene = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!knbCineOn(M)) { e.life = age; return; }
    const f = knbCineF(env);
    const on = Ease.o(clamp(f / 14, 0, 1)) * (1 - clamp((f - 270) / 38, 0, 1));
    if (on < 0.01) return;

    const V = knbCineView(ctx);
    const cx = e.cx || 0, stage = f >= 180 ? 3 : f >= 136 ? 2 : f >= 84 ? 1 : 0;

    ctx.save();
    ctx.globalAlpha = on;

    // 1. Céu noturno rubro-escuro cobrindo 100% da câmera
    const skyTop = V.top - 450;
    const bg = ctx.createLinearGradient(0, skyTop, 0, V.bot);
    bg.addColorStop(0, '#09070d');
    bg.addColorStop(0.45, '#260d0b');
    bg.addColorStop(0.82, '#692210');
    bg.addColorStop(1, '#1a0e0a');
    ctx.fillStyle = bg;
    ctx.fillRect(V.x0, skyTop, V.w, V.bot - skyTop);

    // 2. Lua Cheia Dourada Monumental e Roda das 108 Badaladas no alto
    const moonX = cx, moonY = V.top * 0.72, moonR = V.visH * 0.28;
    knbGlow(ctx, moonX, moonY, moonR * 1.9, KNB_WAVE_RGB, 0.55);
    ctx.fillStyle = '#ffefc2'; ctx.strokeStyle = KNB_BRONZE_HI; ctx.lineWidth = 4;
    circle(ctx, moonX, moonY, moonR); ctx.fill(); ctx.stroke();

    // Roda das 12/108 badaladas ao redor da lua
    ctx.save();
    ctx.translate(moonX, moonY);
    ctx.rotate(f * 0.004);
    const wr = moonR * 1.38;
    ctx.strokeStyle = stage >= 2 ? KNB_WAVE : KNB_PATINA; ctx.lineWidth = 3.2;
    circle(ctx, 0, 0, wr); ctx.stroke();
    circle(ctx, 0, 0, wr * 0.84); ctx.stroke();
    const litN = f >= 230 ? 12 : f >= 136 ? 8 : f >= 84 ? 4 : f >= 36 ? 2 : 0;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * TAU, lit = i < litN;
      ctx.strokeStyle = lit ? KNB_WAVE : 'rgba(60,168,142,0.38)';
      ctx.lineWidth = lit ? 5 : 2.2;
      poly(ctx, [[Math.cos(a) * wr * 0.86, Math.sin(a) * wr * 0.86], [Math.cos(a) * wr * 0.99, Math.sin(a) * wr * 0.99]]);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Nuvens rubras correndo pelo céu
    ctx.fillStyle = 'rgba(38,16,14,0.68)';
    for (let i = 0; i < 6; i++) {
      const ux = ((i * 0.21 + age * 0.03) % 1.3) - 0.15;
      const clx = V.x(ux), cly = V.top * (0.45 + (i % 3) * 0.16);
      ctx.beginPath(); ctx.ellipse(clx, cly, 155, 24, 0, 0, TAU); ctx.fill();
    }

    // 4. Cordilheira de montanhas escuras ao fundo
    ctx.fillStyle = '#160d0b';
    ctx.beginPath();
    ctx.moveTo(V.x0, 8);
    const peaks = [0, 0.14, 0.28, 0.44, 0.6, 0.76, 0.9, 1.05];
    const heights = [0.28, 0.52, 0.34, 0.46, 0.32, 0.56, 0.36, 0.26];
    for (let i = 0; i < peaks.length; i++) {
      ctx.lineTo(lerp(V.x0, V.x1, peaks[i]), -V.visH * heights[i]);
    }
    ctx.lineTo(V.x1, 8);
    ctx.closePath();
    ctx.fill();

    // 5. Dois Cadinhos Gigantes despejando Rios de Bronze Incandescente nas laterais!
    for (const [uPos, flip] of [[0.14, 1], [0.86, -1]]) {
      const px = V.x(uPos), py = -V.visH * 0.56;
      // Rio de bronze líquido caindo até a canaleta no chão
      const streamX = px + flip * 28;
      const wob = Math.sin(age * 18 + uPos * 10) * 4;
      knbFill(ctx, [
        [streamX - 7, py + 18], [streamX + 7, py + 18],
        [streamX + 13 + wob, 0], [streamX - 13 + wob, 0],
      ], KNB_CRACK, KNB_INK, 2.5);
      knbFill(ctx, [
        [streamX - 3, py + 18], [streamX + 3, py + 18],
        [streamX + 6 + wob, 0], [streamX - 6 + wob, 0],
      ], KNB_CRACK_HI, null);
      // Poça incandescente na base
      ctx.fillStyle = KNB_CRACK;
      ctx.beginPath(); ctx.ellipse(streamX, 0, 46, 9, 0, 0, TAU); ctx.fill();

      // Cadinho de ferro inclinado suspenso por corrente
      knbDrawChain(ctx, px, skyTop + 200, px, py - 24, 16, 5);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(flip * 0.48);
      knbFill(ctx, [[-32, -26], [32, -26], [26, 24], [-26, 24]], '#2d3038', KNB_INK, 3.4);
      knbFill(ctx, [[-30, -24], [30, -24], [28, -14], [-28, -14]], KNB_CRACK_HI, KNB_INK, 2);
      ctx.restore();
    }

    // 6. Andaimes Monumentais de Madeira do Santuário-Fundição nas bordas e no topo
    for (const uCol of [0.06, 0.94]) {
      const xCol = V.x(uCol);
      knbFill(ctx, [[xCol - 20, 8], [xCol + 20, 8], [xCol + 16, V.top - 80], [xCol - 16, V.top - 80]], '#24160e', KNB_INK, 3.6);
    }
    knbFill(ctx, [[V.x0, V.top + 38], [V.x1, V.top + 38], [V.x1, V.top + 8], [V.x0, V.top + 8]], '#24160e', KNB_INK, 3.6);

    // Chão escuro de escória e brasa
    knbFill(ctx, [[V.x0, 0], [V.x1, 0], [V.x1, V.bot], [V.x0, V.bot]], '#140e0c', KNB_INK, 3);
    ctx.restore();
  },
};

// ============================================================================
// ATO 1–3: O COLOSSAL SINO BONSHŌ ANCESTRAL (85% da tela) + RAIO-X DO RIVAL
// ============================================================================
function knbDrawXRayVictim(ctx, f, heat) {
  // Janela interna incandescente mostrando a silhueta do rival estremecendo lá dentro!
  const pulse = (f >= 36 && f < 62) || (f >= 84 && f < 114) || (f >= 136 && f < 170) || f >= 218;
  const xrayA = clamp((pulse ? 0.92 : 0.48) + heat * 0.25, 0.35, 0.96);
  const jitX = Math.sin(f * 2.7) * (pulse ? 9 : 2.5), jitY = Math.cos(f * 3.3) * (pulse ? 5 : 1.5);

  ctx.save();
  ctx.globalAlpha *= xrayA;
  // Câmara acústica interna dourada/verdigris
  const chamber = [[-58, -196], [58, -196], [76, -98], [84, -14], [-84, -14], [-76, -98]];
  const cg = ctx.createRadialGradient(0, -104, 12, 0, -104, 118);
  cg.addColorStop(0, KNB_CRACK_HI);
  cg.addColorStop(0.55, KNB_WAVE);
  cg.addColorStop(1, 'rgba(184,122,61,0)');
  knbFill(ctx, chamber, cg, null);

  // Ondas acústicas ricocheteando nas paredes internas sobre o rival
  ctx.strokeStyle = pulse ? '#ffffff' : KNB_PATINA_HI;
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    const ry = -45 - i * 48 + Math.sin(f * 0.9 + i) * 6;
    ctx.beginPath(); ctx.ellipse(0, ry, 64 - i * 8, 12, 0, 0, TAU); ctx.stroke();
  }

  // Silhueta escura em Raio-X do rival preso tapando os ouvidos e estremecendo!
  ctx.translate(jitX, jitY);
  ctx.fillStyle = KNB_INK; ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 2;
  circle(ctx, 0, -142, 18); ctx.fill(); ctx.stroke();
  // Tronco curvado + braços nas têmporas + pernas trêmulas
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = KNB_INK; ctx.lineWidth = 15;
  poly(ctx, [[0, -124], [-4, -72]]); ctx.stroke();
  ctx.lineWidth = 11;
  poly(ctx, [[-4, -118], [-28, -134], [-16, -150]]); ctx.stroke();
  poly(ctx, [[-4, -118], [28, -134], [16, -150]]); ctx.stroke();
  poly(ctx, [[-4, -72], [-22, -38], [-18, -8]]); ctx.stroke();
  poly(ctx, [[-4, -72], [22, -38], [20, -8]]); ctx.stroke();
  ctx.restore();
}

FXD.knbXBellDome = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!knbCineOn(M)) { e.life = age; return; }
    const f = knbCineF(env);
    if (f < 14 || f > KNB_X_FINAL) return;

    const V = knbCineView(ctx), cx = e.cx || 0;
    // Ocupa ~85% da altura visível da tela!
    const H = clamp(V.visH * 0.82, 305, 395), W = H * 0.41;

    // Ato 1: correntes descem (14..22) e o sino colossal despenca (20..36)
    const dropU = clamp((f - 20) / 16, 0, 1);
    const baseY = lerp(V.top - 120, 0, Ease.i2(dropU));

    let shake = 0, heat = 0.18;
    for (const [tf, amp, h] of [[36, 10, 0.38], [84, 16, 0.7], [136, 20, 0.95]]) {
      if (f >= tf) {
        heat = Math.max(heat, h);
        const dt = f - tf;
        if (dt < 28) shake += Math.sin(dt * 2.4) * amp * (1 - dt / 28);
      }
    }

    ctx.save();
    ctx.translate(cx + shake, baseY);

    // Três Correntes Gigantes descendo do céu até o topo (ryūzu) do sino colossal
    knbDrawChain(ctx, 0, -H - 28, 0, V.top - baseY - 220, 22, 9);
    knbDrawChain(ctx, -W * 0.46, -H + 8, -W * 0.62, V.top - baseY - 220, 18, 6.5);
    knbDrawChain(ctx, W * 0.46, -H + 8, W * 0.62, V.top - baseY - 220, 18, 6.5);

    // Coroa de Dragão Esculpida no Topo (Ryūzu) — onde Kane pousa/bate no Ato 3!
    ctx.beginPath(); ctx.arc(0, -H - 4, 34, Math.PI, TAU);
    ctx.lineWidth = 16; ctx.strokeStyle = KNB_INK; ctx.stroke();
    ctx.lineWidth = 9; ctx.strokeStyle = KNB_PATINA; ctx.stroke();
    knbFill(ctx, [[-44, -H + 4], [44, -H + 4], [52, -H - 12], [0, -H - 26], [-52, -H - 12]], KNB_BRONZE_HI, KNB_INK, 3.6);

    // Ondas estacionárias colossais nas laterais após as badaladas
    if (f >= 38) {
      const nW = f >= 136 ? 3 : f >= 84 ? 2 : 1;
      for (let lv = 0; lv < nW; lv++) {
        const pad = 20 + lv * 24 + Math.sin(f * 0.8 + lv) * 6;
        for (const sgnX of [-1, 1]) {
          const pts = [];
          for (let i = 0; i <= 18; i++) {
            const u = i / 18, yy = lerp(-H + 28, -8, u);
            const wv = Math.sin(u * Math.PI * 5 + f * 1.15) * (7 + heat * 9) * Math.sin(u * Math.PI);
            pts.push([sgnX * (lerp(W * 0.72, W * 1.1, u) + pad + wv), yy]);
          }
          ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7.5; poly(ctx, pts); ctx.stroke();
          ctx.strokeStyle = lv % 2 ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 3.8; poly(ctx, pts); ctx.stroke();
        }
      }
    }

    // Corpo Sólido do Sino Bonshō Ancestral
    const bell = [
      [-W * 0.56, -H], [W * 0.56, -H],
      [W * 0.84, -H + 44], [W * 0.96, -H * 0.48], [W * 1.08, -22], [W * 1.15, 0],
      [-W * 1.15, 0], [-W * 1.08, -22], [-W * 0.96, -H * 0.48], [-W * 0.84, -H + 44],
    ];
    const grd = ctx.createLinearGradient(-W, -H, W, 0);
    grd.addColorStop(0, KNB_BRONZE_DEEP);
    grd.addColorStop(0.32, KNB_BRONZE_LO);
    grd.addColorStop(0.62, KNB_BRONZE);
    grd.addColorStop(0.84, KNB_BRONZE_HI);
    grd.addColorStop(1, KNB_BRONZE_DEEP);
    knbFill(ctx, bell, grd, null);

    // Recorte interno: Pátina, relevos Kesa-dasuki, 36 pinos Chichi e Raio-X do Rival!
    ctx.save();
    poly(ctx, bell); ctx.closePath(); ctx.clip();

    ctx.fillStyle = KNB_PATINA;
    ctx.fillRect(-W, -H, W * 2, 28);
    ctx.fillStyle = KNB_PATINA_LO;
    ctx.fillRect(-W * 1.2, -30, W * 2.4, 32);

    // Faixas em relevo (kesa-dasuki)
    ctx.fillStyle = KNB_BRONZE_DEEP;
    ctx.fillRect(-W * 1.1, -H * 0.72, W * 2.2, 10);
    ctx.fillRect(-W * 1.1, -H * 0.36, W * 2.2, 10);
    ctx.strokeStyle = KNB_PATINA_HI; ctx.lineWidth = 2.6;
    poly(ctx, [[-W * 1.1, -H * 0.72], [W * 1.1, -H * 0.72]]); ctx.stroke();
    poly(ctx, [[-W * 1.1, -H * 0.36], [W * 1.1, -H * 0.36]]); ctx.stroke();

    // Pinos acústicos (Chichi) nos painéis superiores esquerdo e direito
    ctx.fillStyle = KNB_WAVE; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 1.5;
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const bx = side * (34 + c * 22), by = -H + 46 + r * 18;
          circle(ctx, bx, by, 4.2); ctx.fill(); ctx.stroke();
        }
      }
      // Medalhão Tsuki-za nas bordas onde os dois Shumoku batem!
      ctx.fillStyle = KNB_PATINA; circle(ctx, side * W * 0.78, -H * 0.44, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = KNB_WAVE; circle(ctx, side * W * 0.78, -H * 0.44, 8); ctx.fill();
    }

    // Silhueta em Raio-X do rival estremecendo lá dentro!
    if (f >= 34) knbDrawXRayVictim(ctx, f, heat);
    ctx.restore();

    // Contorno grosso #141210 e Grande Rachadura Incandescente ramificada
    knbFill(ctx, bell, null, KNB_INK, 5.5);

    const cr = [[8, -2], [-14, -H * 0.24], [16, -H * 0.48], [-12, -H * 0.72], [6, -H + 18]];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 13 + heat * 7; poly(ctx, cr); ctx.stroke();
    ctx.strokeStyle = KNB_CRACK; ctx.lineWidth = 7 + heat * 7; poly(ctx, cr); ctx.stroke();
    ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 3 + heat * 4; poly(ctx, cr); ctx.stroke();
    if (f >= 136) {
      // Rachaduras secundárias abrindo no Ato 2!
      const cr2 = [[16, -H * 0.48], [58, -H * 0.56], [84, -H * 0.42]];
      const cr3 = [[-14, -H * 0.24], [-64, -H * 0.32], [-88, -H * 0.18]];
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 9; poly(ctx, cr2); ctx.stroke(); poly(ctx, cr3); ctx.stroke();
      ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 4; poly(ctx, cr2); ctx.stroke(); poly(ctx, cr3); ctx.stroke();
    }
    ctx.restore();
  },
};

// ============================================================================
// ATO 2: AS DUAS TORAS SUSPENSAS GIGANTES (SHUMOKU) + MANDALAS DE TELA INTEIRA
// ============================================================================
FXD.knbXGiantShumoku = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age, env) {
    if (!knbCineOn(env.M)) { e.life = age; return; }
    const V = knbCineView(ctx);
    const k = age / e.life, side = e.side || -1, cx = e.cx || 0;
    // Entra da borda da tela (0..0.34), bate na parede do sino colossal e recua vibrando
    const hitU = k < 0.34 ? Ease.i2(k / 0.34) : 1 - Ease.o((k - 0.34) / 0.66) * 0.25;
    const edgeX = side < 0 ? V.x0 + 60 : V.x1 - 60;
    const targetX = cx + side * 255;
    const lx = lerp(edgeX, targetX, hitU), ly = -158;
    const fade = k > 0.72 ? (1 - k) / 0.28 : Math.min(1, k * 8);

    ctx.save();
    ctx.globalAlpha = fade;
    knbDrawChain(ctx, lx - side * 75, V.top - 80, lx - side * 60, ly - 28, 18, 7);
    knbDrawChain(ctx, lx + side * 65, V.top - 80, lx + side * 55, ly - 28, 18, 7);

    ctx.translate(lx, ly);
    ctx.scale(-side, 1);
    knbDrawShumokuLog(ctx, 250, 32, 1);
    ctx.restore();
  },
};

FXD.knbXScreenMandala = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age, env) {
    const V = knbCineView(ctx);
    const k = age / e.life, u = Ease.o(k);
    const maxR = Math.max(520, V.w * 0.48);
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.88;
    ctx.translate(e.x, e.y);
    ctx.rotate(age * (e.dir || 1) * 1.8);
    knbDrawCymaticMandala(ctx, lerp(48, maxR, u), 0, !!e.gold, 12, 0.08);
    ctx.restore();
    void env;
  },
};

// ============================================================================
// ATO 3 (A 108ª BADALADA): NUVENS NO ALTO + EXPLOSÃO EM PLACAS DE BRONZE
// ============================================================================
FXD.knbXCloudBank = {
  layer: 'mid0', life: 1.1,
  draw(ctx, e, age, env) {
    if (!knbCineOn(env.M)) { e.life = age; return; }
    const V = knbCineView(ctx), k = age / e.life;
    const fade = (k < 0.2 ? k / 0.2 : k > 0.72 ? (1 - k) / 0.28 : 1) * 0.82;
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = -3; i <= 3; i++) {
      const x = (e.cx || 0) + i * 135 + Math.sin(age * 3 + i) * 18;
      const y = -265 + (Math.abs(i) % 2) * 22;
      knbFill(ctx, [[x - 95, y + 14], [x - 55, y - 16], [x + 15, y - 20], [x + 85, y - 8], [x + 105, y + 16]], '#2d1c16', KNB_INK, 2.8);
    }
    void V;
    ctx.restore();
  },
};

// Placas maciças de bronze e pátina do sino colossal explodindo por toda a tela!
FXD.knbXBellShards = {
  layer: 'front', life: 1.05,
  draw(ctx, e, age) {
    const k = age / e.life, dt = age;
    if (!e.shards) {
      const rr = rng(108);
      e.shards = [];
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI * 0.08 - (i / 15) * Math.PI * 0.84 + (rr() - 0.5) * 0.2;
        const sp = 520 + rr() * 620;
        e.shards.push({
          x0: (rr() - 0.5) * 140, y0: -40 - rr() * 240,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140,
          rot0: rr() * TAU, vr: (rr() - 0.5) * 11,
          w: 26 + rr() * 28, h: 32 + rr() * 34, patina: i % 3 === 0, boss: i % 2 === 0,
        });
      }
    }
    ctx.save();
    ctx.globalAlpha = k > 0.72 ? (1 - k) / 0.28 : 1;
    for (const s of e.shards) {
      const x = e.x + s.x0 + s.vx * dt;
      const y = s.y0 + s.vy * dt + 0.5 * 1450 * dt * dt;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.rot0 + s.vr * dt);
      const pts = [[-s.w * 0.5, -s.h * 0.5], [s.w * 0.45, -s.h * 0.42], [s.w * 0.55, s.h * 0.38], [-s.w * 0.38, s.h * 0.52]];
      knbFill(ctx, pts, s.patina ? KNB_PATINA : KNB_BRONZE, KNB_INK, 3.2);
      ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 2.2;
      poly(ctx, [pts[0], pts[1]]); ctx.stroke();
      if (s.boss) {
        ctx.fillStyle = KNB_WAVE; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 1.4;
        circle(ctx, 0, 0, 4.5); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  },
};

// ---------- Impacto Final, Eventos e Tomadas Cinematográficas ----------
Object.assign(FXP.hitTypes, {
  knbXFinalHit(x, y, dir, big, dmg) {
    knbHitCore(x, y, dir, dmg, 2.6, 2, true);
    Effects.spawn('knbXBellShards', { x, life: 1.05 });
    Effects.spawn('knbXScreenMandala', { x, y: -140, gold: true, dir: 1, life: 0.62 });
    Effects.spawn('knbFloorQuake', { x, r1: 520, rings: 4, life: 0.82 });
    knbSparks(x, -130, 42, KNB_GOLD_ARR, 920);
    knbSparks(x, -95, 28, KNB_EMBER_ARR, 760);
    Decals.crack(x, 130, 10, 4);
    if (knbK4()) {
      Kairos.wave(x, -120, { amp: 48, r: 680, life: 0.56 });
      Kairos.debris('knbBronze', x, -140, 18, { speed: 940, size: 13, spread: 180, dir: -90, color: 0xb87a3d, z: 65, vz: 280, life: 1.7 });
    }
    Camera.shake(22, 0.52);
    void big;
  },
});

Object.assign(FXP.events, {
  knbXSetup(e) {
    Effects.spawn('knbXScene', { life: 8, cx: e.cx, side: e.side });
    Effects.spawn('knbXBellDome', { life: 8, cx: e.cx, side: e.side });
  },
  knbXBonusDmg(e, G) {
    const D = G.M.fighters[e.target];
    knbTag(D.x, D.y - 265, `+${e.dmg} RESSONÂNCIA`, KNB_WAVE, 27);
    Effects.spawn('knbAcousticRing', { p: [D.x, D.y - 110], r0: 24, r1: 210, w: 7.5, gold: true, life: 0.38 });
  },
});

Object.assign(Supreme.extra, {
  knbXCast(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.26, 0.8);
    ScreenFX.barsTarget = 1;
    if (knbK4()) {
      Kairos.grade({ sat: 1.14, tint: [1.12, 0.96, 0.84], contrast: 1.12 }, 5.0, 0.8);
      Kairos.shot({ dur: 0.9, zoom: [[0, 0.1], [0.9, 0]], dutch: [[0, -2.2 * A.face], [0.9, 0]] });
    }
    Sound.sfx('knbDeep', 0.95);
  },

  knbXDrop(e, G, A, D) {
    Effects.spawn('knbFloorQuake', { x: D.x, r1: 360, rings: 4, life: 0.65 });
    Effects.spawn('knbBellCrater', { x: D.x, life: 0.58 });
    knbDust(D.x, -6, 18, 440);
    Decals.crack(D.x, 96, 8, 3);
    if (knbK4()) {
      Kairos.wave(D.x, -40, { amp: 28, r: 460, life: 0.4 });
      Kairos.shot('slam', { dir: A.face });
    }
    Camera.shake(16, 0.36);
    Sound.sfx('knbXDrop', 1);
  },

  knbXSwing(e, G, A, D) {
    const f = G.M.cine ? G.M.cine.f : 80;
    const side = f < 110 ? -A.face : A.face;
    Effects.spawn('knbXGiantShumoku', { cx: D.x, side, life: 0.68 });
    Sound.sfx('knbRope', 0.75);
    knbSparks(A.x, A.y - 120, 8, KNB_BRONZE_ARR, 320);
  },

  knbXToll1(e, G, A, D) {
    Effects.spawn('knbXScreenMandala', { x: D.x, y: -145, gold: false, dir: A.face, life: 0.54 });
    knbSparks(D.x - A.face * 110, -140, 22, KNB_EMBER_ARR, 600);
    if (knbK4()) {
      Kairos.wave(D.x, -140, { amp: 28, r: 440, life: 0.36 });
      Kairos.light(D.x, -140, [60, 220, 180], 420, 0.42, 0.75);
      Kairos.shot({ dur: 0.55, zoom: [[0, 0.14], [0.55, 0]], dutch: [[0, -3.6 * A.face], [0.55, 0]], panX: [[0, 26 * A.face], [0.55, 0]] });
    }
    Camera.shake(15, 0.3);
  },

  knbXToll2(e, G, A, D) {
    Effects.spawn('knbXScreenMandala', { x: D.x, y: -145, gold: true, dir: -A.face, life: 0.56 });
    knbSparks(D.x + A.face * 110, -140, 26, KNB_GOLD_ARR, 660);
    if (knbK4()) {
      Kairos.wave(D.x, -140, { amp: 34, r: 500, life: 0.4 });
      Kairos.light(D.x, -140, [255, 195, 90], 460, 0.45, 0.85);
      Kairos.chroma(0.38, 0.25);
      Kairos.shot({ dur: 0.58, zoom: [[0, 0.16], [0.58, 0]], dutch: [[0, 3.8 * A.face], [0.58, 0]], panX: [[0, -28 * A.face], [0.58, 0]] });
    }
    Camera.shake(17, 0.32);
  },

  knbXSkyLeap(e, G, A, D) {
    Effects.spawn('knbXCloudBank', { cx: D.x, life: 1.05 });
    Sound.sfx('knbRope', 0.85);
    knbTag(D.x, -360, '108ª BADALADA!', KNB_WAVE, 28);
    if (knbK4()) {
      Kairos.shot({ dur: 0.7, zoom: [[0, -0.08], [0.7, 0]], panY: [[0, -55], [0.7, 0]] });
    }
    void A;
  },

  knbXToll3(e, G, A, D) {
    Effects.spawn('speedlines', { dir: A.face, life: 0.28, n: 16, alpha: 0.48 });
    if (knbK4()) {
      Kairos.ramp(0.32, 0.28);
      Kairos.blur(D.x, -160, 0.5, 0.34);
    }
  },

  knbXShatter(e, G, A, D) {
    ScreenFX.doFlash(0.52, '126,234,208');
    if (knbK4()) {
      // 3 quadros de Impact Frame Verdigris / Ouro / Nanquim!
      Kairos.impactFrame(3, { ink: [20, 18, 16], paper: [126, 234, 208] });
      Kairos.shot('final', { dir: A.face });
      Kairos.bloom(0.9, 0.6);
      Kairos.chroma(0.55, 0.32);
    }
    void D;
  },

  knbXEnd(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (knbK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    knbSparks(A.x, A.y - 120, 12, KNB_GOLD_ARR, 280);
  },
});
