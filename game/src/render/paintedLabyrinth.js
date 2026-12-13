// The painted labyrinth: every picture in THREADLEDGER, drawn procedurally
// on canvas — no image files, no network. A lantern-bearing threadkeeper
// with a red scarf and a spool of gold, six warden silhouettes (sentry,
// hound, ambusher, sentinel, wanderer, stalker) in four tier palettes
// (pale, iron, gilt, obsidian), seven relic icons, the teal exit gate,
// grade seals, medals, realm swatches and a full maze vista carved by the
// game's own generators. Sprites are sized by height and drawn around a
// centre point, so the same art reads at 52 px in a maze cell and at
// 190 px on the title screen.
import { makeRng } from '../core/seededRandom.js';
import { generateMaze, cellIndex } from '../sim/mazeGenerators.js';
import { shortestPath } from '../sim/pathfinding.js';

export const OUTLINE = '#141a38';
function rgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
// Blend two hex colours; t=0 is a, t=1 is b. Realm floors and wall
// highlights are all mixed from the realm's own palette this way.
export function mix(a, b, t) {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b);
  const c = (u, v) => Math.round(u + (v - u) * t);
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
}
function shape(ctx, fill, line = 0) {
  ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = line; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, line = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, 7); shape(ctx, fill, line);
}
function circle(ctx, x, y, r, fill, line = 0) { ellipse(ctx, x, y, r, r, fill, line); }
function poly(ctx, pts, fill, line = 0) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); shape(ctx, fill, line);
}
function stroke(ctx, color, width, pts, close = false) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
  ctx.stroke();
}
function shadow(ctx, x, y, rx) { ellipse(ctx, x, y, rx, rx * 0.26, 'rgba(20,26,56,0.35)'); }

// --- The threadkeeper ------------------------------------------------------
// Teal cloak with gold hem, red scarf streaming behind, cream tunic, spool
// of gold thread in one hand, a lit lantern in the other. dir flips the
// lantern side so she faces her walk.
export function drawHero(ctx, x, y, s, { dir = 1, thread = '#f4c542', now = 0 } = {}) {
  const u = s / 100, f = dir < 0 ? -1 : 1, bob = Math.sin(now / 300) * 1.6 * u;
  const X = (v) => x + v * u * f, Y = (v) => y + v * u + bob;
  shadow(ctx, x, y + 49 * u, 30 * u);
  // Lantern glow first, so the figure stands inside her own light.
  const g = ctx.createRadialGradient(X(38), Y(6), 2, X(38), Y(6), 52 * u);
  g.addColorStop(0, 'rgba(255,220,130,0.85)');
  g.addColorStop(0.45, 'rgba(255,196,64,0.35)');
  g.addColorStop(1, 'rgba(255,196,64,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(X(38), Y(6), 52 * u, 0, 7); ctx.fill();
  // Red scarf streaming behind the shoulders.
  ctx.beginPath();
  ctx.moveTo(X(-6), Y(-24));
  ctx.quadraticCurveTo(X(-44), Y(-30), X(-58), Y(-12));
  ctx.quadraticCurveTo(X(-40), Y(-8), X(-46), Y(4));
  ctx.quadraticCurveTo(X(-24), Y(-2), X(-8), Y(-12));
  ctx.closePath(); shape(ctx, '#d63a2f', 2.6 * u);
  // Cloak: deep teal bell with a lighter shoulder and gold hem.
  ctx.beginPath();
  ctx.moveTo(X(-15), Y(-26));
  ctx.quadraticCurveTo(X(-30), Y(6), X(-27), Y(42));
  ctx.quadraticCurveTo(X(0), Y(48), X(27), Y(42));
  ctx.quadraticCurveTo(X(30), Y(6), X(15), Y(-26));
  ctx.quadraticCurveTo(X(0), Y(-33), X(-15), Y(-26));
  ctx.closePath(); shape(ctx, '#0e7a7d', 3 * u);
  ctx.beginPath();
  ctx.moveTo(X(-15), Y(-26));
  ctx.quadraticCurveTo(X(-30), Y(6), X(-27), Y(42));
  ctx.quadraticCurveTo(X(-14), Y(45), X(-8), Y(44));
  ctx.quadraticCurveTo(X(-14), Y(4), X(-6), Y(-29));
  ctx.closePath(); shape(ctx, '#0a5a63');
  stroke(ctx, '#f4c542', 3.4 * u, [[X(-26), Y(39)], [X(0), Y(45)], [X(26), Y(39)]]);
  // Cream tunic, belt and satchel.
  poly(ctx, [[X(-11), Y(-24)], [X(11), Y(-24)], [X(8), Y(30)], [X(-8), Y(30)]], '#f7ead1', 2.4 * u);
  poly(ctx, [[X(-10), Y(6)], [X(10), Y(6)], [X(10), Y(14)], [X(-10), Y(14)]], '#7c4a1e', 2 * u);
  ctx.fillStyle = '#f4c542'; ctx.fillRect(X(-4) - (f < 0 ? 8 * u : 0), Y(7.5), 8 * u, 5 * u);
  poly(ctx, [[X(-24), Y(12)], [X(-8), Y(12)], [X(-9), Y(28)], [X(-23), Y(28)]], '#a16207', 2.2 * u);
  stroke(ctx, '#f4c542', 2.4 * u, [[X(-23), Y(18)], [X(-9), Y(18)]]);
  // Boots below the hem.
  ellipse(ctx, X(-11), Y(47), 8 * u, 4.5 * u, '#4a2c12', 2 * u);
  ellipse(ctx, X(13), Y(47), 8 * u, 4.5 * u, '#4a2c12', 2 * u);
  // Head: dark bob, gold circlet, determined eyes looking down the corridor.
  circle(ctx, X(0), Y(-38), 15 * u, '#2b1d3a', 2.6 * u);
  circle(ctx, X(2), Y(-36), 11.5 * u, '#f2c49b');
  ctx.beginPath();
  ctx.arc(X(0), Y(-39), 14.5 * u, Math.PI * 0.95, Math.PI * 2.02);
  ctx.quadraticCurveTo(X(4), Y(-44), X(-2), Y(-41));
  ctx.quadraticCurveTo(X(-10), Y(-46), X(-14), Y(-40));
  ctx.closePath(); shape(ctx, '#2b1d3a');
  stroke(ctx, '#f4c542', 3 * u, [[X(-12), Y(-45)], [X(0), Y(-49)], [X(13), Y(-45)]]);
  circle(ctx, X(0), Y(-47), 3.4 * u, '#2dd4bf', 1.6 * u);
  circle(ctx, X(6), Y(-36), 2.2 * u, '#141a38');
  circle(ctx, X(-3), Y(-36), 2.2 * u, '#141a38');
  stroke(ctx, '#8a4b2a', 1.8 * u, [[X(0), Y(-29)], [X(5), Y(-29)]]);
  ellipse(ctx, X(10), Y(-31), 3.4 * u, 2.2 * u, 'rgba(230,110,90,0.55)');
  // Scarf knot at the throat.
  ellipse(ctx, X(0), Y(-23), 12 * u, 6 * u, '#e2483a', 2.4 * u);
  poly(ctx, [[X(4), Y(-20)], [X(12), Y(-18)], [X(10), Y(-4)], [X(3), Y(-7)]], '#d63a2f', 2 * u);
  // Lantern arm, raised: brass cage, white-hot core.
  stroke(ctx, '#0a5a63', 9 * u, [[X(13), Y(-18)], [X(28), Y(-10)], [X(36), Y(-14)]]);
  circle(ctx, X(36), Y(-14), 4.5 * u, '#f2c49b', 1.8 * u);
  stroke(ctx, '#7c4a1e', 2.4 * u, [[X(36), Y(-14)], [X(38), Y(-6)]]);
  poly(ctx, [[X(29), Y(-6)], [X(47), Y(-6)], [X(44), Y(16)], [X(32), Y(16)]], '#ffe9a8', 2.6 * u);
  circle(ctx, X(38), Y(5), 6.5 * u, '#fff7dd');
  circle(ctx, X(38), Y(5), 3.4 * u, '#ffb703');
  poly(ctx, [[X(27), Y(-6)], [X(49), Y(-6)], [X(43), Y(-12)], [X(33), Y(-12)]], '#b45309', 2.2 * u);
  stroke(ctx, '#b45309', 2 * u, [[X(38), Y(-6)], [X(38), Y(16)]]);
  // Spool arm low, gold thread unspooling to the floor behind her.
  stroke(ctx, '#0a5a63', 9 * u, [[X(-13), Y(-16)], [X(-26), Y(-4)], [X(-30), Y(6)]]);
  ctx.strokeStyle = thread; ctx.lineWidth = 3 * u; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(-30), Y(10));
  ctx.quadraticCurveTo(X(-52), Y(26), X(-44), Y(44));
  ctx.quadraticCurveTo(X(-38), Y(52), X(-58), Y(50));
  ctx.stroke();
  drawRelic(ctx, X(-30), Y(6), 22 * u, 'SPOOL', { badge: false });
}

