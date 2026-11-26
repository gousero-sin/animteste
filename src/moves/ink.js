// Golpes do Mestre do Traço (dados) — base, e a MECÂNICA DE ASSINATURA: TRAÇO VIVO. Os outros golpes ficam em ink-special.js
// (especiais, ideogramas, aéreos, supremo), ink-plus.js (direções) e ink-combos.js (sequências). Tudo é estado da simulação.
//
//  - TRAÇOS NO MUNDO (F.trcStrokes, até TRC_MAX, 6 s de vida): cada golpe de pincel grava o caminho REAL da ponta da pose, quadro a
//    quadro, com o deslocamento do corpo. O que se vê desenhado é o gesto que acabou de acontecer. Tabela em TRC_TABLE.
//      一 horizontal · 丨 vertical · 丿 diagonal · 丶 ponto. Chutes não pintam (só o pisão ↓ chute, com a sola molhada, faz um 丶).
//  - TINTA MOLHADA É TERRENO: quem encosta num traço fresco fica MANCHADO (O.trcStain): anda mais devagar, com a marca preta no
//    corpo. Os ideogramas batem mais forte em quem está manchado.
//  - 一 NO AR VIRA PLATAFORMA, só para ele (onTick, sem tocar no motor): cai por cima e fica de pé. ↓ desce.
//  - FILA DE ESCRITA (F.trcQueue): os últimos 3 tipos. HUD: os três caracteres e os oito ideogramas, acesos conforme o que falta.
//  - SELO VERMELHO (SD, em ink-special.js): se a fila forma um ideograma de TRC_GLYPHS, a tinta do palco ganha vida. Se não forma,
//    sai só um borrão fraco e a fila zera.
//  - TINTA (F.trcInk, 0 a 100): pintar e carimbar gastam. SN (Molhar o Pincel) recarrega, parado e arriscado: apanhar nessa hora
//    derrama. Abaixo de TRC_DRY o pincel fica seco: traços falhados que duram menos e golpes de pincel mais fracos.
'use strict';

const TRC_H = 0, TRC_V = 1, TRC_D = 2, TRC_P = 3;
const TRC_KIND_CH = ['一', '丨', '丿', '丶'];
const TRC_MAX = 6;                 // traços no palco
const TRC_LIFE = 360;              // vida do traço molhado (6 s)
const TRC_LIFE_DRY = 190;          // vida do traço seco
const TRC_WET_END = 70;            // nos últimos quadros a tinta já secou: não mancha mais
const TRC_STAIN_T = 170;           // quadros de mancha depois de encostar
const TRC_STAIN_K = 0.72;          // velocidade de quem está manchado
const TRC_STAIN_DMG = 1.15;        // ideograma em quem está manchado
const TRC_INK_MAX = 100;
const TRC_DRY = 22;                // abaixo disto o pincel está seco
const TRC_DRY_DMG = 0.8;           // golpe de pincel seco
const TRC_REGEN = 0.026;           // a pedra pinga sozinha, devagar
const TRC_SOAK_RATE = 1.5;         // tinta por quadro molhando o pincel
const TRC_SOAK_TAP = 16;           // um toque só já traz um pouco
const TRC_SPILL = 28;              // tinta derramada se apanhar molhando
const TRC_QUEUE_T = 540;           // a fila esquece depois de 9 s sem pintar
const TRC_CAST_COST = 16;          // ideograma formado
const TRC_FIZZLE_COST = 5;         // borrão
const TRC_PLAT_H = 66;             // 一 pintado acima disto vira plataforma
const TRC_PLAT_MIN = 60;           // largura mínima da plataforma
const TRC_PLAT_PAD = 18;           // sobra nas pontas da plataforma
const TRC_PLAT_FRICTION = 2800;
const TRC_BODY_W = 26, TRC_BODY_H = 152;
const TRC_HELD_ST = new Set(['hitstun', 'juggle']);

