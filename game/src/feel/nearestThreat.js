// NEAREST THREAT panel data: which warden reaches you first, and in how many
// seconds, by true maze distance (BFS), not straight-line guesswork.
import { bfsField } from '../sim/pathfinding.js';
import { cellIndex } from '../sim/mazeGenerators.js';

export function nearestThreat(run) {
  const lv = run.lv;
  const field = bfsField(lv.maze, lv.player.x, lv.player.y);
  let best = null;
  for (const warden of lv.wardens) {
    if (warden.banished) continue;
    const cells = field.dist[cellIndex(lv.maze, warden.x, warden.y)];
    if (cells < 0) continue;
    const eta = cells / (warden.def.speed * 2.2);
    if (!best || eta < best.eta) best = { warden, cells, eta };
  }
  return best;
}
export function exitDistance(run) {
  const lv = run.lv;
  const field = bfsField(lv.maze, lv.player.x, lv.player.y);
  return field.dist[cellIndex(lv.maze, lv.exit.x, lv.exit.y)];
}
