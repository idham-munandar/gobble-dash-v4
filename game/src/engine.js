// engine.js — the simulation: distance, speed, lanes, jumping, spawning,
// collisions, the farmer's pursuit, particles and the win/lose conditions.
import {
  BASE_SPEED, FARMER_CATCH_GAP, FARMER_START_GAP, GOAL_METERS, GRAVITY,
  JUMP_VY, LANE_Y, MAX_SPEED, PX_PER_METER, START_HEARTS, TURKEY_X, zoneAt,
} from './config.js';
import { KIND_CORN, KIND_KNIFE, KIND_OVEN, SPECS } from './obstacles.js';
import { makeRng, pick, range } from './random.js';

const OBSTACLE_KINDS = ['oven', 'knife', 'bale', 'fence'];

export function createWorld(seed) {
  const rng = makeRng(seed);
  const state = {
    time: 0, distance: 0, score: 0, corn: 0, hearts: START_HEARTS,
    lane: 1, laneBlend: 1, jumpY: 0, vy: 0, airborne: false, ducking: false,
    farmerGap: FARMER_START_GAP, invuln: 0, hurtFlash: 0,
    over: false, escaped: false, caught: false, zone: zoneAt(0).id,
  };
  let entities = [];
  let particles = [];
  let events = [];
  let nextSpawnAt = 320; // world px of the next spawn
  let worldPx = 0;

  const screenX = (e) => e.worldX - worldPx + TURKEY_X;
  const laneY = () => LANE_Y[state.lane] + (state.laneBlend - state.lane) * 0; // blend handled below
  const turkeyBaseY = () => {
    const a = LANE_Y[Math.max(0, Math.min(2, Math.round(state.laneBlend)))];
    return a;
  };

  function spawn() {
    const roll = rng();
    const lane = Math.floor(rng() * 3);
    if (roll < 0.24) {
      // A little corn trail in one lane.
      const n = 3 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) {
        entities.push({ kind: KIND_CORN, lane, worldX: worldPx + 1420 + i * 62, dead: false, scored: false });
      }
      nextSpawnAt = worldPx + 1420 + n * 62 + range(rng, 200, 340);
    } else {
      const kind = pick(rng, OBSTACLE_KINDS);
      entities.push({ kind, lane, worldX: worldPx + 1420, dead: false, scored: false });
      if (rng() < 0.3) entities.push({ kind: KIND_CORN, lane: (lane + 1) % 3, worldX: worldPx + 1560, dead: false, scored: false });
      nextSpawnAt = worldPx + 1420 + range(rng, 300, 470) - Math.min(90, state.distance * 0.05);
    }
  }

  function burst(x, y, colors, n, spread = 90) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y, vx: range(rng, -spread, spread), vy: range(rng, -160, -20),
        life: range(rng, 0.4, 0.9), age: 0, color: pick(rng, colors), size: range(rng, 3, 7),
      });
    }
  }

  function hit(entity) {
    entity.dead = true;
    state.hearts -= 1;
    state.farmerGap = Math.max(40, state.farmerGap - 108);
    state.invuln = 1.15;
    state.hurtFlash = 0.35;
    burst(TURKEY_X, turkeyBaseY() - 60, ['#f2e3c8', '#d9c9a8', '#fff6e0'], 14, 130);
    events.push('hit');
    if (state.hearts <= 0) finish(false);
  }

  function finish(escaped) {
    if (state.over) return;
    state.over = true;
    state.escaped = escaped;
    state.caught = !escaped;
    events.push(escaped ? 'escaped' : 'caught');
  }

  function step(dt, ctl) {
    if (state.over) { updateParticles(dt); return; }
    state.time += dt;
    const progress = Math.min(1, state.distance / GOAL_METERS);
    const speed = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * progress;
    worldPx += speed * dt;
    state.distance = worldPx / PX_PER_METER;
    state.score += Math.round(speed * dt * 0.06);

    // Lane steering: blend toward the target lane for a smooth sidestep.
    if (ctl.laneDelta) state.lane = Math.max(0, Math.min(2, state.lane + ctl.laneDelta));
    state.laneBlend += (state.lane - state.laneBlend) * Math.min(1, dt * 11);

    // Jump / duck.
    state.ducking = !!ctl.duckHeld && !state.airborne;
    if (ctl.jumpPressed && !state.airborne) {
      state.vy = JUMP_VY; state.airborne = true; events.push('jump');
    }
    if (state.airborne) {
      if (!ctl.jumpHeld && state.vy > 380) state.vy = 380; // variable jump height
      if (ctl.duckHeld) state.vy -= 2600 * dt; // fast-fall
      state.vy -= GRAVITY * dt;
      state.jumpY += state.vy * dt;
      if (state.jumpY <= 0) { state.jumpY = 0; state.vy = 0; state.airborne = false; }
    }

    // The farmer: corn pushes him back; time and stumbles close him in.
    state.farmerGap += (6 - progress * 13) * dt;
    state.farmerGap = Math.min(FARMER_START_GAP + 30, state.farmerGap);
    if (state.farmerGap <= FARMER_CATCH_GAP) { finish(false); return; }
    if (state.invuln > 0) state.invuln -= dt;
    if (state.hurtFlash > 0) state.hurtFlash -= dt;

    if (worldPx + 1420 >= nextSpawnAt && state.distance < GOAL_METERS - 30) spawn();
    entities = entities.filter((e) => !e.dead && screenX(e) > -180);

    const baseY = turkeyBaseY();
    for (const e of entities) {
      const sx = screenX(e);
      const sameLane = Math.abs(state.laneBlend - e.lane) < 0.55;
      if (e.kind === KIND_CORN) {
        if (sameLane && Math.abs(sx - TURKEY_X) < 48 && state.jumpY < 78) {
          e.dead = true; state.corn += 1; state.score += 25;
          state.farmerGap = Math.min(FARMER_START_GAP + 30, state.farmerGap + 30);
          burst(TURKEY_X + 20, baseY - 60, ['#ffd83e', '#fff3a3'], 8, 70);
          events.push('corn');
        }
        continue;
      }
      const spec = SPECS[e.kind];
      const overlap = Math.abs(sx - TURKEY_X) < spec.w / 2 + 30;
      if (overlap && sameLane && !e.scored) {
        const cleared = spec.ground ? state.jumpY > spec.clear : state.ducking || state.jumpY > 96;
        if (cleared) {
          e.scored = true; state.score += 10; events.push('near');
        } else if (state.invuln <= 0) {
          hit(e);
        }
      }
    }

    // Ambient drifting leaves.
    if (rng() < dt * 6) {
      particles.push({ x: 1300, y: range(rng, 60, 500), vx: -range(rng, 60, 140), vy: range(rng, 8, 34), life: 3.4, age: 0, color: pick(rng, ['#e8873a', '#d95f43', '#f2b04a']), size: range(rng, 4, 8), leaf: true });
    }
    updateParticles(dt);

    const z = zoneAt(state.distance).id;
    if (z !== state.zone) { state.zone = z; events.push('stage'); }
    if (state.distance >= GOAL_METERS) finish(true);
  }

  function updateParticles(dt) {
    for (const p of particles) {
      p.age += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (!p.leaf) p.vy += 420 * dt;
    }
    particles = particles.filter((p) => p.age < p.life && p.x > -30);
  }

  return {
    state,
    step,
    screenX,
    turkeyBaseY,
    gateScreenX: () => GOAL_METERS * PX_PER_METER - worldPx + TURKEY_X,
    entities: () => entities,
    particles: () => particles,
    addEntity: (kind, lane, aheadPx) => entities.push({ kind, lane, worldX: worldPx + aheadPx, dead: false, scored: false }),
    setDistance: (m) => { worldPx = m * PX_PER_METER; state.distance = m; },
    takeEvents: () => { const out = events; events = []; return out; },
    finish,
    speedNow: () => BASE_SPEED + (MAX_SPEED - BASE_SPEED) * Math.min(1, state.distance / GOAL_METERS),
  };
}
export { KIND_OVEN, KIND_KNIFE };
