// Rendering: the whole pass at a glance, colour-coded ASCII, with the quest,
// the true clue, your gear and the tactical choice always on screen.
import { W, H, REGION_NAMES, regionOf, GEAR } from './world.js';
import { encounterOptions } from './combat.js';

const COLORS = {
  '#': '#5b6f8f', '^': '#aebfd8', 'T': '#4fae7a', 'o': '#8b93a3', '.': '#dbe7f5',
  ',': '#9db4d0', '~': '#6fd3ff', ':': '#c792ff', '%': '#3d4a6b', ';': '#e0b36a',
  '+': '#ffd98a', '=': '#8be9c9', 'X': '#ff9d5c', '<': '#8be9c9', '*': '#ffe95c',
  '?': '#ff9de2', 'f': '#ffb35c', '@': '#ffffff', 'g': '#ff9d9d', 'W': '#c792ff',
  'Y': '#ff9d9d', 'B': '#ff5c5c',
};
const esc = (c) => c === '<' ? '&lt;' : c;

export function render(state) {
  const { world, player: p } = state;
  const itemAt = new Map(world.items.filter((i) => !i.taken).map((i) => [`${i.x},${i.y}`, GEAR[i.kind].glyph]));
  const foeAt = new Map(world.enemies.filter((e) => e.alive).map((e) => [`${e.x},${e.y}`, e.glyph]));
  let map = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let ch = world.grid[y][x];
      if (itemAt.has(`${x},${y}`)) ch = itemAt.get(`${x},${y}`);
      if (foeAt.has(`${x},${y}`)) ch = foeAt.get(`${x},${y}`);
      if (x === p.x && y === p.y) ch = '@';
      const bold = '@*B<+='.includes(ch) ? 'font-weight:bold;' : '';
      const bg = ch === '@' ? 'background:#b3541e;border-radius:3px;' : '';
      map += `<span style="color:${COLORS[ch] ?? '#c7e8a9'};${bold}${bg}">${esc(ch)}</span>`;
    }
    map += '\n';
  }
  document.getElementById('map').innerHTML = map;
  const region = REGION_NAMES[regionOf(p.x, p.y)];
  document.getElementById('seedline').textContent =
    `seed ${world.seed} · region ${region} (of 9) · turn ${state.turn}`;
  document.getElementById('quest').innerHTML =
    `<p><b>${world.quest.title}</b></p><p>${world.quest.text}</p>` +
    `<p>${state.clueRead ? '✓ ' + world.clue : 'Find the carved stone (?) — it tells true.'}</p>` +
    `<p>${state.questDone ? '✓ Quest done — now get home to &lt; alive.' : 'Quest not yet done.'}</p>`;
  document.getElementById('stats').innerHTML =
    `<p class="hp">♥ HP ${p.hp}/${p.maxHp}</p>` +
    `<p class="warm">♨ Warmth ${p.warmth}/100 ${p.warmth < 30 ? '— find a fire (f)!' : ''}</p>` +
    `<p>🍞 Rations ${p.rations} · kills ${state.kills}</p>` +
    `<p class="gear">Gear: ${p.gear.length ? p.gear.map((k) => `${GEAR[k].glyph}=${GEAR[k].name}`).join(', ') : 'none yet — search regions 1–6'}</p>` +
    `<p>~ ice : crevasse % dark ; scree + pass = crack X rubble f fire</p>`;
  const near = world.enemies.find((e) => e.alive &&
    Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 2);
  document.getElementById('choicebody').innerHTML = near
    ? `<p><b>A ${near.name} (${near.glyph}) — HP ${near.hp}/${near.maxHp}, hits for ${near.dmg}. Choose:</b></p>` +
      encounterOptions(state, near).map((o) => `<p><b>${o.key}</b> ${o.label} — ${o.detail}</p>`).join('')
    : '<p>Head for region 9 (bottom-right). Gear letters gate each danger.</p>' +
      '<p><b>B</b> brace · <b>T</b> ration · <b>Q</b> bell · <b>.</b> wait/warm at fire</p>';
  document.getElementById('logbody').innerHTML =
    state.log.slice(-3).map((l) => `<p>${l}</p>`).join('');
  document.getElementById('logline').textContent = '» ' + (state.log[state.log.length - 1] ?? '');
  const banner = document.getElementById('banner');
  if (state.banner) { banner.style.display = 'block'; banner.textContent = state.banner; }
  else banner.style.display = 'none';
  const end = document.getElementById('end');
  if (state.over) {
    end.style.display = 'flex';
    document.getElementById('endbox').innerHTML =
      `<h2>${state.over.title}</h2><p>${state.over.text}</p>` +
      `<p>Seed ${world.seed} · ${world.quest.title} · turns ${state.turn} · kills ${state.kills} · gear ${p.gear.join(', ') || 'none'}</p>` +
      '<p>Press N for a new mountain.</p><p>ASCII art &amp; code: original, made for this game. No external assets.</p>';
  } else end.style.display = 'none';
}
