// THREADLEDGER boot: screens, input (keys + click-to-path), the run loop,
// instant restart and medal stamping. Rendering lives in render/ and ui/.
import { backdrop, scaleBar, text, panel, GOLD, PARCHMENT, W, H } from './render/inkKit.js';
import { paintMaze, mazeGeometry, MAZE_BOX } from './render/mazePainter.js';
import { paintTopBar, paintSideDesk } from './render/hudPainter.js';
import { paintTitle } from './ui/titleScreen.js';
import { paintCodex } from './ui/codexScreen.js';
import { paintResults } from './ui/resultsScreen.js';
import { createRun, startLevel, stepPlayer, exitLevel, loseLife, touchWarden } from './sim/runState.js';
import { tickWardens } from './sim/wardenBrains.js';
import { shortestPath } from './sim/pathfinding.js';
import { nearestThreat } from './feel/nearestThreat.js';
import { loadLedger, saveLedger, awardMedal } from './memory/ledger.js';
import { sfx, startAmbient, toggleMute } from './audio/synthEngine.js';
import { makeRng } from './core/seededRandom.js';
import { stageShot } from './shots/stageShot.js';
import { MODES } from './content/medalsAndModes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const rng = makeRng('threadledger-live');

let state = { screen: 'title', modeIndex: 0, ledger: loadLedger(), run: null, returnTo: 'title', frozen: false, paused: false };
let clearBanner = null;
let lastTickSecond = -1;

