// Deterministic screenshot staging (?shot=1..4): title, a dense mid-run
// maze, the codex and the closing ledger. Real game state, arranged — the
// same screens a player reaches, frozen at their most legible moment.
import { createRun, startLevel, stepPlayer } from '../sim/runState.js';
import { shortestPath } from '../sim/pathfinding.js';
import { loadLedger } from '../memory/ledger.js';

function stagedLedger() {
  const ledger = loadLedger();
  ledger.deeds = Math.max(ledger.deeds, 1284);
  ledger.mazesCleared = Math.max(ledger.mazesCleared, 57);
  ledger.bestScore = Math.max(ledger.bestScore, 96400);
  ledger.medals = [...new Set([...ledger.medals, 0, 1, 2, 5, 6, 9, 13, 16, 19, 25, 26, 34])];
  ledger.lastDeeds = ['Cleared maze 57 (WILSON\'S WEB) in 188 steps', 'Banished the Gilt Hound'];
  return ledger;
}
export function stageShot(n) {
  const ledger = stagedLedger();
  if (n === 1) return { screen: 'title', modeIndex: 0, ledger, run: null };
  if (n === 3) return { screen: 'codex', modeIndex: 0, ledger, run: null, returnTo: 'title' };
  const run = createRun('campaign', 'threadledger-shot', ledger);
  if (n === 2) {
    run.score = 48210; run.lives = 2;
    run.breakdown = { newGround: 21480, relics: 12960, exits: 9000, timeBonus: 3770, banishes: 1000, backtrackPenalty: 0 };
    startLevel(run, 37);
    // Walk most of the true path so thread, map and fog are honestly filled.
    const lv = run.lv;
    const path = shortestPath(lv.maze, lv.start.x, lv.start.y, lv.exit.x, lv.exit.y) ?? [];
    lv.keys = 3; // keys found on the way; gates on the path open as walked
    const walkTo = Math.floor(path.length * 0.66);
    for (let i = 1; i < walkTo; i++) {
      const [x, y] = path[i];
      stepPlayer(run, x - lv.player.x, y - lv.player.y);
    }
    // Lantern oil taken earlier: the explored map honestly covers the walk.
    lv.fogBonus = 3;
    for (const [tx, ty] of lv.trail)
      for (let yy = Math.max(0, ty - 5); yy <= Math.min(lv.maze.h - 1, ty + 5); yy++)
        for (let xx = Math.max(0, tx - 5); xx <= Math.min(lv.maze.w - 1, tx + 5); xx++)
          if (Math.abs(xx - tx) + Math.abs(yy - ty) <= 6) lv.explored.add(yy * lv.maze.w + xx);
    run.score = 48210;
    lv.keys = 1; lv.sigils = 1; lv.streak = 41; lv.backtracks = 0;
    lv.steps = lv.trail.length - 1; lv.timeLeft = 47; lv.elapsed = 96; lv.spoolUntil = 116;
    lv.message = 'THREAD SPOOL — RELIC PAY DOUBLED'; lv.messageT = 2;
    lv.compass = true; // Compass Rose taken on the way: the exit arch burns through fog
    // Bring the nearest warden into lantern light for the threat panel,
    // and the sentinel up the corridor it is guarding.
    if (lv.wardens.length) {
      const near = path[Math.max(0, walkTo - 4)];
      lv.wardens[0].x = near[0]; lv.wardens[0].y = near[1];
      lv.wardens[0].def = { ...lv.wardens[0].def, name: 'Gilt Hound', kind: 'Hound', brain: 'chase', tier: 'Gilt', speed: 0.85 };
    }
    if (lv.wardens.length > 1) {
      const ahead = path[Math.min(path.length - 1, walkTo + 6)];
      lv.wardens[1].x = ahead[0]; lv.wardens[1].y = ahead[1];
      lv.wardens[1].def = { ...lv.wardens[1].def, name: 'Iron Sentinel', kind: 'Sentinel', brain: 'guard', tier: 'Iron' };
      lv.explored.add(ahead[1] * lv.maze.w + ahead[0]);
    }
    return { screen: 'play', modeIndex: 0, ledger, run, frozen: true };
  }
  // Shot 4: the closing ledger after a long run.
  run.level = 58; run.mazesCleared = 57; run.lives = 0; run.over = true;
  run.score = 96400; run.bestStreak = 87; run.bestMultiplier = 96;
  run.relicsTaken = 41; run.gatesOpened = 9; run.banishes = 4;
  run.breakdown = { newGround: 41280, relics: 28640, exits: 17500, timeBonus: 6380, banishes: 3200, backtrackPenalty: -600 };
  run.deaths = [
    { cause: 'Caught by the Obsidian Stalker', level: 58, realm: 'SIDEWINDER SANDS', margin: 'YOU TURNED 0.4 S TOO LATE' },
    { cause: 'Caught by the Gilt Hound', level: 41, realm: 'BINARY WOOD', margin: '0.9 S TOO LATE' },
    { cause: 'The clock ran out', level: 23, realm: 'KRUSKAL DEEP', margin: 'EXIT 6 CELLS AWAY' },
  ];
  startLevel(run, 58);
  // Walk most of maze 58's true path first, so the closing ledger shows
  // the real thread on the real maze; then the run's totals stand as set.
  const lv = run.lv;
  const path = shortestPath(lv.maze, lv.start.x, lv.start.y, lv.exit.x, lv.exit.y) ?? [];
  lv.keys = 3;
  const walkTo = Math.floor(path.length * 0.72);
  for (let i = 1; i < walkTo; i++) {
    const [x, y] = path[i];
    stepPlayer(run, x - lv.player.x, y - lv.player.y);
  }
  lv.fogBonus = 2;
  for (const [tx, ty] of lv.trail)
    for (let yy = Math.max(0, ty - 4); yy <= Math.min(lv.maze.h - 1, ty + 4); yy++)
      for (let xx = Math.max(0, tx - 4); xx <= Math.min(lv.maze.w - 1, tx + 4); xx++)
        if (Math.abs(xx - tx) + Math.abs(yy - ty) <= 5) lv.explored.add(yy * lv.maze.w + xx);
  run.level = 58; run.mazesCleared = 57; run.lives = 0; run.over = true;
  run.score = 96400; run.bestStreak = 87; run.bestMultiplier = 96;
  run.relicsTaken = 41; run.gatesOpened = 9; run.banishes = 4;
  run.breakdown = { newGround: 41280, relics: 28640, exits: 17500, timeBonus: 6380, banishes: 3200, backtrackPenalty: -600 };
  ledger.deeds = Math.max(ledger.deeds, 1284);
  return { screen: 'results', modeIndex: 0, ledger, run, frozen: true };
}
