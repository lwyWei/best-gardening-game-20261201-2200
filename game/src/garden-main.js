// garden-main.js — the entrypoint: game loop, screens, mouse + keyboard
// wiring, and the deterministic screenshot poses (?shot=start|play|end).

import { newGardenState, seasonOf } from './garden-state.js';
import { drawPlay, drawTitle, drawSummary, drawWateringCan } from './garden-render.js';
import { handleClick, handleKey, bedAt } from './garden-input.js';
import { makeRng } from './garden-random.js';
import { gardenSound, startGardenMusic, setMuted } from './garden-sound.js';
import { endDay } from './garden-seasons.js';
import { CROPS } from './garden-config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newGardenState();
const mouse = { x: -100, y: -100, cell: null };
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

// ---- deterministic screenshot poses -------------------------------------
function posePlay() {
  const rng = makeRng(seed * 7919);
  const s = newGardenState();
  s.screen = 'play';
  s.day = 14; // Summer, day 4
  s.coins = 86;
  s.earned = 74;
  s.spent = 38;
  s.weather = 'sunny';
  s.tool = 'water';
  s.seed = 'tomato';
  s.seeds = { carrot: 4, sunflower: 2, tomato: 3, strawberry: 1, pumpkin: 2 };
  s.harvest = { carrot: 3, sunflower: 0, tomato: 2, strawberry: 0, pumpkin: 0 };
  s.harvestedCount = 5;
  s.plantedCount = 21;
  s.wateredCount = 34;
  const plan = [
    ['carrot', 3], ['tomato', 2], ['pumpkin', 4], ['sunflower', 2], ['strawberry', 5], ['carrot', 1],
    ['tomato', 4], ['carrot', 0], ['pumpkin', 6], ['sunflower', 1], ['strawberry', 3], ['tomato', 1],
    ['carrot', 2], ['sunflower', 2], ['tomato', 3], ['strawberry', 0], ['pumpkin', 2], ['carrot', 3],
    ['tomato', 2], ['strawberry', 4], ['carrot', 3], ['sunflower', 2], ['tomato', 4], ['pumpkin', 1],
  ];
  s.beds.forEach((bed, i) => {
    const [crop, progress] = plan[i];
    bed.crop = crop;
    bed.progress = progress;
    bed.moisture = rng() < 0.6 ? 2 : rng() < 0.5 ? 1 : 0;
  });
  s.beds[7].weed = true;
  s.beds[10].pest = true;
  s.message = 'Watering can in hand — click a bed to water it!';
  s.messageAt = Date.now();
  mouse.x = 640; mouse.y = 300; mouse.cell = { col: 2, row: 1 };
  return s;
}

function poseEnd() {
  const s = newGardenState();
  s.screen = 'summary';
  s.day = 41;
  s.coins = 231;
  s.earned = 268;
  s.spent = 67;
  s.harvestedCount = 46;
  s.plantedCount = 52;
  s.wateredCount = 118;
  s.bestCrop = 'Pumpkin';
  s.grade = 'A — Green Thumb!';
  s.dayLog = ['Harvested 46 crops', 'Planted 52 seeds', 'Watered 118 times'];
  return s;
}

function restart() {
  state = newGardenState();
  state.screen = 'play';
  state.message = 'A new year begins — plant your first seeds!';
  state.messageAt = Date.now();
  startGardenMusic();
}

if (shot === 'play') state = posePlay();
else if (shot === 'end') state = poseEnd();

// ---- input wiring --------------------------------------------------------
function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  mouse.x = p.x;
  mouse.y = p.y;
  mouse.cell = bedAt(p.x, p.y);
});

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  if (state.screen === 'play') startGardenMusic();
  handleClick(state, p.x, p.y, restart);
});

window.addEventListener('keydown', (e) => {
  if ([' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  if (state.screen === 'play') startGardenMusic();
  handleKey(state, e.key, restart);
});

document.getElementById('mute').addEventListener('click', () => {
  state.muted = !state.muted;
  setMuted(state.muted);
  document.getElementById('mute').textContent = state.muted ? '🔇 Sound off' : '🔊 Sound on';
});

// ---- main loop -----------------------------------------------------------
function frame(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else drawPlay(ctx, state, mouse, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep the tab title honest about the season.
setInterval(() => {
  document.title = state.screen === 'play'
    ? `Sunny Acres — Day ${state.day}, ${seasonOf(state)}`
    : 'Sunny Acres — a gardening game';
}, 1000);

export { state, restart };
