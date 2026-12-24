// Geleira, o Monge Feiticeiro do Gelo (dados) — a mecânica ESPELHOS DE GEADA, os golpes de base (o toque de geada, a
// lasca do espelho, a lâmina de geada, a lança de gelo, o pingente invertido, a sandália, a rasteira e os aéreos) e os
// projéteis que ela usa (o raio de frio, a lança do chão e o gerente). Os outros golpes ficam em geleira-special.js
// (especiais, HD, HB, supremo e IA), geleira-plus.js (direções, aéreos de ↓ e o combo neutro) e geleira-combos.js
// (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA — ESPELHOS DE GEADA (regras e números em docs/magos/ficha-geleira.md): espelhos de gelo no palco (F.glrEsp,
// até 3, e a lente), raios de frio que refletem e esfriam (Frio 0 a 3: Lento, Cristal, degelo) e espelhos que seguram
// os tiros do rival e racham com os golpes dele. Tudo é estado da simulação, igual no slot 0 e no 1, prefixo `glr`.
//
// SIMETRIA (slot 0 e slot 1). Ordem do quadro: passo do slot 0, passo do slot 1, empurrões, projStep, combatStep. Tudo o
// que lê ou escreve o rival mora em projStep (o gerente PROJ.glrGerente e os passos dos raios) ou em onContact (que roda
// em projStep e combatStep); os roteiros dos golpes só leem a posição dele do fim do quadro anterior (glrFoe).
//
// ENTIDADE SEM CORPO (o gerente). Mora em M.projectiles só para andar em projStep, mas ninguém pode lê-lo como tiro: é
// `solid` (o motor e as buscas pulam), fica em x = 1e6 e y = -9000 e o DONO é o rival (P.owner = 1 - slot): quem procura
// "projétil do rival" não acha, e quem procura "projétil meu" pula o que é sólido (o molde é o relógio do Mestre das
// Horas). O slot do monge fica em P.glr. Ele vai para o começo da lista: anda antes de qualquer tiro.
'use strict';

const GLR_ESP_MAX = 3, GLR_ESP_VIDA = 480, GLR_ESP_RACHAS = 3, GLR_ESP_ALT = 160, GLR_ESP_MEIA = 16;
const GLR_ESP_ATRAS = 110, GLR_ESP_MIN = 200, GLR_ESP_LONGE = 760, GLR_ESP_COSTAS = 95, GLR_ESP_JUNTO = 60, GLR_ESP_PAREDE = 10;
const GLR_RAIO_V = 1000, GLR_RAIO_DV = 140, GLR_RAIO_VIDA = 140, GLR_RAIO_Y = -100, GLR_RAIO_TETO = -900, GLR_FRIO_MAX = 3;
// teto de reflexões: a 5ª lâmina que o raio toca o estilhaça (dois espelhos frente a frente seguravam o raio a vida inteira)
const GLR_REF_MAX = 4, GLR_ESP_DIANTE = 140;
const GLR_DANO = [30, 38, 46, 54], GLR_LASCA = [3, 4, 5, 6], GLR_DESGASTE = [12, 22, 32, 42];
const GLR_LENTO = [null, [0.75, 60], [0.6, 90], [0.6, 90]];
const GLR_CRISTAL = 70, GLR_DEGELO = 300, GLR_GELO_MEM = 240;
const GLR_LANCA_DANO = 30, GLR_LANCA_FRIO = 8, GLR_LANCA_ATRASO = 5;
const GLR_OFF = 1e6, GLR_FAR = -9000;
const GLR_KINDS = ['reto', 'alto', 'baixo'];

// linhas de juntas: o braço com o espelho, só o disco, as pernas
const GLR_SEG_ESP = ['hF', 'mid', 'tip'];
const GLR_SEG_DISCO = ['mid', 'tip'];
const GLR_SEG_LEG = ['hip', 'kF', 'fF'];
const GLR_SEG_PE = ['kF', 'fF'];
const GLR_SEG_COICE = ['hip', 'kB', 'fB'];

const glrLim = () => ARENA.half - ARENA.wallPad;
const glrLive = M => M.phase === 'fight' && !M.cine;
// a posição do rival do fim do quadro anterior: a mesma para os dois slots (ver SIMETRIA)
const glrFoe = O => histAt(O, 0) || O;
const glrOponente = (M, F) => M.fighters[1 - F.slot];

