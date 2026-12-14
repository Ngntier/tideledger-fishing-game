// The ledger panel: every frame of Tideledger carries the day's accounts —
// coins, catch count, the log of what was landed, the tackle shop and the
// quest — so what the day was worth is never off-screen.

import { drawFish, roundRect } from './scenery.js';
import { GEAR } from './species.js';

export const PANEL_X = 928;
const INK = '#f2ead8';
const DIM = '#a8b6b0';
const GOLD = '#e8b34b';
const PANEL_BG = '#12242f';

export function shopRowRect(i) {
  return { x: PANEL_X + 18, y: 470 + i * 56, w: 316, h: 50 };
}

function panelBox(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.045)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function sectionTitle(ctx, text, x, y, right) {
  ctx.fillStyle = GOLD;
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
  if (right) {
    ctx.fillStyle = DIM;
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(right, x + 316, y);
  }
  ctx.strokeStyle = 'rgba(232,179,75,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 316, y + 7); ctx.stroke();
  ctx.textAlign = 'left';
}

export function bellClock(dayT) {
  const mins = 5 * 60 + dayT * 14 * 60;
  const hh = Math.floor(mins / 60), mm = Math.floor(mins % 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function drawLedgerPanel(ctx, state, t) {
  const x = PANEL_X;
  const grad = ctx.createLinearGradient(x, 0, 1280, 720);
  grad.addColorStop(0, '#16303e');
  grad.addColorStop(1, PANEL_BG);
  ctx.fillStyle = grad;
  ctx.fillRect(x, 0, 352, 720);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, 0, 3, 720);
  ctx.fillStyle = 'rgba(232,179,75,0.35)';
  ctx.fillRect(x + 6, 0, 1.4, 720);

  // Masthead.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 33px Georgia, serif';
  ctx.fillText('TIDELEDGER', x + 20, 42);
  ctx.fillStyle = GOLD;
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.fillText('One tide · twelve bells · one ledger', x + 21, 64);
  // Bell dial: twelve dots filling as the day runs.
  const bell = Math.min(12, Math.floor(state.dayT * 12) + 1);
  for (let i = 0; i < 12; i++) {
    const dx = x + 24 + i * 14.5;
    ctx.fillStyle = i < bell ? GOLD : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(dx, 84, 4.6, 0, Math.PI * 2); ctx.fill();
    if (i === bell - 1) {
      ctx.strokeStyle = '#ffe9b0';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(dx, 84, 7.6 + Math.sin(t * 3) * 1.1, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.fillStyle = INK;
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`BELL ${bell}/12 · ${bellClock(state.dayT)}`, x + 334, 90);
  ctx.textAlign = 'left';

  // The three numbers that run the day, and the day's worth beneath.
  const stats = [
    ['COINS', String(state.coins), '#ffd678'],
    ['CATCHES', String(state.catches), '#9fe0c8'],
    ['STREAK', `×${state.streak}`, '#f2a7bb'],
  ];
  stats.forEach(([label, value, color], i) => {
    const bx = x + 18 + i * 108;
    panelBox(ctx, bx, 102, 100, 58);
    ctx.fillStyle = DIM;
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillText(label, bx + 12, 122);
    ctx.fillStyle = color;
    ctx.font = '700 27px Georgia, serif';
    ctx.fillText(value, bx + 12, 150);
  });
  panelBox(ctx, x + 18, 168, 316, 46, 'rgba(232,179,75,0.13)');
  ctx.fillStyle = DIM;
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText("DAY'S WORTH SO FAR", x + 32, 188);
  ctx.fillStyle = '#ffd678';
  ctx.font = '700 29px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.dayWorth} coins`, x + 320, 200);
  ctx.textAlign = 'left';

  // Catch log: newest first, each row a little portrait of the fish.
  sectionTitle(ctx, '✎  CATCH LOG', x + 18, 240, state.catches ? `${state.catches} landed` : 'nothing yet');
  for (let i = 0; i < 5; i++) {
    const ry = 254 + i * 40;
    const entry = state.log[i];
    panelBox(ctx, x + 18, ry, 316, 35, entry ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.02)');
    if (!entry) {
      ctx.fillStyle = 'rgba(168,182,176,0.5)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText(i === 0 ? '— the ledger waits for its first fish —' : '—', x + 34, ry + 23);
      continue;
    }
    drawFish(ctx, entry.species, x + 58, ry + 18, 46, 0, t + i, { shadow: false, wagSpeed: 3 });
    ctx.fillStyle = INK;
    ctx.font = '700 14.5px Georgia, serif';
    ctx.fillText(entry.species.name, x + 92, ry + 16);
    ctx.fillStyle = DIM;
    ctx.font = '12.5px Georgia, serif';
    ctx.fillText(`${entry.kg.toFixed(2)} kg · ${entry.species.rarity} · bell ${entry.bell}`, x + 92, ry + 31);
    ctx.fillStyle = '#ffd678';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.value}`, x + 320, ry + 23);
    ctx.textAlign = 'left';
  }

  // Tackle shop: click a row (or press B) to buy the next grade of gear.
  sectionTitle(ctx, '⚓  TACKLE SHOP', x + 18, 478 - 22, 'click to buy');
  GEAR.forEach((gear, i) => {
    const r = shopRowRect(i);
    const level = state.gear[gear.id];
    const maxed = level >= 2;
    const cost = maxed ? 0 : gear.cost * (level + 1);
    const afford = !maxed && state.coins >= cost;
    panelBox(ctx, r.x, r.y, r.w, r.h, afford ? 'rgba(232,179,75,0.10)' : 'rgba(255,255,255,0.045)');
    ctx.fillStyle = INK;
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillText(maxed ? gear.next : level === 0 ? gear.name : gear.next, r.x + 14, r.y + 21);
    ctx.fillStyle = DIM;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(maxed ? 'finest grade — fully rigged' : `→ ${level === 0 ? gear.next : 'Masterwork'}: ${gear.blurb}`, r.x + 14, r.y + 40);
    for (let p = 0; p < 2; p++) {
      ctx.fillStyle = p < level ? GOLD : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(r.x + 238 + p * 16, r.y + 16, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (!maxed) {
      ctx.fillStyle = afford ? GOLD : 'rgba(255,255,255,0.14)';
      roundRect(ctx, r.x + 252, r.y + 26, 54, 19, 9);
      ctx.fill();
      ctx.fillStyle = afford ? '#2a1e08' : DIM;
      ctx.font = '700 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`◉ ${cost}`, r.x + 279, r.y + 40);
      ctx.textAlign = 'left';
    }
  });

  // The day's quest.
  const quest = state.quest;
  panelBox(ctx, x + 18, 646, 316, 60, 'rgba(159,224,200,0.08)');
  ctx.fillStyle = '#9fe0c8';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(quest.done ? '✓ QUEST COMPLETE' : `QUEST · +${quest.reward} coins`, x + 32, 666);
  ctx.fillStyle = INK;
  ctx.font = '600 14px Georgia, serif';
  ctx.fillText(quest.text, x + 32, 686);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x + 32, 693, 240, 7, 3.5); ctx.fill();
  ctx.fillStyle = '#9fe0c8';
  roundRect(ctx, x + 32, 693, 240 * Math.min(1, quest.progress / quest.goal), 7, 3.5); ctx.fill();
  ctx.fillStyle = DIM;
  ctx.font = '700 12.5px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.min(quest.progress, quest.goal)}/${quest.goal}`, x + 320, 687);
  ctx.textAlign = 'left';
}

export function drawActionBar(ctx, state, t) {
  const x = 16, y = 644, w = 896, h = 62;
  ctx.fillStyle = 'rgba(9,24,34,0.86)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd678';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(state.prompt, x + 20, y + 27);
  ctx.fillStyle = '#b9c8c2';
  ctx.font = '13.5px Georgia, serif';
  ctx.fillText(state.promptSub, x + 20, y + 49);

  // Gauge on the right of the bar: cast power, or line tension with the
  // safe green band the player must hold the fish inside.
  const gx = x + 560, gw = 316;
  if (state.phase === 'charging' || state.phase === 'aim') {
    ctx.fillStyle = DIM;
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillText('CAST POWER', gx, y + 20);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, gx, y + 27, gw, 16, 8); ctx.fill();
    const pg = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    pg.addColorStop(0, '#7fc98a'); pg.addColorStop(0.65, '#e8b34b'); pg.addColorStop(1, '#d64533');
    ctx.fillStyle = pg;
    if (state.power > 0.01) { roundRect(ctx, gx, y + 27, gw * state.power, 16, 8); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx + gw * 0.72 - 1.5, y + 24, 3, 22);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = DIM;
    ctx.fillText('sweet spot', gx + gw * 0.72 - 24, y + 57);
  } else if (state.phase === 'reeling' || state.phase === 'bite') {
    ctx.fillStyle = DIM;
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillText('LINE TENSION — HOLD IN THE GREEN', gx, y + 20);
    const zones = [[0, 0.32, '#5d97ad'], [0.32, 0.68, '#58b368'], [0.68, 0.86, '#e8b34b'], [0.86, 1, '#d64533']];
    for (const [a, b, color] of zones) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(gx + gw * a, y + 27, gw * (b - a), 16);
    }
    ctx.globalAlpha = 1;
    const mx = gx + gw * Math.min(1, state.tension);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(mx - 8, y + 22); ctx.lineTo(mx + 8, y + 22); ctx.lineTo(mx, y + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(mx - 1.8, y + 27, 3.6, 16);
    // Fish stamina under the gauge.
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, gx, y + 48, gw, 8, 4); ctx.fill();
    ctx.fillStyle = '#f2a7bb';
    roundRect(ctx, gx, y + 48, gw * Math.max(0, state.fishStamina), 8, 4); ctx.fill();
    ctx.fillStyle = DIM;
    ctx.font = '11px Georgia, serif';
    ctx.fillText('fish stamina', gx + gw - 72, y + 20);
  } else {
    ctx.fillStyle = DIM;
    ctx.font = '600 13px Georgia, serif';
    ctx.fillText('1–4 choose spot · H help · P pause · M sound', gx + 26, y + 38);
  }
  void t;
}

