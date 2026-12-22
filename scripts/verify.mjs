// Static reachability check for every room: can Samir and Elias get from each door to the
// other doors and to the evidence, given what each of them can climb and jump?
// Assumes puzzles are solved (hidden geometry revealed, ropes tied, gates open, rafts risen).
import { ROOMS, START, JER_START, DS_START, MAD_START } from '../src/rooms.js'

// Where play starts: Jerusalem, the Dead Sea and Madaba (Chapters 1 to 3), each man on his own, and Mount Nebo (Chapter 4),
// where both arrive together once Chapter 1 is done.
const STARTS = [
  { room: JER_START.samir.room, who: ['samir'], at: JER_START },
  { room: JER_START.elias.room, who: ['elias'], at: JER_START },
  { room: DS_START.samir.room, who: ['samir'], at: DS_START },
  { room: DS_START.elias.room, who: ['elias'], at: DS_START },
  { room: MAD_START.samir.room, who: ['samir'], at: MAD_START },
  { room: MAD_START.elias.room, who: ['elias'], at: MAD_START },
  { room: START.samir.room, who: ['samir', 'elias'], at: START },
]
const startsIn = (room) => STARTS.filter((st) => st.room === room.id)
const whoFor = (room, list = ['samir', 'elias']) => (room.only ? list.filter((w) => w === room.only) : list)
// Evidence and things to carry both have to be reachable.
const things = (room) => room.objects.filter((o) => o.type === 'evidence' || o.type === 'item')

const ABIL = {
  samir: { up: 1.35, gap: 1, gapRise: 0.6, heavy: true },
  elias: { up: 0.52, gap: 0, gapRise: 0, heavy: false },
}
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' }
const byId = new Map(ROOMS.map((r) => [r.id, r]))
const problems = []

function heights(room, who) {
  const H = []
  const holes = new Set((room.holes || []).map(([x, y]) => `${x},${y}`))
  for (const o of room.objects) if (o.type === 'fragile' || o.type === 'trap') holes.add(`${o.x},${o.y}`)
  const shown = new Set((room.onEnter && room.onEnter.show) || [])
  const hidden = new Set((room.onEnter && room.onEnter.hide) || [])
  for (let x = 0; x < room.w; x++) {
    H.push([])
    for (let y = 0; y < room.d; y++) {
      let top = holes.has(`${x},${y}`) ? -Infinity : 0
      for (const o of room.objects) {
        const absent = (o.absent && !shown.has(o.group)) || (o.group && hidden.has(o.group))
        if (absent) continue
        const solid = [
          'block',
          'pushable',
          'stele',
          'wheel',
          'plate',
          'ghost',
          'fragile',
          'trap',
          'hatch',
          'tower',
          'dial',
          'panel',
          'socket',
        ].includes(o.type)
        if (!solid) continue
        if (o.type === 'trap') continue
        if (o.type === 'fragile' && ABIL[who].heavy) continue
        const w = o.w ?? 1
        const d = o.d ?? 1
        // A crate the puzzle wants pushed somewhere is checked where it ends up (verifyAt).
        const ox = o.verifyAt ? o.verifyAt[0] : o.x
        const oy = o.verifyAt ? o.verifyAt[1] : o.y
        if (x + 0.5 < ox || x + 0.5 > ox + w || y + 0.5 < oy || y + 0.5 > oy + d) continue
        let z = (o.z || 0) + (o.h ?? 1)
        if (o.floats && room.verifyWater) z = room.verifyWater - 0.2 + (o.h ?? 0.5)
        top = Math.max(top, z)
      }
      H[x].push(top)
    }
  }
  return H
}

function doorTile(room, e) {
  if (e.side === 'n') return [e.at, 0]
  if (e.side === 's') return [e.at, room.d - 1]
  if (e.side === 'w') return [0, e.at]
  return [room.w - 1, e.at]
}

