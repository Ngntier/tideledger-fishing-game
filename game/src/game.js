// Tideledger's rules: one dawn-to-dusk day of twelve bells on the Brinemere.
// Aim and charge a cast, read the bite, then hold the line's tension in the
// green while countering the fish's runs. Every catch is weighed, priced
// and written into the ledger; coins buy gear that changes the next cast.

import { GEAR, QUESTS, SPOTS, pickSpecies, rollWeight, valueOf } from './species.js';
import { sfx } from './audio.js';

export const DAY_SECONDS = 12 * 26; // twelve bells, twenty-six seconds each
const WEATHERS = [
  ['clear', 'Clear dawn light'],
  ['breeze', 'A working breeze'],
  ['mist', 'Mist on the water'],
  ['rain', 'Soft rain — fish rise'],
];

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(seed = (Math.random() * 1e9) | 0) {
  const rand = makeRng(seed);
  const quest = { ...QUESTS[Math.floor(rand() * QUESTS.length)], progress: 0, done: false };
  return {
    rand,
    phase: 'aim', // aim | charging | flying | waiting | bite | reeling | caught | dayover
    dayT: 0.04,
    coins: 60,
    catches: 0,
    streak: 0,
    dayWorth: 0,
    log: [],
    tally: new Map(),
    best: null,
    lastSpecies: null,
    gear: { rod: 0, lure: 0, line: 0 },
    quest,
    spot: 0,
    spots: SPOTS,
    weather: 'clear',
    weatherLabel: WEATHERS[0][1],
    weatherTimer: 40,
    aim: { x: SPOTS[0].x, y: SPOTS[0].y },
    power: 0,
    powerDir: 1,
    lure: null, // {x,y,vx,vy} while the cast flies
    bobber: null,
    lineEnd: null,
    tension: 0,
    castBend: 0,
    lean: 0,
    reeling: false,
    biteTimer: 0,
    biteWindow: 0,
    nibbleTimer: 0,
    hooked: null, // {species, kg, x, y, vx, runDir, runTimer, leap}
    fishStamina: 1,
    slackTimer: 0,
    strainTimer: 0,
    catchCard: null,
    banner: null,
    particles: [],
    prompt: 'Aim over the water — hold to charge your cast',
    promptSub: 'Release near the sweet spot. Keys 1–4 change fishing spot.',
    paused: false,
    help: false,
    bell: 1,
    gullTimer: 9,
    time: 0,
  };
}

export function setBanner(state, text, color = '#ffd678', until = 2.4) {
  state.banner = { text, color, age: 0, until };
}

export function splash(state, x, y, count, color = '#dff4f4', spread = 130) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (state.rand() - 0.5) * 1.7;
    const v = spread * (0.35 + state.rand() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: 1.2 + state.rand() * 2.3, life: 0.9 + state.rand() * 0.5, color,
    });
  }
}

function questProgress(state) {
  const q = state.quest;
  if (q.done) return;
  if (q.kind === 'count') q.progress = state.catches;
  else if (q.kind === 'worth') q.progress = state.dayWorth;
  else if (q.kind === 'streak') q.progress = Math.max(q.progress, state.streak);
  if (q.progress >= q.goal) {
    q.done = true;
    state.coins += q.reward;
    setBanner(state, `Quest complete  +${q.reward} coins`, '#9fe0c8');
    sfx.coin();
  }
}

export function landCatch(state) {
  const { species, kg } = state.hooked;
  const value = valueOf(species, kg, state.streak);
  state.streak += 1;
  state.catches += 1;
  state.coins += value;
  state.dayWorth += value;
  state.lastSpecies = species;
  const entry = { species, kg, value, bell: state.bell };
  state.log.unshift(entry);
  if (state.log.length > 14) state.log.pop();
  const row = state.tally.get(species.id) || { species, count: 0, worth: 0 };
  row.count += 1;
  row.worth += value;
  state.tally.set(species.id, row);
  if (!state.best || kg > state.best.kg) state.best = entry;
  if (state.quest.kind === 'rare' && (species.rarity === 'Rare' || species.rarity === 'Legend')) {
    state.quest.progress = 1;
  }
  state.catchCard = { species, kg, value, count: state.catches, streak: state.streak, age: 0 };
  state.phase = 'caught';
  state.hooked = null;
  state.bobber = null;
  state.lineEnd = null;
  state.tension = 0;
  state.reeling = false;
  state.prompt = `${species.name} landed — written in the ledger`;
  state.promptSub = 'Click or press Space to cast again.';
  splash(state, 330, 430, 26, '#ffe9b0', 110);
  sfx.catchChime(species.rarity === 'Rare' || species.rarity === 'Legend');
  questProgress(state);
}

