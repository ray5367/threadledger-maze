// The twelve realms of the ledger: each owns a maze algorithm, a palette and
// a temperament. 120 mazes = 12 realms x 10 depths, counted from this table.
export const REALMS = [
  { name: 'INKFALL',    algo: 'backtracker', ink: '#0d1026', wall: '#2b3170', thread: '#f4c542', accent: '#8fd0ff', fog: 4, wardens: 1, blurb: 'Long corridors, few junctions' },
  { name: 'PRIMROSE',   algo: 'prim',        ink: '#160d22', wall: '#5b2a6e', thread: '#ffd166', accent: '#ff8fab', fog: 4, wardens: 1, blurb: 'Bushy thickets of short turns' },
  { name: 'KRUSKAL DEEP', algo: 'kruskal',   ink: '#0a1a1c', wall: '#14555a', thread: '#ffe08a', accent: '#5eead4', fog: 4, wardens: 2, blurb: 'Many equal roads, none honest' },
  { name: 'HUNTING GROUND', algo: 'huntkill', ink: '#1c1207', wall: '#6e4514', thread: '#ffcf5c', accent: '#ffb703', fog: 3, wardens: 2, blurb: 'Dead ends that watch you back' },
  { name: 'BINARY WOOD', algo: 'binary',     ink: '#0c1a0e', wall: '#245c2e', thread: '#f9e076', accent: '#a7f3a0', fog: 4, wardens: 2, blurb: 'Every fork leans north-east' },
  { name: 'SIDEWINDER SANDS', algo: 'sidewinder', ink: '#201407', wall: '#7a5210', thread: '#fff3b0', accent: '#f4a259', fog: 3, wardens: 2, blurb: 'Rivers of eastward runs' },
  { name: 'ELLER\'S VAULT', algo: 'eller',     ink: '#10131f', wall: '#3d4a7a', thread: '#ffd700', accent: '#b8c6ff', fog: 3, wardens: 3, blurb: 'Row by row, the vault seals' },
  { name: 'ALDOUS DRIFT', algo: 'aldous',     ink: '#07181f', wall: '#155e75', thread: '#fde68a', accent: '#67e8f9', fog: 3, wardens: 3, blurb: 'A drunkard carved this place' },
  { name: 'WILSON\'S WEB', algo: 'wilson',     ink: '#1a0b16', wall: '#6d2150', thread: '#ffe29a', accent: '#f9a8d4', fog: 3, wardens: 3, blurb: 'Loop-erased, perfectly uniform' },
  { name: 'GROWING TREE', algo: 'growing',    ink: '#0e1c12', wall: '#2f6b3a', thread: '#fef08a', accent: '#86efac', fog: 3, wardens: 3, blurb: 'Branches that remember roots' },
  { name: 'RECURSIVE RIFT', algo: 'division', ink: '#1c0a0a', wall: '#7a2626', thread: '#ffd166', accent: '#fca5a5', fog: 2, wardens: 4, blurb: 'Walls first, mercy later' },
  { name: 'THE LAST LEDGER', algo: 'backtracker', ink: '#050505', wall: '#8a6d1f', thread: '#ffffff', accent: '#f4c542', fog: 2, wardens: 4, blurb: 'Gold on black. No second thread' },
];
export const DEPTHS_PER_REALM = 10;
export const MAZE_COUNT = REALMS.length * DEPTHS_PER_REALM;
export function realmForLevel(level) { return REALMS[Math.floor((level - 1) / DEPTHS_PER_REALM) % REALMS.length]; }
export function depthForLevel(level) { return ((level - 1) % DEPTHS_PER_REALM) + 1; }
