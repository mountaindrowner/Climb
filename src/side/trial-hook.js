// Who he is and how he fights, handed to the game from outside it. `hero`: he is the hero in moving parts, and his blows,
// what a hit costs him and how he is drawn come from src/side/hero/ (game.js sets it for the game, trial/start.js for the
// test page). `on`: this is the test page (trial.html), with its own menus and no story. With both off he is the hero he
// was until build 144 (?hero=old), and every place that asks goes on as it always had.
export const TRIAL = { on: false, hero: false };
