// Taman Musim — world state and rules. Pure logic, no drawing here.
import { CROPS, CROP_ORDER, DAYS_TOTAL, ROWS, COLS, START_COINS, TARGET_COINS, seasonOf, growthMultiplier, sellPrice } from './config.js';
import { mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < ROWS * COLS; i += 1) {
    plots.push({ crop: null, growth: 0, moisture: 0, weed: false });
  }
  return {
    rng,
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { kangkung: 2, wortel: 1, tomat: 1, cabai: 0, labu: 0 },
    harvest: { kangkung: 0, wortel: 0, tomat: 0, cabai: 0, labu: 0 },
    plots,
    selectedSeed: 'kangkung',
    selectedTool: 'water',
    hover: -1,
    message: 'Selamat datang di Taman Musim! Tanam benih, siram tiap hari, panen sebelum musim berganti.',
    messageAge: 0,
    screen: SCREEN_TITLE,
    over: false,
    won: false,
    rained: false,
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, weeds: 0 },
  };
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
}

export function plotAt(world, row, col) {
  return world.plots[row * COLS + col];
}

export function progressOf(plot) {
  if (!plot.crop) return 0;
  return Math.min(1, plot.growth / CROPS[plot.crop].days);
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const p = progressOf(plot);
  if (p >= 1) return 3;
  return Math.floor(p * 3);
}

export function isMature(plot) {
  return plot.crop !== null && progressOf(plot) >= 1;
}

export function season(world) {
  return seasonOf(world.day);
}

export function setMessage(world, text) {
  world.message = text;
  world.messageAge = 0;
}

// ---- actions (return true when something happened) ----

export function plantAt(world, index) {
  const plot = world.plots[index];
  if (world.over || !plot || plot.crop || plot.weed) return false;
  const crop = world.selectedSeed;
  if ((world.seeds[crop] ?? 0) <= 0) {
    setMessage(world, `Tidak ada benih ${CROPS[crop].name} — beli dulu di panel benih.`);
    return false;
  }
  world.seeds[crop] -= 1;
  plot.crop = crop;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 30);
  world.stats.planted += 1;
  setMessage(world, `${CROPS[crop].name} ditanam. Siram supaya tumbuh!`);
  return true;
}

export function waterAt(world, index) {
  const plot = world.plots[index];
  if (world.over || !plot || plot.weed) return false;
  if (plot.moisture >= 100) {
    setMessage(world, 'Tanah ini sudah basah kuyup.');
    return false;
  }
  plot.moisture = 100;
  world.stats.watered += 1;
  setMessage(world, 'Disiram! Tanah lembap, tanaman senang.');
  return true;
}

export function harvestAt(world, index) {
  const plot = world.plots[index];
  if (world.over || !plot || !isMature(plot)) return false;
  const crop = plot.crop;
  world.harvest[crop] += 1;
  world.stats.harvested += 1;
  world.plots[index] = { crop: null, growth: 0, moisture: 50, weed: false };
  setMessage(world, `${CROPS[crop].name} dipanen! Jual di panel kanan.`);
  return true;
}

export function clearAt(world, index) {
  const plot = world.plots[index];
  if (world.over || !plot) return false;
  if (plot.weed) {
    plot.weed = false;
    world.stats.weeds += 1;
    setMessage(world, 'Gulma dicabut. Bedengan bersih lagi.');
    return true;
  }
  if (plot.crop && !isMature(plot)) {
    const crop = plot.crop;
    world.plots[index] = { crop: null, growth: 0, moisture: plot.moisture, weed: false };
    setMessage(world, `${CROPS[crop].name} yang belum matang dicabut.`);
    return true;
  }
  return false;
}

export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.over || !crop) return false;
  if (world.coins < crop.cost) {
    setMessage(world, `Koin kurang untuk benih ${crop.name} (${crop.cost} koin).`);
    return false;
  }
  world.coins -= crop.cost;
  world.seeds[cropId] += 1;
  setMessage(world, `Beli 1 benih ${crop.name} (${crop.cost} koin).`);
  return true;
}

export function harvestValue(world) {
  const s = season(world);
  let total = 0;
  for (const id of CROP_ORDER) total += world.harvest[id] * sellPrice(CROPS[id], s);
  return total;
}

export function sellAll(world) {
  const value = harvestValue(world);
  if (value <= 0) {
    setMessage(world, 'Belum ada panen untuk dijual.');
    return false;
  }
  let count = 0;
  for (const id of CROP_ORDER) count += world.harvest[id];
  world.coins += value;
  world.stats.sold += count;
  world.stats.earned += value;
  for (const id of CROP_ORDER) world.harvest[id] = 0;
  setMessage(world, `Panen terjual: +${value} koin (${count} hasil).`);
  return true;
}

export function endDay(world) {
  if (world.over) return false;
  const s = season(world);
  world.rained = false;
  // Spring rain: 1 day in 5, waters every bed.
  if (s.id === 'spring' && world.rng() < 0.2) {
    world.rained = true;
    for (const plot of world.plots) plot.moisture = 100;
  }
  for (const plot of world.plots) {
    if (plot.crop) {
      const mult = growthMultiplier(CROPS[plot.crop], s);
      const watered = plot.moisture > 0 ? 1 : 0.25;
      plot.growth += mult * watered;
      plot.moisture = Math.max(0, plot.moisture - 40);
    }
  }
  // Weeds sprout on empty beds, more often next to other weeds.
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop || plot.weed) continue;
    const row = Math.floor(i / COLS);
    const col = i % COLS;
    let near = 0;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && world.plots[r * COLS + c].weed) near += 1;
    }
    if (world.rng() < 0.10 + near * 0.05) plot.weed = true;
  }
  world.day += 1;
  world.messageAge = 0;
  if (world.rained) setMessage(world, 'Hujan turun! Semua bedengan basah — hemat air hari ini.');
  else if (world.day > DAYS_TOTAL) {
    world.over = true;
    world.screen = SCREEN_OVER;
    world.won = world.coins >= TARGET_COINS;
    setMessage(world, world.won
      ? `Panen raya! ${world.coins} koin — target ${TARGET_COINS} tercapai. Tamanmu juara!`
      : `Musim berakhir dengan ${world.coins} koin (target ${TARGET_COINS}). Coba lagi musim depan!`);
  } else {
    const ns = season(world);
    if (ns.id !== s.id) setMessage(world, `${ns.name} tiba! ${ns.id === 'winter' ? 'Tomat dan cabai berhenti tumbuh — wortel tahan dingin.' : 'Periksa kalender: tanaman favorit musim ini tumbuh lebih cepat.'}`);
    else setMessage(world, `Hari ${world.day} — siram yang kering, panen yang matang.`);
  }
  return true;
}
