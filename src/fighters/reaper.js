// Ceifador de Sangue (MOTOR 4.5) — um ceifeiro de campo, não um feiticeiro. A foice é a ferramenta e a veia é o cabo
// dela: ele passa a palma no gume e o próprio sangue vira lâmina. Fora do corpo, o sangue é alcance, munição e vida em
// risco; só volta para dentro quando ele COLHE.
// Silhueta: o crescente da lâmina acima da cabeça, o capuz pontudo caído para a frente e a barra do manto em farrapos
// sem pés (ele não pisa: o desenho boia um palmo, draw-reaper-motion.js; só pisa para cortar). Máscara de osso lisa,
// mãos enfaixadas em linho cru, cinto de corda de palha com três espigas secas e a pedra de amolar.
// Mecânica (moves/reaper.js): SANGUE NO GUME — o sangue dele só entra e sai pela foice. Desenho em draw-reaper.js e
// draw-reaper-rig.js; perfil de movimento em draw-reaper-motion.js; efeitos em fx/reaper*.js; sons em sfx-reaper.js.
//
// Convenção da foice (rig `scythe`, cabo de 168): `sa` é o ângulo do cabo (0 frente, −90 cima, 90 baixo, 180 trás), `sg`
// a distância do conto à mão da frente, `sb` a da mão de trás (−1 = solta). A lâmina sai da ponta perpendicular ao
// cabo; `aux` 1 a vira para o outro lado. A junta `blade` do motor (60 da ponta) é onde a caixa de corte termina.
// CORPO E CAIXA (ele é rival padrão de muitos testes alheios): `stats`, `rig` e a `ready` (quadril, tronco, cabeça e
// pés) são os de antes, ao pé da letra; mudam só as mãos e a foice.
'use strict';

const CEF_ARM_MAX = 63, CEF_LEG_MAX = 89;
// toda pose declara a foice, o giro, o brilho e a torção: senão o ajuste de uma chave vaza para as seguintes. A mão de
// trás fica solta (sb −1) a não ser que a pose diga onde ela pega no cabo
const CEF_POSE0 = { spear: 1, sb: -1, aux: 0, rot: 0, glow: 0, zap: 0, gh: 0, sq: 1, turn: 0 };
// membros no alcance: membro 100% esticado gira no corpo em cadeia nas pausas longas
function cefPoses(lib) {
  const out = {};
  for (const k in lib) {
    const q = Object.assign({}, CEF_POSE0, lib[k]);
    for (const h of ['hF', 'hB']) {
      if (!q[h]) continue;
      const d = Math.hypot(q[h][0], q[h][1]);
      if (d > CEF_ARM_MAX) q[h] = [q[h][0] / d * CEF_ARM_MAX, q[h][1] / d * CEF_ARM_MAX];
    }
    if (q.hip) {
      for (const f of ['fF', 'fB']) {
        if (!q[f]) continue;
        const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
        if (d > CEF_LEG_MAX) q[f] = [q.hip[0] + dx / d * CEF_LEG_MAX, q.hip[1] + dy / d * CEF_LEG_MAX];
      }
    }
    out[k] = q;
  }
  return out;
}