function reach(room, who, from) {
  const H = heights(room, who)
  const A = ABIL[who]
  const ok = (x, y) => x >= 0 && y >= 0 && x < room.w && y < room.d
  const seen = new Set([from.join(',')])
  const q = [from]
  const ropes = room.objects.filter((o) => o.type === 'rope')
  while (q.length) {
    const [x, y] = q.shift()
    const h = H[x][y]
    const push = (nx, ny) => {
      const k = `${nx},${ny}`
      if (!seen.has(k)) {
        seen.add(k)
        q.push([nx, ny])
      }
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx
      const ny = y + dy
      if (!ok(nx, ny)) continue
      const nh = H[nx][ny]
      if (nh > -Infinity && nh - h <= Math.max(0.3, A.up)) push(nx, ny)
      if (nh === -Infinity && A.gap) {
        const fx = x + dx * 2
        const fy = y + dy * 2
        if (ok(fx, fy) && H[fx][fy] > -Infinity && H[fx][fy] - h <= A.gapRise) push(fx, fy)
      }
    }
    for (const r of ropes) {
      const rx = Math.floor(r.x + 0.2)
      const ry = Math.floor(r.y + 0.2)
      const off = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[r.ledge || 'n']
      if (x === rx && y === ry && ok(rx + off[0], ry + off[1])) push(rx + off[0], ry + off[1])
    }
  }
  return { seen, H }
}

const report = []
for (const room of ROOMS) {
  // Door pairing
  for (const e of room.exits || []) {
    const t = byId.get(e.to)
    if (!t) problems.push(`${room.id}: exit to missing room '${e.to}'`)
    else if (!(t.exits || []).some((b) => b.to === room.id && b.side === OPP[e.side]))
      problems.push(`${room.id}: exit ${e.side}${e.at} to ${e.to} has no matching ${OPP[e.side]} door there`)
    const [dx, dy] = doorTile(room, e)
    if (e.at < 0 || dx >= room.w || dy >= room.d) problems.push(`${room.id}: door ${e.side}${e.at} is off the wall`)
  }
  const entries = [...room.exits, ...startsIn(room).map((st) => ({ start: st }))]
  const res = { samir: { doors: new Set(), evidence: new Set() }, elias: { doors: new Set(), evidence: new Set() } }
  for (const who of whoFor(room)) {
    const doors = new Set()
    const evidence = new Set()
    for (const en of entries) {
      if (en.locked && !en.needs && !en.key && !en.flag) continue
      if (en.start && !en.start.who.includes(who)) continue
      const from = en.start ? [Math.floor(en.start.at[who].x), Math.floor(en.start.at[who].y)] : doorTile(room, en)
      const { seen, H } = reach(room, who, from)
      const fh = H[from[0]][from[1]]
      if (!en.start && Math.abs(fh - (en.z || 0)) > 0.35)
        problems.push(`${room.id}: door ${en.side}${en.at} sits at ${en.z || 0} but the tile is ${fh}`)
      for (const e of room.exits) {
        const [x, y] = doorTile(room, e)
        if (seen.has(`${x},${y}`) && Math.abs(H[x][y] - (e.z || 0)) <= 0.35) doors.add(`${e.side}${e.at}>${e.to}`)
      }
      for (const o of things(room)) {
        const x = Math.floor(o.x + 0.2)
        const y = Math.floor(o.y + 0.2)
        if (seen.has(`${x},${y}`) && Math.abs(H[x][y] - o.z) <= 0.4) evidence.add(o.id)
      }
    }
    res[who] = { doors, evidence }
  }
  const allDoors = room.exits.map((e) => `${e.side}${e.at}>${e.to}`)
  const missingDoors = allDoors.filter((d) => !res.samir.doors.has(d) && !res.elias.doors.has(d))
  const ev = things(room).map((o) => o.id)
  const missingEv = ev.filter((id) => !res.samir.evidence.has(id) && !res.elias.evidence.has(id))
  if (missingDoors.length && !room.verifySkip) problems.push(`${room.id}: nobody can reach ${missingDoors.join(', ')}`)
  if (missingEv.length && !room.verifySkip)
    problems.push(`${room.id}: nobody can reach evidence ${missingEv.join(', ')}`)
  report.push(
    `${room.id.padEnd(18)} S:${[...res.samir.doors].length}/${allDoors.length} E:${[...res.elias.doors].length}/${allDoors.length} ev:${ev.length - missingEv.length}/${ev.length}` +
      (res.elias.doors.size < allDoors.length && room.only !== 'samir'
        ? `  Elias can't: ${allDoors.filter((d) => !res.elias.doors.has(d)).join(' ')}`
        : ''),
  )
}

