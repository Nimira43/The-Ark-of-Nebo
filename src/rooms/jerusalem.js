// Chapter 1: Jerusalem, spring 1888. 25 rooms, 6 fragments.
// The two men are apart. Elias works above ground (the PEF office, the archive wing, a synagogue
// library and the Mendel collection); Samir works below (Warren's shafts, the cisterns and the
// rooms under the old woodshed). They pass small things through a book lift, a grille and a well.
// They meet, or nearly, in the Great Cistern, where the chapter ends.
import { room, link, door, stele, ev, ghost, blk, patrol } from './kit.js'

const hatch = (id, style, pair, x, y, extra = {}) => {
  const size = { lift: [1, 0.8, 1.1], grille: [1, 1, 0.3], well: [1, 1, 0.7] }[style]
  return { type: 'hatch', id, style, pair, x, y, z: 0, w: size[0], d: size[1], h: size[2], ...extra }
}
const item = (id, x, y, z, it) => ({ type: 'item', id, x, y, z, item: it })

// ------------------------------------------------------------------ Elias, above ground

const A = []
const above = (...args) => {
  const r = room(...args)
  r.wing = 'jer-above'
  r.only = 'elias'
  r.autoMap = true
  A.push(r)
  return r
}

above(
  'jer-office',
  'The PEF Office',
  [0, 0],
  ['........', '.--.....', '.--.....', '........', '........', '....1...', '........', '........'],
  {
    palette: 'office',
    objects: [
      blk(3, 0, 0, 2, 0.6, 1.6, { material: 'shelf' }),
      blk(0, 6.4, 0, 0.6, 1.6, 1.6, { material: 'shelf' }),
      stele(
        'jer-plan',
        5.5,
        1.2,
        "Warren's plan",
        'Plan of the excavations at Jerusalem, Capt. C. Warren R.E., 1867–70',
        "Captain Warren's plan of his shafts under the city: twenty years old and still the best there is. And somewhere on it, Samir is chasing a thief through the dark.",
      ),
      ev(
        'jer-ev1',
        1.3,
        1.3,
        0.5,
        'Textual',
        "Ashdown's index card",
        "Missed by the burglar, under the blotter, in Ashdown's hand: 'Journey of J.: Greek. Not in London. Not in the Patriarchate. Ask at Mendel's.' The word 'Journey' is underlined three times.",
      ),
    ],
  },
)

above(
  'jer-maproom',
  'The Map Room',
  [1, 0],
  ['........', '........', '.....-..', '........', '........', '..1..1..', '........', '........'],
  {
    palette: 'office',
    firstVisit: [
      'Elias',
      "Every drawer pulled out. Whoever it was wanted Ashdown's papers, and knew exactly where the Fund keeps them.",
    ],
    objects: [
      blk(0, 0, 0, 0.6, 2.5, 1.6, { material: 'shelf' }),
      stele(
        'jer-trapdoor',
        2.5,
        1.2,
        'The cellar trapdoor',
        'CELLAR · WARREN SHAFT No. 3 · DO NOT ENTER',
        "The cellar trapdoor, forced. So that's how the thief came and went: up from Warren's old shafts. That's where Samir has gone after him.",
      ),
      item('jer-lamp', 5.3, 2.3, 0.5, {
        kind: 'lamp',
        name: 'Spare lamp',
        pickup: "A spare lamp, and oil in it. Samir went down there with nothing but matches. He'll want this.",
      }),
    ],
  },
)

above(
  'jer-backstair',
  'The Back Stair',
  [1, 1],
  ['........', '........', '........', '....-111', '.....111', '........', '........', '........'],
  {
    palette: 'office',
    doors: { e: [3, 1] },
    firstVisit: ['Elias', 'The archive wing is up these steps. One at a time, Ward. One at a time.'],
  },
)

