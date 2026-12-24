// Vésper · o direito e o avesso do mesmo plano; a luz corre pelo fio sob tensão.
'use strict';

const VSP_FX_INK = '#190f20';
const VSP_FX_LINEN = '#fff0dc';
const VSP_FX_BRASS = '#f3b17e';
const VSP_FX_LILAC = '#ceb4ff';

// Cada molde cabe entre os cantos da caixa compilada. Os pontos são frações da
// largura e da altura; o pesponto tem espessura em unidades de mundo, mesmo
// quando o golpe afina. Duas, quatro e seis coordenadas dão reta e curvas.
function vspFxPath(ctx, w, h, points, close) {
  ctx.beginPath();
  ctx.moveTo(points[0][0] * w, points[0][1] * h);
  for (let n = 1; n < points.length; n++) {
    const p = points[n];
    if (p.length === 2) ctx.lineTo(p[0] * w, p[1] * h);
    else if (p.length === 4) ctx.quadraticCurveTo(p[0] * w, p[1] * h, p[2] * w, p[3] * h);
    else ctx.bezierCurveTo(p[0]*w, p[1]*h, p[2]*w, p[3]*h, p[4]*w, p[5]*h);
  }
  if (close) ctx.closePath();
}

// Trama de sarja em viés, visível nos painéis grandes. A mudança de face
// inverte o sentido do tecido, e o reflexo atravessa os pontos no fechamento.
function vspFxWeft(ctx, w, h, k, underside) {
  ctx.save();
  ctx.clip();
  const slant = (underside ? -.42 : .38)*h;
  ctx.beginPath();
  for (let x=-h; x<w+h; x+=7) {
    ctx.moveTo(x,0);
    ctx.lineTo(x+slant,h);
  }
  ctx.lineWidth=1.1;
  ctx.strokeStyle=underside?'rgba(255,199,146,.25)':'rgba(224,194,252,.17)';
  ctx.setLineDash([3.4,2.7]);
  ctx.stroke();
  ctx.setLineDash([]);
  const middle=(-.24+1.48*k)*w, radius=Math.max(6,w*.17);
  const shine=ctx.createLinearGradient(middle-radius,h,middle+radius,0);
  shine.addColorStop(0,'rgba(255,229,193,0)');
  shine.addColorStop(.41,'rgba(255,229,193,0)');
  shine.addColorStop(.49,underside?'rgba(255,212,170,.36)':'rgba(240,209,255,.27)');
  shine.addColorStop(.54,'rgba(255,229,193,.09)');
  shine.addColorStop(.66,'rgba(255,229,193,0)');
  shine.addColorStop(1,'rgba(255,229,193,0)');
  ctx.fillStyle=shine;
  ctx.fillRect(0,0,w,h);
  ctx.restore();
}

function vspFxLoom(ctx, w, h, open, k) {
  const solid = open ? 1 : 0.56;
  const grad = ctx.createLinearGradient(0, h, w, 0);
  grad.addColorStop(0, 'rgba(31,14,40,' + solid * 0.8 + ')');
  grad.addColorStop(0.42, 'rgba(82,43,102,' + solid * 0.83 + ')');
  grad.addColorStop(0.58, 'rgba(154,109,177,' + solid * 0.76 + ')');
  grad.addColorStop(0.62, 'rgba(70,41,89,' + solid * 0.88 + ')');
  grad.addColorStop(1, 'rgba(31,19,37,' + solid * 0.9 + ')');
  function seam(points, color = VSP_FX_LILAC, width = 2.2) {
    vspFxPath(ctx, w, h, points, false);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash(open ? [] : [6, 5]);
    ctx.lineDashOffset = -k * 6;
    ctx.lineWidth = width + 2;
    ctx.strokeStyle = 'rgba(26,13,33,0.82)';
    ctx.stroke();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function panel(points, underside = false) {
    vspFxPath(ctx, w, h, points, true);
    ctx.fillStyle = underside ? (open ? '#6b4258' : 'rgba(106,69,82,.24)') : grad;
    ctx.fill();
    if (open && w*h>1600) vspFxWeft(ctx,w,h,k,underside);
    seam([...points, points[0]], underside ? '#ce8d79' : VSP_FX_LILAC, open ? 2.2 : 1.5);
  }
  function eye(x, y, r = 3) {
    ctx.beginPath();
    ctx.ellipse(w*x, h*y, r, r*0.72, -0.42, 0, Math.PI*2);
    ctx.fillStyle = VSP_FX_INK;
    ctx.fill();
    ctx.strokeStyle = open ? VSP_FX_BRASS : VSP_FX_LINEN;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // O pesponto deixa o fio de cobre passar de uma face à outra.
  function stitches(a, b, count, depth = 2.7) {
    if (!open) return;
    const dx = (b[0] - a[0]) * w, dy = (b[1] - a[1]) * h;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * depth, ny = dx / len * depth;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.55) / count, x = w * a[0] + dx*t, y = h * a[1] + dy*t;
      ctx.moveTo(x-nx, y-ny);
      ctx.quadraticCurveTo(x + dx / len * 2, y + dy / len * 2, x+nx, y+ny);
    }
    ctx.strokeStyle = VSP_FX_BRASS;
    ctx.lineWidth = 1.45;
    ctx.stroke();
  }
  return { panel, seam, eye, stitches, w, h, k, open };
}

