# The hero's gear (a trial, 29 Dec 2026)

Your word: "we're just trying stuff right now. Can we try different weapons, different armor, different abilities?"
A page to mix them on. His parts are in the game since build 145 (`src/side/hero/`).

- `hero-gear.html`: the page, in one file. `build.py` makes it from `page.html`, `show.js`, and his parts in `src/side/hero/` (`gear.js`, `hero-rig.js`, `shapes.js`, `moves.js`, `arts.js`).
- `gear.js`: what he carries and wears, drawn piece by piece. **A new weapon or suit is an entry here.** A weapon says
  where he holds it, how long it is and how he stands with it; a suit says which of his pieces it draws afresh, what
  colours the rest take, and its cape. His mask and his red scarf stay his in every one.
- `arts.js`: three attacks that belong to each weapon and no other. **A new one is a row in `ARTS` and a move.**
- `moves.js`: each weapon's combo, and the abilities. `strip.mjs`: stills of a move. `stand.mjs`: stills of him in everything.

| | In the game already (rebuilt from pieces) | New |
|---|---|---|
| Weapons | sword, hammer, spear (the tooth), hooks (the thorns), flail (the clapper), bow | greatsword, scythe, shield |
| Armour | plate | pilgrim, bone (Ossuary), bronze (Cloister), ice (Spires), ember (the Deep) |
| Abilities | | scarf pull, frost, lightning, great bell, thorns, echo |

Damage, cost and where each would be found are not decided. Checked: every weapon with every suit and every ability.

**29 Dec, after you saw it** ("this new take is much better"): the sword is as long as the greatsword was; the greatsword
is a slab with a square end, nearly his own height, with three new moves; the hammer is a block of stone in black iron
with studs and tusks ("more orcish and big, more hefty"), slower, and it cracks the ground.

**29 Dec, later** ("a little bit more lunge and a little more fluid body movement... the lower body staying down and
back and the upper body shifting forward. It should be a bit of a dance"): his back is now two halves that bend; in a
blow his hips sit down and stay back, the back leg stretches, and his chest goes out over the front knee. His feet and
hips set off first, then the chest, the arm and the blade, and each runs a little past and settles (`follow` in
`hero-rig.js`). Every lunge goes further. Feet are picked up, not slid. After the last blow he comes up out of it.

**29 Dec, later still** ("each weapon is missing something... more of a swing and charge to the back and then slam...
the sword or weapon spin so it turns to the side... a few unique attacks", and notes on eight of the drawings):

- **A weapon turns in his hands** (`roll` in a move; `SIDE` in `gear.js`). In a swing round him the swords lead with the
  edge, and the hammer with the face of its head.
- **Each weapon has its own lunge** (`lunge` in a move): the spear's is the longest, then the sword's.
- **The greatsword** hangs behind him, he sinks and gathers, and it goes over the top and down. Its third blow does so with a leap.
- **The hooks** have three new blows in place of the flurry.
- **27 attacks**, three a weapon. New with them: stone from the ground, arrows from above, a weapon that leaves his hand
  and comes back, one of them thrown over his shoulder, a shock along the ground.
- **Drawn again:** sword (gold hilt, fire down the middle), spear (winged head, gold rings, red binding), hammer (a
  little smaller), flail (a skull with teeth, on a chain of real links that swings), bow (as tall as he is), scythe (a
  hooked blade with thorns, a bone where it is bound), short sword (longer, still shorter than the sword), shield (gold
  cross and rim).

There is no scythe in the game itself: this is the only one. Checked: all 279 (every combo, own attack and ability,
with every suit for the first two), at 390 and 360 wide as well.
