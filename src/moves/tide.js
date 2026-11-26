// Golpes da Iara das Marés (dados) — a base: o tapa d'água, o contragolpe, o chicote curto, o globo esmagado, a lança de jato,
// o repuxo e os chutes de pé descalço. Os outros ficam em tide-special.js (especiais, aéreos, supremo), tide-plus.js (direções)
// e tide-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A ÁGUA SE CONSERVA. Tudo é estado da simulação (determinístico):
//  - 100 UNIDADES POR ROUND, sempre em um de dois lugares: no reservatório (F.tdeHeld, os globos em órbita) ou no chão
//    (F.tdeFloor, 48 células cobrindo a arena). Nada some: tudo o que ela gasta cai no chão onde o golpe terminou.
//    Enquanto voa, a água de um jato continua contada no reservatório (F.tdeShots a reserva); ao terminar, cai ali.
//  - O CHÃO É UM FLUIDO 1D (tdeFluid): cada par de células vizinhas troca volume por um cano com inércia (F.tdeFlux).
//    Poças escorrem até virar lâmina, ondas viajam e batem na parede de volta. Cada transferência sai de uma célula e entra
//    na outra, por isso a soma é exata.
//  - ANDAR NA ÁGUA: ela desliza mais rápido quanto mais funda (moveK). O oponente em água funda anda a até 72%, e o dash encurta.
//    Ela também bebe devagar a poça onde pisa (TDE_SIP): é assim que busca água sem gastar a Ressaca.
//  - RESERVATÓRIO VAZIO: os especiais marcados com `water` não saem (canStart recusa, e a recusa aparece na tela).
//  - ENCHARCADO: quem apanha em água funda toma até 15% a mais.
'use strict';

const TDE_TOTAL = 100;
const TDE_CELLS = 48;
const TDE_HALF = 1000;
const TDE_CW = 2 * TDE_HALF / TDE_CELLS;   // largura de uma célula
const TDE_G = 0.15;                         // força do desnível no cano entre células
const TDE_H0 = 2;                           // profundidade em que o cano corre com força total
const TDE_DAMP = 0.985;                     // atrito do fundo: a onda dura uns três segundos
const TDE_FILM = 0.95;                      // abaixo disto a água gruda no chão e não escorre: é o que mantém a poça
const TDE_MELT = 0.012;                     // troca lenta entre células molhadas: alisa a lâmina
const TDE_OUTMAX = 0.45;                    // fração de uma célula que pode sair num quadro
const TDE_SIP = 0.07;                       // ela bebe a poça onde pisa (por quadro)
const TDE_GLIDE = 1.34;                     // velocidade dela na água funda
const TDE_GLIDE_DEEP = 2.2;                 // profundidade do deslize total
const TDE_SLOW = 0.72;                      // velocidade do oponente na água funda
const TDE_DEEP = 3;                         // profundidade da lentidão total
const TDE_WET_K = 0.15;                     // dano extra em quem apanha em água funda
const TDE_JET_COST = 12;
const TDE_RAIN_COST = 15;
const TDE_CURTAIN_COST = 10;
const TDE_VAGA_MIN = 4;                     // menos que isto no chão, a Vaga é só um borrifo
const TDE_LOW = 12;                         // abaixo disto a tira da HUD avisa e a marca aponta a água
const TDE_PX = 16;                          // altura desenhada (e da caixa da crista) por unidade de profundidade

const TDE_PALM = ['sh', 'eF', 'hF'];
const TDE_FIST = ['eF', 'hF'];
const TDE_BACK = ['sh', 'eB', 'hB'];
const TDE_WHIP = ['sh', 'hF', 'sigil'];
const TDE_LEG = ['kF', 'fF'];
const TDE_LEG_HIP = ['hip', 'kF', 'fF'];
const TDE_HEEL = ['kB', 'fB'];
const TDE_HEEL_HIP = ['hip', 'kB', 'fB'];
const TDE_HELD_ST = new Set(['hitstun', 'juggle']);
const TDE_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block', 'air']);

