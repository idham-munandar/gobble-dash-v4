// main.js — the shell: canvas, screen state machine (title/play/paused/over),
// the fixed-step loop, event-to-sound wiring, and the render pipeline
// (scenery → entities → farmer → turkey → particles → HUD → screens).
// ?shot=<scene> renders one deterministic frame for the screenshots;
// ?test=win|lose fast-forwards a whole run for playtest hooks.
import { LANE_SCALE, TURKEY_X, VIEW_H, VIEW_W } from './config.js';
import { createAudio } from './audio.js';
import { createWorld } from './engine.js';
import { drawFarmer } from './farmer.js';
import { drawHud, drawTouchButtons } from './hud.js';
import { createInput } from './input.js';
import { drawObstacle } from './obstacles.js';
import { drawScenery } from './scenery.js';
import { drawEndScreen, drawPaused, drawTitleScreen } from './screens.js';
import { stageShot } from './shots.js';
import { drawTurkey } from './turkey.js';

const STEP = 1 / 60;
const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const input = createInput(canvas);
const audio = createAudio();

let best = 0;
try { best = Number(window.localStorage.getItem('harvestMoonBest') || 0) || 0; } catch { best = 0; }
const saveBest = (score) => {
  if (score <= best) return;
  best = score;
  try { window.localStorage.setItem('harvestMoonBest', String(best)); } catch { /* session only */ }
};

