// Mukhayyat: Nebo's second peak, a ruined town and its tombs, and Crane's main dig.
// Rook's men patrol, Crane's dynamite changes the ground, and the tomb he blasts open is empty.
// 18 rooms, 5 fragments.
import { room, link, door, stele, ev, ghost, blk, patrol } from './kit.js'

const R = []
const add = (...args) => {
  const r = room(...args)
  R.push(r)
  return r
}

const gate = add(
  'muk-1',
  'The Town Gate',
  [0, 2],
  ['r......r', '........', '.2....2.', '........', '........', '.2....2.', '........', 'r......r'],
  {
    firstVisit: [
      'Samir',
      "Mukhayyat. A whole town under the dust... and Crane's flags on the hill. He's dug here first.",
    ],
  },
)
door(gate, 'w', 3, 'yard')

add(
  'muk-2',
  'The Main Street',
  [1, 2],
  ['........', '.--..--.', '........', '........', '........', '.--..--.', '........', '........'],
  {
    objects: [
      patrol(
        'muk-rook-2',
        [
          [1.2, 2.4],
          [6.2, 2.4],
        ],
        1.4,
      ),
    ],
  },
)

add(
  'muk-3',
  'The Market',
  [2, 2],
  ['.k......', '........', '..1..1..', '........', '........', '..1..1..', '........', '........'],
)

add(
  'muk-4',
  "Crane's Camp",
  [1, 1],
  ['........', '.111....', '.111....', '........', '........', '....111.', '....111.', '........'],
  {
    firstVisit: ['Elias', "Crane's tents. If his papers are anywhere, they're in there."],
    objects: [
      blk(1, 1, 1, 3, 2, 0.2, { material: 'canvas' }),
      patrol(
        'muk-rook-4',
        [
          [0.8, 4.2],
          [6.4, 4.2],
          [6.4, 3.0],
          [0.8, 3.0],
        ],
        1.6,
      ),
      ev(
        'muk-ev1',
        5.3,
        5.3,
        1,
        'Historical',
        "Crane's letter",
        "A letter on Crane's camp table, to a buyer in London: 'Should the object be found, it will be crated at once and shipped as agricultural machinery. Discretion assured.'",
      ),
    ],
  },
)

add(
  'muk-5',
  "Rook's Store",
  [0, 1],
  ['........', '.kk.....', '........', '........', '........', '........', '.....--.', '........'],
  {
    objects: [
      blk(5, 0.2, 0, 2, 0.8, 0.6, { material: 'dynamite' }),
      patrol(
        'muk-rook-5',
        [
          [1.2, 3.2],
          [5.6, 3.2],
        ],
        1.3,
      ),
    ],
  },
)

add(
  'muk-6',
  'The Ruined Houses',
  [2, 1],
  ['........', '.2..2...', '.2..2...', '........', '...  ...', '........', '.2..2...', '........'],
)

add(
  'muk-7',
  'The Oil Press',
  [3, 2],
  ['........', '........', '..1111..', '..1..1..', '..1111..', '........', '........', '........'],
  {
    objects: [
      ev(
        'muk-ev2',
        3.3,
        3.3,
        0,
        'Physical',
        'Under the press',
        "Inside the press basin, where the oil ran: a stone with the guardians' sword, and an arrow scratched towards the old tombs. Even the townspeople knew something was hidden on the mountain.",
      ),
    ],
  },
)

add(
  'muk-8',
  'The Tower',
  [3, 1],
  ['....2222', '....2222', '....1...', '........', '........', '........', '........', '........'],
  {
    objects: [
      { type: 'rope', id: 'tower-rope', x: 5.3, y: 2, z: 0, h: 2, ledge: 'n' },
      ev(
        'muk-ev3',
        6.5,
        0.5,
        2,
        'Testimonial',
        'A watchman\u2019s note',
        "Pencilled on the tower wall, in English: 'Watched the monks' hill all night. Lights in the rock below Siyagha at 2 a.m. Told Mr Crane. He laughed.' Signed with Rook's initials.",
      ),
    ],
  },
)

add(
  'muk-9',
  'The Rock-Cut Tombs',
  [2, 3],
  ['1......1', '1.-..-.1', '........', '........', '1......1', '1.-..-.1', '........', '........'],
)

add(
  'muk-10',
  'The Tomb Passage',
  [3, 3],
  ['........', '.  ..  .', '........', '........', '.  ..  .', '........', '........', '........'],
  {
    dark: true,
  },
)

