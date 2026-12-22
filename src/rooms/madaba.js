// Chapter 3: The Madaba Plateau, spring 1888. 20 rooms, 6 fragments.
// Each man crosses the plateau alone, Elias by Trajan's road and Samir up from the wadis,
// mapping the land from Roman watchtowers. In Madaba, ruined by the earthquake of 746 and
// resettled only in 1880, workmen clearing ground for a new church have turned up an old
// floor mosaic that no one understands. Elias works out that it faces east and restores its
// scrambled lion; Samir takes back the piece Crane's agents lifted. They meet on the mosaic.
import { room, link, door, stele, ev, ghost, blk, patrol } from './kit.js'

const hatch = (id, style, pair, x, y, extra = {}) => ({
  type: 'hatch',
  id,
  style,
  pair,
  x,
  y,
  z: 0,
  w: 0.6,
  d: 0.6,
  h: 0.9,
  ...extra,
})
const item = (id, x, y, z, it) => ({ type: 'item', id, x, y, z, item: it })
const tower = (id, x, y, z, surveys, useLine) => ({
  type: 'tower',
  id,
  x,
  y,
  z,
  w: 0.8,
  d: 0.8,
  h: 0.6,
  surveys,
  useLine,
})
const byId = (list, id) => list.find((r) => r.id === id)
const exitTo = (r, to) => r.exits.find((e) => e.to === to)

// The lion from the mosaic, facing east (right), with the tesserae that were put in later.
const LION = [
  '............',
  '........ddd.',
  '.d.....dLLLd',
  'd.LLLLLdLeLL',
  '..LLLLLLLLL.',
  '..LLLLLLLL..',
  '..L.L..L.L..',
  'gggggggggggg',
]
const LION_WRONG = ['3,3', '5,4', '9,2', '10,4', '4,5', '6,1', '8,6']

// ------------------------------------------------------------------ Elias: Trajan's road and the town

const A = []
const elias = (...args) => {
  const r = room(...args)
  r.wing = 'mad-elias'
  r.only = 'elias'
  r.palette = r.palette || 'plateau'
  A.push(r)
  return r
}

elias(
  'mad-road',
  'The Roman Road',
  [0, 0],
  ['........', '........', '........', '........', '........', '..1.....', '........', '........'],
  {
    objects: [
      stele(
        'mad-milestone',
        4.5,
        1.2,
        'A Roman milestone',
        "'Imp. Caesar Traianus... viam novam a finibus Syriae usque ad mare Rubrum aperuit'",
        "Trajan's New Road, from the borders of Syria to the Red Sea, built in AD 111 to 114. It runs right through Madaba. Rome paved my way, and only a little of it has fallen down since.",
      ),
    ],
  },
)

elias(
  'mad-tower-w',
  'The Western Watchtower',
  [1, 0],
  ['.....222', '.....222', '.....222', '.......2', '.......=', '.......1', '.......-', '........'],
  {
    firstVisit: [
      'Elias',
      'A Roman watchtower. From the top I could take bearings on the whole road, and put it on the map in one go.',
    ],
    objects: [
      tower(
        'mad-tower-w-cairn',
        6.1,
        1.1,
        2,
        ['mad-road', 'mad-tower-w', 'mad-cutting', 'mad-towngate', 'mad-street'],
        "There's the road, the cutting, and Madaba on its hill. Bearings taken: it's all on the map now. (M)",
      ),
      ev(
        'mad-ev1',
        5.3,
        0.3,
        2,
        'Physical',
        "A soldier's graffito",
        "Cut into the parapet in Greek: 'From here you can see the mountain where Moses died.' And you can: Nebo, west of us, over the edge of the plateau. Some bored Roman sentry knew his scripture.",
      ),
    ],
  },
)

elias(
  'mad-cutting',
  'The Road Cutting',
  [1, 1],
  ['........', '........', '--------', '11111111', '11111111', '--------', '........', '........'],
  {
    doors: { e: 6 },
    firstVisit: ['Elias', 'A rockfall across the cutting. Over the top, then, one half step at a time.'],
  },
)

