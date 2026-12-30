# A body for each weapon

In the game since build 145, for its six weapons (sword, hammer, flail, spear, bow, hooks). The giant, the shade and the wall are in the Weapon Trial only.

The user: "Any way to have him change his form a little bit when he changes weapon?... His body shape, his size, his speed, his jump height... there's also a pro and con to each side. And it also kind of reflects our original purpose of trying to make this the struggle of anxiety or mental health, and the more tools we gather, the better. But no tool alone is perfect. It needs to be used in combination."

## The nine

Measured in the running trial: top speed in units a second; how high one held jump takes him, and all the jumps he has, in units.

| Weapon | Body | What it gives | What it costs | Speed | One jump | All |
|---|---|---|---|---|---|---|
| Sword | Himself | Nothing slows him, nothing hurts more | Best at nothing | 7.6 | 2.3 | 4.3 |
| Greatsword | The giant: half as tall again, long in every limb | Every blow reaches 1.7 units further, and higher | Slow, easy to hit, and stoops in low places | 5.8 | 2.1 | 4.1 |
| Hammer | The dwarf: a little under his own height, short thick legs, a long broad back, big gloves and boots, a plaited beard under the mask | Hits cost half and never throw him; hurts what he lands beside | The slowest; one low jump | 5.6 | 1.8 | 1.8 |
| Spear | The stilts: most of him leg | Long stride, one jump half as high again | No second jump; hits cost half as much again | 8.5 | 3.4 | 3.4 |
| Hooks | The beast: low, long-armed, spined | Fastest, smallest, three jumps | Hits cost double | 9.6 | 2.4 | 6.3 |
| Flail | The arm: one huge arm, bound | Runs up to a great speed; at full speed nothing throws him | Slow to start, and slides | 10.3 | 2.2 | 4.2 |
| Bow | The feather: thin, small wings | Jumps high, hangs in the air | Hits cost half as much again and throw him far | 8.0 | 2.7 | 4.9 |
| Scythe | The shade: hooded, robed, no feet | Hold jump and he drifts down | Slow on the ground | 6.2 | 2.5 | 4.5 |
| Shield | The wall: broad and square, shut to the chin | Hits from the front cost half and do not throw him | Slow; hits from behind cost half as much again | 6.1 | 2.0 | 3.8 |

## How it is made

