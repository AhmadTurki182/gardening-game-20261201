// Taman Musim — all canvas drawing and hit-testing geometry.
import { VIEW, SEASONS, CROPS, CROP_ORDER, DAYS_TOTAL, ROWS, COLS, TARGET_COINS, LAYOUT, seasonOf, sellPrice } from './config.js';
import { stageOf, isMature, progressOf, harvestValue, season } from './world.js';

const G = LAYOUT.garden;
const PLOT_GAP = 10;
const PLOT_PAD = 14;
export const PLOT_W = Math.floor((G.w - PLOT_PAD * 2 - PLOT_GAP * (COLS - 1)) / COLS);
export const PLOT_H = Math.floor((G.h - PLOT_PAD * 2 - PLOT_GAP * (ROWS - 1)) / ROWS);

export function plotRect(row, col) {
  return {
    x: G.x + PLOT_PAD + col * (PLOT_W + PLOT_GAP),
    y: G.y + PLOT_PAD + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotIndexAt(x, y) {
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const rc = plotRect(r, c);
      if (x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h) return r * COLS + c;
    }
  }
  return -1;
}

const LEFT = LAYOUT.leftPanel;
export function seedRowRect(i) {
  return { x: LEFT.x + 8, y: LEFT.y + 52 + i * 96, w: LEFT.w - 16, h: 88 };
}
export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 46, y: r.y + 50, w: 40, h: 28 };
}
export function seedRowAt(x, y) {
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const r = seedRowRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return CROP_ORDER[i];
  }
  return null;
}
export function seedBuyAt(x, y) {
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const r = seedBuyRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return CROP_ORDER[i];
  }
  return null;
}

const BOT = LAYOUT.bottomBar;
export const TOOL_RECTS = {
  water: { x: BOT.x + 8, y: BOT.y + 10, w: 150, h: 56 },
  hoe: { x: BOT.x + 166, y: BOT.y + 10, w: 150, h: 56 },
};
export const END_DAY_RECT = { x: BOT.x + BOT.w - 190, y: BOT.y + 10, w: 182, h: 56 };
export function toolAt(x, y) {
  for (const id of Object.keys(TOOL_RECTS)) {
    const r = TOOL_RECTS[id];
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return id;
  }
  return null;
}

const RIGHT = LAYOUT.rightPanel;
export const SELL_RECT = { x: RIGHT.x + 10, y: RIGHT.y + 268, w: RIGHT.w - 20, h: 44 };

// ---------- small drawing helpers ----------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || ''} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// ---------- crop drawing ----------