above(
  'jer-reading',
  'The Reading Room',
  [2, 1],
  ['........', '........', '........', '1-......', '........', '..--.--.', '........', '........'],
  {
    palette: 'office',
    doors: { w: [3, 1] },
    firstVisit: [
      'Elias',
      'A book lift! It runs down to the cellar, for fetching boxes of papers. And the cellar runs into the shafts where Samir is...',
    ],
    objects: [
      hatch('jer-lift-up', 'lift', 'jer-lift-down', 3, 0, {
        sendLine: 'Into the book lift, and down to the cellar it goes. Ring the bell... Samir, look in the lift!',
        emptyLine: 'The book lift is empty. It runs down to the cellar.',
      }),
    ],
  },
)

above(
  'jer-stacks',
  'The Stacks',
  [3, 1],
  ['......==', '......==', '........', '........', '........', '........', '........', '........'],
  {
    palette: 'office',
    firstVisit: ['Elias', 'The stacks. Warren left his field books here, if anyone could find the shelf.'],
    objects: [
      blk(0, 6, 0, 0.6, 2, 1.6, { material: 'shelf' }),
      blk(2, 7.4, 0, 3, 0.6, 1.6, { material: 'shelf' }),
      ghost('stacks-steps', 4, 1, 0, 1, 1, 0.5),
      ghost('stacks-steps', 5, 1, 0, 1, 1, 1),
      stele(
        'jer-shelfmark',
        1.5,
        1.2,
        'A shelf-mark',
        'W. FIELD BOOKS 1867–70 · TOP SHELF · STEPS WITHIN',
        "'Steps within.' Library steps folded into the shelving, of course. There: pull this, and this... and up we go.",
        { reveals: 'stacks-steps' },
      ),
      ev(
        'jer-ev2',
        6.5,
        0.4,
        1.5,
        'Textual',
        "Warren's field book",
        "Warren, 1868: 'Under the old woodshed of the Temple court, a chamber with a cut stone niche. Bedouin guide swears it held the Ark of the Covenant. Niche empty. Did not believe him.' Ashdown has pencilled beside it: 'Neither do I. Check.'",
      ),
    ],
  },
)

above(
  'jer-nightdoor',
  'The Night Door',
  [3, 0],
  ['........', '........', '........', '........', '..-..-..', '........', '........', '........'],
  {
    palette: 'office',
    firstVisit: ['Elias', 'Locked. The porter has gone home and locked me in with the books. Wonderful.'],
    objects: [
      stele(
        'jer-porter',
        5.5,
        1.4,
        "The porter's notice",
        'THE ARCHIVE IS LOCKED AT SUNSET. KEYS WITH THE PORTER.',
        "And the porter's keys hung in the office... until the break-in. If the thief took them down the shafts, Samir may find them.",
      ),
    ],
  },
)

above(
  'jer-lodge',
  "The Porter's Lodge",
  [3, -1],
  ['........', '........', '.--.....', '........', '........', '........'],
  {
    palette: 'office',
    firstVisit: ['Elias', 'Out at last. The synagogue library is just along the Street of the Chain.'],
  },
)

above(
  'jer-syn-court',
  'The Synagogue Courtyard',
  [4, -1],
  ['........', '.C....C.', '........', '........', '........', '........', '.C....C.', '........'],
  {
    palette: 'jerusalem',
    firstVisit: [
      'Elias',
      'An old drain grille in the courtyard. Cistern water runs under half the houses in this quarter. Under the Temple courts too, they say.',
    ],
    objects: [
      hatch('jer-grille-up', 'grille', 'jer-grille-down', 4, 2, {
        sendLine: 'Through the grille it goes, down into the dark.',
        emptyLine: 'Nothing in the grille. Just the sound of water far below. Samir? Samir!',
      }),
    ],
  },
)

