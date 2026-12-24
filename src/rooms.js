// Vertical slice: the Pilgrims' Road (the hub of Mount Nebo) and the 'Uyun Musa wing, the Springs of Moses.
// Room sides: n = the y = 0 edge (back right), w = the x = 0 edge (back left),
// s = the y = d edge (front left), e = the x = w edge (front right).
// A door's `at` is the tile index along its wall; `z` is the height of its threshold.
// `map` is the room's position on the mosaic map. `locked` doors open from the far side only.

import { expand } from './layout.js'
import { HUB } from './rooms/hub.js'
import { SIYAGHA } from './rooms/siyagha.js'
import { MUKHAYYAT } from './rooms/mukhayyat.js'
import { PISGAH } from './rooms/pisgah.js'
import { MUSA } from './rooms/musa.js'
import { SANCTUARY } from './rooms/sanctuary.js'
import { JERUSALEM, JER_START, JER_INTRO, CHAPTER_CARDS } from './rooms/jerusalem.js'
import { DEADSEA, DS_START, DS_INTRO } from './rooms/deadsea.js'
import { MADABA, MAD_START, MAD_INTRO } from './rooms/madaba.js'
export { JER_START, JER_INTRO, CHAPTER_CARDS, DS_START, MAD_START }
export { DEDUCTIONS } from './rooms/deductions.js'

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
  ['Samir', 'Mount Nebo. Ashdown came this way with the Journey of Jeremiah, and Crane is a day ahead of us.'],
  ['Elias', "Then let's find what Ashdown found, before Crane does. Lead on, Samir. Slowly, if you please."],
  [
    'Tip',
    'Together again: press C for a leg-up, so Elias can ride on Samir and reach what neither could alone. H for help.',
  ],
]

