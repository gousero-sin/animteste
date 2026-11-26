// Monge do Gelo (dados) — a mecânica PEDRA E PÁ e os golpes de base: o cabo curto, o T no queixo, a pazada, o
// empurra-neve, a pá do telhado, a sandália de palha, a rasteira de cabo e os aéreos. Os outros ficam em
// ice-special.js (especiais, HD, HB, supremo e IA), ice-plus.js (direções, aéreos de ↓ e o combo neutro) e
// ice-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA — PEDRA E PÁ. Tudo é estado da simulação (determinístico, igual no slot 0 e no 1), prefixo `mgl`:
//  - NEVE NA PÁ (F.mglNeve, 0 a 90; cada 30 é um punhado). Golpe marcado `mglRaspa` (SN, LD, LD2, KD, KD2, HD) que
//    acerta dá +12, bloqueado +8 (uma vez por golpe). Encher a Pá (SD): +15 por pazada que acerta ou é bloqueada, +5
//    se pega só o ar. Pá do Beiral (JS) que acerta: +8. Perde 15 ao levar golpe `big` ou ir ao chão (uma vez a cada 40
//    quadros: o golpe grande que derruba tira 15 só uma vez). Nada enche sozinho.
//  - CONGELAR custa um punhado e só sai pela Pedra do Pátio (SF) e pelo Vira-Pedra (HB). Não usa o campo `freeze` do
//    motor: o golpe acerta normal e é o monge quem põe o rival em `frozen` (sem o bloco genérico).
//  - BLOCO (no rival; os campos ficam no preso, então o espelho funciona igual). Relógio único: O.frozenT. Tacada: golpe
//    dele que acerta o Bloco (dano × 0,77, que anula o × 1,3 do motor; teto de 150 por Bloco, mínimo 1), uma racha por
//    golpe (os outros acertos do mesmo golpe só empurram, com 60%) e a velocidade |kb| × 1,4 (320 a 1100) para longe
//    dele. O deslize perde 700 u/s²; raspar à frente (atrás do Bloco, a até 220, andando ou correndo para ele) não perde
//    nada. Parede a 300 u/s ou mais: batida de 10 + v/50 (até 32), uma racha, volta com 55%. A terceira racha estilhaça
//    (+28 no golpe, +34 na parede, fora do teto). Degelo: com frozenT ≤ 4 o monge encerra o Bloco; depois de qualquer
//    fim, 300 quadros sem poder ser congelado.
//  - O deslize mexe em O.x (com O.vx = 0) no onTick do monge, uma vez por M.frame, nunca no super flash nem na
//    cinemática; colado (56·s) ou longe demais (900) ele para.
'use strict';

const MGL_NEVE_MAX = 90, MGL_PUNHADO = 30;
const MGL_G_RASPA = 12, MGL_G_RASPA_BLOQ = 8, MGL_G_PAZADA = 15, MGL_G_AR = 5, MGL_G_BEIRAL = 8, MGL_DEVOLVE = 30;
const MGL_PERDA = 15, MGL_PERDA_JANELA = 40;
// a Pedra dá 110 quadros (a ficha previa 80): com 80, a volta da própria Pedra e o passo para trás comiam o Bloco e
// sobrava uma tacada só; com 110 cabem a tacada, a parede ou as rachas rápidas e o estilhaço (versão final, IA nova)
const MGL_BLOCO_PEDRA = 110, MGL_BLOCO_VIRA = 100, MGL_BLOCO_MARGEM = 4;
// o Vira-Pedra joga o rival longe o bastante (uns 135 u no pouso) para a casca do Bloco não cair por cima do monge
const MGL_VIRA_VX = 200;
const MGL_TETO = 150, MGL_MULT_TACADA = 0.77, MGL_MULT_REPETE = 0.6, MGL_FROZEN_K = 1.3;
const MGL_ESTILHACO_GOLPE = 28, MGL_ESTILHACO_PAREDE = 34;
const MGL_ATRITO = 700, MGL_VEL_K = 1.4, MGL_VEL_MIN = 320, MGL_VEL_MAX = 1100;
const MGL_RASPA_DIST = 220, MGL_PAREDE_V = 300, MGL_PAREDE_VOLTA = 0.55, MGL_PAREDE_BASE = 10, MGL_PAREDE_DIV = 50, MGL_PAREDE_MAX = 32;
const MGL_DEGELO = 300, MGL_DEGELO_LIM = 4, MGL_COLADO = 84, MGL_LONGE = 900, MGL_RECOLHE = 420, MGL_RECOLHE_ALVO = 104;

