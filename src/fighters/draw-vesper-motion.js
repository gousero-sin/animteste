// Movimento de costureiro: no ataque leve o indicador guia e o quadril alcança o
// cotovelo por último. Nos pesados, primeiro firma o pé; a tesoura fecha inteira.
'use strict';

function vspIdleHands(P,t) {
  const breath=Math.sin(t*1.65), fingers=Math.sin(t*2.7+0.9), look=Math.sin(t*0.68);
  P[PX.swa]+=breath*2.3+fingers*0.8;
  P[PX['hB.1']]+=fingers*1.15;
  P[PX['hF.1']]-=breath*0.75;
  P[PX.hd]+=look*1.4-breath*0.65;
}
function vspWalkHands(P,phase,dir) {
  const pace=Math.sin(phase*TAU), rise=Math.cos(phase*TAU);
  P[PX['hF.0']]+=2.2*pace*dir;
  P[PX['hB.0']]-=4.5*pace*dir;
  P[PX['hB.1']]+=1.7*rise;
  P[PX.hd]-=pace*1.2;
  P[PX.swa]+=pace*3.6;
}
function vspRunHands(P,phase,dir) {
  const reach=Math.sin(TAU*phase)*dir, release=Math.cos(TAU*phase);
  P[PX['hF.0']]+=reach*7.5;
  P[PX['hF.1']]-=release*4.2;
  P[PX['hB.0']]-=reach*8.1;
  P[PX['hB.1']]+=release*5.3;
  P[PX.swa]+=reach*7;
}
VSP_DEF.look.idleFn=vspIdleHands;
VSP_DEF.look.gait.walk.fn=vspWalkHands;
VSP_DEF.look.gait.run.fn=vspRunHands;

// No chão, a mão ergue o nó. O pulso desce em rampa quando o nó vence ou é gasto.
function vspKnotCarriage(view,F,P) {
  const k=F.vspKnot, target=k && k.mode==='up' ? -1 : k && k.mode==='down' ? 1 : 0;
  const previous=view.vspCarriage||0;
  if (view.m45Live) view.vspCarriage=previous+(target-previous)*0.13;
  if (F.st!=='idle' && F.st!=='walk') return;
  const w=view.vspCarriage||0;
  P[PX['hB.1']]+=w*7;
  P[PX['hB.0']]+=Math.abs(w)*4;
  P[PX.swa]+=w*6;
}
if (typeof defineMotion==='function') {
  defineMotion('vesper',{
    weight:0.96,snap:1.45,antic:0.57,over:0.32,follow:0.72,lead:'hand',arc:0.68,squash:0.26,hold:0.55,
    blend:{
      'idle>walk':9,'walk>idle':11,'walk>run':6,'run>brake':4,'brake>idle':8,
      'idle>run':7,'attack>idle':13,'*>hitstun':2,'air>land':4,'land>idle':9,
    },
    air:{ rise:'vspRise',apex:'vspApex',fall:'vspFall',apexV:265 },
    loco:{ sway:1.65,bob:1.35,lean:0.81,brake:'vspBrake' },
    idle:{
      breath:{amp:0.85,period:3.75},shift:{amp:2.5,period:8.8},alert:{dist:250,lean:-1.2,pose:'vspAlert'},
      fidgets:[{anim:'fid.vspEnfia',every:[360,590]},{anim:'fid.vspTesta',every:[450,690]},{anim:'fid.vspCarretel',every:[510,810]}],
    },
    react:{pop:0.95,arms:1.05,guard:0.95,splat:0.95},
    moves:{
      L1:{snap:1.86,antic:0.22,arc:0.24},L2:{lead:'chest',snap:1.69,arc:0.77},
      H:{lead:'chest',antic:0.92,hold:0.7},HF:{lead:'hip',over:0.58,follow:0.82},
      HU:{lead:'hand',arc:0.48,squash:0.4},K:{lead:'foot',arc:0.22,over:0.38},
      KD:{lead:'hip',antic:0.64,arc:0.84},JL:{lead:'hand',arc:0.25,snap:1.75},
      JK:{lead:'foot',over:0.5},JH:{lead:'chest',arc:0.94,follow:0.8},
      JLD:{antic:0.37,hold:0.56},JHD:{lead:'chest',weight:1.4,over:0.49},JKD:{lead:'foot',arc:0.68,squash:0.5},
      SN:{antic:0.72,hold:0.81,lead:'hand'},SF:{lead:'chest',follow:0.83,arc:0.7},
      SD:{lead:'hand',arc:0.82,hold:0.77},SU:{lead:'chest',antic:0.8,arc:0.96},SB:{lead:'hip',antic:0.88,hold:0.8},
      HD:{lead:'hip',weight:1.55,hold:0.83},HB:{lead:'chest',arc:0.92,hold:0.73},
      JS:{lead:'hand',follow:0.83},JSD:{lead:'hand',hold:0.78,over:0.41},X:{weight:1.42,antic:0.93,snap:1.6,hold:0.87},
      LF:{lead:'hand',over:0.43},LU:{lead:'hand',arc:0.76},LD:{lead:'hip',snap:1.7},LB:{lead:'chest',arc:0.87},
      KF:{lead:'foot',over:0.48},KU:{lead:'foot',arc:0.72},KB:{lead:'hip',arc:0.91},
      LF2:{lead:'hand',snap:1.72},LD2:{lead:'hip',antic:0.38},LU2:{lead:'hand',over:0.48},LB2:{lead:'chest',arc:0.83},
      LC:{lead:'hand',snap:1.8},LCF:{lead:'hip',follow:0.82},LCD:{lead:'chest',weight:1.27},
      LCU:{lead:'hand',arc:0.82},LCB:{lead:'hip',arc:0.95,over:0.43},
      K2:{lead:'foot',snap:1.5},KF2:{lead:'foot',over:0.45},KD2:{lead:'hip',squash:0.48},
      KU2:{lead:'foot',arc:0.74},KB2:{lead:'hip',follow:0.84},
      KC:{lead:'foot',snap:1.52},KCF:{lead:'foot',over:0.51},KCD:{lead:'hip',weight:1.4},
      KCU:{lead:'foot',follow:0.86},KCB:{lead:'hip',arc:0.95,over:0.51},
    },
    hooks:{post:vspKnotCarriage},
  });
}