above(
  'jer-library',
  'The Library',
  [5, -1],
  ['........', '........', '........', '.--..--.', '........', '........', '........', '........'],
  {
    palette: 'office',
    firstVisit: [
      'Elias',
      'The rabbi says I may read anything here, as long as I put it back. Now... where would the Mishnah speak of the Ark?',
    ],
    objects: [
      blk(0, 0, 0, 0.6, 3, 1.6, { material: 'shelf' }),
      blk(7.4, 5, 0, 0.6, 3, 1.6, { material: 'shelf' }),
      stele(
        'jer-shekalim',
        3.5,
        1.2,
        'The loose stone',
        'Mishnah Shekalim 6:1–2: a priest saw that one paving stone in the Chamber of the Wood was not like the others',
        "He went to tell his fellow, and died before he could finish. 'And so they knew for certain that the Ark was hidden there.' The Chamber of the Wood: the old woodshed of the Temple court.",
      ),
    ],
  },
)

above(
  'jer-genizah',
  'The Genizah',
  [5, 0],
  ['........', '..-..--.', '........', '.-......', '........', '.....-..', '........', '........'],
  {
    palette: 'jerusalem',
    dark: true,
    firstVisit: [
      'Elias',
      "The genizah: worn-out books that can't be thrown away because they carry the Name. Centuries of them, in the dark.",
    ],
    objects: [
      stele(
        'jer-yoma',
        5.5,
        3.3,
        'Who hid the Ark?',
        "Talmud, Yoma 52b: 'Who hid it? Josiah hid it.'",
        'King Josiah hid the Ark, says one rabbi, in its own place, under the woodshed. Another says it went to Babylon. The sages argued over it fifteen hundred years ago, and no one has settled it since.',
      ),
    ],
  },
)

above(
  'jer-mendel',
  'The Mendel House',
  [6, 0],
  ['........', '........', '........', '........', '........', '........', '.C....C.', '........'],
  {
    palette: 'jerusalem',
    onEnter: {
      say: [
        [
          'Leah Mendel',
          "Dr Ward. Reverend Ashdown sat in that chair last winter and asked me about a book that I don't believe exists.",
        ],
        [
          'Leah Mendel',
          'Your Ark story comes from 2 Maccabees: Greek, written centuries after Jeremiah, and never part of the Hebrew Bible. Even the letter that tells it may have been added later.',
        ],
        [
          'Leah Mendel',
          "My father's catalogue is through there. The cabinet key went down the well when I was nine. You're welcome to fish for it.",
        ],
      ],
    },
    objects: [
      hatch('jer-well-up', 'well', 'jer-well-down', 4, 2, {
        sendLine: 'Down in the bucket it goes.',
        emptyLine: 'The bucket comes up empty. It must reach the old cisterns, a long way down.',
      }),
    ],
  },
)

above(
  'jer-collection',
  'The Mendel Collection',
  [6, -1],
  ['........', '........', '........', '........', '.....--.', '.....--.', '........', '........'],
  {
    palette: 'office',
    firstVisit: [
      'Elias',
      "The Mendel collection. Forty years of manuscripts and fragments, and a catalogue on the lectern. Let's see what Ashdown saw.",
    ],
    objects: [
      blk(0, 6, 0, 0.6, 2, 1.6, { material: 'shelf' }),
      stele(
        'jer-catalogue',
        2.5,
        1.4,
        'A monastic catalogue',
        "Catalogue of Greek books, cliff monastery above the Kidron, copied 1724: 'No. 212. The Journey of Jeremiah, with a map.'",
        "The Journey of Jeremiah! It existed, or a monk in 1724 believed it did. A cliff monastery in the desert, on the road to the Dead Sea. Ashdown's trail goes east.",
      ),
      ev(
        'jer-ev5',
        5.3,
        4.3,
        0.5,
        'Textual',
        "Leah's annotation",
        "Pinned to the catalogue in Leah Mendel's neat hand: 'No. 212: not seen since 1838. Probably a medieval forgery, like half of No. 200–250.' Ashdown has added: 'Probably. I'm going anyway.'",
      ),
    ],
  },
)

