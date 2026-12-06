// Constantino — a mecânica (LATIM DE BECO) e os golpes de base. Os outros: constantino-special.js (as sete palavras, ↓ e ←
// pesado, tiros, supremo, IA), -extra.js (as 13 frases e os postos), -plus.js (direções e aéreos ↓), -combos.js (sequências,
// combos fluidos e o cadastro). Regras na ficha (docs/refeitos/ficha-constantino.md); em resumo:
//  - PALAVRAS: matérias IGNIS (SN), SAL (SD), FUMUS (JS), AQUA (JSD); ordens VADE (SF), SURGE (SU), RETRO (SB). No primeiro
//    quadro ativo a palavra fica no ar 80 quadros (no ar, o prazo espera o pouso).
//  - FRASE: a ordem com uma matéria (ou VADE, para o RETRO) no ar troca o golpe no script do quadro 1 (trqDecide): cobra
//    UMA vez e só grava a recarga do que saiu. A palavra cai com golpe levado e com 10 quadros de defesa.
//  - CIGARRO (F.trqCig, F.trqLit): falar queima (8/8/10/12; ordem 12, RETRO 10; frase 18, VADE RETRO 20); 1 a cada 40 aceso.
//  - QUEM BATE, LEVA: a marca no rival (O.trqVoltaT); o 1º golpe de corpo dele que acerta ou é defendido volta.
// SIMETRIA: decisões com estado próprio; o rival é lido no projStep ou por histAt(O, 0). A marca nova e a volta são
// anotadas no combate e aplicadas no quadro seguinte (o trinco, no projStep): numa troca o resultado não depende do slot.
// O TRINCO (PROJ.trqTrinco) é a entidade sem corpo que segura o rival nos combos (sólida, x = 1e6, dono = o rival).
'use strict';

const TRQ_CIG_MAX = 100, TRQ_BURN_EVERY = 40;
const TRQ_WORD_T = 80, TRQ_FIN_WORD_T = 100, TRQ_BLOCK_DROP = 10, TRQ_LABEL_T = 45;
const TRQ_COST = { IGNIS: 8, SAL: 8, FUMUS: 10, AQUA: 12, VADE: 12, SURGE: 12, RETRO: 10 };
const TRQ_COST_FRASE = 18, TRQ_COST_VR = 20;
const TRQ_TRAGA_FRASE = 10, TRQ_TRAGA_VOLTA = 15, TRQ_TRAGA_FIN = 8;
const TRQ_MARCA_T = 150, TRQ_SB_CD = 120, TRQ_VOLTA_CAP = 60, TRQ_VOLTA_PLUS = 18, TRQ_VOLTA_ESPERA = 3;
const TRQ_MATERIA = { SN: 'IGNIS', SD: 'SAL', JS: 'FUMUS', JSD: 'AQUA' };
const TRQ_ORDEM = { SF: 'VADE', SU: 'SURGE', SB: 'RETRO' };
const TRQ_IS_MATERIA = { IGNIS: 1, SAL: 1, FUMUS: 1, AQUA: 1 };
const TRQ_FRASES = {
  IGNIS: { VADE: 'SIV', SURGE: 'SIS', RETRO: 'SIR' }, SAL: { VADE: 'SSV', SURGE: 'SSS', RETRO: 'SSR' },
  FUMUS: { VADE: 'SFV', SURGE: 'SFS', RETRO: 'SFR' }, AQUA: { VADE: 'SAV', SURGE: 'SAS', RETRO: 'SAR' }, VADE: { RETRO: 'SVR' },
};
const TRQ_FRASE_IDS = ['SIV', 'SIS', 'SIR', 'SSV', 'SSS', 'SSR', 'SFV', 'SFS', 'SFR', 'SAV', 'SAS', 'SAR', 'SVR'];
const TRQ_OFF = 1e6, TRQ_FAR = -9000;
// o golpe devolvido pela marca (montado uma vez, com todos os campos que o doHit lê; por contato só dmg, stun e h mudam)
const TRQ_VOLTA_H = Object.assign({}, HIT_DEFAULTS, { idx: 29, g: 0, kb: [360, 0], akb: [300, -300], stop: 8, bstun: 12, noScale: true, fx: 'trqVolta', sfx: 'trqVolta', big: 1, trqVolta: true });

