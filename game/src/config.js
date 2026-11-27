// Every tuning number and colour for Turkey Run in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How far the turkey must run, in metres, to reach the forest and escape. */
export const GOAL_DISTANCE = 1500;

/** The turkey's physics and size. */
export const TURKEY = {
  x: 300,
  width: 64,
  height: 62,
  runSpeed: 420,
  accel: 2600,
  jumpSpeed: 900,
  gravity: 2200,
  slideTime: 0.7,
  invulnerable: 1.6,
  maxLives: 3,
};

/** The farmer who chases the turkey from the left edge. */
export const FARMER = {
  width: 78,
  height: 108,
  baseSpeed: 395,
  catchUpPerHit: 46,
  fallBehindPerCorn: 2,
  grabRange: 84,
  searchTime: 2.2,
};

/** Points for each pickup. */
export const PICKUP = {
  corn: 10,
  pie: 25,
  feather: 50,
};

/** Obstacle shapes, in pixels. */
export const OBSTACLE = {
  fence: { width: 46, height: 74 },
  hayBale: { width: 84, height: 62 },
  crate: { width: 70, height: 70 },
  oven: { width: 110, height: 96 },
  knife: { width: 34, height: 150 },
  rollingPin: { width: 64, height: 30 },
};

/** The three stages of the escape, by distance in metres. */
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 500, sky: ['#f7b733', '#e2703a'], ground: '#7a5230', grass: '#5d8a3c' },
  { name: 'THE BARN', from: 500, to: 1000, sky: ['#8a5a2b', '#5d3a1e'], ground: '#4a3220', grass: '#6b5a2e' },
  { name: 'THE KITCHEN', from: 1000, to: 1500, sky: ['#3a2b3f', '#7a2e2e'], ground: '#2e2620', grass: '#8a6a4a' },
];

/** Autumn palette for the whole game. */
export const PALETTE = {
  text: '#fff7e6',
  darkText: '#3a2410',
  panel: 'rgba(40, 20, 8, 0.72)',
  panelBorder: '#f2c94c',
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  turkeyHead: '#e8e0d0',
  turkeyBeak: '#f2a007',
  turkeyWattle: '#e5534b',
  farmerShirt: '#4a7ab5',
  farmerOveralls: '#2e4a6b',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9a441',
  corn: '#f2c94c',
  cornHusk: '#5d8a3c',
  feather: '#f2c94c',
  pie: '#c97b2e',
  knifeBlade: '#d7dce3',
  knifeHandle: '#3a2410',
  ovenBody: '#5a5a62',
  ovenFire: '#ff7b24',
  heart: '#e5534b',
  danger: '#ff3b30',
  warning: '#ffd60a',
};

/** System font stack used everywhere in the game. */
export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
