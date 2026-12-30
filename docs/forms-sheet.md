# A body for each weapon

Trying it out: this is in the Weapon Trial only, not in the game.

The user: "Any way to have him change his form a little bit when he changes weapon?... His body shape, his size, his speed, his jump height... there's also a pro and con to each side. And it also kind of reflects our original purpose of trying to make this the struggle of anxiety or mental health, and the more tools we gather, the better. But no tool alone is perfect. It needs to be used in combination."

## The nine

Measured in the running trial: top speed in units a second; how high one held jump takes him, and all the jumps he has, in units.

| Weapon | Body | What it gives | What it costs | Speed | One jump | All |
|---|---|---|---|---|---|---|
| Sword | Himself | Nothing slows him, nothing hurts more | Best at nothing | 7.6 | 2.3 | 4.3 |
| Greatsword | The giant: half as tall again, long in every limb | Every blow reaches 1.7 units further, and higher | Slow, easy to hit, and stoops in low places | 5.8 | 2.1 | 4.1 |
| Hammer | The block: short, wide, a slab on his back | Hits cost half and never throw him; hurts what he lands beside | The slowest; one low jump | 5.6 | 1.8 | 1.8 |
| Spear | The stilts: most of him leg | Long stride, one jump half as high again | No second jump; hits cost half as much again | 8.5 | 3.4 | 3.4 |
| Hooks | The beast: low, long-armed, spined | Fastest, smallest, three jumps | Hits cost double | 9.6 | 2.4 | 6.3 |
| Flail | The arm: one huge arm, bound | Runs up to a great speed; at full speed nothing throws him | Slow to start, and slides | 10.3 | 2.2 | 4.2 |
| Bow | The feather: thin, small wings | Jumps high, hangs in the air | Hits cost half as much again and throw him far | 8.0 | 2.7 | 4.9 |
| Scythe | The shade: hooded, robed, no feet | Hold jump and he drifts down | Slow on the ground | 6.2 | 2.5 | 4.5 |
| Shield | The wall: broad and square, shut to the chin | Hits from the front cost half and do not throw him | Slow; hits from behind cost half as much again | 6.1 | 2.0 | 3.8 |

## How it is made

- **He is redrawn, not stretched** (`docs/cast.md`, rule 2). The slight bodies are his own pieces with a column or two put in or taken out. The heavy ones (giant, block, wall, and the flail's great arm) have pieces drawn for them. `docs/hero-gear/forms.js`.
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
- **The sizes are plainly different.** After the first try the user said: "maybe taller too, the great sword looks bulky but nothing else got bigger". So the giant is now big all over, and the stilts, the shade, the wall and the arm are taller too. The block and the beast stay low.
- **What is drawn is what counts.** His height for being hit, and how far each blow lands, follow the drawing. A test holds both.
- **He can always get through.** The tall ones stoop on the ground under a low roof, and draw themselves in when they are in the air. Checked in six low places in the map: never in the rock, and always able to walk on.
- The menu has a switch, "His body": changes with the weapon, or stays the same.

## What it means, and is never said

`docs/world.md` holds that the mountain is also what anxiety is like from inside, and that the game never says so. The bodies follow that rule. Each is a way of getting through: bracing, making himself big, keeping things at arm's length, running, lashing out, keeping away, going numb, shutting up tight. Each one works, and each one costs. He keeps his own face in all of them. No line in the game explains this, and no menu names a feeling.

## What it asks of the levels, if it is kept

A body is only a tool if there is somewhere it is needed. Ideas, none built:

- a gap only the stilts' one long jump clears, and a shaft only the beast's three jumps climb, one after the other;
- a floor only the block's landing breaks, over a drop the shade should take slowly;
- a wind that throws the feather and cannot move the wall;
- a fight that starts at a distance and ends up close, so that no one body does for all of it.

## Still to settle

- Two weapons are carried at a time in the trial. If he is to be used in combination, it may want to be three.
- In the game now, weapons can be changed at any time and there are six. All six would need bodies.
- Jumps differ, so every wall in the game that is there to be out of reach would have to be checked against the beast and the feather.