elias(
  'mad-towngate',
  'The Town Gate',
  [2, 1],
  ['........', '.C....C.', '........', '........', '........', '........', '.C....C.', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Elias',
      'Madaba. Empty for a thousand years after the great earthquake, and only resettled eight years ago, by Christian families from Kerak.',
    ],
  },
)

elias(
  'mad-street',
  'The Fallen Street',
  [3, 1],
  ['........', '.r....r.', '........', '........', '........', '..r..r..', '........', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Elias',
      "Columns down like skittles, all fallen the same way. And a stranger in a good coat, watching the street. One of Crane's.",
    ],
    objects: [
      {
        ...patrol(
          'mad-agent-street',
          [
            [5.3, 0.6],
            [5.3, 6.4],
          ],
          1.2,
        ),
        lines: [
          'Move along, sir. Nothing for you here.',
          "Mr Crane's compliments, Doctor: go home.",
          "You're not wanted in Madaba.",
        ],
      },
      stele(
        'mad-quake',
        2.5,
        2.2,
        'A broken lintel',
        "Greek, on a lintel split in two: 'Lord, save your people...' The rest lies under the rubble",
        'The great earthquake of 746 brought this town down in a morning. Everything fell, and nobody came back to dig. Whatever lay under these floors has been lying there ever since.',
      ),
    ],
  },
)

elias(
  'mad-church',
  'The Ruined Church',
  [3, 0],
  ['........', '........', '.C.--.C.', '........', '........', '.C.--.C.', '........', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Elias',
      'A ruined church, half buried. And fragments of floor mosaic everywhere: birds, vines, a name. This town was paved in pictures.',
    ],
  },
)

elias(
  'mad-priest',
  "Father Yannis's House",
  [4, 0],
  ['........', '........', '.--.....', '........', '........', '........', '........', '........'],
  {
    palette: 'madaba',
    onEnter: {
      say: [
        [
          'Father Yannis',
          'Dr Ward! Yes, the floor. When we cleared the ground for our new church in 1884, the workmen found an old floor: towns, rivers, little boats. We wrote to the Patriarch. Nobody came.',
        ],
        [
          'Father Yannis',
          "Then last week, Englishmen with crowbars. They lifted one piece, the one with a mountain on it, and took the foreman's key so nobody could follow them in.",
        ],
        ['Father Yannis', 'There is a boy here, Yusuf, who says he knows your friend. He runs like the wind.'],
      ],
    },
    objects: [
      hatch('mad-yusuf-e', 'messenger', 'mad-yusuf-s', 5.2, 4.2, {
        sendLine: 'Take this to Samir, Yusuf. Quick!',
        emptyLine: 'Yusuf shakes his head. Nothing from Samir yet.',
      }),
      ev(
        'mad-ev3',
        1.3,
        2.3,
        0.5,
        'Textual',
        "Father Yannis's letter",
        "His copy of the letter to the Patriarch in Jerusalem, 1884: 'a floor with pictures of towns and rivers, and Greek letters, which we do not understand.' Twelve years from now, scholars will call it the oldest map of the Holy Land. Today, nobody has looked.",
      ),
    ],
  },
)

elias(
  'mad-site',
  'The Building Site',
  [4, -1],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    palette: 'mosaic',
    firstVisit: [
      'Elias',
      'There it is, under the dust: a walled city in the middle, a river, a sea full of fish... A map! But nothing lines up. Unless... the compass rose in the corner turns.',
    ],
    objects: [
      {
        type: 'dial',
        id: 'mad-dial',
        x: 3,
        y: 3,
        z: 0,
        w: 1.2,
        d: 1.2,
        h: 0.2,
        state: 2,
        solution: 1,
        sets: 'mosaic-east',
        reveals: 'trench-steps',
        clue: [
          'The mosaic faces east',
          'The Madaba floor is a map of the Holy Land, laid out facing the altar: east is at the top. Turned that way, its rivers run the right way and its roads line up with the plateau outside.',
        ],
        lines: [
          'North at the top, like a modern map. Then the Jordan runs uphill and Jericho sits in the sea. No.',
          "East at the top, towards the altar! Now the Jordan runs into the Dead Sea, Jericho has its palms, and the roads match the plateau. It faces east! And the old road on it runs straight past Samir's trench...",
          'South at the top. Jerusalem lands in the desert. No.',
          'West at the top. The sea is on the wrong side again.',
        ],
        doneLine: 'East at the top, towards the altar. It all lines up now.',
      },
      stele(
        'mad-galgala',
        5.5,
        1.2,
        'A label in the mosaic',
        "'Galgala, also the Twelve Stones', with twelve white stones drawn in a ring",
        'Gilgal, where Joshua set up twelve stones from the Jordan. The mosaic-maker put them in. Remember them: from Nebo, you would look straight down on Galgala.',
      ),
      ev(
        'mad-ev5',
        6.3,
        5.3,
        0,
        'Physical',
        "Crane's crowbar marks",
        'Fresh crowbar marks round a neat, square hole in the floor, the size of a book. Whatever was there showed the country round Nebo. Crane has it now. Or had it: Samir may have something to say about that.',
      ),
    ],
  },
)