// tabela completa dos golpes de pincel: [tipo, tinta gasta, largura do traço]. Golpes fora daqui não pintam.
// L1 e L2 batem com o cabo; os chutes são chutes. A janela do gesto é [s − 1, s + a + 6], ou `trcW` no golpe.
const TRC_TABLE = {
  L3: [TRC_P, 5, 26], LF: [TRC_H, 6, 19], LF2: [TRC_H, 6, 21], LU: [TRC_V, 6, 19], LU2: [TRC_V, 6, 20], LD: [TRC_P, 4, 26], LD2: [TRC_P, 4, 28], LB: [TRC_D, 6, 19], LB2: [TRC_D, 6, 21],
  H: [TRC_V, 10, 32], HF: [TRC_H, 10, 34], HU: [TRC_V, 10, 30], HD: [TRC_D, 10, 32], HB: [TRC_D, 10, 34],
  JL: [TRC_H, 6, 18], JLD: [TRC_P, 4, 24], JH: [TRC_D, 10, 30], JHD: [TRC_D, 8, 28],
  SU: [TRC_V, 8, 30], JS: [TRC_H, 8, 26], JSD: [TRC_V, 8, 30],
  KD: [TRC_P, 8, 24],   // a sola molhada: só sai com tinta (trcTryStroke)
};
// os combos fluidos de leve escrevem um traço na fila ao deixar a peça deles
const TRC_FIN_KIND = { LC: TRC_P, LCF: TRC_H, LCD: TRC_P, LCU: TRC_V, LCB: TRC_D };

// compêndio: fórmula de 3 traços → ideograma. A ordem acompanha o começo da escrita de verdade, quando dá
const TRC_GLYPHS = [
  { key: 'fire', ch: '火', name: 'Fogo', seq: [TRC_P, TRC_D, TRC_P] },      // 丶丿丶 fogo que sobe dos traços
  { key: 'mount', ch: '山', name: 'Montanha', seq: [TRC_V, TRC_H, TRC_V] }, // 丨一丨 parede sólida temporária
  { key: 'water', ch: '水', name: 'Água', seq: [TRC_V, TRC_D, TRC_P] },     // 丨丿丶 os traços escorrem pelo chão
  { key: 'wood', ch: '木', name: 'Raízes', seq: [TRC_H, TRC_V, TRC_D] },    // 一丨丿 raízes que prendem
  { key: 'thunder', ch: '雷', name: 'Trovão', seq: [TRC_H, TRC_P, TRC_P] }, // 一丶丶 raio do traço ao oponente
  { key: 'moon', ch: '月', name: 'Lua', seq: [TRC_D, TRC_H, TRC_H] },       // 丿一一 lâmina crescente que volta
  { key: 'gate', ch: '門', name: 'Porta', seq: [TRC_V, TRC_V, TRC_H] },     // 丨丨一 porta para o traço
  { key: 'ghost', ch: '鬼', name: 'Fantasma', seq: [TRC_D, TRC_P, TRC_D] }, // 丿丶丿 fantasma de tinta que persegue
];

const TRC_TIP = ['sh', 'hF', 'tip'];
const TRC_REACH = ['hF', 'tip'];
const TRC_BUTT = ['sh', 'hF', 'butt'];
const TRC_STAFF = ['butt', 'tip'];
const TRC_LEG = ['kF', 'fF'];
const TRC_LEG_HIP = ['hip', 'kF', 'fF'];
const TRC_HEEL = ['kB', 'fB'];
const TRC_HEEL_HIP = ['hip', 'kB', 'fB'];
const TRC_ARM = ['sh', 'eF', 'hF'];

const trcLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function trcInit(M, F, O) {
  if (F.trcRound === M.round) return;
  F.trcRound = M.round;
  F.trcStrokes = []; F.trcQueue = []; F.trcQueueT = 0; F.trcInk = TRC_INK_MAX; F.trcSid = 0;
  F.trcCur = null; F.trcCurAt = -1; F.trcDry = false; F.trcSoaking = false; F.trcPerch = 0; F.trcPrevY = 0; F.trcDropT = 0;
  F.trcCastN = 0;
  O.trcStain = 0;
}

