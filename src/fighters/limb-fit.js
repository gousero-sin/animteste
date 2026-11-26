// Ajuste de membros das poses (ppFitLimbs): nasceu no Mestre das Marionetes e é usado por vários lutadores.
// Fica num arquivo comum para não depender do arquivo de um lutador só.
'use strict';

// no motor 3.0 uma perna ou um braço totalmente esticados na pose deixam o joelho/cotovelo sem lado
// definido e o membro "gira" no corpo em cadeia: toda pose dobra um pouco os membros. Pés no chão
// abaixam o quadril; pés no ar e mãos voltam até o alcance (o IK já cortava no comprimento total,
// então os golpes perdem no máximo uns 4 de alcance)
const PP_LEG_MAX = 88, PP_ARM_MAX = 63;
function ppFitLimbs(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PP_LEG_MAX * PP_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PP_LEG_MAX) q[f] = [q.hip[0] + dx / d * PP_LEG_MAX, q.hip[1] + dy / d * PP_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PP_ARM_MAX) q[h] = [q[h][0] / d * PP_ARM_MAX, q[h][1] / d * PP_ARM_MAX];
  }
  return q;
}
