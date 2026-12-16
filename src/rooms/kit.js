// Helpers for writing rooms compactly. A wing is a list of rooms placed on the wing's map;
// `link` adds matching doors between rooms that sit next to each other there.
//   map [x, y]: a room at [x + 1, y] is through the east door, [x, y - 1] through the north door.
// A room's `doors` can set where a door sits on its wall and how high: { n: 3 } or { e: [2, 1] }.
// Otherwise doors sit in the middle of the wall at floor level.

export function room(id, name, map, grid, opts = {}) {
  return { id, name, map, grid, exits: [], objects: [], ...opts }
}

const mid = (n) => Math.floor((n - 1) / 2)

function doorOf(r, side) {
  const w = r.grid ? Math.max(...r.grid.map((s) => s.length)) : r.w
  const d = r.grid ? r.grid.length : r.d
  const v = r.doors && r.doors[side]
  const along = side === 'n' || side === 's' ? w : d
  if (Array.isArray(v)) return { at: v[0], z: v[1] }
  if (typeof v === 'number') return { at: v, z: 0 }
  return { at: mid(along), z: 0 }
}

export function link(rooms, pairs) {
  const byId = new Map(rooms.map((r) => [r.id, r]))
  for (const [a, b] of pairs) {
    const A = byId.get(a)
    const B = byId.get(b)
    const dx = B.map[0] - A.map[0]
    const dy = B.map[1] - A.map[1]
    let sa
    let sb
    if (dx === 1 && dy === 0) [sa, sb] = ['e', 'w']
    else if (dx === -1 && dy === 0) [sa, sb] = ['w', 'e']
    else if (dy === -1 && dx === 0) [sa, sb] = ['n', 's']
    else if (dy === 1 && dx === 0) [sa, sb] = ['s', 'n']
    else throw new Error(`link ${a} -> ${b}: rooms are not neighbours on the map`)
    A.exits.push({ side: sa, ...doorOf(A, sa), to: b })
    B.exits.push({ side: sb, ...doorOf(B, sb), to: a })
  }
  return rooms
}

// A door to a room in another wing, written out by hand on both sides.
export function door(r, side, at, to, z = 0, extra = {}) {
  r.exits.push({ side, at, z, to, ...extra })
}

export const stele = (id, x, y, title, text, gloss, extra = {}) => ({
  type: 'stele',
  id,
  x,
  y,
  z: extra.z || 0,
  w: 1,
  d: 0.5,
  h: 0.9,
  readZ: (extra.z || 0) + 0.5,
  title,
  text,
  gloss,
  ...extra,
})

export const plaque = (id, wall, at, z, title, text, gloss, extra = {}) => ({
  type: 'plaque',
  id,
  wall,
  x: wall === 'n' ? at : 0,
  y: wall === 'n' ? 0 : at,
  z,
  w: wall === 'n' ? 1.2 : 0.05,
  d: wall === 'n' ? 0.05 : 1.2,
  h: 0.5,
  readZ: z + 0.3,
  title,
  text,
  gloss,
  ...extra,
})

export const ev = (id, x, y, z, kind, title, text) => ({ type: 'evidence', id, x, y, z, kind, title, text })

export const ghost = (group, x, y, z, w = 1, d = 1, h = 1) => ({ type: 'ghost', group, x, y, z, w, d, h })

export const blk = (x, y, z, w, d, h, extra = {}) => ({ type: 'block', x, y, z, w, d, h, ...extra })

export const patrol = (id, path, speed = 1.5) => ({ type: 'patrol', id, x: path[0][0], y: path[0][1], speed, path })
