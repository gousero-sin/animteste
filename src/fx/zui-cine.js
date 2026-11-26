// Banquete dos Oito Imortais: o supremo do Velho do Jarro. Ele bebe a cabaça inteira e cospe; a névoa toma a tela e o palco vira uma
// pintura em papel de arroz, com montanhas a tinta e a lua. Na névoa aparecem os Oito Imortais em recorte de papel, cada um com o seu
// atributo: Lü Dongbin (a espada nas costas), He Xiangu (a flor de lótus), Li Tieguai (a muleta de ferro e a cabaça), Zhang Guolao
// (o tambor de peixe e o jumento), Han Zhongli (o leque e a barriga), Cao Guojiu (as castanholas de jade e o chapéu de oficial),
// Han Xiangzi (a flauta) e Lan Caihe (a cesta de flores). Um de cada vez, o imortal dá o passo à frente e o velho dá o golpe dele.
// Os oito erguem as taças ("gān bēi"), a cabaça gira enorme acima da cabeça e desce. Depois ele dorme sentado.
// Tudo é apresentação; o roteiro e o dano estão em CINE.jarBanquet (moves/zui-special.js).
'use strict';

const JAR_PAPER = '#f3e6c6', JAR_PAPER_DARK = '#d9c49a';
const JAR_IMM_LOOK = {
  lu: { robe: '#4a6a96', trim: '#d8c48a', name: '呂洞賓', pt: 'LÜ DONGBIN' },
  he: { robe: '#d98aa6', trim: '#f6e6c4', name: '何仙姑', pt: 'HE XIANGU' },
  li: { robe: '#7a5a3a', trim: '#c9a46a', name: '李鐵拐', pt: 'LI TIEGUAI' },
  zhang: { robe: '#8a8f96', trim: '#e6e0d0', name: '張果老', pt: 'ZHANG GUOLAO' },
  zhong: { robe: '#b8463a', trim: '#f2cf7a', name: '漢鍾離', pt: 'HAN ZHONGLI' },
  cao: { robe: '#4f8a64', trim: '#e6d49a', name: '曹國舅', pt: 'CAO GUOJIU' },
  han: { robe: '#5aa0b8', trim: '#f0e8d0', name: '韓湘子', pt: 'HAN XIANGZI' },
  lan: { robe: '#d8b04a', trim: '#7a4a1e', name: '藍采和', pt: 'LAN CAIHE' },
};
// onde cada um fica: quatro atrás, sobre nuvens, e quatro dos lados, no chão (relativo à vítima)
const JAR_IMM_SPOT = [[-420, -40], [-300, -240], [-140, -330], [140, -330], [300, -240], [420, -40], [-560, -170], [560, -170]];

const jarCineF = env => { const c = env.M && env.M.cine; return c && c.id === 'jarBanquet' ? c.f : -1; };
const jarScreenRect = (ctx, env, fill) => { const V = env.V; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = fill; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore(); };
let jarXRefs = { imm: null };

