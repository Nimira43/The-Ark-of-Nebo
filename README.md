# The Ark of Nebo: vertical slice, part 1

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
| E | Read an inscription (Elias only) |
| C | Leg-up: Elias climbs onto Samir's shoulders, or climbs down |
| N | Notebook |
| R | Restart the room |
| M | Spectrum colour mode on / off |
| Enter or X | Skip a message |
| H | Help |

## What part 1 contains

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

## Project layout

```
src/
  main.js        boot
  game.js        game state, update loop, abilities, rooms, death and reset
  physics.js     AABB collision, step-up, pushing, riders, gravity
  room.js        room loading, static collision (floor, walls, doors), snapshots
  rooms.js       the room data for the slice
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

Object types: `block`, `pushable`, `ghost` (with a `group`), `stele` and `plaque` (with `text`, `gloss`, `readZ` and optional `reveals`), `evidence`, `fragile`, `trap`.

## Next (part 2, from the Story Bible's production plan)

- The rest of the 'Uyun Musa wing: sluices, water routing and the flash-flood room
- Rook's patrolling crews
- Rope and Lower, and Hold and Pass cooperation
- Survey Kit mapping and the mosaic-style map
- Saving to localStorage
- A simple in-browser room editor
