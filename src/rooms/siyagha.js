// Siyagha: the buried Byzantine basilica and monastery on Nebo's western summit,
// rubble in 1888. Egeria's diary is the guide. 22 rooms, 6 fragments.
import { room, link, door, stele, plaque, ev, ghost, blk } from './kit.js'

const R = []
const add = (...args) => {
  const r = room(...args)
  R.push(r)
  return r
}

const gate = add(
  'siy-1',
  'The Monastery Gate',
  [2, 4],
  ['rr.....r', 'r......r', '...rr...', '........', '..C..C..', '........', '.r....r.', '........'],
  {
    firstVisit: ['Samir', 'The old monastery. Rubble everywhere. Mind your footing, Doctor.'],
    objects: [
      stele(
        'siy-gate-stele',
        5,
        1.2,
        'The Memorial of Moses',
        'ΜΝΗΜΑ ΜΩΥΣΕΩΣ',
        "'The Memorial of Moses.' This is it, Samir: the church the pilgrim's monks showed her. Fifteen centuries under the rubble.",
      ),
    ],
  },
)
door(gate, 'e', 3, 'porch')

add(
  'siy-2',
  'The Outer Court',
  [2, 3],
  ['.C....C.', '........', '..~~~~..', '..~~~~..', '........', '.......1', '........', '........'],
)

add(
  'siy-3',
  'The Narthex',
  [2, 2],
  ['........', '........', '===.====', '........', '........', '........', '........', '........'],
  {
    firstVisit: ['Samir', 'Another portcullis, and another plate. One holds, one passes, as the guardians liked it.'],
    objects: [
      { type: 'gate', id: 'narthex-gate', x: 3, y: 2, w: 1, d: 1, h: 1.5, plate: 'narthex-plate' },
      { type: 'plate', id: 'narthex-plate', x: 6, y: 5, w: 1, d: 1 },
      { type: 'lever', id: 'narthex-lever', x: 0, y: 0.5, z: 1, gate: 'narthex-gate' },
    ],
  },
)

add(
  'siy-4',
  'The Nave',
  [2, 1],
  ['..C....C..', '..........', '....--....', '    gg    ', '    gg    ', '..........', '..C....C..', '..........'],
  {
    ghost: 'nave-bridge',
    doors: { w: 6, e: 6 },
    firstVisit: ['Elias', "The nave's floor has fallen into the crypt. We'll never get across that."],
    objects: [
      stele(
        'nave-stele',
        6,
        5.2,
        'The way of the faithful',
        'ΟΔΟΣ ΤΩΝ ΠΙΣΤΩΝ',
        "'The way of the faithful.' The same words Ashdown carved at his camp. Look, there, across the broken floor!",
        { reveals: 'nave-bridge' },
      ),
    ],
  },
)

const apse = add(
  'siy-5',
  'The Apse',
  [2, 0],
  ['..====..', '........', '........', '........', '.C....C.', '........', '........', '........'],
  {
    doors: { n: [3, 1.5] },
    firstVisit: ['Samir', 'A raised platform behind the altar, and a doorway at the top. Too high, even for me.'],
    objects: [
      plaque(
        'apse-plaque',
        'n',
        5.6,
        2.4,
        'Where the angels buried Moses',
        'ΕΝΘΑ ΕΘΑΨΑΝ ΤΟΝ ΜΩΥΣΗΝ ΑΓΓΕΛΟΙ',
        "'Here the angels buried Moses.' The old story the monks told pilgrims. But Deuteronomy says no one knows the place... so what were they guarding up here?",
      ),
      ghost('siy-steps', 3, 3, 0, 1, 1, 0.5),
      ghost('siy-steps', 3, 2, 0, 1, 1, 1),
      ghost('siy-steps', 3, 1, 0, 1, 1, 1.5),
    ],
  },
)

add(
  'siy-21',
  'The Memorial Chamber',
  [2, -1],
  ['..2222..', '........', '........', '..-..-..', '........', '........'],
  {
    firstVisit: [
      'Elias',
      'A chamber the monks hid behind their own memorial. Nobody has stood here in a very long time.',
    ],
    objects: [
      stele(
        'memorial-stele',
        3.5,
        1.3,
        'They hid, and they sealed',
        'ΕΚΡΥΨΑΝ ΚΑΙ ΕΣΦΡΑΓΙΣΑΝ',
        "'They hid, and they sealed.' Not Moses, then. Something else was hidden on this mountain, and sealed. Just as Jeremiah's story says.",
      ),
      ev(
        'siy-ev4',
        6.3,
        1.3,
        0,
        'Physical',
        "The memorial's foundations",
        "Under the monks' floor, older stones, cut long before the church, with the guardians' sword on every one. The monks built their memorial on top of something far older.",
      ),
    ],
  },
)

