// All drawing: the autumn farm, barn and kitchen, the turkey, the farmer,
// the obstacles and pickups, the HUD, and the title and end screens.
// Everything is drawn with canvas shapes so the game needs no image files.

import { FIELD, PALETTE, TURKEY, FARMER, OBSTACLE, GOAL_DISTANCE } from './config.js';
import { stageAt } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 800} ${size}px ${'Trebuchet MS'}, 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = 'rgba(40, 20, 8, 0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.heart : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** Sky, sun, clouds, hills and ground for the current stage. */
export function drawBackground(ctx, stage, offset, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.62, stage.sky[1]);
  grad.addColorStop(1, stage.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Low autumn sun.
  const sunX = 1050 - (offset * 0.02) % 200;
  const sunY = 120;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ellipse(ctx, sunX, sunY, 46, 46, '#ffe9a8');

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 247, 230, 0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 - offset * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + (i % 3) * 52;
    ellipse(ctx, cx, cy, 62, 20, 'rgba(255,247,230,0.85)');
    ellipse(ctx, cx + 42, cy + 6, 44, 16, 'rgba(255,247,230,0.85)');
    ellipse(ctx, cx - 44, cy + 8, 40, 14, 'rgba(255,247,230,0.85)');
  }

  // Rolling hills, two parallax layers.
  ctx.fillStyle = 'rgba(93, 138, 60, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= FIELD.width; x += 40) {
    ctx.lineTo(x, 500 + Math.sin((x + offset * 0.3) / 220) * 26);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(70, 105, 45, 0.8)';
  ctx.beginPath();
  ctx.moveTo(0, 580);
  for (let x = 0; x <= FIELD.width; x += 40) {
    ctx.lineTo(x, 556 + Math.sin((x + offset * 0.55) / 170 + 2) * 20);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();

  // Distant barn silhouette in the farmyard, kitchen window glow later.
  if (stage.name === 'THE FARMYARD') {
    const bx = 880 - ((offset * 0.55) % 1600);
    ctx.fillStyle = 'rgba(122, 60, 30, 0.85)';
    ctx.fillRect(bx, 430, 150, 130);
    ctx.beginPath();
    ctx.moveTo(bx - 12, 432);
    ctx.lineTo(bx + 75, 372);
    ctx.lineTo(bx + 162, 432);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.9)';
    ctx.fillRect(bx + 62, 490, 26, 34);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 14);
  // Scattered leaves and pebbles that scroll with the world.
  for (let i = 0; i < 46; i++) {
    const lx = ((i * 173 - offset) % 1400 + 1400) % 1400 - 60;
    const ly = FIELD.groundY + 24 + ((i * 53) % 66);
    ctx.fillStyle = ['#d2691e', '#e8a33c', '#c0392b', '#8a6a4a'][i % 4];
    ctx.beginPath();
    ctx.ellipse(lx, ly, 6, 3.5, (i % 5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kitchen stage: checkered floor tiles and a window.
  if (stage.name === 'THE KITCHEN') {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let x = 0; x < FIELD.width; x += 80) {
      ctx.fillRect(x, FIELD.groundY + 40, 40, 60);
    }
  }
}

function drawTurkeyShape(ctx, x, y, scale, runCycle, sliding, blink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (sliding) ctx.rotate(-0.28);
  const legSwing = Math.sin(runCycle) * 9;
  // Legs.
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 34);
  ctx.lineTo(-6 + legSwing, 52);
  ctx.moveTo(8, 34);
  ctx.lineTo(8 - legSwing, 52);
  ctx.stroke();
  // Tail fan.
  for (let i = 0; i < 5; i++) {
    const angle = -1.15 + i * 0.5;
    ctx.save();
    ctx.translate(-14, 6);
    ctx.rotate(angle);
    ellipse(ctx, 0, -26, 9, 26, PALETTE.turkeyTail[i % PALETTE.turkeyTail.length]);
    ctx.restore();
  }
  // Body.
  ellipse(ctx, 0, 8, 34, 26, PALETTE.turkeyBody);
  ellipse(ctx, -6, 16, 24, 16, PALETTE.turkeyDark);
  // Wing.
  ctx.save();
  ctx.translate(-2, 6);
  ctx.rotate(Math.sin(runCycle * 0.9) * 0.25 - 0.2);
  ellipse(ctx, 0, 0, 20, 11, PALETTE.turkeyDark);
  ctx.restore();
  // Head and neck.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(28, -22, 9, 20, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 34, -38, 15, 13, PALETTE.turkeyHead);
  // Beak.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(44, -42);
  ctx.lineTo(60, -36);
  ctx.lineTo(44, -32);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(42, -28, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#241505';
  ellipse(ctx, 36, -42, blink ? 3.4 : 2.6, blink ? 0.8 : 3.4, '#241505');
  ctx.restore();
}

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hiding) return;
  const blink = Math.floor(time * 0.7) % 4 === 0;
  const flicker = turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  if (flicker) ctx.globalAlpha = 0.35;
  drawTurkeyShape(ctx, turkey.x + 32, turkey.y + 30, 1, turkey.runCycle, turkey.sliding, blink);
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, farmer, turkeyX, time) {
  const fx = farmer.screenX(turkeyX);
  if (fx < -140 || fx > FIELD.width + 40) return;
  const fy = FIELD.groundY;
  const swing = Math.sin(farmer.runCycle) * 12;
  const grabbing = farmer.state === 'grabbing';
  ctx.save();
  ctx.translate(fx + FARMER.width / 2, fy);
  // Legs.
  ctx.strokeStyle = '#241505';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = PALETTE.farmerOveralls;
  rr(ctx, -22, -96, 44, 48, 8);
  ctx.fill();
  ctx.fillRect(-22, -78, 12, 26);
  ctx.fillRect(10, -78, 12, 26);
  // Shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -24, -118, 48, 28, 8);
  ctx.fill();
  // Arms reaching forward (or searching).
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (farmer.state === 'searching') {
    ctx.moveTo(-20, -108);
    ctx.lineTo(-38, -88);
    ctx.moveTo(20, -108);
    ctx.lineTo(38, -88);
  } else {
    ctx.moveTo(16, -110);
    ctx.lineTo(46, -96 + (grabbing ? 6 : Math.sin(time * 6) * 4));
    ctx.moveTo(16, -100);
    ctx.lineTo(44, -80);
  }
  ctx.stroke();
  // Hands.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 48, grabbing ? -88 : -94, 7, 7, PALETTE.farmerSkin);
  ellipse(ctx, 46, -78, 7, 7, PALETTE.farmerSkin);
  // Head, moustache, hat.
  ellipse(ctx, 0, -132, 17, 18, PALETTE.farmerSkin);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-14, -126, 28, 5);
  ellipse(ctx, 0, -122, 12, 4, '#5a3a1a');
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -146, 24, 7, PALETTE.farmerHat);
  ctx.fillRect(-13, -164, 26, 18);
  ctx.restore();
  if (farmer.state === 'searching') {
    text(ctx, '?', fx + FARMER.width / 2, fy - 190, 44, '#ffd60a', 'center', 900);
  }
}

