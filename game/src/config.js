// Taman Musim — configuration: crops, seasons, economy, layout.
// All names, art and rules are original, written for this entry.

export const VIEW = { width: 1280, height: 720 };

export const SEASONS = [
  { id: 'spring', name: 'Musim Semi', short: 'Semi', days: [1, 7], sky: '#bfe3a8', sky2: '#e8f5d8', ground: '#7fae5a', accent: '#5da24a', icon: 'flower' },
  { id: 'summer', name: 'Musim Panas', short: 'Panas', days: [8, 14], sky: '#f7dc8a', sky2: '#fdf3cf', ground: '#a8b45a', accent: '#d99a26', icon: 'sun' },
  { id: 'autumn', name: 'Musim Gugur', short: 'Gugur', days: [15, 21], sky: '#f2b879', sky2: '#fbe3c2', ground: '#9a7d4f', accent: '#c96a2e', icon: 'leaf' },
  { id: 'winter', name: 'Musim Dingin', short: 'Dingin', days: [22, 28], sky: '#b8cfdd', sky2: '#e8f1f5', ground: '#8a9a8a', accent: '#5b7d94', icon: 'snow' },
];

export const DAYS_TOTAL = 28;
export const TARGET_COINS = 1000;
export const START_COINS = 40;
export const ROWS = 4;
export const COLS = 6;

// Crop: days to mature, seed cost, sell price, preferred season, winter growth factor.
export const CROPS = {
  kangkung: { id: 'kangkung', name: 'Kangkung', days: 2, cost: 8, price: 13, pref: 'spring', winter: 0.5, leaf: '#3fae5a', fruit: '#7ed491', desc: 'Cepat panen, 2 hari' },
  wortel: { id: 'wortel', name: 'Wortel', days: 3, cost: 12, price: 22, pref: 'autumn', winter: 0.75, leaf: '#2f9e4f', fruit: '#e8821e', desc: 'Tahan dingin' },
  tomat: { id: 'tomat', name: 'Tomat', days: 4, cost: 18, price: 34, pref: 'summer', winter: 0, leaf: '#3d8b40', fruit: '#e0392c', desc: 'Suka panas' },
  cabai: { id: 'cabai', name: 'Cabai', days: 5, cost: 24, price: 48, pref: 'summer', winter: 0, leaf: '#2e7d32', fruit: '#c62828', desc: 'Pedas, harga tinggi' },
  labu: { id: 'labu', name: 'Labu', days: 6, cost: 32, price: 68, pref: 'autumn', winter: 0.5, leaf: '#4a8f3c', fruit: '#ef8f1a', desc: 'Lambat, paling mahal' },
};

export const CROP_ORDER = ['kangkung', 'wortel', 'tomat', 'cabai', 'labu'];

export const TOOLS = {
  water: { id: 'water', name: 'Ember Siram', key: 'W' },
  hoe: { id: 'hoe', name: 'Cangkul', key: 'H' },
};

// Layout (canvas 1280x720).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 58 },
  leftPanel: { x: 8, y: 66, w: 196, h: 646 },
  garden: { x: 214, y: 66, w: 812, h: 560 },
  rightPanel: { x: 1036, y: 66, w: 236, h: 646 },
  bottomBar: { x: 214, y: 634, w: 812, h: 78 },
};

export function seasonOf(day) {
  for (const s of SEASONS) if (day >= s.days[0] && day <= s.days[1]) return s;
  return SEASONS[3];
}

export function growthMultiplier(crop, season) {
  if (season.id === 'winter') return crop.winter;
  if (season.id === crop.pref) return 1.5;
  return 1;
}

export function sellPrice(crop, season) {
  return crop.pref === season.id ? Math.round(crop.price * 1.25) : crop.price;
}
