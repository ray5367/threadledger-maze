// Sixteen relics worth detouring for, and twenty-four wardens (six kinds in
// four tiers) that patrol the ink. Counts feed the scale bar.
export const RELICS = [
  ['Brass Key', 'KEY', 150, 'Opens one sealed gate'], ['Iron Key', 'KEY', 150, 'Opens one sealed gate'],
  ['Gold Key', 'KEY', 250, 'Opens one sealed gate'], ['Bone Key', 'KEY', 250, 'Opens one sealed gate'],
  ['Thread Spool', 'SPOOL', 200, 'Doubles relic pay for 20 s'], ['Silver Spool', 'SPOOL', 300, 'Doubles relic pay for 20 s'],
  ['Lantern Oil', 'LAMP', 120, 'Fog radius +2 for this maze'], ['Moon Lantern', 'LAMP', 220, 'Fog radius +3 for this maze'],
  ['Sigil of Banishing', 'SIGIL', 300, 'Touch a warden to banish it'], ['Warden Sigil', 'SIGIL', 400, 'Touch a warden to banish it'],
  ['Hourglass', 'TIME', 180, '+15 seconds on the clock'], ['Grand Hourglass', 'TIME', 320, '+30 seconds on the clock'],
  ['Heart of Ink', 'LIFE', 500, 'One extra life'], ['Second Heart', 'LIFE', 650, 'One extra life'],
  ['Compass Rose', 'ROSE', 260, 'Exit beacon burns through fog'], ['True North Rose', 'ROSE', 420, 'Exit beacon burns through fog'],
].map(([name, kind, points, blurb], i) => ({ id: i, name, kind, points, blurb }));

const WARDEN_KINDS = [
  ['Sentry', 'patrol', 'Walks a fixed beat. Predictable, patient.'],
  ['Hound', 'chase', 'Smells new thread. Runs the shortest path.'],
  ['Ambusher', 'ambush', 'Cuts toward where you are heading.'],
  ['Sentinel', 'guard', 'Guards the exit and the richest relic.'],
  ['Wanderer', 'wander', 'Drifts at random — until it sees you.'],
  ['Stalker', 'stalk', 'Follows your thread backwards, step for step.'],
];
const TIERS = [['Pale', 0.55], ['Iron', 0.7], ['Gilt', 0.85], ['Obsidian', 1.0]];
export const WARDENS = [];
for (const [tierName, speed] of TIERS)
  for (const [kind, brain, tactic] of WARDEN_KINDS)
    WARDENS.push({ name: `${tierName} ${kind}`, kind, brain, speed, tactic, tier: tierName });
export function wardenForLevel(level, slot) {
  const tier = Math.min(3, Math.floor((level - 1) / 30));
  return WARDENS[tier * 6 + ((level + slot * 2) % 6)];
}