export function drawObstacle(ctx, obstacle, offset) {
  const x = obstacle.x - offset;
  const y = FIELD.groundY;
  const spec = OBSTACLE[obstacle.type];
  if (x + spec.width < -20 || x > FIELD.width + 20) return;
  if (obstacle.type === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y - 74, 10, 74);
    ctx.fillRect(x + 36, y - 74, 10, 74);
    ctx.fillStyle = '#a06a35';
    ctx.fillRect(x - 4, y - 66, 54, 10);
    ctx.fillRect(x - 4, y - 40, 54, 10);
    ctx.fillStyle = '#c98a4a';
    ctx.fillRect(x - 4, y - 66, 54, 3);
  } else if (obstacle.type === 'hayBale') {
    ctx.fillStyle = '#d9a441';
    rr(ctx, x, y - 62, 84, 62, 18);
    ctx.fill();
    ctx.strokeStyle = '#b5822e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 42, y - 31, 20, 0.4, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 42, y - 31, 10, 0.6, Math.PI * 1.8);
    ctx.stroke();
  } else if (obstacle.type === 'crate') {
    ctx.fillStyle = '#9a6b33';
    ctx.fillRect(x, y - 70, 70, 70);
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 3, y - 67, 64, 64);
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 67);
    ctx.lineTo(x + 67, y - 3);
    ctx.moveTo(x + 67, y - 67);
    ctx.lineTo(x + 3, y - 3);
    ctx.stroke();
  } else if (obstacle.type === 'oven') {
    // Hot oven with fire glowing in its door.
    const flicker = Math.sin(Date.now() / 90) * 4;
    ctx.fillStyle = PALETTE.ovenBody;
    rr(ctx, x, y - 96, 110, 96, 8);
    ctx.fill();
    ctx.fillStyle = '#3a3a42';
    ctx.fillRect(x + 8, y - 26, 94, 26);
    const fire = ctx.createLinearGradient(0, y - 88, 0, y - 30);
    fire.addColorStop(0, '#ffd60a');
    fire.addColorStop(1, PALETTE.ovenFire);
    ctx.fillStyle = fire;
    rr(ctx, x + 18, y - 84, 74, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#ff9e2e';
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 34);
    ctx.quadraticCurveTo(x + 46, y - 66 - flicker, x + 55, y - 34);
    ctx.quadraticCurveTo(x + 64, y - 58 - flicker, x + 72, y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e2e34';
    ctx.fillRect(x + 30, y - 118, 50, 24);
    text(ctx, 'HOT!', x + 55, y - 106, 13, '#fff7e6', 'center', 900);
  } else if (obstacle.type === 'knife') {
    // A carving knife swinging from a hook above.
    const angle = Math.sin(obstacle.phase) * 0.55;
    ctx.save();
    ctx.translate(x + 17, y - 150);
    ctx.rotate(angle);
    ctx.strokeStyle = '#8a8a92';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.knifeHandle;
    rr(ctx, -7, 0, 14, 42, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-8, 42);
    ctx.lineTo(8, 42);
    ctx.lineTo(8, 128);
    ctx.quadraticCurveTo(0, 150, -8, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 48);
    ctx.lineTo(-3, 120);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#5a5a62';
    ellipse(ctx, x + 17, y - 192, 8, 5, '#5a5a62');
  } else if (obstacle.type === 'rollingPin') {
    ctx.save();
    ctx.translate(x + 32, y - 15);
    ctx.rotate((Date.now() / 240) % (Math.PI * 2));
    ctx.fillStyle = '#c98a4a';
    rr(ctx, -28, -11, 56, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-38, -5, 12, 10);
    ctx.fillRect(26, -5, 12, 10);
    ctx.restore();
  }
}

