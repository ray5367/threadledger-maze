// The one rule, the score formula and the scale bar — every number counted
// from the content tables, printed on every screen and in the entry title.
import { REALMS, MAZE_COUNT } from './realms.js';
import { RELICS, WARDENS } from './relicsAndWardens.js';
import { MEDALS, MODES } from './medalsAndModes.js';

export const GAME_NAME = 'THREADLEDGER';
export const ONE_RULE = 'NEW GROUND PAYS. BACKTRACKING COSTS. THE THREAD REMEMBERS EVERY STEP.';
export const SCORE_FORMULA = '×96 = DEPTH 4 × STREAK 6 × RELIC 2 × NO-BACKTRACK 2';
export const SCOPE = {
  mazes: MAZE_COUNT, realms: REALMS.length, relics: RELICS.length,
  wardens: WARDENS.length, medals: MEDALS.length, modes: MODES.length,
};
export const SCALE_BAR =
  `${SCOPE.mazes} MAZES · ${SCOPE.realms} REALMS · ${SCOPE.relics} RELICS · ` +
  `${SCOPE.wardens} WARDENS · ${SCOPE.medals} MEDALS · ${SCOPE.modes} MODES`;
export const ENTRY_TITLE =
  `${GAME_NAME} — ${SCOPE.mazes} mazes · ${SCOPE.realms} realms · ${SCOPE.relics} relics · ` +
  `${SCOPE.wardens} wardens · ${SCOPE.medals} medals · ${SCOPE.modes} modes`;