export function drawRun(c, world, t, { hud = true } = {}) {
  const s = world.state;
  drawScenery(c, world, t);
  // Entities sorted far lane first so near lanes overlap correctly.
  const baseYFor = (lane) => [596, 650, 704][lane];
  const sorted = [...world.entities()].sort((a, b) => a.lane - b.lane);
  const turkeyLaneF = s.laneBlend;
  let turkeyDrawn = false;
  const drawTurkeyNow = () => {
    // Speed lines while airborne / late-run.
    if (s.airborne || s.distance > 700) {
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const ly = world.turkeyBaseY() - 30 - i * 22 - s.jumpY;
        c.beginPath(); c.moveTo(TURKEY_X - 90 - i * 26, ly); c.lineTo(TURKEY_X - 46 - i * 26, ly); c.stroke();
      }
    }
    const scale = LANE_SCALE[Math.round(turkeyLaneF)] || 1;
    c.save();
    c.translate(TURKEY_X, 0); c.scale(scale, scale); c.translate(-TURKEY_X, 0);
    // Shadow.
    c.fillStyle = 'rgba(30,15,0,0.35)';
    c.beginPath(); c.ellipse(TURKEY_X, world.turkeyBaseY() + 6, 44 - s.jumpY * 0.12, 9, 0, 0, Math.PI * 2); c.fill();
    const blink = s.invuln > 0 && Math.floor(t * 14) % 2 === 0;
    if (!blink) {
      drawTurkey(c, TURKEY_X, world.turkeyBaseY(), {
        t, jumpY: s.jumpY, ducking: s.ducking, flap: t, hurt: s.hurtFlash > 0,
      });
    }
    c.restore();
    turkeyDrawn = true;
  };
  for (const e of sorted) {
    if (!turkeyDrawn && e.lane > turkeyLaneF) drawTurkeyNow();
    drawObstacle(c, e, world.screenX(e), baseYFor(e.lane), t);
  }
  if (!turkeyDrawn) drawTurkeyNow();
  // Farmer behind the turkey, in the turkey's lane.
  const farmerX = TURKEY_X - s.farmerGap;
  if (farmerX > -140) {
    const closeness = Math.max(0, Math.min(1, 1 - (s.farmerGap - 98) / 260));
    c.fillStyle = 'rgba(30,15,0,0.3)';
    c.beginPath(); c.ellipse(farmerX, world.turkeyBaseY() + 6, 40, 8, 0, 0, Math.PI * 2); c.fill();
    drawFarmer(c, farmerX, world.turkeyBaseY(), t, closeness);
  }
  // Particles (feathers, corn sparkles, drifting leaves).
  for (const p of world.particles()) {
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.fillStyle = p.color;
    c.beginPath(); c.ellipse(p.x, p.y, p.size, p.size * 0.6, p.age * 3, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  if (hud) { drawHud(c, world); drawTouchButtons(c); }
}

// --- Screenshot mode ---
const shotName = params.get('shot');
if (shotName) {
  const staged = stageShot(shotName, Number(params.get('seed') || 11));
  drawRun(ctx, staged.world, 2.4, { hud: staged.screen !== 'title' });
  if (staged.screen === 'title') drawTitleScreen(ctx, { time: 2.4, best });
  if (staged.screen === 'over') drawEndScreen(ctx, staged.world, best);
  window.__shotReady = true;
} else {
  runGame();
}

function runGame() {
  let screen = 'title';
  let world = createWorld((Math.random() * 1e9) >>> 0);
  let attract = createWorld(11);
  let accumulator = 0;
  let lastTime = performance.now();
  let jumpQueued = false;
  let laneQueued = 0;

  const testMode = params.get('test');
  if (testMode) {
    world = createWorld(11);
    const pilot = (w) => {
      let jumpPressed = false; let duckHeld = false; let laneDelta = 0;
      for (const e of w.entities()) {
        const ahead = w.screenX(e) - TURKEY_X;
        if (ahead < 60 || ahead > 300) continue;
        if (Math.abs(w.state.laneBlend - e.lane) > 0.55) continue;
        if (e.kind === 'knife') duckHeld = true;
        else if (e.kind !== 'corn') jumpPressed = true;
      }
      return { jumpPressed, jumpHeld: jumpPressed || w.state.airborne, duckHeld, laneDelta };
    };
    const idle = { jumpPressed: false, jumpHeld: false, duckHeld: false, laneDelta: 0 };
    let guard = 0;
    while (!world.state.over && guard < 60 * 500) {
      world.step(STEP, testMode === 'win' ? pilot(world) : idle);
      world.takeEvents();
      guard += 1;
    }
    screen = 'over';
    saveBest(world.state.score);
    writeDebug();
  }

  const startRun = () => {
    world = createWorld((Math.random() * 1e9) >>> 0);
    screen = 'play';
    audio.unlock(); audio.startMusic();
  };
  const handleEvents = () => {
    for (const ev of world.takeEvents()) {
      if (ev === 'jump') audio.jump();
      else if (ev === 'corn') audio.corn();
      else if (ev === 'near') audio.near();
      else if (ev === 'hit') audio.hit();
      else if (ev === 'caught') { audio.caught(); audio.stopMusic(); }
      else if (ev === 'escaped') { audio.escaped(); audio.stopMusic(); }
    }
  };
  function writeDebug() {
    const el = document.getElementById('state');
    if (!el) return;
    el.textContent = JSON.stringify({
      screen, distance: Math.floor(world.state.distance), score: world.state.score,
      hearts: world.state.hearts, over: world.state.over,
      escaped: world.state.escaped, caught: world.state.caught,
    });
  }

  const frame = (now) => {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += dt;
    const t = now / 1000;
    if (input.takeMute()) audio.toggleMute();

    if (screen === 'title') {
      while (accumulator >= STEP) {
        attract.step(STEP, { jumpPressed: false, jumpHeld: false, duckHeld: false, laneDelta: 0 });
        attract.takeEvents();
        if (attract.state.over) attract = createWorld(11);
        accumulator -= STEP;
      }
      if (input.takeConfirm()) startRun();
      drawRun(ctx, attract, t, { hud: false });
      drawTitleScreen(ctx, { time: t, best });
    } else if (screen === 'play') {
      if (input.takePause() && !testMode) { screen = 'paused'; audio.stopMusic(); }
      if (input.takeJump()) jumpQueued = true;
      const lane = input.takeLane();
      if (lane) laneQueued = lane;
      while (accumulator >= STEP && screen === 'play') {
        const ctl = {
          jumpPressed: jumpQueued, jumpHeld: input.jumpHeld(),
          duckHeld: input.duckHeld(), laneDelta: laneQueued,
        };
        jumpQueued = false; laneQueued = 0;
        world.step(STEP, ctl);
        handleEvents();
        accumulator -= STEP;
        if (world.state.over) { screen = 'over'; saveBest(world.state.score); writeDebug(); }
      }
      drawRun(ctx, world, t);
    } else if (screen === 'paused') {
      if (input.takePause() || input.takeConfirm()) { screen = 'play'; audio.startMusic(); }
      accumulator = 0;
      drawRun(ctx, world, t);
      drawPaused(ctx);
    } else { // over
      if (input.takeConfirm() && !testMode) startRun();
      accumulator = 0;
      drawRun(ctx, world, t);
      drawEndScreen(ctx, world, best);
    }
    if (params.get('debug')) writeDebug();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
