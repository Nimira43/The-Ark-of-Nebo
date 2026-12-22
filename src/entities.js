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
    case 'rope':
      // Hangs from an anchor ring at the top (z + h). `ledge` is the side the ledge is on.
      o.w = 0.4
      o.d = 0.4
      o.tied = !!def.tied
      o.ledge ??= 'n'
      break
    case 'plate':
      o.h = 0.06
      o.heavy ??= true
      o.pressed = false
      break
    case 'gate':
      o.lift = 0
      o.locked = false
      break
    case 'lever':
      o.w = 0.4
      o.d = 0.4
      o.h = 0.7
      o.pulled = false
      break
    case 'stele':
    case 'plaque':
      o.read = false
      break
    case 'tower':
      // A Roman watchtower's survey cairn: E from the top maps every room in `surveys`.
      o.used ??= false
      break
    case 'dial':
      // A compass rose set in the floor: E turns it a quarter. Right at `solution`.
      o.state ??= 0
      o.solved ??= false
      break
    case 'panel':
      // A damaged mosaic panel: E (Elias) opens the tile puzzle.
      o.solved ??= false
      break
    case 'socket':
      // A gap in the mosaic that takes the piece of the right `accepts` kind.
      o.filled ??= false
      break
    case 'hatch':
      // A book lift, a grille or a well: paired with a twin elsewhere (`pair`). `tray` holds what was sent.
      o.tray ??= null
      break
    case 'item':
      o.w = 0.4
      o.d = 0.4
      o.h = 0.4
      o.collected = false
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
  if (o.absent) return false
  switch (o.type) {
    case 'block':
    case 'pushable':
    case 'stele':
    case 'wheel':
    case 'plate':
    case 'lever':
    case 'hatch':
    case 'tower':
    case 'dial':
    case 'panel':
    case 'socket':
      return true
    case 'gate':
      return o.lift < 1.75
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