// segmentos que batem
const TRQ_FIST_B = ['eB', 'hB'];      // a mão de trás (a que sai do bolso)
const TRQ_FIST_F = ['eF', 'hF'];      // a mão da frente (cigarro, isqueiro, punho)
const TRQ_ELBOW = ['sh', 'eF'];
const TRQ_BODY = ['hip', 'neck'];
const TRQ_SHIN = ['kF', 'fF'];
const TRQ_LEG = ['hip', 'kF', 'fF'];
const TRQ_HEEL = ['kB', 'fB'];
const TRQ_HEEL_HIP = ['hip', 'kB', 'fB'];

const trqLim = () => ARENA.half - ARENA.wallPad;
// lado de a em relação a b (+1 ou −1); no empate, fb (o sgn do motor dá +1 no zero)
const trqLado = (a, b, fb) => (a > b ? 1 : a < b ? -1 : fb);
const trqGhostBox = () => [TRQ_OFF, TRQ_FAR, 1, 1];
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const trqPast = O => histAt(O, 0) || O;
const trqBits = n => { let c = 0; for (let b = n; b; b &= b - 1) c++; return c; };
// golpe completo para projéteis com mais de um acerto (os campos que o projHit preencheria)
function trqHitDef(o) {
  const h = Object.assign({}, HIT_DEFAULTS, { idx: 0 }, o);
  if (h.g === null) h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  return h;
}

// o acerto de ligação dos combos fluidos (segura o rival: kb 0): f, n, segmento ou caixa, pad (0 na caixa), dano, stun,
// altura, efeito, som e o resto
const trqLink = (f, n, at, pad, dmg, stun, h, fx, sfx, o) => Object.assign(typeof at[0] === 'number' ? { box: at } : { seg: at, pad }, { f, n, dmg, stun, bstun: 9, kb: [0, 0], stop: 3, h, fx, sfx }, o);

// ---------- estado ----------
function trqInit(M, F) {
  if (F.trqRound === M.round) return;
  F.trqRound = M.round;
  F.trqCig = TRQ_CIG_MAX; F.trqCigT = 0; F.trqLit = 1;
  F.trqWord = ''; F.trqWordT = 0; F.trqWordAt = -1; F.trqWordFree = 0; F.trqLast = '';
  F.trqBlockT = 0; F.trqGrim = 0; F.trqXGrim = 0; F.trqLabel = ''; F.trqLabelT = 0;
  F.trqFrase = ''; F.trqCast = -1; F.trqTragaCast = -2; F.trqFinAt = -1; F.trqHoldQ = null; F.trqNoPush = 0;
  F.trqFrases = 0; F.trqVoltas = 0; F.trqHdN = 0; F.trqSemFogo = 0; F.trqVoltaPend = null;
  const O = M.fighters[1 - F.slot];
  if (O) { O.trqVoltaT = 0; O.trqVoltaQ = -1; }
}
function trqLabel(M, F, text) { F.trqLabel = text; F.trqLabelT = TRQ_LABEL_T; }
// a palavra no ar acaba (prazo, golpe levado, defesa, frase fechada)
function trqWordEnd(M, F, why) {
  if (!F.trqWord) return;
  emit(M, why === 'caiu' || why === 'defesa' ? 'trqCai' : 'trqCinza', F, { word: F.trqWord, why });
  F.trqWord = ''; F.trqWordT = 0; F.trqWordFree = 0;
}
// diz a palavra: ela fica no ar (a matéria vira a última dita, que Os Que Ficaram repetem)
function trqSay(M, F, word, t, free) {
  F.trqWord = word; F.trqWordT = t || TRQ_WORD_T; F.trqWordAt = M.frame; F.trqWordFree = free ? 1 : 0;
  if (TRQ_IS_MATERIA[word]) F.trqLast = word;
  emit(M, 'trqPalavra', F, { word, free: !!free, t: F.trqWordT });
}
function trqPay(M, F, n, word) {
  F.trqCig = Math.max(0, F.trqCig - n);
  if (F.trqCig <= 0) { F.trqLit = 0; emit(M, 'trqApaga', F, { why: 'fim' }); }
  emit(M, 'trqQueima', F, { n, word, cig: F.trqCig });
}
function trqTraga(M, F, n, why) {
  if (!F.trqLit) return;
  F.trqCig = Math.min(TRQ_CIG_MAX, F.trqCig + n);
  emit(M, 'trqTraga', F, { n, why, cig: F.trqCig });
}
const trqCanPay = (F, n) => F.trqLit && F.trqCig >= n;