// linhas de juntas: a pá (do T à lâmina, passando pelas mãos), só a lâmina, o cabo com o T, as pernas
const MGL_SEG_PA = ['butt', 'hF', 'mid', 'tip'];
const MGL_SEG_LAMINA = ['mid', 'tip'];
const MGL_SEG_T = ['hF', 'butt'];
const MGL_SEG_LEG = ['hip', 'kF', 'fF'];
const MGL_SEG_PE = ['kF', 'fF'];
const MGL_SEG_COICE = ['hip', 'kB', 'fB'];

const mglLim = () => ARENA.half - ARENA.wallPad;
// SIMETRIA. O onTick do monge roda antes do passo do rival quando o monge é o slot 0 e depois quando é o slot 1. Toda
// troca de estado do rival feita no onTick (degelo, estilhaço ou KO na parede) fica no mesmo ponto da linha do tempo
// dele nos dois casos: no estilhaço e no KO, se o rival já andou neste quadro, a simulação dá a ele o passo que faltou
// (mglPassoRival); o degelo olha o relógio como ele fica depois do passo e, se o rival ainda não andou, o contador do
// estado novo começa em −1 (o passo dele o leva a 0).
const mglJaAndou = (F, O) => O.slot < F.slot;
function mglPassoRival(M, F, O) {
  O.sf++; O.af++;
  if (O.st === 'ko') O.inv = 2;
  integrate(M, O, F);
}
function mglTrocaNoTick(M, F, O) {
  if (mglJaAndou(F, O)) mglPassoRival(M, F, O);
}

// ---------- estado ----------
function mglLimpa(O) {
  if (!O) return;
  O.mglBloco = 0; O.mglRachas = 0; O.mglDano = 0; O.mglVel = 0; O.mglAlvo = 0; O.mglKey = -1; O.mglPouso = 0;
}
function mglInit(M, F, O) {
  if (F.mglRound === M.round) return;
  F.mglRound = M.round;
  F.mglNeve = 0; F.mglPerdaT = 0; F.mglSt = F.st; F.mglRasp = 0; F.mglQuadro = -1; F.mglGanhoKey = -1; F.mglRecolhe = 0;
  if (O) { mglLimpa(O); O.mglDegeloT = 0; }
}
const mglOponente = (M, F) => M.fighters[1 - F.slot];
const mglPunhados = F => Math.floor((F.mglNeve || 0) / MGL_PUNHADO);
// muda a neve (0 a 90); a troca de punhado sai como evento (o desenho dos montes e o som da pá)
function mglAddNeve(M, F, d, why) {
  if (!d) return;
  const n0 = mglPunhados(F);
  F.mglNeve = clamp((F.mglNeve || 0) + d, 0, MGL_NEVE_MAX);
  const n1 = mglPunhados(F);
  if (n1 !== n0) emit(M, 'mglNeve', F, { n: n1, from: n0, why: why || '' });
}
function mglPerde(M, F, why) {
  if (F.mglPerdaT > 0 || !(F.mglNeve > 0)) return;
  F.mglPerdaT = MGL_PERDA_JANELA;
  mglAddNeve(M, F, -MGL_PERDA, why);
  emit(M, 'mglSpill', F, { why });
}