// ---------- estado ----------
function glrInit(M, F, O) {
  if (F.glrRound === M.round) return;
  F.glrRound = M.round;
  F.glrEsp = []; F.glrEspN = 0; F.glrRefN = 0; F.glrKind = 0;
  if (O) { O.glrCristal = 0; O.glrDegeloT = 0; O.glrCristalPor = -1; O.glrGelo = 0; O.glrGeloT = 0; }
}
const glrEspelhos = F => (F && F.glrEsp) || [];
// caixa do espelho no mundo (o meio-largo cresce um pouco nos inclinados)
const glrEspBox = m => { const w = m.kind === 0 ? GLR_ESP_MEIA : GLR_ESP_MEIA + 10; return [m.x - w, -GLR_ESP_ALT, w * 2, GLR_ESP_ALT]; };
function glrTiraEspelho(M, F, i, why) {
  const m = F.glrEsp[i];
  F.glrEsp.splice(i, 1);
  emit(M, 'glrEstilhaca', F, { id: m.id, px: m.x, py: -GLR_ESP_ALT / 2, why, kind: m.kind, seg: m.seg });
}
// ergue um espelho (kind 0 reto, 1 alto, 2 baixo) em x, com a face para o lado `face`
function glrErgue(M, F, x, kind, face, why, lente) {
  const lim = glrLim() - GLR_ESP_PAREDE;
  x = clamp(x, -lim, lim);
  for (let i = F.glrEsp.length - 1; i >= 0; i--) if (Math.abs(F.glrEsp[i].x - x) < GLR_ESP_JUNTO) glrTiraEspelho(M, F, i, 'refaz');
  while (F.glrEsp.length >= GLR_ESP_MAX) glrTiraEspelho(M, F, 0, 'velho');
  const m = { id: ++F.glrEspN, x, kind, face: face || 1, r: 0, t: 0, seg: 0, golpe: -1, lente: lente ? 1 : 0 };
  F.glrEsp.push(m);
  emit(M, 'glrErgue', F, { id: m.id, px: x, py: -GLR_ESP_ALT / 2, kind, face: m.face, why: why || '', lente: m.lente });
  return m;
}
function glrRacha(M, F, m, n, why, px, py) {
  m.r += n;
  emit(M, 'glrRacha', F, { id: m.id, r: Math.min(m.r, GLR_ESP_RACHAS), px, py, why });
  if (m.r >= GLR_ESP_RACHAS) { const i = F.glrEsp.indexOf(m); if (i >= 0) glrTiraEspelho(M, F, i, why); }
}

// ---------- frio: lentidão e cristal ----------
// lentidão das pernas (moveK por moveT): vale a mais forte; quem já está mais lento por outro efeito não é tocado
function glrLento(D, k, t) {
  if (D.moveT > 0 && D.moveK < k - 1e-6) return;
  D.moveK = k; D.moveT = Math.max(D.moveT, t);
}
function glrCristaliza(M, A, D) {
  D.frozenT = GLR_CRISTAL;
  go(D, 'frozen', 'glrCristal');
  D.vx = 0; D.stunT = 0; D.wb = false; D.gb = false; D.mv = null;
  if (D.vy < 0) D.vy = 0;
  D.glrCristal = 1; D.glrCristalPor = A.slot;
  emit(M, 'glrCristal', A, { target: D.slot, px: D.x, py: D.y - 100, dur: GLR_CRISTAL });
}
// o efeito do Frio no acerto (raio, lança do chão). A geada ACUMULA: por 240 quadros depois do acerto, o Frio que
// ficou nas pernas soma no próximo (Frio 1 + Frio 2 = 3: cristal)
function glrGela(M, A, D, frio) {
  if (!frio || D.hp <= 0 || D.st === 'ko' || D.koed || M.cine || D.st === 'cineVictim') return;
  const f = Math.min(GLR_FRIO_MAX, frio + (D.glrGeloT > 0 ? D.glrGelo || 0 : 0));
  if (f >= GLR_FRIO_MAX && !(D.glrDegeloT > 0) && !D.glrCristal) { D.glrGelo = 0; D.glrGeloT = 0; glrCristaliza(M, A, D); return; }
  const L = GLR_LENTO[f];
  glrLento(D, L[0], L[1]);
  D.glrGelo = Math.min(GLR_FRIO_MAX - 1, f); D.glrGeloT = Math.max(L[1], GLR_GELO_MEM);
  emit(M, 'glrLento', A, { target: D.slot, frio: f, px: D.x, py: D.y - 60, t: L[1] });
}
// o cristal acabou (degelo pelo relógio, ou o golpe que o quebrou): começa o degelo
function glrFimCristal(M, A, D) {
  const quebrou = D.st === 'hitstun' || D.st === 'juggle' || D.st === 'ko';
  D.glrCristal = 0; D.glrDegeloT = GLR_DEGELO;
  emit(M, quebrou ? 'glrQuebra' : 'glrDegelo', A, { target: D.slot, px: D.x, py: D.y - 100 });
}