const trcIsDry = F => F.trcInk < TRC_DRY;
const trcSpend = (F, n) => { F.trcInk = Math.max(0, F.trcInk - n); };

// ---------- os traços ----------
function trcNewStroke(F, kind, o = {}) {
  while (F.trcStrokes.length >= TRC_MAX) F.trcStrokes.shift();
  const dry = o.dry !== undefined ? o.dry : trcIsDry(F);
  const St = { id: ++F.trcSid, kind, pts: o.pts || [], t: 0, life: o.life || (dry ? TRC_LIFE_DRY : TRC_LIFE), dry, w: o.w || 22, done: !!o.done, plat: false, shape: o.shape || null, seed: F.trcSid * 37 + F.slot * 11 + 5, o: o.o || null };
  F.trcStrokes.push(St);
  return St;
}
// escreve na fila (os últimos 3 tipos) e mostra
function trcWrite(M, F, kind) {
  F.trcQueue = F.trcQueue.concat(kind).slice(-3);
  F.trcQueueT = TRC_QUEUE_T;
  const g = trcFormed(F.trcQueue);
  emit(M, 'trcWrite', F, { kind, queue: F.trcQueue.slice(), glyph: g ? g.key : null });
}
// a fila forma qual ideograma? (exatamente os 3 últimos)
function trcFormed(q) {
  if (!q || q.length < 3) return null;
  for (const g of TRC_GLYPHS) if (g.seq[0] === q[0] && g.seq[1] === q[1] && g.seq[2] === q[2]) return g;
  return null;
}
// quantos traços da fórmula a fila já tem (o maior fim da fila que é começo da fórmula): é o que acende na HUD
function trcProgress(q, g) {
  for (let k = Math.min(3, q.length); k > 0; k--) {
    let ok = true;
    for (let i = 0; i < k; i++) if (q[q.length - k + i] !== g.seq[i]) { ok = false; break; }
    if (ok) return k;
  }
  return 0;
}

// ponto de uma pose do golpe atual, em coordenadas de mundo
function trcJointWorld(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f), p = S[joint];
  return p ? [F.x + F.face * p[0], F.y + p[1]] : null;
}
// janela do gesto do golpe
function trcWindow(mv) { return mv.trcW || [Math.max(0, mv.s - 1), mv.s + mv.a + 6]; }

// fecha o traço: mede a caixa e decide se vira plataforma
function trcFinish(St) {
  St.done = true;
  if (!St.pts.length) return;
  let x0 = 1e9, x1 = -1e9, sum = 0;
  for (const p of St.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); sum += p[1]; }
  St.x0 = x0; St.x1 = x1;
  St.plat = St.kind === TRC_H && St.shape === null && -sum / St.pts.length >= TRC_PLAT_H && x1 - x0 >= TRC_PLAT_MIN;
}
function trcTryStroke(M, F, e) {
  if (F.mv === 'KD' && F.trcInk < e[1]) return null;   // sola sem tinta: só um pisão
  const dry = trcIsDry(F);
  trcSpend(F, e[1]);
  F.trcDry = dry;
  const St = trcNewStroke(F, e[0], { w: e[2], dry });
  emit(M, 'trcStroke', F, { kind: e[0], id: St.id, dry, mv: F.mv });
  trcWrite(M, F, e[0]);
  return St;
}
// grava o caminho da ponta enquanto o golpe de pincel dura
function trcBrushTick(M, F) {
  if (F.st !== 'attack' || !F.mv) {
    if (F.trcCur) { trcFinish(F.trcCur); F.trcCur = null; }
    F.trcDry = false;
    return;
  }
  const e = TRC_TABLE[F.mv], mv = moveOf(F);
  if (F.trcCurAt !== F.mvAt) {
    if (F.trcCur) { trcFinish(F.trcCur); F.trcCur = null; }
    F.trcCurAt = F.mvAt; F.trcCurDone = false; F.trcDry = false;
  }
  if (!e) return;
  const [f0, f1] = trcWindow(mv), f = F.mf;
  if (f < f0 || F.trcCurDone) return;
  if (!F.trcCur) {
    F.trcCur = trcTryStroke(M, F, e);
    if (!F.trcCur) { F.trcCurDone = true; return; }
  }
  const St = F.trcCur;
  if (f > f1) { trcFinish(St); F.trcCur = null; F.trcCurDone = true; return; }
  const p = trcJointWorld(F, f, mv.trcFoot ? 'fF' : 'tip');
  if (!p) return;
  const lim = ARENA.half + 30;
  const q = [clamp(p[0], -lim, lim), Math.min(-3, p[1])], L = St.pts[St.pts.length - 1];
  if (!L || Math.hypot(q[0] - L[0], q[1] - L[1]) > 3) St.pts.push(q);
}

