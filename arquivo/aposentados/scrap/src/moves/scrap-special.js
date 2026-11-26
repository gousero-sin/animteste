// Sucateira — especiais, a SUCATA e o supremo Ferro-Velho.
//
// A SUCATA é um projétil só (`scrapPiece`) com estados em P.sc:
//   arc    voando em arco, lançada pela Chuva de Sucata; acerta de leve e assenta no chão
//   pop    saltinho inerte (solta por um pesado, ou depois de acertar) até assentar
//   ground no chão, inerte, até SC_GROUND_T quadros; no máximo SC_PIECE_MAX peças
//   fly    voando (acerta, inclusive pelas costas): até o alvo magnetizado, ou em leque quando a órbita dispara
//   home   voltando para ela (ATRAI sem alvo com carga); ao chegar vira órbita
//   orbit  girando em volta dela (no máximo SC_ORBIT_MAX); absorve projétil inimigo, é a munição do Trilho
//   mine   salta do chão no REPELE, acerta em volta (SC_MINE_R) e volta a assentar
// INVERTER: indo para ATRAI, o chão voa até o alvo com carga (senão, volta para ela); indo para REPELE, a órbita
// dispara em leque contra o alvo e o chão pula como mina. Tudo é dado simples, clonável e determinístico.
'use strict';

const SC_PIECE_MAX = 6, SC_ORBIT_MAX = 3;
const SC_GROUND_T = 900;     // 15 s no chão
const SC_FLY_V = 1180, SC_FLY_TURN = 0.17, SC_FLY_T = 60;
const SC_MINE_R = 70;
const SC_RAIN_X = [170, 320, 470];   // onde a Chuva de Sucata deixa as peças
const SC_REST_Y = -9;
const SC_PIECE_HIT = { dmg: 22, stun: 20, bstun: 9, kb: [90, 0], akb: [90, -300], stop: 3, h: 'mid', fx: 'scPiece', sfx: 'scPieceHit', chip: 2, g: 6, mag: 0 };
const SC_ARC_HIT = Object.assign({}, HIT_DEFAULTS, SC_PIECE_HIT, { idx: 0, dmg: 14, stun: 14, kb: [40, 0], akb: [40, -240] });
const SC_MINE_HIT = Object.assign({}, HIT_DEFAULTS, SC_PIECE_HIT, { idx: 0, dmg: 18, stun: 18, kb: [120, -420], akb: [120, -440], fx: 'scMine' });

function scPieces(M, F) { return M.projectiles.filter(P => !P.dead && P.type === 'scrapPiece' && P.owner === F.slot); }
function scOrbit(M, F) { return scPieces(M, F).filter(P => P.sc === 'orbit'); }

function scSetPiece(P, st) {
  P.sc = st; P.st0 = P.t; P.hitCD = 0; P.hitOverride = null;
  P.vr = 0;
}
// nova peça: se o palco já tem o máximo, a mais antiga do chão some
function scNewPiece(M, F, O, x, y, vx, vy, st) {
  const list = scPieces(M, F).filter(P => P.sc !== 'orbit');
  if (list.length >= SC_PIECE_MAX) killProj(M, list[0], 'replace');
  return spawnProjectile(M, F, O, 'scrapPiece', { x, y, vx, vy, st });
}
// um pesado soltou uma peça no ponto do impacto
function scDropPiece(M, F, O, p) {
  const P = scNewPiece(M, F, O, p[0], Math.min(p[1], -30), F.face * 120, -520, 'pop');
  emit(M, 'scDrop', F, { px: P.x, py: P.y });
}
// comanda a sucata na inversão; `foe`: o alvo tem carga
function scCommandScrap(M, F, O, to, foe) {
  const pieces = scPieces(M, F);
  if (to > 0) {
    let free = SC_ORBIT_MAX - pieces.filter(P => P.sc === 'orbit' || P.sc === 'home').length;
    for (const P of pieces) {
      if (P.sc !== 'ground' && P.sc !== 'pop') continue;
      if (foe) { scSetPiece(P, 'fly'); P.vx = sgn(O.x - P.x) * 240; P.vy = -420; P.aim = 1; } else if (free > 0) { free--; scSetPiece(P, 'home'); P.vx = sgn(F.x - P.x) * 180; P.vy = -380; }
    }
  } else {
    const orbit = pieces.filter(P => P.sc === 'orbit');
    orbit.forEach((P, i) => {
      scSetPiece(P, 'fly');
      const side = sgn(O.x - F.x) || F.face, a = (i - (orbit.length - 1) / 2) * 0.32 + (O.y < -60 ? -0.3 : -0.06);
      P.vx = side * Math.cos(a) * SC_FLY_V; P.vy = Math.sin(a) * SC_FLY_V; P.aim = 0;
    });
    for (const P of pieces) {
      if (P.sc !== 'ground') continue;
      scSetPiece(P, 'mine'); P.vy = -640; P.vx = (P.id % 2 ? 1 : -1) * 40;
      emit(M, 'scMineJump', F, { px: P.x, py: P.y });
    }
  }
}

