// Fundição a Vapor: tudo o que é pintado UMA vez (folhas do Biombo). Parede de tijolo com janelões em arco e treliças,
// engrenagens e caldeiras, o alto-forno com a canaleta de ferro, a passarela, as colunas da ponte rolante e o piso de
// chapa rebitada. As partes quentes têm versão "luz" à parte, colada por alpha (pulsa sem repintar).
// Ficha: docs/cenarios-update/fichas/fundicao.md.
'use strict';

const FND_IRON = [58, 56, 64];
const FND_IRON_DK = [30, 28, 34];
const FND_RIVET = [128, 122, 124];
const FND_RUST = [134, 70, 44];
const FND_BRASS = [200, 150, 70];
const FND_MOON = [150, 176, 206];
const FND_HOT = [255, 138, 48];
const FND_MELT = [255, 214, 120];
const FND_STEAM = [226, 206, 184];

// ---------- ajudantes ----------
function fndRivets(c, x0, x1, y, step, r = 3.2) {
  c.fillStyle = rgbStr(FND_RIVET);
  c.beginPath();
  for (let x = x0; x <= x1; x += step) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  c.fill();
  c.fillStyle = 'rgba(16,14,18,0.6)';
  c.beginPath();
  for (let x = x0; x <= x1; x += step) { c.moveTo(x + r, y + 1.5); c.arc(x + 1, y + 1.5, r * 0.6, 0, Math.PI); }
  c.fill();
}

function fndPlate(c, x, y, w, h, rgb, rivet = 22) {
  c.fillStyle = rgbStr(rgb); c.fillRect(x, y, w, h);
  c.strokeStyle = rgbStr(rgb.map(v => v * 0.55)); c.lineWidth = 3; c.strokeRect(x, y, w, h);
  c.strokeStyle = rgbStr(rgb.map(v => Math.min(255, v * 1.4)), 0.4); c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(x + 3, y + 3); c.lineTo(x + w - 3, y + 3); c.stroke();
  if (rivet) { fndRivets(c, x + 8, x + w - 8, y + 8, rivet); fndRivets(c, x + 8, x + w - 8, y + h - 8, rivet); }
}

// escorrido de ferrugem descendo de um ponto
function fndRust(c, rr, x0, x1, y0, n) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rr()), y = y0 + rr() * 40, L = 40 + rr() * 160;
    const g = c.createLinearGradient(0, y, 0, y + L);
    g.addColorStop(0, rgbStr(FND_RUST, 0.55)); g.addColorStop(1, rgbStr(FND_RUST, 0));
    c.fillStyle = g; c.fillRect(x, y, 3 + rr() * 6, L);
  }
}

// engrenagem: dentes, aro, raios e cubo, centrada na origem (gira como folha)
function fndGearPaint(r, teeth, spokes, rgb) {
  return c => {
    const dk = rgb.map(v => v * 0.55), lt = rgb.map(v => Math.min(255, v * 1.35)), tooth = Math.max(10, r * 0.11);
    c.fillStyle = rgbStr(rgb);
    c.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * TAU, a1 = a0 + TAU / teeth * 0.5;
      const ro = r + tooth, ri = r;
      c.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      c.lineTo(Math.cos(a0 + 0.06) * ro, Math.sin(a0 + 0.06) * ro);
      c.lineTo(Math.cos(a1 - 0.06) * ro, Math.sin(a1 - 0.06) * ro);
      c.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
    }
    c.closePath(); c.fill();
    c.strokeStyle = rgbStr(dk); c.lineWidth = 3; c.stroke();
    // miolo vazado: aro, raios e cubo
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = rgbStr(rgb); c.lineWidth = r * 0.12;
    c.beginPath(); c.arc(0, 0, r * 0.84, 0, TAU); c.stroke();
    c.lineWidth = r * 0.1;
    c.beginPath();
    for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; c.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); c.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); }
    c.stroke();
    c.strokeStyle = rgbStr(lt, 0.5); c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, r * 0.9, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
    c.fillStyle = rgbStr(dk); c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill();
    c.fillStyle = rgbStr(FND_BRASS); c.beginPath(); c.arc(0, 0, r * 0.09, 0, TAU); c.fill();
  };
}