// uma peça na folha, com geometria própria (arco, leque, jato, kanji...). Conta como tinta: é terreno
function trcPiece(M, F, shape, pts, o = {}) {
  const St = trcNewStroke(F, -1, { pts, shape, w: o.w || 24, life: o.life, dry: false, o: o.o || null, done: true });
  trcFinish(St);
  emit(M, 'trcPiece', F, { id: St.id, shape, px: pts[0] ? pts[0][0] : F.x, py: pts[0] ? pts[0][1] : F.y });
  return St;
}
// ponto do meio de um traço
function trcMid(St) { const p = St.pts[St.pts.length >> 1]; return p || [0, -60]; }
// o ponto do traço mais perto de x
function trcNearestPt(St, x) {
  let best = null, d = 1e9;
  for (const p of St.pts) { const k = Math.abs(p[0] - x); if (k < d) { d = k; best = p; } }
  return best;
}
// o traço mais perto de x (entre os que têm pontos)
function trcNearest(F, x, minD = 0, fromX = x) {
  let best = null, d = 1e9;
  for (const St of F.trcStrokes) {
    if (!St.pts.length) continue;
    const p = trcNearestPt(St, x);
    if (Math.abs(trcMid(St)[0] - fromX) < minD) continue;
    const k = Math.abs(p[0] - x);
    if (k < d) { d = k; best = St; }
  }
  return best;
}
const trcFresh = St => St.t < St.life - TRC_WET_END && St.pts.length > 0;

// ---------- terreno ----------
function trcTouching(F, St) {
  const pad = St.w * 0.5, x0 = F.x - TRC_BODY_W - pad, x1 = F.x + TRC_BODY_W + pad, y0 = F.y - TRC_BODY_H - pad, y1 = F.y + pad;
  for (const p of St.pts) if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) return true;
  return false;
}
function trcSoilTick(M, F, O) {
  if (O.trcStain > 0) {
    O.trcStain--;
    O.moveK = Math.min(O.moveK, TRC_STAIN_K); O.moveT = Math.max(O.moveT, 2);
  }
  if (isInvulnerable(O) || O.st === 'cineVictim') return;
  for (const St of F.trcStrokes) {
    if (!trcFresh(St) || !trcTouching(O, St)) continue;
    trcStainOn(M, F, O, TRC_STAIN_T, false);
    break;
  }
}
function trcStainOn(M, F, O, t, hit) {
  const was = O.trcStain || 0;
  O.trcStain = Math.max(was, t);
  if (was <= 0) emit(M, 'trcStained', F, { target: O.slot, hit });
}

