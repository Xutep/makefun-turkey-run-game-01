// The road ahead: stages, obstacles, pickups and haystacks, generated from a
// seeded random so the same seed always builds the same farm, barn and kitchen.
// Everything lives in track coordinates; the camera shows a 1280-wide window
// of the track, with the turkey fixed near the left of the screen.

import { FIELD, GOAL_DISTANCE, OBSTACLE, STAGES } from './config.js';
import { createRandom, pick, range } from './random.js';

/** Pixels of track per metre of distance. */
export const PX_PER_METRE = 50;

/** Which stage a distance in metres belongs to. */
export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    seed,
    offset: 0,
    distance: 0,
    obstacles: [],
    pickups: [],
    haystacks: [],
    decorations: [],
    nextSpawnX: 900,
    nextDecorX: 200,
    nextHayX: 2600,
  };

  function obstacleTypesFor(stageIndex) {
    if (stageIndex === 0) return ['fence', 'fence', 'hayBale', 'fence'];
    if (stageIndex === 1) return ['fence', 'hayBale', 'crate', 'crate', 'knife'];
    return ['oven', 'knife', 'rollingPin', 'crate', 'oven', 'knife'];
  }

  function spawnCluster(x) {
    const stageIndex = STAGES.indexOf(stageAt(world.distance + x / PX_PER_METRE));
    const type = pick(random, obstacleTypesFor(stageIndex));
    const spec = OBSTACLE[type];
    const obstacle = { type, x, width: spec.width, height: spec.height, phase: random() * Math.PI * 2 };
    if (type === 'rollingPin') obstacle.vx = -140 - random() * 80;
    world.obstacles.push(obstacle);
    // A corn arc over a jumpable obstacle rewards the jump.
    if (type === 'fence' || type === 'hayBale' || type === 'crate') {
      for (let i = -1; i <= 1; i++) {
        world.pickups.push({
          kind: 'corn',
          x: x + spec.width / 2 + i * 34,
          y: FIELD.groundY - 150 - Math.abs(i) * -22 - 40,
          taken: false,
        });
      }
    }
    // A golden feather floats high above some obstacles.
    if (random() < 0.3) {
      world.pickups.push({ kind: 'feather', x: x + 130, y: FIELD.groundY - 260, taken: false });
    }
  }

  function spawnGroundCorn(x) {
    const n = 3 + Math.floor(random() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({ kind: 'corn', x: x + i * 44, y: FIELD.groundY - 46, taken: false });
    }
  }

  function spawnPie(x) {
    world.pickups.push({ kind: 'pie', x, y: FIELD.groundY - 44, taken: false });
  }

  function spawnDecoration(x) {
    const kind = pick(random, ['tree', 'pumpkin', 'fencePost', 'tree', 'pumpkin', 'barrel']);
    world.decorations.push({ kind, x, wobble: random() * Math.PI * 2 });
  }

  function spawnHaystack(x) {
    world.haystacks.push({ x, width: 110, height: 78 });
  }

  /** Advance the track by dt seconds at the given scroll speed (px/s). */
  world.update = function update(dt, speedPx) {
    world.offset += speedPx * dt;
    world.distance = world.offset / PX_PER_METRE;

    while (world.nextSpawnX - world.offset < FIELD.width + 500) {
      const x = world.nextSpawnX;
      const roll = random();
      if (roll < 0.62) {
        spawnCluster(x);
      } else if (roll < 0.85) {
        spawnGroundCorn(x);
      } else {
        spawnPie(x);
      }
      const gap = Math.max(300, 640 - world.distance * 0.22 + random() * 260);
      world.nextSpawnX += gap;
    }
    while (world.nextDecorX - world.offset < FIELD.width + 200) {
      spawnDecoration(world.nextDecorX);
      world.nextDecorX += 180 + random() * 320;
    }
    while (world.nextHayX - world.offset < FIELD.width + 500) {
      spawnHaystack(world.nextHayX);
      world.nextHayX += 2600 + random() * 2200;
    }

    for (const obstacle of world.obstacles) {
      if (obstacle.type === 'rollingPin') obstacle.x += obstacle.vx * dt;
      if (obstacle.type === 'knife') obstacle.phase += dt * 2.4;
    }

    const behind = world.offset - 400;
    world.obstacles = world.obstacles.filter((o) => o.x + o.width > behind);
    world.pickups = world.pickups.filter((p) => !p.taken && p.x > behind);
    world.haystacks = world.haystacks.filter((h) => h.x + h.width > behind);
    world.decorations = world.decorations.filter((d) => d.x > behind);
  };

  /** The obstacle the turkey is about to meet, if any, in track coords. */
  world.obstacleAhead = function obstacleAhead(turkeyTrackX, lookAhead) {
    let best = null;
    for (const o of world.obstacles) {
      if (o.x + o.width >= turkeyTrackX && o.x <= turkeyTrackX + lookAhead) {
        if (!best || o.x < best.x) best = o;
      }
    }
    return best;
  };

  return world;
}
