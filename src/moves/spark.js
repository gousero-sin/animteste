// Golpes da Faísca (dados) e a mecânica dela. Os outros golpes ficam em spark-special.js (especiais, aéreos, supremo),
// spark-plus.js (direções) e spark-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — EMBALO. Tudo é estado da simulação (determinístico):
//  - PATINAR: ela é a única do elenco com inércia. Depois do estado de cada quadro, `fscAfterState` (gancho `afterState` do
//    CHAR_DEFS) troca a velocidade pela dos patins: acelera aos poucos, a velocidade máxima passa muito a do elenco, soltar a
//    direção desliza, ↓ freia no toe-stop e virar contra a velocidade é uma DERRAPAGEM que custa tempo e solta faísca.
//    Golpe que sai rolando leva o impulso junto (`F.fscCarry`) e empurra mais o oponente. Pulo não perde velocidade.
//  - EMBALO (F.fscRoll, 0 a 100): sobe andando rápido e com manobras; cai ao parar, ao bloquear e, muito, ao apanhar. Dano e
//    alcance crescem com ele (no máximo ×1,3). O alcance vem de `hitPortal`: a hitbox se estica para a frente.
//  - MEIA-LUA NA PAREDE (estado `fscPipe`): chegar na parede em alta velocidade não para. Ela sobe (quarter pipe), gira no alto
//    e volta com a mesma velocidade, ganhando Embalo. Golpe apertado na volta sai como `KP`, a Saída da Meia-Lua.
//  - RASTRO (F.fscTrail): a partir de 67, as rodas riscam o chão. Quem pisa no risco toma um dano bem pequeno, com limite por
//    segundo. Nunca mata e não atordoa: serve para desenhar a arena e cercar.
//  - SEM REPETIR (F.fscLast, últimas 8 manobras): golpe novo que conecta dá Embalo e pontos; repetir tira Embalo e bate mais
//    fraco. Os rótulos da manobra sobem no estilo jogo de skate (evento fscTrick).
//  - NA ZONA (F.fscZoneT): 100 de Embalo abre 5 s em que o oponente anda a 82% e as recuperações dela encurtam. Depois cai a 40.
'use strict';

// ---- patins (unidades por segundo) ----
const FSC_TOP = 1180;            // velocidade máxima para a frente (a corrida do elenco fica em 540 a 830)
const FSC_TOP_BACK = 900;        // para longe do oponente: menos, mas o bastante para subir a parede
const FSC_BACK_ACCEL = 0.7;      // e demora mais a pegar velocidade
const FSC_ACCEL_LOW = 2000;      // aceleração saindo do zero
const FSC_ACCEL_HIGH = 560;      // aceleração perto do máximo
const FSC_COAST = 360;           // atrito das rodas, soltando a direção
const FSC_COAST_K = 0.34;        // e a parte que cresce com a velocidade (ar)
const FSC_BRAKE = 2800;          // ↓ no chão: toe-stop
const FSC_SKID = 2500;           // virando contra a velocidade
const FSC_SKID_MIN = 300;        // abaixo disto é só mudar de direção
const FSC_BLOCK_DRAG = 1500;     // bloqueando, os patins continuam rolando um pouco
const FSC_LAND_DRAG = 420;       // pouso quase não freia
const FSC_DASH_K = 0.74;         // a remada (toque duplo) dá este tanto do dash; nunca tira velocidade
const FSC_BUMP_V = 520;          // bater no oponente acima disto é um tranco
// ---- golpes rolando ----
const FSC_CARRY = 0.82;          // parte da velocidade que o golpe leva junto
const FSC_CARRY_FADE = 1800;     // quanto o impulso do golpe se perde por segundo
const FSC_CARRY_HIT = 0.3;       // o que sobra dele quando o golpe conecta
const FSC_KB_K = 0.3, FSC_KB_MAX = 280;   // empurrão extra no oponente por velocidade
// ---- embalo ----
const FSC_ROLL_MAX = 100;
const FSC_ROLL_SPEED = 0.34;    // ganho por quadro na velocidade máxima
const FSC_ROLL_SPEED_MIN = 260;  // abaixo disto andar não dá Embalo
const FSC_ROLL_STOP = 0.22;      // perda por quadro parada
const FSC_ROLL_STOP_V = 70;
const FSC_ROLL_BLOCK = 0.42;     // perda por quadro bloqueando
const FSC_ROLL_BLOCK_HIT = 5;    // e por golpe bloqueado
const FSC_ROLL_HURT = 0.1;       // perda por ponto de dano recebido
const FSC_ROLL_HURT_BASE = 2;     // e a parte fixa de cada golpe levado
const FSC_ROLL_FRESH = 11;        // golpe novo que acerta
const FSC_ROLL_FRESH_BLOCK = 2;  // golpe novo bloqueado
const FSC_ROLL_REPEAT = 7;       // repetir golpe
const FSC_ROLL_SKID = 3;         // derrapagem de alta velocidade
const FSC_ROLL_PIPE = 20;        // meia-lua
const FSC_POWER = 0.3;           // +30% de dano com o Embalo cheio
const FSC_BASE_K = 1.2;          // acerto fino do dano de todos os golpes
const FSC_REACH = 32;            // e tanto de alcance
const FSC_DULL_K = 0.82;         // golpe repetido bate mais fraco
const FSC_HISTORY = 8;
// ---- meia-lua ----
const FSC_PIPE_V = 720;          // velocidade mínima para subir
const FSC_PIPE_R = 200;          // raio da curva
const FSC_PIPE_HIP = 60;         // altura do quadril: a âncora anda por dentro da curva
const FSC_PIPE_UP = 22, FSC_PIPE_HANG = 5, FSC_PIPE_DOWN = 18;
const FSC_PIPE_RISE_K = 0.45, FSC_PIPE_RISE_MIN = 60, FSC_PIPE_RISE_MAX = 240;
const FSC_PIPE_EXIT = 900;       // a volta sai sempre pelo menos nesta velocidade
// ---- rastro ----
const FSC_TRAIL_ON = 67;
const FSC_TRAIL_V = 320;
const FSC_TRAIL_BIN = 50;        // o chão riscado é guardado em pedaços desta largura
const FSC_TRAIL_LIFE = 360;      // 6 s
const FSC_TRAIL_MAX = 44;
const FSC_TRAIL_DMG = 3;
const FSC_TRAIL_CD = 20;         // no máximo 3 toques (9 de dano) por segundo
// ---- zona ----
const FSC_ZONE_T = 300;
const FSC_ZONE_FOE = 0.82;
const FSC_ZONE_AFTER = 40;
const FSC_ZONE_SKIP = 5;         // a cada tantos quadros de recuperação, pula um
const FSC_ZONE_HURT = 0.7;       // apanhar encurta a Zona (quadros por dano)

