// Ceifador de Sangue (motor 4.5): aparelho físico (só apresentação; nada daqui entra na simulação).
//  - A LÂMINA: crescente de aço com 80 de alcance a partir da ponta do cabo. A ponta desenhada fica exatamente a CEF_PAD
//    além da junta `blade` do motor, na direção da lâmina: nos cortes horizontais o desenho termina onde a caixa termina.
//    A CABEÇA DA LÂMINA tem inércia própria: um ângulo em mola (pouco amortecida, uns 3 quadros de atraso) que só vale
//    fora dos quadros ativos; nos ativos a lâmina desenhada é a da pose.
//  - A LÂMINA DE SANGUE continua o crescente além da ponta do aço, com comprimento em x IGUAL ao alcance extra da
//    mecânica (round(0,5 × Gume), de 0 a 60): segue a tangente da ponta em y, mas avança exatamente o alcance em x.
//    Superfície líquida com 5 pontos em mola.
//  - FIOS DE SANGUE: 5 cordas de 5 nós penduradas no gume; o comprimento vai de 0 a 34 com o Gume e a ponta solta uma
//    gota a cada 20 a 50 quadros. As gotas somem a 12 do piso (nada fica no chão). São o medidor no próprio boneco.
//  - PONTA DO CAPUZ (7 nós, 70), ATADURAS das palmas (5 nós; a da frente fica rubra e pinga depois de abrir a veia),
//    PEDRA DE AMOLAR no cinto (4 nós; bate na coxa no pouso) e três ESPIGAS (3 nós; uma se solta e vira pó nas reações
//    fortes e volta no round novo).
//  - A FOICE FINCADA da entrada (ele pendurado nela) e a da Carreira de Cova (cai de ponta à frente do rival).
'use strict';

const CEF_LAM_PONTA = 80;                 // da ponta do cabo à ponta do aço, na direção da lâmina (60 da junta + 20)
const CEF_LAM_RAIZ = 6, CEF_LAM_CALCA = 16, CEF_LAM_BOJO = 18, CEF_LAM_CURVA = 20;     // CURVA: o −20 da junta `blade` (sem escala)
const CEF_FIOS = 5, CEF_FIO_NOS = 5, CEF_FIO_MAX = 34, CEF_GOTA_PISO = -12;
const CEF_CAPUZ_NOS = 7, CEF_CAPUZ_LEN = 70, CEF_ATAD_NOS = 5, CEF_ATAD_LEN = 30, CEF_PEDRA_NOS = 4, CEF_PEDRA_LEN = 26;
const CEF_ESPIGAS = 3, CEF_ESPIGA_LEN = 18;
const CEF_MOLA_HZ = 3.2, CEF_MOLA_Z = 0.16, CEF_MOLA_K = 0.55, CEF_MOLA_MAX = 0.6;

