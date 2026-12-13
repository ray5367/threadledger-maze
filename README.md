# THREADLEDGER — 120 mazes · 12 realms · 16 relics · 24 wardens · 48 medals · 6 modes

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/ray5367/threadledger-maze/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/ray5367/threadledger-maze/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

A complete, original maze game for the make.fun bounty
**"Make the best maze game"** (best-maze-game-20261212-1200).
It runs offline in a desktop browser from static files, with no network request.

Built for the [make.fun bounty — Make the best maze game](https://make.fun/bounty/best-maze-game-20261212-1200).

## The one rule

**NEW GROUND PAYS. BACKTRACKING COSTS. THE THREAD REMEMBERS EVERY STEP.**

You carry a lantern and a spool of gold thread through ink labyrinths kept
like a ledger. Every cell you enter for the first time pays, multiplied by
depth, streak, relic and clean-run tiers — `×96 = DEPTH 4 × STREAK 6 ×
RELIC 2 × NO-BACKTRACK 2`. Every step back over your own thread costs points
and snaps the streak. The thread you lay is never erased, and the ledger
counts every deed you do, across runs.

## What is in the ledger

- **120 mazes in 12 realms** — each realm carves with a different algorithm
  (recursive backtracker, Prim, Kruskal, hunt-and-kill, binary tree,
  sidewinder, Eller, Aldous-Broder, Wilson, growing tree, recursive
  division), its own palette, fog radius and warden count.
- **A maze you can see, a way out worth finding** — fog of war around your
  lantern, a compass needle to the teal exit arch, and a map panel that
  fills in cell by cell as you explore.
- **A timed, counted run** — clock, steps, par, lives, score and the live
  multiplier arithmetic are always on screen.
- **16 relics** — keys for sealed gates, thread spools, lantern oil, banishing
  sigils, hourglasses, hearts and compass roses, hidden in dead ends.
- **24 wardens** — six brains (patrol, chase, ambush, guard, wander, stalk)
  in four speed tiers, with a NEAREST THREAT panel that tells you exactly
  how many seconds you have.
- **6 modes** — Campaign, Sprint, Dark, Warden Hunt, No-Thread, Daily Seed.
- **48 medals, a codex, and a closing ledger** — points by source, grade
  S–D, medals stamped, high score, and WHY YOU DIED with the margin in
  seconds. `R = INSTANT RESTART`.
- **Synthesised sound** — WebAudio thread plucks that rise with your streak,
  gate clanks, warden drones and an ambient pad. No audio files. `M` mutes.

## Controls

- `WASD` / arrow keys — walk the maze
- Mouse click — thread a path to that cell
- `1`–`6` on the title screen — choose a mode; `Enter` begins
- `C` — codex · `R` — instant restart · `M` — mute
- `P` / `Esc` — pause: clock and wardens freeze under a ledger summary
  (score, streak, medals, deeds); `P` / `Esc` resumes, `Q` returns to title

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Deterministic screenshot scenes: `?shot=1` title, `?shot=2` mid-maze,
`?shot=3` codex, `?shot=4` closing ledger.

Hand the entry in (copies `game/` + `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

```
main.ts                 hands game/ + screenshots/ to /output, writes dossier
serve.ts                local preview server
game/index.html         the page (canvas + screen-reader status line)
game/src/content/       realms, relics, wardens, medals, modes, scope line
game/src/sim/           maze carvers, pathfinding, run state, warden brains
game/src/render/        painted labyrinth (procedural canvas art: the
                        threadkeeper, six warden figures in four tiers,
                        relic badges, gates, seals, maze vista), ink kit,
                        maze painter, HUD + filling map
game/src/ui/            title, codex and results screens
game/src/feel/          nearest-threat ETA
game/src/audio/         WebAudio synth engine
game/src/memory/        the persistent deed ledger
game/src/shots/         deterministic screenshot staging
vendor/makefun-game.ts  the kit library, unchanged
screenshots/            four real renders of the game
```

Plain JavaScript ES modules, no libraries, no network. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