// ---------- plataforma: um 一 no ar segura só ele ----------
function trcPlatY(St, x) {
  const P = St.pts;
  let best = P[0];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i];
    if ((a[0] <= x && x <= b[0]) || (b[0] <= x && x <= a[0])) {
      const dx = b[0] - a[0];
      return Math.abs(dx) < 1e-3 ? Math.min(a[1], b[1]) : lerp(a[1], b[1], (x - a[0]) / dx);
    }
    if (Math.abs(b[0] - x) < Math.abs(best[0] - x)) best = b;
  }
  return best[1];
}
function trcPlatAt(F, x) {
  for (const St of F.trcStrokes) {
    if (St.plat && St.done && St.t < St.life && x >= St.x0 - TRC_PLAT_PAD && x <= St.x1 + TRC_PLAT_PAD) return St;
  }
  return null;
}
function trcHoldOn(F, y) {
  const g = statsOf(F).gravity * F.grav;
  F.y = y; F.vy = -g * DT;   // a integração soma a gravidade e zera: fica parado sem tocar no motor
}
function trcPerchTick(M, F) {
  const y0 = F.trcPrevY;
  F.trcPrevY = F.y;
  if (F.trcDropT > 0) F.trcDropT--;
  if (F.trcPerch) {
    const St = F.trcStrokes.find(q => q.id === F.trcPerch && q.plat);
    const onIt = St && F.st === 'air' && F.vy >= -60 && F.x >= St.x0 - TRC_PLAT_PAD && F.x <= St.x1 + TRC_PLAT_PAD;
    if (!onIt || held(F, IN.DOWN)) {
      if (held(F, IN.DOWN)) F.trcDropT = 14;
      F.trcPerch = 0;
      if (F.anim === 'trcPerch' && F.st === 'air') playAnim(F, 'fall');
      if (St && !onIt && F.st === 'air' && F.vy >= -60) F.vy = Math.max(F.vy, 0);
      return;
    }
    const y = trcPlatY(St, F.x);
    trcHoldOn(F, y); F.trcPrevY = y;
    F.jumps = Math.min(F.jumps, 0); F.airDash = 0;
    if (!held(F, IN.LEFT) && !held(F, IN.RIGHT)) F.vx = approach(F.vx, 0, TRC_PLAT_FRICTION * DT);
    return;
  }
  // caindo por cima de um 一
  // (também na recuperação de um golpe aéreo: é assim que se pousa no traço que acabou de riscar)
  const mv = F.st === 'attack' && F.mv ? moveOf(F) : null, recovering = mv && mv.air && F.mf > mv.s + mv.a;
  if ((F.st !== 'air' && !recovering) || F.vy < 0 || F.trcDropT > 0 || held(F, IN.DOWN) || F.y >= -4) return;
  const St = trcPlatAt(F, F.x);
  if (!St) return;
  const y = trcPlatY(St, F.x), next = F.y + F.vy * DT + 4;
  if (y0 <= y + 3 && next >= y - 3) {
    F.trcPerch = St.id;
    F.jumps = 0; F.airDash = 0;
    F.vx *= 0.4;
    trcHoldOn(F, y); F.trcPrevY = y;
    F.mv = null;
    go(F, 'air', 'trcPerch');
    emit(M, 'trcPerchLand', F, { px: F.x, py: y, v: F.vy });
  }
}

// ---------- passo por quadro ----------
function trcOnTick(M, F, O) {
  trcInit(M, F, O);
  for (const St of F.trcStrokes) St.t++;
  if (F.trcStrokes.some(St => St.t >= St.life)) {
    const live = F.trcStrokes.filter(St => St.t < St.life);
    F.trcStrokes = live;
    if (F.trcCur && !live.includes(F.trcCur)) F.trcCur = null;
  }
  if (F.trcQueueT > 0 && --F.trcQueueT === 0) { F.trcQueue = []; emit(M, 'trcQueueGone', F, {}); }
  if (M.phase !== 'fight') return;
  // a pedra pinga sozinha; molhando, a tinta sobe depressa
  const soak = F.st === 'attack' && F.mv === 'SN' && F.mf === TRC_SOAK_AT && !F.chargeDone && held(F, IN.SPECIAL);
  F.trcSoaking = F.st === 'attack' && F.mv === 'SN' && F.mf < moveOf(F).s + moveOf(F).a;
  F.trcInk = Math.min(TRC_INK_MAX, F.trcInk + (soak ? TRC_SOAK_RATE : TRC_REGEN));
  trcBrushTick(M, F);
  trcPerchTick(M, F);
  trcSoilTick(M, F, O);
}