add('siy-22', 'The Reliquary', [1, -1], ['......', '.1..1.', '......', '......', '.-..-.', '......'], {
  dark: true,
  objects: [
    stele(
      'reliq-stele',
      2.5,
      2.3,
      'A single name',
      'ΙΕΡΕΜΙΑΣ',
      "Just one word, cut deep: 'Jeremiah.' Samir... the old story was right about this much. He was here.",
    ),
  ],
})

add(
  'siy-6',
  'The North Aisle',
  [1, 1],
  ['.111111.', '.111111.', '........', '........', '...k....', '........', '........', '........'],
  {
    doors: { n: [3, 1] },
  },
)

add(
  'siy-8',
  'The Baptistery',
  [1, 0],
  ['....===.', '....===.', '........', '........', '........', '.C....C.', '........', '........'],
  {
    verifyWater: 0.9,
    objects: [
      { type: 'pushable', id: 'bapt-raft', x: 4, y: 2, w: 2, d: 1, h: 0.5, fixed: true, floats: true },
      {
        type: 'wheel',
        id: 'bapt-wheel',
        x: 1,
        y: 1.2,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'sword',
        action: { room: 'siy-8', level: 0.9, rate: 0.3 },
      },
      ev(
        'siy-ev1',
        5.5,
        0.5,
        1.5,
        'Physical',
        'The baptistery font',
        "Round the font's rim, the names of donors in Greek, and one that isn't Greek at all: 'Yirmeyahu', Jeremiah, scratched small, as if by someone who shouldn't have.",
      ),
    ],
  },
)

add(
  'siy-9',
  'The Chapel of the Theotokos',
  [0, 1],
  ['........', '.C....C.', '........', '..~~~~..', '..~~~~..', '........', '.C....C.', '........'],
  {
    dark: true,
    firstVisit: ['Elias', 'A side chapel, pitch dark. Lucky I keep this lantern trimmed.'],
  },
)

add(
  'siy-10',
  'The Diakonikon',
  [3, 0],
  ['1111....', '1111....', '........', '........', '.....-1.', '........', '........', '........'],
  {
    objects: [
      stele(
        'diak-stele',
        5,
        1.2,
        'The deacons\u2019 store',
        'ΣΚΕΥΗ ΙΕΡΑ',
        "'Holy vessels.' The deacons kept the church plate in here. An odd thing to carve on a storeroom... unless someone wanted it remembered.",
      ),
    ],
  },
)

add(
  'siy-7',
  'The South Aisle',
  [3, 1],
  ['........', '........', '..   ...', '..   ...', '........', '........', '........', '........'],
)

add(
  'siy-11',
  'The Refectory',
  [4, 1],
  ['........', '.------.', '........', '........', '.------.', '........', '.------.', '........'],
)

add(
  'siy-12',
  'The Kitchens',
  [4, 2],
  ['....2222', '....2222', '...1....', '........', '........', '........', '........', '........'],
  {
    objects: [
      { type: 'rope', id: 'kitchen-rope', x: 5.3, y: 2, z: 0, h: 2, ledge: 'n' },
      ev(
        'siy-ev2',
        6.5,
        0.5,
        2,
        'Historical',
        'A kitchen tally',
        "A storeroom tally on the wall: oil, wine, lamps... and 'for the stair: rope, forty cubits'. The monks went somewhere that needed a very long rope.",
      ),
    ],
  },
)

add(
  'siy-13',
  'The Cellars',
  [4, 3],
  ['........', '... ....', '........', '. ... ..', '........', '..... ..', '........', '........'],
  {
    dark: true,
  },
)

add(
  'siy-14',
  "The Monks' Cistern",
  [4, 4],
  ['........', '........', '....1...', '....2...', '........', '........', '........', '........'],
  {
    water: 0.8,
    objects: [
      ev(
        'siy-ev3',
        4.3,
        3.3,
        2,
        'Physical',
        "The monks' cistern",
        "Plastered walls and a waterline far above today's. Cut into the plaster at the very top: the sword. The guardians used the monks' cisterns, or the monks used theirs.",
      ),
    ],
  },
)