export function drawPickup(ctx, pickup, offset, time) {
  const x = pickup.x - offset;
  if (x < -30 || x > FIELD.width + 30) return;
  const bob = Math.sin(time * 3 + pickup.x * 0.01) * 4;
  if (pickup.kind === 'corn') {
    ctx.save();
    ctx.translate(x, pickup.y + bob);
    ctx.rotate(Math.sin(time * 2 + pickup.x) * 0.15);
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-20, 22);
    ctx.lineTo(-6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(20, 22);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 0, -2, 13, 20, PALETTE.corn);
    ctx.strokeStyle = '#d9a41e';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6, -18);
      ctx.lineTo(i * 6, 14);
      ctx.stroke();
    }
    ctx.restore();
  } else if (pickup.kind === 'pie') {
    ctx.save();
    ctx.translate(x, pickup.y + bob);
    ellipse(ctx, 0, 0, 22, 12, PALETTE.pie);
    ctx.fillStyle = '#e8a33c';
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(20, -4);
    ctx.lineTo(0, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff7e6';
    ellipse(ctx, 0, -16, 5, 4, '#fff7e6');
    ctx.restore();
  } else if (pickup.kind === 'feather') {
    ctx.save();
    ctx.translate(x, pickup.y + bob);
    ctx.rotate(0.5 + Math.sin(time * 2) * 0.1);
    const grad = ctx.createLinearGradient(0, -24, 0, 24);
    grad.addColorStop(0, '#ffe9a8');
    grad.addColorStop(1, PALETTE.feather);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 28);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHaystack(ctx, haystack, offset, hiding) {
  const x = haystack.x - offset;
  if (x + haystack.width < -20 || x > FIELD.width + 20) return;
  ctx.fillStyle = '#c9973a';
  ctx.beginPath();
  ctx.moveTo(x, FIELD.groundY);
  ctx.quadraticCurveTo(x + 10, FIELD.groundY - 92, x + 55, FIELD.groundY - 92);
  ctx.quadraticCurveTo(x + 100, FIELD.groundY - 92, x + 110, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a67c28';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i * 18, FIELD.groundY - 8);
    ctx.quadraticCurveTo(x + 18 + i * 18, FIELD.groundY - 46, x + 30 + i * 14, FIELD.groundY - 78);
    ctx.stroke();
  }
  if (hiding) {
    text(ctx, 'HIDDEN!', x + 55, FIELD.groundY - 116, 18, '#fff7e6', 'center', 900);
  } else {
    text(ctx, 'HIDE [E]', x + 55, FIELD.groundY - 116, 14, '#ffe9a8', 'center', 800);
  }
}

export function drawDecoration(ctx, decoration, offset) {
  const x = decoration.x - offset;
  if (x < -80 || x > FIELD.width + 80) return;
  const y = FIELD.groundY;
  if (decoration.kind === 'tree') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 6, y - 90, 12, 90);
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x, y - 110, 42, 36, '#c0392b');
    ellipse(ctx, x - 26, y - 92, 26, 22, '#d2691e');
    ellipse(ctx, x + 26, y - 92, 26, 22, '#e8a33c');
  } else if (decoration.kind === 'pumpkin') {
    ctx.fillStyle = '#d2691e';
    ellipse(ctx, x, y - 16, 22, 16, '#d2691e');
    ctx.strokeStyle = '#a0522d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 28);
    ctx.quadraticCurveTo(x - 10, y - 6, x - 8, y - 4);
    ctx.moveTo(x + 8, y - 28);
    ctx.quadraticCurveTo(x + 10, y - 6, x + 8, y - 4);
    ctx.stroke();
    ctx.fillStyle = '#5d8a3c';
    ctx.fillRect(x - 2, y - 34, 4, 10);
  } else if (decoration.kind === 'fencePost') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y - 46, 8, 46);
    ctx.fillRect(x - 30, y - 38, 68, 6);
  } else if (decoration.kind === 'barrel') {
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, x - 16, y - 44, 32, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 32);
    ctx.lineTo(x + 16, y - 32);
    ctx.moveTo(x - 16, y - 12);
    ctx.lineTo(x + 16, y - 12);
    ctx.stroke();
  }
}

