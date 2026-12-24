// Entradas direcionais e aéreas. As linhas verticais sobem pela frente do corpo, deixando
// a abertura pegar um rival de pé. Os chutes iniciais mantêm o alvo no chão para a segunda passada.
'use strict';

const WQI_FORWARD_W = wqiPose([-12, -72], -4, 7, [13, -6], [8, 24], [36, 0], [-42, 0]);
const WQI_FORWARD_H = wqiPose([20, -70], 21, -11, [60, 0], [-17, 35], [53, 0], [-46, 0], { aux: 0.65 });
const WQI_FORWARD_R = wqiPose([16, -72], 20, -9, [45, 9], [-20, 39], [52, 0], [-40, 0]);
const WQI_BACK_W = wqiPose([-20, -75], -12, 1, [15, -28], [17, 31], [35, 0], [-53, 0]);
const WQI_BACK_H = wqiPose([10, -73], 20, -10, [58, -12], [12, 35], [48, 0], [-40, 0]);
const WQI_BACK_R = wqiPose([-3, -73], 4, 3, [39, -9], [23, 31], [43, 0], [-47, 0]);
const WQI_DIAG_W = wqiPose([-8, -79], -9, 3, [12, -17], [-23, 21], [43, -31], [-35, 0]);
const WQI_DIAG_H = wqiPose([21, -75], -21, 3, [24, 10], [-35, 25], [106, -63], [-19, 0]);
const WQI_DIAG_R = wqiPose([19, -77], -22, 6, [13, 10], [-33, 33], [72, -49], [-24, 0]);
const WQI_RISE_W = wqiPose([-5, -81], 10, 3, [22, 9], [-27, 22], [37, -36], [-37, 0]);
const WQI_RISE_H = wqiPose([13, -87], -18, -7, [27, 12], [-19, 32], [83, -126], [-20, 0]);
const WQI_RISE_R = wqiPose([10, -81], -12, -4, [34, 14], [-23, 32], [72, -86], [-25, 0]);
const WQI_CEDAR_W = wqiPose([-15, -71], 15, -6, [34, 16], [-23, 18], [27, -8], [-35, -17], { turn: -0.22 });
const WQI_CEDAR_H = wqiPose([16, -77], -15, 7, [26, 17], [8, -24], [-18, 0], [96, -68]);
const WQI_CEDAR_R = wqiPose([9, -76], -4, 6, [29, 14], [3, -8], [-23, 0], [72, -43]);

