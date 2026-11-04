// Poses em tempo real: vetor plano de parâmetros do rig, biblioteca de poses nomeadas
// (herdada da animação "gelo vs tempestade") e animações por keyframes compiladas.
// Referencial do corpo: x para frente, y para baixo, âncora no chão (pés em y = 0).
'use strict';

const PARAMS = [
  'rot', 'sq', 'hip.0', 'hip.1', 'ln', 'hd',
  'hF.0', 'hF.1', 'hB.0', 'hB.1', 'fF.0', 'fF.1', 'fB.0', 'fB.1',
  'sF', 'sB', 'kF', 'kB',
  // arma longa (lança/foice): ângulo, pega da mão da frente, pega da mão de trás, peso da mão de trás, visível
  'sa', 'sg', 'sb', 'sbw', 'spear',
  // lâmina curta (espada de gelo, tantō): formação e ângulo
  'sw', 'swa',
  'glow', 'zap', 'gh', 'tint', 'vis', 'bz', 'aux',
  // giro em torno do eixo vertical (0 = de frente, 1 = de costas, 2 = de frente de novo)
  'turn',
  // correntes (Carcereiro do Inferno): comprimento e ângulo da corrente da mão da frente (gancho)
  // e da mão de trás (bola de ferro); comprimento 0 = corrente solta, só física
  'cl', 'ca', 'bl', 'ba',
  // arco (Arqueiro das Almas): corda puxada até a mão de trás (0 solta, 1 armada, com a flecha)
  'nk',
  // marionete (motor 3.0): distância e ângulo do boneco em relação à mão da frente (0 = pendurado, só física)
  'pl', 'pa',
];
const NP = PARAMS.length;
const PX = {};
PARAMS.forEach((n, i) => { PX[n] = i; });
const IS_HOLD = new Uint8Array(NP);
['sF', 'sB', 'kF', 'kB'].forEach(n => { IS_HOLD[PX[n]] = 1; });
const IS_WRAP = new Uint8Array(NP);
['rot', 'sa', 'swa', 'ca', 'ba', 'pa'].forEach(n => { IS_WRAP[PX[n]] = 1; });

const POSE_DEFAULT = {
  rot: 0, sq: 1, hip: [0, -88], ln: 4, hd: 0,
  hF: [6, 60], hB: [-2, 60], fF: [14, 0], fB: [-14, 0],
  sF: 1, sB: 1, kF: -1, kB: -1,
  sa: -80, sg: 100, sb: 40, sbw: 0, spear: 0,
  sw: 0, swa: -60,
  glow: 0, zap: 0, gh: 0, tint: 0, vis: 1, bz: 0, aux: 0, turn: 0,
  cl: 0, ca: 0, bl: 0, ba: 0, nk: 0, pl: 0, pa: 90,
};