const BASE = [
  {
    id: 'road',
    map: [2, 4],
    name: "The Pilgrims' Road",
    w: 8,
    d: 8,
    palette: 'nebo',
    exits: [
      { side: 'n', at: 3, z: 0, to: 'camp' },
      { side: 'e', at: 2, z: 0, to: 'spring', locked: true },
    ],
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
    map: [2, 3],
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
    map: [3, 3],
    name: 'The Fallen Lintel',
    w: 8,
    d: 6,
    palette: 'nebo',
    firstVisit: ['Elias', "A fallen lintel... and there's carving up on that wall. Rather high up, I'm afraid."],
    exits: [
      { side: 'w', at: 3, z: 0, to: 'camp' },
      { side: 'n', at: 1, z: 0, to: 'terrace' },
    ],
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
    map: [1, 3],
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
      { side: 'w', at: 1, z: 0, to: 'crane' },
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
    map: [1, 2],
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
    map: [2, 2],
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
  // ------------------------------------------------------------------ 'Uyun Musa wing

  {
    id: 'crane',
    map: [0, 3],
    name: "Crane's Dig",
    w: 8,
    d: 8,
    palette: 'nebo',
    firstVisit: ['Samir', "Crane's dig. That's one of Rook's men. Don't let him catch you poking about, Doctor."],
    exits: [
      { side: 'e', at: 1, z: 0, to: 'stair' },
      { side: 'n', at: 2, z: 0, to: 'sluice' },
    ],
    objects: [
      blk(6, 0, 0, 2, 1, 1),
      blk(0, 0, 0, 1.5, 1, 0.8),
      blk(0.3, 6.6, 0, 0.8, 0.8, 0.8, { material: 'crate' }),
      blk(1.3, 6.9, 0, 0.6, 0.6, 0.5, { material: 'dynamite' }),
      blk(6.6, 6.4, 0, 0.8, 0.8, 0.5, { material: 'dynamite' }),
      {
        type: 'patrol',
        id: 'rook-1',
        x: 2,
        y: 3,
        speed: 1.5,
        path: [
          [2, 3],
          [5.2, 3],
          [5.2, 5.8],
          [2, 5.8],
        ],
      },
      {
        type: 'evidence',
        id: 'ev6',
        x: 4,
        y: 3.1,
        z: 0,
        kind: 'Historical',
        title: "Crane's working list",
        text: "A page copied from the Treatise of the Vessels, the list of hiding places said to come from a bronze tablet. Half the entries are crossed out in Crane's hand. Beside 'the spring' he has written: 'Nebo? Rook to dig.'",
      },
    ],
  },

  {
    id: 'sluice',
    map: [0, 2],
    name: 'The Sluice Gallery',
    w: 8,
    d: 6,
    palette: 'basin',
    firstVisit: [
      'Elias',
      'Sluice wheels! The monks fed every cistern on the mountain from here. Two wheels... I wonder which does what.',
    ],
    holes: rect(0, 6, 3, 3),
    exits: [
      { side: 's', at: 2, z: 0, to: 'crane' },
      { side: 'e', at: 3, z: 0, to: 'hall' },
    ],
    objects: [
      blk(7.2, 0, 0, 0.8, 0.8, 3, { material: 'column' }),
      {
        type: 'stele',
        id: 'sluice-stele',
        x: 3.5,
        y: 0.6,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        title: 'The sword gives water',
        text: 'ΤΟ ΞΙΦΟΣ ΔΙΔΩΣΙΝ ΥΔΩΡ',
        gloss:
          "Greek: 'The sword gives water.' One of those wheels has a sword carved on it. I'd suggest that one, Samir.",
      },
      {
        type: 'wheel',
        id: 'wheel-fish',
        x: 1.2,
        y: 0.3,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'fish',
        action: { room: 'sluice', level: 1.3, rate: 0.7, drain: 8 },
      },
      {
        type: 'wheel',
        id: 'wheel-sword',
        x: 5.6,
        y: 0.3,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'sword',
        action: { room: 'hall', level: 1.2, rate: 0.35 },
      },
    ],
  },

  {
    id: 'hall',
    map: [0, 1],
    name: 'The Cistern Hall',
    w: 8,
    d: 8,
    palette: 'basin',
    firstVisit: [
      'Samir',
      "A cistern hall, bone dry. That doorway up there must be the way on, but even I can't reach it from here.",
    ],
    exits: [
      { side: 'w', at: 3, z: 0, to: 'sluice' },
      { side: 'n', at: 5, z: 2, to: 'flood' },
    ],
    objects: [
      blk(4, 0, 0, 4, 1, 2),
      blk(1, 0, 0, 1, 1, 1),
      blk(1, 1, 0, 1, 1, 0.5),
      blk(0, 7.2, 0, 0.8, 0.8, 3, { material: 'column' }),
      blk(7.2, 7.2, 0, 0.8, 0.8, 3, { material: 'column' }),
      { type: 'pushable', id: 'hall-raft', x: 2, y: 0, w: 2, d: 1, h: 0.5, fixed: true, floats: true },
    ],
  },

  {
    id: 'flood',
    map: [1, 1],
    name: 'The Flood Channel',
    w: 8,
    d: 8,
    palette: 'basin',
    flood: { delay: 3, to: 2.6, rate: 0.11 },
    holes: rect(0, 4, 5, 5),
    exits: [
      { side: 's', at: 5, z: 0, to: 'hall' },
      { side: 'n', at: 2, z: 2, to: 'spring' },
    ],
    objects: [
      blk(1, 0, 0, 6, 1, 2),
      blk(3, 1, 0, 1, 1, 1),
      blk(6, 3, 0, 1, 1, 0.5),
      blk(6, 2, 0, 1, 1, 1),
      blk(6, 1, 0, 1, 1, 1.5),
      blk(0, 0, 0, 0.8, 0.8, 3.2, { material: 'column' }),
      {
        type: 'evidence',
        id: 'ev7',
        x: 0.3,
        y: 6.6,
        z: 0,
        kind: 'Physical',
        title: 'Flood marks',
        text: 'Old tide lines on the channel walls, one above another, and a sword cut above the highest. The guardians knew this channel flooded. Whoever came this way had to be quick, or clever.',
      },
    ],
  },

  {
    id: 'spring',
    map: [3, 2],
    name: "'Uyun Musa: the Spring",
    w: 8,
    d: 6,
    palette: 'basin',
    water: 0.25,
    firstVisit: ['Samir', 'Fresh water. Sweet water! And a door in that wall, sealed from the other side.'],
    exits: [
      { side: 's', at: 2, z: 0, to: 'flood' },
      { side: 'w', at: 3, z: 0, to: 'road' },
      { side: 'e', at: 3, z: 0, to: 'well' },
    ],
    objects: [
      blk(0, 0, 0, 2, 1, 1.4),
      blk(2, 0, 0, 1, 0.8, 0.8),
      blk(6, 1, 0, 1, 1, 0.4),
      blk(7.2, 4.8, 0, 0.8, 0.8, 2.6, { material: 'column' }),
      {
        type: 'stele',
        id: 'spring-stele',
        x: 4,
        y: 0.4,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        title: 'The spring of Moses',
        text: 'ΠΗΓΗ ΜΩΥΣΕΩΣ',
        gloss:
          "Greek: 'Spring of Moses.' This is the spring the monks showed the pilgrim. Fifteen centuries, Samir, and it's still running.",
      },
      {
        type: 'evidence',
        id: 'ev8',
        x: 6.3,
        y: 1.3,
        z: 0.4,
        kind: 'Testimonial',
        title: "The monks' spring",
        text: "The pilgrim's diary says the monks led her down from the church to water flowing out of the rock, and told her it was the water Moses gave the people in the desert. Here it is, exactly where she said.",
      },
    ],
  },

  {
    id: 'well',
    map: [4, 2],
    name: 'The Well Shaft',
    w: 8,
    d: 8,
    palette: 'nebo',
    firstVisit: [
      'Elias',
      "A well shaft, and a ledge far beyond my reach. There's an iron ring up there, Samir. Made for a rope, if ever I saw one.",
    ],
    holes: rect(4, 5, 5, 6),
    exits: [
      { side: 'w', at: 3, z: 0, to: 'spring' },
      { side: 'n', at: 5, z: 2.5, to: 'gatehouse' },
    ],
    objects: [
      blk(3, 0, 0, 5, 2, 2.5),
      blk(2, 1, 0, 1, 1, 2),
      blk(2, 2, 0, 1, 1, 1),
      blk(0, 7.2, 0, 0.8, 0.8, 2.6, { material: 'column' }),
      { type: 'rope', id: 'well-rope', x: 5.3, y: 2, z: 0, h: 2.5, ledge: 'n' },
      {
        type: 'evidence',
        id: 'ev9',
        x: 7.3,
        y: 0.4,
        z: 2.5,
        kind: 'Historical',
        title: 'A note on the wellhead',
        text: "Scratched into the stone in Ashdown's hand: 'J. went down by the springs and up by the cords.' Cords: ropes. Whoever carried the Journey's secret climbed this shaft as we did.",
      },
    ],
  },

  {
    id: 'gatehouse',
    map: [4, 1],
    name: "The Guardians' Gate",
    w: 8,
    d: 6,
    palette: 'nebo',
    firstVisit: ['Samir', 'A portcullis, and a stone plate in the floor. I think the one works the other.'],
    exits: [
      { side: 's', at: 5, z: 0, to: 'well' },
      { side: 'n', at: 5, z: 0, to: 'musa-1' },
    ],
    objects: [
      blk(0, 2, 0, 3, 1, 1.6),
      blk(4, 2, 0, 4, 1, 1.6),
      { type: 'gate', id: 'gh-gate', x: 3, y: 2, w: 1, d: 1, h: 1.6, plate: 'gh-plate' },
      { type: 'plate', id: 'gh-plate', x: 6, y: 4, w: 1, d: 1 },
      { type: 'lever', id: 'gh-lever', x: 0, y: 1, z: 1, gate: 'gh-gate' },
      blk(6.2, 0.2, 0, 1, 1, 1, { material: 'column' }),
      {
        type: 'stele',
        id: 'gh-stele',
        x: 1,
        y: 4.6,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: 0.5,
        title: 'One holds, one passes',
        text: 'Ο ΕΙΣ ΚΡΑΤΕΙ · Ο ΕΤΕΡΟΣ ΔΙΕΡΧΕΤΑΙ',
        gloss:
          "Greek: 'One holds, the other passes through.' A gate built for two. Samir, if you'd be so good as to stand on that plate...",
      },
      {
        type: 'evidence',
        id: 'ev10',
        x: 6.5,
        y: 0.5,
        z: 1,
        kind: 'Physical',
        title: "The guardians' gate",
        text: 'Behind the portcullis, a sword cut deep into the wall and, beneath it, the first steps of a stair going down into the mountain, blocked by a fall of rock. The way on lies deeper in Nebo.',
      },
    ],
  },
]

// The slice's first rooms belong to the hub and the Springs wing.
const BASE_WING = { road: 'hub', camp: 'hub', lintel: 'hub' }
for (const r of BASE) r.wing = BASE_WING[r.id] || 'musa'

export const ROOMS = [
  ...JERUSALEM,
  ...DEADSEA,
  ...MADABA,
  ...BASE,
  ...HUB,
  ...SIYAGHA,
  ...MUKHAYYAT,
  ...PISGAH,
  ...MUSA,
  ...SANCTUARY,
].map(expand)

// Where each chapter begins, who you control first, and the opening lines.
export const CHAPTERS = {
  1: { start: JER_START, intro: JER_INTRO, card: CHAPTER_CARDS[1], active: 1 },
  2: { start: DS_START, intro: DS_INTRO, card: CHAPTER_CARDS[2], active: 1 },
  3: { start: MAD_START, intro: MAD_INTRO, card: CHAPTER_CARDS[3], active: 1 },
  4: { start: START, intro: INTRO, card: CHAPTER_CARDS[4], active: 0 },
}
