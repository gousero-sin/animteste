// Mestre da Ginga — aparelho físico (só apresentação). Regra: tudo que é solto cai para o chão DO MUNDO; de ponta-cabeça
// os dreads descem, o patuá bate no queixo e as pontas do cordão escorrem. É o que vende a inversão.
//  - DREADS: 8 cordas de 5 nós (34 u), grossas na raiz; três têm conta de madeira na ponta (pesam mais, chegam por último).
//  - PATUÁ: corda de 6 nós (30 u) no pescoço, com um saquinho de couro na ponta.
//  - CORDÃO: duas pontas soltas na cintura (9 nós/64 u e 7 nós/50 u) com borla; a longa tem os três nós da Malícia.
//  - FITAS DE PULSO: 3 cordas de 4 nós (18 u) na mão de trás.
// A barra da calça é look.cloth (duas tiras); o desenho de tudo está em draw-capoeira.js.
'use strict';

const GNG_DREAD_N = 8, GNG_DREAD_NOS = 5, GNG_DREAD_LEN = 34;
// a ficha pedia gravidade 1500 e amortecimento 0,9: assim a mecha (um pêndulo de uns 57 quadros) entrava em ressonância
// com a ginga de 64 e ficava em pé feito antena; com 1900 e 0,85 ela pesa e assenta (as contas, 0,88: chegam por último)
const GNG_DREAD_GRAV = 1900, GNG_DREAD_DAMP = 0.85, GNG_DREAD_DAMP_CONTA = 0.88;
const GNG_PATUA_NOS = 6, GNG_PATUA_LEN = 30;
const GNG_PATUA_GRAV = 1700;
const GNG_CORDAO = [[9, 64], [7, 50]];
const GNG_FITA_N = 3, GNG_FITA_NOS = 4, GNG_FITA_LEN = 18;
// as três mechas com conta na ponta
const GNG_DREAD_CONTA = [1, 4, 6];
const GNG_INK = '#14110d';
const GNG_SALTO = 50, GNG_SALTO_T = 6;

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function gngFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// referencial da cabeça: u aponta para o alto dela, n para o rosto
function gngHeadFrame(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { f, hr, ux, uy, nx, ny, at: (a, b) => [S.head[0] + ux * a * hr + nx * b * hr, S.head[1] + uy * a * hr + ny * b * hr] };
}
// raiz de cada mecha: do alto da cabeça até a nuca, pelo lado de trás (as duas últimas caem pelo lado do rosto)
function gngDreadRoot(H, i) {
  if (i >= 6) return H.at(0.5 - (i - 6) * 0.5, -0.15 + (i - 6) * 0.2);
  const a = (0.18 + i * 0.3);
  return H.at(Math.cos(a) * 0.86, -Math.sin(a) * 0.86);
}
const gngFinite = pts => pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
// mecha (ou patuá) acima da raiz: no giro do aú a cabeça corre em círculo e as cordas saíam retas para cima, feito antena
// e pirulito. Enquanto a ponta estiver acima da raiz, a corda perde parte do embalo que tem em relação à cabeça e pesa
// mais: cai para o chão do mundo em vez de ficar em pé
const GNG_ANTENA_FREIO = 0.6, GNG_ANTENA_PESO = 2.5;
function gngNaoAntena(r, a, base, live) {
  const P = r.pts, O = r.old, n = P.length;
  if (!r.ready || !live || !r.aPrev) { r.aPrev = [a[0], a[1]]; r.grav = base; return; }
  const up = clamp((P[0][1] - P[n - 1][1]) / (r.seg * (n - 1)), 0, 1);
  r.grav = base * (1 + GNG_ANTENA_PESO * up);
  if (up > 0.05) {
    const vax = a[0] - r.aPrev[0], vay = a[1] - r.aPrev[1], k = 1 - GNG_ANTENA_FREIO * up;
    for (let i = 1; i < n; i++) {
      const rx = P[i][0] - O[i][0] - vax, ry = P[i][1] - O[i][1] - vay;
      O[i][0] = P[i][0] - (vax + rx * k); O[i][1] = P[i][1] - (vay + ry * k);
    }
  }
  r.aPrev = [a[0], a[1]];
}

