# The hero, three ways (a test, 29 Dec 2026)

One page that moves three heroes with the same controls: today's drawings, PixelLab's smoother ones, and one made of
moving parts. It is for choosing by eye. **Nothing in the game uses it.**

- `hero-test.html`: the page, in one file (open it in a browser). `build.py` makes it from `page.html`, `show.js` and
  `hero-rig.js`.
- `hero-rig.js`: the hero of moving parts. His pieces are cut from his own drawings; the body is posed afresh at every
  redraw, his cape is cloth, and one outline goes round the whole.
- `ask.py`: asks PixelLab for strips (`pixellab/`; 11 generations). `clean.py` makes them ready (`smooth/`).
- `look.mjs`: stills of the parts hero.

PixelLab's "take apart" splits his clothes into layers, not his limbs at the elbow and knee, and first redraws him bare.
So the pieces were cut by hand.
