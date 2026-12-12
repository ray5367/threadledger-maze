// THE LEDGER REMEMBERS: a persistent deed book. Every maze cleared, relic
// taken, gate opened, warden banished and death suffered is written down and
// counted on screen. Survives reloads via localStorage (guarded, optional).
const KEY = 'threadledger-ledger-v1';
const blank = () => ({
  deeds: 0, mazesCleared: 0, relicsTaken: 0, gatesOpened: 0, wardensBanished: 0,
  deaths: 0, stepsWalked: 0, bestScore: 0, bestStreak: 0, medals: [], lastDeeds: [],
});
export function loadLedger() {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch { return blank(); }
}
export function saveLedger(ledger) {
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(ledger)); } catch { /* private mode */ }
}
export function recordDeed(ledger, text) {
  ledger.deeds++;
  ledger.lastDeeds.unshift(text);
  ledger.lastDeeds = ledger.lastDeeds.slice(0, 6);
}
export function awardMedal(ledger, medalId) {
  if (ledger.medals.includes(medalId)) return false;
  ledger.medals.push(medalId);
  return true;
}
