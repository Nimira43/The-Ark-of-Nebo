// 'Uyun Musa, continued: beyond the Guardians' Gate, deeper into the springs, where Crane
// is pumping the old galleries dry. 12 rooms, 3 fragments. Ends back in the hub's Cistern Yard.
import { room, link, door, stele, ev, patrol } from './kit.js'

const R = []
const add = (...args) => {
  const r = room(...args)
  R.push(r)
  return r
}

const lower = add(
  'musa-1',
  'The Lower Spring',
  [4, 0],
  ['........', '.C....C.', '........', '........', '........', '..-..-..', '.C....C.', '........'],
  {
    water: 0.3,
    firstVisit: ['Samir', "Beyond the guardians' gate, the springs run on. And somewhere ahead... is that an engine?"],
  },
)
door(lower, 's', 3, 'gatehouse')

add(
  'musa-2',
  'The Old Channel',
  [3, 0],
  ['...  ...', '...  ...', '...  ...', '...  ...', '...  ...', '...gg...', '...  ...', '...  ...'],
  {
    ghost: 'musa-bridge',
    doors: { n: 1, e: 1 },
    objects: [
      stele(
        'musa-chan-stele',
        5.5,
        3.3,
        'The water knows the way',
        'ΤΟ ΥΔΩΡ ΓΝΩΡΙΖΕΙ ΤΗΝ ΟΔΟΝ',
        "'The water knows the way.' Wherever the old channel ran, there was a stone to walk on, just under the surface... and there it is.",
        { reveals: 'musa-bridge' },
      ),
    ],
  },
)

add(
  'musa-3',
  'The Second Flood',
  [3, -1],
  ['........', '........', '22......', '22=1-...', '22......', '........', '........', '........'],
  {
    doors: { w: [3, 2] },
    flood: { delay: 3, to: 2.4, rate: 0.13 },
  },
)

add(
  'musa-4',
  'The Sluice Stair',
  [2, -1],
  ['........', '........', '..-..-..', '........', '........', '..-..-..', '........', '........'],
  {
    objects: [
      {
        type: 'wheel',
        id: 'musa-wheel-fish',
        x: 1.5,
        y: 0.3,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'fish',
        action: { room: 'musa-4', level: 1.0, rate: 0.7, drain: 6 },
      },
      {
        type: 'wheel',
        id: 'musa-wheel-sword',
        x: 5.5,
        y: 0.3,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'sword',
        action: { room: 'musa-5', level: 1.2, rate: 0.35 },
      },
    ],
  },
)

add(
  'musa-5',
  'The Raft Hall',
  [1, -1],
  ['........', '........', '=.......', '=.1-....', '=.......', '........', '........', '........'],
  {
    doors: { w: [3, 1.5] },
    verifyWater: 1.2,
    objects: [{ type: 'pushable', id: 'musa-raft', x: 1, y: 2, w: 1, d: 3, h: 0.5, fixed: true, floats: true }],
  },
)

add(
  'musa-6',
  "Rook's Pump",
  [0, -1],
  ['........', '.11.....', '.11.....', '........', '........', '........', '........', '........'],
  {
    firstVisit: ['Elias', 'A steam pump, here! Crane is draining the springs to dig underneath them. Vandal.'],
    objects: [
      patrol(
        'musa-rook-6',
        [
          [1.5, 5.2],
          [5.6, 5.2],
        ],
        1.4,
      ),
      ev(
        'musa-ev1',
        5.3,
        1.3,
        0,
        'Historical',
        "Rook's orders",
        "A pencilled note by the pump: 'Mr C. wants the lower galleries dry by Friday. Old Arab says the water was put there on purpose. Mr C. says rot.'",
      ),
    ],
  },
)

add(
  'musa-7',
  'The Dark Conduit',
  [0, -2],
  ['........', '. .. . .', '........', '........', '... ....', '........', '. ...  .', '........'],
  {
    dark: true,
  },
)

add(
  'musa-8',
  'The Rotten Gallery',
  [1, -2],
  ['.~~.~~~.', '.~~~~~~.', '.~~~~~~.', '........', '........', '........', '........', '........'],
  {
    objects: [
      ev(
        'musa-ev3',
        3.3,
        0.3,
        0,
        'Physical',
        'A bronze tag',
        "A little bronze tag on a cord, green with age, stamped with a sword and a single Hebrew letter. The kind of tag you'd tie to a sealed jar... or a sealed box.",
      ),
    ],
  },
)

add(
  'musa-9',
  'The Drip Cave',
  [2, -2],
  ['........', '........', '........', '..xxxx..', '........', '........', '........', '........'],
  {
    objects: [
      stele(
        'musa-drip',
        3.5,
        0.4,
        'Not the straight way',
        'ΜΗ ΤΗΝ ΕΥΘΕΙΑΝ',
        "'Not the straight way.' Somebody here had a sense of humour. Go round, Samir. Whatever you do, go round.",
      ),
    ],
  },
)

add(
  'musa-10',
  'The Rope Shaft',
  [3, -2],
  ['........', '........', '.....222', '.....222', '.....222', '.....1..', '........', '........'],
  {
    doors: { e: [3, 2] },
    objects: [{ type: 'rope', id: 'musa-rope', x: 4.6, y: 3.3, z: 0, h: 2, ledge: 'e' }],
  },
)

add(
  'musa-11',
  'The Upper Reservoir',
  [4, -2],
  ['....   .', '.... - .', '....   .', '........', '........', '........', '........', '........'],
  {
    water: 0.9,
    objects: [
      ev(
        'musa-ev2',
        5.3,
        1.3,
        0.5,
        'Physical',
        "The reservoir's island",
        'A stone island with a carved basin on top, dry, and the sword cut beside it. Offerings were left here once: a few old coins still lie in the dust.',
      ),
    ],
  },
)

const stair = add(
  'musa-12',
  'The Reservoir Stair',
  [4, -1],
  ['........', '.----...', '........', '........', '........', '...--...', '........', '........'],
)
door(stair, 's', 3, 'yard')

export const MUSA = link(
  R.map((r) => ({ ...r, wing: 'musa' })),
  [
    ['musa-1', 'musa-2'],
    ['musa-2', 'musa-3'],
    ['musa-3', 'musa-4'],
    ['musa-4', 'musa-5'],
    ['musa-5', 'musa-6'],
    ['musa-6', 'musa-7'],
    ['musa-7', 'musa-8'],
    ['musa-8', 'musa-9'],
    ['musa-9', 'musa-10'],
    ['musa-10', 'musa-11'],
    ['musa-11', 'musa-12'],
  ],
)
