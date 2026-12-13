// The play-screen furniture: score/clock/lives bar on top, and the right
// desk — filling map, multiplier arithmetic, nearest threat, ledger count.
import { panel, text, fmt, clock, GOLD, PARCHMENT, DIM, W } from './inkKit.js';
import { multiplier } from '../sim/runState.js';
import { nearestThreat, exitDistance } from '../feel/nearestThreat.js';
import { cellIndex } from '../sim/mazeGenerators.js';
import { ONE_RULE } from '../content/scopeLine.js';
import { drawRelic, drawWarden, drawHero } from './paintedLabyrinth.js';

export function paintTopBar(ctx, run) {
  const lv = run.lv;
  const bar = ctx.createLinearGradient(0, 0, 0, 66);
  bar.addColorStop(0, '#2b3170'); bar.addColorStop(1, '#1a2150');
  ctx.fillStyle = bar; ctx.fillRect(0, 0, W, 66);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 66, W, 3);
  drawHero(ctx, 198, 38, 56, {});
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
  for (let i = 0; i < Math.max(0, Math.min(4, run.lives)); i++)
    drawRelic(ctx, 860 + (i - (Math.min(4, run.lives) - 1) / 2) * 30, 42, 30, 'LIFE', { badge: false });
  drawRelic(ctx, 928, 26, 34, 'KEY');
  text(ctx, `${lv.keys}`, 950, 16, 20, GOLD, 'left', 700);
  drawRelic(ctx, 978, 26, 34, 'SIGIL');
  text(ctx, `${lv.sigils}`, 998, 16, 20, GOLD, 'left', 700);
  text(ctx, 'keys · sigils', 962, 48, 11, DIM, 'center');
}

export function paintSideDesk(ctx, run) {
  const lv = run.lv, x = 732, w = 274;
  // The map that fills as you go.
  panel(ctx, x, 78, w, 212, 'THE MAP FILLS AS YOU GO');
  const maze = lv.maze;
  const cell = Math.min((w - 24) / maze.w, 150 / maze.h);
  const ox = x + (w - cell * maze.w) / 2, oy = 112;
  if (run.mode.thread) {
    ctx.fillStyle = '#141a38';
    ctx.fillRect(ox - 4, oy - 4, cell * maze.w + 8, cell * maze.h + 8);
    for (let cy = 0; cy < maze.h; cy++) for (let cx = 0; cx < maze.w; cx++) {
      const seenCell = lv.explored.has(cellIndex(maze, cx, cy));
      ctx.fillStyle = !seenCell ? '#2e3672'
        : lv.visited.has(cellIndex(maze, cx, cy)) ? '#f4c542' : '#f7ead1';
      ctx.fillRect(ox + cx * cell, oy + cy * cell, Math.max(1.5, cell - 0.6), Math.max(1.5, cell - 0.6));
    }
    for (const wd of lv.wardens) {
      if (wd.banished || !lv.explored.has(cellIndex(maze, wd.x, wd.y))) continue;
      ctx.fillStyle = '#d63a2f';
      ctx.beginPath(); ctx.arc(ox + (wd.x + 0.5) * cell, oy + (wd.y + 0.5) * cell, 4, 0, 7); ctx.fill();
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
  drawRelic(ctx, x + 30, 362, 46, 'SPOOL');
  text(ctx, `×${m.total} = DEPTH ${m.depthTier} × STREAK ${m.streakTier}`,
    x + w / 2 + 26, 336, 14.5, GOLD, 'center', 700);
  text(ctx, `× RELIC ${m.relicTier} × CLEAN ${m.cleanTier} · streak ${lv.streak}`, x + w / 2 + 26, 360, 12.5, PARCHMENT, 'center');
  text(ctx, `backtracks ${lv.backtracks} · ${ONE_RULE.split('. ')[0]}.`, x + w / 2 + 26, 382, 11.5, DIM, 'center', 700);
  // Nearest threat with ETA.
  const threat = nearestThreat(run);
  panel(ctx, x, 414, w, 92, 'NEAREST THREAT');
  if (threat) {
    const danger = threat.eta < 4;
    drawWarden(ctx, x + 36, 478, 54, threat.warden.def.brain, threat.warden.def.tier, 1200);
    text(ctx, threat.warden.def.name.toUpperCase(), x + 84, 446, 17, danger ? '#ff8a7a' : PARCHMENT, 'left', 700);
    text(ctx, `REACHES YOU IN ${threat.eta.toFixed(1)} S`, x + 84, 470, 14.5, danger ? '#ff8a7a' : GOLD, 'left', 700);
    text(ctx, `${threat.cells} cells · ${threat.warden.def.brain}`, x + 84, 490, 12, DIM, 'left');
  } else {
    text(ctx, 'NO WARDEN STIRS', x + 14, 452, 16, PARCHMENT, 'left', 700);
    text(ctx, 'the ink is quiet — for now', x + 14, 476, 12, DIM);
  }
  // Memory ledger counter.
  panel(ctx, x, 516, w, 84, 'THE LEDGER REMEMBERS');
  text(ctx, `${fmt(run.ledger.deeds)} DEEDS`, x + 14, 548, 24, GOLD, 'left', 700);
  text(ctx, run.ledger.lastDeeds[0] ?? 'nothing yet — walk', x + 14, 578, 12, DIM);
}