link(A, [
  ['jer-office', 'jer-maproom'],
  ['jer-maproom', 'jer-backstair'],
  ['jer-backstair', 'jer-reading'],
  ['jer-reading', 'jer-stacks'],
  ['jer-stacks', 'jer-nightdoor'],
  ['jer-nightdoor', 'jer-lodge'],
  ['jer-lodge', 'jer-syn-court'],
  ['jer-syn-court', 'jer-library'],
  ['jer-library', 'jer-genizah'],
  ['jer-genizah', 'jer-mendel'],
  ['jer-mendel', 'jer-collection'],
])

const byId = (list, id) => list.find((r) => r.id === id)
const exitTo = (r, to) => r.exits.find((e) => e.to === to)

// Locked doors: the archive key opens the night door; the cabinet key opens the collection.
Object.assign(exitTo(byId(A, 'jer-nightdoor'), 'jer-lodge'), {
  key: 'archive-key',
  unlockLine: "The porter's key! Thank you, Samir. Out into the night air.",
})
Object.assign(exitTo(byId(A, 'jer-lodge'), 'jer-nightdoor'), { key: 'archive-key' })
Object.assign(exitTo(byId(A, 'jer-mendel'), 'jer-collection'), {
  key: 'cabinet-key',
  unlockLine: "Leah's key, back from the bottom of the well after thirty years. In we go.",
})
Object.assign(exitTo(byId(A, 'jer-collection'), 'jer-mendel'), { key: 'cabinet-key' })

// ------------------------------------------------------------------ Samir, below ground

const B = []
const below = (...args) => {
  const r = room(...args)
  r.wing = 'jer-below'
  r.only = 'samir'
  r.palette = 'cistern'
  B.push(r)
  return r
}

below(
  'jer-shaft',
  "Warren's Shaft",
  [0, 0],
  ['........', '........', '......22', '.....122', '......22', '........', '........', '........'],
  { doors: { e: [3, 2] } },
)

below(
  'jer-ropeshaft',
  'The Rope Shaft',
  [1, 0],
  ['... 3333', '... 3333', '22. ....', '22. ....', '22. ....', '... ....', '... ....', '... ....'],
  {
    doors: { w: [3, 2], e: [1, 3] },
    firstVisit: [
      'Samir',
      "A rope, still fixed where Warren's men left it twenty years ago. Up and Down to climb. I hope they used good rope.",
    ],
    objects: [{ type: 'rope', id: 'jer-old-rope', x: 5.3, y: 2, z: 0, h: 3, ledge: 'n', tied: true }],
  },
)

below(
  'jer-cellar',
  'The Old Cellar',
  [2, 0],
  ['........', '........', '........', '321.....', '........', '........', '........', '........'],
  {
    doors: { w: [3, 3], n: 5 },
    firstVisit: [
      'Samir',
      "Footprints in the dust, going both ways. The thief came through here. And that wooden box in the wall: a book lift, up to the Fund's archives. The Doctor is up there somewhere.",
    ],
    objects: [
      hatch('jer-lift-down', 'lift', 'jer-lift-up', 3, 0, {
        sendLine: 'In the lift it goes. One pull on the bell rope... up to the Doctor!',
        emptyLine: 'An empty book lift. It goes up to the archives.',
      }),
    ],
  },
)

below(
  'jer-gallery',
  'The Broken Gallery',
  [3, 0],
  ['.. . ..1', '.. . ..1', '.. . ..1', '.. . ..1', '.. . ..1', '.. . ..1', '.. . ..1', '.. . ..1'],
  {
    firstVisit: [
      'Samir',
      "Warren's gallery, with half its floor fallen into the cistern. Something glints on the far ledge.",
    ],
    objects: [
      item('jer-archive-key', 7.3, 2.3, 1, {
        kind: 'key',
        name: "Porter's key",
        opens: 'archive-key',
        pickup:
          "A ring of keys, dropped by our thief in a hurry. The label says 'Archive, PEF'. The Doctor will want these.",
      }),
      ev(
        'jer-ev3',
        7.3,
        5.3,
        1,
        'Physical',
        "The thief's note",
        "Dropped with the keys, a note in English: 'Mr Crane wants every page Ashdown sent the Fund. Anything about a Journey, bring it first.' So Crane is behind this. And he knows about the Journey too.",
      ),
    ],
  },
)

