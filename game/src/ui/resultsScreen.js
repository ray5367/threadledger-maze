// The closing of the ledger: points by source, grade, medals, high score,
// why you died (newest first) and one-key instant restart.
import { panel, text, fmt, GOLD, PARCHMENT, DIM, W } from '../render/inkKit.js';
import { gradeFor } from '../sim/runState.js';
import { MEDALS } from '../content/medalsAndModes.js';
import { SCOPE } from '../content/scopeLine.js';

export function paintResults(ctx, run) {
  const grade = gradeFor(run);
  text(ctx, run.won ? 'THE LAST PAGE IS WRITTEN' : 'THE LEDGER CLOSES', W / 2, 20, 40, GOLD, 'center', 700);
  text(ctx, `${run.mode.name} · reached maze ${run.level} of ${SCOPE.mazes} · ${run.mazesCleared} mazes cleared`,
    W / 2, 68, 15, DIM, 'center');
  // Breakdown, left.
  panel(ctx, 62, 100, 430, 330, 'HOW THE POINTS WERE EARNED');
  const rows = [
    ['New ground threaded', run.breakdown.newGround],
    ['Relics taken', run.breakdown.relics],
    ['Exits reached', run.breakdown.exits],
    ['Time left unspent', run.breakdown.timeBonus],
    ['Wardens banished', run.breakdown.banishes],
    ['Backtracking toll', run.breakdown.backtrackPenalty],
  ];
  rows.forEach(([label, value], i) => {
    const y = 140 + i * 38;
    text(ctx, label, 82, y, 16, PARCHMENT);
    text(ctx, (value < 0 ? '−' : '+') + fmt(Math.abs(value)), 472, y, 16, value < 0 ? '#f87171' : GOLD, 'right', 700);
  });
  ctx.strokeStyle = 'rgba(244,197,66,0.5)';
  ctx.beginPath(); ctx.moveTo(82, 372); ctx.lineTo(472, 372); ctx.stroke();
  text(ctx, 'FINAL SCORE', 82, 384, 18, PARCHMENT, 'left', 700);
  text(ctx, fmt(run.score), 472, 380, 28, GOLD, 'right', 700);
  // Grade + medals, right.
  panel(ctx, 512, 100, 450, 330, 'THE VERDICT');
  ctx.save();
  ctx.shadowColor = 'rgba(244,197,66,0.6)'; ctx.shadowBlur = 18;
  text(ctx, grade, 640, 126, 120, GOLD, 'center', 700);
  ctx.restore();
  text(ctx, 'GRADE', 640, 252, 14, DIM, 'center', 700);
  text(ctx, `MEDALS ${run.ledger.medals.length}/${MEDALS.length}`, 856, 140, 20, PARCHMENT, 'center', 700);
  text(ctx, `best streak ${run.bestStreak}`, 856, 172, 14, DIM, 'center');
  text(ctx, `best multiplier ×${run.bestMultiplier}`, 856, 194, 14, DIM, 'center');
  text(ctx, `relics ${run.relicsTaken} · gates ${run.gatesOpened} · banished ${run.banishes}`, 856, 216, 14, DIM, 'center');
  text(ctx, `HIGH SCORE ${fmt(Math.max(run.ledger.bestScore, run.score))}`, 737, 292, 19, GOLD, 'center', 700);
  text(ctx, `THE LEDGER REMEMBERS ${fmt(run.ledger.deeds)} DEEDS`, 737, 324, 14, PARCHMENT, 'center', 700);
  const recent = MEDALS.filter((m) => run.ledger.medals.includes(m.id)).slice(-4);
  recent.forEach((medal, i) => text(ctx, `★ ${medal.name}`, 737, 350 + i * 20, 13, GOLD, 'center'));
  // Why you died.
  panel(ctx, 62, 446, 900, 104, 'WHY YOU DIED — NEWEST FIRST');
  if (!run.deaths.length) {
    text(ctx, 'No deaths. The thread never snapped.', 82, 486, 16, PARCHMENT);
  } else {
    run.deaths.slice(0, 3).forEach((death, i) => {
      text(ctx, `${death.cause.toUpperCase()} · MAZE ${death.level} (${death.realm}) · ${death.margin}`,
        82, 482 + i * 24, 15, i === 0 ? '#fca5a5' : DIM, 'left', i === 0 ? 700 : 400);
    });
  }
  text(ctx, 'R = INSTANT RESTART', W / 2, 562, 24, PARCHMENT, 'center', 700);
  text(ctx, 'ENTER — new run · C — codex · ESC — title', W / 2, 592, 13, DIM, 'center');
}
