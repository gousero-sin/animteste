// Paletas de Lux e do Vazio, asas articuladas e transição do Rosto do Diabo.
'use strict';

const SML_FEATHER_N = 8;
const SML_ORBIT_N = 6;
const SML_PAL_STEPS = 24;
const SML_INK = '#120c14';

const SML_PAL_ANGEL = {
  ink: '#151019',
  skin: '#d5a386', skinSh: '#8a584d', skinHi: '#f5cdb0',
  hair: '#2b1d22', hairHi: '#594044',
  suit: '#242231', suitHi: '#514454', suitLo: '#171620',
  lapel: '#3e3446', lapelSh: '#27212f',
  shirt: '#f0ebe6', shoe: '#1c1620',
  gold: '#cfad79', goldHi: '#f4ddad',
  wingHi: '#ffffff', wingMid: '#e6e3ee', wingLo: '#a39caf', wingRim: '#f4eefa', wingShaft: '#d4cddd',
  eye: '#69483d',
  spell: '#ffd966', spellHi: '#fff9dc', spellLo: '#cc8c18',
};

const SML_PAL_DEMON = {
  ...SML_PAL_ANGEL,
  skin: '#8c232c', skinSh: '#3a101f', skinHi: '#ce5b55',
  wingHi: '#61424c', wingMid: '#382330', wingLo: '#1d1323', wingRim: '#b47779', wingShaft: '#21121d',
  eye: '#e1434b',
  spell: '#f4584f', spellHi: '#ffe1be', spellLo: '#8c0c24',
};

const SML_PAL_IVORY = {
  suit: '#ddd4cb', suitHi: '#fff8e8', suitLo: '#a598a1',
  lapel: '#ece3da', lapelSh: '#b9aeb1', shirt: '#282131',
};

const SML_RGB_ANGEL = [255, 224, 132];
const SML_RGB_DEMON = [255, 58, 28];
const smlPalCache = [[], []];

function smlPal(k, ivory = false) {
  const i = Math.round(clamp(k, 0, 1) * SML_PAL_STEPS);
  const cache = smlPalCache[Number(ivory)];
  if (cache[i]) return cache[i];
  const u = i / SML_PAL_STEPS, out = { u };
  for (const key in SML_PAL_ANGEL) {
    out[key] = u === 0 ? SML_PAL_ANGEL[key] : u === 1 ? SML_PAL_DEMON[key] : mixHex(SML_PAL_ANGEL[key], SML_PAL_DEMON[key], u);
  }
  out.rgb = SML_RGB_ANGEL.map((v, j) => Math.round(lerp(v, SML_RGB_DEMON[j], u))).join(',');
  out.rgbArr = SML_RGB_ANGEL.map((v, j) => Math.round(lerp(v, SML_RGB_DEMON[j], u)));
  if (ivory) Object.assign(out, SML_PAL_IVORY);
  cache[i] = out;
  return out;
}

function smlBodyFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.36, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function smlHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.36, Math.abs(S.face)), hr = S.R.hr, H = S.head;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return {
    hr, f, fa, ux, uy, nx, ny,
    p: (a, b) => [H[0] + (nx * a * fa + ux * b) * hr, H[1] + (ny * a * fa + uy * b) * hr],
  };
}

function smlClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 220;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

// ---------- cadeia física articulada por asa (4 nós da espinha + 4 pontas de arrasto das penas) ----------
function smlMakeWingChain() {
  return {
    ready: false,
    x: [0, 0, 0, 0], y: [0, 0, 0, 0],
    vx: [0, 0, 0, 0], vy: [0, 0, 0, 0],
    tx: [0, 0, 0, 0], ty: [0, 0, 0, 0],
    tvx: [0, 0, 0, 0], tvy: [0, 0, 0, 0],
    frontW: 0, strike: 0, span: 185,
    hist: [], // rastro recente da ponta para smear nos golpes de asa
  };
}

