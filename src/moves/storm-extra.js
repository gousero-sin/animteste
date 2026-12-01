// Lança da Tempestade (porte 4.5) — LEGADO EM USO do kit antigo. Nada do kit novo usa o que está aqui.
// PROJ.thunderSpear: src/fx/supreme.js (arquivo comum) faz `PROJ.thunderSpear.draw = ...` no carregamento; sem o
// projétil o arquivo inteiro cai e leva junto o objeto Supreme (as cinemáticas do elenco todo). Fica com o corpo antigo,
// menos a cinemática que ele abria (CINE.thunderSpear saiu com o supremo antigo); nenhum golpe o lança mais. Sai quando
// a integração tirar o desenho dele de src/fx/supreme.js.
'use strict';

PROJ.thunderSpear = {
  life: 40, hits: 1, w: 230, h: 46, noReflect: true, noClash: true,
  hit: { dmg: 70, stun: 40, bstun: 26, kb: [320, -220], stop: 10, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', chip: 40, g: 70, big: 2 },
  init(M, P, F) { P.x = F.x + F.face * 120; P.y = F.y - 140; P.vx = F.face * 1650; },
};