// ---------- a geometria da lâmina (pura: o teste de desenho contra caixa usa esta mesma função) ----------
// S: esqueleto (butt, tip, face, R, P); ext: alcance extra (unidades do mundo); ang: ângulo da mola (radianos, 0 nos
// ativos); ativo: quadro ativo de golpe (a lâmina de sangue avança o alcance em x, como a caixa). Devolve o lombo e o
// fio do aço, a ponta, a tangente e, com ext ≥ 1, o contorno da lâmina de sangue
function cefLaminaGeo(S, ext = 0, ang = 0, ativo = false) {
  if (!S || !S.tip || !S.butt) return null;
  const s = S.R.s, f = Math.sign(S.face) || 1, tw = 1 - 2 * clamp(S.P ? S.P[PX.aux] : 0, 0, 1);
  const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1;
  let ux = dx / L, uy = dy / L, nx = -uy * f, ny = ux * f;
  if (ang) {
    // a mola gira a cabeça da lâmina em volta da ponta do cabo
    const c = Math.cos(ang), sn = Math.sin(ang);
    [nx, ny] = [nx * c - ny * sn, nx * sn + ny * c];
    [ux, uy] = [ux * c - uy * sn, ux * sn + uy * c];
  }
  const T = S.tip, P = (n, u) => [T[0] + nx * n * tw + ux * u, T[1] + ny * n * tw + uy * u];
  const NP = CEF_LAM_PONTA * s, ponta = P(NP, -CEF_LAM_CURVA);
  const lombo = [], fio = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, b = Math.sin(Math.PI * t);
    lombo.push(P(NP * t, lerp(CEF_LAM_RAIZ * s, -CEF_LAM_CURVA, t * t) + CEF_LAM_BOJO * s * b * (1 - 0.35 * t)));
    fio.push(P(NP * t, lerp(-CEF_LAM_CALCA * s, -CEF_LAM_CURVA, t) + 5 * s * b));
  }
  lombo[10] = ponta; fio[10] = ponta;
  // tangente da ponta: do meio da lâmina perto da ponta para a ponta
  const m = [(lombo[8][0] + fio[8][0]) / 2, (lombo[8][1] + fio[8][1]) / 2];
  let tx = ponta[0] - m[0], ty = ponta[1] - m[1];
  const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const out = { lombo, fio, ponta, tg: [tx, ty], f, tw, s, sangue: null, gota: null };
  if (ext >= 1 && Math.abs(tw) > 0.15) out.sangue = cefSangueGeo(out, ext, ativo);
  return out;
}
// a lâmina de sangue: nos ativos (e sempre que a ponta não aponta para trás) avança exatamente `ext` em x, pela face,
// e segue a tangente da ponta em y (limitada a ±ext); fora deles, com a ponta para trás, segue a tangente inteira
function cefSangueGeo(G, ext, ativo) {
  const [tx, ty] = G.tg, fx = tx * G.f, s = G.s, p = G.ponta;
  const dy = Math.abs(fx) > 0.25 ? clamp(ty / Math.abs(fx) * ext, -ext, ext) : Math.sign(ty) * ext;
  const B = ativo || fx > -0.25 ? [p[0] + G.f * ext, p[1] + dy] : [p[0] + tx * ext, p[1] + ty * ext];
  // o corpo da lâmina de sangue: cobre a metade de fora do aço (do lombo ao fio) e afina até a ponta nova
  const ex = [], ix = [];
  const nB = Math.max(3, Math.round(ext / 8));
  const qx = B[0] - p[0], qy = B[1] - p[1], ql = Math.hypot(qx, qy) || 1, px = -qy / ql, py = qx / ql;
  for (let i = 5; i <= 10; i++) ex.push(G.lombo[i]);
  for (let i = 1; i <= nB; i++) {
    const t = i / nB, w = (1 - t) * (1 - t) * 7 * s;
    ex.push([p[0] + qx * t + px * w, p[1] + qy * t + py * w]);
  }
  for (let i = nB - 1; i >= 1; i--) {
    const t = i / nB, w = (1 - t) * 4 * s;
    ix.push([p[0] + qx * t - px * w, p[1] + qy * t - py * w]);
  }
  for (let i = 10; i >= 5; i--) ix.push(G.fio[i]);
  return { borda: ex, dentro: ix, ponta: B, todos: ex.concat(ix) };
}

