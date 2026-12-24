// Lina — o supremo Correio das Nuvens (cinemática, poses e câmera) e o cadastro em CHAR_DEFS.
// A joelhada (lina-special.js, golpe X) solta um envelope de lacre vermelho; confirmada, Lina sobe por baixo de três
// pipas gigantes e toca cada uma com um pé (cada pipa mergulha a rabiola sobre o rival), volta em diagonal junto da
// carta, fecha o envelope contra o chão com o rival dentro e carimba a cena com um losango. As pipas, o envelope e o
// carimbo são só da cinemática: eventos `cinefx` desenhados em fx/lina-cine.js, nenhuma entidade persiste.
// Dano: 30 da joelhada + 36 + 38 + 40 das pipas + 44 da diagonal + 78 do carimbo = 266.
'use strict';

const LNA_X_LEN = 214, LNA_X_FINAL = 176;
// [quadro, dano] dos três toques nas pipas e da volta em diagonal
const LNA_X_KITES = [[46, 36], [72, 38], [98, 40]];
const LNA_X_DIAG = [132, 44];
const LNA_X_FINAL_DMG = 78;
const LNA_X_TOTAL = LNA_X_OPEN + LNA_X_KITES.reduce((s, e) => s + e[1], 0) + LNA_X_DIAG[1] + LNA_X_FINAL_DMG;

Object.assign(LNA_DEF.poses, lnaPoses({
  // sobe: os braços para trás como asas, os joelhos recolhidos
  lnaXRise: { hip: [0, -92], ln: -10, hd: -14, hF: [-20, -10], hB: [-36, 6], fF: [18, -46], fB: [-16, -30] },
  // o toque na pipa: o pé da frente sobe reto acima da cabeça
  lnaXTapW: { hip: [0, -90], ln: 10, hd: -12, hF: [24, -20], hB: [-30, -6], fF: [22, -60], fB: [-18, -22] },
  lnaXTap: { hip: [0, -90], ln: -22, hd: -20, hF: [30, -2], hB: [-38, 10], fF: [26, -170], fB: [-22, -14] },
  // a volta em diagonal com a carta estendida na mão da frente
  lnaXDiag: { hip: [0, -86], ln: 44, hd: -20, hF: [60, 22], hB: [-34, -20], fF: [-30, -56], fB: [-46, -36] },
  // fecha o envelope contra o chão: agachada, as duas palmas descem juntas
  lnaXCloseW: { hip: [0, -70], ln: 10, hd: 4, hF: [30, -50], hB: [18, -52], fF: [32, 0], fB: [-36, 0] },
  lnaXClose: { hip: [4, -40], ln: 40, hd: 10, hF: [56, 36], hB: [44, 38], fF: [36, 0], fB: [-36, 0] },
  // o carimbo: a palma da frente bate o losango, a de trás segura o envelope
  lnaXStampW: { hip: [-2, -66], ln: 6, hd: 0, hF: [10, -60], hB: [40, 30], fF: [32, 0], fB: [-38, 0] },
  lnaXStamp: { hip: [8, -44], ln: 36, hd: 6, hF: [62, 40], hB: [36, 36], fF: [40, 0], fB: [-36, 0] },
  // a entrega: de pé, a carta erguida ao lado do rosto
  lnaXDeliver: { hip: [0, -80], ln: -2, hd: -8, hF: [22, -46], hB: [10, 16], fF: [22, 0], fB: [-24, 0] },
}));

LNA_DEF.anims['cine.lnaNuvens'] = {
  k: [
    [0, { p: 'lnaXKnee', gh: 0.6 }], [8, { p: 'lnaXRise', gh: 0.4 }, 'o'], [24, { p: 'lnaXRise', gh: 0.1 }, 'sine'],
    // um toque em cada pipa
    ...LNA_X_KITES.flatMap(([f]) => [[f - 8, { p: 'lnaXTapW', gh: 0.2 }, 'o'], [f, { p: 'lnaXTap', gh: 0.9 }, 'snap'], [f + 8, { p: 'lnaXRise', gh: 0.2 }, 'o']]),
    [LNA_X_DIAG[0] - 18, { p: 'lnaXRise', hd: -20 }, 'sine'], [LNA_X_DIAG[0] - 10, { p: 'lnaXDiag', gh: 1 }, 'snap'], [LNA_X_DIAG[0] + 4, { p: 'lnaXDiag', gh: 0.6 }],
    [148, { p: 'lnaXCloseW', gh: 0.3 }, 'o'], [156, { p: 'lnaXClose', gh: 0.8, sq: 0.92 }, 'snap'], [162, { p: 'lnaXClose', sq: 1 }, 'o'],
    [LNA_X_FINAL - 8, { p: 'lnaXStampW', gh: 0.3 }, 'o'], [LNA_X_FINAL, { p: 'lnaXStamp', gh: 1, sq: 0.94 }, 'snap'], [LNA_X_FINAL + 6, { p: 'lnaXStamp', sq: 1 }],
    [196, { p: 'lnaXDeliver', gh: 0 }, 'sine'], [LNA_X_LEN, 'lnaXDeliver', 'sine'],
  ],
  blend: 2,
};

