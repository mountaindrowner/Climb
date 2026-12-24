// The Spires' rope bridge (docs/phase21-sheet.md, section 3; build 137): the Roped's arena. It is no room of its own: it is
// the way from the spire to the shrine's cave (level.js `ropeway`, with a little of the spire east of it and of the shelf
// under it), laid again as three spans and two gaps.
//   the middle   long enough for three on one rope and for him. Its two ends are what the fight is about
//   the ends     a short span to the cave's sill, and one out of the gap through the needle. Nothing on the bridge is
//                shut, and nothing on it can stop him: he can go by them at any time
//   under it     the shelf, and, out from it to the needle, the first bridge, the one that fell: whatever goes over
//                either end lands there, and the way back is up the shelf's steps, to the west
//   the rope     from the stake they went over by, once they have: two knots of it to climb by (roped.js hangs it at the
//                end they went over)
// Columns are the ropeway's own, and go on past its last (39) into the spire's room; rows are its own, from its floor.
export const BRIDGE = { row: 1, stand: 2, west: [4, 9], mid: [15, 42], east: [48, 57], under: -11, shelf: [6, 30], old: [31, 53], knots: [-7, -3] };
export const far = { left: 0, right: 0, build(X){
  const r = X.roomOf('ropeway'); if (!r) return; r.mini = 'roped'; r.title = 'THE ROPE BRIDGE';
  const put = (type, x, y, more) => X.marks.push({ type, x: r.tx0 + x, y: r.ty0 + y, ...more });
  put('chest', 6, BRIDGE.stand, { holds: 'relic:stake', prize: 'roped' });
  BRIDGE.knots.forEach((y, n) => put('mover', BRIDGE.mid[0] - 1, y, { kind: 'still', w: 2.6, look: 'knot', key: 'roped', n }));
} };