function dailySeed() {
  const d = new Date();
  return `daily-${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}
function beginRun() {
  const mode = MODES[state.modeIndex];
  const seed = mode.id === 'daily' ? dailySeed() : `run-${Date.now()}`;
  state.run = createRun(mode.id, seed, state.ledger);
  startLevel(state.run, 1);
  state.screen = 'play';
  state.paused = false;
  clearBanner = null;
  startAmbient();
  announce(`Maze 1, ${state.run.lv.realm.name}. Find the exit.`);
}
function announce(msg) { if (status) status.textContent = msg; }
function stampMedals() {
  const run = state.run, ledger = state.ledger;
  const checks = [
    [0, run.mazesCleared >= 1], [1, run.level >= 10], [2, run.mazesCleared >= 10],
    [3, run.mazesCleared >= 60], [4, run.mazesCleared >= 120],
    [11, run.banishes >= 1], [13, run.bestStreak >= 25], [14, run.bestStreak >= 60],
    [15, run.bestStreak >= 120], [16, run.bestMultiplier >= 24], [17, run.bestMultiplier >= 96],
    [18, run.bestMultiplier >= 192], [26, run.score >= 10000], [27, run.score >= 50000],
    [28, run.score >= 100000], [29, run.score >= 250000],
    [41, ledger.deeds >= 100], [42, ledger.deeds >= 500],
  ];
  for (const [id, earned] of checks) if (earned) awardMedal(ledger, id);
}
function finishRun() {
  const run = state.run;
  run.ledger.bestScore = Math.max(run.ledger.bestScore, run.score);
  run.ledger.bestStreak = Math.max(run.ledger.bestStreak, run.bestStreak);
  stampMedals();
  saveLedger(state.ledger);
  state.screen = 'results';
  announce(`Run over. Final score ${run.score}. Press R for instant restart.`);
}
function handleStepEvent(event) {
  const run = state.run;
  if (event === 'bump') sfx.bump();
  else if (event === 'locked') sfx.locked();
  else if (event === 'banish') { sfx.banish(); stampMedals(); }
  else if (event === 'exit') {
    const { exitPay, timePay } = exitLevel(run);
    sfx.exit(); stampMedals(); saveLedger(state.ledger);
    if (run.level >= 120) { run.won = true; finishRun(); return; }
    clearBanner = { until: performance.now() + 1700, exitPay, timePay, level: run.level };
    announce(`Maze ${run.level} cleared.`);
  } else if (event.startsWith('caught:')) {
    die(`Caught by the ${event.slice(7)}`);
  } else {
    const lv = run.lv;
    if (lv.trail.length && lv.visited.size && lv.streak > 0) sfx.step(lv.streak);
    else sfx.backtrack();
  }
}
function die(cause) {
  const run = state.run;
  const threat = nearestThreat(run);
  const margin = threat ? `YOU TURNED ${Math.max(0.1, threat.eta).toFixed(1)} S TOO LATE` : 'NO WARNING AT ALL';
  sfx.caught();
  const result = loseLife(run, cause, margin);
  saveLedger(state.ledger);
  if (result === 'over') finishRun();
  else announce(`${cause}. ${run.lives} lives left.`);
}
// Pause freezes the clock, wardens and input but keeps the maze visible
// under a ledger summary — the thread waits, it does not forget.
function togglePause() {
  if (state.screen !== 'play' || clearBanner) return;
  state.paused = !state.paused;
  sfx.ui();
  announce(state.paused ? 'Paused. Press P or Esc to resume.' : 'Resumed.');
}
function move(dx, dy) {
  if (state.screen !== 'play' || clearBanner || state.paused) return;
  state.run.lv.clickPath = [];
  handleStepEvent(stepPlayer(state.run, dx, dy));
}
function clickToPath(clientX, clientY) {
  const run = state.run;
  if (!run || state.screen !== 'play' || state.paused) return;
  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) * (W / rect.width);
  const y = (clientY - rect.top) * (H / rect.height);
  const { cell, ox, oy } = mazeGeometry(run.lv.maze);
  const tx = Math.floor((x - ox) / cell), ty = Math.floor((y - oy) / cell);
  if (tx < 0 || ty < 0 || tx >= run.lv.maze.w || ty >= run.lv.maze.h) return;
  const blocked = new Set();
  for (const [ci, gate] of run.lv.gates) if (!gate.open && run.lv.keys === 0) blocked.add(ci);
  const path = shortestPath(run.lv.maze, run.lv.player.x, run.lv.player.y, tx, ty, blocked);
  if (path && path.length > 1) run.lv.clickPath = path.slice(1);
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'title') {
    if (key >= '1' && key <= '6') { state.modeIndex = Number(key) - 1; sfx.ui(); }
    else if (key === 'enter' || key === ' ') beginRun();
    else if (key === 'c') { state.returnTo = 'title'; state.screen = 'codex'; }
    return;
  }
  if (state.screen === 'codex') {
    if (key === 'c' || key === 'escape' || key === 'enter') state.screen = state.returnTo;
    return;
  }
  if (state.screen === 'results') {
    if (key === 'r' || key === 'enter') beginRun();
    else if (key === 'c') { state.returnTo = 'results'; state.screen = 'codex'; }
    else if (key === 'escape') state.screen = 'title';
    return;
  }
  // play
  if (key === 'p' || key === 'escape') togglePause();
  else if (state.paused) {
    if (key === 'q') { state.paused = false; state.screen = 'title'; }
    else if (key === 'r') beginRun();
  }
  else if (key === 'w' || key === 'arrowup') move(0, -1);
  else if (key === 's' || key === 'arrowdown') move(0, 1);
  else if (key === 'a' || key === 'arrowleft') move(-1, 0);
  else if (key === 'd' || key === 'arrowright') move(1, 0);
  else if (key === 'r') beginRun();
  else if (key === 'c') { state.returnTo = 'play'; state.screen = 'codex'; }
});
canvas.addEventListener('pointerdown', (e) => {
  if (state.screen === 'title') {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (W / rect.width);
    const y = (e.clientY - rect.top) * (H / rect.height);
    if (y > 322 && y < 418) {
      const i = Math.floor((x - 62) / 152);
      if (i >= 0 && i < 6) { state.modeIndex = i; sfx.ui(); return; }
    }
    beginRun();
    return;
  }
  clickToPath(e.clientX, e.clientY);
});

let clickTimer = 0;
function update(dt, now) {
  if (state.screen !== 'play' || state.frozen || state.paused) return;
  const run = state.run, lv = run.lv;
  if (clearBanner) {
    if (now >= clearBanner.until) {
      clearBanner = null;
      startLevel(run, run.level + 1);
      announce(`Maze ${run.level}, ${lv.realm.name}.`);
    }
    return;
  }
  lv.elapsed += dt;
  lv.timeLeft -= dt;
  if (lv.messageT > 0) lv.messageT -= dt;
  const whole = Math.ceil(lv.timeLeft);
  if (whole !== lastTickSecond && whole <= 10 && whole > 0) { lastTickSecond = whole; sfx.tick(); }
  if (lv.timeLeft <= 0) { die('The clock ran out'); return; }
  // Click-to-path walking, one cell per beat.
  clickTimer += dt;
  if (lv.clickPath.length && clickTimer > 0.11) {
    clickTimer = 0;
    const [nx, ny] = lv.clickPath.shift();
    handleStepEvent(stepPlayer(run, nx - lv.player.x, ny - lv.player.y));
    if (state.screen !== 'play' || clearBanner) return;
  }
  const caught = tickWardens(run, dt, rng);
  if (caught) {
    const event = touchWarden(run, caught);
    if (event === 'banish') { sfx.banish(); stampMedals(); }
    else die(`Caught by the ${caught.def.name}`);
  }
}
function draw(now) {
  const realm = state.run?.lv?.realm;
  backdrop(ctx, realm);
  if (state.screen === 'title') paintTitle(ctx, state, now);
  else if (state.screen === 'codex') paintCodex(ctx, state);
  else if (state.screen === 'results') paintResults(ctx, state.run);
  else {
    paintTopBar(ctx, state.run);
    paintMaze(ctx, state.run, now);
    paintSideDesk(ctx, state.run);
    if (clearBanner) {
      panel(ctx, MAZE_BOX.x + 130, 250, 440, 120);
      text(ctx, `MAZE ${clearBanner.level} CLEARED`, MAZE_BOX.x + 350, 272, 30, GOLD, 'center', 700);
      text(ctx, `exit +${clearBanner.exitPay} · time bonus +${clearBanner.timePay}`,
        MAZE_BOX.x + 350, 316, 16, PARCHMENT, 'center');
      text(ctx, 'the ledger turns the page…', MAZE_BOX.x + 350, 340, 13, PARCHMENT, 'center');
    }
    if (state.paused) {
      const run = state.run, ledger = state.ledger;
      ctx.fillStyle = 'rgba(5,7,18,0.72)';
      ctx.fillRect(0, 0, W, H);
      panel(ctx, MAZE_BOX.x + 110, 168, 480, 264);
      text(ctx, 'PAUSED — THE THREAD WAITS', MAZE_BOX.x + 350, 196, 26, GOLD, 'center', 700);
      text(ctx, `maze ${run.level} of 120 · ${run.lv.realm.name} · lives ${run.lives}`,
        MAZE_BOX.x + 350, 232, 16, PARCHMENT, 'center');
      text(ctx, `score ${run.score.toLocaleString('en-US')} · best streak ${run.bestStreak} · best ×${run.bestMultiplier}`,
        MAZE_BOX.x + 350, 262, 16, PARCHMENT, 'center');
      text(ctx, `mazes cleared ${run.mazesCleared} · wardens banished ${run.banishes}`,
        MAZE_BOX.x + 350, 292, 16, PARCHMENT, 'center');
      text(ctx, `ledger: ${ledger.deeds} deeds · ${ledger.medals.length} of 48 medals · best score ${ledger.bestScore.toLocaleString('en-US')}`,
        MAZE_BOX.x + 350, 322, 15, PARCHMENT, 'center');
      text(ctx, 'P / Esc resume · R restart run · Q back to title',
        MAZE_BOX.x + 350, 362, 15, GOLD, 'center', 700);
      text(ctx, 'new ground pays. backtracking costs. the thread remembers.',
        MAZE_BOX.x + 350, 394, 13, PARCHMENT, 'center');
    }
  }
  scaleBar(ctx);
}
const shot = params.get('shot');
if (shot) {
  state = { ...state, ...stageShot(Number(shot)) };
  draw(1200);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    update(Math.min(0.05, (now - last) / 1000), now);
    last = now;
    draw(now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
// Exposed for headless play-tests: drive the real game, read real state.
window.__threadledger = {
  get state() { return state; },
  beginRun, move, togglePause,
  setMode(i) { state.modeIndex = i; },
};
