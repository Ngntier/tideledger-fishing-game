// Tideledger entry point: wires mouse and keyboard to the rules in game.js,
// renders scene + ledger every frame, and provides the deterministic
// ?shot=1..4 frames the screenshots are taken from (real game state,
// rendered by the same code path as play).

import { ensureAudio, toggleMute } from './audio.js';
import { buyGear, newGame, pressAction, releaseAction, setBanner, splash, update } from './game.js';
import {
  drawActionBar, drawBanner, drawCatchCard, drawHelpOverlay, drawLedgerOverlay,
  drawLedgerPanel, drawPauseVeil, drawSpotChips, shopRowRect,
} from './hud.js';
import {
  drawBobber, drawFish, drawParticles, drawPierAndFisher, drawRodAndLine,
  drawSky, drawWater, drawWeather, palette, rodTip, roundRect,
} from './scenery.js';
import { SPECIES } from './species.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 20261214;

let state = newGame(seed);
const input = { left: false, right: false };
let frozen = false;
let frozenT = 12.5;

function speciesById(id) { return SPECIES.find((s) => s.id === id); }

function seedLedger(entries, coins, worth, streak) {
  state.log = entries.map(([id, kg, value, bell]) => ({ species: speciesById(id), kg, value, bell }));
  state.catches = entries.length + 3;
  state.coins = coins;
  state.dayWorth = worth;
  state.streak = streak;
  state.lastSpecies = state.log[0].species;
  state.best = state.log.reduce((a, b) => (b.kg > a.kg ? b : a));
  for (const e of state.log) {
    const row = state.tally.get(e.species.id) || { species: e.species, count: 0, worth: 0 };
    row.count += 1; row.worth += e.value;
    state.tally.set(e.species.id, row);
  }
}

const DEMO_LOG = [
  ['trout', 1.84, 96, 3],
  ['perch', 0.72, 34, 3],
  ['bream', 1.46, 58, 2],
  ['koi', 2.31, 214, 2],
  ['minnow', 0.21, 9, 1],
];

// Screenshot frames: rich, honest mid-game states — a cast in flight with a
// trout rising to it, a salmon on the line, a counted catch, the ledger.
function setupShot(n) {
  frozen = true;
  state.gear = { rod: 1, lure: 1, line: 0 };
  state.quest = { text: 'Earn 400 coins of day-worth', goal: 400, kind: 'worth', reward: 80, progress: 400, done: true };
  if (n === '1') {
    seedLedger(DEMO_LOG, 386, 612, 3);
    state.dayT = 0.16; state.bell = 2; state.spot = 3;
    state.weather = 'breeze'; state.weatherLabel = 'A working breeze';
    state.phase = 'flying';
    state.power = 0.72;
    state.lure = { x: 688, y: 352, t: 0.72, dur: 0.85, fromX: 356, fromY: 238, toX: 640, toY: 486 };
    state.lineEnd = { x: 688, y: 352 };
    state.castBend = 12;
    state.showFish = { species: speciesById('trout'), x: 662, y: 446, len: 176, angle: -0.78 };
    state.prompt = 'A cast like a signature — a Velvet Trout rises!';
    state.promptSub = 'Lily Cove at dawn: koi and trout keep these hours.';
    splash(state, 660, 486, 16, '#ffffff', 90);
    frozenT = 8.2;
  } else if (n === '2') {
    seedLedger(DEMO_LOG, 442, 698, 4);
    state.dayT = 0.47; state.bell = 6; state.spot = 1;
    state.weather = 'clear'; state.weatherLabel = 'Bright midday channel';
    state.phase = 'reeling';
    state.reeling = true;
    state.tension = 0.58;
    state.fishStamina = 0.38;
    state.lean = -0.7;
    state.hooked = {
      species: speciesById('salmon'), kg: 4.26, x: 688, y: 478,
      runDir: 1, runTimer: 1.4, leap: 0.55,
    };
    state.bobber = { x: 700, y: 585 };
    state.prompt = 'Hooked! A Royal Tide Salmon — hold to reel, ease off in the red';
    state.promptSub = 'It runs right — counter with ←. Tension in the green tires it.';
    splash(state, 688, 520, 30, '#ffffff', 150);
    splash(state, 640, 545, 14, '#dff4f4', 90);
    frozenT = 21.7;
  } else if (n === '3') {
    seedLedger([['koi', 3.08, 268, 4], ...DEMO_LOG], 654, 966, 5);
    state.dayT = 0.3; state.bell = 4; state.spot = 3;
    state.phase = 'caught';
    state.catchCard = { species: speciesById('koi'), kg: 3.08, value: 268, count: state.catches, streak: 5, age: 1 };
    state.tension = 0.3;
    state.prompt = 'Lantern Koi landed — written in the ledger';
    state.promptSub = 'Catch counted, coins banked. Click to cast again.';
    splash(state, 392, 438, 20, '#ffe9b0', 100);
    frozenT = 15.4;
  } else if (n === '4') {
    seedLedger([
      ['sturgeon', 9.64, 412, 11], ['salmon', 4.26, 196, 6], ['koi', 3.08, 268, 4],
      ['catfish', 5.12, 148, 8], ['trout', 1.84, 96, 3], ['pike', 2.74, 122, 7],
    ], 742, 1488, 6);
    state.catches = 14;
    state.tally.set('perch', { species: speciesById('perch'), count: 4, worth: 132 });
    state.tally.set('bream', { species: speciesById('bream'), count: 3, worth: 118 });
    state.gear = { rod: 2, lure: 1, line: 1 };
    state.dayT = 0.985; state.bell = 12; state.spot = 2;
    state.weather = 'mist'; state.weatherLabel = 'Dusk mist on the water';
    state.phase = 'dayover';
    state.prompt = 'The twelfth bell — the ledger is closed';
    state.promptSub = 'Press R to fish tomorrow.';
    frozenT = 33.9;
  }
  for (const p of state.particles) { p.x += p.vx * 0.16; p.y += p.vy * 0.16; }
}