// Directed progression: from the start, through doors either character can actually reach
// from the door they came in by. Which rooms and fragments can the game reach?
const edges = new Map()
const evAt = new Map()
for (const room of ROOMS) {
  const entries = [...room.exits.map((e) => ({ ...e, node: `${room.id}|${e.side}${e.at}` }))]
  for (const st of startsIn(room)) entries.push({ start: st, node: `${room.id}|start-${st.who.join('+')}` })
  for (const en of entries) {
    if (en.locked && !en.needs && !en.key && !en.flag && !en.start) continue
    const out = new Set()
    const evs = new Set()
    for (const who of whoFor(room, en.start ? en.start.who : undefined)) {
      const from = en.start ? [Math.floor(en.start.at[who].x), Math.floor(en.start.at[who].y)] : doorTile(room, en)
      const { seen, H } = reach(room, who, from)
      for (const e of room.exits) {
        const [x, y] = doorTile(room, e)
        if (seen.has(`${x},${y}`) && Math.abs(H[x][y] - (e.z || 0)) <= 0.35) {
          const t = byId.get(e.to)
          const back = t && t.exits.find((b) => b.to === room.id && b.side === OPP[e.side])
          if (back) out.add(`${t.id}|${back.side}${back.at}`)
          else if (back && back.locked) out.add(`${t.id}|${back.side}${back.at}`) // one-way doors open from the far side
        }
      }
      for (const o of things(room)) {
        const x = Math.floor(o.x + 0.2)
        const y = Math.floor(o.y + 0.2)
        if (seen.has(`${x},${y}`) && Math.abs(H[x][y] - o.z) <= 0.4) evs.add(o.id)
      }
    }
    edges.set(en.node, out)
    evAt.set(en.node, evs)
  }
}
const seeds = STARTS.map((st) => `${st.room}|start-${st.who.join('+')}`)
const seenNodes = new Set(seeds)
const nq = [...seeds]
const gotEv = new Set()
const gotRooms = new Set()
while (nq.length) {
  const k = nq.shift()
  gotRooms.add(k.split('|')[0])
  for (const id of evAt.get(k) || []) gotEv.add(id)
  for (const n of edges.get(k) || []) {
    if (!seenNodes.has(n)) {
      seenNodes.add(n)
      nq.push(n)
    }
  }
}
const allEv = ROOMS.flatMap((r) => things(r).map((o) => o.id))
const lostEv = allEv.filter((id) => !gotEv.has(id))
const lostRooms = ROOMS.filter((r) => !gotRooms.has(r.id)).map((r) => r.id)
if (lostRooms.length) problems.push(`not reachable when played forwards: ${lostRooms.join(', ')}`)
if (lostEv.length) problems.push(`evidence not reachable when played forwards: ${lostEv.join(', ')}`)
console.log(
  `Played forwards: ${gotRooms.size}/${ROOMS.length} rooms, ${gotEv.size}/${allEv.length} fragments and things to carry`,
)

// Can the whole mountain be explored from the start? (Room graph through any door either can use.)
const reachable = new Set(STARTS.map((st) => st.room))
const queue = [...reachable]
while (queue.length) {
  const r = byId.get(queue.shift())
  for (const e of r.exits || []) {
    if (!reachable.has(e.to) && byId.has(e.to)) {
      reachable.add(e.to)
      queue.push(e.to)
    }
  }
}
const orphans = ROOMS.filter((r) => !reachable.has(r.id)).map((r) => r.id)
if (orphans.length) problems.push(`unreachable rooms: ${orphans.join(', ')}`)

const totalEv = ROOMS.reduce((n, r) => n + r.objects.filter((o) => o.type === 'evidence').length, 0)
if (process.argv.includes('-v')) console.log(report.join('\n'))
console.log(
  `${ROOMS.length} rooms, ${totalEv} fragments, wings: ${JSON.stringify(ROOMS.reduce((m, r) => ((m[r.wing] = (m[r.wing] || 0) + 1), m), {}))}`,
)
console.log(problems.length ? problems.join('\n') : 'No problems found.')
