// Monge Exorcista — MECÂNICA DE ASSINATURA: O RITO EM TRÊS TEMPOS. Tudo é estado da simulação (determinístico).
//  1. SELAR: talismãs, rosário, pilar e os tapas dos combos deixam o oponente sem especiais nem supremo (`seal`, F.sealT).
//  2. EXPULSAR: um golpe com `expel` em quem está selado arranca a alma do corpo: ela fica solta no palco (projétil
//     exSpirit). Enquanto está fora, o selo não acaba e o monge bate mais forte. Em quem não está selado, o mesmo golpe
//     só sela (nunca é desperdiçado).
//  3. APRISIONAR ou RECUPERAR: é uma disputa. Se o dono da alma encostar nela, ela volta e leva o selo embora. Ela
//     procura o dono sozinha, devagar no começo. Se um talismã, o rosário, o pilar, a barreira ou o círculo a pegarem
//     primeiro, ela fica presa numa argola do shakujō: golpe sem bloqueio, novo selo e medidor roubado.
// As ARGOLAS (F.exRing, até 3) são o que o monge ganha: o próximo especial gasta uma e sai reforçado (três talismãs,
// rosário longo e selando mais, um segundo pilar sobre o oponente, barreira que sempre sela, círculo que expulsa sem
// precisar de selo); o supremo queima todas (dano por argola).
'use strict';

const EX_EXPEL_SEAL = 150;     // golpe de expulsar em quem não está selado: só sela
const EX_SPIRIT_LIFE = 480;    // quadros até a alma voltar de qualquer jeito
const EX_SPIRIT_ARM = 24;      // quadros em que ela ainda está saindo do corpo: ninguém a pega
const EX_SPIRIT_HOVER = -168;  // altura em que ela flutua
const EX_SPIRIT_BOB = 14;      // balanço da flutuação
const EX_SPIRIT_BOB_W = 0.07;
const EX_SPIRIT_DRAG = 0.92;   // o empurrão da saída morre aos poucos
const EX_SPIRIT_RISE = 0.06;   // quanto ela corrige a altura por quadro
const EX_SPIRIT_SEEK = 70;     // velocidade (u/s) com que ela procura o dono
const EX_SPIRIT_SEEK_LATE = 240;
const EX_SPIRIT_LATE = 300;    // a partir daqui ela volta depressa
const EX_SPIRIT_THROW = [420, -560]; // saída: para o lado do monge e para o alto
const EX_SPIRIT_BOX = [52, 62];      // meia largura e meia altura
const EX_SPIRIT_TOUCH = [70, 132];   // distância em que o dono a recupera (x e y, do meio do corpo)
const EX_CHEST_Y = 100;        // altura do meio do corpo, medida do chão
const EX_EXPEL_CD = 240;       // depois que a alma volta ou é presa, um tempo sem expulsar de novo
const EX_SOUL_MULT = 1.1;     // golpes em quem está sem alma
const EX_CAPTURE_DMG = 52;     // dano ao aprisionar (sem bloqueio nem escalonamento)
const EX_CAPTURE_SEAL = 180;
const EX_CAPTURE_METER = 20;   // medidor arrancado do oponente
const EX_CAPTURE_STUN = 16;    // quem estava livre só estremece
const EX_RING_MAX = 3;
const EX_DENY_GAP = 18;        // o aviso de "selado" não repete antes disso
const EX_FAR_PILLAR_WARN = 14; // o segundo pilar avisa antes de subir
const EX_BOOST_SEAL = 180;     // especial reforçado que sela
// o que pega a alma: projéteis do monge (os golpes usam o campo exCatch: [f0, f1, caixa])
const EX_CATCHERS = new Set(['ofuda', 'ofudaSide', 'ofudaAir', 'ofudaRain', 'rosary', 'exFarPillar']);
// quem está apanhando ou caído não recupera a alma (quem apanha não anda até ela)
const EX_NO_TOUCH = new Set(['hitstun', 'juggle', 'down', 'getup', 'ko', 'koDown', 'cineVictim', 'cine', 'frozen', 'gbreak']);
// especiais que gastam uma argola (o supremo queima todas à parte)
const EX_BOOSTABLE = new Set(['SN', 'SF', 'SU', 'SD', 'SB', 'JS', 'JSD']);

// a alma do oponente de F, se estiver solta
function exSpiritOf(M, F) {
  return M.projectiles.find(P => !P.dead && P.owner === F.slot && P.type === 'exSpirit') || null;
}
const exBoosted = (F, id) => F.exBoost === id && F.mv === id;
const exRings = F => F.exRing || 0;

// o golpe `expel` acertou: arranca a alma ou, sem selo (ou com a alma já fora, ou em recarga), só sela
function exExpel(M, A, D, p) {
  if (D.koed || M.cine) return;
  if (D.sealT <= 0 || (A.exCd || 0) > 0 || exSpiritOf(M, A)) {
    if (D.sealT < EX_EXPEL_SEAL) { D.sealT = EX_EXPEL_SEAL; emit(M, 'seal', D, { t: EX_EXPEL_SEAL, by: A.slot }); }
    return;
  }
  const side = sgn(A.x - D.x) || A.face;
  spawnProjectile(M, A, D, 'exSpirit', { px: p[0], py: p[1], side });
  emit(M, 'exExpel', A, { target: D.slot, px: p[0], py: p[1], side });
}

