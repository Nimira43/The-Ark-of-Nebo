// The Hidden Sanctuary: silent, ancient, untouched. Behind the Court of the Seal, down
// through the guardians' halls and passages that refuse to be mapped, to Ashdown's note,
// Crane's arrival and the vault. 20 rooms, 4 fragments.
import { room, link, door, stele, ev, patrol } from './kit.js'

const R = []
const add = (id, name, map, grid, opts = {}) => {
  const r = room(id, name, map, grid, { palette: 'moon', ...opts })
  R.push(r)
  return r
}

const first = add(
  'san-1',
  'The Sealed Stair',
  [0, 0],
  ['C......C', '........', '........', '........', '........', 'C......C'],
  {
    firstVisit: ['Elias', 'Steps going down into the mountain. Listen to that, Samir. Nothing at all.'],
  },
)
door(first, 's', 3, 'court')

add('san-2', 'The Long Descent', [1, 0], ['........', '........', '.-1=2=1.', '........', '........', '........'])

add('san-3', 'The First Seal', [2, 0], ['........', '........', '........', '....-1..', '........', '........'], {
  objects: [
    ev(
      'san-ev1',
      5.3,
      3.3,
      1,
      'Physical',
      'The first seal',
      'A seal of pitch pressed into the rock, cracked with age, marked with a lion. Sealed, as the old story says. And broken open, long ago, by someone who knew to come this way.',
    ),
  ],
})

add('san-4', 'The Narrow Way', [2, -1], ['........', '.  ..  .', '........', '........', '.  ..  .', '........'], {
  dark: true,
})

add('san-5', 'The Crust', [1, -1], ['........', '.~~~~~~.', '........', '........', '.~~~~~~.', '........'])

add(
  'san-6',
  'The Hall of Guardians',
  [0, -1],
  ['.C....C.', '........', '........', '........', '........', '.C....C.'],
  {
    firstVisit: ['Elias', 'Swords. Hundreds of them, carved in the walls. Every guardian who ever kept this place.'],
    objects: [
      stele(
        'san-hall',
        4.5,
        1.2,
        'The guardians\u2019 vow',
        'ΦΥΛΑΞΟΜΕΝ ΕΩΣ ΑΝ ΕΛΘΗ',
        "'We will keep watch until he comes.' Until who comes? They never say.",
      ),
    ],
  },
)

add(
  'san-7',
  "The Guardians' Climb",
  [0, -2],
  ['........', '.....222', '.....222', '.....222', '.....1..', '........'],
  {
    doors: { e: [2, 2] },
    objects: [{ type: 'rope', id: 'san-rope', x: 4.6, y: 2.3, z: 0, h: 2, ledge: 'e' }],
  },
)

add('san-8', 'The Gallery of Swords', [1, -2], ['........', '.=....=.', '........', '........', '.=....=.', '........'])

add('san-9', 'The Chasm', [2, -2], ['...  ...', '...  ...', '...gg...', '...  ...', '...  ...', '...  ...'], {
  ghost: 'san-bridge',
  firstVisit: [
    'Samir',
    'Too wide to jump. Even for me. There must be a way across, or they would not have built the door on the far side.',
  ],
  objects: [
    stele(
      'san-chasm',
      1,
      3.4,
      'Only the one who knows',
      'ΜΟΝΟΣ Ο ΕΙΔΩΣ ΤΙΣ ΕΣΦΡΑΓΙΣΕ ΔΙΕΡΧΕΤΑΙ',
      "'Only the one who knows who sealed it may cross.' Jeremiah. It was Jeremiah who sealed it. And look: the guardians' bridge, rising out of the dark.",
      {
        requires: 'insight-jeremiah',
        notYet:
          "'Only the one who knows who sealed it may cross.' I have a story from a book, but nothing that proves whose hand it was. There was a name cut somewhere in the old church, I'm sure of it...",
        reveals: 'san-bridge',
      },
    ),
  ],
})

add('san-10', 'The Roll of Names', [3, -2], ['........', '........', '.xx.....', '........', '........', '........'], {
  objects: [
    ev(
      'san-ev2',
      1.3,
      0.4,
      0,
      'Testimonial',
      "The guardians' roll",
      'Names cut into the wall two by two, generation after generation, in Hebrew, then Aramaic, then Greek. Every pair the same: one to hold, one to pass.',
    ),
  ],
})

const unmappable = { dark: true, unmappable: true }

add(
  'san-11',
  'The Turning Passage',
  [3, -3],
  ['........', '.  .. ..', '........', '........', '. ..  ..', '........'],
  {
    ...unmappable,
    firstVisit: [
      'Samir',
      "My compass is spinning. And the walls... I'd swear this corridor was turning left a moment ago.",
    ],
  },
)

