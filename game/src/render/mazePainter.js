// Paints the maze itself in daylight: chequered realm floor, stone walls
// with sunlit tops, indigo fog still hiding the unexplored, the gold thread
// burning along the exact path walked, painted relics and sealed gates, the
// teal exit arch, warden figures you can tell apart at a glance and the
// lantern-bearing threadkeeper. Also exports the geometry so mouse clicks
// can be mapped back to cells.
import { cellIndex } from '../sim/mazeGenerators.js';
import { fogRadius } from '../sim/runState.js';
import { GOLD, PARCHMENT, text } from './inkKit.js';
import {
  mix, drawMazeWalls, drawThread, drawHero, drawWarden, drawRelic,
  drawExitGate, drawSealedGate,
} from './paintedLabyrinth.js';

export const MAZE_BOX = { x: 18, y: 78, w: 700, h: 520 };
export function mazeGeometry(maze) {
  const cell = Math.floor(Math.min(MAZE_BOX.w / maze.w, MAZE_BOX.h / maze.h));
  return {
    cell,
    ox: MAZE_BOX.x + Math.floor((MAZE_BOX.w - cell * maze.w) / 2),
    oy: MAZE_BOX.y + Math.floor((MAZE_BOX.h - cell * maze.h) / 2),
  };
}

