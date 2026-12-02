// Taman Musim — mouse + keyboard input.
import { CROP_ORDER } from './config.js';
import { plantAt, waterAt, harvestAt, clearAt, buySeed, sellAll, endDay, resetWorld } from './world.js';
import { plotIndexAt, seedRowAt, seedBuyAt, toolAt, END_DAY_RECT, SELL_RECT } from './render.js';
import { playSound } from './sound.js';

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function attachInput(canvas, world, ui) {
  function pos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = pos(event);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.hover = plotIndexAt(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    ui.hover = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = pos(event);
    if (world.screen === 'title') {
      world.screen = 'play';
      playSound('start');
      return;
    }
    if (world.screen === 'over') {
      resetWorld(world, world.seed);
      world.screen = 'title';
      return;
    }
    // tools
    const tool = toolAt(p.x, p.y);
    if (tool) {
      world.selectedTool = tool;
      playSound('click');
      return;
    }
    // end day
    if (inRect(p.x, p.y, END_DAY_RECT)) {
      if (endDay(world)) playSound('day');
      return;
    }
    // sell
    if (inRect(p.x, p.y, SELL_RECT)) {
      if (sellAll(world)) playSound('coin');
      return;
    }
    // buy seed
    const buy = seedBuyAt(p.x, p.y);
    if (buy) {
      if (buySeed(world, buy)) playSound('coin');
      return;
    }
    // select seed
    const seed = seedRowAt(p.x, p.y);
    if (seed) {
      world.selectedSeed = seed;
      world.selectedTool = 'seed';
      playSound('click');
      return;
    }
    // garden plot
    const idx = plotIndexAt(p.x, p.y);
    if (idx >= 0) {
      const plot = world.plots[idx];
      if (plot.weed) {
        if (clearAt(world, idx)) playSound('hoe');
        return;
      }
      if (plot.crop && plot.moisture !== undefined && isMaturePlot(plot)) {
        if (harvestAt(world, idx)) playSound('harvest');
        return;
      }
      if (world.selectedTool === 'water') {
        if (waterAt(world, idx)) playSound('water');
        return;
      }
      if (world.selectedTool === 'hoe') {
        if (clearAt(world, idx)) playSound('hoe');
        return;
      }
      // seed tool: plant
      if (plantAt(world, idx)) playSound('plant');
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (world.screen === 'title' && (key === ' ' || key === 'enter')) {
      world.screen = 'play';
      playSound('start');
      return;
    }
    if (world.screen === 'over' && (key === ' ' || key === 'enter')) {
      resetWorld(world, world.seed);
      world.screen = 'title';
      return;
    }
    if (world.screen !== 'play') return;
    const seedIndex = ['1', '2', '3', '4', '5'].indexOf(key);
    if (seedIndex >= 0) {
      world.selectedSeed = CROP_ORDER[seedIndex];
      world.selectedTool = 'seed';
      playSound('click');
      return;
    }
    if (key === 'w') {
      world.selectedTool = 'water';
      playSound('click');
    } else if (key === 'h') {
      world.selectedTool = 'hoe';
      playSound('click');
    } else if (key === 'n' || key === 'enter') {
      if (endDay(world)) playSound('day');
    }
  });
}

function isMaturePlot(plot) {
  // local check to avoid a circular import with world.js's isMature
  if (!plot.crop) return false;
  const days = { kangkung: 2, wortel: 3, tomat: 4, cabai: 5, labu: 6 }[plot.crop];
  return plot.growth >= days;
}