// ---------- o raio de frio ----------
function glrRaioVel(P, frio) { return GLR_RAIO_V + GLR_RAIO_DV * frio; }
// a reflexão: o x sempre inverte; o y segue o ângulo do espelho
function glrReflete(M, F, P, m, yc) {
  const dir = -(sgn(P.vx) || P.face);
  P.glrFrio = Math.min(GLR_FRIO_MAX, P.glrFrio + 1);
  const v = glrRaioVel(P, P.glrFrio);
  if (m.kind === 1) { P.vx = dir * v * Math.SQRT1_2; P.vy = -v * Math.SQRT1_2; }
  else if (m.kind === 2) { P.vx = dir * v * Math.SQRT1_2; P.vy = v * Math.SQRT1_2; }
  else { const L = Math.hypot(P.vx, P.vy) || 1; P.vx = dir * Math.abs(P.vx) / L * v; P.vy = P.vy / L * v; }
  P.x = m.x + dir * 3; P.y = yc;
  P.face = dir; P.glrRef++; P.glrUltimo = m.id; P.glrUltT = P.t; P.hitCD = 0;
  F.glrRefN = (F.glrRefN || 0) + 1;
  emit(M, 'glrReflexo', F, { id: m.id, px: m.x, py: yc, frio: P.glrFrio, kind: m.kind, pid: P.id, dir });
}
function glrRaioStep(M, P) {
  const x0 = P.x, y0 = P.y;
  P.x += P.vx * DT; P.y += P.vy * DT;
  const F = M.fighters[P.glrDono];
  if (F && P.owner === P.glrDono) {
    for (const m of glrEspelhos(F)) {
      if (m.id === P.glrUltimo && P.t - P.glrUltT < 5) continue;
      if ((x0 - m.x) * (P.x - m.x) > 0 || x0 === P.x) continue;
      const u = (m.x - x0) / (P.x - x0), yc = y0 + (P.y - y0) * u;
      if (yc < -GLR_ESP_ALT || yc > 0) continue;
      // a lente (Espelho Diante): quem vem do lado do monge atravessa e esfria (uma vez por lente); pela face, reflete
      if (m.lente && (sgn(P.vx) || P.face) === m.face) {
        if (P.glrLente === m.id) continue;
        P.glrLente = m.id; P.glrUltimo = m.id; P.glrUltT = P.t;
        P.glrFrio = Math.min(GLR_FRIO_MAX, P.glrFrio + 1);
        const v = glrRaioVel(P, P.glrFrio), L = Math.hypot(P.vx, P.vy) || 1;
        P.vx = P.vx / L * v; P.vy = P.vy / L * v;
        emit(M, 'glrLente', F, { id: m.id, px: m.x, py: yc, frio: P.glrFrio, pid: P.id });
        break;
      }
      if (P.glrRef >= GLR_REF_MAX) { emit(M, 'glrRaioGasto', F, { px: m.x, py: yc }); killProj(M, P, 'gasto'); return; }
      glrReflete(M, F, P, m, yc);
      break;
    }
  }
  if (P.y >= -6 && P.vy > 0) {
    if (F && P.owner === P.glrDono) spawnProjectile(M, F, glrOponente(M, F), 'glrLanca', { x: P.x, frio: P.glrFrio, atraso: 2 });
    killProj(M, P, 'chao');
  } else if (P.y < GLR_RAIO_TETO) killProj(M, P, 'ceu');
}

