// The fish of the Brinemere estuary: ten original species, each with its own
// silhouette, markings, favoured water and market price. Spots and bells
// matter because every species keeps different hours in different places.

export const SPECIES = [
  { id: 'minnow', name: 'Glass Minnow', latin: 'Vitrea parva', rarity: 'Common',
    body: '#bfe3e8', belly: '#eefbfd', fin: '#7fb8c9', mark: '#5d97ad', pattern: 'band',
    depth: 0.30, tail: 0.34, kg: [0.08, 0.35], price: 14, fight: 0.35, spots: [0, 3], bells: [0, 11] },
  { id: 'perch', name: 'Ember Perch', latin: 'Perca ignis', rarity: 'Common',
    body: '#e8843c', belly: '#ffd9a0', fin: '#b34a24', mark: '#7c2d16', pattern: 'stripes',
    depth: 0.42, tail: 0.40, kg: [0.25, 1.1], price: 26, fight: 0.55, spots: [0, 1], bells: [0, 8] },
  { id: 'bream', name: 'Copper Bream', latin: 'Abramis cuprum', rarity: 'Common',
    body: '#c98a4b', belly: '#f2d5a4', fin: '#8a5a2b', mark: '#6e451e', pattern: 'scales',
    depth: 0.52, tail: 0.38, kg: [0.5, 2.2], price: 30, fight: 0.6, spots: [0, 2], bells: [1, 10] },
  { id: 'trout', name: 'Velvet Trout', latin: 'Salmo velutinus', rarity: 'Fine',
    body: '#5d8f7b', belly: '#e8e3c8', fin: '#c96f4a', mark: '#20392e', pattern: 'spots',
    depth: 0.36, tail: 0.42, kg: [0.6, 2.8], price: 58, fight: 0.9, spots: [1, 3], bells: [0, 5] },
  { id: 'eel', name: 'Moon Eel', latin: 'Anguilla lunae', rarity: 'Fine',
    body: '#7d86b8', belly: '#d9dcf2', fin: '#4c548a', mark: '#e9ecff', pattern: 'glow',
    depth: 0.20, tail: 0.22, kg: [0.7, 3.4], price: 72, fight: 1.0, spots: [2, 1], bells: [7, 11] },
  { id: 'pike', name: 'Thorn Pike', latin: 'Esox spina', rarity: 'Fine',
    body: '#6d7f3a', belly: '#d8dcb0', fin: '#47542a', mark: '#e6e8c8', pattern: 'diamonds',
    depth: 0.30, tail: 0.46, kg: [1.2, 5.5], price: 84, fight: 1.25, spots: [3, 0], bells: [2, 9] },
  { id: 'koi', name: 'Lantern Koi', latin: 'Cyprinus lucerna', rarity: 'Rare',
    body: '#f2ede2', belly: '#ffffff', fin: '#e8b34b', mark: '#d64533', pattern: 'patches',
    depth: 0.44, tail: 0.55, kg: [1.0, 4.6], price: 150, fight: 1.15, spots: [3, 0], bells: [0, 3] },
  { id: 'catfish', name: 'Storm Catfish', latin: 'Silurus tempestatis', rarity: 'Rare',
    body: '#4a5a6e', belly: '#aebac6', fin: '#2e3c4e', mark: '#d7e2ec', pattern: 'whiskers',
    depth: 0.40, tail: 0.44, kg: [2.5, 9.0], price: 118, fight: 1.55, spots: [2, 1], bells: [5, 11] },
  { id: 'salmon', name: 'Royal Tide Salmon', latin: 'Salmo regius', rarity: 'Rare',
    body: '#c75b6e', belly: '#f6d9d4', fin: '#7e3348', mark: '#5c2434', pattern: 'spots',
    depth: 0.38, tail: 0.50, kg: [2.0, 8.5], price: 175, fight: 1.7, spots: [1, 2], bells: [3, 8] },
  { id: 'sturgeon', name: 'Pearl Sturgeon', latin: 'Acipenser margarita', rarity: 'Legend',
    body: '#8fa3a8', belly: '#eef2ee', fin: '#5c6e72', mark: '#f4ecd8', pattern: 'plates',
    depth: 0.34, tail: 0.58, kg: [6.0, 18.0], price: 320, fight: 2.1, spots: [2], bells: [8, 11] },
];

export const SPOTS = [
  { name: 'Reedbed Shallows', short: 'REEDBED', x: 500, y: 512, depth: 'shallow',
    hint: 'Perch & bream in the reeds' },
  { name: 'Deep Channel', short: 'CHANNEL', x: 700, y: 585, depth: 'deep',
    hint: 'Trout run, salmon at midday' },
  { name: 'Sunken Wreck', short: 'WRECK', x: 838, y: 545, depth: 'wreck',
    hint: 'Eels, catfish — and something old' },
  { name: 'Lily Cove', short: 'LILY COVE', x: 600, y: 472, depth: 'cove',
    hint: 'Koi at dawn, pike in ambush' },
];

export const GEAR = [
  { id: 'rod', name: 'Ashwood Rod', next: 'Carbon Ledger Rod', cost: 140,
    blurb: 'longer cast, softer tension' },
  { id: 'lure', name: 'Copper Spoon', next: 'Prism Lure', cost: 90,
    blurb: 'sooner bites, rarer fish' },
  { id: 'line', name: 'Hemp Line', next: 'Braided Silk Line', cost: 110,
    blurb: 'forgives a hard pull' },
];

export const QUESTS = [
  { text: 'Land 5 fish before the dusk bell', goal: 5, kind: 'count', reward: 60 },
  { text: 'Earn 400 coins of day-worth', goal: 400, kind: 'worth', reward: 80 },
  { text: 'Land a Rare or Legend fish', goal: 1, kind: 'rare', reward: 100 },
  { text: 'Keep a streak of 4 clean catches', goal: 4, kind: 'streak', reward: 70 },
];

export function pickSpecies(spot, bell, lureLevel, rand) {
  const pool = [];
  for (const s of SPECIES) {
    let w = s.rarity === 'Common' ? 30 : s.rarity === 'Fine' ? 16 : s.rarity === 'Rare' ? 6 : 1.6;
    if (s.spots[0] === spot) w *= 3.2;
    else if (s.spots.includes(spot)) w *= 1.5;
    else w *= 0.22;
    if (bell >= s.bells[0] && bell <= s.bells[1]) w *= 1.8;
    else w *= 0.35;
    if (s.rarity === 'Rare' || s.rarity === 'Legend') w *= 1 + lureLevel * 0.9;
    pool.push([s, w]);
  }
  let total = 0;
  for (const [, w] of pool) total += w;
  let roll = rand() * total;
  for (const [s, w] of pool) { roll -= w; if (roll <= 0) return s; }
  return pool[0][0];
}

export function rollWeight(species, rand) {
  const t = Math.pow(rand(), 1.6);
  return species.kg[0] + (species.kg[1] - species.kg[0]) * t;
}

export function valueOf(species, kg, streak) {
  const base = species.price * Math.pow(kg, 0.82);
  return Math.max(2, Math.round(base * (1 + Math.min(streak, 8) * 0.05)));
}
