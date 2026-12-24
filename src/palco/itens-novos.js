// Itens novos, eventos de item e clima por cenário (fase 4 do mapa de dinâmicas). Só dados: as regras estão em
// src/engine/itens-novos.js. Os itens daqui só entram no sorteio com itens ligados e a chave Regras de palco; o
// catálogo antigo (STAGE_PROPS e as fichas do Bastidor) não muda, então a luta sem a chave é a mesma de antes.
// O mesmo kind pode aparecer em mais de um cenário (o desenho é um só, em assets/props/itens/).
'use strict';

const ITN_GUARDA = { kind: 'itnUmbrella', name: 'Guarda-chuva de Papel', w: 24, h: 104, mat: 'wood', mass: 0.6, dmg: 14, hp: 3, use: 'glide' };
const ITN_REDE = { kind: 'itnNet', name: 'Rede de Pesca', w: 46, h: 34, mat: 'wood', mass: 0.7, dmg: 8, hp: 1, use: 'net' };

// Mercado: guarda-chuva da barraca e o cesto de bao do vendedor
itnProps('mercado', [ITN_GUARDA, { kind: 'itnBao', name: 'Cesto de Bao', w: 42, h: 26, mat: 'wood', mass: 0.6, dmg: 8, hp: 1, use: 'eat' }]);
// Bambuzal: guarda-chuva e a vaporeira de bambu com bolinhos
itnProps('bambuzal', [ITN_GUARDA, { kind: 'itnSteamer', name: 'Vaporeira de Bolinhos', w: 46, h: 34, mat: 'wood', mass: 0.65, dmg: 8, hp: 1, use: 'eat' }]);
// Fundição: gancho de içar com corrente
itnProps('fundicao', [{ kind: 'itnHook', name: 'Gancho com Corrente', w: 30, h: 70, metal: true, mat: 'metal', mass: 1.1, dmg: 18, hp: 3, use: 'hook' }]);
// Convés: croque de abordagem (gancho na ponta de um cabo) e a rede de pesca
itnProps('conves', [{ kind: 'itnCroque', name: 'Croque de Abordagem', w: 18, h: 96, metal: true, mat: 'metal', mass: 1.0, dmg: 18, hp: 3, use: 'hook' }, ITN_REDE]);
// Beco: bomba de fumaça
itnProps('beco', [{ kind: 'itnSmoke', name: 'Bomba de Fumaça', w: 30, h: 32, mat: 'ceramic', mass: 0.5, dmg: 6, hp: 1, use: 'smoke' }]);
// Quebra-Mar: a rede dos pescadores
itnProps('quebramar', [ITN_REDE]);
// Lunar: pedra-pomes que quica longe; Recife: coco
itnProps('lunar', [{ kind: 'itnPumice', name: 'Pedra-pomes Lunar', w: 34, h: 34, mat: 'stone', mass: 0.7, dmg: 12, hp: 2, use: 'ball' }]);
itnProps('recife', [{ kind: 'itnCoconut', name: 'Coco', w: 32, h: 32, mat: 'wood', mass: 0.75, dmg: 12, hp: 2, use: 'ball' }]);

// eventos de item (pelo relógio da luta) e clima (as duas coisas só com Regras de palco)
itnPalco('conves', { evento: { type: 'caixa', xs: [-460, -140, 140, 460], items: ['itnNet', 'itnCroque'] } });
itnPalco('beco', {
  evento: { type: 'janela', wins: [{ x: -300, y: -280 }, { x: 300, y: -280 }], items: ['itnSmoke', 'becoCrate'] },
  clima: { type: 'escuro', x: 300, y: -290, w: 44, h: 70 },
});
itnPalco('mercado', { evento: { type: 'plateia', items: ['itnBao'] } });
itnPalco('bambuzal', { clima: { type: 'chuva' } });
itnPalco('temple', { clima: { type: 'neve' } });
itnPalco('abismo', { clima: { type: 'escuro', x: -260, y: -300, w: 44, h: 70 } });