// a alma voltou para o corpo: leva o selo embora
function exReturn(M, P, A, D, why) {
  D.sealT = 0;
  A.exCd = EX_EXPEL_CD;
  emit(M, 'exBack', D, { px: P.x, py: P.y, why });
  killProj(M, P, 'back');
}

// a alma foi pega: vira uma argola do shakujō, e o oponente sente na hora
function exCapture(M, P, A, D) {
  A.exRing = Math.min(EX_RING_MAX, exRings(A) + 1);
  A.exCd = EX_EXPEL_CD;
  A.meter = Math.min(100, A.meter + EX_CAPTURE_METER / 2);
  D.meter = Math.max(0, D.meter - EX_CAPTURE_METER);
  emit(M, 'exCapture', A, { target: D.slot, px: P.x, py: P.y, rings: A.exRing });
  killProj(M, P, 'caught');
  spawnProjectile(M, A, D, 'exSoulStrike', {});
}

// a alma é uma entidade do palco: não acerta ninguém, não colide e não pode ser rebatida
PROJ.exSpirit = {
  life: EX_SPIRIT_LIFE, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 0, stun: 0, bstun: 0, kb: [0, 0], stop: 0 },
  active() { return false; },
  init(M, P, F, O, o) {
    P.x = o.px; P.y = o.py;
    P.vx = (o.side || F.face) * EX_SPIRIT_THROW[0]; P.vy = EX_SPIRIT_THROW[1];
  },
  box(P) { return [P.x - EX_SPIRIT_BOX[0], P.y - EX_SPIRIT_BOX[1], EX_SPIRIT_BOX[0] * 2, EX_SPIRIT_BOX[1] * 2]; },
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    if (D.koed) { killProj(M, P, 'ko'); return; }
    D.sealT = Math.max(D.sealT, 2); // o selo não acaba enquanto a alma estiver fora
    P.vx *= EX_SPIRIT_DRAG; P.vy *= EX_SPIRIT_DRAG;
    const seek = P.t < EX_SPIRIT_ARM ? 0 : P.t > EX_SPIRIT_LATE ? EX_SPIRIT_SEEK_LATE : EX_SPIRIT_SEEK;
    const dx = D.x - P.x, lim = ARENA.half - ARENA.wallPad;
    P.x = clamp(P.x + P.vx * DT + clamp(dx, -seek * DT, seek * DT), -lim, lim);
    P.y += P.vy * DT + (EX_SPIRIT_HOVER + Math.sin(P.t * EX_SPIRIT_BOB_W) * EX_SPIRIT_BOB - P.y) * EX_SPIRIT_RISE;
    P.face = sgn(dx) || P.face;
    if (P.t < EX_SPIRIT_ARM) return;
    if (exCaught(M, P, A)) { exCapture(M, P, A, D); return; }
    const touch = !EX_NO_TOUCH.has(D.st) && Math.abs(dx) < EX_SPIRIT_TOUCH[0] && Math.abs(D.y - EX_CHEST_Y - P.y) < EX_SPIRIT_TOUCH[1];
    if (touch || P.t >= EX_SPIRIT_LIFE - 1) exReturn(M, P, A, D, touch ? 'touch' : 'time');
  },
};

// algo do monge encostou na alma? (quem pegou também some, a não ser o pilar)
function exCaught(M, P, A) {
  const box = projBox(P);
  for (const Q of M.projectiles) {
    if (Q.dead || Q.owner !== P.owner || !EX_CATCHERS.has(Q.type)) continue;
    if (PROJ[Q.type].active && !PROJ[Q.type].active(Q)) continue;
    if (!overlapBox(box, projBox(Q))) continue;
    if (Q.type !== 'exFarPillar') killProj(M, Q, 'caught');
    return true;
  }
  const mv = moveOf(A);
  if (A.st !== 'attack' || !mv || !mv.exCatch) return false;
  const [f0, f1, b] = mv.exCatch;
  return A.mf >= f0 && A.mf <= f1 && !!overlapBox(box, worldBox(A, b));
}