// --- Relic icons -----------------------------------------------------------
// One painted icon per relic kind, on a cream-and-gold badge by default so
// it pops off any realm floor.
export function drawRelic(ctx, x, y, s, kind, { badge = true } = {}) {
  const u = s / 100;
  if (badge) {
    shadow(ctx, x, y + 46 * u, 34 * u);
    circle(ctx, x, y, 48 * u, '#f7ead1', 5 * u);
    ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.arc(x, y, 42 * u, 0, 7); ctx.stroke();
  }
  const X = (v) => x + v * u, Y = (v) => y + v * u;
  if (kind === 'KEY') {
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 11 * u;
    ctx.beginPath(); ctx.arc(X(-16), Y(-14), 17 * u, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.arc(X(-16), Y(-14), 17 * u, 0, 7); ctx.stroke();
    stroke(ctx, '#b45309', 12 * u, [[X(-4), Y(-2)], [X(30), Y(32)]]);
    stroke(ctx, '#f4c542', 7 * u, [[X(-4), Y(-2)], [X(30), Y(32)]]);
    stroke(ctx, '#b45309', 9 * u, [[X(18), Y(20)], [X(32), Y(8)]]);
    stroke(ctx, '#b45309', 9 * u, [[X(28), Y(30)], [X(40), Y(20)]]);
    circle(ctx, X(-16), Y(-14), 6 * u, '#2dd4bf', 3 * u);
  } else if (kind === 'SPOOL') {
    poly(ctx, [[X(-24), Y(-30)], [X(24), Y(-30)], [X(24), Y(30)], [X(-24), Y(30)]], '#f4c542', 4 * u);
    for (let i = -2; i <= 2; i++) stroke(ctx, '#b45309', 4 * u, [[X(-24), Y(i * 11)], [X(24), Y(i * 11 - 5)]]);
    poly(ctx, [[X(-32), Y(-42)], [X(32), Y(-42)], [X(32), Y(-29)], [X(-32), Y(-29)]], '#a16207', 4 * u);
    poly(ctx, [[X(-32), Y(29)], [X(32), Y(29)], [X(32), Y(42)], [X(-32), Y(42)]], '#a16207', 4 * u);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4.5 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(24), Y(18));
    ctx.quadraticCurveTo(X(46), Y(26), X(40), Y(44)); ctx.stroke();
  } else if (kind === 'LAMP') {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 46 * u);
    g.addColorStop(0, 'rgba(255,224,140,0.95)'); g.addColorStop(1, 'rgba(255,196,64,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 46 * u, 0, 7); ctx.fill();
    poly(ctx, [[X(-20), Y(-16)], [X(20), Y(-16)], [X(15), Y(34)], [X(-15), Y(34)]], '#ffe9a8', 4.5 * u);
    ellipse(ctx, x, Y(8), 8 * u, 15 * u, '#ffb703');
    ellipse(ctx, x, Y(12), 4 * u, 8 * u, '#fff7dd');
    poly(ctx, [[X(-26), Y(-16)], [X(26), Y(-16)], [X(12), Y(-30)], [X(-12), Y(-30)]], '#0e7a7d', 4 * u);
    ctx.strokeStyle = '#7c4a1e'; ctx.lineWidth = 4.5 * u;
    ctx.beginPath(); ctx.arc(x, Y(-32), 11 * u, Math.PI, 0); ctx.stroke();
    poly(ctx, [[X(-18), Y(34)], [X(18), Y(34)], [X(18), Y(42)], [X(-18), Y(42)]], '#0e7a7d', 3.5 * u);
  } else if (kind === 'SIGIL') {
    circle(ctx, x, y, 34 * u, '#3b2a6e', 4.5 * u);
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.arc(x, y, 27 * u, 0, 7); ctx.stroke();
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 10 : 24;
      star.push([X(Math.cos(a) * r), Y(Math.sin(a) * r)]);
    }
    poly(ctx, star, '#f4c542', 3 * u);
    circle(ctx, x, y, 6 * u, '#2dd4bf', 2.5 * u);
  } else if (kind === 'TIME') {
    poly(ctx, [[X(-26), Y(-42)], [X(26), Y(-42)], [X(26), Y(-33)], [X(-26), Y(-33)]], '#7c4a1e', 3.5 * u);
    poly(ctx, [[X(-26), Y(33)], [X(26), Y(33)], [X(26), Y(42)], [X(-26), Y(42)]], '#7c4a1e', 3.5 * u);
    ctx.beginPath();
    ctx.moveTo(X(-19), Y(-33)); ctx.quadraticCurveTo(X(-19), Y(-6), X(-4), Y(0));
    ctx.quadraticCurveTo(X(-19), Y(8), X(-19), Y(33)); ctx.lineTo(X(19), Y(33));
    ctx.quadraticCurveTo(X(19), Y(8), X(4), Y(0));
    ctx.quadraticCurveTo(X(19), Y(-6), X(19), Y(-33)); ctx.closePath();
    shape(ctx, '#cdeffd', 4 * u);
    poly(ctx, [[X(-15), Y(-30)], [X(15), Y(-30)], [X(3), Y(-4)], [X(-3), Y(-4)]], '#f4c542');
    poly(ctx, [[X(-15), Y(31)], [X(15), Y(31)], [X(0), Y(14)]], '#f4c542');
    stroke(ctx, '#d97706', 3.5 * u, [[x, Y(-2)], [x, Y(16)]]);
  } else if (kind === 'LIFE') {
    ctx.beginPath();
    ctx.moveTo(x, Y(36));
    ctx.bezierCurveTo(X(-46), Y(6), X(-34), Y(-34), X(-13), Y(-34));
    ctx.bezierCurveTo(X(-4), Y(-34), x, Y(-26), x, Y(-20));
    ctx.bezierCurveTo(x, Y(-26), X(4), Y(-34), X(13), Y(-34));
    ctx.bezierCurveTo(X(34), Y(-34), X(46), Y(6), x, Y(36));
    shape(ctx, '#e2483a', 4.5 * u);
    ellipse(ctx, X(-15), Y(-16), 8 * u, 5 * u, 'rgba(255,255,255,0.65)');
    stroke(ctx, '#f4c542', 4.5 * u, [[X(-18), Y(8)], [X(-6), Y(2)], [X(4), Y(12)], [X(18), Y(4)]]);
  } else { // ROSE — the compass rose
    circle(ctx, x, y, 36 * u, '#0e4a5a', 4.5 * u);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, long = i % 2 === 0;
      const r = long ? 33 : 20, wdt = long ? 8 : 6;
      poly(ctx, [
        [X(Math.cos(a) * r), Y(Math.sin(a) * r)],
        [X(Math.cos(a + Math.PI / 2) * wdt), Y(Math.sin(a + Math.PI / 2) * wdt)],
        [X(Math.cos(a - Math.PI / 2) * wdt), Y(Math.sin(a - Math.PI / 2) * wdt)],
      ], long ? '#f4c542' : '#5eead4', 2.5 * u);
    }
    circle(ctx, x, y, 9 * u, '#e2483a', 3 * u);
    circle(ctx, x, y, 3.5 * u, '#f7ead1');
  }
}