// ---------- o aparelho ----------
function cefAttach(view) {
  const ex = {
    cef: true, F: null, S: null, t: 0, g: 0, ext: 0, molhada: 0, bebeu: 0, derr: 0, colhe: 0, veia: 0,
    mola: new VecSpring(1, CEF_MOLA_HZ, CEF_MOLA_Z), liq: new VecSpring(5, 4.2, 0.22), angAnt: null, geo: null,
    fios: [], fioT: [], gotas: [], semente: 7 + view.slot * 31,
    capuz: new PhysRope(CEF_CAPUZ_NOS, CEF_CAPUZ_LEN, { grav: 900, damp: 0.93, floor: -2 }),
    atad: [new PhysRope(CEF_ATAD_NOS, CEF_ATAD_LEN, { grav: 1100, damp: 0.94, floor: -2 }), new PhysRope(CEF_ATAD_NOS, CEF_ATAD_LEN * 0.8, { grav: 1100, damp: 0.94, floor: -2 })],
    pedra: new PhysRope(CEF_PEDRA_NOS, CEF_PEDRA_LEN, { grav: 1700, damp: 0.95, floor: -2 }),
    espigas: [], espigaFora: -1, round: -1, clothResets: 0, soltaFoice: null,
  };
  for (let i = 0; i < CEF_FIOS; i++) { ex.fios.push(new PhysRope(CEF_FIO_NOS, CEF_FIO_MAX, { grav: 1300, damp: 0.92, floor: -2 })); ex.fioT.push(20 + i * 7); }
  for (let i = 0; i < CEF_ESPIGAS; i++) ex.espigas.push(new PhysRope(3, CEF_ESPIGA_LEN * (0.9 + 0.1 * i), { grav: 1400, damp: 0.93, floor: -2 }));
  // pano não estica: depois do passo do pano, cada nó volta a no máximo um segmento (com folga de 4%) do de cima
  for (const cl of view.cloths || []) {
    if (!cl.cfg || !cl.cfg.cef || cl.cefTeso) continue;
    const passo = cl.step.bind(cl);
    cl.cefTeso = true;
    cl.step = (S, F, live, t) => { passo(S, F, live, t); if (live) cefPanoTeso(cl); };
  }
  ex.step = (F, T, S, live) => cefStep(view, ex, F, S, live);
  // apanhou: o capuz, as ataduras, a pedra e as espigas levam o tranco; a lâmina balança; nas fortes, uma espiga voa
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of [ex.capuz, ex.pedra, ...ex.atad, ...ex.espigas, ...ex.fios]) if (r.ready) r.kick(e.px, e.py, d * m, -m * 0.4, 260);
    ex.mola.kick(0, d * (2 + dmg / 30));
    for (let i = 0; i < 5; i++) ex.liq.kick(i, (i % 2 ? 1 : -1) * (30 + dmg));
    if ((e.big || dmg >= 60) && ex.espigaFora < 0) {
      // uma espiga se solta do cinto: cai girando e vira pó (volta no round novo)
      ex.espigaFora = (ex.t >> 3) % CEF_ESPIGAS;
      const r = ex.espigas[ex.espigaFora], p = r.ready ? r.pts[r.n - 1] : [e.px, e.py];
      ex.espigaQueda = { x: p[0], y: p[1], vx: d * (160 + dmg * 2), vy: -260, a: 0, t: 0 };
    }
  };
  ex.recoil = e => { ex.mola.kick(0, -(e && e.dir ? e.dir : 1) * 3); for (let i = 0; i < 5; i++) ex.liq.kick(i, 60); };
  ex.land = v => { ex.mola.kick(0, Math.min(4, v / 500)); if (ex.pedra.ready) ex.pedra.kick(ex.pedra.pts[0][0], ex.pedra.pts[0][1], 0, v * 0.4, 200); };
  return ex;
}

// pontos de fixação no corpo: o cinto (quadril) e a nuca do capuz
function cefCintoPt(S, k, frente = 0) {
  const f = Math.sign(S.face) || 1, h = S.hip, n = S.neck, s = S.R.s;
  return [lerp(h[0], n[0], 0.1) + f * frente * s, lerp(h[1], n[1], 0.1) + k * s];
}
// a ponta do capuz sai do alto da cabeça, um pouco à frente: o capuz pontudo cai para a frente
function cefNucaPt(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [S.head[0] + ux * hr * 1.2 - uy * f * hr * 0.1, S.head[1] + uy * hr * 1.2 + ux * f * hr * 0.1];
}
// a cabeça da lâmina está no quadro ativo de um golpe? (lá ela é a pose exata)
function cefAtivo(F) {
  if (!F || F.st !== 'attack' || !F.mv || typeof moveOf !== 'function') return false;
  const mv = moveOf(F);
  return !!mv && F.mf >= mv.s && F.mf < mv.s + mv.a;
}