const FSC_ARM = ['sh', 'eF', 'hF'];
const FSC_ARM2 = ['sh', 'eB', 'hB'];
const FSC_FIST = ['eF', 'hF'];
const FSC_ELBOW = ['sh', 'eF'];
const FSC_LEG = ['kF', 'fF'];
const FSC_LEG_HIP = ['hip', 'kF', 'fF'];
const FSC_HEEL = ['kB', 'fB'];
const FSC_HEEL_HIP = ['hip', 'kB', 'fB'];
const FSC_HEAD = ['neck', 'head'];
const FSC_BODY = ['hip', 'neck'];
const FSC_FREE = new Set(['idle', 'walk', 'run', 'brake']);
const FSC_HELD = new Set(['hitstun', 'juggle']);

const fscLim = () => ARENA.half - ARENA.wallPad;
const fscPower = F => FSC_BASE_K * (1 + FSC_POWER * (F.fscRoll || 0) / FSC_ROLL_MAX);
const fscVariety = F => new Set(F.fscLast || []).size;
const fscInZone = F => (F.fscZoneT || 0) > 0;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function fscInit(M, F, O) {
  if (F.fscRound === M.round) return;
  F.fscRound = M.round;
  ST.fscPipe = fscPipeStep; // o estado da parede é da Faísca; `ST` só existe depois dos golpes carregarem
  F.fscRoll = 0; F.fscZoneT = 0; F.fscPrevV = 0; F.fscCarry = 0; F.fscSkidT = 0; F.fscBrakeT = 0;
  F.fscLast = []; F.fscScore = 0; F.fscFresh = false; F.fscScored = -1; F.fscDullAt = -1;
  F.fscTrail = []; F.fscTrailCd = 0; F.fscPipe = null; F.fscTrickCd = 0; F.fscBumpCd = 0;
  void O;
}
function fscAddRoll(F, n) {
  if (fscInZone(F)) return;
  F.fscRoll = clamp(F.fscRoll + n, 0, FSC_ROLL_MAX);
}
function fscTrick(M, F, text, pts, fresh) {
  if (pts > 0) F.fscScore += pts;
  emit(M, 'fscTrick', F, { text, pts, fresh, variety: fscVariety(F) });
}

// ---------- rastro ----------
function fscLayTrail(M, F) {
  const b = Math.round(F.x / FSC_TRAIL_BIN), until = M.frame + FSC_TRAIL_LIFE;
  const old = F.fscTrail.find(q => q.b === b);
  if (old) { old.t = until; return; }
  F.fscTrail = F.fscTrail.length >= FSC_TRAIL_MAX ? F.fscTrail.slice(1) : F.fscTrail;
  F.fscTrail = F.fscTrail.concat([{ b, x: b * FSC_TRAIL_BIN, t: until }]);
}
function fscTrailStep(M, F, O) {
  if (F.fscTrailCd > 0) F.fscTrailCd--;
  if (F.fscTrail.some(q => q.t <= M.frame)) F.fscTrail = F.fscTrail.filter(q => q.t > M.frame);
  const onGround = F.y >= -1 && F.st !== 'hitstun' && F.st !== 'juggle' && F.st !== 'down';
  if (onGround && Math.abs(F.vx) > FSC_TRAIL_V && (F.fscRoll >= FSC_TRAIL_ON || fscInZone(F))) fscLayTrail(M, F);
  if (F.fscTrailCd > 0 || !F.fscTrail.length || O.y < -6 || O.hp <= 1 || isInvulnerable(O) || O.st === 'cineVictim') return;
  const b = Math.round(O.x / FSC_TRAIL_BIN);
  if (!F.fscTrail.some(q => q.b === b)) return;
  O.hp = Math.max(1, O.hp - FSC_TRAIL_DMG);
  F.fscTrailCd = FSC_TRAIL_CD;
  emit(M, 'fscBurn', F, { target: O.slot, px: O.x, dmg: FSC_TRAIL_DMG });
}