elias(
  'mad-lion',
  'The Lion Panel',
  [4, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    palette: 'mosaic',
    firstVisit: [
      'Elias',
      'A lion hunting a gazelle, in the desert of Moab. Or it was, before someone in the 8th century jammed random tiles into it. I could pick those out...',
    ],
    objects: [
      {
        type: 'panel',
        id: 'mad-lion-panel',
        x: 2,
        y: 2,
        z: 0,
        w: 3,
        d: 2,
        h: 0.05,
        art: LION,
        wrong: LION_WRONG,
        title: 'The scrambled lion',
        hint: 'Pick out the tesserae that were put in later. Arrows to move, Enter to pick one out.',
        sets: 'lion-restored',
        clue: [
          'The lion faces Nebo',
          'With the later tiles picked out, the mosaic lion stands whole again. On a map that faces east, he is looking straight towards the mountains of Moab: towards Nebo.',
        ],
        solvedLine:
          'There he is: whole again, and looking east, straight towards Nebo. Of course he is. Now, where has Samir got to?',
        doneLine: 'The lion, whole again, looking towards Nebo.',
      },
    ],
  },
)

link(A, [
  ['mad-road', 'mad-tower-w'],
  ['mad-tower-w', 'mad-cutting'],
  ['mad-cutting', 'mad-towngate'],
  ['mad-towngate', 'mad-street'],
  ['mad-street', 'mad-church'],
  ['mad-church', 'mad-priest'],
  ['mad-priest', 'mad-site'],
  ['mad-site', 'mad-lion'],
])

Object.assign(exitTo(byId(A, 'mad-priest'), 'mad-site'), {
  key: 'site-key',
  unlockLine: "The foreman's key, rescued by Samir! In we go.",
})
Object.assign(exitTo(byId(A, 'mad-site'), 'mad-priest'), { key: 'site-key' })
Object.assign(exitTo(byId(A, 'mad-site'), 'mad-lion'), {
  flag: 'mosaic-east',
  opens: ['Elias', 'Facing east, the map makes sense, and so does the floor. The next panel is through there.'],
})

// ------------------------------------------------------------------ Samir: the King's Highway and the ruins

const B = []
const samir = (...args) => {
  const r = room(...args)
  r.wing = 'mad-samir'
  r.only = 'samir'
  r.palette = r.palette || 'plateau'
  B.push(r)
  return r
}

samir(
  'mad-wadihead',
  'The Wadi Head',
  [0, 0],
  ['........', '........', '........', '.....122', '......22', '........', '........', '........'],
  {
    doors: { e: [3, 2] },
  },
)

samir(
  'mad-kingsroad',
  "The King's Highway",
  [1, 0],
  ['........', '........', '........', '21. . ..', '........', '........', '........', '........'],
  {
    doors: { w: [3, 2] },
    firstVisit: ['Samir', "The King's Highway. Old when Moses walked it, they say, and the potholes are older still."],
  },
)

