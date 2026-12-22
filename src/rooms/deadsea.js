// Chapter 2: The Dead Sea, spring 1888. 30 rooms, 9 fragments.
// Still apart. Elias goes up to the cliff monastery whose catalogue named the Journey of Jeremiah,
// and has to earn Brother Theodoros's trust. Samir takes the shore and the wadis below: the caves,
// a Nabataean shrine, and Crane's dig at a spring chosen from the Treatise of the Vessels.
// They pass things by the monks' cliff basket and by Yusuf, a boy who runs notes between them.
// The chapter ends when Samir climbs clear of a flash flood, and Elias has put together the
// three traditions that point to Mount Nebo.
import { room, link, stele, ev, ghost, blk, patrol } from './kit.js'

const hatch = (id, style, pair, x, y, extra = {}) => {
  const size = { basket: [1, 1, 0.4], messenger: [0.6, 0.6, 0.9] }[style]
  return { type: 'hatch', id, style, pair, x, y, z: 0, w: size[0], d: size[1], h: size[2], ...extra }
}
const item = (id, x, y, z, it) => ({ type: 'item', id, x, y, z, item: it })
const byId = (list, id) => list.find((r) => r.id === id)
const exitTo = (r, to) => r.exits.find((e) => e.to === to)

// ------------------------------------------------------------------ Elias: the cliff monastery

const A = []
const above = (...args) => {
  const r = room(...args)
  r.wing = 'ds-above'
  r.only = 'elias'
  r.autoMap = true
  r.palette = r.palette || 'monastery'
  A.push(r)
  return r
}

above(
  'ds-gate',
  'The Monastery Gate',
  [0, 0],
  ['........', '........', '.1....1.', '........', '........', '........', '........', '........'],
  {
    objects: [
      hatch('ds-yusuf-up', 'messenger', 'ds-yusuf-down', 5.2, 5.2, {
        sendLine: "Yusuf! Take this down to Samir, at Crane's camp. Run! ...And there he goes, like a hare.",
        emptyLine: 'Yusuf grins and holds out an empty hand. Nothing from Samir yet.',
      }),
    ],
  },
)

above(
  'ds-guest',
  'The Guest House',
  [1, 0],
  ['........', '........', '.....--.', '.....--.', '........', '........', '..1.....', '........'],
  {
    firstVisit: ['Elias', 'The guest house. Someone has stayed here recently, and left in a hurry.'],
    objects: [
      ev(
        'ds-ev1',
        5.3,
        2.3,
        0.5,
        'Physical',
        "Crane's calling card",
        "Tucked under a pillow: 'Augustus Crane, Esq.', and on the back in pencil, 'Fifty pounds for No. 212. A hundred for anything with a map.' So that's why Brother Theodoros doesn't like visitors.",
      ),
    ],
  },
)

above(
  'ds-court',
  'The Courtyard',
  [0, -1],
  ['........', '.C......', '........', '........', '........', '........', '......C.', '........'],
  {
    firstVisit: [
      'Elias',
      'Steps cut into the cliff, cells stacked like honeycomb, and the Dead Sea far below, flat as lead.',
    ],
  },
)

above(
  'ds-church',
  'The Church',
  [1, -1],
  ['........', '........', '........', '........', '........', '.C....C.', '........', '........'],
  {
    onEnter: {
      say: [
        [
          'Brother Theodoros',
          'Another scholar. The last one offered me money for our books. What do you want with them, Dr Ward?',
        ],
        [
          'Brother Theodoros',
          'Look at the icon, if you like. Tell me what it shows, and I will know whether you read books or only price them.',
        ],
      ],
    },
    objects: [
      stele(
        'ds-icon',
        3.5,
        1.2,
        'An icon of Jeremiah',
        'The prophet Jeremiah hands a golden sword to Judas Maccabeus (2 Maccabees 15:15–16)',
        "Judas's dream before the battle: Jeremiah, 'a lover of his brethren', gives him a holy sword of gold. And the painter has given the hilt a mark I don't know: a blade over a crescent.",
      ),
    ],
  },
)

above(
  'ds-cells',
  "The Monks' Cells",
  [0, -2],
  ['........', '.~~..~~.', '.~~..~~.', '........', '........', '.~~..~~.', '.~~..~~.', '........'],
  {
    firstVisit: ['Elias', 'Cells cut into the rock, and floorboards that have seen better centuries. Lightly, Ward.'],
  },
)