// ---------- passo por quadro (antes do estado) ----------
function fscOnTick(M, F, O) {
  fscInit(M, F, O);
  F.fscPrevV = F.vx;
  if (F.fscTrickCd > 0) F.fscTrickCd--;
  if (F.fscBumpCd > 0) F.fscBumpCd--;
  // apanhou em cima da parede: a gravidade volta
  if (F.st !== 'fscPipe' && F.fscPipe) { F.fscPipe = null; F.grav = 1; F.noPush = 0; }
  // os trilhos dos combos (fscRide) tiram a gravidade: acabou o golpe, ela volta
  if (F.grav === 0 && F.st !== 'fscPipe' && (F.st !== 'attack' || !moveOf(F).multi)) F.grav = 1;
  if (M.phase !== 'fight' || M.cine || F.hp <= 0) return;
  if (F.fscZoneT > 0) {
    O.moveK = Math.min(O.moveK, FSC_ZONE_FOE); O.moveT = Math.max(O.moveT, 2);
    F.fscRoll = FSC_ROLL_MAX;
    if (--F.fscZoneT <= 0) { F.fscZoneT = 0; F.fscRoll = FSC_ZONE_AFTER; emit(M, 'fscZone', F, { on: false }); }
  } else if (F.fscRoll >= FSC_ROLL_MAX) {
    F.fscZoneT = FSC_ZONE_T;
    emit(M, 'fscZone', F, { on: true });
    fscTrick(M, F, 'NA ZONA', 1000, true);
  }
  const v = Math.abs(F.vx);
  if (FSC_FREE.has(F.st) || F.st === 'air' || F.st === 'dash' || F.st === 'fscPipe' || F.st === 'attack') {
    if (v > FSC_ROLL_SPEED_MIN) fscAddRoll(F, FSC_ROLL_SPEED * v / FSC_TOP);
    else if (v < FSC_ROLL_STOP_V && F.y >= 0 && F.st !== 'attack') fscAddRoll(F, -FSC_ROLL_STOP);
  } else if (F.st === 'block' || F.st === 'blockstun') fscAddRoll(F, -FSC_ROLL_BLOCK);
  fscTrailStep(M, F, O);
}

// ---------- os patins (depois do estado, antes da física) ----------
// bater no oponente em pé: ela para no corpo dele em vez de atropelar ou atravessar (a largura de cada um no tamanho dele,
// gancho genérico F.sizeK)
function fscBumpLimit(M, F, O, v) {
  if (F.noPush || O.noPush || F.y < -130 || O.y < -130 || O.st === 'down' || O.st === 'ko' || O.st === 'koDown' || O.st === 'cine' || O.st === 'cineVictim') return v;
  const dir = sgn(O.x - F.x);
  if (!dir || v * dir <= 0) return v;
  const gap = Math.abs(O.x - F.x) - 28 * (charOf(F).R.s * sizeOf(F) + charOf(O).R.s * sizeOf(O));
  const lim = Math.max(0, gap / DT) + Math.max(0, O.vx * dir) + 24;
  if (Math.abs(v) <= lim) return v;
  if (Math.abs(v) > FSC_BUMP_V && F.fscBumpCd <= 0) { F.fscBumpCd = 30; fscAddRoll(F, -3); emit(M, 'fscBump', F, { v: Math.abs(v), px: (F.x + O.x) / 2 }); }
  return dir * lim;
}
// a distância máxima da luta: em vez de arrastar o oponente, ela encosta no limite
function fscSepLimit(F, O, v) {
  const away = sgn(F.x - O.x);
  if (!away || v * away <= 0) return v;
  const room = ARENA.maxSep - Math.abs(F.x - O.x);
  const lim = Math.max(0, room / DT) + Math.max(0, O.vx * away);
  return Math.abs(v) > lim ? away * lim : v;
}