// ---------- a decisão do quadro 1 (matéria, ordem, frase ou Cadê o Fogo?) ----------
function trqSemFogo(M, F) {
  F.trqSemFogo++;
  emit(M, 'trqSemFogo', F, {});
  startMove(M, F, F.y < -1 ? 'JSNF' : 'SNF', 0);
}
function trqDecide(M, F, id) {
  trqInit(M, F);
  const mat = TRQ_MATERIA[id];
  if (mat) {
    if (!trqCanPay(F, TRQ_COST[mat])) { trqSemFogo(M, F); return; }
    trqPay(M, F, TRQ_COST[mat], mat);
    return;
  }
  const ord = TRQ_ORDEM[id];
  if (!ord) return;
  const prev = F.trqWordT > 0 ? F.trqWord : '', pid = prev && TRQ_FRASES[prev] ? TRQ_FRASES[prev][ord] : null;
  const close = pid === 'SVR' ? TRQ_COST_VR : TRQ_COST_FRASE;
  if (pid && !(F.cd[pid] > 0) && trqCanPay(F, close)) {
    trqPay(M, F, close, ord);
    F.trqFrase = pid; F.trqCast = M.frame; F.trqFrases++;
    emit(M, 'trqFrase', F, { id: pid, a: prev, b: ord, name: charOf(F).moves[pid].name });
    F.trqWord = ''; F.trqWordT = 0; F.trqWordFree = 0;
    startMove(M, F, pid, 0);
    return;
  }
  if (!trqCanPay(F, TRQ_COST[ord])) { trqSemFogo(M, F); return; }
  trqPay(M, F, TRQ_COST[ord], ord);
  F.trqCast = M.frame;
  if (id === 'SB') F.cd.SB = TRQ_SB_CD;
}
// script comum das sete palavras: decide no quadro 1 e põe a palavra no ar no primeiro quadro ativo
function trqWordScript(M, F, O, f) {
  const id = F.mv;
  if (f === 1) { trqDecide(M, F, id); return; }
  const mv = moveOf(F);
  if (mv && f === mv.s && F.mv === id) trqSay(M, F, TRQ_MATERIA[id] || TRQ_ORDEM[id]);
}