above(
  'ds-scriptorium',
  'The Scriptorium',
  [2, -1],
  ['........', '........', '........', '.--..--.', '........', '........', '........', '........'],
  {
    objects: [
      stele(
        'ds-maccabees',
        5.5,
        1.2,
        "Theodoros's Bible",
        '2 Maccabees 2:4–5, in Greek: the prophet took the tent and the ark to the mountain where Moses went up',
        "For Brother Theodoros this is scripture; for an Anglican it's Apocrypha. But it says the same thing either way: Jeremiah took the Ark to the mountain where Moses saw the promised land, and sealed it in a cave.",
      ),
    ],
  },
)

above(
  'ds-bell',
  'The Bell Tower',
  [0, -3],
  ['.....+++', '.....+++', '.....+++', '.......2', '.......=', '.......1', '.......-', '........'],
  {
    firstVisit: ['Elias', 'Up the bell tower, one worn step at a time. The monks must have legs like goats.'],
    objects: [
      blk(5.2, 0.2, 2.5, 0.8, 0.8, 0.9, { material: 'iron' }),
      ev(
        'ds-ev2',
        6.3,
        1.3,
        2.5,
        'Testimonial',
        "A pilgrim's account",
        "Scratched into the bell frame in Greek, 1611: 'I, Gregory, pilgrim, climbed the mountain of Moses and saw a door with no handle in the rock. The monks would not take me back to it.'",
      ),
    ],
  },
)

above(
  'ds-terrace',
  'The Cliff Terrace',
  [3, -1],
  ['....... ', '....... ', '....... ', '....... ', '....... ', '....... ', '....... ', '        '],
  {
    firstVisit: [
      'Elias',
      "The monks' basket, on a rope a hundred feet long. They haul up their bread in it. And down there, a tiny figure waving: Samir!",
    ],
    objects: [
      hatch('ds-basket-up', 'basket', 'ds-basket-down', 5, 3, {
        sendLine: 'Into the basket, and down it goes, swinging, all the way to the wadi floor.',
        emptyLine: 'The basket is empty. It hangs over the drop on its long rope.',
      }),
    ],
  },
)

above(
  'ds-libstair',
  'The Library Stair',
  [2, -2],
  ['........', '........', '..-..-..', '........', '........', '..-..-..', '........', '........'],
  {
    onEnter: {
      say: [['Brother Theodoros', 'Mind the third step. It has been loose since the Persians came.']],
    },
  },
)

above(
  'ds-library',
  'The Library',
  [2, -3],
  ['........', '........', '........', '........', '.....-..', '........', '........', '........'],
  {
    firstVisit: [
      'Brother Theodoros',
      'Here. No. 212 should be on that shelf. It is not. Read the card, Doctor, and you will understand why I do not trust scholars.',
    ],
    objects: [
      blk(0, 0, 0, 0.6, 3, 1.6, { material: 'shelf' }),
      blk(7.4, 4, 0, 0.6, 4, 1.6, { material: 'shelf' }),
      stele(
        'ds-onomasticon',
        2.5,
        1.2,
        "Eusebius's Onomasticon",
        "Eusebius, Onomasticon: 'Nabau, the mountain of Moab where Moses died. It is shown still, six miles west of Heshbon.'",
        'A gazetteer of Bible places, written by a bishop around AD 300. The Christians of his day could still point to Nebo, six miles west of Heshbon. A Christian tradition, in black and white.',
      ),
      ev(
        'ds-ev3',
        5.3,
        1.3,
        0,
        'Textual',
        'The card for No. 212',
        "In the empty space on the shelf: 'No. 212, The Journey of Jeremiah, with a map. Lent to the Rev. T. Ashdown, February 1887, against his promise to return it by Easter.' He never did. Ashdown took the Journey east of the Jordan.",
      ),
      item('ds-watergate-key', 5.3, 4.3, 0.5, {
        kind: 'key',
        name: 'Water-gate key',
        opens: 'water-gate',
        pickup:
          "Brother Theodoros presses an iron key into my hand: 'The old water-gate in the wadi, below the basket. Your friend will want it.'",
      }),
    ],
  },
)