// ---------- biblioteca compartilhada (reaproveitada de src/poses.js da animação) ----------
const POSES = {
  stand: { hip: [0, -88], ln: 3, hd: 0, hF: [8, 62], hB: [-4, 62], fF: [12, 0], fB: [-12, 0] },

  // kung fu
  kfReady: { hip: [-6, -76], ln: 6, hd: 0, hF: [50, -4], hB: [22, 14], fF: [40, 0], fB: [-36, 0] },
  kfLow: { hip: [-10, -62], ln: 14, hd: -6, hF: [56, -10], hB: [16, 28], fF: [48, 0], fB: [-46, 0] },
  kfHorse: { hip: [0, -64], ln: 2, hd: 0, hF: [60, -4], hB: [54, 12], fF: [46, 0], fB: [-46, 0] },
  kfCrane: { hip: [0, -88], ln: -4, hd: -4, hF: [38, -58], hB: [-50, -22], fF: [16, -42], fB: [-4, 0] },
  kfWind: { hip: [-12, -74], ln: -8, hd: 2, hF: [-16, 26], hB: [32, 4], fF: [40, 0], fB: [-38, 0] },
  palm: { hip: [14, -70], ln: 16, hd: 0, hF: [70, -6], hB: [-28, 34], fF: [58, 0], fB: [-42, 0] },
  palm2: { hip: [10, -66], ln: 10, hd: 0, hF: [64, -14], hB: [64, 12], fF: [50, 0], fB: [-44, 0] },
  palmUp: { hip: [6, -78], ln: -6, hd: -8, hF: [40, -66], hB: [-30, 30], fF: [40, 0], fB: [-34, 0] },
  slamGround: { hip: [-10, -42], ln: 62, hd: 10, hF: [26, 62], hB: [8, 66], fF: [34, 0], fB: [-36, 0] },
  crouch: { hip: [0, -52], ln: 26, hd: 0, hF: [40, 28], hB: [14, 48], fF: [30, 0], fB: [-28, 0] },
  land: { hip: [0, -56], ln: 22, hd: 0, hF: [50, 18], hB: [-34, 30], fF: [32, 0], fB: [-30, 0] },
  tuck: { hip: [0, -88], ln: 16, hd: 6, hF: [34, 14], hB: [18, 26], fF: [26, -44], fB: [-4, -36] },
  kick: { hip: [-10, -86], ln: -22, hd: 6, hF: [24, 8], hB: [-42, 18], fF: [78, -86], fB: [-12, 0] },
  kickChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [30, 10], hB: [-30, 20], fF: [30, -50], fB: [-10, 0] },
  sideKick: { hip: [-14, -84], ln: -40, hd: 18, hF: [10, 30], hB: [-40, -6], fF: [92, -66], fB: [-14, 0] },
  airKick: { hip: [0, -88], ln: -18, hd: 4, hF: [20, -10], hB: [-40, 10], fF: [74, -20], fB: [-6, -40] },
  diveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-10, -50], hB: [-50, -10], fF: [60, 10], fB: [-20, -40] },
  run1: { hip: [6, -82], ln: 22, hd: -4, hF: [-26, 36], hB: [36, 10], fF: [44, -14], fB: [-40, -26] },
  run2: { hip: [6, -84], ln: 22, hd: -4, hF: [36, 10], hB: [-26, 36], fF: [-34, -30], fB: [40, -10] },
  dash: { hip: [10, -70], ln: 38, hd: -12, hF: [-46, 30], hB: [-58, 20], fF: [44, -6], fB: [-50, -8] },
  swordReady: { hip: [-6, -74], ln: 6, hd: 0, hF: [34, 16], hB: [-30, -30], fF: [40, 0], fB: [-36, 0], swa: -50 },
  swBlock: { hip: [-8, -76], ln: 2, hd: 0, hF: [50, -6], hB: [-34, -26], fF: [38, 0], fB: [-38, 0], swa: -94 },
  swThrust: { hip: [14, -68], ln: 18, hd: 0, hF: [68, -10], hB: [-42, -24], fF: [62, 0], fB: [-46, 0], swa: -3 },
  swHigh: { hip: [-4, -84], ln: -8, hd: -4, hF: [12, -66], hB: [-30, 20], fF: [34, 0], fB: [-36, 0], swa: -150 },
  swChop: { hip: [12, -64], ln: 26, hd: 0, hF: [60, 14], hB: [-36, 24], fF: [58, 0], fB: [-46, 0], swa: 26 },
  swSlash: { hip: [8, -72], ln: 12, hd: 0, hF: [64, -14], hB: [-40, -10], fF: [50, 0], fB: [-44, 0], swa: -8 },
  swLean: { hip: [-18, -80], ln: -42, hd: -18, hF: [26, -10], hB: [-30, 30], fF: [34, 0], fB: [-40, 0], swa: -70 },
  swLock: { hip: [4, -70], ln: 18, hd: -4, hF: [48, -26], hB: [40, -14], fF: [52, 0], fB: [-50, 0], swa: -40 },
  palmB: { hip: [14, -70], ln: 16, hd: 0, hF: [-22, 34], hB: [72, -8], fF: [58, 0], fB: [-42, 0] },
  palmLow: { hip: [6, -58], ln: 30, hd: -10, hF: [62, 26], hB: [58, 40], fF: [50, 0], fB: [-44, 0] },
  roll: { hip: [0, -88], ln: 30, hd: 14, hF: [24, 30], hB: [10, 38], fF: [28, -50], fB: [4, -40] },
  clap: { hip: [-4, -72], ln: 6, hd: 0, hF: [54, -16], hB: [52, -12], fF: [44, 0], fB: [-44, 0] },
  salute: { hip: [0, -88], ln: 2, hd: 4, hF: [28, 2], hB: [26, 6], fF: [10, 0], fB: [-10, 0] },
  guardX: { hip: [-4, -70], ln: -4, hd: 6, hF: [34, -30], hB: [30, -12], fF: [44, 0], fB: [-44, 0] },

  // reações (genéricas)
  hit: { hip: [-10, -82], ln: -28, hd: -16, hF: [36, -26], hB: [16, -34], fF: [22, 0], fB: [-26, 0] },
  hitFwd: { hip: [6, -80], ln: 34, hd: 18, hF: [10, 40], hB: [-10, 46], fF: [24, 0], fB: [-24, 0] },
  hitLow: { hip: [-6, -64], ln: 34, hd: 22, hF: [26, 38], hB: [4, 46], fF: [30, 0], fB: [-22, 0], kF: -1, kB: -1 },
  flyBack: { hip: [0, -88], ln: -30, hd: -20, hF: [44, -46], hB: [26, -56], fF: [36, -22], fB: [14, -42] },
  lie: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -20], hB: [-24, 4], fF: [70, -10], fB: [50, -26] },
  lieFace: { hip: [0, -14], ln: 86, hd: 8, hF: [40, 6], hB: [-20, 10], fF: [-62, -8], fB: [-48, -20] },
  kneel: { hip: [-4, -46], ln: 18, hd: 6, hF: [40, 50], hB: [16, 54], fF: [30, 0], fB: [-36, 0] },
  dizzy: { hip: [-2, -82], ln: -10, hd: 16, hF: [18, 46], hB: [-8, 52], fF: [18, 0], fB: [-18, 0] },
  stagger: { hip: [-14, -80], ln: -20, hd: -10, hF: [-20, 10], hB: [-44, -10], fF: [20, 0], fB: [-36, 0] },

  // locomoção aérea
  squat: { hip: [0, -60], ln: 18, hd: 4, hF: [40, 26], hB: [8, 36], fF: [28, 0], fB: [-26, 0] },
  jumpRise: { hip: [0, -90], ln: 6, hd: -6, hF: [32, -24], hB: [-30, -6], fF: [22, -34], fB: [-12, -12] },
  jumpFall: { hip: [0, -92], ln: 2, hd: 4, hF: [38, 6], hB: [-34, 10], fF: [20, -8], fB: [-18, 0] },
  flip: { hip: [0, -84], ln: 26, hd: 10, hF: [30, 20], hB: [16, 30], fF: [22, -48], fB: [2, -40] },

  // lança da tempestade
  spGuard: { hip: [-4, -76], ln: 10, hd: 0, hF: [30, 26], hB: [-30, 40], fF: [32, 0], fB: [-34, 0], spear: 1, sa: -12, sg: 100, sb: 30 },
  spLow: { hip: [-8, -62], ln: 22, hd: -10, hF: [36, 34], fF: [44, 0], fB: [-46, 0], spear: 1, sa: -6, sg: 100, sb: 30 },
  spThrust: { hip: [14, -66], ln: 28, hd: -6, hF: [66, 4], fF: [62, 0], fB: [-50, 0], spear: 1, sa: -3, sg: 70, sb: 10 },
  spDraw: { hip: [-12, -74], ln: 0, hd: 0, hF: [-6, 30], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -4, sg: 100, sb: 40 },
  spOver: { hip: [-4, -86], ln: -12, hd: -4, hF: [10, -62], fF: [30, 0], fB: [-34, 0], spear: 1, sa: -160, sg: 80, sb: 20 },
  spSlam: { hip: [10, -62], ln: 36, hd: 0, hF: [56, 12], fF: [50, 0], fB: [-50, 0], spear: 1, sa: 26, sg: 90, sb: 30 },
  spTwirl: { hip: [-2, -84], ln: 2, hd: 0, hF: [30, -20], hB: [-34, 20], fF: [26, 0], fB: [-28, 0], spear: 1, sa: 0, sg: 105, sb: -1 },
  spSky: { hip: [0, -88], ln: -6, hd: -22, hF: [6, -72], hB: [-36, 14], fF: [24, 0], fB: [-26, 0], spear: 1, sa: -88, sg: 60, sb: -1 },
  spThrowWind: { hip: [-12, -80], ln: -16, hd: 0, hF: [-52, -40], hB: [52, -14], fF: [42, 0], fB: [-42, 0], spear: 1, sa: -8, sg: 105, sb: -1 },
  spThrow: { hip: [20, -74], ln: 26, hd: 0, hF: [64, -24], hB: [-40, 30], fF: [56, 0], fB: [-36, -4], spear: 1, sa: -2, sg: 105, sb: -1 },
  spBlockHi: { hip: [-6, -80], ln: -4, hd: -6, hF: [36, -40], fF: [30, 0], fB: [-34, 0], spear: 1, sa: 178, sg: 150, sb: 70 },
  spSweep: { hip: [0, -48], ln: 30, hd: -6, hF: [56, 36], fF: [40, 0], fB: [-56, 0], spear: 1, sa: 4, sg: 100, sb: 40 },
  spVault: { hip: [0, -88], ln: 30, hd: 0, hF: [30, 30], hB: [20, 40], fF: [-20, -30], fB: [-40, -20], spear: 1, sa: 80, sg: 160, sb: 110 },
  spRun1: { hip: [6, -80], ln: 24, hd: -6, hF: [34, 30], fF: [44, -14], fB: [-40, -26], spear: 1, sa: 4, sg: 110, sb: 50 },
  spRun2: { hip: [6, -82], ln: 24, hd: -6, hF: [34, 26], fF: [-34, -30], fB: [40, -10], spear: 1, sa: 2, sg: 110, sb: 50 },
  spPoint: { hip: [2, -76], ln: 12, hd: -4, hF: [56, -14], hB: [-30, 30], fF: [44, 0], fB: [-40, 0], spear: 1, sa: -4, sg: 60, sb: -1 },
  spBlockMid: { hip: [-6, -76], ln: 0, hd: 0, hF: [40, -24], fF: [32, 0], fB: [-36, 0], spear: 1, sa: -84, sg: 120, sb: 40 },
  spThrustUp: { hip: [4, -54], ln: 22, hd: -12, hF: [52, -24], fF: [46, 0], fB: [-46, 0], spear: 1, sa: -36, sg: 70, sb: 10 },
  spKick: { hip: [-10, -86], ln: -18, hd: 4, hF: [8, 16], hB: [-34, 14], fF: [84, -64], fB: [-10, 0], spear: 1, sa: -84, sg: 100, sb: -1 },
  spLock: { hip: [4, -70], ln: 18, hd: -4, hF: [48, -22], fF: [52, 0], fB: [-50, 0], spear: 1, sa: -36, sg: 90, sb: 30 },
  spRoar: { hip: [-2, -82], ln: -14, hd: -30, hF: [40, -40], hB: [-50, -30], fF: [40, 0], fB: [-40, 0], spear: 1, sa: -60, sg: 80, sb: -1 },
  spDive: { hip: [0, -88], ln: 50, hd: 20, hF: [40, 40], fF: [-30, -20], fB: [-50, -40], spear: 1, sa: 70, sg: 90, sb: 30 },
};