export function drawHUD(ctx, game) {
  const { turkey, farmer, world } = game;
  const stage = stageAt(world.distance);
  // Top bar.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 14, 12, FIELD.width - 28, 64, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  rr(ctx, 14, 12, FIELD.width - 28, 64, 12);
  ctx.stroke();
  text(ctx, `SCORE ${turkey.score}`, 40, 44, 26, PALETTE.text, 'left', 900);
  text(ctx, `${Math.floor(world.distance)} m / ${GOAL_DISTANCE} m`, 330, 44, 26, '#ffe9a8', 'left', 900);
  // Hearts.
  for (let i = 0; i < TURKEY.maxLives; i++) {
    heart(ctx, 640 + i * 36, 44, 26, i < turkey.lives);
  }
  // Stage + progress to the forest.
  text(ctx, stage.name, 900, 34, 20, PALETTE.text, 'left', 900);
  const progress = Math.min(1, world.distance / GOAL_DISTANCE);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 900, 52, 220, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#5d8a3c';
  rr(ctx, 900, 52, 220 * progress, 10, 5);
  ctx.fill();
  text(ctx, 'FOREST 🌲', 1130, 57, 13, '#bfe3a0', 'left', 800);
  // Farmer proximity warning.
  if (farmer.gap < 130 && game.state === 'playing') {
    const flash = Math.floor(game.time * 6) % 2 === 0;
    if (flash) text(ctx, '⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', FIELD.width / 2, 108, 26, PALETTE.danger, 'center', 900);
  }
  if (turkey.corn > 0) {
    text(ctx, `🌽 x${turkey.corn}`, 40, 100, 18, '#ffe9a8', 'left', 800);
  }
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Big friendly turkey mascot.
  drawTurkeyShape(ctx, FIELD.width / 2, 268, 1.9, 0, false, false);
  text(ctx, 'TURKEY RUN', FIELD.width / 2, 96, 84, '#ffd60a', 'center', 900);
  text(ctx, 'THE GREAT THANKSGIVING ESCAPE', FIELD.width / 2, 158, 30, PALETTE.text, 'center', 800);
  text(ctx, 'The farmer wants you for dinner. Run 1500 m to the forest!', FIELD.width / 2, 420, 24, '#ffe9a8', 'center', 700);
  text(ctx, 'SPACE / ↑ jump      ↓ slide      ← → nudge      E hide in a haystack', FIELD.width / 2, 462, 22, PALETTE.text, 'center', 700);
  text(ctx, 'Grab corn 🌽 pie 🥧 feathers 🪶 — dodge fences, knives and the oven!', FIELD.width / 2, 496, 22, PALETTE.text, 'center', 700);
  const pulse = 0.75 + Math.sin(Date.now() / 300) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS ENTER OR CLICK TO RUN', FIELD.width / 2, 566, 32, '#ffd60a', 'center', 900);
  ctx.globalAlpha = 1;
  if (best > 0) text(ctx, `BEST SCORE: ${best}`, FIELD.width / 2, 616, 20, PALETTE.text, 'center', 700);
  text(ctx, 'P pause    M mute', FIELD.width / 2, 652, 16, 'rgba(255,247,230,0.7)', 'center', 600);
}

