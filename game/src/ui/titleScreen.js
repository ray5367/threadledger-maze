// Title screen: the name in gold leaf, the ONE RULE card, the score formula,
// the six modes and the ledger's memory — the whole pitch on one page.
import { panel, text, fmt, GOLD, PARCHMENT, DIM, W } from '../render/inkKit.js';
import { GAME_NAME, ONE_RULE, SCORE_FORMULA, SCOPE } from '../content/scopeLine.js';
import { MODES, MEDALS } from '../content/medalsAndModes.js';

export function paintTitle(ctx, state, now) {
  text(ctx, '✦', W / 2, 26, 22, GOLD, 'center');
  ctx.save();
  ctx.shadowColor = 'rgba(244,197,66,0.55)'; ctx.shadowBlur = 22;
  text(ctx, GAME_NAME, W / 2, 52, 84, GOLD, 'center', 700);
  ctx.restore();
  text(ctx, 'a labyrinth kept like a ledger — every step written down', W / 2, 146, 17, PARCHMENT, 'center', 400);
  // ONE RULE card.
  panel(ctx, 172, 182, 680, 92, 'THE ONE RULE');
  text(ctx, 'NEW GROUND PAYS. BACKTRACKING COSTS.', W / 2, 218, 25, PARCHMENT, 'center', 700);
  text(ctx, 'THE THREAD REMEMBERS EVERY STEP.', W / 2, 248, 25, GOLD, 'center', 700);
  text(ctx, `SCORE ${SCORE_FORMULA}`, W / 2, 286, 19, '#5eead4', 'center', 700);
  // Modes.
  MODES.forEach((mode, i) => {
    const x = 62 + i * 152, selected = state.modeIndex === i;
    ctx.fillStyle = selected ? 'rgba(244,197,66,0.18)' : 'rgba(10,12,28,0.8)';
    ctx.strokeStyle = selected ? GOLD : 'rgba(154,143,120,0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.2;
    ctx.beginPath(); ctx.roundRect(x, 322, 140, 96, 8); ctx.fill(); ctx.stroke();
    text(ctx, `${i + 1}`, x + 70, 330, 13, DIM, 'center', 700);
    text(ctx, mode.name, x + 70, 348, mode.name.length > 10 ? 15 : 17, selected ? GOLD : PARCHMENT, 'center', 700);
    const words = mode.blurb.split(' ');
    let line = '', ly = 374;
    for (const word of words) {
      if ((line + ' ' + word).length > 17) { text(ctx, line, x + 70, ly, 11.5, DIM, 'center'); ly += 15; line = word; }
      else line = line ? line + ' ' + word : word;
    }
    if (line) text(ctx, line, x + 70, ly, 11.5, DIM, 'center');
  });
  const blink = Math.sin(now / 420) > -0.4;
  if (blink) text(ctx, 'PRESS ENTER — BEGIN THE LEDGER', W / 2, 438, 26, PARCHMENT, 'center', 700);
  text(ctx, 'WASD / arrows walk · click a cell to thread a path · C codex · M mute · R instant restart',
    W / 2, 476, 14, DIM, 'center');
  // Ledger memory + scope strip.
  panel(ctx, 172, 504, 680, 84, 'THE LEDGER REMEMBERS');
  text(ctx, `${fmt(state.ledger.deeds)} DEEDS · ${fmt(state.ledger.mazesCleared)} MAZES CLEARED · ` +
    `${state.ledger.medals.length}/${MEDALS.length} MEDALS · BEST ${fmt(state.ledger.bestScore)}`,
    W / 2, 538, 17, GOLD, 'center', 700);
  text(ctx, state.ledger.lastDeeds[0] ?? `${SCOPE.mazes} mazes wait in ${SCOPE.realms} realms of ink`,
    W / 2, 564, 13, DIM, 'center');
  void ONE_RULE;
}