// --- The twenty-four wardens -----------------------------------------------
// Six brains, six silhouettes a player learns to fear on sight: the Sentry
// behind his shield, the Hound on four legs, the fox-masked Ambusher, the
// tower-helmed Sentinel, the moth-winged Wanderer and the Stalker with
// scissor hands. Tier recolours the whole figure.
export const TIER_PAINT = {
  Pale:     { body: '#aebdf0', dark: '#4a558f', accent: '#8fd0ff', eye: '#ff5252', cloth: '#dbe4ff' },
  Iron:     { body: '#71809c', dark: '#2b3550', accent: '#f87171', eye: '#ff3838', cloth: '#44506e' },
  Gilt:     { body: '#d98a1f', dark: '#6e3a08', accent: '#fde68a', eye: '#ff2d2d', cloth: '#8c2b2b' },
  Obsidian: { body: '#3d3468', dark: '#171130', accent: '#c084fc', eye: '#ff4dd2', cloth: '#241a4a' },
};
function eyes(ctx, X, Y, u, color, dx = 7, dy = -34, r = 3.2) {
  circle(ctx, X(-dx), Y(dy), r * u, color);
  circle(ctx, X(dx), Y(dy), r * u, color);
  circle(ctx, X(-dx), Y(dy), r * 0.42 * u, '#ffffff');
  circle(ctx, X(dx), Y(dy), r * 0.42 * u, '#ffffff');
}
export function drawWarden(ctx, x, y, s, brain, tier = 'Iron', now = 0) {
  const p = TIER_PAINT[tier] ?? TIER_PAINT.Iron;
  const u = s / 100, sway = Math.sin(now / 420 + x * 0.05) * 1.4 * u;
  const X = (v) => x + v * u + sway, Y = (v) => y + v * u;
  shadow(ctx, x, y + 49 * u, 30 * u);
  if (brain === 'chase') { // HOUND — four legs, ears back, collar of bells
    stroke(ctx, p.dark, 8 * u, [[X(-30), Y(-2)], [X(-48), Y(-22)], [X(-42), Y(-38)]]);
    for (const lx of [-26, -12, 16, 28]) {
      stroke(ctx, p.dark, 9 * u, [[X(lx), Y(16)], [X(lx + (lx < 0 ? -4 : 5)), Y(44)]]);
      ellipse(ctx, X(lx + (lx < 0 ? -4 : 7)), Y(46), 7 * u, 4 * u, p.dark);
    }
    ctx.beginPath();
    ctx.moveTo(X(-36), Y(8));
    ctx.quadraticCurveTo(X(-38), Y(-18), X(-8), Y(-20));
    ctx.quadraticCurveTo(X(24), Y(-22), X(34), Y(-6));
    ctx.quadraticCurveTo(X(36), Y(16), X(8), Y(20));
    ctx.quadraticCurveTo(X(-24), Y(22), X(-36), Y(8));
    ctx.closePath(); shape(ctx, p.body, 3 * u);
    poly(ctx, [[X(-30), Y(-14)], [X(-6), Y(-20)], [X(-12), Y(2)], [X(-32), Y(4)]], p.cloth);
    // Head thrust forward, jaws open around white fangs.
    poly(ctx, [[X(24), Y(-34)], [X(14), Y(-52)], [X(34), Y(-46)]], p.dark, 2.4 * u);
    poly(ctx, [[X(36), Y(-36)], [X(34), Y(-56)], [X(48), Y(-42)]], p.dark, 2.4 * u);
    circle(ctx, X(34), Y(-24), 17 * u, p.body, 3 * u);
    poly(ctx, [[X(42), Y(-30)], [X(66), Y(-20)], [X(64), Y(-12)], [X(42), Y(-14)]], p.body, 2.6 * u);
    poly(ctx, [[X(42), Y(-8)], [X(60), Y(-6)], [X(44), Y(2)]], '#7f1d1d', 2.2 * u);
    for (const tx of [48, 56, 63]) poly(ctx, [[X(tx), Y(-13)], [X(tx + 4), Y(-13)], [X(tx + 2), Y(-5)]], '#ffffff');
    circle(ctx, X(65), Y(-18), 5 * u, '#141a38');
    circle(ctx, X(38), Y(-28), 4.2 * u, p.eye);
    circle(ctx, X(38), Y(-28), 1.8 * u, '#ffffff');
    stroke(ctx, '#d63a2f', 7 * u, [[X(18), Y(-34)], [X(24), Y(-8)]]);
    circle(ctx, X(24), Y(-2), 6 * u, '#f4c542', 2.2 * u);
    return;
  }
  if (brain === 'wander') { // WANDERER — a moth-ghost, drifting
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(X(side * 6), Y(-16));
      ctx.quadraticCurveTo(X(side * 52), Y(-52), X(side * 56), Y(-14));
      ctx.quadraticCurveTo(X(side * 54), Y(12), X(side * 30), Y(8));
      ctx.quadraticCurveTo(X(side * 48), Y(30), X(side * 30), Y(38));
      ctx.quadraticCurveTo(X(side * 12), Y(34), X(side * 6), Y(16));
      ctx.closePath(); shape(ctx, p.accent, 2.8 * u);
      circle(ctx, X(side * 38), Y(-18), 8 * u, p.dark);
      circle(ctx, X(side * 38), Y(-18), 4 * u, '#f4c542');
      circle(ctx, X(side * 26), Y(20), 5 * u, p.dark);
    }
    ctx.beginPath();
    ctx.moveTo(X(-14), Y(-30));
    ctx.quadraticCurveTo(X(-20), Y(10), X(-12), Y(44));
    ctx.lineTo(X(-4), Y(34)); ctx.lineTo(X(2), Y(46)); ctx.lineTo(X(8), Y(34)); ctx.lineTo(X(14), Y(44));
    ctx.quadraticCurveTo(X(20), Y(10), X(14), Y(-30));
    ctx.quadraticCurveTo(X(0), Y(-40), X(-14), Y(-30));
    ctx.closePath(); shape(ctx, p.cloth, 3 * u);
    circle(ctx, X(0), Y(-34), 15 * u, p.body, 2.8 * u);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = p.dark; ctx.lineWidth = 3 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(X(side * 6), Y(-46));
      ctx.quadraticCurveTo(X(side * 20), Y(-62), X(side * 30), Y(-56)); ctx.stroke();
      circle(ctx, X(side * 31), Y(-55), 4.5 * u, '#f4c542', 1.8 * u);
    }
    eyes(ctx, X, Y, u, p.eye, 7, -35, 4.4);
    ellipse(ctx, X(0), Y(-24), 4 * u, 6 * u, p.dark);
    circle(ctx, X(0), Y(2), 7 * u, '#f4c542', 2.2 * u);
    return;
  }
  if (brain === 'stalk') { // STALKER — too tall, scissor hands, pale mask
    ctx.beginPath();
    ctx.moveTo(X(-13), Y(-34));
    ctx.quadraticCurveTo(X(-20), Y(8), X(-16), Y(48));
    ctx.lineTo(X(-6), Y(40)); ctx.lineTo(X(0), Y(50)); ctx.lineTo(X(7), Y(40)); ctx.lineTo(X(16), Y(48));
    ctx.quadraticCurveTo(X(20), Y(8), X(13), Y(-34));
    ctx.quadraticCurveTo(X(0), Y(-42), X(-13), Y(-34));
    ctx.closePath(); shape(ctx, p.dark, 3 * u);
    poly(ctx, [[X(-6), Y(-30)], [X(6), Y(-30)], [X(9), Y(42)], [X(-9), Y(42)]], p.cloth);
    stroke(ctx, p.accent, 3 * u, [[X(0), Y(-28)], [X(0), Y(40)]]);
    // Arms longer than arms should be, ending in shears.
    for (const side of [-1, 1]) {
      stroke(ctx, p.dark, 8 * u, [[X(side * 12), Y(-26)], [X(side * 34), Y(-2)], [X(side * 38), Y(24)]]);
      const hx = X(side * 38), hy = Y(26);
      poly(ctx, [[hx, hy], [hx + side * 20 * u, hy + 16 * u], [hx + side * 6 * u, hy + 20 * u]], '#dbe4ff', 2.2 * u);
      poly(ctx, [[hx, hy], [hx + side * 4 * u, hy + 24 * u], [hx - side * 6 * u, hy + 18 * u]], '#aebdf0', 2.2 * u);
      circle(ctx, hx, hy, 4 * u, '#f4c542', 1.8 * u);
    }
    ellipse(ctx, X(0), Y(-42), 12 * u, 17 * u, '#f2ecdc', 2.8 * u);
    poly(ctx, [[X(-12), Y(-52)], [X(0), Y(-66)], [X(12), Y(-52)], [X(6), Y(-46)], [X(-6), Y(-46)]], p.dark, 2.4 * u);
    eyes(ctx, X, Y, u, p.eye, 6, -45, 3.6);
    stroke(ctx, '#141a38', 2.6 * u, [[X(-5), Y(-30)], [X(5), Y(-30)]]);
    for (let i = -1; i <= 1; i++) stroke(ctx, '#141a38', 1.8 * u, [[X(i * 4), Y(-33)], [X(i * 4), Y(-27)]]);
    return;
  }
  if (brain === 'ambush') { // AMBUSHER — fox mask, crouched, twin hooks
    ctx.beginPath();
    ctx.moveTo(X(-8), Y(-18));
    ctx.quadraticCurveTo(X(-38), Y(-6), X(-34), Y(30));
    ctx.quadraticCurveTo(X(-30), Y(46), X(-8), Y(44));
    ctx.quadraticCurveTo(X(20), Y(48), X(28), Y(30));
    ctx.quadraticCurveTo(X(30), Y(2), X(12), Y(-16));
    ctx.closePath(); shape(ctx, p.cloth, 3 * u);
    // Tail with a white tip, curled round the feet.
    ctx.beginPath();
    ctx.moveTo(X(-24), Y(34));
    ctx.quadraticCurveTo(X(-58), Y(40), X(-54), Y(12));
    ctx.quadraticCurveTo(X(-40), Y(18), X(-28), Y(20));
    ctx.closePath(); shape(ctx, '#d97706', 2.6 * u);
    circle(ctx, X(-52), Y(14), 8 * u, '#f7ead1', 2.2 * u);
    for (const side of [-1, 1]) {
      stroke(ctx, p.dark, 8 * u, [[X(side * 14), Y(-6)], [X(side * 34), Y(8)], [X(side * 40), Y(22)]]);
      ctx.strokeStyle = '#dbe4ff'; ctx.lineWidth = 4.5 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(X(side * 40), Y(22));
      ctx.quadraticCurveTo(X(side * 56), Y(18), X(side * 52), Y(2)); ctx.stroke();
    }
    // Fox mask: tall ears, pointed muzzle.
    poly(ctx, [[X(-16), Y(-38)], [X(-22), Y(-68)], [X(-2), Y(-50)]], '#d97706', 2.6 * u);
    poly(ctx, [[X(16), Y(-38)], [X(22), Y(-68)], [X(2), Y(-50)]], '#d97706', 2.6 * u);
    poly(ctx, [[X(-15), Y(-44)], [X(-17), Y(-60)], [X(-7), Y(-48)]], '#7f1d1d');
    poly(ctx, [[X(15), Y(-44)], [X(17), Y(-60)], [X(7), Y(-48)]], '#7f1d1d');
    ctx.beginPath();
    ctx.moveTo(X(-17), Y(-44));
    ctx.quadraticCurveTo(X(-19), Y(-18), X(0), Y(-8));
    ctx.quadraticCurveTo(X(19), Y(-18), X(17), Y(-44));
    ctx.quadraticCurveTo(X(0), Y(-54), X(-17), Y(-44));
    ctx.closePath(); shape(ctx, '#e88a24', 2.8 * u);
    poly(ctx, [[X(-10), Y(-20)], [X(10), Y(-20)], [X(0), Y(-7)]], '#f7ead1');
    circle(ctx, X(0), Y(-12), 4 * u, '#141a38');
    eyes(ctx, X, Y, u, p.eye, 8, -34, 3.8);
    stroke(ctx, '#f4c542', 4 * u, [[X(-14), Y(16)], [X(14), Y(16)]]);
    return;
  }
  // Armoured pair: SENTRY (patrol) and SENTINEL (guard).
  const guard = brain === 'guard';
  // Spear / halberd held upright.
  stroke(ctx, '#7c4a1e', 5 * u, [[X(38), Y(48)], [X(38), Y(-52)]]);
  if (guard) {
    poly(ctx, [[X(38), Y(-58)], [X(60), Y(-48)], [X(58), Y(-28)], [X(38), Y(-36)]], '#dbe4ff', 2.6 * u);
    poly(ctx, [[X(38), Y(-70)], [X(44), Y(-54)], [X(32), Y(-54)]], '#f4c542', 2.2 * u);
  } else {
    poly(ctx, [[X(38), Y(-74)], [X(47), Y(-50)], [X(29), Y(-50)]], '#dbe4ff', 2.6 * u);
    poly(ctx, [[X(38), Y(-50)], [X(58), Y(-42)], [X(38), Y(-32)]], '#d63a2f', 2.2 * u);
  }
  // Cloak skirt and cuirass.
  poly(ctx, [[X(-18), Y(8)], [X(18), Y(8)], [X(24), Y(48)], [X(-24), Y(48)]], p.cloth, 2.8 * u);
  ctx.beginPath();
  ctx.moveTo(X(-20), Y(-24));
  ctx.quadraticCurveTo(X(-24), Y(4), X(-15), Y(16));
  ctx.lineTo(X(15), Y(16));
  ctx.quadraticCurveTo(X(24), Y(4), X(20), Y(-24));
  ctx.quadraticCurveTo(X(0), Y(-32), X(-20), Y(-24));
  ctx.closePath(); shape(ctx, p.body, 3 * u);
  stroke(ctx, p.accent, 3.4 * u, [[X(-16), Y(-6)], [X(16), Y(-6)]]);
  stroke(ctx, p.dark, 3 * u, [[X(0), Y(-26)], [X(0), Y(14)]]);
  circle(ctx, X(-22), Y(-22), 10 * u, p.body, 2.6 * u);
  circle(ctx, X(22), Y(-22), 10 * u, p.body, 2.6 * u);
  stroke(ctx, p.dark, 9 * u, [[X(22), Y(-18)], [X(36), Y(-4)]]);
  if (guard) {
    // Tower helm with battlements and a keyhole breastplate.
    poly(ctx, [[X(-15), Y(-28)], [X(15), Y(-28)], [X(15), Y(-58)], [X(-15), Y(-58)]], p.body, 3 * u);
    for (const bx of [-15, -5, 5]) poly(ctx, [[X(bx), Y(-58)], [X(bx + 8), Y(-58)], [X(bx + 8), Y(-68)], [X(bx), Y(-68)]], p.body, 2.4 * u);
    poly(ctx, [[X(-11), Y(-46)], [X(11), Y(-46)], [X(11), Y(-34)], [X(-11), Y(-34)]], '#141a38');
    eyes(ctx, X, Y, u, p.eye, 6.5, -40, 3.6);
    circle(ctx, X(0), Y(0), 8 * u, '#141a38', 2.4 * u);
    poly(ctx, [[X(-4), Y(2)], [X(4), Y(2)], [X(6), Y(14)], [X(-6), Y(14)]], '#141a38');
    circle(ctx, X(0), Y(-54), 4.5 * u, '#f4c542', 1.8 * u);
    stroke(ctx, p.dark, 9 * u, [[X(-22), Y(-18)], [X(-34), Y(8)]]);
    drawRelic(ctx, X(-36), Y(18), 30 * u, 'KEY', { badge: false });
  } else {
    // Plumed helm and the great ledger shield.
    circle(ctx, X(0), Y(-36), 14 * u, p.body, 2.8 * u);
    poly(ctx, [[X(-10), Y(-42)], [X(10), Y(-42)], [X(10), Y(-30)], [X(-10), Y(-30)]], '#141a38');
    eyes(ctx, X, Y, u, p.eye, 6, -36, 3.4);
    ctx.beginPath();
    ctx.moveTo(X(-2), Y(-50));
    ctx.quadraticCurveTo(X(-30), Y(-72), X(-40), Y(-48));
    ctx.quadraticCurveTo(X(-22), Y(-46), X(-8), Y(-40));
    ctx.closePath(); shape(ctx, '#d63a2f', 2.4 * u);
    ctx.beginPath();
    ctx.moveTo(X(-46), Y(-18));
    ctx.lineTo(X(-12), Y(-18));
    ctx.quadraticCurveTo(X(-10), Y(18), X(-29), Y(38));
    ctx.quadraticCurveTo(X(-48), Y(18), X(-46), Y(-18));
    ctx.closePath(); shape(ctx, p.dark, 3 * u);
    ctx.beginPath();
    ctx.moveTo(X(-41), Y(-13));
    ctx.lineTo(X(-17), Y(-13));
    ctx.quadraticCurveTo(X(-16), Y(15), X(-29), Y(31));
    ctx.quadraticCurveTo(X(-42), Y(15), X(-41), Y(-13));
    ctx.closePath(); shape(ctx, p.cloth);
    stroke(ctx, '#f4c542', 3.4 * u, [[X(-29), Y(-12)], [X(-29), Y(28)]]);
    circle(ctx, X(-29), Y(2), 8 * u, '#f4c542', 2.2 * u);
    circle(ctx, X(-29), Y(2), 3.6 * u, '#d63a2f');
  }
}

