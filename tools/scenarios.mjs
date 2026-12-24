import matrixScn from './scenarios-matrix.mjs';
import capoeiraScn from './scenarios-capoeira.mjs';
import movegoScn from './scenarios-movego.mjs';
import puppeteerScn from './scenarios-puppeteer.mjs';
import chronoScn from './scenarios-chrono.mjs';
import gateScn from './scenarios-gate.mjs';
import hoodScn from './scenarios-hood.mjs';
import constantinoScn from './scenarios-constantino.mjs';
import destinyScn from './scenarios-destiny.mjs';
import crownScn from './scenarios-crown.mjs';
import inkScn from './scenarios-ink.mjs';
import sparkScn from './scenarios-spark.mjs';
import dreamScn from './scenarios-dream.mjs';
import tideScn from './scenarios-tide.mjs';
import zuiScn from './scenarios-zui.mjs';
import jianScn from './scenarios-jian.mjs';
import huliScn from './scenarios-huli.mjs';
import shenScn from './scenarios-shen.mjs';
import smeuScn from './scenarios-smeu.mjs';
import monkScn from './scenarios-monk.mjs';
import edictScn from './scenarios-edict.mjs';
import hexScn from './scenarios-hex.mjs';
import exorcistScn from './scenarios-exorcist.mjs';
import holyScn from './scenarios-holy.mjs';
import pulsarScn from './scenarios-pulsar.mjs';
import nautaScn from './scenarios-nauta.mjs';
import astraScn from './scenarios-astra.mjs';
import periScn from './scenarios-peri.mjs';
import acrecaoScn from './scenarios-acrecao.mjs';
import lunarScn from './scenarios-lunar.mjs';
import motor45Scn from './scenarios-motor45.mjs';
import cosmosScn from './scenarios-cosmos.mjs';
import abismoScn from './scenarios-abismo.mjs';
import becoScn from './scenarios-beco.mjs';
import cenariosF5Scn from './scenarios-cenarios-f5.mjs';
import paredesScn from './scenarios-paredes.mjs';
import cenariosNovosScn from './scenarios-cenarios-novos.mjs';
import fixosScn from './scenarios-fixos.mjs';
import fase1Scn from './scenarios-fase1.mjs';
import fase2Scn from './scenarios-fase2.mjs';
import fase3Scn from './scenarios-fase3.mjs';
import fase4Scn from './scenarios-fase4.mjs';
import fase5Scn from './scenarios-fase5.mjs';
// Cenários de captura (corpo JS executado na página; GAME.run(n, p1, p2) avança n quadros).
import roninScn from './scenarios-ronin.mjs';
import reaperScn from './scenarios-reaper.mjs';
import infernalScn from './scenarios-infernal.mjs';
import necropoleScn from './scenarios-necropole.mjs';
import windScn from './scenarios-wind.mjs';
import nevoaScn from './scenarios-nevoa.mjs';
import vendavalScn from './scenarios-vendaval.mjs';
import yongScn from './scenarios-yong.mjs';
import vesperScn from './scenarios-vesper.mjs';
import fluxScn from './scenarios-flux.mjs';
import ikraScn from './scenarios-ikra.mjs';
import annScn from './scenarios-ann.mjs';
import rouxScn from './scenarios-roux.mjs';
import emisceroScn from './scenarios-emiscero.mjs';
import viviaScn from './scenarios-vivia.mjs';
import delirioScn from './scenarios-delirio.mjs';
import multigodsScn from './scenarios-multigods.mjs';
import sigmaScn from './scenarios-sigma.mjs';
import monolitoScn from './scenarios-monolito.mjs';
import geleiraScn from './scenarios-geleira.mjs';
import cerracaoScn from './scenarios-cerracao.mjs';
import zebundaScn from './scenarios-zebunda.mjs';
import pujithyScn from './scenarios-pujithy.mjs';
import perseguidaScn from './scenarios-perseguida.mjs';
import linaScn from './scenarios-lina.mjs';
import bentoScn from './scenarios-bento.mjs';
import bianlianScn from './scenarios-bianlian.mjs';
import weiqiScn from './scenarios-weiqi.mjs';
import lenteraScn from './scenarios-lentera.mjs';
import miceliaScn from './scenarios-micelia.mjs';
import filoScn from './scenarios-filo.mjs';
import sibilaScn from './scenarios-sibila.mjs';
import samraScn from './scenarios-samra.mjs';
import fenomenosScn from './scenarios-fenomenos.mjs';
import magosScn from './scenarios-magos.mjs';
import finalScn from './scenarios-final.mjs';
import ninjaScn from './scenarios-ninja.mjs';
import lavaScn from './scenarios-lava.mjs';
import stormScn from './scenarios-storm.mjs';
import iceScn from './scenarios-ice.mjs';
// The Ocean Dawn (andaime do agente palco): cinco lutadores, três cenários, Espelho e Palco Vivo
import algaScn from './scenarios-alga.mjs';
import koiScn from './scenarios-koi.mjs';
import crabScn from './scenarios-crab.mjs';
import ipuScn from './scenarios-ipu.mjs';
import leviScn from './scenarios-levi.mjs';
import convesScn from './scenarios-conves.mjs';
import recifeScn from './scenarios-recife.mjs';
import quebramarScn from './scenarios-quebramar.mjs';
import espelhoScn from './scenarios-espelho.mjs';
import palcoScn from './scenarios-palco.mjs';
import oceanScn from './scenarios-ocean.mjs';
import pirraScn from './scenarios-pirra.mjs';
import vitraScn from './scenarios-vitra.mjs';
import mercScn from './scenarios-merc.mjs';
import kaneScn from './scenarios-kane.mjs';
import sanctumScn from './scenarios-sanctum.mjs';
import pavioScn from './scenarios-pavio.mjs';
import menusCrisolScn from './scenarios-menus-crisol.mjs';
import crucibleScn from './scenarios-crucible.mjs';
import itensScn from './scenarios-itens.mjs';
// golpes de um personagem (node tools/shot.mjs golpes:reaper)
const golpes = (ch, foe = 'storm', stage = 'temple') => `
    const one = (bits, label, dist, wait, pre) => {
      GAME.reset('${ch}', '${foe}', '${stage}');
      HUD.ann.length = 0;
      const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2;
      if (pre) pre(A, B);
      GAME.run(30); HUD.ann.length = 0; GAME.run(1, bits); GAME.run(wait); shot(label);
    };
    one(IN.LIGHT, 'leve', 130, 6);
    one(IN.HEAVY, 'pesado', 150, 15);
    one(IN.HEAVY | IN.RIGHT, 'pesado à frente', 220, 15);
    one(IN.HEAVY | IN.UP, 'lançador', 110, 11);
    one(IN.KICK, 'chute', 130, 9);
    one(IN.KICK | IN.DOWN, 'rasteira', 150, 11);
    one(IN.SPECIAL, 'especial', 380, 18);
    one(IN.SPECIAL | IN.RIGHT, 'especial à frente', 300, 16);
    one(IN.SPECIAL | IN.LEFT, 'especial para trás', 300, 18);
    one(IN.SPECIAL | IN.DOWN, 'especial para baixo', 300, 24);
    one(IN.SPECIAL | IN.UP, 'especial para cima', 120, 10);
    one(IN.SUPER, 'supremo (flash)', 300, 22, (A) => { A.meter = 100; });
`;