function gngAttach(view) {
  const ex = {
    F: null, S: null, t: 0, jolt: 0, heat: 0, bell: 0, mal: 30, nos: 1, noT: [0, 0, 0], palma: 0, resets: 0, vx: 0, vy: 0,
    dreads: [], patua: new PhysRope(GNG_PATUA_NOS, GNG_PATUA_LEN, { grav: GNG_PATUA_GRAV, damp: 0.93, floor: 0 }),
    cordao: GNG_CORDAO.map(([n, len]) => new PhysRope(n, len, { grav: 1500, damp: 0.94, floor: 0 })),
    fitas: [],
  };
  for (let i = 0; i < GNG_DREAD_N; i++) {
    const conta = GNG_DREAD_CONTA.includes(i);
    const r = new PhysRope(GNG_DREAD_NOS, GNG_DREAD_LEN * (0.86 + ((i * 7) % 5) * 0.06), { grav: GNG_DREAD_GRAV, damp: conta ? GNG_DREAD_DAMP_CONTA : GNG_DREAD_DAMP, floor: 0 });
    r.conta = conta;
    ex.dreads.push(r);
  }
  for (let i = 0; i < GNG_FITA_N; i++) ex.fitas.push(new PhysRope(GNG_FITA_NOS, GNG_FITA_LEN * (0.8 + i * 0.16), { grav: 900, damp: 0.9, floor: 0 }));
  ex.ropes = () => [...ex.dreads, ex.patua, ...ex.cordao, ...ex.fitas];
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = gngFrame(S), H = gngHeadFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.palma *= 0.86; for (let k = 0; k < 3; k++) ex.noT[k] *= 0.93; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.bell += (clamp(S.P[PX.aux], 0, 1) - ex.bell) * 0.3;
    // a Malícia (30 fora da luta: a seleção e o grimório não têm estado de simulação)
    const mal = F.gngMal === undefined ? 30 : F.gngMal, nos = (mal >= 30 ? 1 : 0) + (mal >= 60 ? 1 : 0) + (mal >= 90 ? 1 : 0);
    ex.mal += (mal - ex.mal) * 0.2;
    if (nos !== ex.nos) { for (let k = 0; k < 3; k++) if ((k < nos) !== (k < ex.nos)) ex.noT[k] = 1; ex.nos = nos; }
    ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
    // teletransporte (o lutador ou o corpo desenhado pulou mais de 50 u de um quadro para o outro; correndo ele anda 12):
    // as cordas recomeçam penduradas e assim ficam enquanto o corpo desenhado (que tem mola) assenta, em vez de virem
    // esticadas atrás dele e chicotearem para cima
    const fx = Number.isFinite(F.x) ? F.x : S.hip[0];
    if ((ex.hx !== undefined && Math.abs(S.hip[0] - ex.hx) > GNG_SALTO) || (ex.fx !== undefined && Math.abs(fx - ex.fx) > GNG_SALTO)) { ex.saltoT = GNG_SALTO_T; ex.saltos = (ex.saltos || 0) + 1; }
    ex.hx = S.hip[0]; ex.fx = fx;
    if (ex.saltoT > 0) { for (const r of ex.ropes()) r.ready = false; if (live) ex.saltoT--; }
    // dreads: presos no couro cabeludo, soltos no resto
    for (let i = 0; i < GNG_DREAD_N; i++) { const r = ex.dreads[i], a = gngDreadRoot(H, i); gngNaoAntena(r, a, GNG_DREAD_GRAV, live); r.step(a, null, live); }
    // patuá: na frente do pescoço
    const pa = [S.neck[0] + fr.nx * 6 * s, S.neck[1] + fr.ny * 6 * s];
    gngNaoAntena(ex.patua, pa, GNG_PATUA_GRAV, live); ex.patua.step(pa, null, live);
    // cordão: o nó fica na frente da cintura; as pontas saem dele
    const no = [S.hip[0] + fr.ux * 4 * s + fr.nx * S.R.tw * 0.56 * fr.fa, S.hip[1] + fr.uy * 4 * s + fr.ny * S.R.tw * 0.56 * fr.fa];
    ex.no = no;
    ex.cordao[0].step(no, null, live);
    ex.cordao[1].step([no[0] - fr.nx * 3 * s, no[1] - fr.ny * 3 * s], null, live);
    // fitas no pulso da mão de trás
    const wr = [lerp(S.eB[0], S.hB[0], 0.82), lerp(S.eB[1], S.hB[1], 0.82)];
    for (const r of ex.fitas) r.step(wr, null, live);
    // rede de segurança: corda ou pano com valor não finito (ou longe demais do corpo) volta ao lugar
    for (const r of ex.ropes()) if (r.ready && !gngFinite(r.pts)) { r.ready = false; ex.resets++; }
    for (const cl of view.cloths || []) if (cl.ready && !gngClothSane(cl)) { cl.ready = false; ex.resets++; }
  };
  // apanhou: os dreads e as pontas do cordão chicoteiam, o patuá salta
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    if (!S) return;
    for (const r of ex.dreads) r.kick(S.head[0], S.head[1], d * m, -m * 0.5, 160);
    ex.patua.kick(S.neck[0], S.neck[1], d * m * 0.7, -m * 0.6, 120);
    for (const r of ex.cordao) r.kick(S.hip[0], S.hip[1], d * m * 0.8, -m * 0.3, 160);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.jolt = Math.min(1.4, ex.jolt + 0.3); };
  return ex;
}

// medido em relação à fixação do próprio pano: no quadro de um teletransporte o corpo já mudou de lugar
function gngClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