// --- Gates, seals and medals -----------------------------------------------
export function drawExitGate(ctx, x, y, s, now = 0) {
  const u = s / 100, X = (v) => x + v * u, Y = (v) => y + v * u;
  const pulse = 0.8 + 0.2 * Math.sin(now / 280);
  const g = ctx.createRadialGradient(x, y, 2, x, y, 72 * u);
  g.addColorStop(0, `rgba(94,234,212,${0.75 * pulse})`);
  g.addColorStop(1, 'rgba(94,234,212,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 72 * u, 0, 7); ctx.fill();
  shadow(ctx, x, Y(50), 42 * u);
  // Glowing teal doorway inside a stone arch with gold keystone.
  ctx.beginPath();
  ctx.moveTo(X(-24), Y(48)); ctx.lineTo(X(-24), Y(-8));
  ctx.quadraticCurveTo(X(-24), Y(-38), X(0), Y(-38));
  ctx.quadraticCurveTo(X(24), Y(-38), X(24), Y(-8));
  ctx.lineTo(X(24), Y(48)); ctx.closePath();
  const door = ctx.createLinearGradient(x, Y(-38), x, Y(48));
  door.addColorStop(0, '#a7f3ea'); door.addColorStop(0.55, '#14b8a6'); door.addColorStop(1, '#0e5a63');
  shape(ctx, door, 3 * u);
  for (const [sx, sy, sr] of [[-12, -18, 3], [8, -26, 2.4], [13, 2, 3], [-6, 12, 2.2], [2, -6, 1.8]])
    circle(ctx, X(sx), Y(sy), sr * u, '#ffffff');
  for (const side of [-1, 1]) {
    poly(ctx, [[X(side * 24), Y(48)], [X(side * 40), Y(48)], [X(side * 38), Y(-16)], [X(side * 25), Y(-20)]], '#5b6b9e', 3 * u);
    poly(ctx, [[X(side * 22), Y(48)], [X(side * 43), Y(48)], [X(side * 43), Y(38)], [X(side * 22), Y(38)]], '#3d4a7a', 2.4 * u);
    stroke(ctx, '#8fd0ff', 2.6 * u, [[X(side * 30), Y(-12)], [X(side * 30), Y(34)]]);
    circle(ctx, X(side * 32), Y(-24), 8 * u, '#f4c542', 2.4 * u);
    ellipse(ctx, X(side * 32), Y(-24), 3.4 * u, 5.5 * u, '#ffb703');
  }
  ctx.strokeStyle = '#5b6b9e'; ctx.lineWidth = 13 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, Y(-8), 31 * u, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 4 * u;
  ctx.beginPath(); ctx.arc(x, Y(-11), 33 * u, Math.PI, 0); ctx.stroke();
  poly(ctx, [[X(-8), Y(-52)], [X(8), Y(-52)], [X(6), Y(-32)], [X(-6), Y(-32)]], '#f4c542', 2.6 * u);
  circle(ctx, x, Y(-42), 4.5 * u, '#d63a2f', 1.8 * u);
  poly(ctx, [[X(-34), Y(48)], [X(34), Y(48)], [X(44), Y(57)], [X(-44), Y(57)]], '#3d4a7a', 2.4 * u);
}
export function drawSealedGate(ctx, x, y, s, open) {
  const u = s / 100, X = (v) => x + v * u, Y = (v) => y + v * u;
  shadow(ctx, x, Y(48), 36 * u);
  if (open) { // just the stone posts and lintel the key left behind
    for (const side of [-1, 1])
      poly(ctx, [[X(side * 38), Y(48)], [X(side * 38), Y(-34)], [X(side * 24), Y(-34)], [X(side * 24), Y(48)]], '#5b6b9e', 3 * u);
    poly(ctx, [[X(-40), Y(-34)], [X(40), Y(-34)], [X(40), Y(-22)], [X(-40), Y(-22)]], '#44506e', 2.6 * u);
    circle(ctx, x, Y(-28), 7 * u, '#f4c542', 2.2 * u);
    return;
  }
  poly(ctx, [[X(-38), Y(48)], [X(-38), Y(-34)], [X(38), Y(-34)], [X(38), Y(48)]], '#44506e', 3 * u);
  poly(ctx, [[X(-30), Y(48)], [X(-30), Y(-26)], [X(30), Y(-26)], [X(30), Y(48)]], '#232c52');
  if (!open) {
    for (const bx of [-22, -11, 0, 11, 22]) stroke(ctx, '#dbe4ff', 6 * u, [[X(bx), Y(-26)], [X(bx), Y(48)]]);
    stroke(ctx, '#dbe4ff', 6 * u, [[X(-30), Y(8)], [X(30), Y(8)]]);
    circle(ctx, x, Y(8), 15 * u, '#f4c542', 3 * u);
    circle(ctx, x, Y(4), 5.5 * u, '#141a38');
    poly(ctx, [[X(-3.5), Y(6)], [X(3.5), Y(6)], [X(5), Y(17)], [X(-5), Y(17)]], '#141a38');
  }
  for (const bx of [-30, -10, 10, 30]) poly(ctx, [[X(bx - 6), Y(-34)], [X(bx + 6), Y(-34)], [X(bx), Y(-48)]], '#5b6b9e', 2.2 * u);
}
export function drawGradeSeal(ctx, x, y, s, grade) {
  const u = s / 100, X = (v) => x + v * u, Y = (v) => y + v * u;
  // Ribbons first, then a scalloped gold seal stamped with the grade.
  poly(ctx, [[X(-30), Y(22)], [X(-8), Y(34)], [X(-14), Y(72)], [X(-26), Y(60)], [X(-40), Y(70)]], '#0e7a7d', 2.6 * u);
  poly(ctx, [[X(30), Y(22)], [X(8), Y(34)], [X(14), Y(72)], [X(26), Y(60)], [X(40), Y(70)]], '#d63a2f', 2.6 * u);
  const scallop = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18, r = i % 2 ? 43 : 49;
    scallop.push([X(Math.cos(a) * r), Y(Math.sin(a) * r)]);
  }
  poly(ctx, scallop, '#d97706', 3 * u);
  circle(ctx, x, y, 41 * u, '#f4c542', 2.6 * u);
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.6 * u;
  ctx.beginPath(); ctx.arc(x, y, 34 * u, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(ctx, X(Math.cos(a) * 37.5), Y(Math.sin(a) * 37.5), 1.9 * u, '#b45309');
  }
  ctx.fillStyle = '#5b2108';
  ctx.font = `700 ${62 * u}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(grade, x, y + 3 * u);
}
export function drawMedal(ctx, x, y, s, earned) {
  const u = s / 100;
  poly(ctx, [[x - 16 * u, y - 6 * u], [x - 2 * u, y], [x - 8 * u, y - 46 * u], [x - 24 * u, y - 46 * u]], earned ? '#d63a2f' : '#4a558f');
  poly(ctx, [[x + 16 * u, y - 6 * u], [x + 2 * u, y], [x + 8 * u, y - 46 * u], [x + 24 * u, y - 46 * u]], earned ? '#0e7a7d' : '#39436e');
  circle(ctx, x, y + 12 * u, 34 * u, earned ? '#f4c542' : '#5b6b9e', 4 * u);
  const star = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 11 : 24) * u;
    star.push([x + Math.cos(a) * r, y + 12 * u + Math.sin(a) * r]);
  }
  poly(ctx, star, earned ? '#fff3b0' : '#39436e', 2.5 * u);
}

// --- Maze stonework --------------------------------------------------------
// Walls in three passes — cast shadow, saturated realm stone, sunlit top
// edge — so a corridor reads as built, not as lines on black. `state(x,y)`
// returns 0 hidden, 1 explored, 2 in lantern light.
export function drawMazeWalls(ctx, maze, ox, oy, cell, realm, state, width = null) {
  const wdt = width ?? Math.max(4, cell * 0.3);
  const segments = { 1: [], 2: [] };
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++) {
    const st = state(x, y);
    if (!st) continue;
    const walls = maze.walls[cellIndex(maze, x, y)];
    const x0 = ox + x * cell, y0 = oy + y * cell;
    if (walls & 1) segments[st].push([x0, y0, x0 + cell, y0]);
    if (walls & 8) segments[st].push([x0, y0, x0, y0 + cell]);
    if (y === maze.h - 1 && walls & 4) segments[st].push([x0, y0 + cell, x0 + cell, y0 + cell]);
    if (x === maze.w - 1 && walls & 2) segments[st].push([x0 + cell, y0, x0 + cell, y0 + cell]);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pass = (segs, color, lw, dx = 0, dy = 0) => {
    if (!segs.length) return;
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath();
    for (const [a, b, c, d] of segs) { ctx.moveTo(a + dx, b + dy); ctx.lineTo(c + dx, d + dy); }
    ctx.stroke();
  };
  for (const st of [1, 2]) {
    const segs = segments[st], lit = st === 2;
    pass(segs, 'rgba(20,26,56,0.42)', wdt, wdt * 0.22, wdt * 0.34);
    pass(segs, lit ? realm.wall : mix(realm.wall, '#8a93b8', 0.22), wdt);
    pass(segs, lit ? mix(realm.accent, '#ffffff', 0.35) : 'rgba(190,200,235,0.7)', Math.max(1.4, wdt * 0.2), 0, -wdt * 0.34);
  }
}
export function drawThread(ctx, pts, color, width) {
  if (pts.length < 2) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pass = (c, w) => {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  ctx.save();
  ctx.shadowColor = 'rgba(255,183,3,0.85)'; ctx.shadowBlur = width * 1.6;
  pass('#8a4b08', width * 1.9);
  ctx.restore();
  pass(color, width * 1.25);
  pass('#fff3b0', width * 0.45);
}

// A realm in miniature for the codex: its own algorithm, floor and stone.
const swatchCache = new Map();
export function drawRealmSwatch(ctx, x, y, w, h, realm, index) {
  if (!swatchCache.has(index))
    swatchCache.set(index, generateMaze(realm.algo, 7, 5, makeRng(`swatch-${index}`), 1));
  const maze = swatchCache.get(index), cell = Math.min(w / maze.w, h / maze.h);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.clip();
  ctx.fillStyle = mix('#f7ead1', realm.accent, 0.22); ctx.fillRect(x, y, w, h);
  ctx.fillStyle = mix('#f7ead1', realm.accent, 0.42);
  for (let cy = 0; cy < maze.h; cy++) for (let cx = 0; cx < maze.w; cx++)
    if ((cx + cy) % 2) ctx.fillRect(x + cx * cell, y + cy * cell, cell, cell);
  drawMazeWalls(ctx, maze, x, y, cell, realm, () => 2, Math.max(2.4, cell * 0.34));
  ctx.restore();
  ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.stroke();
}

// --- The vista -------------------------------------------------------------
// A whole labyrinth in daylight for the title screen: chequered realm
// floor, stone walls with sunlit tops, the gold thread already walked
// most of the true path, relics glinting in dead ends and the exit gate
// burning teal at the far corner. Carved once by the real generator and
// cached; the thread follows the real shortest path.
const vistaCache = new Map();
export function drawMazeVista(ctx, x, y, w, h, realm, now = 0) {
  const key = `${realm.name}|${w}x${h}`;
  if (!vistaCache.has(key)) {
    const cols = Math.max(12, Math.round(w / 37)), rows = Math.max(7, Math.round(h / 37));
    const maze = generateMaze(realm.algo, cols, rows, makeRng('threadledger-vista'), 2);
    const path = shortestPath(maze, 0, rows - 1, cols - 1, 0) ?? [];
    vistaCache.set(key, { maze, path });
  }
  const { maze, path } = vistaCache.get(key);
  const cell = Math.min(w / maze.w, h / maze.h);
  const ox = x + (w - cell * maze.w) / 2, oy = y + (h - cell * maze.h) / 2;
  const cx = (c) => ox + c * cell + cell / 2, cy = (c) => oy + c * cell + cell / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = mix(realm.wall, '#141a38', 0.35); ctx.fillRect(x, y, w, h);
  for (let gy = 0; gy < maze.h; gy++) for (let gx = 0; gx < maze.w; gx++) {
    ctx.fillStyle = (gx + gy) % 2
      ? mix('#f7ead1', realm.accent, 0.34)
      : mix('#f7ead1', realm.accent, 0.12);
    ctx.fillRect(ox + gx * cell, oy + gy * cell, cell + 0.5, cell + 0.5);
    if ((gx * 7 + gy * 13) % 11 === 0) { // inlaid ledger diamond
      const d = cell * 0.14;
      poly(ctx, [[cx(gx), cy(gy) - d], [cx(gx) + d, cy(gy)], [cx(gx), cy(gy) + d], [cx(gx) - d, cy(gy)]],
        mix(realm.accent, realm.wall, 0.35));
    }
  }
  const walked = path.slice(0, Math.floor(path.length * 0.78));
  drawThread(ctx, walked.map(([a, b]) => [cx(a), cy(b)]), realm.thread, Math.max(3, cell * 0.16));
  drawMazeWalls(ctx, maze, ox, oy, cell, realm, () => 2);
  // Relics waiting in the open, the gate at the end of the thread.
  const spots = [[0.16, 'KEY'], [0.38, 'LAMP'], [0.58, 'ROSE'], [0.9, 'SIGIL']];
  for (const [t, kind] of spots) {
    const at = path[Math.min(path.length - 1, Math.floor(path.length * t))];
    if (at) drawRelic(ctx, cx(at[0]), cy(at[1]) - cell * 0.1, cell * 0.92, kind);
  }
  drawExitGate(ctx, cx(maze.w - 1), cy(0) + cell * 0.62, cell * 1.75, now);
  const last = walked[walked.length - 1];
  ctx.restore();
  return last ? { x: cx(last[0]), y: cy(last[1]), cell } : { x: x + w / 2, y: y + h / 2, cell };
}

// The run's own maze, revealed whole at the closing of the ledger: every
// wall, the exact thread walked, where the walk ended and the exit that
// got away.
export function drawRunMap(ctx, x, y, w, h, lv, now = 0) {
  const maze = lv.maze, realm = lv.realm;
  const cell = Math.min(w / maze.w, h / maze.h);
  const ox = x + (w - cell * maze.w) / 2, oy = y + (h - cell * maze.h) / 2;
  const cx = (c) => ox + c * cell + cell / 2, cy = (c) => oy + c * cell + cell / 2;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.clip();
  for (let gy = 0; gy < maze.h; gy++) for (let gx = 0; gx < maze.w; gx++) {
    const seen = lv.explored.has(cellIndex(maze, gx, gy));
    ctx.fillStyle = seen
      ? ((gx + gy) % 2 ? mix('#f7ead1', realm.accent, 0.36) : mix('#f7ead1', realm.accent, 0.14))
      : mix('#39436e', realm.wall, 0.45);
    ctx.fillRect(ox + gx * cell, oy + gy * cell, cell + 0.5, cell + 0.5);
  }
  drawThread(ctx, lv.trail.map(([a, b]) => [cx(a), cy(b)]), '#ffb703', Math.max(2.6, cell * 0.3));
  drawMazeWalls(ctx, maze, ox, oy, cell, realm,
    (a, b) => (lv.explored.has(cellIndex(maze, a, b)) ? 2 : 1), Math.max(2, cell * 0.3));
  drawExitGate(ctx, cx(lv.exit.x), cy(lv.exit.y), Math.max(30, cell * 2.4), now);
  drawHero(ctx, cx(lv.player.x), cy(lv.player.y) - cell * 0.3, Math.max(38, cell * 3), { now });
  ctx.restore();
  ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.stroke();
}