// ---------- p 0.04: galpão (parede de tijolo, janelões, treliças) ----------
const FND_WINDOWS = [-1800, -900, 0, 900, 1800];

function fndHallPaint(c) {
  const rr = rng(1501);
  const g = c.createLinearGradient(0, -1600, 0, 40);
  g.addColorStop(0, rgbStr([20, 18, 24])); g.addColorStop(0.5, rgbStr([46, 34, 34])); g.addColorStop(1, rgbStr([88, 62, 52]));
  c.fillStyle = g; c.fillRect(-2800, -1600, 5600, 1640);
  // tijolos: fiadas desencontradas, só o rejunte
  c.strokeStyle = 'rgba(14,10,12,0.35)'; c.lineWidth = 2;
  c.beginPath();
  for (let y = -1400, row = 0; y < 30; y += 28, row++) {
    c.moveTo(-2800, y); c.lineTo(2800, y);
    for (let x = -2800 + (row % 2) * 34; x < 2800; x += 68) { c.moveTo(x, y); c.lineTo(x, y + 28); }
  }
  c.stroke();
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '120,60,40' : '20,14,16'},${0.06 + rr() * 0.1})`; c.fillRect(-2800 + rr() * 5600, -1400 + rr() * 1420, 66, 26); }
  // pilastras
  for (const x of [-2250, -1350, -450, 450, 1350, 2250]) {
    c.fillStyle = 'rgba(16,12,14,0.55)'; c.fillRect(x - 70, -1420, 140, 1460);
    c.fillStyle = 'rgba(110,70,56,0.35)'; c.fillRect(x - 70, -1420, 16, 1460);
    c.fillStyle = 'rgba(16,12,14,0.7)'; c.fillRect(x - 86, -1440, 172, 40); c.fillRect(x - 86, -20, 172, 40);
  }
  for (const x of FND_WINDOWS) fndWindow(c, rr, x);
  fndTrusses(c);
  fndRust(c, rr, -2700, 2700, -1380, 30);
}

function fndWindow(c, rr, x) {
  const w = 520, top = -1360, sill = -560;
  // vão em arco com moldura de tijolo
  const path = () => { c.beginPath(); c.moveTo(x - w / 2, sill); c.lineTo(x - w / 2, top + w / 2); c.arc(x, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, sill); c.closePath(); };
  c.strokeStyle = 'rgba(16,12,14,0.85)'; c.lineWidth = 34; path(); c.stroke();
  const g = c.createLinearGradient(0, top, 0, sill);
  g.addColorStop(0, rgbStr([186, 206, 230])); g.addColorStop(1, rgbStr(FND_MOON.map(v => v * 0.8)));
  c.fillStyle = g; path(); c.fill();
  // vidros: alguns sujos, alguns quebrados (escuros)
  c.save(); path(); c.clip();
  for (let yy = top; yy < sill; yy += 64) for (let xx = x - w / 2; xx < x + w / 2; xx += 52) {
    const k = rr();
    if (k < 0.12) { c.fillStyle = 'rgba(20,22,30,0.85)'; c.fillRect(xx, yy, 52, 64); }
    else if (k < 0.45) { c.fillStyle = `rgba(60,70,84,${0.15 + rr() * 0.25})`; c.fillRect(xx, yy, 52, 64); }
  }
  c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 6;
  c.beginPath();
  for (let yy = top; yy < sill; yy += 64) { c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); }
  for (let xx = x - w / 2; xx < x + w / 2; xx += 52) { c.moveTo(xx, top - 10); c.lineTo(xx, sill); }
  c.stroke();
  c.lineWidth = 12; c.beginPath(); c.moveTo(x, top - 10); c.lineTo(x, sill); c.moveTo(x - w / 2, top + w / 2); c.lineTo(x + w / 2, top + w / 2); c.stroke();
  c.restore();
  c.fillStyle = 'rgba(16,12,14,0.9)'; c.fillRect(x - w / 2 - 30, sill, w + 60, 26);
}

function fndTrusses(c) {
  c.strokeStyle = rgbStr(FND_IRON_DK); c.lineCap = 'butt';
  c.lineWidth = 22; c.beginPath(); c.moveTo(-2800, -1460); c.lineTo(2800, -1460); c.moveTo(-2800, -1250); c.lineTo(2800, -1250); c.stroke();
  c.lineWidth = 9; c.beginPath();
  for (let x = -2800; x < 2800; x += 150) { c.moveTo(x, -1250); c.lineTo(x + 75, -1460); c.lineTo(x + 150, -1250); }
  c.stroke();
  // tirantes descendo das tesouras
  c.lineWidth = 4; c.beginPath();
  for (let x = -2700; x < 2800; x += 450) { c.moveTo(x, -1250); c.lineTo(x, -1120); }
  c.stroke();
}

// feixe de luar descendo das janelas (folha avulsa, colada com 'lighter')
function fndBeamPaint(c) {
  const g = c.createLinearGradient(0, 0, 0, 1);
  g.addColorStop(0, 'rgba(170,196,228,0.9)'); g.addColorStop(0.7, 'rgba(170,196,228,0.25)'); g.addColorStop(1, 'rgba(170,196,228,0)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-0.2, 0); c.lineTo(0.2, 0); c.lineTo(0.9, 1); c.lineTo(0.15, 1); c.closePath(); c.fill();
}

// ---------- p 0.10: casa de máquinas (suportes das engrenagens, correias, caldeiras) ----------
const FND_GEARS = [
  { x: -760, y: -620, r: 250, teeth: 30, spokes: 6, dir: 1, rgb: [70, 66, 72], key: 'volante' },
  { x: -380, y: -880, r: 150, teeth: 18, spokes: 5, dir: -1, rgb: [86, 78, 74], key: 'g1' },
  { x: -380 + 150 + 96 + 10, y: -880, r: 96, teeth: 12, spokes: 4, dir: 1, rgb: [120, 96, 62], key: 'g2' },
  { x: 760, y: -840, r: 180, teeth: 22, spokes: 6, dir: -1, rgb: [74, 70, 76], key: 'g3' },
];
const FND_BOILERS = [{ x: 1150, w: 250, h: 560 }, { x: 1560, w: 280, h: 620 }, { x: -1400, w: 260, h: 540 }];
const FND_WHISTLE = [1150, -700];

function fndMachinesPaint(c) {
  const rr = rng(1601);
  // chapas de fixação na parede atrás das engrenagens
  fndPlate(c, -1060, -1120, 760, 760, [44, 40, 46], 40);
  fndPlate(c, 520, -1080, 480, 500, [44, 40, 46], 40);
  // cavalete do volante
  c.fillStyle = rgbStr(FND_IRON_DK);
  c.beginPath(); c.moveTo(-900, 0); c.lineTo(-790, -620); c.lineTo(-730, -620); c.lineTo(-620, 0); c.closePath(); c.fill();
  // correias: do volante para a polia no teto
  c.strokeStyle = 'rgba(30,24,22,0.95)'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-1010, -620); c.lineTo(-560, -1300); c.moveTo(-510, -620); c.lineTo(-460, -1300); c.stroke();
  // eixo de transmissão no alto
  c.lineWidth = 16; c.beginPath(); c.moveTo(-2600, -1300); c.lineTo(2600, -1300); c.stroke();
  for (const B of FND_BOILERS) fndBoiler(c, rr, B);
  fndRust(c, rr, -1060, 1000, -1110, 14);
}

function fndBoiler(c, rr, B) {
  const { x, w, h } = B, top = -h;
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, rgbStr([34, 32, 38])); g.addColorStop(0.35, rgbStr([84, 76, 74])); g.addColorStop(1, rgbStr([26, 24, 30]));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x - w / 2, 0); c.lineTo(x - w / 2, top + w / 2); c.arc(x, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, 0); c.closePath(); c.fill();
  for (let y = -40; y > top + w / 2; y -= 110) { c.fillStyle = 'rgba(18,16,20,0.6)'; c.fillRect(x - w / 2, y - 6, w, 12); fndRivets(c, x - w / 2 + 10, x + w / 2 - 10, y, 20, 2.6); }
  // manômetro de latão
  const gy = top + w * 0.9;
  c.fillStyle = rgbStr(FND_BRASS); c.beginPath(); c.arc(x + w * 0.18, gy, 30, 0, TAU); c.fill();
  c.fillStyle = 'rgb(226,218,196)'; c.beginPath(); c.arc(x + w * 0.18, gy, 23, 0, TAU); c.fill();
  c.strokeStyle = 'rgb(40,30,26)'; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 9; i++) { const a = Math.PI * 0.8 + i * Math.PI * 1.4 / 8; c.moveTo(x + w * 0.18 + Math.cos(a) * 17, gy + Math.sin(a) * 17); c.lineTo(x + w * 0.18 + Math.cos(a) * 22, gy + Math.sin(a) * 22); }
  c.stroke();
  // cano de vapor saindo do domo e a portinhola da fornalha embaixo
  c.strokeStyle = rgbStr([50, 46, 52]); c.lineWidth = 26;
  c.beginPath(); c.moveTo(x, top + 20); c.lineTo(x, top - 120); c.lineTo(x + w, top - 120); c.stroke();
  c.fillStyle = 'rgb(24,20,22)'; c.fillRect(x - 50, -110, 100, 80);
  c.fillStyle = 'rgba(255,120,40,0.75)'; c.fillRect(x - 40, -70, 80, 30);
  fndRust(c, rr, x - w / 2, x + w / 2, top + w / 2, 6);
}

// ---------- p 0.20: alto-forno, bica e canaleta (e a versão acesa) ----------
const FND_FURNACE = { x: -120, mouth: [-120, -210], mr: 86, lip: [120, -94], chan: -44 };

function fndFurnaceShape(c) {
  const { x } = FND_FURNACE;
  c.beginPath();
  c.moveTo(x - 300, 0); c.lineTo(x - 230, -720); c.lineTo(x - 150, -900); c.lineTo(x - 110, -1340);
  c.lineTo(x + 110, -1340); c.lineTo(x + 150, -900); c.lineTo(x + 230, -720); c.lineTo(x + 300, 0); c.closePath();
}

function fndFurnacePaint(c) {
  const { x, mouth, lip, chan } = FND_FURNACE, rr = rng(1701);
  const g = c.createLinearGradient(x - 300, 0, x + 300, 0);
  g.addColorStop(0, rgbStr([30, 24, 26])); g.addColorStop(0.4, rgbStr([84, 58, 48])); g.addColorStop(1, rgbStr([24, 20, 24]));
  c.fillStyle = g; fndFurnaceShape(c); c.fill();
  // cintas de ferro rebitadas
  for (let y = -60; y > -900; y -= 120) {
    const k = 1 - (-y / 900) * 0.25, half = lerp(300, 230, -y / 720) * (y < -720 ? 0.9 : 1);
    c.fillStyle = rgbStr(FND_IRON_DK); c.fillRect(x - half, y - 9, half * 2, 18);
    fndRivets(c, x - half + 10, x + half - 10, y, 26 * k, 2.8);
  }
  // escadinha de manutenção e o anel de carga no alto
  c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 180, -40); c.lineTo(x + 140, -880); c.moveTo(x + 220, -40); c.lineTo(x + 180, -880);
  for (let y = -60; y > -880; y -= 40) { const u = -y / 880; c.moveTo(lerp(180, 140, u) + x, y); c.lineTo(lerp(220, 180, u) + x, y); }
  c.stroke();
  fndPlate(c, x - 190, -960, 380, 60, [52, 46, 50], 24);
  // boca de corrida (escura aqui: a luz vem na outra folha) com arco de tijolo, e a bica descendo até a canaleta
  const mr = FND_FURNACE.mr;
  c.strokeStyle = rgbStr([96, 60, 46]); c.lineWidth = 22;
  c.beginPath(); c.moveTo(mouth[0] - mr - 6, -110); c.lineTo(mouth[0] - mr - 6, mouth[1]); c.arc(mouth[0], mouth[1], mr + 6, Math.PI, 0); c.lineTo(mouth[0] + mr + 6, -110); c.stroke();
  c.fillStyle = 'rgb(22,16,16)';
  c.beginPath(); c.moveTo(mouth[0] - mr, -118); c.lineTo(mouth[0] - mr, mouth[1]); c.arc(mouth[0], mouth[1], mr, Math.PI, 0); c.lineTo(mouth[0] + mr, -118); c.closePath(); c.fill();
  c.fillStyle = rgbStr([54, 46, 48]);
  c.beginPath(); c.moveTo(mouth[0] + 50, -140); c.lineTo(lip[0], lip[1] - 18); c.lineTo(lip[0] + 8, lip[1] + 12); c.lineTo(mouth[0] + 50, -100); c.closePath(); c.fill();
  c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 4; c.stroke();
  // pés da bica
  c.fillStyle = rgbStr(FND_IRON_DK); c.fillRect(lip[0] - 60, lip[1] + 4, 10, -lip[1] - 30); c.fillRect(mouth[0] + 70, -104, 10, 70);
  // canaleta de areia atravessando o galpão
  c.fillStyle = rgbStr([70, 58, 50]); c.fillRect(-2300, chan - 26, 4600, 40);
  c.fillStyle = rgbStr([30, 24, 24]); c.fillRect(-2300, chan - 12, 4600, 14);
  // lingoteiras e moldes no chão, à direita
  for (let i = 0; i < 9; i++) { const xx = 380 + i * 92 + rr() * 20; fndPlate(c, xx, -46, 78, 46, [64, 58, 60], 0); c.fillStyle = 'rgba(20,16,18,0.8)'; c.fillRect(xx + 10, -40, 58, 12); }
  fndRust(c, rr, x - 260, x + 260, -880, 14);
}

// as partes quentes, pintadas à parte: brilham por alpha sem repintar
function fndFurnaceLightPaint(c) {
  const { x, mouth, lip, chan } = FND_FURNACE;
  const g = c.createRadialGradient(mouth[0], mouth[1] + 30, 10, mouth[0], mouth[1] + 30, 420);
  g.addColorStop(0, 'rgba(255,150,60,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  c.fillStyle = g; fndFurnaceShape(c); c.fill();
  const mr = FND_FURNACE.mr - 10;
  const m = c.createLinearGradient(0, mouth[1] - mr, 0, -120);
  m.addColorStop(0, rgbStr(FND_HOT)); m.addColorStop(0.6, rgbStr([255, 190, 90])); m.addColorStop(1, rgbStr([255, 244, 200]));
  c.fillStyle = m;
  c.beginPath(); c.moveTo(mouth[0] - mr, -122); c.lineTo(mouth[0] - mr, mouth[1]); c.arc(mouth[0], mouth[1], mr, Math.PI, 0); c.lineTo(mouth[0] + mr, -122); c.closePath(); c.fill();
  // ferro correndo na bica
  c.fillStyle = rgbStr(FND_MELT);
  c.beginPath(); c.moveTo(mouth[0] + 50, -132); c.lineTo(lip[0] + 2, lip[1] - 10); c.lineTo(lip[0] + 6, lip[1] + 2); c.lineTo(mouth[0] + 50, -112); c.closePath(); c.fill();
  // ferro correndo na canaleta: amarelo no meio, laranja nas bordas, esfriando para longe da bica
  const ch = c.createLinearGradient(lip[0], 0, 2300, 0);
  ch.addColorStop(0, rgbStr([255, 236, 170])); ch.addColorStop(0.3, rgbStr(FND_HOT)); ch.addColorStop(1, 'rgba(200,60,20,0.2)');
  c.fillStyle = ch; c.fillRect(lip[0] - 10, chan - 11, 2300 - lip[0], 12);
  const chl = c.createLinearGradient(lip[0], 0, -2300, 0);
  chl.addColorStop(0, rgbStr(FND_HOT)); chl.addColorStop(1, 'rgba(200,60,20,0.15)');
  c.fillStyle = chl; c.fillRect(-2300, chan - 11, lip[0] + 2300, 12);
  // frestas quentes entre as cintas
  c.strokeStyle = 'rgba(255,140,50,0.8)'; c.lineWidth = 3;
  c.beginPath();
  for (let y = -120; y > -840; y -= 120) { c.moveTo(x - 120, y + 30); c.lineTo(x - 60, y + 46); c.lineTo(x + 20, y + 34); }
  c.stroke();
}

// ---------- p 0.34: passarela, escada, canos e volantes ----------
const FND_WALK_Y = -440;
const FND_VALVES = [[-1180, -300], [-560, -330], [620, -310], [1360, -300]];

function fndWalkPaint(c) {
  const rr = rng(1801), y = FND_WALK_Y;
  // tirantes do teto
  c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 6;
  c.beginPath(); for (let x = -2100; x <= 2100; x += 350) { c.moveTo(x, y - 90); c.lineTo(x, -900); } c.stroke();
  // piso de grade
  c.fillStyle = rgbStr([40, 36, 42]); c.fillRect(-2200, y, 4400, 26);
  c.strokeStyle = 'rgba(120,110,110,0.45)'; c.lineWidth = 2;
  c.beginPath(); for (let x = -2200; x < 2200; x += 14) { c.moveTo(x, y + 2); c.lineTo(x + 10, y + 24); } c.stroke();
  c.fillStyle = rgbStr(FND_IRON_DK); c.fillRect(-2200, y + 24, 4400, 10);
  // guarda-corpo
  c.strokeStyle = rgbStr([34, 30, 36]); c.lineWidth = 7;
  c.beginPath(); c.moveTo(-2200, y - 80); c.lineTo(2200, y - 80); c.moveTo(-2200, y - 40); c.lineTo(2200, y - 40);
  for (let x = -2200; x <= 2200; x += 120) { c.moveTo(x, y); c.lineTo(x, y - 84); }
  c.stroke();
  // escada descendo à esquerda
  c.lineWidth = 9; c.beginPath(); c.moveTo(-1500, y + 30); c.lineTo(-1080, 0); c.moveTo(-1440, y + 30); c.lineTo(-1020, 0); c.stroke();
  c.lineWidth = 5; c.beginPath();
  for (let i = 1; i < 14; i++) { const u = i / 14; c.moveTo(lerp(-1500, -1080, u), lerp(y + 30, 0, u)); c.lineTo(lerp(-1440, -1020, u), lerp(y + 30, 0, u)); }
  c.stroke();
  // canos sob a passarela, com flanges, e as descidas com volantes
  for (const [py, r, rgb] of [[y + 70, 22, [66, 60, 66]], [y + 118, 16, [96, 72, 54]]]) {
    c.strokeStyle = rgbStr(rgb); c.lineWidth = r * 2; c.beginPath(); c.moveTo(-2200, py); c.lineTo(2200, py); c.stroke();
    c.strokeStyle = rgbStr(rgb.map(v => Math.min(255, v * 1.5)), 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(-2200, py - r * 0.5); c.lineTo(2200, py - r * 0.5); c.stroke();
    c.fillStyle = rgbStr(rgb.map(v => v * 0.6));
    for (let x = -2100; x < 2200; x += 300) c.fillRect(x - 6, py - r - 6, 12, r * 2 + 12);
  }
  for (const [vx, vy] of FND_VALVES) {
    c.strokeStyle = rgbStr([62, 58, 64]); c.lineWidth = 22; c.beginPath(); c.moveTo(vx, y + 70); c.lineTo(vx, 0); c.stroke();
    c.strokeStyle = 'rgb(150,40,32)'; c.lineWidth = 6;
    c.beginPath(); c.arc(vx, vy, 26, 0, TAU); c.moveTo(vx - 26, vy); c.lineTo(vx + 26, vy); c.moveTo(vx, vy - 26); c.lineTo(vx, vy + 26); c.stroke();
  }
  fndRust(c, rr, -2100, 2100, y + 30, 22);
}

function fndWalkLightPaint(c) {
  const y = FND_WALK_Y, fx = FND_FURNACE.x;
  // fio quente de baixo: a luz do forno na barriga da passarela e dos canos, mais forte perto do forno
  const g = c.createLinearGradient(fx - 1500, 0, fx + 1500, 0);
  g.addColorStop(0, 'rgba(255,150,70,0)'); g.addColorStop(0.5, 'rgba(255,150,70,0.9)'); g.addColorStop(1, 'rgba(255,150,70,0)');
  c.strokeStyle = g; c.lineWidth = 4;
  c.beginPath(); c.moveTo(fx - 1500, y + 34); c.lineTo(fx + 1500, y + 34); c.moveTo(fx - 1500, y + 92); c.lineTo(fx + 1500, y + 92); c.moveTo(fx - 1500, y + 134); c.lineTo(fx + 1500, y + 134); c.stroke();
  for (const [vx] of FND_VALVES) {
    const k = clamp(1 - Math.abs(vx - fx) / 1500, 0, 1);
    c.strokeStyle = `rgba(255,150,70,${0.8 * k})`; c.lineWidth = 4; c.beginPath(); c.moveTo(vx + 11, y + 90); c.lineTo(vx + 11, 0); c.stroke();
  }
}

// ---------- p 0.50: colunas e viga da ponte rolante, lâmpadas de gaiola ----------
const FND_LAMPS = [-520, 0, 520];
const FND_LAMP_Y = -640;

function fndColumnsPaint(c) {
  const rr = rng(1901);
  for (const x of [-1000, 1000]) {
    fndPlate(c, x - 46, -1200, 92, 1200, [46, 42, 48], 0);
    c.fillStyle = rgbStr(FND_IRON_DK); c.fillRect(x - 60, -1200, 14, 1200); c.fillRect(x + 46, -1200, 14, 1200);
    for (let y = -40; y > -1200; y -= 60) fndRivets(c, x - 30, x + 30, y, 30, 3);
    c.fillStyle = rgbStr([36, 32, 38]);
    c.beginPath(); c.moveTo(x - 60, -40); c.lineTo(x + 60, -40); c.lineTo(x + 80, 0); c.lineTo(x - 80, 0); c.closePath(); c.fill();
    // mão-francesa até a viga
    c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 16;
    c.beginPath(); c.moveTo(x, -760); c.lineTo(x - Math.sign(x) * 240, -960); c.stroke();
  }
  fndPlate(c, -1900, -1010, 3800, 64, [42, 38, 44], 30);
  c.fillStyle = 'rgba(200,170,40,0.85)';
  for (let x = -1880; x < 1900; x += 80) { c.beginPath(); c.moveTo(x, -946); c.lineTo(x + 40, -946); c.lineTo(x + 20, -930); c.lineTo(x - 20, -930); c.closePath(); c.fill(); }
  for (const x of FND_LAMPS) {
    c.strokeStyle = rgbStr(FND_IRON_DK); c.lineWidth = 3; c.beginPath(); c.moveTo(x, -946); c.lineTo(x, FND_LAMP_Y - 30); c.stroke();
    c.fillStyle = rgbStr([40, 36, 40]); c.beginPath(); c.moveTo(x - 46, FND_LAMP_Y - 8); c.lineTo(x + 46, FND_LAMP_Y - 8); c.lineTo(x + 18, FND_LAMP_Y - 34); c.lineTo(x - 18, FND_LAMP_Y - 34); c.closePath(); c.fill();
    c.fillStyle = 'rgb(255,226,170)'; c.beginPath(); c.arc(x, FND_LAMP_Y + 6, 13, 0, TAU); c.fill();
    c.strokeStyle = rgbStr([30, 28, 30]); c.lineWidth = 2; c.beginPath();
    for (const k of [-10, 0, 10]) { c.moveTo(x + k, FND_LAMP_Y - 8); c.lineTo(x + k * 1.3, FND_LAMP_Y + 20); }
    c.stroke();
  }
  fndRust(c, rr, -1900, 1900, -1000, 16);
}

// ---------- p 1: piso de chapa rebitada com as grades de respiro ----------
const FND_VENTS = [[-470, -370], [330, 430]];

function fndFloorPaint(c) {
  const rr = rng(2001);
  const g = c.createLinearGradient(0, -6, 0, 440);
  g.addColorStop(0, 'rgba(120,96,82,0)'); g.addColorStop(0.03, rgbStr([104, 86, 76])); g.addColorStop(0.2, rgbStr([72, 62, 60])); g.addColorStop(1, rgbStr([38, 34, 38]));
  c.fillStyle = g; c.fillRect(-1500, -6, 3000, 446);
  // chapas em fileiras, juntas rebitadas
  c.strokeStyle = 'rgba(18,16,20,0.7)'; c.lineWidth = 3;
  c.beginPath();
  for (const y of [16, 52, 110, 200, 330]) { c.moveTo(-1500, y); c.lineTo(1500, y); }
  for (let row = 0; row < 4; row++) {
    const y0 = [16, 52, 110, 200][row], y1 = [52, 110, 200, 330][row], step = [210, 260, 320, 400][row];
    for (let x = -1500 + (row % 2) * step * 0.5; x < 1500; x += step) { c.moveTo(x, y0); c.lineTo(x * (1 + row * 0.04), y1); }
  }
  c.stroke();
  for (const [y, s] of [[16, 30], [52, 38], [110, 48], [200, 60]]) fndRivets(c, -1480, 1480, y + 6, s, 2.2 + y / 120);
  // xadrez antiderrapante nas chapas de perto
  c.strokeStyle = 'rgba(150,140,140,0.12)'; c.lineWidth = 2;
  c.beginPath(); for (let i = 0; i < 260; i++) { const x = -1480 + rr() * 2960, y = 120 + rr() * 300; c.moveTo(x, y); c.lineTo(x + 10, y - 4); } c.stroke();
  // manchas de óleo (com brilho) e ferrugem
  for (let i = 0; i < 26; i++) {
    const x = -1400 + rr() * 2800, y = 20 + rr() * 260, rx = 30 + rr() * 90;
    c.fillStyle = `rgba(14,12,16,${0.25 + rr() * 0.25})`; c.beginPath(); c.ellipse(x, y, rx, rx * 0.16, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,150,170,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x - rx * 0.2, y - 2, rx * 0.5, rx * 0.06, 0, Math.PI, TAU); c.stroke();
  }
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(134,70,44,${0.1 + rr() * 0.15})`; c.beginPath(); c.ellipse(-1450 + rr() * 2900, 10 + rr() * 300, 20 + rr() * 50, 4 + rr() * 6, 0, 0, TAU); c.fill(); }
  for (const [x0, x1] of FND_VENTS) fndVent(c, x0, x1);
}

