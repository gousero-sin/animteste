// Telhados da Cidade Proibida: desenho dos três props do catálogo (src/palco/telhados.js). Mesmo estilo dos PRP_ART
// antigos: origem no pé, contorno PRP_INK. Sem PRP_ART (testes sem desenho) não faz nada.
'use strict';

if (typeof PRP_ART !== 'undefined') {
  Object.assign(PRP_ART, {
    // pilha de telhas-canal vitrificadas com a telha de beiral (瓦當) de frente, carimbada com uma flor
    telTile(ctx) {
      for (let k = 0; k < 3; k++) {
        const y = -8 - k * 9;
        ctx.fillStyle = k === 2 ? '#fcd660' : '#e2a428';
        ctx.beginPath(); ctx.moveTo(-20, y); ctx.quadraticCurveTo(-2, y - 14, 16, y); ctx.lineTo(16, y + 6); ctx.quadraticCurveTo(-2, y - 7, -20, y + 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2; ctx.stroke();
      }
      const g = ctx.createRadialGradient(15, -19, 2, 17, -17, 13);
      g.addColorStop(0, '#fff0a8'); g.addColorStop(0.6, '#e2a428'); g.addColorStop(1, '#96601a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(17, -17, 12.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(110,62,14,0.85)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.moveTo(17, -17); ctx.lineTo(17 + Math.cos(a) * 8, -17 + Math.sin(a) * 8); }
      ctx.stroke();
    },
    // mastro laqueado com a bandeira amarela enrolada, borla vermelha e remate de lança dourada
    telMast(ctx) {
      prpRect(ctx, -4, -120, 8, 120, '#a8322a', 2);
      ctx.fillStyle = 'rgba(255,190,170,0.35)'; ctx.fillRect(-2, -116, 2, 112);
      prpPoly(ctx, [[0, -134], [6, -120], [-6, -120]], '#e0b04a', 1.8);
      prpPoly(ctx, [[-3, -112], [13, -106], [12, -58], [-3, -62]], '#f0c040', 1.8);
      ctx.strokeStyle = '#c8282a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, -94); ctx.lineTo(-2, -90); ctx.moveTo(12, -76); ctx.lineTo(-2, -72); ctx.stroke();
      ctx.fillStyle = '#c8282a'; ctx.fillRect(-5, -60, 10, 4);
      ctx.beginPath(); ctx.moveTo(-3, -56); ctx.lineTo(3, -56); ctx.lineTo(5, -42); ctx.lineTo(-5, -42); ctx.closePath(); ctx.fill();
    },
    // escudo redondo de bronze com a cabeça de leão (铺首) e a argola na boca, pátina verde na borda
    telShield(ctx, t, pr) {
      const g = ctx.createRadialGradient(-8, -34, 3, 0, -26, 24);
      g.addColorStop(0, '#f0c070'); g.addColorStop(0.55, '#b07a30'); g.addColorStop(1, '#5e3a14');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -26, 23, 0, TAU); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(70,150,120,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -26, 20, Math.PI * 0.2, Math.PI * 0.9); ctx.stroke();
      // juba em labaredas, testa franzida, olhos saltados e presas
      ctx.fillStyle = '#7a4a16';
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) { const a = Math.PI * (1.05 + k * 0.075), r = k % 2 ? 11 : 17; ctx.lineTo(Math.cos(a) * r, -28 + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8a048';
      ctx.beginPath(); ctx.moveTo(-11, -33); ctx.quadraticCurveTo(0, -40, 11, -33); ctx.lineTo(9, -20); ctx.quadraticCurveTo(0, -15, -9, -20); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -33); ctx.lineTo(-2, -31); ctx.moveTo(8, -33); ctx.lineTo(2, -31); ctx.stroke();
      ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(-5, -28, 2.6, 0, TAU); ctx.arc(5, -28, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = PRP_INK; ctx.beginPath(); ctx.arc(-5, -28, 1.3, 0, TAU); ctx.arc(5, -28, 1.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(-3, -16); ctx.lineTo(-1, -20); ctx.moveTo(1, -20); ctx.lineTo(3, -16); ctx.lineTo(5, -20); ctx.fill();
      // argola presa na boca
      ctx.strokeStyle = '#e8c070'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -11, 7, 0, TAU); ctx.stroke();
      ctx.strokeStyle = PRP_INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -11, 8.6, 0, TAU); ctx.stroke();
      // reflexo que corre quando está na mão
      if (pr && pr.heldBy >= 0) {
        ctx.fillStyle = `rgba(255,240,190,${0.3 + 0.2 * Math.sin(t * 7)})`;
        ctx.beginPath(); ctx.ellipse(-10, -36, 7, 3, -0.7, 0, TAU); ctx.fill();
      }
    },
  });
}
