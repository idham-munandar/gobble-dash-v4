// scenery.js — the layered world: a sky that slides from golden hour into
// dusk as the run progresses, a sinking sun and rising harvest moon, parallax
// hills, and per-zone set dressing (barn + windmill, orchard rows, pine
// forest) over a three-lane dirt track with distance markers and the gate.
import { GOAL_METERS, LANE_Y, VIEW_H, VIEW_W, zoneAt } from './config.js';

const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1); const [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}
// Sky keyframes: [top, mid, horizon] at golden hour -> sunset -> dusk.
const SKY_KEYS = [
  ['#4a7fb5', '#f7b733', '#ffd98f'],
  ['#3d4a8a', '#e86a4a', '#ffb36b'],
  ['#1d1440', '#5b2a6e', '#c65a7a'],
];
function skyAt(p) {
  const seg = p < 0.5 ? 0 : 1;
  const t = p < 0.5 ? p * 2 : (p - 0.5) * 2;
  return SKY_KEYS[seg].map((c, i) => mix(c, SKY_KEYS[seg + 1][i], t));
}

function drawTree(ctx, x, baseY, s, apple) {
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x - 5 * s, baseY - 52 * s, 10 * s, 52 * s);
  ctx.fillStyle = apple ? '#4a7a35' : '#2e4a2a';
  for (const [dx, dy, r] of [[0, -78, 34], [-26, -58, 24], [26, -58, 24]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  if (apple) {
    ctx.fillStyle = '#e23b2e';
    for (const [dx, dy] of [[-18, -70], [12, -88], [24, -52], [-4, -56], [-28, -44]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, baseY + dy * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawPine(ctx, x, baseY, s) {
  ctx.fillStyle = '#4a2f18'; ctx.fillRect(x - 4 * s, baseY - 26 * s, 8 * s, 26 * s);
  ctx.fillStyle = '#1f4030';
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s, y = baseY - (30 + i * 26) * s;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y - 34 * s); ctx.closePath(); ctx.fill();
  }
}

function drawBarn(ctx, x, baseY) {
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x, baseY - 150, 170, 150);
  ctx.fillStyle = '#7e271d';
  ctx.beginPath(); ctx.moveTo(x - 12, baseY - 150); ctx.lineTo(x + 85, baseY - 205); ctx.lineTo(x + 182, baseY - 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2e3c8'; ctx.fillRect(x + 58, baseY - 96, 54, 96);
  ctx.strokeStyle = '#a33327'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 58, baseY - 96); ctx.lineTo(x + 112, baseY); ctx.moveTo(x + 112, baseY - 96); ctx.lineTo(x + 58, baseY); ctx.stroke();
  ctx.fillStyle = '#ffd98f'; ctx.fillRect(x + 18, baseY - 128, 26, 26);
}

function drawWindmill(ctx, x, baseY, t) {
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 16, baseY); ctx.lineTo(x, baseY - 190); ctx.lineTo(x + 16, baseY); ctx.stroke();
  ctx.save(); ctx.translate(x, baseY - 190); ctx.rotate(t * 0.7);
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -12); ctx.lineTo(10, -52); ctx.lineTo(-4, -52); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#3d2c1c'; ctx.beginPath(); ctx.arc(x, baseY - 190, 7, 0, Math.PI * 2); ctx.fill();
}

