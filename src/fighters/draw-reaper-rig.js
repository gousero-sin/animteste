// Aparelho do Ceifador de Sangue: tudo o que tem física própria pendurada no corpo e a foice desenhada à mão.
//  - a CORRENTE (PhysRope) vai da argola do pomo ao pulso de trás, frouxa em laço; quando a foice voa, uma segunda corrente
//    longa sai do pulso até a foice no ar e faz barriga quando ela volta;
//  - a ponta do capuz e as pontas das ataduras dos pulsos (PhysRope);
//  - o LEQUE DA LÂMINA: o caminho da ponta e da raiz da lâmina nos últimos quadros vira um crescente opaco (carmesim com miolo
//    branco e contorno de tinta), o rastro enorme dos cortes; só aparece quando a lâmina chicoteia de verdade;
//  - gotas que orbitam a lâmina quando o Cálice está alto (OrbitSwarm) e o sangue que pinga da ponta.
// A foice: cabo de madeira escura com anéis de osso, empunhadura enfaixada, pomo com espigão e argola; lâmina em crescente com
// lombo escuro, fio claro, sulco que se enche com o Cálice e, a cada terço, uma lâmina de sangue que cresce por fora do aço.
// Tudo opaco com contorno (o palco pode ser claro). Só apresentação: nada daqui entra na simulação.
'use strict';

const CF_BLADE = 104;            // comprimento desenhado da lâmina (unidades do rig, antes da escala)
const CF_ARC_N = 11;             // quadros do leque da lâmina
const CF_ARC_MIN = 900;          // velocidade da ponta (relativa ao quadril) a partir da qual o leque aparece
const CF_ARC_FULL = 2600;
const CF_CHAIN_N = 15, CF_CHAIN_LEN = 150;
const CF_THROW_N = 28, CF_THROW_LEN = 700;
const CF_ORBIT_N = 6;

const cfLook = () => CHAR_DEFS.reaper.look.cf;
const cfBloodOf = F => (F && F.cfBlood) || 0;
const cfTierOf = F => Math.min(3, Math.floor(cfBloodOf(F) / 33.4));

// eixo do cabo (u, do pomo para a ponta) e o lado da lâmina (n), já com a torção `aux`
function cfShaftFrame(S) {
  const f = Math.sign(S.face) || 1;
  const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const tw = 1 - 2 * clamp(S.P ? S.P[PX.aux] : 0, 0, 1);
  return { f, ux, uy, nx: -uy * f * tw, ny: ux * f * tw, tw, L };
}

// pontos da lâmina (no mundo): o crescente sai da ponta para o lado n e curva de volta para o cabo
// k = escala extra (a lâmina de sangue é maior), w = espessura relativa
function cfBladePts(tip, Fr, s, k = 1, w = 1) {
  const BL = CF_BLADE * s * k;
  const P = (out, up) => [tip[0] + Fr.nx * out + Fr.ux * up, tip[1] + Fr.ny * out + Fr.uy * up];
  const root = P(0, 9 * s * w), heel = P(-6 * s, -14 * s * w), point = P(BL, -40 * s * k);
  const spine = [], edge = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    // lombo: barriga para cima (longe do cabo); fio: curva rasa por dentro
    const sx = BL * t, sy = 9 * s * w + (26 * s * k * w) * Math.sin(Math.PI * t * 0.86) - 49 * s * k * t * t;
    spine.push(P(sx, sy));
    const ex = BL * t, ey = -14 * s * w + (-8 * s * k) * Math.sin(Math.PI * t) - 26 * s * k * t * t;
    edge.push(P(ex, ey));
  }
  return { root, heel, point, spine, edge, P };
}