Object.assign(MOVES.weiqi, {
  LF: wqiStrike('Estender a Linha', 6, 3, 11, WQI_FORWARD_W, WQI_FORWARD_H, WQI_FORWARD_R,
    { seg: WQI_ARM, dmg: 37, kb: [125, 0], stun: 23 },
    { family: 'silk', vel: [[0, 0], [2, 0], [3, 225], [7, 225], [9, 0]], cw: [6, 18] }),
  LU: wqiStrike('Primeiro Degrau', 6, 4, 12,
    wqiPose([-10, -69], 9, 5, [16, 22], [11, 27], [39, 0], [-40, 0]),
    wqiPose([16, -79], 18, -15, [56, -31], [14, 32], [43, 0], [-35, 0]),
    wqiPose([11, -81], 10, -15, [40, -46], [17, 27], [42, 0], [-33, 0]),
    { seg: WQI_ARM, pad: 27, dmg: 35, kb: [102, 0], stun: 23 }, { family: 'copper', cw: [6, 19] }),
  LD: wqiStrike('Marca na Base', 5, 3, 11,
    wqiPose([-9, -62], 14, 8, [12, 25], [-10, 37], [38, 0], [-39, 0]),
    wqiPose([16, -55], 24, -3, [61, 23], [18, 35], [50, 0], [-37, 0]),
    wqiPose([12, -56], 23, -1, [41, 38], [19, 40], [48, 0], [-39, 0]),
    { seg: WQI_ARM, dmg: 31, kb: [125, 0], stun: 22, h: 'low' }, { family: 'snow', cw: [5, 18] }),
  LB: wqiStrike('Lugar Vago', 7, 3, 12, WQI_BACK_W, WQI_BACK_H, WQI_BACK_R,
    { seg: WQI_ARM, dmg: 36, kb: [100, 0], stun: 24 }, { family: 'ivory', cw: [7, 20] }),
  KF: wqiStrike('Diagonal de Entrada', 9, 4, 14, WQI_DIAG_W, WQI_DIAG_H, WQI_DIAG_R,
    { seg: WQI_KICK, dmg: 55, kb: [190, 0], stun: 26, stop: 6, pad: 25 },
    { family: 'cedar', vel: [[0, 0], [4, 0], [6, 410], [10, 320], [13, 0]], cw: [9, 23] }),
  KU: wqiStrike('Pé na Nuvem', 8, 5, 15, WQI_RISE_W, WQI_RISE_H, WQI_RISE_R,
    { seg: WQI_KICK, dmg: 51, kb: [95, 0], stun: 25, stop: 6, pad: 30 }, { family: 'copper', cw: [8, 24] }),
  KB: wqiStrike('Borda de Trás', 9, 4, 15, WQI_CEDAR_W, WQI_CEDAR_H, WQI_CEDAR_R,
    { seg: WQI_HEEL, pad: 24, dmg: 53, kb: [172, 0], stun: 25, stop: 6 }, { family: 'cedar', cw: [9, 25] }),
  JL: wqiStrike('Grão de Neve', 4, 4, 11,
    wqiPose([0, -83], 6, 11, [12, -12], [-24, 25], [32, -36], [-23, -26], { aux: 0.8 }),
    wqiPose([10, -80], 22, -2, [57, 17], [-23, 21], [34, -26], [-22, -17], { aux: 0.2 }),
    wqiPose([6, -79], 14, 2, [46, 24], [-24, 20], [38, -17], [-24, -27]),
    { seg: WQI_ARM, dmg: 32, kb: [150, 0], akb: [180, -300], h: 'high' }, { air: true, landLag: 5 }),
  JK: wqiStrike('Sandália Solta', 6, 5, 13,
    wqiPose([-8, -86], -17, 9, [28, -5], [-31, 20], [26, -40], [-30, -47]),
    wqiPose([12, -82], -23, 16, [25, -8], [-37, 3], [96, -37], [-29, -29]),
    wqiPose([7, -85], -12, 12, [36, 6], [-37, 7], [77, -23], [-25, -28]),
    { seg: WQI_KICK, dmg: 45, kb: [315, 0], akb: [320, -330], h: 'high', stop: 6 },
    { air: true, family: 'cedar', landLag: 6 }),
  JH: wqiStrike('Arco de Laca', 8, 5, 16,
    wqiPose([-1, -84], -17, -3, [-12, -48], [-18, -31], [30, -31], [-28, -18]),
    wqiPose([18, -80], 21, 4, [55, 23], [36, 20], [46, -28], [-33, -12]),
    wqiPose([14, -78], 30, 9, [42, 41], [23, 34], [47, -18], [-34, -19]),
    { seg: WQI_PALMS, pad: 24, dmg: 62, kb: [525, -90], akb: [510, -300], h: 'high', big: 1, stop: 7 },
    { air: true, family: 'lacquer', landLag: 8 }),
  JLD: wqiStrike('Dedo no Mapa', 6, 5, 12,
    wqiPose([0, -82], 13, -5, [20, -34], [-10, 34], [26, -34], [-22, -20], { aux: 1 }),
    wqiPose([12, -76], 28, 15, [45, 41], [-30, 24], [33, -28], [-20, -19], { aux: 0.8 }),
    wqiPose([9, -75], 36, 13, [33, 50], [-34, 17], [31, -22], [-22, -25]),
    { seg: WQI_ARM, dmg: 39, kb: [235, 0], akb: [200, 190], h: 'high' }, { air: true, landLag: 6 }),
  JHD: wqiStrike('Queda da Tampa', 9, 6, 17,
    wqiPose([-7, -86], -15, -13, [15, -47], [22, -36], [29, -41], [-12, -30]),
    wqiPose([13, -75], 32, 7, [45, 43], [37, 47], [37, -29], [-24, -23], { rot: 7 }),
    wqiPose([10, -70], 38, 10, [36, 49], [25, 48], [35, -18], [-23, -20]),
    { seg: WQI_PALMS, dmg: 64, kb: [185, -320], akb: [180, 690], gb: true, h: 'high', big: 1, stop: 8 },
    { air: true, family: 'lacquer', landLag: 9 }),
  JKD: wqiStrike('Sola de Pinheiro', 7, 6, 14,
    wqiPose([-6, -89], -2, 11, [26, -13], [-23, 9], [25, -56], [-23, -27]),
    wqiPose([10, -78], -17, 22, [26, -26], [-36, 9], [78, -5], [-24, -30]),
    wqiPose([11, -71], -8, 22, [23, -18], [-31, 12], [69, 1], [-19, -17]),
    { seg: WQI_KICK, pad: 25, dmg: 50, kb: [230, 0], akb: [210, 355], h: 'high', stop: 6 },
    { air: true, family: 'snow', landLag: 7 }),
});