export function drawGate(ctx, x, baseY) {
  ctx.fillStyle = '#3f5a34';
  ctx.fillRect(x - 10, baseY - 240, 20, 240);
  ctx.fillRect(x + 170, baseY - 240, 20, 240);
  ctx.fillStyle = '#2e4a2a';
  ctx.beginPath(); ctx.ellipse(x + 90, baseY - 252, 130, 34, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd83e';
  ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('🌲 FOREST GATE 🌲', x + 90, baseY - 262);
  ctx.fillStyle = '#f7e7bd';
  ctx.font = 'bold 17px system-ui';
  ctx.fillText('FREEDOM!', x + 90, baseY - 216);
}

export function drawScenery(ctx, world, t) {
  const { state } = world;
  const p = Math.min(1, state.distance / GOAL_METERS);
  const cam = state.distance * 46;
  const [top, mid, hor] = skyAt(p);
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, top); sky.addColorStop(0.62, mid); sky.addColorStop(1, hor);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun sinking, moon rising with progress.
  const sunX = lerp(980, 240, p), sunY = lerp(120, 430, p);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120);
  sunGrad.addColorStop(0, 'rgba(255,236,170,0.95)'); sunGrad.addColorStop(0.25, 'rgba(255,190,90,0.55)'); sunGrad.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sunGrad; ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
  ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, Math.PI * 2); ctx.fill();
  const moonX = lerp(1400, 1050, p), moonY = lerp(300, 92, p);
  ctx.fillStyle = '#f6efdb'; ctx.beginPath(); ctx.arc(moonX, moonY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,180,150,0.5)';
  for (const [dx, dy, r] of [[-10, -6, 7], [12, 10, 5], [6, -14, 4]]) { ctx.beginPath(); ctx.arc(moonX + dx, moonY + dy, r, 0, Math.PI * 2); ctx.fill(); }
  if (p > 0.45) { // early stars at dusk
    ctx.fillStyle = `rgba(255,255,255,${(p - 0.45) * 1.4})`;
    for (let i = 0; i < 42; i++) {
      const sx = (i * 173) % VIEW_W, sy = (i * 97) % 190 + 12;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
  }
  // Clouds.
  ctx.fillStyle = 'rgba(255,240,220,0.5)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 430 - cam * 0.06 + t * 4) % (VIEW_W + 260)) - 130;
    const cy = 66 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 26], [30, 4, 20], [-30, 6, 18]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
  }
  // Far hills.
  ctx.fillStyle = mix('#8a5a8e', '#241a4a', p * 0.8);
  ctx.beginPath(); ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 500 - Math.sin((x + cam * 0.12) * 0.008) * 42 - 20);
  ctx.lineTo(VIEW_W, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();

  const horizon = 556;
  const zone = zoneAt(state.distance).id;
  // Mid-layer set dressing by zone, scrolling at half speed.
  const midOff = cam * 0.45;
  if (zone === 'farm') {
    drawBarn(ctx, 240 - (midOff % 1500) + 600, horizon + 8);
    drawWindmill(ctx, 900 - (midOff % 1500) + 300, horizon + 8, t);
    drawTree(ctx, 1100 - (midOff % 700), horizon + 6, 0.9, false);
  } else if (zone === 'orchard') {
    for (let i = 0; i < 5; i++) drawTree(ctx, ((i * 300 - (midOff % 300) + VIEW_W) % (VIEW_W + 160)) - 80, horizon + 8, 1.05, true);
  } else {
    for (let i = 0; i < 6; i++) drawPine(ctx, ((i * 240 - (midOff % 240) + VIEW_W) % (VIEW_W + 140)) - 70, horizon + 10, 1.15);
    drawTree(ctx, 1080 - (midOff % 900), horizon + 6, 1, true);
  }

  // Ground: three-lane dirt track.
  const ground = ctx.createLinearGradient(0, 540, 0, VIEW_H);
  ground.addColorStop(0, mix('#7fae4c', '#2c4a2e', p)); ground.addColorStop(0.18, mix('#9c6b3f', '#4a3220', p * 0.7)); ground.addColorStop(1, mix('#7c4f2a', '#33200f', p * 0.6));
  ctx.fillStyle = ground; ctx.fillRect(0, 540, VIEW_W, VIEW_H - 540);
  ctx.fillStyle = mix('#b98a56', '#5d3f22', p);
  ctx.beginPath();
  ctx.moveTo(0, LANE_Y[0] - 42); ctx.lineTo(VIEW_W, LANE_Y[0] - 42); ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  // Lane dashes.
  ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([36, 30]);
  ctx.lineDashOffset = -(cam % 66);
  for (const y of [(LANE_Y[0] + LANE_Y[1]) / 2, (LANE_Y[1] + LANE_Y[2]) / 2]) {
    ctx.beginPath(); ctx.moveTo(0, y + 8); ctx.lineTo(VIEW_W, y + 8); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Fence posts rushing past (near layer).
  ctx.fillStyle = '#6e4525';
  const postGap = 190;
  for (let x = -((cam * 1.0) % postGap); x < VIEW_W; x += postGap) ctx.fillRect(x, 528, 9, 30);
  ctx.fillRect(0, 534, VIEW_W, 5);
  // Distance markers every 100 m.
  ctx.textAlign = 'center';
  const firstMark = Math.ceil(state.distance / 100) * 100;
  for (let m = firstMark; m < state.distance + 30 && m < GOAL_METERS; m += 100) {
    const mx = (m - state.distance) * 46 + 384;
    if (mx < -40 || mx > VIEW_W + 40) continue;
    ctx.fillStyle = '#f7e7bd'; ctx.fillRect(mx - 3, 700, 6, 34);
    ctx.fillStyle = '#a33327'; ctx.beginPath(); ctx.roundRect(mx - 30, 668, 60, 24, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.fillText(`${m}m`, mx, 685);
  }
  // The gate itself, once it is close.
  const gateX = world.gateScreenX();
  if (gateX > -260 && gateX < VIEW_W + 120) drawGate(ctx, gateX, 742);
}