PROJ.scrapPiece = {
  life: 1e6, hits: 99, noClash: true, noReflect: true, pierce: true, rehit: 18,
  hit: SC_PIECE_HIT,
  init(M, P, F, O, o) {
    P.x = o.x; P.y = o.y; P.vx = o.vx || 0; P.vy = o.vy || 0; P.face = F.face;
    P.kind = P.id % 4; P.seed = (P.id * 7919) % 1000;
    P.ang = (P.id * 37 % 12) / 12 * TAU; P.st0 = 0;
    scSetPiece(P, o.st || 'pop');
  },
  active(P) { return P.sc === 'fly' || P.sc === 'arc' || (P.sc === 'mine' && P.vy < 260); },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner], age = P.t - P.st0, lim = ARENA.half - 16;
    switch (P.sc) {
      case 'arc': case 'pop': case 'mine': {
        P.vy += 1900 * DT; P.x += P.vx * DT; P.y += P.vy * DT;
        P.x = clamp(P.x, -lim, lim);
        if (P.y >= SC_REST_Y && P.vy > 0) {
          P.y = SC_REST_Y; P.vx = 0; P.vy = 0;
          if (P.sc !== 'pop') emit(M, 'scPieceLand', F, { px: P.x, kind: P.kind });
          scSetPiece(P, 'ground');
        }
        P.hitOverride = P.sc === 'arc' ? SC_ARC_HIT : P.sc === 'mine' ? SC_MINE_HIT : null;
        break;
      }
      case 'ground':
        if (age >= SC_GROUND_T) { killProj(M, P, 'life'); return; }
        break;
      case 'fly': {
        // persegue o peito do alvo (a velocidade gira em direção a ele); o leque da órbita corre mais reto
        const dx = O.x - P.x, dy = (O.y - 96) - P.y, d = Math.hypot(dx, dy) || 1, k = P.aim ? SC_FLY_TURN : SC_FLY_TURN * 0.25;
        P.vx = lerp(P.vx, dx / d * SC_FLY_V, k); P.vy = lerp(P.vy, dy / d * SC_FLY_V, k);
        P.x += P.vx * DT; P.y += P.vy * DT;
        if (Math.abs(P.x) > lim) { P.x = clamp(P.x, -lim, lim); P.vx *= -0.3; scSetPiece(P, 'pop'); P.vy = -240; break; }
        if (P.y > SC_REST_Y || age >= SC_FLY_T) { P.vx *= 0.2; P.vy = -280; P.y = Math.min(P.y, SC_REST_Y - 2); scSetPiece(P, 'pop'); }
        break;
      }
      case 'home': {
        const dx = F.x - P.x, dy = (F.y - 110) - P.y, d = Math.hypot(dx, dy) || 1;
        P.vx = lerp(P.vx, dx / d * SC_FLY_V, SC_FLY_TURN); P.vy = lerp(P.vy, dy / d * SC_FLY_V, SC_FLY_TURN);
        P.x += P.vx * DT; P.y += P.vy * DT;
        if (d < 62) { scSetPiece(P, 'orbit'); emit(M, 'scCatchPiece', F, { px: P.x, py: P.y, kind: P.kind }); }
        break;
      }
      case 'orbit': {
        // a órbita gira em volta dela; o lugar de cada peça vem da posição na lista e do tempo da partida
        const list = scOrbit(M, F), i = Math.max(0, list.indexOf(P));
        const a = M.frame * 0.085 + i / Math.max(1, list.length) * TAU;
        P.x = F.x + Math.cos(a) * 74; P.y = F.y - 112 + Math.sin(a) * 40; P.vx = 0; P.vy = 0;
        // o anel inteiro protege: o projétil inimigo que entra nele gasta uma peça
        const b = [F.x - 96, F.y - 180, 192, 136];
        for (const Q of M.projectiles) {
          if (Q.dead || Q.hold || Q.owner === P.owner) continue;
          const d = PROJ[Q.type];
          if (d.solid || d.noClash || (d.active && !d.active(Q))) continue;
          if (overlapBox(b, projBox(Q))) {
            killProj(M, Q, 'blocked');
            emit(M, 'scAbsorb', F, { px: Q.x, py: Q.y, kind: P.kind });
            killProj(M, P, 'absorb');
            return;
          }
        }
        break;
      }
      default: break;
    }
  },
  // acertou: a peça ricocheteia e assenta (a mina cumpre o salto)
  onContact(M, P) {
    P.hits = 99;
    if (P.sc === 'fly' || P.sc === 'arc') { P.vx = -P.vx * 0.22; P.vy = -420; scSetPiece(P, 'pop'); }
  },
  box(P) {
    if (P.sc === 'mine') return [P.x - SC_MINE_R, P.y - SC_MINE_R, SC_MINE_R * 2, SC_MINE_R * 2];
    return [P.x - 20, P.y - 20, 40, 40];
  },
};