function cefStep(view, ex, F, S, live) {
  ex.F = F; ex.S = S;
  if (live) ex.t++;
  // round novo: a espiga perdida volta ao cinto
  if (F.cefRound !== undefined && F.cefRound !== ex.round) { ex.round = F.cefRound; ex.espigaFora = -1; ex.espigaQueda = null; ex.gotas.length = 0; }
  // o rastro genérico fica fraco: o leque da lâmina é dos efeitos
  view.trailK = Math.min(view.trailK || 0, 0.12);
  const g = F.cefGume === undefined ? 0 : F.cefGume + (F.cefBebeP || 0) - (F.cefDerrP || 0);
  if (live) {
    ex.g += (clamp(g, 0, 120) - ex.g) * 0.25;
    ex.molhada += ((g >= 1 ? 1 : 0) - ex.molhada) * 0.1;
    ex.bebeu *= 0.92; ex.derr *= 0.9; ex.colhe *= 0.93; ex.veia *= 0.985;
  }
  // o alcance desenhado é o da simulação (inteiro), não o suavizado: o desenho bate com a caixa
  ex.ext = F.cefGume === undefined ? 0 : Math.round(0.5 * clamp(F.cefGume, 0, 120));
  // Safra Rubra: as duas palmas no gume e a lâmina triplica em sangue (só na cinemática; fora dela o desenho é a caixa)
  if (F.anim === 'cine.cefSafra' && F.af >= 20 && F.af < 250) ex.ext = clamp(Math.max(40, ex.ext * 3), 0, 120);
  cefStepMola(ex, F, S, live);
  const ativo = cefAtivo(F);
  ex.geo = cefLaminaGeo(S, ex.ext, ativo ? 0 : ex.mola.x[0], ativo);
  cefStepFios(ex, S, live);
  cefStepCorpo(ex, F, S, live);
  cefStepFoice(ex, F, S, live);
  // rede de segurança: pano que perdeu a forma volta ao lugar
  for (const cl of view.cloths || []) if (cl.ready && !cefPanoSao(cl)) { cl.ready = false; ex.clothResets++; }
}
// a mola da cabeça da lâmina: a velocidade angular do cabo a empurra; ela atrasa no giro e passa do ponto na parada
function cefStepMola(ex, F, S, live) {
  if (!S.tip || !S.butt) { ex.angAnt = null; return; }
  const a = Math.atan2(S.tip[1] - S.butt[1], S.tip[0] - S.butt[0]);
  if (!live) return;
  if (ex.angAnt !== null) {
    let d = a - ex.angAnt;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) < 0.9) { ex.mola.kick(0, -d * CEF_MOLA_K * 60); for (let i = 0; i < 5; i++) ex.liq.kick(i, -d * (40 + i * 12) * (i % 2 ? 1 : -1)); }
  }
  ex.angAnt = a;
  ex.mola.step(DT); ex.liq.step(DT);
  ex.mola.x[0] = clamp(ex.mola.x[0], -CEF_MOLA_MAX, CEF_MOLA_MAX);
  if (!Number.isFinite(ex.mola.x[0]) || !Number.isFinite(ex.mola.v[0])) ex.mola.reset();
  for (let i = 0; i < 5; i++) { ex.liq.x[i] = clamp(ex.liq.x[i], -6, 6); if (!Number.isFinite(ex.liq.x[i])) ex.liq.reset(); }
}
// os fios de sangue penduram do fio da lâmina; o comprimento é o Gume; a ponta solta gotas
function cefStepFios(ex, S, live) {
  const G = ex.geo, k = clamp(ex.g / 120, 0, 1);
  for (let i = 0; i < CEF_FIOS; i++) {
    const r = ex.fios[i];
    if (!G) { r.ready = false; continue; }
    const len = CEF_FIO_MAX * k * (0.6 + 0.4 * ((i * 37 + 11) % 10) / 10) * G.s;
    r.seg = Math.max(0.2, len / (CEF_FIO_NOS - 1));
    const a = G.fio[2 + i * 2 > 10 ? 10 : 2 + i * 2];
    r.step(a, null, live);
    if (!live || len < 4) continue;
    if (--ex.fioT[i] <= 0) {
      const p = r.pts[CEF_FIO_NOS - 1], o = r.old[CEF_FIO_NOS - 1];
      ex.fioT[i] = 20 + ((ex.t * 13 + i * 29 + ex.semente) % 31);
      if (ex.gotas.length < 24) ex.gotas.push({ x: p[0], y: p[1], vx: (p[0] - o[0]) / DT * 0.4, vy: Math.max(0, (p[1] - o[1]) / DT), r: (1.6 + k * 1.4) * G.s, vida: 90 });
    }
  }
  if (!live) return;
  for (const d of ex.gotas) { d.vy += 1900 * DT; d.x += d.vx * DT; d.y += d.vy * DT; d.vida--; }
  // as gotas somem a 12 do piso: nada fica no chão
  ex.gotas = ex.gotas.filter(d => d.vida > 0 && d.y < CEF_GOTA_PISO && Number.isFinite(d.x) && Number.isFinite(d.y));
}
// capuz, ataduras, pedra e espigas
function cefStepCorpo(ex, F, S, live) {
  const f = Math.sign(S.face) || 1;
  ex.capuz.step(cefNucaPt(S), null, live);
  // a ponta pende para a frente e balança devagar (o peso do pano)
  if (live && ex.capuz.ready) ex.capuz.kick(S.head[0], S.head[1], f * (9 + Math.sin(ex.t * 0.05) * 4), 3, 220);
  ex.atad[0].step(S.hF, null, live);
  ex.atad[1].step(S.hB, null, live);
  ex.pedra.step(cefCintoPt(S, 4, 8), null, live);
  for (let i = 0; i < CEF_ESPIGAS; i++) ex.espigas[i].step(cefCintoPt(S, 2, -6 - i * 7), null, live);
  const q = ex.espigaQueda;
  if (live && q) {
    q.t++; q.vy += 1500 * DT; q.x += q.vx * DT; q.y += q.vy * DT; q.a += q.vx * DT * 0.05; q.vx *= 0.97;
    if (q.y > -6 || q.t > 50) { if (!q.po) q.po = { t: 0, x: q.x, y: Math.min(q.y, -6) }; }
    if (q.po && ++q.po.t > 24) ex.espigaQueda = null;
  }
  // a veia aberta: a atadura da frente fica rubra e pinga enquanto o rubro dura
  // (só quando pagou: recusada, o Punho Cerrado não abre a veia; o motor marca a recusa em cefPunhoT)
  if (live && F.st === 'attack' && F.mv === 'SD' && F.mf === 8 && !(F.cefPunhoT > 0)) ex.veia = 1;
  if (live && ex.veia > 0.25 && ex.atad[0].ready && ex.t % 17 === 0 && ex.gotas.length < 24) {
    const p = ex.atad[0].pts[ex.atad[0].n - 1];
    if (p[1] < CEF_GOTA_PISO - 2) ex.gotas.push({ x: p[0], y: p[1], vx: 0, vy: 40, r: 2.2 * S.R.s, vida: 90 });
  }
}
// a foice que sai da mão: fincada na entrada (ele pendurado nela) e largada na Carreira de Cova
function cefStepFoice(ex, F, S, live) {
  void live;
  if (S.tip) { ex.ultB = S.butt.slice(); ex.ultT = S.tip.slice(); ex.soltaFoice = null; return; }
  const s = S.R.s, f = Math.sign(F.face) || 1;
  if (F.anim === 'intro') {
    // de pé atrás dele: o conto no chão, a lâmina para cima, voltada para a frente
    const x = F.x - f * 6 * s;
    ex.soltaFoice = { butt: [x, 4], tip: [x + f * 2, -236 * s], face: f, plantada: 'intro' };
    return;
  }
  if (F.st === 'attack' && F.mv === 'KCF') {
    // cai de ponta à frente do rival: o cabo inclinado, a lâmina enterrada
    const x = F.x + f * 150 * s;
    ex.soltaFoice = { butt: [x - f * 70 * s, -150 * s], tip: [x, -40 * s], face: -f, plantada: 'carreira' };
    return;
  }
  ex.soltaFoice = null;
}

// o pano do motor liga os nós por molas moles: num tranco o manto virava fio esticado. Cada coluna segue a de cima com
// folga de 4% (só a posição muda: o nó perde a velocidade que o esticava)
const CEF_PANO_FOLGA = 1.04;
function cefPanoTeso(cl) {
  if (!cl.ready) return;
  const max = cl.segH * (cl.k || 1) * CEF_PANO_FOLGA;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r);
      const dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
      if (d <= max) continue;
      cl.x[b] = cl.x[a] + dx * max / d; cl.y[b] = cl.y[a] + dy * max / d;
    }
  }
}
// medido em relação à fixação do próprio pano
function cefPanoSao(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
const cefExDe = view => (view && view.extra && view.extra.cef ? view.extra : null);