// ---------- ganchos ----------
function trqOnTick(M, F, O) {
  trqInit(M, F);
  if (M.cine) return;
  // o trinco (sem corpo) existe o round inteiro, no começo da lista: no projStep ele segura o rival dos combos
  if (!M.projectiles.some(P => !P.dead && P.type === 'trqTrinco' && P.trq === F.slot)) {
    const P = spawnProjectile(M, F, O, 'trqTrinco', {});
    M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
  }
  if (F.trqLabelT > 0 && --F.trqLabelT === 0) F.trqLabel = '';
  if (O && O.trqVoltaT > 0 && --O.trqVoltaT === 0) emit(M, 'trqMarcaFim', F, { target: O.slot });
  if (O && O.trqVoltaQ >= 0 && O.trqVoltaQ < M.frame) { O.trqVoltaT = TRQ_MARCA_T; O.trqVoltaQ = -1; }
  if (M.phase !== 'fight') return;
  // aceso, o cigarro queima sozinho
  if (F.trqLit && F.trqCig > 0 && ++F.trqCigT >= TRQ_BURN_EVERY) {
    F.trqCigT = 0; F.trqCig--;
    if (F.trqCig <= 0) { F.trqLit = 0; emit(M, 'trqApaga', F, { why: 'fim' }); }
  }
  // a palavra no ar: no ar o prazo espera o pouso; segurar defesa 10 quadros a apaga
  if (F.trqWordT > 0 && F.y >= -1 && --F.trqWordT === 0) trqWordEnd(M, F, 'prazo');
  F.trqBlockT = held(F, IN.BLOCK) ? F.trqBlockT + 1 : 0;
  if (F.trqBlockT === TRQ_BLOCK_DROP && F.trqWord) trqWordEnd(M, F, 'defesa');
}
function trqCanStart(M, F) { trqInit(M, F); return true; }
function trqOnStart(M, F) { trqInit(M, F); }
// o atacante: marca, frase que acerta (tragada e recibo), fecho do combo fluido
function trqOnContact(M, A, D, r, h, p, P) {
  if (h.trqVolta || h.cine) return;
  trqInit(M, A);
  if ((r === 'hit' || r === 'block') && h.trqMarca) {
    // a marca nova fica pendente e só vale do quadro seguinte (o onTick a liga, antes do combate nas duas ordens): numa troca
    // (os dois acertam no mesmo quadro) a ordem do combate decidiria se volta ou não, e o slot 0 e o 1 dariam diferente
    D.trqVoltaQ = M.frame;
    emit(M, 'trqMarca', A, { target: D.slot, px: D.x, py: D.y - 120, r });
  }
  if (r !== 'hit') return;
  if (h.trqAnim && D.hp > 0 && (D.st === 'hitstun' || D.st === 'juggle')) playAnim(D, h.trqAnim);
  const fid = h.trqFrase;
  if (fid) {
    const cast = P ? P.trqCast : A.trqCast;
    if (A.trqTragaCast !== cast) {
      A.trqTragaCast = cast;
      const bit = 1 << TRQ_FRASE_IDS.indexOf(fid);
      A.trqGrim |= bit;
      trqTraga(M, A, TRQ_TRAGA_FRASE, 'frase');
      trqLabel(M, A, charOf(A).moves[fid].name.toUpperCase());
      emit(M, 'trqRecibo', A, { id: fid, name: charOf(A).moves[fid].name, target: D.slot });
    }
  }
  if (!P && (h.big || 0) >= 2 && A.mv && FIN_IDS.has(A.mv)) A.trqFinAt = A.mvAt;
}
// o defensor (o Constantino): a palavra cai da boca; e QUEM BATE, LEVA
function trqOnDefend(M, D, A, r, hit, p, P) {
  if (hit.trqVolta || hit.cine) return;
  trqInit(M, D);
  if (r === 'hit' && D.trqWord) trqWordEnd(M, D, 'caiu');
  if (P || (r !== 'hit' && r !== 'block') || !(A.trqVoltaT > 0)) return;
  // só ANOTA (consome a marca agora, sem olhar a vida no meio do combate) e o trinco decide e devolve no projStep do quadro
  // seguinte, depois dos dois lutadores: numa troca o atordoamento do segundo acerto sobrescreve o do primeiro e a ordem do
  // combate muda com o slot
  D.trqVoltaPend = { at: M.frame, t: A.trqVoltaT, dmg: Math.min(hit.dmg || 0, TRQ_VOLTA_CAP) + TRQ_VOLTA_PLUS, stun: Math.max(hit.stun || 0, 24), h: hit.h || 'mid', r };
  A.trqVoltaT = 0;
}
// QUEM BATE, LEVA: o golpe anotado volta no rival (chamado pelo trinco, com o rival vivo e acertável)
function trqVoltaApply(M, F, O, vp) {
  const h = Object.assign({}, TRQ_VOLTA_H, { dmg: vp.dmg, stun: vp.stun, h: vp.h });
  F.trqVoltas++;
  emit(M, 'trqVolta', F, { target: O.slot, px: O.x, py: O.y - 100, dmg: h.dmg, r: vp.r });
  trqTraga(M, F, TRQ_TRAGA_VOLTA, 'volta');
  trqLabel(M, F, 'QUEM BATE, LEVA');
  applyContact(M, F, O, h, [O.x, O.y - 100], null);
}
function trqAfterState(M, F) {
  if (F.trqRound !== M.round) return;
  if (M.phase === 'fight' && F.hp > 0) return;
  if (F.trqWord) { F.trqWord = ''; F.trqWordT = 0; }
}
Object.assign(TRQ_DEF, { onTick: trqOnTick, canStart: trqCanStart, onStart: trqOnStart, onContact: trqOnContact, onDefend: trqOnDefend, afterState: trqAfterState });

