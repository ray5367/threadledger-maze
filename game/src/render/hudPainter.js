// The play-screen furniture: score/clock/lives bar on top, and the right
// desk — filling map, multiplier arithmetic, nearest threat, ledger count.
import { panel, text, fmt, clock, GOLD, PARCHMENT, DIM, W } from './inkKit.js';
import { multiplier } from '../sim/runState.js';
import { nearestThreat, exitDistance } from '../feel/nearestThreat.js';
import { cellIndex } from '../sim/mazeGenerators.js';
import { ONE_RULE } from '../content/scopeLine.js';

export function paintTopBar(ctx, run) {
  const lv = run.lv;
  ctx.fillStyle = 'rgba(7,9,18,0.92)'; ctx.fillRect(0, 0, W, 66);
  ctx.strokeStyle = 'rgba(244,197,66,0.6)';
  ctx.beginPath(); ctx.moveTo(0, 66); ctx.lineTo(W, 66); ctx.stroke();
  text(ctx, 'SCORE', 20, 8, 12, DIM, 'left', 700);
  text(ctx, fmt(run.score), 20, 22, 34, GOLD, 'left', 700);
  text(ctx, `MAZE ${run.level}/120 · ${lv.realm.name}`, 250, 10, 17, PARCHMENT, 'left', 700);
  text(ctx, `${run.mode.name} · depth ${lv.depth} · ${lv.realm.algo} maze · par ${lv.par} steps`, 250, 34, 13, DIM);
  const urgent = lv.timeLeft < 20;
  text(ctx, 'TIME', 640, 8, 12, DIM, 'center', 700);
  text(ctx, clock(lv.timeLeft), 640, 22, 34, urgent ? '#f87171' : PARCHMENT, 'center', 700);
  text(ctx, 'STEPS', 740, 8, 12, DIM, 'center', 700);
  text(ctx, fmt(lv.steps), 740, 22, 34, PARCHMENT, 'center', 700);
  text(ctx, 'LIVES', 860, 8, 12, DIM, 'center', 700);
  text(ctx, '♥'.repeat(Math.max(0, run.lives)) || '—', 860, 24, 26, '#f87171', 'center', 700);
  text(ctx, `⚿ ${lv.keys}  ✦ ${lv.sigils}`, 960, 14, 18, GOLD, 'center', 700);
  text(ctx, 'keys · sigils', 960, 40, 11, DIM, 'center');
}

export function paintSideDesk(ctx, run) {
  const lv = run.lv, x = 732, w = 274;
  // The map that fills as you go.
  panel(ctx, x, 78, w, 212, 'THE MAP FILLS AS YOU GO');
  const maze = lv.maze;
  const cell = Math.min((w - 24) / maze.w, 150 / maze.h);
  const ox = x + (w - cell * maze.w) / 2, oy = 112;
  if (run.mode.thread) {
    for (let cy = 0; cy < maze.h; cy++) for (let cx = 0; cx < maze.w; cx++) {
      if (!lv.explored.has(cellIndex(maze, cx, cy))) continue;
      ctx.fillStyle = lv.visited.has(cellIndex(maze, cx, cy)) ? 'rgba(244,197,66,0.85)' : 'rgba(160,170,220,0.5)';
      ctx.fillRect(ox + cx * cell, oy + cy * cell, Math.max(1.5, cell - 0.6), Math.max(1.5, cell - 0.6));
    }
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(ox + lv.exit.x * cell - 2, oy + lv.exit.y * cell - 2, cell + 4, cell + 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ox + (lv.player.x + 0.5) * cell, oy + (lv.player.y + 0.5) * cell, 4, 0, 7); ctx.fill();
    const pct = Math.round((lv.explored.size / (maze.w * maze.h)) * 100);
    text(ctx, `EXPLORED ${pct}% · EXIT ${exitDistance(run)} CELLS AWAY`, x + w / 2, 266, 13, PARCHMENT, 'center', 700);
  } else {
    text(ctx, 'NO THREAD. NO MAP.', x + w / 2, 150, 20, GOLD, 'center', 700);
    text(ctx, 'The ledger pays x3 for blindness.', x + w / 2, 182, 13, DIM, 'center');
    text(ctx, `EXIT ${exitDistance(run)} CELLS AWAY`, x + w / 2, 266, 13, PARCHMENT, 'center', 700);
  }
  // Multiplier arithmetic, verifiable at a glance.
  const m = multiplier(run);
  panel(ctx, x, 300, w, 104, 'THE MULTIPLIER');
  text(ctx, `×${m.total} = DEPTH ${m.depthTier} × STREAK ${m.streakTier}`,
    x + w / 2, 338, 13.5, GOLD, 'center', 700);
  text(ctx, `× RELIC ${m.relicTier} × CLEAN ${m.cleanTier} · streak ${lv.streak} · backtracks ${lv.backtracks}`, x + w / 2, 360, 12.5, PARCHMENT, 'center');
  text(ctx, ONE_RULE.split('. ')[0] + '.', x + w / 2, 382, 12, DIM, 'center', 700);
  // Nearest threat with ETA.
  const threat = nearestThreat(run);
  panel(ctx, x, 414, w, 92, 'NEAREST THREAT');
  if (threat) {
    const danger = threat.eta < 4;
    text(ctx, threat.warden.def.name.toUpperCase(), x + 14, 446, 17, danger ? '#f87171' : PARCHMENT, 'left', 700);
    text(ctx, `REACHES YOU IN ${threat.eta.toFixed(1)} S`, x + 14, 470, 15, danger ? '#f87171' : GOLD, 'left', 700);
    text(ctx, `${threat.cells} cells · ${threat.warden.def.brain}`, x + w - 14, 448, 12, DIM, 'right');
  } else {
    text(ctx, 'NO WARDEN STIRS', x + 14, 452, 16, PARCHMENT, 'left', 700);
    text(ctx, 'the ink is quiet — for now', x + 14, 476, 12, DIM);
  }
  // Memory ledger counter.
  panel(ctx, x, 516, w, 84, 'THE LEDGER REMEMBERS');
  text(ctx, `${fmt(run.ledger.deeds)} DEEDS`, x + 14, 548, 24, GOLD, 'left', 700);
  text(ctx, run.ledger.lastDeeds[0] ?? 'nothing yet — walk', x + 14, 578, 12, DIM);
}