// ---------- o gerente (projStep, depois dos dois passos) ----------
function glrFantasma(P, slot) { P.glr = slot; P.owner = 1 - slot; P.x = GLR_OFF; P.y = GLR_FAR; P.vx = 0; P.vy = 0; P.t = 1000; return P; }
function glrGerente(M, F, O) {
  if (M.projectiles.some(P => !P.dead && P.type === 'glrGerente' && P.glr === F.slot)) return;
  const P = glrFantasma(spawnProjectile(M, F, O, 'glrGerente', {}), F.slot);
  M.projectiles.splice(M.projectiles.indexOf(P), 1);
  M.projectiles.unshift(P);
}
// projétil do rival que encosta num espelho fica preso nele (some) e racha o espelho
function glrSegura(M, F, O) {
  for (const Q of M.projectiles) {
    if (Q.dead || Q.hold || Q.owner !== O.slot) continue;
    const d = PROJ[Q.type];
    if (!d || d.solid || d.noClash || (d.active && !d.active(Q)) || Math.abs(Q.vx) + Math.abs(Q.vy) < 60) continue;
    const b = projBox(Q);
    const m = F.glrEsp.find(e => overlapBox(b, glrEspBox(e)));
    if (!m) continue;
    m.seg++;
    emit(M, 'glrSegura', F, { id: m.id, px: m.x, py: clamp(Q.y, -GLR_ESP_ALT + 10, -10), ptype: Q.type });
    killProj(M, Q, 'glrEspelho');
    glrRacha(M, F, m, 1, 'tiro', m.x, Q.y);
  }
}
// golpe do rival que toca num espelho o racha (uma vez por golpe; o grande, duas)
function glrGolpeia(M, F, O) {
  if (O.st !== 'attack' || !O.mv) return;
  const mv = moveOf(O);
  if (!mv) return;
  for (const h of mv.hits) {
    const k = O.mf - h.f;
    if (k < 0 || k >= h.n || !h.boxes[k]) continue;
    for (const b of h.boxes[k]) {
      const wb = worldBox(O, b);
      for (const m of F.glrEsp.slice()) {
        if (m.golpe === O.mvAt || !overlapBox(wb, glrEspBox(m))) continue;
        m.golpe = O.mvAt;
        glrRacha(M, F, m, h.big ? 2 : 1, 'golpe', m.x, wb[1] + wb[3] / 2);
      }
    }
  }
}
function glrGerenteStep(M, P) {
  const F = M.fighters[P.glr], O = M.fighters[1 - P.glr];
  if (!F || F.glrRound !== M.round || M.phase !== 'fight') return;
  glrAplicaPedido(M, F, O);
  for (let i = F.glrEsp.length - 1; i >= 0; i--) if (++F.glrEsp[i].t >= GLR_ESP_VIDA) glrTiraEspelho(M, F, i, 'derrete');
  if (F.glrEsp.length) { glrSegura(M, F, O); glrGolpeia(M, F, O); }
  if (O.glrDegeloT > 0) O.glrDegeloT--;
  if (O.glrGeloT > 0 && --O.glrGeloT === 0) O.glrGelo = 0;
  if (O.glrCristal && O.st !== 'frozen') glrFimCristal(M, F, O);
}

// ---------- ganchos ----------
function glrOnTick(M, F, O) {
  glrInit(M, F, O);
  if (O && M.phase === 'fight') glrGerente(M, F, O);
}
// o Frio muda o golpe do raio e da lança do chão (dano, lasca, desgaste, efeito)
function glrModHit(M, A, D, h, p, P) {
  if (!P) return h;
  if (P.type === 'glrRaio') {
    const f = clamp(P.glrFrio || 0, 0, GLR_FRIO_MAX);
    return Object.assign({}, h, { dmg: GLR_DANO[f], chip: GLR_LASCA[f], g: GLR_DESGASTE[f], stun: h.stun + f * 3, fx: f >= 2 ? 'glrRaioFrio' : 'glrRaioHit', big: f >= 2 ? 1 : 0, glrFrio: f });
  }
  if (P.type === 'glrLanca') {
    const f = clamp(P.glrFrio || 0, 0, GLR_FRIO_MAX);
    return Object.assign({}, h, { dmg: (P.glrBase || GLR_LANCA_DANO) + GLR_LANCA_FRIO * f, glrFrio: f });
  }
  if (P.type === 'glrEstalactite') return Object.assign({}, h, { glrFrio: 1 });
  return h;
}
// Abraço da Nevasca: o redemoinho joga o rival por cima, para o outro lado, e as pernas ficam pesadas
function glrNevasca(M, A, D) {
  if (D.hp <= 0) return;
  const lim = glrLim();
  D.x = clamp(A.x - A.face * 80, -lim, lim); D.vx = -A.face * 240; D.vy = -560; D.y = Math.min(D.y, -2);
  D.stunT = 40; D.gb = false; D.wb = false; D.face = A.face;
  go(D, 'juggle', 'glrRodopio');
  glrLento(D, 0.7, 90);
  emit(M, 'glrNevasca', A, { target: D.slot, px: D.x, py: D.y - 100 });
}
function glrOnContact(M, A, D, r, h, p, P) {
  glrInit(M, A, D);
  if (P && (P.type === 'glrRaio' || P.type === 'glrLanca' || P.type === 'glrEstalactite')) {
    if (r === 'hit') glrGela(M, A, D, h.glrFrio || 0);
    emit(M, 'glrToca', A, { target: D.slot, r, frio: h.glrFrio || 0, px: p[0], py: p[1], ptype: P.type });
    return;
  }
  if (!P && r === 'hit' && A.mv === 'HB' && !M.cine) glrNevasca(M, A, D);
}
Object.assign(GLR_DEF, { onTick: glrOnTick, modHit: glrModHit, onContact: glrOnContact });

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade
function glrGoTo(F, tx, ty) {
  const lim = glrLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, parado). Quem chama é o gerente (glrAplicaPedido), nunca o roteiro
