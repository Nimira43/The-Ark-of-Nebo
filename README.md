# The Ark of Nebo

## by Nick Rabone

An isometric exploration and puzzle adventure in the spirit of *Head Over Heels*.
Mount Nebo, 1888. Vanilla JavaScript, Canvas 2D and Vite. No engine, no dependencies at runtime.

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
| Up at a rope | Climb it. Down to descend, Space to let go |
| C | Leg-up: Elias climbs onto Samir's shoulders, or climbs down |
| N | Notebook |
| M | Mosaic map |
| R | Restart the room |
| K | Spectrum colour mode on / off |
| V / B | Music on / off · sound effects on / off (remembered) |
| Enter or X | Skip a message |
| H | Help |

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

The whole mountain is now built: **110 rooms and 37 fragments**, in six areas.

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
- **Sealed doors** show how many fragments they ask for. The Court of the Seal opens at **20**, the vault at **26** (of 37).
- **Room events:** Crane's dynamite reshapes the Blast Site, Crane himself turns up at the empty tomb and again in the Sanctuary.
- **Unmappable rooms:** in the Sanctuary's turning passages the Survey Kit won't work.
- **The ending,** with the extended version for players who find every fragment.
- **The map** now shows one wing at a time: whichever you're standing in.

Run `npm run verify` after editing rooms: it checks every door matches up, and that every room and fragment can be reached by Samir or Elias when played forwards (add `-- -v` for a room-by-room report).

Room data lives in `src/rooms.js` (the first 13 rooms) and `src/rooms/*.js` (one file per wing). Newer rooms are written as character grids (see `src/layout.js` for the key) and placed on the wing's map; doors between neighbouring rooms are added automatically (`src/rooms/kit.js`). Deductions are in `src/rooms/deductions.js`.

## Sound and music

Everything is synthesised in the browser with Web Audio (`src/audio.js`); there are no sound files. Sound starts with your first key press, because browsers don't allow it before then.

- **Music** is in a Hijaz-style mode built around a four-note **Ark motif**, which opens every wing's theme and returns every so often. Each wing has its own root, pace and colour: a steady hub, rippling water for the Springs, a slow choir-like pad for Siyagha, a frame drum for Crane's Mukhayyat, wide-open phrases for Pisgah, and near-silence in the Sanctuary. Dark rooms are quieter and lower. The melody changes instrument when you switch character: a plucked **oud** for Elias, a breathy **ney** flute for Samir. The ending plays both together.
- **Sound effects** for jumps and landings, footsteps (and wading), reading, hidden geometry appearing, evidence (the motif again), insights, wheels and rushing water, the flood's rumble and rising water, dynamite, Rook's men whistling, being caught, gates, levers, plates, ropes, surveying, crumbling floors and sealed doors opening.

## Project layout

```
src/
  main.js        boot (and playtest mode)
  editor.js      the room editor (editor.html)
  game.js        game state, update loop, abilities, rooms, death and reset
  physics.js     AABB collision, step-up, pushing, riders, gravity
  room.js        room loading, static collision (floor, walls, doors), snapshots
  rooms.js       the room data for the slice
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

Object types: `block`, `pushable` (add `fixed` to stop it being pushed, `floats` to make it a raft), `ghost` (with a `group`), `stele` and `plaque` (with `text`, `gloss`, `readZ` and optional `reveals`), `evidence`, `fragile`, `trap`, `wheel` (with an `action`: the room, water level and rate it sets, and `drain` seconds for a wrong wheel), `patrol` (with a `path` of waypoints and a `speed`), `rope` (hangs from `z + h` down to `z`; `ledge` is the side the ledge is on), `plate` (`heavy: false` lets Elias work it too), `gate` (with the `plate` id that lifts it) and `lever` (with the `gate` id it locks open).

Room options: `water` (starting level), `flood` (`delay`, `to`, `rate`), `dark`, `map` (position on the mosaic map). Exits can be `locked`: shut from this side until someone comes through from the other.

## Next

- Chapters 1 to 3: Jerusalem, the Dead Sea and Madaba, with Elias and Samir apart (the fragment counts on the sealed doors will rise to the Story Bible's 24 and 30 once those chapters add their fragments)