// o golpe de quem prendeu a alma: entra no primeiro quadro possível, não se bloqueia e respeita o voo do oponente
function exSoulHit(A, D) {
  const dir = sgn(D.x - A.x) || A.face, wt = statsOf(D).weight || 1;
  const left = D.st === 'hitstun' || D.st === 'juggle' ? Math.max(0, D.stunT - D.sf) : 0;
  const airborne = D.y < -2 || D.st === 'juggle';
  const kb = [D.vx * dir * wt, airborne ? D.vy * Math.sqrt(wt) : 0];
  return Object.assign({}, HIT_DEFAULTS, {
    idx: 0, dmg: EX_CAPTURE_DMG, stun: Math.max(left + 2, EX_CAPTURE_STUN), bstun: 0, kb, akb: kb, stop: 9, h: 'mid',
    fx: 'exSoul', sfx: 'exCaught', big: 1, noScale: true, jp: 0, unblock: true, chip: 0, g: 0, seal: EX_CAPTURE_SEAL,
  });
}
PROJ.exSoulStrike = {
  life: 90, hits: 1, rehit: 1, noClash: true, noReflect: true,
  hit: { dmg: EX_CAPTURE_DMG, stun: EX_CAPTURE_STUN, kb: [0, 0], unblock: true, noScale: true },
  init(M, P) { PROJ.exSoulStrike.step(M, P); },
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.x = D.x; P.y = D.y - EX_CHEST_Y; P.vx = 0; P.face = sgn(D.x - A.x) || A.face;
    P.hitOverride = exSoulHit(A, D);
  },
  box(P) { return [P.x - 70, P.y - 110, 140, 220]; },
};

// segundo pilar (especial ↑ reforçado): abre sob o oponente, avisa e sobe; pega quem está no ar e a alma
PROJ.exFarPillar = {
  life: EX_FAR_PILLAR_WARN + 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 44, stun: 28, bstun: 12, kb: [40, -880], akb: [40, -880], stop: 7, h: 'mid', fx: 'holyBig', sfx: 'sealBell', chip: 5, big: 1, seal: EX_BOOST_SEAL, jp: 0 },
  init(M, P, F, O) { const lim = ARENA.half - ARENA.wallPad; P.x = clamp(O.x, -lim, lim); P.y = 0; },
  step() {},
  active(P) { return P.t >= EX_FAR_PILLAR_WARN; },
  box(P) { return [P.x - 58, -430, 116, 430]; },
};

// ---------- ganchos do lutador ----------
function exOnTick(M, F, O) {
  if (F.exCd > 0) F.exCd--;
  // o oponente tentou um especial selado: o papel avisa (o golpe já foi recusado pelo motor)
  if (O.sealT > 0 && M.frame - (F.exDenyF || -99) > EX_DENY_GAP && pressed(M, O, IN.SPECIAL, 1)) {
    F.exDenyF = M.frame;
    emit(M, 'exDeny', O, { x: O.x, y: O.y });
  }
}
function exOnStart(M, F, O, id, mv) {
  F.exBoost = null;
  if (!mv.special || mv.super || !EX_BOOSTABLE.has(id) || exRings(F) <= 0) return;
  F.exRing--;
  F.exBoost = id;
  emit(M, 'exRingSpend', F, { id, rings: F.exRing });
}
function exModHit(M, A, D, h, p, P) {
  const soulOut = !!exSpiritOf(M, A);
  const boostSeal = !P && (exBoosted(A, 'SD') || exBoosted(A, 'SB'));
  if (!soulOut && !boostSeal) return h;
  const out = Object.assign({}, h);
  if (soulOut && !h.noScale) out.dmg = Math.round(h.dmg * EX_SOUL_MULT);
  if (exBoosted(A, 'SD') && !P) out.seal = EX_BOOST_SEAL;
  if (exBoosted(A, 'SB') && !P) out.expelForce = true;
  return out;
}
function exOnContact(M, A, D, r, h, p) {
  if (r !== 'hit' || !h.expel) return;
  if (h.expelForce && D.sealT <= 0) D.sealT = 1; // o círculo reforçado não precisa de selo prévio
  exExpel(M, A, D, p);
}
// o supremo queima as argolas (dano entra na hora, como o resto da cinemática) e prende a alma que estiver solta
function exBurnRings(M, A, D, perRing) {
  const P = exSpiritOf(M, A);
  if (P) { A.exRing = Math.min(EX_RING_MAX, exRings(A) + 1); killProj(M, P, 'caught'); }
  const n = exRings(A), bonus = n * perRing;
  if (bonus > 0) { D.hp = Math.max(1, D.hp - bonus); D.comboDmg += bonus; }
  A.exRing = 0;
  A.exBurn = n;
  emit(M, 'exBurn', A, { n, bonus });
  return n;
}

Object.assign(CHAR_DEFS.exorcist, { onTick: exOnTick, onStart: exOnStart, modHit: exModHit, onContact: exOnContact });

// a IA persegue a alma solta: atira se ela estiver à frente, ou abre o círculo se estiver perto
function exAiHook(AI, M, F) {
  const P = exSpiritOf(M, F);
  if (!P || P.t < EX_SPIRIT_ARM || F.st === 'attack' || F.y < -2 || F.sealT > 0) return undefined;
  const d = P.x - F.x, near = Math.abs(d) < 220;
  if (aiRand(AI) > 0.12 + AI.cfg.aggr * 0.16) return undefined;
  if (near) return aiPress(AI, F, 'SB');
  if (Math.sign(d) === F.face) return aiPress(AI, F, 'SN');
  return undefined;
}