// ---------- ganchos do lutador ----------
function trcModHit(M, A, D, h, p, P) {
  trcInit(M, A, D);
  let k = 1;
  if (!P && A.mv && A.trcDry && TRC_TABLE[A.mv]) k *= TRC_DRY_DMG;
  if (P && P.o && P.o.glyph && D.trcStain > 0) k *= TRC_STAIN_DMG;
  return k === 1 ? h : Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
}
function trcOnContact(M, A, D, r, h) {
  if (r === 'hit' && h.stain) trcStainOn(M, A, D, h.stain, true);
  if (r === 'block' && h.stain) D.trcStain = Math.max(D.trcStain || 0, Math.round(h.stain * 0.35));
}
// apanhar molhando o pincel derrama a tinta: é o preço de recarregar parado
function trcOnDefend(M, D, A, r) {
  if (r === 'hit' && D.trcSoaking) {
    D.trcSoaking = false;
    trcSpend(D, TRC_SPILL);
    emit(M, 'trcSpill', D, { left: Math.round(D.trcInk) });
  }
}
// sem isto, o supremo do oponente poderia parar um traço pela metade para sempre
function trcOnStart(M, F, O, id) {
  if (F.trcCur) { trcFinish(F.trcCur); F.trcCur = null; }
  if (id === 'SB') F.trcDive = null;
}
Object.assign(CHAR_DEFS.ink, { onTick: trcOnTick, modHit: trcModHit, onContact: trcOnContact, onDefend: trcOnDefend, onStart: trcOnStart });

