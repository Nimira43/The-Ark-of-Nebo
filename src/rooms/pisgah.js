// Pisgah: the cliffs and caves below the summit where Moses looked out over the land.
// Gaps only Samir can jump, dark caves for Elias's lantern, ropes, and the viewpoint
// that only makes sense once you know about Joshua's twelve stones. 18 rooms, 7 fragments.
import { room, link, door, stele, ev, ghost } from './kit.js'

const R = []
const add = (...args) => {
  const r = room(...args)
  R.push(r)
  return r
}

const path = add(
  'pis-1',
  'The Cliff Path',
  [2, 4],
  ['........', '........', '......  ', '......  ', '......  ', '......  ', '........', '........'],
  {
    firstVisit: ['Samir', 'Watch the edge, Doctor. It is a long way down to the valley.'],
  },
)
door(path, 's', 3, 'lookout')

add(
  'pis-2',
  'The Ledge',
  [2, 3],
  ['........', '..  ....', '..  ....', '........', '....  ..', '....  ..', '........', '........'],
)

add(
  'pis-3',
  'The Goat Track',
  [1, 3],
  ['        ', '        ', '        ', '. . . ..', '        ', '        ', '        ', '        '],
  {
    firstVisit: ['Elias', "A goat track? Samir, those are stepping stones over thin air. I'll wait here, thank you."],
    objects: [
      ev(
        'pis-ev1',
        0.3,
        3.3,
        0,
        'Physical',
        "A shepherd's mark",
        "At the end of the track, the guardians' sword cut into a boulder, worn almost smooth, and an arrow pointing down the mountain towards the caves.",
      ),
    ],
  },
)

add(
  'pis-4',
  'The Overhang',
  [3, 3],
  ['....2222', '....2222', '.....1..', '........', '........', '........', '........', '........'],
  {
    objects: [
      ev(
        'pis-ev2',
        6.3,
        0.5,
        2,
        'Historical',
        'A Roman milestone',
        'A fallen milestone, its Latin still sharp: the road from Esbus down to Livias in the valley. The pilgrims came this way, and so did anyone carrying something heavy down to the river.',
      ),
    ],
  },
)

add(
  'pis-5',
  'The Cave Mouth',
  [2, 2],
  ['........', '.r....r.', '........', '........', '........', '..rr....', '........', '........'],
)

add(
  'pis-6',
  'The First Cave',
  [1, 2],
  ['........', '..  ....', '........', '........', '....  ..', '........', '........', '........'],
  {
    dark: true,
  },
)

add(
  'pis-7',
  'The Bat Cave',
  [0, 2],
  ['.~~~~...', '~~~~~...', '~~~~~...', '........', '........', '........', '........', '........'],
  {
    dark: true,
    firstVisit: ['Elias', 'Bats. Lovely. And the floor is crust over nothing. Light as a feather, Samir, that is me.'],
    objects: [
      ev(
        'pis-ev3',
        0.3,
        0.3,
        0,
        'Physical',
        'A lamp in the dark',
        'A clay lamp of the old kind, wedged in a crack where a careful hand left it, and soot marks above it. Somebody needed light here once, and came back often enough to leave a lamp.',
      ),
    ],
  },
)

add(
  'pis-8',
  'The Crack',
  [3, 2],
  ['   .    ', '   .    ', '   ...  ', '......  ', '        ', '        ', '        ', '        '],
)

add(
  'pis-9',
  'The Chimney',
  [3, 1],
  ['........', '........', '.....222', '.....222', '.....222', '.....1..', '........', '........'],
  {
    doors: { e: [3, 2] },
    objects: [{ type: 'rope', id: 'chimney-rope', x: 4.6, y: 3.3, z: 0, h: 2, ledge: 'e' }],
  },
)

add(
  'pis-10',
  "The Eagle's Perch",
  [4, 1],
  ['........', '..2.....', '..1.....', '........', '........', '....  ..', '........', '........'],
  {
    objects: [
      ev(
        'pis-ev4',
        2.3,
        1.3,
        2,
        'Physical',
        'Iron pegs',
        "Hammered into the rock at the top of the perch: iron pegs, old and rusted, the kind you'd use to lower something heavy on ropes. They point down the cliff, not up.",
      ),
    ],
  },
)

add(
  'pis-11',
  'The Wind Gap',
  [2, 1],
  ['........', '.--..--.', '........', '........', '..    ..', '..    ..', '........', '........'],
)

