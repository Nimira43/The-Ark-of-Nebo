# The Ark of Nebo

An isometric exploration and puzzle adventure in the spirit of *Head Over Heels*.
Settings include Jerusalem, the Dead Sea, Madaba and Mount Nebo, 1888. Vanilla JavaScript, Canvas 2D and Vite. No engine, no dependencies at runtime.

## Run it

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Controls

| Key | Action |
|---|---|
| Arrows / WASD | Move (screen directions; press two together to walk along a wall) |
| Space | Jump |
| Tab or Q | Switch between Samir and Elias |
| E | Use whatever is nearest: read (Elias), turn a wheel or tie a rope (Samir), pull a lever (either), or survey the room (Samir, away from anything else) |
| E at a book lift, grille or well | Send what you're carrying to the other man, or take out what he sent |
| Up at a rope | Climb it. Down to descend, Space to let go |
| C | Leg-up: Elias climbs onto Samir's shoulders, or climbs down |
| N | Notebook |
| M | Mosaic map |
| R | Restart the room |
| K | Spectrum colour mode on / off |
| V / B | Music on / off · sound effects on / off (remembered) |
| Enter or X | Skip a message |
| H | Help |
| O | Options: rebind keys |
| Gamepad | D-pad or stick, A jump, X use, Y switch, B leg-up, LB map, RB notebook |

## Chapter 1: Jerusalem

A new game now starts here, in spring 1888, with a chapter card. **25 rooms and 6 fragments.** Elias and Samir are apart for the whole chapter:

| Who | Rooms | Areas |
|---|---|---|
| Elias, above ground | 12 | The PEF office, the archive wing, a synagogue library and its genizah, the Mendel house and collection |
| Samir, below ground | 12 | Warren's shaft and gallery, the old cellar, the dark and plastered cisterns, the conduit, the well bottom, the rooms below the woodshed, the old drain |
| Both | 1 | The Great Cistern, where the chapter ends |

New systems:

- **Separated play.** Tab still switches between them, wherever they are. Elias's rooms map themselves (from the Ordnance Survey of Jerusalem); Samir surveys his own as usual.
- **Carrying.** Walk into a small object to pick it up. Each man carries one thing at a time; the HUD shows what.
- **Exchange points.** A book lift (reading room ↔ old cellar), a grille (synagogue courtyard ↔ under the grille) and a well (Mendel house ↔ well bottom). E at one sends what you carry to its twin, or takes out what's waiting there.
- **Keys** open locked doors (with a keyhole) when you walk up to them carrying the key.
- **Samir's lamp.** Once Elias sends him one, Samir lights dark rooms on his own.
- **Rubbings.** Samir can't read, but at some inscriptions E takes a rubbing. Send it to Elias and he reads it the moment he takes it out.
- **Doors that open when you understand something:** an insight in the notebook opens them.
- **Chapter cards and the chapter end.** When both men reach the Great Cistern, Chapter 1 ends and the game moves on to the Dead Sea (Chapter 2).

The chapter's story: the PEF office has been burgled by one of Crane's men, who fled through Warren's shafts. Samir follows him below while Elias works through the archives. The **Josiah theory** (the Talmud says Josiah hid the Ark under the Temple's woodshed) leads Samir to a real hiding niche: empty, and used by smugglers in Suleiman's day. The Mendel catalogue then gives the first real clue: *The Journey of Jeremiah, with a map*, in a cliff monastery on the road to the Dead Sea.

