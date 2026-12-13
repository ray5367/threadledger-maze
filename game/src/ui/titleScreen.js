// Title screen: a painted labyrinth in daylight with the thread already
// walked through it, the threadkeeper and the Obsidian Stalker flanking
// the name in gold leaf, the ONE RULE card, the score formula, six mode
// cards with their relics and the ledger's memory — the whole pitch, and
// the game itself, on one page.
import { panel, text, fmt, GOLD, PARCHMENT, DIM, W } from '../render/inkKit.js';
import { GAME_NAME, ONE_RULE, SCORE_FORMULA, SCOPE } from '../content/scopeLine.js';
import { MODES, MEDALS } from '../content/medalsAndModes.js';
import { REALMS } from '../content/realms.js';
import { drawMazeVista, drawHero, drawWarden, drawRelic, drawMedal } from '../render/paintedLabyrinth.js';

const MODE_RELIC = ['ROSE', 'TIME', 'LAMP', 'SIGIL', 'SPOOL', 'KEY'];

export function paintTitle(ctx, state, now) {
  // The labyrinth itself, carved by the real generator, thread and all.
  drawMazeVista(ctx, 0, 0, W, 432, REALMS[1], now);
  ctx.fillStyle = '#d63a2f';
  ctx.fillRect(0, 432, W, 3);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 435, W, 2);

  // Name plate over the maze.
  ctx.fillStyle = 'rgba(10,13,36,0.5)';
  ctx.beginPath(); ctx.roundRect(191, 18, 650, 124, 14); ctx.fill();
  const plate = ctx.createLinearGradient(0, 12, 0, 136);
  plate.addColorStop(0, '#2b3170'); plate.addColorStop(1, '#17204e');
  ctx.fillStyle = plate;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(187, 12, 650, 124, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(94,234,212,0.65)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(194, 19, 636, 110, 10); ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(244,197,66,0.65)'; ctx.shadowBlur = 18;
  text(ctx, GAME_NAME, W / 2, 26, 70, GOLD, 'center', 700);
  ctx.restore();
  text(ctx, 'a labyrinth kept like a ledger — every step written down',
    W / 2, 104, 16, PARCHMENT, 'center');
  drawRelic(ctx, 222, 112, 34, 'SPOOL');
  drawRelic(ctx, 802, 112, 34, 'KEY');

  // The two figures the whole game is about, standing in the maze.
  drawHero(ctx, 112, 228, 188, { now });
  drawWarden(ctx, 916, 226, 186, 'stalk', 'Obsidian', now);
  drawWarden(ctx, 828, 294, 88, 'chase', 'Gilt', now);

  // ONE RULE card and the verifiable score formula.
  panel(ctx, 222, 148, 580, 90, 'THE ONE RULE');
  text(ctx, 'NEW GROUND PAYS. BACKTRACKING COSTS.', W / 2, 184, 22, PARCHMENT, 'center', 700);
  text(ctx, 'THE THREAD REMEMBERS EVERY STEP.', W / 2, 210, 22, GOLD, 'center', 700);
  ctx.fillStyle = '#0e5a63';
  ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(W / 2 - 300, 250, 600, 38, 19); ctx.fill(); ctx.stroke();
  text(ctx, `SCORE ${SCORE_FORMULA}`, W / 2, 260, 16.5, '#a7f3ea', 'center', 700);
  void ONE_RULE;

  // Six modes, each wearing its relic. Geometry matches the click targets
  // in main.js (x 62 + i*152, y 322..418).
  MODES.forEach((mode, i) => {
    const x = 62 + i * 152, selected = state.modeIndex === i;
    ctx.fillStyle = 'rgba(10,13,36,0.5)';
    ctx.beginPath(); ctx.roundRect(x + 3, 327, 140, 96, 10); ctx.fill();
    const card = ctx.createLinearGradient(x, 322, x, 418);
    card.addColorStop(0, selected ? '#0e6a72' : '#27306b');
    card.addColorStop(1, selected ? '#0a4a5a' : '#1a2150');
    ctx.fillStyle = card;
    ctx.strokeStyle = selected ? GOLD : 'rgba(203,189,157,0.75)';
    ctx.lineWidth = selected ? 3.4 : 1.6;
    ctx.beginPath(); ctx.roundRect(x, 322, 140, 96, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = selected ? GOLD : '#39436e';
    ctx.beginPath(); ctx.arc(x + 16, 338, 10, 0, 7); ctx.fill();
    text(ctx, `${i + 1}`, x + 16, 331, 13, selected ? '#141a38' : PARCHMENT, 'center', 700);
    drawRelic(ctx, x + 74, 342, 38, MODE_RELIC[i]);
    text(ctx, mode.name, x + 70, 364, mode.name.length > 10 ? 14.5 : 16.5,
      selected ? GOLD : PARCHMENT, 'center', 700);
    const words = mode.blurb.split(' ');
    let line = '', ly = 386;
    for (const word of words) {
      if ((line + ' ' + word).length > 19) { text(ctx, line, x + 70, ly, 11, DIM, 'center'); ly += 13; line = word; }
      else line = line ? line + ' ' + word : word;
    }
    if (line) text(ctx, line, x + 70, ly, 11, DIM, 'center');
  });

  const blink = Math.sin(now / 420) > -0.4;
  if (blink) text(ctx, 'PRESS ENTER — BEGIN THE LEDGER', W / 2, 448, 26, PARCHMENT, 'center', 700);
  text(ctx, 'WASD / arrows walk · click a cell to thread a path · C codex · P pause · M mute · R instant restart',
    W / 2, 484, 13.5, DIM, 'center');

  // Ledger memory, medals and all.
  panel(ctx, 172, 508, 680, 88, 'THE LEDGER REMEMBERS');
  drawMedal(ctx, 216, 558, 62, true);
  drawMedal(ctx, 808, 558, 62, true);
  text(ctx, `${fmt(state.ledger.deeds)} DEEDS · ${fmt(state.ledger.mazesCleared)} MAZES CLEARED · ` +
    `${state.ledger.medals.length}/${MEDALS.length} MEDALS · BEST ${fmt(state.ledger.bestScore)}`,
    W / 2, 544, 16.5, GOLD, 'center', 700);
  text(ctx, state.ledger.lastDeeds[0] ?? `${SCOPE.mazes} mazes wait in ${SCOPE.realms} realms of ink`,
    W / 2, 570, 13, DIM, 'center');
}