add(
  'san-12',
  'The Passage That Repeats',
  [2, -3],
  ['........', '..1..1..', '........', '........', '..1..1..', '........'],
  unmappable,
)

add('san-13', 'The Chalk Marks', [1, -3], ['........', '........', '..----..', '........', '........', '........'], {
  ...unmappable,
  objects: [
    ev(
      'san-ev3',
      3.3,
      4.3,
      0,
      'Testimonial',
      'Chalk marks',
      "Samir's chalk marks from a minute ago are gone. But there are older marks here, in another hand, crossed out and made again. Someone else tried to mark this way, and could not find it. Just as the book says.",
    ),
  ],
})

add(
  'san-14',
  'The Last Turn',
  [0, -3],
  ['........', '.-....-.', '........', '........', '.-....-.', '........'],
  unmappable,
)

add('san-15', 'The Antechamber', [0, -4], ['C......C', '........', '........', '........', '........', 'C......C'], {
  palette: 'nebo',
  firstVisit: ['Elias', "Samir. There's a note on the wall. It's in Ashdown's hand."],
  objects: [
    stele(
      'san-ashdown',
      3.5,
      1.2,
      "Ashdown's last note",
      'T.A. 1887',
      "'I have come as far as the seal, and I will not break it. Whoever comes after me: ask yourself what you are looking for, and why. Jeremiah himself said they shall say no more, The ark of the covenant of the LORD: neither shall it come to mind.' (KJV)",
    ),
  ],
})

add('san-16', "Ashdown's Lamp", [1, -4], ['........', '........', '..1.....', '........', '........', '........'], {
  palette: 'nebo',
  objects: [
    ev(
      'san-ev4',
      2.3,
      2.3,
      1,
      'Physical',
      "Ashdown's lamp",
      "Ashdown's own lamp, set down carefully on a ledge and left burning until the oil ran out. He turned back here, and left the light for whoever came next.",
    ),
  ],
})

add('san-17', "Crane's Arrival", [2, -4], ['........', '.r....r.', '........', '........', '.r....r.', '........'], {
  onEnter: {
    shake: 0.8,
    say: [
      [
        'Crane',
        '(echoing from behind) Well, well. The Doctor and his guide. Thank you, gentlemen, for showing me the way.',
      ],
      ['Rook', 'Through here, Mr Crane. They went through here.'],
      ['Samir', 'Quickly, Doctor. Whatever is down there, we reach it first.'],
    ],
  },
})

add('san-18', "Crane's Men", [3, -4], ['........', '........', '........', '........', '........', '........'], {
  objects: [
    patrol(
      'san-rook-1',
      [
        [1.2, 1.2],
        [6.2, 1.2],
      ],
      1.6,
    ),
    patrol(
      'san-rook-2',
      [
        [6.2, 4.0],
        [1.2, 4.0],
      ],
      1.4,
    ),
  ],
})

const vaultDoor = add(
  'san-19',
  'The Vault Door',
  [3, -5],
  ['C......C', '........', '........', '........', '........', 'C......C'],
  {
    palette: 'nebo',
    objects: [
      stele(
        'san-vault-seal',
        4.5,
        1.4,
        'The last seal',
        'ΕΣΦΡΑΓΙΣΜΕΝΟΝ',
        "'Sealed.' The last door, with more swords around it than any other. It wants to know how much we have understood before it lets us in.",
      ),
    ],
  },
)
door(vaultDoor, 'n', 3, 'san-20', 0, { needs: 30 })

const vault = add(
  'san-20',
  'The Vault',
  [3, -6],
  ['........', '........', '...--...', '........', '........', '........'],
  {
    palette: 'nebo',
    ending: true,
  },
)
door(vault, 's', 3, 'san-19')

export const SANCTUARY = link(
  R.map((r) => ({ ...r, wing: 'sanctuary' })),
  [
    ['san-1', 'san-2'],
    ['san-2', 'san-3'],
    ['san-3', 'san-4'],
    ['san-4', 'san-5'],
    ['san-5', 'san-6'],
    ['san-6', 'san-7'],
    ['san-7', 'san-8'],
    ['san-8', 'san-9'],
    ['san-9', 'san-10'],
    ['san-10', 'san-11'],
    ['san-11', 'san-12'],
    ['san-12', 'san-13'],
    ['san-13', 'san-14'],
    ['san-14', 'san-15'],
    ['san-15', 'san-16'],
    ['san-16', 'san-17'],
    ['san-17', 'san-18'],
    ['san-18', 'san-19'],
  ],
)
