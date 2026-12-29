// The weapon trial: who there is to fight. A creature fight is set in a keeper's empty hall of the creature's own
// country, with nothing else in it; the minibosses and the keepers are met where they live.
// at: [kind, tiles from the middle of the hall]. asks: what the fight is a good question for.
export const FIGHTS = [
  { id: 'crawlers', group: 'Creatures', name: 'Crawlers', asks: 'Four on the ground. Can it handle a crowd?', n: 0, at: [['crawler', 8], ['crawler', 12], ['crawler', 16], ['crawler', -14]] },
  { id: 'bats', group: 'Creatures', name: 'Bats', asks: 'Four in the air. Can it reach up?', n: 0, at: [['flitter', 8], ['flitter', 13], ['flitter', -10], ['flitter', 18]] },
  { id: 'spitters', group: 'Creatures', name: 'Spitters', asks: 'They keep away and shoot. Can it close in?', n: 0, at: [['spitter', 14], ['spitter', 20], ['toad', -14]] },
  { id: 'worms', group: 'Creatures', name: 'Worms', asks: 'They come up under you. Is it quick enough?', n: 0, at: [['burrower', 8], ['burrower', 16], ['burrower', -12]] },
  { id: 'squalls', group: 'Creatures', name: 'Shield knights', asks: 'They hide behind a shield. Can it get through?', n: 3, at: [['squall', 10], ['squall', 18], ['squall', -14]] },
  { id: 'thornbacks', group: 'Creatures', name: 'Chargers', asks: 'They run at you. Can it stop one?', n: 4, at: [['thornback', 12], ['thornback', 20], ['thornback', -16]] },
  { id: 'sentinels', group: 'Creatures', name: 'Sentinels', asks: 'Two tall ones with a long reach.', n: 5, at: [['sentinel', 12], ['sentinel', -16]] },
  { id: 'eyes', group: 'Creatures', name: 'Watching eyes', asks: 'Four in the air, and they shoot.', n: 5, at: [['oculus', 10], ['oculus', 17], ['oculus', -12], ['oculus', -18]] },
  { id: 'yetis', group: 'Creatures', name: 'Yetis', asks: 'They throw, and they hit hard up close.', n: 2, at: [['yeti', 14], ['yeti', -14]] },
  { id: 'wraiths', group: 'Creatures', name: 'Wraiths and wisps', asks: 'They come through walls.', n: 1, at: [['wraith', 12], ['wraith', -14], ['wisp', 18]] },
  { id: 'sexton', group: 'Creatures', name: 'The Sexton', asks: 'One big one. A test of damage.', n: 0, at: [['sexton', 14]] },
  { id: 'mixed', group: 'Creatures', name: 'A bit of everything', asks: 'Ground, air and spit together. Swap weapons here.', n: 0, at: [['crawler', 9], ['crawler', 14], ['crawler', -10], ['flitter', 12], ['flitter', -14], ['spitter', 20], ['toad', -20]] },
  { id: 'hauler', group: 'Minibosses', name: 'The Hauler', n: 0, mini: 1 }, { id: 'precentor', group: 'Minibosses', name: 'The Precentor', n: 1, mini: 1 }, { id: 'roped', group: 'Minibosses', name: 'The Roped', n: 2, mini: 1 }, { id: 'lookout', group: 'Minibosses', name: 'The Lookout', n: 3, mini: 1 }, { id: 'topiary', group: 'Minibosses', name: 'The Topiary', n: 4, mini: 1 },
  { id: 'shiftboss', group: 'Minibosses', name: 'The Shift-boss', n: 6, mini: 1 }, { id: 'geode', group: 'Minibosses', name: 'The Geode', n: 7, mini: 1 }, { id: 'lid', group: 'Minibosses', name: 'The Lid', n: 8, mini: 1 }, { id: 'hoistman', group: 'Minibosses', name: 'The Hoistman', n: 9, mini: 1 }, { id: 'shotfirer', group: 'Minibosses', name: 'The Shot-firer', n: 10, mini: 1 },
  { id: 'warden', group: 'Keepers', name: 'The Warden', n: 0, boss: 1 }, { id: 'toll', group: 'Keepers', name: 'The Toll', n: 1, boss: 1 }, { id: 'wyrm', group: 'Keepers', name: 'The Wyrm', n: 2, boss: 1 }, { id: 'thunderhead', group: 'Keepers', name: 'The Thunderhead', n: 3, boss: 1 }, { id: 'mother', group: 'Keepers', name: 'The Mother', n: 4, boss: 1 }, { id: 'fallen', group: 'Keepers', name: 'The Fallen', n: 5, boss: 1 }, { id: 'auger', group: 'Keepers', name: 'The Auger', n: 10, boss: 1 },
];