add(
  'pis-12',
  'The Shelf',
  [1, 1],
  ['........', '.111....', '........', '........', '....111.', '........', '........', '........'],
  {
    objects: [
      stele(
        'pis-name',
        5,
        1.3,
        'Mount Pisgah',
        'ΟΡΟΣ ΦΑΣΓΑ',
        "'Mount Phasga': Pisgah, in the pilgrims' Greek. Where Moses stood and was shown the whole land, and was told he would not cross over.",
      ),
    ],
  },
)

add(
  'pis-13',
  'The Summit of Pisgah',
  [2, 0],
  ['..====..', '........', '........', '........', '.C....C.', '........', '........', '........'],
  {
    doors: { n: [3, 1.5] },
    firstVisit: [
      'Elias',
      'The summit. Jericho, the river, the hills of Judaea... and a carving at our feet, pointing at the view.',
    ],
    objects: [
      stele(
        'pis-sight',
        5.5,
        2.3,
        'Look towards Galgala',
        'ΒΛΕΠΕ ΓΑΛΓΑΛΑ ΚΑΙ ΚΑΤΑΒΑ',
        "'Look towards Galgala, and go down.' Gilgal: the twelve stones! Line them up with the notch... and there. The rock below the summit isn't rock at all.",
        {
          requires: 'insight-stones',
          notYet:
            "'Look towards Galgala, and go down.' Look at what, exactly? I can see Jericho and the river, but Galgala means nothing to me from up here.",
          reveals: 'pis-way',
        },
      ),
      ghost('pis-way', 3, 3, 0, 1, 1, 0.5),
      ghost('pis-way', 3, 2, 0, 1, 1, 1),
      ghost('pis-way', 3, 1, 0, 1, 1, 1.5),
    ],
  },
)

add('pis-14', "Moses' View", [1, 0], ['........', '........', '..-..-..', '........', '........', '........'], {
  objects: [
    ev(
      'pis-ev5',
      3.3,
      3.3,
      0,
      'Physical',
      'The twelve stones',
      'Through the haze, by the Jordan: a ring of standing stones. Gilgal, where Joshua set up twelve stones from the riverbed. Someone has cut a sighting notch in the rock right here, aimed straight at them.',
    ),
  ],
})

add('pis-15', 'The Hidden Way', [2, -1], ['........', '.  ..  .', '........', '........', '.  ..  .', '........'], {
  dark: true,
  firstVisit: ['Samir', 'A passage behind the summit rock. Nobody has walked here since the guardians.'],
})

add('pis-16', 'The Way Down', [3, -1], ['........', '........', '.-1=2=1.', '........', '........', '........'])

add('pis-17', "The Guardians' Cave", [3, 0], ['........', '.1....1.', '........', '..----..', '........', '........'], {
  objects: [
    ev(
      'pis-ev6',
      3.3,
      3.3,
      0.5,
      'Physical',
      "The guardians' cave",
      'Sleeping niches cut into the walls, a hearth, and a rack for spears. The guardians lived here, on the mountain, watching. For how many generations?',
    ),
  ],
})

add('pis-18', 'The Inner Cave', [4, -1], ['......', '.2..2.', '......', '......', '......', '......'], {
  dark: true,
  objects: [
    stele(
      'pis-inner',
      2.5,
      0.3,
      'The last watch',
      'ΦΥΛΑΣΣΕ ΤΗΝ ΟΔΟΝ',
      "'Guard the way.' Cut over and over, by different hands. Each guardian added his own line, until one day nobody came to add another.",
    ),
    ev(
      'pis-ev7',
      2.3,
      3.3,
      0,
      'Testimonial',
      'The last guardian',
      "The newest line on the wall is in Greek letters but not Greek words, and beside it a date in the monks' reckoning: the year the earthquake destroyed Madaba. After that, nothing.",
    ),
  ],
})

export const PISGAH = link(
  R.map((r) => ({ ...r, wing: 'pisgah' })),
  [
    ['pis-1', 'pis-2'],
    ['pis-2', 'pis-3'],
    ['pis-2', 'pis-4'],
    ['pis-2', 'pis-5'],
    ['pis-5', 'pis-6'],
    ['pis-6', 'pis-7'],
    ['pis-5', 'pis-8'],
    ['pis-8', 'pis-9'],
    ['pis-9', 'pis-10'],
    ['pis-5', 'pis-11'],
    ['pis-11', 'pis-12'],
    ['pis-11', 'pis-13'],
    ['pis-13', 'pis-14'],
    ['pis-13', 'pis-15'],
    ['pis-15', 'pis-16'],
    ['pis-16', 'pis-17'],
    ['pis-16', 'pis-18'],
  ],
)