function fscSkate(M, F, O, v0) {
  const dir = held(F, IN.RIGHT) === held(F, IN.LEFT) ? 0 : held(F, IN.RIGHT) ? 1 : -1;
  const speed = Math.abs(v0);
  let v = v0, skid = false;
  if (held(F, IN.DOWN) && speed > 20) {
    v = approach(v0, 0, FSC_BRAKE * DT);
    F.fscBrakeT++;
    if (F.fscBrakeT === 1 && speed > 480) emit(M, 'fscSkid', F, { v: speed, dir: sgn(v0), toe: true });
  } else if (dir === 0) {
    F.fscBrakeT = 0;
    v = approach(v0, 0, (FSC_COAST + speed * FSC_COAST_K) * DT);
  } else if (dir * v0 < -FSC_SKID_MIN) {
    // virou contra a velocidade: o corpo deita, as rodas gritam, e isso custa tempo
    F.fscBrakeT = 0;
    v = approach(v0, 0, FSC_SKID * DT);
    skid = true;
  } else {
    F.fscBrakeT = 0;
    const fwd = dir * F.face > 0, top = (fwd ? FSC_TOP : FSC_TOP_BACK) * F.moveK;
    const along = dir * v0;
    if (along < top) v = dir * Math.min(top, along + lerp(FSC_ACCEL_LOW, FSC_ACCEL_HIGH, clamp(along / FSC_TOP, 0, 1)) * F.moveK * (fwd ? 1 : FSC_BACK_ACCEL) * DT);
    else v = dir * approach(along, top, (FSC_COAST + speed * FSC_COAST_K) * DT); // veio rápido demais: só perde o que sobra
  }
  if (skid) {
    if (F.fscSkidT === 0 && speed > FSC_PIPE_V * 0.8) {
      emit(M, 'fscSkid', F, { v: speed, dir: sgn(v0) });
      if (F.fscTrickCd <= 0) { F.fscTrickCd = 50; fscAddRoll(F, FSC_ROLL_SKID); fscTrick(M, F, 'DERRAPA', 60, true); }
    }
    F.fscSkidT++;
  } else F.fscSkidT = 0;
  return fscSepLimit(F, O, fscBumpLimit(M, F, O, v));
}

function fscAfterState(M, F, O) {
  fscInit(M, F, O);
  const st = F.st, v0 = F.fscPrevV;
  if (st !== 'attack') F.fscCarry = 0;
  if (FSC_FREE.has(st) && F.y >= -0.5) {
    if (st === 'brake') {
      // no chão ela não "freia correndo": sai da corrida e continua deslizando
      if (M.events.length && M.events[M.events.length - 1].type === 'brake') M.events.pop();
      go(F, 'idle');
    }
    F.vx = fscSkate(M, F, O, v0);
    if (fscPipeReady(F, O)) fscPipeEnter(M, F, O);
    return;
  }
  F.fscSkidT = 0;
  if (st === 'land') { F.vx = fscBumpLimit(M, F, O, approach(v0, 0, FSC_LAND_DRAG * DT)); return; }
  if (st === 'block') { F.vx = approach(v0, 0, FSC_BLOCK_DRAG * DT); return; }
  if (st === 'dash') {
    // a remada: soma, não troca. Quem já vinha rápido continua rápido
    const f = F.face, fast = Math.max(F.vx * f * FSC_DASH_K, v0 * f);
    F.vx = fscBumpLimit(M, F, O, f * fast);
    return;
  }
  if (st === 'prejump') { F.vx = v0; return; }
  // pulo não perde velocidade: o impulso das rodas continua no ar
  if (st === 'air' && F.sf === 0 && (F.anim === 'jump' || F.anim === 'jumpB' || F.anim === 'jump2' || F.anim === 'jump2b')) {
    if (v0 * F.vx >= 0 && Math.abs(v0) > Math.abs(F.vx)) F.vx = v0;
    return;
  }
  if (st === 'attack') {
    const mv = moveOf(F);
    if (!mv) return;
    if (F.fscCarry) {
      if (F.y < -1 || mv.air) F.fscCarry = 0;
      else {
        const c = fscBumpLimit(M, F, O, F.fscCarry);
        F.vx += fscSepLimit(F, O, c);
        F.fscCarry = c === F.fscCarry ? approach(F.fscCarry, 0, FSC_CARRY_FADE * DT) : 0;
      }
    }
    // na Zona, as recuperações encurtam de leve
    if (F.fscZoneT > 0 && F.mf > mv.s + mv.a && F.mf < mv.total - 2 && F.sf % FSC_ZONE_SKIP === 0) F.mf++;
  }
}

