// Six warden brains. Each returns the next cell a warden steps to; speed is
// cells per second from its tier. Wardens never cross sealed gates.
import { openDirs, cellIndex } from './mazeGenerators.js';
import { bfsField, pathTo } from './pathfinding.js';

function sealedGates(run) {
  const blocked = new Set();
  for (const [ci, gate] of run.lv.gates) if (!gate.open) blocked.add(ci);
  return blocked;
}
function stepToward(run, warden, tx, ty) {
  const field = bfsField(run.lv.maze, warden.x, warden.y, sealedGates(run));
  const path = pathTo(run.lv.maze, field, tx, ty);
  return path && path.length > 1 ? path[1] : null;
}
export function wardenNextCell(run, warden, rng) {
  const lv = run.lv;
  const p = lv.player;
  const distToPlayer = Math.abs(p.x - warden.x) + Math.abs(p.y - warden.y);
  switch (warden.def.brain) {
    case 'patrol': {
      const beat = [warden.home, lv.exit, [lv.maze.w - 1 - warden.home[0], warden.home[1]], [warden.home[0], lv.maze.h - 1 - warden.home[1]]];
      const target = beat[warden.beat % beat.length];
      if (warden.x === target[0] && warden.y === target[1]) warden.beat++;
      const t2 = beat[warden.beat % beat.length];
      return stepToward(run, warden, t2[0], t2[1]);
    }
    case 'chase': return stepToward(run, warden, p.x, p.y);
    case 'ambush': {
      const ax = Math.max(0, Math.min(lv.maze.w - 1, p.x + p.dir[0] * 4));
      const ay = Math.max(0, Math.min(lv.maze.h - 1, p.y + p.dir[1] * 4));
      return stepToward(run, warden, distToPlayer < 3 ? p.x : ax, distToPlayer < 3 ? p.y : ay)
        ?? stepToward(run, warden, p.x, p.y);
    }
    case 'guard': {
      const rich = lv.relics.filter((r) => !r.taken).sort((a, b) => b.relic.points - a.relic.points)[0];
      const post = distToPlayer < 6 ? [p.x, p.y] : (rich ? [rich.x, rich.y] : [lv.exit.x, lv.exit.y]);
      return stepToward(run, warden, post[0], post[1]);
    }
    case 'wander': {
      if (distToPlayer <= 5) return stepToward(run, warden, p.x, p.y);
      const opts = openDirs(lv.maze, warden.x, warden.y)
        .filter((d) => !sealedGates(run).has(cellIndex(lv.maze, warden.x + d.dx, warden.y + d.dy)));
      if (!opts.length) return null;
      const d = rng.pick(opts);
      return [warden.x + d.dx, warden.y + d.dy];
    }
    case 'stalk': {
      const trail = lv.trail;
      const back = trail[Math.max(0, trail.length - 6)];
      return stepToward(run, warden, distToPlayer < 3 ? p.x : back[0], distToPlayer < 3 ? p.y : back[1]);
    }
    default: return stepToward(run, warden, p.x, p.y);
  }
}
// Advance every warden by dt seconds; returns a caught warden or null.
export function tickWardens(run, dt, rng) {
  for (const warden of run.lv.wardens) {
    if (warden.banished) continue;
    warden.moveT += dt * warden.def.speed * 2.2;
    while (warden.moveT >= 1) {
      warden.moveT -= 1;
      const next = wardenNextCell(run, warden, rng);
      if (!next) break;
      warden.px = warden.x; warden.py = warden.y;
      [warden.x, warden.y] = next;
      if (warden.x === run.lv.player.x && warden.y === run.lv.player.y) return warden;
    }
  }
  return null;
}
