// farmer.js — Farmer Bram: straw hat, red plaid, overalls, pumping arms and a
// big hoop net. He leans harder and swings the net as his gap closes.
export function drawFarmer(ctx, x, baseY, t, closeness) {
  const run = Math.sin(t * 13);
  ctx.save();
  ctx.translate(x, baseY);
  ctx.rotate(0.06 + closeness * 0.1);
  // Legs in overalls.
  ctx.strokeStyle = '#33549e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + run * 16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - run * 16, 0); ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(-14 + run * 16, -6, 17, 6);
  ctx.fillRect(0 - run * 16, -6, 17, 6);
  // Torso: plaid shirt + overall bib.
  ctx.fillStyle = '#c23b2e';
  ctx.beginPath(); ctx.roundRect(-24, -108, 48, 58, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (const dx of [-12, 4]) { ctx.beginPath(); ctx.moveTo(dx, -108); ctx.lineTo(dx, -52); ctx.stroke(); }
  ctx.fillStyle = '#33549e';
  ctx.beginPath(); ctx.roundRect(-17, -82, 34, 32, 5); ctx.fill();
  ctx.fillStyle = '#f5c542';
  ctx.beginPath(); ctx.arc(-8, -70, 3, 0, Math.PI * 2); ctx.arc(8, -70, 3, 0, Math.PI * 2); ctx.fill();
  // Rear arm pumping.
  ctx.strokeStyle = '#c23b2e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-20, -100); ctx.lineTo(-32, -76 - run * 10); ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(2, -124, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath(); ctx.ellipse(2, -106, 9, 5, 0, 0, Math.PI); ctx.fill(); // moustache shadow / chin
  ctx.fillStyle = '#e8c95c';
  ctx.beginPath(); ctx.ellipse(2, -136, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-13, -152, 30, 16, 6); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(-3, -126, 2.4, 0, Math.PI * 2); ctx.arc(9, -126, 2.4, 0, Math.PI * 2); ctx.fill();
  // Net arm reaching forward, net hoop swinging with closeness.
  const reach = 26 + closeness * 22;
  ctx.strokeStyle = '#c23b2e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(20, -100); ctx.lineTo(20 + reach, -84 + run * 5); ctx.stroke();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(20 + reach, -84 + run * 5); ctx.lineTo(52 + reach, -96 + run * 5); ctx.stroke();
  ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(74 + reach, -96 + run * 5, 26, 32, 0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(242,234,216,0.5)'; ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(52 + reach + i * 10, -122 + run * 5); ctx.lineTo(66 + reach + i * 10, -70 + run * 5); ctx.stroke();
  }
  ctx.restore();
}