const tdeLim = () => ARENA.half - ARENA.wallPad;
const tdeCell = x => clamp(Math.floor((x + TDE_HALF) / TDE_CW), 0, TDE_CELLS - 1);
const tdeCellX = i => -TDE_HALF + (i + 0.5) * TDE_CW;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function tdeInit(M, F) {
  if (F.tdeRound === M.round) return;
  F.tdeRound = M.round;
  F.tdeHeld = TDE_TOTAL;
  F.tdeFloor = new Array(TDE_CELLS).fill(0);
  F.tdeFlux = new Array(TDE_CELLS - 1).fill(0);
  F.tdeShots = [];
  F.tdeRecallT = 0; F.tdeRecallN = 0; F.tdeRecallHit = false;
  F.tdeDryT = 0; F.tdeSuck = 0; F.tdeFlood = 0; F.tdeSeq = -1; F.tdeCombo = 0;
}
const tdeFloorSum = F => F.tdeFloor.reduce((a, b) => a + b, 0);
// água que ela pode gastar: o reservatório menos a que já está no ar
function tdeAvail(F) {
  let n = F.tdeHeld;
  for (const s of F.tdeShots) n -= s.amt;
  return Math.max(0, n);
}
// profundidade em x, interpolada entre os centros das células
function tdeDepthAt(F, x) {
  if (!F.tdeFloor) return 0;
  const u = (x + TDE_HALF) / TDE_CW - 0.5, i = Math.floor(u), k = u - i;
  const a = F.tdeFloor[clamp(i, 0, TDE_CELLS - 1)], b = F.tdeFloor[clamp(i + 1, 0, TDE_CELLS - 1)];
  return a + (b - a) * k;
}
// volume somado em volta de uma célula
function tdeVolumeAt(F, x, r) {
  const c = tdeCell(x);
  let n = 0;
  for (let i = Math.max(0, c - r); i <= Math.min(TDE_CELLS - 1, c + r); i++) n += F.tdeFloor[i];
  return n;
}

// põe n no chão em volta de x (metade no centro): usado por tudo o que cai
function tdeAddFloor(F, x, n) {
  const c = tdeCell(x), h = F.tdeFloor;
  const a = Math.max(0, c - 1), b = Math.min(TDE_CELLS - 1, c + 1);
  h[a] += n * 0.25; h[b] += n * 0.25; h[c] += n * 0.5;
}
// tira até n do chão em volta de x, das células mais perto primeiro. Devolve o que tirou: quem chama põe em outro lugar
function tdeTakeFloor(F, x, r, n) {
  const c = tdeCell(x), h = F.tdeFloor;
  let got = 0;
  for (let k = 0; k <= r && got < n; k++) {
    for (const i of k ? [c - k, c + k] : [c]) {
      if (i < 0 || i >= TDE_CELLS || got >= n) continue;
      const t = Math.min(h[i], n - got);
      h[i] -= t; got += t;
    }
  }
  return got;
}
// do reservatório para o chão, em x: o que ela gasta num golpe. Nunca passa do que tem
function tdeSpend(M, F, x, n, why) {
  const t = Math.min(n, tdeAvail(F));
  if (t <= 0) return 0;
  F.tdeHeld -= t;
  tdeAddFloor(F, x, t);
  emit(M, 'tdeDrop', F, { px: x, n: t, why: why || 'spend' });
  return t;
}
// reserva água de um projétil: continua no reservatório até ele terminar
function tdeReserve(F, P, amt) {
  F.tdeShots.push({ id: P.id, amt, x: P.x });
  P.o.src = F.slot;
}
// projétil terminou: a reserva cai onde ele estava por último
function tdeShotsStep(M, F) {
  if (!F.tdeShots.length) return;
  const keep = [];
  for (const s of F.tdeShots) {
    const P = M.projectiles.find(q => q.id === s.id && !q.dead);
    if (P) { s.x = clamp(P.x, -tdeLim(), tdeLim()); keep.push(s); continue; }
    F.tdeHeld -= s.amt;
    tdeAddFloor(F, s.x, s.amt);
    emit(M, 'tdeDrop', F, { px: s.x, n: s.amt, why: 'shot' });
  }
  F.tdeShots = keep;
}

