// Turkey Run: the game loop, states and collisions. The turkey runs right,
// the farmer chases from the left, and 1500 m of farmyard, barn and kitchen
// stand between the turkey and the forest.

import { BEST_KEY, FIELD, GOAL_DISTANCE, STEP, TURKEY } from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { createWorld, stageAt, PX_PER_METRE } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { applyShot } from './shots.js';
import {
  drawBackground,
  drawTurkey,
  drawFarmer,
  drawObstacle,
  drawPickup,
  drawHaystack,
  drawDecoration,
  drawHUD,
  drawTitle,
  drawEnd,
  drawPaused,
} from './render.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = new Input(canvas);
const sound = new SoundFX();

const game = {
  state: 'title',
  time: 0,
  frozen: false,
  best: 0,
  bonus: 0,
  world: createWorld(seed),
  turkey: createTurkey(),
  farmer: createFarmer(),
};
try {
  game.best = Number(window.localStorage.getItem(BEST_KEY) || '0') || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem(BEST_KEY, String(game.best));
  } catch {
    // Storage may be unavailable; the best score is a nicety, not the game.
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleBox(obstacle) {
  if (obstacle.type === 'knife') {
    const pivotX = obstacle.x + 17;
    const tipX = pivotX + Math.sin(obstacle.phase) * 95;
    return { x: tipX - 12, y: FIELD.groundY - 150 + 42, w: 24, h: 108 };
  }
  const h = obstacle.type === 'rollingPin' ? 30 : obstacle.height;
  return { x: obstacle.x + 4, y: FIELD.groundY - h, w: obstacle.width - 8, h };
}

function startRun() {
  game.world = createWorld(seed + Math.floor(Math.random() * 100000));
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.bonus = 0;
  game.state = 'playing';
  sound.gobble();
  setStatus('Running! Jump the fences, dodge the knives, reach the forest.');
}

function endRun(won) {
  game.state = won ? 'escaped' : 'caught';
  if (game.turkey.score > game.best) {
    game.best = game.turkey.score;
    saveBest();
  }
  if (won) sound.win();
  else sound.lose();
  setStatus(won ? 'Escaped! The turkey is free.' : 'Caught! The farmer got the turkey.');
}

function setStatus(message) {
  if (statusEl) statusEl.textContent = message;
}

function update(dt) {
  const { turkey, farmer, world } = game;
  if (input.wasPressed('p')) {
    if (game.state === 'playing') {
      game.state = 'paused';
      setStatus('Paused.');
    } else if (game.state === 'paused') {
      game.state = 'playing';
      setStatus('Running!');
    }
  }
  if (input.wasPressed('m')) {
    const muted = sound.toggleMute();
    setStatus(muted ? 'Sound off.' : 'Sound on.');
  }
  if (game.state === 'title') {
    if (input.wasPressed('enter', ' ') || input.clicked) startRun();
    world.update(dt, 60);
    return;
  }
  if (game.state === 'paused') return;
  if (game.state === 'caught' || game.state === 'escaped') {
    if (input.wasPressed('r', 'enter', ' ') || input.clicked) startRun();
    return;
  }

  // Playing.
  const speed = TURKEY.runSpeed + Math.min(140, world.distance * 0.09);
  const hiding = turkey.hiding;

  if (input.wasPressed('e') && !hiding) {
    const trackX = turkey.trackX(world.offset);
    const nearHay = world.haystacks.some(
      (h) => trackX + TURKEY.width > h.x - 40 && trackX < h.x + h.width + 40,
    );
    if (nearHay) {
      turkey.hide();
      setStatus('Hidden in the haystack! The farmer is searching...');
    }
  }

  turkey.update(dt, input, sound);
  if (hiding) {
    // The farmer runs up to the haystack, then searches it.
    if (farmer.state === 'chasing') {
      farmer.gap = Math.max(20, farmer.gap - speed * dt);
      if (farmer.gap <= 30) farmer.search();
    }
    farmer.update(dt, turkey, 0, sound);
  } else {
    world.update(dt, speed);
    farmer.update(dt, turkey, speed, sound);
    game.turkey.score = Math.floor(world.distance) * 5 + turkey.corn * 10 + game.bonus;
  }

  // Pickups.
  const tbox = turkey.box();
  const trackX = turkey.trackX(world.offset);
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    const dx = pickup.x + 14 - (trackX + 32);
    const dy = pickup.y - (turkey.y + 30);
    if (Math.abs(dx) < 42 && Math.abs(dy) < 46) {
      pickup.taken = true;
      turkey.corn += 1;
      if (pickup.kind === 'feather') {
        game.bonus += 50;
        sound.feather();
      } else if (pickup.kind === 'pie') {
        game.bonus += 25;
        turkey.lives = Math.min(TURKEY.maxLives, turkey.lives + 1);
        sound.pickup();
      } else {
        sound.pickup();
        farmer.fallBehind();
      }
    }
  }

  // Obstacles.
  for (const obstacle of world.obstacles) {
    const obox = obstacleBox(obstacle);
    const screenBox = { x: obox.x - world.offset, y: obox.y, w: obox.w, h: obox.h };
    if (obstacle.type === 'knife' && turkey.sliding) continue;
    if (boxesOverlap(tbox, screenBox)) {
      const alive = turkey.hurt(sound);
      farmer.closeIn();
      // Knock the obstacle aside so one hit cannot drain every life.
      obstacle.x = -10000;
      if (!alive) {
        endRun(false);
        return;
      }
    }
  }

  if (farmer.state === 'grabbing') {
    endRun(false);
    return;
  }
  if (world.distance >= GOAL_DISTANCE) {
    endRun(true);
  }
}

function render() {
  const { turkey, farmer, world } = game;
  const stage = stageAt(world.distance);
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawBackground(ctx, stage, world.offset, game.time);
  for (const decoration of world.decorations) drawDecoration(ctx, decoration, world.offset);
  for (const haystack of world.haystacks) drawHaystack(ctx, haystack, world.offset, turkey.hiding);
  for (const pickup of world.pickups) drawPickup(ctx, pickup, world.offset, game.time);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, world.offset);
  drawFarmer(ctx, farmer, turkey.x, game.time);
  drawTurkey(ctx, turkey, game.time);
  if (game.state === 'playing' || game.state === 'paused') drawHUD(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game.best);
  if (game.state === 'caught') drawEnd(ctx, false, turkey.score, game.best);
  if (game.state === 'escaped') drawEnd(ctx, true, turkey.score, game.best);
  if (game.state === 'paused') drawPaused(ctx);
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  game.time += dt;
  if (game.frozen) {
    // A screenshot pose: only the knife keeps swinging.
    for (const obstacle of game.world.obstacles) {
      if (obstacle.type === 'knife') obstacle.phase += dt * 2.4;
    }
  } else {
    accumulator += dt;
    while (accumulator >= STEP) {
      update(STEP);
      accumulator -= STEP;
    }
  }
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shot) applyShot(game, shot, seed);
setStatus('Turkey Run: press Enter to start running from the farmer.');
// Debug handle for automated playtesting (read-only from the console).
window.__turkeyRun = game;
requestAnimationFrame(frame);
