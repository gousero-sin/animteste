// Fundição a Vapor (id fundicao, 鑄): turno da noite numa fundição vitoriana. Galpão de ferro e vidro com luar frio,
// alto-forno derramando ferro na canaleta, engrenagens, caldeiras, correntes com gancho e um cadinho pendurados da
// ponte rolante, grades de respiro que sopram vapor. Cenário do Bastidor (defineStage2): camadas em fundicao-art.js,
// física em fundicao-world.js, desenho por quadro em fundicao-draw.js, props/sons/música em fundicao-props.js. A parte
// da simulação (props e zonas) está em src/palco/fundicao.js. Ficha: docs/cenarios-update/fichas/fundicao.md.
// Tudo aqui é apresentação: a luta nunca lê nada destes arquivos.
'use strict';

const FND_HIT_KICK = { 0: 120, 1: 240, 2: 420 };   // empurrão nas correntes por tamanho do golpe
const FND_KO_KICK = 760;

function fndImpact(x, y, power) {
  fndKickChains(x, power);
  fndKickHaze(x, y, power * 3.2);
}

function fndOnKO(x, y) {
  fndImpact(x, y, FND_KO_KICK);
  Fnd.cru.pour = 3;                     // o cadinho tomba e derrama por 3 s
  Fnd.heat = 1;
  fndSteamAll(1.4);
  fndSparkBurst(x, y, 30);
  fndSparkShower(x, 24, -720);
  fndSound('fndApito', 0.9);
  fndSound('fndCorrida', 0.8);
  if (typeof Kairos !== 'undefined') Kairos.light(x, -200, [255, 150, 70], 800, 0.8, 0.3);
}

function fndOnHit(e, x, y) {
  const big = e.big || 0;
  if (e.ko) { fndOnKO(x, y); return; }
  fndImpact(x, y, FND_HIT_KICK[big] || FND_HIT_KICK[2]);
  fndSparkBurst(x, y, 2 + big * 4, e.dir || 0);
  if (big >= 2) {
    // o tranco sobe pela estrutura: faísca cai do trilho e o volante engasga
    fndSparkShower(x, 10, FND_RAIL_Y + 20);
    Fnd.gearV *= 0.2;
    fndSound('fndClank', 0.5);
  }
}

function fndOnFall(x, v) {
  const k = clamp(v / 1400, 0.4, 1.5);
  fndImpact(x, -20, 200 * k);
  for (let i = 0; i < 4; i++) fndPuff(x + (Math.random() - 0.5) * 120, -6, (Math.random() - 0.5) * 220, -60 - Math.random() * 80, 30, 0.9);
  fndSparkBurst(x, -4, Math.round(4 * k));
}

function fndOnWall(e) {
  const side = e.side || 1, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * side, y = Number.isFinite(e.y) ? e.y - 100 : -120;
  fndImpact(wall, y, 380);
  fndSparkBurst(wall, y, 14, -side);
  for (let i = 0; i < 6; i++) fndPuff(wall - side * 20, y - 60 + Math.random() * 80, -side * (200 + Math.random() * 300), (Math.random() - 0.5) * 80, 40, 1.2, true);
  fndSound('fndClank', 0.6);
}