// ---------- meia-lua na parede ----------
function fscPipeReady(F, O) {
  const side = sgn(F.vx), lim = fscLim();
  if (!side || Math.abs(F.vx) < FSC_PIPE_V || F.y < -0.5) return false;
  if (F.x * side < lim - FSC_PIPE_R) return false;
  // se a parede passa da distância máxima da luta, a subida arrastaria o oponente
  return Math.abs(side * lim - O.x) <= ARENA.maxSep;
}
function fscPipeEnter(M, F, O) {
  const side = sgn(F.vx), lim = fscLim(), v = Math.abs(F.vx);
  F.fscPipe = {
    side, v, t: 0,
    L: (FSC_PIPE_R - FSC_PIPE_HIP) * Math.PI / 2 + clamp((v - FSC_PIPE_V) * FSC_PIPE_RISE_K + FSC_PIPE_RISE_MIN, FSC_PIPE_RISE_MIN, FSC_PIPE_RISE_MAX),
    atk: false,
  };
  F.face = side; F.grav = 0; F.noPush = 1; F.mv = null;
  go(F, 'fscPipe', 'fscPipe');
  emit(M, 'fscPipeIn', F, { side, v });
  void O;
}
// quadro → distância já andada na curva: sobe freando, segura em cima e desce acelerando
function fscPipeDist(p) {
  const t = p.t;
  if (t <= FSC_PIPE_UP) return p.L * Ease.o2(t / FSC_PIPE_UP);
  if (t <= FSC_PIPE_UP + FSC_PIPE_HANG) return p.L;
  return p.L * (1 - Ease.i2(Math.min(1, (t - FSC_PIPE_UP - FSC_PIPE_HANG) / FSC_PIPE_DOWN)));
}
function fscPipePoint(p, s) {
  const r = FSC_PIPE_R - FSC_PIPE_HIP, arc = r * Math.PI / 2, lim = fscLim();
  const cx = p.side * (lim - FSC_PIPE_R);
  if (s <= arc) {
    const th = s / r;
    return { x: cx + p.side * r * Math.sin(th), y: -r * (1 - Math.cos(th)), th };
  }
  return { x: cx + p.side * r, y: -r - (s - arc), th: Math.PI / 2 };
}
function fscPipeStep(M, F, O) {
  const p = F.fscPipe;
  if (!p) { F.grav = 1; toNeutral(F, O); return; }
  p.t++;
  if (!p.atk && pressed(M, F, IN.LIGHT | IN.KICK | IN.HEAVY, 4) && p.t > FSC_PIPE_UP - 8) { p.atk = true; consume(M, F, IN.LIGHT | IN.KICK | IN.HEAVY); }
  const total = FSC_PIPE_UP + FSC_PIPE_HANG + FSC_PIPE_DOWN;
  const pt = fscPipePoint(p, fscPipeDist(p));
  F.vx = (pt.x - F.x) / DT; F.vy = (pt.y - F.y) / DT;
  const deg = pt.th / DEG;
  if (p.t <= FSC_PIPE_UP) F.af = deg;
  else if (p.t <= FSC_PIPE_UP + FSC_PIPE_HANG) F.af = 90 + 10 * (p.t - FSC_PIPE_UP) / FSC_PIPE_HANG;
  else F.af = 100 + (90 - deg);
  if (p.t === FSC_PIPE_UP + 2) { F.face = -p.side; emit(M, 'fscPipeTop', F, { side: p.side, y: pt.y }); }
  if (p.t < total) return;
  // volta: mesma velocidade, um pouco mais, e o Embalo da manobra
  const vOut = -p.side * clamp(p.v, FSC_PIPE_EXIT, FSC_TOP * 1.08);
  F.fscPipe = null; F.grav = 1; F.noPush = 0;
  F.x = pt.x; F.y = 0; F.vy = 0; F.vx = vOut; F.fscPrevV = vOut;
  fscAddRoll(F, FSC_ROLL_PIPE);
  fscTrick(M, F, 'MEIA-LUA', 300 + Math.round(p.v * 0.2), true);
  emit(M, 'fscPipeOut', F, { side: p.side, v: Math.abs(vOut) });
  if (p.atk) { faceOpponent(F, O); startMove(M, F, 'KP', 0); F.fscCarry = vOut * FSC_CARRY; return; }
  faceOpponent(F, O);
  go(F, 'idle');
}