const CEF_DEF = {
  id: 'reaper',
  name: 'Ceifador de Sangue',
  short: 'CEIFADOR',
  glyph: '血',
  engine: 4.5,
  desc: 'O sangue dele só entra e sai pela foice. ↓ + especial abre a veia no gume: paga vida e a lâmina cresce em sangue. Molhada, ela alcança mais e bebe a cada corte. ← + especial colhe: tudo o que está no gume volta para as veias. Apanhou ou foi bloqueado, derramou; sangue no gume não conta como vida no relógio.',
  stats: {
    hp: 1000, walkF: 272, walkB: 226, run: 690,
    dashV: 1100, dashF: 16, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1350, jump2V: 1150, jumpX: 340, airAccel: 2530, airMax: 375, jumpPre: 4,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1060, airDashF: 14, airDashInv: [1, 6], wallJumpX: 650,
  },
  rig: { scale: 1.04, lw: 14, tw: 15, hr: 21, weapon: 'scythe', spearLen: 168 },
  look: {
    accent: '#c8102e', ghost: '#ff4a62', tint: '#7a0a18', glowRGB: '255,46,72',
    pumpArms: false,
    // o rastro genérico fica discreto: o leque grande é a própria lâmina (fx/reaper.js)
    smear: 0.4, smearRGB: '190,14,36',
    // manto longo de farrapos com forro rubro, a sobrecapa curta dos ombros e a saia longa que cobre os pés
    cloth: [
      { type: 'cape', cef: 'manto', cols: 6, rows: 12, w: 58, len: 150, color: '#2a070f', edge: '#0b0205', line: 'rgba(0,0,0,0.5)', sheen: 'rgba(160,30,50,0.22)', tatter: 0.95, wind: 300, lift: 0.55, flare: 0.9, grav: 1500, layer: 'back', seed: 7 },
      { type: 'cape', cef: 'sobrecapa', cols: 5, rows: 5, w: 52, len: 54, color: '#33091a', edge: '#0b0205', line: 'rgba(0,0,0,0.4)', sheen: 'rgba(181,18,46,0.3)', tatter: 0.8, wind: 220, lift: 0.4, flare: 0.6, grav: 1400, layer: 'back', back: 3, seed: 13 },
      // a saia: tira pendurada da linha do quadril (sem a colisão do tronco, que dobrava as colunas do meio para cima),
      // larga, longa e de farrapo menor (0,5): cobre as pernas e os pés que boiam juntos sob ela (draw-reaper-motion.js)
      { type: 'strip', cef: 'saia', bone: ['hip', 'neck'], at: 0.02, cols: 5, rows: 7, w: 130, len: 125, color: '#22060c', edge: '#0b0205', line: 'rgba(0,0,0,0.45)', tatter: 0.5, wind: 0, lift: 0, flare: 0.9, grav: 3600, seed: 41 },
    ],
  },
  poses: cefPoses({
    // ---- guarda ----
    // curvado, cabeça baixa sob o capuz; a foice de pé numa mão, a lâmina pendendo sobre a cabeça como anzol; a mão de
    // trás pende enfaixada. Quadril, tronco, cabeça e pés são os de antes (a caixa de pé sai só daqui)
    ready: { hip: [-10, -74], ln: 16, hd: 16, hF: [22, 0], hB: [-4, 40], fF: [36, 0], fB: [-40, 0], sa: -96, sg: 96 },
    // defesa: o cabo atravessado na frente do corpo, as duas mãos nele
    guard: { hip: [-12, -72], ln: 6, hd: 12, hF: [34, -24], hB: [12, 18], fF: [34, 0], fB: [-42, 0], sa: -62, sg: 110, sb: 44 },
    // correndo: tronco muito inclinado, a foice horizontal atrás na altura do ombro, a lâmina para baixo
    // (sa −180 e não 180: a mistura de parado, andar e correr interpola o ângulo em linha reta a partir do −96 da guarda)
    run: { hip: [14, -70], ln: 40, hd: -18, hF: [-16, 4], hB: [28, 24], fF: [30, 0], fB: [-30, 0], sa: -180, sg: 24, aux: 1 },
    // ---- poses assinatura ----
    // alerta: ergue a cabeça (os pontos rubros aparecem) e a lâmina desce deitada à altura da garganta do rival
    cefAlert: { hip: [-14, -72], ln: 8, hd: -8, hF: [40, -6], hB: [-2, 38], fF: [38, 0], fB: [-44, -6], sa: -58, sg: 84 },
    // abrir a veia: a palma de trás corre o gume, a lâmina baixa na frente do peito
    cefVeia: { hip: [-6, -72], ln: 14, hd: 14, hF: [20, -26], hB: [44, -36], fF: [36, 0], fB: [-40, 0], sa: -94, sg: 146, glow: 1 },
    // colher: a lâmina passou por trás do ombro do rival e volta para o ombro dele
    cefColher: { hip: [-16, -70], ln: -12, hd: 2, hF: [-18, -40], hB: [-36, -10], sb: 54, fF: [40, 0], fB: [-46, 0], sa: -150, sg: 74 },
    // ---- ar ----
    // subindo: o manto fechado, a foice atravessada nas costas, joelhos soltos
    cefRise: { hip: [0, -92], ln: 6, hd: 6, hF: [-6, 30], hB: [-26, 26], fF: [14, -34], fB: [-12, -18], sa: -128, sg: 46 },
    // ápice: o cabo deitado nos ombros como canga, os dois pulsos pendurados nele, pernas frouxas
    cefApex: { hip: [0, -90], ln: 12, hd: 18, hF: [30, -2], hB: [-26, -4], sb: 30, fF: [8, -22], fB: [-14, -12], sa: 2, sg: 104 },
    // caindo: pendurado na própria foice, as duas mãos altas no cabo, corpo reto, cabeça caída, a lâmina acima
    cefFall: { hip: [0, -92], ln: 2, hd: 26, hF: [10, -58], hB: [-4, -54], sb: 6, fF: [4, -4], fB: [-6, -2], sa: -88, sg: 24 },
    // freada: joga a foice para trás e o peso dela o segura no ar
    cefBrake: { hip: [-8, -78], ln: -16, hd: 6, hF: [-22, 10], hB: [20, 24], fF: [34, -8], fB: [-30, -4], sa: -200, sg: 40, aux: 1 },
    // ---- locomoção ----
    cefAgacha: { hip: [-6, -56], ln: 24, hd: 14, hF: [26, 10], hB: [-8, 34], fF: [36, 0], fB: [-36, 0], sa: -94, sg: 86 },
    cefPouso: { hip: [-4, -54], ln: 26, hd: 12, hF: [30, 16], hB: [-10, 36], fF: [38, 0], fB: [-40, 0], sa: -86, sg: 70 },
    cefTuck: { hip: [0, -88], ln: 30, hd: 16, hF: [24, 14], hB: [10, 24], sb: 70, fF: [26, -46], fB: [4, -40], sa: -40, sg: 70 },
    cefDash: { hip: [16, -62], ln: 40, hd: -14, hF: [-14, 6], hB: [30, 20], fF: [52, -4], fB: [-48, -8], sa: -182, sg: 26, aux: 1 },
    cefRecuo: { hip: [-14, -84], ln: -18, hd: 6, hF: [36, -6], hB: [-6, 34], fF: [30, -16], fB: [-30, -26], sa: -60, sg: 100 },
    cefArDash: { hip: [0, -88], ln: 44, hd: -20, hF: [-12, 4], hB: [30, 14], fF: [-20, -36], fB: [-44, -24], sa: -184, sg: 26, aux: 1 },
    // na parede: a lâmina fisgada na parede atrás e acima, ele pendurado no cabo
    cefParede: { hip: [-14, -74], ln: -6, hd: 10, hF: [-20, -46], hB: [-30, -30], sb: 20, fF: [12, -34], fB: [-34, -8], sa: -120, sg: 30, aux: 1 },
    cefParedeSai: { hip: [8, -86], ln: 28, hd: -10, hF: [30, 0], hB: [-30, 10], fF: [16, -44], fB: [-44, -10], sa: -60, sg: 80 },
    cefRola: { hip: [0, -86], ln: 30, hd: 14, hF: [24, 22], hB: [12, 30], fF: [26, -48], fB: [4, -40], sa: -20, sg: 84, aux: 1 },
    // ---- apanhando: a foice acompanha (sobe no golpe alto, pende no médio, é muleta no tonto e no levantar) ----
    cefHitAlto: { hip: [-16, -80], ln: -26, hd: -24, hF: [24, -20], hB: [-30, 10], fF: [28, 0], fB: [-40, 0], sa: -118, sg: 100 },
    cefHitMeio: { hip: [2, -76], ln: 34, hd: 24, hF: [26, 34], hB: [-6, 40], fF: [26, 0], fB: [-32, 0], sa: -70, sg: 70 },
    cefHitBaixo: { hip: [-8, -62], ln: 30, hd: 20, hF: [30, 30], hB: [0, 44], fF: [32, 0], fB: [-28, 0], sa: -76, sg: 60 },
    cefVoa: { hip: [0, -88], ln: -30, hd: -24, hF: [40, -40], hB: [16, -50], fF: [34, -24], fB: [12, -44], sa: -150, sg: 70 },
    cefDeitado: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -20], hB: [-24, 4], fF: [70, -10], fB: [52, -24], sa: -6, sg: 110, aux: 1 },
    cefAjoelha: { hip: [-4, -46], ln: 20, hd: 6, hF: [36, -10], hB: [16, 26], fF: [30, 0], fB: [-36, 0], sa: -90, sg: 100 },
    cefCambaleia: { hip: [-14, -80], ln: -20, hd: -12, hF: [-4, 10], hB: [-40, -6], fF: [20, 0], fB: [-36, 0], sa: -140, sg: 90 },
    // tonto e EXANGUE: o peso apoiado no cabo
    cefTonto: { hip: [-2, -78], ln: 10, hd: 26, hF: [30, 0], hB: [18, 30], sb: 50, fF: [18, 0], fB: [-22, 0], sa: -84, sg: 120 },
    // ---- cenas ----
    // entrada: pendurado no cabo fincado (desenhado pelo aparelho), braços abertos, espantalho numa seara seca
    cefEspantalhoEu: { hip: [-4, -98], ln: 2, hd: 36, hF: [50, -4], hB: [-50, -4], fF: [4, -10], fB: [-6, -10], spear: 0 },
    cefDesce: { hip: [-6, -60], ln: 24, hd: 20, hF: [30, 20], hB: [-20, 30], fF: [34, 0], fB: [-36, 0], spear: 0 },
    cefArranca: { hip: [4, -80], ln: 10, hd: -4, hF: [40, -30], hB: [-20, 30], fF: [30, 0], fB: [-30, 0], sa: -90, sg: 120 },
    // vitória: a passada baixa, o cabo nos ombros em canga e a palma aberta que recebe a gota
    cefPassadaW: { hip: [-18, -66], ln: -10, hd: 10, hF: [-20, -36], hB: [-34, -14], sb: 60, fF: [40, 0], fB: [-48, 0], sa: -160, sg: 70 },
    cefPassada: { hip: [16, -54], ln: 30, hd: 6, hF: [56, 18], hB: [30, 30], sb: 70, fF: [64, 0], fB: [-46, 0], sa: 72, sg: 96, aux: 1 },
    cefCanga: { hip: [-2, -84], ln: 4, hd: 6, hF: [30, -6], hB: [-28, -4], sb: 28, fF: [20, 0], fB: [-24, 0], sa: 0, sg: 104 },
    cefPalma: { hip: [-2, -84], ln: 4, hd: 14, hF: [30, -6], hB: [34, 20], fF: [20, 0], fB: [-24, 0], sa: 0, sg: 104 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'cefAgacha', 'o']], blend: 2 },
    jump: { k: [[0, 'cefAgacha'], [4, 'cefRise', 'o'], [20, 'cefRise', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'cefAgacha'], [4, { p: 'cefRise', ln: -10 }, 'o'], [20, { p: 'cefRise', ln: -6 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'cefApex'], [12, 'cefFall', 'sine']], blend: 5 },
    // segundo pulo: a foice desce num remo inteiro e o corpo sobe atrás do peso dela
    jump2: { k: [[0, { p: 'cefTuck', sa: -90 }], [6, { p: 'cefTuck', sa: 30 }, 'i2'], [12, { p: 'cefTuck', sa: 170, hF: [-10, 30] }, 'l'], [20, { p: 'cefFall', sa: 268 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'cefTuck', sa: -90 }], [6, { p: 'cefTuck', sa: -210, ln: -10 }, 'i2'], [12, { p: 'cefTuck', sa: -350 }, 'l'], [20, { p: 'cefFall', sa: -448 }, 'sine']], blend: 1 },
    // pouso: ele pisa um instante (agacha) e volta a boiar
    land: { k: [[0, { p: 'cefPouso', sq: 0.9 }], [3, { p: 'cefPouso', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'cefDash', gh: 0.5 }, 'o'], [11, { p: 'cefDash', gh: 0.3, hip: [20, -60] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'cefRecuo', gh: 0.6 }, 'o'], [12, { p: 'cefRecuo', gh: 0.3, sa: -66 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'cefArDash', gh: 0.9 }], [3, { p: 'cefArDash', gh: 0.9, ln: 50 }, 'o'], [10, { p: 'cefArDash', gh: 0.4 }], [14, { p: 'cefFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'cefRecuo', gh: 0.8 }], [3, { p: 'cefRecuo', gh: 0.8, ln: -26 }, 'o'], [10, { p: 'cefRecuo', gh: 0.4 }], [14, { p: 'cefFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'cefParede', sq: 0.94 }], [4, { p: 'cefParede', sq: 1 }, 'o'], [30, { p: 'cefParede', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'cefParede'], [3, 'cefParedeSai', 'snap'], [8, { p: 'cefRola', rot: -140 }, 'o'], [14, { p: 'cefRola', rot: -330 }], [20, { p: 'cefFall', rot: -360 }, 'sine']], blend: 1 },
    // freada (12 quadros): a foice vai para trás e o peso dela segura o corpo, que passa um palmo e volta
    brake: { k: [[0, { p: 'run', ln: 20 }], [4, { p: 'cefBrake', hip: [-2, -78] }, 'o'], [8, { p: 'cefBrake', hip: [-12, -76], ln: -10 }, 'sine'], [12, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-22, -66], ln: -10, hd: 16, sa: -70 }], [3, { p: 'guard', hip: [-18, -68], sa: -66 }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 8, hip: [4, -72], sa: -50 }], [3, { p: 'cefAlert', ln: 12, hip: [6, -72] }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'cefHitAlto', ln: -14, hd: -8 }], [4, { p: 'cefHitAlto', ln: -32, hd: -28 }, 'o'], [9, 'cefHitAlto'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'cefHitMeio', ln: 22 }], [4, { p: 'cefHitMeio', ln: 42, hd: 30 }, 'o'], [9, 'cefHitMeio'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'cefHitBaixo'], [4, { p: 'cefHitBaixo', hip: [-8, -54], ln: 38 }, 'o'], [9, 'cefHitBaixo'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'cefVoa', ln: -12 }], [6, 'cefVoa', 'o'], [26, { p: 'cefVoa', rot: -55, sa: -200 }], [60, { p: 'cefVoa', rot: -110, sa: -250 }]], blend: 1 },
    airHit: { k: [[0, { p: 'cefVoa', ln: -44, hd: -30 }], [5, 'cefVoa', 'o'], [24, { p: 'cefVoa', rot: -40, sa: -190 }], [60, { p: 'cefVoa', rot: -90, sa: -230 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'cefHitMeio', sq: 0.9, ln: 50 }], [4, { p: 'cefVoa', rot: 20 }, 'o'], [30, { p: 'cefVoa', rot: -60 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'cefDeitado', sq: 0.82 }], [4, { p: 'cefDeitado', sq: 1.04 }, 'o'], [9, 'cefDeitado', 'sine']], blend: 2 },
    getup: { k: [[0, 'cefDeitado'], [7, { p: 'cefAjoelha', ln: 30 }, 'o'], [15, 'cefAjoelha'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'cefRola', rot: 0 }], [14, { p: 'cefRola', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'cefRola', rot: 0 }], [14, { p: 'cefRola', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'cefRola', rot: 0 }], [12, { p: 'cefRola', rot: -360 }, 'o2'], [20, { p: 'cefFall', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'cefTonto'], [22, { p: 'cefTonto', ln: 2, hd: 34, hip: [-6, -76] }], [44, 'cefTonto']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'cefCambaleia', ln: -10 }], [5, { p: 'cefCambaleia', ln: -30, hd: -20 }, 'o'], [24, 'cefCambaleia'], [34, 'ready', 'sine']], blend: 1 },
    ko: { k: [[0, { p: 'cefVoa', ln: -20 }], [5, 'cefVoa', 'o'], [30, { p: 'cefVoa', rot: -60, sa: -200 }], [70, { p: 'cefVoa', rot: -120, sa: -250 }]], blend: 1 },
    koDown: { k: [[0, { p: 'cefDeitado', sq: 0.8 }], [5, { p: 'cefDeitado', sq: 1.05 }, 'o'], [12, 'cefDeitado', 'sine'], [80, { p: 'cefDeitado', hd: -12 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'cefTonto', ln: 22, hd: 34 }, 'sine']], blend: 4 },
    // ---- gestos soltos (camada aditiva sobre a guarda; o ângulo da foice entra pelo hooks.pre do perfil) ----
    // a pedra de amolar no gume, três vezes, de baixo para a ponta
    'fid.cefAmolar': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [26, -20], hd: 8 }, 'o'], [18, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [50, -36], hd: 8 }, 'snap'],
        [24, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [30, -24], hd: 8 }, 'o'], [30, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [52, -36], hd: 8 }, 'snap'],
        [36, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [30, -24], hd: 8 }, 'o'], [42, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [54, -36], hd: 6 }, 'snap'], [62, 'ready', 'sine']],
      blend: 3,
    },
    // o polegar corre o fio e esfrega a gota na máscara
    'fid.cefProvar': {
      k: [[0, 'ready'], [12, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [36, -30], hd: 4 }, 'o'], [26, { p: 'ready', hF: [18, -30], sa: -90, sg: 150, hB: [54, -34], hd: 2 }, 'sine'],
        [38, { p: 'ready', hB: [14, -42], hd: -4 }, 'o'], [52, { p: 'ready', hB: [10, -44], hd: -8 }, 'sine'], [70, 'ready', 'sine']],
      blend: 3,
    },
    // a cabeça cai de lado, estala e volta
    'fid.cefPescoco': { k: [[0, 'ready'], [14, { p: 'ready', hd: 44, ln: 18 }, 'sine'], [26, { p: 'ready', hd: 52, ln: 20 }, 'sine'], [29, { p: 'ready', hd: 4 }, 'snap'], [44, 'ready', 'sine']], blend: 3 },
    // solta uma espiga do cinto e ela vira pó na mão aberta
    'fid.cefEspiga': {
      k: [[0, 'ready'], [12, { p: 'ready', hB: [10, 48], hd: 26 }, 'o'], [22, { p: 'ready', hB: [30, 22], hd: 22 }, 'o'], [40, { p: 'ready', hB: [34, 20], hd: 24 }, 'sine'], [58, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: pendurado no cabo fincado, braços abertos; a cabeça ergue, ele se desprende, arranca a foice e a seara
    // vira pó (o cabo fincado e a seara são do aparelho e dos efeitos)
    intro: {
      k: [
        [0, { p: 'cefEspantalhoEu', vis: 0.2 }], [22, { p: 'cefEspantalhoEu', vis: 1 }, 'sine'], [56, { p: 'cefEspantalhoEu', hd: 30 }, 'sine'], [70, { p: 'cefEspantalhoEu', hd: -4 }, 'o'],
        [80, { p: 'cefEspantalhoEu', hd: -6, hF: [40, -20], hB: [-40, -20] }, 'sine'], [88, 'cefDesce', 'i2'], [98, { p: 'cefDesce', hF: [44, -30] }, 'o'],
        [100, { p: 'cefArranca', spear: 1 }], [112, { p: 'cefArranca', hip: [2, -84], sa: -92 }, 'o'], [124, 'cefAlert', 'o'], [142, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: uma passada baixa de ceifa, o cabo vai para os ombros em canga e a gota sobe de volta para a palma aberta
    victory: {
      k: [[0, 'ready'], [12, 'cefPassadaW', 'o'], [20, { p: 'cefPassada', gh: 0.5 }, 'snap'], [30, { p: 'cefPassada', gh: 0 }], [46, 'cefCanga', 'o'], [70, { p: 'cefCanga', hd: 10 }, 'sine'],
        [84, 'cefPalma', 'o'], [120, { p: 'cefPalma', hd: 20 }, 'sine'], [150, { p: 'cefPalma', hd: 12 }, 'sine']],
      blend: 3,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Espantalho: deitado no cabo, de costas, braços abertos (14 quadros)
  cefEspantalho: {
    k: [[0, { p: 'lie', hip: [0, -40], ln: -84, hd: -14, hF: [12, -58], hB: [-34, -46], fF: [64, -30], fB: [48, -44] }], [7, { p: 'lie', hip: [0, -44], ln: -88, hd: -22, hF: [16, -62], hB: [-38, -50], fF: [68, -26], fB: [52, -40] }, 'sine'],
      [14, { p: 'lie', hip: [0, -40], ln: -84, hd: -14, hF: [12, -58], hB: [-34, -46], fF: [64, -30], fB: [48, -44] }, 'sine']],
    blend: 2, hold: 14,
  },
  // Joeira: de costas no ar, sacudido como grão na peneira
  cefJoeira: {
    k: [[0, { p: 'hit', turn: 1, ln: -40, hd: -24, hF: [30, -50], hB: [-20, -50], fF: [30, -30], fB: [-10, -40] }], [6, { p: 'hit', turn: 1, ln: -60, hd: -30, hF: [36, -56], hB: [-26, -54], fF: [40, -40], fB: [-4, -50] }, 'o'],
      [12, { p: 'hit', turn: 1, ln: -40, hd: -20, hF: [30, -50], hB: [-20, -50], fF: [30, -30], fB: [-10, -40] }, 'sine']],
    blend: 1, hold: 12,
  },
  // trazido pela lâmina: o corpo vem de frente, os braços ficam para trás
  cefTrazido: {
    k: [[0, { p: 'hitFwd', ln: 30, hd: 16, hF: [-30, 20], hB: [-44, 8] }], [5, { p: 'hitFwd', ln: 44, hd: 24, hF: [-40, 14], hB: [-50, 2] }, 'o'], [14, { p: 'hitFwd', ln: 24 }, 'sine']],
    blend: 1, hold: 10,
  },
});

// parado: a lâmina pende e balança devagar sobre a cabeça; o resto da respiração é do perfil 4.5 (quem boia)
CEF_DEF.look.idleFn = (out, t) => {
  out[PX.sa] += Math.sin(t * 0.7) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 1) * 1.4;
  out[PX.hd] += Math.sin(t * 0.5) * 1.6;
};

CHAR_DEFS.reaper = CEF_DEF;