function fndOnEvent(e, G) {
  Fnd.ready();
  Fnd.G = G || Fnd.G;
  const x = Number.isFinite(e.px) ? e.px : Number.isFinite(e.x) ? e.x : 0;
  const y = Number.isFinite(e.py) ? e.py : Number.isFinite(e.y) ? e.y : -100;
  switch (e.type) {
    case 'hit': fndOnHit(e, x, y); break;
    case 'block': fndImpact(x, y, 90); fndSparkBurst(x, y, 2); break;
    case 'parry': fndImpact(x, y, 160); fndSparkBurst(x, y, 6); break;
    case 'guardBreak': fndImpact(x, y, 380); fndSparkBurst(x, y, 12); fndSound('fndClank', 0.5); break;
    case 'land': if ((e.v || 0) > 900) fndPuff(x, -4, 0, -40, 30, 0.6); break;
    case 'knockdown': case 'groundBounce': fndOnFall(x, e.v || 900); break;
    case 'koLand': fndOnFall(x, (e.v || 900) + 500); break;
    case 'wallBounce': fndOnWall(e); break;
    // supremo: o forno vai ao máximo, as engrenagens disparam e chove faísca do teto
    case 'superFlash': Fnd.heat = 1; Fnd.boost = 1; fndSparkShower(x, 30, -760); fndImpact(x, -200, 260); break;
    case 'cineHit': fndImpact(x, y, 200); fndSparkBurst(x, y, 6); break;
    case 'cineFinal': fndImpact(x, y, 600); fndSteamAll(1); Fnd.cru.w += 0.6; fndSparkBurst(x, y, 24); break;
    // elementos fixos da simulação (src/engine/fixos.js): o cadinho balança a cada golpe e tomba no último
    case 'fixRattle': Fnd.cru.w += 0.7; fndSparkBurst(Fnd.cru ? FND_CRUCIBLE.x : x, -400, 6); fndSound('fndClank', 0.6); break;
    case 'fixSpill': Fnd.cru.pour = Math.max(Fnd.cru.pour, (e.t || 180) / 60); Fnd.heat = 1; fndSound('fndCorrida', 0.8); break;
    case 'fixScald': fndSparkBurst(x, -10, 10); break;
    default: break;
  }
}

defineStage2({
  id: 'fundicao', name: 'Fundição a Vapor', glyph: '鑄',
  sky: [[18, 16, 22], [150, 112, 88]],
  skyStops: [[0, [16, 14, 20]], [0.45, [44, 36, 40]], [0.8, [140, 104, 84]], [1, [120, 88, 72]]],
  ink: [70, 60, 62],
  weather: null,
  wind: 22,
  layers: [
    { p: 0.04, key: 'galpao', box: [-2800, -1600, 5600, 1640], soft: 1, live: fndLiveHall, paint: fndHallPaint },
    { p: 0.10, key: 'maquinas', box: [-2600, -1440, 5200, 1480], soft: 0.6, haze: [120, 96, 84, 0.18], live: fndLiveMachines, paint: fndMachinesPaint },
    { p: 0.20, key: 'forno', box: [-2400, -1360, 4800, 1400], soft: 0.3, haze: [140, 104, 86, 0.1], paint: fndFurnacePaint },
    { p: 0.20, key: 'forno-luz', box: [-2400, -900, 4800, 920], soft: 0.3, res: 0.55, op: 'lighter', alpha: t => 0.8 * fndFurnaceGlow(t), live: fndLiveFurnace, paint: fndFurnaceLightPaint },
    { p: 0.34, key: 'passarela', box: [-2200, -920, 4400, 960], soft: 0.12, live: fndLiveWalk, paint: fndWalkPaint },
    { p: 0.34, key: 'passarela-luz', box: [-1800, -420, 3400, 430], soft: 0.12, res: 0.4, op: 'lighter', alpha: t => 0.35 * fndFurnaceGlow(t), paint: fndWalkLightPaint },
    { p: 0.50, key: 'colunas', box: [-1900, -1220, 3800, 1260], live: fndLiveColumns, paint: fndColumnsPaint },
    { p: 1, key: 'piso', box: [-1500, -10, 3000, 310], paint: fndFloorPaint },  // a câmera mais aberta mostra ~240 abaixo do chão
  ],
  art: fndArt,
  // parede desejada: 'metal' (chapas de ferro rebitadas com reforço em U, ferrugem escorrendo e um cano de vapor subindo;
  // amassa e solta faísca). A biblioteca de materiais está sendo feita em paralelo: por ora a placa lisa no tom do ferro.
  walls: { mat: 'metal', rust: true }, // chapa rebitada e enferrujada da fundição
  floor: fndFloor,
  front: fndFront,
  step: fndStep,
  onEvent: fndOnEvent,
  reset() { Fnd.reset(); },
});

// leitura para os testes e as capturas
STAGES.fundicao.debug = () => ({
  chains: Fnd.chains.map(C => { const t = fndChainTip(C); return { x: C.x, tip: [t[0], t[1]] }; }),
  crucible: { ...Fnd.cru }, spill: Fnd.spill ? { ...Fnd.spill } : null,
  sparks: Fnd.sparks.length, puffs: Fnd.puffs.length, gear: Fnd.gear, heat: Fnd.heat,
  jets: (Fnd.jets || []).map(J => ({ x0: J.Z.x0, x1: J.Z.x1, ph: J.ph })),
});
