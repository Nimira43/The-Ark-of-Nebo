// Notebook deductions: two entries that, picked together in the notebook, make an insight.
// `a` and `b` are the ids of clues (inscriptions) or evidence. `reveals` shows hidden geometry
// anywhere on the mountain; otherwise the insight is a flag that an inscription `requires`.

export const DEDUCTIONS = [
  // Chapter 2: The Dead Sea
  {
    id: 'insight-sword',
    a: 'ds-icon',
    b: 'ds-sword',
    title: "The golden sword is the guardians' mark",
    text: "Theodoros's icon shows Jeremiah giving Judas Maccabeus a golden sword, its hilt marked with a blade over a crescent. Samir found the same mark carved and gilded at a Nabataean shrine on the shore. Whoever guarded the hiding place used Jeremiah's sword as their sign.",
    say: "The same mark! A sword over a crescent, on Theodoros's icon and on a Nabataean shrine. It's the sign of the guardians: whoever kept Jeremiah's secret signed their work with his golden sword.",
  },
  {
    id: 'insight-list',
    a: 'ds-gatestone',
    b: 'ds-ev7',
    title: "Crane's list is wrong about this spring",
    text: "Crane picked the spring from the Treatise of the Vessels, a list first printed in 1648. But the blocked gate he dug at was built in Justinian's day, a thousand years after Jeremiah, for the monks' water. It was never a hiding place. The bronze-tablet theory fails.",
    say: "Justinian's water-gate! Crane has been digging up a Byzantine plumbing job. His list can't be right about this spring. Yusuf, run and tell Samir he can leave that trench.",
  },
  {
    id: 'insight-traditions',
    a: 'ds-onomasticon',
    b: 'ds-maccabees',
    title: 'The Jews and the Christians both point to Nebo',
    text: '2 Maccabees, Jewish scripture in Greek, says Jeremiah took the Ark to the mountain where Moses went up. Eusebius, a Christian bishop, says that mountain, Nebo, was still pointed out six miles west of Heshbon. Two traditions, one mountain.',
    say: "Maccabees says the mountain of Moses; Eusebius says it's Nebo, and people could still show you where. Two traditions agree. If only there were a third...",
  },
  {
    id: 'insight-nebo',
    a: 'insight-traditions',
    b: 'ds-nbw',
    title: 'Three traditions point to Mount Nebo',
    text: "The Jews' Maccabees, the Christians' Eusebius, and now the Nabataeans' altar, cut with NBW and facing straight across the sea. Three peoples who never read each other's books, all pointing at one mountain. Ashdown went to Nebo. So must we.",
    say: 'NBW: Nebo, on a Nabataean altar facing across the sea! Jewish, Christian and Nabataean, three traditions, one mountain. It has to be Nebo. Samir, where are you?',
  },
  // Chapter 1: Jerusalem
  {
    id: 'insight-woodshed',
    a: 'jer-shekalim',
    b: 'jer-wood-stele',
    title: 'Samir is under the Chamber of the Wood',
    text: "The Mishnah says a priest saw a paving stone unlike the others in the Chamber of the Wood, and died before he could tell. Samir's rubbing comes from a lintel marked 'the Chamber of the Wood'. If there's a hiding place, it's right above his head.",
    say: "The loose stone! Samir's lintel is the Chamber of the Wood itself. If Josiah hid the Ark anywhere, it's right there, above him. Samir, look up!",
    reveals: 'niche-steps',
  },
  {
    id: 'insight-josiah',
    a: 'jer-yoma',
    b: 'jer-ev6',
    title: "Josiah's hiding place was empty",
    text: "The Talmud says Josiah hid the Ark under the woodshed, and the niche is there. But it held smugglers' goods in Suleiman's day, and nothing else. Whatever happened to the Ark, it isn't under the Temple. The first theory fails.",
    say: "So the niche is real, and it's empty, and was used by smugglers three centuries ago. Josiah's Ark isn't under the Temple. One theory down. Samir, come on out of there.",
  },
  {
    id: 'insight-journey',
    a: 'jer-catalogue',
    b: 'jer-ev1',
    title: 'The Journey of Jeremiah was real enough to catalogue',
    text: "Ashdown's card says 'Journey of J.: Greek... ask at Mendel's'. The Mendel catalogue lists 'The Journey of Jeremiah, with a map', in a cliff monastery above the Kidron, in 1724. Forgery or not, a copy existed, and the trail runs east.",
    say: "The Journey of Jeremiah, with a map! It was real enough for a monk to catalogue. That's what Ashdown came for. Leah, is there a way down to the cisterns from here?",
  },
  {
    id: 'insight-memorial',
    a: 'apse-plaque',
    b: 'ev1',
    title: 'The monks guarded a memorial, not a grave',
    text: "The pilgrim's monks showed her where Moses 'was laid', but Deuteronomy says no one knows the place. The apse was a memorial built over something else, reached by steps you'd only look for if you knew the story was a cover.",
    say: 'The monks never claimed to have Moses! They kept a memorial... over something. Samir, the apse: look again at the apse!',
    reveals: 'siy-steps',
  },
  {
    id: 'insight-stones',
    a: 'lookout-view',
    b: 'pis-ev5',
    title: 'The notch points at Gilgal',
    text: "The parapet names Galgala, and on Pisgah someone cut a sighting notch aimed at Joshua's twelve stones. The carving on the summit means: line up the notch on the stones, and you will see the way down.",
    say: 'Galgala is Gilgal, and the twelve stones are the mark! The summit carving will make sense now.',
  },
  {
    id: 'insight-tomb',
    a: 'muk-tomb-stele',
    b: 'ev5',
    title: 'The empty tomb is a decoy',
    text: "'No one knows the grave,' says the tomb, quoting Deuteronomy. It was built to be found by robbers, and to make them stop looking. The way on is behind it.",
    say: "The tomb quotes Deuteronomy at us! It's a decoy, Samir, built to be robbed. The real way is behind it.",
    reveals: 'tomb-way',
  },
  {
    id: 'insight-jeremiah',
    a: 'hub-ev2',
    b: 'reliq-stele',
    title: 'Jeremiah sealed it',
    text: "2 Maccabees says the prophet carried the ark to the mountain and sealed the cave. In the reliquary under Siyagha, his name is cut into the rock. Whatever was sealed below the mountain, it was Jeremiah's hand.",
    say: 'The book says the prophet sealed the cave, and his name is cut into the rock under the church. It was Jeremiah, Samir. It was Jeremiah.',
  },
]