// ---------- o fluido ----------
// cano entre cada par de células: o desnível acelera o fluxo, o atrito freia. A lâmina fina não corre
function tdeFluid(F) {
  const h = F.tdeFloor, q = F.tdeFlux, n = TDE_CELLS;
  for (let i = 0; i < n - 1; i++) {
    const a = h[i], b = h[i + 1], deep = Math.max(a, b);
    if (deep < 0.004) { q[i] = 0; continue; }
    const head = Math.max(a, TDE_FILM) - Math.max(b, TDE_FILM);
    q[i] = (q[i] + TDE_G * clamp(deep / TDE_H0, 0.15, 1.6) * head) * TDE_DAMP;
    if (a > 0.04 && b > 0.04) q[i] += (a - b) * TDE_MELT;
  }
  // ninguém entrega mais do que tem
  for (let i = 0; i < n; i++) {
    const out = (i < n - 1 ? Math.max(0, q[i]) : 0) + (i > 0 ? Math.max(0, -q[i - 1]) : 0), max = h[i] * TDE_OUTMAX;
    if (out <= max || out <= 0) continue;
    const k = max / out;
    if (i < n - 1 && q[i] > 0) q[i] *= k;
    if (i > 0 && q[i - 1] < 0) q[i - 1] *= k;
  }
  for (let i = 0; i < n - 1; i++) { h[i] -= q[i]; h[i + 1] += q[i]; }
}
// empurra a água de uma faixa de células numa direção (o que move a crista)
function tdeForce(F, c, dir, force, back, ahead) {
  for (let k = -back; k <= ahead; k++) {
    const i = c + dir * k, e = dir > 0 ? i : i - 1;
    if (e < 0 || e >= TDE_CELLS - 1) continue;
    F.tdeFlux[e] += dir * force * Math.min(1.5, F.tdeFloor[dir > 0 ? e : e + 1]);
  }
}

// ---------- quanto ela e o oponente andam ----------
const tdeSlowAt = d => lerp(1, TDE_SLOW, clamp(d / TDE_DEEP, 0, 1));
function tdeSpeed(M, F, O) {
  const grounded = G => G.y > -8;
  let k = lerp(1, TDE_GLIDE, grounded(F) ? clamp(tdeDepthAt(F, F.x) / TDE_GLIDE_DEEP, 0, 1) : 0);
  if (O.char === 'tide' && O.tdeFloor && grounded(F)) k *= tdeSlowAt(tdeDepthAt(O, F.x));
  if (F.moveT <= 2) { F.moveK = k; F.moveT = 2; }
  if (O.char === 'tide') return;
  const slow = grounded(O) ? tdeSlowAt(tdeDepthAt(F, O.x)) : 1;
  if (O.moveT <= 2) { O.moveK = slow; O.moveT = 2; }
  // o dash perde o que a água segura
  if ((O.st === 'dash' || O.st === 'backdash') && slow < 1) O.x = clamp(O.x - O.vx * DT * (1 - slow), -tdeLim(), tdeLim());
}

// ---------- a recusa: especial sem água ----------
function tdeDryCheck(M, F) {
  if (F.tdeDryT > 0) F.tdeDryT--;
  if (F.tdeDryT > 0 || M.phase !== 'fight' || !TDE_FREE_ST.has(F.st) || !pressed(M, F, IN.SPECIAL, 1)) return;
  const air = F.y < -2, f = held(F, fwdBit(F)), b = held(F, backBit(F)), d = held(F, IN.DOWN), u = held(F, IN.UP);
  const need = air ? (d ? 0 : TDE_RAIN_COST) : (f || b || d || u ? 0 : TDE_JET_COST);
  if (need && tdeAvail(F) < need) {
    F.tdeDryT = 26;
    emit(M, 'tdeDry', F, { need, have: tdeAvail(F) });
  }
}

