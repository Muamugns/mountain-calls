// The mountain: nine connected regions in a 3x3 pass, generated from the seed.
// The snake path 1-2-3-6-5-4-7-8-9 always connects; gear found early gates
// the dangers of the high regions, and the true clue names the counter-gear.
import { makeRng } from './random.js';

export const W = 60, H = 30, RW = 20, RH = 10;
export const REGION_NAMES = [
  '1 · Pinefoot', '2 · Bell Hollow', '3 · First Ice',
  '6 · Scree Choir', '5 · The Crevasse', '4 · Lantern Dark',
  '7 · Wolf Shoulder', '8 · Thin Air', '9 · The Summit Shrine',
];
// grid index (row-major) -> region number shown to the player
export const REGION_NO = [1, 2, 3, 6, 5, 4, 7, 8, 9]; // walking order, snake path
const SNAKE = [0, 1, 2, 5, 4, 3, 6, 7, 8]; // region indexes in walking order

export const GEAR = {
  crampons: { glyph: 'c', name: 'crampons', counters: 'ice (~): no sliding, no falls' },
  rope:     { glyph: 'r', name: 'climbing rope', counters: 'crevasses (:): cross safely' },
  lantern:  { glyph: 'l', name: 'storm lantern', counters: 'the dark (%): see and walk sure' },
  salt:     { glyph: 's', name: 'beast-salt', counters: 'wolves and the Beast: they keep off' },
  bell:     { glyph: 'b', name: 'pilgrim bell', counters: 'wraiths and the curse: ring with Q' },
  pick:     { glyph: 'p', name: 'ice pick', counters: 'scree (;) and rubble (X): dig through' },
};

export const QUESTS = [
  { id: 'relic', title: 'RECOVER THE RELIC',
    text: 'Take the Sun Relic (*) from the Summit Shrine (region 9), then return alive to the trailhead (<) in region 1.',
    counter: 'crampons', shrineGlyph: '*' },
  { id: 'curse', title: 'BREAK THE CURSE',
    text: 'Ring the pilgrim bell (Q) at the Cursed Stone (*) in region 9, then return alive to the trailhead (<) in region 1.',
    counter: 'bell', shrineGlyph: '*' },
  { id: 'beast', title: 'DRIVE OUT THE BEAST',
    text: 'Drive the Beast (B) from the Summit Shrine (region 9), then return alive to (<).',
    counter: 'salt', shrineGlyph: '*' },
];

