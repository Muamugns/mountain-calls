// When the Mountain Calls: keyboard turns on a seeded nine-region pass.
// Gear gates danger, the clue tells true, death ends the run, and finishing
// the quest changes the pass for the journey home.
import { buildWorld, changePass, GEAR, regionOf, REGION_NAMES } from './world.js';
import { strike, foeTurn } from './combat.js';
import { render } from './render.js';
import { seedFromUrl } from './random.js';
import { stageShot } from './shots.js';

export function newGame(seed) {
  const world = buildWorld(seed);
  return {
    world, turn: 0, kills: 0, clueRead: false, questDone: false,
    banner: '', over: null, log: ['The mountain calls. Region 1 of 9: Pinefoot.'],
    player: { x: world.start.x, y: world.start.y, hp: 20, maxHp: 20,
              warmth: 100, rations: 3, gear: [], bracing: false },
  };
}

let state = newGame(seedFromUrl());
const log = (m) => state.log.push(m);
const has = (k) => state.player.gear.includes(k);
const foeAt = (x, y) => state.world.enemies.find((e) => e.alive && e.x === x && e.y === y);

function endRun(won, text) {
  state.over = { title: won ? '★ THE MOUNTAIN LETS YOU GO ★' : '✝ THE MOUNTAIN KEEPS YOU ✝', text };
  log(text);
}

function finishQuest(how) {
  if (state.questDone) return;
  state.questDone = true;
  log(how);
  const notes = changePass(state.world);
  state.banner = '⚠ THE PASS HAS CHANGED — avalanche, rubble X, a crack (=) opens. Get home!';
  notes.forEach(log);
}

function hazard(tile) {
  const p = state.player;
  if (tile === '~' && !has('crampons')) { p.hp -= 2; log('You slide on the ice (~) and fall hard. Crampons would gate this. -2 HP'); }
  if (tile === ':' && !has('rope')) { p.hp -= 3; log('The crevasse (:) takes your leg. A rope would gate this. -3 HP'); }
  if (tile === '%' && !has('lantern')) { p.warmth -= 8; log('In the dark (%) you blunder and chill. A lantern would gate this.'); }
  if (tile === ';' && !has('pick')) { p.hp -= 1; log('Scree (;) cuts your boots. An ice pick would gate this. -1 HP'); }
}

function afterTurn() {
  const p = state.player, w = state.world;
  state.turn++;
  p.warmth -= regionOf(p.x, p.y) >= 6 ? 2 : 1;
  if (w.grid[p.y][p.x] === 'f') { p.warmth = Math.min(100, p.warmth + 25); p.hp = Math.min(p.maxHp, p.hp + 1); log('You warm yourself at the fire (f).'); }
  if (p.warmth <= 0) { p.hp -= 2; log('The cold is eating you. Find a fire (f). -2 HP'); }
  for (const foe of w.enemies) foeTurn(state, foe, log);
  p.bracing = false;
  if (p.hp <= 0 && !state.over) endRun(false, `You died in ${REGION_NAMES[regionOf(p.x, p.y)]} on turn ${state.turn}. Death ends the run; the pass keeps its secret.`);
  render(state);
}

function move(dx, dy) {
  if (state.over) return;
  const p = state.player, w = state.world;
  const nx = p.x + dx, ny = p.y + dy;
  const foe = foeAt(nx, ny);
  if (foe) { strike(state, foe, log); if (foe.kind === 'beast' && !foe.alive) finishQuest('The Beast is driven out.'); afterTurn(); return; }
  const tile = w.grid[ny]?.[nx];
  if (!tile || '#T^o'.includes(tile)) { log('Rock, pine and peak say no.'); render(state); return; }
  if (tile === 'X') {
    if (has('pick')) { w.grid[ny][nx] = '.'; log('You dig through the avalanche rubble (X) with your ice pick.'); }
    else { log('Avalanche rubble (X) seals the pass. An ice pick, or the crack (=), is the way.'); render(state); return; }
  }
  p.x = nx; p.y = ny;
  hazard(tile);
  const item = w.items.find((i) => !i.taken && i.x === nx && i.y === ny);
  if (item) { item.taken = true; p.gear.push(item.kind); log(`Picked up ${GEAR[item.kind].name} (${GEAR[item.kind].glyph}) — counters ${GEAR[item.kind].counters}.`); }
  if (tile === '?' && !state.clueRead) { state.clueRead = true; log('You read the carved stone. It tells true.'); }
  if (tile === '*') {
    if (w.quest.id === 'relic') finishQuest('You take the Sun Relic (*) from the shrine. It is warm as bread.');
    else if (w.quest.id === 'curse') log('The Cursed Stone (*) hums. Ring the pilgrim bell here (Q).');
    else log('The shrine. The Beast (B) must be driven out.');
  }
  if (tile === '<' && state.questDone) { endRun(true, `You came home alive in ${state.turn + 1} turns, quest done, through a pass that changed under you. The mountain called; you answered.`); render(state); return; }
  afterTurn();
}

function act(key) {
  if (key === 'n') { location.search = `?seed=${Math.floor(Math.random() * 900000) + 1000}`; return; }
  if (state.over) return;
  const p = state.player;
  const near = state.world.enemies.filter((e) => e.alive)
    .sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0];
  const adjacent = near && Math.abs(near.x - p.x) + Math.abs(near.y - p.y) === 1;
  if (key === 'f' && adjacent) { strike(state, near, log); if (near.kind === 'beast' && !near.alive) finishQuest('The Beast is driven out.'); afterTurn(); }
  else if (key === 'b') { p.bracing = true; log('You brace behind your pack: half damage, and a counter.'); afterTurn(); }
  else if (key === 't') {
    if (p.rations <= 0) { log('No rations left to throw.'); render(state); return; }
    p.rations--;
    if (near && near.kind !== 'wraith' && Math.abs(near.x - p.x) + Math.abs(near.y - p.y) <= 3) {
      near.distracted = 3; log(`The ${near.name} stops to eat your ration. Three free turns — use them.`);
    } else log('You throw a ration into the snow. Nothing comes.');
    afterTurn();
  }
  else if (key === 'q') {
    if (!has('bell')) { log('You have no bell to ring.'); render(state); return; }
    if (state.world.grid[p.y][p.x] === '*' && state.world.quest.id === 'curse') {
      finishQuest('The bell tolls once. The curse breaks like ice on a lake.');
    } else if (near && Math.abs(near.x - p.x) + Math.abs(near.y - p.y) <= 3) {
      if (near.kind === 'wraith') { near.hp -= 6; log(`The bell tears at the wraith. (${Math.max(0, near.hp)}/${near.maxHp})`); if (near.hp <= 0) { near.alive = false; state.kills++; } }
      else { near.distracted = Math.max(near.distracted, 1); log(`The bell startles the ${near.name}.`); }
    } else log('The bell rings over empty snow.');
    afterTurn();
  }
  else if (key === '.') afterTurn();
}

const KEYS = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1],
               arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0] };
addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (KEYS[key]) { e.preventDefault(); move(...KEYS[key]); }
  else if ('fbtqn.'.includes(key)) act(key);
});

stageShot(state, { finishQuest, log });
render(state);
