// Notebook deductions: two entries that, picked together in the notebook, make an insight.
// `a` and `b` are the ids of clues (inscriptions) or evidence. `reveals` shows hidden geometry
// anywhere on the mountain; otherwise the insight is a flag that an inscription `requires`.

export const DEDUCTIONS = [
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