below(
  'jer-dark',
  'The Dark Cistern',
  [2, -1],
  ['   .    ', '   .    ', '   .x   ', '   ..   ', '   x.   ', '   x.   ', '   ..   ', '   .    '],
  {
    dark: true,
    firstVisit: [
      'Samir',
      'Water all round, and stones to walk on. Some of these stones are only plaster over nothing: the straight way is never the safe one down here.',
    ],
  },
)

below(
  'jer-plastered',
  'The Plastered Cistern',
  [2, -2],
  ['..1..22.', '..-.....', '........', '........', '........', '........', '........', '........'],
  {
    verifyWater: 1.3,
    firstVisit: [
      'Samir',
      'Dry, and plastered like a bath. Something up on that ledge. And a sluice wheel: the cistern filled itself once, and maybe it can again.',
    ],
    objects: [
      { type: 'pushable', id: 'jer-raft', x: 3, y: 0, w: 2, d: 1, h: 0.5, fixed: true, floats: true },
      {
        type: 'wheel',
        id: 'jer-wheel',
        x: 0.5,
        y: 3.3,
        w: 0.8,
        d: 1,
        h: 0.7,
        glyph: 'sword',
        action: { room: 'jer-plastered', level: 1.3, rate: 0.35 },
      },
      ev(
        'jer-ev4',
        6.3,
        0.3,
        2,
        'Physical',
        "Warren's mark",
        "Painted on the plaster above the old waterline: 'C.W. 1868', and an arrow pointing east, towards the woodshed. Warren came this way looking for the same chamber.",
      ),
    ],
  },
)

below(
  'jer-undergrille',
  'Under the Grille',
  [3, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    firstVisit: ['Samir', 'Daylight! A grille, up there, and... is that the Doctor? Dr Ward! Can you hear me?'],
    objects: [
      hatch('jer-grille-down', 'grille', 'jer-grille-up', 4, 1, {
        sendLine: "Up through the grille. Doctor, it's for you!",
        emptyLine: 'Nothing has come down through the grille. Only daylight.',
      }),
      stele(
        'jer-wood-stele',
        1.5,
        1.2,
        'A carved lintel',
        'לשכת העצים',
        "Hebrew: 'the Chamber of the Wood'. The woodshed of the Temple court! This passage must lead right under it.",
        {
          rubbing: true,
          rubbingGloss:
            "Hebrew: 'the Chamber of the Wood'. Carved on a lintel down there, Samir says. He's standing under the old woodshed of the Temple court!",
        },
      ),
    ],
  },
)

below(
  'jer-conduit',
  'The Conduit',
  [4, -2],
  ['........', '.~~~~~~.', '.~~~~~~.', '...~~...', '.~~~~~~.', '.~~~~~~.', '........', '........'],
  {
    firstVisit: ['Samir', "Rotten boards over the channel. Elias could dance across these. I'd better go round."],
  },
)

below(
  'jer-wellbottom',
  'The Well Bottom',
  [5, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    water: 0.3,
    dark: true,
    firstVisit: ['Samir', 'The bottom of a well shaft. Light far above, and thirty years of dropped things down here.'],
    objects: [
      hatch('jer-well-down', 'well', 'jer-well-up', 4, 3, {
        sendLine: 'In the bucket, and a tug on the rope. Haul away!',
        emptyLine: 'An empty bucket on a very long rope.',
      }),
      item('jer-cabinet-key', 6.3, 6.3, 0, {
        kind: 'key',
        name: 'Cabinet key',
        opens: 'cabinet-key',
        pickup: 'An old brass key, green with the years. Someone up there has been missing this a long time.',
      }),
    ],
  },
)