// golpe quadro a quadro: node tools/shot.mjs mv:storm,LF,30,3[,alvo,distância]
const mv = (arg) => {
  const [ch, id, n = 30, step = 3, foe = 'monk', dist = 200] = arg.split(',');
  return `
    GAME.reset('${ch}', '${foe}', '${ch === 'lava' || ch === 'reaper' ? 'lava' : ch === 'storm' || ch === 'ninja' ? 'storm' : 'temple'}');
    const M = GAME.G.M, [A, B] = M.fighters; A.x = -${dist} / 2; B.x = ${dist} / 2;
    GAME.run(16); HUD.ann.length = 0; A.meter = 100;
    if ('${id}'.startsWith('J')) { GAME.run(2, IN.UP); GAME.run(8); }
    startMove(M, A, '${id}', 0);
    for (let f = 0; f <= ${n}; f += ${step}) { shot('${ch}.${id} f' + f + ' ' + A.st + (A.mv ? ':' + A.mf : '')); GAME.run(${step}); }
  `;
};
// locomoção de uma classe: parado, andar, correr, pulo, pulo duplo, dash aéreo, parede, pouso, dash
const loco = (ch = 'storm') => `
  GAME.reset('${ch}', 'monk', 'temple');
  const M = GAME.G.M, [A, B] = M.fighters; A.x = 120; B.x = -160;
  GAME.run(30); HUD.ann.length = 0; shot('parado');
  GAME.run(18, IN.RIGHT); shot('andando');
  GAME.run(2, IN.RIGHT); GAME.run(1); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
  GAME.run(20); A.x = 120; B.x = -160; GAME.run(10);
  GAME.run(1, IN.UP);
  for (let k = 0; k < 8 && A.st === 'prejump'; k++) { if (k === 2) shot('impulso +2'); if (k === 5) shot('impulso +5'); GAME.run(1, IN.UP); }
  GAME.run(1); shot('pulo +1'); GAME.run(3); shot('pulo +4'); GAME.run(4); shot('pulo +8'); GAME.run(6); shot('pulo +14');
  GAME.run(1, IN.UP); GAME.run(4); shot('pulo duplo +4'); GAME.run(6); shot('pulo duplo +10');
  GAME.run(1, IN.DASH | IN.RIGHT); GAME.run(4); shot('dash aéreo');
  let k = 0; while (A.st !== 'land' && k++ < 120) GAME.run(1);
  shot('pouso'); GAME.run(20);
  A.x = 800; B.x = 500; GAME.run(10);
  GAME.run(3, IN.UP | IN.RIGHT);
  k = 0; while (A.st !== 'wall' && k++ < 80) GAME.run(1, IN.RIGHT);
  GAME.run(6, IN.RIGHT); shot('parede (' + A.st + ')');
  GAME.run(1, IN.UP); GAME.run(5); shot('pulo na parede');
  k = 0; while (A.st !== 'land' && k++ < 120) GAME.run(1);
  GAME.run(12);
  GAME.run(2, IN.LEFT); GAME.run(1); GAME.run(2, IN.LEFT); GAME.run(5); shot('dash');
`;

// vários golpes de uma classe, cada um em dois quadros (início do ativo e meio):
// node tools/shot.mjs golpes2:storm,LF,LU,LD
const golpes2 = (arg) => {
  const [ch, ...ids] = arg.split(',');
  return `
    const stage = '${ch}' === 'lava' || '${ch}' === 'reaper' ? 'lava' : '${ch}' === 'storm' || '${ch}' === 'ninja' ? 'storm' : 'temple';
    for (const id of ${JSON.stringify(ids)}) {
      GAME.reset('${ch}', 'monk', stage);
      const M = GAME.G.M, [A, B] = M.fighters, C = CHARS['${ch}'], mv = C.moves[id];
      if (!mv) { continue; }
      const reach = Math.max(120, Math.min(420, moveReach(C, id) * 0.8 + 40));
      A.x = -reach / 2; B.x = reach / 2; A.meter = 100;
      GAME.run(14); HUD.ann.length = 0;
      if (mv.air) { GAME.run(2, IN.UP); GAME.run(mv.id === 'JSD' || mv.id === 'JHD' ? 12 : 9); }
      startMove(M, A, id, 0);
      const f0 = mv.hits.length ? Math.min(...mv.hits.map(h => h.f)) : mv.s;
      const f1 = mv.hits.length ? Math.max(...mv.hits.map(h => h.f + Math.floor(h.n / 2))) : mv.s + 8;
      GAME.run(f0); shot(id + ' ' + (mv.name || '') + ' f' + f0);
      GAME.run(Math.max(2, f1 - f0 + 3)); shot(id + ' f' + (f1 + 3) + ' ' + A.st);
    }
  `;
};

// motor 3.0 forçado no elenco (node tools/shot.mjs motor3 --motor 3): capa de teste no ceifador,
// giro da foice (chicote pelo corpo), golpe recebido, lançamento e nocaute quadro a quadro
const capa = `
    CHARS.reaper.look.cloth = [{ type: 'cape', cols: 4, rows: 9, w: 40, len: 120, color: '#5a0d16', edge: '#2a0509', tatter: 0.6, wind: 260 }];
    const reset = (a, b, dist) => { GAME.reset(a, b, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z = 2.2, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 30, y: A.y - 105, z, w: 1 }; GAME.run(1, bits); } };
    let [A, B] = reset('reaper', 'wind', 380); near(A, 2.2, 40); shot('parado');
    near(A, 2.2, 10, IN.RIGHT); shot('andando');
    near(A, 2.2, 2, IN.RIGHT); near(A, 2.2, 2); near(A, 2.2, 2, IN.RIGHT); near(A, 2.2, 3, IN.RIGHT); shot('arrancada');
    near(A, 2.2, 12, IN.RIGHT); shot('correndo'); near(A, 2.2, 6); shot('freada');
    [A, B] = reset('reaper', 'wind', 380); near(A, 2.2, 1, IN.UP); near(A, 2.2, 10); shot('pulo'); near(A, 2.2, 14); shot('caindo');
    [A, B] = reset('reaper', 'wind', 200); startMove(GAME.G.M, A, 'H', 0); near(A, 2, 10); shot('ceifada preparo'); near(A, 2, 6); shot('ceifada impacto');
    [A, B] = reset('wind', 'reaper', 140); GAME.run(1, IN.HEAVY); near(B, 2, 15); shot('apanhando'); near(B, 2, 10); shot('apanhando +10');
    [A, B] = reset('wind', 'reaper', 120); B.hp = 20; GAME.run(1, IN.HEAVY | IN.RIGHT); near(B, 1.6, 30); shot('K.O. +30'); near(B, 1.6, 60); shot('caído');
`;
const motor3 = `
    CHARS.reaper.look.cloth = [{ type: 'cape', cols: 4, rows: 9, w: 40, len: 120, color: '#5a0d16', edge: '#2a0509', tatter: 0.6, wind: 260 }];
    const reset = (a, b, dist) => { GAME.reset(a, b, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset('reaper', 'wind', 360);
    GAME.run(30); shot('parado (capa)');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(3, IN.RIGHT); shot('arrancada (inclina para trás)');
    GAME.run(12, IN.RIGHT); shot('correndo: capa aberta');
    GAME.run(8); shot('freada');
    [A, B] = reset('reaper', 'wind', 200);
    startMove(GAME.G.M, A, 'HF', 0);
    for (let f = 0; f <= 32; f += 4) { shot('foice giratória f' + f); GAME.run(4); }
    [A, B] = reset('reaper', 'wind', 150);
    startMove(GAME.G.M, A, 'H', 0);
    for (let f = 0; f <= 28; f += 4) { shot('ceifada f' + f); GAME.run(4); }
    [A, B] = reset('wind', 'reaper', 140);
    GAME.run(1, IN.HEAVY); GAME.run(15); shot('vento acerta o ceifador'); GAME.run(5); shot('apanhando +5'); GAME.run(8); shot('apanhando +13');
    [A, B] = reset('wind', 'reaper', 120);
    GAME.run(1, IN.HEAVY | IN.UP); for (let i = 0; i < 5; i++) { GAME.run(10); shot('lançado +' + (i * 10 + 10)); }
    [A, B] = reset('wind', 'reaper', 120); B.hp = 20;
    GAME.run(1, IN.HEAVY | IN.RIGHT); for (let i = 0; i < 5; i++) { GAME.run(14); shot('K.O. +' + (i * 14 + 14)); }
`;

