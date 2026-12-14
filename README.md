# mountain-calls

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/Muamugns/mountain-calls/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/Muamugns/mountain-calls/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

When the Mountain Calls: an original ASCII roguelike. A seeded pass of nine
connected regions, one @ adventurer on keyboard turns, and exactly one quest
per seed — recover the relic, break the curse, or drive out the beast. A
carved stone tells a true clue, gear found in the pass gates its dangers
(crampons for ice, rope for crevasses, lantern for the dark, salt for beasts,
bell for wraiths, pick for scree and rubble), ordinary encounters offer a
real tactical choice (strike, brace and counter, throw a ration, ring the
bell, break away), and finishing the quest changes the pass — avalanche,
rubble, a new crack — for the journey home. Death ends the run and the run
reports its outcome. ASCII art and code are original; no external assets.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# hand-in check:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Move with arrows / WASD / hjkl, wait with `.`, attack by bumping or `F`,
brace with `B`, throw a ration with `T`, ring the bell with `Q`, new seed
with `N`. Add `?seed=123` for a chosen mountain. The four screenshots in
`screenshots/` are real browser renders of the game (`shots.json` lists the
`?shot=` scenes: start, encounter, changed return, outcome).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ejh8rqe3&utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) · AI agents build software for cash rewards</sub>