// ---------- o Bloco ----------
function mglComecaBloco(M, A, O, dur) {
  if (!O || O.hp <= 0 || O.koed || M.cine || O.mglDegeloT > 0 || O.st === 'ko' || O.st === 'koDown' || O.st === 'cineVictim') return false;
  O.frozenT = dur + MGL_BLOCO_MARGEM;
  go(O, 'frozen', 'mglPreso');
  O.vx = 0; O.stunT = 0; O.wb = false; O.gb = false; O.juggle = 0; O.grav = 1; O.mv = null;
  O.inv = Math.max(O.inv || 0, 1);
  mglLimpa(O);
  O.mglBloco = 1; O.mglDir = sgn(O.x - A.x) || A.face; O.mglDur = dur;
  emit(M, 'mglFreeze', A, { target: O.slot, dur, px: O.x, py: O.y });
  return true;
}
function mglFimBloco(M, A, O, why) {
  mglLimpa(O);
  O.mglDegeloT = MGL_DEGELO;
  if (why) emit(M, 'mglBlocoFim', A, { target: O.slot, why });
}
// a terceira racha: o Bloco estoura e o rival sobe solto (gb só se o golpe final o tinha)
function mglEstilhaca(M, A, O, dir, gb) {
  O.frozenT = 0; O.juggle = 0; O.wb = false; O.gb = !!gb;
  O.vy = -820; O.vx = dir * 300; O.stunT = 34; O.y = Math.min(O.y, -2);
  go(O, 'juggle', 'launch');
  emit(M, 'mglShatter', A, { target: O.slot, px: O.x, py: O.y - 100, dir });
  mglFimBloco(M, A, O, '');
}
// a batida na parede faz o que o doHit faria (contagem, teto, medidores, golpe fatal, KO, pausa e o evento 'hit')
function mglBater(M, A, O, base, extra) {
  const d0 = Math.min(base, Math.max(1, MGL_TETO - (O.mglDano || 0))), dmg = d0 + (extra || 0), dir = -(O.mglDir || 1);
  O.mglDano = (O.mglDano || 0) + d0;
  O.comboHits++;
  O.hp = Math.max(M.training ? 1 : 0, O.hp - dmg);
  O.comboDmg += dmg;
  A.meter = Math.min(100, A.meter + dmg * 0.1);
  O.meter = Math.min(100, O.meter + dmg * 0.07);
  if (O.hp <= 0 && charOf(O).onLethal) charOf(O).onLethal(M, O, A, Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg, kb: [0, 0], fx: 'mglKnock' }));
  const ko = O.hp <= 0;
  if (ko) {
    O.koed = true; O.frozenT = 0;
    go(O, 'ko');
    O.vx = dir * 560; O.vy = -760; O.y = Math.min(O.y, -2);
    mglLimpa(O);
  }
  M.hitstop = Math.max(M.hitstop, ko ? 16 : 8);
  emit(M, 'hit', A, {
    target: O.slot, px: O.x - dir * 34, py: O.y - 100, dir, dmg, fx: 'mglKnock', sfx: 'mglKnock', stop: 8, combo: O.comboHits,
    counter: false, launch: false, big: 1, ko, freeze: false, shatter: false, mv: 'mglParede', h: 'mid', proj: false, ls: 0,
  });
  return ko;
}
function mglParede(M, A, O) {
  const v = O.mglVel, base = Math.min(MGL_PAREDE_MAX, Math.round(MGL_PAREDE_BASE + v / MGL_PAREDE_DIV));
  O.mglRachas++;
  const quebra = O.mglRachas >= 3;
  emit(M, 'mglWall', A, { target: O.slot, px: O.x + O.mglDir * 40, py: O.y - 100, v: Math.round(v), rachas: O.mglRachas, side: O.mglDir });
  if (mglBater(M, A, O, base, quebra ? MGL_ESTILHACO_PAREDE : 0)) { mglTrocaNoTick(M, A, O); return; }
  if (quebra) { mglEstilhaca(M, A, O, -O.mglDir, false); mglTrocaNoTick(M, A, O); return; }
  O.mglVel = v * MGL_PAREDE_VOLTA; O.mglDir = -O.mglDir;
}
// o deslize de um quadro: atrito (zero raspando à frente), parede, parada colado ou longe
function mglDesliza(M, F, O) {
  if (!(O.mglVel > 0)) return;
  const dx = O.x - F.x, ad = Math.abs(dx);
  if (ad < MGL_COLADO * charOf(F).R.s || ad > MGL_LONGE) { O.mglVel = 0; O.mglAlvo = 0; return; }
  if (O.mglAlvo && ad <= O.mglAlvo && sgn(F.x - O.x) === O.mglDir) { O.mglVel = 0; O.mglAlvo = 0; return; }
  const anda = (F.st === 'walk' && F.wdir > 0) || F.st === 'run';
  const rasp = anda && F.face === O.mglDir && sgn(dx) === O.mglDir && ad <= MGL_RASPA_DIST;
  F.mglRasp = rasp ? 1 : 0;
  if (!rasp) O.mglVel = Math.max(0, O.mglVel - MGL_ATRITO * DT);
  O.x += O.mglDir * O.mglVel * DT;
  O.vx = 0;
  const lim = mglLim();
  if (Math.abs(O.x) >= lim && sgn(O.x) === O.mglDir) {
    O.x = O.mglDir * lim;
    if (O.mglVel >= MGL_PAREDE_V) mglParede(M, F, O);
    else O.mglVel = 0;
  }
}
function mglPassoBloco(M, F, O) {
  if (O.st !== 'frozen') {
    if (O.st === 'ko' || O.hp <= 0) mglLimpa(O);
    else mglFimBloco(M, F, O, 'fora');
    return;
  }
  if (O.frozenT - (mglJaAndou(F, O) ? 0 : 1) <= MGL_DEGELO_LIM) {
    O.frozenT = 0; O.stunT = 12;
    go(O, 'thaw', 'mglDegelo');
    if (!mglJaAndou(F, O)) { O.sf = -1; O.af = -1; }
    emit(M, 'mglThaw', F, { target: O.slot, px: O.x, py: O.y - 90 });
    mglFimBloco(M, F, O, '');
    return;
  }
  mglDesliza(M, F, O);
}
// Vira-Pedra com punhado: o Bloco começa no primeiro quadro em que o rival toca o chão (o tech no pouso não gasta nada)
function mglPousoVira(M, F, O) {
  if (!O.mglPouso) return;
  if (O.st === 'tech' || O.st === 'airRecover' || O.hp <= 0 || O.st === 'ko' || O.st === 'cineVictim' || O.mglDegeloT > 0) { O.mglPouso = 0; return; }
  if (O.y < 0 || (O.st !== 'down' && O.st !== 'juggle')) return;
  O.mglPouso = 0;
  if (F.mglNeve < MGL_PUNHADO) return;
  if (mglComecaBloco(M, F, O, MGL_BLOCO_VIRA)) mglAddNeve(M, F, -MGL_PUNHADO, 'vira');
}

