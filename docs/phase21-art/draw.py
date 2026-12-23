#!/usr/bin/env python3
# Phase 21's drawings, made outside assets/side: that folder's px_* is shipped with the game, and none of these goes in
# until it has been shown. The ids are kept in book.json here, so an approved one can be animated and moved in later.
#   python3 docs/phase21-art/draw.py <key> [take]
import importlib.util, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
key, take = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'a')
spec = importlib.util.spec_from_file_location('pl', os.path.join(ROOT, 'tools', 'pixellab.py')); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
pl.OUT = HERE; pl.BOOK = os.path.join(HERE, f'book-{key}_{take}.json')   # a book each, so several can be drawn at once
END = ', simple stylized chunky pixel art with few colors and bold shapes, seen strictly from the side in flat profile facing right, 2D platformer enemy'
D = {
  # the Hauler: the yoke across him, and nothing on his back (his buckets, their ropes and the water are made in code)
  'hauler': (64, 'an ancient water bearer slowly turned to wet grey stone, stooped forward under one long straight wooden beam laid across the back of his neck and grown into his shoulders like roots, bare back with nothing on it, no bag and no pack, a heavy ragged hood with only darkness inside and no face, two long stone arms with huge knotted hands hanging down, moss and pale lime drips over him, bare stone feet, grey and dark green'),
  # the Precentor: he beats time with the staff
  'precentor': (64, 'a monster that is a tall cracked bronze church bell walking upright on two thin bony legs, the narrow bell is its whole body from shoulders to knees, a small bone white mask with one wide round open singing mouth sits on top where the bell is hung, no hair and no eyes, one very long thin black arm holds a tall straight iron staff planted on the ground in front of it, old green and dark bronze metal, scraps of dark red cloth'),
  # the Roped: one drawing for the three; what each carries, and the rope, in code
  'roped': (64, 'a mountain climber frozen solid where he stood, crusted all over in thick blue-white ice and rime, heavy fur hood with a blank sheet of ice where the face was, long icicles hanging from his arms and hood, a thick frozen rope knotted round his waist, leaning into the wind with one mittened hand gripping forward, pale blue and white with dark navy furs'),
  # the Shot-firer
  'shotfirer': (64, 'a burnt hunched powder man from the bottom of a mine, his whole body charred black like coal with glowing orange cracks in it, a split iron blasting helmet riveted down over his whole head with one narrow slit, a bandolier of paper powder sticks across his chest, a long smouldering match cord coiled round one arm, a short heavy apron of scorched leather, black and dark brown with ember orange'),
  # the Hoistman: the crank is his arm
  'hoistman': (64, 'a monster that has become its own mining winch, a big round wooden rope drum wound thick with pale hoist rope is its whole hunched body, a tiny hooded head on a long bent iron neck leaning far forward to look down, one arm is a huge iron crank handle, the other a thin long arm ending in an iron hook, two short bowed iron legs, pale rope, dark wood and rusty orange iron'),
  # the Shift-boss: he calls the shift
  'shiftboss': (64, 'a broad stooped mine overseer long dead, a huge brass speaking horn grown out of his collar in place of a head, a small guttering miners lamp hanging from its rim, a long heavy guild coat hung with rows of brass number tags like scales, holding a wide flat coal shovel in both hands like a halberd, dark brown and black with tarnished brass and one pale yellow light'),
  # the Lid: a skin on the water, its arms hanging (as the Squid: not a fish)
  'lid': ((128, 72), 'a deep sea monster spread flat over the surface of water like a sheet of skin, seen exactly from the side: a very wide very thin flat strip of wet grey green leathery skin along the top, slightly ragged at both ends, many long thick tapering dark teal tentacles with pale suckers hanging straight down from under it, a round lamprey mouth ringed with teeth in the middle of its underside, grey green and dark teal, no dome, no fish'),
  # the Topiary, at its four sizes: cut back to its wire; then a size, a size, and filling the room. By the picture tool:
  # the character tool turns a dog three quarters round every time (takes a and b), and everything here is flat (0.29)
  'topiary1': ((44, 34), 'side profile of a thin running greyhound made of bent rusty iron wire, a hollow open wire frame with a few scraps of green leaf on it, steel garden shear blades for jaws, head at the right, tail at the left, all four legs seen side on, rusty brown and leaf green'),
  'topiary2': ((64, 50), 'side profile of a hunting hound clipped from a green garden hedge, body made of dense small green leaves, thin rusty iron wire legs, long steel garden shear blades for jaws, head at the right, tail at the left, all four legs seen side on, leaf green and dark green'),
  'topiary3': ((96, 72), 'side profile of a big heavy hound clipped from a dark green garden hedge, thick body made of dense leaves with a few small white flowers, deep chest, twigs sticking out, big steel garden shear blades for jaws, head at the right, tail at the left, all four legs seen side on, leaf green and dark green'),
  'topiary4': ((128, 100), 'side profile of a gigantic overgrown hound made of wild green hedge, a huge shaggy mass of dark green leaves with thorny branches and pink flowers bursting from its back, low heavy head with giant open steel garden shear blades for jaws, short thick legs, head at the right, tail at the left, all four legs seen side on, leaf green and dark green'),
}
size, desc = D[key]
if isinstance(size, tuple): pl.image(f'{key}_{take}', desc + END, size[0], size[1], True); from PIL import Image; f = os.path.join(HERE, f'{key}_{take}.png'); pl.snap(Image.open(f).convert('RGBA')).save(f)   # wider than it is tall: a picture, not a character (a character's canvas is square)
else: pl.character(f'{key}_{take}', desc + END, size); pl.pull(f'{key}_{take}')
