// Taman Musim — screenshot scenes behind ?shot=start|play|harvest|end.
// Each scene plays the real rules forward from a fresh world with a fixed
// script, so the frame is what a real game looks like and the same seed
// always gives the same frame.
import { CROPS, CROP_ORDER, COLS } from './config.js';
import { createWorld, resetWorld, plantAt, waterAt, harvestAt, clearAt, buySeed, sellAll, endDay, isMature, season } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './world.js';

function bestCropForSeason(s) {
  if (s.id === 'spring') return 'kangkung';
  if (s.id === 'summer') return 'cabai';
  if (s.id === 'autumn') return 'labu';
  return 'wortel';
}

function autoDay(world) {
  // harvest everything mature
  for (let i = 0; i < world.plots.length; i += 1) {
    if (isMature(world.plots[i])) harvestAt(world, i);
  }
  sellAll(world);
  // clear weeds
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].weed) clearAt(world, i);
  }
  // plant a MIX in every empty bed (best / second-best / fast), so the
  // garden shows crops at several stages instead of one uniform crop
  const best = bestCropForSeason(season(world));
  const sid = season(world).id;
  const second = sid === 'spring' ? 'wortel' : sid === 'summer' ? 'tomat' : sid === 'autumn' ? 'wortel' : 'kangkung';
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop || plot.weed) continue;
    const pick = i % 10;
    const crop = pick < 5 ? best : pick < 8 ? second : 'kangkung';
    world.selectedSeed = crop;
    if ((world.seeds[crop] ?? 0) <= 0) {
      if (!buySeed(world, crop)) {
        world.selectedSeed = best;
        if ((world.seeds[best] ?? 0) <= 0 && !buySeed(world, best)) continue;
      }
    }
    plantAt(world, i);
  }
  // water everything planted
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].crop) waterAt(world, i);
  }
  endDay(world);
}

function runToDay(world, targetDay) {
  let guard = 0;
  while (world.day < targetDay && !world.over && guard < 40) {
    autoDay(world);
    guard += 1;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw and the plot
 * index the gardener should stand by (or -1).
 */
export function stageShot(name, world) {
  resetWorld(world, world.seed);
  if (name === 'play') {
    runToDay(world, 8);
    // Day 8 (summer): the mixed planting already gives several stages;
    // just water everything and hold the watering can.
    for (let i = 0; i < world.plots.length; i += 1) {
      if (world.plots[i].crop) waterAt(world, i);
    }
    world.selectedTool = 'water';
    return { screen: SCREEN_PLAY, hover: 7 };
  }
  if (name === 'harvest') {
    runToDay(world, 14);
    // Days 15-16 (autumn): water only, no harvest, no new planting, so
    // the beds fill with mature crops. Then harvest a few for the
    // inventory and leave the rest standing with PANEN! labels.
    for (let d = 0; d < 2; d += 1) {
      for (let i = 0; i < world.plots.length; i += 1) {
        if (world.plots[i].crop) waterAt(world, i);
      }
      endDay(world);
    }
    let taken = 0;
    for (let i = 0; i < world.plots.length && taken < 7; i += 1) {
      if (isMature(world.plots[i])) {
        harvestAt(world, i);
        taken += 1;
      }
    }
    for (let i = 0; i < world.plots.length; i += 1) {
      if (world.plots[i].crop) waterAt(world, i);
    }
    world.selectedTool = 'water';
    let mature = -1;
    for (let i = 0; i < world.plots.length; i += 1) {
      if (isMature(world.plots[i])) { mature = i; break; }
    }
    return { screen: SCREEN_PLAY, hover: mature };
  }
  if (name === 'end') {
    let guard = 0;
    while (!world.over && guard < 40) {
      autoDay(world);
      guard += 1;
    }
    return { screen: SCREEN_OVER, hover: -1 };
  }
  // start (default): day 1, a few seeds in the ground, title over it.
  world.selectedSeed = 'kangkung';
  plantAt(world, 7);
  plantAt(world, 8);
  world.selectedSeed = 'wortel';
  plantAt(world, 13);
  world.selectedSeed = 'tomat';
  plantAt(world, 14);
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].crop) waterAt(world, i);
  }
  world.selectedTool = 'water';
  return { screen: SCREEN_TITLE, hover: 7 };
}