export function drawEnd(ctx, won, score, best) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (won) {
    drawTurkeyShape(ctx, FIELD.width / 2, 300, 2.0, 0, false, false);
    text(ctx, 'ESCAPED!', FIELD.width / 2, 120, 84, '#7be382', 'center', 900);
    text(ctx, 'You made it to the forest. No Thanksgiving dinner today!', FIELD.width / 2, 200, 26, PALETTE.text, 'center', 700);
  } else {
    drawTurkeyShape(ctx, FIELD.width / 2, 300, 2.0, 0, false, false);
    text(ctx, 'CAUGHT!', FIELD.width / 2, 120, 84, PALETTE.danger, 'center', 900);
    text(ctx, 'The farmer got you... better luck next Thanksgiving.', FIELD.width / 2, 200, 26, PALETTE.text, 'center', 700);
  }
  text(ctx, `SCORE ${score}`, FIELD.width / 2, 470, 40, '#ffd60a', 'center', 900);
  text(ctx, `BEST ${best}`, FIELD.width / 2, 522, 24, PALETTE.text, 'center', 700);
  const pulse = 0.75 + Math.sin(Date.now() / 300) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR ENTER TO RUN AGAIN', FIELD.width / 2, 590, 30, '#ffd60a', 'center', 900);
  ctx.globalAlpha = 1;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'PAUSED', FIELD.width / 2, FIELD.height / 2 - 20, 64, PALETTE.text, 'center', 900);
  text(ctx, 'Press P to keep running', FIELD.width / 2, FIELD.height / 2 + 40, 24, '#ffe9a8', 'center', 700);
}
