// shots.js — deterministic screenshot scenes behind ?shot=title|farm|orchard|end.
// Each scene builds a real world, runs the real simulation briefly with a
// simple pilot, then poses the exact frame the screenshot needs (a named
// obstacle ahead, the farmer in frame) using the engine's own hooks.
import { createWorld } from './engine.js';
import { KIND_KNIFE, KIND_OVEN } from './obstacles.js';

const STEP = 1 / 60;
const IDLE = { jumpPressed: false, jumpHeld: false, duckHeld: false, laneDelta: 0 };

function run(world, seconds, ctl = IDLE) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) { world.step(STEP, ctl); world.takeEvents(); }
}

export function stageShot(name, seed = 11) {
  const world = createWorld(seed);
  const s = world.state;
  if (name === 'farm') {
    run(world, 2.2);
    world.setDistance(196);
    s.score = 1240; s.corn = 6; s.farmerGap = 218;
    s.jumpY = 66; s.airborne = true;
    world.addEntity(KIND_OVEN, s.lane, 356);
    world.addEntity(KIND_KNIFE, (s.lane + 1) % 3, 620);
    run(world, 0.12);
    s.jumpY = 66; s.airborne = true; s.farmerGap = 218;
    return { world, screen: 'play' };
  }
  if (name === 'orchard') {
    run(world, 2.2);
    world.setDistance(618);
    s.score = 3980; s.corn = 14; s.hearts = 2; s.farmerGap = 205;
    s.ducking = true;
    world.addEntity(KIND_KNIFE, s.lane, 330);
    world.addEntity(KIND_OVEN, (s.lane + 2) % 3, 700);
    run(world, 0.1);
    s.ducking = true; s.farmerGap = 205;
    return { world, screen: 'play' };
  }
  if (name === 'end') {
    run(world, 2.2);
    world.setDistance(1196);
    s.score = 8450; s.corn = 23; s.farmerGap = 260;
    run(world, 0.4);
    if (!s.over) world.finish(true);
    return { world, screen: 'over' };
  }
  // title: a lively farm scene behind the title card.
  run(world, 2.6);
  s.farmerGap = 238;
  return { world, screen: 'title' };
}
