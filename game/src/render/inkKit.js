// Shared ink-and-gold drawing kit: panels, rules, labels and the scale bar
// that prints the game's scope at the foot of every screen.
import { SCALE_BAR } from '../content/scopeLine.js';

export const W = 1024, H = 640;
export const GOLD = '#f4c542', PARCHMENT = '#f7ead1', DIM = '#9a8f78', INK = '#0b0e1e';
export function panel(ctx, x, y, w, h, title = null) {
  ctx.fillStyle = 'rgba(10,12,28,0.88)';
  ctx.strokeStyle = 'rgba(244,197,66,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = GOLD;
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(title, x + 12, y + 8);
    ctx.strokeStyle = 'rgba(244,197,66,0.3)';
    ctx.beginPath(); ctx.moveTo(x + 12, y + 28); ctx.lineTo(x + w - 12, y + 28); ctx.stroke();
  }
}
export function text(ctx, str, x, y, size = 14, color = PARCHMENT, align = 'left', weight = 400, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  ctx.fillText(str, x, y);
}
export function scaleBar(ctx) {
  ctx.fillStyle = '#070912';
  ctx.fillRect(0, H - 30, W, 30);
  ctx.strokeStyle = 'rgba(244,197,66,0.6)';
  ctx.beginPath(); ctx.moveTo(0, H - 30); ctx.lineTo(W, H - 30); ctx.stroke();
  text(ctx, SCALE_BAR, W / 2, H - 23, 15, GOLD, 'center', 700);
}
export function backdrop(ctx, realm) {
  const g = ctx.createRadialGradient(W / 2, H / 2 - 60, 80, W / 2, H / 2, 760);
  g.addColorStop(0, realm ? realm.ink : '#141a38');
  g.addColorStop(1, '#04050d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Faint ledger ruling across the page.
  ctx.strokeStyle = 'rgba(244,197,66,0.05)';
  ctx.lineWidth = 1;
  for (let y = 44; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
export function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
export function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