// Coreografia de combate das asas: devolve o estilo do golpe de asa (sem ler entrada — 100% seguro no Puppet).
// Cada entrada: { mode, s, a, dur, dual } onde mode define o arco real dos 4 nós da asa.
const SML_WING_MOVES = {
  L2:  { mode: 'slash', s: 6, a: 4, dur: 22 },
  LB:  { mode: 'slash', s: 5, a: 4, dur: 24 },
  JL:  { mode: 'slash', s: 5, a: 4, dur: 20 },
  JLD: { mode: 'slam',  s: 5, a: 5, dur: 20 },
  H:   { mode: 'slam',  s: 13, a: 5, dur: 38, dual: true },
  HF:  { mode: 'thrust', s: 14, a: 5, dur: 40, dual: true },
  HU:  { mode: 'upper', s: 9, a: 5, dur: 33, dual: true },
  LU:  { mode: 'upper', s: 6, a: 5, dur: 24 },
  HD:  { mode: 'clap',  s: 12, a: 6, dur: 37, dual: true },
  HB:  { mode: 'hook',  s: 13, a: 5, dur: 36, dual: true },
  JH:  { mode: 'slash', s: 9, a: 6, dur: 29, dual: true },
  JHD: { mode: 'slam',  s: 8, a: 14, dur: 34, dual: true },
  SF:  { mode: 'scythe', s: 9, a: 9, dur: 33, dual: true },
  SU:  { mode: 'upper', s: 6, a: 12, dur: 36, dual: true },
  SB:  { mode: 'shield', s: 7, a: 8, dur: 26, dual: true },
  JS:  { mode: 'fan',   s: 7, a: 6, dur: 25, dual: true },
  JSD: { mode: 'scythe', s: 7, a: 20, dur: 35, dual: true },
  LC:  { mode: 'combo', s: 3, a: 24, dur: 49, dual: true },
  LCF: { mode: 'scythe', s: 4, a: 22, dur: 48, dual: true },
  LCD: { mode: 'clap',  s: 4, a: 22, dur: 48, dual: true },
  LCU: { mode: 'upper', s: 4, a: 22, dur: 48, dual: true },
  LCB: { mode: 'hook',  s: 4, a: 22, dur: 48, dual: true },
  X:   { mode: 'burst', s: 36, a: 24, dur: 84, dual: true },
  XF:  { mode: 'burst', s: SML_XF_SEAL - 6, a: SML_BREACH_ACTIVE + 8, dur: 66, dual: true },
};