// ---------- passo por quadro ----------
function tdeOnTick(M, F, O) {
  tdeInit(M, F);
  tdeShotsStep(M, F);
  if (F.tdeFlood) tdeFloodRelease(M, F, O);
  if (F.tdeRecallT > 0) tdeRecallStep(M, F, O);
  tdeFluid(F);
  tdeSpeed(M, F, O);
  tdeDryCheck(M, F);
  // bebe a poça onde pisa, enquanto anda ou está parada
  if ((F.st === 'idle' || F.st === 'walk' || F.st === 'run') && F.y > -2 && F.tdeHeld < TDE_TOTAL) {
    const got = tdeTakeFloor(F, F.x, 0, Math.min(TDE_SIP, TDE_TOTAL - F.tdeHeld));
    F.tdeHeld += got;
  }
}
function tdeModHit(M, A, D, h, p, P) {
  tdeInit(M, A);
  const d = tdeDepthAt(A, D.x), wet = d > 0.2 && D.y > -60 ? 1 + TDE_WET_K * clamp(d / TDE_DEEP, 0, 1) : 1;
  // ↓ pesado: quanto mais água arrancou do fundo, mais forte
  const suck = !P && A.mv === 'HD' ? A.tdeSuck * 1.4 : 0;
  if (wet === 1 && !suck) return h;
  return Object.assign({}, h, { dmg: Math.round((h.dmg + suck) * wet) });
}
function tdeOnContact(M, A, D, r, h, p) {
  if ((r === 'hit' || r === 'block') && h.spill) tdeSpend(M, A, p[0], h.spill, 'combo');
}
function tdeCanStart(M, F, id, mv) {
  tdeInit(M, F);
  return !mv.water || tdeAvail(F) >= mv.water;
}
Object.assign(CHAR_DEFS.tide, { onTick: tdeOnTick, modHit: tdeModHit, onContact: tdeOnContact, canStart: tdeCanStart });