if (shot) setupShot(shot);
else setBanner(state, 'TIDELEDGER', '#ffd678', 2.6);

function drawAimGuide(t) {
  if (state.phase === 'flying' && state.lure) {
    // Dotted flight path from rod tip through the lure to its landing ring.
    const tip = rodTip(state);
    ctx.strokeStyle = 'rgba(255,233,176,0.65)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([2, 10]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + state.lure.toX) / 2, Math.min(tip.y, state.lure.toY) - 170, state.lure.toX, state.lure.toY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd678';
    ctx.beginPath();
    ctx.ellipse(state.lure.toX, state.lure.toY, 36, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (state.phase !== 'aim' && state.phase !== 'charging') return;
  const tip = rodTip(state);
  ctx.strokeStyle = 'rgba(255,233,176,0.75)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + state.aim.x) / 2, Math.min(tip.y, state.aim.y) - 150, state.aim.x, state.aim.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(t * 3.4) * 0.1;
  ctx.strokeStyle = '#ffd678';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(state.aim.x, state.aim.y, 34 * pulse, 11 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(state.aim.x, state.aim.y, 13, 4.6, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHookedFish(t) {
  const fish = state.hooked;
  if (!fish) return;
  const len = Math.min(218, 96 + fish.kg * 15);
  const leapY = Math.sin(Math.min(1, fish.leap) * Math.PI) * 96;
  const y = fish.y - leapY;
  const angle = fish.runDir > 0 ? -0.28 + leapY * 0.002 : Math.PI + 0.28;
  drawFish(ctx, fish.species, fish.x, y, len, fish.runDir > 0 ? angle : angle - Math.PI, t, { flip: fish.runDir < 0, wagSpeed: 11 });
  state.lineEnd = { x: fish.x + (fish.runDir > 0 ? len * 0.48 : -len * 0.48), y: y - 6 };
  // Run arrow: the tell the player counters.
  const ax = fish.x + fish.runDir * (len * 0.62 + 26);
  ctx.fillStyle = '#ffd678';
  ctx.strokeStyle = 'rgba(9,24,34,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ax + fish.runDir * 20, y - 52);
  ctx.lineTo(ax - fish.runDir * 12, y - 66);
  ctx.lineTo(ax - fish.runDir * 4, y - 52);
  ctx.lineTo(ax - fish.runDir * 12, y - 38);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(9,24,34,0.82)';
  roundRect(ctx, fish.x - 96, y - 108, 192, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.55)';
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '700 15.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${fish.species.name} · ~${fish.kg.toFixed(1)} kg`, fish.x, y - 88);
  ctx.textAlign = 'left';
}

function drawBiteMark(t) {
  if (state.phase !== 'bite' || !state.bobber) return;
  const { x, y } = state.bobber;
  const scale = 1 + Math.sin(t * 18) * 0.13;
  ctx.save();
  ctx.translate(x, y - 74);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d64533';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 14);
  ctx.restore();
  ctx.textAlign = 'left';
}

function render(t) {
  const pal = palette(state.dayT);
  drawSky(ctx, state, t, pal);
  drawWater(ctx, state, t, pal);
  drawAimGuide(t);
  if (state.showFish) {
    const f = state.showFish;
    drawFish(ctx, f.species, f.x, f.y, f.len, f.angle, t, { wagSpeed: 9 });
  }
  drawHookedFish(t);
  drawPierAndFisher(ctx, state, t);
  drawRodAndLine(ctx, state, t);
  if (state.bobber && state.phase !== 'reeling') drawBobber(ctx, state.bobber.x, state.bobber.y, t, state.phase === 'bite');
  if (state.lure) {
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d64533';
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y - 3, 4.4, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#f4f1e6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.lure.x + 3, state.lure.y + 8, 6, 0.3, 2.4);
    ctx.stroke();
  }
  drawBiteMark(t);
  drawParticles(ctx, state.particles);
  drawWeather(ctx, state, t);
  drawSpotChips(ctx, state);
  drawActionBar(ctx, state, t);
  drawLedgerPanel(ctx, state, t);
  drawCatchCard(ctx, state, t);
  drawBanner(ctx, state);
  if (state.phase === 'dayover') drawLedgerOverlay(ctx, state, t);
  if (state.help) drawHelpOverlay(ctx);
  if (state.paused) drawPauseVeil(ctx);
}

let last = performance.now();
let statusTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) update(state, dt, input);
  render(frozen ? frozenT : state.time);
  statusTimer -= dt;
  if (statusTimer <= 0) {
    statusTimer = 0.6;
    statusEl.textContent = `${state.prompt}. Coins ${state.coins}, catches ${state.catches}.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input ---------------------------------------------------------------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 720,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  if (p.x < 928 && p.y > 408 && p.y < 640) {
    state.aim.x = Math.max(400, Math.min(900, p.x));
    state.aim.y = Math.max(428, Math.min(632, p.y));
    // Aiming far into a spot's ring selects that spot.
    state.spots.forEach((spot, i) => {
      if (Math.hypot(p.x - spot.x, (p.y - spot.y) * 2.6) < 66 && state.phase === 'aim') state.spot = i;
    });
  }
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toGameCoords(event);
  for (let i = 0; i < 3; i++) {
    const r = shopRowRect(i);
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
      buyGear(state, i);
      return;
    }
  }
  for (let i = 0; i < 4; i++) {
    const cx = 16 + i * 142;
    if (p.x >= cx && p.x <= cx + 134 && p.y >= 596 && p.y <= 634) {
      state.spot = i;
      state.aim = { x: state.spots[i].x, y: state.spots[i].y };
      return;
    }
  }
  if (p.x < 928) pressAction(state);
});

window.addEventListener('pointerup', () => releaseAction(state));

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft') { input.left = true; event.preventDefault(); }
  else if (key === 'arrowright') { input.right = true; event.preventDefault(); }
  else if (key === ' ' && !event.repeat) { ensureAudio(); pressAction(state); event.preventDefault(); }
  else if (key >= '1' && key <= '4') {
    state.spot = Number(key) - 1;
    state.aim = { x: state.spots[state.spot].x, y: state.spots[state.spot].y };
  } else if (key === 'h') state.help = !state.help;
  else if (key === 'p') state.paused = !state.paused;
  else if (key === 'm') setBanner(state, toggleMute() ? 'Sound off' : 'Sound on', '#e6efe9', 1.4);
  else if (key === 'b') buyGear(state, [0, 1, 2].find((i) => state.gear[['rod', 'lure', 'line'][i]] < 2) ?? 0);
  else if (key === 'r') {
    const keepGear = state.gear;
    const keepCoins = state.coins;
    state = newGame((Math.random() * 1e9) | 0);
    state.gear = keepGear;
    state.coins = keepCoins;
    setBanner(state, 'A new tide, a fresh page', '#ffd678', 2.4);
  }
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft') input.left = false;
  else if (key === 'arrowright') input.right = false;
  else if (key === ' ') releaseAction(state);
});
