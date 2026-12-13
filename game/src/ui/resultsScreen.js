// The closing of the ledger, illustrated: points by source with their
// relics, the grade stamped in a gold seal, medals and high score, the
// run's own maze revealed whole with the thread still on it, why you died
// (newest first, killer pictured) and one-key instant restart.
import { panel, text, fmt, GOLD, PARCHMENT, DIM, W } from '../render/inkKit.js';
import { gradeFor } from '../sim/runState.js';
import { MEDALS } from '../content/medalsAndModes.js';
import { SCOPE } from '../content/scopeLine.js';
import {
  drawRelic, drawGradeSeal, drawRunMap, drawWarden, drawHero, drawMedal,
} from '../render/paintedLabyrinth.js';

export function paintResults(ctx, run) {
  const grade = gradeFor(run);
  drawHero(ctx, 62, 48, 86, { now: 1200 });
  text(ctx, run.won ? 'THE LAST PAGE IS WRITTEN' : 'THE LEDGER CLOSES', W / 2, 12, 40, GOLD, 'center', 700);
  text(ctx, `${run.mode.name} · reached maze ${run.level} of ${SCOPE.mazes} · ${run.mazesCleared} mazes cleared`,
    W / 2, 60, 15, PARCHMENT, 'center', 700);

  // Breakdown, left, each source wearing its relic.
  panel(ctx, 30, 92, 372, 348, 'HOW THE POINTS WERE EARNED');
  const rows = [
    ['New ground threaded', run.breakdown.newGround, 'SPOOL'],
    ['Relics taken', run.breakdown.relics, 'KEY'],
    ['Exits reached', run.breakdown.exits, 'ROSE'],
    ['Time left unspent', run.breakdown.timeBonus, 'TIME'],
    ['Wardens banished', run.breakdown.banishes, 'SIGIL'],
    ['Backtracking toll', run.breakdown.backtrackPenalty, 'LIFE'],
  ];
  rows.forEach(([label, value, kind], i) => {
    const y = 138 + i * 37;
    drawRelic(ctx, 62, y + 10, 32, kind);
    text(ctx, label, 88, y + 2, 15.5, PARCHMENT);
    text(ctx, (value < 0 ? '−' : '+') + fmt(Math.abs(value)), 386, y + 2, 16,
      value < 0 ? '#ff8a7a' : GOLD, 'right', 700);
  });
  ctx.strokeStyle = 'rgba(244,197,66,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(52, 368); ctx.lineTo(386, 368); ctx.stroke();
  text(ctx, 'FINAL SCORE', 52, 388, 17, PARCHMENT, 'left', 700);
  text(ctx, fmt(run.score), 386, 378, 36, GOLD, 'right', 700);

  // The verdict: grade seal, medals, records.
  panel(ctx, 416, 92, 252, 348, 'THE VERDICT');
  drawGradeSeal(ctx, 542, 184, 126, grade);
  text(ctx, `MEDALS ${run.ledger.medals.length}/${MEDALS.length}`, 542, 282, 19, PARCHMENT, 'center', 700);
  text(ctx, `best streak ${run.bestStreak} · best ×${run.bestMultiplier}`, 542, 308, 13.5, DIM, 'center');
  text(ctx, `relics ${run.relicsTaken} · gates ${run.gatesOpened} · banished ${run.banishes}`, 542, 328, 13, DIM, 'center');
  text(ctx, `HIGH SCORE ${fmt(Math.max(run.ledger.bestScore, run.score))}`, 542, 352, 17, GOLD, 'center', 700);
  text(ctx, `THE LEDGER REMEMBERS ${fmt(run.ledger.deeds)} DEEDS`, 542, 378, 12, PARCHMENT, 'center', 700);
  const recent = MEDALS.filter((m) => run.ledger.medals.includes(m.id)).slice(-2);
  recent.forEach((medal, i) => {
    drawMedal(ctx, 470, 408 + i * 20, 22, true);
    text(ctx, medal.name, 486, 402 + i * 20, 12.5, GOLD, 'left', 700);
  });

  // The maze the run ended in, revealed whole: thread, hero, lost exit.
  panel(ctx, 682, 92, 312, 348, 'THE THREAD YOU LEFT');
  drawRunMap(ctx, 696, 130, 284, 222, run.lv, 1200);
  const pct = Math.round((run.lv.explored.size / (run.lv.maze.w * run.lv.maze.h)) * 100);
  text(ctx, `MAZE ${run.level} · ${run.lv.realm.name}`, 838, 364, 15, PARCHMENT, 'center', 700);
  text(ctx, `${pct}% explored · ${run.lv.steps} steps · par ${run.lv.par}`, 838, 388, 13, DIM, 'center');
  text(ctx, 'gold is every step you actually walked', 838, 410, 12, GOLD, 'center');

  // Why you died, killer pictured at the margin.
  panel(ctx, 30, 452, 964, 98, 'WHY YOU DIED — NEWEST FIRST');
  drawWarden(ctx, 82, 524, 58, 'stalk', 'Obsidian', 1200);
  if (!run.deaths.length) {
    text(ctx, 'No deaths. The thread never snapped.', 136, 498, 16, PARCHMENT);
  } else {
    run.deaths.slice(0, 3).forEach((death, i) => {
      text(ctx, `${death.cause.toUpperCase()} · MAZE ${death.level} (${death.realm}) · ${death.margin}`,
        136, 490 + i * 22, 15, i === 0 ? '#ffb3a3' : DIM, 'left', i === 0 ? 700 : 400);
    });
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.roundRect(W / 2 - 170, 558, 340, 34, 17); ctx.fill();
  text(ctx, 'R = INSTANT RESTART', W / 2, 565, 20, '#141a38', 'center', 700);
  text(ctx, 'ENTER new run · C codex · ESC title', W / 2 + 300, 567, 12.5, DIM, 'center');
}