// ---------- ganchos do lutador ----------
function fscOnStart(M, F, O, id, mv) {
  fscInit(M, F, O);
  // uma manobra por sequência conta; repetir uma das últimas 8 tira Embalo (o supremo não entra na conta)
  if (!mv.super) {
    const fresh = !F.fscLast.includes(id);
    F.fscLast = F.fscLast.concat([id]).slice(-FSC_HISTORY);
    F.fscFresh = fresh;
    if (!fresh) {
      fscAddRoll(F, -FSC_ROLL_REPEAT);
      F.fscDullAt = M.frame;
      if (F.fscTrickCd <= 0) { F.fscTrickCd = 20; fscTrick(M, F, 'REPETIU', 0, false); }
    }
  }
  // só o golpe que sai do neutro leva o impulso: dentro de um combo, quem manda é a sequência
  F.fscCarry = !mv.air && !mv.noCarry && !mv.super && F.str.length === 1 ? F.fscPrevV * FSC_CARRY : 0;
}
function fscModHit(M, A, D, h, p, P) {
  fscInit(M, A, D);
  let k = fscPower(A);
  if (!P && A.fscDullAt === A.mvAt) k *= FSC_DULL_K;
  const out = Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
  if (h.cine) { out.cine = fscUltimaId(A); return out; }
  // o golpe que chega rolando empurra mais
  const v = !P && A.fscCarry ? Math.abs(A.fscCarry) : 0;
  if (v > 0 && h.kb[0] > 0) {
    const extra = Math.min(FSC_KB_MAX, v * FSC_KB_K);
    out.kb = [h.kb[0] + extra, h.kb[1]];
  }
  return out;
}
// o alcance cresce com o Embalo: a caixa do golpe se estica para a frente
function fscHitPortal(M, A, D, h, box) {
  const r = FSC_REACH * (A.fscRoll || 0) / FSC_ROLL_MAX;
  if (r < 3) return null;
  const b = A.face > 0 ? [box[0], box[1], box[2] + r, box[3]] : [box[0] - r, box[1], box[2] + r, box[3]];
  return [{ box: b, dir: sgn(D.x - A.x) || A.face }];
}
function fscOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit' && r !== 'block') return;
  if (P) { if (r === 'hit') fscAddRoll(A, 2); return; }
  const mv = moveOf(A);
  if (A.fscCarry) A.fscCarry *= FSC_CARRY_HIT;
  if (!mv || A.fscScored === A.mvAt || mv.super) return;
  A.fscScored = A.mvAt;
  if (!A.fscFresh) return;
  fscAddRoll(A, r === 'hit' ? FSC_ROLL_FRESH : FSC_ROLL_FRESH_BLOCK);
  if (r === 'hit') fscTrick(M, A, mv.name, Math.round((60 + h.dmg * 5) * (1 + fscVariety(A) / FSC_HISTORY)), true);
}
function fscOnDefend(M, D, A, r, h) {
  fscInit(M, D, A);
  if (r === 'block') { fscAddRoll(D, -FSC_ROLL_BLOCK_HIT); return; }
  if (r !== 'hit') return;
  fscAddRoll(D, -FSC_ROLL_HURT_BASE - h.dmg * FSC_ROLL_HURT);
  if (D.fscZoneT > 0) D.fscZoneT = Math.max(1, D.fscZoneT - Math.round(h.dmg * FSC_ZONE_HURT));
}

Object.assign(CHAR_DEFS.spark, { onTick: fscOnTick, afterState: fscAfterState, onStart: fscOnStart, modHit: fscModHit, onContact: fscOnContact, onDefend: fscOnDefend, hitPortal: fscHitPortal, absorbHit: fscAbsorbHit });

// o Powerslide passa por baixo de golpes altos: deitada, nada que venha `high` a pega
function fscAbsorbHit(M, D, A, h) {
  if (D.st !== 'attack' || D.mv !== 'SF' || h.h !== 'high' || h.unblock || h.cine) return false;
  const mv = moveOf(D);
  if (!mv || D.mf < FSC_SLIDE_UNDER[0] || D.mf > FSC_SLIDE_UNDER[1]) return false;
  if (!D.fscUnderAt || M.frame - D.fscUnderAt > 20) { D.fscUnderAt = M.frame; fscAddRoll(D, 4); fscTrick(M, D, 'POR BAIXO', 120, true); }
  return true;
}
const FSC_SLIDE_UNDER = [6, 26];

