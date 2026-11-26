// Cenário Templo Nevado, no motor Biombo: amanhecer frio com sol baixo atrás da cordilheira, neve acesa do
// lado do sol, aldeia de pagodes com lanternas, torii vermelho e névoa correndo rente ao chão. As camadas são
// pintadas uma vez (src/scene/biombo.js); por quadro só andam o sol, as lanternas e a névoa.
'use strict';

const TEMPLO_SUN = { p: 0.02, x: 640, y: -470, r: 520 };
const TEMPLO_WARM = [255, 214, 176];
const TEMPLO_LANTERNS = [[-1180, -150], [-780, -120], [-360, -170], [930, -140], [1300, -110]]; // na aldeia (p 0.34)
const TEMPLO_STONE_LAMPS = [[-430, -118], [550, -118]];                                         // ao pé do torii (p 0.44)

// cordilheira com neve: rocha fria embaixo, neve no alto dos picos e o lado do sol aquecido
function temploRange(c, seed, x0, x1, top, low, rock, snowLine) {
  const g = c.createLinearGradient(0, top, 0, 40);
  g.addColorStop(0, 'rgb(250,246,244)');
  g.addColorStop(snowLine, 'rgb(236,236,242)');
  g.addColorStop(Math.min(1, snowLine + 0.12), rgbStr(rock));
  g.addColorStop(1, rgbStr(rock.map(v => v * 0.92), 0.0));
  c.fillStyle = g;
  ridge(c, seed, x0, x1, 24, top, low, true);
  c.fill();
  // o sol fica à direita: a encosta toda esquenta desse lado, só onde há montanha
  c.save();
  c.globalCompositeOperation = 'source-atop';
  const s = c.createLinearGradient(x0, 0, x1, 0);
  s.addColorStop(0, 'rgba(90,110,160,0.18)');
  s.addColorStop(0.62, 'rgba(255,214,176,0.0)');
  s.addColorStop(0.78, 'rgba(255,200,160,0.32)');
  s.addColorStop(1, 'rgba(255,214,176,0.08)');
  c.fillStyle = s;
  c.fillRect(x0, top - 40, x1 - x0, 120 - top);
  c.restore();
}

// pinheiros em silhueta (triângulos em camadas)
function temploPine(c, x, h, w) {
  for (let k = 0; k < 4; k++) {
    const y = -h * (0.25 + k * 0.2), ww = w * (1 - k * 0.2);
    c.beginPath(); c.moveTo(x - ww, y + h * 0.16); c.lineTo(x, y - h * 0.18); c.lineTo(x + ww, y + h * 0.16); c.closePath(); c.fill();
  }
  c.fillRect(x - w * 0.08, -h * 0.25, w * 0.16, h * 0.3);
}

function temploVillage(c) {
  const ink = [104, 112, 142];
  const g = fadeFill(c, ink, 0.92, -620, 20);
  // encosta onde a aldeia se apoia
  c.fillStyle = fadeFill(c, ink, 0.7, -260, 30);
  ridge(c, 71, -2700, 2700, 30, -230, -90, false); c.fill();
  drawPagoda(c, -1020, -96, 1.05, g, 'rgba(250,248,250,0.85)');
  drawPagoda(c, 1120, -86, 0.82, g, 'rgba(250,248,250,0.85)');
  c.fillStyle = g;
  const rr = rng(907);
  for (let i = 0; i < 26; i++) {
    const x = -2500 + i * 200 + rr() * 90;
    if (Math.abs(x + 1020) < 170 || Math.abs(x - 1120) < 150) continue;
    temploPine(c, x, 120 + rr() * 120, 34 + rr() * 22);
  }
  // casinhas com telhado curvo entre os pinheiros
  for (const [x, k] of [[-1400, 0.7], [-640, 0.6], [-260, 0.75], [420, 0.62], [820, 0.7], [1560, 0.66]]) {
    c.fillStyle = g;
    c.fillRect(x - 70 * k, -150 * k - 60, 140 * k, 150 * k);
    roof(c, x, -150 * k - 60, 230 * k, 70 * k, 14 * k); c.fill();
    c.strokeStyle = 'rgba(250,248,250,0.8)'; c.lineWidth = 5 * k;
    c.beginPath(); c.moveTo(x - 90 * k, -150 * k - 84 * k); c.lineTo(x + 90 * k, -150 * k - 84 * k); c.stroke();
  }
}

// torii vermelho com neve no lintel e duas lanternas de pedra; tudo some antes do chão
function temploGate(c) {
  const red = [168, 78, 74];
  const g = c.createLinearGradient(0, -340, 0, 30);
  g.addColorStop(0, rgbStr(red, 0.78)); g.addColorStop(0.6, rgbStr(red.map(v => v * 0.9), 0.5)); g.addColorStop(1, rgbStr(red, 0));
  drawGate(c, 60, -10, 0.8, g, 'rgba(252,250,250,0.9)');
  const st = fadeFill(c, [96, 100, 120], 0.9, -180, 20);
  for (const [x] of TEMPLO_STONE_LAMPS) {
    c.fillStyle = st;
    c.fillRect(x - 10, -100, 20, 100);
    c.fillRect(x - 34, -122, 68, 26);
    roof(c, x, -128, 96, 34, 8); c.fill();
    c.fillStyle = 'rgba(250,248,250,0.9)';
    c.fillRect(x - 40, -152, 80, 6);
  }
}