// Calcula os 4 nós alvo [p0..p3] de uma asa no espaço do mundo, incorporando combate, física de voo e defesa.
function smlWingTargets(root, side, isFront, s, F, ex, t) {
  const f = Math.sign((ex.S && ex.S.face) || (F && F.face) || 1) || 1;
  const dW = ex.demonW;
  const spread = ex.wingSpread * (isFront ? 1.0 : 0.92);
  const lift = ex.wingLift + (isFront ? 0 : 0.06);
  const beat = ex.wingBeat * 0.34 + Math.sin(t * (2.3 + dW * 1.4) + (isFront ? 0 : 0.6)) * (0.06 + dW * 0.03);
  const span = (162 + spread * 40 + dW * 24) * s;
  const archY = (-74 - spread * 46 - lift * 38 + beat * 54) * s;

  // Padrão majestoso aberto atrás das costas
  let p0 = [root[0] + side * 6 * s, root[1] + 2 * s];
  let p1 = [p0[0] + side * span * 0.38, p0[1] + archY * 0.92];
  let p2 = [p0[0] + side * span * 0.78, p0[1] + archY * 1.08 + beat * 16 * s];
  let p3 = [p0[0] + side * span * 1.05, p0[1] + archY * 0.54 + beat * 34 * s];
  let frontW = 0, strike = 0, stiff = 0.24;

  // Escudo de asas (bloqueio ou SB Manto de Plumas): envolve Samael pela frente!
  const blocking = !!(F && (F.st === 'block' || F.st === 'blockstun' || F.st === 'parry'));
  const shieldAmt = Math.max(ex.wingWrap, blocking ? 0.86 : 0);
  if (shieldAmt > 0.05) {
    const dir = f;
    const sw = (isFront ? 1 : 0.88) * s;
    const sp1 = [p0[0] + dir * 24 * sw, p0[1] - 48 * sw];
    const sp2 = [p0[0] + dir * 56 * sw, p0[1] - 10 * sw];
    const sp3 = [p0[0] + dir * 44 * sw, p0[1] + 58 * sw];
    p1 = [lerp(p1[0], sp1[0], shieldAmt), lerp(p1[1], sp1[1], shieldAmt)];
    p2 = [lerp(p2[0], sp2[0], shieldAmt), lerp(p2[1], sp2[1], shieldAmt)];
    p3 = [lerp(p3[0], sp3[0], shieldAmt), lerp(p3[1], sp3[1], shieldAmt)];
    if (isFront) frontW = Math.max(frontW, shieldAmt);
    stiff = 0.34;
  }

  // Coreografia real de luta com as asas durante golpes!
  const wm = F && F.st === 'attack' && F.mv ? SML_WING_MOVES[F.mv] : null;
  if (wm && (isFront || wm.dual)) {
    const mf = F.mf || 0;
    const windU = clamp(mf / Math.max(1, wm.s), 0, 1);
    const active = mf >= wm.s - 1 && mf <= wm.s + wm.a + 3;
    const recU = mf > wm.s + wm.a ? clamp((mf - (wm.s + wm.a)) / Math.max(6, wm.dur - wm.s - wm.a), 0, 1) : 0;
    const wgt = 1 - recU;
    const offY = isFront ? 0 : -18 * s;
    const reach = (isFront ? 1 : 0.88) * (175 + dW * 24) * s;
    let wp1 = p1, wp2 = p2, wp3 = p3;

    if (wm.mode === 'slash') {
      if (mf < wm.s) {
        // Prepara dobrando bem para trás
        wp1 = [p0[0] - f * 58 * s, p0[1] - 66 * s + offY];
        wp2 = [p0[0] - f * 124 * s, p0[1] - 58 * s + offY];
        wp3 = [p0[0] - f * 176 * s, p0[1] - 18 * s + offY];
      } else {
        // Chicoteia a asa inteira para a frente em corte horizontal!
        wp1 = [p0[0] + f * reach * 0.36, p0[1] - 28 * s + offY];
        wp2 = [p0[0] + f * reach * 0.78, p0[1] - 10 * s + offY];
        wp3 = [p0[0] + f * reach * 1.08, p0[1] + 12 * s + offY];
        frontW = isFront ? 1 : 0.35; strike = active ? 1 : 0.35 * wgt; stiff = 0.48;
      }
    } else if (wm.mode === 'slam' || wm.mode === 'clap') {
      if (mf < wm.s) {
        // Ergue as duas asas altíssimas acima da cabeça (antecipação!)
        const rise = Ease.o(windU);
        wp1 = [p0[0] - f * 24 * s * (isFront ? 1 : -0.6), p0[1] - (100 + 38 * rise) * s];
        wp2 = [p0[0] - f * 48 * s * (isFront ? 1 : -0.5), p0[1] - (168 + 46 * rise) * s];
        wp3 = [p0[0] - f * 12 * s, p0[1] - (210 + 40 * rise) * s];
        stiff = 0.32;
      } else {
        // Desce esmagando para frente e para o chão!
        const downY = wm.mode === 'clap' ? 78 * s : 52 * s;
        wp1 = [p0[0] + f * reach * 0.34, p0[1] - 24 * s + offY];
        wp2 = [p0[0] + f * reach * 0.78, p0[1] + downY * 0.55 + offY];
        wp3 = [p0[0] + f * reach * 1.12, p0[1] + downY + offY];
        frontW = isFront ? 1 : 0.7; strike = active ? 1 : 0.4 * wgt; stiff = 0.52;
      }
    } else if (wm.mode === 'upper') {
      if (mf < wm.s) {
        // Abaixa as asas rente ao chão para preparar o gancho
        wp1 = [p0[0] - f * 38 * s, p0[1] + 22 * s];
        wp2 = [p0[0] - f * 88 * s, p0[1] + 52 * s];
        wp3 = [p0[0] - f * 135 * s, p0[1] + 64 * s];
      } else {
        // Abre em leque ascendente cortando o ar até o topo!
        wp1 = [p0[0] + f * reach * 0.34, p0[1] - 58 * s + offY];
        wp2 = [p0[0] + f * reach * 0.74, p0[1] - 132 * s + offY];
        wp3 = [p0[0] + f * reach * 0.96, p0[1] - 196 * s + offY];
        frontW = isFront ? 1 : 0.5; strike = active ? 1 : 0.45 * wgt; stiff = 0.5;
      }
    } else if (wm.mode === 'scythe' || wm.mode === 'thrust') {
      if (mf < wm.s) {
        wp1 = [p0[0] - f * 52 * s, p0[1] - 54 * s];
        wp2 = [p0[0] - f * 116 * s, p0[1] - 42 * s];
        wp3 = [p0[0] - f * 172 * s, p0[1] - 8 * s];
      } else {
        // Asas projetadas à frente como foices gêmeas cortando o vento no voo!
        const yOff = isFront ? 8 * s : -36 * s;
        wp1 = [p0[0] + f * reach * 0.4, p0[1] - 20 * s + yOff];
        wp2 = [p0[0] + f * reach * 0.85, p0[1] - 6 * s + yOff];
        wp3 = [p0[0] + f * reach * 1.18, p0[1] + 10 * s + yOff];
        frontW = isFront ? 1 : 0.55; strike = active ? 1 : 0.35 * wgt; stiff = 0.48;
      }
    } else if (wm.mode === 'hook') {
      if (mf < wm.s) {
        wp1 = [p0[0] + f * reach * 0.36, p0[1] - 48 * s];
        wp2 = [p0[0] + f * reach * 0.88, p0[1] - 28 * s];
        wp3 = [p0[0] + f * reach * 1.16, p0[1] + 8 * s];
        frontW = isFront ? 0.9 : 0.4;
      } else {
        // Varre de fora para dentro puxando o rival com as asas!
        wp1 = [p0[0] + f * 32 * s, p0[1] - 32 * s];
        wp2 = [p0[0] - f * 54 * s, p0[1] - 18 * s];
        wp3 = [p0[0] - f * 124 * s, p0[1] + 12 * s];
        frontW = isFront ? 0.95 : 0.35; strike = active ? 1 : 0.3 * wgt; stiff = 0.46;
      }
    } else if (wm.mode === 'fan' || wm.mode === 'burst') {
      // Grande abertura explosiva de asas para frente e para cima
      const wide = wm.mode === 'burst' ? 1.24 : 1.06;
      const dir = isFront ? f : -f;
      wp1 = [p0[0] + dir * reach * 0.42 * wide, p0[1] - 78 * s * wide];
      wp2 = [p0[0] + dir * reach * 0.86 * wide, p0[1] - 102 * s * wide];
      wp3 = [p0[0] + dir * reach * 1.15 * wide, p0[1] - 36 * s * wide];
      frontW = isFront && active ? 0.85 : 0; strike = active ? 0.9 : 0.2; stiff = 0.42;
    } else if (wm.mode === 'combo') {
      // Tríade de golpes de asa alternados (corte → revés → esmagamento duplo)
      const ph = mf < 10 ? 0 : mf < 19 ? 1 : 2;
      if (ph === 0) {
        wp1 = [p0[0] + f * reach * 0.34, p0[1] - 34 * s];
        wp2 = [p0[0] + f * reach * 0.78, p0[1] - 16 * s];
        wp3 = [p0[0] + f * reach * 1.06, p0[1] + 10 * s];
      } else if (ph === 1) {
        wp1 = [p0[0] + f * reach * 0.3, p0[1] - 52 * s];
        wp2 = [p0[0] + f * reach * 0.72, p0[1] - 92 * s];
        wp3 = [p0[0] + f * reach * 1.0, p0[1] - 134 * s];
      } else {
        wp1 = [p0[0] + f * reach * 0.38, p0[1] - 18 * s];
        wp2 = [p0[0] + f * reach * 0.84, p0[1] + 28 * s];
        wp3 = [p0[0] + f * reach * 1.14, p0[1] + 64 * s];
      }
      frontW = isFront ? 1 : 0.55; strike = active ? 1 : 0.4 * wgt; stiff = 0.48;
    }

    p1 = [lerp(p1[0], wp1[0], wgt), lerp(p1[1], wp1[1], wgt)];
    p2 = [lerp(p2[0], wp2[0], wgt), lerp(p2[1], wp2[1], wgt)];
    p3 = [lerp(p3[0], wp3[0], wgt), lerp(p3[1], wp3[1], wgt)];
  }

  // Arrasto aerodinâmico natural pela velocidade do corpo (corrida, dash, salto e queda)
  const dragX = clamp(-ex.vx * 0.085, -72, 72) * s * (1 - strike * 0.65);
  const dragY = clamp(-ex.vy * 0.065, -58, 72) * s * (1 - strike * 0.65);
  p1[0] += dragX * 0.28; p1[1] += dragY * 0.25;
  p2[0] += dragX * 0.65; p2[1] += dragY * 0.62;
  p3[0] += dragX * 1.05; p3[1] += dragY * 1.05;

  // Em hitstun/juggle/ko, as asas ficam mais soltas (física tipo pano/ragdoll!)
  const hurt = !!(F && (F.st === 'hitstun' || F.st === 'juggle' || F.st === 'ko' || F.st === 'koDown' || F.st === 'down'));
  if (hurt) stiff = 0.11;

  return { pts: [p0, p1, p2, p3], frontW, strike, stiff, span };
}

