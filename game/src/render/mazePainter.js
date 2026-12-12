// Paints the maze itself: ink walls with gold thread, fog of war, the exit
// arch, sealed gates, relics, wardens and the lantern-bearer. Also exports
// the geometry so mouse clicks can be mapped back to cells.
import { cellIndex } from '../sim/mazeGenerators.js';
import { fogRadius } from '../sim/runState.js';
import { GOLD, PARCHMENT, text } from './inkKit.js';

export const MAZE_BOX = { x: 18, y: 78, w: 700, h: 520 };
export function mazeGeometry(maze) {
  const cell = Math.floor(Math.min(MAZE_BOX.w / maze.w, MAZE_BOX.h / maze.h));
  return {
    cell,
    ox: MAZE_BOX.x + Math.floor((MAZE_BOX.w - cell * maze.w) / 2),
    oy: MAZE_BOX.y + Math.floor((MAZE_BOX.h - cell * maze.h) / 2),
  };
}
const RELIC_GLYPH = { KEY: '⚿', SPOOL: '◎', LAMP: '☀', SIGIL: '✦', TIME: '⧗', LIFE: '♥', ROSE: '✿' };

export function paintMaze(ctx, run, now) {
  const lv = run.lv, maze = lv.maze, realm = lv.realm;
  const { cell, ox, oy } = mazeGeometry(maze);
  const cx = (x) => ox + x * cell + cell / 2;
  const cy = (y) => oy + y * cell + cell / 2;
  const r = fogRadius(run);
  const p = lv.player;
  const seen = (x, y) => lv.explored.has(cellIndex(maze, x, y));
  const lit = (x, y) => Math.abs(x - p.x) + Math.abs(y - p.y) <= r + 1;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.roundRect(ox - 8, oy - 8, cell * maze.w + 16, cell * maze.h + 16, 10); ctx.fill();

  // Floor: visited cells glow faintly where the thread has been.
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++) {
    if (!seen(x, y)) continue;
    const visited = lv.visited.has(cellIndex(maze, x, y));
    ctx.fillStyle = lit(x, y)
      ? (visited ? 'rgba(244,197,66,0.16)' : 'rgba(247,234,209,0.07)')
      : (visited ? 'rgba(244,197,66,0.07)' : 'rgba(247,234,209,0.03)');
    ctx.fillRect(ox + x * cell, oy + y * cell, cell, cell);
  }
  // The gold thread: the exact path walked, never erased.
  if (run.mode.thread && lv.trail.length > 1) {
    ctx.strokeStyle = realm.thread;
    ctx.lineWidth = Math.max(2, cell * 0.14);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = realm.thread; ctx.shadowBlur = 6;
    ctx.beginPath();
    lv.trail.forEach(([x, y], i) => (i ? ctx.lineTo(cx(x), cy(y)) : ctx.moveTo(cx(x), cy(y))));
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // Walls.
  ctx.lineCap = 'round';
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++) {
    if (!seen(x, y)) continue;
    const walls = maze.walls[cellIndex(maze, x, y)];
    ctx.strokeStyle = lit(x, y) ? realm.wall : 'rgba(120,125,170,0.35)';
    ctx.lineWidth = Math.max(2.5, cell * 0.22);
    const x0 = ox + x * cell, y0 = oy + y * cell;
    ctx.beginPath();
    if (walls & 1) { ctx.moveTo(x0, y0); ctx.lineTo(x0 + cell, y0); }
    if (walls & 8) { ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + cell); }
    if (y === maze.h - 1 && walls & 4) { ctx.moveTo(x0, y0 + cell); ctx.lineTo(x0 + cell, y0 + cell); }
    if (x === maze.w - 1 && walls & 2) { ctx.moveTo(x0 + cell, y0); ctx.lineTo(x0 + cell, y0 + cell); }
    ctx.stroke();
  }
  // Exit arch: always beaconed at the edge of sight, blazing when seen.
  const exitSeen = seen(lv.exit.x, lv.exit.y) || lv.compass;
  const pulse = 0.75 + 0.25 * Math.sin(now / 280);
  if (exitSeen) {
    ctx.fillStyle = `rgba(94,234,212,${0.25 * pulse})`;
    ctx.beginPath(); ctx.arc(cx(lv.exit.x), cy(lv.exit.y), cell * 0.95, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx(lv.exit.x), cy(lv.exit.y) + cell * 0.32, cell * 0.34, Math.PI, 0);
    ctx.moveTo(cx(lv.exit.x) - cell * 0.34, cy(lv.exit.y) + cell * 0.32);
    ctx.lineTo(cx(lv.exit.x) - cell * 0.34, cy(lv.exit.y) + cell * 0.42);
    ctx.moveTo(cx(lv.exit.x) + cell * 0.34, cy(lv.exit.y) + cell * 0.32);
    ctx.lineTo(cx(lv.exit.x) + cell * 0.34, cy(lv.exit.y) + cell * 0.42);
    ctx.stroke();
    text(ctx, 'EXIT', cx(lv.exit.x), cy(lv.exit.y) - cell * 0.85, 11, '#5eead4', 'center', 700);
  }
  // Sealed gates.
  for (const gate of lv.gates.values()) {
    if (!seen(gate.x, gate.y)) continue;
    ctx.strokeStyle = gate.open ? 'rgba(154,143,120,0.5)' : '#e2e8f0';
    ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx(gate.x) + i * cell * 0.22, cy(gate.y) - cell * 0.4);
      ctx.lineTo(cx(gate.x) + i * cell * 0.22, cy(gate.y) + cell * 0.4);
      ctx.stroke();
    }
    if (!gate.open) text(ctx, '⚿', cx(gate.x), cy(gate.y) - 8, 15, GOLD, 'center', 700);
  }
  // Relics.
  for (const spot of lv.relics) {
    if (spot.taken || !seen(spot.x, spot.y)) continue;
    const bob = Math.sin(now / 400 + spot.x) * 2;
    ctx.fillStyle = 'rgba(244,197,66,0.22)';
    ctx.beginPath(); ctx.arc(cx(spot.x), cy(spot.y) + bob, cell * 0.4, 0, 7); ctx.fill();
    text(ctx, RELIC_GLYPH[spot.relic.kind] ?? '✦', cx(spot.x), cy(spot.y) - 9 + bob, 17, GOLD, 'center', 700);
  }
  // Wardens: hooded ink figures with two ember eyes.
  for (const warden of lv.wardens) {
    if (warden.banished || !lit(warden.x, warden.y)) continue;
    const wx = cx(warden.x), wy = cy(warden.y);
    ctx.fillStyle = '#1a0505';
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy - cell * 0.42);
    ctx.quadraticCurveTo(wx + cell * 0.36, wy - cell * 0.1, wx + cell * 0.3, wy + cell * 0.42);
    ctx.lineTo(wx - cell * 0.3, wy + cell * 0.42);
    ctx.quadraticCurveTo(wx - cell * 0.36, wy - cell * 0.1, wx, wy - cell * 0.42);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fca5a5';
    const blink = Math.sin(now / 900 + warden.beat * 2) > -0.92;
    if (blink) {
      ctx.beginPath(); ctx.arc(wx - cell * 0.12, wy - cell * 0.12, 2.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(wx + cell * 0.12, wy - cell * 0.12, 2.4, 0, 7); ctx.fill();
    }
  }
  // The lantern-bearer.
  const px = cx(p.x), py = cy(p.y);
  const glow = ctx.createRadialGradient(px, py, 2, px, py, cell * (r + 0.6));
  glow.addColorStop(0, 'rgba(255,214,120,0.30)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(px, py, cell * (r + 0.6), 0, 7); ctx.fill();
  ctx.fillStyle = realm.thread;
  ctx.strokeStyle = '#fff7dd'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, cell * 0.3, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0b0e1e';
  ctx.beginPath(); ctx.arc(px + p.dir[0] * cell * 0.12, py + p.dir[1] * cell * 0.12, cell * 0.11, 0, 7); ctx.fill();
  // Compass needle to the exit when it is still in the dark.
  if (!exitSeen) {
    const ang = Math.atan2(lv.exit.y - p.y, lv.exit.x - p.x);
    ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(ang) * cell * 0.55, py + Math.sin(ang) * cell * 0.55);
    ctx.lineTo(px + Math.cos(ang) * cell * 0.95, py + Math.sin(ang) * cell * 0.95);
    ctx.stroke();
  }
  if (lv.messageT > 0)
    text(ctx, lv.message, MAZE_BOX.x + MAZE_BOX.w / 2, MAZE_BOX.y + 4, 16, PARCHMENT, 'center', 700);
}
