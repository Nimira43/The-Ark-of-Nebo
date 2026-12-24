// Saving to localStorage. Saved automatically on entering a room, reading, finding evidence,
// surveying and turning wheels. Wrapped in try/catch: storage can be full or switched off.

const KEY = 'ark-of-nebo-save-v1'

const OBJECT_FIELDS = [
  'absent',
  'x',
  'y',
  'z',
  'revealed',
  'read',
  'collected',
  'broken',
  'turned',
  'leg',
  'tied',
  'pulled',
  'locked',
  'lift',
  'tray',
  'used',
  'state',
  'solved',
  'filled',
]
const CHAR_FIELDS = ['room', 'x', 'y', 'z', 'faceLeft', 'faceBack', 'carrying', 'lamp']

function pick(o, fields) {
  const out = {}
  for (const f of fields) if (f in o) out[f] = o[f]
  return out
}

export function hasSave() {
  try {
    return !!localStorage.getItem(KEY)
  } catch {
    return false
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing to do
  }
}

export function saveGame(g) {
  if (g.noSave) return
  const data = {
    version: 1,
    chapter: g.chapter,
    active: g.active,
    fragments: g.fragments,
    notebook: g.notebook,
    tips: [...g.tips],
    flags: [...g.flags],
    ended: !!g.ended,
    chars: g.chars.map((c) => ({ ...pick(c, CHAR_FIELDS), entry: c.entry })),
    rooms: [...g.rooms.values()].map((r) => ({
      id: r.id,
      visited: r.visited,
      sighted: r.sighted,
      surveyed: r.surveyed,
      fired: r.fired,
      water: r.flood || r.drainT > 0 ? 0 : r.waterTarget,
      locked: r.exits.map((e) => !!e.locked),
      objects: r.objects.map((o) => ({ id: o.id, ...pick(o, OBJECT_FIELDS) })),
    })),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    g.hasSave = true
  } catch {
    // Saving is best-effort.
  }
}

export function loadGame(g) {
  let data
  try {
    data = JSON.parse(localStorage.getItem(KEY))
  } catch {
    return false
  }
  if (!data || data.version !== 1) return false

  // Saves from before Chapter 1 existed are all on Mount Nebo.
  g.chapter = data.chapter || 4
  g.active = data.active
  g.fragments = data.fragments
  g.notebook = data.notebook || []
  g.tips = new Set(data.tips || [])
  g.flags = new Set(data.flags || [])
  g.ended = !!data.ended

  for (const saved of data.rooms) {
    const r = g.room(saved.id)
    if (!r) continue
    r.visited = saved.visited
    r.sighted = !!saved.sighted
    r.surveyed = saved.surveyed
    r.fired = !!saved.fired
    r.water = saved.water
    r.waterTarget = saved.water
    saved.locked.forEach((l, i) => {
      if (r.exits[i]) r.exits[i].locked = l
    })
    r.rebuild()
    for (const so of saved.objects) {
      const o = r.objects.find((ob) => ob.id === so.id)
      if (!o) continue
      Object.assign(o, so)
      if (o.type === 'ghost' && o.revealed) o.revealT = 99
    }
  }

  data.chars.forEach((sc, i) => {
    const c = g.chars[i]
    Object.assign(c, pick(sc, CHAR_FIELDS))
    c.entry = sc.entry
    c.vz = 0
    c.onGround = false
    c.riding = false
  })
  g.combined = false
  for (const c of g.chars) g.room(c.room).takeSnapshot()

  // A floating raft should sit at the right height for the water it was left in.
  for (const r of g.rooms.values()) {
    for (const o of r.objects) {
      if (o.floats && r.water > 0.15) o.z = Math.max(o.z, r.water - 0.2)
    }
  }
  // A save from before Chapters 1 to 3 existed counts their fragments as found, so the
  // sealed doors (now asking for 36 and 44 of 58) stay within reach.
  if (!data.chapter && g.creditEarlierChapters) g.creditEarlierChapters(4)
  return true
}