// ---------- a pintura: papel de arroz, montanhas a tinta, a lua ----------
FXD.jarXScroll = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = jarCineF(env);
    if (f < 0 || f > 312) { e.life = Math.min(e.life, age); return; }
    const a = clamp((f - 30) / 20, 0, 1) * clamp((312 - f) / 14, 0, 1);
    if (a <= 0) return;
    ctx.globalAlpha = a * 0.9;
    jarScreenRect(ctx, env, JAR_PAPER);
    ctx.globalAlpha = a;
    const cx = e.cx, t = env.time;
    // a lua grande atrás de tudo
    ctx.fillStyle = 'rgba(255,248,226,0.9)'; circle(ctx, cx + 260, -560, 150); ctx.fill();
    ctx.strokeStyle = 'rgba(43,22,10,0.35)'; ctx.lineWidth = 3; circle(ctx, cx + 260, -560, 150); ctx.stroke();
    // montanhas em três planos, cada uma mais clara (a névoa entre elas)
    const ridge = (y0, amp, col, seed) => {
      const rr = rng(seed), pts = [[cx - 1600, 40]];
      for (let i = 0; i <= 16; i++) { const x = cx - 1600 + i * 200; pts.push([x, y0 - amp * (0.4 + rr() * 0.8) * Math.abs(Math.sin(i * 0.9 + seed))]); }
      pts.push([cx + 1600, 40]);
      poly(ctx, catmullPts(pts, 2)); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    ridge(-260, 300, 'rgba(120,110,95,0.22)', 3);
    ridge(-150, 220, 'rgba(80,70,60,0.3)', 7);
    ridge(-40, 120, 'rgba(50,40,30,0.36)', 11);
    // pinheiro torto a tinta numa ponta
    ctx.strokeStyle = 'rgba(43,22,10,0.7)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    poly(ctx, catmullPts([[cx - 720, 0], [cx - 700, -160], [cx - 660, -260], [cx - 600, -300]], 2)); ctx.stroke();
    ctx.fillStyle = 'rgba(43,22,10,0.55)';
    for (const [dx, dy] of [[-640, -290], [-590, -310], [-700, -220], [-660, -250]]) { ctx.beginPath(); ctx.ellipse(cx + dx, dy, 46, 12, -0.1, 0, TAU); ctx.fill(); }
    // névoa correndo em faixas
    ctx.fillStyle = 'rgba(255,250,236,0.55)';
    for (let i = 0; i < 4; i++) { const x = cx - 900 + ((t * 40 + i * 520) % 1800); ctx.beginPath(); ctx.ellipse(x, -120 - i * 70, 260, 26, 0, 0, TAU); ctx.fill(); }
    // o selo vermelho no canto da pintura
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const V = env.V, sx = V.x + V.w - 120 * (V.w / 1280), sy = V.y + V.h * 0.22, ss = V.w / 1280;
    ctx.fillStyle = 'rgba(190,40,40,0.85)'; ctx.fillRect(sx - 34 * ss, sy - 34 * ss, 68 * ss, 68 * ss);
    ctx.font = `900 ${40 * ss}px "Noto Serif SC", "Songti SC", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = JAR_PAPER; ctx.fillText('醉', sx, sy + 2 * ss);
    ctx.restore();
  },
};
// a névoa na frente: bolhas cor de creme nas bordas da tela
FXD.jarXMist = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const f = jarCineF(env);
    if (f < 0 || f > 316) { e.life = Math.min(e.life, age); return; }
    const a = clamp(f / 10, 0, 1) * clamp((316 - f) / 18, 0, 1), t = env.time;
    ctx.globalAlpha = a * 0.85;
    const rr = rng(e.seed);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1, x = e.cx + side * (620 + rr() * 240) + Math.sin(t * 0.7 + i) * 30, y = -60 - rr() * 380;
      jarCloud(ctx, x, y, 220, 100, t * 0.4, e.seed + i, 1, 0);
    }
    for (let i = 0; i < 7; i++) jarCloud(ctx, e.cx - 720 + i * 240 + Math.sin(t + i) * 20, 64, 240, 54, t * 0.3, e.seed + 40 + i, 0.8, 0);
  },
};

// ---------- um imortal em recorte de papel ----------
function jarRobeFigure(ctx, L, act, sc) {
  // túnica longa: corpo em sino, mangas largas, contorno grosso de tinta
  jarInkFill(ctx, catmullPts([[-22, -150], [22, -150], [40, -60], [56, 0], [-56, 0], [-40, -60]], 1), L.robe, 4);
  jarInkFill(ctx, [[-22, -150], [22, -150], [10, -120], [-10, -120]], L.trim, 3);
  ctx.strokeStyle = L.trim; ctx.lineWidth = 6; poly(ctx, [[-50, -14], [50, -14]]); ctx.stroke();
  ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 2; poly(ctx, [[0, -120], [0, -10]]); ctx.stroke();
  // faixa
  ctx.fillStyle = L.trim; ctx.fillRect(-30, -96, 60, 9);
  // cabeça
  jarInkFill(ctx, catmullPts(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return [Math.cos(a) * 18, -172 + Math.sin(a) * 20]; }).concat([[18, -172]]), 1), '#efd2a8', 3);
  ctx.fillStyle = JAR_INK_FX; circle(ctx, 8, -176, 2.2); ctx.fill();
  void act; void sc;
}
function jarSleeve(ctx, L, x0, y0, x1, y1) {
  jarInkFill(ctx, [[x0 - 10, y0], [x0 + 10, y0], [x1 + 16, y1 + 10], [x1 - 16, y1 + 14]], L.robe, 3.4);
  jarInkFill(ctx, catmullPts(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [x1 + Math.cos(a) * 6, y1 + 4 + Math.sin(a) * 6]; }).concat([[x1 + 6, y1 + 4]]), 1), '#efd2a8', 2.2);
}
function jarDrawImmortal(ctx, id, x, y, sc, act, t) {
  const L = JAR_IMM_LOOK[id];
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.rotate(act * 0.18);
  ctx.translate(act * 20, 0);
  // atributo atrás do corpo
  if (id === 'lu') { ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 6; poly(ctx, [[-30, -60], [40, -230]]); ctx.stroke(); ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3; poly(ctx, [[-28, -66], [38, -226]]); ctx.stroke(); ctx.fillStyle = '#d8352f'; ctx.fillRect(-36, -64, 14, 6); }
  if (id === 'li') { jarDrawGourd(ctx, -30, -120, -Math.PI / 2 - 0.3, 1.4, CHARS.zui.look, 1, 0.3); }
  jarRobeFigure(ctx, L, act, sc);
  // cabelo, chapéu, barba de cada um
  if (id === 'lu') { jarInkFill(ctx, [[-16, -190], [16, -190], [10, -210], [-10, -210]], '#2b2b33', 3); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 3; poly(ctx, [[0, -156], [4, -128]]); ctx.stroke(); }
  if (id === 'he') { jarInkFill(ctx, catmullPts([[-18, -186], [0, -198], [18, -186], [22, -150], [10, -120], [-20, -130]], 1), '#2b2b33', 3); }
  if (id === 'li') { jarInkFill(ctx, [[-20, -186], [20, -186], [16, -196], [-16, -196]], '#3a2a1a', 3); ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 5; poly(ctx, catmullPts([[6, -158], [10, -136], [4, -116]], 2)); ctx.stroke(); }
  if (id === 'zhang') { ctx.strokeStyle = '#f2efe6'; ctx.lineWidth = 6; poly(ctx, catmullPts([[8, -158], [12, -130], [6, -100]], 2)); ctx.stroke(); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 1.4; poly(ctx, catmullPts([[8, -158], [12, -130], [6, -100]], 2)); ctx.stroke(); }
  if (id === 'zhong') { jarInkFill(ctx, catmullPts([[-28, -110], [40, -110], [54, -60], [-30, -50]], 1), L.robe, 4); for (const s of [-1, 1]) { ctx.fillStyle = '#2b2b33'; circle(ctx, s * 14, -190, 7); ctx.fill(); } }
  if (id === 'cao') { jarInkFill(ctx, [[-20, -188], [20, -188], [16, -206], [-16, -206]], '#2b2b33', 3); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 5; poly(ctx, [[-44, -194], [44, -194]]); ctx.stroke(); }
  if (id === 'han') { jarInkFill(ctx, catmullPts([[-14, -188], [0, -200], [14, -188], [6, -182]], 1), '#2b2b33', 3); }
  if (id === 'lan') { jarInkFill(ctx, catmullPts([[-18, -188], [0, -196], [18, -188]], 1), '#2b2b33', 3); for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#d8352f', '#f2cf7a', '#d98aa6'][i]; circle(ctx, -10 + i * 10, -194, 4); ctx.fill(); } }
  // os braços e o atributo na mão; no golpe, o braço vai à frente
  const reach = 40 + act * 40;
  if (id === 'lu') jarSleeve(ctx, L, 16, -136, reach, -110 - act * 20);
  if (id === 'he') {
    jarSleeve(ctx, L, 16, -136, 30 + act * 30, -190);
    const fx = 30 + act * 30, fy = -206;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; jarInkFill(ctx, [[fx, fy], [fx + Math.cos(a - 0.2) * 22, fy + Math.sin(a - 0.2) * 22], [fx + Math.cos(a) * 30, fy + Math.sin(a) * 30], [fx + Math.cos(a + 0.2) * 22, fy + Math.sin(a + 0.2) * 22]], '#f4b6c8', 2); }
    ctx.fillStyle = '#f2cf7a'; circle(ctx, fx, fy, 6); ctx.fill();
  }
  if (id === 'li') { jarSleeve(ctx, L, 16, -136, reach, -90); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 8; poly(ctx, [[reach, -150], [reach + 6, 0]]); ctx.stroke(); ctx.strokeStyle = '#6a6e74'; ctx.lineWidth = 4; poly(ctx, [[reach, -150], [reach + 6, 0]]); ctx.stroke(); poly(ctx, [[reach - 14, -150], [reach + 14, -150]]); ctx.stroke(); }
  if (id === 'zhang') { jarSleeve(ctx, L, 16, -136, reach, -110); jarInkFill(ctx, [[reach - 6, -140], [reach + 40, -134], [reach + 40, -112], [reach - 6, -118]], '#8a5a2c', 3); ctx.strokeStyle = '#f2cf7a'; ctx.lineWidth = 2; poly(ctx, [[reach + 4, -136], [reach + 4, -116]]); ctx.stroke(); }
  if (id === 'zhong') { jarSleeve(ctx, L, 16, -136, reach, -120); jarInkFill(ctx, catmullPts(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [reach + 20 + Math.cos(a) * 30, -150 + Math.sin(a) * 34]; }).concat([[reach + 50, -150]]), 1), '#f2cf7a', 3); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 3; poly(ctx, [[reach, -120], [reach + 20, -150]]); ctx.stroke(); }
  if (id === 'cao') { jarSleeve(ctx, L, 16, -136, reach, -130); for (const d of [-1, 1]) jarInkFill(ctx, [[reach + d * 4, -150 - act * 6 * d], [reach + 10 + d * 4, -150 - act * 6 * d], [reach + 10 + d * 4, -110], [reach + d * 4, -110]], '#9fe0b8', 2.4); }
  if (id === 'han') { jarSleeve(ctx, L, 16, -136, 20, -158); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 7; poly(ctx, [[10, -164], [70 + act * 20, -158]]); ctx.stroke(); ctx.strokeStyle = '#7ab070'; ctx.lineWidth = 4; poly(ctx, [[10, -164], [70 + act * 20, -158]]); ctx.stroke(); }
  if (id === 'lan') { jarSleeve(ctx, L, 16, -136, reach, -100); jarInkFill(ctx, [[reach - 20, -100], [reach + 26, -100], [reach + 18, -66], [reach - 12, -66]], '#c9a46a', 3); for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#d8352f', '#f2cf7a', '#d98aa6', '#ffffff'][i]; circle(ctx, reach - 12 + i * 11, -106, 6); ctx.fill(); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 1.4; ctx.stroke(); } }
  // nuvenzinha sob os pés de quem flutua
  ctx.restore();
  void t;
}
FXD.jarXImmortals = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = jarCineF(env);
    if (f < 0 || f > 310) { e.life = Math.min(e.life, age); return; }
    const t = env.time, show = clamp((f - 44) / 30, 0, 1) * clamp((310 - f) / 16, 0, 1);
    if (show <= 0) return;
    JAR_IMMORTALS.forEach((im, i) => {
      const [dx, dy] = JAR_IMM_SPOT[i], fi = jarXStrikeF(i), x = e.cx + dx * e.dir, y = dy + Math.sin(t * 1.4 + i) * 8;
      // cada um aparece com um pequeno atraso, de baixo para cima
      const born = clamp((f - 44 - i * 4) / 18, 0, 1);
      if (born <= 0) return;
      const act = f >= fi - 10 && f < fi + 14 ? Math.sin(clamp((f - (fi - 10)) / 24, 0, 1) * Math.PI) : 0;
      const toast = f >= 248 ? clamp((f - 248) / 10, 0, 1) : 0;
      ctx.save();
      ctx.globalAlpha = show * born * (act > 0.05 ? 1 : 0.82);
      // nuvem de baixo
      if (dy < -80) jarCloud(ctx, x, y + 6, 150, 50, t * 0.5, 90 + i, 1, 0);
      const sc = (dy < -200 ? 0.78 : 0.95) * (0.8 + born * 0.2);
      jarDrawImmortal(ctx, im.id, x, y + (1 - born) * 40, sc * e.dir, act, t);
      if (toast) jarCupShape(ctx, x + e.dir * 40 * sc, y - 210 * sc - toast * 30, 12, 0, toast);
      // o nome em cima de quem age
      if (act > 0.2) {
        ctx.font = '900 30px "Noto Serif SC", "Songti SC", serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 6; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText(JAR_IMM_LOOK[im.id].name, x, y - 250 * sc);
        ctx.fillStyle = '#d8352f'; ctx.fillText(JAR_IMM_LOOK[im.id].name, x, y - 250 * sc);
        ctx.font = '700 18px "Bebas Neue", Impact, sans-serif';
        ctx.lineWidth = 5; ctx.strokeText(JAR_IMM_LOOK[im.id].pt, x, y - 224 * sc);
        ctx.fillStyle = JAR_CREAM; ctx.fillText(JAR_IMM_LOOK[im.id].pt, x, y - 224 * sc);
      }
      ctx.restore();
    });
  },
};
// o golpe de cada imortal: o desenho do atributo atravessa a vítima
FXD.jarXStrikeFx = {
  life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, y = e.y, d = e.dir, u = Ease.o(Math.min(1, k * 2.2));
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    switch (e.id) {
      case 'lu': {   // a espada: um corte longo e claro
        const pts = []; for (let i = 0; i <= 12; i++) { const a = lerp(-2.4, 0.6, i / 12 * u); pts.push([x + Math.cos(a) * 150 * d, y + Math.sin(a) * 110]); }
        ctx.fillStyle = JAR_INK_FX; taper(ctx, pts, 3, 16); ctx.fill(); ctx.fillStyle = '#e8eef4'; taper(ctx, pts, 1.2, 9); ctx.fill(); break;
      }
      case 'he': {   // pétalas de lótus que abrem
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + k, r = 30 + u * 110; jarInkFill(ctx, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 0.18) * (r + 26), y + Math.sin(a + 0.18) * (r + 26)], [x + Math.cos(a + 0.36) * r, y + Math.sin(a + 0.36) * r]], '#f4b6c8', 2); }
        break;
      }
      case 'li': {   // a muleta de ferro e o anel
        ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 12; poly(ctx, [[x - d * 140 * (1 - u), y - 140], [x, y]]); ctx.stroke();
        ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = 7; poly(ctx, [[x - d * 140 * (1 - u), y - 140], [x, y]]); ctx.stroke();
        ctx.strokeStyle = '#d0574a'; ctx.lineWidth = 5; circle(ctx, x, y, 40 + u * 80); ctx.stroke(); break;
      }
      case 'zhang': {   // o tambor de peixe: três anéis
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? '#8a5a2c' : JAR_INK_FX; ctx.lineWidth = 5; circle(ctx, x, y, 20 + u * (60 + i * 40)); ctx.stroke(); }
        break;
      }
      case 'zhong': {   // o leque: um sopro em leque
        const pts = [[x - d * 30, y]]; for (let i = 0; i <= 10; i++) { const a = lerp(-0.7, 0.7, i / 10); pts.push([x + d * Math.cos(a) * 170 * u, y + Math.sin(a) * 170 * u]); }
        jarInkFill(ctx, pts, 'rgba(242,207,122,0.85)', 3);
        ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 1.6;
        for (let i = 1; i < 10; i += 2) { poly(ctx, [pts[0], pts[i + 1]]); ctx.stroke(); }
        break;
      }
      case 'cao': {   // as castanholas: duas placas que batem
        for (const s of [-1, 1]) jarInkFill(ctx, [[x + s * (60 - u * 50), y - 50], [x + s * (60 - u * 50) + s * 16, y - 50], [x + s * (60 - u * 50) + s * 16, y + 50], [x + s * (60 - u * 50), y + 50]], '#9fe0b8', 3);
        break;
      }
      case 'han': {   // a flauta: notas que saem em onda
        ctx.font = '900 34px serif'; ctx.textAlign = 'center';
        for (let i = 0; i < 5; i++) { const v = (u + i * 0.18) % 1; const nx = x + d * v * 180, ny = y - 30 + Math.sin(v * 8 + i) * 30; ctx.lineWidth = 5; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText('♪', nx, ny); ctx.fillStyle = '#7ab070'; ctx.fillText('♪', nx, ny); }
        break;
      }
      default: {   // a cesta de flores: flores para todo lado
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + i, r = u * (80 + (i % 3) * 40); ctx.fillStyle = ['#d8352f', '#f2cf7a', '#d98aa6', '#ffffff'][i % 4]; circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 7); ctx.fill(); ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 2; ctx.stroke(); }
      }
    }
  },
};
// gān bēi: o brinde dos oito, em letras grandes
FXD.jarXCheers = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, s = 1 + 0.4 * (1 - Ease.o(Math.min(1, age / 0.15)));
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.translate(e.x, e.y); ctx.scale(s, s); ctx.rotate(-0.06);
    ctx.font = '900 96px "Noto Serif SC", "Songti SC", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText('乾杯', 0, 0);
    ctx.fillStyle = '#d8352f'; ctx.fillText('乾杯', 0, 0);
    ctx.font = '700 32px "Bebas Neue", Impact, sans-serif';
    ctx.lineWidth = 7; ctx.strokeText('GĀN BĒI!', 0, 70); ctx.fillStyle = JAR_CREAM; ctx.fillText('GĀN BĒI!', 0, 70);
    void env;
  },
};
// a cabaça girando enorme acima da cabeça
FXD.jarXHalo = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const A = env.M && env.M.fighters[e.slot];
    if (!A) return;
    const k = age / e.life, x = A.x, y = A.y - 300;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32);
    ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 16; circle(ctx, 0, 0, 170); ctx.stroke();
    ctx.strokeStyle = '#d0574a'; ctx.lineWidth = 9; circle(ctx, 0, 0, 170); ctx.stroke();
    ctx.strokeStyle = JAR_AMBER_HI; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 170, env.time * 14, env.time * 14 + 2); ctx.stroke();
    ctx.restore();
  },
};
// o ronco no fim
FXD.jarZzz = {
  life: 1.6,
  draw(ctx, e, age, env) {
    const A = env.M && env.M.fighters[e.slot];
    if (!A) return;
    const k = age / e.life;
    ctx.font = '900 28px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const v = (k * 1.6 + i * 0.3) % 1, x = A.x + A.face * (30 + v * 50), y = A.y - 150 - v * 90;
      ctx.globalAlpha = Math.sin(v * Math.PI);
      ctx.lineWidth = 6; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText('Z', x, y); ctx.fillStyle = JAR_CREAM; ctx.fillText('Z', x, y);
    }
  },
};

Object.assign(Supreme.extra, {
  // a névoa fica parada no ar e o palco vira pintura
  jarXMistHang(e, G, A, D) {
    const cx = (A.x + D.x) / 2;
    Effects.spawn('jarXScroll', { cx, life: 7 });
    Effects.spawn('jarXMist', { cx, life: 7 });
    Kairos.grade({ sat: 0.72, tint: [1.1, 1.0, 0.82], contrast: 1.08 }, 5.4, 0.9);
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.6);
    Sound.sfx('jarHiss', 1);
  },
  jarXHic(e, G, A) {
    const v = G.views[A.slot];
    if (v && v.S) Effects.spawn('jarHicBubble', { p: [v.S.head[0] + A.face * 18, v.S.head[1]], r: 10, text: 'hic!', life: 1 });
    Sound.sfx('jarHic', 1); Sound.sfx('jarLaugh', 0.6);
    Kairos.shot({ dur: 0.8, zoom: [[0, 0], [0.8, 0.05]], dutch: [[0, 0], [0.4, 3], [0.8, -2]] }, { dir: A.face });
  },
  // os oito aparecem na névoa
  jarXDream(e, G, A, D) {
    jarXRefs.imm = Effects.spawn('jarXImmortals', { cx: D.x, dir: A.face, life: 7 });
    Sound.sfx('jarZither', 1);
    Kairos.bloom(0.6, 1.2);
  },
  jarXCall(e, G, A, D) {
    Effects.spawn('jarTag', { p: [D.x, -420], text: 'OS OITO IMORTAIS!', color: '#ffd27a', size: 44, life: 1.4 });
    Sound.sfx('jarGong', 1);
    Kairos.shot({ dur: 1, zoom: [[0, 0], [1, -0.05]], panY: [[0, 0], [1, -60]] }, { dir: A.face });
  },
  jarXAppear(e) { Sound.sfx('jarFlute', 0.5, { pitch: 0.8 + e.o.i * 0.06 }); },
  jarXStrike(e, G, A, D) {
    const im = JAR_IMMORTALS[e.o.i], x = D.x, y = D.y - 110;
    Effects.spawn('jarXStrikeFx', { id: im.id, x, y, dir: im.side ? -A.face : A.face, life: 0.4 });
    Kairos.wave(x, y, { amp: 20, r: 360, life: 0.3 });
    Kairos.shot('bump', { dir: im.side ? -A.face : A.face });
    Camera.shake(9, 0.22);
    if (im.id === 'cao') Sound.sfx('jarCastanets', 1);
    if (im.id === 'han') Sound.sfx('jarFlute', 0.8);
    if (im.id === 'zhang') Sound.sfx('jarDonkey', 0.6);
  },
  // gān bēi: os oito erguem as taças
  jarXToast(e, G, A, D) {
    Effects.spawn('jarXCheers', { x: D.x, y: -470, life: 1.2 });
    Sound.sfx('jarCheers', 1);
    Kairos.bloom(0.8, 0.6);
  },
  jarXWhirl(e, G, A) {
    Effects.spawn('jarXHalo', { slot: A.slot, life: 0.5 });
    Sound.sfx('jarWhirl', 1); Sound.sfx('jarWhirl', 0.8, { pitch: 0.7 });
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.5, 0.08]], dutch: [[0, 0], [0.5, -3]] }, { dir: A.face });
  },
  jarXSmash(e, G, A) {
    Sound.sfx('jarGong', 1);
    Kairos.shot('final', { dir: A.face });
    Decals.crack(G.M.fighters[1 - A.slot].x, 120, 10, 5);
  },
  jarXSettle() { if (typeof Music !== 'undefined') Music.duck(1, 1.2); Sound.sfx('jarLaugh', 0.7); },
  jarXSnore(e, G, A) { Effects.spawn('jarZzz', { slot: A.slot, life: 1.6 }); Sound.sfx('jarSnore', 1); },
});