// ---------- o trinco: segura o rival nos combos fluidos ----------
// O roteiro do golpe só PEDE (F.trqHoldQ); quem segura é o trinco, no projStep, depois dos dois lutadores: o rival já deu
// o passo dele nas duas ordens quando é preso, e o próximo passo sai do mesmo lugar e da mesma velocidade.
const TRQ_PRESO = new Set(['hitstun', 'juggle']);
const trqCanHold = F => !!(F.hitMask & 1) && F.connected && F.confirmed;
function trqHoldReq(M, F, o) { F.trqHoldQ = Object.assign({ at: M.frame }, o); }
// leva o rival preso até (x, y), com a fração k por quadro
function trqHoldAt(M, F, x, y, k, anim, end) { trqHoldReq(M, F, { x, y, k, anim, end: end ? 1 : 0 }); }
// segura o rival onde está enquanto o roteiro trabalha
function trqPin(M, F, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !trqCanHold(F)) return false;
  trqHoldReq(M, F, { pin: 1, anim, end: f === f1 ? 1 : 0 });
  return true;
}
function trqTrincoStep(M, P) {
  const F = M.fighters[P.trq], O = M.fighters[1 - P.trq], q = F.trqHoldQ;
  if (F.trqRound !== M.round) { killProj(M, P, 'round'); return; }
  const vp = F.trqVoltaPend;
  // a volta anotada: rival invulnerável espera até 3 quadros; depois disso a marca volta para ele (fim de luta: descarta)
  if (vp && vp.at < M.frame) {
    F.trqVoltaPend = null;
    if (O.hp <= 0 || M.phase !== 'fight') { /* descarta */ } else if (!isInvulnerable(O)) trqVoltaApply(M, F, O, vp);
    else if (M.frame - vp.at < TRQ_VOLTA_ESPERA) F.trqVoltaPend = vp; else O.trqVoltaT = Math.max(O.trqVoltaT || 0, vp.t);
  }
  const solta = () => { if (F.trqNoPush) { F.trqNoPush = 0; if (O.st !== 'attack') O.noPush = 0; } };
  if (!q || q.at !== M.frame) { solta(); return; }
  F.trqHoldQ = null;
  if (!TRQ_PRESO.has(O.st) || O.hp <= 0) { solta(); return; }
  let anim = q.anim;
  const lim = trqLim();
  if (q.pin) {
    if (q.push) O.x = clamp(O.x + q.push, -lim, lim);
    O.vx = 0;
    if (O.y < -2) { O.vy = 0; anim = anim === 'hitLow' || !anim ? 'airHit' : anim; }
  } else {
    O.x = lerp(O.x, clamp(q.x, -lim, lim), q.k); O.y = Math.min(-2, lerp(O.y, q.y, q.k));
    O.vx = 0; O.vy = 0; O.grav = 1;
  }
  O.noPush = q.end ? 0 : 1; F.trqNoPush = O.noPush;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
PROJ.trqTrinco = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F) { P.trq = F.slot; P.owner = 1 - F.slot; P.x = TRQ_OFF; P.y = TRQ_FAR; P.vx = 0; P.vy = 0; },
  step: trqTrincoStep,
  box: trqGhostBox,
};
// distância à frente dele até o rival; encosta até ficar a `gap` do rival
const trqGap = (F, O) => (O.x - F.x) * F.face;
function trqClose(F, O, gap, k) {
  const lim = trqLim();
  F.x = clamp(lerp(F.x, O.x - F.face * gap, k), -lim, lim);
  F.vx = 0;
}