function glrNoAr(O, x, y, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = clamp(x, -glrLim(), glrLim()); O.y = Math.min(-2, y);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const GLR_HELD_ST = new Set(['hitstun', 'juggle']);
const glrCanHold = (F, O) => (F.hitMask & 1) && GLR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival onde está (no chão) enquanto o monge conjura em volta (também pelo gerente)
function glrFixa(O, anim) {
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const glrFaceO = (F, O) => { const q = glrFoe(O); F.face = sgn(q.x - F.x) || F.face; };
// SIMETRIA DOS COMBOS: o roteiro só PEDE onde o rival fica (no ar, no chão, levado à frente); o gerente aplica o pedido em
// projStep, depois dos dois passos. Escrito no passo do monge, o rival do slot 0 ainda andava (a gravidade de um quadro)
// e o do slot 1 não: a altura saía diferente nos dois lados
function glrPede(M, F, o) { F.glrPede = Object.assign({ fr: M.frame }, o); }
const glrHoldAt = (M, F, x, y, anim) => glrPede(M, F, { ar: 1, x, y, anim });
const glrPin = (M, F, anim, o) => glrPede(M, F, Object.assign({ anim }, o));
function glrAplicaPedido(M, F, O) {
  const p = F.glrPede;
  if (!p || p.fr !== M.frame || !GLR_HELD_ST.has(O.st) || O.hp <= 0) return;
  if (p.ar) glrNoAr(O, p.x, p.y, p.anim);
  else {
    if (p.x !== undefined) { O.x = clamp(p.x, -glrLim(), glrLim()); O.y = 0; O.vy = 0; } else if (p.chao) { O.y = 0; O.vy = 0; }
    glrFixa(O, p.anim);
  }
  if (p.solta) O.noPush = 0;
}

// ---------- poses de base ----------
Object.assign(GLR_DEF.poses, glrPoses({
  // toque de geada: a borda do disco sai curta à frente
  glrJabW: { hip: [-8, -72], ln: 16, hd: -16, hF: [12, 10], hB: [-14, -24], fF: [28, 0], fB: [-32, 0], sa: -40, aux: 1 },
  glrJab: { hip: [10, -68], ln: 28, hd: -24, hF: [46, 6], hB: [-20, -18], fF: [50, 0], fB: [-32, -2], sa: -6, glow: 0.4, aux: 1 },
  glrJabEnd: { hip: [8, -70], ln: 24, hd: -22, hF: [38, 10], hB: [-18, -20], fF: [48, 0], fB: [-32, 0], sa: -20, aux: 1 },
  // lasca do espelho: o disco vem de baixo e sacode as lascas para cima
  glrLascaW: { hip: [-6, -66], ln: 26, hd: -18, hF: [22, 30], hB: [-16, -16], fF: [30, 0], fB: [-34, 0], sa: 30, aux: 1 },
  glrLasca: { hip: [12, -76], ln: 8, hd: -26, hF: [44, -16], hB: [-22, -26], fF: [50, 0], fB: [-30, -2], sa: -50, glow: 0.8, aux: 1 },
  glrLascaEnd: { hip: [10, -74], ln: 14, hd: -22, hF: [38, -6], hB: [-20, -22], fF: [48, 0], fB: [-30, 0], sa: -60, glow: 0.3, aux: 1 },
  // lâmina de geada: o espelho sobe por cima da cabeça e desce varrendo; a meia-lua de gelo nasce do disco
  glrLaminaW: { hip: [-10, -76], ln: -4, hd: -8, hF: [-2, -44], hB: [18, -14], fF: [26, 0], fB: [-36, 0], sa: -130, glow: 0.6, aux: 1 },
  glrLamina: { hip: [12, -64], ln: 34, hd: -24, hF: [50, 24], hB: [-24, -10], fF: [52, 0], fB: [-36, -2], sa: 30, glow: 1, aux: 1 },
  glrLaminaEnd: { hip: [10, -62], ln: 36, hd: -22, hF: [42, 36], hB: [-20, -6], fF: [50, 0], fB: [-36, 0], sa: 60, glow: 0.4, aux: 1 },
  // lança de gelo: as duas mãos no espelho junto ao quadril, depois o disco de frente e a lança sai dele
  glrLancaW: { hip: [-12, -70], ln: 16, hd: -12, hF: [6, 20], hB: [-2, 22], fF: [30, 0], fB: [-38, 0], sa: -10, glow: 0.5, sg: 6, sb: 2, sbw: 1 },
  glrLanca: { hip: [24, -62], ln: 34, hd: -24, hF: [54, 0], hB: [40, 8], fF: [64, 0], fB: [-36, -6], sa: 0, glow: 1, sg: 6, sb: 2, sbw: 1 },
  glrLancaEnd: { hip: [20, -64], ln: 30, hd: -20, hF: [46, 8], hB: [30, 14], fF: [60, 0], fB: [-36, 0], sa: 0, glow: 0.4, sg: 6, sb: 2, sbw: 0.6 },
  // pingente invertido: o disco aponta o chão e o pingente nasce dele para cima
  glrPingW: { hip: [-4, -54], ln: 34, hd: -10, hF: [30, 40], hB: [-16, 6], fF: [32, 0], fB: [-36, 0], sa: 80, glow: 0.6, aux: 1 },
  glrPing: { hip: [10, -84], ln: -8, hd: -26, hF: [36, -40], hB: [-24, -30], fF: [44, 0], fB: [-30, -6], sa: -80, glow: 1, aux: 1 },
  glrPingTop: { hip: [6, -88], ln: -16, hd: -30, hF: [22, -54], hB: [-26, -34], fF: [40, 0], fB: [-28, -10], sa: -96, glow: 0.5, aux: 1 },
  // sandália de geada: o chute de frente, o espelho erguido
  glrSandW: { hip: [-6, -80], ln: 10, hd: -12, hF: [24, 0], hB: [-20, -20], fF: [26, -34], fB: [-24, 0], sa: -80, aux: 1 },
  glrSand: { hip: [-6, -84], ln: -14, hd: -6, hF: [18, 4], hB: [-26, -18], fF: [82, -40], fB: [-20, 0], sa: -90, aux: 1 },
  glrSandEnd: { hip: [-2, -80], ln: -2, hd: -10, hF: [22, 4], hB: [-22, -20], fF: [52, -18], fB: [-22, 0], sa: -84, aux: 1 },
  // rasteira de geada: o pé varre rente e a geada risca o chão
  glrRastW: { hip: [-6, -52], ln: 28, hd: -14, hF: [28, 24], hB: [-18, 0], fF: [32, 0], fB: [-38, 0], sa: -30 },
  glrRast: { hip: [6, -40], ln: 40, hd: -22, hF: [34, 30], hB: [-24, 10], fF: [74, -4], fB: [-44, 0], sa: 20, glow: 0.3 },
  // no ar
  glrJGotaW: { hip: [0, -90], ln: 6, hd: -10, hF: [14, -16], hB: [-20, -20], fF: [22, -40], fB: [-10, -22], sa: -100 },
  glrJGota: { hip: [0, -88], ln: 24, hd: -18, hF: [44, 20], hB: [-24, -16], fF: [26, -38], fB: [-14, -14], sa: 30, glow: 0.4 },
  glrJSandW: { hip: [0, -90], ln: 20, hd: -6, hF: [16, 10], hB: [-18, -18], fF: [20, -48], fB: [-8, -36], sa: -90 },
  glrJSand: { hip: [0, -88], ln: -18, hd: 2, hF: [20, 8], hB: [-26, -16], fF: [78, -22], fB: [-8, -40], sa: -100 },
  glrJEstW: { hip: [0, -92], ln: -20, hd: 6, hF: [-4, -44], hB: [18, -16], fF: [20, -40], fB: [-10, -26], sa: -140, glow: 0.6, aux: 1 },
  glrJEst: { hip: [0, -86], ln: 40, hd: -20, hF: [44, 34], hB: [-20, -10], fF: [-20, -40], fB: [-34, -30], sa: 70, glow: 1, aux: 1 },
}));

MOVES.geleira = {
  L1: {
    name: 'Toque de Geada', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'glrJabW', 'o'], [5, { p: 'glrJab', gh: 0.3 }, 'snap'], [8, 'glrJab'], [12, 'glrJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, box: [24, -142, 166, 72], dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'glrToque', sfx: 'glrToque' }],
    ev: [[5, 'glrToqueFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Lasca do Espelho', s: 6, a: 3, r: 13,
    anim: [[0, 'glrJab'], [3, { p: 'glrLascaW', gh: 0.2 }, 'o'], [6, { p: 'glrLasca', gh: 0.5 }, 'snap'], [9, 'glrLasca'], [14, 'glrLascaEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, box: [24, -178, 178, 96], dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'high', fx: 'glrLasca', sfx: 'glrTilin' }],
    ev: [[6, 'glrLascaFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a lâmina de geada: o espelho varre e a meia-lua de gelo nasce do disco, larga à frente
  H: {
    name: 'Lâmina de Geada', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'glrLaminaW', gh: 0.1 }, 'o'], [10, { p: 'glrLaminaW', hip: [-12, -78] }, 'sine'], [12, { p: 'glrLamina', gh: 0.9 }, 'snap'], [16, 'glrLamina'], [25, 'glrLaminaEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 320], [15, 90], [18, 0]],
    hits: [{ f: 12, n: 4, box: [30, -180, 196, 180], dmg: 72, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'glrLamina', sfx: 'glrLamina', big: 1 }],
    ev: [[6, 'glrCarregaFx'], [12, 'glrLaminaFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // a lança de gelo: sai do disco, atravessa até 200 e estilhaça — leva longe e quica na parede
  HF: {
    name: 'Lança de Gelo', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'glrLancaW', gh: 0.2 }, 'o'], [11, { p: 'glrLancaW', hip: [-16, -68] }], [13, { p: 'glrLanca', gh: 1 }, 'snap'], [19, 'glrLanca'], [27, 'glrLancaEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 420], [18, 160], [22, 0]],
    hits: [{ f: 13, n: 6, box: [40, -138, 236, 56], dmg: 76, stun: 28, bstun: 16, kb: [900, -120], stop: 9, wb: true, h: 'mid', fx: 'glrLancaHit', sfx: 'glrLanca', big: 1, chip: 4 }],
    ev: [[8, 'glrCarregaFx'], [13, 'glrLancaFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // o pingente invertido: nasce do chão à frente e joga para cima — lança
  HU: {
    name: 'Pingente Invertido', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'glrPingW', gh: 0.2 }, 'o'], [10, { p: 'glrPing', gh: 0.9 }, 'snap'], [13, 'glrPingTop'], [16, { p: 'glrPingTop', gh: 0.3 }], [26, { p: 'glrAlert', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, box: [-6, -240, 150, 240], dmg: 58, stun: 34, bstun: 14, kb: [50, -1080], stop: 7, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca', big: 1, jp: 0 }],
    ev: [[5, 'glrCarregaFx'], [10, 'glrPingenteFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Sandália de Geada', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'glrSandW', 'o'], [7, { p: 'glrSand', gh: 0.4 }, 'snap'], [11, 'glrSand'], [16, { p: 'glrSandEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: GLR_SEG_LEG, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' }],
    ev: [[7, 'glrChuteFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Geada', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'glrRastW', 'o'], [8, { p: 'glrRast', gh: 0.5 }, 'snap'], [13, 'glrRast'], [21, 'glrRastW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, box: [10, -56, 150, 56], dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'glrChute', sfx: 'glrRaspa' }],
    ev: [[8, 'glrRasteiraFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Gota Fria', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'glrFall'], [3, 'glrJGotaW', 'o'], [5, { p: 'glrJGota', gh: 0.4 }, 'snap'], [9, { p: 'glrJGota', gh: 0.2 }], [20, { p: 'glrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: GLR_SEG_ESP, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'glrToque', sfx: 'glrToque' }],
    ev: [[5, 'glrToqueFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Sandália no Ar', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'glrFall'], [3, 'glrJSandW', 'o'], [6, { p: 'glrJSand', gh: 0.5 }, 'snap'], [12, { p: 'glrJSand', gh: 0.2 }], [23, { p: 'glrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: GLR_SEG_LEG, pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'glrChute', sfx: 'glrSandalia' }],
    ev: [[6, 'glrChuteFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // estilhaço do céu: de cima, o espelho desce e as lascas chovem com ele
  JH: {
    name: 'Estilhaço do Céu', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'glrFall'], [4, { p: 'glrJEstW', gh: 0.2 }, 'o'], [8, { p: 'glrJEst', gh: 0.8 }, 'snap'], [16, { p: 'glrJEst', gh: 0.3 }], [29, { p: 'glrFall', gh: 0 }, 'sine']],
    impulse: [[8, 820, 140]],
    hits: [{ f: 8, n: 8, seg: GLR_SEG_ESP, pad: 30, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'glrLasca', sfx: 'glrRacha', big: 1 }],
    ev: [[4, 'glrCarregaFx'], [8, 'glrChuvaLascasFx']],
  },
};

// ---------- projéteis ----------
// o raio de frio: feixe reto que reflete nos espelhos do dono e esfria a cada reflexão
PROJ.glrRaio = {
  life: GLR_RAIO_VIDA, hits: 1, w: 46, h: 22, limit: 2,
  hit: { dmg: GLR_DANO[0], stun: 22, bstun: 12, kb: [260, 0], akb: [240, -360], stop: 6, h: 'mid', fx: 'glrRaioHit', sfx: 'glrRaio', chip: GLR_LASCA[0], g: GLR_DESGASTE[0] },
  init(M, P, F, O, o) {
    const tras = o && o.tras ? -1 : 1, d = F.face * tras;
    P.glrDono = F.slot; P.glrFrio = clamp((o && o.frio) || 0, 0, GLR_FRIO_MAX); P.glrRef = 0; P.glrUltimo = -1; P.glrUltT = -99;
    const v = glrRaioVel(P, P.glrFrio);
    if (o && o.diag) { P.x = F.x + F.face * 46; P.y = F.y - 96; P.vx = F.face * v * Math.SQRT1_2; P.vy = v * Math.SQRT1_2; }
    else { P.x = F.x + d * (tras < 0 ? 26 : 66); P.y = Math.min(-24, F.y + GLR_RAIO_Y); P.vx = d * v; P.vy = 0; }
    P.face = sgn(P.vx) || F.face;
  },
  step: glrRaioStep,
};
// a lança do chão: a geada racha o chão e a lança nasce dele (o raio que bate no chão, as Lanças do Chão)
PROJ.glrLanca = {
  life: 22, hits: 1, noReflect: true, noClash: true, worldOut: true,
  hit: { dmg: GLR_LANCA_DANO, stun: 30, bstun: 13, kb: [60, -900], akb: [60, -900], stop: 6, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca', chip: 3 },
  init(M, P, F, O, o) {
    P.x = clamp(o.x !== undefined ? o.x : F.x + F.face * (o.dx || 120), -glrLim(), glrLim()); P.y = 0; P.vx = 0; P.vy = 0; P.face = F.face;
    P.glrFrio = clamp(o.frio || 0, 0, GLR_FRIO_MAX); P.glrBase = o.base || 0; P.glrAtraso = o.atraso !== undefined ? o.atraso : GLR_LANCA_ATRASO; P.life = P.glrAtraso + 16;
  },
  active: P => P.t >= P.glrAtraso && P.t < P.glrAtraso + 7,
  box: P => [P.x - 26, -150, 52, 150],
  step() {},
};
// o gerente dos espelhos (sem corpo; ver ENTIDADE SEM CORPO)
PROJ.glrGerente = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 0, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = GLR_OFF; P.y = GLR_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [GLR_OFF, GLR_FAR, 1, 1],
  step: glrGerenteStep,
};