above(
  'ds-refectory',
  'The Refectory',
  [1, -2],
  ['........', '........', '.------.', '........', '........', '.------.', '........', '........'],
  {
    onEnter: {
      say: [
        ['Brother Theodoros', 'You call 2 Maccabees "apocrypha", Doctor. We read it in church. Who is right?'],
        ['Elias', "Perhaps it doesn't matter, Brother. It still tells us where people believed the Ark went."],
        [
          'Brother Theodoros',
          'Then remember Uzzah, who touched the Ark to steady it and died, and the men of Beth Shemesh, who looked inside. Some things are hidden for a reason.',
        ],
      ],
    },
  },
)

above(
  'ds-hermit',
  "The Hermit's Cave",
  [3, -2],
  ['......==', '......==', '........', '........', '........', '........', '........', '........'],
  {
    dark: true,
    firstVisit: ['Elias', "A hermit's cave, a long way below the monastery. Someone lived out a whole life in here."],
    objects: [
      ghost('hermit-steps', 4, 1, 0, 1, 1, 0.5),
      ghost('hermit-steps', 5, 1, 0, 1, 1, 1),
      stele(
        'ds-hermit-prayer',
        1.5,
        1.2,
        "The hermit's prayer",
        "'Lord, I have cut seven steps to my prayer-shelf. Let me climb them once more.'",
        'Seven steps, and I can only see three. The others must be cut into the rock face. There... and there. Footholds worn smooth.',
        { reveals: 'hermit-steps' },
      ),
      ev(
        'ds-ev4',
        6.5,
        0.4,
        1.5,
        'Testimonial',
        "The hermit's map",
        'Scratched on the prayer-shelf: a mountain across the water, with a cross on its peak and a door cut into its side. Underneath, in Greek: "Nebo. Do not tell the Franks."',
      ),
    ],
  },
)

link(A, [
  ['ds-gate', 'ds-guest'],
  ['ds-gate', 'ds-court'],
  ['ds-court', 'ds-church'],
  ['ds-court', 'ds-cells'],
  ['ds-church', 'ds-scriptorium'],
  ['ds-cells', 'ds-bell'],
  ['ds-cells', 'ds-refectory'],
  ['ds-scriptorium', 'ds-terrace'],
  ['ds-scriptorium', 'ds-libstair'],
  ['ds-libstair', 'ds-library'],
  ['ds-terrace', 'ds-hermit'],
])

// The library opens once Elias shows Theodoros he understands what he reads.
Object.assign(exitTo(byId(A, 'ds-scriptorium'), 'ds-libstair'), {
  flag: 'insight-sword',
  opens: [
    'Brother Theodoros',
    "The guardians' mark, on a heathen shrine by the sea. You see what the painter saw. Come, Doctor: the library is open to you.",
  ],
})

// ------------------------------------------------------------------ Samir: the shore and the wadis

const B = []
const below = (...args) => {
  const r = room(...args)
  r.wing = 'ds-below'
  r.only = 'samir'
  r.palette = r.palette || 'wadi'
  B.push(r)
  return r
}

below(
  'ds-shore',
  'The Shore',
  [0, 0],
  ['  ......', '  ......', '  ...1..', '  ......', '  ......', '  ..1...', '  ......', '  ......'],
  {
    palette: 'deadsea',
  },
)

below(
  'ds-salt',
  'The Salt Flats',
  [1, 0],
  ['        ', '        ', ' xx...x ', '..x.x...', ' ...xxx ', '        ', '        ', '        '],
  {
    palette: 'deadsea',
    firstVisit: [
      'Samir',
      "Salt crust over brine. Some of it holds a man, some of it doesn't. I'll trust the darker crust and not the bright.",
    ],
  },
)

below(
  'ds-camp',
  "Samir's Camp",
  [2, 0],
  ['22222222', '........', '........', '........', '........', '........', '........', '........'],
  {
    doors: { n: [3, 2] },
    firstVisit: [
      'Samir',
      "My camp, such as it is. And the way up the wadi is a ledge I can't reach. That crate, though...",
    ],
    objects: [
      { type: 'pushable', id: 'ds-crate', x: 5, y: 4, z: 0, w: 1, d: 1, h: 1, verifyAt: [5, 1] },
      blk(1, 4.5, 0, 1.6, 1.2, 0.9, { material: 'crate' }),
    ],
  },
)