// ---------- a pegada ----------
function tdeJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso no ponto d'água da pose (o chicote, o redemoinho, a coluna), desde que o primeiro acerto
// tenha entrado. `ground`: preso rente ao chão, de pé continua de pé
function tdeGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !TDE_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = tdeJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = tdeLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'tdeWaded';
    if (O.anim !== stand) playAnim(O, stand);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'tdeDrown';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.tide.poses, tdePoses({
  // tapa d'água: a mão recolhe a água em concha e abre em leque na cara
  tdeSlapW: { hip: [-8, -80], ln: -2, hd: 6, hF: [6, -14], hB: [-22, 2], fF: [32, 0], fB: [-36, 0], aux: 1 },
  tdeSlap: { hip: [14, -76], ln: 18, hd: -2, hF: [62, -20], hB: [-30, -4], fF: [52, 0], fB: [-40, 0], aux: 5 },
  // contragolpe: gira o quadril, a mão de trás varre de fora para dentro
  tdeSwingW: { hip: [-8, -78], ln: 4, hd: 6, hF: [10, 16], hB: [-40, -22], fF: [38, 0], fB: [-38, 0], nk: 1 },
  tdeSwing: { hip: [16, -74], ln: 24, hd: 0, hF: [-22, 8], hB: [62, -14], fF: [58, 0], fB: [-40, 0], nk: 5 },
  // chicote curto: o braço fica para trás e a água estala na frente
  tdeLashW: { hip: [-10, -80], ln: -12, hd: 8, hF: [-30, -30], hB: [24, 6], fF: [34, 0], fB: [-40, 0], aux: 3, pl: 40, pa: 200, glow: 0.4 },
  tdeLash: { hip: [18, -72], ln: 22, hd: -6, hF: [56, -26], hB: [-26, 8], fF: [62, 0], fB: [-42, 0], aux: 3, pl: 82, pa: -4, glow: 1 },
  tdeLashEnd: { hip: [12, -74], ln: 14, hd: 0, hF: [48, 6], hB: [-22, 12], fF: [56, 0], fB: [-40, 0], aux: 3, pl: 56, pa: 70, glow: 0.3 },
  // globo esmagado: as duas mãos erguem um globo enorme acima da cabeça e descem com o corpo inteiro
  tdeGlobeGather: { hip: [-4, -70], ln: 14, hd: 8, hF: [26, 26], hB: [8, 30], fF: [36, 0], fB: [-36, 0], aux: 4, nk: 1, glow: 0.3 },
  tdeGlobeUp: { hip: [-10, -90], ln: -12, hd: -12, hF: [6, -64], hB: [-14, -60], fF: [34, 0], fB: [-40, 0], aux: 4, nk: 1, pl: 20, pa: -90, glow: 0.8 },
  tdeGlobeHit: { hip: [22, -56], ln: 42, hd: 8, hF: [66, 28], hB: [48, 34], fF: [62, 0], fB: [-52, 0], aux: 4, nk: 1, pl: 44, pa: 12, glow: 1 },
  tdeGlobeEnd: { hip: [12, -62], ln: 28, hd: 10, hF: [46, 32], hB: [28, 36], fF: [58, 0], fB: [-48, 0], aux: 5, nk: 5, glow: 0.2 },
  // lança de jato: recolhe tudo atrás do ombro e dispara um fio reto
  tdeLanceW: { hip: [-18, -74], ln: -10, hd: 6, hF: [-26, -6], hB: [20, -16], fF: [34, 0], fB: [-50, 0], aux: 6, nk: 0, glow: 0.7 },
  tdeLance: { hip: [28, -68], ln: 28, hd: -6, hF: [62, -18], hB: [-34, 10], fF: [74, 0], fB: [-50, 0], aux: 6, pl: 104, pa: -6, glow: 1 },
  tdeLanceEnd: { hip: [18, -72], ln: 16, hd: 0, hF: [48, -2], hB: [-26, 14], fF: [62, 0], fB: [-48, 0], aux: 6, pl: 40, pa: 4, glow: 0.3 },
  // repuxo: desce quase ao chão, puxa água com as duas mãos e a água sobe em arco
  tdeSpoutW: { hip: [-4, -52], ln: 30, hd: 8, hF: [24, 44], hB: [2, 40], fF: [42, 0], fB: [-44, 0], aux: 5, nk: 5, glow: 0.5 },
  tdeSpoutHit: { hip: [10, -84], ln: 0, hd: -16, hF: [52, -36], hB: [-6, 4], fF: [42, 0], fB: [-30, 0], aux: 2, nk: 1, pl: 54, pa: -70, glow: 1 },
  tdeSpoutTop: { hip: [6, -94], ln: -10, hd: -22, hF: [24, -62], hB: [-18, 12], fF: [30, -8], fB: [-20, 0], aux: 2, nk: 0, pl: 56, pa: -90, glow: 0.6 },
  // pé descalço: chute de dança, a perna traz um arco de água
  tdeKickW: { hip: [-8, -84], ln: -8, hd: 6, hF: [28, -8], hB: [-30, 2], fF: [34, -44], fB: [-14, 0] },
  tdeKick: { hip: [-8, -84], ln: -26, hd: 10, hF: [8, 6], hB: [-34, -6], fF: [94, -56], fB: [-14, 0] },
  // rasteira de lodo: desliza agachada, a perna varre rente
  tdeSweepW: { hip: [-4, -56], ln: 24, hd: 4, hF: [34, 26], hB: [-22, 18], fF: [36, 0], fB: [-40, 0] },
  tdeSweep: { hip: [8, -40], ln: 34, hd: -8, hF: [40, 36], hB: [-30, 14], fF: [102, -6], fB: [-26, 0] },
}));

