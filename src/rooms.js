// Vertical slice, part 1: the Pilgrims' Road (hub) and the way down towards the Springs of Moses.
// Room sides: n = the y = 0 edge (back right), w = the x = 0 edge (back left),
// s = the y = d edge (front left), e = the x = w edge (front right).
// A door's `at` is the tile index along its wall; `z` is the height of its threshold.

const blk = (x, y, z, w, d, h, extra = {}) => ({ type: 'block', x, y, z, w, d, h, ...extra })
const ghost = (group, x, y, z, w, d, h) => ({ type: 'ghost', group, x, y, z, w, d, h })
const floorTiles = (type, list) => list.map(([x, y]) => ({ type, x, y, z: -1, w: 1, d: 1, h: 1 }))

function rect(x0, x1, y0, y1) {
  const out = []
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push([x, y])
  return out
}

// The basin: a rim, a line of four stepping stones (the third is false) and a dais.
function basinHoles() {
  const out = []
  for (let x = 2; x <= 7; x++) {
    for (let y = 0; y < 6; y++) {
      const stone = y === 1 && x >= 2 && x <= 5
      const dais = x >= 6 && y <= 2
      if (!stone && !dais) out.push([x, y])
    }
  }
  return out
}

export const START = {
  samir: { room: 'road', x: 3.2, y: 5.6, z: 0 },
  elias: { room: 'road', x: 4.6, y: 6.3, z: 0 },
}

export const INTRO = [
  ['Samir', "Mount Nebo. Ashdown's last letter came from somewhere on this mountain."],
  ['Elias', "Then let's find out what he found. Lead on, Samir. Slowly, if you please."],
  ['Tip', 'Arrows or WASD to move, Space to jump, Tab to switch between Samir and Elias. H for help.'],
]