export function loseFish(state, reason) {
  state.streak = 0;
  state.hooked = null;
  state.bobber = null;
  state.lineEnd = null;
  state.tension = 0;
  state.reeling = false;
  state.phase = 'aim';
  state.prompt = reason;
  state.promptSub = 'The ledger records only what lands. Cast again.';
  sfx.snap();
}

export function buyGear(state, index) {
  const gear = GEAR[index];
  if (!gear) return false;
  const level = state.gear[gear.id];
  if (level >= 2) { setBanner(state, 'Already the finest grade', '#f2a7bb', 1.6); sfx.deny(); return false; }
  const cost = gear.cost * (level + 1);
  if (state.coins < cost) {
    setBanner(state, `Need ${cost} coins for that`, '#f2a7bb', 1.8);
    sfx.deny();
    return false;
  }
  state.coins -= cost;
  state.gear[gear.id] = level + 1;
  setBanner(state, `${level === 0 ? gear.next : 'Masterwork grade'} rigged!`, '#9fe0c8');
  sfx.buy();
  return true;
}

export function startCharge(state) {
  if (state.phase !== 'aim') return;
  state.phase = 'charging';
  state.power = 0;
  state.powerDir = 1;
  state.prompt = 'Charging… release near the sweet spot';
  state.promptSub = 'Too soft falls short; too hard spooks the spot.';
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const spot = SPOTS[state.spot];
  const quality = 1 - Math.abs(state.power - 0.72) / 0.72; // 1 at the sweet spot
  const reach = 0.55 + state.power * 0.62 + state.gear.rod * 0.07;
  const tx = 330 + (state.aim.x - 330) * Math.min(1.12, reach);
  const ty = Math.max(430, Math.min(648, state.aim.y + (1 - quality) * 26));
  state.castTarget = { x: tx, y: ty, quality, spot: state.spot };
  state.lure = { x: 356, y: 238, t: 0, dur: 0.85, fromX: 356, fromY: 238, toX: tx, toY: ty };
  state.phase = 'flying';
  state.prompt = quality > 0.86 ? 'A cast like a signature…' : 'The lure sails out…';
  state.promptSub = `${spot.name} — ${spot.hint.toLowerCase()}.`;
  sfx.cast();
  void spot;
}

export function pressAction(state) {
  if (state.phase === 'aim') startCharge(state);
  else if (state.phase === 'bite') hookFish(state);
  else if (state.phase === 'reeling') state.reeling = true;
  else if (state.phase === 'caught') {
    state.catchCard = null;
    state.phase = 'aim';
    state.prompt = 'Aim over the water — hold to charge your cast';
    state.promptSub = 'Release near the sweet spot. Keys 1–4 change fishing spot.';
  } else if (state.phase === 'waiting') {
    // A gentle twitch of the lure can hurry a curious fish.
    state.biteTimer = Math.max(0.4, state.biteTimer - 0.7);
    if (state.bobber) splash(state, state.bobber.x, state.bobber.y, 5, '#dff4f4', 60);
    sfx.plip();
  }
}

export function releaseAction(state) {
  if (state.phase === 'charging') releaseCast(state);
  if (state.phase === 'reeling') state.reeling = false;
}

