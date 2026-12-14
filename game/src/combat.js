// Ordinary encounters are the game: every foe offers a real tactical choice.
// Strike hard and take the hit, brace and counter, throw a ration to buy
// turns, ring the bell, or run — gear and ground change which answer is right.
export function encounterOptions(state, foe) {
  const p = state.player;
  const has = (k) => p.gear.includes(k);
  const opts = [
    { key: 'F / bump', label: `Strike the ${foe.name}`,
      detail: `deal ${3 + (has('pick') ? 2 : 0)} dmg, take ${foe.dmg} back if it lives` },
    { key: 'B', label: 'Brace behind your pack',
      detail: `take only ${Math.ceil(foe.dmg / 2)}, counter for 2, foe is winded` },
    { key: 'T', label: `Throw a ration (${p.rations} left)`,
      detail: foe.kind === 'wraith' ? 'wraiths do not eat — useless' : 'it stops to eat 3 turns: flee or strike free' },
  ];
  if (has('bell')) opts.push({ key: 'Q', label: 'Ring the pilgrim bell',
    detail: foe.kind === 'wraith' ? 'wraith flees, 6 dmg to the curse-born' : 'startles it: it loses its next turn' });
  if (has('salt') && (foe.kind === 'wolf' || foe.kind === 'beast'))
    opts.push({ key: '—', label: 'Your beast-salt is working', detail: 'it will not close within 2 tiles unless cornered' });
  opts.push({ key: 'move', label: 'Break away', detail: 'it follows; geared ground slows it, not you' });
  return opts;
}

// Bracing is the patient answer: half damage taken, a counter, and the foe
// loses its next turn — best when a second foe is closing or HP is low.
export function strike(state, foe, log) {
  const dmg = 3 + (state.player.gear.includes('pick') ? 2 : 0);
  foe.hp -= dmg;
  log(`You strike the ${foe.name} for ${dmg}. (${Math.max(0, foe.hp)}/${foe.maxHp})`);
  if (foe.hp <= 0) kill(state, foe, log);
}

export function kill(state, foe, log) {
  foe.alive = false;
  state.kills++;
  log(foe.kind === 'beast' ? 'THE BEAST breaks and flees into the white. The shrine is free!'
                           : `The ${foe.name} falls. The pass is quieter.`);
  if (foe.kind === 'beast') state.questDone = true;
}

export function foeTurn(state, foe, log) {
  const p = state.player;
  if (!foe.alive || foe.distracted > 0) { if (foe.distracted > 0) foe.distracted--; return; }
  const dist = Math.abs(foe.x - p.x) + Math.abs(foe.y - p.y);
  const salted = p.gear.includes('salt') && (foe.kind === 'wolf' || foe.kind === 'beast');
  if (dist === 1) {
    const dmg = p.bracing ? Math.ceil(foe.dmg / 2) : foe.dmg;
    p.hp -= dmg;
    log(`The ${foe.name} hits you for ${dmg}${p.bracing ? ' (braced)' : ''}.`);
    if (p.bracing) { foe.hp -= 2; foe.distracted = 1; log(`Your counter wounds it. (${Math.max(0, foe.hp)}/${foe.maxHp})`); if (foe.hp <= 0) kill(state, foe, log); }
    return;
  }
  if (dist > 7 || (salted && dist <= 2)) return;
  const dx = Math.sign(p.x - foe.x), dy = Math.sign(p.y - foe.y);
  const tries = Math.abs(p.x - foe.x) > Math.abs(p.y - foe.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
  for (const [mx, my] of tries) {
    const nx = foe.x + mx, ny = foe.y + my;
    const tile = state.world.grid[ny]?.[nx];
    if (tile && !'#T^oX'.includes(tile) && !(nx === p.x && ny === p.y)) { foe.x = nx; foe.y = ny; return; }
  }
}
