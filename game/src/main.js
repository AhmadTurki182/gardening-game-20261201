// Taman Musim — bootstrap: canvas, game loop, screenshot staging.
import { VIEW } from './config.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot') || '';

const world = createWorld(seed);
const ui = { hover: -1, mouseX: 0, mouseY: 0 };

if (shot) {
  const staged = stageShot(shot, world);
  world.screen = staged.screen;
  ui.hover = staged.hover;
}

attachInput(canvas, world, ui);

function frame() {
  render(ctx, world, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
