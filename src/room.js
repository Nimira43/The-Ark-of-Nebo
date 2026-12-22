import { makeObject, isSolid } from './entities.js'
import { DOOR_H, WALL_H } from './config.js'

export const OPPOSITE = { n: 's', s: 'n', e: 'w', w: 'e' }

export class Room {
  constructor(def) {
    this.id = def.id
    this.name = def.name
    this.w = def.w
    this.d = def.d
    this.dark = !!def.dark
    this.palette = def.palette || 'nebo'
    this.firstVisit = def.firstVisit || null
    this.visited = false
    this.sighted = false // seen from a watchtower: on the map, though not yet visited
    this.map = def.map || [0, 0]
    this.surveyed = false
    this.exits = (def.exits || []).map((e) => ({ ...e, locked: e.locked || !!e.needs || !!e.key || !!e.flag }))
    this.wing = def.wing || 'hub'
    this.unmappable = !!def.unmappable
    this.ending = !!def.ending
    this.chapterEnd = def.chapterEnd || null
    this.endWho = def.endWho || null
    this.endFlag = def.endFlag || null
    this.music = def.music || null
    this.autoMap = !!def.autoMap
    this.only = def.only || null
    this.onEnter = def.onEnter || null
    this.fired = false
    this.water = def.water || 0
    this.waterTarget = this.water
    this.waterRate = 0.3
    this.drainT = 0
    this.flood = def.flood ? { ...def.flood, state: 'ready', t: 0 } : null
    this.holes = new Set((def.holes || []).map(([x, y]) => `${x},${y}`))
    this.objects = (def.objects || []).map(makeObject)
    for (const o of this.objects) o.room = this.id

    // Fragile and trap tiles cover a hole: break them and the hole is what's left.
    for (const o of this.objects) {
      if (o.type === 'fragile' || o.type === 'trap') this.holes.add(`${o.x},${o.y}`)
    }

    const highestDoor = Math.max(0, ...this.exits.map((e) => e.z || 0))
    this.wallH = Math.max(WALL_H, highestDoor + DOOR_H + 0.6)
    this.static = this.buildStatic()
    this.decor = this.buildDoorDecor()
    this.snapshot = null
  }

  isHole(x, y) {
    return this.holes.has(`${x},${y}`)
  }