function poseFromObject(src) {
  const v = new Float32Array(NP);
  const merged = Object.assign({}, POSE_DEFAULT, src);
  for (const k in merged) {
    const val = merged[k];
    if (Array.isArray(val)) { v[PX[k + '.0']] = val[0]; v[PX[k + '.1']] = val[1]; }
    else if (PX[k] !== undefined) v[PX[k]] = val;
  }
  return v;
}

// especificação de pose -> valores parciais (NaN = não fixado) e máscara dos valores próprios
function resolvePose(spec, lib) {
  const v = new Float32Array(NP).fill(NaN);
  const own = new Uint8Array(NP);
  if (typeof spec === 'string') spec = { p: spec };
  const write = (src, isOwn) => {
    for (const k in src) {
      if (k === 'p') continue;
      const val = src[k];
      if (Array.isArray(val)) {
        const a = PX[k + '.0'], b = PX[k + '.1'];
        if (a === undefined) throw new Error('parâmetro desconhecido ' + k);
        v[a] = val[0]; v[b] = val[1];
        if (isOwn) { own[a] = 1; own[b] = 1; }
      } else {
        const i = PX[k];
        if (i === undefined) throw new Error('parâmetro desconhecido ' + k);
        v[i] = val;
        if (isOwn) own[i] = 1;
      }
    }
  };
  if (spec.p) {
    for (const nm of Array.isArray(spec.p) ? spec.p : [spec.p]) {
      const src = (lib && lib[nm]) || POSES[nm];
      if (!src) throw new Error('pose desconhecida ' + nm);
      write(src, false);
    }
  }
  write(spec, true);
  // sb < 0 = mão de trás solta: vira peso sbw = 0 para interpolar sem saltos
  const isb = PX.sb, isbw = PX.sbw;
  if (!Number.isNaN(v[isb])) {
    if (v[isb] < 0) { v[isb] = NaN; if (!own[isbw]) v[isbw] = 0; }
    else if (!own[isbw]) v[isbw] = 1;
  }
  return { v, own };
}

