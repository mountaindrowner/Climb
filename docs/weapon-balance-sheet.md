# What each weapon is for (the sheet)

*Your word of 29 Dec 2026: "let's see how other Metroidvanias deal with weapon variants like ours and how we can improve
the nuances of balance and value they each bring." Nothing here is built. The numbers for our game were measured in the
running game (`tools/weapon-damage.mjs`). The other games are from articles and players' tests, read as search excerpts.*

## In short

Our weapons differ in how they swing. They do not yet differ enough in **when you would want each one**, and the numbers
favour the hammer. The fix is three things: even out the plain damage, give each weapon one rule of its own that rewards
playing it well, and let him carry two at a time.

## Where ours stand today

He stands still and attacks one thing for eight seconds, with nothing upgraded.

| Weapon | Damage a second, one target | Three in a row | First hit lands | Embers a second |
|---|---|---|---|---|
| Sword | 2.5 | 5.0 (it reaches two of them) | 0.20 s | 1.9 |
| Hammer | **5.6** | **16.9** | 0.32 s | 1.3 |
| Clapper (flail) | 2.9 | 8.6 | 0.28 s | 1.3 |
| Tooth (spear) | **5.3** | **15.8** | 0.15 s | 1.6 |
| Bow | 3.5 | 3.5 | 0.32 s | **0** |
| Thorns (hooks) | 4.8 | 9.5 | 0.07 s | **3.5** |

*A real fight is not standing still: a slow weapon loses more when he has to move. So these flatter the hammer somewhat.*

1. **The hammer is twice the sword, and three times it in a crowd.** It comes from the first keeper. After that the sword
   is only better at blocking.
2. **The spear's charge hits a creature twice.** A fault: the note beside it in the code says "once each". Without it the
   spear does about 3.8.
3. **"Sharpen the sword" sharpens the others too.** The first sharpening also helps the flail, spear and hooks; the second
   also helps the bow. The hooks gain most (4.8 to 7.5), and the hammer gains nothing. The shop says only the sword.
4. **Embers come by the hit, not by the damage,** so the hooks fill the ember meter nearly twice as fast as the sword. The
   bow fills none. Neither was decided.
5. **Changing weapon goes round all six with one key:** up to five presses to reach the one you want.

## What the others do

| Game | What it does | What we take from it |
|---|---|---|
| **Blasphemous 2** | Three weapons only. Each has its own upgrade tree, its own thing to build up, and its own things in the world it works on. The fast blades charge with each hit and **lose it when he is hit** | Few in hand; each with its own rule; upgrades that belong to the weapon |
| **Hollow Knight: Silksong** | Crests change more than the swing. In a players' test they run from 41.5 to 78.9 damage a second. The two highest have to be earned (twelve hits without being hurt; just after healing). Reaper is near the bottom and is paid in silk | Weapons need not be equal if the weak one is paid another way. But players rate the Wanderer best: 68 with **no condition**. A plain strong weapon beats a clever one |
| **Dead Cells** | Many weapons have their own way to land a critical hit: the dagger is weak from the front and strong from behind | One rule a weapon, easy to say in a sentence |
| **Castlevania: Symphony of the Night** | Dozens of weapons, and one sword that makes the rest pointless: very fast, long, and he can walk while swinging it | Never give one weapon speed, reach and freedom to move together |

## Proposed: one rule for each weapon

"Plain" is what it does with no skill at all. "Played well" is with its rule working. First guesses, to be tuned by
measuring and by you playing.

| Weapon | You take it for | Its rule | Its price | Plain | Played well |
|---|---|---|---|---|---|
| **Sword** | Duels | **Answer.** Block at the last moment, and his next three cuts do double | Ordinary reach | 3.0 | 6 |
| **Hammer** | Crowds, stone, shields | **Break.** Its third blow goes through any guard and knocks down what it hits | A third slower than today; he cannot turn mid-swing | 4.0 | 5, on each of them |
| **Flail** | Keeping things away | **The tip.** The last metre of the chain does double, and rings them still | Nothing up close | 2.5 | 5 |
| **Spear** | Things that rush him | **Meet it.** Double to anything that is attacking or charging | A narrow line | 3.0 | 6 |
| **Bow** | Flyers, things out of reach | **Bring it down.** A flyer hit by the third shot falls to the ground, stunned | Lowest damage; still no embers. Arrows stay free, as you said | 2.0 | 3 |
| **Hooks** | One strong thing | **Frenzy.** Every five cuts without being hurt adds damage, three times over. One hit on him loses it all | Shortest reach, no block | 3.0 | 6.5 |