// ---------- poses de base (briga de bar: suja e torta) ----------
Object.assign(TRQ_DEF.poses, trqPoses({
  // Jab de Bolso: a mão de trás sai do bolso já fechada e vai na cara
  trqJabW: { hip: [-8, -84], ln: 10, hd: 14, hF: [18, -22], hB: [6, 40], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  trqJab: { hip: [8, -80], ln: 18, hd: 10, hF: [8, -16], hB: [58, -18], fF: [30, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -60 },
  trqJabEnd: { hip: [0, -82], ln: 14, hd: 12, hF: [14, -20], hB: [34, -8], fF: [26, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  // Cotovelo Torto: a mão do cigarro sobe junto da orelha e o cotovelo vai de lado
  trqElbW: { hip: [-8, -82], ln: 6, hd: 12, hF: [-4, -26], hB: [32, -10], fF: [24, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -90 },
  trqElb: { hip: [12, -78], ln: 22, hd: 8, hF: [4, -30], hB: [20, 4], fF: [32, 0], fB: [-24, 0], aux: 2, nk: 1, pl: 10, pa: -100 },
  trqElbEnd: { hip: [4, -80], ln: 16, hd: 12, hF: [10, -24], hB: [16, 10], fF: [28, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -80 },
  // Soco com o Isqueiro: arma o braço bem atrás (o isqueiro na mão fechada) e vai de cima, torto
  trqHayW: { hip: [-14, -82], ln: -10, hd: 10, hF: [-30, -12], hB: [20, -14], fF: [24, 0], fB: [-28, 0], aux: 3, nk: 1 },
  trqHay: { hip: [14, -76], ln: 26, hd: 10, hF: [60, -12], hB: [-8, 18], fF: [40, 0], fB: [-30, 0], aux: 3, nk: 1, glow: 0.6 },
  trqHayEnd: { hip: [8, -78], ln: 20, hd: 12, hF: [42, 2], hB: [-2, 22], fF: [38, 0], fB: [-30, 0], aux: 3, nk: 1 },
  // Ombrada de Porta: o ombro na frente, as mãos baixas, como quem arromba uma porta
  trqOmbroW: { hip: [-12, -80], ln: -4, hd: 14, hF: [10, 30], hB: [-6, 34], fF: [24, 0], fB: [-30, 0], aux: 1, nk: 7 },
  trqOmbro: { hip: [18, -76], ln: 26, hd: 18, hF: [6, 38], hB: [-10, 32], fF: [48, 0], fB: [-30, 0], aux: 1, nk: 7, turn: 0.12 },
  trqOmbroEnd: { hip: [12, -78], ln: 18, hd: 16, hF: [12, 34], hB: [-6, 34], fF: [42, 0], fB: [-30, 0], aux: 1, nk: 7 },
  // Queixo pra Cima: agacha torto e o punho sobe rente ao corpo
  trqUpW: { hip: [-6, -64], ln: 22, hd: 16, hF: [22, 30], hB: [16, -10], fF: [24, 0], fB: [-26, 0], aux: 1, nk: 1 },
  trqUp: { hip: [12, -88], ln: -12, hd: -12, hF: [36, -50], hB: [10, -16], fF: [24, 0], fB: [-24, 0], aux: 1, nk: 1 },
  trqUpEnd: { hip: [2, -86], ln: -4, hd: 0, hF: [22, -40], hB: [12, -6], fF: [24, 0], fB: [-24, 0], aux: 1, nk: 1 },
  // Pontapé de Calçada: chute de canela, sem técnica, o cigarro na mão
  trqKickW: { hip: [-6, -84], ln: 4, hd: 14, hF: [18, -22], hB: [-8, 30], fF: [24, -40], fB: [-22, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqKick: { hip: [-8, -82], ln: -10, hd: 16, hF: [16, -24], hB: [-22, 18], fF: [80, -46], fB: [-20, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqKickEnd: { hip: [-4, -82], ln: 0, hd: 14, hF: [18, -22], hB: [-14, 24], fF: [44, -20], fB: [-22, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  // Rasteira de Sapato Gasto: desce num joelho e o sapato varre rente ao chão
  trqSweepW: { hip: [-4, -60], ln: 18, hd: 16, hF: [24, 16], hB: [6, 30], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 10, pa: -40 },
  trqSweep: { hip: [0, -44], ln: 24, hd: 18, hF: [30, 30], hB: [-10, 34], fF: [88, -4], fB: [-26, 0], aux: 2, nk: 6, pl: 10, pa: -20 },
  // no ar
  trqAirSlap: { hip: [0, -90], ln: 14, hd: 8, hF: [16, -20], hB: [52, -8], fF: [18, -30], fB: [-14, -16], aux: 2, nk: 6, pl: 10, pa: -60 },
  trqAirKickW: { hip: [0, -90], ln: 6, hd: 10, hF: [18, -20], hB: [0, -28], fF: [26, -44], fB: [-14, -30], aux: 2, nk: 0, pl: 10, pa: -60 },
  trqAirKick: { hip: [0, -88], ln: -20, hd: 14, hF: [16, -22], hB: [-12, -26], fF: [78, -24], fB: [-14, -40], aux: 2, nk: 0, pl: 10, pa: -60 },
  trqAirHamW: { hip: [0, -90], ln: -14, hd: -2, hF: [8, -56], hB: [-10, -40], fF: [16, -36], fB: [-12, -22], aux: 3, nk: 0 },
  trqAirHam1: { hip: [0, -88], ln: 12, hd: 8, hF: [50, -10], hB: [-10, 12], fF: [14, -38], fB: [-12, -22], aux: 3, nk: 0, glow: 0.4 },
  trqAirHam2: { hip: [0, -88], ln: 26, hd: 12, hF: [40, 30], hB: [-8, 20], fF: [14, -38], fB: [-12, -24], aux: 3, nk: 0, glow: 0.8 },
}));

MOVES.constantino = {
  L1: {
    name: 'Jab de Bolso', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'trqJabW', 'o'], [5, { p: 'trqJab', gh: 0.3 }, 'snap'], [8, 'trqJab'], [12, 'trqJabEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 440], [5, 220], [7, 0]],
    hits: [{ f: 5, n: 3, seg: TRQ_FIST_B, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [180, 0], stop: 4, h: 'high', fx: 'trqSoco', sfx: 'trqSoco' }],
    ev: [[3, 'trqBolsoFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Cotovelo Torto', s: 6, a: 3, r: 12,
    anim: [[0, 'trqJab'], [3, 'trqElbW', 'o'], [6, { p: 'trqElb', gh: 0.4 }, 'snap'], [9, 'trqElb'], [14, 'trqElbEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TRQ_ELBOW, pad: 22, dmg: 38, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'high', fx: 'trqSoco', sfx: 'trqCotovelo' }],
    ev: [[6, 'trqCinzaFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Soco com o Isqueiro', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'trqHayW', gh: 0.2 }, 'o'], [11, { p: 'trqHayW', hip: [-16, -84] }], [13, { p: 'trqHay', gh: 0.9 }, 'snap'], [17, 'trqHay'], [27, 'trqHayEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [13, 260], [16, 0]],
    hits: [{ f: 13, n: 4, seg: TRQ_FIST_F, pad: 24, dmg: 78, stun: 24, bstun: 17, kb: [420, 0], stop: 8, h: 'mid', fx: 'trqIsqueiro', sfx: 'trqTampa', big: 1, g: 30 }],
    ev: [[6, 'trqArmaFx'], [13, 'trqTampaFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Ombrada de Porta', s: 12, a: 4, r: 22,
    anim: [[0, 'ready'], [6, 'trqOmbroW', 'o'], [10, { p: 'trqOmbroW', hip: [-14, -80] }], [12, { p: 'trqOmbro', gh: 1 }, 'snap'], [16, 'trqOmbro'], [26, 'trqOmbroEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [9, 900], [15, 320], [17, 0]],
    hits: [{ f: 12, n: 4, seg: TRQ_BODY, pad: 28, dmg: 74, stun: 24, bstun: 16, kb: [560, -60], stop: 8, h: 'mid', fx: 'trqSapato', sfx: 'trqOmbrada', big: 1 }],
    ev: [[10, 'trqPassoFx'], [12, 'trqOmbroFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  HU: {
    name: 'Queixo pra Cima', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [5, 'trqUpW', 'o'], [9, { p: 'trqUp', gh: 0.6 }, 'snap'], [14, 'trqUp'], [24, 'trqUpEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [11, 0]],
    hits: [{ f: 9, n: 5, seg: TRQ_FIST_F, pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1000], stop: 7, h: 'mid', fx: 'trqSoco', sfx: 'trqSocoForte', big: 1, jp: 0 }],
    ev: [[9, 'trqSobeFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Pontapé de Calçada', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'trqKickW', 'o'], [8, { p: 'trqKick', gh: 0.4 }, 'snap'], [11, 'trqKick'], [17, 'trqKickEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60], [10, 0]],
    hits: [{ f: 8, n: 4, seg: TRQ_SHIN, pad: 20, dmg: 50, stun: 18, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'trqSapato', sfx: 'trqChute' }],
    ev: [[8, 'trqChuteFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 19],
  },
  KD: {
    name: 'Rasteira de Sapato Gasto', s: 9, a: 4, r: 19,
    anim: [[0, 'ready'], [5, 'trqSweepW', 'o'], [9, { p: 'trqSweep', gh: 0.5 }, 'snap'], [13, 'trqSweep'], [21, 'trqSweepW', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [{ f: 9, n: 4, seg: TRQ_SHIN, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'trqSapato', sfx: 'trqRasteira' }],
    ev: [[9, 'trqRasteiraFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Tapa no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'trqFall'], [3, { p: 'trqAirKickW', hB: [8, -16] }, 'o'], [5, { p: 'trqAirSlap', gh: 0.4 }, 'snap'], [9, 'trqAirSlap'], [20, 'trqFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: TRQ_FIST_B, pad: 20, dmg: 32, stun: 18, kb: [200, -160], akb: [200, -320], stop: 4, h: 'high', fx: 'trqSoco', sfx: 'trqTapa' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Sola de Sapato', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'trqFall'], [3, 'trqAirKickW', 'o'], [6, { p: 'trqAirKick', gh: 0.6 }, 'snap'], [12, 'trqAirKick'], [23, 'trqFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: TRQ_LEG, pad: 22, dmg: 44, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'mid', fx: 'trqSapato', sfx: 'trqChute' }],
    ev: [[6, 'trqChuteFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Martelo de Isqueiro', s: 8, a: 12, r: 12, air: true, landLag: 8,
    anim: [[0, 'trqFall'], [4, 'trqAirHamW', 'o'], [8, { p: 'trqAirHam1', gh: 0.6 }, 'snap'], [12, 'trqAirHam1'], [15, { p: 'trqAirHam2', gh: 0.9 }, 'snap'], [20, 'trqAirHam2'], [32, 'trqFall', 'sine']],
    hits: [
      { f: 8, n: 4, seg: TRQ_FIST_F, pad: 24, dmg: 28, stun: 22, kb: [120, -100], akb: [120, -220], stop: 4, h: 'high', fx: 'trqIsqueiro', sfx: 'trqSoco' },
      { f: 15, n: 5, seg: TRQ_FIST_F, pad: 26, dmg: 40, stun: 22, kb: [240, -200], akb: [180, 760], gb: true, stop: 7, h: 'high', fx: 'trqIsqueiro', sfx: 'trqTampa', big: 1 },
    ],
    ev: [[4, 'trqArmaFx'], [15, 'trqTampaFx']],
  },
};