function hookFish(state) {
  const species = pickSpecies(state.spot, state.bell - 1, state.gear.lure, state.rand);
  const kg = rollWeight(species, state.rand);
  state.hooked = {
    species, kg,
    x: state.bobber.x, y: state.bobber.y + 6,
    vx: 0, runDir: state.rand() < 0.5 ? -1 : 1, runTimer: 1.2, leap: 0,
  };
  state.fishStamina = 1;
  state.tension = 0.42;
  state.slackTimer = 0;
  state.strainTimer = 0;
  state.phase = 'reeling';
  state.prompt = `Hooked! A ${species.name} — hold to reel, ease off in the red`;
  state.promptSub = 'Counter its runs with ← →. Keep tension in the green to tire it.';
  splash(state, state.bobber.x, state.bobber.y, 34, '#ffffff', 170);
  sfx.hook();
}

function updateFlying(state, dt) {
  const lure = state.lure;
  lure.t += dt / lure.dur;
  const t = Math.min(1, lure.t);
  lure.x = lure.fromX + (lure.toX - lure.fromX) * t;
  lure.y = lure.fromY + (lure.toY - lure.fromY) * t - Math.sin(t * Math.PI) * 150;
  state.lineEnd = { x: lure.x, y: lure.y };
  state.castBend = Math.sin(t * Math.PI) * 14;
  if (t >= 1) {
    state.bobber = { x: lure.toX, y: lure.toY };
    state.lure = null;
    state.castBend = 0;
    state.phase = 'waiting';
    const lureBonus = 1 - state.gear.lure * 0.22;
    const weatherBonus = state.weather === 'rain' ? 0.72 : state.weather === 'mist' ? 0.88 : 1;
    state.biteTimer = (2.2 + state.rand() * 4.6) * lureBonus * weatherBonus
      * (1.25 - state.castTarget.quality * 0.45);
    state.nibbleTimer = 1 + state.rand() * 2;
    state.prompt = 'The bobber settles… watch it like a hawk';
    state.promptSub = 'Click to twitch the lure. Strike only on the “!”';
    splash(state, state.bobber.x, state.bobber.y, 18, '#dff4f4', 95);
    sfx.plip();
  }
}

function updateWaiting(state, dt) {
  state.lineEnd = { x: state.bobber.x, y: state.bobber.y - 16 };
  state.nibbleTimer -= dt;
  if (state.nibbleTimer <= 0) {
    state.nibbleTimer = 1.4 + state.rand() * 2.6;
    splash(state, state.bobber.x + (state.rand() - 0.5) * 46, state.bobber.y + 4, 4, '#cfe8e8', 45);
    sfx.plip();
  }
  state.biteTimer -= dt;
  if (state.biteTimer <= 0) {
    state.phase = 'bite';
    state.biteWindow = 0.95;
    state.prompt = 'BITE! Strike now!';
    state.promptSub = 'Click or press Space before the fish spits the hook.';
    splash(state, state.bobber.x, state.bobber.y, 22, '#ffffff', 130);
    sfx.bite();
  }
}