// tangente monotônica (Fritsch-Carlson) do parâmetro i na chave j
function keyTangent(keys, j, i) {
  const n = keys.length;
  if (j <= 0 || j >= n - 1) return 0;
  const p = keys[j - 1], c = keys[j], q = keys[j + 1];
  if (q.e !== 's' && c.e !== 's') return 0;
  const d0 = (c.v[i] - p.v[i]) / Math.max(1e-6, c.f - p.f);
  const d1 = (q.v[i] - c.v[i]) / Math.max(1e-6, q.f - c.f);
  if (d0 * d1 <= 0) return 0;
  let m = (q.v[i] - p.v[i]) / Math.max(1e-6, q.f - p.f);
  const lim = 3 * Math.min(Math.abs(d0), Math.abs(d1));
  if (Math.abs(m) > lim) m = Math.sign(m) * lim;
  return m;
}

// def: { k: [[quadro, pose, easing], ...], loop, len, blend }
// semântica "pose a pose": parâmetros não citados mantêm o valor da chave anterior.
function compileAnim(def, lib, seed, id) {
  const cur = Float32Array.from(seed);
  const keys = [];
  for (const k of def.k) {
    const [f, spec, e = 's'] = k;
    const r = resolvePose(spec, lib);
    for (let i = 0; i < NP; i++) {
      let val = r.v[i];
      if (Number.isNaN(val)) continue;
      // ângulos vindos de poses nomeadas seguem o caminho mais curto
      if (IS_WRAP[i] && !r.own[i]) val = unwrapNear(val, cur[i]);
      cur[i] = val;
    }
    if (!Ease[e] && e !== 's') throw new Error(`easing desconhecido ${e} em ${id}`);
    const key = { f, v: Float32Array.from(cur), e };
    if (keys.length && keys[keys.length - 1].f === f) keys[keys.length - 1] = key;
    else keys.push(key);
  }
  for (let j = 0; j < keys.length; j++) {
    const m = new Float32Array(NP);
    for (let i = 0; i < NP; i++) m[i] = keyTangent(keys, j, i);
    keys[j].m = m;
  }
  return {
    id, keys, loop: !!def.loop,
    len: def.len || keys[keys.length - 1].f,
    blend: def.blend !== undefined ? def.blend : 4,
    hold: def.hold || 0,
    trail: def.trail || 0,
  };
}

