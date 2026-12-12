// THREADLEDGER — 120 mazes · 12 realms · 16 relics · 24 wardens · 48 medals ·
// 6 modes. A best-maze-game-20261212-1200 entry (Node 22, standard library
// only): the game is this directory's game/ folder, plain static files a
// desktop browser loads offline (game/index.html and its ES modules, no
// library and no network request), and this program hands it in. It copies
// game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// The game: a gold thread walked through ink labyrinths kept like a ledger.
// NEW GROUND PAYS. BACKTRACKING COSTS. THE THREAD REMEMBERS EVERY STEP.
// Twelve realms each carve mazes with a different algorithm; fog of war, a
// map that fills as you go, a marked exit, key relics and sealed gates,
// twenty-four wardens with six brains, a timed and counted run, a codex, a
// results ledger with grade and medals, and synthesised WebAudio sound.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: refuse to hand in a half-finished entry.
const preflight: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) preflight.push('game/index.html is missing');
if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) preflight.push('vendor/makefun-game.ts is missing');
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) preflight.push(`screenshots/ holds ${shots.length} images (3 or 4 required)`);
if (preflight.length > 0) {
  console.error('main.ts: pre-flight failed:\n' + preflight.map((l) => `  ${l}`).join('\n'));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: screenshots at most 4 and 256 KiB each, game/ at
// most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`THREADLEDGER dossier written to ${join(out, 'dossier.json')} (${shots.length} screenshots)`);
} catch (err) {
  if (err instanceof DossierError) console.error(`dossier refused: ${err.message}`);
  else throw err;
  process.exitCode = 1;
}