function smlStepWingChain(chain, tgt, s, live, ex, side) {
  const pts = tgt.pts;
  chain.span = tgt.span;
  // Reset limpo no primeiro quadro ou teleporte de round
  if (!chain.ready || !Number.isFinite(chain.x[3]) || Math.hypot(chain.x[0] - pts[0][0], chain.y[0] - pts[0][1]) > 190 * s) {
    for (let i = 0; i < 4; i++) {
      chain.x[i] = pts[i][0]; chain.y[i] = pts[i][1];
      chain.vx[i] = 0; chain.vy[i] = 0;
      chain.tx[i] = pts[i][0] - side * 12 * s;
      chain.ty[i] = pts[i][1] + (28 + i * 16) * s;
      chain.tvx[i] = 0; chain.tvy[i] = 0;
    }
    chain.frontW = tgt.frontW;
    chain.strike = tgt.strike;
    chain.hist.length = 0;
    chain.ready = true;
    return;
  }

  // Nó 0 sempre preso às costas de Samael
  chain.x[0] = pts[0][0]; chain.y[0] = pts[0][1];
  chain.tx[0] = pts[0][0]; chain.ty[0] = pts[0][1] + 24 * s;
  if (!live) return;

  chain.frontW += (tgt.frontW - chain.frontW) * 0.34;
  chain.strike += (tgt.strike - chain.strike) * 0.42;

  // Integração de mola com inércia em cada articulação (nós distais mais flexíveis → efeito chicote!)
  const baseK = tgt.stiff;
  const damp = 0.74;
  const segLen = [0, tgt.span * 0.42, tgt.span * 0.44, tgt.span * 0.38];

  for (let i = 1; i < 4; i++) {
    const k = baseK * (1.18 - i * 0.16);
    const ax = (pts[i][0] - chain.x[i]) * k;
    const ay = (pts[i][1] - chain.y[i]) * k + (i * 0.42 * s); // peso suave da gravidade nas pontas
    chain.vx[i] = (chain.vx[i] + ax) * damp;
    chain.vy[i] = (chain.vy[i] + ay) * damp;
    chain.x[i] += chain.vx[i];
    chain.y[i] += chain.vy[i];

    // Restrição de comprimento máximo para o osso da asa nunca esticar de forma irreal
    const dx = chain.x[i] - chain.x[i - 1], dy = chain.y[i] - chain.y[i - 1];
    const d = Math.hypot(dx, dy) || 1, maxL = segLen[i] * 1.32;
    if (d > maxL) {
      chain.x[i] = chain.x[i - 1] + dx / d * maxL;
      chain.y[i] = chain.y[i - 1] + dy / d * maxL;
    }
    // Não atravessa o chão
    if (chain.y[i] > -4) { chain.y[i] = -4; if (chain.vy[i] > 0) chain.vy[i] *= -0.25; }

    // Cadeia secundária das pontas das penas (arrasto suave com gravidade e vento)
    const goalTx = chain.x[i] - ex.vx * 0.045 * s + Math.sin(ex.t * 0.09 + i * 1.1) * 5 * s;
    const goalTy = chain.y[i] + (34 + i * 16) * s - ex.vy * 0.03 * s;
    chain.tvx[i] = (chain.tvx[i] + (goalTx - chain.tx[i]) * 0.14) * 0.78;
    chain.tvy[i] = (chain.tvy[i] + (goalTy - chain.ty[i]) * 0.14) * 0.78;
    chain.tx[i] += chain.tvx[i];
    chain.ty[i] += chain.tvy[i];
    if (chain.ty[i] > -2) chain.ty[i] = -2;
  }

  // Guarda rastro de corte da asa durante ataques
  if (chain.strike > 0.25) {
    chain.hist.unshift({ x2: chain.x[2], y2: chain.y[2], x3: chain.x[3], y3: chain.y[3], s: chain.strike });
    if (chain.hist.length > 7) chain.hist.pop();
  } else if (chain.hist.length) {
    chain.hist.pop();
  }
}