below(
  'jer-paving',
  'Below the Woodshed',
  [5, -3],
  ['........', '........', '.......2', '.......2', '.......2', '........', '........', '........'],
  {
    doors: { e: [3, 2] },
    firstVisit: [
      'Samir',
      "Paving stones overhead: I'm right under a floor. And up there, a ledge with a black opening behind it. Too high, even for me.",
    ],
    objects: [ghost('niche-steps', 6, 3, 0, 1, 1, 1), ghost('niche-steps', 5, 3, 0, 1, 1, 0.5)],
  },
)

below(
  'jer-niche',
  'The Hiding Niche',
  [6, -3],
  ['........', '........', '21......', '........', '........', '........'],
  {
    doors: { w: [2, 2] },
    firstVisit: [
      'Samir',
      "A hiding niche, cut in the rock under the woodshed, just as the old story says. And it's empty. Swept out. Look at what's left in the dust...",
    ],
    objects: [
      ev(
        'jer-ev6',
        5.3,
        1.3,
        0,
        'Physical',
        'An empty niche',
        'Nothing but a clay pipe bowl, a lead seal and a silver coin of Sultan Suleiman, about 1540. Somebody used this niche to hide things three hundred and fifty years ago. If the Ark was ever here, it was gone long before them.',
      ),
    ],
  },
)

below(
  'jer-drain',
  'The Old Drain',
  [6, -4],
  ['........', '..1..1..', '........', '........', '........', '..1..1..', '........', '........'],
  {
    firstVisit: ['Samir', 'A big Roman drain, running north. And voices ahead. Not friendly ones.'],
    objects: [
      {
        ...patrol(
          'jer-crane-man',
          [
            [1, 3.3],
            [6.4, 3.3],
          ],
          1.3,
        ),
        lines: [
          'You again! Mr Crane said nobody follows us. Back you go.',
          'Get out of it! This is no place for you.',
          "Clear off. Mr Crane's business is none of yours.",
        ],
      },
    ],
  },
)

link(B, [
  ['jer-shaft', 'jer-ropeshaft'],
  ['jer-ropeshaft', 'jer-cellar'],
  ['jer-cellar', 'jer-gallery'],
  ['jer-cellar', 'jer-dark'],
  ['jer-dark', 'jer-plastered'],
  ['jer-plastered', 'jer-undergrille'],
  ['jer-undergrille', 'jer-conduit'],
  ['jer-conduit', 'jer-wellbottom'],
  ['jer-wellbottom', 'jer-paving'],
  ['jer-paving', 'jer-niche'],
  ['jer-niche', 'jer-drain'],
])

// The niche leads on only once the Josiah theory has been tested and ruled out.
Object.assign(exitTo(byId(B, 'jer-niche'), 'jer-drain'), {
  flag: 'insight-josiah',
  opens: [
    'Samir',
    "The Doctor's worked it out: Josiah's niche was emptied long ago. Then there's no reason to stay. That passage north is open.",
  ],
})

// ------------------------------------------------------------------ the Great Cistern

// Elias comes in on a high gallery, Samir at the water's edge. Deep water lies between.
const cistern = room(
  'jer-cistern',
  'The Great Cistern',
  [6, -5],
  ['      ++++', '      ++++', '          ', '          ', '          ', '.....     ', '.....     ', '.....     '],
  {
    wing: 'jer-below',
    palette: 'cistern',
    chapterEnd: 'end1',
  },
)

door(cistern, 's', 2, 'jer-drain')
door(byId(B, 'jer-drain'), 'n', 3, 'jer-cistern')
door(cistern, 'e', 1, 'jer-collection', 2.5)
door(byId(A, 'jer-collection'), 'w', 3, 'jer-cistern', 0, {
  flag: 'insight-journey',
  opens: [
    'Leah Mendel',
    'If you must go chasing it, Doctor, take the back way: the stair behind that shelf goes down to the old cistern gallery.',
  ],
})