// Cada forma tem um eixo mecânico. O fecho da tesoura chega de dois lados;
// a placa tem frente e espessura; a laçada volta para quem a soltou.
const VSP_FX_PATTERNS = {
  needle(B, e) {
    if (Math.abs(e.angle || 0) > 1.35) {
      B.panel([[.23,.02],[.58,.12],[.56,1],[.37,.30]]);
      B.seam([[.08,0],[.69,.26,.41,.34,.56,1]],VSP_FX_LINEN);
      B.eye(.39,.13);
      return;
    }
    const slope = Math.max(-.36, Math.min(.36, Math.tan(e.angle || 0) * B.w / (2*B.h)));
    const start = .5-slope, end = .5+slope;
    B.panel([[.06,start],[.28,start-.20],[1,end],[.25,start+.21]]);
    B.seam([[0,start+.12],[.13,start-.33,.35,start],[1,end]], VSP_FX_LINEN, 1.65);
    B.eye(.21,start);
  },
  seam(B) {
    const gap = B.open ? .06 : .21;
    B.panel([[0,.28],[.23,.49-gap,.82,.31,1,.45],[.66,.45+gap,.26,.72,0,.28]]);
    B.seam([[.06,.78],[.34,.85,.56,.29,.94,.5]], VSP_FX_BRASS);
    B.stitches([.13,.53],[.85,.46],7);
  },
  shears(B) {
    const spread = B.open ? .15-.11*B.k : .31;
    B.panel([[0,.03],[.41,.21],[.98,.5+spread],[.25,.32]], true);
    B.panel([[.02,.96],[.21,.66],[1,.5-spread],[.32,.78]]);
    B.seam([[.03,.93],[.59,.55],[1,.5-spread]],VSP_FX_LINEN,2.8);
    B.eye(.23,.71);
  },
  prong(B) {
    B.panel([[0,1],[.20,.57],[.83,.06],[1,.01],[.34,.68]]);
    B.seam([[.16,.88],[.48,.79,.69,.27,.94,.08]],VSP_FX_BRASS);
    B.stitches([.24,.66],[.82,.14],6);
  },
  pillar(B,e) {
    if ((e.angle || 0) > 1.35) {
      B.panel([[.11,.01],[.39,.24],[.59,.98],[.28,.68]]);
      B.panel([[.55,.04],[.80,.22],[.91,.96],[.68,.66]],true);
      B.seam([[.48,.04],[.56,.57,.78,.67,.91,.96]],VSP_FX_LINEN);
      return;
    }
    B.panel([[.12,.98],[.28,.47],[.47,.02],[.58,.55],[.48,.89]]);
    B.panel([[.46,.93],[.64,.40],[.92,0],[.78,.54]],true);
    B.seam([[.21,.99],[.37,.65,.31,.2,.47,.02]],VSP_FX_LINEN);
  },
  slab(B) {
    B.panel([[0,.53],[.28,.17],[1,.38],[.73,.68]]);
    B.panel([[0,.53],[.73,.68],[1,.38],[.89,.75],[.71,.91],[.08,.69]],true);
    B.stitches([.08,.55],[.69,.68],6);
    B.seam([[.25,.27],[.41,.48],[.7,.40]],'#d6b6ee',1.1);
  },
  crease(B) {
    B.panel([[0,.88],[.28,.77],[.51,.08],[.69,.64],[1,.82],[.44,.97]]);
    B.panel([[.28,.77],[.51,.08],[.46,.9]],true);
    B.stitches([.52,.19],[.68,.64],4);
  },
  diagonal(B,e) {
    const falling = (e.angle || 0) >= 0, y = n => falling ? n : 1-n;
    B.panel([[0,y(.04)],[.40,y(.19)],[1,y(.96)],[.33,y(.42)]]);
    B.seam([[.02,y(.07)],[.52,y(.48),.68,y(.80),1,y(.96)]],VSP_FX_LINEN);
    B.stitches([.13,y(.19)],[.80,y(.78)],7);
  },
  arc(B) {
    B.panel([[0,.56],[.15,.04,.86,-.02,.98,.47],[.97,.79,.53,1,.16,.79],[.66,.9,.90,.61,.85,.44],[.80,.20,.31,.17,0,.56]]);
    B.seam([[.16,.79],[.34,.63,.54,.69,.68,.53]],VSP_FX_BRASS);
    B.eye(.2,.76);
  },
  up(B) {
    B.seam([[0,.90],[.17,.99,.29,.72,.47,.06],[.54,.44]],VSP_FX_LILAC,3);
    B.seam([[.50,.90],[.66,.97,.77,.60,.92,.01],[1,.36]],VSP_FX_BRASS,3);
    B.stitches([.17,.85],[.38,.43],3);
  },
  down(B) {
    for (let i=0;i<3;i++) {
      const x=i*.32;
      B.panel([[x,.11],[x+.11,.24],[x+.23,.91],[x+.06,.57]],i===1);
    }
    B.seam([[0,.05],[.44,.22,.73,.12,1,.20]],VSP_FX_BRASS);
  },
  roof(B) {
    B.panel([[.48,.99],[.40,.49],[0,.19],[.03,.04],[.5,.29]]);
    B.panel([[.50,.99],[.53,.30],[.98,0],[1,.18],[.62,.47]],true);
    B.seam([[.5,.88],[.47,.48,.50,.32,.53,.12]],VSP_FX_LINEN);
  },
  floor(B) {
    B.panel([[0,.90],[.24,.54],[.45,.62],[.62,.12],[.72,.42],[1,.61],[.39,.99]]);
    B.seam([[.01,.91],[.26,.69],[.45,.79],[.64,.29],[.72,.53],[1,.61]],VSP_FX_BRASS);
  },
  mirror(B) {
    B.panel([[.07,.91],[.24,.23],[.97,.02],[.80,.72]]);
    B.seam([[.12,.83],[.86,.14]],VSP_FX_LINEN,2.5);
    B.seam([[.17,.88],[.74,.72]],VSP_FX_BRASS,1.3);
    B.eye(.23,.80);
  },
  eye(B) {
    B.panel([[0,.54],[.25,-.11,.74,-.11,1,.44],[.62,1.16,.27,1.10,0,.54]]);
    B.panel([[.13,.55],[.36,.15,.69,.08,.86,.46],[.53,.80,.30,.87,.13,.55]],true);
    B.seam([[.53,.23],[.40,.49,.46,.73,.53,.76],[.61,.43,.55,.31,.53,.23]],VSP_FX_LINEN);
  },
  seal(B) {
    B.seam([[.5,0],[.82,.05,.98,.31,.93,.58],[.81,.94,.6,1,.5,.99],[.09,.93,-.08,.45,.16,.18],[.36,.02,.5,0]],VSP_FX_LILAC);
    B.seam([[.21,.18],[.26,.61,.51,.73,.87,.75]],VSP_FX_BRASS);
    B.eye(.52,.60);
  },
  oblique(B) {
    B.seam([[0,.17],[.55,.17],[1,.98]],VSP_FX_BRASS);
    B.eye(.55,.17);
    B.panel([[0,.13],[.44,.02],[.59,.17],[.39,.30]]);
  },
};
Object.assign(VSP_FX_PATTERNS, {
  shoulder: VSP_FX_PATTERNS.slab, rise: VSP_FX_PATTERNS.prong,
  edge: VSP_FX_PATTERNS.diagonal,
});

