// MoveGo (motor 5.0): matemática determinística. Só usa o que a especificação do JavaScript fixa bit a bit
// (soma, subtração, multiplicação, divisão, Math.sqrt, Math.round, Math.abs e Math.imul). Seno, cosseno e atan2 vêm
// de polinômios fixos (coeficientes do fdlibm, a mesma família que o Box2D v3 usa para ser determinístico entre
// plataformas): Safari, Chrome e Node dão exatamente o mesmo resultado, ao contrário de Math.sin e Math.atan2.
// Sem DOM: carrega na simulação, nas vistas e nos testes do Node.
'use strict';

const MG_PI = 3.141592653589793;
const MG_TAU = 6.283185307179586;
const MG_HALF_PI = 1.5707963267948966;
const MG_DEG = MG_PI / 180;

// redução de Cody-Waite: x - k·π/2 em duas parcelas (a primeira tem os bits baixos zerados, então k·HI é exato)
const MG_PIO2_HI = 1.57079632673412561417e+00;
const MG_PIO2_LO = 6.07710050650619224932e-11;
const MG_TWO_OVER_PI = 6.36619772367581382433e-01;
const MG_TRIG_MAX = 1e6;   // acima disso a redução perde precisão; ângulos do motor nunca chegam perto

// núcleos de seno e cosseno em [-π/4, π/4]
const MG_S1 = -1.66666666666666324348e-01, MG_S2 = 8.33333333332248946124e-03, MG_S3 = -1.98412698298579493134e-04;
const MG_S4 = 2.75573137070700676789e-06, MG_S5 = -2.50507602534068634195e-08, MG_S6 = 1.58969099521155010221e-10;
const MG_C1 = 4.16666666666666019037e-02, MG_C2 = -1.38888888888741095749e-03, MG_C3 = 2.48015872894767294178e-05;
const MG_C4 = -2.75573143513906633035e-07, MG_C5 = 2.08757232129817482790e-09, MG_C6 = -1.13596475577881948265e-11;

function mgKSin(x) {
  const z = x * x;
  return x + x * z * (MG_S1 + z * (MG_S2 + z * (MG_S3 + z * (MG_S4 + z * (MG_S5 + z * MG_S6)))));
}
function mgKCos(x) {
  const z = x * x;
  return 1 - 0.5 * z + z * z * (MG_C1 + z * (MG_C2 + z * (MG_C3 + z * (MG_C4 + z * (MG_C5 + z * MG_C6)))));
}

// funções de Math guardadas no escopo do módulo (no vm do Node, cada acesso a Math passa por um interceptador lento)
const MG_SQRT = Math.sqrt, MG_ROUND = Math.round, MG_IMUL = Math.imul;

// resto r de x por π/2 e quadrante q (0..3), em variáveis do módulo (sem alocar)
let mgRedR = 0, mgRedQ = 0;
function mgReduce(x) {
  if (!(x > -MG_TRIG_MAX && x < MG_TRIG_MAX)) throw new RangeError(`MoveGo: ângulo fora do alcance (${x})`);
  const k = MG_ROUND(x * MG_TWO_OVER_PI);
  mgRedR = (x - k * MG_PIO2_HI) - k * MG_PIO2_LO;
  mgRedQ = (k | 0) & 3;
}

function mgSin(x) {
  mgReduce(x);
  const r = mgRedR, q = mgRedQ;
  if (q === 0) return mgKSin(r);
  if (q === 1) return mgKCos(r);
  if (q === 2) return -mgKSin(r);
  return -mgKCos(r);
}

function mgCos(x) {
  mgReduce(x);
  const r = mgRedR, q = mgRedQ;
  if (q === 0) return mgKCos(r);
  if (q === 1) return -mgKSin(r);
  if (q === 2) return -mgKCos(r);
  return mgKSin(r);
}