function segSample(a, b, dt, u, e, out) {
  if (e === 's') {
    const u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (let i = 0; i < NP; i++) {
      if (IS_HOLD[i]) { out[i] = a.v[i]; continue; }
      const av = a.v[i], bv = b.v[i];
      out[i] = av === bv ? av : h00 * av + h10 * dt * a.m[i] + h01 * bv + h11 * dt * b.m[i];
    }
    return out;
  }
  const w = Ease[e](u);
  for (let i = 0; i < NP; i++) out[i] = IS_HOLD[i] ? a.v[i] : a.v[i] + (b.v[i] - a.v[i]) * w;
  return out;
}

function sampleAnim(A, t, out) {
  const K = A.keys, n = K.length;
  if (A.loop && A.len > 0) { t %= A.len; if (t < 0) t += A.len; }
  if (n === 1 || t <= K[0].f) { out.set(K[0].v); return out; }
  const last = K[n - 1];
  if (t >= last.f) {
    if (A.loop && A.len > last.f) {
      const dt = A.len - last.f;
      return segSample(last, K[0], dt, (t - last.f) / dt, K[0].e === 's' ? 'sine' : K[0].e, out);
    }
    out.set(last.v);
    return out;
  }
  let i = 0;
  while (i < n - 2 && K[i + 1].f <= t) i++;
  const a = K[i], b = K[i + 1], dt = b.f - a.f;
  return segSample(a, b, dt, dt > 0 ? (t - a.f) / dt : 1, b.e, out);
}

// mistura com ângulos pelo caminho curto e parâmetros discretos trocando no meio
// o giro vertical tem período 2 (de frente -> de costas -> de frente)
function unwrapTurn(v, ref) { const d = v - ref; return ref + (((d % 2) + 3) % 2 - 1); }

function blendPose(a, b, w, out) {
  const it = PX.turn;
  for (let i = 0; i < NP; i++) {
    if (IS_HOLD[i]) out[i] = w < 0.5 ? a[i] : b[i];
    else if (IS_WRAP[i]) out[i] = a[i] + wrap180(b[i] - a[i]) * w;
    else if (i === it) out[i] = a[i] + (unwrapTurn(b[i], a[i]) - a[i]) * w;
    else out[i] = a[i] + (b[i] - a[i]) * w;
  }
  return out;
}