// os três lutadores do motor 3.0 juntos: seleção com o elenco inteiro e lutas IA x IA entre eles (e o espelho)
const trio = `
    const press = (code, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { code })); GAME.frames(1); dispatchEvent(new KeyboardEvent('keyup', { code })); GAME.frames(n); };
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (let i = 0; i < 9; i++) press('ArrowRight');
    for (let k = 0; k < 3; k++) { if (k) press('ArrowRight'); GAME.frames(150); shot('seleção: ' + CHARS[ROSTER_ORDER[SelectScreen.curIndex()]].name); }
    const pares = [['capoeira', 'ronin', 'temple'], ['ronin', 'puppeteer', 'storm'], ['puppeteer', 'capoeira', 'temple'], ['capoeira', 'infernal', 'lava'], ['ronin', 'reaper', 'lava'], ['puppeteer', 'storm', 'storm'],
      ['capoeira', 'capoeira', 'temple'], ['ronin', 'ronin', 'storm'], ['puppeteer', 'puppeteer', 'temple']];
    for (const [a, b, st] of pares) {
      GAME.start({ p1: a, p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: a.length * 7 + b.length });
      for (let k = 0; k < 2; k++) { GAME.frames(230); shot(CHARS[a].short + ' x ' + CHARS[b].short + ' t' + (k + 1)); }
    }
`;