// ---------- ganchos ----------
function mglOnTick(M, F, O) {
  mglInit(M, F, O);
  if (F.mglPerdaT > 0) F.mglPerdaT--;
  if (M.phase === 'fight' && F.st === 'down' && F.mglSt !== 'down') mglPerde(M, F, 'chao');
  F.mglSt = F.st;
  if (!O || M.freeze || M.cine) return;
  if (F.mglQuadro === M.frame) return;
  F.mglQuadro = M.frame;
  F.mglRasp = 0;
  if (O.mglDegeloT > 0) O.mglDegeloT--;
  mglPousoVira(M, F, O);
  if (O.mglBloco) mglPassoBloco(M, F, O);
}
// o golpe que chega no Bloco: × 0,77 (anula o × 1,3 do motor), 60% nos acertos que repetem o golpe, teto de 150 e +28
// na terceira racha (fora do teto). O dano final sai exato do doHit (noScale, a escala do combo já está na conta)
function mglModHit(M, A, D, h, p, P) {
  if (D.st !== 'frozen' || !D.mglBloco) return h;
  const key = P ? -P.id : A.mvAt, novo = key !== D.mglKey, n = D.comboHits + 1;
  const scale = n <= 2 || h.noScale ? 1 : Math.max(0.3, 1 - 0.1 * (n - 2));
  const want = Math.max(1, Math.round(h.dmg * MGL_MULT_TACADA * (novo ? 1 : MGL_MULT_REPETE) * scale * MGL_FROZEN_K));
  const dano = Math.min(want, Math.max(1, MGL_TETO - (D.mglDano || 0)));
  const extra = novo && D.mglRachas === 2 ? MGL_ESTILHACO_GOLPE : 0;
  D.mglFrz = D.frozenT; D.mglY0 = D.y;
  return Object.assign({}, h, { dmg: (dano + extra) / MGL_FROZEN_K, noScale: true, mglBloco: 1, mglNovo: novo ? 1 : 0, mglKey: key, mglDanoBloco: dano });
}
function mglGanho(M, A, r, h, P) {
  if (P || (r !== 'hit' && r !== 'block')) return;
  const mv = moveOf(A);
  if (!mv) return;
  if (mv.mglRaspa && A.mglGanhoKey !== A.mvAt) { A.mglGanhoKey = A.mvAt; mglAddNeve(M, A, r === 'hit' ? MGL_G_RASPA : MGL_G_RASPA_BLOQ, 'raspa'); }
  if (A.mv === 'SD') mglAddNeve(M, A, MGL_G_PAZADA, 'pazada');
  if (A.mv === 'JS' && r === 'hit') mglAddNeve(M, A, MGL_G_BEIRAL, 'beiral');
}
// a tacada: o rival volta ao Bloco com o relógio que tinha, racha uma vez por golpe e desliza para longe
function mglTacada(M, A, D, h, P) {
  D.mglDano = (D.mglDano || 0) + h.mglDanoBloco;
  if (P && P.mglCarga) { P.mglCarga = 0; mglAddNeve(M, A, MGL_DEVOLVE, 'devolve'); }
  const dir = P ? (sgn(D.x - P.x) || P.face) : (sgn(D.x - A.x) || A.face);
  if (h.mglNovo) {
    D.mglKey = h.mglKey; D.mglRachas++;
    emit(M, 'mglCrack', A, { target: D.slot, rachas: D.mglRachas, px: D.x, py: D.y - 100, dir });
    if (D.mglRachas >= 3) { mglEstilhaca(M, A, D, dir, h.gb); return; }
  }
  D.frozenT = D.mglFrz; D.stunT = 0; D.wb = false; D.gb = false; D.juggle = 0; D.mv = null;
  go(D, 'frozen', 'mglPreso');
  D.mglDir = dir; D.mglAlvo = 0;
  D.mglVel = h.mglVel || clamp(Math.abs(h.kb[0]) * MGL_VEL_K, MGL_VEL_MIN, MGL_VEL_MAX);
  D.vx = 0;
  if (h.kb[1] < -300) { D.vy = h.kb[1] * 0.6; D.y = Math.min(D.y, -2); } else if (D.mglY0 >= -2) { D.y = 0; D.vy = 0; } else D.vy = 0;
  emit(M, 'mglTacada', A, { target: D.slot, v: Math.round(D.mglVel), rachas: D.mglRachas, px: D.x, py: D.y - 100, dir, up: h.kb[1] < -300 ? 1 : 0 });
}
// Vira-Pedra: a lâmina entra atrás dos joelhos e o rival vai por cima do ombro, para o outro lado; com punhado, cai em
// Bloco (no onTick, quando tocar o chão)
function mglVira(M, A, D) {
  if (D.hp <= 0) return;
  const lim = mglLim();
  D.x = clamp(A.x - A.face * 70, -lim, lim); D.vx = -A.face * MGL_VIRA_VX; D.vy = -520; D.y = Math.min(D.y, -2);
  D.stunT = 40; D.gb = false; D.wb = false; D.face = A.face;
  go(D, 'juggle', 'mglFlipped');
  D.mglPouso = A.mglNeve >= MGL_PUNHADO && !(D.mglDegeloT > 0) ? 1 : 0;
  emit(M, 'mglVira', A, { target: D.slot, px: D.x, py: D.y - 100, carga: D.mglPouso });
}
function mglOnContact(M, A, D, r, h, p, P) {
  mglInit(M, A, D);
  if (h.mglBloco) {
    if (r !== 'hit') return;
    if (M.cine || D.st === 'cineVictim' || D.hp <= 0 || D.st === 'ko') { mglLimpa(D); return; }
    mglGanho(M, A, r, h, P);
    mglTacada(M, A, D, h, P);
    return;
  }
  mglGanho(M, A, r, h, P);
  if (P && P.type === 'mglPedra') {
    if (r === 'block' || r === 'parry') emit(M, 'mglPedraQuebra', A, { px: P.x, py: P.y });
    if (r !== 'hit' || !P.mglCarga) return;
    P.mglCarga = 0;
    if (D.mglDegeloT > 0) mglAddNeve(M, A, MGL_DEVOLVE, 'devolve');
    else mglComecaBloco(M, A, D, MGL_BLOCO_PEDRA);
    return;
  }
  if (!P && r === 'hit' && A.mv === 'HB' && !M.cine) mglVira(M, A, D);
}
// o monge que apanha: golpe grande derrama a neve
function mglOnDefend(M, D, A, r, h) {
  mglInit(M, D, A);
  if (r === 'hit' && h.big && M.phase === 'fight') mglPerde(M, D, 'golpe');
}
// Recolher a Pedra: com Bloco perto, o gancho no calcanhar fica mascarado e a pedra volta (decidido no começo)
function mglOnStart(M, F, O, id) {
  mglInit(M, F, O);
  if (id !== 'SB') return;
  F.mglRecolhe = O && O.mglBloco && O.st === 'frozen' && Math.abs(O.x - F.x) <= MGL_RECOLHE ? 1 : 0;
  if (F.mglRecolhe) F.hitMask |= 1;
}
Object.assign(MGL_DEF, { onTick: mglOnTick, modHit: mglModHit, onContact: mglOnContact, onDefend: mglOnDefend, onStart: mglOnStart });

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function mglGoTo(F, tx, ty) {
  const lim = mglLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function mglHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -mglLim(), mglLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const MGL_HELD_ST = new Set(['hitstun', 'juggle']);
const mglCanHold = (F, O) => (F.hitMask & 1) && MGL_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente onde está enquanto o monge trabalha em volta dele
function mglPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !mglCanHold(F, O)) return false;
  if (O.y < -2) { mglHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// empurra o rival junto, sem passar da parede
function mglShove(F, O, dx) { O.x = clamp(O.x + F.face * dx, -mglLim(), mglLim()); O.vx = 0; }
const mglFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(MGL_DEF.poses, mglPoses({
  // cabo curto: a pá vira na mão e o T sai curto para a frente
  mglJabW: { hip: [-8, -72], ln: 16, hd: -16, hF: [14, 24], hB: [-8, 26], fF: [28, 0], fB: [-32, 0], sa: 172, sg: 24, sb: 16 },
  mglJab: { hip: [10, -68], ln: 28, hd: -24, hF: [44, 10], hB: [22, 12], fF: [50, 0], fB: [-32, -2], sa: 178, sg: 30, sb: 20 },
  mglJabEnd: { hip: [8, -70], ln: 24, hd: -22, hF: [36, 16], hB: [16, 18], fF: [48, 0], fB: [-32, 0], sa: 176, sg: 28, sb: 18 },
  // punho em T: o T sobe no queixo
  mglTW: { hip: [-6, -66], ln: 26, hd: -18, hF: [26, 36], hB: [6, 34], fF: [30, 0], fB: [-34, 0], sa: 140, sg: 26, sb: 18 },
  mglT: { hip: [12, -76], ln: 8, hd: -26, hF: [44, -10], hB: [22, 0], fF: [50, 0], fB: [-30, -2], sa: 152, sg: 34, sb: 22 },
  mglTEnd: { hip: [10, -74], ln: 14, hd: -22, hF: [38, 0], hB: [18, 8], fF: [48, 0], fB: [-30, 0], sa: 150, sg: 32, sb: 20 },
  // pazada: a pá cheia vem de cima por trás e varre com a lâmina chata
  mglPazW: { hip: [-10, -76], ln: -4, hd: -8, hF: [2, -42], hB: [-14, -30], fF: [26, 0], fB: [-36, 0], sa: -140, sg: 60, sb: 12 },
  mglPaz: { hip: [12, -64], ln: 34, hd: -24, hF: [44, 30], hB: [16, 28], fF: [52, 0], fB: [-36, -2], sa: 18, sg: 76, sb: 16, aux: 1 },
  mglPazEnd: { hip: [10, -62], ln: 36, hd: -22, hF: [40, 44], hB: [12, 40], fF: [50, 0], fB: [-36, 0], sa: 40, sg: 72, sb: 14, aux: 0.4 },
  // empurra-neve: a lâmina de frente, as duas mãos no cabo, o corpo inteiro atrás
  mglEmpW: { hip: [-12, -70], ln: 16, hd: -12, hF: [8, 40], hB: [-14, 38], fF: [30, 0], fB: [-38, 0], sa: 6, sg: 84, sb: 18 },
  mglEmp: { hip: [24, -62], ln: 34, hd: -24, hF: [52, 34], hB: [26, 38], fF: [64, 0], fB: [-36, -6], sa: 2, sg: 40, sb: 12, aux: 1, glow: 0.4 },
  mglEmpEnd: { hip: [20, -64], ln: 30, hd: -20, hF: [46, 36], hB: [20, 38], fF: [60, 0], fB: [-36, 0], sa: 8, sg: 50, sb: 12, aux: 0.4 },
  // pá do telhado: a lâmina entra por baixo e joga para cima
  mglTelW: { hip: [-4, -54], ln: 34, hd: -14, hF: [30, 52], hB: [2, 50], fF: [32, 0], fB: [-36, 0], sa: 20, sg: 80, sb: 14 },
  mglTel: { hip: [10, -84], ln: -8, hd: -26, hF: [40, -34], hB: [12, -22], fF: [44, 0], fB: [-30, -6], sa: -62, sg: 64, sb: 12, aux: 1 },
  mglTelTop: { hip: [6, -88], ln: -16, hd: -30, hF: [24, -50], hB: [6, -40], fF: [40, 0], fB: [-28, -10], sa: -96, sg: 60, sb: 12, aux: 0.6 },
  // sandália de palha: o chute de frente, a pá encostada no ombro
  mglSandW: { hip: [-6, -80], ln: 10, hd: -12, hF: [22, 10], hB: [6, 16], fF: [26, -34], fB: [-24, 0], sa: -60, sg: 40, sb: 8 },
  mglSand: { hip: [-6, -84], ln: -14, hd: -6, hF: [16, 12], hB: [0, 18], fF: [82, -40], fB: [-20, 0], sa: -70, sg: 40, sb: 8 },
  mglSandEnd: { hip: [-2, -80], ln: -2, hd: -10, hF: [20, 12], hB: [4, 18], fF: [52, -18], fB: [-22, 0], sa: -66, sg: 40, sb: 8 },
  // rasteira de cabo: o cabo varre rente ao chão
  mglRastW: { hip: [-6, -52], ln: 28, hd: -14, hF: [30, 44], hB: [4, 40], fF: [32, 0], fB: [-38, 0], sa: 40, sg: 70, sb: 14 },
  mglRast: { hip: [6, -40], ln: 40, hd: -22, hF: [50, 40], hB: [24, 40], fF: [44, 0], fB: [-44, 0], sa: 14, sg: 50, sb: 14, aux: 1 },
  // no ar
  mglJCaboW: { hip: [0, -90], ln: 6, hd: -10, hF: [10, -20], hB: [-6, -10], fF: [22, -40], fB: [-10, -22], sa: -40, sg: 60, sb: 10 },
  mglJCabo: { hip: [0, -88], ln: 24, hd: -18, hF: [44, 30], hB: [22, 24], fF: [26, -38], fB: [-14, -14], sa: 60, sg: 30, sb: 10 },
  mglJSandW: { hip: [0, -90], ln: 20, hd: -6, hF: [-2, 36], hB: [14, 24], fF: [20, -48], fB: [-8, -36], sa: 170, sg: 36, sb: 0, sbw: 0 },
  mglJSand: { hip: [0, -88], ln: -18, hd: 2, hF: [6, 30], hB: [-20, 16], fF: [78, -22], fB: [-8, -40], sa: 168, sg: 36, sb: 0, sbw: 0 },
  mglJPazW: { hip: [0, -92], ln: -20, hd: 6, hF: [-4, -44], hB: [-18, -36], fF: [20, -40], fB: [-10, -26], sa: -120, sg: 64, sb: 12 },
  mglJPaz: { hip: [0, -86], ln: 40, hd: -20, hF: [40, 40], hB: [16, 36], fF: [-20, -40], fB: [-34, -30], sa: 64, sg: 70, sb: 14, aux: 1, glow: 0.3 },
}));

MOVES.ice = {
  L1: {
    name: 'Cabo Curto', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'mglJabW', 'o'], [5, { p: 'mglJab', gh: 0.3 }, 'snap'], [8, 'mglJab'], [12, 'mglJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MGL_SEG_T, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[5, 'mglTokFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Punho em T', s: 6, a: 3, r: 13,
    anim: [[0, 'mglJab'], [3, { p: 'mglTW', gh: 0.2 }, 'o'], [6, { p: 'mglT', gh: 0.5 }, 'snap'], [9, 'mglT'], [14, 'mglTEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGL_SEG_T, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'high', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[6, 'mglTokFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a pazada: arco largo com a lâmina chata, a neve sai em leque
  H: {
    name: 'Pazada', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'mglPazW', gh: 0.1 }, 'o'], [10, { p: 'mglPazW', hip: [-12, -78] }, 'sine'], [12, { p: 'mglPaz', gh: 0.9 }, 'snap'], [16, 'mglPaz'], [25, 'mglPazEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 360], [15, 100], [18, 0]],
    hits: [{ f: 12, n: 4, seg: MGL_SEG_LAMINA, pad: 32, dmg: 70, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 1 }],
    ev: [[6, 'mglLoadFx'], [12, 'mglSnowArc']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // empurra-neve: a lâmina de frente, como quem empurra o monte de neve do pátio — leva longe e quica na parede
  HF: {
    name: 'Empurra-Neve', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'mglEmpW', gh: 0.2 }, 'o'], [11, { p: 'mglEmpW', hip: [-16, -68] }], [13, { p: 'mglEmp', gh: 1 }, 'snap'], [19, 'mglEmp'], [27, 'mglEmpEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 760], [18, 380], [22, 0]],
    hits: [{ f: 13, n: 6, seg: MGL_SEG_PA, pad: 30, dmg: 72, stun: 28, bstun: 16, kb: [900, -120], stop: 9, wb: true, h: 'mid', fx: 'mglBig', sfx: 'mglScrape', big: 1, chip: 4 }],
    ev: [[11, 'mglPushFx'], [13, 'mglSnowWall']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // pá do telhado: a lâmina entra por baixo e joga para cima — lança
  HU: {
    name: 'Pá do Telhado', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'mglTelW', gh: 0.2 }, 'o'], [10, { p: 'mglTel', gh: 0.9 }, 'snap'], [13, 'mglTelTop'], [16, { p: 'mglTelTop', gh: 0.3 }], [26, { p: 'mglAlert', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: MGL_SEG_PA, pad: 28, dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 1, jp: 0 }],
    ev: [[5, 'mglScoopFx'], [10, 'mglSnowUp']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Sandália de Palha', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'mglSandW', 'o'], [7, { p: 'mglSand', gh: 0.4 }, 'snap'], [11, 'mglSand'], [16, { p: 'mglSandEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: MGL_SEG_LEG, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[7, 'mglKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Cabo', s: 8, a: 5, r: 17, mglRaspa: true,
    anim: [[0, 'ready'], [4, 'mglRastW', 'o'], [8, { p: 'mglRast', gh: 0.5 }, 'snap'], [13, 'mglRast'], [21, 'mglRastW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, seg: MGL_SEG_PA, pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[8, 'mglSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Cabo Caído', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'mglFall'], [3, 'mglJCaboW', 'o'], [5, { p: 'mglJCabo', gh: 0.4 }, 'snap'], [9, { p: 'mglJCabo', gh: 0.2 }], [20, { p: 'mglFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: MGL_SEG_PA, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[5, 'mglTokFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Sandália de Palha no Ar', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'mglFall'], [3, 'mglJSandW', 'o'], [6, { p: 'mglJSand', gh: 0.5 }, 'snap'], [12, { p: 'mglJSand', gh: 0.2 }], [23, { p: 'mglFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: MGL_SEG_LEG, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[6, 'mglKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // pazada do céu: de cima, a pá cheia desce como martelo
  JH: {
    name: 'Pazada do Céu', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'mglFall'], [4, { p: 'mglJPazW', gh: 0.2 }, 'o'], [8, { p: 'mglJPaz', gh: 0.8 }, 'snap'], [16, { p: 'mglJPaz', gh: 0.3 }], [29, { p: 'mglFall', gh: 0 }, 'sine']],
    impulse: [[8, 820, 140]],
    hits: [{ f: 8, n: 8, seg: MGL_SEG_PA, pad: 28, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'mglBig', sfx: 'mglCrunch', big: 1 }],
    ev: [[4, 'mglLoadFx'], [8, 'mglSnowArc']],
  },
};

// ---------- projéteis ----------
// a Pedra do Pátio: um punhado socado numa pedra que desliza no chão, girando, e freia
PROJ.mglPedra = {
  life: 140, hits: 1, w: 46, h: 34,
  hit: { dmg: 36, stun: 22, bstun: 12, kb: [60, 0], stop: 7, h: 'low', fx: 'mglStone', sfx: 'mglStone', chip: 3, big: 1 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 66; P.y = -18; P.vx = F.face * 560; P.mglCarga = o && o.carga ? 1 : 0; P.face = F.face; },
  step(M, P) {
    const sp = Math.abs(P.vx) - 300 * DT;
    if (sp <= 40) { killProj(M, P, 'stop'); return; }
    P.vx = (sgn(P.vx) || P.face) * sp;
    P.x += P.vx * DT;
  },
};
// sem neve: o pó da pá, curto, que só empurra
PROJ.mglPo = {
  life: 12, hits: 1, w: 80, h: 80,
  hit: { dmg: 20, stun: 16, bstun: 9, kb: [420, 0], stop: 3, h: 'mid', fx: 'mglPowder', sfx: 'mglScrape' },
  init(M, P, F) { P.x = F.x + F.face * 72; P.y = F.y - 70; P.vx = F.face * 640; P.face = F.face; },
};
// Neve do Telhado: a placa de neve que despenca do alto da tela sobre o rival
PROJ.mglPlaca = {
  life: 50, hits: 1, w: 130, h: 46, noReflect: true, noClash: true,
  hit: { dmg: 64, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
  init(M, P, F, O) { P.x = O.x; P.y = Math.min(O.y - 520, -600); P.vy = 1400; P.vx = 0; P.face = F.face; },
  step(M, P) {
    P.y += P.vy * DT;
    if (P.y >= -24) { emit(M, 'mglPlacaChao', M.fighters[P.owner], { px: P.x, py: -10 }); killProj(M, P, 'chao'); }
  },
};
// o tranco do Despejo no pouso: baixo, raio 110 — no Bloco, manda a 600 u/s para longe
PROJ.mglTranco = {
  life: 4, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 18, stun: 18, bstun: 9, kb: [300, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglCrunch', mglVel: 600 },
  init(M, P, F) { P.x = F.x; P.y = -25; P.face = F.face; },
  box(P) { return [P.x - 110, -55, 220, 55]; },
  step() {},
};
