# The hero's attacks (a trial, 29 Dec 2026)

The hero of moving parts was chosen from `docs/hero-test/`. This page gives him more armour and eleven moves, to be looked
at before any of it goes in the game. **Nothing in the game uses it yet.**

- `hero-moves.html`: the page, in one file. `build.py` makes it from `page.html`, `show.js`, `hero-rig.js`, `moves.js`.
- `hero-rig.js`: his pieces and joints. Shoulder, elbow, knee and hip plates are pieces of their own.
- `moves.js`: every attack as poses in time, with when it lands and how hard. Every one has the same shape: he gathers,
  holds a breath, cuts in three or four pictures, and holds the ending.
- `show.js`: the place, the creatures, the freeze on a hit, the fire and the wind.
- `strip.mjs`: stills of a move, to look at.

Based on moves in the game: three cuts, rising cut, roll and cut, air cuts, plunge, and the ember arts (rush, whirlwind,
fire wave). New: flurry, counter, last blow. Their timings here are not the game's: damage and reach are to be matched
to `src/side/motor.js` when they go in.