below(
  'ds-wadimouth',
  'The Wadi Mouth',
  [2, -1],
  ['........', '........', '......2.', '......1.', '........', '........', '...1....', '...2....'],
  {
    doors: { s: [3, 2] },
    objects: [
      ev(
        'ds-ev8',
        6.3,
        2.3,
        2,
        'Physical',
        'A Roman milestone',
        'Half buried on a rock shelf: a Roman milestone, salt-crusted. The road ran from the shore up towards Heshbon and Moab. Pilgrims came this way to Nebo for a thousand years.',
      ),
    ],
  },
)

below(
  'ds-wadi',
  'Below the Monastery',
  [2, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    firstVisit: [
      'Samir',
      'The monastery, way up on the cliff, and a basket on a rope dangling all the way down. And an old iron water-gate in the rock, locked.',
    ],
    objects: [
      hatch('ds-basket-down', 'basket', 'ds-basket-up', 4, 2, {
        sendLine: 'Into the basket, and two tugs on the rope. Up it goes. Careful, Doctor!',
        emptyLine: "The monks' basket. Empty, swinging a little in the wind.",
      }),
    ],
  },
)

below(
  'ds-cavemouth',
  'The Cave Mouth',
  [1, -2],
  ['..... ..', '..... ..', '..... ..', '..... ..', '..... ..', '..... ..', '..... ..', '..... ..'],
  {
    firstVisit: ['Samir', 'A crack running the length of the cave. Good thing I can jump.'],
  },
)

