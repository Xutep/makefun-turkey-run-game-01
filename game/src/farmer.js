// The farmer: he runs in from the left, closes in whenever the turkey
// stumbles, and grabs the turkey when the gap closes. Hide in a haystack
// and he stops to search, giving the turkey room to breathe again.

import { FARMER, FIELD } from './config.js';

export function createFarmer() {
  const farmer = {
    /** Gap in pixels between the farmer and the turkey. */
    gap: 260,
    state: 'chasing',
    searchTimer: 0,
    runCycle: 0,
    grabbing: 0,
  };

  /** Called when the turkey hits an obstacle: the farmer gains ground. */
  farmer.closeIn = function closeIn() {
    farmer.gap = Math.max(0, farmer.gap - FARMER.catchUpPerHit);
  };

  /** Called when the turkey grabs corn: a nibble of breathing room. */
  farmer.fallBehind = function fallBehind() {
    farmer.gap = Math.min(420, farmer.gap + FARMER.fallBehindPerCorn);
  };

  /** The farmer reaches a haystack the turkey is hiding in and searches it. */
  farmer.search = function search() {
    farmer.state = 'searching';
    farmer.searchTimer = FARMER.searchTime;
  };

  farmer.update = function update(dt, turkey, speedPx, sound) {
    farmer.runCycle += dt * 10;
    if (farmer.state === 'searching') {
      farmer.searchTimer -= dt;
      if (farmer.searchTimer <= 0) {
        farmer.state = 'chasing';
        farmer.gap = 300;
        turkey.unhide();
      }
      return;
    }
    if (turkey.hiding) return;
    // Clean running slowly opens the gap; stumbling closes it fast.
    const drift = (speedPx - FARMER.baseSpeed) * dt;
    farmer.gap = Math.max(0, Math.min(460, farmer.gap + drift));
    if (farmer.gap < 130 && sound) sound.alarm(dt);
    if (farmer.gap <= FARMER.grabRange) {
      farmer.state = 'grabbing';
      farmer.grabbing = 0.6;
    }
  };

  /** Screen x of the farmer, from the turkey's screen x and the gap. */
  farmer.screenX = function screenX(turkeyX) {
    return turkeyX - farmer.gap - FARMER.width;
  };

  farmer.groundY = FIELD.groundY;

  return farmer;
}