// ---------- a pegada ----------
// entre f0 e f1 o oponente fica colado a uma junta da pose (a ponta das cerdas, por padrão), se o primeiro acerto entrou
function trcGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !TRC_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f), p = S[o.joint || 'tip'];
  if (!p) return false;
  const lim = trcLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'trcHeldInk';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.ink.poses, trcPoses({
  // cabo seco: vira o pincel na mão e o cabo vai à frente, curto
  trcJabW: { hip: [-8, -78], ln: 2, hd: 8, hF: [10, 2], hB: [-6, 34], fF: [30, 0], fB: [-36, 0], sa: 182, sg: 92 },
  trcJab: { hip: [14, -74], ln: 20, hd: 0, hF: [46, -12], hB: [-12, 28], fF: [50, 0], fB: [-36, 0], sa: 178, sg: 92 },
  // revés do cabo: o cabo sobe cruzando
  trcJab2W: { hip: [-4, -76], ln: 4, hd: 4, hF: [8, 14], hB: [-14, 22], fF: [34, 0], fB: [-36, 0], sa: 150, sg: 96 },
  trcJab2: { hip: [16, -74], ln: 22, hd: -2, hF: [48, -22], hB: [-10, 26], fF: [54, 0], fB: [-38, -4], sa: 204, sg: 96 },
  // ponto final: as cerdas recuam e cravam um ponto no ar, à frente
  trcDotW: { hip: [-10, -78], ln: -6, hd: 6, hF: [-6, -18], hB: [-14, 26], fF: [32, 0], fB: [-40, 0], sa: -6, sg: 92 },
  trcDot: { hip: [18, -72], ln: 26, hd: -4, hF: [50, -10], hB: [-20, 28], fF: [56, 0], fB: [-42, 0], sa: 8, sg: 92, glow: 0.5 },
  trcDotEnd: { hip: [12, -74], ln: 18, hd: 0, hF: [38, -2], hB: [-16, 30], fF: [50, 0], fB: [-40, 0], sa: 26, sg: 92 },
  // o risco do céu: as duas mãos erguem o pincel e ele desce inteiro, reto, um traço vertical
  trcChopW: { hip: [-10, -84], ln: -14, hd: -6, hF: [14, -60], hB: [2, -46], fF: [34, 0], fB: [-40, 0], sa: -78, sg: 80, sb: 42, sbw: 1, nk: 2 },
  trcChopTop: { hip: [-2, -92], ln: -8, hd: -10, hF: [42, -58], hB: [26, -46], fF: [34, 0], fB: [-38, 0], sa: -60, sg: 80, sb: 42, sbw: 1, nk: 2, glow: 0.6 },
  trcChop: { hip: [18, -58], ln: 36, hd: 4, hF: [52, 20], hB: [34, 30], fF: [62, 0], fB: [-50, 0], sa: 72, sg: 80, sb: 42, sbw: 1, nk: 2, glow: 1 },
  trcChopEnd: { hip: [16, -54], ln: 40, hd: 8, hF: [44, 26], hB: [28, 36], fF: [60, 0], fB: [-50, 0], sa: 82, sg: 80, sb: 42, sbw: 1, nk: 2 },
  // a grande horizontal: o pincel fica à frente, parado no ar, e é o corpo que corre: a ponta desenha uma linha reta
  trcSweepW: { hip: [-16, -72], ln: -8, hd: 4, hF: [-14, -8], hB: [-30, 2], fF: [32, 0], fB: [-54, 0], sa: 6, sg: 70, sb: 24, sbw: 1, nk: 2, glow: 0.4 },
  trcSweep: { hip: [24, -66], ln: 26, hd: -6, hF: [54, -14], hB: [34, -2], fF: [78, 0], fB: [-54, 0], sa: -3, sg: 70, sb: 24, sbw: 1, nk: 2, glow: 1 },
  trcSweepEnd: { hip: [22, -68], ln: 18, hd: -4, hF: [60, -22], hB: [38, -10], fF: [72, 0], fB: [-52, 0], sa: -12, sg: 70, sb: 24, sbw: 1, nk: 2 },
  // traço que sobe: as cerdas saem do chão à frente e ele acompanha com o corpo inteiro
  trcRiseW: { hip: [-4, -52], ln: 28, hd: 4, hF: [44, 40], hB: [18, 30], fF: [42, 0], fB: [-42, 0], sa: -78, sg: 200, sb: 150, sbw: 1, nk: 2, glow: 0.5 },
  trcRiseHit: { hip: [8, -82], ln: 0, hd: -12, hF: [46, -6], hB: [30, 8], fF: [40, -4], fB: [-20, 0], sa: -82, sg: 160, sb: 110, sbw: 1, nk: 2, glow: 1 },
  trcRiseTop: { hip: [6, -92], ln: -8, hd: -18, hF: [34, -58], hB: [18, -44], fF: [30, -8], fB: [-16, 0], sa: -86, sg: 130, sb: 84, sbw: 1, nk: 2, glow: 0.8 },
  // chutes: o velho levanta a túnica com a mão de trás e a sandália sai da barra
  trcKickW: { hip: [-8, -84], ln: -6, hd: 4, hF: [28, 2], hB: [-10, 28], fF: [32, -46], fB: [-12, 0], sa: -74, sg: 118 },
  trcKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [24, 2], hB: [-16, 24], fF: [90, -58], fB: [-12, 0], sa: -60, sg: 118 },
  trcStompW: { hip: [-4, -62], ln: 22, hd: 2, hF: [36, 16], hB: [4, 34], fF: [36, -30], fB: [-38, 0], sa: -60, sg: 118 },
  trcStomp: { hip: [6, -46], ln: 32, hd: -8, hF: [44, 24], hB: [-2, 38], fF: [96, -2], fB: [-24, 0], sa: -30, sg: 118 },
}));

