# The Keepers' Bowl

*The last build of phase 22: the great puzzle's prize, and Ordric's two lines. Written 1 January 2027, for a yes before it
is built. The idea is the user's (18 Nov): "an item that takes what he kills and calls it back on his side". What was
settled already is in `docs/phase22-sheet.md` (To decide, 1, 9 and 10). The drawing: `docs/bowl-drawing.png`.*

## In short

You have given water to all five stones. At the pool you wake in, a small pale bowl comes up out of the water. From then
on the last creature you killed is in it. Spend 10 embers, and it comes up out of water beside you and fights for you.

## How you get it

1. All five stones have had water, and you are at the pool.
2. The last hollow fills. Then the long stone runs over, into the pool, and the pool's light comes up.
3. The bowl gathers out of the water as a keeper's gift does, hangs a moment, and comes down to you. You take it in, and its page opens.

It happens once, only there, and only after all five. If you filled all five in build 155, it happens the first time you are
at the pool. Two of the stones need the glide and one is past the Lock, so it comes late: with most of the Gardens, the
Firmament and the Deep still to go.

## What it does

| | |
|---|---|
| **What goes in** | The last ordinary creature you killed. The next one takes its place. Never a keeper, a miniboss, a wing's elite, or one of the people |
| **To call it** | Up and the ember button. It costs what every ember power costs: 10, or 8 with the Precentor's Pipe |
| **What it does** | It fights with its own moves, as it fought you. An acolyte swings its censer, a harpy dives, a toad lobs |
| **How hard it hits** | What it did to you, it does to them: one heart is one damage, and the few that took two do two |
| **How long it stays** | 30 seconds, or until it is hit three times. Then it goes back to water |
| **After that** | It is still in the bowl. Call it again when you have the embers |
| **How many** | One at a time. While it is out, what you kill does not take its place |
| **Who they go for** | Creatures go for whichever of you is nearer. So it also draws them off you |
| **Against a keeper or a miniboss** | It stays 10 seconds and not 30. It hurts them only where you could. They pay it no attention |
| **What its kills give** | Shards, but no embers. If they gave embers, it would pay for itself for ever |
| **Where it will not come** | The summit. You go up there alone |
| **What it cannot do** | Puzzles. It will not hold a plate, turn a wheel, open a door or strike a rope |
| **When you die** | The bowl keeps what is in it |

**Which creatures.** I ran every one of them in a test against something standing where an enemy would be, with nothing of
theirs changed but who they aim at. Each had 30 seconds.

- **About thirty work as they are.** Most landed 9 to 21 blows. The thornback landed 6, the spark 5, the skimmer 3.
- **Two go off once and are gone,** as they do now: the puff and the star-mote.
- **Eight cannot be called,** because they need something that is not there: water (the eel, the strider, the sunk, the valve), a light (the moth, the glimmer), a bell (the slag), or their own spot (the cairn). Killing one leaves the bowl as it was.
- **A leech or a lamprey** needs a wall or a roof to hold. If there is none near, it does not come and nothing is spent.

Real enemies move and hit back, so they will land fewer than that.

**Is it too strong?** Against ordinary creatures it is meant to be strong. It is the prize for the hardest thing to find in the
game. Keepers are why it stays only 10 seconds with them: they have 28 to 44 health, and at the full 30 seconds one call
could take half of it. At 10 it is about 3 to 7 blows at the most. I will measure it in the build, and that number is the
one I most expect to change.

## What you see

- **The bowl** is painted in code, in the keepers' pale stone. It is in the corner, beside your weapon: dry when nothing is in it, full of water when something is.
- **It comes up out of water** at your side, in about half a second. A grey thread is at its neck, so you can always tell it from the others.
- **It goes back** the same way: it falls to water, and the thread goes last.
- **The creature is its own drawing,** not stretched and not recoloured.
- **Not on his belt.** The first plan had it at his hip. He has six bodies now, and at that size it would be three pixels.

## The words

*The page:*

- **The Keepers' Bowl.** "It keeps the last creature you killed."
- "{up} + {ember button}: it fights for you. This costs 10 embers."
- "It stays for 30 seconds, or until it is hit 3 times."
- *Its note:* "Cut by the Well's keepers. What they poured into it went back to the water, and came up again."

*The first time each happens, once:* "It is in the bowl." · "The bowl is empty." · "It needs a wall or a roof to hold."

*Ordric, once each, from the Cloister up (the words you have already said yes to):*

- Before any stone has had water: "Keep an eye on the old stone by the water you woke in. I never knew what it was for."
- Once one has: "One of the hollows in that old stone is wet. In all my years it has been dry."

## What I changed from the first plan

- **Ordric's line is added and not swapped in.** It was to take the place of his third line. In some regions that line tells you where the keeper is, and a new player needs it.
- **Ten seconds with a keeper,** and never at the summit.
- **Up and the ember button.** The button alone, down, and in the air are the three powers already. With up held in the air you would call, and not use the wind, but only if something is in the bowl.
- **Eight creatures are left out,** from the test.

## What is true, and never said

The water gives back what falls into it. It gave him back first. Here it gives back what he fought, and it stands with him.

## How it is checked

- Only all five stones give it, only at the pool, and only once. No chest holds it.
- Every creature that can be called lands a blow, takes three hits, and goes. None is left in a wall, or left behind when he goes to another region.
- What comes up never hurts him, never works a puzzle, and never opens a way he could not open.
- Its kills give no embers. Each keeper and miniboss is fought by the test player with it and without, and the two are written down.
- The words pass the writing checks. A save from before loads as it did.
- Then the browser, on a desktop screen and a phone's, with pictures.

## What I am not sure of

- **Whether enemies turning on it looks right.** They have only ever had one target. This is the largest new piece.
- **Whether the last creature is the one you want.** You may lose a good one by killing a bat. If that is annoying in play, the fix is small: the bowl keeps what it has until you pour it out at a pool.

**Cost:** nothing. No new generated drawings.
