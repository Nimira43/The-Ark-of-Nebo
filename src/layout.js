// A compact way to lay out rooms: a grid of characters, one per tile, rows running along y
// (top row is the back wall, y = 0) and columns along x. `expand` turns it into ordinary
// blocks and holes, merging neighbouring tiles of the same height into larger blocks.
//
//   .  floor            -  block 0.5 high    1  block 1.0     =  block 1.5
//   2  block 2.0        +  block 2.5         3  block 3.0     4  block 4.0
//   ' ' or _  hole      ~  rotten floor      x  false tile    g  hidden floor tile (ghost over a hole)
//   C  column           k  crate (pushable)  r  rubble (0.5, crumbling stone)
//
// Hidden floor tiles (g) join the group named by the room's `ghost` field (default 'hidden').

const HEIGHT = { '-': 0.5, 1: 1, '=': 1.5, 2: 2, '+': 2.5, 3: 3, 4: 4, r: 0.5 }

export function expand(def) {
  if (!def.grid) return def
  const rows = def.grid
  const d = rows.length
  const w = Math.max(...rows.map((r) => r.length))
  const at = (x, y) => (rows[y] && rows[y][x] !== undefined ? rows[y][x] : '.')
  const holes = [...(def.holes || [])]
  const objects = []
  const used = new Set()
  const group = def.ghost || 'hidden'
  let crate = 0

  for (let y = 0; y < d; y++) {
    for (let x = 0; x < w; x++) {
      const ch = at(x, y)
      if (ch === ' ' || ch === '_') holes.push([x, y])
      else if (ch === '~') objects.push({ type: 'fragile', x, y, z: -1, w: 1, d: 1, h: 1 })
      else if (ch === 'x') objects.push({ type: 'trap', x, y, z: -1, w: 1, d: 1, h: 1 })
      else if (ch === 'g') {
        holes.push([x, y])
        objects.push({ type: 'ghost', group, x, y, z: -1, w: 1, d: 1, h: 1 })
      } else if (ch === 'C') {
        objects.push({ type: 'block', material: 'column', x: x + 0.1, y: y + 0.1, z: 0, w: 0.8, d: 0.8, h: 2.8 })
      } else if (ch === 'k') {
        objects.push({ type: 'pushable', id: `${def.id}-crate-${++crate}`, x, y, z: 0, w: 1, d: 1, h: 0.5 })
      }
    }
  }

  // Merge runs of equal height into rectangles: grow right, then down.
  for (let y = 0; y < d; y++) {
    for (let x = 0; x < w; x++) {
      const ch = at(x, y)
      if (!(ch in HEIGHT) || used.has(`${x},${y}`)) continue
      let x2 = x
      while (x2 + 1 < w && at(x2 + 1, y) === ch && !used.has(`${x2 + 1},${y}`)) x2++
      let y2 = y
      const rowOk = (yy) => {
        for (let xx = x; xx <= x2; xx++) if (at(xx, yy) !== ch || used.has(`${xx},${yy}`)) return false
        return true
      }
      while (y2 + 1 < d && rowOk(y2 + 1)) y2++
      for (let yy = y; yy <= y2; yy++) for (let xx = x; xx <= x2; xx++) used.add(`${xx},${yy}`)
      const block = { type: 'block', x, y, z: 0, w: x2 - x + 1, d: y2 - y + 1, h: HEIGHT[ch] }
      if (ch === 'r') block.material = 'rubble'
      objects.push(block)
    }
  }

  const out = { ...def, w, d, holes, objects: [...objects, ...(def.objects || [])] }
  delete out.grid
  return out
}