- **He is redrawn, not stretched** (`docs/cast.md`, rule 2). The slight bodies are his own pieces with a column or two put in or taken out. The heavy ones (giant, dwarf, wall, and the flail's great arm) have pieces drawn for them. `docs/hero-gear/forms.js`.
- **What makes a big man look big.** It took three tries. The second was his own figure stretched into a column ("Proportions are not good at all"). The third was drawn afresh, and far too heavy ("generally too bulky, like the shoulders and chest and stuff"). What holds for any big figure after this:
  - the size comes from height, long limbs and how he stands, not from thickness;
  - his head stays its own size, set a little forward, never balanced on top;
  - his chest is broader than his head but under twice as wide, and narrows to the waist;
  - his shoulder plate is smaller than his chest, so chest and mask both show;
  - arms and legs keep a clear shape, thinner at the joints. Few bands across the armour: many bands look puffed up;
  - he stands with his feet apart and his knees bent.
- **What he strikes with is always on the side we see.** The user: "whatever direction he's facing, the character, the weapon should be on that side of his body." In every blow it is drawn over his body, his shoulder and his head, facing right or left, and only his hand covers it (his mask still looks over the shield's rim). He never turns his back in a spin: the blade crosses in front of him low one way and high the other. The second hook and the bow come round to this side too. A test holds all 54 blows to it, both ways.
- **The change** takes a third of a second. The red scarf winds up him from his boots to his neck, and comes away from another body. He can move and strike all through it, so changing in the middle of a combo still works.
- **Armour still goes over any body.**
- **The sizes are plainly different.** After the first try the user said: "maybe taller too, the great sword looks bulky but nothing else got bigger". So the giant is now big all over, and the stilts, the shade, the wall and the arm are taller too. The dwarf and the beast stay low.
- **What is drawn is what counts.** His height for being hit, and how far each blow lands, follow the drawing. A test holds both.
- **He can always get through.** The tall ones stoop on the ground under a low roof, and draw themselves in when they are in the air. Checked in six low places in the map: never in the rock, and always able to walk on.
- The menu has a switch, "His body": changes with the weapon, or stays the same.

## How he carries each, and how each is swung

The user: "Each weapon should have its own unique posture for carrying the weapon... its own specific fighting posture and speed." And: "the great sword should totally be wide swings. Inertia should throw him around a little bit... The hammer should be big swings that shake the earth."

He has three postures for each: at ease, ready to fight, and running. He makes ready when a creature comes within seven or eight steps and after a blow, and lets it down again about two and a half seconds after the last. He also has his own way of jumping with most of them. (`hold`, `guard`, `run`, `life` in `docs/hero-gear/gear.js`; `AIR` in `src/side/trial/hero.js`.)

| | At ease | Ready | Running | Seconds between blows |
|---|---|---|---|---|
| Sword | Point down at his side | Low and side on, point up, on the balls of his feet | Trailing behind | 0.35 |
| Greatsword | Leaning on it, point on the ground | Low, the blade held back behind him | Bent forward, dragging it: it throws dust and sparks | 1.17 |
| Hammer | Over his shoulder | Both hands on it, weighing it | Upright and bouncing, over his shoulder | 1.11 |
| Spear | Upright, a sentry | Long and low, the point going in and out | Levelled | 0.37 |
| Hooks | Prowling, both low in front | Crouched, arms wide, never still | Both swept back | 0.49, two or three cuts in each |
| Flail | The head hanging before him | The head going round over his own | The head at his back | 0.59 |
| Bow | Low across him | Side on, bow up | Bow in front | 0.73 |
| Scythe | Upright, the blade over him | Bent, the blade hooked low in front | The blade streaming behind | 0.77 |
| Shield | Shield in front, sword down | Behind the shield, sword over its rim | Shield first | 0.41 |

- **Weight.** The blade draws his hips, back and head after it by how fast it is going and how heavy it is (`heft`: greatsword 1, hammer 0.85, flail 0.5, scythe 0.42, the rest next to nothing), and he is slow to stop. The greatsword also makes him stumble on after its first two blows, and sticks in the ground after the third until he pulls it out.
- **The hammer** ends all three of its blows on the ground, and each shakes the view, cracks the floor and throws up dust, hit or miss. Small creatures standing near lose their footing: 0.3 seconds, and half a second for the leap. It is a little slower than it was (all three blows took 3.55 seconds and now take 4.07, most of it in the last), and each blow does more, so what it does in a second is the same.
- **A slam reaches the ground** in any body: the angle is worked out from where his hands are (`thick`).
- **The hooks** are a fifth quicker, and each cut does a fifth less.
- **Not changed:** the swings and the timing of the sword, spear, flail, bow, scythe and shield. Only their postures are new, and the little the blade's weight now pulls him.
- **The dwarf** took the block's place. The user, of the block: "he just doesn't look good. Maybe make him a little bit taller, a little bit thinner, and more dwarfish."

## What it means, and is never said

`docs/world.md` holds that the mountain is also what anxiety is like from inside, and that the game never says so. The bodies follow that rule. Each is a way of getting through: bracing, making himself big, keeping things at arm's length, running, lashing out, keeping away, going numb, shutting up tight. Each one works, and each one costs. He keeps his own face in all of them. No line in the game explains this, and no menu names a feeling.

## What it asks of the levels, if it is kept

A body is only a tool if there is somewhere it is needed. Ideas, none built:

- a gap only the stilts' one long jump clears, and a shaft only the beast's three jumps climb, one after the other;
- a floor only the dwarf's landing breaks, over a drop the shade should take slowly;
- a wind that throws the feather and cannot move the wall;
- a fight that starts at a distance and ends up close, so that no one body does for all of it.

## Settled for the game (build 145)

- **All the weapons he has are carried**, as before, and changed at any time. In the air too.
- **No shape goes higher than himself.** Out of reach has to stay out of reach. All his jumps together make 4.3 units at most, whatever he changes to on the way. So in the game the hooks' three jumps are quick ones, and the bow's gift is hanging, not height. (The table above is the trial before this.)
- **The air dash is as long in every shape**, and the flail's great speed is for the ground: off it he goes about as fast as himself.
- **Hits, given and taken, go by the drawing**: `sweep.js`, `touch.js`, `draw.js` (`TRIAL.meets`, `at`, `inside`, `fills`). Check: `tests/side-hitboxes.test.mjs`.
