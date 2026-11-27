// The turkey: run, jump, slide, hide in a haystack, collect corn and pie,
// and lose a life (and ground to the farmer) when it hits something.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  const turkey = {
    /** Screen x, fixed: the world scrolls past it. */
    x: TURKEY.x,
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    hiding: false,
    hideTimer: 0,
    lives: TURKEY.maxLives,
    invulnerable: 0,
    score: 0,
    corn: 0,
    runCycle: 0,
    facing: 1,
  };

  turkey.width = TURKEY.width;
  turkey.height = TURKEY.height;

  /** The turkey's collision box, shrunk a little so near misses feel fair. */
  turkey.box = function box() {
    const h = turkey.sliding ? TURKEY.height * 0.55 : TURKEY.height;
    return {
      x: turkey.x + 8,
      y: turkey.y + (TURKEY.height - h),
      w: TURKEY.width - 16,
      h,
    };
  };

  /** Track x (world coordinates) for the current camera offset. */
  turkey.trackX = function trackX(offset) {
    return offset + turkey.x;
  };

  turkey.jump = function jump(sound) {
    if (turkey.onGround && !turkey.hiding) {
      turkey.vy = -TURKEY.jumpSpeed;
      turkey.onGround = false;
      turkey.sliding = false;
      if (sound) sound.jump();
    }
  };

  turkey.slide = function slide(sound) {
    if (turkey.onGround && !turkey.hiding && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = TURKEY.slideTime;
      if (sound) sound.slide();
    }
  };

  turkey.hide = function hide() {
    turkey.hiding = true;
    turkey.hideTimer = 0;
    turkey.sliding = false;
  };

  turkey.unhide = function unhide() {
    turkey.hiding = false;
  };

  /** Lose a life to an obstacle. Returns false when the turkey is out of lives. */
  turkey.hurt = function hurt(sound) {
    if (turkey.invulnerable > 0 || turkey.hiding) return true;
    turkey.lives -= 1;
    turkey.invulnerable = TURKEY.invulnerable;
    if (sound) sound.hit();
    return turkey.lives > 0;
  };

  turkey.update = function update(dt, input, sound) {
    if (turkey.hiding) {
      turkey.hideTimer += dt;
      return;
    }
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    if (turkey.slideTimer > 0) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (input.wasPressed(' ', 'arrowup', 'w')) turkey.jump(sound);
    if (input.wasPressed('arrowdown', 's')) turkey.slide(sound);
    // A little left/right nudge so the player can line up a jump or a hide.
    if (input.isHeld('arrowleft', 'a')) turkey.x = Math.max(140, turkey.x - 260 * dt);
    if (input.isHeld('arrowright', 'd')) turkey.x = Math.min(520, turkey.x + 260 * dt);
    else if (!input.isHeld('arrowleft', 'a')) turkey.x += (TURKEY.x - turkey.x) * 1.6 * dt;

    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    const floor = FIELD.groundY - TURKEY.height;
    if (turkey.y >= floor) {
      turkey.y = floor;
      turkey.vy = 0;
      turkey.onGround = true;
    } else {
      turkey.onGround = false;
    }
    if (turkey.onGround) turkey.runCycle += dt * 11;
  };

  return turkey;
}
