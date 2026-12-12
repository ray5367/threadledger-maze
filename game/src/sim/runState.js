// One run of THREADLEDGER: level construction, the thread economy (new
// ground pays, backtracking costs), relics, gates, wardens and the clock.
import { makeRng } from '../core/seededRandom.js';
import { generateMaze, openDirs, cellIndex } from './mazeGenerators.js';
import { bfsField, shortestPath, farthestCell, deadEnds } from './pathfinding.js';
import { realmForLevel, depthForLevel } from '../content/realms.js';
import { RELICS, wardenForLevel } from '../content/relicsAndWardens.js';
import { MODES } from '../content/medalsAndModes.js';
import { recordDeed } from '../memory/ledger.js';

export function createRun(modeId, seedText, ledger) {
  return {
    mode: MODES.find((m) => m.id === modeId) ?? MODES[0],
    seedText, ledger, level: 1, lives: 3, score: 0,
    breakdown: { newGround: 0, relics: 0, exits: 0, timeBonus: 0, banishes: 0, backtrackPenalty: 0 },
    deaths: [], mazesCleared: 0, relicsTaken: 0, gatesOpened: 0, banishes: 0,
    bestStreak: 0, bestMultiplier: 1, over: false, won: false, startedAt: 0,
  };
}

export function startLevel(run, level) {
  run.level = level;
  const realm = realmForLevel(level);
  const depth = depthForLevel(level);
  const rng = makeRng(`${run.seedText}|${run.mode.id}|${level}`);
  const w = Math.min(31, 17 + Math.floor(level / 6));
  const h = Math.min(23, 13 + Math.floor(level / 8));
  const maze = generateMaze(realm.algo, w, h, rng, Math.floor(depth / 2));
  const start = { x: 0, y: h - 1 };
  const exitCell = farthestCell(maze, start.x, start.y);
  const exit = { x: exitCell.x, y: exitCell.y };
  const par = exitCell.dist;
  const solution = shortestPath(maze, start.x, start.y, exit.x, exit.y) ?? [];
  const ends = rng.shuffle(deadEnds(maze).filter(([x, y]) =>
    !(x === start.x && y === start.y) && !(x === exit.x && y === exit.y)));
  // Gates seal some solution cells; a key relic always waits in a dead end.
  const gates = new Map();
  const gateCount = level >= 4 ? Math.min(3, 1 + Math.floor(level / 25)) : 0;
  for (let i = 0; i < gateCount && solution.length > 12; i++) {
    const at = solution[Math.floor(solution.length * (0.35 + 0.2 * i))];
    if (at) gates.set(cellIndex(maze, at[0], at[1]), { x: at[0], y: at[1], open: false });
  }
  const relicSpots = [];
  const relicCount = Math.min(6, 3 + Math.floor(depth / 3));
  for (let i = 0; i < relicCount && i < ends.length; i++) {
    const [x, y] = ends[i];
    const relic = i < gateCount ? RELICS[rng.int(4)] : RELICS[rng.int(RELICS.length)];
    relicSpots.push({ x, y, relic, taken: false });
  }
  const wardenCount = Math.max(0, realm.wardens + run.mode.wardens + Math.floor(depth / 5) - 1);
  const wardens = [];
  const field = bfsField(maze, start.x, start.y);
  const farCells = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (field.dist[cellIndex(maze, x, y)] > par * 0.55) farCells.push([x, y]);
  rng.shuffle(farCells);
  for (let i = 0; i < wardenCount && i < farCells.length; i++) {
    const def = wardenForLevel(level, i);
    wardens.push({
      def, x: farCells[i][0], y: farCells[i][1], px: farCells[i][0], py: farCells[i][1],
      home: farCells[i], moveT: rng.next(), path: [], banished: false, beat: i,
    });
  }
  const timeLimit = Math.round((par * 1.15 + 45) * run.mode.timer);
  run.lv = {
    realm, depth, maze, start, exit, par, gates, relics: relicSpots, wardens,
    player: { x: start.x, y: start.y, px: start.x, py: start.y, dir: [1, 0] },
    explored: new Set(), visited: new Set([cellIndex(maze, start.x, start.y)]),
    trail: [[start.x, start.y]], keys: 0, sigils: 0, spoolUntil: 0, fogBonus: 0, compass: false,
    steps: 0, backtracks: 0, streak: 0, timeLeft: timeLimit, timeLimit,
    elapsed: 0, clickPath: [], message: '', messageT: 0, deathsHere: 0,
  };
  revealAround(run);
  return run.lv;
}

export function fogRadius(run) {
  return Math.max(1, run.lv.realm.fog + run.mode.fogBonus + run.lv.fogBonus);
}
export function revealAround(run) {
  const { maze, player, explored } = run.lv;
  const r = fogRadius(run);
  for (let y = Math.max(0, player.y - r); y <= Math.min(maze.h - 1, player.y + r); y++)
    for (let x = Math.max(0, player.x - r); x <= Math.min(maze.w - 1, player.x + r); x++)
      if (Math.abs(x - player.x) + Math.abs(y - player.y) <= r + 1) explored.add(cellIndex(maze, x, y));
}
export function multiplier(run) {
  const depthTier = 1 + Math.floor((run.level - 1) / 30);          // 1..4
  const streakTier = 1 + Math.min(5, Math.floor(run.lv.streak / 12)); // 1..6
  const relicTier = run.lv.elapsed < run.lv.spoolUntil ? 2 : 1;
  const cleanTier = run.lv.backtracks === 0 ? 2 : 1;
  return { depthTier, streakTier, relicTier, cleanTier, total: depthTier * streakTier * relicTier * cleanTier };
}
function addScore(run, bucket, points) {
  const paid = Math.round(points * run.mode.pay);
  run.score += paid;
  run.breakdown[bucket] += paid;
  return paid;
}