MOVES.tide = {
  L1: {
    name: "Tapa d'Água", s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'tdeSlapW', 'o'], [5, { p: 'tdeSlap', gh: 0.4 }, 'snap'], [8, 'tdeSlap'], [13, { p: 'tdeSlap', hip: [6, -78], hF: [46, 2] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: TDE_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[5, 'tdeFlick']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Contragolpe de Ribeira', s: 6, a: 3, r: 13,
    anim: [[0, 'tdeSlap'], [3, { p: 'tdeSwingW', gh: 0.2 }, 'o'], [6, { p: 'tdeSwing', gh: 0.5 }, 'snap'], [9, 'tdeSwing'], [15, { p: 'tdeSwing', hB: [46, 0] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TDE_BACK, pad: 18, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[6, 'tdeFlickB']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Chicote Curto', s: 8, a: 4, r: 15,
    anim: [[0, 'tdeSwing'], [4, { p: 'tdeLashW', gh: 0.2 }, 'o'], [8, { p: 'tdeLash', gh: 0.8 }, 'snap'], [12, { p: 'tdeLash', gh: 0.2 }], [18, { p: 'tdeLashEnd' }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 4, seg: TDE_WHIP, pad: 20, dmg: 50, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'high', fx: 'tdeWhipHit', sfx: 'tdeCrack', big: 1 }],
    ev: [[8, 'tdeWhipCrack']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // o globo gasta 6 de água: quem leva, leva tudo na cabeça, e a água fica ali
  H: {
    name: 'Globo Esmagado', s: 15, a: 4, r: 25,
    anim: [
      [0, 'ready'], [5, { p: 'tdeGlobeGather' }, 'o'], [10, { p: 'tdeGlobeUp', gh: 0.2 }, 'o'], [13, { p: 'tdeGlobeUp', hip: [-12, -92] }],
      [15, { p: 'tdeGlobeHit', gh: 1 }, 'snap'], [19, 'tdeGlobeHit'], [30, 'tdeGlobeEnd', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [15, 240], [18, 0]],
    hits: [{ f: 15, n: 4, seg: TDE_WHIP, pad: 28, dmg: 94, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'tdeSplashBig', sfx: 'tdeSplashBig', g: 40, big: 1, chip: 2, spill: 6 }],
    ev: [[5, 'tdeGather'], [15, 'tdeSwingArc']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  HF: {
    name: 'Lança de Jato', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'tdeLanceW', gh: 0.2 }, 'o'], [11, { p: 'tdeLanceW', hip: [-22, -72] }], [14, { p: 'tdeLance', gh: 1 }, 'snap'], [19, 'tdeLance'], [26, { p: 'tdeLanceEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [18, 320], [22, 0]],
    hits: [{ f: 14, n: 5, seg: TDE_WHIP, pad: 20, dmg: 88, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJet', big: 1, chip: 4, spill: 4 }],
    ev: [[7, 'tdeGather'], [14, 'tdeLanceFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Repuxo', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'tdeSpoutW', gh: 0.2 }, 'o'], [10, { p: 'tdeSpoutHit', gh: 0.9 }, 'snap'], [13, { p: 'tdeSpoutTop', gh: 0.7 }], [16, { p: 'tdeSpoutTop', gh: 0.3 }], [27, { p: 'tdeFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: TDE_WHIP, pad: 24, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSpout', big: 1, jp: 0, chip: 2 }],
    ev: [[5, 'tdeFloorDip'], [10, 'tdeRiseArc']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Pé Descalço', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'tdeKickW', 'o'], [7, { p: 'tdeKick', gh: 0.5 }, 'snap'], [11, 'tdeKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: TDE_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' }],
    ev: [[7, 'tdeFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Lodo', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'tdeSweepW', 'o'], [9, { p: 'tdeSweep', gh: 0.6 }, 'snap'], [14, 'tdeSweep'], [23, 'tdeSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: TDE_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'tdeKick', sfx: 'tdeKick' }],
    ev: [[9, 'tdeSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
