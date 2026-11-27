// Screenshot scenes: deterministic poses of the game for screenshots/.
// ?shot=start shows the title screen, ?shot=play a run in the barn stage
// with the farmer closing in, ?shot=end the escaped screen. The seed in the
// query makes the same scene render the same way every time.

import { FIELD, GOAL_DISTANCE, TURKEY } from './config.js';
import { PX_PER_METRE } from './world.js';

export function applyShot(game, shot, seed) {
  if (shot === 'start') {
    game.state = 'title';
    game.world.update(0, 0);
    return;
  }
  if (shot === 'play') {
    game.state = 'playing';
    game.frozen = true;
    // Mid-run in the barn stage, 620 m in, with the farmer right behind.
    game.world.offset = 620 * PX_PER_METRE;
    game.world.distance = 620;
    game.world.update(0, 0);
    game.turkey.score = 1240;
    game.turkey.corn = 12;
    game.turkey.y = FIELD.groundY - TURKEY.height - 70;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.farmer.gap = 108;
    // A swinging carving knife and a corn arc right ahead, for drama.
    game.world.obstacles.push({
      type: 'knife',
      x: game.world.offset + 720,
      width: 34,
      height: 150,
      phase: 0.9,
    });
    for (let i = -1; i <= 1; i++) {
      game.world.pickups.push({
        kind: 'corn',
        x: game.world.offset + 560 + i * 34,
        y: FIELD.groundY - 150 + Math.abs(i) * 22,
        taken: false,
      });
    }
    game.world.haystacks.push({ x: game.world.offset + 1050, width: 110, height: 78 });
    return;
  }
  if (shot === 'end') {
    game.state = 'escaped';
    game.frozen = true;
    game.world.offset = GOAL_DISTANCE * PX_PER_METRE;
    game.world.distance = GOAL_DISTANCE;
    game.world.update(0, 0);
    game.turkey.score = 15240;
    game.turkey.corn = 38;
    game.best = Math.max(game.best, 15240);
  }
  if (shot === 'caught') {
    game.state = 'caught';
    game.frozen = true;
    game.world.offset = 480 * PX_PER_METRE;
    game.world.distance = 480;
    game.world.update(0, 0);
    game.turkey.score = 2310;
    game.turkey.corn = 9;
    game.turkey.lives = 0;
    game.farmer.gap = 60;
    game.farmer.state = 'grabbing';
    game.best = Math.max(game.best, 2310);
  }
}
