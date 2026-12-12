import { GRAVITY, STEP_UP, EPS } from './config.js'

export function overlaps(a, b) {
  return (
    a.x < b.x + b.w - EPS &&
    a.x + a.w > b.x + EPS &&
    a.y < b.y + b.d - EPS &&
    a.y + a.d > b.y + EPS &&
    a.z < b.z + b.h - EPS &&
    a.z + a.h > b.z + EPS
  )
}

export function overlapsXY(a, b) {
  return a.x < b.x + b.w - EPS && a.x + a.w > b.x + EPS && a.y < b.y + b.d - EPS && a.y + a.d > b.y + EPS
}

export function hitsAt(ent, solids, x, y, z) {
  const t = { x, y, z, w: ent.w, d: ent.d, h: ent.h }
  return solids.filter((s) => overlaps(t, s))
}

// Characters standing on top of a moving thing ride along with it.
function carryRiders(world, ent, axis, delta) {
  if (!delta) return
  for (const c of world.chars) {
    if (c === ent || c.room !== ent.room || c.dead || c.riding) continue
    if (Math.abs(c.z - (ent.z + ent.h)) > 0.05 || !overlapsXY(c, ent)) continue
    moveAxis(world, c, axis, delta, 1)
  }
}

// Move an entity along one axis, stepping up small ledges, pushing crates (if it can)
// and otherwise stopping flush against whatever is in the way. Returns the distance moved.
export function moveAxis(world, ent, axis, delta, depth = 0) {
  if (Math.abs(delta) < 1e-7) return 0
  const room = world.room(ent.room)
  const solids = room.solidsFor(ent, world.chars)
  const nx = axis === 'x' ? ent.x + delta : ent.x
  const ny = axis === 'y' ? ent.y + delta : ent.y
  const blockers = hitsAt(ent, solids, nx, ny, ent.z)

  if (!blockers.length) {
    ent.x = nx
    ent.y = ny
    carryRiders(world, ent, axis, delta)
    return delta
  }

  // Step up onto low ledges and rubble.
  if (ent.isChar && ent.onGround) {
    const top = Math.max(...blockers.map((b) => b.z + b.h))
    if (top - ent.z <= STEP_UP && !hitsAt(ent, solids, nx, ny, top + EPS).length) {
      ent.x = nx
      ent.y = ny
      ent.z = top + EPS
      return delta
    }
  }

  // Push a single crate.
  if (ent.canPush && depth === 0 && blockers.length === 1 && blockers[0].type === 'pushable' && !blockers[0].fixed) {
    const crate = blockers[0]
    const moved = moveAxis(world, crate, axis, delta * 0.6, 1)
    if (Math.abs(moved) > 1e-6) {
      ent.pushing = true
      return moveAxis(world, ent, axis, moved, 1)
    }
  }

  // Stop flush against the nearest blocker.
  let d = 0
  if (axis === 'x') {
    if (delta > 0) d = Math.max(0, Math.min(...blockers.map((b) => b.x)) - ent.w - EPS * 2 - ent.x)
    else d = Math.min(0, Math.max(...blockers.map((b) => b.x + b.w)) + EPS * 2 - ent.x)
  } else {
    if (delta > 0) d = Math.max(0, Math.min(...blockers.map((b) => b.y)) - ent.d - EPS * 2 - ent.y)
    else d = Math.min(0, Math.max(...blockers.map((b) => b.y + b.d)) + EPS * 2 - ent.y)
  }
  if (Math.abs(d) > Math.abs(delta)) d = 0
  if (d && !hitsAt(ent, solids, axis === 'x' ? ent.x + d : ent.x, axis === 'y' ? ent.y + d : ent.y, ent.z).length) {
    if (axis === 'x') ent.x += d
    else ent.y += d
    carryRiders(world, ent, axis, d)
    return d
  }
  return 0
}

// Gravity and vertical collision. Returns the speed at impact when the entity lands, else 0.
export function applyGravity(world, ent, dt) {
  const room = world.room(ent.room)
  const solids = room.solidsFor(ent, world.chars)
  const wasGround = ent.onGround
  ent.vz = Math.max(ent.vz - GRAVITY * dt, -16)
  const dz = ent.vz * dt
  const hit = hitsAt(ent, solids, ent.x, ent.y, ent.z + dz)

  if (!hit.length) {
    ent.z += dz
    ent.onGround = false
    ent.support = null
    return 0
  }

  if (dz < 0) {
    let top = -Infinity
    let support = null
    for (const h of hit) {
      // On a tie, prefer a real object (a trap or rotten tile) over plain floor.
      const t = h.z + h.h
      if (t > top + 1e-6 || (Math.abs(t - top) <= 1e-6 && support && support.isStatic && !h.isStatic)) {
        top = h.z + h.h
        support = h
      }
    }
    const impact = wasGround ? 0 : -ent.vz
    ent.z = top
    ent.vz = 0
    ent.onGround = true
    ent.support = support
    return impact
  }

  ent.z = Math.min(...hit.map((h) => h.z)) - ent.h - EPS
  ent.vz = 0
  return 0
}

// Highest surface directly beneath an entity, for its shadow.
export function groundBelow(world, ent) {
  const room = world.room(ent.room)
  let best = -3
  for (const s of room.solidsFor(ent, world.chars)) {
    if (!overlapsXY(ent, s)) continue
    const top = s.z + s.h
    if (top <= ent.z + 0.02 && top > best) best = top
  }
  return best
}

// Raise a floating object, lifting anyone standing on it. Returns the distance moved.
export function liftObject(world, o, dz) {
  const room = world.room(o.room)
  const riders = world.chars.filter(
    (c) => c.room === o.room && !c.dead && !c.riding && Math.abs(c.z - (o.z + o.h)) < 0.06 && overlapsXY(c, o),
  )
  const solids = room.solidsFor(o, world.chars).filter((s) => !riders.includes(s))
  if (hitsAt(o, solids, o.x, o.y, o.z + dz).length) return 0
  o.z += dz
  for (const c of riders) {
    const cs = room.solidsFor(c, world.chars)
    if (!hitsAt(c, cs, c.x, c.y, o.z + o.h).length) c.z = o.z + o.h
  }
  return dz
}
