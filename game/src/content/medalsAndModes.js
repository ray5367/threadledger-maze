// Forty-eight medals the ledger can stamp, and the six ways to run a maze.
const MEDAL_ROWS = [
  ['First Thread', 'Finish maze 1'], ['Ten Deep', 'Reach depth 10'], ['Realm Walker', 'Clear a whole realm'],
  ['Half the Ledger', 'Clear 60 mazes'], ['Last Page', 'Clear all 120 mazes'], ['No Backtrack', 'Exit with zero backtracks'],
  ['Clean Hands', 'Exit without losing a life'], ['Sprinter', 'Exit with 60 s to spare'], ['Photo Finish', 'Exit under 3 s left'],
  ['Relic Hunter', 'Take 4 relics in one maze'], ['Keymaster', 'Open 3 gates in one run'], ['Banisher', 'Banish a warden'],
  ['Warden Bait', 'Survive a 1.0 s near miss'], ['Streak 25', 'Hold a 25-step new-ground streak'], ['Streak 60', 'Hold a 60-step streak'],
  ['Streak 120', 'Hold a 120-step streak'], ['Multiplier x24', 'Reach a x24 multiplier'], ['Multiplier x96', 'Reach a x96 multiplier'],
  ['Multiplier x192', 'Reach a x192 multiplier'], ['Cartographer', 'Explore 90% of a maze'], ['Full Map', 'Explore 100% of a maze'],
  ['Dark Walker', 'Clear a Dark mode maze'], ['Blind Ledger', 'Clear a No-Thread maze'], ['Daily Scribe', 'Finish a Daily seed'],
  ['Sprint Champion', 'Clear 5 Sprint mazes'], ['Hunt Survivor', 'Clear a Warden Hunt maze'], ['Score 10k', 'Score 10,000 in a run'],
  ['Score 50k', 'Score 50,000 in a run'], ['Score 100k', 'Score 100,000 in a run'], ['Score 250k', 'Score 250,000 in a run'],
  ['Three Lives Kept', 'Clear 3 mazes, no deaths'], ['Comeback', 'Clear a maze on your last life'], ['Thread Millionaire', 'Earn 1,000,000 lifetime'],
  ['Gate Crasher', 'Open a gate within 5 s'], ['Long Way Round', 'Take 400 steps in one maze'], ['Shortest Path', 'Exit within 110% of par'],
  ['Par Perfect', 'Exit at exactly par steps'], ['Fog Diver', 'Clear a fog-2 realm'], ['Obsidian Dodger', 'Outrun an Obsidian warden'],
  ['All Six Brains', 'Meet every warden kind'], ['All Sixteen', 'Collect every relic kind'], ['Ledger 100', 'Ledger remembers 100 deeds'],
  ['Ledger 500', 'Ledger remembers 500 deeds'], ['Grade S', 'Finish a run at grade S'], ['Grade A', 'Finish a run at grade A'],
  ['Instant Restart', 'Restart within 1 s of death'], ['Mouse Runner', 'Clear a maze click-to-path only'], ['Keyboard Saint', 'Clear a maze keys only'],
];
export const MEDALS = MEDAL_ROWS.map(([name, how], i) => ({ id: i, name, how }));

export const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', blurb: '120 mazes, 12 realms, 3 lives', timer: 1, fogBonus: 0, wardens: 0, pay: 1, thread: true },
  { id: 'sprint', name: 'SPRINT', blurb: 'Half the clock, double the pay', timer: 0.5, fogBonus: 0, wardens: 0, pay: 2, thread: true },
  { id: 'dark', name: 'DARK', blurb: 'Fog radius 1, triple relic pay', timer: 1.2, fogBonus: -3, wardens: 0, pay: 1, thread: true },
  { id: 'hunt', name: 'WARDEN HUNT', blurb: 'Two extra wardens, banish for gold', timer: 1.1, fogBonus: 1, wardens: 2, pay: 1, thread: true },
  { id: 'nothread', name: 'NO-THREAD', blurb: 'No trail, no map, x3 everything', timer: 1.2, fogBonus: 0, wardens: 0, pay: 3, thread: false },
  { id: 'daily', name: 'DAILY SEED', blurb: 'One seed for everyone, today', timer: 1, fogBonus: 0, wardens: 1, pay: 1, thread: true },
];
