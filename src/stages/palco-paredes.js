// Paredes vivas nos 13 cenários antigos (F2 do update de cenários). Só apresentação: extendStage troca ou cobre a
// parede de cada cenário com um material da biblioteca (src/scene/paredes.js). Os três de parede padrão ganham a
// parede nova inteira; os de parede própria a mantêm (keep) e recebem por cima o que a luta faz nela.
// Ficam de fora:
//  - conves: a "parede" é o cordame e a amurada, que racham e quebram pela regra Balanço (simulação, pvvList);
//    uma rachadura só de vista brigaria com a da regra;
//  - abismo: o pilar é feito de blocos soltos que a física de apresentação empurra e gira (abismoPillarHit);
//    uma folha parada no lugar da face descolaria dos blocos.
// Ver docs/COMBOS.md §4j ("Paredes vivas").
'use strict';

const PAREDES_PALCO = {
  // parede nova inteira
  temple: { mat: 'stone', snow: true },
  storm: { mat: 'rock', wet: true },
  lava: { mat: 'rock', color: [64, 52, 50], glow: { rgb: [255, 118, 40], pulse: 0.5, speed: 2.2 } },
  // parede própria mantida: o material só racha, marca e reage
  beco: { mat: 'brick', keep: true, color: [124, 84, 72], bw: 44, bh: 20, particles: false, debris: false }, // tijolos e entulho já saem do beco
  lunar: { mat: 'rock', keep: true, color: [150, 148, 144], particles: false, debris: false },
  recife: { mat: 'wood', keep: true, color: [126, 100, 70], planks: 'h', particles: false, debris: false },
  quebramar: { mat: 'stone', keep: true, color: [190, 194, 204], sides: 1, particles: false, debris: false }, // à esquerda, tetrápodes
  santuario: { mat: 'wood', keep: true, color: [66, 38, 38] },
  lux: { mat: 'stone', keep: true, color: [40, 34, 50] },
  // rachaduras próprias (acesas, que crescem com o baque): aqui só tremor, brilho e pó no supremo e no KO
  necropole: { mat: 'stone', keep: true, crack: false, particles: false, debris: false },
  acrecao: { mat: 'metal', keep: true, crack: false, particles: false, debris: false },
};

for (const id of Object.keys(PAREDES_PALCO)) {
  if (typeof STAGES !== 'undefined' && STAGES[id]) extendStage(id, { walls: PAREDES_PALCO[id] });
}