function smlKickWings(ex, dx, dy) {
  for (const w of [ex.wingF, ex.wingB]) {
    if (!w || !w.ready) continue;
    for (let i = 1; i < 4; i++) {
      const m = 0.45 + i * 0.32;
      w.vx[i] += dx * m;
      w.vy[i] += dy * m;
      w.tvx[i] += dx * m * 1.1;
      w.tvy[i] += dy * m * 1.1;
    }
  }
}

function smlAttach(view) {
  const ex = {
    view, F: null, S: null, t: 0,
    demonW: 0, glowW: 0, shieldW: 0, shieldHit: 0,
    wingVisible: 0, wingSpread: 0.78, wingLift: 0, wingBeat: 0, wingBeatV: 0, wingWrap: 0,
    // Duas cadeias físicas independentes de asa (asa de combate/frente e asa traseira)
    wingF: smlMakeWingChain(),
    wingB: smlMakeWingChain(),
    // Sigilo / poder na mão
    sx: 0, sy: 0, sReady: false, sAlpha: 0, sigilOn: false, aux: 0,
    // Recursos visuais
    lit: 0, litPop: 0, pulse: 0, jolt: 0, vx: 0, vy: 0, clothResets: 0,
    wasAir: false, lastAnim: '',
    feathers: new OrbitSwarm(SML_FEATHER_N, { radius: 92, flat: 0.36, speed: 1.15, hz: 2.2, zeta: 0.55 }),
    orbit: new OrbitSwarm(SML_ORBIT_N, { radius: 66, flat: 0.3, speed: -1.85, hz: 2.9, zeta: 0.52 }),
  };

  ex.feathers.items.forEach((q, i) => { q.phase = i / SML_FEATHER_N; q.sz = 0.8 + (i % 3) * 0.22; });
  ex.orbit.items.forEach((q, i) => { q.phase = i / SML_ORBIT_N; });

  ex.step = (F, T, S, live, shakeX) => {
    ex.F = F; ex.S = S;
    const s = S.R.s;
    const f = Math.sign(S.face) || 1;
    const puppet = !F || F.smlGrace === undefined;
    const isDemon = !puppet && F.smlDemonT > 0;
    const tDemon = isDemon ? 1 : 0;
    const tShield = !puppet && F.smlShield ? 1 : 0;
    const nk = clamp(T.P[PX.nk] || 0, 0, 2);

    if (live) {
      ex.t++;
      ex.demonW = approach(ex.demonW, tDemon, 0.085);
      ex.shieldW = approach(ex.shieldW, tShield, 0.16);
      ex.shieldHit = Math.max(0, ex.shieldHit - 0.06);
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.litPop = Math.max(0, ex.litPop - 0.05);
    } else if (ex.t === 0) {
      ex.demonW = tDemon;
      ex.shieldW = tShield;
    }

    ex.glowW += (clamp(T.P[PX.glow] || 0, 0, 1) - ex.glowW) * 0.22;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.24;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.24;

    // Impulsos físicos reais no bater das asas (salto, pulo duplo, dash, golpes)
    const air = !!(F && F.y < -2);
    const gliding = !!(F && F.anim === 'glide');
    const attacking = !!(F && (F.st === 'attack' || F.st === 'cine'));
    if (live && F) {
      if (!ex.wasAir && air && (F.vy || 0) < -300) {
        ex.wingBeatV -= 1.8;
        smlKickWings(ex, -f * 4 * s, 14 * s);
      }
      if (F.anim !== ex.lastAnim) {
        if (F.anim === 'jump2' || F.anim === 'jump2b') {
          ex.wingBeatV -= 2.4;
          smlKickWings(ex, -f * 6 * s, 22 * s);
        } else if (F.anim === 'dash' || F.anim === 'airdash' || F.anim === 'backdash' || F.anim === 'airdashB') {
          ex.wingBeatV += 1.5;
          smlKickWings(ex, -f * 16 * s, -4 * s);
        } else if (F.st === 'attack') {
          ex.wingBeatV -= 0.85;
        }
        ex.lastAnim = F.anim;
      }
      ex.wasAir = air;
    }

    const blocking = F && ['block', 'blockstun', 'parry'].includes(F.st);
    const wingMove = F && F.st === 'attack' && SML_WING_MOVES[F.mv];
    const showingWings = air || gliding || nk >= 0.55 || blocking || wingMove || tShield || (F && F.st === 'cine');
    const targetVisibility = showingWings ? 1 : 0;
    if (F?.st === 'cineVictim') {
      ex.wingVisible = 0;
    } else if (live) {
      ex.wingVisible = approach(ex.wingVisible, targetVisibility, showingWings ? 0.24 : 0.12);
    } else if (ex.t === 0) {
      ex.wingVisible = targetVisibility;
    }

    if (live) {
      const targetSpread = gliding ? 1.26
        : nk >= 1.5 ? 0.58
        : nk >= 0.8 ? 1.18
        : attacking ? 0.98 + ex.glowW * 0.22
        : air ? 1.08
        : 0.8 + ex.demonW * 0.16;
      const targetLift = gliding ? 0.44 : clamp(-ex.vy / 1500, -0.45, 0.56) + (nk >= 0.8 && nk < 1.5 ? 0.24 : 0);
      const targetWrap = nk >= 1.5 ? 1 : tShield * 0.88;
      ex.wingSpread += (targetSpread - ex.wingSpread) * 0.14;
      ex.wingLift += (targetLift - ex.wingLift) * 0.16;
      ex.wingWrap += (targetWrap - ex.wingWrap) * 0.22;
      ex.wingBeatV = (ex.wingBeatV - ex.wingBeat * 0.18) * 0.78;
      ex.wingBeat = clamp(ex.wingBeat + ex.wingBeatV * 0.28, -1.25, 1.25);
    } else if (ex.t === 0) {
      ex.wingSpread = 0.84;
      ex.wingLift = 0.1;
      ex.wingBeat = 0;
    }

    // Atualiza as duas cadeias físicas de asas (asa traseira + asa principal/combate)
    const root = [lerp(S.hip[0], S.neck[0], 0.78), lerp(S.hip[1], S.neck[1], 0.78)];
    const tSec = ex.t / 60;
    const tgtB = smlWingTargets([root[0] + f * 6 * s, root[1] - 4 * s], f, false, s, F, ex, tSec);
    const tgtF = smlWingTargets([root[0] - f * 8 * s, root[1]], -f, true, s, F, ex, tSec);
    smlStepWingChain(ex.wingB, tgtB, s, live, ex, f);
    smlStepWingChain(ex.wingF, tgtF, s, live, ex, -f);

    // Sigilo suave
    const on = !!T.sigil && T.P[PX.pl] > 0.5 && (!F || F.st !== 'cine');
    if (T.sigil) {
      const dec = F && F.st === 'attack' ? 0.82 : 0.34;
      if (!ex.sReady || !ex.sigilOn) { ex.sx = T.sigil[0]; ex.sy = T.sigil[1]; ex.sReady = true; }
      else { ex.sx = lerp(ex.sx, T.sigil[0], dec); ex.sy = lerp(ex.sy, T.sigil[1], dec); }
      ex.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [ex.sx + (shakeX || 0), ex.sy];
    }
    ex.sigilOn = !!T.sigil;
    ex.sAlpha = approach(ex.sAlpha, on ? 1 : 0, 0.24);

    // Enxames de plumas / brasas + orbes de Graça / Chamas do Abismo
    ex.lit = puppet ? 0 : isDemon ? (F.smlStacks || 0) : (F.smlGrace || 0);
    const cx = S.hip[0], cy = lerp(S.hip[1], S.neck[1], 0.52);
    ex.feathers.radius = (86 + ex.wingSpread * 24 + ex.demonW * 12) * s;
    ex.feathers.speed = (1.05 + ex.demonW * 0.95) * (gliding ? 1.35 : 1);
    ex.feathers.step(cx, cy - 14 * s, tSec, live);

    ex.orbit.radius = (58 + ex.glowW * 16 + ex.demonW * 10) * s;
    ex.orbit.speed = -1.75 - ex.demonW * 1.1;
    ex.orbit.step(S.neck[0], S.neck[1] - 10 * s, tSec, live);

    // Sanidade dos tecidos do fraque
    for (const cl of view.cloths || []) {
      if (cl.ready && !smlClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
  };

  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5.2, d = (e && e.dir) || 1;
    ex.feathers.kick(e.px, e.py, m * 0.9);
    ex.orbit.kick(e.px, e.py, m * 0.7);
    ex.wingBeatV += 1.5;
    smlKickWings(ex, d * (12 + dmg * 0.14), -8 - dmg * 0.08);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.75, -m * 0.35);
    ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 95);
  };

  ex.recoil = (e) => {
    ex.pulse = 1;
    ex.wingBeatV -= 0.9;
    const f = Math.sign((ex.S && ex.S.face) || 1) || 1;
    smlKickWings(ex, -f * 10, -5);
    if (e) ex.feathers.kick(e.px, e.py, 150 + (e.dmg || 0) * 2.5);
  };

  ex.land = (v) => {
    ex.wingBeatV += clamp(v / 850, 0.35, 1.65);
    smlKickWings(ex, 0, clamp(v / 55, 6, 26));
    if (ex.S) ex.feathers.kick(ex.S.hip[0], ex.S.hip[1], v * 0.2);
  };

  return ex;
}
