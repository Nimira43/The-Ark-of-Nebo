let nextId = 1

// Every room object is a plain box in world units: (x, y, z) is the minimum corner,
// (w, d, h) the size along x, y and z.
export function makeObject(def) {
  const o = {
    id: def.id || `o${nextId++}`,
    z: 0,
    w: 1,
    d: 1,
    h: 1,
    ...def,
  }

  switch (o.type) {
    case 'block':
      o.material ??= 'stone'
      break
    case 'pushable':
      o.material ??= 'crate'
      o.vz = 0
      break
    case 'wheel':
      o.turned = false
      o.angle = 0
      o.spin = 0
      break
    case 'patrol':
      o.w = 0.6
      o.d = 0.6
      o.h = 1.7
      o.leg = 0
      o.wait = 0
      o.walkT = 0
      o.faceLeft = false
      o.faceBack = false
      break
    case 'ghost':
      o.revealed = false
      o.revealT = 0
      break
    case 'stele':
    case 'plaque':
      o.read = false
      break
    case 'evidence':
      o.w = 0.4
      o.d = 0.4
      o.h = 0.4
      o.collected = false
      break
    case 'fragile':
    case 'trap':
      o.broken = false
      o.timer = -1
      break
  }
  return o
}

export function isSolid(o) {
  switch (o.type) {
    case 'block':
    case 'pushable':
    case 'stele':
    case 'wheel':
      return true
    case 'ghost':
      return o.revealed
    case 'fragile':
    case 'trap':
      return !o.broken
    default:
      return false
  }
}

// Objects that sit flush with the floor are drawn with the floor tiles, not depth-sorted.
export function isFloorLevel(o) {
  return o.z + o.h <= 0.01
}