CINE.lnaNuvens = {
  len: LNA_X_LEN, aAnim: 'cine.lnaNuvens',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [44, 'cineHitLoop'], [LNA_X_DIAG[0], 'airHit'], [150, 'cineHitLoop'], [LNA_X_FINAL - 6, 'cineHit']],
  setup(M, A, D) {
    lnaInit(M, A);
    // a travessia vai 200 u para a frente e 190 para trás do rival (o fecho e o carimbo ficam do lado de fora do
    // envelope e do losango, sem cobrir Lina): o centro fica dentro da arena nos dois cantos. Os 6 primeiros quadros
    // seguram Lina no lugar da joelhada (a câmera mira à frente 6 quadros: assim o primeiro alvo é ela, não o meio do
    // caminho)
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const lo = -lim + (f > 0 ? 200 : 210), hi = lim - (f > 0 ? 210 : 200), cx = clamp(D.x, lo, hi);
    emit(M, 'lnaXSetup', A, { target: D.slot, cx, side: f });
    return {
      a: [[0, A.x, A.y], [6, A.x, A.y], [20, cx - f * 110, -200, 'o'], [LNA_X_KITES[0][0], cx - f * 40, -250, 'sine'], [LNA_X_KITES[1][0], cx + f * 70, -292, 'sine'],
        [LNA_X_KITES[2][0], cx + f * 160, -262, 'sine'], [114, cx + f * 200, -340, 'o'], [LNA_X_DIAG[0], cx - f * 20, -96, 'i2'],
        [150, cx - f * 190, 0, 'o'], [LNA_X_FINAL - 8, cx - f * 182, 0, 'sine'], [LNA_X_FINAL, cx - f * 170, 0, 'snap'], [LNA_X_LEN, cx - f * 180, 0, 'sine']],
      v: [[0, D.x, D.y], [24, cx, -130, 'o'],
        ...LNA_X_KITES.map(([g], k) => [g + 2, cx + f * (8 + k * 8), -136 - k * 8, 'o']),
        [LNA_X_DIAG[0] - 2, cx + f * 20, -150, 'sine'], [LNA_X_DIAG[0] + 6, cx + f * 26, -70, 'o'], [156, cx, 0, 'i2'], [LNA_X_FINAL - 1, cx, 0]],
    };
  },
  events: [
    [0, 'lnaXEnvelope'], [10, 'lnaXKites'],
    ...LNA_X_KITES.map(([f], k) => [f, 'lnaXTap', { k }]),
    ...LNA_X_KITES.map(([f, dmg]) => [f + 2, 'dmg', { dmg, fx: 'lnaGlide', sfx: 'lnaKiteTap', big: 0 }]),
    [LNA_X_DIAG[0] - 10, 'lnaXDiag'],
    [LNA_X_DIAG[0], 'dmg', { dmg: LNA_X_DIAG[1], fx: 'lnaLetter', sfx: 'lnaLetterBlast', big: 1 }],
    [150, 'lnaXClose'], [LNA_X_FINAL - 4, 'lnaXStampUp'],
  ],
  final: { f: LNA_X_FINAL, hit: { dmg: LNA_X_FINAL_DMG, stun: 44, kb: [760, -520], akb: [760, -560], wb: true, stop: 20, h: 'high', fx: 'lnaXFinal', sfx: 'lnaXFinal', big: 2 } },
  // no quadro 0 (o hitstop da joelhada) a câmera fica em Lina, abrindo (0,8): a posição chega antes do zoom, e um alvo
  // no meio do caminho deixava Lina na borda do retrato, no canto. Nas pipas a câmera segue Lina no alto (o plano
  // conjunto deixava as pipas fora pelo topo em retrato); no fecho e no carimbo, o plano conjunto (Lina e o rival lado a lado), aberto o bastante para o envelope (meia largura 150, a
  // 95 u do centro) caber no retrato (meia largura ~220/zoom)
  cam: [[0, 'attacker', 0.8], [20, 'mid', 0.72], [40, 'attacker', 0.62], [116, 'attacker', 0.62], [LNA_X_DIAG[0] - 2, 'victim', 0.85],
    [150, 'mid', 0.85], [LNA_X_FINAL, 'mid', 0.9], [190, 'attacker', 1.0], [LNA_X_LEN, 'attacker', 1.0]],
};

CHAR_DEFS.lina = LNA_DEF;