function fndVent(c, x0, x1) {
  c.fillStyle = 'rgb(16,14,18)';
  c.beginPath(); c.moveTo(x0, 6); c.lineTo(x1, 6); c.lineTo(x1 + 8, 40); c.lineTo(x0 - 8, 40); c.closePath(); c.fill();
  c.strokeStyle = rgbStr([96, 90, 92]); c.lineWidth = 4;
  c.beginPath();
  for (let i = 0; i <= 8; i++) { const u = i / 8; c.moveTo(lerp(x0, x1, u), 6); c.lineTo(lerp(x0 - 8, x1 + 8, u), 40); }
  c.moveTo(x0 - 4, 22); c.lineTo(x1 + 4, 22);
  c.stroke();
  c.strokeStyle = 'rgb(28,26,30)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x0, 6); c.lineTo(x1, 6); c.lineTo(x1 + 8, 40); c.lineTo(x0 - 8, 40); c.closePath(); c.stroke();
  // faixa zebrada de aviso
  c.fillStyle = 'rgba(210,170,40,0.8)';
  for (let x = x0 - 14; x < x1 + 14; x += 20) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x + 10, 44); c.lineTo(x + 4, 52); c.lineTo(x - 6, 52); c.closePath(); c.fill(); }
}

// ---------- folhas avulsas ----------
function fndPuffPaint(c) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(236,226,214,0.95)'); g.addColorStop(0.45, 'rgba(230,218,204,0.5)'); g.addColorStop(1, 'rgba(226,212,198,0)');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
}

// cano de primeiro plano no alto (tela): grosso, com flange e volante
function fndFrontPipePaint(c) {
  c.fillStyle = rgbStr([22, 20, 24]); c.fillRect(-40, -60, 1100, 120);
  c.fillStyle = 'rgba(160,120,90,0.25)'; c.fillRect(-40, 30, 1100, 10);
  c.fillStyle = rgbStr([14, 12, 16]); c.fillRect(520, -84, 40, 168); c.fillRect(-40, -84, 30, 168);
  c.fillStyle = 'rgba(110,100,100,0.6)';
  for (const y of [-70, -30, 30, 70]) { c.beginPath(); c.arc(540, y, 5, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgb(18,16,20)'; c.lineWidth = 24; c.beginPath(); c.moveTo(860, 50); c.lineTo(860, 140); c.stroke();
  c.strokeStyle = 'rgb(120,34,28)'; c.lineWidth = 10;
  c.beginPath(); c.arc(860, 150, 44, 0, TAU); c.moveTo(816, 150); c.lineTo(904, 150); c.moveTo(860, 106); c.lineTo(860, 194); c.stroke();
}