add(
  'muk-11',
  'The Blast Site',
  [1, 3],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    onEnter: {
      shake: 1.2,
      hide: ['old-wall'],
      say: [
        ['Samir', 'Down! DOWN!'],
        ['Elias', "Good Lord. That was Crane's dynamite. He's blown the wall clean out."],
        ['Samir', 'And opened a way for us. Kind of him.'],
      ],
    },
    objects: [
      blk(4, 0, 0, 1, 3, 2.4, { group: 'old-wall' }),
      blk(5, 0, 0, 3, 3, 0.1, { material: 'rubble' }),
      blk(5, 3, 0, 3, 0.4, 2.4),
      ev(
        'muk-ev4',
        6.3,
        1.3,
        0.1,
        'Physical',
        'Behind the blasted wall',
        "A sealed room the town forgot. On its floor, a pilgrim's lamp and a scratched line of Greek: 'they went up from here to the place of the stair'.",
      ),
    ],
  },
)

add(
  'muk-12',
  'The Spoil Heaps',
  [0, 3],
  ['--......', '-1-.....', '--......', '........', '......--', '.....-1-', '......--', '........'],
)

add(
  'muk-13',
  "Crane's Shaft",
  [1, 0],
  ['22222222', '22222222', '........', '........', '.1......', '........', '........', '........'],
  {
    doors: { n: [3, 2] },
    objects: [{ type: 'rope', id: 'shaft-rope', x: 2.3, y: 2, z: 0, h: 2, ledge: 'n' }],
  },
)

add(
  'muk-14',
  'The Dig Face',
  [2, 0],
  ['rr....rr', '........', '........', '........', '........', '........', '........', 'r......r'],
  {
    objects: [
      patrol(
        'muk-rook-14a',
        [
          [1.2, 2.2],
          [6.4, 2.2],
        ],
        1.7,
      ),
      patrol(
        'muk-rook-14b',
        [
          [6.4, 5.2],
          [1.2, 5.2],
        ],
        1.5,
      ),
    ],
  },
)

add(
  'muk-15',
  'The Empty Tomb',
  [3, 0],
  ['..2..2..', '..2..2..', '........', '........', '..1..1..', '........', '........', '........'],
  {
    doors: { e: [2, 1.5] },
    onEnter: {
      say: [
        ['Crane', '(from outside) Empty?! Rook, I paid for a tomb, not a hole in a hill! Keep digging!'],
        ['Elias', 'So this is what all the dynamite was for. A tomb, blasted open... with nothing in it.'],
      ],
    },
    objects: [
      stele(
        'muk-tomb-stele',
        3.5,
        1.4,
        'No one knows the grave',
        'ΟΥΔΕΙΣ ΟΙΔΕ ΤΟΝ ΤΑΦΟΝ',
        "'No one knows the grave.' Somebody went to a great deal of trouble to build a tomb that says it isn't one.",
      ),
      ghost('tomb-way', 6, 3, 0, 1, 1, 0.5),
      ghost('tomb-way', 7, 3, 0, 1, 1, 1),
      ghost('tomb-way', 7, 2, 0, 1, 1, 1.5),
    ],
  },
)

add('muk-16', 'Behind the Tomb', [4, 0], ['........', '.=....=.', '........', '........', '........', '........'], {
  firstVisit: [
    'Elias',
    'The decoy tomb was a door. The guardians built it for grave robbers to find, and to stop looking.',
  ],
  objects: [
    ev(
      'muk-ev5',
      3.3,
      3.3,
      0,
      'Physical',
      'The guardians\u2019 decoy',
      'Tool marks on the back of the empty tomb, cut from this side. The tomb was built to be found and to disappoint. The real way runs on, under the mountain, towards Siyagha.',
    ),
  ],
})

add(
  'muk-17',
  'The Village Church',
  [4, 1],
  ['.C....C.', '........', '..----..', '........', '........', '..----..', '........', '........'],
  {
    objects: [
      stele(
        'muk-church',
        3.5,
        0.4,
        'A mosaic inscription',
        'ΚΥΡΙΕ ΜΝΗΣΘΗΤΙ',
        "'Lord, remember...' and then the names of the villagers who paid for the floor. Ordinary people, a long time ago.",
      ),
    ],
  },
)

add('muk-18', 'The Hermit\u2019s Cell', [4, 2], ['......', '.-....', '......', '....1.', '......', '......'])

export const MUKHAYYAT = link(
  R.map((r) => ({ ...r, wing: 'mukhayyat' })),
  [
    ['muk-1', 'muk-2'],
    ['muk-2', 'muk-3'],
    ['muk-2', 'muk-4'],
    ['muk-4', 'muk-5'],
    ['muk-4', 'muk-13'],
    ['muk-13', 'muk-14'],
    ['muk-14', 'muk-15'],
    ['muk-15', 'muk-16'],
    ['muk-3', 'muk-6'],
    ['muk-6', 'muk-14'],
    ['muk-3', 'muk-7'],
    ['muk-7', 'muk-8'],
    ['muk-8', 'muk-17'],
    ['muk-17', 'muk-18'],
    ['muk-3', 'muk-9'],
    ['muk-9', 'muk-10'],
    ['muk-9', 'muk-11'],
    ['muk-11', 'muk-12'],
  ],
)
