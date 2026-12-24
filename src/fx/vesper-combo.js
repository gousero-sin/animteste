// As dez costuras de arremate e suas peças intermediárias.
'use strict';

const VSP_FX_COMBO = {
  // Três pontos cegos. Cada furo é preso pelo próximo; sobra um laço no último.
  seam(B) {
    const slack = B.open ? .10 * (1-B.k) : .23;
    for (let i=0;i<3;i++) {
      const x = .05+i*.32, y = [.59,.35,.45][i];
      B.eye(x,y,3.8);
      B.seam([[x,y],[x+.06,y-.42-slack,x+.29,y+.46+slack,x+.29,y-.04]], i===1?VSP_FX_BRASS:VSP_FX_LILAC,3.1);
    }
    B.seam([[0,.77],[.26,.56,.74,.39,1,.30]],VSP_FX_LINEN,1.7);
  },
  // Corredor de bainhas. A perspectiva dos batentes some quando a porta fecha.
  door(B) {
    const gap = B.open ? .12*(1-B.k) : .36;
    const a = .5-gap, b = .5+gap;
    B.panel([[0,.12],[a,.02],[a,.91],[0,.73]]);
    B.panel([[1,.14],[b,.02],[b,.91],[1,.76]],true);
    B.seam([[0,.86],[.49,.99],[1,.86]],VSP_FX_LILAC);
    B.stitches([a,.10],[a,.83],7);
    B.eye(b+.05,.56);
  },
  // Piso de papel. A dobra tem canto triangular; a agulha o prende ao piso.
  pin(B) {
    B.panel([[.01,.85],[.37,.48],[.79,.55],[1,.80],[.62,.99]]);
    B.panel([[.37,.48],[.80,.12],[.79,.55]],true);
    B.seam([[.10,.03],[.55,.6],[.72,.89]],VSP_FX_LINEN,3.2);
    B.eye(.18,.14);
    B.stitches([.18,.84],[.64,.95],5);
  },
  // Zênite costurado. Hélice ascendente ao redor de duas ourelas rígidas.
  column(B) {
    B.panel([[.30,1],[.38,.64],[.47,.04],[.58,.00],[.56,.81]]);
    B.seam([[.17,.98],[.97,.83,.94,.68,.56,.68],[.02,.67,.07,.47,.48,.45],
      [.95,.40,.91,.26,.54,.26],[.29,.25,.31,.14,.58,.01]],VSP_FX_BRASS,3.1);
    B.seam([[.72,.98],[.63,.60,.72,.25,.61,.03]],VSP_FX_LINEN,1.5);
  },
  // Margem trocada. Os cortes cruzam em ponte, um passa claramente por trás.
  cross(B) {
    B.panel([[0,.78],[.18,.59,.64,.18,.89,.04],[.95,.14],[.53,.60,.22,.95,.03,1]],true);
    B.panel([[0,.10],[.33,.19,.70,.48,1,.76],[.81,.83],[.43,.57,.16,.38,0,.10]]);
    B.seam([[.04,.15],[.38,.34,.75,.61,.99,.76]],VSP_FX_LINEN);
    B.stitches([.22,.31],[.75,.64],6);
  },
  // Tear de calcanhares. Três lançadeiras se entrelaçam em torno da sapata.
  sole(B) {
    B.panel([[0,.62],[.17,.32],[.68,.17],[1,.47],[.93,.63],[.23,.83]]);
    for (let i=0;i<3;i++){
      const x=.23+.16*i;
      B.seam([[x,.36-i*.03],[x+.17,.50,x+.16,.61,x+.07,.73-i*.035]], i===1?VSP_FX_LINEN:VSP_FX_BRASS,2.8);
    }
    B.panel([[.03,.66],[.23,.83],[.93,.63],[.80,.81],[.24,.96]],true);
  },
  // Rua dobrada. As placas se afastam do ponto de fuga na ordem da corrida.
  street(B) {
    for (let i=0;i<3;i++){
      const x=[0,.18,.47][i], size=[.23,.36,.53][i], y=[.34,.42,.55][i];
      B.panel([[x,y],[x+size*.58,y-.20],[x+size,y-.11],[x+size*.56,y+.20]]);
      B.panel([[x,y],[x+size*.56,y+.20],[x+size,y-.11],[x+size*.8,y+.15],[x+size*.56,y+.31]],true);
    }
    B.seam([[0,.15],[.22,.16,.71,.18,1,.37]],VSP_FX_LINEN);
  },
  // Laje de sombra. Uma laje com três dentes se fecha no corte escuro do piso.
  slab(B) {
    const fall = B.open ? .18*B.k : 0;
    B.panel([[.01,.12+fall],[.31,.01+fall],[.99,.28+fall],[.67,.47+fall]]);
    B.panel([[.01,.12+fall],[.67,.47+fall],[.99,.28+fall],[.82,.63+fall],[.68,.57+fall],
      [.56,.68+fall],[.45,.48+fall],[.28,.51+fall],[.26,.34+fall]],true);
    B.seam([[0,.88],[.30,.78],[.4,.92],[.61,.79],[.78,.96],[1,.83]],VSP_FX_BRASS,3);
  },
  // Escada sem último degrau. O calcanhar atravessa o vazio entre dois cacos.
  drop(B) {
    B.panel([[0,.11],[.20,.03],[.37,.16],[.23,.24]]);
    B.panel([[.62,.32],[.77,.13],[1,.18],[.84,.41]],true);
    B.panel([[.30,.01],[.51,.18],[.65,.97],[.49,.76]]);
    B.seam([[.20,.41],[.33,.48],[.38,.58]],VSP_FX_BRASS);
    B.seam([[.91,.49],[.74,.6],[.71,.76]],VSP_FX_LILAC);
    B.seam([[.43,.18],[.64,.97]],VSP_FX_LINEN,2.2);
  },
  // Casa do avesso. Os dois painéis viram juntos em torno do eixo recamado.
  hinge(B) {
    B.panel([[0,.64],[.13,.16],[.48,.03],[.47,.92]]);
    B.panel([[.48,.03],[.84,.32],[1,.82],[.47,.92]],true);
    B.seam([[.47,.93],[.48,.03]],VSP_FX_LINEN,2.5);
    for (const y of [.22,.48,.73]) B.eye(.477,y,3.1);
    B.stitches([.55,.16],[.90,.73],5);
  },
  pleat(B,e) {
    const flip = e.angle>0, y=t=>flip ? 1-t : t;
    B.panel([[0,y(.80)],[.42,y(.82)],[.72,y(.1)],[.87,y(.27)],[1,y(.26)],[.49,y(.97)]]);
    B.panel([[.42,y(.82)],[.72,y(.10)],[.64,y(.70)]],true);
  },
  tongue(B) {
    B.panel([[0,.84],[.38,.69,.67,.09,.92,.12],[1,.2,.79,.78,.62,.84],[.31,.98,0,.84]]);
    B.seam([[.04,.83],[.50,.71,.75,.39,.92,.13]],VSP_FX_BRASS);
  },
  paper(B) {
    B.panel([[.07,.99],[.09,.36],[.71,.02],[.96,.72]]);
    B.panel([[.09,.36],[.71,.02],[.46,.46]],true);
    B.stitches([.46,.46],[.9,.70],4);
  },
  orbit(B) {
    B.seam([[.08,.70],[.42,.99,.96,.64,.94,.35],[.92,.04,.56,.08,.34,.22]],VSP_FX_BRASS,3);
    B.panel([[.06,.70],[.03,.48,.23,.18,.55,.14],[.28,.37,.25,.58,.22,.8]]);
  },
  bind(B) {
    B.seam([[0,.53],[.3,.87,.92,.89,.92,.39],[.92,.08,.59,.04,.52,.30],[.39,.70,.80,.91,1,.77]],VSP_FX_BRASS,3.2);
    B.eye(.57,.59);
  },
  heel(B) {
    B.panel([[.08,.06],[.36,.18],[.57,.78],[.93,.85],[.71,.98],[.30,.87]]);
    B.stitches([.21,.24],[.45,.77],4);
  },
  knee(B) {
    B.panel([[.11,.96],[.20,.60],[.70,.05],[.92,.22],[.59,.40],[.37,.83]]);
    B.seam([[.35,.68],[.56,.56,.74,.30,.70,.05]],VSP_FX_BRASS);
  },
  spring(B) {
    B.seam([[0,.78],[.26,.20],[.35,.77],[.49,.23],[.65,.74],[.75,.22],[1,.47]],VSP_FX_BRASS,3);
    B.seam([[.03,.85],[.98,.59]],VSP_FX_LILAC);
  },
  fissure(B) {
    B.panel([[0,.61],[.28,.64],[.46,.10],[.59,.57],[.70,.39],[1,.63],[.63,.80],[.29,.94]]);
    B.seam([[0,.65],[.26,.74],[.47,.31],[.56,.69],[.71,.55],[1,.63]],VSP_FX_BRASS);
  },
  stair(B) {
    for(let i=0;i<3;i++){
      const x=i*.30, y=.83-i*.32;
      B.panel([[x,y],[x+.14,y-.11],[x+.39,y-.03],[x+.24,y+.13]],i===1);
    }
  },
};
Object.assign(VSP_FX_COMBO,{
  hem:VSP_FX_PATTERNS.arc, lift:VSP_FX_PATTERNS.prong, invert:VSP_FX_PATTERNS.mirror,
  vault:VSP_FX_COMBO.orbit, step:VSP_FX_PATTERNS.slab, apex:VSP_FX_COMBO.stair,
});

function vspFxComboPattern(B,e,base) {
  (VSP_FX_COMBO[e.shape] || base)(B,e);
}
FXP.events.vspCombo = (e,G) => vspFxStartPattern(e,G,true);