export const JERUSALEM = [...A, ...B, cistern]

export const JER_START = {
  samir: { room: 'jer-shaft', x: 2.2, y: 5.2, z: 0 },
  elias: { room: 'jer-office', x: 4.2, y: 3.6, z: 0 },
}

export const JER_INTRO = [
  ['Elias', "The Fund's office, ransacked. Whoever came for Ashdown's papers got here first."],
  [
    'Elias',
    "And Samir went straight down the cellar after the thief, into Warren's old shafts. Without so much as a lamp.",
  ],
  [
    'Tip',
    'Elias and Samir are apart. Tab switches between them. They can pass small things to each other through book lifts, grilles and wells: press E at one to send or take.',
  ],
]

export const CHAPTER_CARDS = {
  1: {
    kicker: 'Chapter 1',
    title: 'Jerusalem',
    sub: 'The Search Begins · Spring 1888',
    lines: [
      'The Reverend Thomas Ashdown spent twenty years chasing a lost book, the Journey of Jeremiah. Then he vanished east of the Jordan.',
      'His last letter reached London weeks later. Dr Elias Ward has brought it to Jerusalem, with Samir Haddad to guide him.',
      'Someone else has come looking too.',
    ],
  },
  end1: {
    kicker: 'Chapter 1 complete',
    title: 'The Journey of Jeremiah',
    sub: 'Jerusalem',
    next: 2,
    lines: [
      'Across the black water of the Great Cistern, Elias saw a lamp, and under it Samir, waving both arms.',
      'Neither could reach the other. But both had the same name on their lips: Jeremiah. And a cliff monastery, somewhere east, on the road to the Dead Sea.',
      "Crane's men were already on that road.",
    ],
  },
  2: {
    kicker: 'Chapter 2',
    title: 'The Dead Sea',
    sub: 'Open Investigation · Spring 1888',
    lines: [
      'Elias went to the cliff monastery in the catalogue, to ask after book No. 212.',
      "Samir took the low road along the shore, where Crane's men had been seen digging at a spring.",
      'Yusuf, a boy from the camp, would carry word between them.',
    ],
  },
  end2: {
    kicker: 'Chapter 2 complete',
    title: 'Three Roads to Nebo',
    sub: 'The Dead Sea',
    next: 3,
    lines: [
      "The flood took Samir's camp, Crane's trench and very nearly Samir.",
      "From the high ledge he sent Yusuf running with one line for Elias: 'Meet me at Madaba.'",
      'Jewish, Christian and Nabataean: three traditions that had never heard of each other, and all three pointed at one mountain.',
    ],
  },
  3: {
    kicker: 'Chapter 3',
    title: 'The Madaba Plateau',
    sub: 'Surveying the Land · Spring 1888',
    lines: [
      'Elias took the old Roman road across the plateau. Samir climbed out of the wadis with no lamp, no camp and one boot full of the Dead Sea.',
      'They had agreed on Madaba: a ruined town on a hill, where a priest had written to Jerusalem about a floor full of pictures, and nobody had answered.',
    ],
  },
  end3: {
    kicker: 'Chapter 3 complete',
    title: 'The Mosaic Floor',
    sub: 'Madaba',
    next: 4,
    lines: [
      'They met in the middle of the oldest map of the Holy Land, on a lion that had been looking at Nebo for thirteen hundred years.',
      "'You look terrible, Samir.' 'And you look like a man who has read a floor, Doctor.'",
      "From now on they would go together. Crane had gone ahead, and he had a day's start.",
    ],
  },
  4: {
    kicker: 'Chapter 4',
    title: 'Mount Nebo',
    sub: 'Two days later',
    lines: [
      'The mosaic put Nebo beside the place of Moses, with a little church on its top. The lion looked at it. Ashdown had gone there with the Journey of Jeremiah.',
      "Together again, Elias and Samir climbed the Pilgrims' Road to the camp Ashdown left behind.",
    ],
  },
}
