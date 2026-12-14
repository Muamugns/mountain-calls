// Screenshot staging: ?shot=start|encounter|return|end puts the real game
// into that moment (same code, same render) so the screenshots are honest
// renders of play, never edited or composited pictures.
// The four shots tell the whole run: start and clue, an ordinary encounter's
// choice, the changed pass on the way back, and the run's reported outcome.
export function stageShot(state, helpers) {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  const p = state.player, w = state.world;
  const give = (...kinds) => {
    for (const kind of kinds) {
      if (!p.gear.includes(kind)) p.gear.push(kind);
      const item = w.items.find((i) => i.kind === kind);
      if (item) item.taken = true;
    }
  };
  if (shot === 'start') {
    state.clueRead = true;
    give(w.quest.counter);
    state.log = ['Region 1 of 9: Pinefoot. The trailhead (<) is behind you.',
      'The carved stone (?) told true — see THE QUEST. Gear letters gate the dangers ahead.'];
  } else if (shot === 'encounter') {
    // an ordinary encounter with a real choice: two wolves, ice at your back
    state.clueRead = true;
    give('crampons', 'pick');
    p.x = 46; p.y = 5; p.hp = 17; p.warmth = 82; state.turn = 41;
    const wolves = w.enemies.filter((e) => e.kind === 'wolf');
    wolves[0].x = 47; wolves[0].y = 5; wolves[0].hp = 6;
    wolves[1].x = 46; wolves[1].y = 7;
    state.banner = '⚠ WOLVES ON THE ICE — strike, brace, throw a ration, or break away?';
    state.log = ['Region 3 of 9: First Ice. Your crampons bite; their paws slide.',
      'A grey wolf (g) is adjacent. YOUR MOVE lists what each choice costs.'];
  } else if (shot === 'return') {
    state.clueRead = true;
    give('crampons', 'rope', 'lantern', 'pick', 'salt', 'bell');
    p.x = 50; p.y = 22; p.hp = 14; p.warmth = 58; p.rations = 1; state.turn = 96; state.kills = 3;
    helpers.finishQuest('Quest done at the Summit Shrine (region 9). Now: home.');
    state.log.push('Backtracking: the pass you crossed is not the pass you return by.');
  } else if (shot === 'end') {
    state.clueRead = true;
    give('crampons', 'rope', 'lantern', 'pick', 'salt', 'bell');
    p.x = w.start.x; p.y = w.start.y; p.hp = 11; state.turn = 128; state.kills = 4;
    state.questDone = true;
    state.over = { title: '★ THE MOUNTAIN LETS YOU GO ★',
      text: 'You came home alive, quest done, through a pass that changed under you. ' +
            'Death would have ended the run; instead the run reports its outcome: alive, ' +
            'with the gear that gated every danger still on your back.' };
  }
}
