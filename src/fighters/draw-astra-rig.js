// Aparelho da Astra: tudo o que tem física própria em volta do corpo. A PONTA DO CHAPÉU é uma corda curta de cinco nós que sai
// da dobra do cone e balança com uma estrela de latão pendurada (ela faz o arrasto que o corpo preciso não faz). O SEXTANTE
// pende do cinto num pêndulo de mola: atrasa quando ela anda, gira no golpe e quica no pouso. A LUNETA estica e recolhe com
// uma mola própria: o alvo vem da abertura da pose (aux) e a velocidade da ponta estica os gomos (o amassar e esticar da arma).
// As estrelas da capa acendem uma a uma com o nítido e com a Exposição. Só apresentação.
'use strict';

const AST_HAT_LEN = 34;           // a ponta mole do chapéu (unidades do rig)
const AST_CAPE_STARS = 9;         // estrelas bordadas na capa

// referencial do corpo: u (do quadril ao pescoço), n (para a frente), f = lado
function astFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const astBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function astHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto na cabeça: lx para a frente, ly para cima (em raios da cabeça)
function astHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k + H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k + H.uy * ly * hr];
}
// o chapéu: na cabeça, ou na mão de trás contra o peito (nk 2 com a mão longe da cabeça: a reverência).
// Devolve a base da copa (c), o eixo do cone (u, para cima) e a frente (n), em unidades do mundo.
function astHatPose(S) {
  const H = astHeadFrame(S), hr = S.R.hr;
  const held = Math.round(S.P[PX.nk]) === 2 && Math.hypot(S.hB[0] - S.head[0], S.hB[1] - S.head[1]) > hr * 2.4;
  if (!held) return { held, c: astHeadPt(S, H, -0.05, 0.62), ux: H.ux, uy: H.uy, nx: H.nx, ny: H.ny, fa: H.fa, f: H.f };
  // segurado: a copa encostada no peito, o cone apontando para a frente e um pouco para baixo
  const Fr = astFrame(S), a = Math.atan2(Fr.ny, Fr.nx) + 0.25 * Fr.f;
  const ux = Math.cos(a), uy = Math.sin(a);
  return { held, c: [S.hB[0] - ux * hr * 0.5, S.hB[1] - uy * hr * 0.5], ux, uy, nx: -uy * Fr.f, ny: ux * Fr.f, fa: Fr.fa, f: Fr.f };
}
const astHatAt = (S, Hp, a, b) => [Hp.c[0] + Hp.ux * a * S.R.hr + Hp.nx * b * S.R.hr, Hp.c[1] + Hp.uy * a * S.R.hr + Hp.ny * b * S.R.hr];
// a dobra do chapéu: onde o cone de feltro para de subir e a ponta mole começa
function astHatBend(S) { const Hp = astHatPose(S); return astHatAt(S, Hp, 2.7, -0.45); }

// a luneta: de onde sai (ocular, atrás da mão) e para onde aponta, no comprimento do rig
function astScope(S) {
  if (!S.tip || !S.butt) return null;
  const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1;
  return { x: S.butt[0], y: S.butt[1], ux: dx / L, uy: dy / L, L };
}