Three new deductions: the Mishnah's loose stone + Samir's rubbing (reveals steps to the niche); the Talmud page + the empty niche (opens Samir's way on); the Mendel catalogue + Ashdown's index card (opens Elias's way down to the Great Cistern).

Saves from before Chapter 1 carry on where they were, on Mount Nebo. To play Jerusalem, press **N** on the title screen for a new game.

## Chapter 2: The Dead Sea

**30 rooms and 9 fragments**, still apart. Pressing **2** on the title screen starts here directly (as do **1** for Jerusalem, **3** for Madaba and **4** for Mount Nebo).

| Who | Rooms | Areas |
|---|---|---|
| Elias, the cliff monastery | 12 | The gate and guest house, the courtyard, church, cells, refectory, bell tower, scriptorium, the library, the cliff terrace and a hermit's cave |
| Samir, the shore and the wadis | 18 | The shore and salt flats, his camp, the wadi below the monastery, the caves (with the jars), Ashdown's cache, the Nabataean shrine and high place, Crane's camp, spring and trench, and the flash flood |

- **Exchange points:** the monks' **cliff basket** (Cliff Terrace and Below the Monastery) and **Yusuf**, a boy who runs things between the Monastery Gate and Crane's Camp.
- **Brother Theodoros** won't open the library until Elias shows he understands what he reads: Samir's rubbing of the golden sword at the Nabataean shrine matches the mark on Theodoros's icon of Jeremiah (2 Maccabees 15).
- **The bronze-tablet red herring.** Crane dug at a spring he picked from the *Treatise of the Vessels* (printed 1648; Jellinek's edition 1876). Samir's rubbing of the blocked gate shows it was built under Justinian, a thousand years after Jeremiah.
- **The revelation:** 2 Maccabees (Jewish), Eusebius's *Onomasticon* (Christian) and a Nabataean altar carved NBW (Nebo) all point to one mountain.
- **Two flash floods** at the end. When Samir is clear of the water and Elias has put the three traditions together, the chapter ends and the game moves on to Madaba. Samir loses his lamp in the flood.

Four new deductions: icon + sword rubbing (opens the library); gate inscription + Crane's list (lets Samir leave the trench); Onomasticon + Maccabees; and that insight + the NBW rubbing (ends the chapter).

## Chapter 3: The Madaba Plateau

**20 rooms and 6 fragments.** Press **3** on the title screen to start here.

| Who | Rooms | Areas |
|---|---|---|
| Elias | 10 | Trajan's road, the western watchtower, the road cutting, the town gate, the fallen street, the ruined church, Father Yannis's house, the building site, the lion panel |
| Samir | 10 | The wadi head, the King's Highway, the southern watchtower, the Roman fort, the ruined houses, Crane's agents' camp, the collapsed cistern, the half-buried vault, the foundation trench, under the Nebo gap |
| Both | 1 | The mosaic floor: the reunion (counted with Elias's rooms) |

New systems:

- **Watchtowers.** Climb to the top and press E at the survey cairn: a whole stretch of road goes on the map at once, even rooms you haven't reached. Elias can do it too.
- **The compass.** On the building site, E turns a compass rose in the floor. Only with east at the top (towards the altar, as on the real Madaba map) do the mosaic's rivers and roads make sense. That opens the next panel and shows Samir a way up the foundation trench.
- **The scrambled lion.** E at the lion panel opens a tile puzzle: pick out the seven tesserae that were put in later (the real lion was defaced in the 8th century). Restored, he looks east, towards Nebo.
- **The Nebo piece.** Crane's agents lifted it. Samir takes it back (after sending the foreman's key to Elias by Yusuf) and puts it back in the floor.
- **The reunion.** When both men stand on the mosaic floor, the chapter ends, to its own music with both instruments playing together, and Mount Nebo begins.

## Part 1: the Pilgrims' Road

Six rooms of the Mount Nebo hub, five evidence fragments, and these systems:

- **Engine:** isometric projection, topological depth sorting, flip-screen rooms with doors on all four sides (including raised doors), per-room state that persists when you leave.
- **Two characters** with different bodies: Samir jumps about 1.4 tiles high and 2.3 across, pushes crates, and is too heavy for rotten floors; Elias jumps barely half a tile, reads, carries the lantern and is light-footed.
- **Switching:** the inactive character stays exactly where you left them, in any room.
- **Leg-up:** Elias rides on Samir's shoulders to read high inscriptions. No jumping, and the pair won't fit through doorways.
- **Knowledge gates:**
  - *Revealed*: reading an inscription makes hidden geometry appear. A faint glint gives it away to a sharp eye.
  - *Understood*: a clue read in one room ("the third stone lies") is what saves you in another.
- **Hazards:** pits, rotten floors, a false stepping stone. Death resets the room to how it was when you entered, but knowledge is never lost: revealed geometry and evidence stay.
- **Dark rooms:** only Elias's lantern lights the way.
- **Notebook and evidence:** clues and fragments are written up as you find them.

### The rooms

| Room | Shows off |
|---|---|
| The Pilgrims' Road | Movement, switching, reading, Samir-only jumps |
| Ashdown's Camp | A Revealed gate: a bridge only Elias can call up |
| The Fallen Lintel | Leg-up to read a high plaque; a hidden stair for Samir |
| The Cistern Stair | Crate pushing (Heavy and Light), rotten floor only Elias can cross, a raised door |
| The Dark Aqueduct | The lantern; finding the crossing in the dark; the Understood clue |
| The Hidden Basin | The Understood gate: Samir must jump the false third stone |

## Part 2: 'Uyun Musa, the Springs of Moses

Five more rooms and three more fragments, reached through the west door of the Cistern Stair.

- **Water:** every room has a water level. Wading slows you down; if the water is over your head, a breath meter appears and you have about two seconds.
- **Sluice wheels:** only Samir has the strength to turn them, and they change the water in other rooms. The wrong wheel floods the room you're in, then drains.
- **Floating rafts:** they rise with the water and carry anyone standing on them.
- **The flood:** entering the Flood Channel starts a rumble, then the water rises. Get up high. It drains again once everyone has left.
- **Rook's men:** they patrol Crane's dig on a fixed route. If one catches you, you're marched back to the door you came in by. No fighting.
- **Survey Kit:** Samir presses E, away from inscriptions and wheels, and keeps still to survey a room.
- **Mosaic map (M):** surveyed rooms are laid in tesserae; rooms you've only passed through are dashed outlines.
- **Shortcut:** the sealed door in the Spring opens from that side only, then links back to the Pilgrims' Road both ways.
- **Saving:** automatic, to the browser's local storage. The title screen offers Continue or a new game (N).

| Room | Shows off |
|---|---|
| Crane's Dig | Rook's patrol; timing a grab for the evidence |
| The Sluice Gallery | Two wheels, one clue ("the sword gives water") |
| The Cistern Hall | A raft that rises with the water up to a high door |
| The Flood Channel | The flash flood: a race up the steps, with a detour for evidence |
| 'Uyun Musa: the Spring | The monks' spring from the pilgrim's diary; the one-way shortcut home |

## Part 3: rope, gates and the room editor

Two more rooms and two more fragments, through the east door of the Spring. Ten fragments in all.

- **Rope and Lower:** Samir climbs to a ledge and ties a rope to an iron ring (E). Anyone can then climb it: walk into it and hold Up.
- **Hold and Pass:** a heavy pressure plate lifts a portcullis while Samir stands on it. Elias is too light to hold it, but he can slip through and pull the lever on the far side to lock the gate open. The gate never drops on anyone standing under it.

| Room | Shows off |
|---|---|
| The Well Shaft | Samir climbs, ties the rope; Elias climbs up after him |
| The Guardians' Gate | "One holds, the other passes through" |

### The room editor

Run `npm run dev` and open `/editor.html` (usually http://localhost:5173/editor.html).

- Pick a room from the list, or make a new one. Change its size, palette, darkness, water level and map position under **Room**.
- Choose a tool and click in the room. Blocks stack on top of whatever you click. Right-click deletes. With **Select**, the arrow keys move the selection (Shift for half a tile), Q and A raise or lower it, and Delete removes it.
- Fine-tune any object by editing its JSON under **Selected object** (texts, ids, which plate a gate listens to, a wheel's action, a patrol's path and so on).
- Edit the doors under **Exits**.
- **Samir start** and **Elias start** set where they appear when you playtest.
- **Playtest this room** opens the game in a new tab, starting in that room, with saving switched off.
- Edits are kept in the browser. To make a room part of the game, copy its **Room JSON** into the `ROOMS` list in `src/rooms.js` (replacing the old version if it's an existing room).

## Mount Nebo and the Hidden Sanctuary (Chapters 4 and 5)

The whole mountain is built: **110 rooms and 37 fragments**, in six areas. With Jerusalem, the Dead Sea and Madaba the whole game is built: **185 rooms and 58 fragments**.

| Wing | Rooms | Fragments | Character |
|---|---|---|---|
| The Pilgrims' Road (hub) | 10 | 5 | Crossroads to every wing, and the Court of the Seal |
| 'Uyun Musa, the Springs of Moses | 22 | 10 | Water, sluices, rafts, two floods, Rook's pump |
| Siyagha, the buried basilica | 22 | 6 | Inscriptions, leg-ups, dark chapels, the hidden memorial |
| Mukhayyat, the ruined town | 18 | 5 | Crane's camp and patrols, dynamite, the empty tomb |
| Pisgah, the cliffs and caves | 18 | 7 | Gaps only Samir can jump, ropes, caves, the viewpoint |
| The Hidden Sanctuary | 20 | 4 | Silent halls, passages that can't be mapped, Ashdown's note, the vault |

New systems:

- **Notebook deductions.** In the notebook (N), choose an entry with Up/Down and press Enter, then choose a second one and press Enter again. If they belong together, Elias works something out: an **Insight**. Four insights open the way at key points (the apse, the summit, the empty tomb and the Sanctuary's chasm). Inscriptions that need one say so when Elias reads them.
- **Sealed doors** show how many fragments they ask for. The Court of the Seal opens at **36**, the vault at **44** (of 58). The recommended route reaches the court with exactly 36; there are 54 to find before it.
- **Room events:** Crane's dynamite reshapes the Blast Site, Crane himself turns up at the empty tomb and again in the Sanctuary.
- **Unmappable rooms:** in the Sanctuary's turning passages the Survey Kit won't work.
- **The ending,** with the extended version for players who find every fragment.
- **The map** now shows one wing at a time: whichever you're standing in.

Run `npm run verify` after editing rooms: it checks every door matches up, and that every room, fragment and carried object can be reached when played forwards, from the start of Chapters 1 to 3 (each man in his own rooms) and from the start of Mount Nebo (add `-- -v` for a room-by-room report).

Room data lives in `src/rooms.js` (the first 13 rooms) and `src/rooms/*.js` (one file per wing). Newer rooms are written as character grids (see `src/layout.js` for the key) and placed on the wing's map; doors between neighbouring rooms are added automatically (`src/rooms/kit.js`). Deductions are in `src/rooms/deductions.js`.

## Sound and music

Everything is synthesised in the browser with Web Audio (`src/audio.js`); there are no sound files. Sound starts with your first key press, because browsers don't allow it before then.

- **Music** is in a Hijaz-style mode built around a four-note **Ark motif**, which opens every wing's theme and returns every so often. Each wing has its own root, pace and colour: a lighter, busier theme for Elias's Jerusalem and a slow, dripping one for Samir's cisterns, a steady hub, rippling water for the Springs, a slow choir-like pad for Siyagha, a frame drum for Crane's Mukhayyat, wide-open phrases for Pisgah, and near-silence in the Sanctuary. Dark rooms are quieter and lower. The melody changes instrument when you switch character: a plucked **oud** for Elias, a breathy **ney** flute for Samir. The ending plays both together.
- **Sound effects** for jumps and landings, footsteps (and wading), reading, hidden geometry appearing, evidence (the motif again), insights, wheels and rushing water, the flood's rumble and rising water, dynamite, Rook's men whistling, being caught, gates, levers, plates, ropes, surveying, crumbling floors and sealed doors opening.

## Project layout

```
src/
  main.js        boot (and playtest mode)
  editor.js      the room editor (editor.html)
  game.js        game state, update loop, abilities, rooms, death and reset
  physics.js     AABB collision, step-up, pushing, riders, gravity
  room.js        room loading, static collision (floor, walls, doors), snapshots
  rooms.js       the first 13 rooms, and the full room list (wings in rooms/)
  save.js        saving and loading (localStorage)
  audio.js       synthesised sound effects and music
  entities.js    object types and which are solid
  character.js   Samir and Elias: sizes, speeds, jump heights, abilities
  render.js      walls, floor, depth-sorted objects, darkness, Spectrum mode
  sort.js        topological depth sort
  sprites.js     the two characters, drawn from shapes
  hud.js         HUD, messages, title, help and notebook screens
  iso.js         projection
  palette.js     room palettes and materials
  config.js      constants
```

## Making rooms

Rooms live in `src/rooms.js`. Each has a size (`w` by `d` tiles), a palette, exits and objects.
World axes: x runs down-right on screen, y runs down-left, z is up. The back walls are the `n` (y = 0) and `w` (x = 0) edges.
A door's `at` is the tile index along its wall and `z` the height of its threshold. Every door needs a matching door, on the opposite side, in the room it leads to.

The quickest way to make rooms is the editor (above). By hand:

Object types: `tower` (`surveys`: room ids), `dial` (`state`, `solution`, `lines`), `panel` (`art`, `wrong`), `socket` (`accepts`), `hatch` (`style` lift, grille, well, basket or messenger, and the `pair` id of its twin), `item` (with an `item`: `kind` key, lamp or rubbing, a `name`, and for keys the door `opens`), `block`, `pushable` (add `fixed` to stop it being pushed, `floats` to make it a raft), `ghost` (with a `group`), `stele` and `plaque` (with `text`, `gloss`, `readZ` and optional `reveals`), `evidence`, `fragile`, `trap`, `wheel` (with an `action`: the room, water level and rate it sets, and `drain` seconds for a wrong wheel), `patrol` (with a `path` of waypoints and a `speed`), `rope` (hangs from `z + h` down to `z`; `ledge` is the side the ledge is on), `plate` (`heavy: false` lets Elias work it too), `gate` (with the `plate` id that lifts it) and `lever` (with the `gate` id it locks open).

Room options: `water` (starting level), `flood` (`delay`, `to`, `rate`), `dark`, `map` (position on the mosaic map), `only` (the one man whose room it is), `autoMap`, `chapterEnd` (with `endWho` and `endFlag`). A crate can have `verifyAt` (where the puzzle wants it pushed, for `npm run verify`). Exits can be `locked` (shut from this side until someone comes through from the other), `key` (opened by carrying that key to it), `flag` (opened by an insight) or `needs` (a number of fragments). Steles can be `rubbing: true`.

## Polish

- **Credits** roll after the ending.
- **The notebook** is grouped by chapter; Left and Right jump between chapters.
- **Options (O)** on the title and in play: give any action an extra key of your own (saved; the original keys still work). Backspace clears it, and there's a row to reset them all.
- **Gamepad:** d-pad or left stick to move, A jump, X use, Y switch, B leg-up, LB map, RB notebook, Back = Esc, Start = Enter.
- **Chapter select** (1 to 4 on the title) credits the fragments from the earlier chapters, so the sealed doors still open. Old saves from before Chapters 1 to 3 are credited the same way when they load.
- **Spectrum mode (K)** checked in every palette.

## Status

Complete: five chapters, 185 rooms, 58 fragments.