function vspFxOwner(e, env) {
  const F = env.M.fighters[e.slot];
  if (!F || F.st !== 'attack' || F.mv !== e.command) return null;
  const frame = F.mf - e.frame;
  return frame >= 0 && frame < e.frames ? F : null;
}

FXD.vspPattern = {
  layer: 'front', life: 1,
  step(e, age, env) {
    // A fase dura em passos do dono. Hitstop, congelamento e dilatação não
    // deixam o aviso morrer nem estendem a janela quando a luta volta.
    e.life = vspFxOwner(e, env) ? age + 0.1 : -1;
  },
  draw(ctx,e,age,env) {
    const F = vspFxOwner(e,env);
    if (!F) return;
    const k = (F.mf-e.frame+.5)/e.frames;
    const face = F.face, scale = F.sizeK || 1;
    ctx.translate(F.x,F.y);
    ctx.scale(face*scale,scale);
    ctx.translate(e.x,e.y);
    ctx.globalAlpha = e.open ? 1 : .78 + .16*k;
    const B = vspFxLoom(ctx,e.w,e.h,e.open,k);
    const pattern = VSP_FX_PATTERNS[e.shape] || VSP_FX_PATTERNS.seam;
    if (e.combo && typeof vspFxComboPattern === 'function') vspFxComboPattern(B,e,pattern);
    else pattern(B,e);
  },
};