  // A hole that nothing currently covers.
  isOpen(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.d) return false
    if (!this.isHole(x, y)) return false
    return !this.objects.some((o) => o.x === x && o.y === y && isSolid(o) && o.z + o.h >= -0.01 && o.z <= -0.5)
  }

  exitAt(side, i) {
    return this.exits.find((e) => e.side === side && e.at === i)
  }

  // Rebuild collision and door decoration, e.g. after a locked door opens.
  rebuild() {
    this.static = this.buildStatic()
    this.decor = this.buildDoorDecor()
  }

  buildStatic() {
    const boxes = []

    // Floor: one box per tile; holes get a deep pit bottom instead.
    for (let x = 0; x < this.w; x++) {
      for (let y = 0; y < this.d; y++) {
        if (this.isHole(x, y)) boxes.push({ x, y, z: -3, w: 1, d: 1, h: 1, isStatic: true })
        else boxes.push({ x, y, z: -1, w: 1, d: 1, h: 1, isStatic: true })
      }
    }

    // Boundary walls, with a gap, threshold and lintel at each door.
    const wall = (side, i, x, y) => {
      const door = this.exitAt(side, i)
      if (!door || door.locked) {
        boxes.push({ x, y, z: -3, w: 1, d: 1, h: 40, isStatic: true })
        return
      }
      const dz = door.z || 0
      boxes.push({ x, y, z: -3, w: 1, d: 1, h: dz + 3, isStatic: true })
      boxes.push({ x, y, z: dz + DOOR_H, w: 1, d: 1, h: 40, isStatic: true })
    }
    for (let i = 0; i < this.w; i++) {
      wall('n', i, i, -1)
      wall('s', i, i, this.d)
    }
    for (let i = 0; i < this.d; i++) {
      wall('w', i, -1, i)
      wall('e', i, this.w, i)
    }
    for (const [x, y] of [
      [-1, -1],
      [this.w, -1],
      [-1, this.d],
      [this.w, this.d],
    ]) {
      boxes.push({ x, y, z: -3, w: 1, d: 1, h: 40, isStatic: true })
    }
    return boxes
  }

  // Doors on the two front edges have no wall to sit in, so they get pillars and a lintel.
  buildDoorDecor() {
    const out = []
    for (const e of this.exits) {
      const z = e.z || 0
      const t = 0.18
      if (e.side === 's') {
        const y = this.d
        out.push({ type: 'decor', material: 'column', x: e.at - t, y, z, w: t, d: 0.35, h: DOOR_H })
        out.push({ type: 'decor', material: 'column', x: e.at + 1, y, z, w: t, d: 0.35, h: DOOR_H })
        out.push({ type: 'decor', material: 'column', x: e.at - t, y, z: z + DOOR_H, w: 1 + t * 2, d: 0.35, h: 0.3 })
        out.push({ type: 'decor', material: 'stone', x: e.at, y, z: z - 0.25, w: 1, d: 0.5, h: 0.25 })
        if (e.locked) out.push({ type: 'decor', material: 'stone', x: e.at, y: y + 0.05, z, w: 1, d: 0.25, h: DOOR_H })
      }
      if (e.side === 'e') {
        const x = this.w
        out.push({ type: 'decor', material: 'column', x, y: e.at - t, z, w: 0.35, d: t, h: DOOR_H })
        out.push({ type: 'decor', material: 'column', x, y: e.at + 1, z, w: 0.35, d: t, h: DOOR_H })
        out.push({ type: 'decor', material: 'column', x, y: e.at - t, z: z + DOOR_H, w: 0.35, d: 1 + t * 2, h: 0.3 })
        out.push({ type: 'decor', material: 'stone', x, y: e.at, z: z - 0.25, w: 0.5, d: 1, h: 0.25 })
        if (e.locked) out.push({ type: 'decor', material: 'stone', x: x + 0.05, y: e.at, z, w: 0.25, d: 1, h: DOOR_H })
      }
    }
    return out
  }

  solidsFor(ent, chars, ignore = null) {
    const list = this.static.slice()
    for (const o of this.objects) {
      if (o !== ent && o !== ignore && isSolid(o)) list.push(o)
    }
    for (const c of chars) {
      if (c !== ent && c !== ignore && c.room === this.id && !c.dead) list.push(c)
    }
    return list
  }

  takeSnapshot() {
    this.snapshot = {
      water: this.water,
      waterTarget: this.waterTarget,
      waterRate: this.waterRate,
      drainT: this.drainT,
      flood: this.flood ? { state: this.flood.state, t: this.flood.t } : null,
      objects: this.objects.map((o) => ({
        id: o.id,
        x: o.x,
        y: o.y,
        z: o.z,
        broken: o.broken,
        timer: o.timer,
        leg: o.leg,
      })),
    }
  }

  // Put the room back the way it was when the character entered.
  // Knowledge is never lost: revealed geometry, read inscriptions and evidence stay as they are.
  restore() {
    if (!this.snapshot) return
    const snap = this.snapshot
    this.water = snap.water
    this.waterTarget = snap.waterTarget
    this.waterRate = snap.waterRate
    this.drainT = snap.drainT
    if (this.flood && snap.flood) Object.assign(this.flood, snap.flood)
    for (const s of snap.objects) {
      const o = this.objects.find((ob) => ob.id === s.id)
      if (!o) continue
      o.x = s.x
      o.y = s.y
      o.z = s.z
      if ('broken' in o) o.broken = s.broken
      if ('timer' in o) o.timer = s.timer
      if ('vz' in o) o.vz = 0
      if (o.type === 'patrol') {
        o.leg = s.leg
        o.wait = 0
      }
    }
  }
}