samir(
  'mad-tower-s',
  'The Southern Watchtower',
  [2, 0],
  ['.....333', '.....333', '.....333', '......2.', '......1.', '........', '........', '........'],
  {
    firstVisit: ['Samir', 'A watchtower. Up top, I could map the whole road in one go, and save my legs.'],
    objects: [
      tower(
        'mad-tower-s-cairn',
        6.1,
        1.1,
        3,
        ['mad-wadihead', 'mad-kingsroad', 'mad-tower-s', 'mad-fort', 'mad-ruins'],
        'The road, the old fort, the ruins below the town. All on the map now, in one go. (M)',
      ),
      ev(
        'mad-ev2',
        5.3,
        0.3,
        3,
        'Physical',
        "Ashdown's bench mark",
        "Cut into the top stone, neat as print: a surveyor's arrow and 'T.A. 1887'. Ashdown took his bearings from this very tower, on his way to Nebo.",
      ),
    ],
  },
)

samir(
  'mad-fort',
  'The Roman Fort',
  [2, -1],
  ['........', '..1..1..', '........', '... ....', '... ....', '........', '..1..1..', '........'],
  {
    firstVisit: ['Samir', 'A Roman fort, fallen in on itself. Mind the holes: the cellars are still down there.'],
  },
)

samir(
  'mad-ruins',
  'The Ruined Houses',
  [3, -1],
  ['........', '.r....r.', '........', '........', '........', '.r....r.', '........', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Samir',
      "Madaba, from below. And there's Yusuf, sitting on a wall as if he'd been waiting all week. He probably has.",
    ],
    objects: [
      hatch('mad-yusuf-s', 'messenger', 'mad-yusuf-e', 1.2, 6.2, {
        sendLine: "Yusuf! This is for the Doctor, at the priest's house. Run!",
        emptyLine: 'Yusuf grins. Nothing from the Doctor yet.',
      }),
    ],
  },
)

samir(
  'mad-agents',
  "Crane's Agents' Camp",
  [4, -1],
  ['........', '........', '......1.', '........', '........', '......1.', '........', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Samir',
      "Crane's men, camped in a ruin. Two of them, walking about as if they owned the place. And a crate with something wrapped in sacking...",
    ],
    objects: [
      {
        ...patrol(
          'mad-agent-1',
          [
            [2, 1.3],
            [2, 6.4],
          ],
          1.1,
        ),
        lines: ['Hoi! Get away from that!', "Mr Crane's property. Clear off.", 'Back where you came from!'],
      },
      {
        ...patrol(
          'mad-agent-2',
          [
            [4.3, 6.4],
            [4.3, 1.3],
          ],
          1.3,
        ),
        lines: ['Not you again!', 'Go on, out!', "Mr Crane doesn't pay us to be nice."],
      },
      item('mad-site-key', 6.3, 2.3, 1, {
        kind: 'key',
        name: "Foreman's key",
        opens: 'site-key',
        pickup: 'A big iron key on a ring: the building site. The Doctor needs this, and Yusuf can take it.',
      }),
      item('mad-nebo-piece', 6.3, 5.3, 1, {
        kind: 'piece',
        name: 'Nebo piece',
        pickup:
          'Wrapped in sacking: a square of mosaic. A mountain, a little church, and Greek letters... This is what they stole! It goes back where it came from.',
      }),
      ev(
        'mad-ev4',
        6.3,
        3.6,
        0,
        'Textual',
        "Crane's telegram",
        "'MADABA PIECE SHOWS NEBO STOP BRING IT AND ALL ASHDOWN PAPERS TO NEBO STOP I GO AHEAD STOP CRANE.' He's going to Nebo. So are we.",
      ),
    ],
  },
)

samir(
  'mad-cistern',
  'The Collapsed Cistern',
  [3, -2],
  ['........', '........', '..    ..', '..    ..', '........', '.1......', '........', '........'],
  {
    palette: 'madaba',
    water: 0.3,
    firstVisit: ['Samir', 'A cistern with its roof fallen in. Round the edge, Samir, round the edge.'],
  },
)

samir(
  'mad-vault',
  'The Half-buried Vault',
  [3, -3],
  ['........', '.~~~~~~.', '.~~..~~.', '.~~..~~.', '.~~..~~.', '.~~~~~~.', '........', '........'],
  {
    palette: 'madaba',
    firstVisit: [
      'Samir',
      "A vault, half full of earth, and the floor's rotten in the middle. Something heavy went through it once already.",
    ],
  },
)

