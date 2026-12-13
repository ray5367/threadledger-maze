// Shared ink-and-gold drawing kit: panels, rules, labels and the scale bar
// that prints the game's scope at the foot of every screen.
import { SCALE_BAR } from '../content/scopeLine.js';

export const W = 1024, H = 640;
export const GOLD = '#f4c542', PARCHMENT = '#f7ead1', DIM = '#cbbd9d', INK = '#141a38';
export function panel(ctx, x, y, w, h, title = null) {
  // Bound-ledger panel: cast shadow, saturated indigo board, gold rule
  // inside the edge and a teal title ribbon.
  ctx.fillStyle = 'rgba(10,13,36,0.45)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 5, w, h, 9); ctx.fill();
  const board = ctx.createLinearGradient(x, y, x, y + h);
  board.addColorStop(0, '#27306b');
  board.addColorStop(1, '#1a2150');
  ctx.fillStyle = board;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(244,197,66,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 6); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#0e6a72';
    ctx.beginPath(); ctx.roundRect(x + 8, y + 6, w - 16, 24, 5); ctx.fill();
    ctx.fillStyle = '#f4c542';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 12); ctx.lineTo(x + 23, y + 18);
    ctx.lineTo(x + 18, y + 24); ctx.lineTo(x + 13, y + 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(title, x + 30, y + 11);
  }
}
export function text(ctx, str, x, y, size = 14, color = PARCHMENT, align = 'left', weight = 400, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  ctx.fillText(str, x, y);
}
export function scaleBar(ctx) {
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, H - 30, W, 30);
  ctx.fillStyle = '#d63a2f';
  ctx.fillRect(0, H - 33, W, 3);
  text(ctx, SCALE_BAR, W / 2, H - 24, 16, '#141a38', 'center', 700);
}
export function backdrop(ctx, realm) {
  // Painted dusk, not darkness: indigo sky falling to teal, a gold glow
  // where the lantern is, ink-stars and the ledger's ruling.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b3170');
  g.addColorStop(0.55, '#1d3a6e');
  g.addColorStop(1, '#0e5563');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 120, 40, W / 2, 120, 640);
  glow.addColorStop(0, 'rgba(255,205,92,0.34)');
  glow.addColorStop(1, 'rgba(255,205,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  if (realm) { // the realm tints the horizon
    ctx.fillStyle = realm.accent + '22';
    ctx.beginPath(); ctx.ellipse(W / 2, H + 60, 720, 220, 0, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173 + 41) % W, sy = (i * 97 + 23) % (H - 40);
    ctx.fillStyle = i % 5 ? 'rgba(247,234,209,0.5)' : 'rgba(244,197,66,0.9)';
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 ? 1.3 : 2.1, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(244,197,66,0.09)';
  ctx.lineWidth = 1;
  for (let y = 44; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
export function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
export function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
