# The hero's gear (a trial, 29 Dec 2026)

Your word: "we're just trying stuff right now. Can we try different weapons, different armor, different abilities?"
A page to mix them on. **Nothing in the game uses it.**

- `hero-gear.html`: the page, in one file. `build.py` makes it from `page.html`, `show.js`, `gear.js`, `hero-rig.js`, `moves.js`.
- `gear.js`: what he carries and wears, drawn piece by piece. **A new weapon or suit is an entry here.** A weapon says
  where he holds it, how long it is and how he stands with it; a suit says which of his pieces it draws afresh, what
  colours the rest take, and its cape. His mask and his red scarf stay his in every one.
- `moves.js`: each weapon's blows, and the abilities. `strip.mjs`: stills of a move. `stand.mjs`: stills of him in everything.

| | In the game already (rebuilt from pieces) | New |
|---|---|---|
| Weapons | sword, hammer, spear (the tooth), hooks (the thorns), flail (the clapper), bow | greatsword, scythe, shield |
| Armour | plate | pilgrim, bone (Ossuary), bronze (Cloister), ice (Spires), ember (the Deep) |
| Abilities | | scarf pull, frost, lightning, great bell, thorns, echo |

Damage, cost and where each would be found are not decided. Checked: every weapon with every suit and every ability.

**29 Dec, after you saw it** ("this new take is much better"): the sword is as long as the greatsword was; the greatsword
is a slab with a square end, nearly his own height, with three new moves; the hammer is a block of stone in black iron
with studs and tusks ("more orcish and big, more hefty"), slower, and it cracks the ground.
