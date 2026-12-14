// The Brinemere at dawn, noon and dusk: layered hills, a working pier, and
// water that reflects the sky. Everything is drawn with canvas paths at
// render time — no images — so the light can follow the twelve bells.

export const SCENE_W = 928;
export const WATER_Y = 398;
export const PIER_Y = 438;

const SKIES = [
  { at: 0.0, top: '#2c3e63', mid: '#c96f5a', low: '#f6c177', sun: '#ffd9a0', hillFar: '#4a5578', hillNear: '#2e4055', waterTop: '#3d6e7e', waterDeep: '#16323f' },
  { at: 0.35, top: '#3f7fb8', mid: '#8fc3dd', low: '#e8f0d8', sun: '#fff3c4', hillFar: '#6d8f7e', hillNear: '#3c5f4c', waterTop: '#4f97a3', waterDeep: '#1d4a55' },
  { at: 0.72, top: '#4a6fa5', mid: '#d99a6c', low: '#f9d976', sun: '#ffe9b0', hillFar: '#5d6b7a', hillNear: '#33473f', waterTop: '#47808a', waterDeep: '#183c46' },
  { at: 1.0, top: '#232946', mid: '#8a4a63', low: '#e88ca0', sun: '#ffb3a0', hillFar: '#3d3a5c', hillNear: '#22283f', waterTop: '#33566b', waterDeep: '#101f2e' },
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
export function palette(dayT) {
  let i = 0;
  while (i < SKIES.length - 2 && dayT > SKIES[i + 1].at) i++;
  const a = SKIES[i], b = SKIES[i + 1];
  const t = Math.min(1, Math.max(0, (dayT - a.at) / (b.at - a.at)));
  const out = {};
  for (const k of Object.keys(a)) if (k !== 'at') out[k] = mix(a[k], b[k], t);
  return out;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ridge(ctx, baseY, amp, seed, color, t) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, WATER_Y + 4);
  for (let x = -20; x <= SCENE_W + 20; x += 16) {
    const y = baseY
      - Math.abs(Math.sin(x * 0.006 + seed)) * amp
      - Math.sin(x * 0.017 + seed * 2.7) * amp * 0.28
      - Math.sin(x * 0.041 + seed * 5.1) * amp * 0.1;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(SCENE_W + 20, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
  void t;
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 1.6 * s, y - 6 * s, 3.2 * s, 7 * s);
  for (let i = 0; i < 3; i++) {
    const w = (13 - i * 3.4) * s, yy = y - 5 * s - i * 8 * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.lineTo(x + w / 2, yy);
    ctx.lineTo(x, yy - 13 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function cloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  const blobs = [[0, 0, 34], [30, 6, 26], [-32, 8, 24], [58, 12, 18], [-58, 13, 16]];
  for (const [dx, dy, r] of blobs) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSky(ctx, state, t, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.55, pal.mid);
  g.addColorStop(1, pal.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);

  const sunX = 120 + state.dayT * 680;
  const sunY = 330 - Math.sin(Math.min(1, state.dayT) * Math.PI) * 215;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,230,170,0.85)');
  glow.addColorStop(0.25, 'rgba(255,200,130,0.35)');
  glow.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(sunX - 6, sunY - 7, 19, 0, Math.PI * 2); ctx.fill();

  for (let i = 0; i < 6; i++) {
    const cx = ((i * 211 + t * (4 + i)) % (SCENE_W + 260)) - 130;
    cloud(ctx, cx, 52 + (i % 3) * 46 + Math.sin(i * 7) * 10, 0.8 + (i % 3) * 0.35, 0.34 + (i % 2) * 0.18);
  }
  // Gulls on slow circles.
  ctx.strokeStyle = 'rgba(30,40,55,0.75)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = 180 + i * 150 + Math.sin(t * 0.24 + i * 2.1) * 34;
    const gy = 96 + (i % 3) * 34 + Math.cos(t * 0.31 + i) * 9;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }

  ridge(ctx, 384, 92, 1.3, pal.hillFar, t);
  // A small lighthouse on the far point, lamp lit toward dusk.
  const lx = 828, ly = 292;
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(lx - 9, ly + 62); ctx.lineTo(lx - 6, ly); ctx.lineTo(lx + 6, ly); ctx.lineTo(lx + 9, ly + 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b34a3c';
  ctx.fillRect(lx - 7.6, ly + 16, 15.2, 11);
  ctx.fillRect(lx - 8.6, ly + 40, 17.2, 11);
  ctx.fillStyle = '#2c3542';
  ctx.fillRect(lx - 8, ly - 12, 16, 12);
  ctx.beginPath(); ctx.moveTo(lx - 10, ly - 12); ctx.lineTo(lx, ly - 24); ctx.lineTo(lx + 10, ly - 12); ctx.closePath(); ctx.fill();
  if (state.dayT > 0.55) {
    const beam = ctx.createRadialGradient(lx, ly - 6, 2, lx, ly - 6, 90);
    beam.addColorStop(0, 'rgba(255,240,180,0.9)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(lx - 95, ly - 100, 190, 190);
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(lx - 4, ly - 10, 8, 8);

  ridge(ctx, 400, 54, 4.2, pal.hillNear, t);
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 37 + Math.sin(i * 12.9) * 9;
    const y = 400 - Math.abs(Math.sin(x * 0.006 + 4.2)) * 54 - Math.sin(x * 0.017 + 11.3) * 15;
    if (x > 300) pine(ctx, x, y + 14, 0.85 + (i % 4) * 0.22, 'rgba(18,34,30,0.9)');
  }
}

export function drawWater(ctx, state, t, pal) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  g.addColorStop(0, pal.waterTop);
  g.addColorStop(0.35, pal.waterDeep);
  g.addColorStop(1, '#0a222e');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);

  // Sun glitter path.
  const sunX = 120 + state.dayT * 680;
  for (let i = 0; i < 90; i++) {
    const y = WATER_Y + 8 + ((i * 37) % 290);
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = sunX + Math.sin(i * 39.7 + t * 1.4) * spread;
    const w = 9 + ((i * 13) % 30) * (0.5 + (y - WATER_Y) / 300);
    ctx.fillStyle = `rgba(255,225,165,${0.05 + ((i * 7) % 10) / 55})`;
    roundRect(ctx, x - w / 2, y, w, 2.6, 1.3);
    ctx.fill();
  }
  // Wind lanes.
  ctx.lineCap = 'round';
  for (let row = 0; row < 15; row++) {
    const y = WATER_Y + 16 + row * 20;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 173 + row * 61 + t * (9 + row)) % (SCENE_W + 120)) - 60;
      const w = 26 + ((i + row) % 4) * 13;
      ctx.strokeStyle = `rgba(220,245,245,${0.10 + (row % 3) * 0.045})`;
      ctx.lineWidth = 1.6 + row * 0.06;
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(t * 1.6 + i + row) * 1.6);
      ctx.quadraticCurveTo(x + w / 2, y - 2.4, x + w, y);
      ctx.stroke();
    }
  }
  // Underwater silhouettes drifting between the spots.
  for (let i = 0; i < 7; i++) {
    const dir = i % 2 ? 1 : -1;
    const span = SCENE_W + 240;
    let x = (i * 197 + t * (13 + i * 2.4) * dir) % span;
    if (x < 0) x += span;
    x -= 120;
    const y = 500 + (i % 4) * 44 + Math.sin(t * 0.9 + i * 2.4) * 8;
    drawFishSilhouette(ctx, x, y, 54 + (i % 3) * 22, dir, t + i);
  }
  // Spot markers: faint rings where the water is worth casting into.
  state.spots.forEach((spot, i) => {
    const active = i === state.spot;
    const pulse = 1 + Math.sin(t * 2.2 + i) * 0.06;
    ctx.strokeStyle = active ? 'rgba(255,214,120,0.85)' : 'rgba(210,240,240,0.28)';
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.setLineDash(active ? [] : [7, 8]);
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, 62 * pulse, 17 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (active) {
      ctx.fillStyle = 'rgba(10,26,36,0.72)';
      roundRect(ctx, spot.x - 62, spot.y + 22, 124, 24, 12); ctx.fill();
      ctx.fillStyle = '#ffd678';
      ctx.font = '700 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(spot.name.toUpperCase(), spot.x, spot.y + 38);
    }
  });
  // Reeds and lilies dressing the near water.
  drawReeds(ctx, 386, 560, t, 9);
  drawReeds(ctx, 902, 640, t, 7);
  for (let i = 0; i < 8; i++) {
    const x = 540 + (i % 4) * 42 + Math.sin(i * 8) * 10;
    const y = 452 + Math.floor(i / 4) * 34 + Math.sin(t + i) * 1.6;
    ctx.fillStyle = i % 3 ? '#3f7a4e' : '#4c8a58';
    ctx.beginPath();
    ctx.ellipse(x, y, 17, 6.5, 0.2, 0.35, Math.PI * 2 - 0.35);
    ctx.fill();
    if (i === 2 || i === 5) {
      ctx.fillStyle = '#f2a7bb';
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(p * 1.26) * 5, y - 4 + Math.sin(p * 1.26) * 2.4, 5, 3.2, p, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd678';
      ctx.beginPath(); ctx.arc(x, y - 4, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The sunken wreck ribs in the deep corner.
  ctx.strokeStyle = 'rgba(24,38,44,0.85)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(812 + i * 30, 618, 44 - i * 5, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(786, 622); ctx.quadraticCurveTo(852, 646, 918, 618); ctx.stroke();
}

function drawReeds(ctx, baseX, baseY, t, count) {
  for (let i = 0; i < count; i++) {
    const x = baseX + (i - count / 2) * 11 + Math.sin(i * 5.3) * 4;
    const h = 74 + (i % 4) * 19;
    const sway = Math.sin(t * 1.3 + i * 0.8) * 6;
    ctx.strokeStyle = i % 2 ? '#3d6b45' : '#4d7f52';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#6b4a2f';
      roundRect(ctx, x + sway - 3.4, baseY - h - 4, 6.8, 24, 3.4);
      ctx.fill();
    }
  }
}

export function drawFishSilhouette(ctx, x, y, len, dir, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(8,30,42,0.42)';
  const wag = Math.sin(t * 3.2) * len * 0.07;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.1, -len * 0.21, len * 0.34, -len * 0.06);
  ctx.quadraticCurveTo(len / 2, 0, len * 0.34, len * 0.07);
  ctx.quadraticCurveTo(-len * 0.1, len * 0.2, -len / 2, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len / 2 + 4, 0);
  ctx.lineTo(-len * 0.72, -len * 0.2 + wag);
  ctx.lineTo(-len * 0.66, wag);
  ctx.lineTo(-len * 0.72, len * 0.2 + wag);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A species-true fish: body plan, fins and markings all come from its entry
// in species.js, so a pike never reads as a bream in the frame.
export function drawFish(ctx, species, x, y, len, angle, t, opts = {}) {
  const depth = len * species.depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.shadow !== false) {
    ctx.fillStyle = 'rgba(6,20,30,0.28)';
    ctx.beginPath();
    ctx.ellipse(4, depth * 0.62, len * 0.52, depth * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const wag = Math.sin(t * (opts.wagSpeed || 7)) * len * 0.055;
  // Tail fin.
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * (0.42 + species.tail * 0.5), -depth * 0.72 + wag, -len * (0.42 + species.tail * 0.62), -depth * 0.86 + wag);
  ctx.quadraticCurveTo(-len * (0.42 + species.tail * 0.34), wag * 0.6, -len * (0.42 + species.tail * 0.62), depth * 0.86 + wag);
  ctx.quadraticCurveTo(-len * (0.42 + species.tail * 0.5), depth * 0.72 + wag, -len * 0.42, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.24, -depth * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -depth * 0.98, len * 0.2, -depth * 0.44);
  ctx.quadraticCurveTo(-len * 0.02, -depth * 0.3, -len * 0.24, -depth * 0.42);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Body with a two-tone gradient.
  const bodyPath = new Path2D();
  bodyPath.moveTo(-len * 0.46, 0);
  bodyPath.bezierCurveTo(-len * 0.2, -depth * 0.58, len * 0.22, -depth * 0.56, len * 0.44, -depth * 0.14);
  bodyPath.quadraticCurveTo(len * 0.52, 0, len * 0.44, depth * 0.16);
  bodyPath.bezierCurveTo(len * 0.2, depth * 0.58, -len * 0.22, depth * 0.56, -len * 0.46, 0);
  const g = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  g.addColorStop(0, species.body);
  g.addColorStop(0.62, species.body);
  g.addColorStop(1, species.belly);
  ctx.fillStyle = g;
  ctx.fill(bodyPath);

  ctx.save();
  ctx.clip(bodyPath);
  drawMarkings(ctx, species, len, depth);
  // Wet sheen along the flank.
  const sheen = ctx.createLinearGradient(0, -depth / 2, 0, depth * 0.2);
  sheen.addColorStop(0, 'rgba(255,255,255,0.42)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-len / 2, -depth / 2, len, depth * 0.72);
  ctx.restore();

  ctx.strokeStyle = 'rgba(20,34,40,0.35)';
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.stroke(bodyPath);

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, depth * 0.14);
  ctx.quadraticCurveTo(len * 0.02, depth * 0.62, -len * 0.1, depth * 0.52);
  ctx.quadraticCurveTo(len * 0.02, depth * 0.2, len * 0.16, depth * 0.14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(20,34,40,0.45)';
  ctx.lineWidth = Math.max(1.4, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.26, 0, depth * 0.42, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.34, -depth * 0.16, len * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(len * 0.35, -depth * 0.16, len * 0.027, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.36, -depth * 0.2, len * 0.011, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,34,40,0.6)';
  ctx.lineWidth = Math.max(1.4, len * 0.014);
  ctx.beginPath();
  ctx.moveTo(len * 0.5, depth * 0.05);
  ctx.quadraticCurveTo(len * 0.44, depth * 0.12, len * 0.38, depth * 0.1);
  ctx.stroke();
  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = species.mark;
    ctx.lineWidth = Math.max(1.6, len * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, depth * 0.08);
      ctx.quadraticCurveTo(len * 0.66, depth * (0.08 + s * 0.22), len * 0.6, depth * (0.3 + s * 0.34));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMarkings(ctx, species, len, depth) {
  ctx.fillStyle = species.mark;
  ctx.strokeStyle = species.mark;
  if (species.pattern === 'stripes') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.34 + i * len * 0.16;
      ctx.beginPath();
      ctx.moveTo(x, -depth * 0.55);
      ctx.quadraticCurveTo(x + len * 0.05, 0, x, depth * 0.55);
      ctx.lineTo(x + len * 0.07, depth * 0.55);
      ctx.quadraticCurveTo(x + len * 0.12, 0, x + len * 0.07, -depth * 0.55);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 26; i++) {
      const x = -len * 0.4 + ((i * 37) % 80) / 100 * len;
      const y = -depth * 0.38 + ((i * 53) % 70) / 100 * depth;
      ctx.beginPath(); ctx.arc(x, y, len * 0.02 + (i % 3) * len * 0.008, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'patches') {
    ctx.globalAlpha = 0.88;
    const blobs = [[-0.28, -0.14, 0.15], [0.02, 0.12, 0.19], [0.3, -0.2, 0.12], [-0.05, -0.3, 0.1]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * len, by * depth, br * len, br * depth * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales' || species.pattern === 'plates') {
    ctx.globalAlpha = species.pattern === 'plates' ? 0.85 : 0.34;
    ctx.lineWidth = Math.max(1.2, len * 0.013);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const x = -len * 0.38 + col * len * 0.12 + (row % 2) * len * 0.06;
        const y = -depth * 0.34 + row * depth * 0.22;
        ctx.beginPath(); ctx.arc(x, y, len * 0.055, 0.15, Math.PI - 0.15); ctx.stroke();
      }
    }
    if (species.pattern === 'plates') {
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.3 + i * len * 0.13, -depth * 0.08, len * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (species.pattern === 'diamonds') {
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < 6; i++) {
      const x = -len * 0.36 + i * len * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, -depth * 0.3); ctx.lineTo(x + len * 0.05, 0);
      ctx.lineTo(x, depth * 0.3); ctx.lineTo(x - len * 0.05, 0);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === 'glow') {
    ctx.globalAlpha = 0.95;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.4 + i * len * 0.1, depth * 0.05, len * 0.022, 0, Math.PI * 2);
      ctx.fill();
    }
  } else { // band
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-len * 0.5, -depth * 0.1, len, depth * 0.2);
  }
  ctx.globalAlpha = 1;
}

export function drawPierAndFisher(ctx, state, t) {
  // Pier deck with plank shading and posts into the water.
  ctx.fillStyle = 'rgba(8,24,34,0.35)';
  ctx.beginPath(); ctx.ellipse(190, PIER_Y + 66, 215, 20, 0, 0, Math.PI * 2); ctx.fill();
  for (const px of [36, 128, 222, 316]) {
    const grad = ctx.createLinearGradient(px, 0, px + 17, 0);
    grad.addColorStop(0, '#4c3826'); grad.addColorStop(0.5, '#6e5136'); grad.addColorStop(1, '#3c2c1e');
    ctx.fillStyle = grad;
    ctx.fillRect(px, PIER_Y + 8, 17, 96);
    ctx.fillStyle = 'rgba(220,245,245,0.25)';
    ctx.beginPath(); ctx.ellipse(px + 8, PIER_Y + 84, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  const deck = ctx.createLinearGradient(0, PIER_Y - 14, 0, PIER_Y + 14);
  deck.addColorStop(0, '#9a7350'); deck.addColorStop(0.55, '#7a5a3c'); deck.addColorStop(1, '#573f2a');
  ctx.fillStyle = deck;
  roundRect(ctx, 6, PIER_Y - 14, 356, 27, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(46,32,20,0.55)';
  ctx.lineWidth = 2;
  for (let x = 34; x < 356; x += 31) {
    ctx.beginPath(); ctx.moveTo(x, PIER_Y - 13); ctx.lineTo(x - 3, PIER_Y + 12); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,226,180,0.28)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(10, PIER_Y - 12); ctx.lineTo(358, PIER_Y - 12); ctx.stroke();

  // Crates, a lantern, the day's bucket.
  ctx.fillStyle = '#7c5c3a';
  roundRect(ctx, 26, PIER_Y - 52, 52, 40, 4); ctx.fill();
  ctx.strokeStyle = '#4e3822'; ctx.lineWidth = 3;
  ctx.strokeRect(29, PIER_Y - 49, 46, 34);
  ctx.beginPath(); ctx.moveTo(29, PIER_Y - 49); ctx.lineTo(75, PIER_Y - 15); ctx.stroke();
  ctx.fillStyle = '#8a6844';
  roundRect(ctx, 40, PIER_Y - 82, 40, 32, 4); ctx.fill();
  ctx.strokeRect(43, PIER_Y - 79, 34, 26);
  const flicker = 0.75 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.06;
  const lampGlow = ctx.createRadialGradient(104, PIER_Y - 44, 2, 104, PIER_Y - 44, 58);
  lampGlow.addColorStop(0, `rgba(255,214,140,${0.55 * flicker})`);
  lampGlow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(42, PIER_Y - 106, 124, 124);
  ctx.fillStyle = '#2c3542';
  roundRect(ctx, 94, PIER_Y - 62, 20, 30, 4); ctx.fill();
  ctx.fillStyle = '#ffd98c';
  roundRect(ctx, 98, PIER_Y - 56, 12, 18, 3); ctx.fill();
  ctx.strokeStyle = '#2c3542'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(104, PIER_Y - 66, 8, Math.PI, 0); ctx.stroke();
  // Bucket with the last catch's tail poking out.
  ctx.fillStyle = '#5d6e72';
  ctx.beginPath();
  ctx.moveTo(292, PIER_Y - 38); ctx.lineTo(330, PIER_Y - 38);
  ctx.lineTo(324, PIER_Y - 12); ctx.lineTo(298, PIER_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#42565c';
  ctx.beginPath(); ctx.ellipse(311, PIER_Y - 38, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (state.catches > 0 && state.lastSpecies) {
    ctx.save();
    ctx.translate(314, PIER_Y - 44);
    ctx.rotate(-0.7 + Math.sin(t * 5) * 0.14);
    ctx.fillStyle = state.lastSpecies.fin;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-16, -13); ctx.lineTo(-12, 0); ctx.lineTo(-16, 13);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  drawFisher(ctx, state, t);
}

function drawFisher(ctx, state, t) {
  const fx = 208, fy = PIER_Y - 13;
  const lean = state.lean || 0;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(lean * 0.06);
  ctx.fillStyle = 'rgba(20,16,10,0.3)';
  ctx.beginPath(); ctx.ellipse(6, 3, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs in waders and boots.
  ctx.strokeStyle = '#33473f';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -72); ctx.lineTo(-13, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -72); ctx.lineTo(24, -10); ctx.stroke();
  ctx.fillStyle = '#22302a';
  roundRect(ctx, -27, -11, 27, 10, 4); ctx.fill();
  roundRect(ctx, 12, -13, 29, 10, 4); ctx.fill();
  // Coat with a belt and pocket.
  const coat = ctx.createLinearGradient(-24, -150, 30, -60);
  coat.addColorStop(0, '#c95f3d'); coat.addColorStop(1, '#9c4429');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -64);
  ctx.quadraticCurveTo(-27, -118, -13, -142);
  ctx.quadraticCurveTo(4, -154, 19, -144);
  ctx.quadraticCurveTo(30, -116, 26, -64);
  ctx.quadraticCurveTo(2, -56, -21, -64);
  ctx.fill();
  ctx.fillStyle = '#6e3520';
  ctx.fillRect(-22, -82, 49, 8);
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(0, -81, 9, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  roundRect(ctx, -17, -72, 15, 13, 3); ctx.fill();
  // Scarf.
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.ellipse(3, -146, 17, 8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, -142);
  ctx.quadraticCurveTo(-24 - Math.sin(t * 2.4) * 4, -118, -15, -104);
  ctx.quadraticCurveTo(-4, -120, 1, -140);
  ctx.closePath(); ctx.fill();
  // Head, beard, sou'wester hat.
  ctx.fillStyle = '#e0a878';
  ctx.beginPath(); ctx.arc(6, -163, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.arc(10, -154, 12.5, 0.15, Math.PI - 0.4);
  ctx.quadraticCurveTo(4, -140, -4, -152);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#31424e';
  ctx.beginPath();
  ctx.ellipse(4, -176, 27, 7.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(3, -177, 16, Math.PI, 0);
  ctx.quadraticCurveTo(19, -166, 3, -168);
  ctx.quadraticCurveTo(-13, -166, -13, -177);
  ctx.fill();
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(-13, -179, 32, 4.5);
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(15, -164, 2.3, 0, Math.PI * 2); ctx.fill();
  // Arms to the rod grip.
  const grip = state.grip || { x: 52, y: -112 };
  ctx.strokeStyle = '#b5502f';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(14, -132); ctx.quadraticCurveTo(38, -126, grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#9c4429';
  ctx.beginPath(); ctx.moveTo(10, -120); ctx.quadraticCurveTo(30, -104, grip.x - 12, grip.y + 9); ctx.stroke();
  ctx.fillStyle = '#e0a878';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 12, grip.y + 9, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The rod bends with tension; the line sags or sings straight to match.
export function rodTip(state) {
  const bend = (state.tension || 0) * 46 + (state.castBend || 0);
  return { x: 208 + 148 - bend * 0.55, y: PIER_Y - 13 - 196 + bend };
}

export function drawRodAndLine(ctx, state, t) {
  const gripX = 208 + 52, gripY = PIER_Y - 13 - 112;
  const tip = rodTip(state);
  const butt = { x: gripX - 26, y: gripY + 17 };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(gripX, gripY); ctx.stroke();
  const rodGrad = ctx.createLinearGradient(gripX, gripY, tip.x, tip.y);
  rodGrad.addColorStop(0, '#7a4a2a');
  rodGrad.addColorStop(1, '#c98a4b');
  ctx.strokeStyle = rodGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(gripX + (tip.x - gripX) * 0.55, gripY + (tip.y - gripY) * 0.42 - 12, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gripX + 4, gripY - 3);
  ctx.quadraticCurveTo(gripX + (tip.x - gripX) * 0.55, gripY + (tip.y - gripY) * 0.42 - 15, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#2c3542';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 14, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8cfd6';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 14, 6.5, 0, Math.PI * 2); ctx.fill();
  const crank = t * (state.reeling ? 14 : 0.6);
  ctx.strokeStyle = '#2c3542';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(gripX - 4, gripY + 14);
  ctx.lineTo(gripX - 4 + Math.cos(crank) * 15, gripY + 14 + Math.sin(crank) * 15);
  ctx.stroke();
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.arc(gripX - 4 + Math.cos(crank) * 16, gripY + 14 + Math.sin(crank) * 16, 4, 0, Math.PI * 2);
  ctx.fill();
  // Guides.
  ctx.fillStyle = '#d8dee4';
  for (const f of [0.35, 0.62, 0.85, 1]) {
    const gx = gripX + (tip.x - gripX) * f;
    const gy = gripY + (tip.y - gripY) * f - Math.sin(f * Math.PI) * 10;
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }

  const end = state.lineEnd;
  if (!end) return;
  const dist = Math.hypot(end.x - tip.x, end.y - tip.y);
  const sag = Math.max(0, 90 - (state.tension || 0) * 130) * Math.min(1, dist / 420);
  ctx.strokeStyle = state.tension > 0.82 ? 'rgba(255,120,100,0.95)' : 'rgba(245,250,250,0.88)';
  ctx.lineWidth = state.tension > 0.5 ? 2.2 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag, end.x, end.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, t, bite) {
  const bob = Math.sin(t * 2.6) * 2.4 - (bite ? 7 : 0);
  ctx.strokeStyle = 'rgba(230,250,250,0.55)';
  ctx.lineWidth = 2;
  for (const [r, a] of [[16, 0.5], [30, 0.3], [47, 0.16]]) {
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, r + Math.sin(t * 2 + r) * 3, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(x, y + bob, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d64533';
  ctx.beginPath(); ctx.arc(x, y + bob, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 1.6, y + bob - 22, 3.2, 14);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath(); ctx.arc(x, y + bob - 24, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawWeather(ctx, state, t) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,240,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (i * 83 + t * 260) % (SCENE_W + 60) - 30;
      const y = (i * 57 + t * 620) % 720;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 15);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,60,80,0.16)';
    ctx.fillRect(0, 0, SCENE_W, 720);
  } else if (state.weather === 'mist') {
    for (let i = 0; i < 5; i++) {
      const y = 330 + i * 52;
      const g = ctx.createLinearGradient(0, y - 26, 0, y + 26);
      g.addColorStop(0, 'rgba(235,242,240,0)');
      g.addColorStop(0.5, 'rgba(235,242,240,0.30)');
      g.addColorStop(1, 'rgba(235,242,240,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y - 26, SCENE_W, 52);
    }
  } else if (state.weather === 'breeze') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const x = ((i * 149 + t * 120) % (SCENE_W + 180)) - 90;
      const y = 90 + (i % 4) * 56 + Math.sin(t * 2 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 34, y - 9, x + 72, y);
      ctx.stroke();
    }
  }
}