// tiro de trilho: reto, rápido e perfurante, uma peça acelerada entre os polos
PROJ.scrapRail = {
  life: 44, hits: 3, w: 150, h: 26, pierce: true, rehit: 12,
  hit: { dmg: 76, stun: 28, bstun: 15, kb: [640, -140], akb: [640, -240], wb: true, stop: 8, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil', big: 1, chip: 7, g: 26, mag: 1 },
  init(M, P, F) { P.x = F.x + F.face * 150; P.y = F.y - 108; P.vx = F.face * 1980; P.vy = 0; P.face = F.face; P.kind = P.id % 4; },
  step(M, P) { P.x += P.vx * DT; },
};
// placa arremessada do ar: da órbita, cortante; sem órbita, um parafuso fraco
PROJ.scrapPlate = {
  life: 40, hits: 1, w: 56, h: 40,
  hit: { dmg: 58, stun: 24, bstun: 14, kb: [320, -240], akb: [320, -300], stop: 7, h: 'high', fx: 'scHitBig', sfx: 'scClang', big: 1, chip: 5, g: 20 },
  init(M, P, F) { P.x = F.x + F.face * 74; P.y = F.y - 92; P.vx = F.face * 1120; P.vy = 640; P.face = F.face; P.kind = 2; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -12) { emit(M, 'scPlateGround', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'ground'); }
  },
};
PROJ.scrapBolt = {
  life: 34, hits: 1, w: 30, h: 22,
  hit: { dmg: 26, stun: 15, bstun: 9, kb: [120, 0], akb: [120, -200], stop: 3, h: 'high', fx: 'scPiece', sfx: 'scPieceHit', g: 8 },
  init(M, P, F) { P.x = F.x + F.face * 66; P.y = F.y - 94; P.vx = F.face * 980; P.vy = 500; P.face = F.face; P.kind = 3; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -8) killProj(M, P, 'ground');
  },
};

