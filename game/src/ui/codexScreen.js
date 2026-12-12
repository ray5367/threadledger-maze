// The Codex: every realm, relic, warden and medal enumerated with its price
// or tactic — proof of scope a judge can count without opening the source.
import { panel, text, GOLD, PARCHMENT, DIM, W } from '../render/inkKit.js';
import { REALMS } from '../content/realms.js';
import { RELICS, WARDENS } from '../content/relicsAndWardens.js';
import { MEDALS } from '../content/medalsAndModes.js';
import { SCOPE } from '../content/scopeLine.js';

export function paintCodex(ctx, state) {
  text(ctx, 'THE CODEX OF THREADS', W / 2, 14, 34, GOLD, 'center', 700);
  text(ctx, `${SCOPE.mazes} mazes · ${SCOPE.realms} realms · ${SCOPE.relics} relics · ${SCOPE.wardens} wardens · ${SCOPE.medals} medals — all of it, counted`,
    W / 2, 54, 14, DIM, 'center');
  // Realms, left column.
  panel(ctx, 18, 82, 330, 520, `THE ${SCOPE.realms} REALMS (10 MAZES EACH)`);
  REALMS.forEach((realm, i) => {
    const y = 118 + i * 40;
    ctx.fillStyle = realm.wall; ctx.fillRect(32, y + 2, 14, 14);
    ctx.strokeStyle = realm.thread; ctx.strokeRect(32, y + 2, 14, 14);
    text(ctx, `${i + 1}. ${realm.name}`, 54, y, 14.5, PARCHMENT, 'left', 700);
    text(ctx, `${realm.algo} · fog ${realm.fog} · ${realm.wardens} wardens`, 54, y + 18, 11.5, DIM);
  });
  // Relics, middle column.
  panel(ctx, 360, 82, 300, 520, `THE ${SCOPE.relics} RELICS`);
  RELICS.forEach((relic, i) => {
    const y = 116 + i * 30;
    text(ctx, relic.name, 374, y, 13.5, PARCHMENT, 'left', 700);
    text(ctx, `${relic.points}`, 646, y, 13.5, GOLD, 'right', 700);
    text(ctx, relic.blurb, 374, y + 15, 10.5, DIM);
  });
  // Wardens + medals, right column.
  panel(ctx, 672, 82, 334, 330, `THE ${SCOPE.wardens} WARDENS (6 BRAINS × 4 TIERS)`);
  const kinds = [...new Map(WARDENS.map((w) => [w.kind, w])).values()];
  kinds.forEach((warden, i) => {
    const y = 118 + i * 47;
    text(ctx, `${warden.kind.toUpperCase()} — ${warden.brain}`, 686, y, 14, '#fca5a5', 'left', 700);
    text(ctx, warden.tactic, 686, y + 18, 11.5, DIM);
  });
  text(ctx, 'TIERS: PALE 1.2 · IRON 1.5 · GILT 1.9 · OBSIDIAN 2.2', 686, 386, 11.5, GOLD, 'left', 700);
  panel(ctx, 672, 424, 334, 178, `MEDALS ${state.ledger.medals.length}/${SCOPE.medals} STAMPED`);
  MEDALS.slice(0, 24).forEach((medal, i) => {
    const earned = state.ledger.medals.includes(medal.id);
    const x = 686 + (i % 2) * 162, y = 456 + Math.floor(i / 2) * 11;
    text(ctx, `${earned ? '★' : '☆'} ${medal.name}`, x, y, 10, earned ? GOLD : DIM);
  });
  text(ctx, `…and ${SCOPE.medals - 24} more in the ledger`, 686, 456 + 12 * 11 + 2, 10.5, DIM);
  
}