add(
  'siy-15',
  'The Cells',
  [3, 3],
  ['........', '2.2.2.2.', '2.2.2.2.', '........', '........', '~~~.....', '~~~.....', '........'],
)

add(
  'siy-16',
  'The Scriptorium',
  [3, 2],
  ['......2.', '........', '..-..-..', '........', '........', '........', '........', '........'],
  {
    objects: [
      plaque(
        'scrip-plaque',
        'n',
        2.4,
        2.4,
        'The shelf of the guardians',
        'ΤΑ ΒΙΒΛΙΑ ΤΩΝ ΦΥΛΑΚΩΝ ΑΝΩ',
        "'The books of the guardians, above.' Above what? There's nothing up there but bare wall... Oh! Oh, there is.",
        { reveals: 'scrip-steps' },
      ),
      ghost('scrip-steps', 5, 2, 0, 1, 1, 0.5),
      ghost('scrip-steps', 5, 1, 0, 1, 1, 1),
      ghost('scrip-steps', 5, 0, 0, 1, 1, 1.5),
      ev(
        'siy-ev5',
        6.3,
        0.3,
        2,
        'Historical',
        'A copied page',
        "A monk's copy of something older: a list of hiding places, and beside one, 'on the mountain where Moses saw the land', a note: 'the stair of the guardians, below the waters'.",
      ),
    ],
  },
)

add(
  'siy-17',
  'The Old Chapel',
  [1, 2],
  ['........', '........', '...k....', '........', '........', '===.====', '........', '........'],
  {
    objects: [
      { type: 'gate', id: 'chapel-gate', x: 3, y: 5, w: 1, d: 1, h: 1.5, plate: 'chapel-plate' },
      { type: 'plate', id: 'chapel-plate', x: 6, y: 2, w: 1, d: 1 },
    ],
    firstVisit: [
      'Samir',
      "A gate and a plate again, but nobody on the far side to work a lever. That crate's heavy enough, though.",
    ],
  },
)

add(
  'siy-18',
  'The Tombs',
  [1, 3],
  ['........', '........', '--------', '--------', 'xxxxxxxx', '........', '........', '........'],
  {
    doors: { w: 6 },
    objects: [
      stele(
        'tomb-stele',
        5,
        0.3,
        'The third row',
        'Η ΤΡΙΤΗ ΣΕΙΡΑ ΚΕΝΗ',
        "'The third row is empty.' Graves with nobody in them. I wouldn't trust the third row of slabs, Samir.",
      ),
    ],
  },
)

add(
  'siy-19',
  'The Ossuary',
  [0, 3],
  ['11.....1', '........', '..  ....', '........', '....  ..', '........', '........', '1......1'],
  {
    dark: true,
    objects: [
      ev(
        'siy-ev6',
        6.3,
        5.3,
        0,
        'Physical',
        'A walled-up niche',
        'Skulls stacked in the niches, as the monks kept their dead. One niche was walled up, a sword cut into the plaster. Inside: nothing but a scrap of blue-dyed cloth.',
      ),
    ],
  },
)

add(
  'siy-20',
  'The Crypt Stair',
  [0, 2],
  ['22222222', '22222222', '......1.', '........', '........', '........', '........', '........'],
  {
    doors: { n: [3, 2] },
    objects: [{ type: 'rope', id: 'crypt-rope', x: 2.3, y: 2, z: 0, h: 2, ledge: 'n' }],
  },
)

export const SIYAGHA = link(
  R.map((r) => ({ ...r, wing: 'siyagha' })),
  [
    ['siy-1', 'siy-2'],
    ['siy-2', 'siy-3'],
    ['siy-3', 'siy-4'],
    ['siy-4', 'siy-5'],
    ['siy-5', 'siy-21'],
    ['siy-21', 'siy-22'],
    ['siy-4', 'siy-6'],
    ['siy-4', 'siy-7'],
    ['siy-6', 'siy-8'],
    ['siy-6', 'siy-9'],
    ['siy-7', 'siy-10'],
    ['siy-5', 'siy-10'],
    ['siy-7', 'siy-11'],
    ['siy-11', 'siy-12'],
    ['siy-12', 'siy-13'],
    ['siy-13', 'siy-14'],
    ['siy-2', 'siy-15'],
    ['siy-15', 'siy-16'],
    ['siy-16', 'siy-12'],
    ['siy-3', 'siy-17'],
    ['siy-17', 'siy-18'],
    ['siy-18', 'siy-19'],
    ['siy-19', 'siy-20'],
    ['siy-20', 'siy-9'],
  ],
)