Object.assign(CHAR_DEFS.scrap.poses, scPoses({
  // inverter: gira o punho no cabo e bate a cabeça do ímã no ar, à frente: curto e seco
  scFlipW: { hip: [-2, -82], ln: 0, hd: -4, hF: [26, -28], hB: [-8, 2], fF: [28, 0], fB: [-32, 0], sa: -80, sg: 92, glow: 1 },
  scFlipHit: { hip: [4, -76], ln: 10, hd: -2, hF: [52, -20], hB: [-14, 16], fF: [36, 0], fB: [-34, 0], sa: -24, sg: 92, glow: 1 },
  // trilho: planta os pés e aponta a ferradura; recuo no ombro
  scRailW: { hip: [-10, -68], ln: -2, hd: 2, hF: [36, -24], fF: [40, 0], fB: [-50, 0], sa: -2, sg: 96, sb: 42, sbw: 1, glow: 0.8 },
  scRailFire: { hip: [-20, -72], ln: -14, hd: 6, hF: [28, -26], fF: [34, 0], fB: [-56, 0], sa: -6, sg: 96, sb: 42, sbw: 1, glow: 1 },
  // arrancada sem munição: o ímã à frente, nas duas mãos
  scLungeW: { hip: [-16, -74], ln: -6, hd: 2, hF: [4, -8], fF: [36, 0], fB: [-46, 0], sa: 4, sg: 70, sb: 24, sbw: 1, glow: 0.5 },
  scLunge: { hip: [22, -70], ln: 22, hd: -8, hF: [58, -6], fF: [70, 0], fB: [-48, 0], sa: 2, sg: 70, sb: 24, sbw: 1, glow: 0.9 },
  // chuva: rodopia o ímã e varre a sucata da mochila para o palco
  scRainW: { hip: [-8, -70], ln: 16, hd: 2, hF: [-26, 18], hB: [10, 22], fF: [36, 0], fB: [-42, 0], sa: 160, sg: 80, glow: 0.4 },
  scRainMid: { hip: [0, -82], ln: -8, hd: -12, hF: [10, -56], hB: [-14, 10], fF: [34, 0], fB: [-36, 0], sa: -94, sg: 80, glow: 0.8 },
  scRainEnd: { hip: [14, -78], ln: 18, hd: -6, hF: [54, -32], hB: [-22, 16], fF: [50, 0], fB: [-38, 0], sa: -30, sg: 80, glow: 1 },
  // ponte de ferro em ATRAI: finca e ergue a ferradura para o céu; quem estiver no ar desce
  scBridgeW: { hip: [-4, -56], ln: 20, hd: -6, hF: [28, 24], hB: [-4, 26], fF: [40, 0], fB: [-40, 0], sa: 84, sg: 80, glow: 0.7 },
  scBridgeUp: { hip: [6, -84], ln: 2, hd: -22, hF: [44, -42], hB: [-14, 8], fF: [38, 0], fB: [-32, 0], sa: -64, sg: 72, glow: 1 },
  scBridgeDown: { hip: [10, -60], ln: 28, hd: 2, hF: [52, 18], hB: [-6, 28], fF: [52, 0], fB: [-42, 0], sa: 54, sg: 76, glow: 1 },
  // ponte de ferro em REPELE: aponta o ímã para o chão e o polo a lança como foguete
  scRocketW: { hip: [-2, -60], ln: 18, hd: -2, hF: [20, 32], fF: [34, 0], fB: [-36, 0], sa: 90, sg: 120, sb: 78, sbw: 1, glow: 1 },
  scRocket: { hip: [0, -92], ln: -6, hd: -14, hF: [16, 30], fF: [10, -34], fB: [-14, -18], sa: 88, sg: 120, sb: 78, sbw: 1, glow: 1 },
  scRocketHit: { hip: [0, -92], ln: -12, hd: -18, hF: [30, -58], hB: [-18, 12], fF: [20, -26], fB: [-14, -6], sa: -74, sg: 72, glow: 1 },
  // escudo de polo: o cabo cruzado à frente e a ferradura aberta como um portão
  scShieldW: { hip: [-6, -78], ln: -2, hd: 2, hF: [30, -24], hB: [6, -6], fF: [30, 0], fB: [-36, 0], sa: -46, sg: 96, glow: 0.8 },
  scShield: { hip: [-8, -76], ln: -8, hd: 4, hF: [56, -30], hB: [18, -2], fF: [34, 0], fB: [-40, 0], sa: -6, sg: 120, glow: 1 },
  // no ar
  scThrowW: { hip: [0, -88], ln: -14, hd: -8, hF: [-12, -46], hB: [-12, 10], fF: [14, -30], fB: [-16, -16], sa: -150, sg: 70, glow: 0.6 },
  scThrow: { hip: [0, -86], ln: 20, hd: 4, hF: [54, 12], hB: [-20, 10], fF: [16, -34], fB: [-24, -14], sa: 24, sg: 92, glow: 1 },
  scAnvilW: { hip: [0, -92], ln: -18, hd: -10, hF: [4, -58], fF: [12, -48], fB: [-14, -36], sa: -100, sg: 66, sb: 24, sbw: 1, glow: 0.8 },
  scAnvil: { hip: [0, -84], ln: 30, hd: 6, hF: [40, 28], fF: [-8, -50], fB: [-28, -40], sa: 82, sg: 66, sb: 24, sbw: 1, glow: 1 },
  // supremo: chama o metal, ergue, prensa e inverte
  scXW: { hip: [-16, -76], ln: -10, hd: -2, hF: [-8, -14], fF: [34, 0], fB: [-48, 0], sa: 6, sg: 66, sb: 22, sbw: 1, glow: 1 },
  scXStrike: { hip: [22, -68], ln: 24, hd: -8, hF: [58, -8], fF: [76, 0], fB: [-50, 0], sa: -2, sg: 66, sb: 22, sbw: 1, glow: 1 },
  scXCall: { hip: [-4, -74], ln: -6, hd: -18, hF: [34, -50], hB: [-22, -48], fF: [40, 0], fB: [-44, 0], sa: -76, sg: 62, sbw: 0, glow: 1 },
  scXStrain: { hip: [-10, -60], ln: -14, hd: -8, hF: [44, -30], fF: [46, 0], fB: [-52, 0], sa: -38, sg: 76, sb: 30, sbw: 1, glow: 1 },
  scXSlamUp: { hip: [-6, -92], ln: -18, hd: -22, hF: [-10, -58], fF: [28, -2], fB: [-30, 0], sa: -126, sg: 66, sb: 22, sbw: 1, glow: 1 },
  scXSlam: { hip: [18, -52], ln: 36, hd: 6, hF: [54, 22], fF: [62, 0], fB: [-48, 0], sa: 40, sg: 66, sb: 22, sbw: 1, glow: 1 },
}));

