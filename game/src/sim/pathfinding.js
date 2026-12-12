// Breadth-first search over open passages: solution paths, warden brains,
// click-to-path routing and the par step count all read from here.
import { openDirs, cellIndex } from './mazeGenerators.js';

export function bfsField(maze, sx, sy, blocked = null) {
  const dist = new Int32Array(maze.w * maze.h).fill(-1);
  const prev = new Int32Array(maze.w * maze.h).fill(-1);
  const queue = [[sx, sy]];
  dist[cellIndex(maze, sx, sy)] = 0;
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const d of openDirs(maze, x, y)) {
      const nx = x + d.dx, ny = y + d.dy, ni = cellIndex(maze, nx, ny);
      if (dist[ni] !== -1) continue;
      if (blocked && blocked.has(ni)) continue;
      dist[ni] = dist[cellIndex(maze, x, y)] + 1;
      prev[ni] = cellIndex(maze, x, y);
      queue.push([nx, ny]);
    }
  }
  return { dist, prev };
}
export function pathTo(maze, field, tx, ty) {
  const target = cellIndex(maze, tx, ty);
  if (field.dist[target] < 0) return null;
  const cells = [];
  for (let cur = target; cur !== -1; cur = field.prev[cur])
    cells.push([cur % maze.w, Math.floor(cur / maze.w)]);
  return cells.reverse();
}
export function shortestPath(maze, sx, sy, tx, ty, blocked = null) {
  return pathTo(maze, bfsField(maze, sx, sy, blocked), tx, ty);
}
export function farthestCell(maze, sx, sy) {
  const { dist } = bfsField(maze, sx, sy);
  let best = 0;
  for (let i = 1; i < dist.length; i++) if (dist[i] > dist[best]) best = i;
  return { x: best % maze.w, y: Math.floor(best / maze.w), dist: dist[best] };
}
export function deadEnds(maze) {
  const out = [];
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++)
    if (openDirs(maze, x, y).length === 1) out.push([x, y]);
  return out;
}