function vspFxStartPattern(e, G, combo = false) {
  const F = G.M.fighters[e.slot];
  if (!F || !(e.w > 0 && e.h > 0)) return;
  const open = e.phase === 'open' || e.active === true;
  const molde = {
    slot:e.slot, command:e.move || e.mv || F.mv, frame:e.frame ?? F.mf,
    frames:Math.max(1,e.life || 1), open, shape:e.shape, step:e.step || 1, combo,
    x:e.x, y:e.y, w:e.w, h:e.h, angle:e.angle || 0, crossed:e.crossed,
  };
  if (open) Effects.spawn('vspStageFold', molde);
  Effects.spawn('vspPattern', molde);
}

Object.assign(FXP.events, {
  vspThread(e,G) { vspFxStartPattern(e,G); },
  vspPlane(e,G) { vspFxStartPattern(e,G); },
});

// O corte deixa uma ourela presa no ponto do contato. As pontas cortadas
// recuam com a tensão e só então começam a cair.
const VSP_FX_IMPACT = {
  vspCut: { mold:'needle', tilt:-.26, width:1.65, height:.28, fibers:4 },
  vspStitch: { mold:'seam', tilt:.12, width:1.35, height:.74, fibers:6 },
  vspFold: { mold:'mirror', tilt:-.33, width:1.12, height:.91, fibers:5 },
  vspStone: { mold:'slab', tilt:.13, width:1.37, height:.79, fibers:4 },
  vspSpace: { mold:'eye', tilt:-.52, width:1.63, height:.94, fibers:8 },
};