Object.assign(MOVES.scrap, {
  // inverter os polos: quase sem preparo; o impacto é a própria mudança de polaridade
  SN: {
    name: 'Inverter os Polos', s: 3, a: 2, r: 16, special: true, cd: 24,
    anim: [[0, 'ready'], [2, 'scFlipW', 'o'], [3, { p: 'scFlipHit', gh: 0.8 }, 'snap'], [8, 'scFlipHit'], [21, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 3) { scFlip(M, F, O); F.connected = true; } },
    cancel: ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB', 'H', 'HF', 'HU', 'HD', 'HB', 'X'], cw: [5, 20],
  },
  // disparo de trilho: com órbita, tiro reto perfurante; sem órbita, arrancada curta com o ímã
  SF: {
    name: 'Disparo de Trilho', s: 11, a: 5, r: 22, special: true,
    anim: [[0, 'ready'], [6, { p: 'scRailW', gh: 0.2 }, 'o'], [11, { p: 'scLunge', gh: 0.9 }, 'snap'], [16, 'scLunge'], [24, { p: 'scJabEnd', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [10, 760], [15, 300], [19, 0]],
    hits: [{ f: 11, n: 5, seg: SC_LINE, pad: 22, dmg: 62, stun: 26, bstun: 15, kb: [520, -100], wb: true, stop: 8, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil', big: 1, g: 20, chip: 4 }],
    script(M, F, O, f) {
      // com munição, é outro golpe: o tiro
      if (f === 1 && scOrbit(M, F).length) startMove(M, F, 'SFR', 0);
    },
    ev: [[3, 'scCharge']],
    cancel: ['X'], cw: [11, 28], whiffCancel: false,
  },
  // o tiro: gasta uma peça da órbita, planta os pés e o recuo a empurra para trás
  SFR: {
    name: 'Disparo de Trilho', s: 11, a: 5, r: 22, special: true, hidden: true,
    anim: [[0, 'ready'], [6, { p: 'scRailW', gh: 0.2 }, 'o'], [11, { p: 'scRailFire', gh: 0.8 }, 'snap'], [16, 'scRailFire'], [24, { p: 'scRailW', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, -320], [16, -80], [18, 0]],
    script(M, F, O, f) {
      if (f === 1) { const orb = scOrbit(M, F); if (orb.length) killProj(M, orb[0], 'rail'); emit(M, 'scRailCharge', F, {}); }
      if (f === 11) { spawnProjectile(M, F, O, 'scrapRail', {}); F.connected = true; emit(M, 'scRailFire', F, { px: F.x + F.face * 150, py: F.y - 108 }); }
    },
    ev: [[3, 'scCharge']],
    cancel: ['X'], cw: [11, 28],
  },
  // chuva de sucata: rodopia o ímã e espalha 3 peças em arco pelo palco
  SD: {
    name: 'Chuva de Sucata', s: 14, a: 6, r: 20, special: true,
    anim: [[0, 'ready'], [6, { p: 'scRainW', gh: 0.2 }, 'o'], [11, { p: 'scRainMid', gh: 0.7 }, 'sine'], [15, { p: 'scRainEnd', gh: 0.9 }, 'snap'], [21, 'scRainEnd'], [40, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 15) return;
      const lim = ARENA.half - 30;
      SC_RAIN_X.forEach((d, i) => {
        const x1 = clamp(F.x + F.face * d, -lim, lim), T = 0.62 + i * 0.1, vy = -(1900 * T * 0.5);
        scNewPiece(M, F, O, F.x + F.face * 40, F.y - 150, (x1 - (F.x + F.face * 40)) / T, vy, 'arc');
      });
      F.connected = true;
      emit(M, 'scRain', F, { px: F.x + F.face * 40, py: F.y - 150 });
    },
    ev: [[6, 'scWhoosh'], [11, 'scWhoosh']],
    cancel: ['X'], cw: [16, 34], whiffCancel: false,
  },
  // ponte de ferro, em ATRAI: invulnerável na subida; quem está no ar é puxado para baixo e quica no chão
  SU: {
    name: 'Ponte de Ferro', s: 7, a: 8, r: 22, special: true, inv: [1, 8],
    anim: [[0, 'ready'], [3, { p: 'scBridgeW', gh: 0.2 }, 'o'], [7, { p: 'scBridgeUp', gh: 0.9 }, 'snap'], [14, 'scBridgeUp'], [20, { p: 'scBridgeDown', gh: 0.8 }, 'snap'], [26, 'scBridgeDown'], [37, 'ready', 'sine']],
    hits: [{ f: 7, n: 8, seg: [SC_LINE, ['hF', 'tip']], pad: 34, dmg: 62, stun: 30, bstun: 14, kb: [40, -520], akb: [0, 1300], gb: true, stop: 8, h: 'high', fx: 'scPull', sfx: 'scPull', big: 1, g: 14, onHit(M, A, D) { if (D.y < -60) { D.scPullT = 8; } } }],
    script(M, F, O, f) {
      // em REPELE, é outro golpe: o foguete
      if (f === 1 && scPol(F) < 0) startMove(M, F, 'SUR', 0);
    },
    ev: [[3, 'scSparkFloor'], [7, 'scBridgeFx']],
    cancel: ['X'], cw: [7, 30],
  },
  // ponte de ferro, em REPELE: o polo empurra o chão e ela sobe como foguete, batendo em quem estiver no caminho
  SUR: {
    name: 'Ponte de Ferro', s: 6, a: 10, r: 18, special: true, inv: [1, 9], landEnds: true, landLag: 12, hidden: true,
    anim: [[0, 'scRocketW'], [4, { p: 'scRocketW', gh: 0.4 }], [6, { p: 'scRocket', gh: 1 }, 'snap'], [13, { p: 'scRocketHit', gh: 0.9 }, 'o'], [18, 'scRocketHit'], [34, 'scFall', 'sine']],
    impulse: [[6, -1560, 80]],
    hits: [{ f: 6, n: 10, seg: [['hip', 'neck', 'head'], ['hF', 'tip']], pad: 30, dmg: 64, stun: 30, bstun: 14, kb: [80, -1040], akb: [80, -1040], stop: 7, h: 'high', fx: 'scRepel', sfx: 'scRepel', big: 1, g: 14 }],
    ev: [[6, 'scRocketFx']],
    cancel: ['JL', 'JK', 'JH', 'JSD', 'X'], cw: [8, 26],
  },
  // escudo de polo, em ATRAI: abre a ferradura à frente e o que voa vira órbita (recarga)
  SB: {
    name: 'Escudo de Polo', s: 3, a: 18, r: 16, special: true, cd: 150,
    anim: [[0, 'ready'], [3, { p: 'scShield', gh: 0.5 }, 'o'], [21, 'scShield'], [37, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f === 1 && scPol(F) < 0) { startMove(M, F, 'SBR', 0); return; }
      if (f < 3 || f > 21) return;
      const box = worldBox(F, [-10, -210, 200, 210]);
      for (const Q of M.projectiles) {
        if (Q.dead || Q.hold || Q.owner === F.slot) continue;
        const d = PROJ[Q.type];
        if (d.solid || d.noClash || (d.active && !d.active(Q))) continue;
        if (!overlapBox(box, projBox(Q))) continue;
        killProj(M, Q, 'blocked');
        emit(M, 'scAbsorb', F, { px: Q.x, py: Q.y, kind: Q.id % 4 });
        const P = scNewPiece(M, F, O, Q.x, Q.y, 0, 0, 'pop');
        if (scOrbit(M, F).length < SC_ORBIT_MAX) scSetPiece(P, 'home');
        F.connected = true;
      }
    },
    ev: [[3, 'scShieldFx']],
    cancel: ['SF', 'L1', 'LF', 'K', 'KF', 'H', 'HF', 'X'], cw: [8, 30],
  },
  // escudo de polo, em REPELE: rebate o que voa com mais força
  SBR: {
    name: 'Escudo de Polo', s: 3, a: 18, r: 16, special: true, hidden: true,
    reflect: [3, 21], reflectBox: [-10, -210, 210, 210],
    anim: [[0, 'scShieldW'], [3, { p: 'scShield', gh: 0.5 }, 'o'], [21, 'scShield'], [37, 'ready', 'sine']],
    ev: [[3, 'scShieldFx']],
    cancel: ['SF', 'L1', 'LF', 'K', 'KF', 'H', 'HF', 'X'], cw: [8, 30],
  },

  // ---------- no ar ----------
  // placa arremessada: gasta uma peça da órbita; sem órbita, é um parafuso fraco
  JS: {
    name: 'Placa Arremessada', s: 8, a: 4, r: 16, air: true, special: true, landLag: 7,
    anim: [[0, 'scFall'], [5, 'scThrowW', 'o'], [8, { p: 'scThrow', gh: 0.8 }, 'snap'], [12, 'scThrow'], [28, 'scFall', 'sine']],
    impulse: [[8, -180]],
    script(M, F, O, f) {
      if (f !== 8) return;
      const orb = scOrbit(M, F);
      if (orb.length) { killProj(M, orb[0], 'plate'); spawnProjectile(M, F, O, 'scrapPlate', {}); } else spawnProjectile(M, F, O, 'scrapBolt', {});
      F.connected = true;
    },
    ev: [[5, 'scWhoosh']],
    cancel: ['JSD'], cw: [8, 22], whiffCancel: true,
  },
  // queda de bigorna: mergulha pesada (em ATRAI, indo até o alvo); no impacto a sucata do chão salta
  JSD: {
    name: 'Queda de Bigorna', s: 8, a: 24, r: 8, air: true, special: true, landEnds: true, landLag: 11, hitBounce: [180, 720],
    anim: [[0, 'scFall'], [5, 'scAnvilW', 'o'], [8, { p: 'scAnvil', gh: 1 }, 'snap'], [32, { p: 'scAnvil', gh: 0.8 }], [40, 'scFall', 'sine']],
    impulse: [[8, 1620, 120]],
    hits: [{ f: 8, n: 24, seg: [SC_LINE, ['hip', 'neck']], pad: 26, dmg: 66, stun: 26, bstun: 14, kb: [140, -420], akb: [120, 900], gb: true, stop: 8, h: 'high', fx: 'scHitBig', sfx: 'scAnvil', big: 1, g: 22 }],
    script(M, F, O, f) {
      if (f === 8 && scPol(F) > 0) F.vx = clamp((O.x - F.x) * 2.6, -640, 640);
    },
    ev: [[5, 'scCharge']],
    onLand(M, F) {
      emit(M, 'scAnvilLand', F, { px: F.x });
      for (const P of scPieces(M, F)) if (P.sc === 'ground' && Math.abs(P.x - F.x) < 340) { scSetPiece(P, 'mine'); P.vy = -520; P.vx = sgn(P.x - F.x) * 60; }
    },
  },

  // ---------- supremo: Ferro-Velho ----------
  X: {
    name: 'Ferro-Velho', super: true, special: true, freeze: 44, s: 48, a: 5, r: 30,
    anim: [[0, 'ready'], [14, { p: 'scXW', gh: 0.2 }, 'o'], [40, { p: 'scXW', hip: [-20, -74], gh: 0.4 }, 'sine'], [48, { p: 'scXStrike', gh: 1 }, 'snap'], [53, 'scXStrike'], [66, { p: 'scJabEnd', gh: 0 }, 'o'], [83, 'ready', 'sine']],
    vel: [[0, 0], [44, 0], [46, 520], [50, 0]],
    hits: [{ f: 48, n: 5, seg: SC_LINE, pad: 30, dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'scHitHuge', sfx: 'scAnvil', chip: 30, g: 60, big: 2, cine: 'junkyard', noMag: true }],
    ev: [[3, 'scXCharge'], [48, 'scSlamFx']],
  },
});

CHAR_DEFS.scrap.anims['cine.junkyard'] = {
  k: [
    [0, { p: 'scXStrike', glow: 1 }], [10, { p: 'scXCall', glow: 1 }, 'o'], [44, { p: 'scXCall', hd: -24 }, 'sine'],
    // segura a bola subindo, e o peso da prensa puxa o corpo
    [62, { p: 'scXStrain' }, 'o'], [80, { p: 'scXStrain', hip: [-6, -56] }, 'sine'], [96, { p: 'scXStrain', hip: [-14, -60] }, 'sine'], [112, { p: 'scXStrain', hip: [-6, -56] }, 'sine'], [126, { p: 'scXStrain', hip: [-14, -60] }, 'sine'],
    // ergue e crava: é a inversão
    [136, { p: 'scXSlamUp', gh: 0.5 }, 'o'], [148, { p: 'scXSlamUp', hd: -28 }, 'sine'], [154, { p: 'scXSlam', gh: 1 }, 'snap'], [172, { p: 'scXSlam', gh: 0.2 }], [190, { p: 'scLand', gh: 0, glow: 0.4 }, 'sine'], [206, { p: 'ready', glow: 0 }, 'sine'],
  ],
  blend: 2,
};

// a vítima é erguida, prensada numa bola de sucata que aperta quatro vezes e, na inversão, voa com a explosão
const SC_X_BONUS = 12;    // dano por peça que estava no palco
CINE.junkyard = {
  len: 206, aAnim: 'cine.junkyard',
  vAnim: [[0, 'cineHit'], [14, 'scStuck'], [154, 'cineSpin']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 240, lim - 240), vx = ax + f * 250;
    // a sucata do palco inteira entra na prensa: mais peças, mais dano e mais metal na tela
    const n = scPieces(M, A).length;
    if (n) { D.hp = Math.max(1, D.hp - SC_X_BONUS * n); D.comboDmg += SC_X_BONUS * n; }
    emit(M, 'cinefx', A, { name: 'scXGather', o: { n }, target: D.slot, f: 0 });
    return {
      a: [[0, A.x, 0], [10, ax, 0], [206, ax, 0]],
      v: [[0, D.x, D.y], [12, vx, -40, 'o'], [44, vx, -230, 'sine'],
        [60, vx, -240], [66, vx - f * 6, -214, 'o'], [80, vx + f * 6, -252, 'sine'], [96, vx - f * 6, -216, 'o'], [112, vx + f * 6, -250, 'sine'], [126, vx, -232, 'o'], [150, vx, -276, 'sine'], [154, vx, -260], [206, vx, -260]],
    };
  },
  events: [
    [2, 'scXCall'],
    [18, 'scXLift'],
    [60, 'dmg', { dmg: 44, fx: 'scCrush', sfx: 'scCompress', big: 1 }], [60, 'scXCrush'],
    [80, 'dmg', { dmg: 44, fx: 'scCrush', sfx: 'scCompress', big: 1 }], [80, 'scXCrush'],
    [100, 'dmg', { dmg: 48, fx: 'scCrush', sfx: 'scCompress', big: 1 }], [100, 'scXCrush'],
    [120, 'dmg', { dmg: 54, fx: 'scCrush', sfx: 'scCompress', big: 2 }], [120, 'scXCrush'],
    [136, 'scXTension'], [154, 'scXBlast'],
  ],
  final: { f: 154, hit: { dmg: 90, stun: 44, kb: [900, -640], wb: true, stop: 18, h: 'mid', fx: 'scHitHuge', sfx: 'scAnvil', big: 2 } },
  cam: [[0, 'victim', 1.15], [14, 'mid', 0.92], [44, 'mid', 0.84], [120, 'mid', 0.9], [136, 'mid', 0.82], [150, 'mid', 0.86], [156, 'mid', 0.96], [176, 'mid', 1.0]],
};