// ---------- ajudas de roteiro ----------
// a etapa 2 alcança sempre: a Faísca empurra longe, então persegue até ficar a `gap`, sem passar do oponente
function fscChase(F, O, gap, maxV = 1300) {
  const dir = sgn(O.x - F.x) || F.face;
  const d = Math.abs(O.x - F.x) - gap;
  F.vx = dir * clamp(d * 16, -maxV * 0.3, maxV);
}
// anda da posição do primeiro quadro até x1 em n quadros
function fscGlideTo(F, f, f0, n, x1, curve = 'io') {
  if (f === f0) F.fscGl = { x0: F.x, x1 };
  const V = F.fscGl;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease[curve]((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.fscGl = null;
}
// o lado de lá do oponente, a `gap` dele; na parede, fica do lado de cá
function fscOtherSide(F, O, gap) {
  const side = sgn(O.x - F.x) || F.face, lim = fscLim();
  const x = O.x + side * gap;
  return Math.abs(x) > lim - 4 ? F.x : x;
}
const fscFaceFoe = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// junta da pose do quadro f do golpe atual, em relação à âncora de F (x à frente)
function fscJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica grudado num ponto da pose (o braço no grind, o peito na rampa), desde que o primeiro acerto
// tenha entrado. Solta sozinho no último quadro
function fscGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !FSC_HELD.has(O.st) || O.hp <= 0) return false;
  const p = fscJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = fscLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  const ty = Math.min(o.floor ? 0 : -2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun' && ty < -2) { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = O.st === 'juggle' ? 0.01 : 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (f === f1) { O.noPush = 0; O.grav = 1; }
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.spark.poses, fscPoses({
  // cotovelada de passagem: não para, o cotovelo só sai do corpo
  fscElbowW: { hip: [-10, -64], ln: 12, hd: -6, hF: [6, 2], hB: [-20, 18], fF: [32, 0], fB: [-36, 0] },
  fscElbow: { hip: [14, -60], ln: 30, hd: -18, hF: [60, -22], hB: [-30, 16], fF: [52, 0], fB: [-40, 0] },
  fscElbowEnd: { hip: [8, -62], ln: 24, hd: -14, hF: [44, 2], hB: [-30, 18], fF: [46, 0], fB: [-38, 0] },
  // cruzado de rolê: a mão de trás atravessa, o quadril gira sobre as rodas
  fscCrossW: { hip: [-8, -62], ln: 14, hd: -6, hF: [20, 10], hB: [-24, -8], fF: [36, 0], fB: [-38, 0] },
  fscCross: { hip: [16, -58], ln: 32, hd: -20, hF: [-8, 18], hB: [66, -22], fF: [56, 0], fB: [-40, -4] },
  // giro de cotoveleira: dá uma volta inteira no patim da frente
  fscSpinA: { hip: [0, -68], ln: 10, hd: -8, hF: [40, -20], hB: [-40, -18], fF: [10, 0], fB: [-24, 0] },
  fscSpinHit: { hip: [18, -62], ln: 28, hd: -14, hF: [64, -30], hB: [-46, -6], fF: [40, 0], fB: [-38, -6] },
  // pancada de capacete: a mão segura a jaqueta, o corpo inteiro vem atrás do capacete
  fscHelmW: { hip: [-18, -70], ln: -22, hd: -18, hF: [10, 20], hB: [-34, 6], fF: [24, 0], fB: [-44, 0] },
  fscHelm: { hip: [24, -54], ln: 52, hd: 22, hF: [10, 40], hB: [-34, 26], fF: [62, 0], fB: [-50, 0] },
  fscHelmEnd: { hip: [16, -58], ln: 34, hd: 2, hF: [26, 30], hB: [-32, 24], fF: [54, 0], fB: [-44, 0] },
  // ombrada a mil: duas remadas e o ombro na frente
  fscShoulderW: { hip: [-12, -56], ln: 26, hd: -18, hF: [-14, 26], hB: [-30, 18], fF: [30, 0], fB: [-54, -8] },
  fscShoulder: { hip: [34, -56], ln: 46, hd: -30, hF: [32, 20], hB: [-44, 6], fF: [70, 0], fB: [-48, -8] },
  fscShoulderEnd: { hip: [24, -60], ln: 30, hd: -16, hF: [40, 12], hB: [-40, 12], fF: [62, 0], fB: [-46, 0] },
  // kickflip: agacha fundo, o patim sobe girando, e o corpo vem atrás
  fscFlipW: { hip: [-4, -42], ln: 34, hd: -8, hF: [22, 36], hB: [-22, 32], fF: [36, 0], fB: [-36, 0] },
  fscFlipHit: { hip: [4, -84], ln: -24, hd: -8, hF: [18, 8], hB: [-34, 6], fF: [76, -102], fB: [-14, -6] },
  fscFlipTop: { hip: [2, -90], ln: -32, hd: -10, hF: [8, 2], hB: [-36, -4], fF: [30, -154], fB: [-12, -12] },
  // patada de roda: a sola inteira, com as rodas girando
  fscPawW: { hip: [-10, -68], ln: 4, hd: -4, hF: [24, 8], hB: [-22, 18], fF: [26, -40], fB: [-22, 0] },
  fscPaw: { hip: [-6, -68], ln: -18, hd: 2, hF: [12, 14], hB: [-26, 16], fF: [88, -44], fB: [-22, 0] },
  // risca-canela: deita para trás, e a roda risca o chão
  fscScrapeW: { hip: [-8, -48], ln: 22, hd: -6, hF: [18, 30], hB: [-20, 30], fF: [32, 0], fB: [-38, 0] },
  fscScrape: { hip: [2, -36], ln: -6, hd: 6, hF: [4, 44], hB: [-46, 34], fF: [96, -2], fB: [-34, 0] },
}));

MOVES.spark = {
  // cotovelada de passagem: curta e sem parar de rolar
  L1: {
    name: 'Cotovelada de Passagem', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'fscElbowW', 'o'], [5, { p: 'fscElbow', gh: 0.5 }, 'snap'], [8, 'fscElbow'], [12, 'fscElbowEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 40], [8, 0]],
    hits: [{ f: 5, n: 3, seg: FSC_ARM, pad: 17, dmg: 28, stun: 18, bstun: 10, kb: [200, 0], stop: 4, h: 'mid', fx: 'fscHit', sfx: 'fscHit' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 14],
  },
  // cruzado de rolê
  L2: {
    name: 'Cruzado de Rolê', s: 5, a: 3, r: 12,
    anim: [[0, 'fscElbow'], [3, { p: 'fscCrossW', gh: 0.2 }, 'o'], [5, { p: 'fscCross', gh: 0.6 }, 'snap'], [8, 'fscCross'], [13, { p: 'fscCross', hB: [46, 2] }, 'o'], [20, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 6) fscChase(F, O, 62, 900); },
    hits: [{ f: 5, n: 3, seg: FSC_ARM2, pad: 18, dmg: 30, stun: 21, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'fscHit', sfx: 'fscHit' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 16],
  },
  // giro de cotoveleira: uma volta inteira no patim da frente
  L3: {
    name: 'Giro de Cotoveleira', s: 7, a: 4, r: 15,
    anim: [
      [0, 'fscCross'], [3, { p: 'fscSpinA', turn: 0.6, gh: 0.3 }, 'i2'], [6, { p: 'fscSpinA', turn: 1.5, gh: 0.6 }], [7, { p: 'fscSpinHit', turn: 2, gh: 1 }, 'snap'], [11, { p: 'fscSpinHit', turn: 2, gh: 0.3 }],
      [18, { p: 'fscSpinHit', turn: 2, hip: [10, -64], hF: [46, -8] }, 'o'], [26, { p: 'ready', turn: 2 }, 'sine'],
    ],
    script(M, F, O, f) { if (f <= 7) fscChase(F, O, 70, 1000); },
    hits: [{ f: 7, n: 4, seg: FSC_ARM, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'high', fx: 'fscHitBig', sfx: 'fscHitBig', big: 1 }],
    ev: [[3, 'fscSpinFx']],
    cancel: ['S', 'X'], cw: [7, 21],
  },
  // pancada de capacete: lento, pesado, e o único golpe em que ela usa a cabeça
  H: {
    name: 'Pancada de Capacete', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'fscHelmW', gh: 0.1 }, 'o'], [11, { p: 'fscHelmW', ln: -28, hip: [-22, -72] }], [14, { p: 'fscHelm', gh: 1 }, 'snap'], [18, 'fscHelm'], [27, 'fscHelmEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, -60], [12, 0], [14, 520], [18, 90], [20, 0]],
    hits: [{ f: 14, n: 4, seg: [FSC_HEAD, FSC_BODY], pad: 26, dmg: 78, stun: 26, bstun: 17, kb: [400, 0], stop: 9, h: 'high', fx: 'fscHelmHit', sfx: 'fscHelm', g: 36, big: 1, chip: 2 }],
    ev: [[14, 'fscPush']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // ombrada a mil: joga na parede
  HF: {
    name: 'Ombrada a Mil', s: 12, a: 6, r: 20,
    anim: [[0, 'ready'], [5, { p: 'fscShoulderW', gh: 0.2 }, 'o'], [10, { p: 'fscShoulderW', fB: [-62, -14] }], [12, { p: 'fscShoulder', gh: 1 }, 'snap'], [18, { p: 'fscShoulder', gh: 0.5 }], [26, { p: 'fscShoulderEnd', gh: 0.1 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 1150], [17, 760], [22, 0]],
    hits: [{ f: 12, n: 6, seg: [FSC_BODY, FSC_ELBOW], pad: 26, dmg: 74, stun: 28, bstun: 16, kb: [820, -160], stop: 9, wb: true, h: 'mid', fx: 'fscHitBig', sfx: 'fscHitBig', big: 1, chip: 3 }],
    ev: [[5, 'fscPush'], [11, 'fscGrindFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // kickflip: o patim sobe girando e leva o oponente (pule para perseguir)
  HU: {
    name: 'Kickflip', s: 10, a: 6, r: 20,
    anim: [[0, 'ready'], [5, { p: 'fscFlipW', gh: 0.2 }, 'o'], [10, { p: 'fscFlipHit', gh: 1 }, 'snap'], [13, { p: 'fscFlipTop', gh: 0.7 }], [16, { p: 'fscFlipTop', gh: 0.3 }], [26, { p: 'fscFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 190], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: FSC_LEG_HIP, pad: 24, dmg: 60, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'fscKick', sfx: 'fscKick', big: 1, jp: 0, chip: 2 }],
    ev: [[10, 'fscWheelFlash']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  // patada de roda: empurra no chão
  K: {
    name: 'Patada de Roda', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'fscPawW', 'o'], [7, { p: 'fscPaw', gh: 0.6 }, 'snap'], [11, 'fscPaw'], [24, 'ready', 'sine']],
    vel: [[0, 0], [5, 130], [8, 0]],
    hits: [{ f: 7, n: 4, seg: FSC_LEG, pad: 20, dmg: 44, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'fscKick', sfx: 'fscKick' }],
    ev: [[7, 'fscWheelFlash']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  // risca-canela: derruba, com a roda riscando o chão
  KD: {
    name: 'Risca-Canela', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'fscScrapeW', 'o'], [8, { p: 'fscScrape', gh: 0.7 }, 'snap'], [13, 'fscScrape'], [21, 'fscScrapeW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 60], [12, 0]],
    hits: [{ f: 8, n: 5, seg: FSC_LEG, pad: 18, dmg: 44, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' }],
    ev: [[8, 'fscGrindFx']],
    cancel: ['S', 'X'], cw: [8, 20],
  },
};

// plano de investida: chega embalada e não para. As rotas completas e o `aiHook` ficam em spark-special.js e spark-plus.js
AI_DATA.spark = {
  plan: 'rush', range: 130, keep: 240, poke: ['L1', 'K', 'KD', 'HF'], far: ['SN'], mid: ['SN', 'SF', 'HF', 'SD'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