// a foice inteira (cabo, lâmina, sangue). `blood` 0..100; usada na mão e na foice que voa
function cfDrawScythe(ctx, S, o = {}) {
  const c = cfLook(), s = S.R.s, Fr = cfShaftFrame(S);
  const blood = o.blood || 0, tier = Math.min(3, Math.floor(blood / 33.4)), t = o.t || 0;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // ---- a lâmina de sangue (atrás do aço): cresce um terço a cada nível do Cálice
  if (tier > 0 && Math.abs(Fr.tw) > 0.15) {
    const k = 1 + 0.17 * tier, B = cfBladePts(S.tip, Fr, s, k, 1.35);
    const wob = Math.sin(t * 0.21) * 2 * s;
    ctx.fillStyle = c.bloodInk;
    ctx.beginPath(); ctx.moveTo(B.heel[0], B.heel[1]);
    for (const p of B.spine) ctx.lineTo(p[0] + wob * Fr.ux, p[1] + wob * Fr.uy);
    for (let i = B.edge.length - 1; i >= 0; i--) ctx.lineTo(B.edge[i][0], B.edge[i][1]);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = tier >= 3 ? c.bloodHi : c.blood;
    ctx.beginPath(); ctx.moveTo(B.heel[0], B.heel[1]);
    for (let i = 0; i < B.spine.length; i++) { const p = B.spine[i], e = B.edge[i]; ctx.lineTo(lerp(e[0], p[0], 0.86) + wob * Fr.ux, lerp(e[1], p[1], 0.86) + wob * Fr.uy); }
    for (let i = B.edge.length - 1; i >= 0; i--) { const p = B.spine[i], e = B.edge[i]; ctx.lineTo(lerp(e[0], p[0], 0.12), lerp(e[1], p[1], 0.12)); }
    ctx.closePath(); ctx.fill();
    // fio de sangue: o brilho que corre a borda
    ctx.strokeStyle = c.bloodHi; ctx.lineWidth = 1.8 * s;
    poly(ctx, B.edge.slice(2)); ctx.stroke();
    // gotas penduradas na barriga do sangue
    ctx.fillStyle = c.blood;
    for (let i = 3; i <= 9; i += 3) {
      const e = B.edge[i], len = (5 + 4 * Math.sin(t * 0.13 + i)) * s * (0.6 + tier * 0.3);
      ctx.beginPath(); ctx.ellipse(e[0], e[1] + len * 0.6, 2.2 * s, len, 0, 0, TAU); ctx.fill();
    }
  }
  // ---- cabo: contorno, madeira, veio
  ctx.strokeStyle = c.woodInk; ctx.lineWidth = 8.4 * s; poly(ctx, [[bx, by], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = c.wood; ctx.lineWidth = 5.6 * s; poly(ctx, [[bx, by], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = c.woodHi; ctx.lineWidth = 1.4 * s;
  const side = 1.3 * s;
  poly(ctx, [[bx + Fr.nx * side + Fr.ux * 8 * s, by + Fr.ny * side + Fr.uy * 8 * s], [tx + Fr.nx * side - Fr.ux * 12 * s, ty + Fr.ny * side - Fr.uy * 12 * s]]); ctx.stroke();
  const at = u => [bx + (tx - bx) * u, by + (ty - by) * u];
  // anéis de osso e empunhadura enfaixada
  for (const u of [0.1, 0.42, 0.9]) {
    const p = at(u);
    ctx.strokeStyle = c.woodInk; ctx.lineWidth = 9 * s;
    poly(ctx, [[p[0] - Fr.ux * 3.4 * s, p[1] - Fr.uy * 3.4 * s], [p[0] + Fr.ux * 3.4 * s, p[1] + Fr.uy * 3.4 * s]]); ctx.stroke();
    ctx.strokeStyle = c.band; ctx.lineWidth = 6.8 * s;
    poly(ctx, [[p[0] - Fr.ux * 2.4 * s, p[1] - Fr.uy * 2.4 * s], [p[0] + Fr.ux * 2.4 * s, p[1] + Fr.uy * 2.4 * s]]); ctx.stroke();
  }
  ctx.strokeStyle = c.grip; ctx.lineWidth = 7 * s;
  for (let i = 0; i < 6; i++) {
    const p = at(0.5 + i * 0.045), q = at(0.52 + i * 0.045);
    poly(ctx, [[p[0] + Fr.nx * 3.2 * s, p[1] + Fr.ny * 3.2 * s], [q[0] - Fr.nx * 3.2 * s, q[1] - Fr.ny * 3.2 * s]]); ctx.stroke();
  }
  // pomo: espigão e argola da corrente
  const sp = [bx - Fr.ux * 15 * s, by - Fr.uy * 15 * s];
  ctx.fillStyle = c.steelDark; ctx.strokeStyle = c.steelInk; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(bx + Fr.nx * 4.5 * s, by + Fr.ny * 4.5 * s); ctx.lineTo(sp[0], sp[1]); ctx.lineTo(bx - Fr.nx * 4.5 * s, by - Fr.ny * 4.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = c.chainInk; ctx.lineWidth = 3.6 * s; circle(ctx, bx - Fr.nx * 6 * s, by - Fr.ny * 6 * s, 4.2 * s); ctx.stroke();
  ctx.strokeStyle = c.chainHi; ctx.lineWidth = 1.6 * s; circle(ctx, bx - Fr.nx * 6 * s, by - Fr.ny * 6 * s, 4.2 * s); ctx.stroke();
  // ---- lâmina de aço
  const B = cfBladePts(S.tip, Fr, s, 1, 1);
  const thin = Math.abs(Fr.tw);
  ctx.fillStyle = c.steelInk;
  ctx.beginPath(); ctx.moveTo(B.heel[0], B.heel[1]);
  for (const p of B.spine) ctx.lineTo(p[0], p[1]);
  for (let i = B.edge.length - 1; i >= 0; i--) ctx.lineTo(B.edge[i][0], B.edge[i][1]);
  ctx.closePath(); ctx.fill();
  if (thin > 0.12) {
    const inset = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    // lombo escuro (a metade de fora) e o aço claro (a metade do fio)
    ctx.fillStyle = c.steelDark;
    ctx.beginPath();
    B.spine.forEach((p, i) => { const q = inset(p, B.edge[i], 0.1); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    for (let i = B.edge.length - 1; i >= 0; i--) { const q = inset(B.spine[i], B.edge[i], 0.5); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.steel;
    ctx.beginPath();
    B.spine.forEach((p, i) => { const q = inset(p, B.edge[i], 0.5); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    for (let i = B.edge.length - 1; i >= 0; i--) { const q = inset(B.spine[i], B.edge[i], 0.9); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    // fio afiado
    ctx.strokeStyle = c.steelHi; ctx.lineWidth = 1.7 * s;
    poly(ctx, B.edge.map((e, i) => inset(B.spine[i], e, 0.93)).slice(1)); ctx.stroke();
    // sulco que se enche de sangue com o Cálice (da raiz para a ponta)
    const fill = clamp(blood / 100, 0, 1), groove = B.spine.map((p, i) => inset(p, B.edge[i], 0.32)).slice(1, 9);
    ctx.strokeStyle = c.steelInk; ctx.lineWidth = 2.6 * s; poly(ctx, groove); ctx.stroke();
    if (fill > 0.02) {
      const n = Math.max(2, Math.round(groove.length * fill));
      ctx.strokeStyle = c.bloodHi; ctx.lineWidth = 2 * s; poly(ctx, groove.slice(0, n)); ctx.stroke();
    }
    // runa da colheita gravada perto da raiz
    const r0 = inset(B.spine[2], B.edge[2], 0.55);
    ctx.strokeStyle = c.steelInk; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(r0[0] - Fr.ux * 4 * s, r0[1] - Fr.uy * 4 * s); ctx.lineTo(r0[0] + Fr.ux * 4 * s, r0[1] + Fr.uy * 4 * s);
    ctx.moveTo(r0[0] - Fr.nx * 3 * s + Fr.ux * 2 * s, r0[1] - Fr.ny * 3 * s + Fr.uy * 2 * s); ctx.lineTo(r0[0] + Fr.nx * 3 * s + Fr.ux * 2 * s, r0[1] + Fr.ny * 3 * s + Fr.uy * 2 * s); ctx.stroke();
  }
  // olhal da lâmina no cabo: um crânio pequeno de ferro
  ctx.fillStyle = c.steelDark; ctx.strokeStyle = c.steelInk; ctx.lineWidth = 1.5 * s;
  circle(ctx, tx, ty, 6.2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = blood > 5 ? c.bloodHi : c.steelInk;
  circle(ctx, tx + Fr.nx * 1.6 * s - Fr.ux * 1.2 * s, ty + Fr.ny * 1.6 * s - Fr.uy * 1.2 * s, 1.6 * s); ctx.fill();
  // sangue fresco do último corte (lâmina suja)
  if (o.wet > 0.05 && thin > 0.12) {
    ctx.strokeStyle = `rgba(150,4,20,${0.9 * o.wet})`; ctx.lineWidth = 3.4 * s;
    poly(ctx, B.edge.slice(4, 11)); ctx.stroke();
  }
  ctx.restore();
  return B;
}

// corrente desenhada sobre uma polilinha: elos alternados, reamostrados por comprimento
function cfDrawChain(ctx, pts, s, hot = 0) {
  if (!pts || pts.length < 2) return;
  const c = cfLook();
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = c.chainInk; ctx.lineWidth = 3.4 * s; poly(ctx, pts); ctx.stroke();
  const step = 8.5 * s;
  let acc = 0, k = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (L < 1e-3) continue;
    const ang = Math.atan2(dy, dx);
    while (acc <= L) {
      const u = acc / L, x = a[0] + dx * u, y = a[1] + dy * u;
      const flat = k % 2 === 1;
      ctx.fillStyle = c.chainInk;
      ctx.beginPath(); ctx.ellipse(x, y, 5.2 * s, flat ? 1.6 * s : 3.3 * s, ang, 0, TAU); ctx.fill();
      ctx.fillStyle = hot > 0.05 ? mixHex(c.chainHi, '#ff5468', clamp(hot, 0, 1)) : (flat ? c.chain : c.chainHi);
      ctx.beginPath(); ctx.ellipse(x, y, 3.8 * s, flat ? 0.8 * s : 2.1 * s, ang, 0, TAU); ctx.fill();
      if (!flat) { ctx.fillStyle = c.chainInk; ctx.beginPath(); ctx.ellipse(x, y, 2 * s, 0.7 * s, ang, 0, TAU); ctx.fill(); }
      acc += step; k++;
    }
    acc -= L;
  }
  ctx.restore();
}

// a foice voando presa à corrente (projéteis do ceifador): cabo girando em volta do centro
function cfFlyingScythe(ctx, x, y, ang, face, R, blood, t) {
  const L = R.spearLen, u = [Math.cos(ang), Math.sin(ang)];
  const S = { R, face, butt: [x - u[0] * L * 0.5, y - u[1] * L * 0.5], tip: [x + u[0] * L * 0.5, y + u[1] * L * 0.5], P: null };
  cfDrawScythe(ctx, S, { blood, t });
  return S;
}

function cfAttach(view) {
  const ex = {
    F: null, t: 0, wet: 0,
    chain: new PhysRope(CF_CHAIN_N, CF_CHAIN_LEN, { grav: 1700, damp: 0.975 }),
    thrown: new PhysRope(CF_THROW_N, CF_THROW_LEN, { grav: 1500, damp: 0.97 }),
    hoodTail: new PhysRope(6, 62, { grav: 760, damp: 0.93 }),
    wrapF: new PhysRope(5, 40, { grav: 900, damp: 0.92 }),
    wrapB: new PhysRope(5, 34, { grav: 900, damp: 0.92 }),
    orbit: new OrbitSwarm(CF_ORBIT_N, { radius: 46, flat: 0.55, speed: 2.1, hz: 3, zeta: 0.5 }),
    arc: [],           // leque da lâmina: [{ p: ponta, r: raiz, hot }]
    arcHot: 0,
    thrownOn: false, thrownEnd: null, prevTip: null,
    blade: null,       // pontos da lâmina do último desenho (para os efeitos)
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    // teleporte (passo da névoa, travessias, round novo): as cordas e o leque recomeçam no lugar novo, nada estica pela tela
    if (ex.lastHip && Math.hypot(S.hip[0] - ex.lastHip[0], S.hip[1] - ex.lastHip[1]) > 140) {
      for (const r of [ex.chain, ex.hoodTail, ex.wrapF, ex.wrapB]) r.ready = false;
      ex.arc.length = 0; ex.prevTip = null; ex.arcHot = 0; ex.orbit.ready = false;
    }
    ex.lastHip = [S.hip[0], S.hip[1]];
    const s = S.R.s, f = Math.sign(S.face) || 1;
    ex.wet = Math.max(ex.wet * (live ? 0.985 : 1), view.weaponBlood || 0);
    // ---- leque da lâmina
    if (S.tip && S.butt) {
      const Fr = cfShaftFrame(S), BL = CF_BLADE * s;
      const p = [S.tip[0] + Fr.nx * BL * 0.92 - Fr.ux * 34 * s, S.tip[1] + Fr.ny * BL * 0.92 - Fr.uy * 34 * s];
      const r = [S.tip[0] + Fr.nx * 8 * s, S.tip[1] + Fr.ny * 8 * s];
      if (live) {
        const prev = ex.prevTip;
        const rel = prev ? Math.hypot((p[0] - S.hip[0]) - prev[0], (p[1] - S.hip[1]) - prev[1]) * 60 : 0;
        ex.prevTip = [p[0] - S.hip[0], p[1] - S.hip[1]];
        const fighting = F.st === 'attack' || F.st === 'cine';
        const hot = fighting ? clamp((rel - CF_ARC_MIN) / (CF_ARC_FULL - CF_ARC_MIN), 0, 1) : 0;
        ex.arcHot = Math.max(hot, ex.arcHot * 0.8);
        ex.arc.unshift({ p, r, hot });
        if (ex.arc.length > CF_ARC_N) ex.arc.pop();
      }
    } else { ex.arc.length = 0; ex.prevTip = null; ex.arcHot = 0; }
    // ---- corrente do pomo ao pulso de trás
    const wristB = [lerp(S.eB[0], S.hB[0], 0.86), lerp(S.eB[1], S.hB[1], 0.86)];
    let proj = null;
    if (!S.tip && typeof G !== 'undefined' && G.M && G.M.projectiles) {
      proj = G.M.projectiles.find(P => !P.dead && P.owner === view.slot && PROJ[P.type] && PROJ[P.type].cfChain);
    }
    if (S.tip && S.butt) {
      const Fr = cfShaftFrame(S);
      const ring = [S.butt[0] - Fr.nx * 6 * s, S.butt[1] - Fr.ny * 6 * s];
      ex.chain.step(ring, wristB, live);
      ex.thrownOn = false;
    } else if (proj) {
      const end = PROJ[proj.type].cfEnd ? PROJ[proj.type].cfEnd(proj) : [proj.x, proj.y];
      // a corrente esticada da mão até a foice: reta quando vai, fazendo barriga quando volta (curva calculada, sem física:
      // uma corrente de 700 presa nas duas pontas a poucos passos de distância não se estabiliza)
      const d = Math.hypot(end[0] - wristB[0], end[1] - wristB[1]);
      const sagT = proj.out ? 8 + d * 0.03 : 40 + d * 0.16;
      ex.thrownSag = ex.thrownOn ? lerp(ex.thrownSag || sagT, sagT, live ? 0.25 : 0) : sagT;
      ex.thrownOn = true;
      const T = ex.thrown;
      for (let i = 0; i < T.n; i++) {
        const u = i / (T.n - 1), w = Math.sin(u * Math.PI * 1.0) * ex.thrownSag + Math.sin(u * Math.PI * 3 + ex.t * 0.4) * Math.min(6, d * 0.01);
        T.pts[i][0] = lerp(wristB[0], end[0], u); T.pts[i][1] = Math.min(-2, lerp(wristB[1], end[1], u) + w);
      }
      T.ready = true;
      ex.thrownEnd = end;
      ex.chain.step(wristB, null, live);
    } else {
      ex.thrownOn = false;
      ex.chain.step(wristB, null, live);
    }
    // ---- ponta do capuz e ataduras
    const H = cfHeadFrame(S);
    ex.hoodTail.step(cfHeadPt(S, H, -1.5, 0.5), null, live);
    ex.wrapF.step([lerp(S.eF[0], S.hF[0], 0.82), lerp(S.eF[1], S.hF[1], 0.82)], null, live);
    ex.wrapB.step(wristB, null, live);
    if (live) {
      // vento contrário ao movimento nas pontas soltas
      const wind = -F.vx * 0.4 - f * 60;
      for (const r of [ex.hoodTail, ex.wrapF, ex.wrapB]) r.kick(S.hip[0] - wind * 0.2, S.hip[1], wind * 0.06, -20, 400);
    }
    // ---- gotas em órbita da lâmina (Cálice alto)
    const tier = cfTierOf(F);
    if (S.tip) {
      const Fr = cfShaftFrame(S), BL = CF_BLADE * s;
      ex.orbit.radius = 40 + tier * 10;
      ex.orbit.step(S.tip[0] + Fr.nx * BL * 0.45, S.tip[1] + Fr.ny * BL * 0.45 - Fr.uy * 0, ex.t / 60, live);
    }
    // ---- sangue pingando da ponta da lâmina
    if (live && S.tip && typeof Particles !== 'undefined' && typeof PT !== 'undefined') {
      const blood = cfBloodOf(F), Fr = cfShaftFrame(S), BL = CF_BLADE * s;
      const drip = blood / 100 * 0.16 + ex.wet * 0.12;
      if (Math.random() < drip) {
        const k = 0.5 + Math.random() * 0.45;
        const x = S.tip[0] + Fr.nx * BL * k - Fr.ux * 30 * s * k * k, y = S.tip[1] + Fr.ny * BL * k - Fr.uy * 30 * s * k * k;
        Particles.spawn(PT.BLOOD, x, y, (Math.random() - 0.5) * 30, 40, { life: 1.6, size: 2.6 + Math.random() * 1.8, drag: 0.4, grav: 1500, rgb: [150, 6, 22] });
      }
    }
  };
  ex.hit = (e) => {
    for (const r of [ex.hoodTail, ex.wrapF, ex.wrapB, ex.chain]) r.kick(e.px, e.py, (e.dir || 1) * 500, -200, 160);
  };
  ex.recoil = (e) => {
    ex.chain.kick(e.px, e.py, (e.dir || 1) * 300, -300, 200);
    ex.orbit.kick(e.px, e.py, 260);
    ex.wet = 1;
  };
  return ex;
}

// referencial da cabeça: u (do pescoço à cabeça) e n (para onde o rosto olha)
function cfHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cabeça: lx para a frente, ly para cima, em raios da cabeça
function cfHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.45, H.fa);
  return [S.head[0] + H.nx * lx * hr * k + H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k + H.uy * ly * hr];
}
// referencial do tronco: u (do quadril ao pescoço), n (frente)
function cfBodyFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, d };
}
const cfBodyPt = (S, B, a, b) => [S.hip[0] + B.ux * a + B.nx * b * Math.max(0.4, B.fa), S.hip[1] + B.uy * a + B.ny * b * Math.max(0.4, B.fa)];

// o leque da lâmina: crescente opaco entre o caminho da ponta e o da raiz, com miolo branco e contorno de tinta
function cfDrawArc(ctx, ex, s) {
  const A = ex.arc;
  if (A.length < 3 || ex.arcHot < 0.04) return;
  const c = cfLook();
  const n = A.length;
  const tips = catmullPts(A.map(a => a.p), 3), roots = catmullPts(A.map(a => [lerp(a.r[0], a.p[0], 0.18), lerp(a.r[1], a.p[1], 0.18)]), 3);
  const m = Math.min(tips.length, roots.length);
  const heat = ex.arcHot;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // corpo do leque (afina e some na cauda)
  for (let k = 0; k < m - 1; k++) {
    const fade = 1 - k / (m - 1);
    const a = heat * fade;
    if (a < 0.03) continue;
    ctx.fillStyle = `rgba(150,8,26,${Math.min(0.92, a * 1.15)})`;
    poly(ctx, [tips[k], tips[k + 1], roots[k + 1], roots[k]]); ctx.closePath(); ctx.fill();
  }
  // borda externa: tinta e depois o fio branco quente perto da ponta
  const head = Math.max(3, Math.round(m * 0.75));
  ctx.strokeStyle = `rgba(28,1,6,${0.85 * heat})`; ctx.lineWidth = 3.4 * s;
  poly(ctx, tips.slice(0, head)); ctx.stroke();
  ctx.strokeStyle = `rgba(255,214,220,${0.95 * heat})`; ctx.lineWidth = 2.6 * s;
  poly(ctx, tips.slice(0, Math.max(3, Math.round(m * 0.45)))); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${heat})`; ctx.lineWidth = 1.2 * s;
  poly(ctx, tips.slice(0, Math.max(2, Math.round(m * 0.25)))); ctx.stroke();
  // faixa interna mais clara: a barriga do corte
  const mid = tips.map((p, i) => [lerp(roots[Math.min(i, m - 1)][0], p[0], 0.72), lerp(roots[Math.min(i, m - 1)][1], p[1], 0.72)]);
  ctx.strokeStyle = `${c.bloodHi}`; ctx.globalAlpha = 0.55 * heat; ctx.lineWidth = 5 * s;
  poly(ctx, mid.slice(0, Math.max(3, Math.round(m * 0.6)))); ctx.stroke();
  ctx.restore();
  void n;
}

// gotas em órbita (Cálice alto): atrás (depth < 0) ou na frente da lâmina
function cfDrawOrbit(ctx, ex, F, s, front) {
  const tier = cfTierOf(F);
  if (tier < 2 || !ex.S || !ex.S.tip) return;
  const c = cfLook(), show = tier === 3 ? CF_ORBIT_N : 3;
  for (const q of ex.orbit.items) {
    if (q.i >= show || (q.depth >= 0) !== front) continue;
    const r = (2.4 + (front ? 1.2 : 0.4)) * s;
    ctx.fillStyle = c.bloodInk; ctx.beginPath(); ctx.ellipse(q.x, q.y, r + 1.2 * s, (r + 1.2 * s) * 1.3, q.a * 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = c.bloodHi; ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * 1.3, q.a * 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,225,0.9)'; circle(ctx, q.x - r * 0.3, q.y - r * 0.4, r * 0.3); ctx.fill();
  }
}

// corda com espessura que afina (ponta do capuz, ataduras): contorno e cor
function cfDrawTail(ctx, rope, w0, w1, col, ink) {
  if (!rope.ready) return;
  const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2);
  ctx.fillStyle = ink; taper(ctx, pts, w0 + 2.4, w1 + 1.6); ctx.fill();
  ctx.fillStyle = col; taper(ctx, pts, w0, w1); ctx.fill();
}
