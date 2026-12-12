// Ten maze carvers, one per realm temperament. A maze is w x h cells; each
// cell holds a wall bitmask (N=1 E=2 S=4 W=8). Every carver returns a perfect
// maze (one path between any two cells) plus a few braided loops at depth.
export const DIRS = [
  { dx: 0, dy: -1, bit: 1, opp: 4, name: 'N' },
  { dx: 1, dy: 0, bit: 2, opp: 8, name: 'E' },
  { dx: 0, dy: 1, bit: 4, opp: 1, name: 'S' },
  { dx: -1, dy: 0, bit: 8, opp: 2, name: 'W' },
];
export function blankMaze(w, h) {
  return { w, h, walls: new Uint8Array(w * h).fill(15) };
}
const idx = (m, x, y) => y * m.w + x;
const inside = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
function carve(m, x, y, d) {
  m.walls[idx(m, x, y)] &= ~d.bit;
  m.walls[idx(m, x + d.dx, y + d.dy)] &= ~d.opp;
}
function neighbours(m, x, y) {
  return DIRS.filter((d) => inside(m, x + d.dx, y + d.dy));
}

function backtracker(m, rng) {
  const seen = new Uint8Array(m.w * m.h);
  const stack = [[0, 0]]; seen[0] = 1;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = neighbours(m, x, y).filter((d) => !seen[idx(m, x + d.dx, y + d.dy)]);
    if (!opts.length) { stack.pop(); continue; }
    const d = rng.pick(opts);
    carve(m, x, y, d);
    seen[idx(m, x + d.dx, y + d.dy)] = 1;
    stack.push([x + d.dx, y + d.dy]);
  }
}
function prim(m, rng) {
  const inMaze = new Uint8Array(m.w * m.h);
  inMaze[0] = 1;
  let frontier = neighbours(m, 0, 0).map((d) => [d.dx, d.dy, 0, 0, d]);
  while (frontier.length) {
    const i = rng.int(frontier.length);
    const [x, y, fx, fy, d] = frontier.splice(i, 1)[0];
    if (inMaze[idx(m, x, y)]) continue;
    carve(m, fx, fy, d);
    inMaze[idx(m, x, y)] = 1;
    for (const nd of neighbours(m, x, y))
      if (!inMaze[idx(m, x + nd.dx, y + nd.dy)]) frontier.push([x + nd.dx, y + nd.dy, x, y, nd]);
  }
}
function kruskal(m, rng) {
  const parent = Array.from({ length: m.w * m.h }, (_, i) => i);
  const find = (a) => (parent[a] === a ? a : (parent[a] = find(parent[a])));
  const edges = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++)
    for (const d of [DIRS[1], DIRS[2]]) if (inside(m, x + d.dx, y + d.dy)) edges.push([x, y, d]);
  rng.shuffle(edges);
  for (const [x, y, d] of edges) {
    const a = find(idx(m, x, y)), b = find(idx(m, x + d.dx, y + d.dy));
    if (a !== b) { parent[a] = b; carve(m, x, y, d); }
  }
}
function huntkill(m, rng) {
  const seen = new Uint8Array(m.w * m.h);
  let x = 0, y = 0; seen[0] = 1;
  for (;;) {
    const opts = neighbours(m, x, y).filter((d) => !seen[idx(m, x + d.dx, y + d.dy)]);
    if (opts.length) {
      const d = rng.pick(opts); carve(m, x, y, d);
      x += d.dx; y += d.dy; seen[idx(m, x, y)] = 1; continue;
    }
    let found = false;
    outer: for (let yy = 0; yy < m.h; yy++) for (let xx = 0; xx < m.w; xx++) {
      if (seen[idx(m, xx, yy)]) continue;
      const links = neighbours(m, xx, yy).filter((d) => seen[idx(m, xx + d.dx, yy + d.dy)]);
      if (links.length) {
        const d = rng.pick(links);
        carve(m, xx + d.dx, yy + d.dy, DIRS.find((e) => e.bit === d.opp));
        x = xx; y = yy; seen[idx(m, x, y)] = 1; found = true; break outer;
      }
    }
    if (!found) return;
  }
}
function binary(m, rng) {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const opts = [];
    if (y > 0) opts.push(DIRS[0]);
    if (x < m.w - 1) opts.push(DIRS[1]);
    if (opts.length) carve(m, x, y, rng.pick(opts));
  }
}
function sidewinder(m, rng) {
  for (let y = 0; y < m.h; y++) {
    let run = [];
    for (let x = 0; x < m.w; x++) {
      run.push(x);
      const closeRun = x === m.w - 1 || (y > 0 && rng.next() < 0.5);
      if (closeRun) {
        if (y > 0) carve(m, rng.pick(run), y, DIRS[0]);
        run = [];
      } else carve(m, x, y, DIRS[1]);
    }
  }
}
function eller(m, rng) {
  let sets = new Array(m.w).fill(0).map((_, i) => i);
  let nextSet = m.w;
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w - 1; x++) {
      if (sets[x] !== sets[x + 1] && (y === m.h - 1 || rng.next() < 0.5)) {
        carve(m, x, y, DIRS[1]);
        const from = sets[x + 1];
        sets = sets.map((s) => (s === from ? sets[x] : s));
      }
    }
    if (y === m.h - 1) break;
    const carved = new Set();
    const bySet = {};
    sets.forEach((s, x) => (bySet[s] ??= []).push(x));
    const next = new Array(m.w);
    for (const s of Object.keys(bySet)) {
      const members = rng.shuffle([...bySet[s]]);
      const count = 1 + rng.int(members.length);
      members.slice(0, count).forEach((x) => { carve(m, x, y, DIRS[2]); carved.add(x); next[x] = sets[x]; });
    }
    for (let x = 0; x < m.w; x++) if (next[x] === undefined) next[x] = nextSet++;
    sets = next;
  }
}
function aldous(m, rng) {
  const seen = new Uint8Array(m.w * m.h);
  let x = 0, y = 0, left = m.w * m.h - 1; seen[0] = 1;
  while (left > 0) {
    const d = rng.pick(neighbours(m, x, y));
    const nx = x + d.dx, ny = y + d.dy;
    if (!seen[idx(m, nx, ny)]) { carve(m, x, y, d); seen[idx(m, nx, ny)] = 1; left--; }
    x = nx; y = ny;
  }
}
function wilson(m, rng) {
  const inMaze = new Uint8Array(m.w * m.h);
  inMaze[m.w * m.h - 1] = 1;
  for (let sy = 0; sy < m.h; sy++) for (let sx = 0; sx < m.w; sx++) {
    if (inMaze[idx(m, sx, sy)]) continue;
    const path = [[sx, sy]];
    const pos = new Map([[idx(m, sx, sy), 0]]);
    let x = sx, y = sy;
    while (!inMaze[idx(m, x, y)]) {
      const d = rng.pick(neighbours(m, x, y));
      x += d.dx; y += d.dy;
      const key = idx(m, x, y);
      if (pos.has(key) && !inMaze[key]) {
        const cut = pos.get(key);
        for (let i = cut + 1; i < path.length; i++) pos.delete(idx(m, path[i][0], path[i][1]));
        path.length = cut + 1;
      } else if (!inMaze[key]) { pos.set(key, path.length); path.push([x, y]); }
    }
    let px = sx, py = sy;
    for (let i = 1; i < path.length; i++) {
      const [nx, ny] = path[i];
      carve(m, px, py, DIRS.find((d) => px + d.dx === nx && py + d.dy === ny));
      inMaze[idx(m, px, py)] = 1; px = nx; py = ny;
    }
    carve(m, px, py, DIRS.find((d) => px + d.dx === x && py + d.dy === y));
    inMaze[idx(m, px, py)] = 1;
  }
}
function growing(m, rng) {
  const seen = new Uint8Array(m.w * m.h);
  const active = [[0, 0]]; seen[0] = 1;
  while (active.length) {
    const i = rng.next() < 0.7 ? active.length - 1 : rng.int(active.length);
    const [x, y] = active[i];
    const opts = neighbours(m, x, y).filter((d) => !seen[idx(m, x + d.dx, y + d.dy)]);
    if (!opts.length) { active.splice(i, 1); continue; }
    const d = rng.pick(opts);
    carve(m, x, y, d);
    seen[idx(m, x + d.dx, y + d.dy)] = 1;
    active.push([x + d.dx, y + d.dy]);
  }
}
function division(m, rng) {
  // Start fully open, then add walls with one gap each.
  m.walls.fill(0);
  for (let x = 0; x < m.w; x++) { m.walls[idx(m, x, 0)] |= 1; m.walls[idx(m, x, m.h - 1)] |= 4; }
  for (let y = 0; y < m.h; y++) { m.walls[idx(m, 0, y)] |= 8; m.walls[idx(m, m.w - 1, y)] |= 2; }
  const wall = (x, y, d) => {
    m.walls[idx(m, x, y)] |= d.bit;
    m.walls[idx(m, x + d.dx, y + d.dy)] |= d.opp;
  };
  const split = (x0, y0, w, h) => {
    if (w < 2 || h < 2) return;
    const vertical = w > h || (w === h && rng.next() < 0.5);
    if (vertical) {
      const wx = x0 + rng.int(w - 1);
      const gap = y0 + rng.int(h);
      for (let y = y0; y < y0 + h; y++) if (y !== gap) wall(wx, y, DIRS[1]);
      split(x0, y0, wx - x0 + 1, h);
      split(wx + 1, y0, x0 + w - wx - 1, h);
    } else {
      const wy = y0 + rng.int(h - 1);
      const gap = x0 + rng.int(w);
      for (let x = x0; x < x0 + w; x++) if (x !== gap) wall(x, wy, DIRS[2]);
      split(x0, y0, w, wy - y0 + 1);
      split(x0, wy + 1, w, y0 + h - wy - 1);
    }
  };
  split(0, 0, m.w, m.h);
}
export const CARVERS = { backtracker, prim, kruskal, huntkill, binary, sidewinder, eller, aldous, wilson, growing, division };

export function generateMaze(algo, w, h, rng, braid = 0) {
  const m = blankMaze(w, h);
  (CARVERS[algo] ?? backtracker)(m, rng);
  // Braid: knock out a few dead-end walls so loops exist to dodge wardens.
  for (let i = 0; i < braid; i++) {
    const x = rng.int(w), y = rng.int(h);
    const closed = neighbours(m, x, y).filter((d) => m.walls[idx(m, x, y)] & d.bit);
    if (closed.length) carve(m, x, y, rng.pick(closed));
  }
  return m;
}
export function openDirs(m, x, y) {
  return DIRS.filter((d) => !(m.walls[idx(m, x, y)] & d.bit) && inside(m, x + d.dx, y + d.dy));
}
export { idx as cellIndex, inside as cellInside };