export const ROOMS = [
  {
    id: 'road',
    name: "The Pilgrims' Road",
    w: 8,
    d: 8,
    palette: 'nebo',
    exits: [{ side: 'n', at: 3, z: 0, to: 'camp' }],
    objects: [
      blk(0, 0, 0, 1, 1, 2.6, { material: 'column' }),
      blk(7, 0, 0, 1, 1, 1.4, { material: 'column' }),
      blk(0, 6, 0, 1, 2, 0.5),
      blk(1.5, 3, 0, 2, 0.8, 0.5),
      blk(5, 4, 0, 1, 1, 1),
      {
        type: 'stele',
        id: 'road-stele',
        x: 5,
        y: 1.2,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        title: "The pilgrims' stone",
        text: 'ΕΝΘΑΔΕ ΑΝΕΒΗ ΜΩΥΣΗΣ',
        gloss:
          "Greek: 'Here Moses went up.' Pilgrims carved this. Silvia, or whoever she really was, would have walked straight past it.",
      },
      {
        type: 'evidence',
        id: 'ev1',
        x: 5.3,
        y: 4.3,
        z: 1,
        kind: 'Historical',
        title: "The pilgrim's diary (Gamurrini, 1887)",
        text: "Gamurrini's new edition of the pilgrim he calls Silvia. She climbed this road with monks as her guides. They showed her the spring Moses gave the people, and the place where they said holy Moses was laid, though Deuteronomy says no one knows it.",
      },
    ],
  },

  {
    id: 'camp',
    name: "Ashdown's Camp",
    w: 8,
    d: 8,
    palette: 'nebo',
    firstVisit: ['Samir', "Ashdown's tent. Nobody has been here for months. And that drop... he never crossed it."],
    holes: rect(4, 6, 0, 7),
    exits: [
      { side: 's', at: 3, z: 0, to: 'road' },
      { side: 'e', at: 3, z: 0, to: 'lintel' },
      { side: 'w', at: 5, z: 0, to: 'stair' },
    ],
    objects: [
      blk(0.3, 0.3, 0, 1.6, 1.4, 1.3, { material: 'canvas' }),
      blk(0.4, 2.2, 0, 0.7, 0.7, 0.5, { material: 'crate' }),
      {
        type: 'stele',
        id: 'camp-stele',
        x: 2.5,
        y: 1.2,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        reveals: 'camp-bridge',
        title: 'The hidden way',
        text: 'VIA OCCVLTA · T.A. 1887',
        gloss:
          "Latin, in Ashdown's hand: 'the hidden way'. And an older line beneath it: 'the faithful walk where none can see.' Samir, look! The old stones are rising out of the dark!",
      },
      ghost('camp-bridge', 4, 3, -1, 1, 1, 1),
      ghost('camp-bridge', 5, 3, -1, 1, 1, 1),
      ghost('camp-bridge', 6, 3, -1, 1, 1, 1),
      {
        type: 'evidence',
        id: 'ev2',
        x: 1.4,
        y: 3.2,
        z: 0,
        kind: 'Historical',
        title: "Ashdown's journal, half burned",
        text: "'...the Journey says the guardians marked the true way with a sword, as Jeremiah gave Judas the golden sword. Below the road, the springs. Then the stair. Then...' The rest is ash.",
      },
    ],
  },

  {
    id: 'lintel',
    name: 'The Fallen Lintel',
    w: 8,
    d: 6,
    palette: 'nebo',
    firstVisit: ['Elias', "A fallen lintel... and there's carving up on that wall. Rather high up, I'm afraid."],
    exits: [{ side: 'w', at: 3, z: 0, to: 'camp' }],
    objects: [
      blk(0, 0, 0, 0.8, 0.8, 2.8, { material: 'column' }),
      blk(1.5, 4.4, 0, 3, 0.9, 0.7, { material: 'column' }),
      blk(7, 0, 0, 1, 1, 2, { material: 'column' }),
      {
        type: 'plaque',
        id: 'lintel-plaque',
        wall: 'n',
        x: 3.6,
        y: 0,
        z: 2.3,
        w: 1.2,
        d: 0.05,
        h: 0.5,
        readZ: 2.6,
        reveals: 'lintel-steps',
        title: 'The stair of the guardians',
        text: 'ΚΛΙΜΑΞ ΤΩΝ ΦΥΛΑΚΩΝ',
        gloss:
          "Greek: 'The stair of the guardians.' There's a little golden sword carved beside it. The steps were here all along. We simply couldn't see them.",
      },
      ghost('lintel-steps', 5, 0, 0, 1, 1, 1),
      ghost('lintel-steps', 6, 0, 0, 1, 1, 1.5),
      {
        type: 'evidence',
        id: 'ev3',
        x: 7.3,
        y: 0.3,
        z: 2,
        kind: 'Physical',
        title: "The guardians' mark",
        text: 'A golden sword cut into the top step, the same mark Ashdown described. Whoever built this stair meant it to be found only by someone who could read the wall.',
      },
    ],
  },

  {
    id: 'stair',
    name: 'The Cistern Stair',
    w: 8,
    d: 8,
    palette: 'nebo',
    firstVisit: [
      'Samir',
      "A cistern stair. That platform's too high for Elias. And mind that corner: the floor there is rotten.",
    ],
    exits: [
      { side: 'e', at: 5, z: 0, to: 'camp' },
      { side: 'n', at: 5, z: 1, to: 'aqueduct' },
    ],
    objects: [
      blk(4, 0, 0, 4, 2, 1),
      blk(0, 0, 0, 1, 1, 2.4, { material: 'column' }),
      { type: 'pushable', id: 'stair-crate', x: 4.5, y: 4.5, w: 1, d: 1, h: 0.5 },
      ...floorTiles(
        'fragile',
        rect(0, 3, 4, 7).filter(([x, y]) => !(x === 0 && y === 7)),
      ),
      {
        type: 'evidence',
        id: 'ev4',
        x: 0.3,
        y: 7.3,
        z: 0,
        kind: 'Physical',
        title: "A mason's mark",
        text: "A Greek letter and a small sword, cut into the cistern wall: the same mark as the guardians' stair. The people who built the stair also built the cistern.",
      },
    ],
  },

  {
    id: 'aqueduct',
    name: 'The Dark Aqueduct',
    w: 8,
    d: 8,
    palette: 'moon',
    dark: true,
    firstVisit: ['Samir', "I can't see my own hand in here. This needs Elias and his lantern."],
    holes: rect(0, 6, 3, 3),
    exits: [
      { side: 's', at: 5, z: 1, to: 'stair' },
      { side: 'e', at: 1, z: 0, to: 'basin' },
    ],
    objects: [
      blk(3, 5, 0, 5, 3, 1),
      blk(2, 6, 0, 1, 1, 0.5),
      blk(0, 0, 0, 0.7, 0.7, 3, { material: 'column' }),
      blk(0, 7.2, 0, 0.7, 0.7, 3, { material: 'column' }),
      {
        type: 'stele',
        id: 'aqueduct-stele',
        x: 1,
        y: 0.5,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        title: 'The third stone',
        text: 'Ο ΤΡΙΤΟΣ ΛΙΘΟΣ ΨΕΥΔΕΤΑΙ',
        gloss:
          "Greek: 'The third stone lies.' And scratched underneath, in English: 'Count from the rim. T.A.' Whatever it means, it's meant for somewhere further in.",
      },
    ],
  },

  {
    id: 'basin',
    name: 'The Hidden Basin',
    w: 8,
    d: 6,
    palette: 'basin',
    firstVisit: ['Samir', "Stepping stones over a flooded cistern. I'd rather know which ones are safe."],
    holes: basinHoles(),
    exits: [{ side: 'w', at: 1, z: 0, to: 'aqueduct' }],
    objects: [
      { type: 'trap', x: 4, y: 1, z: -1, w: 1, d: 1, h: 1 },
      blk(6.2, 0.2, 0, 1.2, 1.2, 0.5, { material: 'column' }),
      blk(0, 4.5, 0, 0.8, 0.8, 2.6, { material: 'column' }),
      {
        type: 'evidence',
        id: 'ev5',
        x: 6.6,
        y: 0.6,
        z: 0.5,
        kind: 'Testimonial',
        title: 'Deuteronomy 34:6',
        text: "'...but no man knoweth of his sepulchre unto this day.' (KJV). Two things hidden on one mountain: the lawgiver's grave and, if Jeremiah's tradition is true, the Ark.",
      },
    ],
  },
]