// faixa de névoa macia (folha avulsa repetida em x)
function temploMistPaint(c) {
  const rr = rng(313);
  for (let i = 0; i < 9; i++) {
    const x = -560 + i * 140 + rr() * 60, w = 220 + rr() * 220, h = 34 + rr() * 30;
    const g = c.createRadialGradient(x, 0, 0, x, 0, w);
    g.addColorStop(0, 'rgba(250,250,255,0.55)'); g.addColorStop(1, 'rgba(250,250,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x, 0, w, h, 0, 0, TAU); c.fill();
  }
}

function temploMist(ctx, cam, V, p, y, speed, time, a) {
  const f = Biombo.frameOf(cam, V, p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  const span = 1200, off = ((time * speed) % span + span) % span;
  for (let x = -3000 + off; x < 3000; x += span) Biombo.sprite(ctx, 'templo:nevoa', [-660, -80, 1320, 160], f.sc * 0.5, temploMistPaint, x, y, 1, { alpha: a });
}

function temploArt(ctx, cam, V, time) {
  // sol baixo: halo largo e disco pálido, quase sem paralaxe
  const S = Biombo.frameOf(cam, V, TEMPLO_SUN.p);
  ctx.setTransform(S.sc, 0, 0, S.sc, S.gx, S.gy);
  Biombo.glow(ctx, TEMPLO_SUN.x, TEMPLO_SUN.y, TEMPLO_SUN.r * 2.2, TEMPLO_WARM, 0.55);
  Biombo.glow(ctx, TEMPLO_SUN.x, TEMPLO_SUN.y, TEMPLO_SUN.r * 0.34, [255, 246, 228], 0.95);
  Biombo.layer(ctx, cam, V, 0.06, 'templo:longe', [-2900, -820, 5800, 880], c => temploRange(c, 11, -2900, 2900, -780, -360, [150, 164, 198], 0.18), { soft: 1, haze: [214, 222, 236, 0.28] });
  Biombo.layer(ctx, cam, V, 0.18, 'templo:serra', [-2800, -560, 5600, 620], c => temploRange(c, 23, -2800, 2800, -520, -200, [126, 140, 176], 0.12), { soft: 0.7, haze: [214, 222, 236, 0.16] });
  temploMist(ctx, cam, V, 0.26, -150, 9, time, 0.55);
  Biombo.layer(ctx, cam, V, 0.34, 'templo:aldeia', [-2700, -640, 5400, 700], temploVillage, { soft: 0.35, haze: [222, 226, 240, 0.12] });
  // lanternas da aldeia: luz quente que respira
  const fa = Biombo.frameOf(cam, V, 0.34);
  ctx.setTransform(fa.sc, 0, 0, fa.sc, fa.gx, fa.gy);
  TEMPLO_LANTERNS.forEach(([x, y], i) => Biombo.glow(ctx, x, y, 46, [255, 170, 90], 0.5 + 0.18 * Math.sin(time * 3.1 + i * 1.7)));
  temploMist(ctx, cam, V, 0.4, -40, 16, time, 0.5);
  Biombo.layer(ctx, cam, V, 0.44, 'templo:torii', [-2400, -460, 4800, 500], temploGate, { soft: 0.25, haze: [226, 230, 240, 0.14] });
  const ft = Biombo.frameOf(cam, V, 0.44);
  ctx.setTransform(ft.sc, 0, 0, ft.sc, ft.gx, ft.gy);
  TEMPLO_STONE_LAMPS.forEach(([x, y], i) => Biombo.glow(ctx, x, y, 38, [255, 176, 96], 0.4 + 0.12 * Math.sin(time * 4.3 + i * 2.1)));
  // véu frio no alto e vinheta leve: a faixa da luta continua clara
  Biombo.wash(ctx, V, 'templo:veu', [[0, [70, 84, 130], 0.32], [0.45, [70, 84, 130], 0.0], [1, [70, 84, 130], 0.0]]);
  Biombo.vignette(ctx, V, 0.35, [40, 48, 80]);
}

defineStage({
  id: 'temple', name: 'Templo Nevado', glyph: '寺',
  sky: [[150, 170, 205], [228, 230, 236]],
  skyStops: [[0, [138, 158, 198]], [0.42, [198, 208, 228]], [0.66, [246, 228, 214]], [0.82, [236, 230, 230]], [1, [226, 228, 236]]],
  ink: [150, 160, 170],
  weather: 'snow', wind: -50, music: 'temple',
  art: temploArt,
  wall: WALL_ART.temple,
});