below(
  'ds-jars',
  'The Cave of Jars',
  [0, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    dark: true,
    objects: [
      blk(0.2, 0.3, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(0.2, 1.1, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(0.2, 1.9, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(1.0, 0.3, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(0.2, 5.3, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(0.2, 6.1, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(1.0, 6.9, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(5.2, 0.3, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
      blk(6.0, 0.3, 0, 0.5, 0.5, 0.9, { material: 'jar' }),
    ],
  },
)

below(
  'ds-cache',
  "Ashdown's Cache",
  [0, -3],
  ['......22', '......12', '........', '........', '........', '........', '........', '........'],
  {
    dark: true,
    firstVisit: [
      'Samir',
      'Somebody stacked stones here to hide something up on that shelf. Somebody tidy. An Englishman, I would guess.',
    ],
    objects: [
      ev(
        'ds-ev5',
        7.2,
        0.3,
        2,
        'Physical',
        "Ashdown's tin box",
        "A tobacco tin with Ashdown's initials, and inside, wrapped in oilcloth: a list of Nebo's springs in his hand, and 'J.J. says: the mountain where Moses went up. Not the Temple. Not Babylon. The mountain.'",
      ),
    ],
  },
)

below(
  'ds-approach',
  'The Shrine Cliff',
  [1, -3],
  ['33333333', '33333333', '........', '........', '........', '........', '........', '........'],
  {
    palette: 'nabataean',
    doors: { n: [3, 3] },
    firstVisit: [
      'Samir',
      'A rope down the cliff, knotted the English way. Ashdown came this way too. Up and Down to climb.',
    ],
    objects: [{ type: 'rope', id: 'ds-ashdown-rope', x: 3.3, y: 2, z: 0, h: 3, ledge: 'n', tied: true }],
  },
)

below(
  'ds-shrine',
  'The Nabataean Shrine',
  [1, -4],
  ['........', '......1.', '........', '........', '........', '...1....', '...2....', '...3....'],
  {
    palette: 'nabataean',
    doors: { s: [3, 3] },
    firstVisit: [
      'Samir',
      'A shrine cut in the rose-red rock, like the ones at Petra. And on the wall, a carving: a sword, all gilded, over a crescent.',
    ],
    objects: [
      stele(
        'ds-sword',
        3.5,
        1.2,
        'A golden sword',
        'A sword carved in the rock and gilded, its blade over a crescent moon; letters in the Nabataean script around it',
        "A sword of gold over a crescent: the very mark on Theodoros's icon of Jeremiah! The guardians' mark, cut by Nabataeans, on the shore of the Dead Sea.",
        {
          rubbing: true,
          rubbingGloss:
            "Samir's rubbing of a carving at a Nabataean shrine: a golden sword over a crescent. The same mark as the hilt on Theodoros's icon. Whoever made this knew the story of Jeremiah's sword.",
        },
      ),
      ev(
        'ds-ev6',
        6.3,
        1.3,
        1,
        'Physical',
        'An offering bowl',
        'On the altar, a bronze bowl with a Greek line scratched in it: "For the guardians of the hidden things, at the mountain across the sea." Left long ago, and never stolen.',
      ),
    ],
  },
)

below(
  'ds-highplace',
  'The High Place',
  [2, -3],
  ['........', '..111...', '..111...', '........', '........', '........', '........', '........'],
  {
    palette: 'nabataean',
    firstVisit: [
      'Samir',
      'A Nabataean high place, above the wadi. Their altars always faced something. This one faces east, across the sea.',
    ],
    objects: [
      stele(
        'ds-nbw',
        5.5,
        1.2,
        'Letters facing east',
        'Three Nabataean letters cut deep, facing east across the sea: N B W',
        'NBW: Nabu, Nebo! A Nabataean altar facing Mount Nebo across the Dead Sea, carved by people who had never read Maccabees or Eusebius.',
        {
          rubbing: true,
          rubbingGloss:
            "Samir's rubbing: three Nabataean letters, NBW. Nabu: Nebo! From an altar that faces east, straight across the sea at the mountain.",
        },
      ),
    ],
  },
)

below(
  'ds-cranecamp',
  "Crane's Camp",
  [3, -3],
  ['........', '..1..1..', '........', '........', '........', '........', '........', '........'],
  {
    firstVisit: [
      'Samir',
      "Crane's camp. Tents, picks, and men who don't like visitors. And there's Yusuf, hiding behind the rocks, waiting for me.",
    ],
    objects: [
      {
        ...patrol(
          'ds-crane-man-1',
          [
            [3.3, 0.6],
            [3.3, 6.4],
          ],
          1.4,
        ),
        lines: [
          "Clear off! Mr Crane's digging here.",
          "You're the Englishman's guide. Go home.",
          'No visitors. Mr Crane says.',
        ],
      },
      hatch('ds-yusuf-down', 'messenger', 'ds-yusuf-up', 0.6, 6.4, {
        sendLine: 'Here, Yusuf: for the Doctor, up at the monastery. Quick as you can!',
        emptyLine: 'Yusuf shakes his head. Nothing from the Doctor yet.',
      }),
    ],
  },
)

below(
  'ds-spring',
  'The Spring of the Gate',
  [4, -3],
  ['....3333', '....3333', '........', '........', '........', '........', '........', '........'],
  {
    water: 0.3,
    firstVisit: [
      'Samir',
      "Crane's spring: a blocked-up gate in the rock, just as his list says. But that's good dressed stone, and there's writing on the lintel.",
    ],
    objects: [
      stele(
        'ds-gatestone',
        5.5,
        2.2,
        'The gate inscription',
        "Greek, on the lintel: 'In the days of the most pious Emperor Justinian, this water-gate was built for the brothers.'",
        "Justinian! That's the sixth century after Christ: a thousand years after Jeremiah. The monks blocked up their own water-gate. It was never a hiding place.",
        {
          rubbing: true,
          rubbingGloss:
            "Samir's rubbing from the lintel of Crane's blocked gate: 'In the days of the most pious Emperor Justinian, this water-gate was built for the brothers.' Sixth century AD. A thousand years too late for Jeremiah.",
        },
      ),
    ],
  },
)

below(
  'ds-dig',
  "Crane's Trench",
  [4, -4],
  ['........', '........', '........', '   . ...', '   .    ', '........', '........', '........'],
  {
    firstVisit: [
      'Samir',
      "Crane's trench. Dug deep, and nothing in it. They've gone off up the wadi to try somewhere else.",
    ],
    objects: [
      ev(
        'ds-ev7',
        5.3,
        5.3,
        0,
        'Textual',
        "Crane's list",
        "A torn page from Crane's copy of the Treatise of the Vessels (Amsterdam 1648, reprinted by Jellinek in 1876): Shimmur the Levite wrote the hiding places of the Temple's treasures on a tablet of bronze. Crane has marked one entry with this spring.",
      ),
    ],
  },
)

below(
  'ds-upperwadi',
  'The Upper Wadi',
  [4, -5],
  ['........', '........', '........', '... ....', '... ....', '........', '........', '........'],
  {
    firstVisit: [
      'Samir',
      'Dust falling from the walls... and that sound, far up the wadi. Rain in the hills. Flash flood! Get high, Samir, and fast!',
    ],
  },
)

below(
  'ds-narrows',
  'The Narrows',
  [5, -5],
  ['........', '........', '........', '.....122', '......22', '........', '........', '........'],
  {
    doors: { e: [3, 2] },
    flood: { delay: 2, to: 2.2, rate: 0.3 },
  },
)

below(
  'ds-flood',
  'The Flash Flood',
  [6, -5],
  ['..33....', '..33....', '..33....', '2233....', '........', '........', '........', '........'],
  {
    doors: { w: [3, 2], n: [2, 3] },
    flood: { delay: 1, to: 3.8, rate: 0.35 },
    objects: [
      ev(
        'ds-ev9',
        3.3,
        1.3,
        3,
        'Physical',
        "Ashdown's notebook page",
        "Snagged on a thorn above the waterline: a page from Ashdown's notebook. 'Three witnesses: the Jews' Maccabees, the Christians' Eusebius, and the Nabataeans' altars. All three look at Nebo.'",
      ),
    ],
  },
)

below(
  'ds-ledge',
  'The High Ledge',
  [6, -6],
  ['........', '........', '..1..1..', '........', '........', '........', '........', '........'],
  {
    chapterEnd: 'end2',
    endWho: 'samir',
    endFlag: 'insight-nebo',
    firstVisit: [
      'Samir',
      "Alive. Soaked, half-drowned, and alive. The camp's gone, and Crane's trench with it. Now, Doctor: tell me what it all means.",
    ],
  },
)

link(B, [
  ['ds-shore', 'ds-salt'],
  ['ds-salt', 'ds-camp'],
  ['ds-camp', 'ds-wadimouth'],
  ['ds-wadimouth', 'ds-wadi'],
  ['ds-wadi', 'ds-cavemouth'],
  ['ds-cavemouth', 'ds-jars'],
  ['ds-jars', 'ds-cache'],
  ['ds-cavemouth', 'ds-approach'],
  ['ds-approach', 'ds-shrine'],
  ['ds-wadi', 'ds-highplace'],
  ['ds-highplace', 'ds-cranecamp'],
  ['ds-cranecamp', 'ds-spring'],
  ['ds-spring', 'ds-dig'],
  ['ds-dig', 'ds-upperwadi'],
  ['ds-upperwadi', 'ds-narrows'],
  ['ds-narrows', 'ds-flood'],
  ['ds-flood', 'ds-ledge'],
])

// The water-gate, opened with Theodoros's key, sent down in the basket.
Object.assign(exitTo(byId(B, 'ds-wadi'), 'ds-highplace'), {
  key: 'water-gate',
  unlockLine: "Theodoros's key! The old water-gate grinds open. Up we go.",
})
Object.assign(exitTo(byId(B, 'ds-highplace'), 'ds-wadi'), { key: 'water-gate' })

// Samir leaves Crane's trench once the list is shown to be wrong about this spring.
Object.assign(exitTo(byId(B, 'ds-dig'), 'ds-upperwadi'), {
  flag: 'insight-list',
  opens: [
    'Samir',
    "So Crane's list is wrong about this spring, and he'll be off to dig somewhere else. Not my problem. Up the wadi, and on.",
  ],
})

export const DEADSEA = [...A, ...B]

export const DS_START = {
  samir: { room: 'ds-shore', x: 4.2, y: 3.2, z: 0 },
  elias: { room: 'ds-gate', x: 3.2, y: 5.6, z: 0 },
}

export const DS_INTRO = [
  [
    'Elias',
    "The monastery of the catalogue, hanging on the cliff like a swallow's nest. Brother Theodoros keeps the books, they say, and dislikes scholars.",
  ],
  ['Samir', "The Dead Sea: salt, heat and no fish. Crane's men were seen digging up the wadi. Let's see what at."],
  [
    'Tip',
    'Yusuf, the boy from the camp, carries things between Elias and Samir: press E beside him. The monks also lower a basket down the cliff to the wadi.',
  ],
]