MOVES.ink = {
  // o cabo não pinta: curto, sem gastar tinta
  L1: {
    name: 'Cabo Seco', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'trcJabW', 'o'], [5, { p: 'trcJab', gh: 0.4 }, 'snap'], [8, 'trcJab'], [13, { p: 'trcJab', hip: [6, -76], hF: [34, 2] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: TRC_BUTT, pad: 17, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'trcWood', sfx: 'trcWood' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés do Cabo', s: 6, a: 3, r: 13,
    anim: [[0, 'trcJab'], [3, { p: 'trcJab2W', gh: 0.2 }, 'o'], [6, { p: 'trcJab2', gh: 0.5 }, 'snap'], [9, 'trcJab2'], [15, { p: 'trcJab2', hF: [36, -6] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TRC_BUTT, pad: 18, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'trcWood', sfx: 'trcWood' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o terceiro enfim molha: um ponto, cravado com força (丶)
  L3: {
    name: 'Ponto Final', s: 7, a: 4, r: 15,
    anim: [[0, 'trcJab2'], [4, { p: 'trcDotW', gh: 0.2 }, 'o'], [7, { p: 'trcDot', gh: 0.7 }, 'snap'], [11, { p: 'trcDot', gh: 0.2 }], [18, { p: 'trcDotEnd' }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, 240], [9, 60], [11, 0]],
    trcW: [6, 12],
    hits: [{ f: 7, n: 4, seg: TRC_TIP, pad: 20, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, stain: 120 }],
    ev: [[7, 'trcFlick']],
    cancel: ['S', 'X'], cw: [7, 21],
  },
  // 丨 o risco do céu
  H: {
    name: 'Risco do Céu', s: 15, a: 4, r: 25,
    anim: [
      [0, 'ready'], [6, { p: 'trcChopW' }, 'o'], [12, { p: 'trcChopTop', gh: 0.2 }, 'o'], [15, { p: 'trcChop', gh: 1 }, 'snap'], [19, { p: 'trcChop', gh: 0.5 }], [26, 'trcChopEnd', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [14, 300], [18, 0]],
    trcW: [12, 20],
    hits: [{ f: 15, n: 4, seg: TRC_TIP, pad: 24, dmg: 96, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'trcWetBig', sfx: 'trcWetBig', g: 40, big: 1, chip: 2, stain: 150 }],
    ev: [[6, 'trcWind'], [15, 'trcSlap']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  // 一 a grande horizontal: arremessa contra a parede
  HF: {
    name: 'A Grande Horizontal', s: 14, a: 6, r: 22,
    anim: [[0, 'ready'], [7, { p: 'trcSweepW', gh: 0.2 }, 'o'], [11, { p: 'trcSweepW', hip: [-20, -70], glow: 1 }], [14, { p: 'trcSweep', gh: 1 }, 'snap'], [20, 'trcSweep'], [27, { p: 'trcSweepEnd', gh: 0.2 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 760], [19, 520], [23, 0]],
    trcW: [11, 21],
    hits: [{ f: 14, n: 6, seg: TRC_TIP, pad: 22, dmg: 90, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, chip: 4, stain: 150 }],
    ev: [[10, 'trcWind'], [14, 'trcDrag']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // 丨 de baixo para cima: levanta o oponente (pule para perseguir)
  HU: {
    name: 'Coluna do Pincel', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'trcRiseW', gh: 0.2 }, 'o'], [10, { p: 'trcRiseHit', gh: 0.9 }, 'snap'], [13, { p: 'trcRiseTop', gh: 0.7 }], [16, { p: 'trcRiseTop', gh: 0.3 }], [27, { p: 'trcFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 40], [13, 0]],
    trcW: [5, 15],
    hits: [{ f: 10, n: 6, seg: TRC_TIP, pad: 24, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, jp: 0, chip: 2, stain: 110 }],
    ev: [[5, 'trcWind'], [10, 'trcDrag']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Sandália do Eremita', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'trcKickW', 'o'], [7, { p: 'trcKick', gh: 0.5 }, 'snap'], [11, 'trcKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: TRC_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[7, 'trcHem']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // o pisão: rente ao chão, derruba. Com tinta, a sola molhada deixa um 丶 (a única vez que um pé escreve)
  KD: {
    name: 'Pisão Molhado', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'trcStompW', 'o'], [9, { p: 'trcStomp', gh: 0.6 }, 'snap'], [14, 'trcStomp'], [23, 'trcStompW', 'o'], [32, 'ready', 'sine']],
    trcW: [9, 11],
    trcFoot: true,
    hits: [{ f: 9, n: 5, seg: TRC_LEG, pad: 18, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[9, 'trcStep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
