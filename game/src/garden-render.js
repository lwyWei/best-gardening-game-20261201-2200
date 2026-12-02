// garden-render.js — draws the garden itself: sky, soil beds, crops at every
// growth stage, weeds, aphids, the watering can in hand, and the title and
// year-summary screens.

import { CROPS, PLOT } from './garden-config.js';
import { growthStage } from './garden-plant.js';
import { moistureLabel } from './garden-water.js';
import { isReady } from './garden-harvest.js';
import { bedRect } from './garden-input.js';
import { drawTopBar, drawToolRail, drawSeedShop, drawHarvestPanel, drawHelpLine, drawMessage } from './garden-hud.js';
import { seasonOf, dayInSeason } from './garden-state.js';
import { START_BUTTON, RESTART_BUTTON } from './garden-input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  if (state.weather === 'rainy') { g.addColorStop(0, '#9db8c4'); g.addColorStop(1, '#cfe0d8'); }
  else if (state.weather === 'cloudy') { g.addColorStop(0, '#bcd3de'); g.addColorStop(1, '#e8f0d8'); }
  else { g.addColorStop(0, '#aee3ff'); g.addColorStop(1, '#eaf7cf'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Sun or cloud
  if (state.weather === 'sunny') {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(1180, 90, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,63,0.35)';
    ctx.beginPath(); ctx.arc(1180, 90, 52, 0, Math.PI * 2); ctx.fill();
  }
  // Rolling hills behind the beds
  ctx.fillStyle = '#8fc97a';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.quadraticCurveTo(320, 480, 640, 545);
  ctx.quadraticCurveTo(960, 600, 1280, 520); ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
}

function drawCrop(ctx, cx, cy, bed, t) {
  const crop = CROPS[bed.crop];
  const stage = growthStage(bed);
  const sway = Math.sin(t / 500 + bed.col + bed.row * 2) * 2;
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#5d4037';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(cx + dx, cy + 8, 4, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  // Stem
  const height = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.quadraticCurveTo(cx + sway, cy - height / 2, cx + sway, cy - height); ctx.stroke();
  // Leaves
  ctx.fillStyle = crop.leaf;
  const leafR = stage === 1 ? 7 : 11;
  ctx.beginPath(); ctx.ellipse(cx - 10 + sway / 2, cy - height * 0.55, leafR, leafR * 0.55, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 10 + sway / 2, cy - height * 0.7, leafR, leafR * 0.55, 0.5, 0, Math.PI * 2); ctx.fill();
  if (stage === 2) {
    ctx.beginPath(); ctx.ellipse(cx + sway, cy - height * 0.85, leafR * 0.8, leafR * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 3) {
    // Ripe fruit, plus a small READY pill at the bed's foot so ripe beds
    // read at a glance without covering the moisture tag.
    const fruits = bed.crop === 'pumpkin' ? [[0, -height - 2, 15]] : [[-13, -height + 2, 8], [11, -height - 2, 8], [0, -height - 10, 8]];
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of fruits) { ctx.beginPath(); ctx.arc(cx + dx + sway, cy + dy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd23f';
    roundRect(ctx, cx - 32, cy + 26, 64, 17, 8);
    ctx.fill();
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', cx, cy + 38);
    ctx.textAlign = 'left';
  }
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#1e6b1e';
  ctx.lineWidth = 3;
  for (const dx of [-12, -4, 4, 12]) {
    ctx.beginPath(); ctx.moveTo(cx + dx, cy + 14);
    ctx.quadraticCurveTo(cx + dx + 3, cy - 6, cx + dx - 2, cy - 18); ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WEED', cx, cy - 24);
  ctx.textAlign = 'left';
}

function drawPest(ctx, cx, cy, t) {
  const bob = Math.sin(t / 300) * 2;
  ctx.fillStyle = '#222';
  for (const [dx, dy] of [[-8, -14], [6, -20], [0, -8]]) {
    ctx.beginPath(); ctx.arc(cx + dx, cy + dy + bob, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(cx + 26, cy - 30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', cx + 26, cy - 26);
  ctx.textAlign = 'left';
}

function drawBed(ctx, bed, t, hover) {
  const r = bedRect(bed.col, bed.row);
  const moist = moistureLabel(bed);
  ctx.fillStyle = moist === 'wet' ? '#4a2f1d' : moist === 'damp' ? '#5d3d24' : '#7a5230';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  if (hover) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Soil furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (const fy of [r.y + 30, r.y + 58, r.y + 86]) {
    ctx.beginPath(); ctx.moveTo(r.x + 10, fy); ctx.lineTo(r.x + r.w - 10, fy); ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 6;
  if (bed.crop) drawCrop(ctx, cx, cy, bed, t);
  if (bed.weed) drawWeed(ctx, cx, cy);
  if (bed.pest) drawPest(ctx, cx, cy, t);
  // Moisture + readiness tag
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'left';
  const tag = bed.crop ? '💧 ' + moist : (bed.weed ? 'weedy' : 'empty');
  ctx.fillText(tag, r.x + 8, r.y + 16);
  ctx.textAlign = 'left';
}

// The watering can the gardener holds: drawn at the cursor when the water
// tool is active, and resting on the tool rail otherwise.
export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -16, -8, 34, 22, 6); ctx.fill();
  ctx.strokeStyle = '#2c6aa0';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(34, -12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(-30, -6, -28, 6); ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (const [dx, dy] of [[36, -16], [40, -12], [33, -10]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPlay(ctx, state, mouse, t) {
  drawSky(ctx, state);
  drawTopBar(ctx, state);
  drawToolRail(ctx, state);
  // Garden label + season banner
  ctx.fillStyle = '#2e5d23';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🌿 The Garden — ${seasonOf(state)}, day ${dayInSeason(state)} of 10`, 150, 78);
  // Beds
  let hoverBed = null;
  if (mouse) hoverBed = mouse.cell || null;
  for (const bed of state.beds) {
    const isHover = hoverBed && hoverBed.col === bed.col && hoverBed.row === bed.row;
    drawBed(ctx, bed, t, isHover);
  }
  drawSeedShop(ctx, state);
  drawHarvestPanel(ctx, state);
  drawHelpLine(ctx, state);
  drawMessage(ctx, state);
  // Tool in hand at the cursor
  if (mouse && state.tool === 'water') drawWateringCan(ctx, mouse.x, mouse.y - 6, 1);
  if (mouse && state.tool === 'plant') {
    ctx.font = '26px sans-serif';
    ctx.fillText('🌱', mouse.x - 13, mouse.y + 8);
  }
  if (mouse && state.tool === 'harvest') {
    ctx.font = '26px sans-serif';
    ctx.fillText('🧺', mouse.x - 13, mouse.y + 8);
  }
  if (mouse && state.tool === 'tend') {
    ctx.font = '26px sans-serif';
    ctx.fillText('🧤', mouse.x - 13, mouse.y + 8);
  }
}

export function drawTitle(ctx, state, t) {
  drawSky(ctx, state);
  // Hero garden strip: beds with crops at several stages, a watering can.
  const demo = [
    { crop: 'carrot', progress: 3, stage: 3 }, { crop: 'tomato', progress: 2, stage: 2 },
    { crop: 'pumpkin', progress: 1, stage: 1 }, { crop: 'sunflower', progress: 2, stage: 2 },
    { crop: 'strawberry', progress: 5, stage: 3 }, { crop: 'carrot', progress: 0, stage: 0 },
  ];
  for (let i = 0; i < 6; i++) {
    const r = { x: 130 + i * 170, y: 400, w: 150, h: 104 };
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    const fake = { crop: demo[i].crop, progress: demo[i].progress, col: i, row: 0 };
    drawCrop(ctx, r.x + 75, r.y + 58, fake, t);
  }
  drawWateringCan(ctx, 640, 372, 1.6);
  // Title card
  ctx.fillStyle = 'rgba(46,93,35,0.94)';
  roundRect(ctx, 240, 90, 800, 210, 20); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('🌻 SUNNY ACRES', 640, 170);
  ctx.font = '26px sans-serif';
  ctx.fillText('Plant it. Water it. Harvest it. A year in the garden.', 640, 215);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('5 crops · 4 seasons · rain, weeds & aphids · sell your harvest', 640, 252);
  // Start button
  const pulse = 1 + Math.sin(t / 400) * 0.03;
  ctx.save();
  ctx.translate(640, 552); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, -150, -32, 300, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('▶  START GARDENING', 0, 9);
  ctx.restore();
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#2e5d23';
  ctx.fillText('Mouse + keyboard · 1 plant · 2 water · 3 harvest · 4 tend · Space ends the day', 640, 620);
  ctx.fillText('Click START or press Enter', 640, 646);
  ctx.textAlign = 'left';
}

export function drawSummary(ctx, state) {
  drawSky(ctx, state);
  ctx.fillStyle = 'rgba(46,93,35,0.94)';
  roundRect(ctx, 240, 80, 800, 470, 20); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('🌻 The Year in the Garden', 640, 150);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(state.grade || 'A fine year!', 640, 200);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '22px sans-serif';
  const rows = [
    `Coins earned: ${state.earned}  ·  Coins spent: ${state.spent}`,
    `Profit: ${state.earned - state.spent} coins`,
    `Crops harvested: ${state.harvestedCount}  ·  Best crop: ${state.bestCrop || '—'}`,
    `Seeds planted: ${state.plantedCount}  ·  Beds watered: ${state.wateredCount} times`,
  ];
  let y = 250;
  for (const row of rows) { ctx.fillText(row, 640, y); y += 40; }
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#cfe8b8';
  for (const line of (state.dayLog || []).slice(0, 3)) { ctx.fillText(line, 640, y); y += 28; }
  ctx.save();
  ctx.translate(640, 592); ctx.scale(1, 1);
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, -150, -32, 300, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('↻  GARDEN AGAIN (R)', 0, 8);
  ctx.restore();
  ctx.textAlign = 'left';
}