function drawCrop(ctx, crop, stage, cx, baseY, size) {
  const c = CROPS[crop];
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-14, -4], [0, -8], [14, -4]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.stroke();
    ellipse(ctx, -9, -20, 9, 5, c.leaf);
    ellipse(ctx, 9, -20, 9, 5, c.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ellipse(ctx, -16, -26, 13, 7, c.leaf);
    ellipse(ctx, 16, -28, 13, 7, c.leaf);
    ellipse(ctx, 0, -40, 11, 6, c.leaf);
    if (crop === 'wortel') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(8, -2); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    }
  } else {
    // mature
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke();
    ellipse(ctx, -18, -30, 14, 8, c.leaf);
    ellipse(ctx, 18, -32, 14, 8, c.leaf);
    ellipse(ctx, 0, -46, 12, 7, c.leaf);
    if (crop === 'kangkung') {
      ellipse(ctx, -10, -14, 12, 9, '#57c465');
      ellipse(ctx, 10, -16, 12, 9, '#6fd07e');
      ellipse(ctx, 0, -8, 12, 8, '#4cb95e');
    } else if (crop === 'wortel') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c96a12';
      ctx.fillRect(-7, -2, 14, 3);
    } else if (crop === 'tomat') {
      for (const [dx, dy] of [[-14, -18], [12, -24], [0, -8]]) {
        ctx.fillStyle = c.fruit;
        ctx.beginPath(); ctx.arc(dx, dy, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff8a7a';
        ctx.beginPath(); ctx.arc(dx - 3, dy - 3, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop === 'cabai') {
      ctx.strokeStyle = c.fruit;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (const [x1, y1, x2, y2] of [[-14, -20, -20, -2], [10, -26, 18, -8], [-2, -30, -4, -12]]) {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    } else if (crop === 'labu') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(0, -12, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath(); ctx.ellipse(0, -12, 20, 20, 0, -0.4 + dx * 0.05, 0.4 + dx * 0.05); ctx.stroke();
      }
      ctx.strokeStyle = '#4a7a2e';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(4, -38, 10, -38); ctx.stroke();
    }
    // sparkle: ready to harvest
    ctx.fillStyle = '#fff59d';
    for (const [dx, dy] of [[-26, -44], [26, -40], [0, -58]]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 5); ctx.lineTo(dx + 2, dy); ctx.lineTo(dx + 5, dy); ctx.lineTo(dx + 2, dy + 2);
      ctx.lineTo(dx, dy + 5); ctx.lineTo(dx - 2, dy + 2); ctx.lineTo(dx - 5, dy); ctx.lineTo(dx - 2, dy);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, baseY, size) {
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  ctx.strokeStyle = '#3d6b2f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[0, 0, -16, -26], [0, 0, -4, -32], [0, 0, 10, -28], [0, 0, 20, -18]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -38);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, size, flip) {
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(s, s);
  // body
  ctx.fillStyle = '#2f7fc2';
  rr(ctx, -18, -26, 36, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#5aa9e0';
  rr(ctx, -14, -22, 28, 10, 5);
  ctx.fill();
  // spout
  ctx.strokeStyle = '#2f7fc2';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(34, -30); ctx.stroke();
  ctx.fillStyle = '#2f7fc2';
  ctx.beginPath(); ctx.arc(36, -31, 6, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.strokeStyle = '#1d5c8f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-18, -12, 10, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  // water drops
  ctx.fillStyle = '#7cc4f0';
  for (const [dx, dy] of [[42, -20], [48, -12], [40, -8]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawGardener(ctx, x, y, size, tool, seedCrop) {
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // shadow
  ellipse(ctx, 0, 2, 26, 6, 'rgba(0,0,0,0.18)');
  // body
  ctx.fillStyle = '#4a8f3c';
  rr(ctx, -14, -34, 28, 34, 8);
  ctx.fill();
  // arms
  ctx.strokeStyle = '#4a8f3c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(30, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(-24, -16); ctx.stroke();
  // head
  ctx.fillStyle = '#f2c99b';
  ctx.beginPath(); ctx.arc(0, -46, 13, 0, Math.PI * 2); ctx.fill();
  // straw hat
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath(); ctx.ellipse(0, -52, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -54, 10, Math.PI, 0); ctx.fill();
  // eyes
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-5, -47, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -47, 1.8, 0, Math.PI * 2); ctx.fill();
  // held item
  if (tool === 'water') {
    drawWateringCan(ctx, 34, -8, 52, false);
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(48, -44); ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath(); ctx.moveTo(48, -44); ctx.lineTo(62, -38); ctx.lineTo(56, -30); ctx.lineTo(44, -36); ctx.closePath(); ctx.fill();
  } else if (seedCrop) {
    const c = CROPS[seedCrop];
    ctx.fillStyle = '#d9b380';
    ctx.beginPath(); ctx.arc(32, -10, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.leaf;
    ctx.beginPath(); ctx.arc(32, -12, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSeasonIcon(ctx, icon, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  if (icon === 'flower') {
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * size * 0.45, Math.sin(a) * size * 0.45, size * 0.32, size * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.55, Math.sin(a) * size * 0.55);
      ctx.lineTo(Math.cos(a) * size * 0.85, Math.sin(a) * size * 0.85);
      ctx.stroke();
    }
  } else if (icon === 'leaf') {
    ctx.beginPath(); ctx.ellipse(0, 0, size * 0.7, size * 0.35, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(-size * 0.6, size * 0.35); ctx.lineTo(size * 0.6, -size * 0.35); ctx.stroke();
  } else {
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -size * 0.8, Math.sin(a) * -size * 0.8);
      ctx.lineTo(Math.cos(a) * size * 0.8, Math.sin(a) * size * 0.8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- main render ----------

export function render(ctx, world, ui) {
  const s = season(world);
  const W = VIEW.width;
  const H = VIEW.height;

  // sky
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, s.sky);
  grad.addColorStop(1, s.sky2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawTopBar(ctx, world, s);
  drawLeftPanel(ctx, world);
  drawGarden(ctx, world, s, ui);
  drawRightPanel(ctx, world, s);
  drawBottomBar(ctx, world, ui);

  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'over') drawOver(ctx, world);
}

function drawTopBar(ctx, world, s) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 10);
  ctx.fill();
  text(ctx, 'TAMAN MUSIM', 20, 38, 24, '#2e5d23', 'bold');
  text(ctx, `Hari ${Math.min(world.day, DAYS_TOTAL)} / ${DAYS_TOTAL}`, 250, 38, 20, '#333', 'bold');
  drawSeasonIcon(ctx, s.icon, 400, 33, 13, s.accent);
  text(ctx, s.name, 420, 38, 20, s.accent, 'bold');
  text(ctx, `Koin: ${world.coins}`, 640, 38, 20, '#8a6d00', 'bold');
  text(ctx, `Target: ${TARGET_COINS}`, 780, 38, 18, '#555');
  // progress bar to target
  const pct = Math.min(1, world.coins / TARGET_COINS);
  ctx.fillStyle = '#e0e0d8';
  rr(ctx, 900, 24, 180, 12, 6); ctx.fill();
  ctx.fillStyle = pct >= 1 ? '#4caf50' : '#f2b705';
  if (pct > 0) { rr(ctx, 900, 24, Math.max(12, 180 * pct), 12, 6); ctx.fill(); }
  text(ctx, `${Math.round(pct * 100)}%`, 1090, 38, 16, '#555');
  // message
  text(ctx, world.message, 250, 52, 13, '#666');
}

function drawLeftPanel(ctx, world) {
  const p = LAYOUT.leftPanel;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  text(ctx, 'BENIH — klik untuk tanam', p.x + 12, p.y + 26, 14, '#2e5d23', 'bold');
  text(ctx, 'Tombol 1–5 pilih benih', p.x + 12, p.y + 44, 11, '#777');
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const c = CROPS[id];
    const r = seedRowRect(i);
    const selected = world.selectedSeed === id;
    ctx.fillStyle = selected ? '#e3f2d5' : '#f7f5ee';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#4a8f3c';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
    }
    // mini crop icon
    drawCrop(ctx, id, 3, r.x + 30, r.y + 62, 52);
    text(ctx, c.name, r.x + 62, r.y + 24, 15, '#222', 'bold');
    text(ctx, `${c.days} hari · ${c.cost} koin`, r.x + 62, r.y + 42, 12, '#666');
    text(ctx, c.desc, r.x + 62, r.y + 58, 11, '#888');
    text(ctx, `Punya: ${world.seeds[id]}`, r.x + 62, r.y + 76, 12, world.seeds[id] > 0 ? '#2e7d32' : '#c62828', 'bold');
    // buy button
    const b = seedBuyRect(i);
    ctx.fillStyle = world.coins >= c.cost ? '#4a8f3c' : '#bdbdbd';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `+${c.cost}`, b.x + b.w / 2, b.y + 19, 12, '#fff', 'bold', 'center');
  }
  text(ctx, 'Klik + untuk beli benih.', p.x + 12, p.y + 52 + 5 * 96 + 8, 11, '#777');
  text(ctx, 'Benih musim favorit tumbuh', p.x + 12, p.y + 52 + 5 * 96 + 24, 11, '#777');
  text(ctx, '1,5x lebih cepat.', p.x + 12, p.y + 52 + 5 * 96 + 40, 11, '#777');
}

function drawGarden(ctx, world, s, ui) {
  const g = LAYOUT.garden;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  rr(ctx, g.x, g.y, g.w, g.h, 12);
  ctx.fill();
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const idx = r * COLS + c;
      const plot = world.plots[idx];
      const rc = plotRect(r, c);
      // soil
      const moist = plot.moisture;
      ctx.fillStyle = moist > 60 ? '#5b3a1e' : moist > 20 ? '#6e4a26' : '#8a6238';
      rr(ctx, rc.x, rc.y, rc.w, rc.h, 10);
      ctx.fill();
      // furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let fy = rc.y + 26; fy < rc.y + rc.h - 8; fy += 26) {
        ctx.beginPath(); ctx.moveTo(rc.x + 10, fy); ctx.lineTo(rc.x + rc.w - 10, fy); ctx.stroke();
      }
      // moisture dots
      if (moist > 0) {
        ctx.fillStyle = 'rgba(124,196,240,0.85)';
        const n = Math.round(moist / 25);
        for (let i = 0; i < n; i += 1) {
          ctx.beginPath(); ctx.arc(rc.x + 16 + i * 12, rc.y + rc.h - 12, 3, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (plot.weed) {
        drawWeed(ctx, rc.x + rc.w / 2, rc.y + rc.h - 18, 80);
        text(ctx, 'GULMA', rc.x + rc.w / 2, rc.y + 20, 11, '#d7e8c8', 'bold', 'center');
      } else if (plot.crop) {
        const st = stageOf(plot);
        drawCrop(ctx, plot.crop, st, rc.x + rc.w / 2, rc.y + rc.h - 16, 92);
        if (isMature(plot)) {
          ctx.fillStyle = '#2e7d32';
          rr(ctx, rc.x + rc.w / 2 - 44, rc.y + 8, 88, 20, 10);
          ctx.fill();
          text(ctx, 'PANEN!', rc.x + rc.w / 2, rc.y + 23, 12, '#fff', 'bold', 'center');
        } else {
          const p = Math.round(progressOf(plot) * 100);
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          rr(ctx, rc.x + 10, rc.y + 8, rc.w - 20, 8, 4);
          ctx.fill();
          ctx.fillStyle = '#8bc34a';
          rr(ctx, rc.x + 10, rc.y + 8, Math.max(8, (rc.w - 20) * (p / 100)), 8, 4);
          ctx.fill();
        }
      }
      // hover highlight
      if (ui.hover === idx) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        rr(ctx, rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4, 10);
        ctx.stroke();
      }
    }
  }
  // gardener: stands by the hovered plot (or the first planted one)
  let gx = G.x + G.w / 2;
  let gy = G.y + G.h - 8;
  if (ui.hover >= 0) {
    const r = Math.floor(ui.hover / COLS);
    const c = ui.hover % COLS;
    const rc = plotRect(r, c);
    gx = rc.x + rc.w / 2;
    gy = rc.y + rc.h + 2;
    if (gy > G.y + G.h - 4) gy = rc.y - 6;
  }
  const tool = world.selectedTool === 'hoe' ? 'hoe' : world.selectedTool === 'water' ? 'water' : 'seed';
  drawGardener(ctx, gx, gy, 78, tool, tool === 'seed' ? world.selectedSeed : null);
}

function drawRightPanel(ctx, world, s) {
  const p = LAYOUT.rightPanel;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  text(ctx, 'PANEN', p.x + 12, p.y + 26, 14, '#2e5d23', 'bold');
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const c = CROPS[id];
    const y = p.y + 52 + i * 40;
    drawCrop(ctx, id, 3, p.x + 26, y + 22, 34);
    text(ctx, c.name, p.x + 46, y + 14, 13, '#222');
    text(ctx, `x ${world.harvest[id]}`, p.x + 46, y + 30, 12, '#555');
    text(ctx, `${sellPrice(c, s)} koin`, p.x + p.w - 14, y + 22, 12, '#8a6d00', 'bold', 'right');
  }
  // sell button
  const b = SELL_RECT;
  const value = harvestValue(world);
  ctx.fillStyle = value > 0 ? '#e07b39' : '#bdbdbd';
  rr(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  text(ctx, value > 0 ? `JUAL PANEN  (+${value} koin)` : 'JUAL PANEN', b.x + b.w / 2, b.y + 28, 15, '#fff', 'bold', 'center');
  // season calendar
  const calY = p.y + 332;
  text(ctx, 'KALENDER MUSIM', p.x + 12, calY, 14, '#2e5d23', 'bold');
  text(ctx, 'Favorit musim = tumbuh 1,5x, jual +25%', p.x + 12, calY + 16, 11, '#777');
  for (let si = 0; si < SEASONS.length; si += 1) {
    const se = SEASONS[si];
    const y = calY + 34 + si * 62;
    drawSeasonIcon(ctx, se.icon, p.x + 22, y + 12, 11, se.accent);
    text(ctx, se.short, p.x + 38, y + 17, 12, '#333', 'bold');
    for (let d = 0; d < 7; d += 1) {
      const day = se.days[0] + d;
      const cx = p.x + 78 + d * 21;
      const cur = world.day === day && world.day <= DAYS_TOTAL;
      const past = day < world.day;
      ctx.fillStyle = cur ? se.accent : past ? '#e8e4da' : '#f7f5ee';
      rr(ctx, cx, y, 18, 24, 4);
      ctx.fill();
      if (cur) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        rr(ctx, cx, y, 18, 24, 4);
        ctx.stroke();
      }
      text(ctx, String(day), cx + 9, y + 17, 11, cur ? '#fff' : past ? '#aaa' : '#555', cur ? 'bold' : '', 'center');
    }
    // favorite crop of the season
    const fav = CROP_ORDER.find((id) => CROPS[id].pref === se.id);
    text(ctx, `Favorit: ${fav ? CROPS[fav].name : 'Wortel'}`, p.x + 38, y + 44, 11, se.accent);
  }
  text(ctx, 'Musim dingin: tomat & cabai', p.x + 12, calY + 34 + 4 * 62 + 6, 11, '#777');
  text(ctx, 'berhenti tumbuh. Wortel tahan.', p.x + 12, calY + 34 + 4 * 62 + 22, 11, '#777');
}

function drawBottomBar(ctx, world, ui) {
  const b = LAYOUT.bottomBar;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  // tools
  for (const id of ['water', 'hoe']) {
    const r = TOOL_RECTS[id];
    const selected = world.selectedTool === id;
    ctx.fillStyle = selected ? '#dcefe0' : '#f7f5ee';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#4a8f3c';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
    }
    if (id === 'water') drawWateringCan(ctx, r.x + 30, r.y + 34, 46, false);
    else {
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(r.x + 22, r.y + 44); ctx.lineTo(r.x + 34, r.y + 16); ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath(); ctx.moveTo(r.x + 34, r.y + 16); ctx.lineTo(r.x + 46, r.y + 22); ctx.lineTo(r.x + 40, r.y + 30); ctx.lineTo(r.x + 30, r.y + 24); ctx.closePath(); ctx.fill();
    }
    text(ctx, id === 'water' ? 'Siram (W)' : 'Cangkul (H)', r.x + 56, r.y + 34, 14, '#222', 'bold');
  }
  // hint
  const hint = world.selectedTool === 'water'
    ? 'Klik bedengan untuk menyiram.'
    : 'Klik gulma / tanaman muda untuk mencabut.';
  text(ctx, hint, b.x + 340, b.y + 26, 13, '#555');
  text(ctx, 'Benih di kiri · tanaman matang = panen', b.x + 340, b.y + 48, 12, '#888');
  // end day button
  const e = END_DAY_RECT;
  ctx.fillStyle = world.over ? '#bdbdbd' : '#2e7d32';
  rr(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  text(ctx, 'AKHIRI HARI (N)', e.x + e.w / 2, e.y + 35, 18, '#fff', 'bold', 'center');
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20,40,16,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TAMAN MUSIM', VIEW.width / 2, 220);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#d7f0c2';
  ctx.fillText('Tanam, siram, panen — dan kalahkan musim dalam 28 hari.', VIEW.width / 2, 262);
  ctx.fillText(`Raih ${TARGET_COINS} koin sebelum musim dingin berakhir.`, VIEW.width / 2, 294);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Klik di mana saja untuk mulai  ·  1–5 pilih benih  ·  W siram  ·  N akhiri hari', VIEW.width / 2, 360);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('5 tanaman · 4 musim · hujan musim semi · gulma · harga panen naik di musim favorit', VIEW.width / 2, 400);
  ctx.textAlign = 'left';
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(20,40,16,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.won ? 'PANEN RAYA!' : 'MUSIM BERAKHIR', VIEW.width / 2, 240);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#d7f0c2';
  ctx.fillText(`Koin akhir: ${world.coins}  (target ${TARGET_COINS})`, VIEW.width / 2, 292);
  ctx.fillText(`Ditanam ${world.stats.planted} · Disiram ${world.stats.watered} · Dipanen ${world.stats.harvested} · Terjual ${world.stats.sold} · Gulma dicabut ${world.stats.weeds}`, VIEW.width / 2, 330);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Klik untuk main lagi', VIEW.width / 2, 392);
  ctx.textAlign = 'left';
}
