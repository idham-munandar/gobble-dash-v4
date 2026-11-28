// obstacles.js — the hazards and the prize: oven, carving knife, hay bale,
// fence and golden corn. Each kind knows its size, which lane-height it
// threatens, and how to draw itself with plain canvas paths.
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_BALE = 'bale';
export const KIND_FENCE = 'fence';
export const KIND_CORN = 'corn';

export const SPECS = {
  [KIND_OVEN]: { w: 96, h: 92, ground: true, clear: 64 },
  [KIND_BALE]: { w: 74, h: 62, ground: true, clear: 46 },
  [KIND_FENCE]: { w: 104, h: 56, ground: true, clear: 42 },
  [KIND_KNIFE]: { w: 88, h: 30, ground: false, clear: 0 },
  [KIND_CORN]: { w: 34, h: 48, ground: false, clear: 0 },
};
export const GROUND_KINDS = [KIND_OVEN, KIND_BALE, KIND_FENCE];
export const AIR_KINDS = [KIND_KNIFE];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawOven(ctx, x, baseY, t) {
  const w = 96, h = 92, top = baseY - h;
  ctx.fillStyle = '#3d3a44'; rr(ctx, x - w / 2, top, w, h, 8); ctx.fill();
  ctx.fillStyle = '#57525f'; rr(ctx, x - w / 2, top, w, 16, 8); ctx.fill();
  ctx.fillStyle = '#221f28'; rr(ctx, x - 34, top + 26, 68, 48, 6); ctx.fill();
  const flick = 0.75 + 0.25 * Math.sin(t * 11 + x);
  const grad = ctx.createRadialGradient(x, top + 58, 2, x, top + 58, 30 * flick);
  grad.addColorStop(0, '#ffe9a3'); grad.addColorStop(0.55, '#ff8c3b'); grad.addColorStop(1, 'rgba(255,80,30,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(x, top + 56, 26 * flick, 17 * flick, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb36b';
  ctx.beginPath(); ctx.moveTo(x - 8, top + 66); ctx.quadraticCurveTo(x, top + 34 + 5 * Math.sin(t * 13), x + 9, top + 66); ctx.fill();
  ctx.fillStyle = '#cfd3da';
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(x + i * 26, top + 8, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffd98f'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('HOT!', x, top - 6);
}

export function drawKnife(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 6 + x * 0.05) * 0.22 - 0.12);
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.moveTo(-44, 0); ctx.lineTo(16, -11); ctx.quadraticCurveTo(40, -6, 42, 2);
  ctx.quadraticCurveTo(20, 10, -10, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c33d2e'; rr(ctx, 40, -6, 26, 13, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30, -3); ctx.lineTo(22, -4); ctx.stroke();
  ctx.restore();
}

export function drawBale(ctx, x, baseY) {
  const r = 32;
  ctx.fillStyle = '#e5b95c';
  ctx.beginPath(); ctx.arc(x, baseY - r + 6, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b98a2e'; ctx.lineWidth = 3;
  for (const rad of [22, 13]) { ctx.beginPath(); ctx.arc(x, baseY - r + 6, rad, 0.4, Math.PI * 1.7); ctx.stroke(); }
  ctx.strokeStyle = '#8a6420';
  ctx.beginPath(); ctx.moveTo(x - r, baseY - r - 4); ctx.lineTo(x + r, baseY - r + 14); ctx.stroke();
}

export function drawFence(ctx, x, baseY) {
  ctx.fillStyle = '#8a5a30';
  const h = 56;
  for (const dx of [-44, 0, 44]) ctx.fillRect(x + dx - 5, baseY - h, 10, h);
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(x - 54, baseY - h + 8, 108, 11);
  ctx.fillRect(x - 54, baseY - h + 30, 108, 11);
}

export function drawCorn(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x * 0.1) * 4;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(t * 2 + x) * 0.15);
  ctx.fillStyle = '#5d8f3e';
  ctx.beginPath(); ctx.ellipse(-9, 12, 6, 14, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, 12, 6, 14, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd83e'; rr(ctx, -10, -22, 20, 38, 9); ctx.fill();
  ctx.fillStyle = '#f5b921';
  for (let rowI = 0; rowI < 4; rowI++) for (let colI = 0; colI < 3; colI++) {
    ctx.beginPath(); ctx.arc(-6 + colI * 6, -15 + rowI * 9, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawObstacle(ctx, entity, screenX, baseY, t) {
  if (entity.kind === KIND_OVEN) drawOven(ctx, screenX, baseY, t);
  else if (entity.kind === KIND_BALE) drawBale(ctx, screenX, baseY);
  else if (entity.kind === KIND_FENCE) drawFence(ctx, screenX, baseY);
  else if (entity.kind === KIND_KNIFE) drawKnife(ctx, screenX, baseY - 74, t);
  else if (entity.kind === KIND_CORN) drawCorn(ctx, screenX, baseY - 44, t);
}