export function drawSpotChips(ctx, state) {
  state.spots.forEach((spot, i) => {
    const cx = 16 + i * 142, cy = 596, cw = 134, ch = 38;
    const active = i === state.spot;
    ctx.fillStyle = active ? 'rgba(232,179,75,0.92)' : 'rgba(9,24,34,0.78)';
    roundRect(ctx, cx, cy, cw, ch, 11); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9b0' : 'rgba(220,240,240,0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = active ? '#2a1e08' : '#e6efe9';
    ctx.font = '700 13.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} · ${spot.short}`, cx + cw / 2, cy + 24);
  });
  ctx.textAlign = 'left';
  // Weather + spot hint, top-left of the scene.
  ctx.fillStyle = 'rgba(9,24,34,0.72)';
  roundRect(ctx, 16, 16, 330, 52, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.35)';
  ctx.stroke();
  const icons = { clear: '☀', breeze: '≋', mist: '☁', rain: '☂' };
  ctx.fillStyle = '#ffd678';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`${icons[state.weather] || '☀'} ${state.weatherLabel}`, 32, 38);
  ctx.fillStyle = '#c4d4cc';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.spots[state.spot].hint, 32, 58);
}

export function drawCatchCard(ctx, state, t) {
  const card = state.catchCard;
  if (!card) return;
  const pop = Math.min(1, card.age * 3.2);
  const ease = 1 - Math.pow(1 - pop, 3);
  const w = 452, h = 216;
  const x = 464 - w / 2, y = 196 - (1 - ease) * 26;
  ctx.save();
  ctx.globalAlpha = ease;
  ctx.fillStyle = 'rgba(6,18,26,0.45)';
  roundRect(ctx, x + 8, y + 12, w, h, 18); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fdf6e0');
  grad.addColorStop(1, '#f0dfb8');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#b98a3c';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(185,138,60,0.4)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x + 9, y + 9, w - 18, h - 18, 13); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a5a1e';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText(`✦  CATCH No. ${card.count} — COUNTED ✓  ✦`, x + w / 2 - 34, y + 34);
  drawFish(ctx, card.species, x + w / 2 - 4, y + 94, 182, -0.06 + Math.sin(t * 6) * 0.03, t, { wagSpeed: 9 });
  ctx.fillStyle = '#2c2114';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(card.species.name, x + w / 2, y + 152);
  ctx.fillStyle = '#7a6238';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(`${card.species.latin} · ${card.species.rarity}`, x + w / 2, y + 173);
  ctx.font = '700 18px Georgia, serif';
  ctx.fillStyle = '#2c6e4e';
  ctx.fillText(`${card.kg.toFixed(2)} kg`, x + 108, y + 200);
  ctx.fillStyle = '#a8741a';
  ctx.fillText(`+${card.value} coins`, x + w / 2, y + 200);
  ctx.fillStyle = '#b5502f';
  ctx.fillText(`streak ×${card.streak}`, x + w - 108, y + 200);
  // Rarity ribbon.
  const ribbon = { Common: '#7d8a84', Fine: '#3f8a6d', Rare: '#7a4fa3', Legend: '#c0392b' }[card.species.rarity];
  ctx.fillStyle = ribbon;
  roundRect(ctx, x + w - 118, y + 18, 96, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillText(card.species.rarity.toUpperCase(), x + w - 70, y + 36);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  const a = Math.min(1, state.banner.age * 4) * Math.min(1, Math.max(0, (state.banner.until - state.banner.age) * 2));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillStyle = 'rgba(6,18,26,0.55)';
  const w = ctx.measureText(state.banner.text).width + 72;
  roundRect(ctx, 464 - w / 2, 92, w, 68, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = state.banner.color || '#ffd678';
  ctx.fillText(state.banner.text, 464, 138);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawLedgerOverlay(ctx, state, t) {
  const w = 640, h = 582, x = 464 - w / 2, y = 42;
  ctx.fillStyle = 'rgba(6,18,26,0.5)';
  roundRect(ctx, x + 10, y + 14, w, h, 20); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fdf6e0');
  grad.addColorStop(1, '#ecd9ae');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#b98a3c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(185,138,60,0.45)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x + 12, y + 12, w - 24, h - 24, 15); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a5a1e';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('✦  THE TWELFTH BELL  ✦', x + w / 2, y + 44);
  ctx.fillStyle = '#2c2114';
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText('End-of-Day Ledger', x + w / 2, y + 86);

  // Species tally rows.
  const rows = [...state.tally.values()].sort((a, b) => b.worth - a.worth).slice(0, 6);
  let ry = y + 108;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#8a5a1e';
  ctx.textAlign = 'left'; ctx.fillText('SPECIES LANDED', x + 48, ry);
  ctx.textAlign = 'center'; ctx.fillText('COUNT', x + w - 208, ry);
  ctx.textAlign = 'right'; ctx.fillText('WORTH', x + w - 52, ry);
  ry += 10;
  ctx.strokeStyle = 'rgba(138,90,30,0.5)';
  ctx.beginPath(); ctx.moveTo(x + 44, ry); ctx.lineTo(x + w - 44, ry); ctx.stroke();
  for (const row of rows) {
    ry += 35;
    drawFish(ctx, row.species, x + 84, ry - 8, 62, 0, t, { shadow: false, wagSpeed: 2.5 });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2c2114';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(row.species.name, x + 128, ry);
    ctx.textAlign = 'center';
    ctx.fillText(`×${row.count}`, x + w - 208, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a8741a';
    ctx.fillText(`${row.worth} coins`, x + w - 52, ry);
  }
  ry += 16;
  ctx.strokeStyle = 'rgba(138,90,30,0.5)';
  ctx.beginPath(); ctx.moveTo(x + 44, ry); ctx.lineTo(x + w - 44, ry); ctx.stroke();

  const lines = [
    ['Fish landed', `${state.catches}`],
    ['Best fish', state.best ? `${state.best.species.name} · ${state.best.kg.toFixed(2)} kg` : '—'],
    ['Quest bonus', state.quest.done ? `+${state.quest.reward} coins` : 'not claimed'],
    ['Coins in purse', `${state.coins}`],
  ];
  for (const [label, value] of lines) {
    ry += 28;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6e5636';
    ctx.font = '600 16px Georgia, serif';
    ctx.fillText(label, x + 48, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2c2114';
    ctx.font = '700 16.5px Georgia, serif';
    ctx.fillText(value, x + w - 52, ry);
  }
  ry += 24;
  ctx.fillStyle = 'rgba(185,138,60,0.16)';
  roundRect(ctx, x + 44, ry - 6, w - 88, 58, 12); ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a5a1e';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText("WHAT THE DAY WAS WORTH", x + 64, ry + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a8741a';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(`${state.dayWorth} coins`, x + w - 64, ry + 34);
  // Harbourmaster's grade stamp.
  const grade = state.dayWorth >= 900 ? 'S' : state.dayWorth >= 600 ? 'A' : state.dayWorth >= 380 ? 'B' : state.dayWorth >= 200 ? 'C' : 'D';
  ctx.save();
  ctx.translate(x + w - 72, y + 62);
  ctx.rotate(-0.16);
  ctx.scale(0.8, 0.8);
  ctx.strokeStyle = '#b5502f';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(0, 0, 37, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#b5502f';
  ctx.textAlign = 'center';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(grade, 0, 10);
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillText('HARBOUR GRADE', 0, 25);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a6238';
  ctx.font = 'italic 600 15.5px Georgia, serif';
  ctx.fillText('Press R to fish tomorrow — the ledger keeps your gear.', x + w / 2, y + h - 30);
  ctx.textAlign = 'left';
}

export function drawHelpOverlay(ctx) {
  const w = 620, h = 470, x = 464 - w / 2, y = 104;
  ctx.fillStyle = 'rgba(8,22,32,0.94)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd678';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('How to fish the Brinemere', x + w / 2, y + 52);
  const rows = [
    ['Aim', 'Mouse moves the cast marker over the water'],
    ['Cast', 'Hold click / Space to charge, release near the sweet spot'],
    ['Spots', 'Keys 1–4 — reeds, channel, wreck, lily cove'],
    ['Bite', 'Click the instant the “!” flashes over the bobber'],
    ['Reel', 'Hold to reel; ease off when tension leaves the green'],
    ['Counter', '← → lean against the fish’s run (watch its arrow)'],
    ['Shop', 'Click a tackle row — gear changes cast, bite and line'],
    ['Day', 'Twelve bells, dawn to dusk; weather turns the odds'],
    ['Keys', 'H help · P pause · M sound · R new day'],
  ];
  let ry = y + 96;
  for (const [key, text] of rows) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e8b34b';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(key, x + 150, ry);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e6efe9';
    ctx.font = '15.5px Georgia, serif';
    ctx.fillText(text, x + 172, ry);
    ry += 38;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a8b6b0';
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText('Rare fish keep rare hours: koi at dawn, eels and sturgeon at dusk.', x + w / 2, y + h - 28);
  ctx.textAlign = 'left';
}

export function drawPauseVeil(ctx) {
  ctx.fillStyle = 'rgba(6,16,24,0.55)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd678';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('⏸  Paused', 464, 348);
  ctx.fillStyle = '#e6efe9';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The tide waits. Press P to cast again.', 464, 386);
  ctx.textAlign = 'left';
}