function updateReeling(state, dt, input) {
  const fish = state.hooked;
  const fight = fish.species.fight * (0.75 + fish.kg / 9);
  fish.runTimer -= dt;
  if (fish.runTimer <= 0) {
    fish.runTimer = 0.9 + state.rand() * 1.5;
    fish.runDir = state.rand() < 0.42 ? -fish.runDir : (state.rand() < 0.5 ? -1 : 1);
    if (state.rand() < 0.4) fish.leap = 1;
  }
  const counter = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  const countering = counter === -fish.runDir;
  state.lean = counter * 0.8 + fish.runDir * state.tension * 0.35;

  // Tension: reeling and the fish's run pull it up; easing and countering
  // bleed it off. Better line widens the forgiving band.
  let delta = 0;
  if (state.reeling) delta += 0.34 + fight * 0.1;
  else delta -= 0.42;
  delta += fight * 0.16 * (countering ? 0.25 : 1);
  if (countering) delta -= 0.14;
  state.tension = Math.max(0, Math.min(1.12, state.tension + delta * dt));

  // The fish is drawn toward the pier while tension is healthy.
  const homeX = 372, homeY = 452;
  const pull = state.tension > 0.3 && state.tension < 0.9 ? (state.reeling ? 26 : 7) : -14;
  fish.x += ((homeX - fish.x) / 240) * pull * dt + fish.runDir * fight * 34 * dt;
  fish.y += ((homeY - fish.y) / 240) * pull * dt + Math.sin(state.time * 3.1) * 9 * dt;
  fish.x = Math.max(360, Math.min(900, fish.x));
  fish.y = Math.max(428, Math.min(650, fish.y));
  if (fish.leap > 0) fish.leap = Math.max(0, fish.leap - dt * 1.5);
  if (state.rand() < dt * 7) splash(state, fish.x, Math.min(fish.y, 560), 3, '#eaf6f6', 70);
  if (state.reeling && state.rand() < dt * 22) sfx.reelTick();
  if (state.tension > 0.86 && state.rand() < dt * 5) sfx.strain();

  const inGreen = state.tension >= 0.32 && state.tension <= 0.68;
  if (inGreen) state.fishStamina -= dt * (0.13 + state.gear.rod * 0.02) / Math.max(0.55, fight * 0.8);
  else if (state.tension > 0.68) state.fishStamina -= dt * 0.045;
  state.fishStamina = Math.max(0, state.fishStamina);

  const strainLimit = 1.15 + state.gear.line * 0.55;
  if (state.tension >= 0.97) state.strainTimer += dt; else state.strainTimer = Math.max(0, state.strainTimer - dt * 2);
  if (state.tension <= 0.05) state.slackTimer += dt; else state.slackTimer = Math.max(0, state.slackTimer - dt * 2);
  if (state.strainTimer > strainLimit) return loseFish(state, 'The line sang… and snapped.');
  if (state.slackTimer > 1.5) return loseFish(state, 'Slack line — the fish shook the hook free.');
  if (state.fishStamina <= 0 || (fish.x < 392 && state.tension > 0.3)) {
    splash(state, fish.x, fish.y, 30, '#ffffff', 150);
    return landCatch(state);
  }
  state.lineEnd = { x: fish.x + 34, y: fish.y - 4 };
}

export function update(state, dt, input) {
  if (state.paused || state.help) return;
  state.time += dt;
  if (state.banner) {
    state.banner.age += dt;
    if (state.banner.age > state.banner.until) state.banner = null;
  }
  if (state.catchCard) state.catchCard.age += dt;
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 430 * dt; p.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  if (state.phase !== 'dayover') {
    state.dayT = Math.min(1, state.dayT + dt / DAY_SECONDS);
    const bell = Math.min(12, Math.floor(state.dayT * 12) + 1);
    if (bell !== state.bell) {
      state.bell = bell;
      setBanner(state, bell === 12 ? 'The twelfth bell…' : `Bell ${bell} of twelve`, '#ffd678', 2);
      sfx.bell();
    }
    if (state.dayT >= 1) {
      state.phase = 'dayover';
      state.hooked = null;
      state.bobber = null;
      state.lineEnd = null;
      state.catchCard = null;
      sfx.bell();
      return;
    }
  }

  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    state.weatherTimer = 34 + state.rand() * 30;
    const [id, label] = WEATHERS[Math.floor(state.rand() * WEATHERS.length)];
    state.weather = id;
    state.weatherLabel = label;
  }
  state.gullTimer -= dt;
  if (state.gullTimer <= 0) { state.gullTimer = 7 + state.rand() * 12; sfx.gull(); }

  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
    state.castBend = state.power * 30;
  } else if (state.phase === 'flying') updateFlying(state, dt);
  else if (state.phase === 'waiting') updateWaiting(state, dt);
  else if (state.phase === 'bite') {
    state.lineEnd = { x: state.bobber.x, y: state.bobber.y - 16 };
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.streak = 0;
      state.phase = 'waiting';
      state.biteTimer = 2 + state.rand() * 3.5;
      state.prompt = 'Too slow — it spat the hook and sulks below';
      state.promptSub = 'Wait for the next “!” and strike at once.';
    }
  } else if (state.phase === 'reeling') updateReeling(state, dt, input);
  else if (state.phase === 'aim') {
    state.castBend *= 0.9;
    state.tension *= 0.9;
    state.lean *= 0.9;
  }
}