export function paintMaze(ctx, run, now) {
  const lv = run.lv, maze = lv.maze, realm = lv.realm;
  const { cell, ox, oy } = mazeGeometry(maze);
  const cx = (x) => ox + x * cell + cell / 2;
  const cy = (y) => oy + y * cell + cell / 2;
  const r = fogRadius(run);
  const p = lv.player;
  const seen = (x, y) => lv.explored.has(cellIndex(maze, x, y));
  const lit = (x, y) => Math.abs(x - p.x) + Math.abs(y - p.y) <= r + 1;

  // The maze is bound into the page like a plate in the ledger.
  ctx.fillStyle = 'rgba(10,13,36,0.5)';
  ctx.beginPath(); ctx.roundRect(ox - 7, oy - 4, cell * maze.w + 18, cell * maze.h + 18, 12); ctx.fill();
  ctx.fillStyle = mix(realm.wall, '#141a38', 0.3);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(ox - 10, oy - 10, cell * maze.w + 20, cell * maze.h + 20, 12);
  ctx.fill(); ctx.stroke();

  // Floor: cream-and-realm chequers where you have been, warm gold where
  // the thread lies, indigo night with ink-stars where you have not.
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++) {
    const even = (x + y) % 2 === 0;
    if (!seen(x, y)) {
      ctx.fillStyle = even ? '#2e3672' : '#262e63';
      ctx.fillRect(ox + x * cell, oy + y * cell, cell + 0.5, cell + 0.5);
      if ((x * 11 + y * 7) % 5 === 0) {
        ctx.fillStyle = 'rgba(247,234,209,0.55)';
        ctx.beginPath(); ctx.arc(cx(x), cy(y), 1.6, 0, 7); ctx.fill();
      }
      continue;
    }
    const visited = lv.visited.has(cellIndex(maze, x, y));
    const inLight = lit(x, y);
    ctx.fillStyle = visited
      ? (even ? '#ffdf8e' : '#ffcf5c')
      : inLight
        ? mix('#fdf6e3', realm.accent, even ? 0.07 : 0.22)
        : mix('#e6dcc4', realm.accent, even ? 0.16 : 0.3);
    ctx.fillRect(ox + x * cell, oy + y * cell, cell + 0.5, cell + 0.5);
    if ((x * 7 + y * 13) % 11 === 0) { // inlaid ledger diamond
      const d = cell * 0.13;
      ctx.fillStyle = mix(realm.accent, realm.wall, 0.4);
      ctx.beginPath();
      ctx.moveTo(cx(x), cy(y) - d); ctx.lineTo(cx(x) + d, cy(y));
      ctx.lineTo(cx(x), cy(y) + d); ctx.lineTo(cx(x) - d, cy(y));
      ctx.closePath(); ctx.fill();
    }
  }
  // The gold thread: the exact path walked, never erased, still glowing.
  if (run.mode.thread)
    drawThread(ctx, lv.trail.map(([x, y]) => [cx(x), cy(y)]), realm.thread, Math.max(3, cell * 0.17));
  drawMazeWalls(ctx, maze, ox, oy, cell, realm,
    (x, y) => (!seen(x, y) ? 0 : lit(x, y) ? 2 : 1));
  // Lantern light pooling over the stone around the threadkeeper.
  const glow = ctx.createRadialGradient(cx(p.x), cy(p.y), 4, cx(p.x), cy(p.y), cell * (r + 0.8));
  glow.addColorStop(0, 'rgba(255,220,140,0.34)');
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx(p.x), cy(p.y), cell * (r + 0.8), 0, 7); ctx.fill();

  // Sealed gates stand as portcullises; opened ones as empty frames.
  for (const gate of lv.gates.values()) {
    if (!seen(gate.x, gate.y)) continue;
    drawSealedGate(ctx, cx(gate.x), cy(gate.y) - cell * 0.12, cell * 1.35, gate.open);
  }
  // Relics: painted badges bobbing in their dead ends.
  for (const spot of lv.relics) {
    if (spot.taken || !seen(spot.x, spot.y)) continue;
    const bob = Math.sin(now / 400 + spot.x * 1.7) * 2.5;
    drawRelic(ctx, cx(spot.x), cy(spot.y) + bob, cell * 1.08, spot.relic.kind);
  }
  // The exit arch, blazing teal when seen or compass-lit, labelled so the
  // way out is never a guess.
  const exitSeen = seen(lv.exit.x, lv.exit.y) || lv.compass;
  if (exitSeen) {
    drawExitGate(ctx, cx(lv.exit.x), cy(lv.exit.y) - cell * 0.22, cell * 1.85, now);
    const labelY = Math.max(oy - 6, cy(lv.exit.y) - cell * 1.62);
    ctx.fillStyle = '#0e5a63';
    ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(cx(lv.exit.x) - 30, labelY, 60, 20, 10); ctx.fill(); ctx.stroke();
    text(ctx, 'EXIT', cx(lv.exit.x), labelY + 3, 13, '#a7f3ea', 'center', 700);
  }
  // Wardens in lantern light, each brain its own figure, red ring at the
  // feet so danger reads even in a thumbnail.
  const figures = lv.wardens
    .filter((wd) => !wd.banished && lit(wd.x, wd.y))
    .sort((a, b) => a.y - b.y);
  for (const warden of figures) {
    ctx.strokeStyle = '#d63a2f'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx(warden.x), cy(warden.y) + cell * 0.42, cell * 0.52, cell * 0.18, 0, 0, 7);
    ctx.stroke();
    drawWarden(ctx, cx(warden.x), cy(warden.y) - cell * 0.28, cell * 1.9,
      warden.def.brain, warden.def.tier, now + warden.beat * 700);
  }
  // The threadkeeper herself, lantern high, spool trailing gold.
  ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(cx(p.x), cy(p.y) + cell * 0.44, cell * 0.56, cell * 0.19, 0, 0, 7);
  ctx.stroke();
  drawHero(ctx, cx(p.x), cy(p.y) - cell * 0.3, cell * 2.0,
    { dir: p.dir[0] < 0 ? -1 : 1, thread: realm.thread, now });
  // Compass needle to the exit while it is still in the dark.
  if (!exitSeen) {
    const ang = Math.atan2(lv.exit.y - p.y, lv.exit.x - p.x);
    const nx = cx(p.x) + Math.cos(ang) * cell * 1.05;
    const ny = cy(p.y) + Math.sin(ang) * cell * 1.05;
    ctx.fillStyle = '#0e5a63';
    ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(nx, ny, 13, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.moveTo(nx + Math.cos(ang) * 9, ny + Math.sin(ang) * 9);
    ctx.lineTo(nx + Math.cos(ang + 2.5) * 7, ny + Math.sin(ang + 2.5) * 7);
    ctx.lineTo(nx + Math.cos(ang - 2.5) * 7, ny + Math.sin(ang - 2.5) * 7);
    ctx.closePath(); ctx.fill();
  }
  if (lv.messageT > 0) {
    ctx.font = '700 15px Georgia, serif';
    const wdt = ctx.measureText(lv.message).width + 36;
    ctx.fillStyle = 'rgba(20,26,56,0.94)';
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(MAZE_BOX.x + MAZE_BOX.w / 2 - wdt / 2, MAZE_BOX.y - 2, wdt, 28, 14);
    ctx.fill(); ctx.stroke();
    text(ctx, lv.message, MAZE_BOX.x + MAZE_BOX.w / 2, MAZE_BOX.y + 4, 15, PARCHMENT, 'center', 700);
  }
}