And the three from the test page, if they come into the game:

| Weapon | You take it for | Its rule | Its price | Plain | Played well |
|---|---|---|---|---|---|
| **Greatsword** | One enormous blow | **Hold it.** Held behind him, it charges; small hits do not stop him while it does | He is slow to start and to stop | 3.0 | 6 |
| **Scythe** | Finishing | **Reap.** It pulls them in, and each one it finishes gives three embers | Weak against anything fresh | 2.5 | 4, and the most embers |
| **Sword and shield** | Staying safe | **Walk behind it.** He can move while blocking, and a blocked hit makes the next shove stronger | Lowest damage in his hand | 2.0 | 4 |

- **The greatsword and the hammer stay apart:** the hammer is for many, the greatsword is for one.
- **The sword and the shield stay apart:** the sword answers at the right moment, the shield holds.

## Proposed: how he carries them

- **Two at a time.** One key changes between them, at once, even in the middle of a combo. Which two is chosen at any
  water. He keeps all he has found. Then which two to take is a decision, and the change can be part of a fight.
- **An upgrade for each weapon, not flat damage.** "Sharpen the sword" helps the sword only. Each other weapon has one
  upgrade that makes its own rule better (the flail's tip is longer, the hooks keep half their frenzy when he is hurt).
- **Embers by the blow, not by the cut:** the hooks' double cut counts once.
- **Creatures that ask for a weapon,** and never need one: a shield for the hammer to break, a flyer for the bow, a charger
  for the spear. Several exist already (the squall knight, the harpy, the thornback). Any weapon can still beat anything.
- **No weapon has three of these four:** fast, long, safe, strong.

## Tried: the weapon trial (29 Dec)

`trial.html` is the real game with the moving-parts hero, all nine weapons and their rules, and 29 fights to choose from:
twelve groups of creatures, ten minibosses, seven keepers. Two weapons at a time, changed in the middle of a combo. After
a fight it says how long it took, how often he was hit, and what each weapon did. The game players get is untouched: it is
switched on by that page alone (`src/side/trial-hook.js`, held to it by `tests/side-trial.test.mjs`).

A robot player then fought them, once only pressing attack and once using each weapon's rule. It is a clumsy player: it
reads a warning about half the time. Its numbers compare the weapons; they do not say how hard a fight is for a person.

| Weapon | A group of creatures, on average | Fights lost | Quickest against | Damage a second to a boss |
|---|---|---|---|---|
| Sword | 8.0 s | 0 of 44 | bats, crawlers, shield knights, the Sexton | 0.32 |
| Hooks | 8.5 s | 0 of 42 | (never first, seldom below fourth) | 0.37 |
| Flail | 8.9 s | 1 of 40 | yetis, watching eyes | 0.30 |
| Spear | 9.3 s (6.9 before the change) | 1 of 44 | spitters | 0.32 |
| Hammer | 10.2 s | 2 of 44 | sentinels | 0.36 |
| Sword and shield | 11.7 s | 0 of 36 | a bit of everything | 0.25 |
| Scythe | 11.7 s | 1 of 37 | worms | 0.33 |
| Bow | 12.5 s | 4 of 39 | chargers | 0.17 |
| Greatsword | 10.2 s swinging, 15.3 s holding | 0 of 22, 7 of 22 | nothing small | 0.34 |

Eleven groups of creatures, about 370 fights. Eight bosses, 144 rounds of 25 seconds against a boss whose hits could not
end the fight; the spear's boss number is partly from before its change.

**What was changed because of it**

- **The spear was too good.** It was the quickest in seven groups of nine, and hardly hit. "A narrow line" is no price when
  creatures come at him in a line. Now only the point does its full damage: closer than that it is the shaft, at 60%.
- **The bow's rule could not happen.** Aiming up is its rain of arrows, so a third shot never met a flying thing. The rain
  brings them down too.
- **The hooks were slow in the hand.** Every hit stops the world for a moment, so many small cuts took longest. Small cuts
  now stop it for less.
- **The greatsword's charge** is worth two and a half times the blow, not two, or holding it lost to just swinging.
- **The scythe** does 85% to the fresh and 180% to the half beaten (75% and 160% were too little to choose it for).

**What it says about the rules**

- Against small things a rule matters little: they die in two or three blows. Rules earn their keep on the big ones.
- Holding the greatsword in a crowd is the one way of playing that lost often. That is its price working.
- Against the bosses eight of the nine came out close together. Their openings decide more than the weapon. The bow is
  lowest, as meant.
- Not measured: nine of the minibosses. Their rooms are puzzles the robot cannot read. They are there to be played.

## The order to do it in

1. **The faults:** the spear's double hit, the sharpening, embers by the blow. Small.
2. **Plain damage,** to the table above, measured again after.
3. **The rules on the test page first,** so you can feel each before it is in the game. *(Made: above.)*
4. **Two at a time,** then the upgrades.

### Where a miniboss can be hit (after the user's first go at the trial)

*"The mini bosses don't seem to have obvious hit boxes or hit spots."* Measured, and right: each was struck in a narrow box
at its middle, and of the swings that crossed its drawing about half did nothing and said nothing (the Lookout: two in
three). `src/side/hits.js`, for all ten:

- **What is drawn is what is hit**: the blade against the pixels of its body. Of about 150 swings that cross it, 0 to 7 now miss
  by a hair (the Hauler, the Lookout and the Topiary, at the edges, up to 16).
- **Gold round it**: a blow from where he stands counts in full, now. **A gold ring**: only that place counts (the
  Geode's back, the Lid's bud and hands), or that is the side to be on (the Hauler's back). **Green round it**: the
  Topiary in leaf, cut down and not hurt.
- **A blow is answered where it lands**: it goes white (in full), a dull spark (in part), grey and a clank (not at all).

It is on in the trial and off in the game (`HITS.on`) until the user says so.

To build the trial's page: `TRIAL=1 node tools/build-side-artifact.mjs`, then `tools/pack-trial.mjs` (what it needs is at its top). It
is at https://claude.ai/artifact/TJY4B8nL6ispMq3ZTiCtV9 (private).

## Where this comes from

- Silksong's crests, measured: [PC Gamer](https://www.pcgamer.com/games/action/silksong-sickos-have-already-painstakingly-determined-the-dps-of-every-crest-in-the-game-and-you-might-want-to-switch-off-reaper/), [Wanderer against Reaper](https://kinja.com/guides/silksong-reaper-vs-wanderer-crest)
- Blasphemous 2: [Wikipedia](https://en.wikipedia.org/wiki/Blasphemous_2), [PCGamesN](https://www.pcgamesn.com/blasphemous-2/review), [Prima Games](https://primagames.com/gaming/the-best-weapons-in-blasphemous-2), [Siliconera](https://www.siliconera.com/which-weapon-should-you-choose-in-blasphemous-2/)
- Dead Cells: [Game Developer](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive)
- Symphony of the Night: [players' reviews](https://www.backloggd.com/reviews/everyone/eternity/recent:asc/castlevania-symphony-of-the-night--3?page=2), [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/GameBreaker/Castlevania)

## What makes a hit land

The user asked for combat with more impact, and to learn it from their recording of Shinobi's Path. Its fight clips were stepped through one frame at a time. Lessons only: no code, art or sound of theirs is here.

| What their hits do | What ours did | What the trial does now |
|---|---|---|
| Everything stops at contact, about a sixth of a second for a big blow | 0.025 or 0.07 of a second, much the same for all | Four weights: 0.028, 0.055, 0.12 and 0.19 of a second. Small cuts close together stop for 0.018, so quick weapons stay quick |
| A gleam on the weapon just before a big blow | Nothing | A gleam on the weapon's tip, 0.17 of a second before a heavy blow |
| The struck one is all white, then flies or slides back | White, and put a step further on in one frame | White and shivering while it stops, then slides back; heavy blows throw small ones up and away |
| A thrown one knocks over others | Nothing | The same. It takes no health, so no weapon gains by it |
| The beaten one is seen to fall | Gone at once | Thrown, turning over, and goes to pieces where it comes down or meets a wall |
| Bright straight lines through the cut | One round burst, whatever the blow | Each kind of blow has its own mark, bigger the heavier it is (the table below); only blades leave a line |
| The country behind goes dark for a special | Nothing | The same, for ember attacks and full charges |
| One black-and-white picture at the last blow | Nothing | Black figures on paper, with only what is red left red, for 0.075 of a second |
| Big numbers for big hits | All one size | Heavy blows' numbers are double size |
| Bosses give ground too | They stood still | A miniboss is pushed up to six pixels and comes back |

Being hit is felt as well now: a short stop, a red line from the side it came from, and the picture pushed that way. A blow that is turned aside comes back at him.

**Each weapon's own mark** (`src/side/trial/marks.js`). The first version drew the same line of light for all nine. The user: "Maybe not slashes on the hammer, right?... more of like a crunch. Same thing with the rest of the weapons." It goes by the blow and not only the weapon, so a sword's thrust pierces and a shield's edge knocks.

| Mark | Whose | What is seen | What flies | How the struck go |
|---|---|---|---|---|
| Crunch | Hammer | A jagged burst with cracks running out of it, and into the floor under a slam. No line | Lumps of stone | Driven down first, then up |
| Cleave | Greatsword | A wide split that opens, dark inside, down to the ground | Heavy sparks both ways | Thrown, turning |
| Cut | Sword | One thin bright line | Sparks along it | Thrown |
| Pierce | Spear; the sword's and the shield's thrusts | A needle in at one side and out at the other, with rings on it | A narrow spray out of the back | Fast and flat |
| Rip | Hooks | Three claw lines, crossed by the next three | Red tatters | Spun |
| Spike | Flail | A burst of sharp points, gold when the tip does it | Bits of iron | Thrown |
| Arrow | Bow | A streak behind it and a small star | Splinters, back the way it came | Knocked back |
| Reap | Scythe | A violet crescent | Wisps that come home to him | Pulled towards him |
| Bash | Shield | A flat bar and rings pushed out before it | Dust | Straight back, no turning |
| Thump | The spear's shaft | A small dull star | A little dust | A nudge |

A creature is driven down three pixels under a hammer and never squashed flat: a drawing is not scaled (`docs/cast.md`, rule 2). Each kind uses sounds the game already has.

**A fault found on the way.** The spear's vault and the shield's drop never hit anything low: the blow was dealt while he was still a step above the floor. A blow that comes down with him now reaches the ground he is coming to.

**Kept safe.** The ink picture comes only with an ember attack's last blow, a full charge that kills, or the blow that ends a fight; never twice within 1.6 seconds; and never with Flashes off in Options.

**The switch.** The trial's menu has Hits: "New, heavier" or "As before". Damage is the same either way. It can be changed in the middle of a fight.

**Is any weapon worse off?** Robots fought with the old feel and the new. Damage a second, as each fight's clock counts it (two to six fights a cell; the robot's own luck moves these by about a quarter):

| Weapon | Against | Before | New |
|---|---|---|---|
| Sword | Sexton / Sentinels | 1.96 / 1.72 | 1.90 / 1.76 |
| Greatsword | Sexton | 1.73 | 1.69 |
| Hammer | Hauler, two runs | 1.05, 0.94 | 0.82, 1.19 |
| Spear | Sexton | 1.78 | 1.99 |
| Hooks | Sexton / Sentinels | 2.43 / 2.06 | 2.55 / 2.03 |
| Flail | Sexton | 1.57 | 1.70 |
| Bow | Sexton / Sentinels | 1.32 / 1.19 | 1.31 / 1.21 |
| Shield | Sentinels | 1.06 | 1.02 |

The hammer came out a fifth slower on the Sexton in three runs. Read blow by blow over four more fights each it was 11.2 seconds before and 11.3 now, so nothing was changed for it. The scythe was not measured. While everything is stopped the enemy is stopped too.

**Not built, worth trying later:** breaking out of a swing into a roll once it has landed; a reward for rolling at the last moment. Their game has both.

Code: `src/side/trial/impact.js`. Check: `tests/side-impact.test.mjs`. The game players get has none of it.