samir(
  'mad-trench',
  'The Foundation Trench',
  [4, -3],
  ['........', '........', '.......2', '.......2', '.......2', '........', '........', '........'],
  {
    palette: 'madaba',
    doors: { e: [3, 2] },
    firstVisit: [
      'Samir',
      'The foundation trench for the new church, and above it, the edge of the old floor. Too high to climb. If only I knew where the old road on that mosaic ran...',
    ],
    objects: [ghost('trench-steps', 6, 3, 0, 1, 1, 1), ghost('trench-steps', 5, 3, 0, 1, 1, 0.5)],
  },
)

samir(
  'mad-gap',
  'Under the Nebo Gap',
  [5, -3],
  ['........', '........', '........', '21......', '........', '........', '........', '........'],
  {
    palette: 'mosaic',
    doors: { w: [3, 2] },
    firstVisit: [
      'Samir',
      "The edge of the old floor, and a square hole in it where Crane's men cut out the piece. Right about... there.",
    ],
    objects: [
      {
        type: 'socket',
        id: 'mad-socket',
        x: 4,
        y: 2,
        z: 0,
        w: 1,
        d: 1,
        h: 0.05,
        accepts: 'piece',
        sets: 'piece-restored',
        clue: [
          'The Nebo piece, back in the floor',
          "Back in its place, the stolen piece shows a mountain beyond the Jordan with a little church on its top, and beneath, in Greek: 'the place of Moses'. On a map that faces east, it sits right where Nebo should be.",
        ],
        fillLine:
          'In it goes, snug as a tooth. A mountain with a church on top, and letters. Nebo, the Doctor will say. Now, where IS the Doctor?',
        emptyLine: "A square hole in the floor, the size of a book. The piece Crane's men stole would fit it.",
        doneLine: 'The piece is back where it belongs.',
      },
      ev(
        'mad-ev6',
        6.3,
        5.3,
        0,
        'Physical',
        'A golden sword',
        "Set into the old floor by the gap, in gold tesserae: a sword over a crescent. The guardians' mark again, under the mountain. They were here too.",
      ),
    ],
  },
)

link(B, [
  ['mad-wadihead', 'mad-kingsroad'],
  ['mad-kingsroad', 'mad-tower-s'],
  ['mad-tower-s', 'mad-fort'],
  ['mad-fort', 'mad-ruins'],
  ['mad-ruins', 'mad-agents'],
  ['mad-ruins', 'mad-cistern'],
  ['mad-cistern', 'mad-vault'],
  ['mad-vault', 'mad-trench'],
  ['mad-trench', 'mad-gap'],
])

// ------------------------------------------------------------------ the mosaic floor: the reunion

const floor = room(
  'mad-floor',
  'The Mosaic Floor',
  [5, -2],
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  {
    wing: 'mad-elias',
    palette: 'mosaic',
    music: 'reunion',
    chapterEnd: 'end3',
  },
)

door(floor, 'w', 3, 'mad-lion')
door(byId(A, 'mad-lion'), 'e', 3, 'mad-floor', 0, {
  flag: 'lion-restored',
  opens: ['Elias', 'And through there, the rest of the floor. Someone is walking about on it...'],
})
door(floor, 's', 3, 'mad-gap')
door(byId(B, 'mad-gap'), 'n', 3, 'mad-floor', 0, {
  flag: 'piece-restored',
  opens: ['Samir', "With the piece back in, I can climb up onto the floor itself. Someone's walking about up there..."],
})

export const MADABA = [...A, ...B, floor]

export const MAD_START = {
  samir: { room: 'mad-wadihead', x: 2.2, y: 5.2, z: 0 },
  elias: { room: 'mad-road', x: 2.2, y: 3.6, z: 0 },
}

export const MAD_INTRO = [
  ['Elias', "Trajan's road to Madaba. Samir said he'd meet me there. I hope he's still in one piece."],
  ['Samir', "No lamp, no camp, one boot full of the Dead Sea. But I'm alive, and Madaba is up there somewhere."],
  ['Tip', 'Climb a Roman watchtower and press E on top to put the whole road on the map at once. Elias can do it too.'],
]
