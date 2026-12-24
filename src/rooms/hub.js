// The Pilgrims' Road: the hub of Mount Nebo. Doors lead off to all four wings and,
// once enough evidence has been found, down to the Hidden Sanctuary.
import { room, link, door, stele, ev } from './kit.js'

const terrace = room(
  'terrace',
  "The Pilgrims' Terrace",
  [3, 2],
  ['........', '.C....C.', '........', '...  ...', '...  ...', '........', '.-....-.', '........'],
  {
    doors: { n: 4 },
    firstVisit: [
      'Elias',
      'A crossroads for pilgrims. The old church lies west, ruins east, and those steps climb towards the summit.',
    ],
    objects: [
      stele(
        'terrace-sign',
        5,
        1.2,
        'A pilgrims\u2019 signpost',
        '\u2190 ΜΝΗΜΑ ΜΩΥΣΕΩΣ · ΠΗΓΑΙ \u2192',
        "'The Memorial of Moses' to the west, 'the springs' to the east. A signpost, fifteen hundred years old.",
      ),
    ],
  },
)
door(terrace, 's', 1, 'lintel')

const steps = room(
  'steps',
  'The Broken Steps',
  [3, 1],
  ['......', '.====.', '.=  ==', '.=  ==', '.1111.', '.----.', '......', '......'],
  {
    objects: [
      ev(
        'hub-ev1',
        4.3,
        2.3,
        1.5,
        'Physical',
        "A pilgrim's graffito",
        "Scratched into a step: a little cross, a boat, and the words 'Lord, remember...'. People have climbed these steps hoping for something for fifteen hundred years.",
      ),
    ],
  },
)

const court = room(
  'court',
  'The Court of the Seal',
  [3, 0],
  ['.C....C.', '........', '..-..-..', '........', '..-..-..', '........', '.C....C.', '........'],
  {
    firstVisit: ['Samir', 'A door with no handle and no lock. Ashdown wrote about a door with no handle.'],
    objects: [
      stele(
        'court-seal',
        3.5,
        1.3,
        'The door that opens to those who know',
        'Η ΘΥΡΑ ΑΝΟΙΓΕΤΑΙ ΤΟΙΣ ΓΙΝΩΣΚΟΥΣΙΝ',
        "'The door opens to those who know.' And swords carved all round the frame, with a number. Pieces of the truth, I'd guess: that many before it lets anyone through.",
      ),
    ],
  },
)
door(court, 'n', 4, 'san-1', 0, { needs: 36 })

const lookout = room(
  'lookout',
  'The Lookout',
  [4, 0],
  ['C.......', '........', '........', '.--..--.', '........', '........'],
  {
    firstVisit: ['Elias', 'Good heavens. You can see the whole of the Jordan valley from here.'],
    objects: [
      stele(
        'lookout-view',
        3.5,
        1.2,
        'Names on the parapet',
        'ΙΕΡΙΧΩ · ΙΟΡΔΑΝΗΣ · ΓΑΛΓΑΛΑ',
        'Jericho, the Jordan, Galgala. Galgala is Gilgal, where Joshua set up twelve stones from the riverbed. Someone carved this so pilgrims could find them from up here.',
      ),
    ],
  },
)
door(lookout, 'n', 5, 'pis-1')

const shrine = room(
  'shrine',
  'The Wayside Shrine',
  [4, 1],
  ['......', '.-..-.', '......', '.-11..', '......', '......'],
  {
    objects: [
      ev(
        'hub-ev2',
        2.3,
        3.3,
        1,
        'Testimonial',
        '2 Maccabees 2:4\u20138',
        'Copied on a card in the shrine, in an English hand: the prophet, warned by God, had the tent and the ark follow him to the mountain Moses climbed. There he found a cave, carried them in and sealed the entrance. Some who followed tried to mark the way, and could not find it.',
      ),
    ],
  },
)

const porch = room(
  'porch',
  "The Monks' Porch",
  [2, 2],
  ['..C..C..', '........', '.------.', '........', '........', '.------.', '........', '..C..C..'],
)
door(porch, 'w', 3, 'siy-1')

const yard = room(
  'yard',
  'The Cistern Yard',
  [4, 2],
  ['........', '........', '..    ..', '..    ..', '........', '.k......', '........', '........'],
  { doors: { n: 4 } },
)
door(yard, 'e', 3, 'muk-1')
door(yard, 'n', 6, 'musa-12')

export const HUB = link(
  [terrace, steps, court, lookout, shrine, porch, yard].map((r) => ({ ...r, wing: 'hub' })),
  [
    ['terrace', 'steps'],
    ['steps', 'court'],
    ['court', 'lookout'],
    ['lookout', 'shrine'],
    ['terrace', 'porch'],
    ['terrace', 'yard'],
  ],
)