export default {
  // telas de menu da versão 4.0: título, lista de golpes (lutador novo e antigo), opções, controles, cenários
  menus40: (ch = 'hood') => `
    GAME.screen('title'); GAME.frames(30); shot('título');
    GAME.screen('moves', { char: '${ch}' }); GAME.frames(2); shot('lista de golpes');
    for (let i = 0; i < 22; i++) MoveListScreen.move(1);
    GAME.frames(2); shot('lista: rolada');
    for (let i = 0; i < 40; i++) MoveListScreen.move(1);
    GAME.frames(2); shot('lista: fim');
    GAME.screen('options'); GAME.frames(2); shot('opções');
    GAME.screen('controls'); GAME.frames(2); shot('controles');
    GAME.screen('stage', { mode: 'cpu', pick: ['ronin', 'monk'] }); GAME.frames(2); shot('cenários');
    StageScreen.sel = STAGE_ORDER.indexOf('beco'); GAME.frames(2); shot('cenários: beco');
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(6); shot('seleção');
  `,
  // motor Kairos: onda, quadro de impacto, cor do momento, zoom radial e peças 3D sobre uma luta real
  kairos: (p1 = 'ronin', p2 = 'monk', stage = 'lava') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
    GAME.run(40);
    const A = GAME.G.M.fighters[0], B = GAME.G.M.fighters[1];
    shot('sem efeito');
    Kairos.wave(B.x, -110, { amp: 40, r: 500, life: 1 }); GAME.run(14); shot('onda');
    Kairos.reset(); Kairos.impactFrame(4); shot('quadro de impacto');
    Kairos.reset(); Kairos.grade('blood', 2, 1); GAME.run(20); shot('cor: sangue');
    Kairos.reset(); Kairos.grade('gold', 2, 1); Kairos.bloom(0.9, 2); GAME.run(20); shot('cor: ouro');
    Kairos.reset(); Kairos.grade('void', 2, 1); Kairos.light(A.x, -120, [170, 110, 255], 460, 2, 0.9); GAME.run(20); shot('vazio com luz');
    Kairos.reset(); Kairos.blur(B.x, -110, 0.9, 1); Kairos.chroma(1, 1); GAME.run(6); shot('zoom radial');
    Kairos.reset();
    Kairos.debris('ankh', B.x, -160, 14, { spread: 300, speed: 760, size: 26, color: 0xf2c343, life: 3 });
    Kairos.debris('rock', A.x, -10, 14, { speed: 620, size: 18, color: 0x8a7a70, life: 3 });
    Kairos.debris('shard', 0, -200, 14, { spread: 360, speed: 600, size: 16, color: 0xbfefff, life: 3 });
    GAME.run(12); shot('peças 3D');
    GAME.run(16); shot('peças 3D depois');
    Kairos.shot('ko', { dir: 1 }); GAME.run(10); shot('tomada: KO');
  `,
  // cenário 3D (src/v4/relevo.js): luta parada, o mesmo quadro sem o 3D, golpe forte (luz e empurrão) e câmera aberta
  relevo: (stage = 'temple', p1 = 'ronin', p2 = 'monk') => `
    GAME.start({ p1: '${p1}', p2: '${p2}', stage: '${stage}', cpu: [null, null], skipIntro: true, seed: 7 });
    GAME.run(50);
    const A = GAME.G.M.fighters[0], B = GAME.G.M.fighters[1];
    shot('3D ' + (Relevo.cur ? Relevo.cur.id : 'ausente') + ' ' + (Relevo.gl ? 'gl' : 'sem gl'));
    Settings.data.relevo = false; shot('sem 3D'); Settings.data.relevo = true;
    Relevo.onEvent({ type: 'hit', px: B.x, py: -120, big: 2 }, GAME.G); Kairos.onEvent({ type: 'hit', px: B.x, py: -120, big: 2 }, GAME.G);
    GAME.run(3); shot('golpe forte: luz');
    GAME.run(30); shot('depois: balanço');
    A.x = -700; B.x = 700; GAME.run(40); shot('câmera aberta');
    Relevo.onEvent({ type: 'hit', px: 0, py: -120, ko: true, big: 3 }, GAME.G); GAME.run(4); shot('nocaute: luz');
  `,
  trio,
  ...abismoScn,
  ...becoScn,
  ...cenariosF5Scn,
  ...paredesScn,
  ...cenariosNovosScn,
  ...fixosScn,
  ...fase1Scn,
  ...fase2Scn,
  ...fase3Scn,
  ...fase4Scn,
  ...fase5Scn,
  // escolha de arena com o que o Palco Vivo põe em cada cenário (src/ui/stage-dinamicas.js) e a tela de versus
  arenas: (only) => only ? `
    Settings.data.stageRules = true;
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    StageScreen.sel = STAGE_ORDER.indexOf('${only}'); GAME.frames(3); shot('arena: ${only}');
  ` : `
    Settings.data.stageRules = true;
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    for (const id of ['storm', 'telhados', 'mercado', 'conves', 'beco', 'temple']) { StageScreen.sel = STAGE_ORDER.indexOf(id); GAME.frames(3); shot('arena: ' + id); }
    Settings.data.stageRules = false; GAME.frames(3); shot('arena: palco vivo desligado');
    Settings.data.stageRules = true;
    GAME.screen('versus', { mode: 'cpu', p1: 'tide', p2: 'destiny', stage: 'telhados' }); GAME.frames(70); shot('versus: telhados');
  `,
  ...movegoScn,
  ...capoeiraScn,
  ...roninScn,
  ...reaperScn,
  ...infernalScn,
  ...iceScn,
  ...necropoleScn,
  ...windScn,
  ...nevoaScn,
  ...vendavalScn,
  ...yongScn,
  ...vesperScn,
  ...fluxScn,
  ...ikraScn,
  ...annScn,
  ...rouxScn,
  ...emisceroScn,
  ...viviaScn,
  ...delirioScn,
  ...multigodsScn,
  ...sigmaScn,
  ...monolitoScn,
  ...geleiraScn,
  ...cerracaoScn,
  ...zebundaScn,
  ...pujithyScn,
  ...perseguidaScn,
  ...linaScn,
  ...bentoScn,
  ...bianlianScn,
  ...weiqiScn,
  ...lenteraScn,
  ...miceliaScn,
  ...filoScn,
  ...sibilaScn,
  ...samraScn,
  ...fenomenosScn,
  ...magosScn,
  ...finalScn,
  ...ninjaScn,
  ...lavaScn,
  ...stormScn,
  ...puppeteerScn,
  ...chronoScn,
  ...gateScn,
  ...hoodScn,
  ...constantinoScn,
  ...destinyScn,
  ...crownScn,
  ...inkScn,
  ...sparkScn,
  ...dreamScn,
  ...tideScn,
  ...zuiScn,
  ...jianScn,
  ...huliScn,
  ...shenScn,
  ...smeuScn,
  ...monkScn,
  ...edictScn,
  ...holyScn,
  ...pulsarScn,
  ...nautaScn,
  ...astraScn,
  ...periScn,
  ...acrecaoScn,
  ...lunarScn,
  ...motor45Scn,
  ...cosmosScn,
  ...algaScn,
  ...koiScn,
  ...crabScn,
  ...ipuScn,
  ...leviScn,
  ...matrixScn,
  ...convesScn,
  ...recifeScn,
  ...quebramarScn,
  ...espelhoScn,
  ...palcoScn,
  ...oceanScn,
  ...pirraScn,
  ...vitraScn,
  ...mercScn,
  ...kaneScn,
  ...sanctumScn,
  ...pavioScn,
  ...menusCrisolScn,
  ...crucibleScn,
  ...itensScn,
  // o elenco novo do motor 4.0 na seleção e lutando entre si, na CPU mais forte
  novos4: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ['tide', 'dream', 'ink', 'spark']) { SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(120); shot('seleção: ' + CHARS[id].name); }
    for (const [a, b] of [['tide', 'dream'], ['ink', 'spark'], ['dream', 'ink'], ['spark', 'tide']]) {
      GAME.start({ p1: a, p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: a.length * 11 + 3 });
      GAME.frames(60);
      for (let k = 0; k < 3; k++) { GAME.frames(280); shot(a + ' x ' + b + ' t' + (k + 1)); }
    }
  `,
  // os três chineses do motor 4.0 (Velho do Jarro, Cultivadora e Raposa): a seleção real com 30 cartões e lutas entre eles
  novos5: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ['zui', 'jian', 'huli']) { SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(120); shot('seleção: ' + CHARS[id].name); }
    for (const [a, b] of [['zui', 'jian'], ['jian', 'huli'], ['huli', 'zui']]) {
      GAME.start({ p1: a, p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: a.length * 11 + 3 });
      GAME.frames(60);
      for (let k = 0; k < 2; k++) { GAME.frames(280); shot(a + ' x ' + b + ' t' + (k + 1)); }
    }
  `,
  // os seis portados para o 4.0 (Sombra, Lava, Tempestade, Gelo, Portais e Chapeuzinho): seleção e lutas entre eles
  portes4: `
    GAME.screen('select', { mode: 'cpu' }); GAME.frames(90);
    for (const id of ['ninja', 'lava', 'storm', 'ice', 'gate', 'hood']) { SelectScreen.cursor[0] = ROSTER_ORDER.indexOf(id); GAME.frames(120); shot('seleção: ' + CHARS[id].name); }
    for (const [a, b] of [['ninja', 'lava'], ['storm', 'ice'], ['gate', 'hood']]) {
      GAME.start({ p1: a, p2: b, stage: 'temple', cpu: ['aggressive', 'chaotic'], level: 9, skipIntro: true, seed: a.length * 11 + 3 });
      GAME.frames(60);
      for (let k = 0; k < 2; k++) { GAME.frames(280); shot(a + ' x ' + b + ' t' + (k + 1)); }
    }
  `,
  // os nove níveis da CPU: a grade, um nível de cada ponta e o rótulo na luta
  niveis: `
    Screens.go(SelectScreen, { mode: 'cpu' });
    GAME.frames(30);
    SelectScreen.openLevel();
    for (const lv of [5, 1, 9]) { SelectScreen.aiMenu.sel = lv - 1; GAME.frames(12); shot('nível ' + lv); }
    const press = code => { dispatchEvent(new KeyboardEvent('keydown', { code })); GAME.frames(1); dispatchEvent(new KeyboardEvent('keyup', { code })); GAME.frames(3); };
    SelectScreen.aiMenu.sel = 0; GAME.frames(2);
    press('ArrowDown'); press('ArrowRight'); GAME.frames(4);
    shot('teclado: ↓ → = nível ' + SelectScreen.aiMenu.items[SelectScreen.aiMenu.sel].st);
    press('Enter'); GAME.frames(6);
    shot('escolhido: Settings.level = ' + Settings.data.level);
  `,
  ...hexScn,
  ...exorcistScn,
  ...becoScn,
  motor3, capa,
  golpes2,
  mv,
  loco,
  golpes: (ch) => golpes(ch || 'reaper'),
  combate: `
    GAME.reset('ice', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters;
    A.x = -60; B.x = 60;
    GAME.run(20);
    GAME.run(1, IN.LIGHT); GAME.run(5); shot('leve 1 (impacto)');
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(7); shot('leve 2');
    GAME.run(2); GAME.run(1, IN.HEAVY); GAME.run(13); shot('pesado congelante');
    GAME.run(16); shot('oponente congelado');
    GAME.run(40);
    A.x = -60; B.x = 60; A.face = 1; B.face = -1;
    GAME.run(1, IN.UP | IN.HEAVY); GAME.run(10); shot('lançador');
    GAME.run(3); GAME.run(2, IN.UP | IN.RIGHT); GAME.run(10, IN.RIGHT); shot('super pulo atrás');
    GAME.run(1, IN.KICK); GAME.run(7); shot('chute aéreo (juggle)');
    GAME.reset('ice', 'storm', 'temple');
    { const [A2, B2] = GAME.G.M.fighters; A2.x = -110; B2.x = 100; }
    GAME.run(10);
    GAME.run(1, 0, IN.HEAVY); GAME.run(10); GAME.run(2, IN.BLOCK, 0); GAME.run(3); shot('aparo perfeito!');
    GAME.run(8); shot('atacante vulnerável');
    GAME.reset('ice', 'storm', 'temple');
    { const [A3, B3] = GAME.G.M.fighters; A3.x = -60; B3.x = 60; B3.hp = 30; }
    GAME.run(10);
    GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(15); shot('golpe final');
    GAME.run(24); shot('K.O. (câmera lenta)');
    GAME.run(90); shot('queda');
  `,
  supremos: `
    GAME.reset('ice', 'storm', 'temple');
    { const [A, B] = GAME.G.M.fighters; A.x = -200; B.x = 120; A.meter = 100; }
    GAME.run(70);
    GAME.run(1, IN.SUPER); GAME.run(20); shot('super flash: glifo 冰 e selo');
    GAME.run(42); shot('o dragão de gelo dispara');
    GAME.run(40); shot('captura e espiral');
    GAME.run(40); shot('o dragão enrola a vítima');
    GAME.run(40); shot('esmaga no chão');
    GAME.run(8); shot('prisão de gelo');
    GAME.run(32); shot('palma final estilhaça');
    GAME.reset('storm', 'ice', 'storm');
    { const [A, B] = GAME.G.M.fighters; A.x = -260; B.x = 140; A.meter = 100; }
    GAME.run(70);
    GAME.run(1, IN.SUPER); GAME.run(16); shot('raio do céu na lança: 雷');
    GAME.run(42); shot('arremesso envolto em raios');
    GAME.run(34); shot('empalado');
    GAME.run(14); shot('raio do céu');
    GAME.run(62); shot('investida relâmpago');
    GAME.run(8); shot('arranca a lança');
    GAME.run(5); shot('explosão final');
  `,
  especiais: `
    const one = (p1, p2, stage, bits, label, pre, wait) => {
      GAME.reset(p1, p2, stage);
      const [A, B] = GAME.G.M.fighters; A.x = -(pre || 200); B.x = 160;
      GAME.run(30); GAME.run(1, bits); GAME.run(wait); shot(label);
    };
    one('ice', 'storm', 'temple', IN.SPECIAL, 'gelo: lança de gelo', 300, 22);
    one('ice', 'storm', 'temple', IN.SPECIAL | IN.RIGHT, 'gelo: espada de gelo', 260, 22);
    one('ice', 'storm', 'temple', IN.SPECIAL | IN.LEFT, 'gelo: parede de gelo', 200, 24);
    one('ice', 'storm', 'temple', IN.SPECIAL | IN.DOWN, 'gelo: espinhos do chão', 300, 30);
    one('ice', 'storm', 'temple', IN.SPECIAL | IN.UP, 'gelo: garça ascendente', 120, 12);
    one('ice', 'storm', 'temple', IN.HEAVY, 'gelo: palma congelante', 140, 15);
    one('storm', 'ice', 'storm', IN.SPECIAL, 'lança: giro defensivo', 160, 14);
    one('storm', 'ice', 'storm', IN.SPECIAL | IN.RIGHT, 'lança: investida relâmpago', 260, 15);
    one('storm', 'ice', 'storm', IN.SPECIAL | IN.UP, 'lança: salto com a vara', 300, 22);
    one('storm', 'ice', 'storm', IN.SPECIAL | IN.DOWN, 'lança: raio do céu', 300, 46);
    one('storm', 'ice', 'storm', IN.HEAVY, 'lança: golpe do trovão', 200, 16);
    one('storm', 'ice', 'storm', IN.HEAVY | IN.RIGHT, 'lança: investida da lança', 300, 15);
  `,
  supremos4: `
    const sup = (ch, foe, stage, dist, marks) => {
      GAME.reset(ch, foe, stage);
      HUD.ann.length = 0;
      const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; A.meter = 100;
      GAME.run(30); HUD.ann.length = 0; GAME.run(1, IN.SUPER);
      let t = 0;
      for (const [f, label] of marks) { GAME.run(f - t); t = f; shot(label); }
    };
    sup('reaper', 'ice', 'storm', 360, [[24, 'ceifador: 血'], [92, 'corrente puxa'], [130, 'frenesi de cortes'], [175, 'chafariz de sangue'], [192, 'ceifada final']]);
    sup('lava', 'storm', 'lava', 260, [[24, 'lava: 炎'], [84, 'socos'], [130, 'esmaga no chão'], [168, 'ERUPÇÃO']]);
    sup('ninja', 'ice', 'temple', 300, [[60, 'ninja: some'], [100, 'mil sombras'], [150, 'reaparece e embainha'], [176, 'corte final']]);
    sup('monk', 'storm', 'temple', 360, [[24, 'monge: 重'], [110, 'pedras orbitam'], [150, 'compressão'], [168, 'colapso']]);
  `,
  elenco: `
    const one = (ch, foe, stage, bits, wait, dist, label) => {
      GAME.reset(ch, foe, stage);
      HUD.ann.length = 0;
      const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2;
      GAME.run(30); HUD.ann.length = 0; GAME.run(1, bits); GAME.run(wait); shot(label);
    };
    one('ice', 'lava', 'temple', IN.SPECIAL | IN.DOWN, 28, 320, 'Mestre do Gelo — espinhos do chão');
    one('storm', 'monk', 'storm', IN.SPECIAL | IN.RIGHT, 14, 300, 'Lança da Tempestade — investida relâmpago');
    one('reaper', 'ninja', 'lava', IN.SPECIAL, 18, 380, 'Ceifador de Sangue — corrente ceifadora');
    one('lava', 'reaper', 'lava', IN.HEAVY | IN.RIGHT, 15, 220, 'Punhos de Lava — investida de magma');
    one('ninja', 'storm', 'storm', IN.SPECIAL | IN.RIGHT, 16, 300, 'Ninja da Sombra — teleporte sombrio');
    one('monk', 'ice', 'temple', IN.SPECIAL | IN.DOWN, 46, 320, 'Monge da Gravidade — chuva de pedras');
  `,
  ia: `
    GAME.start({ p1: 'ice', p2: 'storm', stage: 'temple', cpu: ['aggressive', 'defensive'], skipIntro: true, seed: 5 });
    for (let k = 0; k < 9; k++) { GAME.run(150); shot('IA x IA t=' + (k + 1) * 2.5 + 's'); }
  `,
  // etapa 5: todas as telas, do título ao resultado com replay, mais o treino
  telas: `
    const press = (code, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { code })); GAME.frames(1); dispatchEvent(new KeyboardEvent('keyup', { code })); GAME.frames(n); };
    GAME.frames(100); shot('título (luta de demonstração)');
    press('ArrowDown'); press('ArrowDown'); press('ArrowDown'); press('Enter', 30); shot('opções');
    press('Escape', 30); press('ArrowDown'); press('Enter', 30); shot('controles');
    press('Escape', 30); for (let i = 0; i < 4; i++) press('ArrowUp'); press('Enter', 40);
    GAME.frames(70); shot('seleção: prévia mostra os golpes');
    press('ArrowRight'); press('ArrowRight'); GAME.frames(170); shot('seleção: ceifador');
    press('Enter', 10); press('ArrowRight'); GAME.frames(90); shot('adversário da CPU');
    press('Enter', 20); shot('estilo da CPU');
    press('Enter', 20); shot('dificuldade da CPU');
    press('Enter', 40); GAME.frames(40); shot('seleção de cenário');
    press('Enter', 40); GAME.frames(70); shot('intro do round');
    GAME.G.ai[0] = createAI(0, 'aggressive', 3);
    GAME.frames(560); shot('luta contra a CPU');
    let n = 0; while (Screens.top() !== ResultsScreen && n < 20000) { GAME.frames(1); n++; }
    GAME.frames(150); shot('replay do golpe final');
    let m = 0; while (ResultsScreen.phase === 'replay' && m < 4000) { GAME.frames(1); m++; }
    GAME.frames(60); shot('resultado e estatísticas');
    GAME.screen('fight', { p1: 'monk', p2: 'storm', stage: 'temple', training: true, skipIntro: true, mode: 'training', labels: ['J1', 'BONECO'], cpu: [null, null] });
    GAME.frames(60); HUD.ann.length = 0; Training.reposition(GAME.G.M, 190); GAME.frames(10);
    const A = GAME.G.M.fighters[0];
    press('KeyK', 0);
    for (let k = 0; k < 40 && !(A.st === 'attack' && moveOf(A).hits.some(h => A.mf - h.f >= 0 && A.mf - h.f < h.n)); k++) GAME.frames(1);
    shot('treino: hitboxes e quadros');
    GAME.frames(40); press('Escape', 10); shot('pausa do treino');
  `,
  // dash no ar, deslizar e pular na parede
  mobilidade: `
    GAME.reset('ninja', 'storm', 'storm');
    const [A, B] = GAME.G.M.fighters; A.x = 800; B.x = 300;
    GAME.run(20); HUD.ann.length = 0;
    GAME.run(3, IN.UP | IN.RIGHT); GAME.run(9, IN.RIGHT); shot('pulo alto rumo à parede');
    let k = 0; while (A.st !== 'wall' && A.y < 0 && k++ < 60) GAME.run(1, IN.RIGHT);
    GAME.run(8, IN.RIGHT); shot('deslizando na parede (' + A.st + ')');
    GAME.run(1, IN.UP); GAME.run(7); shot('pulo na parede (' + A.st + ')');
    GAME.run(1, IN.LEFT); GAME.run(1, 0); GAME.run(1, IN.LEFT); GAME.run(4); shot('dash no ar (' + A.st + ')');
    GAME.run(6); GAME.run(1, IN.DASH | IN.LEFT); GAME.run(4); shot('segundo dash (' + A.st + ')');
    GAME.reset('lava', 'ice', 'lava');
    { const [A2] = GAME.G.M.fighters; A2.x = -400; }
    GAME.run(20); HUD.ann.length = 0;
    GAME.run(2, IN.UP); GAME.run(4); shot('lava: impulso');
    GAME.run(8); shot('lava: no ar');
    GAME.run(1, IN.DASH); GAME.run(5); shot('lava: dash aéreo');
  `,
  // boneco de pano: lançamento, queda e nocaute (quadro a quadro)
  ragdoll: `
    GAME.reset('lava', 'storm', 'lava');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = 60;
    GAME.run(20); HUD.ann.length = 0;
    GAME.run(1, IN.UP | IN.HEAVY);
    for (let i = 0; i < 8; i++) { GAME.run(i ? 7 : 9); shot('lançado +' + (i * 7)); }
    GAME.reset('ninja', 'reaper', 'storm');
    { const [A2, B2] = GAME.G.M.fighters; A2.x = -60; B2.x = 60; B2.hp = 20; }
    GAME.run(20); HUD.ann.length = 0;
    GAME.run(1, IN.HEAVY | IN.RIGHT);
    for (let i = 0; i < 8; i++) { GAME.run(i ? 12 : 16); shot('K.O. +' + (i * 12)); }
  `,
  // lutas IA x IA entre todas as classes (procura erros nos efeitos e mostra o ritmo)
  lutas: `
    const pares = [['ice', 'storm', 'temple'], ['reaper', 'lava', 'lava'], ['ninja', 'monk', 'storm'], ['storm', 'reaper', 'storm'], ['lava', 'ninja', 'lava'], ['monk', 'ice', 'temple']];
    for (const [a, b, st] of pares) {
      GAME.start({ p1: a, p2: b, stage: st, cpu: ['aggressive', 'chaotic'], skipIntro: true, seed: a.length * 7 + b.length });
      for (let k = 0; k < 3; k++) { GAME.frames(200); shot(a + ' x ' + b + ' t' + (k + 1)); }
    }
  `,
  // prova da rodada de animação: locomoção de cada classe, parede, combos fluidos, direcionais, ragdoll e sangue
  etapa6: `
    const reset = (a, b, st, dist) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const until = (fn, max = 120) => { let k = 0; while (!fn() && k++ < max) GAME.run(1); };
    const mash = (n, every = 6, upto = 24) => GAME.run(n, i => (i % every === 0 && i < upto ? IN.LIGHT : 0));
    let [A, B] = reset('storm', 'monk', 'storm', 300);
    GAME.run(1, IN.UP); GAME.run(5); shot('Tempestade: crava a lança no chão'); GAME.run(3); shot('... e passa por cima dela (pulo mais alto)');
    [A, B] = reset('lava', 'ice', 'lava', 320);
    GAME.run(1, IN.UP); GAME.run(9); shot('Lava: pulo-foguete');
    until(() => A.st === 'land'); GAME.run(2); shot('Lava: pouso de super-herói');
    [A, B] = reset('reaper', 'storm', 'storm', 320);
    GAME.run(1, IN.UP); GAME.run(10); shot('Ceifador: pulo em roda');
    GAME.run(5); GAME.run(1, IN.UP); GAME.run(4); shot('Ceifador: a corrente puxa o pulo duplo');
    [A, B] = reset('ice', 'reaper', 'temple', 320);
    GAME.run(1, IN.UP); GAME.run(14); GAME.run(1, IN.UP); GAME.run(2); shot('Gelo: pisa num disco de gelo no ar');
    [A, B] = reset('ninja', 'lava', 'storm', 420);
    GAME.run(1, IN.UP); GAME.run(10); GAME.run(1, IN.DASH | IN.RIGHT); GAME.run(4); shot('Ninja: dash aéreo some na sombra');
    [A, B] = reset('monk', 'ninja', 'temple', 360);
    GAME.run(24); shot('Monge: flutua parado');
    GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.DASH | IN.RIGHT); GAME.run(5); shot('Monge: dash aéreo meditando');
    [A, B] = reset('ice', 'storm', 'temple', 300); A.x = 840; B.x = 440; GAME.run(4);
    GAME.run(3, IN.UP | IN.RIGHT); for (let k = 0; A.st !== 'wall' && k < 80; k++) GAME.run(1, IN.RIGHT); GAME.run(10, IN.RIGHT); shot('deslizando na parede');
    GAME.run(1, IN.UP); GAME.run(6); shot('pulo na parede');
    [A, B] = reset('storm', 'monk', 'storm', 120);
    mash(52); shot('combo fluido da Tempestade (lançamento)');
    [A, B] = reset('ninja', 'monk', 'storm', 120);
    mash(46); shot('combo fluido do Ninja (corte por trás)');
    [A, B] = reset('lava', 'monk', 'lava', 120);
    mash(52); shot('combo fluido da Lava (marreta no chão)');
    [A, B] = reset('ice', 'monk', 'temple', 150);
    GAME.run(1, IN.KICK | IN.LEFT); GAME.run(9); shot('Gelo: ← + chute (giratório)');
    [A, B] = reset('reaper', 'monk', 'lava', 170);
    GAME.run(1, IN.HEAVY | IN.LEFT); GAME.run(15); shot('Ceifador: ← + pesado (meia-lua)');
    [A, B] = reset('lava', 'storm', 'lava', 300);
    GAME.run(1, IN.UP); GAME.run(12); GAME.run(1, IN.SPECIAL); GAME.run(14); shot('Lava: especial no ar (bomba de magma)');
    [A, B] = reset('lava', 'storm', 'lava', 110);
    GAME.run(1, IN.UP | IN.HEAVY); GAME.run(26); shot('lançado vira boneco de pano');
    [A, B] = reset('ninja', 'reaper', 'storm', 110); B.hp = 20;
    GAME.run(1, IN.HEAVY | IN.RIGHT); GAME.run(150); shot('nocaute: corpo largado, poça de sangue');
  `,
  tmp: `
    const reset = (a, b, st, dist) => { GAME.reset(a, b, st); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const casos = [['lava', 'storm', 'lava', IN.SPECIAL, 'agarrao'], ['lava', 'storm', 'lava', IN.SPECIAL | IN.RIGHT, 'arremesso'], ['lava', 'storm', 'lava', IN.SUPER, 'X'], ['ice', 'monk', 'temple', IN.SUPER, 'X'], ['storm', 'reaper', 'storm', IN.SUPER, 'X'], ['reaper', 'ice', 'lava', IN.SUPER, 'X'], ['ninja', 'lava', 'storm', IN.SUPER, 'X'], ['monk', 'ninja', 'temple', IN.SUPER, 'X']];
    for (const [a, b, st, inp, nm] of casos) {
      const [A, B] = reset(a, b, st, inp === IN.SUPER ? 160 : 100);
      A.meter = 100;
      GAME.run(1, inp);
      let k = 0; while (!GAME.G.M.cine && k++ < 90) GAME.run(1);
      if (!GAME.G.M.cine) { shot(a + ' ' + nm + ' SEM CINE'); continue; }
      const len = CINE[GAME.G.M.cine.id].len, step = Math.ceil(len / 6);
      for (let i = 0; i < 6 && GAME.G.M.cine; i++) { shot(a + ' ' + nm + ' f' + GAME.G.M.cine.f); GAME.run(step); }
    }
  `,
  // prova das sequências por direção: dois combos fluidos de direções diferentes por classe
  etapa7: `
    const HOME = { ice: 'temple', storm: 'storm', reaper: 'lava', lava: 'lava', ninja: 'storm', monk: 'temple', wind: 'temple' };
    const NOME = { ice: 'Gelo', storm: 'Tempestade', reaper: 'Ceifador', lava: 'Lava', ninja: 'Ninja', monk: 'Monge', wind: 'Vento' };
    const SETA = { F: '→ ', D: '↓ ', U: '↑ ', B: '← ' };
    const casos = [['ice', 'LU', 0.5], ['ice', 'KB', 0.55], ['storm', 'LB', 0.5], ['storm', 'KF', 0.6], ['reaper', 'LD', 0.6], ['reaper', 'KU', 0.5],
      ['lava', 'LF', 0.6], ['lava', 'KD', 0.6], ['ninja', 'LU', 0.55], ['ninja', 'K', 0.5], ['monk', 'LB', 0.5], ['monk', 'KU', 0.55],
      ['wind', 'LF', 0.55], ['wind', 'KU', 0.45]];
    for (const [cls, first, at] of casos) {
      GAME.reset(cls, cls === 'monk' ? 'storm' : 'monk', HOME[cls]);
      const [A, B] = GAME.G.M.fighters; A.x = -50; B.x = 50; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0;
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const fin = STRING_FIN[first], mv = CHARS[cls].moves[fin];
      let t0 = -1, done = false;
      for (let i = 0; i < 260 && !done; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv === fin && t0 < 0) t0 = i;
        if (t0 >= 0 && i - t0 === Math.round(mv.total * at)) { shot(NOME[cls] + ': ' + (SETA[d] || '') + (bit === IN.LIGHT ? 'leve' : 'chute') + ' ×3 — ' + mv.name); done = true; }
      }
      if (!done) shot(NOME[cls] + ' ' + first + ': não saiu');
    }
  `,
  // sequência de quadros de um movimento (filme:andar, filme:correr, filme:giro, filme:ko, filme:pulo)
  filme: (what = 'andar', cls = 'wind', every = '3') => `
    GAME.reset('${cls}', 'storm', 'temple');
    const [A, B] = GAME.G.M.fighters; A.x = -60; B.x = ${what === 'andar' || what === 'correr' ? 420 : 60}; GAME.run(20); HUD.ann.length = 0;
    const E = ${Number(every)};
    const roll = (n, f, label) => { for (let i = 0; i < n; i++) { GAME.run(1, f(i)); if (i % E === 0) shot(label + ' ' + i); } };
    if ('${what}' === 'andar') roll(48, () => IN.RIGHT, 'andar');
    if ('${what}' === 'correr') { GAME.run(2, IN.RIGHT); GAME.run(2); roll(36, () => IN.RIGHT, 'correr'); }
    if ('${what}' === 'giro') roll(66, i => (i === 0 || i === 16 || i === 34 ? IN.LIGHT : 0), 'leve ×3');
    if ('${what}' === 'pulo') roll(60, i => (i === 0 || i === 18 || i === 34 ? IN.UP : 0), 'pulos');
    if ('${what}' === 'ko') { A.hp = 20; GAME.run(1, 0, IN.HEAVY | IN.LEFT); roll(72, () => 0, 'ko'); }
    if ('${what}' === 'virar') { roll(40, i => (i < 20 ? IN.LEFT : IN.RIGHT), 'troca de lado'); }
  `,
  // Monge Exorcista: visual, locomoção, golpes de base e o selo
  exorcista: `
    const reset = (dist, b = 'storm') => { GAME.reset('exorcist', b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    GAME.run(30); shot('guarda: bastão de argolas e selo de mão');
    GAME.run(12, IN.RIGHT); shot('andando');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + CHARS.exorcist.moves.L1.name);
    [A, B] = reset(150); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + CHARS.exorcist.moves.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› ' + CHARS.exorcist.moves.L3.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + CHARS.exorcist.moves.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + CHARS.exorcist.moves.HF.name, 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + CHARS.exorcist.moves.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + CHARS.exorcist.moves.K.name);
    golpe(IN.KICK | IN.DOWN, 11, '↓ chute: ' + CHARS.exorcist.moves.KD.name);
    golpe(IN.SPECIAL, 18, 'especial: ' + CHARS.exorcist.moves.SN.name, 420);
    GAME.run(12); shot('selado: sem especiais por 3,5 s');
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando (manto e argolas soltos)');
  `,
  // Monge Exorcista: especiais, aéreos e supremo
  exorcista2: `
    const C = CHARS.exorcist.moves;
    const reset = (dist) => { GAME.reset('exorcist', 'storm', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL | IN.RIGHT, 16, '→ especial: ' + C.SF.name, 300);
    golpe(IN.SPECIAL | IN.UP, 12, '↑ especial: ' + C.SU.name);
    golpe(IN.SPECIAL | IN.DOWN, 12, '↓ especial: ' + C.SD.name);
    golpe(IN.SPECIAL | IN.LEFT, 12, '← especial: ' + C.SB.name);
    const aereo = (bits, n, nome) => { reset(160); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 9, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 10, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
    let [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('supremo: ' + C.X.name + ' (preparo)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [30, 70, 110, 140, 165]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
  `,
  // de perto, com a câmera aproximada no P1 (detalhes do visual): vitrine:infernal
  vitrine: (cls = 'infernal', foe = 'storm') => `
    const reset = (dist) => { GAME.reset('${cls}', '${foe}', 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const near = (A, z = 2.3, n = 1, bits = 0) => { for (let i = 0; i < n; i++) { Camera.over = { x: A.x + A.face * 50, y: A.y - 105, z, w: 1 }; GAME.run(1, typeof bits === 'function' ? bits(i) : bits); } };
    let [A, B] = reset(380); near(A, 2.3, 40); shot('guarda');
    near(A, 2.3, 10, IN.RIGHT); shot('andando');
    [A, B] = reset(200); near(A, 2.3, 1, IN.LIGHT); near(A, 2.3, 6); shot('açoite');
    [A, B] = reset(200); near(A, 2.0, 1, IN.HEAVY); near(A, 2.0, 15); shot('bola de ferro');
    [A, B] = reset(200); near(A, 2.0, 1, IN.SPECIAL | IN.RIGHT); near(A, 2.0, 15); shot('serra');
    [A, B] = reset(200); near(A, 2.0, 1, IN.KICK); near(A, 2.0, 9); shot('bota');
  `,
  // Carcereiro do Inferno: visual, locomoção, golpes de base e o grilhão
  infernal: `
    const C = CHARS.infernal.moves;
    const reset = (dist, b = 'storm') => { GAME.reset('infernal', b, 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset(340);
    GAME.run(40); shot('guarda: gancho e bola de ferro pendurados');
    GAME.run(12, IN.RIGHT); shot('andando: as correntes balançam');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo: correntes arrastadas');
    [A, B] = reset(340); GAME.run(1, IN.UP); GAME.run(10); shot('pulo');
    GAME.run(4); GAME.run(1, IN.UP); GAME.run(5); shot('pulo duplo');
    const golpe = (bits, n, nome, dist = 170) => { [A, B] = reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: ' + C.L1.name);
    [A, B] = reset(170); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ' + C.L2.name);
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› ' + C.L3.name);
    golpe(IN.HEAVY, 15, 'pesado: ' + C.H.name);
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: ' + C.HF.name, 300);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: ' + C.HU.name);
    golpe(IN.KICK, 9, 'chute: ' + C.K.name);
    golpe(IN.KICK | IN.DOWN, 11, '↓ chute: ' + C.KD.name);
    golpe(IN.SPECIAL, 16, 'especial: ' + C.SN.name + ' (voando)', 420);
    GAME.run(8); shot('fisgou: arrastado e preso no grilhão');
    GAME.run(30); shot('preso: a corrente segura');
    [A, B] = reset(130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: correntes soltas');
  `,
  // Carcereiro do Inferno: especiais, aéreos e supremo
  infernal2: `
    const C = CHARS.infernal.moves;
    const reset = (dist) => { GAME.reset('infernal', 'storm', 'lava'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 170) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL | IN.RIGHT, 14, '→ especial: ' + C.SF.name, 220);
    golpe(IN.SPECIAL | IN.UP, 12, '↑ especial: ' + C.SU.name);
    golpe(IN.SPECIAL | IN.DOWN, 26, '↓ especial: ' + C.SD.name, 360);
    golpe(IN.SPECIAL | IN.LEFT, 9, '← especial: ' + C.SB.name);
    let [A, B] = reset(300); B.boundT = 120; B.boundBy = 0; B.boundLen = 300; GAME.run(1, IN.SPECIAL | IN.LEFT); GAME.run(12); shot('← especial com o oponente preso: puxão');
    const aereo = (bits, n, nome) => { reset(160); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + C.JL.name);
    aereo(IN.HEAVY, 9, 'no ar: ' + C.JH.name);
    aereo(IN.SPECIAL, 10, 'no ar: ' + C.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + C.JHD.name);
    aereo(IN.SPECIAL | IN.DOWN, 10, 'no ar ↓: ' + C.JSD.name);
    [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('supremo: ' + C.X.name + ' (preparo)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [14, 40, 66, 100, 120, 145, 156]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
  `,
  // Monge do Vento: especiais, aéreos e supremo
  vento2: `
    const reset = (dist, y = 0) => { GAME.reset('wind', 'storm', 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    const golpe = (bits, n, nome, dist = 160) => { reset(dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.SPECIAL | IN.RIGHT, 12, '→ especial: ' + CHARS.wind.moves.SF.name, 240);
    golpe(IN.SPECIAL | IN.UP, 10, '↑ especial: ' + CHARS.wind.moves.SU.name);
    golpe(IN.SPECIAL | IN.DOWN, 12, '↓ especial: ' + CHARS.wind.moves.SD.name);
    golpe(IN.SPECIAL | IN.LEFT, 16, '← especial: ' + CHARS.wind.moves.SB.name, 300);
    const aereo = (bits, n, nome) => { reset(150); GAME.run(1, IN.UP); GAME.run(9); GAME.run(1, bits); GAME.run(n); shot(nome); };
    aereo(IN.LIGHT, 6, 'no ar: ' + CHARS.wind.moves.JL.name);
    aereo(IN.KICK, 6, 'no ar: ' + CHARS.wind.moves.JK.name);
    aereo(IN.HEAVY, 8, 'no ar: ' + CHARS.wind.moves.JH.name);
    aereo(IN.SPECIAL, 8, 'no ar: ' + CHARS.wind.moves.JS.name);
    aereo(IN.HEAVY | IN.DOWN, 12, 'no ar ↓: ' + CHARS.wind.moves.JHD.name);
    aereo(IN.KICK | IN.DOWN, 6, 'no ar ↓: ' + CHARS.wind.moves.JKD.name);
    let [A, B] = reset(260); A.meter = 100;
    GAME.run(1, IN.SUPER); GAME.run(30); shot('supremo: ' + CHARS.wind.moves.X.name + ' (preparo)');
    let k = 0; while (!GAME.G.M.cine && k++ < 120) GAME.run(1);
    for (const f of [20, 50, 80, 100]) { while (GAME.G.M.cine && GAME.G.M.cine.f < f) GAME.run(1); shot('supremo: cinemática ' + f); }
  `,
  // Monge do Vento no motor 2.0: locomoção física, pulos, planar, golpes de base, apanhando e nocaute
  vento: `
    const reset = (a, b, dist) => { GAME.reset(a, b, 'temple'); const [A, B] = GAME.G.M.fighters; A.x = -dist / 2; B.x = dist / 2; GAME.run(14); HUD.ann.length = 0; return [A, B]; };
    let [A, B] = reset('wind', 'storm', 360);
    GAME.run(30); shot('parado (guarda do bo)');
    GAME.run(10, IN.RIGHT); shot('andando: pés plantados'); GAME.run(7, IN.RIGHT); shot('andando (outro passo)');
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(14, IN.RIGHT); shot('correndo com o bastão arrastado');
    GAME.run(30);
    [A, B] = reset('wind', 'storm', 360);
    GAME.run(1, IN.UP); GAME.run(8); shot('pulo: o bastão gira na mão');
    GAME.run(6); GAME.run(1, IN.UP); GAME.run(3); shot('2º pulo: pisa no vento');
    GAME.run(8); GAME.run(1, IN.UP); GAME.run(3); shot('3º pulo');
    GAME.run(16); GAME.run(20, IN.UP); shot('planando (segurando ↑)');
    let k = 0; while (A.y < 0 && k++ < 200) GAME.run(1); GAME.run(2); shot('pouso leve');
    const golpe = (bits, n, nome, dist = 150) => { [A, B] = reset('wind', 'storm', dist); GAME.run(1, bits); GAME.run(n); shot(nome); };
    golpe(IN.LIGHT, 6, 'leve: estocada do bambu');
    [A, B] = reset('wind', 'storm', 150); GAME.run(1, IN.LIGHT); GAME.run(9); GAME.run(1, IN.LIGHT); GAME.run(6); shot('leve › leve: ponta reversa');
    GAME.run(4); GAME.run(1, IN.LIGHT); GAME.run(9); shot('› giro do bambu');
    golpe(IN.HEAVY, 15, 'pesado: martelo do vento');
    golpe(IN.HEAVY | IN.RIGHT, 14, '→ pesado: lança de vento', 260);
    golpe(IN.HEAVY | IN.UP, 11, '↑ pesado: tornado ascendente');
    golpe(IN.KICK, 9, 'chute de vento');
    golpe(IN.KICK | IN.DOWN, 11, '↓ chute: varredura');
    golpe(IN.SPECIAL, 20, 'especial: lâmina de vento', 400);
    [A, B] = reset('wind', 'storm', 130); GAME.run(1, 0, IN.HEAVY); GAME.run(18); shot('apanhando: corpo amolece');
    [A, B] = reset('wind', 'storm', 130); A.hp = 30; GAME.run(1, 0, IN.HEAVY | IN.RIGHT); GAME.run(40); shot('nocaute: boneco de pano');
    GAME.run(60); shot('caído');
  `,
  // sequências de uma classe (cordas:ninja): etapa 2 e três momentos do combo fluido de cada direção
  cordas: (cls = 'ninja', alvo = 'monk') => `
    const HOME = { ice: 'temple', storm: 'storm', reaper: 'lava', lava: 'lava', ninja: 'storm', monk: 'temple', wind: 'temple', exorcist: 'temple', infernal: 'lava' };
    const C = CHARS['${cls}'];
    const SETA = { F: '→', D: '↓', U: '↑', B: '←' };
    for (const first of ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB']) {
      GAME.reset('${cls}', '${alvo}', HOME['${cls}']);
      const [A, B] = GAME.G.M.fighters; A.x = -50; B.x = 50; A.face = 1; B.face = -1; GAME.run(2); HUD.ann.length = 0;
      const bit = first[0] === 'L' ? IN.LIGHT : IN.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
      const label = (d ? SETA[d] + ' ' : '') + (first[0] === 'L' ? 'leve' : 'chute');
      let shots = 0, last = null, t0 = 0;
      for (let i = 0; i < 220 && shots < 4; i++) {
        const fwd = B.x >= A.x ? IN.RIGHT : IN.LEFT, back = fwd === IN.RIGHT ? IN.LEFT : IN.RIGHT;
        const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? IN.UP : d === 'D' ? IN.DOWN : 0;
        GAME.run(1, dir | (i % 3 === 0 && i < 150 ? bit : 0));
        if (A.mv !== last) { last = A.mv; t0 = i; }
        const k = i - t0, mv = A.mv && C.moves[A.mv];
        if (!mv) continue;
        if (A.mv === STRING_NEXT[first] && k === 5) { shot(label + ' ×2: ' + mv.name); shots++; }
        if (A.mv === STRING_FIN[first] && [5, Math.round(mv.total * 0.4), Math.round(mv.total * 0.7)].includes(k)) { shot(label + ' ×3: ' + mv.name + ' (' + k + ')'); shots++; }
      }
      if (!shots) shot(label + ': sequência não saiu');
    }
  `,
  movimento: `
    GAME.reset('ice', 'storm', 'temple');
    GAME.run(40); shot('parados (respiração)');
    GAME.run(14, IN.RIGHT, IN.RIGHT); shot('andando');
    GAME.run(2, IN.UP, 0); GAME.run(10); shot('pulo');
    GAME.run(6, IN.UP); GAME.run(10); shot('pulo duplo (mortal)');
    GAME.run(40);
    GAME.run(2, IN.RIGHT); GAME.run(2); GAME.run(2, IN.RIGHT); GAME.run(5, IN.RIGHT); shot('dash com afterimage');
    GAME.run(14, IN.RIGHT); shot('correndo');
    GAME.run(3, 0, IN.LEFT); GAME.run(2); GAME.run(2, 0, IN.LEFT); GAME.run(6); shot('dash para trás (P2)');
    GAME.run(30);
    GAME.run(2, IN.UP | IN.RIGHT, IN.UP | IN.LEFT); GAME.run(16); shot('os dois no ar');
  `,
  // último quadro de supremos (CINE.*): onde o rival termina em relação ao atacante
  // uso: cinefim:koi.X.ko,ice.X,gate.X.s1  (lutador.golpe[.ko][.s1]; o rival é o monk)
  cinefim: (lista = 'ice.X,gate.X') => `
    for (const caso of '${lista}'.split(',')) {
      const [ch, mid, ...fl] = caso.split('.');
      const ko = fl.includes('ko'), s1 = fl.includes('s1');
      GAME.reset(s1 ? 'monk' : ch, s1 ? ch : 'monk', 'temple');
      const M = GAME.G.M, A = M.fighters[s1 ? 1 : 0], D = M.fighters[s1 ? 0 : 1];
      A.x = s1 ? 45 : -45; D.x = -A.x; A.face = s1 ? -1 : 1; D.face = -A.face;
      D.hp = D.hpMax = 9000; A.meter = 100; GAME.run(2); HUD.ann.length = 0;
      startMove(M, A, mid, 0);
      let k = 0; while (!M.cine && k++ < 400) GAME.run(1);
      if (!M.cine) { shot(caso + ' SEM CINE'); continue; }
      if (ko) D.hp = 2;
      const id = M.cine.id, len = CINE[id].len;
      while (M.cine && M.cine.f < len - 1) GAME.run(1);
      GAME.run(1);
      shot(id + (ko ? ' KO' : '') + (s1 ? ' s1' : '') + ' fim: dist ' + Math.round(Math.abs(D.x - A.x)));
    }
  `,
};