// atan do fdlibm: redução em cinco faixas e polinômio de grau 22
const MG_ATAN_HI = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800e+00];
const MG_ATAN_LO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const MG_AT = [
  3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01,
  9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02,
  4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02,
];

function mgAtan(v) {
  if (v !== v) return v;
  const neg = v < 0;
  let x = neg ? -v : v;
  if (x >= 7.378697629483821e19) return neg ? -MG_HALF_PI : MG_HALF_PI;   // 2^66
  let id;
  if (x < 0.4375) {
    if (x < 7.450580596923828e-9) return v;                                // 2^-27: atan(x) = x
    id = -1;
  } else if (x < 1.1875) {
    if (x < 0.6875) { id = 0; x = (2 * x - 1) / (2 + x); }
    else { id = 1; x = (x - 1) / (x + 1); }
  } else if (x < 2.4375) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); }
  else { id = 3; x = -1 / x; }
  const z = x * x, w = z * z;
  const s1 = z * (MG_AT[0] + w * (MG_AT[2] + w * (MG_AT[4] + w * (MG_AT[6] + w * (MG_AT[8] + w * MG_AT[10])))));
  const s2 = w * (MG_AT[1] + w * (MG_AT[3] + w * (MG_AT[5] + w * (MG_AT[7] + w * MG_AT[9]))));
  if (id < 0) return v - v * (s1 + s2);
  const r = MG_ATAN_HI[id] - ((x * (s1 + s2) - MG_ATAN_LO[id]) - x);
  return neg ? -r : r;
}

// atan2 com zero canonicalizado: (0, 0) e (-0, x) dão +0, para o estado não guardar -0
function mgAtan2(y, x) {
  if (y === 0) return x < 0 ? MG_PI : 0;
  if (x === 0) return y > 0 ? MG_HALF_PI : -MG_HALF_PI;
  const a = mgAtan(y / x);
  if (x > 0) return a;
  return y > 0 ? a + MG_PI : a - MG_PI;
}

// ângulo equivalente em (-π, π]
function mgWrap(a) {
  const r = a - MG_TAU * MG_ROUND(a / MG_TAU);
  return r <= -MG_PI ? r + MG_TAU : r;
}

// erro de um ângulo (em (-π, π]) fora do intervalo [lo, hi]: 0 dentro; fora, a distância com sinal até a borda MAIS
// PERTO pelo círculo (uma junta que atravessou ±π está perto da borda do outro lado, não da que a reta indica)
function mgLimitErr(rel, lo, hi) {
  if (rel >= lo && rel <= hi) return 0;
  const dlo = mgWrap(rel - lo), dhi = mgWrap(rel - hi);
  return (dlo < 0 ? -dlo : dlo) <= (dhi < 0 ? -dhi : dhi) ? dlo : dhi;
}

const mgClamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mgLerp = (a, b, t) => a + (b - a) * t;
const mgHypot = (x, y) => MG_SQRT(x * x + y * y);

// hash FNV-1a de 32 bits sobre os bits de um Float64Array (com -0 tratado como +0), para replay e testes
const MG_HASH_F = new Float64Array(1);
const MG_HASH_U = new Uint32Array(MG_HASH_F.buffer);
function mgHash(arr, seed) {
  let h = (seed === undefined ? 2166136261 : seed) >>> 0;
  for (let i = 0; i < arr.length; i++) {
    const v = arr[i];
    MG_HASH_F[0] = v === 0 ? 0 : v;
    for (let k = 0; k < 2; k++) {
      let u = MG_HASH_U[k];
      for (let b = 0; b < 4; b++) {
        h = MG_IMUL(h ^ (u & 255), 16777619);
        u >>>= 8;
      }
    }
  }
  return h >>> 0;
}

// troca -0 por +0 (o estado salvo fica igual bit a bit para o mesmo movimento)
function mgCanon(arr) {
  for (let i = 0; i < arr.length; i++) if (arr[i] === 0) arr[i] = 0;
  return arr;
}