FXD.vspBurst = {
  layer:'front', life:.34,
  draw(ctx,e,age) {
    const k = Math.min(1,age/e.life), u = 1-(1-k)**3, cfg = VSP_FX_IMPACT[e.kind];
    const w = e.size*cfg.width*(.46+.65*u), h = e.size*cfg.height*(.35+.85*u);
    ctx.translate(e.x,e.y);
    ctx.scale(e.face,1);
    ctx.rotate(cfg.tilt);
    ctx.globalAlpha = 1-k*k;
    const flare=ctx.createRadialGradient(0,0,0,0,0,w*.62);
    flare.addColorStop(0,'rgba(255,238,209,'+.80*(1-k)+')');
    flare.addColorStop(.17,'rgba(240,193,189,'+.52*(1-k)+')');
    flare.addColorStop(.52,'rgba(181,126,232,'+.19*(1-k)+')');
    flare.addColorStop(1,'rgba(181,126,232,0)');
    ctx.fillStyle=flare;ctx.fillRect(-w,-w,w*2,w*2);
    if (k < .68) {
      ctx.save(); ctx.translate(-w*.51,-h*.50);
      VSP_FX_PATTERNS[cfg.mold](vspFxLoom(ctx,w,h,true,k),{});
      ctx.restore();
    }
    for(let n=0;n<cfg.fibers;n++){
      const angle = (n+.5)*2*Math.PI/cfg.fibers + Math.sin(e.seed+n)*.27;
      const c = Math.cos(angle), s = Math.sin(angle);
      const drift = (.36+.09*Math.sin(n+e.seed))*e.size*u;
      const tail = .1+.18*Math.cos(n*n);
      const x = c*(e.size*.11+drift), y = s*(e.size*.13+drift)+k*k*8;
      const length = e.size*(.24+.09*(n%3))*(1-.7*k);
      if (n%2===0 && k<.68) {
        const barb=3.7*(1-k);
        ctx.beginPath();ctx.moveTo(x-s*barb,y+c*barb);
        ctx.lineTo(x+c*length*1.5,y+s*length*1.5);
        ctx.lineTo(x+s*barb,y-c*barb);ctx.closePath();
        ctx.fillStyle=n%4?VSP_FX_BRASS:VSP_FX_LINEN;ctx.fill();
      }
      ctx.beginPath(); ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+c*length*.4-s*tail*length, y+s*length*.4+c*tail*length,
        x+c*length, y+s*length + k*k*7);
      ctx.lineCap='round'; ctx.lineWidth=3.2; ctx.strokeStyle=VSP_FX_INK; ctx.stroke();
      ctx.lineWidth=n%3===0?2.3:1.35; ctx.strokeStyle=n%2?VSP_FX_BRASS:VSP_FX_LINEN; ctx.stroke();
    }
  },
};
for (const kind of Object.keys(VSP_FX_IMPACT)) {
  FXP.hitTypes[kind] = (x,y,dir,big,dmg) => Effects.spawn('vspBurst',{
    x,y,face:dir || 1,size:27+Math.min(100,dmg)*.29+big*5,kind,life:.22+big*.046,
  });
}
Object.assign(ELEMENT_SFX,{
  vspCut:'vspBobbin', vspStitch:'vspFibre', vspFold:'vspPalm',
  vspStone:'vspShale', vspSpace:'vspFibre',
});

// O fio se ata junto à mão e, no gasto, a mesma figura abre a partir do ponto
// de impacto real. Subida tem duas pontas e Queda tem três.
FXD.vspKnotGlyph = {
  layer:'front', life:.42,
  draw(ctx,e,age) {
    const k = age/e.life;
    const [x,y] = e.anchor ? e.anchor() : e.p;
    const up=e.mode==='up', sign=up?-1:1, n=up?2:3;
    const span=e.release?47:20, stretch=e.release?85:33;
    const u=1-(1-k)**3;
    ctx.translate(x,y);
    ctx.scale(e.face,sign);
    ctx.globalAlpha=1-k*k;
    for(let i=0;i<n;i++){
      const x0=(i/(n-1)-.5)*span;
      const tipX=x0*(.88-.42*u), tipY=stretch*(.43+.62*u)-(i%2)*5;
      ctx.beginPath();ctx.moveTo(x0*1.4,0);
      ctx.bezierCurveTo(x0*1.8,stretch*.18,x0*.25,stretch*.32,tipX,tipY);
      ctx.lineTo(tipX-4,tipY-8); ctx.moveTo(tipX,tipY); ctx.lineTo(tipX+4,tipY-7);
      ctx.lineWidth=e.release?5.2:4; ctx.strokeStyle=VSP_FX_INK;ctx.stroke();
      ctx.lineWidth=e.release?2.7:1.9;ctx.strokeStyle=i%2?VSP_FX_LINEN:VSP_FX_BRASS;ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0,1,span*(.38+.26*u),Math.max(1,5*(1-k)),0,0,Math.PI*2);
    ctx.lineWidth=2;ctx.strokeStyle=VSP_FX_LILAC;ctx.stroke();
  },
};

Object.assign(FXP.events,{
  vspKnotArm(e,G) {
    const v=G.views[e.slot], F=G.M.fighters[e.slot];
    Effects.spawn('vspKnotGlyph',{mode:e.mode,face:e.face,anchor:()=>v?.S?.hF || [F.x,F.y-95]});
    Sound.sfx(e.mode==='up'?'vspLift':'vspWeight',.65);
  },
  vspKnotHit(e) {
    Effects.spawn('vspKnotGlyph',{mode:e.mode,face:e.dir || e.face,p:[e.px,e.py],release:true,life:.46});
    Sound.sfx(e.mode==='up'?'vspLift':'vspWeight',.84,{pitch:e.mode==='up'?1.16:.80});
  },
});