// ---------- a luneta nos quadros ativos: o desenho para onde a colisão está ----------
// A colisão usa a luneta do rig: da ocular (`butt`) à ponta (`tip`), sempre `spearLen`. Fora dos ativos os gomos abrem e
// fecham numa mola (abertura `aux` da pose); nos ativos de um acerto que usa a luneta (`seg` com `tip` ou `mid`) o tubo
// desenhado mede exatamente a colisão, e nas estocadas de caixa (AST_REACH) a ponta vai até a borda da caixa. A trava
// lê só o estado (golpe, quadro, lado), então vale no 1º ativo, nos dois slots, depois de virar e no hitstop.
const AST_REACH = new Set(['SF', 'HD', 'LC', 'LCF', 'LCB']);
const AST_TUBE_HIT = new WeakMap();
function astHitUsesTube(h) {
  let v = AST_TUBE_HIT.get(h);
  if (v === undefined) {
    const flat = s => (Array.isArray(s) ? s.some(flat) : s === 'tip' || s === 'mid');
    v = !!h.seg && flat(h.seg);
    AST_TUBE_HIT.set(h, v);
  }
  return v;
}
// devolve o modo da trava neste quadro (0 solta, 1 colisão do rig, 2 borda da caixa) e grava a borda em ex.lockFar
function astTubeLock(F, ex) {
  if (!F || F.st !== 'attack' || !F.mv || typeof moveOf !== 'function') return 0;
  const mv = moveOf(F);
  if (!mv || !mv.hits) return 0;
  for (const h of mv.hits) {
    if (F.mf < h.f || F.mf >= h.f + h.n) continue;
    if (astHitUsesTube(h)) return 1;
    if (h.box && AST_REACH.has(F.mv)) { ex.lockFar = F.x + F.face * (h.box[0] + h.box[2]); return 2; }
  }
  return 0;
}
const AST_TEL_MIN = 0.62;
// comprimento da luneta pela abertura da mola (fora dos ativos)
const astTelRatio = tel => AST_TEL_MIN + (1 - AST_TEL_MIN) * Math.min(1, tel) + 0.8 * Math.max(0, tel - 1);
const astTelOf = r => (r <= 1 ? Math.max(0, (r - AST_TEL_MIN) / (1 - AST_TEL_MIN)) : Math.min(2.2, 1 + (r - 1) / 0.8));
// comprimento desenhado do tubo, da ocular à objetiva
function astTubeLen(ex, sc) {
  const L = sc.L;
  if (ex && ex.lock === 1) return L;
  if (ex && ex.lock === 2 && Math.abs(sc.ux) >= 0.7) {
    const t = (ex.lockFar - sc.x) / sc.ux;
    if (t > L * AST_TEL_MIN) return Math.min(t, L * 2.8);
  }
  const tel = ex ? clamp(ex.tel, 0, 2.2) : 0.5, str = ex ? ex.stretch : 0;
  return L * astTelRatio(tel) * (1 + 0.12 * str);
}
// salto de posição maior que isto num quadro é teleporte (troca de lado, round novo, cinemática), não movimento
const AST_JUMP = 70;

// na seleção (sem estado de luta) ela mostra o foco médio e nenhuma Exposição
const astShownFocus = F => (F && F.astFocus !== undefined ? F.astFocus : 1);
const astShownExpo = F => (F && F.astExpo !== undefined ? F.astExpo : 0);

function astAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, flash: 0, blur: 0, tel: 0.5, telV: 0, stretch: 0, prevTip: null,
    hat: new PhysRope(5, AST_HAT_LEN, { grav: 1300, damp: 0.93 }),
    sext: { a: 0, v: 0 }, prevHipX: null, prevVx: 0, prevHip: null,
    stars: new Float32Array(AST_CAPE_STARS), lens: 1, expo: 0, lock: 0, lockFar: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    const f = Math.sign(S.face) || 1;
    // teleporte: tudo o que tem inércia viaja junto, sem chicote, sem tranco e sem esticar a luneta
    const jumped = ex.prevHip && Math.hypot(S.hip[0] - ex.prevHip[0], S.hip[1] - ex.prevHip[1]) > AST_JUMP;
    if (jumped) {
      const dx = S.hip[0] - ex.prevHip[0], dy = S.hip[1] - ex.prevHip[1];
      if (ex.hat.ready) for (let k = 0; k < ex.hat.n; k++) { ex.hat.pts[k][0] += dx; ex.hat.pts[k][1] += dy; ex.hat.old[k][0] += dx; ex.hat.old[k][1] += dy; }
      ex.prevHipX = null; ex.prevTip = null; ex.stretch = 0;
    }
    // a ponta desenhada só vale enquanto a luneta aparece no lugar: escondida ou teleportada, quem lê cai em S.tip
    if (jumped || S.P[PX.vis] <= 0.01) ex.tipPt = null;
    ex.prevHip = ex.prevHip || [0, 0]; ex.prevHip[0] = S.hip[0]; ex.prevHip[1] = S.hip[1];
    if (live) {
      ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
      ex.flash *= 0.88; ex.blur *= 0.9;
      // a lente mostrada escorrega até a do estado (o anel gira devagar)
      ex.lens += (astShownFocus(F) - ex.lens) * 0.18;
      ex.expo += (astShownExpo(F) - ex.expo) * 0.15;
    }
    // luneta: mola criticamente amortecida na abertura da pose; a velocidade da ponta estica os gomos
    const want = clamp(S.P[PX.aux], 0, 2);
    if (live) {
      ex.telV += (want - ex.tel) * 0.34; ex.telV *= 0.62; ex.tel += ex.telV;
      if (S.tip && ex.prevTip) {
        const sp = Math.hypot(S.tip[0] - ex.prevTip[0], S.tip[1] - ex.prevTip[1]);
        ex.stretch += (clamp((sp - 14) / 60, 0, 1) - ex.stretch) * 0.4;
      } else ex.stretch *= 0.8;
      if (S.tip) { ex.prevTip = ex.prevTip || [0, 0]; ex.prevTip[0] = S.tip[0]; ex.prevTip[1] = S.tip[1]; } else ex.prevTip = null;
    }
    // ativos de luneta: o desenho trava na colisão, e a mola fica onde o desenho está (a saída continua dali, sem salto)
    ex.lock = astTubeLock(F, ex);
    if (ex.lock) {
      const sc = astScope(S);
      if (sc) { ex.tel = astTelOf(astTubeLen(ex, sc) / sc.L); ex.telV = 0; }
    }
    // ponta do chapéu: presa na dobra do cone, cai para trás com a gravidade
    const bend = astHatBend(S);
    ex.hat.step(bend, null, live);
    if (live) {
      // um sopro leve para trás: o feltro não pende reto
      const P = ex.hat.pts;
      for (let k = 1; k < P.length; k++) P[k][0] -= f * 0.35 * k / P.length;
    }
    // sextante: pêndulo de mola pela aceleração do quadril
    if (live && ex.prevHipX === null) { ex.prevHipX = S.hip[0]; ex.prevVx = 0; }
    else if (live) {
      const vx = (S.hip[0] - ex.prevHipX) / DT, ax = clamp((vx - ex.prevVx) / DT, -40000, 40000);
      ex.prevHipX = S.hip[0]; ex.prevVx = vx;
      const A = ex.sext;
      A.v += -A.a * 0.16 - ax * 0.0000045 * f + (F.st === 'attack' ? Math.sin(ex.t * 0.4) * 0.002 : 0);
      A.v *= 0.86; A.a = clamp(A.a + A.v, -1.1, 1.1);
    }
    // estrelas da capa: a Exposição acende três; o nítido acende todas por um instante
    if (live) {
      for (let i = 0; i < AST_CAPE_STARS; i++) {
        const lit = i < Math.round(ex.expo) * 3 ? 0.85 : 0.18;
        const tw = 0.08 * Math.sin(ex.t * (0.05 + i * 0.013) + i * 1.7);
        ex.stars[i] += (Math.max(lit, ex.flash) + tw - ex.stars[i]) * 0.2;
      }
    }
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.hat.kick(e.px, e.py - 80, d * m, -m * 0.5, 220);
    ex.sext.v += d * 0.12 * (Math.sign(ex.S ? ex.S.face : 1) || 1);
    ex.telV -= 0.18;
  };
  // o próprio golpe acertou: os gomos recuam um pouco e as estrelas da capa piscam
  ex.recoil = () => { ex.telV -= 0.12; ex.flash = Math.max(ex.flash, 0.35); };
  ex.land = (v) => { ex.sext.v += v * 0.00018; ex.telV -= v * 0.00008; };
  ex.sharp = () => { ex.flash = 1; };
  ex.blurHit = () => { ex.blur = 1; };
  return ex;
}