// Try to move the player one cell. Returns an event string for sound/feel.
export function stepPlayer(run, dx, dy) {
  const lv = run.lv;
  const dir = openDirs(lv.maze, lv.player.x, lv.player.y).find((d) => d.dx === dx && d.dy === dy);
  if (!dir) return 'bump';
  const nx = lv.player.x + dx, ny = lv.player.y + dy;
  const gate = lv.gates.get(cellIndex(lv.maze, nx, ny));
  if (gate && !gate.open) {
    if (lv.keys <= 0) { lv.message = 'SEALED GATE — FIND A KEY RELIC'; lv.messageT = 2; return 'locked'; }
    lv.keys--; gate.open = true; run.gatesOpened++; run.ledger.gatesOpened++;
    recordDeed(run.ledger, `Opened a gate in ${lv.realm.name}`);
    lv.message = 'GATE OPENED BY KEY'; lv.messageT = 2;
  }
  lv.player.px = lv.player.x; lv.player.py = lv.player.y;
  lv.player.x = nx; lv.player.y = ny; lv.player.dir = [dx, dy];
  lv.steps++; run.ledger.stepsWalked++;
  const ci = cellIndex(lv.maze, nx, ny);
  const mult = multiplier(run);
  run.bestMultiplier = Math.max(run.bestMultiplier, mult.total);
  if (!lv.visited.has(ci)) {
    lv.visited.add(ci);
    lv.streak++;
    run.bestStreak = Math.max(run.bestStreak, lv.streak);
    addScore(run, 'newGround', 2 * mult.total);
  } else {
    lv.backtracks++;
    lv.streak = 0;
    const penalty = Math.min(run.score, 3 * mult.depthTier);
    run.score -= penalty; run.breakdown.backtrackPenalty -= penalty;
  }
  if (run.mode.thread) lv.trail.push([nx, ny]);
  revealAround(run);
  const spot = lv.relics.find((r) => !r.taken && r.x === nx && r.y === ny);
  if (spot) takeRelic(run, spot);
  if (nx === lv.exit.x && ny === lv.exit.y) return 'exit';
  const hit = lv.wardens.find((wd) => !wd.banished && wd.x === nx && wd.y === ny);
  if (hit) return touchWarden(run, hit);
  return 'step';
}
function takeRelic(run, spot) {
  const lv = run.lv;
  spot.taken = true; run.relicsTaken++; run.ledger.relicsTaken++;
  const mult = multiplier(run);
  const paid = addScore(run, 'relics', spot.relic.points * mult.relicTier);
  recordDeed(run.ledger, `Took the ${spot.relic.name}`);
  lv.message = `${spot.relic.name.toUpperCase()} +${paid}`; lv.messageT = 2.2;
  if (spot.relic.kind === 'KEY') lv.keys++;
  if (spot.relic.kind === 'SIGIL') lv.sigils++;
  if (spot.relic.kind === 'SPOOL') lv.spoolUntil = lv.elapsed + 20;
  if (spot.relic.kind === 'LAMP') { lv.fogBonus += spot.relic.id === 7 ? 3 : 2; revealAround(run); }
  if (spot.relic.kind === 'TIME') lv.timeLeft += spot.relic.id === 11 ? 30 : 15;
  if (spot.relic.kind === 'LIFE') run.lives++;
  if (spot.relic.kind === 'ROSE') lv.compass = true;
}
export function touchWarden(run, warden) {
  const lv = run.lv;
  if (lv.sigils > 0) {
    lv.sigils--; warden.banished = true; run.banishes++; run.ledger.wardensBanished++;
    const paid = addScore(run, 'banishes', 400);
    recordDeed(run.ledger, `Banished the ${warden.def.name}`);
    lv.message = `${warden.def.name.toUpperCase()} BANISHED +${paid}`; lv.messageT = 2.4;
    return 'banish';
  }
  return 'caught:' + warden.def.name;
}
export function exitLevel(run) {
  const lv = run.lv;
  const mult = multiplier(run);
  const exitPay = addScore(run, 'exits', 250 * mult.depthTier);
  const timePay = addScore(run, 'timeBonus', Math.max(0, Math.round(lv.timeLeft)) * 5);
  run.mazesCleared++; run.ledger.mazesCleared++;
  recordDeed(run.ledger, `Cleared maze ${run.level} (${lv.realm.name}) in ${lv.steps} steps`);
  return { exitPay, timePay };
}
export function loseLife(run, cause, marginSeconds) {
  run.lives--; run.ledger.deaths++;
  run.deaths.unshift({ cause, level: run.level, realm: run.lv.realm.name, margin: marginSeconds });
  recordDeed(run.ledger, `Died in ${run.lv.realm.name}: ${cause}`);
  if (run.lives <= 0) { run.over = true; return 'over'; }
  const lv = run.lv;
  lv.player.x = lv.start.x; lv.player.y = lv.start.y;
  lv.player.px = lv.start.x; lv.player.py = lv.start.y;
  lv.streak = 0; lv.deathsHere++; lv.clickPath = [];
  lv.timeLeft = Math.max(lv.timeLeft, 30);
  revealAround(run);
  return 'respawn';
}
export function gradeFor(run) {
  const per = run.score / Math.max(1, run.mazesCleared + 1);
  if (run.score >= 60000 || per >= 9000) return 'S';
  if (run.score >= 30000 || per >= 5500) return 'A';
  if (run.score >= 15000 || per >= 3200) return 'B';
  if (run.score >= 6000) return 'C';
  return 'D';
}