const center = (i) => ({ x: (i % 3) * RW + RW / 2, y: Math.floor(i / 3) * RH + RH / 2 });
export const regionOf = (x, y) => Math.min(2, Math.floor(y / RH)) * 3 + Math.min(2, Math.floor(x / RW));

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const quest = QUESTS[seed % 3];
  const grid = Array.from({ length: H }, () => Array(W).fill('.'));
  // rock borders and region walls
  for (let x = 0; x < W; x++) { grid[0][x] = '#'; grid[H - 1][x] = '#'; }
  for (let y = 0; y < H; y++) { grid[y][0] = '#'; grid[y][W - 1] = '#'; }
  for (const x of [RW, 2 * RW]) for (let y = 0; y < H; y++) grid[y][x] = '#';
  for (const y of [RH, 2 * RH]) for (let x = 0; x < W; x++) grid[y][x] = '#';
  // scatter: pines, boulders, peaks — the map reads at a glance
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (grid[y][x] !== '.') continue;
    const r = rng.next();
    const high = regionOf(x, y) >= 6;
    if (r < 0.055) grid[y][x] = 'T';
    else if (r < 0.085) grid[y][x] = high ? '^' : 'o';
    else if (r < 0.10) grid[y][x] = ',';
  }
  // hazard fields by region: ice, dark, crevasse, scree — gear gates these
  const hazard = { 2: '~', 3: '%', 4: ':', 5: ';', 7: '~', 8: ';' };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const h = hazard[regionOf(x, y)];
    if (h && grid[y][x] === '.' && rng.chance(0.30)) grid[y][x] = h;
  }
  // carve the snake path between region centres, with a pass (+) in each wall
  const passes = [];
  const carve = (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) grid[y][x] = '.'; };
  for (let s = 0; s < SNAKE.length - 1; s++) {
    let { x, y } = center(SNAKE[s]);
    const t = center(SNAKE[s + 1]);
    while (x !== t.x) { carve(x, y); carve(x, y + 1); x += Math.sign(t.x - x); }
    while (y !== t.y) { carve(x, y); carve(x + 1, y); y += Math.sign(t.y - y); }
    carve(x, y);
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const onWall = x === RW || x === 2 * RW || y === RH || y === 2 * RH;
    if (onWall && grid[y][x] === '.') { grid[y][x] = '+'; passes.push({ x, y }); }
  }
  // a gated shortcut field on the high path: ice before the shrine
  for (let x = 44; x < 50; x++) { grid[24][x] = '~'; grid[25][x] = '~'; }
  const free = (i, avoid = []) => {
    for (let tries = 0; tries < 300; tries++) {
      const x = (i % 3) * RW + rng.int(2, RW - 3);
      const y = Math.floor(i / 3) * RH + rng.int(2, RH - 3);
      if (grid[y][x] === '.' && !avoid.some((a) => a.x === x && a.y === y)) return { x, y };
    }
    return center(i);
  };
  const start = { x: 3, y: 5 };
  grid[start.y][start.x] = '<';
  const shrine = { x: 54, y: 25 };
  grid[shrine.y][shrine.x] = quest.shrineGlyph;
  // gear is found before the danger it counters; the quest counter comes early
  const gearPlan = [
    [quest.counter, 1], ['crampons', 1], ['lantern', 2], ['rope', 3],
    ['pick', 4], ['salt', 5], ['bell', 6],
  ];
  const items = [], used = [start, shrine];
  for (const [kind, region] of gearPlan) {
    if (items.some((it) => it.kind === kind)) continue;
    const pos = free(region, used); used.push(pos);
    items.push({ kind, ...pos, taken: false });
  }
  const cluePos = free(1, used); used.push(cluePos);
  grid[cluePos.y][cluePos.x] = '?';
  const fires = [0, 3, 6].map((region) => {
    const pos = free(region, used); used.push(pos);
    grid[pos.y][pos.x] = 'f';
    return pos;
  });
  const clue = `True clue (?): “The ${quest.id === 'relic' ? 'shrine ice' : quest.id === 'curse' ? 'curse' : 'Beast'} ` +
    `yields to the ${GEAR[quest.counter].name} (region 2). When the quest is done the mountain moves — don't trust the way back.”`;
  const enemies = [];
  const spawn = (kind, glyph, region, hp, dmg, name) => {
    const pos = free(region, used); used.push(pos);
    enemies.push({ kind, glyph, name, hp, maxHp: hp, dmg, ...pos, alive: true, distracted: 0 });
  };
  spawn('wolf', 'g', 2, 6, 2, 'grey wolf');
  spawn('wolf', 'g', 5, 6, 2, 'grey wolf');
  spawn('wraith', 'W', 3, 8, 3, 'bell-wraith');
  spawn('wolf', 'g', 6, 7, 2, 'grey wolf');
  spawn('yeti', 'Y', 7, 12, 4, 'thin-air yeti');
  spawn('wraith', 'W', 8, 8, 3, 'bell-wraith');
  if (quest.id === 'beast') {
    enemies.push({ kind: 'beast', glyph: 'B', name: 'THE BEAST', hp: 16, maxHp: 16, dmg: 4,
      x: shrine.x - 2, y: shrine.y, alive: true, distracted: 0 });
  }
  return { seed, quest, clue, grid, items, enemies, start, shrine, fires, passes, changed: false };
}

// After the quest object is taken/done, the pass changes: an avalanche seals
// two passes with rubble (X, diggable with the pick) and a crack (=) opens a
// new way down. Backtracking is a different journey, not a replay.
export function changePass(world) {
  if (world.changed) return [];
  world.changed = true;
  const notes = [];
  const seal = world.passes.filter((p) => p.y === RH || p.x === 2 * RW).slice(0, 2);
  for (const p of seal) { world.grid[p.y][p.x] = 'X'; notes.push(`Avalanche! The pass at (${p.x},${p.y}) is sealed with rubble X.`); }
  for (let y = RH + 1; y < 2 * RH; y++) if (world.grid[y][2 * RW] === '#') world.grid[y][2 * RW] = '=';
  for (let x = RW + 1; x < 2 * RW; x++) if (world.grid[2 * RH][x] === '#') world.grid[2 * RH][x] = '=';
  notes.push('A crack (=) splits the rock — a new way down has opened.');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (world.grid[y][x] === '~' && regionOf(x, y) === 2) world.grid[y][x] = '.';
  notes.push('The first ice has melted to slush. The mountain has moved.');
  return notes;
}
